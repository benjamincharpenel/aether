import type { WebGLCubeRenderTarget } from 'three';
import { create } from 'zustand';
import type { CameraMode, Orbit } from '@/core/camera/OrbitRig';
import { PLAYLIST } from '@/data/recordings';

interface StageState {
  /** Baked celestial sphere, null until ready. */
  sky: WebGLCubeRenderTarget | null;
  /** The star catalogue could not be loaded: the sky only holds the procedural Milky Way. */
  starsMissing: boolean;
  contextLost: boolean;
  /** Black veil over the 3D image, used for cuts when motion is reduced. */
  veil: boolean;
  /** Shift of the subject from the image centre, as fractions of the viewport (+x right, +y down). */
  subjectShift: readonly [number, number];
  /** Render scale chosen by the automatic quality mode. */
  autoScale: number;
  /** Measured values, refreshed a few times per second. */
  fps: number;
  resolution: readonly [number, number];
  cameraMode: CameraMode;
  /** The camera travels by itself (contemplation), and which chosen view it shows. */
  travelling: boolean;
  /** How many times the hand has taken over from the automatic travel. */
  handovers: number;
  tourView: number;
  /** The comfort limit keeps the camera under the pace asked for. */
  paceHeld: boolean;
  /** A sound could not be loaded; the rest goes on. */
  soundFault: boolean;
  /** The composition chosen, or null when this build has none, or none that can be read. */
  track: string | null;
  /** The engine that draws only knows one exposure: the choice of the visitor is kept, and waits. */
  lightLimited: boolean;
  orbit: Orbit;
  set: (patch: Partial<Omit<StageState, 'set'>>) => void;
}

/** What the 3D stage shares with the interface. */
export const useStage = create<StageState>()((set) => ({
  sky: null,
  starsMissing: false,
  contextLost: false,
  veil: false,
  subjectShift: [0, 0],
  autoScale: 1,
  fps: 0,
  resolution: [0, 0],
  cameraMode: 'free',
  travelling: false,
  handovers: 0,
  tourView: 0,
  paceHeld: false,
  soundFault: false,
  lightLimited: false,
  track: PLAYLIST[0]?.id ?? null,
  orbit: { azimuth: 0, polar: Math.PI / 2, distance: 30 },
  set: (patch) => set(patch),
}));
