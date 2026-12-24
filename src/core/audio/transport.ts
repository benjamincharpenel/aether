/** Next piece, or previous: a wish of the visitor, which the engine hears if there is one. Like `signs.ts`. */
const listeners = new Set<(by: number) => void>();

export const skipTo = (by: 1 | -1): void => {
  for (const heard of listeners) heard(by);
};

export function onSkip(listener: (by: number) => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
