import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const videosDir = path.resolve(process.cwd(), 'public', 'videos');
const rawDir = path.join(videosDir, 'raw');

if (!fs.existsSync(rawDir)) {
  console.error(`No existe ${rawDir}. Crea la carpeta y coloca los crudos con el nombre del slug.`);
  process.exit(1);
}

const VIDEO_EXTS = new Set(['.mov', '.mp4', '.m4v', '.webm', '.mkv', '.avi']);

const files = fs.readdirSync(rawDir).filter((f) => VIDEO_EXTS.has(path.extname(f).toLowerCase()));

if (files.length === 0) {
  console.log('No se encontraron videos crudos en public/videos/raw/.');
  process.exit(0);
}

const scaleFilter =
  'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2';

for (const file of files) {
  const slug = path.basename(file, path.extname(file));
  const input = path.join(rawDir, file);
  const outVideo = path.join(videosDir, `${slug}.mp4`);
  const outPoster = path.join(videosDir, `${slug}.jpg`);

  console.log(`\n▶ ${file} → ${slug}.mp4`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      input,
      '-vf',
      scaleFilter,
      '-c:v',
      'libx264',
      '-profile:v',
      'high',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      '24',
      '-preset',
      'slow',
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

  console.log(`▶ poster → ${slug}.jpg`);
  execFileSync(
    'ffmpeg',
    ['-y', '-i', outVideo, '-vf', 'select=eq(n\\,0)', '-frames:v', '1', '-q:v', '3', outPoster],
    { stdio: 'inherit' },
  );

  const sizeMb = (fs.statSync(outVideo).size / (1024 * 1024)).toFixed(2);
  console.log(`✓ ${slug}.mp4 (${sizeMb} MB) + ${slug}.jpg`);
}

console.log('\nListo. Los videos aparecerán automáticamente en la sección.');
