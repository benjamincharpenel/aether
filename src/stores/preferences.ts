import { useGuide } from './guide';
import { useSession } from './session';
import { useSettings } from './settings';

/** The only entries AETHER writes in the browser. */
export const STORAGE_KEYS = ['aether.settings', 'aether.guide'] as const;

/**
 * Puts every preference back to its default, at once, and erases what was stored. Nothing else of
 * the same origin is touched: another application may share it. Sound, which is off to begin with, stops.
 */
export function resetPreferences(): void {
  useSession.setState({ soundOn: false, musicPaused: false });
  useSettings.setState(useSettings.getInitialState(), true);
  useGuide.setState(useGuide.getInitialState(), true);
  // After the states, whose change writes the entries again.
  useSettings.persist.clearStorage();
  useGuide.persist.clearStorage();
}
