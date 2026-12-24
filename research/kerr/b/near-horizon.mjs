/**
 * Gap E-22: `shadowEdge` against edges.py, from 120 M down to 1e-80 horizon radii above the horizon, and against the
 * formula of Synge. Writes results/near-horizon.json. The fault and its measure before the correction are kept in
 * results/near-horizon-before.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, placeAbove, photonFrom }, { shadowEdge, verdict }, { horizon }] = await Promise.all(['observer', 'shadow', 'metric'].map(load));
await server.close();

const { rows } = JSON.parse(readFileSync(new URL('results/edges.json', import.meta.url)));
const groups = {};
let missed = [];
for (const [a, t, g, given, value, frame, opening, sky] of rows) {
  const theta = t === 'plane' ? Math.PI / 2 : t;
  const at = given === 'above' ? placeAbove(value, a, theta) : place(value, theta);
  const edge = shadowEdge(observe(frame, at, a), g === 'pi' ? Math.PI : g);
  const [o, s] = [Number(opening), Number(sky)];
  const holds = edge.openingBetween[0] <= o && o <= edge.openingBetween[1] && edge.skyBetween[0] <= s && s <= edge.skyBetween[1];
  if (!holds) missed.push({ a, t, g, given, value, frame, opening, sky, edge });
  const height = given === 'above' ? value / horizon(a) : value / horizon(a) - 1;
  const key = `${given} ${height > 0.05 ? 'far' : height.toExponential(0)}`;
  const e = (groups[key] ??= { edges: 0, located: 0, holds: 0, worst: 0, width: 0 });
  e.edges++;
  e.holds += holds;
  e.width = Math.max(e.width, (edge.skyBetween[1] - edge.skyBetween[0]) / s);
  if (edge.status === 'located') {
    e.located++;
    e.worst = Math.max(e.worst, Math.abs(edge.sky / s - 1), Math.abs(edge.opening / o - 1));
  }
}
const synge = [1e-12, 1e-13, 1e-14, 1e-15].map((e) => {
  const r = 2 * (1 + e);
  const edge = shadowEdge(observe('zamo', place(r, 1), 0), 0);
  return { epsilon: e, synge: Math.asin(Math.sqrt((27 * (r - 2)) / r) / r), status: edge.status, sky: edge.sky };
});
// Where AETHER looks from: 2 r_s and beyond.
let [worst, size, n, wide] = [0, 0, 0, 0];
for (const a of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) for (const r of [4, 16, 46, 120]) for (const theta of [0.01, 0.4, 0.8, 1.2, 1.5707963267948966]) for (let i = 0; i < 45; i++) for (const frame of ['static', 'zamo']) {
  const o = observe(frame, place(r, theta), a);
  const edge = shadowEdge(o, (i / 45) * 2 * Math.PI);
  if (edge.status !== 'located') throw new Error('undetermined where AETHER looks from');
  wide = Math.max(wide, (edge.openingBetween[1] - edge.openingBetween[0]) / edge.opening);
  worst = Math.max(worst, verdict(photonFrom(o, edge.look), a).margin);
  size = Math.max(size, Math.abs(Math.hypot(edge.look.right, edge.look.up, edge.look.forward) - 1));
  n++;
}
const out = { edges: rows.length, truthOutsideTheBounds: missed.length, groups, synge, aether: { directions: n, worstMargin: worst, worstLength: size, widestBracket: wide } };
writeFileSync(new URL('results/near-horizon.json', import.meta.url), JSON.stringify(out, null, 1));
console.table(groups);
console.log(JSON.stringify({ ...out, groups: undefined }, null, 1));
console.log(missed.slice(0, 6).map((m) => JSON.stringify(m)).join('\n'));
