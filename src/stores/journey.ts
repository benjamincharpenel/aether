import { easeCinematic, rig } from '@/core/camera/OrbitRig';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { useModules } from '@/stores/modules';
import { leaveContemplation, setSound, setMusicPaused } from '@/stores/navigation';
import { useSession } from '@/stores/session';
import { useStage } from '@/stores/stage';

const APPROACH_SECONDS = 8.5;
const CUT_MS = 550;
let cutTimer: ReturnType<typeof setTimeout> | undefined;

const arrive = (): void => useSession.getState().set({ phase: 'explore' });

/** Cut through black: used when motion is reduced and for the way back to the introduction. */
function cutTo(action: () => void): void {
  clearTimeout(cutTimer);
  useStage.getState().set({ veil: true });
  cutTimer = setTimeout(() => {
    action();
    useStage.getState().set({ veil: false });
  }, CUT_MS);
}

/**
 * Leaves the introduction with the cinematic approach. Sound starts here, in the gesture itself: no
 * browser would let it start otherwise, and the introduction says what the button does.
 */
export function beginJourney(withSound: boolean): void {
  const profile = useModules.getState().load.bundle?.camera;
  if (!profile || useSession.getState().phase !== 'intro') return;
  setSound(withSound);
  // The screen has just promised music.
  if (withSound) setMusicPaused(false);
  useSession.getState().set({ phase: 'transit' });
  if (prefersReducedMotion()) {
    cutTo(() => {
      rig.jump(profile.home);
      arrive();
    });
    return;
  }
  rig.flyTo(profile.home, {
    duration: APPROACH_SECONDS,
    ease: easeCinematic,
    onDone: arrive,
    doneAt: 0.8,
  });
}

/** Goes straight to the exploration, from the introduction or during the approach. */
export function skipToExploration(): void {
  const profile = useModules.getState().load.bundle?.camera;
  if (!profile || useSession.getState().phase === 'explore') return;
  clearTimeout(cutTimer);
  useStage.getState().set({ veil: false });
  rig.jump(profile.home);
  arrive();
}

export function returnToIntro(): void {
  const profile = useModules.getState().load.bundle?.camera;
  if (!profile) return;
  leaveContemplation();
  useSession.getState().set({ phase: 'intro', overlay: null, panelOpen: false });
  cutTo(() => rig.jump(profile.far));
}
