export const deviceClassQueries = {
  'mobile-portrait': '(orientation: portrait) and (max-width: 767px)',
  'mobile-landscape': '(orientation: landscape) and (max-width: 1279px) and (max-height: 599px)',
  'tablet-portrait': '(orientation: portrait) and (min-width: 768px) and (max-width: 1279px)',
  'tablet-landscape': '(orientation: landscape) and (max-width: 1279px) and (min-height: 600px)',
  desktop: '(min-width: 1280px)',
} as const;

export type DeviceClass = keyof typeof deviceClassQueries;

export type Orientation = 'portrait' | 'landscape';

export const deviceClassOrder = [
  'desktop',
  'mobile-portrait',
  'tablet-portrait',
  'mobile-landscape',
  'tablet-landscape',
] as const satisfies readonly DeviceClass[];

export const compactQuery = '(max-width: 1279px)';

export const desktopQuery = deviceClassQueries.desktop;

export const DESKTOP_MIN_WIDTH = 1280;

export const TABLET_MIN_WIDTH = 768;

export const TABLET_LANDSCAPE_MIN_HEIGHT = 600;

export const DEVICE_CLASS_ATTRIBUTE = 'data-device-class';

export const DEVICE_ORIENTATION_ATTRIBUTE = 'data-device-orientation';

export const DEVICE_CLASS_EVENT = 'hr:device-class-change';

export interface DeviceClassState {
  deviceClass: DeviceClass;
  orientation: Orientation;
}

export function resolveDeviceClass(width: number, height: number): DeviceClass {
  if (width >= DESKTOP_MIN_WIDTH) return 'desktop';
  if (width > height) {
    return height < TABLET_LANDSCAPE_MIN_HEIGHT ? 'mobile-landscape' : 'tablet-landscape';
  }
  return width < TABLET_MIN_WIDTH ? 'mobile-portrait' : 'tablet-portrait';
}

export function getDeviceClass(): DeviceClass {
  if (typeof window === 'undefined') return 'desktop';
  if (typeof window.matchMedia === 'function') {
    for (const deviceClass of deviceClassOrder) {
      if (window.matchMedia(deviceClassQueries[deviceClass]).matches) return deviceClass;
    }
  }
  return resolveDeviceClass(window.innerWidth, window.innerHeight);
}

export function getOrientation(): Orientation {
  if (typeof window === 'undefined') return 'landscape';
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia('(orientation: portrait)').matches ? 'portrait' : 'landscape';
  }
  return window.innerWidth > window.innerHeight ? 'landscape' : 'portrait';
}

export function getDeviceClassState(): DeviceClassState {
  return { deviceClass: getDeviceClass(), orientation: getOrientation() };
}

export function isCompactDeviceClass(deviceClass: DeviceClass): boolean {
  return deviceClass !== 'desktop';
}

export function isMobileDeviceClass(deviceClass: DeviceClass): boolean {
  return deviceClass === 'mobile-portrait' || deviceClass === 'mobile-landscape';
}

export function isTabletDeviceClass(deviceClass: DeviceClass): boolean {
  return deviceClass === 'tablet-portrait' || deviceClass === 'tablet-landscape';
}

export function observeDeviceClass(listener: (state: DeviceClassState) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};

  let current = getDeviceClassState();
  const lists = deviceClassOrder.map((deviceClass) =>
    window.matchMedia(deviceClassQueries[deviceClass]),
  );

  const handleChange = () => {
    const next = getDeviceClassState();
    if (next.deviceClass === current.deviceClass && next.orientation === current.orientation) {
      return;
    }
    current = next;
    listener(next);
  };

  for (const list of lists) list.addEventListener('change', handleChange);
  window.addEventListener('orientationchange', handleChange);

  return () => {
    for (const list of lists) list.removeEventListener('change', handleChange);
    window.removeEventListener('orientationchange', handleChange);
  };
}

export function syncDeviceClassAttributes(): () => void {
  if (typeof document === 'undefined') return () => {};

  const root = document.documentElement;

  const apply = (state: DeviceClassState) => {
    root.setAttribute(DEVICE_CLASS_ATTRIBUTE, state.deviceClass);
    root.setAttribute(DEVICE_ORIENTATION_ATTRIBUTE, state.orientation);
    window.dispatchEvent(new CustomEvent<DeviceClassState>(DEVICE_CLASS_EVENT, { detail: state }));
  };

  apply(getDeviceClassState());

  return observeDeviceClass(apply);
}
