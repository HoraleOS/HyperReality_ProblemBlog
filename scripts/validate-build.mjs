import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const DIST_URL = new URL('../dist/', import.meta.url);
const ASSETS_URL = new URL('_astro/', DIST_URL);
const SOURCE_MODEL_URL = new URL('../public/models/statue-humanoid.glb', import.meta.url);
const BUILT_MODEL_URL = new URL('models/statue-humanoid.glb', DIST_URL);
const INDEX_URLS = [new URL('index.html', DIST_URL), new URL('en/index.html', DIST_URL)];
const SITE_URL = new URL(process.env.SITE_URL || 'https://hyperrealitycompany.com');
const KIB = 1024;
const ARTICLE_PAGE = /^(articulos|en\/articles)\/(?!\d+\/)[^/]+\/index\.html$/;
const PROSE_MIN_CHARS = 200;
const PROSE_BLOCK = /<(p|h2|h3|h4|ul|ol|blockquote|figure|table|pre)[\s>]/i;
const SPANISH_MARKERS =
  /\b(que|de|la|el|los|las|una|con|para|por|del|como|pero|sin|este|esta|son|más)\b/gi;
const ENGLISH_MARKERS =
  /\b(the|and|for|with|that|this|from|your|are|their|which|about|into|these|when|been)\b/gi;
const LANGUAGE_MARGIN = 1.5;
const VIDEO_BLOCK = /<video\b([^>]*)>([\s\S]*?)<\/video>/gi;
const SMART_IMAGE_BLOCK = /<picture\b[^>]*\bdata-smart-image\b[^>]*>([\s\S]*?)<\/picture>/gi;
const REMOTE_SOURCE = /^(?:https?:)?\/\//i;

const budgets = {
  standard: { raw: 500000, gzip: 150 * KIB, brotli: 125 * KIB },
  statueGraph: { raw: 900 * KIB, gzip: 245 * KIB, brotli: 210 * KIB },
  statueHydration: { raw: 1100 * KIB, gzip: 310 * KIB, brotli: 265 * KIB },
};

function digest(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

function compressedSizes(bytes) {
  return {
    raw: bytes.length,
    gzip: gzipSync(bytes, { level: 9 }).length,
    brotli: brotliCompressSync(bytes, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
    }).length,
  };
}

function enforceBudget(name, sizes, budget) {
  for (const format of ['raw', 'gzip', 'brotli']) {
    if (sizes[format] > budget[format]) {
      throw new Error(
        `${name} supera el presupuesto ${format}: ${sizes[format]} > ${budget[format]} bytes`,
      );
    }
  }
}

function importedScripts(source) {
  const patterns = [
    /\bfrom\s*["']\.\/([^"']+\.js)["']/g,
    /\bimport\s*["']\.\/([^"']+\.js)["']/g,
    /\bimport\s*\(\s*["']\.\/([^"']+\.js)["']\s*\)/g,
  ];
  const imports = new Set();

  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) imports.add(match[1]);
  }

  return imports;
}

function sumMeasurements(names, measurementsByName) {
  return [...names].reduce(
    (total, name) => {
      const measurement = measurementsByName.get(name);
      if (!measurement) throw new Error(`No se pudo medir el bundle ${name}`);
      total.raw += measurement.raw;
      total.gzip += measurement.gzip;
      total.brotli += measurement.brotli;
      return total;
    },
    { raw: 0, gzip: 0, brotli: 0 },
  );
}

function resolveScriptGraph(entryNames, sources) {
  const graphNames = new Set();
  const pendingScripts = [...entryNames];

  while (pendingScripts.length > 0) {
    const name = pendingScripts.pop();
    if (!name || graphNames.has(name)) continue;
    const source = sources.get(name);
    if (!source) throw new Error(`El bundle ${name} no existe en el build`);

    graphNames.add(name);
    pendingScripts.push(...importedScripts(source));
  }

  return graphNames;
}

async function findHtmlFiles(directoryUrl) {
  const files = [];
  const entries = await readdir(directoryUrl, { withFileTypes: true });

  for (const entry of entries) {
    const entryUrl = new URL(entry.isDirectory() ? `${entry.name}/` : entry.name, directoryUrl);
    if (entry.isDirectory()) {
      files.push(...(await findHtmlFiles(entryUrl)));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(entryUrl);
    }
  }

  return files;
}

function expectedCanonicalUrl(htmlUrl) {
  const relativePath = decodeURIComponent(htmlUrl.pathname.slice(DIST_URL.pathname.length));
  const routePath =
    relativePath === 'index.html' ? '/' : `/${relativePath.replace(/index\.html$/, '')}`;
  return new URL(routePath, SITE_URL).href;
}

function validatePageMetadata(indexHtml, pageName, expectedUrl) {
  const metadata = [
    ['canonical', /<link rel="canonical" href="([^"]+)"/],
    ['Open Graph', /<meta property="og:url" content="([^"]+)"/],
    ['Twitter', /<meta property="twitter:url" content="([^"]+)"/],
  ];

  for (const [label, pattern] of metadata) {
    const actualUrl = indexHtml.match(pattern)?.[1];
    if (!actualUrl) throw new Error(`${pageName} no declara URL ${label}`);
    if (actualUrl !== expectedUrl) {
      throw new Error(`${pageName} declara URL ${label} incorrecta: ${actualUrl}`);
    }
  }
}

function extractProse(indexHtml, pageName) {
  const opening = indexHtml.match(/<div data-blog-prose[^>]*>/);
  if (!opening) throw new Error(`${pageName} no expone el contenedor de prosa`);

  const start = opening.index + opening[0].length;
  const containers = /<(\/?)div\b[^>]*>/g;
  containers.lastIndex = start;
  let depth = 1;

  for (let match = containers.exec(indexHtml); match; match = containers.exec(indexHtml)) {
    depth += match[1] ? -1 : 1;
    if (depth === 0) return indexHtml.slice(start, match.index);
  }

  throw new Error(`${pageName} tiene el contenedor de prosa sin cerrar`);
}

function validateArticleProse(indexHtml, pageName) {
  const prose = extractProse(indexHtml, pageName);

  const text = prose
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length < PROSE_MIN_CHARS) {
    throw new Error(
      `${pageName} tiene la prosa vacia o demasiado corta: ${text.length} caracteres`,
    );
  }
  if (!PROSE_BLOCK.test(prose)) throw new Error(`${pageName} no tiene bloques de contenido`);

  const forbidden = [
    ['scripts', /<script/i],
    ['iframes', /<iframe/i],
    ['contenedores del editor', /<div/i],
    ['estilos en linea', /\sstyle\s*=/i],
    ['clases heredadas', /\sclass\s*=/i],
    ['atributos data heredados', /\sdata-[a-z-]+\s*=/i],
  ];

  for (const [label, pattern] of forbidden) {
    if (pattern.test(prose)) throw new Error(`${pageName} conserva ${label} despues de sanear`);
  }

  const ids = [...prose.matchAll(/<h2 id="([^"]+)"/gi)].map((match) => match[1]);
  if (ids.length !== new Set(ids).size) {
    throw new Error(`${pageName} repite identificadores de encabezado`);
  }

  return {
    withoutParagraph: !/<p[\s>]/i.test(prose),
    language: detectLanguage(text),
  };
}

function validateLazyMedia(indexHtml, pageName, prose) {
  const markup = prose ? indexHtml.replace(prose, '') : indexHtml;
  let count = 0;

  for (const match of markup.matchAll(VIDEO_BLOCK)) {
    const [, attributes, inner] = match;
    count += 1;

    const eagerAttributes = attributes.replace(/\sdata-smart-video-src\s*=\s*"[^"]*"/gi, '');
    if (/\ssrc\s*=/i.test(eagerAttributes)) {
      throw new Error(`${pageName} publica un <video> con src directo y rompe la carga diferida`);
    }
    if (/\sautoplay[\s=>]/i.test(attributes)) {
      throw new Error(`${pageName} publica un <video> con autoplay nativo`);
    }
    if (/<source\b/i.test(inner)) {
      throw new Error(`${pageName} publica un <video> con <source> y rompe la carga diferida`);
    }

    const fallback = attributes.match(/\sdata-smart-video-src\s*=\s*"([^"]*)"/i)?.[1];
    if (
      fallback &&
      !REMOTE_SOURCE.test(fallback) &&
      !/\sdata-smart-video-sources\s*=/i.test(attributes)
    ) {
      throw new Error(
        `${pageName} publica ${fallback} sin renditions: ejecuta npm run optimize:media`,
      );
    }
  }

  for (const match of markup.matchAll(SMART_IMAGE_BLOCK)) {
    const inner = match[1];
    const source = inner.match(/<img\b[^>]*\ssrc\s*=\s*"([^"]*)"/i)?.[1];
    if (!source || REMOTE_SOURCE.test(source)) continue;
    if (/<source\b/i.test(inner)) continue;

    throw new Error(`${pageName} publica ${source} sin variantes: ejecuta npm run optimize:media`);
  }

  return count;
}

function detectLanguage(text) {
  const spanish = (text.match(SPANISH_MARKERS) ?? []).length;
  const english = (text.match(ENGLISH_MARKERS) ?? []).length;

  if (spanish >= english * LANGUAGE_MARGIN && spanish > 20) return 'es';
  if (english >= spanish * LANGUAGE_MARGIN && english > 20) return 'en';
  return '';
}

function reportContentWarnings(pages) {
  const withoutParagraph = pages.filter((page) => page.withoutParagraph).map((page) => page.name);
  const mistagged = pages
    .filter(
      (page) => page.language && page.language !== (page.name.startsWith('en/') ? 'en' : 'es'),
    )
    .map((page) => page.name);

  if (withoutParagraph.length === 0 && mistagged.length === 0) return;

  console.warn('\nAvisos de contenido del CMS, sin efecto sobre el build:');
  if (withoutParagraph.length > 0) {
    console.warn(
      `- ${withoutParagraph.length} articulos sin ningun parrafo, redactados con encabezados`,
    );
    for (const name of withoutParagraph) console.warn(`    ${name}`);
  }
  if (mistagged.length > 0) {
    console.warn(`- ${mistagged.length} articulos publicados en el idioma equivocado`);
    for (const name of mistagged) console.warn(`    ${name}`);
  }
}

function validateStatueIsland(indexHtml, pageName, statueScript) {
  const statueIsland = indexHtml.match(
    /<astro-island\b[^>]*component-url="\/_astro\/StatueScene\.[^"]+\.js"[^>]*>/,
  )?.[0];
  if (!statueIsland) throw new Error(`No se encontro StatueScene en ${pageName}`);
  if (!statueIsland.includes(`component-url="/_astro/${statueScript}"`)) {
    throw new Error(`El bundle de StatueScene no coincide en ${pageName}`);
  }
  if (!statueIsland.includes('client="media"')) {
    throw new Error(`StatueScene no usa client:media en ${pageName}`);
  }
  if (!statueIsland.includes('(min-width: 1280px) and (prefers-reduced-motion: no-preference)')) {
    throw new Error(`La condicion responsive de StatueScene no esta presente en ${pageName}`);
  }

  const renderer = statueIsland.match(/\brenderer-url="\/_astro\/([^"]+\.js)"/)?.[1];
  if (!renderer) throw new Error(`StatueScene no declara renderer en ${pageName}`);
  return renderer;
}

const assetNames = await readdir(ASSETS_URL);
const scriptNames = assetNames.filter((name) => name.endsWith('.js'));
const statueScripts = scriptNames.filter((name) => name.startsWith('StatueScene.'));

if (scriptNames.length === 0) throw new Error('El build no contiene bundles JavaScript');
if (statueScripts.length !== 1) {
  throw new Error(`Se esperaba un bundle de estatua y se encontraron ${statueScripts.length}`);
}
if (
  SITE_URL.protocol !== 'https:' ||
  SITE_URL.username ||
  SITE_URL.password ||
  SITE_URL.pathname !== '/' ||
  SITE_URL.search ||
  SITE_URL.hash
) {
  throw new Error(`SITE_URL no es un origen HTTPS valido: ${SITE_URL.href}`);
}

const measurements = [];
const sources = new Map();
const measurementsByName = new Map();
for (const name of scriptNames) {
  const bytes = await readFile(new URL(name, ASSETS_URL));
  const sizes = compressedSizes(bytes);
  enforceBudget(name, sizes, budgets.standard);
  const measurement = { name, ...sizes };
  measurements.push(measurement);
  measurementsByName.set(name, measurement);
  sources.set(name, bytes.toString('utf8'));
}

const statueGraphNames = resolveScriptGraph(statueScripts, sources);

if (statueGraphNames.size < 2) {
  throw new Error('No se pudieron resolver las dependencias del grafo de StatueScene');
}

const statueGraphSizes = sumMeasurements(statueGraphNames, measurementsByName);
enforceBudget('Grafo completo de StatueScene', statueGraphSizes, budgets.statueGraph);

const sourceModel = await readFile(SOURCE_MODEL_URL);
const builtModel = await readFile(BUILT_MODEL_URL);
if (digest(sourceModel) !== digest(builtModel)) {
  throw new Error('El GLB generado no coincide con el archivo fuente');
}

const htmlUrls = await findHtmlFiles(DIST_URL);
if (htmlUrls.length === 0) throw new Error('El build no contiene paginas HTML');
const articleReports = [];
let lazyVideoCount = 0;
for (const htmlUrl of htmlUrls) {
  const pageName = decodeURIComponent(htmlUrl.pathname.slice(DIST_URL.pathname.length));
  const indexHtml = await readFile(htmlUrl, 'utf8');
  validatePageMetadata(indexHtml, pageName, expectedCanonicalUrl(htmlUrl));

  const isArticle = ARTICLE_PAGE.test(pageName);
  lazyVideoCount += validateLazyMedia(
    indexHtml,
    pageName,
    isArticle ? extractProse(indexHtml, pageName) : undefined,
  );

  if (isArticle) {
    articleReports.push({ name: pageName, ...validateArticleProse(indexHtml, pageName) });
  }
}

if (articleReports.length === 0) throw new Error('El build no contiene landings de articulos');

const rendererNames = new Set();
for (const indexUrl of INDEX_URLS) {
  const indexHtml = await readFile(indexUrl, 'utf8');
  rendererNames.add(
    validateStatueIsland(
      indexHtml,
      indexUrl.pathname.replace(DIST_URL.pathname, ''),
      statueScripts[0],
    ),
  );
}
const rendererGraphNames = resolveScriptGraph(rendererNames, sources);
const hydrationNames = new Set([...statueGraphNames, ...rendererGraphNames]);
const statueHydrationSizes = sumMeasurements(hydrationNames, measurementsByName);
enforceBudget('Hidratacion completa de StatueScene', statueHydrationSizes, budgets.statueHydration);

const largest = measurements.sort((a, b) => b.brotli - a.brotli).slice(0, 5);
console.table(largest);
console.log(
  `Grafo 3D validado: ${statueGraphNames.size} bundles, ${statueGraphSizes.raw} bytes raw, ${statueGraphSizes.gzip} bytes gzip y ${statueGraphSizes.brotli} bytes Brotli`,
);
console.log(
  `Hidratacion 3D validada: ${hydrationNames.size} bundles, ${statueHydrationSizes.raw} bytes raw, ${statueHydrationSizes.gzip} bytes gzip y ${statueHydrationSizes.brotli} bytes Brotli`,
);
console.log(`Metadatos SEO validados: ${htmlUrls.length} paginas en ${SITE_URL.origin}`);
console.log(`Carga diferida validada: ${lazyVideoCount} etiquetas <video> sin descarga anticipada`);
console.log(`Articulos validados: ${articleReports.length} landings con prosa saneada`);
console.log(`Build validado: ${scriptNames.length} bundles y GLB ${digest(builtModel)}`);
reportContentWarnings(articleReports);
