import { create } from 'zustand';
import type { Category, EntryId } from '@/knowledge/atlas/types';
import { useExplain } from './explain';
import { useSession } from './session';

export type AtlasView = { kind: 'home' } | { kind: 'category'; id: Category } | { kind: 'entry'; id: EntryId };

interface AtlasState {
  /** Pages visited, the last one being shown. Never empty. */
  trail: readonly AtlasView[];
  query: string;
  go: (view: AtlasView) => void;
  back: () => void;
  setQuery: (query: string) => void;
}

const HOME: AtlasView = { kind: 'home' };
const MAX_TRAIL = 50;

/** Place in the Atlas. Kept while the panel shows something else, forgotten on reload. */
export const useAtlas = create<AtlasState>()((set) => ({
  trail: [HOME],
  query: '',
  go: (view) => set((s) => ({ query: '', trail: view.kind === 'home' ? [HOME] : [...s.trail, view].slice(-MAX_TRAIL) })),
  back: () => set((s) => (s.query ? { query: '' } : { trail: s.trail.length > 1 ? s.trail.slice(0, -1) : s.trail })),
  setQuery: (query) => set({ query }),
}));

/** Opens the Atlas over the scene, on an entry or where it was left. */
export function openAtlas(entry?: EntryId): void {
  useExplain.getState().close();
  if (entry) {
    const { trail, go } = useAtlas.getState();
    const last = trail.at(-1);
    if (last?.kind !== 'entry' || last.id !== entry) go({ kind: 'entry', id: entry });
    else useAtlas.setState({ query: '' });
  }
  useSession.setState({ panelOpen: true, panelView: 'atlas', interfaceVisible: true });
}

/** `A` key and buttons: opens the Atlas, or goes back to the notes of the module. */
export function toggleAtlas(): void {
  const { panelOpen, panelView, set } = useSession.getState();
  if (panelOpen && panelView === 'atlas') set({ panelView: 'science' });
  else openAtlas();
}
