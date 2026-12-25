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
  eventHorizon: { polar: deg(68), distance: 13 },
  shadow: { polar: deg(68), distance: 17 },
  photonSphere: { polar: deg(68), distance: 13 },
  photonRing: { polar: deg(80), distance: 9 },
  gravitationalLensing: { polar: deg(86), distance: 19 },
  accretionDisk: { polar: deg(52), distance: 30 },
  relativisticDoppler: { polar: deg(77), distance: 22 },
  isco: { polar: deg(24), distance: 21 },
  gravitationalRedshift: { polar: deg(40), distance: 16 },
  timeDilation: { polar: deg(76), distance: 9 },
  rotatingBlackHole: { polar: deg(78), distance: 15 },
  frameDragging: { polar: deg(30), distance: 14 },
  progradeDisk: { polar: deg(40), distance: 15 },
  ergosphere: { polar: deg(46), distance: 6.5 },
  shiftedShadow: { polar: deg(84), distance: 12 },
  retrogradeDisk: { polar: deg(50), distance: 22 },
};
