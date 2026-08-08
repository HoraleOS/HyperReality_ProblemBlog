import fs from 'node:fs';
import path from 'node:path';
import { readImageSize } from './image-size';
import { IMAGE_WIDTHS, VIDEO_SHORT_SIDES } from '../shared/media/types';
import type { ImageSource, VideoRendition } from '../shared/media/types';

const publicDir = path.resolve(process.cwd(), 'public');

const IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VIDEO_EXTS = new Set(['.mp4', '.webm']);

const GENERATED_PATTERN = /\.\d{2,4}\.(?:mp4|webm|avif|webp)$/i;
const GENERATED_VIDEO_PATTERN = /^(.*)\.\d{2,4}(\.(?:mp4|webm))$/i;

export interface ResolvedMedia {
  video?: string;
  image?: string;
}

export interface ResolvedVideo {
  src?: string;
  renditions: VideoRendition[];
}

export interface ResolvedImage {
  src: string;
  width?: number;
  height?: number;
  sources: ImageSource[];
}

function isRemote(source: string): boolean {
  return /^(?:[a-z][a-z0-9+.-]*:)?\/\//i.test(source);
}

function toPublicUrl(relativePath: string): string {
  if (isRemote(relativePath)) return relativePath;
  return encodeURI(relativePath.startsWith('/') ? relativePath : `/${relativePath}`);
}

function toAbsolutePath(publicPath: string): string {
  return path.join(publicDir, publicPath.replace(/^\//, ''));
}

export function publicFileExists(publicPath?: string): boolean {
  if (!publicPath || isRemote(publicPath)) return false;
  return fs.existsSync(toAbsolutePath(publicPath));
}

function canonicalVideoName(files: string[]): string | undefined {
  for (const file of files) {
    const match = file.match(GENERATED_VIDEO_PATTERN);
    if (match) return `${match[1]}${match[2]}`;
  }
  return undefined;
}

export function findMedia(relDir: string): ResolvedMedia {
  const absDir = path.join(publicDir, relDir);
  if (!fs.existsSync(absDir)) return {};

  const files = fs.readdirSync(absDir).sort();
  const plain = files.filter((file) => !GENERATED_PATTERN.test(file));

  const videoFile =
    plain.find((file) => VIDEO_EXTS.has(path.extname(file).toLowerCase())) ??
    canonicalVideoName(files);
  const imageFile = plain.find((file) => IMAGE_EXTS.has(path.extname(file).toLowerCase()));

  return {
    video: videoFile ? `/${relDir}/${videoFile}` : undefined,
    image: imageFile ? `/${relDir}/${imageFile}` : undefined,
  };
}

export function resolveVideo(publicPath?: string): ResolvedVideo {
  if (!publicPath || isRemote(publicPath)) return { renditions: [] };

  const extension = path.extname(publicPath);
  const base = publicPath.slice(0, -extension.length);
  const renditions: VideoRendition[] = [];

  for (const shortSide of VIDEO_SHORT_SIDES) {
    const candidate = `${base}.${shortSide}${extension}`;
    if (!publicFileExists(candidate)) continue;
    renditions.push({ src: toPublicUrl(candidate), shortSide });
  }

  const src = publicFileExists(publicPath) ? toPublicUrl(publicPath) : renditions.at(-1)?.src;
  if (!src) return { renditions: [] };

  return { src, renditions };
}

export function videoExists(publicPath?: string): boolean {
  return Boolean(resolveVideo(publicPath).src);
}

function widthsFor(intrinsicWidth?: number): number[] {
  if (!intrinsicWidth) return [...IMAGE_WIDTHS];
  const widths = IMAGE_WIDTHS.filter((width) => width < intrinsicWidth);
  return [...new Set([...widths, Math.min(intrinsicWidth, 1920)])].sort((a, b) => a - b);
}

export function resolveImage(publicPath: string): ResolvedImage {
  if (isRemote(publicPath)) return { src: publicPath, sources: [] };

  const size = readImageSize(toAbsolutePath(publicPath));
  const extension = path.extname(publicPath);
  const base = publicPath.slice(0, -extension.length);
  const sources: ImageSource[] = [];

  for (const format of ['avif', 'webp'] as const) {
    const entries: string[] = [];
    for (const width of widthsFor(size?.width)) {
      const candidate = `${base}.${width}.${format}`;
      if (!publicFileExists(candidate)) continue;
      entries.push(`${toPublicUrl(candidate)} ${width}w`);
    }
    if (entries.length === 0) continue;
    sources.push({ type: `image/${format}`, srcset: entries.join(', ') });
  }

  return { src: toPublicUrl(publicPath), width: size?.width, height: size?.height, sources };
}

export interface ResolvedAspect {
  ratio: string;
  orientation: 'portrait' | 'landscape';
}

export function resolveAspect(publicPath?: string): ResolvedAspect | undefined {
  if (!publicPath || isRemote(publicPath)) return undefined;

  const size = readImageSize(toAbsolutePath(publicPath));
  if (!size) return undefined;

  return {
    ratio: `${size.width} / ${size.height}`,
    orientation: size.height > size.width ? 'portrait' : 'landscape',
  };
}

export function resolvePosterUrl(publicPath?: string, width = 960): string | undefined {
  if (!publicPath) return undefined;

  const extension = path.extname(publicPath);
  const base = publicPath.slice(0, -extension.length);
  const candidate = `${base}.${width}.webp`;
  if (publicFileExists(candidate)) return toPublicUrl(candidate);

  return publicFileExists(publicPath) ? toPublicUrl(publicPath) : undefined;
}
