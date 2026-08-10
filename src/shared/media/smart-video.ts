import { prefersReducedMotion } from '@motion/motion-preferences';
import {
  parseRenditions,
  pickRendition,
  prefersLightMedia,
  resolveTargetShortSide,
} from './rendition';
import {
  SMART_VIDEO_FALLBACK_ATTRIBUTE,
  SMART_VIDEO_OBSERVED_ATTRIBUTE,
  SMART_VIDEO_READY_ATTRIBUTE,
  SMART_VIDEO_SOURCES_ATTRIBUTE,
  SMART_VIDEO_TARGET_ATTRIBUTE,
} from './types';

export interface SmartVideoHandle {
  readonly element: HTMLVideoElement;
  prepare(): void;
  play(): void;
  pause(reset?: boolean): void;
}

export interface SmartVideoObserverOptions {
  autoplay?: boolean;
  prepareMargin?: string;
  playThreshold?: number;
  onEnter?: (handle: SmartVideoHandle) => void;
  onExit?: (handle: SmartVideoHandle) => void;
}

const handles = new WeakMap<HTMLVideoElement, SmartVideoHandle>();
const playing = new Set<HTMLVideoElement>();
const resumeQueue = new Set<HTMLVideoElement>();

let visibilityBound = false;

function concurrencyLimit(): number {
  if (prefersLightMedia()) return 1;
  return window.matchMedia('(min-width: 1280px)').matches ? 4 : 1;
}

function enforceLimit(active: HTMLVideoElement): void {
  const limit = Math.max(1, concurrencyLimit());
  if (playing.size <= limit) return;

  for (const video of Array.from(playing)) {
    if (playing.size <= limit) return;
    if (video === active) continue;
    handles.get(video)?.pause();
  }
}

function bindVisibility(): void {
  if (visibilityBound || typeof document === 'undefined') return;
  visibilityBound = true;

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      const snapshot = Array.from(playing);
      for (const video of snapshot) handles.get(video)?.pause();
      for (const video of snapshot) resumeQueue.add(video);
      return;
    }

    const pending = Array.from(resumeQueue);
    resumeQueue.clear();
    for (const video of pending) {
      if (video.isConnected) handles.get(video)?.play();
    }
  });
}

export function getSmartVideo(element: HTMLVideoElement): SmartVideoHandle {
  const existing = handles.get(element);
  if (existing) return existing;

  bindVisibility();

  let prepared = false;

  const prepare = () => {
    if (prepared) return;
    prepared = true;

    const renditions = parseRenditions(element.getAttribute(SMART_VIDEO_SOURCES_ATTRIBUTE));
    const target = resolveTargetShortSide(element);
    const chosen = pickRendition(renditions, target);
    const source = chosen?.src ?? element.getAttribute(SMART_VIDEO_FALLBACK_ATTRIBUTE);
    if (!source) return;

    if (chosen) element.setAttribute(SMART_VIDEO_TARGET_ATTRIBUTE, String(Math.round(target)));
    element.src = source;
    if (element.preload === 'none') element.preload = 'metadata';
    element.setAttribute(SMART_VIDEO_READY_ATTRIBUTE, 'true');
    element.load();
  };

  const play = () => {
    prepare();
    element.preload = 'auto';
    void element.play().catch(() => {
      playing.delete(element);
    });
  };

  const pause = (reset = false) => {
    playing.delete(element);
    element.pause();
    if (!reset) return;
    try {
      element.currentTime = 0;
    } catch {}
  };

  element.addEventListener('playing', () => {
    element.style.backgroundImage = 'none';
  });
  element.addEventListener('play', () => {
    playing.add(element);
    enforceLimit(element);
  });
  element.addEventListener('pause', () => playing.delete(element));
  element.addEventListener('ended', () => playing.delete(element));

  const handle: SmartVideoHandle = { element, prepare, play, pause };
  handles.set(element, handle);
  return handle;
}

export function observeSmartVideos(
  elements: Iterable<HTMLVideoElement>,
  options: SmartVideoObserverOptions = {},
): () => void {
  const videos = Array.from(elements).filter(
    (video) => !video.hasAttribute(SMART_VIDEO_OBSERVED_ATTRIBUTE),
  );
  if (videos.length === 0) return () => {};

  for (const video of videos) video.setAttribute(SMART_VIDEO_OBSERVED_ATTRIBUTE, 'true');

  const release = () => {
    for (const video of videos) video.removeAttribute(SMART_VIDEO_OBSERVED_ATTRIBUTE);
  };

  const autoplay = (options.autoplay ?? true) && !prefersReducedMotion();

  if (!('IntersectionObserver' in window)) {
    for (const video of videos) getSmartVideo(video).prepare();
    return release;
  }

  const prepareMargin = options.prepareMargin ?? (prefersLightMedia() ? '0px' : '200px 0px');

  const prepareObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        getSmartVideo(entry.target as HTMLVideoElement).prepare();
        prepareObserver.unobserve(entry.target);
      }
    },
    { rootMargin: prepareMargin, threshold: 0 },
  );

  const playbackObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const handle = getSmartVideo(entry.target as HTMLVideoElement);
        if (!entry.isIntersecting) {
          handle.pause();
          options.onExit?.(handle);
          continue;
        }
        if (autoplay) handle.play();
        options.onEnter?.(handle);
      }
    },
    { threshold: options.playThreshold ?? 0.25 },
  );

  for (const video of videos) {
    prepareObserver.observe(video);
    playbackObserver.observe(video);
  }

  return () => {
    prepareObserver.disconnect();
    playbackObserver.disconnect();
    release();
  };
}
