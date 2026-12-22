import { create } from 'zustand';

interface ExplainState {
  /** Trigger whose explanation is open; there is never more than one. */
  openId: string | null;
  /** Opened by a click, a tap or a key: stays until dismissed. Otherwise it follows the pointer. */
  pinned: boolean;
  open: (id: string, pinned: boolean) => void;
  close: (id?: string) => void;
}

export const useExplain = create<ExplainState>()((set) => ({
  openId: null,
  pinned: false,
  open: (openId, pinned) => set({ openId, pinned }),
  close: (id) => set((s) => (id === undefined || s.openId === id ? { openId: null, pinned: false } : s)),
}));
