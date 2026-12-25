/**
 * Does the ring blink when something moves? The films of phase D.3, seen again with every picture made at the time it
 * stands for. In D.3 the gas went on from one series to the next: the engine and its reference were compared on the same
 * path of the camera, with the gas at different places.
 *
 * Series, all at the same instants, checked from the uniforms of each drawing:
 *   one ray        one ray per pixel, the engine of phase D.1
 *   engine         the engine of the application
 *   mean of 256    reference: 256 shifted pictures per frame
 *   mean of 64     the reference of D.3, and another of 64 at other places: how much a reference of 64 owes to its grid
 *   ... late       the same 64 with the gas 2.125 r_s / c later, as it was in D.3 for the reference: what the lack of synchronism does by itself
 *   node research/kerr/d31/flicker.mjs NAME fine   the engine against a mean of 1024, for the four films the review pointed out
 *   node research/kerr/d31/flicker.mjs NAME      three to ten minutes. Build research/accretion/compare.html first.
 */
import { keep, open } from './open.mjs';

const FILMS = {
  'approche-0': [0, 0, 0], 'approche-0.9': [0.9, 0, 0], 'approche-0.998': [0.998, 0, 0], 'approche--0.998': [-0.998, 0, 0],
  'tour-0': [0, 1, 0], 'tour-0.9': [0.9, 1, 0], 'tour-0.998': [0.998, 1, 0], 'tour--0.998': [-0.998, 1, 0],
  'rotation-0-0.9': [0, 2, 0.9], 'par-zero': [-0.15, 2, 0.15], 'extreme+': [0.9, 2, 0.998], 'extreme-': [-0.9, 2, -0.998],
};
const [name, fine] = process.argv.slice(2);
const { page, close } = await open();
const result = await page.evaluate(([from, what, to, fine]) => {
  const { stage, FLAG } = window.compare;
  // The pictures of D.3, 560 x 240, of which only the middle is drawn: the shadow never leaves it.
  const [W, H, seconds, GAS] = [560, 240, 0.2, 5];
  const [width, height] = [[240, 180], [132, 112], [180, 136]][what];
  const crop = [(W - width) / 2, (H - height) / 2, width, height];
  const size = width * height;
  const pose = (t) => what === 0 ? { spin: from, polar: 82, distance: 23 - 60 * t } : what === 1 ? { spin: from, polar: 82 - 150 * t, distance: 23 } : { spin: from + ((to - from) * t) / seconds, polar: 82, distance: 15 };
  const options = (t, late = 0) => ({ ...pose(t), inner: 3, quality: 'high', width: W, height: H, crop, profile: 'kerr', at: 900 + GAS * t + late });
  const same = (a, b) => Object.keys(a).every((k) => k === 'samples' || JSON.stringify(a[k]) === JSON.stringify(b[k]));
  const y = (l) => Float32Array.from({ length: size }, (_, i) => { const v = l[4 * i] * 0.2126 + l[4 * i + 1] * 0.7152 + l[4 * i + 2] * 0.0722; return v / (1 + v); });

  /** The edge must not touch the border of the piece. */
  const check = (told) => { for (let i = 0; i < size; i++) { const [x, y] = [i % width, Math.floor(i / width)]; if (Math.abs(told[4 * i + 2]) <= 2 && (x < 3 || y < 3 || x > width - 4 || y > height - 4)) throw new Error('the shadow leaves the piece'); } return true; };
  // What every series must share: when, where and which hole, frame by frame; and where the edge of the shadow is.
  const plan = (rate) => Array.from({ length: Math.round(seconds * rate) + 1 }, (_, f) => {
    const told = stage.report(options(f / rate));
    return { t: f / rate, near: check(told) && Uint8Array.from({ length: size }, (_, i) => Number(Math.abs(told[4 * i + 2]) <= 2)), situation: stage.situation() };
  });
  const plans = { 60: plan(60), 120: plan(120) };

  const frame = (kind, { t, situation }) => {
    const states = { unknown: 0, partial: 0, drawings: 0 };
    const take = (o) => {
      const l = stage.measured(o);
      const now = stage.situation();
      if (!kind.late && !same(now, situation)) throw new Error(`not the same instant: ${JSON.stringify([now, situation])}`);
      if (now.samples !== (kind.samples ?? 0)) throw new Error('not the rays that were asked for');
      states.drawings++;
      for (let i = 0; i < size; i++) { const flags = l[4 * i + 3]; if (flags & FLAG.unknown) states.unknown++; if (flags & FLAG.partial) states.partial++; }
      return l;
    };
    const o = options(t, kind.late);
    if (!kind.side) return { picture: y(take({ ...o, ...(kind.samples ? {} : { kerr: { uSamples: 0 } }) })), states };
    const sum = new Float64Array(size * 4), weight = new Float64Array(size);
    for (let i = 0; i < kind.side; i++) for (let j = 0; j < kind.side; j++) {
      const s = [(2 * (i + kind.place)) / kind.side - 1, (2 * (j + kind.place)) / kind.side - 1], k = (1 - Math.abs(s[0])) * (1 - Math.abs(s[1]));
      if (k <= 0) continue;
      const l = take({ ...o, kerr: { uSamples: 0 }, shift: s });
      for (let n = 0; n < size; n++) { if (l[4 * n + 3] & FLAG.unknown) continue; weight[n] += k; for (let c = 0; c < 3; c++) sum[4 * n + c] += k * l[4 * n + c]; }
    }
    return { picture: y(sum.map((x, n) => x / weight[Math.floor(n / 4)])), states };
  };
  // The piece is that of the whole picture, to the rounding of its own frame: measured, not assumed.
  const piece = (() => {
    const [whole, part] = [stage.measured({ ...options(0.1), crop: null }), stage.measured(options(0.1))];
    const inside = new Float32Array(size * 4);
    for (let r = 0; r < height; r++) inside.set(whole.subarray(((r + crop[1]) * W + crop[0]) * 4, ((r + crop[1]) * W + crop[0] + width) * 4), r * width * 4);
    const [a, b] = [y(inside), y(part)];
    const d = a.map((v, k) => Math.abs(v - b[k]));
    const found = { rms: Math.sqrt(d.reduce((t, v) => t + v * v, 0) / size), max: d.reduce((m, v) => Math.max(m, v), 0) };
    if (found.rms > 1e-3) throw new Error(`the piece is not the picture: ${JSON.stringify(found)}`);
    return found;
  })();
  const film = (kind, rate) => plans[rate].map((p) => frame(kind, p));

  const at = (v, q) => v[Math.min(v.length - 1, Math.floor(q * v.length))];
  const sorted = (v) => Float64Array.from(v).sort();
  const rms = (v) => Math.sqrt(v.reduce((a, x) => a + x * x, 0) / v.length);
  /** Pixels within two of the edge in one of three pictures in a row. */
  const watched = (rate, visit) => { const p = plans[rate]; for (let f = 2; f < p.length; f++) for (let i = 0; i < size; i++) if (p[f].near[i] || p[f - 1].near[i] || p[f - 2].near[i]) visit(f, i); };
  const reversals = (pictures, rate) => { const out = []; watched(rate, (f, i) => { const [a, b, c] = [pictures[f - 2].picture[i], pictures[f - 1].picture[i], pictures[f].picture[i]]; out.push(Math.max(0, -(c - b) * (b - a)) ** 0.5); }); return out; };
  const measure = (pictures, rate) => {
    const r = sorted(reversals(pictures, rate));
    const states = pictures.reduce((a, p) => ({ unknown: a.unknown + p.states.unknown, partial: a.partial + p.states.partial, drawings: a.drawings + p.states.drawings }), { unknown: 0, partial: 0, drawings: 0 });
    return { watched: r.length, reversal: { p99: at(r, 0.99), p999: at(r, 0.999), max: r.at(-1), visible: r.filter((x) => x > 0.05).length / r.length }, states };
  };
  /** Against the reference, picture by picture and pixel by pixel; `detail`: contrast between neighbours, over that of the reference. */
  const against = (pictures, reference, rate) => {
    const error = [], paired = [];
    let [own, theirs] = [0, 0];
    watched(rate, (f, i) => {
      const [a, b] = [pictures[f].picture, reference[f].picture];
      error.push(a[i] - b[i]);
      if (i % width < width - 1 && i + width < size) { own += (a[i + 1] - a[i]) ** 2 + (a[i + width] - a[i]) ** 2; theirs += (b[i + 1] - b[i]) ** 2 + (b[i + width] - b[i]) ** 2; }
    });
    const [ra, rb] = [reversals(pictures, rate), reversals(reference, rate)];
    ra.forEach((x, k) => paired.push(x - rb[k]));
    return { rms: rms(error), bias: error.reduce((a, x) => a + x, 0) / error.length, detail: Math.sqrt(own / theirs), pairedReversal: { rms: rms(paired), mean: paired.reduce((a, x) => a + x, 0) / paired.length } };
  };

  const SAMPLES = 8;
  const REFERENCE = fine ? 'mean of 1024' : 'mean of 256';
  const kinds = fine ? { engine: { samples: SAMPLES }, 'mean of 1024': { side: 32, place: 0.5 } } : { 'one ray': {}, engine: { samples: SAMPLES }, 'mean of 256': { side: 16, place: 0.5 }, 'mean of 64': { side: 8, place: 0.5 }, 'mean of 64, elsewhere': { side: 8, place: 0 }, 'mean of 64, late': { side: 8, place: 0.5, late: 2.125 } };
  const out = { synchronised: true, piece, series: {} };
  const seen = Object.fromEntries(Object.entries(kinds).map(([k, kind]) => [k, film(kind, 60)]));
  for (const [k, pictures] of Object.entries(seen)) out.series[k] = { 60: { ...measure(pictures, 60), ...(k !== REFERENCE && { against: against(pictures, seen[REFERENCE], 60) }) } };
  if (!fine) for (const k of ['one ray', 'engine']) out.series[k][120] = measure(film(kinds[k], 120), 120);
  return out;
}, [...FILMS[name], fine === 'fine']);
keep(`${fine ? 'finer' : 'flicker'}-${name}`, result);
console.log(name, 'piece against whole picture', JSON.stringify(result.piece));
for (const [who, r] of Object.entries(result.series)) { const { reversal: v, against: g, states } = r[60]; console.log(name.padEnd(16), who.padEnd(22), `p99 ${(100 * v.p99).toFixed(2)} p99.9 ${(100 * v.p999).toFixed(2)} max ${(100 * v.max).toFixed(1)} >5% ${(100 * v.visible).toFixed(2)}`, g ? `| rms ${(100 * g.rms).toFixed(2)} detail ${g.detail.toFixed(3)} paired ${(100 * g.pairedReversal.mean).toFixed(3)}` : '|', `unknown ${states.unknown} partial ${states.partial} of ${states.drawings}`, r[120] ? `| 120/s p99 ${(100 * r[120].reversal.p99).toFixed(2)}` : ''); }
await close();
