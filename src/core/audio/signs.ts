/**
 * The interface says what happens; whether it is heard is not its business. Without sound, nobody
 * listens and nothing is loaded. A sign never carries an information that is not also on screen.
 */
import type { Sign } from './types';

const listeners = new Set<(sign: Sign) => void>();

export const sign = (name: Sign): void => {
  for (const heard of listeners) heard(name);
};

export function onSign(listener: (sign: Sign) => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
