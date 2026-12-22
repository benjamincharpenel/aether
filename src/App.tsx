import { AnimatePresence, MotionConfig } from 'framer-motion';
import { lazy, Suspense, useEffect, useState, type ComponentType } from 'react';
import { Approach } from '@/components/intro/Approach';
import { Intro } from '@/components/intro/Intro';
import { ErrorBoundary } from '@/components/shell/ErrorBoundary';
import { Notice } from '@/components/shell/Notice';
import { detectWebGL } from '@/core/webgl';
import { useAmbience } from '@/hooks/useAmbience';
import { useHotkeys } from '@/hooks/useHotkeys';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSubjectShift } from '@/hooks/useSubjectShift';
import { useCopy } from '@/i18n';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';

// three.js is only downloaded once WebGL 2 is known to work.
const Stage = lazy(() => import('@/scenes/Stage').then((m) => ({ default: m.Stage })));

// The interface and the texts it explains arrive during the introduction.
const loadShell = async (): Promise<{ default: ComponentType }> => ({ default: (await import('@/components/shell/Shell')).Shell });
const Shell = lazy(loadShell);

function Experience() {
  const copy = useCopy();
  const phase = useSession((s) => s.phase);
  const activeModule = useSession((s) => s.activeModule);
  const contextLost = useStage((s) => s.contextLost);
  const request = useModules((s) => s.request);
  const reduced = useReducedMotion();
  useHotkeys();
  useAmbience();
  useSubjectShift();
  useEffect(() => void request(activeModule), [request, activeModule]);
  useEffect(() => void loadShell(), []);

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <ErrorBoundary fallback={<Notice title={copy.errors.crash} text="" action={copy.errors.reload} />}>
        <div className="stage">
          <Suspense>
            <Stage />
          </Suspense>
        </div>
        <AnimatePresence>
          {phase === 'intro' && <Intro key="intro" />}
          {phase === 'transit' && !reduced && <Approach key="approach" />}
        </AnimatePresence>
        <Suspense>{phase === 'explore' && <Shell />}</Suspense>
        {contextLost && <Notice title={copy.errors.lost} text={copy.errors.lostText} action={copy.errors.reload} />}
      </ErrorBoundary>
    </MotionConfig>
  );
}

export function App() {
  const copy = useCopy();
  const language = useSettings((s) => s.language);
  const [support] = useState(detectWebGL);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const reduced = useReducedMotion();
  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? 'reduced' : 'full';
  }, [reduced]);
  const material = useSettings((s) => s.material);
  useEffect(() => {
    document.documentElement.dataset.material = material;
  }, [material]);
  if (support !== 'ok') return <Notice title={copy.errors.noWebgl} text={copy.errors.noWebglText} />;
  return <Experience />;
}
