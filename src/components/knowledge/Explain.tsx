import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { EntryId } from '@/knowledge/atlas/types';
import type { Measure } from '@/knowledge/measure';
import { useExplain } from '@/stores/explain';
import { ExplainPopover } from './ExplainPopover';
import css from './knowledge.module.css';

const HOVER_MS = 380;
const LEAVE_MS = 220;

interface ExplainProps {
  /** Entry that explains the content. */
  entry: EntryId;
  /** The value on screen, when there is one: converted and compared in the explanation. */
  measure?: Measure | undefined;
  /** `term` underlines the words; `value` leaves the underline to the unit. */
  look?: 'term' | 'value' | 'bare';
  className?: string | undefined;
  children: ReactNode;
}

/**
 * Makes any word, symbol or value explainable: a pause of the pointer shows the explanation, a
 * click, a tap or Enter keeps it. The explanation belongs to its trigger, so it follows the value
 * when the value changes, and nothing outside this component is rendered again.
 */
export function Explain({ entry, measure, look = 'term', className, children }: ExplainProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const isOpen = useExplain((s) => s.openId === id);

  const cancel = useCallback(() => clearTimeout(timer.current), []);
  const leave = useCallback(() => {
    cancel();
    timer.current = setTimeout(() => {
      const s = useExplain.getState();
      if (!s.pinned) s.close(id);
    }, LEAVE_MS);
  }, [cancel, id]);
  const enter = (e: React.PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    cancel();
    timer.current = setTimeout(() => {
      const s = useExplain.getState();
      if (!s.pinned && s.openId !== id) s.open(id, false);
    }, HOVER_MS);
  };

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      useExplain.getState().close(id);
    },
    [id],
  );

  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={`${css.explain} ${css[look]} ${className ?? ''}`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onPointerEnter={enter}
        onPointerLeave={leave}
        onClick={() => {
          cancel();
          const s = useExplain.getState();
          if (s.openId === id && s.pinned) s.close(id);
          else s.open(id, true);
        }}
      >
        {children}
      </button>
      {isOpen && createPortal(<ExplainPopover id={id} entry={entry} measure={measure} trigger={trigger} onEnter={cancel} onLeave={leave} />, document.body)}
    </>
  );
}
