/**
 * The engine of phase D drawn by the classes of the application: pictures, comparison with today at spin zero, rays left
 * without an answer, cost, and stability in motion. Software rendering. Build research/accretion/compare.html first.
 *
 *   node research/kerr/d/pictures.mjs OUT views 0.9        eight views at one spin, 1720 x 720, High
 *   node research/kerr/d/pictures.mjs OUT zero             today against spin zero, and the difference
 *   node research/kerr/d/pictures.mjs OUT time             cost of a picture
 *   node research/kerr/d/pictures.mjs OUT motion NAME      gas, orbit, approach or spin; orbit-0 and approach-0 without rotation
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
const shoot = (options) => page.evaluate((o) => {
  const { stage, canvas } = window.compare;
  stage.draw(o);
  const l = stage.light();
  let unknown = 0;
  for (let i = 0; i < l.length; i += 3) if (l[i] === 4 && l[i + 1] === 0 && l[i + 2] === 4) unknown++;
  return { url: canvas.toDataURL('image/png'), unknown, pixels: l.length / 3 };
}, options);
let result;
if (what === 'views') {
  const spin = Number(which);
  result = {};
  for (const [id, v] of Object.entries(VIEWS)) {
    const { url, unknown, pixels } = await shoot({ ...v, inner: 3, profile: 'kerr', spin, quality: 'high', width: 1720, height: 720 });
    save(`${id}-${which}`, url);
    result[id] = { unknown, pixels };
  }
} else if (what === 'zero') {
  result = await page.evaluate((views) => {
    const { stage, canvas } = window.compare;
    return Object.fromEntries(Object.entries(views).map(([id, v]) => {
      const o = { ...v, inner: 3, quality: 'high', width: 1720, height: 720 };
      const shot = (profile) => { stage.draw({ ...o, profile }); return { light: stage.light(), screen: stage.screen(), url: canvas.toDataURL('image/png') }; };
      const [a, b] = [shot('new'), shot('kerr')];
      const steps = [], image = new ImageData(o.width, o.height);
      let [sumA, sumB] = [0, 0];
      for (let i = 0; i < a.screen.length / 4; i++) {
        let most = 0;
        for (let k = 0; k < 3; k++) { most = Math.max(most, Math.abs(a.screen[4 * i + k] - b.screen[4 * i + k])); sumA += a.light[3 * i + k]; sumB += b.light[3 * i + k]; }
        steps.push(most);
        const j = 4 * ((o.height - 1 - Math.floor(i / o.width)) * o.width + (i % o.width));
        for (let k = 0; k < 3; k++) image.data[j + k] = 4 * Math.abs(a.screen[4 * i + k] - b.screen[4 * i + k]);
        image.data[j + 3] = 255;
      }
      const paper = document.createElement('canvas');
      paper.width = o.width; paper.height = o.height;
      paper.getContext('2d').putImageData(image, 0, 0);
      steps.sort((x, y) => x - y);
      const q = (p) => steps[Math.floor(p * steps.length)];
      return [id, { screen: { median: q(0.5), p95: q(0.95), p99: q(0.99), max: steps.at(-1) }, light: sumB / sumA, shots: { today: a.url, kerr: b.url, difference: paper.toDataURL('image/png') } }];
    }));
  }, VIEWS);
  for (const [id, r] of Object.entries(result)) { for (const [k, url] of Object.entries(r.shots)) save(`zero-${id}-${k}`, url); delete r.shots; }
} else if (what === 'time') {
  result = await page.evaluate((views) => {
    const { stage } = window.compare;
    const run = (o) => { const t = performance.now(); stage.draw(o); stage.finish(); return performance.now() - t; };
    const table = {};
    for (const quality of ['low', 'high']) for (const id of ['face', 'pres']) {
      const base = { ...views[id], inner: 3, quality, width: 860, height: 360 };
      const cases = { today: { profile: 'new' }, 'kerr 0': { profile: 'kerr', spin: 0 }, 'kerr 0.9': { profile: 'kerr', spin: 0.9 }, 'kerr 0.998': { profile: 'kerr', spin: 0.998 } };
      const all = Object.fromEntries(Object.keys(cases).map((k) => [k, []]));
      for (const c of Object.values(cases)) run({ ...base, ...c });
      for (let i = 0; i < 5; i++) for (const [k, c] of Object.entries(cases)) all[k].push(run({ ...base, ...c }));
      table[`${id} ${quality}`] = Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.sort((a, b) => a - b)[2]]));
    }
    return table;
  }, VIEWS);
} else {
  result = await page.evaluate((name) => {
    const { stage, local } = window.compare;
    const SEQUENCES = { 'orbit-0': (t) => ({ spin: 0, polar: 82 - 30 * t }), 'approach-0': (t) => ({ spin: 0, distance: 23 - 12 * t }), gas: () => ({ spin: 0.9 }), orbit: (t) => ({ spin: 0.9, polar: 82 - 30 * t }), approach: (t) => ({ spin: 0.9, distance: 23 - 12 * t }), spin: (t) => ({ spin: t ? 0.9 : 0 }) };
    const o = { polar: 82, distance: 23, inner: 3, quality: 'high', width: 688, height: 288, gas: 5, seconds: 0.2 };
    return { ...local(stage, SEQUENCES[name], { ...o, profiles: ['kerr'] }), ...(name === 'spin' || name.endsWith('-0') ? {} : local(stage, (t) => { const s = SEQUENCES[name](t); delete s.spin; return s; }, { ...o, profiles: ['new'] })) };
  }, which);
}
writeFileSync(new URL(`results/${what}${which ? `-${which}` : ''}.json`, import.meta.url), JSON.stringify(result, null, 1));
console.log(what, which ?? '', JSON.stringify(result, (k, v) => (typeof v === 'number' ? Number(v.toPrecision(3)) : v)));
await browser.close();
