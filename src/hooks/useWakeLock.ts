import { useEffect } from 'react';

/** Keeps the screen on while mounted, where the browser allows it. Silent otherwise. */
export function useWakeLock(): void {
  useEffect(() => {
    if (!('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let active = true;
    const ask = (): void => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (granted) => {
          if (active) lock = granted;
          else void granted.release();
        },
        () => undefined, // Refused, on battery or in a sandbox: the screen will simply go to sleep.
      );
    };
    ask();
    // The browser drops the lock whenever the tab is hidden.
    document.addEventListener('visibilitychange', ask);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', ask);
      void lock?.release();
    };
  }, []);
}
