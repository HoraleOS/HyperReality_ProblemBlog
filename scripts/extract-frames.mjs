import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const publicDir = path.resolve(process.cwd(), 'public');
const sequencesDir = path.join(publicDir, 'media', 'sequences');

const IMAGE_WIDTHS = [480, 960, 1440];
const MAX_IMAGE_WIDTH = 1920;
const SUPPORTED_FORMATS = ['avif', 'webp', 'jpg'];
const DEFAULT_FORMATS = ['avif', 'webp'];
const FRAME_PAD = 4;
const MANIFEST_FILE = 'manifest.json';

const SOURCE_VIDEO_EXTS = new Set(['.mov', '.mp4', '.m4v', '.webm', '.mkv', '.avi']);
const FRAME_PATTERN = /^\d+\.(?:avif|webp|jpg)$/i;

const args = process.argv.slice(2);
const hasFlag = (name) => args.includes(`--${name}`);
const readOption = (name, fallback) => {
  const prefix = `--${name}=`;
  const found = args.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : fallback;
};

const only = readOption('only');
const fpsOption = Number(readOption('fps', '30'));
const framesOption = Number(readOption('frames', '0'));
const imageCrf = readOption('image-crf', '32');
const webpQuality = readOption('webp-quality', '78');
const jpegQuality = readOption('jpeg-quality', '4');
const cpuUsed = readOption('cpu-used', '6');
const pixFmt = readOption('pix-fmt', 'yuv420p');
const synthetic = readOption('synthetic');
const syntheticFrames = Number(readOption('synthetic-frames', '60'));
const force = hasFlag('force');
const dryRun = hasFlag('dry-run');

const widths = readOption('widths')
  ? readOption('widths')
      .split(',')
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isFinite(value) && value > 0)
  : IMAGE_WIDTHS;

const formats = readOption('formats')
  ? readOption('formats')
      .split(',')
      .map((value) => value.trim().toLowerCase())
      .filter((value) => SUPPORTED_FORMATS.includes(value))
      .sort((a, b) => SUPPORTED_FORMATS.indexOf(a) - SUPPORTED_FORMATS.indexOf(b))
  : DEFAULT_FORMATS;

const stats = { generated: 0, skipped: 0, failed: 0, outputBytes: 0 };

function matchesFilter(name) {
  if (!only) return true;
  return name.toLowerCase().includes(only.toLowerCase());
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
        'stream=width,height',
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
    return { width, height };
  } catch {
    return undefined;
  }
}

function probeDuration(file) {
  try {
    const raw = execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file],
      { encoding: 'utf8' },
    );
    const value = Number(String(raw).trim());
    return Number.isFinite(value) && value > 0 ? value : undefined;
  } catch {
    return undefined;
  }
}

function widthsFor(intrinsicWidth) {
  const ceiling = Math.min(intrinsicWidth, MAX_IMAGE_WIDTH, Math.max(...widths));
  const usable = widths.filter((width) => width < ceiling);
  return [...new Set([...usable, ceiling])].sort((a, b) => a - b);
}

function listFrames(dir, format) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => FRAME_PATTERN.test(file) && file.toLowerCase().endsWith(`.${format}`))
    .sort();
}

function clearFrames(dir, format) {
  for (const file of listFrames(dir, format)) fs.rmSync(path.join(dir, file));
}

function isUpToDate(input, output) {
  if (force || !fs.existsSync(output)) return false;
  return fs.statSync(output).mtimeMs >= fs.statSync(input).mtimeMs;
}

function directorySize(dir, format) {
  return listFrames(dir, format).reduce(
    (total, file) => total + fs.statSync(path.join(dir, file)).size,
    0,
  );
}

function encoderArgs(format) {
  if (format === 'avif') {
    return [
      '-c:v',
      'libaom-av1',
      '-crf',
      imageCrf,
      '-cpu-used',
      cpuUsed,
      '-still-picture',
      '1',
      '-pix_fmt',
      pixFmt,
    ];
  }
  if (format === 'jpg') {
    return ['-c:v', 'mjpeg', '-q:v', jpegQuality, '-pix_fmt', 'yuvj420p'];
  }
  return ['-c:v', 'libwebp', '-quality', webpQuality, '-compression_level', '6'];
}

function pruneForeignFrames(dir) {
  if (!fs.existsSync(dir)) return 0;

  let removed = 0;
  for (const file of fs.readdirSync(dir)) {
    if (!FRAME_PATTERN.test(file)) continue;
    if (formats.includes(path.extname(file).slice(1).toLowerCase())) continue;
    if (!dryRun) fs.rmSync(path.join(dir, file));
    removed += 1;
  }
  return removed;
}

function ffmpeg(args) {
  execFileSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] });
}

function encodeSequence(input, outDir, format, fps, width) {
  const filter = `fps=${fps},scale='min(${width},iw)':-2:flags=lanczos`;

  if (format !== 'avif') {
    ffmpeg([
      '-y',
      '-i',
      input,
      '-vf',
      filter,
      ...encoderArgs(format),
      '-f',
      'image2',
      path.join(outDir, `%0${FRAME_PAD}d.${format}`),
    ]);
    return;
  }

  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'hr-frames-'));

  try {
    ffmpeg([
      '-y',
      '-i',
      input,
      '-vf',
      filter,
      '-f',
      'image2',
      path.join(staging, `%0${FRAME_PAD}d.png`),
    ]);

    const pngs = fs
      .readdirSync(staging)
      .filter((file) => file.endsWith('.png'))
      .sort();

    for (const png of pngs) {
      ffmpeg([
        '-y',
        '-i',
        path.join(staging, png),
        ...encoderArgs('avif'),
        path.join(outDir, png.replace(/\.png$/, '.avif')),
      ]);
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

function extract(label, input, outDir, format, fps, width) {
  if (dryRun) {
    console.log(`· ${label}`);
    stats.skipped += 1;
    return;
  }

  fs.mkdirSync(outDir, { recursive: true });
  clearFrames(outDir, format);

  try {
    encodeSequence(input, outDir, format, fps, width);
    const size = directorySize(outDir, format);
    const count = listFrames(outDir, format).length;
    stats.generated += count;
    stats.outputBytes += size;
    console.log(`✓ ${label}: ${count} frames (${(size / 1048576).toFixed(2)} MB)`);
  } catch (error) {
    stats.failed += 1;
    const detail = error.stderr ? String(error.stderr).trim().split('\n').at(-1) : error.message;
    console.error(`✗ ${label}: ${detail}`);
  }
}

function createSynthetic(name, frames) {
  const rawDir = path.join(sequencesDir, name, 'raw');
  const output = path.join(rawDir, `${name}.mp4`);
  const rate = 30;
  const duration = (frames / rate).toFixed(4);

  if (dryRun) {
    console.log(`· sintetico ${name} (${frames} frames)`);
    return;
  }

  fs.mkdirSync(rawDir, { recursive: true });

  try {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-f',
        'lavfi',
        '-i',
        `testsrc2=size=1920x1080:rate=${rate}:duration=${duration}`,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-crf',
        '18',
        '-preset',
        'veryfast',
        output,
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    console.log(`✓ fuente sintetica ${name}.mp4 (${frames} frames)`);
  } catch (error) {
    stats.failed += 1;
    const detail = error.stderr ? String(error.stderr).trim().split('\n').at(-1) : error.message;
    console.error(`✗ fuente sintetica ${name}: ${detail}`);
  }
}

function findSource(rawDir) {
  if (!fs.existsSync(rawDir)) return undefined;
  const file = fs
    .readdirSync(rawDir)
    .sort()
    .find((entry) => SOURCE_VIDEO_EXTS.has(path.extname(entry).toLowerCase()));
  return file ? path.join(rawDir, file) : undefined;
}

function buildManifest(name, source, plan) {
  const reference = plan[0];
  const frames = listFrames(reference.dir, formats[0]).length;
  if (frames === 0) return undefined;

  const variants = [];
  for (const entry of plan) {
    const first = listFrames(entry.dir, formats[0])[0];
    if (!first) continue;
    const size = probe(path.join(entry.dir, first));
    if (!size) continue;
    variants.push({
      src: `/media/sequences/${name}/${entry.width}`,
      shortSide: Math.min(size.width, size.height),
      width: size.width,
      height: size.height,
    });
  }

  if (variants.length === 0) return undefined;

  const master = probe(source);

  return {
    name,
    frames,
    pad: FRAME_PAD,
    width: master?.width ?? variants.at(-1).width,
    height: master?.height ?? variants.at(-1).height,
    formats,
    variants: variants.sort((a, b) => a.shortSide - b.shortSide),
  };
}

function processSequence(name) {
  const dir = path.join(sequencesDir, name);
  const source = findSource(path.join(dir, 'raw'));

  if (!source) {
    console.log(`· ${name}: sin video en raw/`);
    return;
  }

  const info = probe(source);
  const duration = probeDuration(source);
  if (!info || !duration) {
    console.error(`✗ ${name}: no se pudo leer con ffprobe`);
    stats.failed += 1;
    return;
  }

  const fps = framesOption > 0 ? framesOption / duration : fpsOption;
  const plan = widthsFor(info.width).map((width) => ({
    width,
    dir: path.join(dir, String(width)),
  }));

  for (const entry of plan) {
    for (const format of formats) {
      const first = path.join(entry.dir, `${'1'.padStart(FRAME_PAD, '0')}.${format}`);
      if (isUpToDate(source, first)) {
        stats.skipped += 1;
        continue;
      }
      extract(`${name} → ${entry.width}w ${format}`, source, entry.dir, format, fps, entry.width);
    }

    const orphans = pruneForeignFrames(entry.dir);
    if (orphans > 0) {
      console.log(`· ${name} → ${entry.width}w: ${orphans} frames de formatos retirados`);
    }
  }

  if (dryRun) return;

  const manifest = buildManifest(name, source, plan);
  if (!manifest) {
    console.error(`✗ ${name}: no se generaron frames, manifest omitido`);
    stats.failed += 1;
    return;
  }

  fs.writeFileSync(path.join(dir, MANIFEST_FILE), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`✓ ${name}/${MANIFEST_FILE}: ${manifest.frames} frames`);
}

if (!fs.existsSync(publicDir)) {
  console.error(`No existe ${publicDir}.`);
  process.exit(1);
}

if (formats.length === 0 || widths.length === 0) {
  console.error('Formatos o anchos invalidos.');
  process.exit(1);
}

if (synthetic) {
  console.log('\n── Fuente sintetica ──');
  createSynthetic(synthetic, syntheticFrames);
}

fs.mkdirSync(sequencesDir, { recursive: true });

const names = fs
  .readdirSync(sequencesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && matchesFilter(entry.name))
  .map((entry) => entry.name)
  .sort();

if (names.length === 0) {
  console.log(`\nNo hay secuencias en ${path.relative(process.cwd(), sequencesDir)}.`);
}

for (const name of names) {
  console.log(`\n── ${name} ──`);
  processSequence(name);
}

console.log('\n── Resumen ──');
console.log(
  `frames generados: ${stats.generated} | omitidos: ${stats.skipped} | fallidos: ${stats.failed}`,
);
if (stats.outputBytes > 0) {
  console.log(`salida: ${(stats.outputBytes / 1048576).toFixed(1)} MB`);
}
if (stats.failed > 0) process.exitCode = 1;
