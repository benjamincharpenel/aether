import type { ComponentType } from 'react';
import type { CameraProfile } from '@/core/camera/OrbitRig';
import type { EntryId } from '@/knowledge/atlas/types';
import type { LiveValues } from '@/knowledge/formulas';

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
  /** Current values of the scene, which the formulas of the Atlas are computed with. */
  live?: {
    subscribe: (notify: () => void) => () => void;
    /** Must return the same object as long as nothing changed. */
    get: () => LiveValues;
  };
  /** Shows a concept in the scene; null when the scene has nothing to show for it. */
  locate?: (entry: EntryId) => (() => void) | null;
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
