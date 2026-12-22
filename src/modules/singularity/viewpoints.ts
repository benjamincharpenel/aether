import type { CameraProfile, Orbit } from '@/core/camera/OrbitRig';
import type { PhenomenonId } from './content/types';

const deg = (d: number): number => (d * Math.PI) / 180;

/** Polar angles: 90 degrees is in the plane of the disk, 0 is above it. */
export const CAMERA: CameraProfile = {
  home: { azimuth: 0.55, polar: deg(82), distance: 23 },
  far: { azimuth: 0.05, polar: deg(85), distance: 165 },
  minDistance: 2,
  maxDistance: 250,
};

/** Where each phenomenon shows best. */
export const VIEWPOINTS: Record<PhenomenonId, Partial<Orbit>> = {
  shadow: { polar: deg(68), distance: 17 },
  ring: { polar: deg(80), distance: 9 },
  lensing: { polar: deg(86), distance: 19 },
  disk: { polar: deg(52), distance: 30 },
  doppler: { polar: deg(77), distance: 22 },
  isco: { polar: deg(24), distance: 21 },
  time: { polar: deg(84), distance: 5 },
};
