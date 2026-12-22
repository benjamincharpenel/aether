import { useSettings } from '@/stores/settings';
import { en } from './en';
import { fr } from './fr';
import type { Localized } from './types';
import { frenchSpacing } from './typography';

export type Copy = typeof fr;

const common: Localized<Copy> = { fr: frenchSpacing(fr), en };

export function useLocalized<T>(content: Localized<T>): T {
  return content[useSettings((s) => s.language)];
}

/** Interface text in the current language. */
export const useCopy = (): Copy => useLocalized(common);
