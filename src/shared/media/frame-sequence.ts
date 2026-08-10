import {
  MAX_PIXEL_RATIO,
  pickRendition,
  prefersLightMedia,
  resolveTargetShortSide,
} from './rendition';
import {
  FRAME_SEQUENCE_FORMATS,
  FRAME_SEQUENCE_READY_ATTRIBUTE,
  FRAME_SEQUENCE_TARGET_ATTRIBUTE,
} from './types';
import type { FrameSequenceFormat, FrameSequenceManifest, FrameSequenceVariant } from './types';

const RETENTION_BUDGET_LIGHT = 32 * 1024 * 1024;
const RETENTION_BUDGET_COMPACT = 64 * 1024 * 1024;
const RETENTION_BUDGET_DESKTOP = 256 * 1024 * 1024;
const WINDOW_BACK_RATIO = 0.25;

export interface FrameSequenceHandle {
  readonly total: number;
  readonly retained: number;
  readonly variant: FrameSequenceVariant;
  draw(progress: number): void;
  load(full?: boolean): Promise<void>;
  destroy(): void;
}

export interface FrameSequenceOptions {
  onFirstFrame?: () => void;
}

function isFormat(value: unknown): value is FrameSequenceFormat {
  return FRAME_SEQUENCE_FORMATS.some((format) => format === value);
}

function isVariant(value: unknown): value is FrameSequenceVariant {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<FrameSequenceVariant>;
  return (
    typeof candidate.src === 'string' &&
    typeof candidate.shortSide === 'number' &&
    typeof candidate.width === 'number' &&
    typeof candidate.height === 'number' &&
    candidate.width > 0 &&
    candidate.height > 0
  );
}

export function toFrameSequenceManifest(value: unknown): FrameSequenceManifest | undefined {
  if (typeof value !== 'object' || value === null) return undefined;

  const candidate = value as Partial<FrameSequenceManifest>;
  if (typeof candidate.frames !== 'number' || candidate.frames < 1) return undefined;
  if (typeof candidate.pad !== 'number' || candidate.pad < 1) return undefined;
  if (!Array.isArray(candidate.formats) || !Array.isArray(candidate.variants)) return undefined;

  const formats = candidate.formats.filter(isFormat);
  const variants = candidate.variants.filter(isVariant).sort((a, b) => a.shortSide - b.shortSide);
  if (formats.length === 0 || variants.length === 0) return undefined;

  return {
    name: typeof candidate.name === 'string' ? candidate.name : '',
    frames: candidate.frames,
    pad: candidate.pad,
    width: typeof candidate.width === 'number' ? candidate.width : 0,
    height: typeof candidate.height === 'number' ? candidate.height : 0,
    formats,
    variants,
  };
}

export function parseFrameSequenceManifest(
  value: string | null | undefined,
): FrameSequenceManifest | undefined {
  if (!value) return undefined;
  try {
    return toFrameSequenceManifest(JSON.parse(value));
  } catch {
    return undefined;
  }
}

export function frameSequenceUrl(
  variant: FrameSequenceVariant,
  format: FrameSequenceFormat,
  index: number,
  pad: number,
): string {
  return `${variant.src}/${String(index + 1).padStart(pad, '0')}.${format}`;
}

function isCompactViewport(): boolean {
  return !window.matchMedia('(min-width: 1280px)').matches;
}

function concurrencyLimit(): number {
  if (prefersLightMedia()) return 1;
  return isCompactViewport() ? 3 : 6;
}

function retentionBudget(): number {
  if (prefersLightMedia()) return RETENTION_BUDGET_LIGHT;
  return isCompactViewport() ? RETENTION_BUDGET_COMPACT : RETENTION_BUDGET_DESKTOP;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

export function createFrameSequence(
  canvas: HTMLCanvasElement,
  manifest: FrameSequenceManifest,
  options: FrameSequenceOptions = {},
): FrameSequenceHandle | undefined {
  const context = canvas.getContext('2d', { alpha: false });
  const target = resolveTargetShortSide(canvas);
  const variant = pickRendition(manifest.variants, target);
  if (!context || !variant) return undefined;

  canvas.setAttribute(FRAME_SEQUENCE_TARGET_ATTRIBUTE, String(Math.round(target)));

  const total = manifest.frames;
  const framePixels = Math.max(1, variant.width * variant.height * 4);
  const retained = Math.max(2, Math.min(total, Math.floor(retentionBudget() / framePixels)));
  const images = new Array<HTMLImageElement | undefined>(total).fill(undefined);
  const pending = new Set<number>();
  const missing = new Set<number>();

  let format: FrameSequenceFormat | undefined;
  let current = 0;
  let destroyed = false;

  const windowStart = (): number => {
    if (retained >= total) return 0;
    const back = Math.floor(retained * WINDOW_BACK_RATIO);
    return Math.max(0, Math.min(current - back, total - retained));
  };

  const nearest = (index: number): HTMLImageElement | undefined => {
    for (let offset = 0; offset < total; offset += 1) {
      const before = images[index - offset];
      if (before) return before;
      const after = images[index + offset];
      if (after) return after;
    }
    return undefined;
  };

  const paint = (index: number) => {
    const image = nearest(index);
    if (!image || canvas.width < 1 || canvas.height < 1) return;

    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    context.drawImage(
      image,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    );
  };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (width < 1 || height < 1) return;
    if (width === canvas.width && height === canvas.height) return;

    canvas.width = width;
    canvas.height = height;
    paint(current);
  };

  let detachResize = () => {};
  if (typeof ResizeObserver === 'function') {
    const observer = new ResizeObserver(() => resize());
    observer.observe(canvas);
    detachResize = () => observer.disconnect();
  } else {
    const handler = () => resize();
    window.addEventListener('resize', handler);
    window.addEventListener('orientationchange', handler);
    detachResize = () => {
      window.removeEventListener('resize', handler);
      window.removeEventListener('orientationchange', handler);
    };
  }

  const evict = () => {
    if (retained >= total) return;
    const start = windowStart();
    const end = start + retained - 1;
    for (let index = 0; index < total; index += 1) {
      if (index !== 0 && (index < start || index > end)) images[index] = undefined;
    }
  };

  const pump = () => {
    if (destroyed || !format) return;

    const limit = concurrencyLimit();
    if (pending.size >= limit) return;

    const start = windowStart();
    const end = Math.min(total - 1, start + retained - 1);
    const queue: number[] = [];
    for (let index = start; index <= end; index += 1) {
      if (!images[index] && !pending.has(index) && !missing.has(index)) queue.push(index);
    }
    if (queue.length === 0) return;

    queue.sort((a, b) => Math.abs(a - current) - Math.abs(b - current));

    const chosen = format;
    for (const index of queue) {
      if (pending.size >= limit) break;
      pending.add(index);
      loadImage(frameSequenceUrl(variant, chosen, index, manifest.pad))
        .then((image) => {
          if (destroyed) return;
          images[index] = image;
          if (index === current) paint(index);
        })
        .catch(() => {
          missing.add(index);
        })
        .finally(() => {
          pending.delete(index);
          pump();
        });
    }
  };

  const draw = (progress: number) => {
    const clamped = Math.min(Math.max(progress, 0), 1);
    const index = Math.round(clamped * (total - 1));
    if (index !== current) {
      current = index;
      evict();
      pump();
    }
    paint(index);
  };

  const load = async (full = true) => {
    for (const candidate of manifest.formats) {
      try {
        images[0] = await loadImage(frameSequenceUrl(variant, candidate, 0, manifest.pad));
        format = candidate;
        break;
      } catch {}
    }

    if (destroyed || !format) return;

    resize();
    paint(0);
    canvas.setAttribute(FRAME_SEQUENCE_READY_ATTRIBUTE, 'true');
    options.onFirstFrame?.();

    if (full && total > 1) pump();
  };

  const destroy = () => {
    destroyed = true;
    detachResize();
    pending.clear();
    images.fill(undefined);
  };

  return { total, retained, variant, draw, load, destroy };
}
