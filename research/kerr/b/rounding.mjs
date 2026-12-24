/** Writes what `verdict` compares, in double precision, for rounding.py. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom, canStandStill }, { barrier }, { horizon }] = await Promise.all(['observer', 'shadow', 'metric'].map(load));
await server.close();
let seed = 7;
const random = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
const rows = [];
while (rows.length < 12000) {
  const spin = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998][Math.floor(random() * 7)];
  const inner = horizon(spin);
  const r = inner * (1 + 10 ** (random() * 4 - 2));
  const theta = random() < 0.2 ? Math.PI / 2 : random() * Math.PI;
  const at = place(r, theta);
  const frame = random() < 0.5 && canStandStill(at, spin) ? 'static' : 'zamo';
  const angle = random() * 2 * Math.PI;
  // A third of the rays start tangentially, or almost.
  const forward = random() < 0.33 ? (random() < 0.5 ? 0 : 10 ** (-12 * random()) * (random() < 0.5 ? -1 : 1)) : random() * 2 - 1;
  const across = Math.sqrt(1 - Math.min(1, forward * forward));
  const look = { right: across * Math.cos(angle), up: across * Math.sin(angle), forward };
  let photon;
  try { photon = photonFrom(observe(frame, at, spin), look); } catch { continue; }
  const b = barrier(photon, spin);
  if (!b) continue;
  const d = photon.w - b.w;
  const q = spin * spin * photon.eta;
  const S = b.curvature + d * (2 * ((photon.lambda - spin) ** 2 + photon.eta) - q * (4 * b.w + d));
  rows.push([spin, r, theta, frame === 'static' ? 0 : 1, look.right, look.up, look.forward, photon.w, photon.dw, b.w, S, 1 / (1 - photon.w * (2 - spin * spin * photon.w)) + photon.localEnergy].map((x) => (Object.is(x, -0) ? 0 : x)));
}
writeFileSync(new URL('results/rounding-input.json', import.meta.url), JSON.stringify(rows));
console.log(rows.length, 'rays');
