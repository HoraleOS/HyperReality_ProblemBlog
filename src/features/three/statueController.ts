export interface StatueControllerState {
  rotationY: number;
  camAzimuth: number;
  camElevation: number;
  camDistance: number;
  targetY: number;
}

export const statueController: StatueControllerState = {
  rotationY: 0,
  camAzimuth: 0,
  camElevation: 0.0726,
  camDistance: 5.5145,
  targetY: 0,
};
