import type { ComponentType } from 'react';
import type { CameraProfile } from '@/core/camera/OrbitRig';

export const MODULE_IDS = [
  'explore',
  'singularity',
  'exopia',
  'chronos',
  'echo',
  'infinitum',
  'laboratory',
] as const;
export type ModuleId = (typeof MODULE_IDS)[number];

/** Everything a module brings to the shell. Loaded on demand as one chunk. */
export interface ModuleBundle {
  camera: CameraProfile;
  /** Symbol of the length unit of the scene. */
  unit: string;
  /** Distances marked on the zoom ruler. */
  marks: readonly number[];
  /** Rendered inside the canvas. */
  Scene: ComponentType;
  /** Content of the scientific panel. */
  Panel: ComponentType;
  /** Live values, bottom left. */
  Telemetry: ComponentType;
  /** Labels drawn over the scene. */
  Annotations: ComponentType;
  /** Extra buttons in the camera dock. */
  DockControls: ComponentType;
  /** Extra keyboard shortcuts, by lower-case key. */
  hotkeys: Readonly<Record<string, () => void>>;
}

export interface ModuleEntry {
  id: ModuleId;
  /** Absent while the module is not developed: the interface shows it as unavailable. */
  load?: () => Promise<ModuleBundle>;
}

export const MODULES: readonly ModuleEntry[] = MODULE_IDS.map((id) =>
  id === 'singularity'
    ? { id, load: () => import('@/modules/singularity').then((m) => m.default) }
    : { id },
);
