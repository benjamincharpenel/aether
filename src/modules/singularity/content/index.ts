import { useLocalized } from '@/i18n';
import type { Localized } from '@/i18n/types';
import { frenchSpacing } from '@/i18n/typography';
import { en } from './en';
import { fr, type SingularityCopy } from './fr';

const content: Localized<SingularityCopy> = { fr: frenchSpacing(fr), en };

export const useSingularityCopy = (): SingularityCopy => useLocalized(content);
