import type { ReactNode } from 'react';
import type { Evidence } from '@/data/sources';
import { useCopy } from '@/i18n';
import css from './ui.module.css';

/** One shape per status, so that the distinction never rests on colour alone. */
const SHAPES: Record<Evidence, ReactNode> = {
  observed: <circle cx="5" cy="5" r="4" fill="currentColor" />,
  calculated: <circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" />,
  hypothesis: <circle cx="5" cy="5" r="3.5" fill="none" stroke="currentColor" strokeDasharray="2 1.7" />,
  artistic: <path d="M5 0.8 9.2 5 5 9.2 0.8 5Z" fill="none" stroke="currentColor" />,
  approximation: <path d="M0.5 3.6c1.5-2 3-2 4.5 0s3 2 4.5 0M0.5 7.4c1.5-2 3-2 4.5 0s3 2 4.5 0" fill="none" stroke="currentColor" />,
};

export function EvidenceMark({ kind }: { kind: Evidence }) {
  const copy = useCopy();
  return (
    <span className={css.evidence} data-kind={kind}>
      <svg viewBox="0 0 10 10" aria-hidden>
        {SHAPES[kind]}
      </svg>
      {copy.evidence[kind]}
    </span>
  );
}
