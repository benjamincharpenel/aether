import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Steps of the first-use tour, in order. */
export const STEPS = ['welcome', 'turn', 'zoom', 'labels', 'places', 'understand', 'contemplate'] as const;
export type Step = (typeof STEPS)[number];

/** Advice given once, the first time it can help. */
export const TIPS = ['explain', 'experiment', 'atlas', 'labels', 'contemplation'] as const;
export type Tip = (typeof TIPS)[number];

interface GuideState {
  /** `new` until the visitor has taken, skipped or finished the tour. */
  tutorial: 'new' | 'skipped' | 'done';
  /** Tips already given: never repeated. */
  seen: readonly Tip[];
  tipsOn: boolean;
  /** Current step while the tour runs. Not saved: a reload never resumes in the middle. */
  step: Step | null;
  /** The action asked by the current step has been done. */
  achieved: boolean;
  tip: Tip | null;

  offer: () => void;
  replay: () => void;
  next: () => void;
  back: () => void;
  skip: () => void;
  achieve: () => void;
  give: (tip: Tip) => void;
  dismiss: () => void;
  setTips: (on: boolean) => void;
  forget: () => void;
}

/** First steps and advice. Everything here can be ignored, skipped, turned off and replayed. */
export const useGuide = create<GuideState>()(
  persist(
    (set, get) => ({
      tutorial: 'new',
      seen: [],
      tipsOn: true,
      step: null,
      achieved: false,
      tip: null,

      offer: () => {
        if (get().tutorial === 'new' && get().step === null) set({ step: 'welcome', achieved: false, tip: null });
      },
      replay: () => set({ step: 'turn', achieved: false, tip: null }),
      next: () => {
        const { step } = get();
        if (!step) return;
        const after = STEPS[STEPS.indexOf(step) + 1];
        set(after ? { step: after, achieved: false } : { step: null, achieved: false, tutorial: 'done' });
      },
      back: () => {
        const { step } = get();
        const before = step && STEPS[STEPS.indexOf(step) - 1];
        if (before) set({ step: before, achieved: false });
      },
      // Someone who replays the tour and leaves it has still finished it once.
      skip: () => set((s) => ({ step: null, achieved: false, tutorial: s.tutorial === 'done' ? 'done' : 'skipped' })),
      achieve: () => set({ achieved: true }),

      give: (tip) => {
        const { tipsOn, seen, step, tip: current } = get();
        if (!tipsOn || step || current || seen.includes(tip)) return;
        set({ tip, seen: [...seen, tip] });
      },
      dismiss: () => set({ tip: null }),
      setTips: (tipsOn) => set({ tipsOn, tip: null }),
      forget: () => set({ seen: [], tutorial: 'new' }),
    }),
    {
      name: 'aether.guide',
      version: 1,
      partialize: ({ tutorial, seen, tipsOn }) => ({ tutorial, seen, tipsOn }),
      // Damaged entries fall back to their default.
      merge: (saved, current) => {
        const { tutorial, seen, tipsOn } = (saved ?? {}) as Partial<Record<keyof GuideState, unknown>>;
        return {
          ...current,
          ...(['new', 'skipped', 'done'].includes(tutorial as string) && { tutorial: tutorial as GuideState['tutorial'] }),
          ...(Array.isArray(seen) && { seen: TIPS.filter((t) => seen.includes(t)) }),
          ...(typeof tipsOn === 'boolean' && { tipsOn }),
        };
      },
    },
  ),
);
