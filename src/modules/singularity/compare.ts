/**
 * The chosen rotation against none: same hole, same view, same instant, one press away.
 *
 * One command does two things. Held, it shows the other hole for as long as it is held; tapped, clicked or reached by
 * the keyboard, it leaves it there until it is asked back. Whatever takes the hand away from a held one ends it.
 */
import { rig } from '@/core/camera/OrbitRig';
import { useSession } from '@/stores/session';
import { engineNow, useEngine } from './engine';
import { comparing, useComparison, useSingularity } from './store';

/** Shorter than this, a press was a tap. */
export const TAP_MS = 350;

/** There is something to compare: a rotation, and an engine that draws it. */
export const comparable = (): boolean => engineNow() === 'kerr' && useSingularity.getState().spin !== 0;

function begin(how: 'held' | 'kept'): void {
  if (!comparable()) return;
  // The camera stops turning by itself: the two pictures are taken from one place.
  rig.still = true;
  useComparison.setState({ how });
}

export function endComparison(): void {
  if (comparing()) useComparison.setState({ how: null });
}

export const toggleComparison = (): void => (comparing() ? endComparison() : begin('kept'));

let since: number | null = null;
/** A pointer goes down on the command. */
export function press(now: number): void {
  since = null;
  if (comparing()) endComparison();
  else {
    begin('held');
    since = now;
  }
}
/** It goes up again: a tap keeps the comparison, a longer press ends with it. */
export function release(now: number): void {
  if (since !== null && useComparison.getState().how === 'held') {
    if (now - since < TAP_MS) useComparison.setState({ how: 'kept' });
    else endComparison();
  }
  since = null;
}
/** The press was taken away: a scroll, another window, a call, a panel that closes. */
export function letGo(): void {
  since = null;
  if (useComparison.getState().how === 'held') endComparison();
}

// Whatever changes what is compared, or hides which of the two is shown, ends it.
useSingularity.subscribe((s, before) => s.spin !== before.spin && endComparison());
useEngine.subscribe(() => engineNow() !== 'kerr' && endComparison());
useSession.subscribe((s) => !s.interfaceVisible && endComparison());
