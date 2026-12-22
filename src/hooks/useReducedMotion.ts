import { useSyncExternalStore } from 'react';
import { useSettings } from '@/stores/settings';

const QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (notify: () => void): (() => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};
const systemPrefersReduced = (): boolean => window.matchMedia(QUERY).matches;

/** Outside React. */
export function prefersReducedMotion(): boolean {
  const { motion } = useSettings.getState();
  return motion === 'system' ? systemPrefersReduced() : motion === 'reduced';
}

/** Application setting, falling back on the system preference. */
export function useReducedMotion(): boolean {
  const setting = useSettings((s) => s.motion);
  const system = useSyncExternalStore(subscribe, systemPrefersReduced);
  return setting === 'system' ? system : setting === 'reduced';
}
