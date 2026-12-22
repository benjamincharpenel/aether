import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';
import { CameraDock } from './CameraDock';
import { ModuleIndex } from './ModuleIndex';
import { SciencePanel } from './SciencePanel';
import { SettingsDialog } from './SettingsDialog';
import { TopBar } from './TopBar';
import css from './shell.module.css';

const HINT_MS = 3500;

/** Replaces the whole interface when it is hidden: a click or a tap brings it back. */
function HiddenInterface() {
  const copy = useCopy();
  const set = useSession((s) => s.set);
  const [hint, setHint] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setHint(false), HINT_MS);
    // A tap, as opposed to a drag that turns the camera.
    let start: [number, number] | null = null;
    const down = (e: PointerEvent): void => {
      start = [e.clientX, e.clientY];
    };
    const up = (e: PointerEvent): void => {
      if (start && Math.hypot(e.clientX - start[0], e.clientY - start[1]) < 5) set({ interfaceVisible: true });
    };
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
    };
  }, [set]);
  return (
    <>
      <button type="button" className={css.showButton} onClick={() => set({ interfaceVisible: true })}>
        {copy.top.show}
      </button>
      <AnimatePresence>
        {hint && (
          <motion.p role="status" className={css.hint} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            {copy.hidden.hint}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}

export function Shell() {
  const copy = useCopy();
  const { interfaceVisible, overlay, panelOpen } = useSession();
  const bundle = useModules((s) => s.load.bundle);
  const starsMissing = useStage((s) => s.starsMissing);
  return (
    <>
      {bundle && <bundle.Annotations />}
      <AnimatePresence>
        {interfaceVisible ? (
          <motion.div key="shell" className={css.shell} data-panel={panelOpen} inert={overlay !== null} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }}>
            <TopBar />
            <div className={css.telemetry}>{bundle && <bundle.Telemetry />}</div>
            <CameraDock />
            <SciencePanel />
            {starsMissing && (
              <p role="status" className={css.hint}>
                {copy.errors.starsMissing}
              </p>
            )}
          </motion.div>
        ) : (
          <HiddenInterface key="hidden" />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {overlay === 'modules' && <ModuleIndex key="modules" />}
        {overlay === 'settings' && <SettingsDialog key="settings" />}
      </AnimatePresence>
    </>
  );
}
