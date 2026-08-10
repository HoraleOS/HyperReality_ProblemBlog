export interface VideoRendition {
  src: string;
  shortSide: number;
}

export interface ImageSource {
  type: string;
  srcset: string;
}

export type FrameSequenceFormat = 'avif' | 'webp' | 'jpg';

export interface FrameSequenceVariant extends VideoRendition {
  width: number;
  height: number;
}

export interface FrameSequenceManifest {
  name: string;
  frames: number;
  pad: number;
  width: number;
  height: number;
  formats: FrameSequenceFormat[];
  variants: FrameSequenceVariant[];
}

export const VIDEO_SHORT_SIDES = [480, 720, 1080] as const;

export const IMAGE_WIDTHS = [480, 960, 1440] as const;

export const FRAME_SEQUENCE_FORMATS = ['avif', 'webp', 'jpg'] as const;

export const FRAME_SEQUENCE_DEFAULT_FORMATS = ['avif', 'webp'] as const;

export const FRAME_SEQUENCE_MIME: Record<FrameSequenceFormat, string> = {
  avif: 'image/avif',
  webp: 'image/webp',
  jpg: 'image/jpeg',
};

export const FRAME_SEQUENCE_DIR = 'media/sequences';

export const FRAME_SEQUENCE_MANIFEST_FILE = 'manifest.json';

export const FRAME_SEQUENCE_ATTRIBUTE = 'data-frame-sequence';

export const FRAME_SEQUENCE_MANIFEST_ATTRIBUTE = 'data-frame-sequence-manifest';

export const FRAME_SEQUENCE_READY_ATTRIBUTE = 'data-frame-sequence-ready';

export const FRAME_SEQUENCE_TARGET_ATTRIBUTE = 'data-frame-sequence-target';

export const SMART_VIDEO_ATTRIBUTE = 'data-smart-video';

export const SMART_VIDEO_SOURCES_ATTRIBUTE = 'data-smart-video-sources';

export const SMART_VIDEO_FALLBACK_ATTRIBUTE = 'data-smart-video-src';

export const SMART_VIDEO_READY_ATTRIBUTE = 'data-smart-video-ready';

export const SMART_VIDEO_OBSERVED_ATTRIBUTE = 'data-smart-video-observed';

export const SMART_VIDEO_TARGET_ATTRIBUTE = 'data-smart-video-target';
