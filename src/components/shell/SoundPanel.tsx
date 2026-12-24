import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { IconButton, Toggle } from '@/components/ui/Controls';
import { sign } from '@/core/audio/signs';
import { HAS_MUSIC, titleOf } from '@/data/recordings';
import { useCopy } from '@/i18n';
import { changeTrack, setMusicPaused, setSound } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';
import css from './sound.module.css';
import { VolumeSlider } from './SoundSettings';

/** What plays, and the way through the pieces. Works on the music only. */
function Transport() {
  const copy = useCopy().settings.audio;
  const { soundOn, musicPaused } = useSession();
  const title = titleOf(useStage((s) => s.track));
  if (title === null) return <p className={css.none}>{copy.noMusic}</p>;
  return (
    <div className={css.transport}>
      <p>
        <span className={css.title}>{title}</span>
        <span className={css.origin}>{copy.madeWith}</span>
      </p>
      <IconButton label={copy.previous} disabled={!soundOn} onClick={() => changeTrack(-1)}>
        <SkipBack aria-hidden />
      </IconButton>
      <IconButton label={musicPaused ? copy.resume : copy.pause} disabled={!soundOn} onClick={() => setMusicPaused(!musicPaused)}>
        {musicPaused ? <Play aria-hidden /> : <Pause aria-hidden />}
      </IconButton>
      <IconButton label={copy.next} tip="below-end" disabled={!soundOn} onClick={() => changeTrack(1)}>
        <SkipForward aria-hidden />
      </IconButton>
    </div>
  );
}

/** The sound button and what it opens: a small card that leaves the scene in view and goes away by itself. */
export function SoundPanel() {
  const words = useCopy();
  const copy = words.settings.audio;
  const soundOn = useSession((s) => s.soundOn);
  const fault = useStage((s) => s.soundFault);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const id = useId();
  const turn = (next: boolean): void => {
    sign(next ? 'open' : 'close');
    setOpen(next);
  };

  useEffect(() => {
    if (!open) return;
    const inside = (target: EventTarget | null): boolean => target instanceof Node && root.current?.contains(target) === true;
    // First in line: this closes before anything under it.
    const key = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      if (inside(document.activeElement)) root.current?.querySelector('button')?.focus();
      setOpen(false);
    };
    const leave = (e: Event): void => {
      if (!inside(e.target)) setOpen(false);
    };
    window.addEventListener('keydown', key, true);
    window.addEventListener('pointerdown', leave, true);
    window.addEventListener('focusin', leave);
    // Another surface opens, or the interface leaves: this one does not stay behind.
    const release = useSession.subscribe((s, before) => (s.overlay !== before.overlay || s.panelOpen !== before.panelOpen) && setOpen(false));
    return () => {
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('pointerdown', leave, true);
      window.removeEventListener('focusin', leave);
      release();
    };
  }, [open]);

  return (
    <span ref={root} className={css.root} data-open={open}>
      <IconButton label={words.top.sound} expanded={open} controls={open ? id : undefined} onClick={() => turn(!open)}>
        {soundOn ? <Volume2 /> : <VolumeX />}
      </IconButton>
      {open && (
        <div id={id} role="group" aria-label={copy.title} className={css.card}>
          <Toggle label={copy.title} checked={soundOn} onChange={setSound} />
          <Transport />
          <VolumeSlider family={HAS_MUSIC ? 'music' : 'ambience'} />
          <VolumeSlider family="signs" />
          {fault && (
            <p role="status" className={css.none}>
              {copy.fault}
            </p>
          )}
        </div>
      )}
    </span>
  );
}
