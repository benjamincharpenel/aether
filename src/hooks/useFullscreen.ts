import { useSyncExternalStore } from 'react';

const subscribe = (notify: () => void): (() => void) => {
  document.addEventListener('fullscreenchange', notify);
  return () => document.removeEventListener('fullscreenchange', notify);
};

let asked = false;

/** True when full screen has just been left with the browser's own key rather than from here. */
export const leftFullscreenByKey = (): boolean => {
  const byKey = document.fullscreenElement === null && !asked;
  asked = false;
  return byKey;
};

export function toggleFullscreen(): void {
  asked = document.fullscreenElement !== null;
  const action = document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
  action.catch((error: unknown) => console.warn('[aether] full screen refused', error));
}

export function useFullscreen(): { supported: boolean; active: boolean } {
  const active = useSyncExternalStore(subscribe, () => document.fullscreenElement !== null);
  return { supported: document.fullscreenEnabled, active };
}
