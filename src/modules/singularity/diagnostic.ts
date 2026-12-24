/**
 * Spin of the diagnostic engine, or null for the black hole of the application. Only the console of a page opened
 * with #debug can change it: there is no control in the interface until the engine is validated.
 */
import { create } from 'zustand';
import { spin, type Spin } from '@/core/physics/units';

export const useDiagnostic = create<{ spin: Spin | null }>()(() => ({ spin: null }));

export const showKerr = (value: number | null): void => useDiagnostic.setState({ spin: value === null ? null : spin(value) });
