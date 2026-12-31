import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const astroBin = path.join(rootDir, 'node_modules', 'astro', 'astro.js');

function applyDotEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    if (!key || process.env[key] !== undefined) continue;
    let val = line.slice(eqIdx + 1).trim();
    if (val.startsWith('"') && val.endsWith('"')) {
      try {
        val = JSON.parse(val);
      } catch (_) {
        val = val.slice(1, -1);
      }
    } else if (val.startsWith("'") && val.endsWith("'")) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

// Priority before backend runtime overrides: caller env > backend/.env.deploy > backend/.env > root .env > GitHub Secrets
applyDotEnvFile(path.join(backendDir, '.env.deploy'));
applyDotEnvFile(path.join(backendDir, '.env'));
applyDotEnvFile(path.join(rootDir, '.env'));

const ghFallbacks = [
  ['CRM_API_URL', 'GH_CRM_API_URL'],
  ['CRM_API_KEY', 'GH_CRM_API_KEY'],
  ['CRM_MOCK', 'GH_CRM_MOCK'],
];
for (const [targetKey, ghKey] of ghFallbacks) {
  if ((!process.env[targetKey] || process.env[targetKey].trim() === '') && process.env[ghKey]) {
    process.env[targetKey] = process.env[ghKey].trim();
  }
}

const backendRequire = createRequire(path.join(backendDir, 'index.js'));
const { Pool } = backendRequire('pg');
const { createSettingsManager } = backendRequire('./services/settings');

const REQUIRED_BUILD_FILES = [
  'index.html',
  '404.html',
  'ru/index.html',
  'ka/index.html',
  'en/index.html',
  'sitemap-index.xml',
];

export function swapDistAtomically(
  baseDir,
  nextDirName = 'dist_next',
  liveDirName = 'dist',
  prevDirName = 'dist_prev'
) {
  const nextDir = path.join(baseDir, nextDirName);
  const liveDir = path.join(baseDir, liveDirName);
  const prevDir = path.join(baseDir, prevDirName);

  const missing = REQUIRED_BUILD_FILES.filter(
    (relPath) => !fs.existsSync(path.join(nextDir, relPath))
  );
  if (missing.length > 0) {
    fs.rmSync(nextDir, { recursive: true, force: true });
    throw new Error(
      'Build output is incomplete (missing: ' + missing.join(', ') + '). Previous ' + liveDirName + '/ preserved.'
    );
  }

  fs.rmSync(prevDir, { recursive: true, force: true });

  let movedLive = false;
  if (fs.existsSync(liveDir)) {
    fs.renameSync(liveDir, prevDir);
    movedLive = true;
  }

  try {
    fs.renameSync(nextDir, liveDir);
  } catch (err) {
    if (movedLive && fs.existsSync(prevDir) && !fs.existsSync(liveDir)) {
      fs.renameSync(prevDir, liveDir);
    }
    throw err;
  }

  fs.rmSync(prevDir, { recursive: true, force: true });
}

async function main() {
  let pool = null;
  if (process.env.DB_HOST && process.env.DB_USER && process.env.DB_DATABASE) {
    pool = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      connectionTimeoutMillis: 2000,
    });
  }

  const mgr = createSettingsManager();
  try {
    await mgr.init(pool);
  } finally {
    if (pool) {
      await pool.end().catch(() => {});
    }
  }

  const crmMock = mgr.getBoolean('CRM_MOCK') ? 'true' : 'false';
  const crmApiUrl = mgr.getString('CRM_API_URL');
  const crmApiKey = mgr.getString('CRM_API_KEY');

  const urlRes = mgr.resolve('CRM_API_URL');
  const mockRes = mgr.resolve('CRM_MOCK');
  console.log(
    '[build-with-settings] Resolved config: CRM_MOCK=' +
      crmMock +
      ' (' +
      mockRes.source +
      '), CRM_API_URL=' +
      (crmApiUrl || '(unset)') +
      ' (' +
      urlRes.source +
      '), CRM_API_KEY=' +
      (crmApiKey ? 'set' : 'unset')
  );

  if (!crmApiUrl && crmMock !== 'true') {
    console.error(
      'Error: Neither CRM_API_URL nor CRM_MOCK=true is configured.\n' +
        'Configure one of:\n' +
        '  1) Backend Admin UI -> /admin -> "Настройки" (priority above .env)\n' +
        '  2) backend/.env on the server (CRM_API_URL + CRM_API_KEY or CRM_MOCK=true)\n' +
        '  3) GitHub repository Secrets (CRM_API_URL, CRM_API_KEY, or CRM_MOCK=true)'
    );
    process.exit(1);
  }

  const nextDirName = 'dist_next';
  const nextDir = path.join(rootDir, nextDirName);
  fs.rmSync(nextDir, { recursive: true, force: true });

  const exitCode = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [astroBin, 'build', '--outDir', nextDirName], {
      cwd: rootDir,
      env: {
        ...process.env,
        CRM_MOCK: crmMock,
        CRM_API_URL: crmApiUrl,
        CRM_API_KEY: crmApiKey,
      },
      stdio: 'inherit',
    });
    child.on('error', reject);
    child.on('exit', (code) => resolve(code == null ? 1 : code));
  });

  if (exitCode !== 0) {
    fs.rmSync(nextDir, { recursive: true, force: true });
    console.error(
      '[build-with-settings] Build failed (exit ' +
        exitCode +
        '); previous dist/ was preserved untouched.'
    );
    process.exit(exitCode);
  }

  swapDistAtomically(rootDir, nextDirName, 'dist', 'dist_prev');
  console.log('[build-with-settings] Atomic swap dist_next -> dist completed cleanly.');
  process.exit(0);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((err) => {
    console.error('[build-with-settings] Fatal error:', err);
    process.exit(1);
  });
}
