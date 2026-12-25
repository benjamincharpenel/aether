/**
 * What the diagnostic access asks for: the spin of the engine in preparation, or null for the black hole of the
 * application. Only the console of a page opened with #debug can change it: there is no control in the interface
 * until the engine is validated.
 */
import { create } from 'zustand';
import { spin, type Spin } from '@/core/physics/units';
import { BRIGHTNESS, type KerrLook } from './rendering/brightness';

interface Diagnostic extends KerrLook {
  spin: Spin | null;
  /** The card may refuse the shader: the black hole of the application then stays, and the page says so. */
  engine: 'off' | 'preparing' | 'drawing' | 'refused';
}

export const useDiagnostic = create<Diagnostic>()(() => ({ spin: null, brightness: 'fixed', doubt: false, engine: 'off' }));

/** `aether.kerr(0.9)`, `aether.kerr(0.9, { brightness: 'aether' })`, `aether.kerr(0.9, { doubt: true })`, `aether.kerr(null)`. */
export function showKerr(value: number | null, { brightness = 'fixed', doubt = false }: Partial<KerrLook> = {}): void {
  if (!BRIGHTNESS.includes(brightness)) throw new RangeError(`brightness is one of ${BRIGHTNESS.join(', ')}`);
  useDiagnostic.setState({ spin: value === null ? null : spin(value), brightness, doubt });
}
