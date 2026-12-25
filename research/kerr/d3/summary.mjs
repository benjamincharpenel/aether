/** Adds up results/lost-*.json: how much light was left out, where, and what it would have changed. */
import { readdirSync, readFileSync } from 'node:fs';
import { keep } from './open.mjs';

const here = new URL('results/', import.meta.url);
const out = {};
for (const quality of ['high', 'low', 'before-high', 'before-low']) {
  const rows = [], elsewhere = { pixels: 0, light: 0 }, total = { pictures: 0, pixels: 0, unknown: 0, contradicted: 0, smoothed: 0, sameInThreeLooks: true, unknownWithLongerBudget: 0 };
  const bySpin = {};
  for (const f of readdirSync(here).filter((n) => n.startsWith(`lost-${quality}-`))) {
    const { counts, left } = JSON.parse(readFileSync(new URL(f, here), 'utf8'));
    const spin = f.slice(`lost-${quality}-`.length, -5);
    for (const [id, r] of Object.entries(left)) {
      const looks = ['fixed', 'camera', 'aether'].map((b) => { const { gain, compression, ...verdicts } = counts[`${id} ${b}`]; void gain; void compression; return JSON.stringify(verdicts); });
      total.sameInThreeLooks &&= new Set(looks).size === 1;
      for (const b of ['fixed', 'camera', 'aether']) { const c = counts[`${id} ${b}`]; total.pictures++; for (const k of ['pixels', 'unknown', 'contradicted', 'smoothed']) total[k] += c[k]; }
      total.unknownWithLongerBudget += r.afterLonger.unknown;
      elsewhere.pixels += r.elsewhere.pixels;
      elsewhere.light = Math.max(elsewhere.light, r.elsewhere.light);
      rows.push(...r.rows.map((x) => ({ ...x, id, spin: Number(spin) })));
      bySpin[spin] = (bySpin[spin] ?? 0) + r.rows.length;
    }
  }
  const most = (k) => rows.reduce((m, r) => Math.max(m, Math.abs(r[k])), 0);
  const count = (f) => rows.filter(f).length;
  out[quality] = {
    ...total, partial: rows.length, bySpin,
    share: { most: most('lost'), 'under 0.5 %': count((r) => r.lost < 0.005), '0.5 to 1 %': count((r) => r.lost >= 0.005 && r.lost < 0.01), '1 to 2 %': count((r) => r.lost >= 0.01 && r.lost < 0.02), '2 to 3 %': count((r) => r.lost >= 0.02 && r.lost < 0.03), '3 to 5 %': count((r) => r.lost >= 0.03 && r.lost <= 0.05), 'above 5 %, unknown': count((r) => r.lost > 0.05), 'watched, 3 % or more': count((r) => r.lost >= 0.03) },
    /** The three kinds of pixels, over the drawings without treatment. */
    kinds: { whole: total.pixels / 3 - rows.length, partial: count((r) => !r.unknown), unknown: count((r) => r.unknown) },
    unknownPixels: rows.filter((r) => r.unknown),
    distanceToEdge: { most: most('edge'), 'under a quarter of a pixel': count((r) => Math.abs(r.edge) < 0.25), 'a quarter to a half': count((r) => Math.abs(r.edge) >= 0.25 && Math.abs(r.edge) < 0.5), 'a half to one': count((r) => Math.abs(r.edge) >= 0.5) },
    whatItWouldHaveChanged: { light: most('light'), byte: most('byte'), 'no byte at all': count((r) => r.byte === 0), stillWithoutAnswer: count((r) => r.still > 0) },
    neighbours: elsewhere,
  };
}
keep('lost-summary', out);
console.log(JSON.stringify(out, null, 1));
