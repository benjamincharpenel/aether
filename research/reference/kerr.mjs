/**
 * Reference pictures of the engine that knows rotation, next to the 19 of the first engine, which stay.
 *
 *   node research/reference/kerr.mjs --check     the engine of today against kerr.json, to the byte
 *   node research/reference/kerr.mjs --write     writes it again: only when a change of the picture has been accepted
 *
 * Drawn by the classes of the application (research/accretion/compare.html, build it first), light before halo and tones.
 * Same machine, same browser: same bytes. Elsewhere, compare the mean light with a tolerance.
 * Status: accepted by the founder on 25 December 2026, next to the 19 historical ones. They change only with a new
 * agreement, and after a comparison of before and after.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { open, VIEWS } from '../kerr/d3/open.mjs';

const here = new URL('.', import.meta.url);
const check = process.argv.includes('--check');
if (!check && !process.argv.includes('--write')) throw new Error('use --check or --write');
const { face } = VIEWS;
const cases = [
  ...[-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map((spin) => ({ id: `spin-${spin}`, ...face, spin })),
  ...Object.entries(VIEWS).filter(([v]) => v !== 'face').flatMap(([v, at]) => [0, 0.9].map((spin) => ({ id: `${v}-${spin}`, ...at, spin }))),
  ...['low', 'medium', 'ultra'].map((quality) => ({ id: `quality-${quality}`, ...face, spin: 0.9, quality })),
  ...['camera', 'aether'].map((brightness) => ({ id: `light-${brightness}`, ...face, spin: 0.9, look: { brightness } })),
  ...['lensing', 'doppler', 'redshift'].flatMap((effect) => [0, 0.9].map((spin) => ({ id: `no-${effect}-${spin}`, ...face, spin, doppler: effect !== 'doppler', redshift: effect !== 'redshift', params: { lensing: effect !== 'lensing' } }))),
  { id: 'edge-3-0.9', ...face, spin: 0.9, edge: 3 },
  { id: 'guides-0', ...VIEWS.haut, spin: 0, params: { guides: true } },
  { id: 'guides-0.9', ...VIEWS.haut, spin: 0.9, params: { guides: true } },
];
const { page, close } = await open();
const found = {};
if (!check) mkdirSync(new URL('pictures-kerr/', here), { recursive: true });
for (const { id, ...options } of cases) {
  const { base64, mean, unknown, url } = await page.evaluate((o) => {
    const { stage, canvas, tally } = window.compare;
    const all = { inner: 3, quality: 'high', width: 640, height: 400, profile: 'kerr', ...o };
    stage.draw(all);
    const l = stage.light();
    const url = canvas.toDataURL('image/jpeg', 0.85);
    let text = '';
    const bytes = new Uint8Array(l.buffer);
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return { base64: btoa(text), mean: l.reduce((a, b) => a + b, 0) / l.length, unknown: tally(stage.report(all)).unknown, url };
  }, options);
  found[id] = { sha256: createHash('sha256').update(Buffer.from(base64, 'base64')).digest('hex'), mean, unknown };
  if (!check) writeFileSync(new URL(`pictures-kerr/${id}.jpg`, here), Buffer.from(url.split(',')[1], 'base64'));
}
await close();
const file = new URL('kerr.json', here);
if (check) {
  const wanted = JSON.parse(readFileSync(file, 'utf8'));
  const moved = Object.keys(wanted).filter((id) => found[id]?.sha256 !== wanted[id].sha256);
  for (const id of moved) console.log(`  MOVED  ${id}: mean light ${wanted[id].mean} then ${found[id]?.mean}`);
  console.log(`${Object.keys(wanted).length - moved.length} of ${Object.keys(wanted).length} identical`);
  process.exit(moved.length ? 1 : 0);
}
writeFileSync(file, `${JSON.stringify(found, null, 1)}\n`);
console.log(`${cases.length} written, without an answer: ${Object.values(found).reduce((a, r) => a + r.unknown, 0)}`);
