import { readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const MODEL_URL = new URL('../public/models/statue-humanoid.glb', import.meta.url);
const MAX_MODEL_BYTES = 5 * 1024 * 1024;
const GLB_MAGIC = 0x46546c67;
const GLB_JSON_CHUNK = 0x4e4f534a;

function fail(message) {
  throw new Error(`Modelo 3D inválido: ${message}`);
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

console.log(`Modelo 3D válido: ${metadata.size} bytes, ${manifest.meshes.length} mallas`);
