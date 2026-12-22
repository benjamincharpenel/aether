import { useEffect } from 'react';
import { useExplain } from '@/stores/explain';
import { useGuide } from '@/stores/guide';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';

/**
 * Left alone for the time chosen in the settings, the controls step back so that only the scene
 * remains. Never while something is open or read, under the keyboard focus, under the pointer or
 * while a button is held; undone by any gesture.
 */
export function useResting(): void {
  const delay = useSettings((s) => (s.rest === 'never' ? 0 : Number(s.rest) * 1000));
  useEffect(() => {
    if (delay === 0) return;
    const root = document.documentElement;
    let timer: ReturnType<typeof setTimeout>;
    let held = false;
    const busy = (): boolean => {
      const s = useSession.getState();
      const g = useGuide.getState();
      return (
        held || s.phase !== 'explore' || s.panelOpen || s.overlay !== null || g.step !== null || g.tip !== null ||
        useExplain.getState().openId !== null ||
        document.querySelector('button:focus-visible, input:focus-visible, a:focus-visible, header :hover, [role=group]:hover') !== null
      );
    };
    const wait = (): void => {
      timer = setTimeout(() => (busy() ? wait() : root.setAttribute('data-resting', '')), delay);
    };
    const wake = (): void => {
      clearTimeout(timer);
      root.removeAttribute('data-resting');
      wait();
    };
    const hold = (): void => { held = true; };
    const release = (): void => { held = false; };
    wait();
    const gestures = ['pointermove', 'pointerdown', 'pointerup', 'keydown', 'wheel', 'focusin'] as const;
    for (const e of gestures) window.addEventListener(e, wake, { passive: true });
    window.addEventListener('pointerdown', hold);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);
    return () => {
      clearTimeout(timer);
      root.removeAttribute('data-resting');
      for (const e of gestures) window.removeEventListener(e, wake);
      window.removeEventListener('pointerdown', hold);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      window.removeEventListener('blur', release);
    };
  }, [delay]);
}
