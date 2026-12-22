import { useLocalized } from '@/i18n';
import { formatWords } from '@/i18n/format';
import type { Localized } from '@/i18n/types';
import { frenchSpacing } from '@/i18n/typography';
import type { Claim } from '@/knowledge/trace';
import { MASS_PRESETS } from '../derived';
import { en } from './en';
import { fr, type SingularityCopy } from './fr';
import type { Statement } from './types';

const content: Localized<SingularityCopy> = { fr: frenchSpacing(fr), en };

export const useSingularityCopy = (): SingularityCopy => useLocalized(content);

const statementsOf = ({ model }: SingularityCopy): Statement[] => [...model.simple, ...Object.values(model.notes).flatMap((n) => n.items), ...model.method.items];
const statement = (copy: SingularityCopy, id: string): string => statementsOf(copy).find((s) => s.id === id)?.text ?? '';

/** Statements of the Model tab and measured masses, for the traceability of sources. */
export const CLAIMS: readonly Claim[] = [
  ...statementsOf(fr).map(({ id, evidence, sources, basis }) => ({
    id: `model.${id}`,
    evidence,
    sources,
    basis,
    text: { fr: frenchSpacing(statement(fr, id)), en: statement(en, id) },
  })),
  ...MASS_PRESETS.map(({ name, mass, source }): Claim => ({
    id: `preset.${source}`,
    evidence: 'observed',
    sources: [source],
    basis: [],
    text: { fr: frenchSpacing(`Masse de ${name} : ${formatWords(mass, 'fr')} masses solaires.`), en: `Mass of ${name}: ${formatWords(mass, 'en')} solar masses.` },
  })),
];
