import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { Rich } from '@/components/ui/Rich';
import { SOURCES } from '@/data/sources';
import type { Statement } from '../content/types';
import css from './panel.module.css';

const shortName = (authors: string): string => authors.split(',')[0]?.replace(' et al.', '') ?? authors;

export function StatementList({ items }: { items: readonly Statement[] }) {
  return items.map((s) => (
    <div key={s.text} className={css.statement}>
      <EvidenceMark kind={s.evidence} />
      <p>
        <Rich text={s.text} />
      </p>
      {s.sources.length > 0 && (
        <div className={css.cites}>
          {s.sources.map((id) => {
            const source = SOURCES[id];
            return (
              <a key={id} href={source.url} target="_blank" rel="noreferrer" title={source.title}>
                {[shortName(source.authors), source.year].filter(Boolean).join(', ')}
              </a>
            );
          })}
        </div>
      )}
    </div>
  ));
}
