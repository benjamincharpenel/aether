import { Rich } from '@/components/ui/Rich';
import { SOURCES, type SourceId } from '@/data/sources';
import { useCopy } from '@/i18n';
import { ATLAS } from '@/knowledge/atlas';
import type { EntryId } from '@/knowledge/atlas/types';
import { formula, type FormulaId } from '@/knowledge/formulas';
import { MODELS, type ModelId } from '@/knowledge/models';
import type { Basis } from '@/knowledge/types';
import { openLibrary } from '@/stores/library';
import { useSettings } from '@/stores/settings';
import css from '@/components/knowledge/knowledge.module.css';

const shortName = (authors: string): string => authors.split(',')[0]?.replace(' et al.', '') ?? authors;
export const shortReference = (id: SourceId): string => [shortName(SOURCES[id].authors), SOURCES[id].year].filter(Boolean).join(', ');

/** Atlas entry that holds a formula, to read it in its context. */
export const homeOf = (id: FormulaId): EntryId | null =>
  Object.values(ATLAS).find((e) => e.formulas.main.includes(id) || e.formulas.detailed.includes(id))?.id ?? null;

/** Where a statement comes from: each name opens its sheet in Open Knowledge. */
export function Origins({ sources, basis }: { sources: readonly SourceId[]; basis: readonly Basis[] }) {
  const copy = useCopy().library;
  const lang = useSettings((s) => s.language);
  if (sources.length === 0 && basis.length === 0) return null;
  return (
    <div className={css.cites}>
      {sources.map((id) => (
        <button key={id} type="button" title={SOURCES[id].title} onClick={() => openLibrary({ kind: 'source', id })}>
          {shortReference(id)}
        </button>
      ))}
      {basis.map((b) => {
        if (typeof b !== 'string') return <span key={b.en}><Rich text={b[lang]} /></span>;
        const [kind, id = ''] = b.split(':');
        return kind === 'model' ? (
          <button key={b} type="button" onClick={() => openLibrary({ kind: 'model', id: id as ModelId })}>
            {copy.places.model}{lang === 'fr' ? '\u00a0: ' : ': '}{MODELS[id as ModelId].title[lang]}
          </button>
        ) : (
          <span key={b}>{copy.places.formula}{lang === 'fr' ? '\u00a0: ' : ': '}{formula(id as FormulaId).title[lang]}</span>
        );
      })}
    </div>
  );
}
