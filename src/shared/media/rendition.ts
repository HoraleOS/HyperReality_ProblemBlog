import type { VideoRendition } from './types';

export const MAX_PIXEL_RATIO = 2;

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

const LIGHT_EFFECTIVE_TYPES = new Set(['slow-2g', '2g', '3g']);

function getConnection(): NetworkInformation | undefined {
  if (typeof navigator === 'undefined') return undefined;
  return (navigator as Navigator & { connection?: NetworkInformation }).connection;
}

export function prefersLightMedia(): boolean {
  const connection = getConnection();
  if (!connection) return false;
  if (connection.saveData === true) return true;
  return typeof connection.effectiveType === 'string'
    ? LIGHT_EFFECTIVE_TYPES.has(connection.effectiveType)
    : false;
}

function isRendition(value: unknown): value is VideoRendition {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Partial<VideoRendition>;
  return typeof candidate.src === 'string' && typeof candidate.shortSide === 'number';
}

export function parseRenditions(value: string | null | undefined): VideoRendition[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isRendition).sort((a, b) => a.shortSide - b.shortSide);
  } catch {
    return [];
  }
}

function measureShortSide(element: Element): number {
  const rect = element.getBoundingClientRect();
  const width = rect.width || window.innerWidth || 360;
  const height = rect.height || window.innerHeight || 640;
  return Math.min(width, height);
}

export function resolveTargetShortSide(element: Element): number {
  if (prefersLightMedia()) return 0;
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  return measureShortSide(element) * ratio;
}

export function pickRendition<T extends VideoRendition>(
  renditions: T[],
  target: number,
): T | undefined {
  if (renditions.length === 0) return undefined;
  return (
    renditions.find((rendition) => rendition.shortSide >= target) ??
    renditions[renditions.length - 1]
  );
}
