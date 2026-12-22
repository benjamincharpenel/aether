import { Citations } from '@/components/knowledge/Passages';
import { Prose } from '@/components/knowledge/Terms';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import type { Statement } from '../content/types';
import css from './panel.module.css';

export function StatementList({ items }: { items: readonly Statement[] }) {
  return items.map((s) => (
    <div key={s.text} className={css.statement}>
      <EvidenceMark kind={s.evidence} />
      <p>
        <Prose text={s.text} />
      </p>
      <Citations ids={s.sources} />
    </div>
  ));
}
