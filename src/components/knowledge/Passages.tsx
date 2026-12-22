import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { SOURCES, type SourceId } from '@/data/sources';
import type { Passage } from '@/knowledge/types';
import { useSettings } from '@/stores/settings';
import css from './knowledge.module.css';
import { Prose } from './Terms';

const shortName = (authors: string): string => authors.split(',')[0]?.replace(' et al.', '') ?? authors;

export function Citations({ ids }: { ids: readonly SourceId[] }) {
  if (ids.length === 0) return null;
  return (
    <div className={css.cites}>
      {ids.map((id) => {
        const source = SOURCES[id];
        return (
          <a key={id} href={source.url} target="_blank" rel="noreferrer" title={source.title}>
            {[shortName(source.authors), source.year].filter(Boolean).join(', ')}
          </a>
        );
      })}
    </div>
  );
}

/** Paragraphs with their status and their sources. Used by the panels and by the Atlas alike. */
export function Passages({ items, inAtlas = false }: { items: readonly Passage[]; inAtlas?: boolean }) {
  const lang = useSettings((s) => s.language);
  return items.map((p) => (
    <div key={p.text.en} className={css.passage}>
      {p.evidence && <EvidenceMark kind={p.evidence} />}
      <p>
        <Prose text={p.text[lang]} inAtlas={inAtlas} />
      </p>
      <Citations ids={p.sources} />
    </div>
  ));
}
