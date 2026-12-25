import { useMemo } from 'react';
import { lengthM } from '@/core/physics/units';
import { useStage } from '@/stores/stage';
import { useActiveSpin } from './engine';
import { shadowBounds, shadowOutline, staticClock } from './physics/kerr/measures';
import { observe, place } from './physics/kerr/observer';

const FAR = lengthM(1e6);

/** What depends on where the visitor stands: size of the shadow from here and from very far in the same direction, clock. */
export function useSeen() {
  const { distance, polar } = useStage((s) => s.orbit);
  const a = useActiveSpin();
  return useMemo(() => {
    const at = (r: typeof FAR) => shadowBounds(shadowOutline(observe('static', place(r, polar), a)));
    const [here, far] = [at(lengthM(2 * distance)), at(FAR)];
    return {
      spin: a,
      /** Angles, in radians. */
      width: here.width,
      height: here.height,
      /** How far the middle of the shadow is from the direction of the hole, whichever side. */
      shift: Math.abs(here.left + here.right) / 2,
      /** In r_s: what the angles stand for at that distance. */
      farWidth: (far.width * FAR) / 2,
      farHeight: (far.height * FAR) / 2,
      clock: staticClock(lengthM(2 * distance), Math.cos(polar), a),
    };
  }, [a, distance, polar]);
}
