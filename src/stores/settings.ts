import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QualitySetting } from '@/core/quality';
import type { Language } from '@/i18n/types';
import { LEVELS, type Level } from '@/knowledge/types';

export type MotionSetting = 'system' | 'full' | 'reduced';

interface SettingsState {
  language: Language;
  /** Depth of every explanation. */
  level: Level;
  quality: QualitySetting;
  motion: MotionSetting;
  volume: number;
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
      set: (patch) => set(patch),
    }),
    {
      name: 'aether.settings',
      version: 1,
      // Settings saved before a field existed, or edited by hand, fall back to its default.
      merge: (saved, current) => {
        const merged = { ...current, ...(saved as Partial<SettingsState> | undefined) };
        return LEVELS.includes(merged.level) ? merged : { ...merged, level: current.level };
      },
    },
  ),
);

export const useLevel = (): Level => useSettings((s) => s.level);
