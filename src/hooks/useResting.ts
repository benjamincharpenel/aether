import { useEffect } from 'react';
import { useExplain } from '@/stores/explain';
import { useGuide } from '@/stores/guide';
import { useSession } from '@/stores/session';

const REST_MS = 12_000;

/**
 * After a while without any gesture, lets the controls step back so that only the scene remains.
 * Never while something is being read, never under the keyboard focus, and undone by any gesture.
 */
export function useResting(): void {
  useEffect(() => {
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout>;
    const busy = (): boolean => {
      const s = useSession.getState();
      const g = useGuide.getState();
      return (
        s.phase !== 'explore' || s.panelOpen || s.overlay !== null || g.step !== null || g.tip !== null ||
        useExplain.getState().openId !== null || document.querySelector('header :focus-visible, [role=group] :focus-visible') !== null
      );
    };
    const wait = (): void => {
      timer = setTimeout(() => (busy() ? wait() : root.setAttribute('data-resting', '')), REST_MS);
    };
    const wake = (): void => {
      clearTimeout(timer);
      root.removeAttribute('data-resting');
      wait();
    };
    wait();
    const events = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'focusin'] as const;
    for (const e of events) window.addEventListener(e, wake, { passive: true });
    return () => {
      clearTimeout(timer);
      root.removeAttribute('data-resting');
      for (const e of events) window.removeEventListener(e, wake);
    };
  }, []);
}
