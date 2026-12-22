import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useCopy } from '@/i18n';
import { resetPreferences } from '@/stores/preferences';
import css from './shell.module.css';

/** Says what will be put back, asks once, then does it. */
export function ResetPreferences() {
  const copy = useCopy().settings.reset;
  const [state, setState] = useState<'idle' | 'asking' | 'done'>('idle');
  const cancel = useRef<HTMLButtonElement>(null);
  // The safe answer is under the hand.
  useEffect(() => {
    if (state === 'asking') cancel.current?.focus();
  }, [state]);
  return (
    <section>
      <h3>{copy.title}</h3>
      <p className={css.note}>{copy.note}</p>
      {state === 'asking' ? (
        <div role="group" aria-label={copy.ask} className={css.confirm}>
          <p>{copy.ask}</p>
          <div className={css.actions}>
            <Button ref={cancel} onClick={() => setState('idle')}>{copy.no}</Button>
            <Button
              tone="quiet"
              onClick={() => {
                resetPreferences();
                setState('done');
              }}
            >
              {copy.yes}
            </Button>
          </div>
        </div>
      ) : (
        <div className={css.confirm}>
          <Button onClick={() => setState('asking')}>{copy.title}</Button>
        </div>
      )}
      <p role="status" className={css.note}>{state === 'done' && copy.done}</p>
    </section>
  );
}
