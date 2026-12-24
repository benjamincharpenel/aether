import { Copy } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { sign } from '@/core/audio/signs';
import { BUILD, channelOf, type BuildInfo } from '@/core/version';
import { useCopy } from '@/i18n';
import { useSettings } from '@/stores/settings';
import css from './version.module.css';
import { shownLines, versionText } from './versionText';

/** Every fact about the build that is open, and one button to pass them on. */
export function VersionDetails({ info = BUILD }: { info?: BuildInfo }) {
  const words = useCopy().version;
  const lang = useSettings((s) => s.language);
  const [outcome, setOutcome] = useState('');
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(versionText(info, words, lang));
      setOutcome(words.copied);
      sign('confirm');
    } catch {
      setOutcome(words.copyFailed);
    }
  };
  return (
    <div className={css.details}>
      <dl>
        {shownLines(info, words, lang).map((line) => (
          <div key={line.id}>
            <dt>{line.label}</dt>
            {/* Named, so that a comparison of pictures can leave out what changes with each build. */}
            <dd data-build={line.id}>{line.value}</dd>
          </div>
        ))}
      </dl>
      <p className={css.copy}>
        <Button onClick={() => void copy()}>
          <Copy aria-hidden />
          {words.copy}
        </Button>
        <span role="status">{outcome}</span>
      </p>
    </div>
  );
}

const LEAVE_MS = 260;

/**
 * Which version is open, in one quiet line. Pointing at it or reaching it with the keyboard shows
 * more; a press keeps it open. A stable version says nothing here: it is found in the settings.
 */
export function VersionMark({ info = BUILD }: { info?: BuildInfo }) {
  const words = useCopy().version;
  const [open, setOpen] = useState<false | 'passing' | 'kept'>(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  const id = useId();
  useEffect(() => () => clearTimeout(leaving.current), []);
  useEffect(() => {
    if (!open) return;
    // First in line: this closes before anything under it.
    const key = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      if (root.current?.contains(document.activeElement)) button.current?.focus();
      setOpen(false);
    };
    const press = (e: PointerEvent): void => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', press, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pointerdown', press, true);
    };
  }, [open]);

  const channel = channelOf(info.version);
  if (channel === 'stable') return null;
  return (
    <div
      ref={root}
      className={css.version}
      onPointerEnter={(e) => {
        clearTimeout(leaving.current);
        if (e.pointerType === 'mouse') setOpen((o) => o || 'passing');
      }}
      onPointerLeave={() => {
        leaving.current = setTimeout(() => setOpen((o) => (o === 'passing' ? false : o)), LEAVE_MS);
      }}
      onBlur={(e) => {
        if (e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={css.mark}
        aria-expanded={open !== false}
        aria-controls={open ? id : undefined}
        onFocus={(e) => {
          if (e.currentTarget.matches(':focus-visible')) setOpen((o) => o || 'passing');
        }}
        onClick={() => setOpen((o) => (o === 'kept' ? false : 'kept'))}
      >
        <span className={css.channel}>{words.channel[channel]} • </span>
        <span data-build="version">v{info.version}</span>
      </button>
      {open && (
        <div id={id} role="group" aria-label={words.title} className={css.card}>
          <VersionDetails info={info} />
        </div>
      )}
    </div>
  );
}
