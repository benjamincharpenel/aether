import { create } from 'zustand';
import type { ModuleId } from '@/core/modules/registry';

export type Phase = 'intro' | 'transit' | 'explore';
/** Sections of the side panel, the same for every module. The Atlas belongs to all of them. */
export const SECTIONS = ['observe', 'experiment', 'model', 'atlas'] as const;
export type Section = (typeof SECTIONS)[number];
/** Sections a module fills itself. */
export type ModuleSection = Exclude<Section, 'atlas'>;
export type Overlay = 'modules' | 'settings' | 'help' | 'knowledge' | null;

interface SessionState {
  phase: Phase;
  activeModule: ModuleId;
  interfaceVisible: boolean;
  /** Contemplation: the scene alone, with a few controls on demand. Implies a hidden interface. */
  contemplating: boolean;
  panelOpen: boolean;
  section: Section;
  /** Section of the module to go back to when leaving the Atlas. */
  moduleSection: ModuleSection;
  overlay: Overlay;
  soundOn: boolean;
  /** The music alone is paused, for this visit. The way to do without it for good is its volume. */
  musicPaused: boolean;
  set: (patch: Partial<Omit<SessionState, 'set'>>) => void;
}

/** State of the current visit; never persisted. Navigation goes through `navigation.ts`. */
export const useSession = create<SessionState>()((set) => ({
  phase: 'intro',
  activeModule: 'singularity',
  interfaceVisible: true,
  contemplating: false,
  panelOpen: false,
  section: 'observe',
  moduleSection: 'observe',
  overlay: null,
  soundOn: false,
  musicPaused: false,
  set: (patch) => set(patch),
}));
