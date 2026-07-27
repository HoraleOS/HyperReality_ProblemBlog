import { compactQuery, desktopQuery, deviceClassQueries } from '@responsive/device-classes';

export const scrollBreakpoints = {
  compact: compactQuery,
  mobilePortrait: deviceClassQueries['mobile-portrait'],
  mobileLandscape: deviceClassQueries['mobile-landscape'],
  tabletPortrait: deviceClassQueries['tablet-portrait'],
  tabletLandscape: deviceClassQueries['tablet-landscape'],
  desktop: desktopQuery,
  largeDesktop: '(min-width: 1440px)',
} as const;

export type ScrollBreakpoint = keyof typeof scrollBreakpoints;
