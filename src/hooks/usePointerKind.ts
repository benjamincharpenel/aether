import { useSyncExternalStore } from 'react';

export type PointerKind = 'mouse' | 'touch';

/** Starts from the main pointer of the device, then follows what is really used. */
let kind: PointerKind | null = null;
const read = (): PointerKind => (kind ??= window.matchMedia('(pointer: coarse)').matches ? 'touch' : 'mouse');

const subscribe = (notify: () => void): (() => void) => {
  const on = (e: PointerEvent): void => {
    const now: PointerKind = e.pointerType === 'mouse' ? 'mouse' : 'touch';
    if (now === kind) return;
    kind = now;
    notify();
  };
  window.addEventListener('pointerdown', on, true);
  window.addEventListener('pointermove', on, true);
  return () => {
    window.removeEventListener('pointerdown', on, true);
    window.removeEventListener('pointermove', on, true);
  };
};

/** Which gestures to speak of: a mouse or a finger. */
export const usePointerKind = (): PointerKind => useSyncExternalStore(subscribe, read);
