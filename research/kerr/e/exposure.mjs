/**
 * Exposure that the photographic treatment settles on, in stops over the neutral one, with and without rotation: why
 * a comparison cannot keep one for both.   node research/accretion/build.mjs && node research/kerr/e/exposure.mjs
 */
import { writeFileSync } from 'node:fs';
import { open } from '../d3/open.mjs';

const { page, close } = await open();
const found = await page.evaluate(() => {
  const { stage } = window.compare;
  const out = {};
  for (const [view, polar, distance] of [['front, 23 r_s', 82, 23], ['near, 12 r_s', 78, 12], ['above, 20 r_s', 40, 20], ['edge-on, 34 r_s', 87.5, 34]]) for (const spin of [-0.998, 0, 0.5, 0.9, 0.998]) {
    stage.draw({ polar, distance, inner: 3, spin, quality: 'low', width: 320, height: 180, profile: 'kerr', look: { brightness: 'camera', doubt: false } });
    (out[view] ??= {})[spin] = Number(Math.log2(stage.situation().gain).toFixed(3));
  }
  return out;
});
await close();
writeFileSync(new URL('results/exposure.json', import.meta.url), `${JSON.stringify(found, null, 1)}\n`);
console.log(found);
