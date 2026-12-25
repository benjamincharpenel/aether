/**
 * Does the ring blink when something moves? Phase D.2 looked between two impact parameters, right for a hole at rest
 * only. Here the zone is the real edge of the shadow, told by the engine for every picture: within two pixels of it.
 * A flicker is a reversal: a pixel that goes up then down by as much, over three pictures, on light between 0 and 1.
 * Half as large at 120 pictures per second as at 60, it is only motion; as large at both, it is an accident of the
 * calculation. The same film is drawn with one ray per pixel, the engine of phase D.1, and as a mean of 64 shifted
 * pictures: what then still goes back and forth is the scene itself, seen through pixels, and no engine can do better.
 *   node research/kerr/d3/flicker.mjs NAME      Build research/accretion/compare.html first.
 */
import { keep, open } from './open.mjs';

const FILMS = {
  'approche-0': [0, 0, 0], 'approche-0.9': [0.9, 0, 0], 'approche-0.998': [0.998, 0, 0], 'approche--0.998': [-0.998, 0, 0],
  'tour-0': [0, 1, 0], 'tour-0.9': [0.9, 1, 0], 'tour-0.998': [0.998, 1, 0], 'tour--0.998': [-0.998, 1, 0],
  'rotation-0-0.9': [0, 2, 0.9], 'par-zero': [-0.15, 2, 0.15], 'extreme+': [0.9, 2, 0.998], 'extreme-': [-0.9, 2, -0.998],
};
const [name] = process.argv.slice(2);
const { page, close } = await open();
const result = await page.evaluate(([from, what, to]) => {
  const { stage, FLAG } = window.compare;
  const [width, height, seconds] = [560, 240, 0.2];
  // Approach: 60 r_s per second. Turn: 150 degrees per second. Rotation: from one spin to the other in the time of the film.
  const pose = (t) => what === 0 ? { spin: from, polar: 82, distance: 23 - 60 * t } : what === 1 ? { spin: from, polar: 82 - 150 * t, distance: 23 } : { spin: from + ((to - from) * t) / seconds, polar: 82, distance: 15 };
  const luminous = (l) => Float32Array.from({ length: width * height }, (_, i) => { const y = l[3 * i] * 0.2126 + l[3 * i + 1] * 0.7152 + l[3 * i + 2] * 0.0722; return y / (1 + y); });
  const picture = (o, kerr) => {
    if (kerr !== 'mean') { stage.draw({ ...o, kerr }); return luminous(stage.light()); }
    const sum = new Float64Array(width * height * 3);
    let total = 0;
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
      const s = [(i + 0.5) / 4 - 1, (j + 0.5) / 4 - 1], k = (1 - Math.abs(s[0])) * (1 - Math.abs(s[1]));
      // Time stops between the pictures of one mean.
      stage.draw({ ...o, flow: i + j ? 0 : o.flow, kerr: { uSamples: 0 }, shift: s });
      const l = stage.light();
      for (let n = 0; n < l.length; n++) sum[n] += k * l[n];
      total += k;
    }
    return luminous(sum.map((x) => x / total));
  };
  const run = (rate, kerr) => {
    const n = Math.round(seconds * rate), size = width * height;
    let [one, two, nearOne, nearTwo] = [];
    const reversals = [], steps = [];
    let unknown = 0, watched = 0;
    for (let f = 0; f <= n; f++) {
      // The spin of the film is the spin drawn: the easing of the interface is not what is measured.
      const o = { ...pose(f / rate), inner: 3, quality: 'high', width, height, flow: 5 / rate, halo: 0, step: 1000, profile: 'kerr' };
      const told = stage.report({ ...o, flow: 0 });
      const now = picture(o, kerr);
      const near = Uint8Array.from({ length: size }, (_, i) => Number(Math.abs(told[4 * i + 2]) <= 2));
      for (let i = 0; i < size; i++) if (told[4 * i] & FLAG.unknown) unknown++;
      if (two) for (let i = 0; i < size; i++) if (near[i] || nearOne[i] || nearTwo[i]) { watched++; reversals.push(Math.max(0, -(now[i] - one[i]) * (one[i] - two[i])) ** 0.5); steps.push(Math.abs(now[i] - one[i])); }
      [two, one, nearTwo, nearOne] = [one, now, nearOne, near];
    }
    reversals.sort((a, b) => a - b);
    steps.sort((a, b) => a - b);
    const at = (v, q) => v[Math.min(v.length - 1, Math.floor(q * v.length))];
    return { watched, unknown, reversal: { p99: at(reversals, 0.99), p999: at(reversals, 0.999), max: reversals.at(-1), visible: reversals.filter((r) => r > 0.05).length / watched }, step: { median: at(steps, 0.5), p99: at(steps, 0.99) } };
  };
  const both = (kerr) => ({ 60: run(60, kerr), 120: run(120, kerr) });
  return { 'one ray': both({ uSamples: 0 }), engine: both({}), mean: { 60: run(60, 'mean') } };
}, FILMS[name]);
keep(`flicker-${name}`, result);
for (const [who, r] of Object.entries(result)) console.log(name.padEnd(16), who.padEnd(8), Object.keys(r).map((k) => `${k}/s: reversal p99 ${r[k].reversal.p99.toFixed(3)} p99.9 ${r[k].reversal.p999.toFixed(3)} max ${r[k].reversal.max.toFixed(3)}, above 0.05 ${(100 * r[k].reversal.visible).toFixed(2)} %, unknown ${r[k].unknown}`).join(' | '));
await close();
