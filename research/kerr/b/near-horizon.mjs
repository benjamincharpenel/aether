/**
 * Gap E-22: how close to the horizon `shadowEdge` can be trusted. Observers in the plane, right and left edges, in the
 * principal frame, against equation 48 of Perlick & Tsupko (2022); without rotation this is the formula of Synge.
 * The distance to the horizon enters the reference by itself, not as a difference. Writes results/near-horizon.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(name === 'orbits' ? '/src/core/physics/kerrOrbits.ts' : `/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom, principalObserver }, { shadowEdge, verdict }, { horizon }, { photonOrbits }] = await Promise.all(['observer', 'shadow', 'metric', 'orbits'].map(load));
await server.close();

const rows = [];
for (const a of [0, 0.5, -0.5, 0.9, -0.9, 0.998, -0.998]) for (let k = 2; k <= 15; k += 0.5) {
  const plus = horizon(a);
  const r = plus * (1 + 10 ** -k);
  const above = r - plus; // exact, both being close
  const deltaO = above * (above + 2 * Math.sqrt(1 - a * a));
  if (!(above > 0)) continue;
  const o = principalObserver(place(r, Math.PI / 2), a);
  const expected = (a === 0 ? [3, 3] : photonOrbits(a)).map((p) => Math.asin(Math.min(1, (2 * p * Math.sqrt(p * p - 2 * p + a * a) * Math.sqrt(deltaO)) / (r * r * (p - 1) + p ** 3 - 3 * p * p + 2 * p * a * a))));
  for (const angle of [0, Math.PI]) {
    const edge = shadowEdge(o, angle);
    const got = Math.PI - edge.opening;
    rows.push({ spin: a, epsilon: 10 ** -k, error: Math.min(...expected.map((e) => Math.abs(got / e - 1))), expected, got, undecided: verdict(photonFrom(o, edge.look), a).fate === 'undecided' });
  }
}
const limit = (bound) => Object.fromEntries([...new Set(rows.map((x) => x.spin))].map((a) => [a, Math.max(...rows.filter((x) => x.spin === a && x.error > bound).map((x) => x.epsilon), 0)]));
const zamo = [1e-12, 1e-13, 1e-14, 1e-15].map((e) => { const r = 2 * (1 + e); return { epsilon: e, synge: Math.asin((Math.sqrt(27 * ((r - 2) / r)) / r)), got: Math.PI - shadowEdge(observe('zamo', place(r, 1), 0), 0).opening }; });
// Where AETHER looks from: 2 r_s and beyond.
let [worst, size, n] = [0, 0, 0];
for (const a of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) for (const r of [4, 16, 46, 120]) for (const theta of [0.01, 0.4, 0.8, 1.2, 1.5707963267948966]) for (let i = 0; i < 45; i++) for (const frame of ['static', 'zamo']) {
  const o = observe(frame, place(r, theta), a);
  const { look } = shadowEdge(o, (i / 45) * 2 * Math.PI);
  worst = Math.max(worst, verdict(photonFrom(o, look), a).margin);
  size = Math.max(size, Math.abs(Math.hypot(look.right, look.up, look.forward) - 1));
  n++;
}
const out = { review: zamo, firstEpsilonWithErrorAbove: { '1e-6': limit(1e-6), '1e-3': limit(1e-3), '1e-1': limit(1e-1) }, aether: { directions: n, worstMargin: worst, worstLength: size }, rows };
writeFileSync(new URL('results/near-horizon.json', import.meta.url), JSON.stringify(out));
console.log(JSON.stringify({ ...out, rows: rows.length }, null, 1));
console.log([2, 4, 6, 8, 10, 11, 12, 13, 14].map((k) => `${k}: ${Math.max(...rows.filter((x) => Math.abs(Math.log10(x.epsilon) + k) < 0.01).map((x) => x.error)).toExponential(1)}`).join(' | '));
