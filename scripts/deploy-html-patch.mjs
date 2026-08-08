import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const SITE_URL = process.env.SITE_URL || 'https://hyperrealitycompany.com';
const SSH_HOST = process.env.SSH_HOST || '';
const SSH_USER = process.env.SSH_USER || '';
const SSH_PORT = process.env.SSH_PORT || '22';
const REMOTE_ROOT = process.env.REMOTE_ROOT || 'html/wp-content';
const RELEASE_DIR = process.env.RELEASE_DIR || 'react-home';

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36';

const apply = process.argv.includes('--apply');

function landingPages() {
  const roots = ['portfolio', 'productos', 'products'];
  const pages = [];
  for (const prefix of ['', 'en/']) {
    for (const root of roots) {
      const dir = path.join(distDir, prefix, root);
      if (!fs.existsSync(dir)) continue;
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue;
        const rel = `${prefix}${root}/${entry.name}/index.html`;
        if (fs.existsSync(path.join(distDir, rel))) pages.push(rel);
      }
    }
  }
  return pages.sort();
}

function fetchRemote(routePath) {
  try {
    return execFileSync('curl', ['-sS', '-A', USER_AGENT, `${SITE_URL}/${routePath}`], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

function sleep(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

const pages = landingPages();
if (pages.length === 0) {
  console.error('No hay landings en dist/. Ejecuta npm run build antes.');
  process.exit(1);
}

console.log(`Comparando ${pages.length} landings contra ${SITE_URL}\n`);

const stale = [];
for (const page of pages) {
  const route = page.replace(/index\.html$/, '');
  const local = fs.readFileSync(path.join(distDir, page), 'utf8');
  const remote = fetchRemote(route);

  if (remote === null) {
    console.log(`?  ${route} no se pudo consultar`);
    continue;
  }

  const localModal = (local.match(/data-detail-video-modal\b/g) ?? []).length;
  const remoteModal = (remote.match(/data-detail-video-modal\b/g) ?? []).length;
  const localExpand = (local.match(/data-detail-expand/g) ?? []).length;

  if (localModal !== remoteModal) {
    stale.push(page);
    console.log(
      `!  ${route} servidor=${remoteModal} nuevo=${localModal} (${localExpand} botones afectados)`,
    );
  }
  sleep(1200);
}

console.log(`\nDesactualizadas: ${stale.length} de ${pages.length}`);
if (stale.length === 0) {
  console.log('El servidor ya esta al dia.');
  process.exit(0);
}

const totalKb = Math.round(
  stale.reduce((sum, page) => sum + fs.statSync(path.join(distDir, page)).size, 0) / 1024,
);
console.log(`Peso a subir: ${totalKb} KB`);

if (!apply) {
  console.log('\nSimulacion. Para subirlas:');
  console.log('  SSH_HOST=... SSH_USER=... npm run deploy:html-patch -- --apply');
  process.exit(0);
}

if (!SSH_HOST || !SSH_USER) {
  console.error('\nFaltan SSH_HOST y SSH_USER en el entorno.');
  process.exit(1);
}

const remotePath = `${REMOTE_ROOT}/${RELEASE_DIR}`;
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const remoteScript = [
  'set -eu',
  `cd "$HOME/${remotePath}"`,
  ...stale.map((page) => `cp -p '${page}' '${page}.bak-${stamp}' 2>/dev/null || true`),
  'tar xzf -',
  `echo "Actualizados ${stale.length} archivos en ${remotePath}"`,
].join('; ');

console.log(`\nSubiendo a ${SSH_USER}@${SSH_HOST}:~/${remotePath}`);
console.log(`Respaldo de cada archivo como *.bak-${stamp}`);
console.log('Se te pedira la contrasena una sola vez.\n');

const tar = spawnSync('tar', ['czf', '-', '-C', distDir, ...stale], {
  maxBuffer: 256 * 1024 * 1024,
});
if (tar.status !== 0) {
  console.error('Fallo al empaquetar:', tar.stderr?.toString());
  process.exit(1);
}

const ssh = spawnSync('ssh', ['-p', SSH_PORT, `${SSH_USER}@${SSH_HOST}`, remoteScript], {
  input: tar.stdout,
  stdio: ['pipe', 'inherit', 'inherit'],
});

if (ssh.status !== 0) {
  console.error('El envio fallo.');
  process.exit(1);
}

console.log('\nVerificando por HTTP...');
let ok = 0;
for (const page of stale) {
  const route = page.replace(/index\.html$/, '');
  sleep(1200);
  const remote = fetchRemote(`${route}?patch=${stamp}`);
  const local = fs.readFileSync(path.join(distDir, page), 'utf8');
  const a = (remote?.match(/data-detail-video-modal\b/g) ?? []).length;
  const b = (local.match(/data-detail-video-modal\b/g) ?? []).length;
  console.log(`${a === b ? 'OK ' : 'NO '} ${route} servidor=${a} esperado=${b}`);
  if (a === b) ok += 1;
}

console.log(`\n${ok}/${stale.length} verificadas.`);
console.log('Recuerda purgar Cloudflare para que el publico lo vea.');
if (ok !== stale.length) process.exitCode = 1;
