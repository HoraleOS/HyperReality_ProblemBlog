import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const publicDir = path.resolve(process.cwd(), 'public');
const mediaDir = path.join(publicDir, 'media');

const VIDEO_SHORT_SIDES = [480, 720, 1080];
const IMAGE_WIDTHS = [480, 960, 1440];
const MAX_IMAGE_WIDTH = 1920;

const SOURCE_VIDEO_EXTS = new Set(['.mov', '.mp4', '.m4v', '.webm', '.mkv', '.avi']);
const SOURCE_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff', '.heic']);
const SERVED_VIDEO_EXTS = new Set(['.mp4']);
const SERVED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png']);

const GENERATED_PATTERN = /\.\d{2,4}\.(?:mp4|webm|avif|webp)$/i;

const ALPHA_PIX_FMTS = new Set([
  'rgba',
  'bgra',
  'argb',
  'abgr',
  'ya8',
  'ya16be',
  'ya16le',
  'yuva420p',
  'yuva422p',
  'yuva444p',
  'rgba64be',
  'rgba64le',
  'pal8',
]);

const RENDITION_SETTINGS = {
  480: { crf: '28', maxrate: '1200k', bufsize: '2400k', audio: '96k' },
  720: { crf: '26', maxrate: '2600k', bufsize: '5200k', audio: '128k' },
  1080: { crf: '24', maxrate: '4800k', bufsize: '9600k', audio: '128k' },
};

const MASTER_SCALE_FILTER =
  "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos";

const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(`--${name}`);
const readOption = (name, fallback) => {
  const prefix = `--${name}=`;
  const found = args.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
};

const only = readOption('only');
const preset = readOption('preset', 'medium');
const imageCrf = readOption('image-crf', '28');
const webpQuality = readOption('webp-quality', '82');
const force = hasFlag('force');
const dryRun = hasFlag('dry-run');

const pruneMastersRequested = hasFlag('prune-masters');
const apply = hasFlag('apply');
const stageFlags = ['raw', 'videos', 'images'].filter((stage) => hasFlag(stage));
const stages = pruneMastersRequested
  ? new Set()
  : stageFlags.length > 0
    ? new Set(stageFlags)
    : new Set(['raw', 'videos', 'images']);

const stats = { generated: 0, skipped: 0, failed: 0, sourceBytes: 0, outputBytes: 0 };

function walk(dir, onFile, { skipRaw = true } = {}) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (skipRaw && entry.name === 'raw') continue;
      walk(full, onFile, { skipRaw });
      continue;
    }
    onFile(full);
  }
}

function findRawDirs(dir) {
  const result = [];
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name === 'raw') result.push(full);
    else result.push(...findRawDirs(full));
  }
  return result;
}

function matchesFilter(file) {
  if (!only) return true;
  return path
    .relative(publicDir, file)
    .replace(/\\/g, '/')
    .toLowerCase()
    .includes(only.toLowerCase());
}

function isUpToDate(input, output) {
  if (force || !fs.existsSync(output)) return false;
  return fs.statSync(output).mtimeMs >= fs.statSync(input).mtimeMs;
}

function probe(file) {
  try {
    const raw = execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-select_streams',
        'v:0',
        '-show_entries',
        'stream=width,height,pix_fmt',
        '-of',
        'default=nw=1:nk=0',
        file,
      ],
      { encoding: 'utf8' },
    );
    const read = (key) => raw.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1];
    const width = Number(read('width'));
    const height = Number(read('height'));
    if (!width || !height) return undefined;
    return { width, height, pixFmt: read('pix_fmt') ?? '' };
  } catch {
    return undefined;
  }
}

function run(label, input, output, ffmpegArgs) {
  if (dryRun) {
    console.log(`· ${label}`);
    stats.skipped += 1;
    return;
  }
  try {
    execFileSync('ffmpeg', ffmpegArgs, { stdio: ['ignore', 'ignore', 'pipe'] });
    const size = fs.statSync(output).size;
    stats.generated += 1;
    stats.sourceBytes += fs.statSync(input).size;
    stats.outputBytes += size;
    console.log(`✓ ${label} (${(size / 1048576).toFixed(2)} MB)`);
  } catch (error) {
    stats.failed += 1;
    const detail = error.stderr ? String(error.stderr).trim().split('\n').at(-1) : error.message;
    console.error(`✗ ${label}: ${detail}`);
  }
}

function hasSiblingImage(videoPath) {
  return fs
    .readdirSync(path.dirname(videoPath))
    .some(
      (file) =>
        !GENERATED_PATTERN.test(file) && SERVED_IMAGE_EXTS.has(path.extname(file).toLowerCase()),
    );
}

function renditionPlan(shortSide) {
  const plan = [];
  for (const slot of VIDEO_SHORT_SIDES) {
    const actual = Math.min(slot, shortSide);
    if (plan.some((entry) => entry.actual === actual)) continue;
    plan.push({ slot, actual });
  }
  return plan;
}

function imageWidthsFor(intrinsicWidth) {
  const widths = IMAGE_WIDTHS.filter((width) => width < intrinsicWidth);
  return [...new Set([...widths, Math.min(intrinsicWidth, MAX_IMAGE_WIDTH)])].sort((a, b) => a - b);
}

function encodeMastersFromRaw() {
  const rawDirs = findRawDirs(mediaDir);
  const pending = rawDirs.flatMap((rawDir) =>
    fs
      .readdirSync(rawDir)
      .filter((file) => {
        const ext = path.extname(file).toLowerCase();
        return SOURCE_VIDEO_EXTS.has(ext) || SOURCE_IMAGE_EXTS.has(ext);
      })
      .map((file) => ({ rawDir, file })),
  );

  for (const { rawDir, file } of pending) {
    const input = path.join(rawDir, file);
    if (!matchesFilter(input)) continue;

    const outDir = path.dirname(rawDir);
    const ext = path.extname(file).toLowerCase();
    const base = path.basename(file, path.extname(file));
    const label = path.relative(mediaDir, outDir).replace(/\\/g, '/');

    if (SOURCE_VIDEO_EXTS.has(ext)) {
      const outVideo = path.join(outDir, `${base}.mp4`);
      const outPoster = path.join(outDir, `${base}.jpg`);

      if (!isUpToDate(input, outVideo)) {
        run(`${label}/${base}.mp4`, input, outVideo, [
          '-y',
          '-i',
          input,
          '-vf',
          MASTER_SCALE_FILTER,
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
        ]);
      } else {
        stats.skipped += 1;
      }

      if (fs.existsSync(outVideo) && !isUpToDate(outVideo, outPoster)) {
        run(`${label}/${base}.jpg`, outVideo, outPoster, [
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
        ]);
      }
      continue;
    }

    const outImage = path.join(outDir, `${base}.jpg`);
    if (isUpToDate(input, outImage)) {
      stats.skipped += 1;
      continue;
    }
    run(`${label}/${base}.jpg`, input, outImage, [
      '-y',
      '-i',
      input,
      '-vf',
      MASTER_SCALE_FILTER,
      '-q:v',
      '3',
      outImage,
    ]);
  }
}

function encodeVideoRenditions() {
  const sources = [];
  walk(mediaDir, (file) => {
    if (GENERATED_PATTERN.test(path.basename(file))) return;
    if (!SERVED_VIDEO_EXTS.has(path.extname(file).toLowerCase())) return;
    if (!matchesFilter(file)) return;
    sources.push(file);
  });

  for (const input of sources) {
    const info = probe(input);
    if (!info) {
      console.error(`✗ no se pudo leer ${path.relative(publicDir, input)}`);
      stats.failed += 1;
      continue;
    }

    const extension = path.extname(input);
    const base = input.slice(0, -extension.length);
    const shortSide = Math.min(info.width, info.height);
    const label = path.relative(mediaDir, input).replace(/\\/g, '/');

    if (!hasSiblingImage(input)) {
      run(`${label} → poster`, input, `${base}.jpg`, [
        '-y',
        '-i',
        input,
        '-vf',
        'select=eq(n\\,0)',
        '-frames:v',
        '1',
        '-update',
        '1',
        '-q:v',
        '3',
        `${base}.jpg`,
      ]);
    }

    for (const { slot, actual } of renditionPlan(shortSide)) {
      const output = `${base}.${slot}${extension}`;
      if (isUpToDate(input, output)) {
        stats.skipped += 1;
        continue;
      }

      const settings = RENDITION_SETTINGS[slot];
      const scale = `scale=w='if(gt(iw,ih),-2,trunc(min(${actual},iw)/2)*2)':h='if(gt(iw,ih),trunc(min(${actual},ih)/2)*2,-2)':flags=lanczos`;

      run(`${label} → ${slot}p`, input, output, [
        '-y',
        '-i',
        input,
        '-vf',
        scale,
        '-c:v',
        'libx264',
        '-profile:v',
        'high',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        settings.crf,
        '-maxrate',
        settings.maxrate,
        '-bufsize',
        settings.bufsize,
        '-preset',
        preset,
        '-g',
        '60',
        '-map',
        '0:v:0',
        '-map',
        '0:a?',
        '-c:a',
        'aac',
        '-b:a',
        settings.audio,
        '-movflags',
        '+faststart',
        output,
      ]);
    }
  }
}

function isUsable(file) {
  try {
    return fs.statSync(file).size > 0;
  } catch {
    return false;
  }
}

function pruneMasters() {
  const sources = [];
  walk(mediaDir, (file) => {
    if (GENERATED_PATTERN.test(path.basename(file))) return;
    if (!SERVED_VIDEO_EXTS.has(path.extname(file).toLowerCase())) return;
    if (!matchesFilter(file)) return;
    sources.push(file);
  });

  let removed = 0;
  let freed = 0;
  let kept = 0;

  for (const input of sources) {
    const label = path.relative(mediaDir, input).replace(/\\/g, '/');
    const info = probe(input);
    if (!info) {
      console.log(`· conservado ${label}: no se pudo leer con ffprobe`);
      kept += 1;
      continue;
    }

    const extension = path.extname(input);
    const base = input.slice(0, -extension.length);
    const plan = renditionPlan(Math.min(info.width, info.height));
    const missing = plan.filter(({ slot }) => !isUsable(`${base}.${slot}${extension}`));

    if (missing.length > 0) {
      console.log(
        `· conservado ${label}: faltan renditions ${missing.map((entry) => entry.slot).join(', ')}`,
      );
      kept += 1;
      continue;
    }

    if (!hasSiblingImage(input)) {
      console.log(`· conservado ${label}: no tiene poster`);
      kept += 1;
      continue;
    }

    const size = fs.statSync(input).size;
    if (!apply) {
      console.log(`· se borraria ${label} (${(size / 1048576).toFixed(2)} MB)`);
      removed += 1;
      freed += size;
      continue;
    }

    fs.rmSync(input);
    console.log(`✓ borrado ${label} (${(size / 1048576).toFixed(2)} MB)`);
    removed += 1;
    freed += size;
  }

  console.log(
    `\n${apply ? 'borrados' : 'se borrarian'}: ${removed} | conservados: ${kept} | espacio: ${(freed / 1048576).toFixed(1)} MB`,
  );
  if (!apply) console.log('Simulacion. Repite con --apply para borrar.');
}

function encodeImageVariants() {
  const sources = [];
  for (const root of ['media', 'logos', 'images']) {
    walk(path.join(publicDir, root), (file) => {
      if (GENERATED_PATTERN.test(path.basename(file))) return;
      if (!SERVED_IMAGE_EXTS.has(path.extname(file).toLowerCase())) return;
      if (!matchesFilter(file)) return;
      sources.push(file);
    });
  }

  for (const input of sources) {
    const info = probe(input);
    if (!info) {
      console.error(`✗ no se pudo leer ${path.relative(publicDir, input)}`);
      stats.failed += 1;
      continue;
    }

    const extension = path.extname(input);
    const base = input.slice(0, -extension.length);
    const hasAlpha = ALPHA_PIX_FMTS.has(info.pixFmt);
    const label = path.relative(publicDir, input).replace(/\\/g, '/');

    for (const width of imageWidthsFor(info.width)) {
      const webp = `${base}.${width}.webp`;
      if (isUpToDate(input, webp)) {
        stats.skipped += 1;
      } else {
        run(`${label} → ${width}w webp`, input, webp, [
          '-y',
          '-i',
          input,
          '-vf',
          `scale='min(${width},iw)':-2:flags=lanczos`,
          '-c:v',
          'libwebp',
          '-quality',
          webpQuality,
          '-compression_level',
          '6',
          webp,
        ]);
      }

      if (hasAlpha) continue;

      const avif = `${base}.${width}.avif`;
      if (isUpToDate(input, avif)) {
        stats.skipped += 1;
        continue;
      }
      run(`${label} → ${width}w avif`, input, avif, [
        '-y',
        '-i',
        input,
        '-vf',
        `scale='min(${width},iw)':-2:flags=lanczos`,
        '-c:v',
        'libaom-av1',
        '-crf',
        imageCrf,
        '-cpu-used',
        '5',
        '-still-picture',
        '1',
        '-pix_fmt',
        'yuv444p',
        avif,
      ]);
    }
  }
}

if (!fs.existsSync(publicDir)) {
  console.error(`No existe ${publicDir}.`);
  process.exit(1);
}

if (pruneMastersRequested) {
  console.log('\n── Poda de archivos maestro ──');
  pruneMasters();
  process.exit(stats.failed > 0 ? 1 : 0);
}

if (stages.has('raw')) {
  console.log('\n── Masters desde raw/ ──');
  encodeMastersFromRaw();
}

if (stages.has('videos')) {
  console.log('\n── Renditions de video (480 / 720 / 1080) ──');
  encodeVideoRenditions();
}

if (stages.has('images')) {
  console.log('\n── Variantes de imagen (AVIF / WebP) ──');
  encodeImageVariants();
}

console.log('\n── Resumen ──');
console.log(
  `generados: ${stats.generated} | omitidos: ${stats.skipped} | fallidos: ${stats.failed}`,
);
if (stats.generated > 0) {
  console.log(
    `fuente: ${(stats.sourceBytes / 1048576).toFixed(1)} MB → salida: ${(stats.outputBytes / 1048576).toFixed(1)} MB`,
  );
}
if (stats.failed > 0) process.exitCode = 1;
