/**
 * Two errors of the reference pictures, told apart: that of the grid, at one step; that of the step, on one grid. Phase
 * D.3 changed the step only, and called it the error of the grid.
 *
 * A reference is a mean of shifted pictures, one ray per pixel, with the weight the engine gives around a pixel. Light is
 * read in 32 bits with, in the same number of the same drawing, the state of the ray that made it: a ray without an
 * answer is left out because the engine says so, never because of a colour.
 *   node research/kerr/d31/converge.mjs SPIN VIEW      about four minutes. Build research/accretion/compare.html first.
 */
import { keep, open, VIEWS } from './open.mjs';

const [spin, view] = process.argv.slice(2);
const { page, close } = await open();
const result = await page.evaluate(({ spin, v }) => {
  const { stage, FLAG } = window.compare;
  // In contact, the shadow fills a narrow picture: a wide one, as on a screen, for as many pixels.
  const [w, h] = v.wide ? [334, 140] : [240, 180];
  const size = w * h;
  const o = { polar: v.polar, distance: v.distance, inner: 3, spin, quality: 'high', width: w, height: h, profile: 'kerr', at: 900 };
  const HIGH = { uStep: 0.1, uBudget: 600 };
  const STEPS = { 0.1: HIGH, 0.05: { uStep: 0.05, uBudget: 1200 }, 0.025: { uStep: 0.025, uBudget: 2400 } };
  const show = (l) => Float64Array.from({ length: size }, (_, i) => { const y = l[3 * i] * 0.2126 + l[3 * i + 1] * 0.7152 + l[3 * i + 2] * 0.0722; return y / (1 + y); });
  const minus = (a, b) => a.map((x, i) => x - b[i]);

  /** Mean over side x side shifts. The four interleaved halves of the grid are kept too: four means at other places. */
  const mean = (side, kerr) => {
    const sums = Array.from({ length: 4 }, () => new Float64Array(size * 3)), weights = Array.from({ length: 4 }, () => new Float64Array(size));
    const rays = { followed: 0, unknown: 0, notOne: 0 };
    let same = true;
    for (let i = 0; i < side; i++) for (let j = 0; j < side; j++) {
      const s = [(2 * (i + 0.5)) / side - 1, (2 * (j + 0.5)) / side - 1];
      const k = (1 - Math.abs(s[0])) * (1 - Math.abs(s[1]));
      const l = stage.measured({ ...o, kerr: { uSamples: 0, ...kerr }, shift: s });
      const seen = stage.situation();
      same &&= seen.spin === Math.fround(spin) || seen.spin === spin;
      same &&= seen.time === 900 && seen.step === kerr.uStep && seen.budget === kerr.uBudget && seen.samples === 0;
      const [sum, weight] = [sums[2 * (i % 2) + (j % 2)], weights[2 * (i % 2) + (j % 2)]];
      for (let n = 0; n < size; n++) {
        const flags = l[4 * n + 3];
        rays.followed++;
        if (flags & FLAG.smoothed) rays.notOne++;
        if (flags & FLAG.unknown) { rays.unknown++; continue; }
        weight[n] += k;
        for (let c = 0; c < 3; c++) sum[3 * n + c] += k * l[4 * n + c];
      }
    }
    if (!same || rays.notOne) throw new Error('a shift was not drawn as asked');
    const total = weights[0].map((_, n) => weights.reduce((a, x) => a + x[n], 0));
    return { light: sums[0].map((_, n) => sums.reduce((a, x) => a + x[n], 0) / total[Math.floor(n / 3)]), quarters: sums.map((x, q) => x.map((y, n) => y / weights[q][Math.floor(n / 3)])), rays };
  };

  const told = stage.report(o);
  const near = Array.from({ length: size }, (_, i) => Math.abs(told[4 * i + 2]));
  if (near.filter((d) => d <= 2).length < 100) throw new Error('the edge of the shadow is not in the picture: nothing to measure');
  const places = { edge: (d) => d <= 2, around: (d) => d > 2 && d <= 16, rest: (d) => d > 16 };
  /** Root mean square, 99th percentile and largest of what is left between two pictures, in three places. */
  const spread = (difference) => Object.fromEntries(Object.entries(places).map(([p, inside]) => {
    const d = [];
    for (let i = 0; i < size; i++) if (inside(near[i])) d.push(Math.abs(difference[i]));
    d.sort((x, y) => x - y);
    return [p, { pixels: d.length, rms: Math.hypot(...d) / Math.sqrt(d.length), p99: d[Math.floor(0.99 * d.length)], max: d.at(-1) }];
  }));

  const grids = { 256: mean(16, HIGH), 1024: mean(32, HIGH), 4096: mean(64, HIGH) };
  // One grid for every step: what the step changes does not need a fine one.
  const steps = { 0.1: grids[256], 0.05: mean(16, STEPS[0.05]), 0.025: mean(16, STEPS[0.025]) };
  const G = Object.fromEntries(Object.entries(grids).map(([k, r]) => [k, show(r.light)]));
  const S = Object.fromEntries(Object.entries(steps).map(([k, r]) => [k, show(r.light)]));
  // The best that is known: the finest grid, and what the finest step changes, added.
  const best = show(grids[4096].light.map((x, n) => x + steps[0.025].light[n] - steps[0.1].light[n]));
  const drawn = (kerr) => {
    const l = stage.measured({ ...o, kerr });
    const kinds = { partial: 0, unknown: 0 };
    for (let i = 0; i < size; i++) { if (l[4 * i + 3] & FLAG.partial) kinds.partial++; if (l[4 * i + 3] & FLAG.unknown) kinds.unknown++; }
    return { picture: show(Float64Array.from({ length: 3 * size }, (_, n) => l[4 * Math.floor(n / 3) + (n % 3)])), kinds };
  };
  const [engine, single] = [drawn({}), drawn({ uSamples: 0 })];
  // Spread of the four interleaved 1024 around their mean: what a grid of 1024 still owes to where it falls. Half of it
  // is what is left in the mean of the four, if they err independently.
  const quarters = grids[4096].quarters.map(show);
  const scatter = Float64Array.from({ length: size }, (_, i) => Math.sqrt(quarters.reduce((a, q) => a + (q[i] - G[4096][i]) ** 2, 0) / 3));
  return {
    pixels: size,
    rays: { ...Object.fromEntries(Object.entries(grids).map(([k, r]) => [`grid ${k}`, r.rays])), ...Object.fromEntries(Object.entries(steps).slice(1).map(([k, r]) => [`step ${k}`, r.rays])) },
    engineKinds: engine.kinds,
    grid: { '256 against 4096': spread(minus(G[256], G[4096])), '1024 against 4096': spread(minus(G[1024], G[4096])), '256 against 1024': spread(minus(G[256], G[1024])) },
    step: { '0.1 against 0.025': spread(minus(S[0.1], S[0.025])), '0.05 against 0.025': spread(minus(S[0.05], S[0.025])), '0.1 against 0.05': spread(minus(S[0.1], S[0.05])) },
    left: { 'grid of 4096, from its four quarters': spread(scatter.map((x) => x / 2)) },
    engine: { 'against 4096, same step': spread(minus(engine.picture, G[4096])), 'against the best': spread(minus(engine.picture, best)) },
    single: { 'against the best': spread(minus(single.picture, best)) },
  };
}, { spin: Number(spin), v: { ...VIEWS, contact: { polar: 90, distance: 2, wide: true } }[view] });
keep(`converge-${view}-${spin}`, result);
const line = (r) => Object.entries(r).map(([p, x]) => `${p} ${(100 * x.rms).toFixed(4)} max ${(100 * x.max).toFixed(2)}`).join(' | ');
for (const group of ['grid', 'step', 'left', 'engine', 'single']) for (const [k, r] of Object.entries(result[group])) console.log(spin.padEnd(6), view.padEnd(8), group.padEnd(6), k.padEnd(38), line(r));
console.log(spin, view, 'rays', JSON.stringify(result.rays));
await close();
