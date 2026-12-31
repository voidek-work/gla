import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const rawDir = path.join(rootDir, 'raw-video');
const videoOutDir = path.join(rootDir, 'public', 'video');
const postersDir = path.join(rootDir, 'public', 'img', 'posters');
const creativesDir = path.join(rootDir, 'public', 'img', 'creatives');
const force = process.argv.includes('--force');

const SLOTS = [
  { slot: 'hero', maxWidth: 1920, crfMp4: 20, crfWebm: 25, cropBottomPct: 0.12 },
  { slot: 'hero-mobile', maxWidth: 1080, crfMp4: 21, crfWebm: 26, cropBottomPct: 0.12 },
  { slot: 'diagnostics', maxWidth: 1920, crfMp4: 21, crfWebm: 26 },
  { slot: 'vin-parts', maxWidth: 1920, crfMp4: 21, crfWebm: 26 },
  { slot: 'equipment', maxWidth: 1920, crfMp4: 21, crfWebm: 26 },
  { slot: 'whatsapp-report', maxWidth: 720, crfMp4: 22, crfWebm: 28 },
];

const VIDEO_EXTS = ['.mp4', '.mov', '.webm', '.mkv'];

function checkFfmpeg() {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  } catch (_) {
    console.error('[media:optimize] Error: ffmpeg is not installed or not in PATH.');
    console.error('Install ffmpeg (Windows: winget install Gyan.FFmpeg | Linux: apt install ffmpeg) and retry.');
    process.exit(1);
  }
}

function findRawInput(slotName) {
  if (!fs.existsSync(rawDir)) return null;
  for (const ext of VIDEO_EXTS) {
    const candidate = path.join(rawDir, slotName + ext);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function runFfmpeg(args) {
  execFileSync('ffmpeg', ['-y', ...args], { stdio: 'inherit' });
}

checkFfmpeg();
fs.mkdirSync(videoOutDir, { recursive: true });

let processedVideos = 0;

for (const cfg of SLOTS) {
  const input = findRawInput(cfg.slot);
  if (!input) continue;

  const scalePart = "scale='min(" + cfg.maxWidth + ",iw)':-2";
  const vfFilter = cfg.cropBottomPct
    ? 'crop=iw:floor(ih*' + (1 - cfg.cropBottomPct).toFixed(2) + '/2)*2:0:0,' + scalePart
    : scalePart;
  const mp4Out = path.join(videoOutDir, cfg.slot + '.mp4');
  const webmOut = path.join(videoOutDir, cfg.slot + '.webm');
  const posterOut = path.join(videoOutDir, cfg.slot + '-poster.webp');

  const inputMtime = fs.statSync(input).mtimeMs;
  const outputsExist =
    fs.existsSync(mp4Out) && fs.existsSync(webmOut) && fs.existsSync(posterOut);
  const oldestOutputMtime = outputsExist
    ? Math.min(
        fs.statSync(mp4Out).mtimeMs,
        fs.statSync(webmOut).mtimeMs,
        fs.statSync(posterOut).mtimeMs
      )
    : 0;
  if (!force && outputsExist && oldestOutputMtime >= inputMtime) {
    console.log('[media:optimize] Skipping unchanged video ' + cfg.slot);
    continue;
  }

  console.log('[media:optimize] Encoding ' + cfg.slot + ' from ' + path.basename(input) + '...');

  runFfmpeg([
    '-i',
    input,
    '-an',
    '-c:v',
    'libx264',
    '-profile:v',
    'high',
    '-crf',
    String(cfg.crfMp4),
    '-preset',
    'slow',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-vf',
    vfFilter,
    mp4Out,
  ]);

  runFfmpeg([
    '-i',
    input,
    '-an',
    '-c:v',
    'libvpx-vp9',
    '-crf',
    String(cfg.crfWebm),
    '-b:v',
    '0',
    '-row-mt',
    '1',
    '-deadline',
    'good',
    '-cpu-used',
    '2',
    '-vf',
    vfFilter,
    webmOut,
  ]);

  runFfmpeg(['-i', input, '-vframes', '1', '-q:v', '88', '-vf', vfFilter, posterOut]);
  processedVideos++;
}

let convertedPosters = 0;
if (fs.existsSync(postersDir)) {
  for (const file of fs.readdirSync(postersDir)) {
    if (file === 'og-cover.jpg') continue;
    if (!file.endsWith('.jpg') && !file.endsWith('.jpeg') && !file.endsWith('.png')) continue;
    const srcPath = path.join(postersDir, file);
    const webpPath = path.join(postersDir, file.replace(/\.(jpg|jpeg|png)$/i, '.webp'));
    const needsBuild =
      force ||
      !fs.existsSync(webpPath) ||
      fs.statSync(srcPath).mtimeMs > fs.statSync(webpPath).mtimeMs;
    if (!needsBuild) continue;

    console.log('[media:optimize] Converting poster ' + file + ' -> ' + path.basename(webpPath));
    runFfmpeg([
      '-i',
      srcPath,
      '-vf',
      "scale='min(1600,iw)':-2:flags=lanczos",
      '-c:v',
      'libwebp',
      '-q:v',
      '82',
      webpPath,
    ]);
    convertedPosters++;
  }

  const ogSrc = path.join(postersDir, 'service-exterior.jpg');
  const ogOut = path.join(postersDir, 'og-cover.jpg');
  const needsOg =
    fs.existsSync(ogSrc) &&
    (force || !fs.existsSync(ogOut) || fs.statSync(ogSrc).mtimeMs > fs.statSync(ogOut).mtimeMs);
  if (needsOg) {
    console.log('[media:optimize] Generating og-cover.jpg (1200x630)');
    runFfmpeg([
      '-i',
      ogSrc,
      '-vf',
      'scale=1200:630:force_original_aspect_ratio=increase,crop=1200:630',
      '-q:v',
      '4',
      ogOut,
    ]);
    convertedPosters++;
  }
}

let convertedCreatives = 0;
if (fs.existsSync(creativesDir)) {
  for (const file of fs.readdirSync(creativesDir)) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const srcPath = path.join(creativesDir, file);
    const webpPath = path.join(creativesDir, file.replace(/\.(png|jpe?g)$/i, '.webp'));
    const needsBuild =
      force ||
      !fs.existsSync(webpPath) ||
      fs.statSync(srcPath).mtimeMs > fs.statSync(webpPath).mtimeMs;
    if (!needsBuild) continue;

    console.log('[media:optimize] Optimizing creative ' + file + ' -> ' + path.basename(webpPath));
    runFfmpeg([
      '-i',
      srcPath,
      '-vf',
      "scale='min(800,iw)':-1:flags=lanczos",
      '-c:v',
      'libwebp',
      '-lossless',
      '0',
      '-q:v',
      '85',
      '-compression_level',
      '6',
      '-pix_fmt',
      'yuva420p',
      webpPath,
    ]);
    const beforeKb = Math.round(fs.statSync(srcPath).size / 1024);
    const afterKb = Math.round(fs.statSync(webpPath).size / 1024);
    console.log(
      '[media:optimize] Creative ' +
        path.basename(webpPath) +
        ': ' +
        beforeKb +
        ' KB -> ' +
        afterKb +
        ' KB'
    );
    convertedCreatives++;
  }
}

console.log(
  '[media:optimize] Done: ' +
    processedVideos +
    ' video slot(s) encoded to public/video/, ' +
    convertedPosters +
    ' static poster(s) converted to WebP, ' +
    convertedCreatives +
    ' creative(s) compressed to WebP.'
);
