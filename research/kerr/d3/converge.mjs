/**
 * Is the reference of phase D.2 good enough to judge the engine? That reference is the mean of 256 shifted pictures, one
 * ray per pixel. Here it is compared with means of 1024 and 2304, taken at other places, and with finer steps. What
 * the references differ by is their own error; the rest is the error of the engine.
 *   node research/kerr/d3/converge.mjs SPIN VIEW
 */
import { keep, open, VIEWS } from './open.mjs';

const [spin, view] = process.argv.slice(2);
const { page, close } = await open();
const result = await page.evaluate(({ spin, v }) => {
  const { stage } = window.compare;
  const [w, h] = [240, 180];
  const o = { ...v, inner: 3, spin, quality: 'high', width: w, height: h, halo: 0, profile: 'kerr' };
  const show = (l) => Float32Array.from({ length: l.length / 3 }, (_, i) => { const y = l[3 * i] * 0.2126 + l[3 * i + 1] * 0.7152 + l[3 * i + 2] * 0.0722; return y / (1 + y); });
  const magenta = (l, n) => l[n] === 4 && l[n + 1] === 0 && l[n + 2] === 4;
  /** Weighted mean over side x side shifts; pixels that have no answer are left out, and their share is kept. */
  const mean = (side, kerr) => {
    const sum = new Float64Array(w * h * 3), total = new Float64Array(w * h);
    let [weights, lost] = [0, 0];
    for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
      const s = [(2 * (i + 0.5)) / side - 1, (2 * (j + 0.5)) / side - 1];
      const k = (1 - Math.abs(s[0])) * (1 - Math.abs(s[1]));
      stage.draw({ ...o, kerr: { uSamples: 0, ...kerr }, shift: s });
      const l = stage.light();
      for (let n = 0; n < l.length; n += 3) { if (magenta(l, n)) { lost += k; continue; } total[n / 3] += k; for (let c = 0; c < 3; c++) sum[n + c] += k * l[n + c]; }
      weights += k;
    }
    return { picture: show(sum.map((x, n) => x / total[Math.floor(n / 3)])), lost: lost / (weights * w * h) };
  };
  const told = stage.report(o);
  const near = Array.from({ length: w * h }, (_, i) => Math.abs(told[4 * i + 2]));
  const places = { edge: (d) => d <= 2, around: (d) => d > 2 && d <= 16, rest: (d) => d > 16 };
  const far = (a, b) => Object.fromEntries(Object.entries(places).map(([p, inside]) => {
    const d = [];
    for (let i = 0; i < near.length; i++) if (inside(near[i])) d.push(Math.abs(a[i] - b[i]));
    d.sort((x, y) => x - y);
    return [p, { pixels: d.length, rms: Math.hypot(...d) / Math.sqrt(d.length), p99: d[Math.floor(0.99 * d.length)], max: d.at(-1) }];
  }));
  stage.draw(o);
  const engine = show(stage.light());
  stage.draw({ ...o, kerr: { uSamples: 0 } });
  const single = show(stage.light());
  const refs = { 64: mean(8), 256: mean(16), 1024: mean(32), fine: mean(32, { uStep: 0.05, uBudget: 2000 }) };
  const out = { pixels: w * h, lost: Object.fromEntries(Object.entries(refs).map(([k, r]) => [k, r.lost])), references: {}, engine: {}, single: far(single, refs.fine.picture) };
  for (const k of ['64', '256', '1024']) out.references[`${k} against fine`] = far(refs[k].picture, refs.fine.picture);
  for (const k of ['256', '1024', 'fine']) out.engine[`against ${k}`] = far(engine, refs[k].picture);
  return out;
}, { spin: Number(spin), v: VIEWS[view] });
keep(`converge-${view}-${spin}`, result);
const line = (r) => Object.entries(r).map(([p, x]) => `${p} ${(100 * x.rms).toFixed(3)} max ${(100 * x.max).toFixed(1)}`).join(' | ');
for (const group of ['references', 'engine']) for (const [k, r] of Object.entries(result[group])) console.log(spin.padEnd(6), view.padEnd(8), group.padEnd(11), k.padEnd(18), line(r));
console.log(spin.padEnd(6), view.padEnd(8), 'one ray'.padEnd(30), line(result.single), 'lost', JSON.stringify(result.lost));
await close();
