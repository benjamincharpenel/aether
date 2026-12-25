/**
 * Experiments that take one gesture: a question sets the rotation, the view and the marks that answer it, and gives
 * everything back when it is left. Only what an experiment may change is remembered: the rest was never touched.
 */
import { create } from 'zustand';
import { rig, type Orbit } from '@/core/camera/OrbitRig';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { endComparison } from './compare';
import type { RotationQuestion } from './content/types';
import { useSingularity, type Params } from './store';
import { VIEWPOINTS } from './viewpoints';

/** The complete model, whatever had been switched off, with the edge of the disk where the rotation puts it. */
type Touched = Pick<Params, 'spin' | 'edgeFollows' | 'lensing' | 'doppler' | 'redshift'>;
const COMPLETE = { edgeFollows: true, lensing: true, doppler: true, redshift: true } as const;
export const EXPERIENCE_SPINS: Record<RotationQuestion, number> = {
  rotatingBlackHole: 0.998,
  frameDragging: 0.9,
  progradeDisk: 0.9,
  ergosphere: 0.998,
  shiftedShadow: 0.998,
  retrogradeDisk: -0.998,
};
const FLIGHT = 3.4;

interface ExperienceState {
  running: RotationQuestion | null;
  /** What to give back. The same from one experiment to the next, until they are left. */
  before: { params: Touched; orbit: Orbit } | null;
}
export const useExperience = create<ExperienceState>()(() => ({ running: null, before: null }));

const now = (): Touched => {
  const { spin, edgeFollows, lensing, doppler, redshift } = useSingularity.getState();
  return { spin, edgeFollows, lensing, doppler, redshift };
};
const seconds = (): number => (prefersReducedMotion() ? 0 : FLIGHT);

export function startExperience(id: RotationQuestion): void {
  endComparison();
  const before = useExperience.getState().before ?? { params: now(), orbit: rig.destination };
  useExperience.setState({ running: id, before });
  useSingularity.setState({ ...COMPLETE, spin: EXPERIENCE_SPINS[id], phenomenon: id });
  rig.flyTo(VIEWPOINTS[id], { duration: seconds() });
}

/** Back to the settings and to the place there were before. */
export function leaveExperience(): void {
  const { before } = useExperience.getState();
  if (!before) return;
  endComparison();
  useExperience.setState({ running: null, before: null });
  useSingularity.setState(before.params);
  rig.flyTo(before.orbit, { duration: seconds() });
}

/** The settings are being reset: there is nothing to go back to any more. */
export const forgetExperience = (): void => useExperience.setState({ running: null, before: null });
