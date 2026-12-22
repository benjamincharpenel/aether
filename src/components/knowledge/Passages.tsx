import { Origins } from '@/components/library/Links';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import type { Passage } from '@/knowledge/types';
import { useSettings } from '@/stores/settings';
import css from './knowledge.module.css';
import { Prose } from './Terms';

/** Paragraphs with their status and their sources. Used by the panels and by the Atlas alike. */
export function Passages({ items, inAtlas = false }: { items: readonly Passage[]; inAtlas?: boolean }) {
  const lang = useSettings((s) => s.language);
  return items.map((p) => (
    <div key={p.text.en} className={css.passage}>
      {p.evidence && <EvidenceMark kind={p.evidence} />}
      <p>
        <Prose text={p.text[lang]} inAtlas={inAtlas} />
      </p>
      <Origins sources={p.sources} basis={p.basis} />
    </div>
  ));
}
