import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { QUALITY_PRESETS, type QualitySetting } from '@/core/quality';
import { LANGUAGES, type Language } from '@/i18n/types';
import { LEVELS, type Level } from '@/knowledge/types';

export const REST_DELAYS = ['never', '12', '30', '60'] as const;
export type RestDelay = (typeof REST_DELAYS)[number];
export type MotionSetting = 'system' | 'full' | 'reduced';

interface SettingsState {
  language: Language;
  /** Depth of every explanation. */
  level: Level;
  quality: QualitySetting;
  motion: MotionSetting;
  volume: number;
  /** Matter of the floating surfaces: `glass` blurs the scene behind them, which costs. */
  material: 'light' | 'glass';
  /** Seconds without a gesture before the controls step back. */
  rest: RestDelay;
  /** In contemplation, the camera travels by itself. */
  travel: boolean;
  /** Shows the live values over the scene; null follows the level (hidden for beginners). */
  values: boolean | null;
  set: (patch: Partial<Omit<SettingsState, 'set'>>) => void;
}

const browserLanguage = (): Language =>
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en';

const oneOf = (...allowed: readonly unknown[]) => (v: unknown): boolean => allowed.includes(v);
/** What each stored field may hold. */
const VALID = {
  language: oneOf(...LANGUAGES),
  level: oneOf(...LEVELS),
  quality: oneOf('auto', ...Object.keys(QUALITY_PRESETS)),
  motion: oneOf('system', 'full', 'reduced'),
  volume: (v: unknown) => typeof v === 'number' && v >= 0 && v <= 1,
  material: oneOf('light', 'glass'),
  rest: oneOf(...REST_DELAYS),
  travel: oneOf(true, false),
  values: oneOf(true, false, null),
};

/** User preferences, kept in localStorage. */
export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      language: browserLanguage(),
      level: 'discovery',
      quality: 'auto',
      motion: 'system',
      volume: 0.6,
      material: 'light',
      rest: '12',
      travel: true,
      values: null,
      set: (patch) => set(patch),
    }),
    {
      name: 'aether.settings',
      version: 1,
      // What is stored may be older than a field, or damaged: anything unexpected falls back to its default.
      merge: (saved, current) => {
        const stored = (saved ?? {}) as Partial<Record<keyof SettingsState, unknown>>;
        const pick = <K extends keyof typeof VALID>(key: K): SettingsState[K] =>
          (VALID[key](stored[key]) ? stored[key] : current[key]) as SettingsState[K];
        return {
          ...current,
          language: pick('language'), level: pick('level'), quality: pick('quality'), motion: pick('motion'), volume: pick('volume'),
          material: pick('material'), rest: pick('rest'), travel: pick('travel'), values: pick('values'),
        };
      },
    },
  ),
);

export const useLevel = (): Level => useSettings((s) => s.level);
