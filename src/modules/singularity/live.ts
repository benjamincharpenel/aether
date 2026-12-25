import { G, GM_SUN } from '@/core/physics/constants';
import { isRotationQuestion, PHENOMENA, type PhenomenonId } from './content/types';
import type { EntryId } from '@/knowledge/atlas/types';
import type { LiveValues } from '@/knowledge/formulas';
import { prefersReducedMotion } from '@/hooks/useReducedMotion';
import { rig } from '@/core/camera/OrbitRig';
import { useStage } from '@/stores/stage';
import { mToRs } from '@/core/physics/units';
import { appliedEdge } from './diskEdge';
import { activeSpin, useEngine } from './engine';
import { schwarzschildRadius } from './physics/schwarzschild';
import { startExperience } from './experience';
import { useComparison, useSingularity } from './store';
import { VIEWPOINTS } from './viewpoints';

let last: LiveValues = { M: 0, r: 0, rin: 0, lambda: 0, spin: 0 };

/** Parameters of the scene in SI, for the formulas. The same object while nothing changes. */
function get(): LiveValues {
  const { mass, eddington, ...edge } = useSingularity.getState();
  const a = activeSpin();
  const rs = schwarzschildRadius(mass);
  const next: LiveValues = {
    M: (mass * GM_SUN) / G,
    r: useStage.getState().orbit.distance * rs,
    rin: mToRs(appliedEdge(edge, a)) * rs,
    lambda: eddington,
    spin: a,
  };
  if (next.M !== last.M || next.r !== last.r || next.rin !== last.rin || next.lambda !== last.lambda || next.spin !== last.spin) last = next;
  return last;
}

function subscribe(notify: () => void): () => void {
  const stop = [useSingularity.subscribe(notify), useStage.subscribe(notify), useEngine.subscribe(notify), useComparison.subscribe(notify)];
  return () => stop.forEach((unsubscribe) => unsubscribe());
}

export const live = { get, subscribe };

/** Goes where a phenomenon shows best and marks it on the image. What only rotation shows comes with its rotation. */
export function showPhenomenon(id: PhenomenonId): void {
  if (isRotationQuestion(id)) {
    startExperience(id);
    return;
  }
  useSingularity.setState({ phenomenon: id });
  rig.flyTo(VIEWPOINTS[id], { duration: prefersReducedMotion() ? 0 : 3.4 });
}

const isPhenomenon = (id: EntryId): id is PhenomenonId => (PHENOMENA as readonly EntryId[]).includes(id);

export const locate = (entry: EntryId): (() => void) | null => (isPhenomenon(entry) ? () => showPhenomenon(entry) : null);
