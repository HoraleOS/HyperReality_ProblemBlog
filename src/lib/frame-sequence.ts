import fs from 'node:fs';
import path from 'node:path';
import { frameSequenceUrl, toFrameSequenceManifest } from '../shared/media/frame-sequence';
import { FRAME_SEQUENCE_DIR, FRAME_SEQUENCE_MANIFEST_FILE } from '../shared/media/types';
import type { FrameSequenceManifest } from '../shared/media/types';

const publicDir = path.resolve(process.cwd(), 'public');

function firstFrameExists(manifest: FrameSequenceManifest): boolean {
  const variant = manifest.variants[0];
  const format = manifest.formats[0];
  if (!variant || !format) return false;

  const url = frameSequenceUrl(variant, format, 0, manifest.pad);
  return fs.existsSync(path.join(publicDir, url.replace(/^\//, '')));
}

export function resolveFrameSequence(name: string): FrameSequenceManifest | undefined {
  if (!/^[a-z0-9][a-z0-9-]*$/i.test(name)) return undefined;

  const manifestPath = path.join(publicDir, FRAME_SEQUENCE_DIR, name, FRAME_SEQUENCE_MANIFEST_FILE);
  if (!fs.existsSync(manifestPath)) return undefined;

  try {
    const manifest = toFrameSequenceManifest(JSON.parse(fs.readFileSync(manifestPath, 'utf8')));
    if (!manifest || !firstFrameExists(manifest)) return undefined;
    return manifest;
  } catch {
    return undefined;
  }
}
