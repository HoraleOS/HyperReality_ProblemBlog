export type SceneQuality = 'low' | 'medium' | 'high';

export const MODEL_URL = '/models/statue-humanoid.glb';

export const threeConfig = {
  defaultQuality: 'high' as SceneQuality,
  maxPolygonsBudget: 150000,
  maxTextureSize: 2048,
  antialias: true,
  shadows: true,
};

export function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    const supported = !!(window.WebGLRenderingContext && context);
    if (context && 'getExtension' in context) {
      (context as WebGLRenderingContext).getExtension('WEBGL_lose_context')?.loseContext();
    }
    return supported;
  } catch {
    return false;
  }
}

export type DeviceProfile = {
  quality: SceneQuality;
  dpr: [number, number];
  antialias: boolean;
};

export function getDeviceProfile(): DeviceProfile {
  if (typeof window === 'undefined') {
    return { quality: 'medium', dpr: [1, 1], antialias: false };
  }

  const navigatorWithMemory = navigator as Navigator & { deviceMemory?: number };
  const memory = navigatorWithMemory.deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const compactViewport = window.matchMedia('(max-width: 1279px)').matches;
  const constrained = coarsePointer || compactViewport || memory <= 4 || cores <= 4;

  if (constrained) {
    return { quality: 'low', dpr: [1, 1.25], antialias: false };
  }

  return { quality: 'high', dpr: [1, 1.5], antialias: true };
}
