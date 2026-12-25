/** The page of phase D.3, and where this phase writes. */
import { writeFileSync } from 'node:fs';

export { open, VIEWS } from '../d3/open.mjs';
export const keep = (name, result) => writeFileSync(new URL(`results/${name}.json`, import.meta.url), `${JSON.stringify(result, null, 1)}\n`);
