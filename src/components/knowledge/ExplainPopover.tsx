import { ArrowUpRight } from 'lucide-react';
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { Rich } from '@/components/ui/Rich';
import { useCopy } from '@/i18n';
import { ATLAS, explanation, isUnitId } from '@/knowledge/atlas';
import type { EntryId } from '@/knowledge/atlas/types';
import { picture } from '@/knowledge/compare';
import { conversions, formatMeasure, write, type Measure } from '@/knowledge/measure';
import { UNITS } from '@/knowledge/units';
import { openAtlas } from '@/stores/atlas';
import { useExplain } from '@/stores/explain';
import { useSettings } from '@/stores/settings';
import css from './knowledge.module.css';

const GAP = 10;
const MARGIN = 12;

/** Places the box next to its trigger, inside the window, on the side with the most room. */
function place(box: HTMLElement, anchor: DOMRect): void {
  const { innerWidth: w, innerHeight: h } = window;
  const width = box.offsetWidth;
  const below = h - anchor.bottom - GAP - MARGIN;
  const above = anchor.top - GAP - MARGIN;
  const under = below >= Math.min(box.scrollHeight, 260) || below >= above;
  box.style.maxHeight = `${Math.max(120, under ? below : above)}px`;
  const height = Math.min(box.scrollHeight, Math.max(120, under ? below : above));
  const left = Math.max(MARGIN, Math.min(w - width - MARGIN, anchor.left + anchor.width / 2 - width / 2));
  const top = under ? anchor.bottom + GAP : anchor.top - GAP - height;
  box.style.transform = `translate(${Math.round(left)}px, ${Math.round(Math.max(MARGIN, top))}px)`;
}

interface Props {
  id: string;
  entry: EntryId;
  measure: Measure | undefined;
  trigger: RefObject<HTMLButtonElement | null>;
  onEnter: () => void;
  onLeave: () => void;
}

export function ExplainPopover({ id, entry: entryId, measure, trigger, onEnter, onLeave }: Props) {
  const copy = useCopy().explain;
  const { language: lang, level } = useSettings();
  const pinned = useExplain((s) => s.pinned);
  const root = useRef<HTMLDivElement>(null);
  const entry = ATLAS[entryId];
  const words = level === 'discovery';

  // Follows its trigger, which may scroll or be a label moving with the scene.
  useLayoutEffect(() => {
    let frame = 0;
    let last = '';
    const tick = (): void => {
      frame = requestAnimationFrame(tick);
      if (!root.current || !trigger.current) return;
      const r = trigger.current.getBoundingClientRect();
      const key = `${r.left} ${r.top} ${window.innerWidth} ${window.innerHeight} ${root.current.scrollHeight}`;
      if (key === last) return;
      last = key;
      place(root.current, r);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [trigger]);

  // A layout effect, whose cleanup runs while the box is still there: the focus can be given back.
  useLayoutEffect(() => {
    if (!pinned) return;
    const box = root.current;
    const button = trigger.current;
    // A press outside dismisses; the press itself still reaches what it was aimed at.
    const press = (e: PointerEvent): void => {
      const target = e.target as Node;
      if (!box?.contains(target) && !button?.contains(target)) useExplain.getState().close(id);
    };
    window.addEventListener('pointerdown', press, true);
    // Keyboard users land in the explanation and return to where they were.
    const byKeyboard = document.activeElement === button && button?.matches(':focus-visible');
    if (byKeyboard) box?.focus({ preventScroll: true });
    return () => {
      window.removeEventListener('pointerdown', press, true);
      if (box?.contains(document.activeElement)) button?.focus({ preventScroll: true });
    };
  }, [id, pinned, trigger]);

  const written = measure && write(measure, lang, words);
  const others = measure ? conversions(measure, 2) : [];
  const pictures = measure ? picture(measure, lang) : [];
  const example = isUnitId(entryId) ? UNITS[entryId].examples[0]?.[lang] : undefined;

  return (
    <div
      ref={root}
      role="dialog"
      aria-label={entry.title[lang]}
      tabIndex={-1}
      className={css.popover}
      data-pinned={pinned}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
      onBlur={(e) => {
        const next = e.relatedTarget;
        if (next instanceof Node && !e.currentTarget.contains(next) && next !== trigger.current) useExplain.getState().close(id);
      }}
    >
      <p className={css.popoverHead}>
        <strong>{entry.title[lang]}</strong>
        {entry.symbol && (
          <span>
            <Rich text={entry.symbol[lang]} />
          </span>
        )}
      </p>
      <p>
        <Rich text={explanation(entry, level)[lang]} />
      </p>
      {(others.length > 0 || pictures.length > 0) && (
        <div className={css.here}>
          <h4>{copy.here}</h4>
          {others.length > 0 && (
            <p className={css.figures}>
              {others.map((m) => (
                <span key={m.unit}>= {formatMeasure(m, lang, words)}</span>
              ))}
            </p>
          )}
          {pictures.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      )}
      {example && level !== 'expert' && (
        <div className={css.here}>
          <h4>{copy.example}</h4>
          <p>
            <Rich text={example} />
          </p>
        </div>
      )}
      <p className={css.popoverLinks}>
        <button type="button" onClick={() => openAtlas(entryId)}>
          {copy.more}
          <ArrowUpRight aria-hidden />
        </button>
        {written?.power && entryId !== 'powerOfTen' && (
          <button type="button" onClick={() => openAtlas('powerOfTen')}>
            {copy.power}
            <ArrowUpRight aria-hidden />
          </button>
        )}
      </p>
    </div>
  );
}
