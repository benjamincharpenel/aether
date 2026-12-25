/**
 * The engine of phase D.2 drawn by the classes of the application. Software rendering. Build compare.html first.
 *   node research/kerr/d2/pictures.mjs OUT brightness SPIN    three treatments, five views, 1720 x 720, High
 *   node research/kerr/d2/pictures.mjs OUT ring               close to the ring: today, D.1, D.2
 *   node research/kerr/d2/pictures.mjs OUT doubt              what the picture is worth, and how many pixels say what
 *   node research/kerr/d2/pictures.mjs OUT time               cost of a picture
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';

const [out, what, which] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('pageerror', (e) => { throw e; });
page.on('console', (m) => { if (m.type() === 'error') console.log(m.text().slice(0, 600)); });
await page.goto(new URL('../../accretion/compare.html?driven', import.meta.url).href);
await page.waitForFunction(() => window.compare);
const VIEWS = { face: { polar: 82, distance: 23 }, pres: { polar: 82, distance: 8 }, haut: { polar: 24, distance: 30 }, tranche: { polar: 87.5, distance: 34 }, dessous: { polar: 106, distance: 21 } };
const save = (name, url) => writeFileSync(`${out}/${name}.png`, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
/** Draws, and says what the picture holds: mean and percentiles of the light, white pixels, gain and compression. */
const shoot = (options) => page.evaluate((o) => {
  const { stage, canvas, tally } = window.compare;
  stage.draw({ inner: 3, profile: 'kerr', quality: 'high', width: 1720, height: 720, ...o });
  const url = canvas.toDataURL('image/png');
  const l = stage.light(), s = stage.screen();
  const y = new Float32Array(l.length / 3);
  let [sum, white] = [0, 0];
  for (let i = 0; i < y.length; i++) {
    const [r, g, b] = [l[3 * i], l[3 * i + 1], l[3 * i + 2]];
    y[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sum += y[i];
    if (Math.min(s[4 * i], s[4 * i + 1], s[4 * i + 2]) >= 235) white++;
  }
  y.sort();
  const u = stage.kerr().material.uniforms;
  const [gain, compression] = [u.uGain.value, u.uCompression.value];
  // Counted in the report of the engine, never in the colours: E-27.
  const { unknown, contradicted, undecided } = tally(stage.report({ inner: 3, quality: 'high', width: 1720, height: 720, ...o }));
  return { url, mean: sum / y.length, median: y[y.length >> 1], p99: y[Math.floor(0.99 * y.length)], white, unknown, contradicted, undecided, pixels: y.length, gain, compression };
}, options);
let result = {};
if (what === 'brightness') {
  for (const [id, v] of Object.entries(VIEWS)) for (const brightness of ['fixed', 'camera', 'aether']) {
    const { url, ...found } = await shoot({ ...v, spin: Number(which), look: { brightness, doubt: false } });
    save(`${brightness}-${id}-${which}`, url);
    result[`${id} ${brightness}`] = found;
  }
} else if (what === 'ring') {
  // A piece of the picture, small, to be enlarged without smoothing.
  for (const [id, spin, v, box] of [['repos', 0, VIEWS.pres, [120, 20, 160, 100]], ['contraire', -0.9, VIEWS.pres, [330, 40, 160, 100]], ['tranche', 0.9, VIEWS.tranche, [20, 95, 160, 100]]]) {
    for (const [name, o] of [...(spin === 0 ? [['actuel', { profile: 'new' }]] : []), ['d1', { kerr: { uSamples: 0 } }], ['d2', {}]]) {
      const url = await page.evaluate(({ o, box: [x, y, w, h] }) => {
        const { stage, canvas } = window.compare;
        stage.draw(o);
        const c = document.createElement('canvas');
        [c.width, c.height] = [w * 5, h * 5];
        const g = c.getContext('2d');
        g.imageSmoothingEnabled = false;
        g.drawImage(canvas, x, y, w, h, 0, 0, w * 5, h * 5);
        return c.toDataURL('image/png');
      }, { o: { inner: 3, profile: 'kerr', quality: 'high', width: 640, height: 268, spin, ...v, ...o }, box });
      save(`anneau-${id}-${name}`, url);
    }
  }
} else if (what === 'doubt') {
  for (const spin of [0, 0.9, 0.998, -0.9]) for (const id of ['face', 'pres']) {
    const { url, ...found } = await shoot({ ...VIEWS[id], spin, look: { brightness: 'fixed', doubt: true } });
    save(`doute-${id}-${spin}`, url);
    result[`${id} ${spin}`] = found;
  }
} else {
  result = await page.evaluate((views) => {
    const { stage } = window.compare;
    const run = (o) => { const t = performance.now(); stage.draw(o); stage.finish(); return performance.now() - t; };
    const table = {};
    for (const quality of ['low', 'high']) for (const id of ['face', 'pres']) {
      const base = { ...views[id], inner: 3, quality, width: 860, height: 360 };
      const cases = { today: { profile: 'new' }, 'd1 0.9': { profile: 'kerr', spin: 0.9, kerr: { uSamples: 0 } }, 'd2 0': { profile: 'kerr', spin: 0 }, 'd2 0.9': { profile: 'kerr', spin: 0.9 }, 'd2 0.998': { profile: 'kerr', spin: 0.998 } };
      const all = Object.fromEntries(Object.keys(cases).map((k) => [k, []]));
      for (const c of Object.values(cases)) run({ ...base, ...c });
      for (let i = 0; i < 5; i++) for (const [k, c] of Object.entries(cases)) all[k].push(run({ ...base, ...c }));
      table[`${id} ${quality}`] = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.sort((a, b) => a - b)[2]]));
    }
    return table;
  }, VIEWS);
}
if (what !== 'ring') writeFileSync(new URL(`results/${what}${which ? `-${which}` : ''}.json`, import.meta.url), JSON.stringify(result, null, 1));
console.log(what, which ?? '', JSON.stringify(result, (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v)));
await browser.close();
