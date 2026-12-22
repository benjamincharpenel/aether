/**
 * Static observer against zero-angular-momentum observer at the four distances: how far the same light
 * is seen from its place, how the shadow moves, how bright the sky is. Writes results/observers.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom, lookOf }, { shadowEdge }] = await Promise.all(['observer', 'shadow'].map(load));
const deg = 180 / Math.PI;
const PIXEL = 40 / deg / 1080;
const rows = [];
for (const distance of [2, 8, 23, 60]) for (const spin of [0.5, 0.9, 0.998]) for (const inclination of [30, 60, 89]) {
  const at = place(2 * distance, inclination / deg);
  const [still, carried] = ['static', 'zamo'].map((frame) => observe(frame, at, spin));
  const shifts = [];
  const ratios = [];
  // The field of AETHER, 16:9, 40 degrees high.
  for (let i = 0; i < 48; i++) for (let j = 0; j < 27; j++) {
    const look = { right: ((i + 0.5) / 24 - 1) * Math.tan(20 / deg) * (16 / 9), up: ((j + 0.5) / 13.5 - 1) * Math.tan(20 / deg), forward: 1 };
    const size = Math.hypot(look.right, look.up, 1);
    const photon = photonFrom(still, look);
    const other = lookOf(carried, photon);
    shifts.push(2 * Math.asin(Math.hypot(other.right - look.right / size, other.up - look.up / size, other.forward - 1 / size) / 2));
    // Local energy of the same photon for the other observer, from its own direction.
    ratios.push(photonFrom(carried, other).localEnergy / photon.localEnergy);
  }
  shifts.sort((a, b) => a - b);
  const edges = (o) => [0, Math.PI].map((angle) => shadowEdge(o, angle).opening * (angle ? -1 : 1));
  const [s, z] = [edges(still), edges(carried)];
  rows.push({
    distance, spin, inclination, beta: still.beta, shiftDeg: { median: shifts[shifts.length >> 1] * deg, max: shifts.at(-1) * deg }, shiftPixels1080: { median: shifts[shifts.length >> 1] / PIXEL, max: shifts.at(-1) / PIXEL },
    shadowDeg: { static: s.map((x) => x * deg), zamo: z.map((x) => x * deg) }, energyRatio: [Math.min(...ratios), Math.max(...ratios)],
  });
}
await server.close();
writeFileSync(new URL('results/observers.json', import.meta.url), JSON.stringify(rows, null, 1));
for (const r of rows.filter((x) => x.spin !== 0.9)) console.log(r.distance, r.spin, r.inclination, 'beta', r.beta.toFixed(5), 'écart', r.shiftDeg.median.toFixed(3), r.shiftDeg.max.toFixed(3), '° ; pixels', r.shiftPixels1080.max.toFixed(1), '; ombre', r.shadowDeg.static.map((x) => x.toFixed(2)).join('/'), 'zamo', r.shadowDeg.zamo.map((x) => x.toFixed(2)).join('/'), 'énergie', r.energyRatio.map((x) => x.toFixed(4)).join('-'));
