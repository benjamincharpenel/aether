/** Replaces the spaces required before French double punctuation by no-break spaces. */
const fix = (text: string): string =>
  text.replace(/ ([;:?!»%])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

export function frenchSpacing<T>(value: T): T {
  if (typeof value === 'string') return fix(value) as T;
  if (Array.isArray(value)) return value.map((v: unknown) => frenchSpacing(v)) as T;
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]: [string, unknown]) => [k, frenchSpacing(v)]),
    ) as T;
  }
  return value;
}
