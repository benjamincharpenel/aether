import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { EvidenceMark } from '@/components/ui/EvidenceMark';
import { Rich } from '@/components/ui/Rich';
import { useLiveValues } from '@/hooks/useLiveValues';
import { useCopy } from '@/i18n';
import type { Language } from '@/i18n/types';
import { formula, numericTex, result, symbol, symbolicTex, symbolsOf, texNumber, type FormulaId, type LiveValues, type SymbolId } from '@/knowledge/formulas';
import type { Measure } from '@/knowledge/measure';
import { QUANTITY_OF, type QuantityId } from '@/knowledge/types';
import type { UnitId } from '@/knowledge/units';
import { useSettings } from '@/stores/settings';
import { Explain } from './Explain';
import css from './knowledge.module.css';
import { Origins } from '@/components/library/Links';
import { Quantity } from './Quantity';

type Typeset = (tex: string, display: boolean) => string;
let engine: Typeset | null = null;

function useTypeset(): Typeset | null {
  const [typeset, setTypeset] = useState<{ run: Typeset } | null>(engine && { run: engine });
  useEffect(() => {
    if (typeset) return;
    let alive = true;
    import('./katex').then(
      (m) => {
        engine = m.typeset;
        if (alive) setTypeset({ run: m.typeset });
      },
      (error: unknown) => console.warn('[aether] formula engine unavailable, plain text is kept', error),
    );
    return () => {
      alive = false;
    };
  }, [typeset]);
  return typeset?.run ?? null;
}

function Tex({ tex, plain, display = false }: { tex: string; plain: string; display?: boolean }) {
  const typeset = useTypeset();
  if (!typeset) return <span className={css.plainFormula}>{plain}</span>;
  return <span dangerouslySetInnerHTML={{ __html: typeset(tex, display) }} />;
}

/** Value of a symbol as it enters the formula, in SI. */
function symbolValue(id: SymbolId, values: LiveValues, lang: Language): string | null {
  const { measure, unit } = symbol(id);
  const m = measure?.(values);
  if (!m) return null;
  return `${texNumber(m.si, lang)}${unit ? `\\;\\mathrm{${unit}}` : ''}`;
}

const SI_UNITS: Partial<Record<QuantityId, UnitId>> = { mass: 'kilogram', length: 'metre', time: 'second', temperature: 'kelvin' };

/** The value of a symbol, to be converted from the SI unit in which the formula uses it. */
function explained(id: SymbolId, values: LiveValues): Measure | undefined {
  const m = symbol(id).measure?.(values);
  if (!m || m.aspect === 'multiple') return undefined;
  const unit = SI_UNITS[QUANTITY_OF[m.aspect]];
  return unit ? { ...m, unit } : m;
}

/** A formula whose every symbol can be identified, computed with the values of the scene. */
export function Formula({ id }: { id: FormulaId }) {
  const copy = useCopy().formula;
  const lang = useSettings((s) => s.language);
  const { values, live } = useLiveValues();
  const [active, setActive] = useState<SymbolId | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const f = formula(id);
  const outcome = result(id, values);

  // Lights up the symbol in the formula. KaTeX owns this markup, hence the direct access.
  useEffect(() => {
    const marks = root.current?.querySelectorAll<HTMLElement>('[data-symbol]') ?? [];
    for (const mark of marks) mark.toggleAttribute('data-active', mark.dataset.symbol === active);
  });

  const symbolAt = (target: EventTarget): SymbolId | null =>
    ((target as Element).closest<HTMLElement>('[data-symbol]')?.dataset.symbol as SymbolId | undefined) ?? null;

  return (
    <div className={css.formula} ref={root}>
      <h4>{f.title[lang]}</h4>
      <div
        className={css.equation}
        onPointerMove={(e) => setActive(symbolAt(e.target))}
        onPointerLeave={() => setActive(null)}
        onClick={(e) => {
          // The list below holds the accessible controls; the formula is a shortcut to them.
          const target = symbolAt(e.target);
          if (target) root.current?.querySelector<HTMLElement>(`[data-row="${target}"] button`)?.click();
        }}
      >
        <Tex tex={symbolicTex(id, lang)} plain={f.plain} display />
      </div>
      <ul className={css.symbols} aria-label={copy.legend}>
        {symbolsOf(id).map((s) => {
          const value = symbolValue(s, values, lang);
          return (
            <li key={s} data-row={s} data-active={active === s} onPointerEnter={() => setActive(s)} onPointerLeave={() => setActive(null)}>
              <span className={css.symbol} aria-hidden>
                <Tex tex={symbol(s).tex} plain={s} />
              </span>
              <Explain entry={symbol(s).entry} measure={explained(s, values)}>
                <Rich text={symbol(s).name[lang]} />
              </Explain>
              {value && (
                <span className={css.symbolValue}>
                  <Tex tex={value} plain="" />
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {f.computable && (
        <div className={css.computation}>
          <h5>{live ? copy.now : copy.example}</h5>
          <div className={css.equation}>
            <Tex tex={`${f.relation} ${numericTex(id, values, lang)}`} plain="" display />
          </div>
          {outcome && outcome.aspect !== 'multiple' && (
            <p className={css.outcome}>
              = <Quantity measure={outcome} />
            </p>
          )}
          {outcome?.aspect === 'multiple' && (
            <p className={css.outcome}>
              = <Tex tex={texNumber(outcome.si, lang, 3)} plain="" />
            </p>
          )}
          <p className={css.small}>{copy.si}</p>
        </div>
      )}
      <EvidenceMark kind={f.evidence} />
      <Origins sources={f.sources} basis={[]} />
    </div>
  );
}

/** Formulas of an entry: optional for beginners, open for the others, all of them for experts. */
export function Formulas({ main, detailed }: { main: readonly FormulaId[]; detailed: readonly FormulaId[] }) {
  const copy = useCopy().formula;
  const level = useSettings((s) => s.level);
  const [shown, setShown] = useState(false);
  const ids = [...new Set(level === 'expert' ? [...main, ...detailed] : main)];
  if (ids.length === 0) return null;
  const open = level !== 'discovery' || shown;
  return (
    <div className={css.formulas}>
      {level === 'discovery' && (
        <Button aria-expanded={shown} onClick={() => setShown(!shown)}>
          {shown ? copy.hide : copy.show}
        </Button>
      )}
      {open && ids.map((id) => <Formula key={id} id={id} />)}
    </div>
  );
}
