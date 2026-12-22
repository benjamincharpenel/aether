import { useSyncExternalStore } from 'react';
import { EXAMPLE_VALUES, type LiveValues } from '@/knowledge/formulas';
import { useModules } from '@/stores/modules';

const nothing = (): (() => void) => () => undefined;
const example = (): LiveValues => EXAMPLE_VALUES;

/** Values of the active scene, or those of a textbook example when it has none. */
export function useLiveValues(): { values: LiveValues; live: boolean } {
  const source = useModules((s) => s.load.bundle?.live);
  const values = useSyncExternalStore(source?.subscribe ?? nothing, source?.get ?? example);
  return { values, live: source !== undefined };
}
