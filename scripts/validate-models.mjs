import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const MODEL_URL = new URL('../public/models/statue-humanoid.glb', import.meta.url);
const MAX_MODEL_BYTES = 5 * 1024 * 1024;
const MAX_TRIANGLES = 242_464;
const MAX_TEXTURE_DIMENSION = 2048;
const GLB_MAGIC = 0x46546c67;
const GLB_JSON_CHUNK = 0x4e4f534a;
const GLB_BINARY_CHUNK = 0x004e4942;
const TRIANGLES_MODE = 4;
const TRIANGLE_STRIP_MODE = 5;
const TRIANGLE_FAN_MODE = 6;
const JPEG_START_OF_FRAME_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);
const KTX2_MAGIC = Buffer.from([
  0xab, 0x4b, 0x54, 0x58, 0x20, 0x32, 0x30, 0xbb, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const SUPPORTED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/ktx2']);

function fail(message) {
  throw new Error(`Modelo 3D inválido: ${message}`);
}

function getEntry(collection, index, label) {
  if (
    !Array.isArray(collection) ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= collection.length
  ) {
    fail(`${label} referencia un índice inexistente (${index})`);
  }
  return collection[index];
}

function getObjectEntry(collection, index, label) {
  const entry = getEntry(collection, index, label);
  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    fail(`${label} no contiene un objeto válido`);
  }
  return entry;
}

function getAccessorCount(manifest, index, label) {
  const accessor = getObjectEntry(manifest.accessors, index, label);
  if (!Number.isInteger(accessor.count) || accessor.count < 0) {
    fail(`${label} declara una cantidad de elementos inválida`);
  }
  return accessor.count;
}

function getPrimitiveTriangleCount(manifest, primitive, label) {
  if (!primitive || typeof primitive !== 'object' || Array.isArray(primitive)) {
    fail(`${label} no contiene una definición válida`);
  }
  const accessorIndex = primitive.indices ?? primitive.attributes?.POSITION;
  if (accessorIndex === undefined) fail(`${label} no contiene índices ni posiciones`);

  const elementCount = getAccessorCount(manifest, accessorIndex, label);
  const mode = primitive.mode ?? TRIANGLES_MODE;

  if (mode === TRIANGLES_MODE) {
    if (elementCount % 3 !== 0) fail(`${label} contiene índices incompletos`);
    return elementCount / 3;
  }
  if (mode === TRIANGLE_STRIP_MODE || mode === TRIANGLE_FAN_MODE) {
    if (elementCount < 3) fail(`${label} no contiene suficientes vértices`);
    return elementCount - 2;
  }

  fail(`${label} usa un modo no triangular (${mode})`);
}

function getJpegDimensions(image, label) {
  if (image.length < 4 || image[0] !== 0xff || image[1] !== 0xd8) {
    fail(`${label} no contiene una firma JPEG válida`);
  }

  let offset = 2;
  while (offset < image.length) {
    if (image[offset] !== 0xff) fail(`${label} contiene un marcador JPEG inválido`);
    while (offset < image.length && image[offset] === 0xff) offset += 1;
    if (offset >= image.length) break;

    const marker = image[offset];
    offset += 1;

    if (marker === 0xd9 || marker === 0xda) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    if (offset + 2 > image.length) fail(`${label} contiene un segmento JPEG truncado`);

    const segmentLength = image.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > image.length) {
      fail(`${label} contiene un segmento JPEG inválido`);
    }

    if (JPEG_START_OF_FRAME_MARKERS.has(marker)) {
      if (segmentLength < 8) fail(`${label} contiene dimensiones JPEG incompletas`);
      const height = image.readUInt16BE(offset + 3);
      const width = image.readUInt16BE(offset + 5);
      if (width === 0 || height === 0) fail(`${label} declara dimensiones JPEG vacías`);
      return { width, height };
    }

    offset += segmentLength;
  }

  fail(`${label} no declara dimensiones JPEG`);
}

// KTX2 header: 12-byte magic + fixed uint32 fields (vkFormat, typeSize, pixelWidth, pixelHeight, ...).
function getKtx2Dimensions(image, label) {
  if (image.length < 44 || !image.subarray(0, 12).equals(KTX2_MAGIC)) {
    fail(`${label} no contiene una firma KTX2 válida`);
  }
  const width = image.readUInt32LE(20);
  const height = image.readUInt32LE(24);
  if (width === 0 || height === 0) fail(`${label} declara dimensiones KTX2 vacías`);
  return { width, height };
}

function getImageDimensions(image, mimeType, label) {
  return mimeType === 'image/ktx2'
    ? getKtx2Dimensions(image, label)
    : getJpegDimensions(image, label);
}

function getTextureImageSource(texture, textureIndex) {
  const source = texture.extensions?.KHR_texture_basisu?.source ?? texture.source;
  if (source === undefined) fail(`la textura ${textureIndex} no declara una imagen compatible`);
  return source;
}

const modelPath = fileURLToPath(MODEL_URL);
const metadata = await stat(modelPath);

if (!metadata.isFile()) fail('statue-humanoid.glb no es un archivo');
if (metadata.size === 0) fail('statue-humanoid.glb está vacío');
if (metadata.size > MAX_MODEL_BYTES) {
  fail(`statue-humanoid.glb supera 5 MiB (${metadata.size} bytes)`);
}

const model = await readFile(modelPath);

if (model.length < 20) fail('encabezado GLB incompleto');
if (model.readUInt32LE(0) !== GLB_MAGIC) fail('firma GLB incorrecta');
if (model.readUInt32LE(4) !== 2) fail('se requiere GLB versión 2');
if (model.readUInt32LE(8) !== model.length) {
  fail('la longitud declarada no coincide con el archivo');
}

const jsonLength = model.readUInt32LE(12);
const jsonType = model.readUInt32LE(16);
const jsonEnd = 20 + jsonLength;

if (jsonType !== GLB_JSON_CHUNK) fail('el primer bloque no contiene JSON');
if (jsonEnd > model.length) fail('el bloque JSON está truncado');

let manifest;
try {
  manifest = JSON.parse(model.subarray(20, jsonEnd).toString('utf8').trim());
} catch {
  fail('el manifiesto JSON no se puede interpretar');
}

if (manifest.asset?.version !== '2.0') fail('el manifiesto no declara glTF 2.0');
if (!Array.isArray(manifest.scenes) || manifest.scenes.length === 0) {
  fail('el modelo no contiene escenas');
}
if (!Array.isArray(manifest.meshes) || manifest.meshes.length === 0) {
  fail('el modelo no contiene mallas');
}
if (!Array.isArray(manifest.accessors) || manifest.accessors.length === 0) {
  fail('el modelo no contiene geometría accesible');
}

if (jsonEnd + 8 > model.length) fail('el bloque binario no contiene un encabezado completo');
const binaryLength = model.readUInt32LE(jsonEnd);
const binaryType = model.readUInt32LE(jsonEnd + 4);
const binaryStart = jsonEnd + 8;
const binaryEnd = binaryStart + binaryLength;

if (binaryType !== GLB_BINARY_CHUNK) fail('el segundo bloque no contiene datos binarios');
if (binaryEnd !== model.length) fail('la longitud del bloque binario no coincide con el archivo');

const binaryBuffer = getObjectEntry(manifest.buffers, 0, 'el bloque binario');
if (binaryBuffer.uri !== undefined) fail('el buffer principal no está embebido');
if (!Number.isInteger(binaryBuffer.byteLength) || binaryBuffer.byteLength <= 0) {
  fail('el buffer principal declara una longitud inválida');
}
if (binaryBuffer.byteLength > binaryLength || binaryLength - binaryBuffer.byteLength > 3) {
  fail('la longitud del buffer principal no coincide con el bloque binario');
}

if (!Array.isArray(manifest.images) || manifest.images.length === 0) {
  fail('el modelo no contiene imágenes embebidas');
}
if (!Array.isArray(manifest.textures) || manifest.textures.length === 0) {
  fail('el modelo no contiene texturas');
}

manifest.textures.forEach((texture, textureIndex) => {
  if (!texture || typeof texture !== 'object' || Array.isArray(texture)) {
    fail(`la textura ${textureIndex} no contiene una definición válida`);
  }
  const source = getTextureImageSource(texture, textureIndex);
  getObjectEntry(manifest.images, source, `la textura ${textureIndex}`);
});

const textureDimensions = manifest.images.map((image, imageIndex) => {
  const label = `la imagen ${imageIndex}`;
  if (!image || typeof image !== 'object' || Array.isArray(image)) {
    fail(`${label} no contiene una definición válida`);
  }
  if (image.uri !== undefined) fail(`${label} no está embebida`);
  if (!SUPPORTED_IMAGE_MIME_TYPES.has(image.mimeType)) {
    fail(`${label} usa un formato no soportado (${image.mimeType ?? 'sin MIME'})`);
  }

  const bufferView = getObjectEntry(manifest.bufferViews, image.bufferView, label);
  if (bufferView.buffer !== 0) fail(`${label} no referencia el buffer binario embebido`);

  const byteOffset = bufferView.byteOffset ?? 0;
  const byteLength = bufferView.byteLength;
  if (
    !Number.isInteger(byteOffset) ||
    byteOffset < 0 ||
    !Number.isInteger(byteLength) ||
    byteLength <= 0 ||
    byteOffset + byteLength > binaryBuffer.byteLength
  ) {
    fail(`${label} referencia bytes inválidos`);
  }

  const dimensions = getImageDimensions(
    model.subarray(binaryStart + byteOffset, binaryStart + byteOffset + byteLength),
    image.mimeType,
    label,
  );
  if (dimensions.width > MAX_TEXTURE_DIMENSION || dimensions.height > MAX_TEXTURE_DIMENSION) {
    fail(
      `${label} supera ${MAX_TEXTURE_DIMENSION}x${MAX_TEXTURE_DIMENSION} (${dimensions.width}x${dimensions.height})`,
    );
  }
  return dimensions;
});

const meshTriangleCounts = manifest.meshes.map((mesh, meshIndex) => {
  if (!mesh || typeof mesh !== 'object' || Array.isArray(mesh)) {
    fail(`la malla ${meshIndex} no contiene una definición válida`);
  }
  if (!Array.isArray(mesh.primitives) || mesh.primitives.length === 0) {
    fail(`la malla ${meshIndex} no contiene primitivas`);
  }
  return mesh.primitives.reduce(
    (total, primitive, primitiveIndex) =>
      total +
      getPrimitiveTriangleCount(
        manifest,
        primitive,
        `malla ${meshIndex}, primitiva ${primitiveIndex}`,
      ),
    0,
  );
});

const geometryTriangles = meshTriangleCounts.reduce((total, triangles) => total + triangles, 0);
if (geometryTriangles > MAX_TRIANGLES) {
  fail(`la geometría supera ${MAX_TRIANGLES} triángulos (${geometryTriangles})`);
}

const sceneIndex = manifest.scene ?? 0;
const scene = getObjectEntry(manifest.scenes, sceneIndex, 'la escena activa');
if (!Array.isArray(scene.nodes) || scene.nodes.length === 0) {
  fail('la escena activa no contiene nodos');
}

function getRenderedTriangleCount(nodeIndex, ancestors = new Set()) {
  if (ancestors.has(nodeIndex)) fail(`el nodo ${nodeIndex} contiene una referencia cíclica`);

  const node = getObjectEntry(manifest.nodes, nodeIndex, 'la escena activa');
  if (node.extensions?.EXT_mesh_gpu_instancing) {
    fail(`el nodo ${nodeIndex} usa instancias sin un presupuesto declarado`);
  }

  const nextAncestors = new Set(ancestors);
  nextAncestors.add(nodeIndex);
  let triangles = 0;

  if (node.mesh !== undefined) {
    triangles += getEntry(meshTriangleCounts, node.mesh, `el nodo ${nodeIndex}`);
  }

  if (node.children !== undefined) {
    if (!Array.isArray(node.children)) fail(`el nodo ${nodeIndex} declara hijos inválidos`);
    triangles += node.children.reduce(
      (total, childIndex) => total + getRenderedTriangleCount(childIndex, nextAncestors),
      0,
    );
  }

  return triangles;
}

const renderedTriangles = scene.nodes.reduce(
  (total, nodeIndex) => total + getRenderedTriangleCount(nodeIndex),
  0,
);

if (renderedTriangles === 0) fail('la escena activa no renderiza geometría');
if (renderedTriangles > MAX_TRIANGLES) {
  fail(`la escena activa supera ${MAX_TRIANGLES} triángulos (${renderedTriangles})`);
}

const largestTexture = textureDimensions.reduce(
  (largest, dimensions) =>
    dimensions.width * dimensions.height > largest.width * largest.height ? dimensions : largest,
  { width: 0, height: 0 },
);

console.log(
  `Modelo 3D válido: ${metadata.size} bytes, ${manifest.meshes.length} mallas, ${renderedTriangles} triángulos, ${manifest.images.length} texturas (máxima ${largestTexture.width}x${largestTexture.height})`,
);
