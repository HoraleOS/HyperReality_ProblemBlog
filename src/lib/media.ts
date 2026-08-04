import fs from 'node:fs';
import path from 'node:path';

const publicDir = path.resolve(process.cwd(), 'public');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VIDEO_EXTS = new Set(['.mp4', '.webm']);

export interface ResolvedMedia {
  video?: string;
  image?: string;
}

export function findMedia(relDir: string): ResolvedMedia {
  const absDir = path.join(publicDir, relDir);
  if (!fs.existsSync(absDir)) return {};

  const files = fs.readdirSync(absDir).sort();
  const videoFile = files.find((file) => VIDEO_EXTS.has(path.extname(file).toLowerCase()));
  const imageFile = files.find((file) => IMAGE_EXTS.has(path.extname(file).toLowerCase()));

  return {
    video: videoFile ? `/${relDir}/${videoFile}` : undefined,
    image: imageFile ? `/${relDir}/${imageFile}` : undefined,
  };
}
