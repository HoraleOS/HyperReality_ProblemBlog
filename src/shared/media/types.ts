export interface VideoRendition {
  src: string;
  shortSide: number;
}

export interface ImageSource {
  type: string;
  srcset: string;
}

export const VIDEO_SHORT_SIDES = [480, 720, 1080] as const;

export const IMAGE_WIDTHS = [480, 960, 1440] as const;

export const SMART_VIDEO_ATTRIBUTE = 'data-smart-video';

export const SMART_VIDEO_SOURCES_ATTRIBUTE = 'data-smart-video-sources';

export const SMART_VIDEO_FALLBACK_ATTRIBUTE = 'data-smart-video-src';

export const SMART_VIDEO_READY_ATTRIBUTE = 'data-smart-video-ready';

export const SMART_VIDEO_TARGET_ATTRIBUTE = 'data-smart-video-target';
