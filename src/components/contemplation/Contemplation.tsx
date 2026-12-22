import { AnimatePresence, motion } from 'framer-motion';
import { Maximize, Minimize, Navigation, SkipForward, Volume2, VolumeX, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sign } from '@/core/audio/signs';
import { leftFullscreenByKey, toggleFullscreen, useFullscreen } from '@/hooks/useFullscreen';
import { usePointerKind } from '@/hooks/usePointerKind';
import { useWakeLock } from '@/hooks/useWakeLock';
import { useCopy } from '@/i18n';
import { useGuide } from '@/stores/guide';
import { useModules } from '@/stores/modules';
import { leaveContemplation, startTravel, stopTravel } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import css from './contemplation.module.css';
import { Pace } from './Pace';

const IDLE_MS = 3200;
/** Longer the first time: there is a sentence to read. */
const FIRST_MS = 8000;
const CAPTION_MS = 3600;

function Control({ label, icon, onClick, pressed }: { label: string; icon: ReactNode; onClick: () => void; pressed?: boolean }) {
  return (
    <button type="button" className={css.control} aria-pressed={pressed} onClick={onClick}>
      {icon}
      <span>{label}</span>
    </button>
  );
}

/**
 * The scene and nothing else. A few words come back at the slightest move and leave on their own;
 * the way out is always one of them. The camera obeys the hand at any time.
 */
export function Contemplation() {
  const copy = useCopy().contemplation;
  const lang = useSettings((s) => s.language);
  const setSettings = useSettings((s) => s.set);
  const { soundOn, set } = useSession();
  const travelling = useStage((s) => s.travelling);
  const vistas = useModules((s) => s.load.bundle?.vistas ?? []);
  const fullscreen = useFullscreen();
  const kind = usePointerKind();
  const bar = useRef<HTMLDivElement>(null);
  // Decided once: the instructions of the first visit must not vanish as soon as they are recorded.
  const [first] = useState(() => !useGuide.getState().seen.includes('contemplation'));
  const [awake, setAwake] = useState(true);
  const [caption, setCaption] = useState<string | null>(null);
  useWakeLock();

  useEffect(() => {
    useGuide.setState((s) => ({ seen: [...new Set([...s.seen, 'contemplation' as const])], tip: null }));
  }, []);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let last: [number, number] | null = null;
    const sleep = (ms: number): void => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        // Never under the pointer, nor under the keyboard.
        if (bar.current?.matches(':hover') || bar.current?.querySelector(':focus-visible')) sleep(IDLE_MS);
        else setAwake(false);
      }, ms);
    };
    const wake = (): void => {
      setAwake(true);
      sleep(IDLE_MS);
    };
    // A mouse on an unstable table does not count as a visitor.
    const move = (e: PointerEvent): void => {
      const far = !last || Math.hypot(e.clientX - last[0], e.clientY - last[1]) > 4;
      if (!far) return;
      if (last) wake();
      last = [e.clientX, e.clientY];
    };
    sleep(first ? FIRST_MS : IDLE_MS);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', wake);
    window.addEventListener('keydown', wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', wake);
      window.removeEventListener('keydown', wake);
    };
  }, [first]);

  useEffect(() => {
    document.documentElement.toggleAttribute('data-asleep', !awake);
    return () => document.documentElement.removeAttribute('data-asleep');
  }, [awake]);

  // The browser keeps Escape for itself in full screen: leaving one leaves the other.
  useEffect(() => {
    const change = (): void => {
      if (leftFullscreenByKey()) leaveContemplation();
    };
    document.addEventListener('fullscreenchange', change);
    return () => document.removeEventListener('fullscreenchange', change);
  }, []);

  // Says so when the hand takes over from the automatic camera.
  useEffect(
    () => useStage.subscribe((s, before) => s.handovers !== before.handovers && setCaption(copy.manual)),
    [copy.manual],
  );

  useEffect(() => {
    if (!caption) return;
    const timer = setTimeout(() => setCaption(null), CAPTION_MS);
    return () => clearTimeout(timer);
  }, [caption]);

  const nextView = (): void => {
    sign('select');
    startTravel();
    setCaption(vistas[useStage.getState().tourView]?.name[lang] ?? null);
  };

  return (
    <div className={css.root} data-awake={awake}>
      <AnimatePresence>
        {caption && (
          <motion.p key={caption} role="status" className={css.caption} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
            {caption}
          </motion.p>
        )}
      </AnimatePresence>
      <div className={css.foot}>
        {first && (
          <p role="status" className={css.hint}>
            {copy.hint[kind]}
          </p>
        )}
        <div ref={bar} className={css.controls} role="group" aria-label={copy.label}>
          <Pace />
          <div className={css.bar}>
          <Control
            label={copy.travel}
            icon={<Navigation aria-hidden />}
            pressed={travelling}
            onClick={() => {
              setSettings({ travel: !travelling });
              if (travelling) stopTravel();
              else startTravel();
            }}
          />
          <Control label={copy.next} icon={<SkipForward aria-hidden />} onClick={nextView} />
          <Control label={copy.sound} icon={soundOn ? <Volume2 aria-hidden /> : <VolumeX aria-hidden />} pressed={soundOn} onClick={() => set({ soundOn: !soundOn })} />
          {fullscreen.supported && (
            <Control label={copy.fullscreen} icon={fullscreen.active ? <Minimize aria-hidden /> : <Maximize aria-hidden />} pressed={fullscreen.active} onClick={toggleFullscreen} />
          )}
          <Control label={copy.leave} icon={<X aria-hidden />} onClick={leaveContemplation} />
          </div>
        </div>
      </div>
    </div>
  );
}
