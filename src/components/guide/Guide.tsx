import { AnimatePresence, motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/Controls';
import { rig } from '@/core/camera/OrbitRig';
import { usePointerKind } from '@/hooks/usePointerKind';
import { useCopy } from '@/i18n';
import { STEPS, useGuide, type Step } from '@/stores/guide';
import { useModules } from '@/stores/modules';
import { useSession } from '@/stores/session';
import css from './guide.module.css';

/** Long enough to see what one's own gesture just did. */
const ADVANCE_MS = 1300;
const TURN_ASKED = 0.25; // radians
const ZOOM_ASKED = 0.15; // logarithm of the distance ratio

/** Parts of the interface lit up by each step, by their data-guide name. */
const SPOTS: Partial<Record<Step, string>> = {
  zoom: 'zoom',
  labels: 'labels',
  places: 'explore',
  understand: 'understand settings',
  contemplate: 'contemplate',
};

/** Watches for the action a step asks for. The visitor's own gesture is the only button needed. */
function useAchievement(step: Step | null): void {
  useEffect(() => {
    if (!step) return;
    const { achieve } = useGuide.getState();
    const labels = useModules.getState().load.bundle?.labels;
    let sum = 0;
    switch (step) {
      case 'turn':
      case 'zoom':
        return rig.listen((kind, amount) => {
          if (kind !== step) return;
          sum += amount;
          if (sum > (step === 'turn' ? TURN_ASKED : ZOOM_ASKED)) achieve();
        });
      case 'labels': {
        const check = (): void => {
          if (labels?.get()) achieve();
        };
        check();
        return labels?.subscribe(check);
      }
      case 'places': {
        // Done once the index has been opened, then left.
        let opened = false;
        return useSession.subscribe((s) => {
          if (s.overlay === 'modules') opened = true;
          else if (opened && s.overlay === null) achieve();
        });
      }
      case 'understand': {
        if (useSession.getState().panelOpen) achieve();
        return useSession.subscribe((s) => {
          if (s.panelOpen) achieve();
        });
      }
      case 'contemplate':
        return useSession.subscribe((s) => {
          if (s.contemplating) useGuide.getState().next();
        });
      case 'welcome':
        return;
    }
  }, [step]);
}

/** First steps: a small card beside the scene, never over the subject, never in the way. */
export function Guide() {
  const copy = useCopy().guide;
  const kind = usePointerKind();
  const { step, achieved, next, back, skip } = useGuide();
  const card = useRef<HTMLDivElement>(null);
  useAchievement(step);

  // The panel is there to be read: it waits for the visitor. The other steps move on by themselves.
  useEffect(() => {
    if (!achieved || step === 'understand') return;
    const timer = setTimeout(next, ADVANCE_MS);
    return () => clearTimeout(timer);
  }, [achieved, step, next]);

  useEffect(() => {
    const spot = step && SPOTS[step];
    if (!spot || achieved) return;
    document.documentElement.dataset.spot = spot;
    return () => {
      delete document.documentElement.dataset.spot;
    };
  }, [step, achieved]);

  // Read out and reachable at once, without taking the focus from anything in use.
  useEffect(() => {
    if (!step) return;
    const active = document.activeElement;
    if (active === document.body || card.current?.contains(active)) card.current?.focus({ preventScroll: true });
  }, [step]);

  const welcome = step === 'welcome';
  const last = step === 'contemplate';
  const position = step ? STEPS.indexOf(step) : 0;
  const where = copy.step.replace('{n}', String(position)).replace('{m}', String(STEPS.length - 1));
  return (
    <AnimatePresence mode="wait">
      {step && (
        <motion.div
          key={step}
          ref={card}
          role="dialog"
          aria-label={copy.label}
          aria-describedby="guide-text"
          tabIndex={-1}
          className={css.card}
          data-welcome={welcome}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 0.8, 0.24, 1], delay: welcome ? 1.2 : 0 } }}
          exit={{ opacity: 0, transition: { duration: 0.18 } }}
        >
          <div id="guide-text">
            <h2>{copy.steps[step].title}</h2>
            <p>{copy.steps[step][kind]}</p>
          </div>
          <div className={css.actions}>
            {welcome ? (
              <>
                <Button tone="main" onClick={next}>
                  {copy.start}
                </Button>
                <Button tone="quiet" onClick={skip}>
                  {copy.free}
                </Button>
              </>
            ) : (
              <>
                <Button tone="quiet" onClick={back} disabled={step === 'turn'}>
                  {copy.back}
                </Button>
                <Button tone={achieved ? 'main' : 'quiet'} onClick={next}>
                  {last ? copy.finish : achieved ? copy.next : copy.pass}
                </Button>
                <p className={css.progress} role="status" aria-label={achieved ? copy.done : where}>
                  {achieved ? (
                    <span className={css.done}>
                      <Check aria-hidden /> {copy.done}
                    </span>
                  ) : (
                    STEPS.slice(1).map((s, i) => (
                      <span key={s} className={css.dot} data-state={i + 1 < position ? 'past' : i + 1 === position ? 'now' : 'next'} />
                    ))
                  )}
                </p>
              </>
            )}
          </div>
          {!welcome && (
            <div className={css.close}>
              <IconButton label={copy.skip} tip="above" onClick={skip}>
                <X />
              </IconButton>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
