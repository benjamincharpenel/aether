/**
 * Phase C.2.1: what makes the whites of the disk, and whether anything flickers where it matters. Software rendering.
 *
 *   node research/accretion/local.mjs whites 1-face-3     profile, halo and tone curve, 1720 x 720, quality High
 *   node research/accretion/local.mjs motion gas          gas, orbit, approach or edge: a fifth of a second
 *   node research/accretion/local.mjs motion orbit fine   the same, four times as many pixels, half as long
 *
 * Each writes its own file in results/, so that several can run side by side. Build compare.html first.
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const here = new URL('.', import.meta.url);
const [what, which, size] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => { throw e; });
await page.goto(new URL('compare.html?driven', here).href);
await page.waitForFunction(() => window.compare);
const result = what === 'whites'
  ? await page.evaluate((id) => { const { stage, whites, responses, configurations } = window.compare; return { ...whites(stage, { ...configurations.find((c) => c.id === id), quality: 'high', width: 1720, height: 720 }), responses: responses() }; }, which)
  : await page.evaluate(([name, fine]) => {
    const { stage, local } = window.compare;
    const SEQUENCES = {
      gas: () => ({}),
      orbit: (t) => ({ polar: 82 - 30 * t }),
      approach: (t) => ({ distance: 23 - 12 * t }),
      // The control jumps from 3 to 6 r_s after the first picture; the scene follows in its own time.
      edge: (t) => ({ inner: t ? 6 : 3 }),
    };
    return local(stage, SEQUENCES[name], { polar: 82, distance: 23, inner: 3, quality: 'high', width: fine ? 1376 : 688, height: fine ? 576 : 288, gas: 5, seconds: fine ? 0.1 : name === 'edge' ? 0.35 : 0.2 });
  }, [which, size === 'fine']);
writeFileSync(new URL(`results/${what}-${which}${size ? `-${size}` : ''}.json`, here), JSON.stringify(result, null, 1));
console.log(what, which, JSON.stringify(result));
await browser.close();
