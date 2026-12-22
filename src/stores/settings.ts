import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QualitySetting } from '@/core/quality';
import type { Language } from '@/i18n/types';

export type MotionSetting = 'system' | 'full' | 'reduced';

interface SettingsState {
  language: Language;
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
      quality: 'auto',
      motion: 'system',
      volume: 0.6,
      set: (patch) => set(patch),
    }),
    { name: 'aether.settings', version: 1 },
  ),
);
