import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');
const astroBin = path.join(rootDir, 'node_modules', 'astro', 'astro.js');

function loadDotEnv(filePath) {
  const result = {};
  if (!fs.existsSync(filePath)) return result;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

const fileEnv = loadDotEnv(path.join(rootDir, '.env'));
const sharedEnv = {
  ...fileEnv,
  ...process.env,
};
if (sharedEnv.CRM_MOCK === undefined) {
  sharedEnv.CRM_MOCK = 'true';
}

function prefixStream(stream, prefix, target) {
  let buffer = '';
  stream.on('data', (chunk) => {
    buffer += chunk.toString();
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      target.write(prefix + ' ' + line + '\n');
    }
  });
  stream.on('end', () => {
    if (buffer.length > 0) {
      target.write(prefix + ' ' + buffer + '\n');
    }
  });
}

const backendProc = spawn(process.execPath, ['index.js'], {
  cwd: backendDir,
  env: sharedEnv,
  stdio: ['ignore', 'pipe', 'pipe'],
});

const astroProc = spawn(process.execPath, [astroBin, 'dev'], {
  cwd: rootDir,
  env: sharedEnv,
  stdio: ['inherit', 'pipe', 'pipe'],
});

prefixStream(backendProc.stdout, '\x1b[36m[backend]\x1b[0m', process.stdout);
prefixStream(backendProc.stderr, '\x1b[36m[backend]\x1b[0m', process.stderr);
prefixStream(astroProc.stdout, '\x1b[35m[astro]\x1b[0m', process.stdout);
prefixStream(astroProc.stderr, '\x1b[35m[astro]\x1b[0m', process.stderr);

let shuttingDown = false;

function shutdown(exitCode = 0) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of [backendProc, astroProc]) {
    if (child && !child.killed && child.exitCode === null) {
      try {
        child.kill('SIGTERM');
      } catch (_) {}
    }
  }

  setTimeout(() => {
    for (const child of [backendProc, astroProc]) {
      if (child && child.exitCode === null) {
        try {
          child.kill('SIGKILL');
        } catch (_) {}
      }
    }
    process.exit(exitCode);
  }, 500);
}

backendProc.on('exit', (code) => {
  if (!shuttingDown) {
    console.error('[dev] backend exited with code ' + code);
    shutdown(code || 0);
  }
});

astroProc.on('exit', (code) => {
  if (!shuttingDown) {
    console.error('[dev] astro exited with code ' + code);
    shutdown(code || 0);
  }
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
