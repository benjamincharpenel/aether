/**
 * How well contours are smoothed: against the same picture averaged over 256 shifted ones, one ray per pixel, with the
 * same weight around each pixel. Three places: the edge of the shadow and two pixels around it, the sixteen that follow
 * on each side, the rest. Values between 0 and 1, l / (1 + l). At rest, the hole of the application against its own mean.
 * Software rendering. Build research/accretion/compare.html first.
 *   node research/kerr/d2/edge.mjs SPIN VIEW [MAP.png]
 */
import { writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const [spin, view, map] = process.argv.slice(2);
const VIEWS = { face: { polar: 82, distance: 23 }, pres: { polar: 82, distance: 8 }, haut: { polar: 24, distance: 30 }, tranche: { polar: 87.5, distance: 34 } };
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => { throw e; });
page.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 900)); });
await page.goto(new URL('../../accretion/compare.html?driven', import.meta.url).href);
await page.waitForFunction(() => window.compare);
const { found, url } = await page.evaluate(({ spin, v }) => {
  const { stage } = window.compare;
  const [w, h] = [320, 240];
  const o = { ...v, inner: 3, spin, quality: 'high', width: w, height: h, halo: 0 };
  const shot = (more, shift = null) => { stage.draw({ ...o, profile: 'kerr', ...more, shift }); return stage.light(); };
  const show = (l) => Float32Array.from({ length: l.length / 3 }, (_, i) => { const y = l[3 * i] * 0.2126 + l[3 * i + 1] * 0.7152 + l[3 * i + 2] * 0.0722; return y / (1 + y); });
  const mean = (more) => {
    const sum = new Float64Array(w * h * 3);
    let total = 0;
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
      const s = [(i + 0.5) / 8 - 1, (j + 0.5) / 8 - 1];
      const k = (1 - Math.abs(s[0])) * (1 - Math.abs(s[1]));
      const l = shot(more, s);
      for (let n = 0; n < l.length; n++) sum[n] += k * l[n];
      total += k;
    }
    return show(sum.map((x) => x / total));
  };
  const one = { kerr: { uSamples: 0 } };
  // Where the edge is, read in the picture of doubt: amber on it, blue around.
  const marks = shot({ look: { brightness: 'fixed', doubt: true } });
  const amber = Array.from({ length: w * h }, (_, i) => marks[3 * i] > 0 && marks[3 * i + 2] === 0 && Math.abs(marks[3 * i + 1] / marks[3 * i] - 0.45) < 0.01);
  const far = Float32Array.from({ length: w * h }, (_, i) => { let best = 99; for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) { const [X, Y] = [(i % w) + x, Math.floor(i / w) + y]; if (X >= 0 && Y >= 0 && X < w && Y < h && amber[Y * w + X]) best = Math.min(best, Math.hypot(x, y)); } return best; });
  const places = { edge: (d) => d <= 2, around: (d) => d > 2 && d <= 16, rest: (d) => d > 16 };
  const error = (l, truth) => { const s = show(l); return Object.fromEntries(Object.entries(places).map(([p, inside]) => { const d = []; for (let i = 0; i < s.length; i++) if (inside(far[i])) d.push(Math.abs(s[i] - truth[i])); d.sort((a, b) => a - b); return [p, { pixels: d.length, rms: Math.hypot(...d) / Math.sqrt(d.length), p99: d[Math.floor(0.99 * d.length)], max: d.at(-1) }]; })); };
  const truth = mean(one);
  const found = { d1: error(shot(one), truth) };
  for (const n of [4, 6, 8, 12, 16]) found[`d2, ${n}`] = error(shot({ kerr: { uSamples: n } }), truth);
  if (spin === 0) found.today = error(shot({ profile: 'new' }), mean({ profile: 'new' }));
  const [a, b] = [show(shot({ kerr: { uSamples: 8 } })), truth];
  const c = document.createElement('canvas');
  [c.width, c.height] = [3 * w, h];
  const g = c.getContext('2d'), im = g.createImageData(3 * w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (h - 1 - y) * w + x; [a[i], b[i], 5 * Math.abs(a[i] - b[i])].forEach((t, k) => { const j = 4 * (y * 3 * w + x + w * k); im.data.fill(255 * t, j, j + 3); im.data[j + 3] = 255; }); }
  g.putImageData(im, 0, 0);
  return { found, url: c.toDataURL() };
}, { spin: Number(spin), v: VIEWS[view] });
if (map) writeFileSync(map, Buffer.from(url.split(',')[1], 'base64'));
writeFileSync(new URL(`results/edge-${view}-${spin}.json`, import.meta.url), JSON.stringify(found, null, 1));
for (const [who, r] of Object.entries(found)) console.log(spin.padEnd(6), view.padEnd(8), who.padEnd(7), Object.entries(r).map(([p, x]) => `${p} ${x.rms.toFixed(4)} p99 ${x.p99.toFixed(3)} max ${x.max.toFixed(2)}`).join(' | '));
await browser.close();
