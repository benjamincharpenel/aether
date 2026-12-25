import type { ComponentType } from 'react';
import type { Soundscape } from '@/core/audio/types';
import type { CameraProfile, Orbit } from '@/core/camera/OrbitRig';
import type { Localized } from '@/i18n/types';
import type { EntryId } from '@/knowledge/atlas/types';
import type { LiveValues } from '@/knowledge/formulas';
import type { Claim } from '@/knowledge/trace';
import type { ModuleSection } from '@/stores/session';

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

/** A view worth stopping at: listed under Explore, linked together in contemplation. */
export interface Vista {
  name: Localized<string>;
  orbit: Partial<Orbit> & Pick<Orbit, 'polar' | 'distance'>;
}

/** A keyboard shortcut, with the words the help shows for it. */
export interface Shortcut {
  /** Value of KeyboardEvent.key in lower case. */
  key: string;
  label: Localized<string>;
  run: () => void;
}

/** Everything a module brings to the shell. Loaded on demand as one chunk. */
export interface ModuleBundle {
  camera: CameraProfile;
  /** Symbol of the length unit of the scene. */
  unit: string;
  /** Distances marked on the zoom ruler. */
  marks: readonly number[];
  /** Rendered inside the canvas. */
  Scene: ComponentType;
  /** Chosen views, in the order the contemplative camera links them. At least four. */
  vistas: readonly Vista[];
  /** Real pictures of the module, taken by scripts/capture-destinations.mjs. */
  pictures: { cover: string; vistas: readonly string[] };
  /** Content of the side panel, for each of its sections. */
  Panel: ComponentType<{ section: ModuleSection }>;
  /** Live values, bottom left. */
  Telemetry: ComponentType;
  /** Labels drawn over the scene. */
  Annotations: ComponentType;
  /** Extra buttons in the camera dock. */
  DockControls: ComponentType;
  /** Extra keyboard shortcuts. */
  shortcuts: readonly Shortcut[];
  /** Whether names are shown on the scene, for the guided tour and the tips. */
  labels?: { subscribe: (notify: () => void) => () => void; get: () => boolean };
  /** One line that makes one want to try something, the first time Experiment opens. */
  experimentTip?: Localized<string>;
  /** Removes the marks of an explanation from the scene, to leave it bare. */
  clearMarks?: () => void;
  /** Escape: gives back what the module only lends, a comparison or an experiment. False when there is nothing. */
  undo?: () => boolean;
  /** Current values of the scene, which the formulas of the Atlas are computed with. */
  live?: {
    subscribe: (notify: () => void) => () => void;
    /** Must return the same object as long as nothing changed. */
    get: () => LiveValues;
  };
  /** What the destination sounds like. Artistic, always. */
  soundscape?: Soundscape;
  /** What the module states outside the Atlas, with its sources, for Open Knowledge. */
  claims?: readonly Claim[];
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
