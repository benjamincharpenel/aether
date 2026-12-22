import type { ReactNode } from 'react';
import { Rich } from '@/components/ui/Rich';
import ui from '@/components/ui/ui.module.css';
import type { EntryId } from '@/knowledge/atlas/types';
import { picture } from '@/knowledge/compare';
import { write, type Measure } from '@/knowledge/measure';
import { useLevel, useSettings } from '@/stores/settings';
import { Explain } from './Explain';
import css from './knowledge.module.css';

/** A value and its unit. Pointing at it explains the unit, converts the value and pictures it. */
export function Quantity({ measure }: { measure: Measure }) {
  const { language: lang, level } = useSettings();
  const { number, symbol, unit } = write(measure, lang, level === 'discovery');
  const sign = (
    <span className={css.unit}>
      <Rich text={symbol} />
    </span>
  );
  const tight = unit === 'degree' || (unit === 'percent' && lang === 'en') || number.endsWith('’');
  return (
    <Explain entry={unit} measure={measure} look="value">
      {unit === 'ratio' ? (
        <>
          {sign}
          {'\u00a0'}
          {number}
        </>
      ) : (
        <>
          {number}
          {!tight && '\u00a0'}
          {sign}
        </>
      )}
    </Explain>
  );
}

/** Sentences that picture a value. Experts read the figures instead. */
export function Comparisons({ measure, count = 1 }: { measure: Measure; count?: number }) {
  const lang = useSettings((s) => s.language);
  const level = useLevel();
  if (level === 'expert') return null;
  return picture(measure, lang, count).map((text) => (
    <p key={text} className={css.comparison}>
      {text}
    </p>
  ));
}

interface MeasureRowProps {
  label: string;
  /** Entry that explains the label. */
  entry?: EntryId | undefined;
  measure?: Measure | undefined;
  /** Shown when the value is not a measure. */
  children?: ReactNode;
  /** Adds the comparisons under the value. */
  compared?: boolean;
}

/** Line of a table of values, whose label and value can both be explained. */
export function MeasureRow({ label, entry, measure, children, compared = false }: MeasureRowProps) {
  const { language: lang, level } = useSettings();
  const noted = compared && measure && level !== 'expert' && picture(measure, lang).length > 0;
  return (
    <div className={noted ? `${ui.row} ${css.comparedRow}` : ui.row}>
      <dt>{entry ? <Explain entry={entry}>{label}</Explain> : <Rich text={label} />}</dt>
      <dd>{measure ? <Quantity measure={measure} /> : children}</dd>
      {noted && (
        <dd className={css.rowNote}>
          <Comparisons measure={measure} />
        </dd>
      )}
    </div>
  );
}
