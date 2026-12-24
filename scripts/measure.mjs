// Measures AETHER on the machine it runs on, the same way every time. See docs/PERFORMANCE.md.
//
//   npm run build && npm run measure                 opens a real browser window, uses the graphics card
//   npm run measure -- --seconds 10 --quality high   options: seconds, quality, width, height, soak
//   npm run measure -- --sound                      the same with music, ambience and interface sounds on
//   npm run measure -- --software                    no window, software rendering: compares, never represents
//
// Writes measures/<date>.json. Nothing is sent anywhere.
import { mkdir, writeFile } from 'node:fs/promises';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { chromium } from 'playwright';
import { preview } from 'vite';
import { countGpu } from '../tools/count-gpu.mjs';

const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at < 0 ? fallback : (process.argv[at + 1] ?? true);
};
const software = process.argv.includes('--software');
const seconds = Number(option('seconds', 8));
const sound = process.argv.includes('--sound');
const soak = Number(option('soak', 0)); // minutes of contemplation at the end
const [width, height] = [Number(option('width', 1920)), Number(option('height', 1080))];
const qualities = option('quality', null) ? [option('quality')] : software ? ['low'] : ['low', 'medium', 'high', 'ultra'];

const server = await preview({ preview: { port: 4185, strictPort: true }, logLevel: 'error' });
const browser = await chromium.launch(
  software ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-precise-memory-info'] } : { headless: false, args: ['--ignore-gpu-blocklist', '--enable-precise-memory-info'] },
);

/** Frame times over a while: what the eye gets, not what the card could do. */
const frames = (page, ms) =>
  page.evaluate(
    (duration) =>
      new Promise((resolve) => {
        const times = [];
        let last = performance.now();
        const start = last;
        const tick = (now) => {
          times.push(now - last);
          last = now;
          if (now - start < duration) requestAnimationFrame(tick);
          else {
            const sorted = times.slice(1).toSorted((a, b) => a - b);
            const at = (q) => Number((sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? NaN).toFixed(1));
            const mean = sorted.reduce((s, t) => s + t, 0) / sorted.length;
            resolve({ frames: sorted.length, fps: Number((1000 / mean).toFixed(1)), medianMs: at(0.5), p95Ms: at(0.95), worstMs: at(1) });
          }
        };
        requestAnimationFrame(tick);
      }),
    ms,
  );

async function open(quality, material = 'light', motion = 'reduced') {
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.addInitScript(countGpu);
  await page.addInitScript(
    ([q, m, motion]) => {
      localStorage.setItem('aether.settings', JSON.stringify({ state: { quality: q, material: m, motion, language: 'fr', rest: 'never' }, version: 1 }));
      localStorage.setItem('aether.guide', JSON.stringify({ state: { tutorial: 'done', seen: [], tipsOn: false }, version: 1 }));
    },
    [quality, material, motion],
  );
  const start = Date.now();
  await page.goto('http://localhost:4185/#debug');
  await page.locator('main [aria-describedby]').waitFor({ timeout: 120_000 });
  const loadMs = Date.now() - start;
  await page.keyboard.press('Escape');
  await page.locator('header').first().waitFor({ timeout: 60_000 });
  if (sound) await page.keyboard.press('s');
  await page.waitForTimeout(1500);
  return { page, context, loadMs };
}
const memory = (page) => page.evaluate(() => ({ heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null, gpu: Object.values(window.gpu.live).reduce((s, n) => s + n, 0) }));

const results = [];
let machine = null;
for (const quality of qualities) {
  const { page, context, loadMs } = await open(quality);
  machine ??= await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    return { renderer: gl && info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unknown', userAgent: navigator.userAgent, pixelRatio: devicePixelRatio };
  });
  const run = async (name) => results.push({ quality, view: name, ...(await frames(page, seconds * 1000)) });
  const views = [['front view, 23 r_s', { azimuth: 0.55, polar: 1.43, distance: 23 }], ['close, 8 r_s', { azimuth: 0.55, polar: 1.45, distance: 8 }], ['from above, 30 r_s', { azimuth: 0.55, polar: 0.42, distance: 30 }]];
  for (const [name, orbit] of views) {
    await page.evaluate((o) => window.aether.rig.jump(o), orbit);
    await page.waitForTimeout(500);
    await run(name);
  }
  await page.evaluate((o) => window.aether.rig.jump(o), views[0][1]);
  await page.keyboard.press('i');
  await page.waitForTimeout(700);
  await run('front view, panel open');
  results.push({ quality, view: 'loading and memory', loadMs, ...(await memory(page)) });
  await context.close();

  const glass = await open(quality, 'glass');
  await glass.page.evaluate((o) => window.aether.rig.jump(o), views[0][1]);
  await glass.page.keyboard.press('i');
  await glass.page.waitForTimeout(700);
  results.push({ quality, view: 'front view, panel open, glass', ...(await frames(glass.page, seconds * 1000)) });
  await glass.context.close();
}

let stability = null;
if (soak > 0) {
  // With motion: the camera must really travel.
  const { page, context } = await open(qualities[0], 'light', 'full');
  await page.keyboard.press('c');
  const samples = [];
  for (let minute = 0; minute <= soak; minute++) {
    samples.push({ minute, azimuth: await page.evaluate(() => Number(window.aether.rig.current.azimuth.toFixed(2))), ...(await memory(page)), ...(await frames(page, 5000)) });
    if (minute < soak) await page.waitForTimeout(55_000);
  }
  stability = samples;
  await context.close();
}
await browser.close();
await server.close();

const report = {
  date: new Date().toISOString(),
  rendering: software ? 'SOFTWARE: says nothing of a graphics card' : 'browser window',
  machine: { ...machine, system: `${platform()} ${release()} ${arch()}`, cpu: cpus()[0]?.model ?? 'unknown', cores: cpus().length, memoryGB: Math.round(totalmem() / 1e9) },
  window: { width, height },
  sound,
  secondsPerMeasure: seconds,
  results,
  stability,
};
const folder = new URL('../measures/', import.meta.url);
await mkdir(folder, { recursive: true });
const file = new URL(`${report.date.slice(0, 19).replaceAll(':', '-')}${software ? '-software' : ''}.json`, folder);
await writeFile(file, `${JSON.stringify(report, null, 2)}\n`);
console.table(results);
if (stability) console.table(stability);
console.log(report.machine, `\nWritten to ${file.pathname}`);
