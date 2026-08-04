import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const mediaDir = path.resolve(process.cwd(), 'public', 'media');

const VIDEO_EXTS = new Set(['.mov', '.mp4', '.m4v', '.webm', '.mkv', '.avi']);
const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.heic']);
const SCALE_FILTER =
  "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos";

function findRawDirs(dir) {
  const result = [];
  if (!fs.existsSync(dir)) return result;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name === 'raw') {
      result.push(full);
    } else {
      result.push(...findRawDirs(full));
    }
  }

  return result;
}

if (!fs.existsSync(mediaDir)) {
  console.error(`No existe ${mediaDir}.`);
  process.exit(1);
}

const rawDirs = findRawDirs(mediaDir);
const pending = rawDirs.flatMap((rawDir) =>
  fs
    .readdirSync(rawDir)
    .filter(
      (f) =>
        VIDEO_EXTS.has(path.extname(f).toLowerCase()) ||
        IMAGE_EXTS.has(path.extname(f).toLowerCase()),
    )
    .map((f) => ({ rawDir, file: f })),
);

if (pending.length === 0) {
  console.log(
    'No se encontraron archivos crudos en ninguna carpeta "raw/" dentro de public/media/.',
  );
  process.exit(0);
}

for (const { rawDir, file } of pending) {
  const outDir = path.dirname(rawDir);
  const ext = path.extname(file).toLowerCase();
  const base = path.basename(file, path.extname(file));
  const input = path.join(rawDir, file);
  const label = path.relative(mediaDir, outDir);

  if (VIDEO_EXTS.has(ext)) {
    const outVideo = path.join(outDir, `${base}.mp4`);
    const outPoster = path.join(outDir, `${base}.jpg`);

    console.log(`\n▶ ${label}/${file} → ${base}.mp4`);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        input,
        '-vf',
        SCALE_FILTER,
        '-c:v',
        'libx264',
        '-profile:v',
        'high',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '23',
        '-preset',
        'slow',
        '-map',
        '0:v:0',
        '-map',
        '0:a?',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-movflags',
        '+faststart',
        outVideo,
      ],
      { stdio: 'inherit' },
    );

    console.log(`▶ poster → ${base}.jpg`);
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-i',
        outVideo,
        '-vf',
        'select=eq(n\\,0)',
        '-frames:v',
        '1',
        '-update',
        '1',
        '-q:v',
        '3',
        outPoster,
      ],
      { stdio: 'inherit' },
    );

    const sizeMb = (fs.statSync(outVideo).size / (1024 * 1024)).toFixed(2);
    console.log(`✓ ${label}/${base}.mp4 (${sizeMb} MB) + ${base}.jpg`);
  } else {
    const outImage = path.join(outDir, `${base}.jpg`);

    console.log(`\n▶ ${label}/${file} → ${base}.jpg`);
    execFileSync('ffmpeg', ['-y', '-i', input, '-vf', SCALE_FILTER, '-q:v', '3', outImage], {
      stdio: 'inherit',
    });

    const sizeKb = (fs.statSync(outImage).size / 1024).toFixed(0);
    console.log(`✓ ${label}/${base}.jpg (${sizeKb} KB)`);
  }
}

console.log('\nListo. Los archivos optimizados aparecerán automáticamente en su tarjeta.');
