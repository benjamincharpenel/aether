/** Curves for the figures, from the code of the application. Writes results/curves.json. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(path === 'newton' ? '/tests/unit/newtonianDisk.ts' : `/src/${path}.ts`);
const [today, { thinDisk, fluxAt, effectiveTemperature, hottestRing }, { fluxShape }, { bindingEfficiency, lastStableOrbit }] = await Promise.all(['newton', 'core/physics/accretion/disk', 'core/physics/accretion/pageThorne', 'core/physics/kerrOrbits'].map(load));
await server.close();
const mass = 4.3e6;
const eddington = 0.1;
const NEWTON = 3 / (8 * Math.PI);
const radii = (inner, far, n = 400) => Array.from({ length: n }, (_, i) => inner * (far / inner) ** ((i / (n - 1)) ** 1.5));
const temperature = (settings, far = 60) => { const d = thinDisk({ mass, eddington, ...settings }); return { inner: d.inner, rows: radii(d.inner, far).map((r) => [r, effectiveTemperature(fluxAt(d, r))]), top: hottestRing(d) }; };
const e17 = Array.from({ length: 61 }, (_, i) => 3 + i / 10).map((rs) => {
  const d = thinDisk({ mass, eddington, spin: 0, inner: 2 * rs });
  const shown = today.diskPeakTemperature(mass, eddington, rs) / hottestRing(d).temperature;
  const eta = bindingEfficiency(2 * rs, 0);
  return [rs, shown, shown * (bindingEfficiency(6, 0) / eta) ** 0.25, shown * (bindingEfficiency(6, 0) * 4 * rs) ** 0.25];
});
const out = {
  flux: radii(6, 600).map((r) => [r, fluxShape(r, 6, 0) / NEWTON, (1 - Math.sqrt(6 / r)) / r ** 3]),
  today: radii(6, 60).map((r) => [r, today.diskPeakTemperature(mass, eddington, 3) * today.temperatureProfile(r, 6)]),
  spins: Object.fromEntries([-0.998, 0, 0.5, 0.9, 0.998].map((a) => [a, temperature({ spin: a }, 100)])),
  edges: Object.fromEntries([3, 4, 6, 9].map((rs) => [rs, radii(2 * rs, 60).map((r) => [r, fluxShape(r, 2 * rs, 0) / NEWTON])])),
  efficiency: Array.from({ length: 400 }, (_, i) => -0.998 + (1.996 * i) / 399).map((a) => [a, bindingEfficiency(lastStableOrbit(a), a)]),
  e17,
};
writeFileSync(new URL('results/curves.json', import.meta.url), JSON.stringify(out, (_, v) => (typeof v === 'number' ? Number(v.toPrecision(6)) : v)));
