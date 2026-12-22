import { create } from 'zustand';
import type { SourceId, SourceStatus } from '@/data/sources';
import type { ModelId } from '@/knowledge/models';
import { openOverlay } from './navigation';

/** Rooms of Open Knowledge, in the order they are shown. */
export const ROOMS = ['references', 'models', 'catalogues', 'corrections', 'credits', 'methods'] as const;
export type Room = (typeof ROOMS)[number];

export type LibraryView =
  | { kind: 'home' }
  | { kind: 'room'; id: Room }
  | { kind: 'source'; id: SourceId }
  | { kind: 'model'; id: ModelId }
  | { kind: 'correction'; id: string }
  | { kind: 'asset'; id: string }
  | { kind: 'method'; id: string }
  /** `about` says, in words, what the report is about. */
  | { kind: 'report'; about: string };

interface LibraryState {
  /** Pages visited, the last one being shown. Never empty. */
  trail: readonly LibraryView[];
  /** Page just left by going back: the focus returns to what had opened it. */
  left: LibraryView | null;
  query: string;
  status: SourceStatus | 'all';
  go: (view: LibraryView) => void;
  back: () => void;
  setQuery: (query: string) => void;
  setStatus: (status: SourceStatus | 'all') => void;
}

const HOME: LibraryView = { kind: 'home' };
const MAX_TRAIL = 50;

/** Place in Open Knowledge. Forgotten on reload. */
export const useLibrary = create<LibraryState>()((set) => ({
  trail: [HOME],
  left: null,
  query: '',
  status: 'all',
  go: (view) => set((s) => ({ query: '', left: null, trail: view.kind === 'home' ? [HOME] : [...s.trail, view].slice(-MAX_TRAIL) })),
  back: () => set((s) => (s.query ? { query: '', left: null } : s.trail.length > 1 ? { trail: s.trail.slice(0, -1), left: s.trail.at(-1) ?? null } : s)),
  setQuery: (query) => set({ query, left: null }),
  setStatus: (status) => set({ status }),
}));

/** Name of a page, to find again what leads to it. */
export const viewKey = (view: LibraryView): string => ('id' in view ? `${view.kind} ${view.id}` : view.kind);

/** Opens Open Knowledge over the scene, at its entrance or on a given sheet. */
export function openLibrary(view: LibraryView = HOME): void {
  useLibrary.setState({ query: '', left: null, trail: view.kind === 'home' ? [HOME] : [HOME, view] });
  openOverlay('knowledge');
}
