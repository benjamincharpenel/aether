import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QualitySetting } from '@/core/quality';
import type { Language } from '@/i18n/types';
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
      // Settings saved before a field existed, or edited by hand, fall back to its default.
      merge: (saved, current) => {
        const merged = { ...current, ...(saved as Partial<SettingsState> | undefined) };
        return {
          ...merged,
          level: LEVELS.includes(merged.level) ? merged.level : current.level,
          rest: REST_DELAYS.includes(merged.rest) ? merged.rest : current.rest,
        };
      },
    },
  ),
);

export const useLevel = (): Level => useSettings((s) => s.level);
