import { create } from 'zustand';
import { MAX_SPIN } from '@/core/physics/units';
import type { PhenomenonId } from './content/types';

/** Parameters with a physical meaning in the model. */
export interface PhysicalParams {
  /** Solar masses. Scales every dimensional value; the image itself is scale-free. */
  mass: number;
  /** Luminosity over the Eddington luminosity. */
  eddington: number;
  /** Rotation, positive in the direction of the disk. One steady hole after another, never one that spins up. */
  spin: number;
  /** The inner edge of the disk follows the last stable orbit; otherwise it is `innerRadius`. See diskEdge.ts. */
  edgeFollows: boolean;
  /** Disk radii, in r_s. */
  innerRadius: number;
  outerRadius: number;
}

/** Relativistic effects that can be switched off to see what they do. */
export interface EffectParams {
  lensing: boolean;
  doppler: boolean;
  redshift: boolean;
}

export interface OverlayParams {
  guides: boolean;
  grid: boolean;
  labels: boolean;
  /** The diagram of dragged space is open, under the rotation. */
  dragging: boolean;
}

/** Purely visual parameters. */
export interface VisualParams {
  /** Kelvin; colour shown at the hottest part of the disk, not its real temperature. */
  temperature: number;
  /** r_s / c per second of real time. */
  timeRate: number;
  contrast: number;
  opacity: number;
  exposure: number;
  bloom: number;
  stars: number;
}

export type Params = PhysicalParams & EffectParams & OverlayParams & VisualParams;

export const DEFAULT_PARAMS: Params = {
  mass: 4.3e6,
  eddington: 0.1,
  spin: 0,
  edgeFollows: true,
  innerRadius: 3,
  outerRadius: 15,
  lensing: true,
  doppler: true,
  redshift: true,
  guides: false,
  grid: false,
  labels: false,
  dragging: false,
  temperature: 4700,
  timeRate: 5,
  contrast: 0.85,
  opacity: 0.75,
  exposure: 1,
  bloom: 1,
  stars: 1,
};

/** Bounds of the controls. */
export const RANGES = {
  mass: [3, 1e10],
  eddington: [0.001, 1],
  spin: [-MAX_SPIN, MAX_SPIN],
  /** The lower bound follows the rotation: see the Experiment tab. */
  innerRadius: [3, 9],
  outerRadius: [10, 28],
  temperature: [2500, 14000],
  timeRate: [0, 30],
  contrast: [0, 1],
  opacity: [0.15, 1],
  exposure: [0.3, 2.5],
  bloom: [0, 2],
  stars: [0, 3],
} as const satisfies Partial<Record<keyof Params, readonly [number, number]>>;

export interface SingularityState extends Params {
  paused: boolean;
  /** Phenomenon whose explanation is open; its labels are shown on the scene. */
  phenomenon: PhenomenonId | null;
  set: (patch: Partial<Params & { paused: boolean; phenomenon: PhenomenonId | null }>) => void;
  resetParams: () => void;
}

export const useSingularity = create<SingularityState>()((set) => ({
  ...DEFAULT_PARAMS,
  paused: false,
  phenomenon: null,
  set: (patch) => set(patch),
  resetParams: () => set(DEFAULT_PARAMS),
}));

/**
 * The hole of the same mass without rotation is shown in place of the one that was chosen. `held` lasts as long as a
 * press, `kept` until it is asked back. Kept apart from the settings, which are never written: there is nothing to
 * restore, and so nothing to restore wrongly. See compare.ts.
 */
export const useComparison = create<{ how: 'held' | 'kept' | null }>()(() => ({ how: null }));
export const comparing = (): boolean => useComparison.getState().how !== null;
