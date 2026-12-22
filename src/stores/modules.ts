import { create } from 'zustand';
import { MODULES, type ModuleBundle, type ModuleId } from '@/core/modules/registry';

type LoadState =
  | { status: 'idle' | 'loading' | 'error'; bundle: null }
  | { status: 'ready'; bundle: ModuleBundle };

interface ModulesState {
  load: LoadState;
  request: (id: ModuleId) => Promise<void>;
}

/** Loads the chunk of the active module. */
export const useModules = create<ModulesState>()((set, get) => ({
  load: { status: 'idle', bundle: null },
  request: async (id) => {
    const loader = MODULES.find((m) => m.id === id)?.load;
    const { status } = get().load;
    if (!loader || status === 'loading' || status === 'ready') return;
    set({ load: { status: 'loading', bundle: null } });
    try {
      set({ load: { status: 'ready', bundle: await loader() } });
    } catch (error) {
      console.error(`[aether] module "${id}" failed to load`, error);
      set({ load: { status: 'error', bundle: null } });
    }
  },
}));
