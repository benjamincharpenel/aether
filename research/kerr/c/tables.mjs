/**
 * How to hand the profile of the disk to a shader. Seven ways, same number of values, linear interpolation between
 * values rounded to single precision; the rest in double precision, to see the table and nothing else.
 * Criterion, fixed before measuring: relative error of the flux under 1e-3 everywhere, edge included.
 * Writes results/tables.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/modules/singularity/physics/${path}.ts`);
const [{ fluxShape, release, brightestRing }, { lastStableOrbit }] = await Promise.all(['accretion/pageThorne', 'kerr/orbits'].map(load));
await server.close();

const FAR = 60; // GM/c^2: beyond the widest disk of the application, 28 r_s
const cases = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].flatMap((a) => {
  const last = lastStableOrbit(a);
  return [...new Set([last, last * 1.0001, last * 1.001, last * 1.01, last * 1.05, last * 1.2, 6, 12, 18])].filter((r) => r >= last).map((inner) => ({ a, inner, last, top: brightestRing(inner, a).shape }));
});
const NEWTON = 3 / (8 * Math.PI);
/** `put`: position of a value to radius; `find`: the reverse; `store` and `read`: what is written, and flux / maximum from it. */
const temperature = { store: (c, r) => (fluxShape(r, c.inner, c.a) / c.top) ** 0.25, read: (c, r, v) => v ** 4 };
const xi = { put: (c, s) => c.inner / Math.max(s, 1e-9) ** 2, find: (c, r) => Math.sqrt(c.inner / r) };
const lean = (c, x) => (1 + x) / 2 - Math.sqrt(c.last / c.inner) * x;
const roomOf = (c, x) => { const z = x / Math.sqrt(c.inner); return 1 - 3 * z * z + 2 * c.a * z ** 3; };
const ratio = (c, r) => { const { mean, room } = release(r, c.inner, c.a); return (mean * r ** 1.5) / room; };
const outer = (c, x) => (NEWTON / c.top) * (x ** 6 * (1 - x)) / c.inner ** 3;
const WAYS = {
  'temperature, even in r': { put: (c, s) => c.inner + s * (FAR - c.inner), find: (c, r) => (r - c.inner) / (FAR - c.inner), ...temperature },
  'temperature, even in log r': { put: (c, s) => c.inner * (FAR / c.inner) ** s, find: (c, r) => Math.log(r / c.inner) / Math.log(FAR / c.inner), ...temperature },
  'temperature, crowded at the edge': { put: (c, s) => c.inner + s * s * (FAR - c.inner), find: (c, r) => Math.sqrt((r - c.inner) / (FAR - c.inner)), ...temperature },
  'temperature, even in xi': { ...xi, ...temperature },
  'ratio to Newton, even in xi': { ...xi, store: ratio, read: (c, r, v) => { const x = xi.find(c, r); return outer(c, x) * v; } },
  'ratio less its zero, even in xi': { ...xi, store: (c, r) => { const x = xi.find(c, r); return ratio(c, Math.max(r, c.inner * (1 + 1e-9))) / (r === c.inner ? lean(c, 1 - 5e-10) : lean(c, x)); }, read: (c, r, v) => { const x = xi.find(c, r); return outer(c, x) * v * lean(c, x); } },
  'smooth part only, even in xi': { ...xi, store: (c, r) => { const x = xi.find(c, r); const at = Math.max(r, c.inner * (1 + 1e-9)); return release(at, c.inner, c.a).mean / lean(c, r === c.inner ? 1 - 5e-10 : x); }, read: (c, r, v) => { const x = xi.find(c, r); return (outer(c, x) * v * lean(c, x)) / roomOf(c, x); } },
};
const radii = (c) => [...Array.from({ length: 400 }, (_, i) => c.inner * (1 + 10 ** (-6 + (i * 6) / 400))), ...Array.from({ length: 1600 }, (_, i) => c.inner + ((i + 0.5) / 1600) * (FAR - c.inner))].filter((r) => r > c.inner && r < FAR);
const out = [];
for (const [name, way] of Object.entries(WAYS)) for (const n of [32, 64, 128, 256, 512]) {
  let [worst, worstT, where] = [0, 0, null];
  const all = [];
  for (const c of cases) {
    const values = Float32Array.from({ length: n }, (_, i) => way.store(c, way.put(c, i / (n - 1))));
    for (const r of radii(c)) {
      const s = way.find(c, r) * (n - 1);
      const i = Math.min(n - 2, Math.floor(s));
      const got = way.read(c, r, values[i] + (s - i) * (values[i + 1] - values[i]));
      const exact = fluxShape(r, c.inner, c.a) / c.top;
      const e = Math.abs(got / exact - 1);
      all.push(e);
      worstT = Math.max(worstT, Math.abs(got ** 0.25 - exact ** 0.25));
      if (e > worst) [worst, where] = [e, { spin: c.a, inner: c.inner, overEdge: r / c.inner - 1 }];
    }
  }
  all.sort((x, y) => x - y);
  const at = (p) => all[Math.min(all.length - 1, Math.floor(p * all.length))];
  out.push({ way: name, values: n, samples: all.length, flux: { median: at(0.5), p99: at(0.99), max: worst }, temperatureMax: worstT, where });
}
writeFileSync(new URL('results/tables.json', import.meta.url), JSON.stringify({ criterion: 1e-3, cases: cases.length, far: FAR, ways: out }, null, 1));
console.table(out.map((o) => ({ way: o.way, n: o.values, 'flux p50': o.flux.median.toExponential(1), 'flux p99': o.flux.p99.toExponential(1), 'flux max': o.flux.max.toExponential(1), 'T max': o.temperatureMax.toExponential(1), a: o.where?.spin, inner: o.where?.inner.toFixed(2), edge: o.where?.overEdge.toExponential(1) })));
