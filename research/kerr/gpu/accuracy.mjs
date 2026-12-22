/**
 * Single precision in a real shader, against the double precision reference.
 * Writes results/gpu-rays.json, which accuracy.py compares. Browser: Playwright's Chromium.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { accuracy } from './shaders.mjs';

const here = new URL('.', import.meta.url);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.addScriptTag({ content: readFileSync(new URL('runner.js', here), 'utf8') });
const out = await page.evaluate((source) => {
  const info = window.kerr.start();
  const made = window.kerr.program('accuracy', source);
  const size = [48, 30];
  const to = window.kerr.target(...size);
  const cases = [];
  for (const a of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) for (const inc of [0, 30, 60, 75, 85, 89]) for (const h of [0.2, 0.1, 0.05]) {
    const v = window.kerr.view((inc * Math.PI) / 180, 23, ...size);
    window.kerr.draw(made, { ...v, ...window.kerr.spin(a), uStep: h, uMaxSteps: 400 }, to);
    cases.push({ a, inc, h, pixels: Array.from(window.kerr.read(to)) });
  }
  return { ...info, size, cases };
}, accuracy);
writeFileSync(new URL('../results/gpu-rays.json', here), JSON.stringify(out));
console.log(out.renderer, out.cases.length, 'images');
await browser.close();
