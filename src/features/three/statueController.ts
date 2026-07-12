export interface StatueControllerState {
  rotationX: number;
  rotationY: number;
  rotationZ: number;
  spin: number;
  camAzimuth: number;
  camElevation: number;
  camDistance: number;
  targetY: number;
  offsetX: number;
  offsetY: number;
  modelScale: number;
}

export const statueController: StatueControllerState = {
  rotationX: 0,
  rotationY: 0,
  rotationZ: 0,
  spin: 0,
  camAzimuth: 0,
  camElevation: 0.0726,
  camDistance: 5.5145,
  targetY: 0,
  offsetX: 0,
  offsetY: 0,
  modelScale: 1,
};
