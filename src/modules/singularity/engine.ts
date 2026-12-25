/**
 * Which engine draws the black hole, and what may therefore be said about it.
 *
 * `kerr` follows light around a hole at rest or rotating. `schwarzschild`, the first engine of AETHER, only knows a hole
 * at rest: it draws while the other one is made ready, and for good on a card that refuses it. The two never mix: with
 * the second, there is no rotation to choose, nor to measure.
 */
import { create } from 'zustand';
import { BRIGHTNESS } from '@/core/brightness';
import { spin, type Spin } from '@/core/physics/units';
import { useSettings } from '@/stores/settings';
import { useStage } from '@/stores/stage';
import type { KerrLook } from './rendering/brightness';
import { comparing, useComparison, useSingularity } from './store';

export type EngineName = 'kerr' | 'schwarzschild';

interface EngineState {
  /** Refused by the graphics card, or never arrived: the first engine stays. */
  status: 'preparing' | 'ready' | 'refused' | 'failed';
  /** Asked for from the console, to compare. */
  forced: EngineName | null;
  /** Paints how far the picture can be trusted. Diagnostic access only. */
  doubt: boolean;
}

export const useEngine = create<EngineState>()(() => ({ status: 'preparing', forced: null, doubt: false }));

const drawing = ({ status, forced }: EngineState): EngineName => (status === 'ready' && forced !== 'schwarzschild' ? 'kerr' : 'schwarzschild');
export const engineNow = (): EngineName => drawing(useEngine.getState());
export const useEngineName = (): EngineName => useEngine(drawing);

useEngine.subscribe((s) => {
  const lightLimited = drawing(s) === 'schwarzschild' && s.status !== 'preparing';
  if (useStage.getState().lightLimited !== lightLimited) useStage.setState({ lightLimited });
});

const NONE = spin(0);
/** The rotation that is drawn, and the only one to compute from: none with the engine that has none, nor while comparing. */
export const activeSpin = (): Spin => (engineNow() === 'kerr' && !comparing() ? spin(useSingularity.getState().spin) : NONE);
export function useActiveSpin(): Spin {
  const engine = useEngineName();
  const asked = useSingularity((s) => s.spin);
  const compared = useComparison((s) => s.how !== null);
  return engine === 'kerr' && !compared ? spin(asked) : NONE;
}

/** Rotation of the picture at this instant, on its way to the one asked for: for what is drawn over it. Outside React. */
export const drawn = { spin: NONE };

// --- Diagnostic access: the console of a page opened with #debug ---

/** `aether.kerr(0.9)`, `aether.kerr(0.9, { brightness: 'fixed', doubt: true })`, `aether.kerr(null)` to go back to the start. */
export function showKerr(value: number | null, { brightness, doubt = false }: Partial<KerrLook> = {}): void {
  if (brightness !== undefined && !BRIGHTNESS.includes(brightness)) throw new RangeError(`brightness is one of ${BRIGHTNESS.join(', ')}`);
  useSingularity.getState().set({ spin: value === null ? 0 : spin(value) });
  if (brightness !== undefined) useSettings.getState().set({ light: brightness });
  useEngine.setState({ doubt: value !== null && doubt });
}

/** `aether.engine()` says which one draws; `aether.engine('schwarzschild')` and `aether.engine('kerr')` choose; `null` lets the application choose. */
export function chooseEngine(name?: EngineName | null): { drawing: EngineName; status: EngineState['status']; spin: number } {
  if (name !== undefined) useEngine.setState({ forced: name });
  return { drawing: engineNow(), status: useEngine.getState().status, spin: drawn.spin };
}
