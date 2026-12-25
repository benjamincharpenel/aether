/**
 * Does the ring blink when something moves? Same measure as phases C.2.1 and D.1 (`local` in research/accretion/stage.js):
 * the hole of the application, the Kerr engine with one ray per pixel (D.1), and with its edge smoothed (D.2).
 *   node research/kerr/d2/motion.mjs approach-0 | orbit-0 | approach | orbit | spin | gas
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const [name] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => { throw e; });
await page.goto(new URL('../../accretion/compare.html?driven', import.meta.url).href);
await page.waitForFunction(() => window.compare);
const result = await page.evaluate((which) => {
  const { stage, local, tally } = window.compare;
  const at = (spin, more) => (t) => ({ spin, ...more(t) });
  const [orbit, approach] = [(t) => ({ polar: 82 - 30 * t }), (t) => ({ distance: 23 - 12 * t })];
  const sequence = { 'orbit-0': at(0, orbit), 'approach-0': at(0, approach), orbit: at(0.9, orbit), approach: at(0.9, approach), gas: at(0.9, () => ({})), spin: (t) => ({ spin: t ? 0.9 : 0 }) }[which];
  const o = { polar: 82, distance: 23, inner: 3, quality: 'high', width: 688, height: 288, gas: 5, seconds: 0.2 };
  const run = (profile, kerr) => local(stage, sequence, { ...o, kerr, profiles: [profile] })[profile];
  // At its start and at its end, no pixel of the film may be without an answer, as the engine reports it.
  const unknown = [0, o.seconds].map((t) => tally(stage.report({ ...o, ...sequence(t) })).unknown);
  if (unknown.some((n) => n > 0)) throw new Error(`pixels without an answer: ${unknown}`);
  return { ...(which.endsWith('-0') && { today: run('new', {}) }), d1: run('kerr', { uSamples: 0 }), d2: run('kerr', {}) };
}, name);
writeFileSync(new URL(`results/motion-${name}.json`, import.meta.url), JSON.stringify(result, null, 1));
for (const [who, r] of Object.entries(result)) console.log(name, who, Object.entries(r).map(([p, v]) => `${p} ${v.stepRatio.toFixed(2)}/${v.worstRatio.toFixed(2)} pire ${v.worstPixel.toFixed(3)} retour ${v.reversal.toFixed(3)}`).join(' | '));
await browser.close();
