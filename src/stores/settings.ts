import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BRIGHTNESS, type Brightness } from '@/core/brightness';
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
  /** How the light of the scene is shown. Changes no measured value. */
  light: Brightness;
  motion: MotionSetting;
  /** Volumes from 0 to 1: everything, then each family of sound. */
  volume: number;
  music: number;
  ambience: number;
  signs: number;
  /** The visitor last chose silence: entering AETHER then stays silent. */
  quiet: boolean;
  /** Pace of the contemplative camera, from 0.25 to 2. Never touches the physics nor the music. */
  pace: number;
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

export const PACES = [0.25, 2] as const;

const oneOf = (...allowed: readonly unknown[]) => (v: unknown): boolean => allowed.includes(v);
const between = (min: number, max: number) => (v: unknown): boolean => typeof v === 'number' && v >= min && v <= max;
/** What each stored field may hold. */
const VALID = {
  language: oneOf(...LANGUAGES),
  level: oneOf(...LEVELS),
  quality: oneOf('auto', ...Object.keys(QUALITY_PRESETS)),
  light: oneOf(...BRIGHTNESS),
  motion: oneOf('system', 'full', 'reduced'),
  volume: between(0, 1),
  music: between(0, 1),
  ambience: between(0, 1),
  signs: between(0, 1),
  quiet: oneOf(true, false),
  pace: between(...PACES),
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
      light: 'aether',
      motion: 'system',
      volume: 0.6,
      music: 0.8,
      ambience: 0.7,
      signs: 0.7,
      quiet: false,
      pace: 1,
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
          language: pick('language'), level: pick('level'), quality: pick('quality'), light: pick('light'), motion: pick('motion'), volume: pick('volume'),
          music: pick('music'), ambience: pick('ambience'), signs: pick('signs'), quiet: pick('quiet'), pace: pick('pace'),
          material: pick('material'), rest: pick('rest'), travel: pick('travel'), values: pick('values'),
        };
      },
    },
  ),
);

export const useLevel = (): Level => useSettings((s) => s.level);
