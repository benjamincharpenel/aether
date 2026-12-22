import { Rich } from '@/components/ui/Rich';
import { isEntryId } from '@/knowledge/atlas';
import { openAtlas } from '@/stores/atlas';
import { Explain } from './Explain';
import css from './knowledge.module.css';

/**
 * Prose with linked terms. Beside the scene a term opens its explanation; inside the Atlas it leads
 * to its page.
 */
export function Prose({ text, inAtlas = false }: { text: string; inAtlas?: boolean }) {
  return (
    <Rich
      text={text}
      link={(entry, words) => {
        if (!isEntryId(entry)) return words;
        return inAtlas ? (
          <button type="button" className={`${css.explain} ${css.term} ${css.inText}`} onClick={() => openAtlas(entry)}>
            {words}
          </button>
        ) : (
          <Explain entry={entry} className={css.inText}>
            {words}
          </Explain>
        );
      }}
    />
  );
}
