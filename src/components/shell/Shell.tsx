import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, useEffect, useState } from 'react';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';
import { Contemplation } from '@/components/contemplation/Contemplation';
import { Guide } from '@/components/guide/Guide';
import { Tips } from '@/components/guide/Tips';
import { OpenKnowledge } from '@/components/library';
import { useResting } from '@/hooks/useResting';
import { useGuide } from '@/stores/guide';
import { CameraDock } from './CameraDock';
import { HelpDialog } from './HelpDialog';
import { Measurements } from './Measurements';
import { ModuleIndex } from './ModuleIndex';
import { SciencePanel } from './SciencePanel';
import { SettingsDialog } from './SettingsDialog';
import { TopBar } from './TopBar';
import { VersionMark } from './VersionMark';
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

/** Contemplation clears the screen slowly; everything else answers at once. */
const FADE = { shown: { opacity: 1, transition: { duration: 0.5 } }, gone: (slow: boolean) => ({ opacity: 0, transition: { duration: slow ? 1.2 : 0.4 } }) };

export function Shell() {
  const copy = useCopy();
  const { interfaceVisible, contemplating, overlay, panelOpen } = useSession();
  const bundle = useModules((s) => s.load.bundle);
  const starsMissing = useStage((s) => s.starsMissing);
  useResting();
  // The first steps are offered once the scene has been seen, never before.
  useEffect(() => useGuide.getState().offer(), []);
  return (
    <>
      {bundle && !contemplating && <bundle.Annotations />}
      <AnimatePresence custom={contemplating}>
        {interfaceVisible && (
          <motion.div key="shell" className={css.shell} data-panel={panelOpen} data-overlay={overlay ?? undefined} inert={overlay !== null} variants={FADE} custom={contemplating} initial="gone" animate="shown" exit="gone">
            <TopBar />
            <Measurements />
            <VersionMark />
            <CameraDock />
            <SciencePanel />
            <Tips />
            <Guide />
            {starsMissing && (
              <p role="status" className={css.hint}>
                {copy.errors.starsMissing}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {contemplating && <Contemplation />}
      {!interfaceVisible && !contemplating && <HiddenInterface />}
      <AnimatePresence>
        {overlay === 'modules' && <ModuleIndex key="modules" />}
        {overlay === 'settings' && <SettingsDialog key="settings" />}
        {overlay === 'help' && <HelpDialog key="help" />}
        {overlay === 'knowledge' && (
          <Suspense key="knowledge" fallback={null}>
            <OpenKnowledge />
          </Suspense>
        )}
      </AnimatePresence>
    </>
  );
}
