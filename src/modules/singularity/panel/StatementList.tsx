import { Prose } from '@/components/knowledge/Terms';
import { Origins } from '@/components/library/Links';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import type { Statement } from '../content/types';
import css from './panel.module.css';

export function StatementList({ items }: { items: readonly Statement[] }) {
  return items.map((s) => (
    <div key={s.id} className={css.statement}>
      <EvidenceMark kind={s.evidence} />
      <p>
        <Prose text={s.text} />
      </p>
      <Origins sources={s.sources} basis={s.basis} />
    </div>
  ));
}
