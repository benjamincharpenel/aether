/** The laws of the three treatments, for the figures: flux of the disk with the radius, computed and compressed, and stops of the camera. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [{ diskTable, readTable }, { compressionFor, stopsFor }] = await Promise.all(['diskTable', 'brightness'].map((f) => server.ssrLoadModule(`/src/modules/singularity/rendering/${f}.ts`)));
await server.close();
const radii = Array.from({ length: 200 }, (_, i) => 0.6 * 25 ** (i / 199));
const disks = [-0.9, 0, 0.5, 0.9, 0.998].map((spin) => { const t = diskTable(spin); const k = compressionFor(t); return { spin, compression: k, at10: [readTable(t, 20), readTable(t, 20) ** k], flux: radii.map((r) => readTable(t, 2 * r)) }; });
const light = Array.from({ length: 60 }, (_, i) => 1e-3 * 1e3 ** (i / 59));
writeFileSync(new URL('results/curves.json', import.meta.url), JSON.stringify({ radii, disks, light, stops: light.map(stopsFor) }));
for (const d of disks) console.log(d.spin, 'exposant', d.compression.toFixed(3), 'éclat à 10 r_s', d.at10.map((x) => x.toPrecision(3)).join(' puis '));
