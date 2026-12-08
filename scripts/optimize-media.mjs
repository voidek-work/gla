import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const rawDir = path.join(rootDir, 'raw-video');
const videoOutDir = path.join(rootDir, 'public', 'video');
const postersDir = path.join(rootDir, 'public', 'img', 'posters');

const SLOTS = [
  { slot: 'hero', maxWidth: 1920, crfMp4: 25, crfWebm: 33 },
  { slot: 'hero-mobile', maxWidth: 1080, crfMp4: 26, crfWebm: 34 },
  { slot: 'diagnostics', maxWidth: 1920, crfMp4: 26, crfWebm: 34 },
  { slot: 'vin-parts', maxWidth: 1920, crfMp4: 26, crfWebm: 34 },
  { slot: 'equipment', maxWidth: 1920, crfMp4: 26, crfWebm: 34 },
  { slot: 'whatsapp-report', maxWidth: 720, crfMp4: 27, crfWebm: 35 },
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

  const scaleFilter = "scale='min(" + cfg.maxWidth + ",iw)':-2";
  const mp4Out = path.join(videoOutDir, cfg.slot + '.mp4');
  const webmOut = path.join(videoOutDir, cfg.slot + '.webm');
  const posterOut = path.join(videoOutDir, cfg.slot + '-poster.webp');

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
    scaleFilter,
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
    '-vf',
    scaleFilter,
    webmOut,
  ]);

  runFfmpeg(['-i', input, '-vframes', '1', '-q:v', '82', '-vf', scaleFilter, posterOut]);
  processedVideos++;
}

let convertedPosters = 0;
if (fs.existsSync(postersDir)) {
  for (const file of fs.readdirSync(postersDir)) {
    if (!file.endsWith('.jpg') && !file.endsWith('.jpeg') && !file.endsWith('.png')) continue;
    const srcPath = path.join(postersDir, file);
    const webpPath = path.join(postersDir, file.replace(/\.(jpg|jpeg|png)$/i, '.webp'));
    const needsBuild =
      !fs.existsSync(webpPath) || fs.statSync(srcPath).mtimeMs > fs.statSync(webpPath).mtimeMs;
    if (!needsBuild) continue;

    console.log('[media:optimize] Converting poster ' + file + ' -> ' + path.basename(webpPath));
    runFfmpeg(['-i', srcPath, '-q:v', '82', webpPath]);
    convertedPosters++;
  }
}

console.log(
  '[media:optimize] Done: ' +
    processedVideos +
    ' video slot(s) encoded to public/video/, ' +
    convertedPosters +
    ' static poster(s) converted to WebP.'
);
