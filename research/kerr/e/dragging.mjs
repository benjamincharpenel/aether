/**
 * Rates of the diagram, by the code of the application, against exact fractions: the Kerr metric of the plane of the disk is
 * written once more, inverted, and gives g^t_phi / g^t_t, the rate of whatever has no angular momentum, falling or not.
 *   node research/kerr/e/dragging.mjs
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { allowedRates, CIRCLES, draggingRate, horizonRate, innerCircle } = await server.ssrLoadModule('/src/modules/singularity/physics/kerr/dragging.ts');
const { horizon } = await server.ssrLoadModule('/src/modules/singularity/physics/kerr/metric.ts');
const { lastStableOrbit, orbitalRate } = await server.ssrLoadModule('/src/core/physics/kerrOrbits.ts');

const gcd = (a, b) => (b ? gcd(b, a % b) : a < 0n ? -a : a);
const q = (n, d = 1n) => { const g = gcd(n, d) || 1n; return d < 0n ? [-n / g, -d / g] : [n / g, d / g]; };
const add = ([a, b], [c, d]) => q(a * d + c * b, b * d), mul = ([a, b], [c, d]) => q(a * c, b * d), neg = ([a, b]) => [-a, b], div = (x, [c, d]) => mul(x, [d, c]);
const from = (x) => { const [w, f = ''] = String(x).split('.'); return q(BigInt(w.replace('-', '') + f) * (String(x).startsWith('-') ? -1n : 1n), 10n ** BigInt(f.length)); };
const number = ([n, d]) => Number((n * 10n ** 30n) / d) / 1e30;
/** g^t_phi / g^t_t from the inverse of the (t, phi) block. */
const exact = (r, a) => {
  const two = q(2n);
  const tt = neg(add(q(1n), neg(div(two, r)))), tp = neg(div(mul(two, a), r)), pp = add(add(mul(r, r), mul(a, a)), div(mul(two, mul(a, a)), r));
  const det = add(mul(tt, pp), neg(mul(tp, tp)));
  return div(div(neg(tp), det), div(pp, det));
};

const rows = [];
let worst = 0;
for (const a of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) {
  const inner = innerCircle(a);
  // At rest, 2 is the horizon itself, where the metric cannot be inverted.
  for (const r of [...(a === 0 ? [] : [2]), ...CIRCLES, 12, 24, 100]) {
    const [ours, theirs] = [draggingRate(r, a), number(exact(from(r), from(a)))];
    if (a !== 0) worst = Math.max(worst, Math.abs(ours / theirs - 1));
    const [least, most] = allowedRates(r, a);
    rows.push({ a, r, omega: ours, exact: theirs, least, most, gas: r >= lastStableOrbit(a) ? orbitalRate(r, a) : null });
  }
  rows.push({ a, r: 'horizon', at: horizon(a), omega: draggingRate(horizon(a), a), hole: horizonRate(a), innerCircle: inner });
}
await server.close();
writeFileSync(new URL('results/dragging.json', import.meta.url), `${JSON.stringify({ unit: 'G = c = M = 1; rates per GM/c^3 of a distant clock', worstRelativeError: worst, rows }, null, 1)}\n`);
console.log('worst relative error', worst, rows.length, 'rows');
