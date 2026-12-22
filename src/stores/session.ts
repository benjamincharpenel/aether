import { create } from 'zustand';
import type { ModuleId } from '@/core/modules/registry';

export type Phase = 'intro' | 'transit' | 'explore';
export type Overlay = 'modules' | 'settings' | null;

interface SessionState {
  phase: Phase;
  activeModule: ModuleId;
  interfaceVisible: boolean;
  panelOpen: boolean;
  overlay: Overlay;
  soundOn: boolean;
  set: (patch: Partial<Omit<SessionState, 'set'>>) => void;
}

/** State of the current visit; never persisted. */
export const useSession = create<SessionState>()((set) => ({
  phase: 'intro',
  activeModule: 'singularity',
  interfaceVisible: true,
  panelOpen: false,
  overlay: null,
  soundOn: false,
  set: (patch) => set(patch),
}));
