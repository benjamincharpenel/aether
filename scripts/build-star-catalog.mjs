// Builds public/assets/stars.txt from the HYG v4.1 catalogue.
//
//   npm run data:stars                 downloads the catalogue
//   npm run data:stars -- path/to.csv  uses a local copy
//
// HYG Database v4.1, David Nash (astronexus), CC BY-SA 4.0.
// The generated file is a derivative of HYG and stays under CC BY-SA 4.0.
//
// Layout: base64 of little-endian Int16 records of 5 values per star, brightest first
//   x, y, z   unit vector, equatorial J2000, scaled by 32767
//   mag       apparent visual magnitude x 1000
//   ci        B-V colour index x 1000 (0.65, solar, when the catalogue has none)
import { readFile, writeFile } from 'node:fs/promises';

const URL_HYG =
  'https://raw.githubusercontent.com/astronexus/HYG-Database/main/hyg/CURRENT/hygdata_v41.csv';
const MAG_LIMIT = 8;
const OUT = new URL('../public/assets/stars.txt', import.meta.url);

const local = process.argv[2];
let csv;
if (local) csv = await readFile(local, 'utf8');
else {
  const res = await fetch(URL_HYG);
  if (!res.ok) throw new Error(`HYG download failed: HTTP ${res.status}`);
  csv = await res.text();
}

const [head, ...lines] = csv.split(/\r?\n/);
const cols = head.split(',').map((c) => c.replaceAll('"', ''));
const at = Object.fromEntries(['id', 'ra', 'dec', 'mag', 'ci'].map((k) => [k, cols.indexOf(k)]));

const stars = [];
let missingColour = 0;
for (const line of lines) {
  if (!line) continue;
  const f = line.split(','); // HYG never quotes a comma
  if (f.length !== cols.length) throw new Error(`Unexpected column count: ${line}`);
  if (f[at.id] === '0') continue; // the Sun
  const mag = Number(f[at.mag]);
  if (f[at.mag] === '' || mag > MAG_LIMIT) continue;
  const ra = (Number(f[at.ra]) * Math.PI) / 12; // hours to radians
  const dec = (Number(f[at.dec]) * Math.PI) / 180;
  if (f[at.ci] === '') missingColour++;
  const ci = f[at.ci] === '' ? 0.65 : Number(f[at.ci]);
  stars.push([Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec), mag, ci]);
}
stars.sort((a, b) => a[3] - b[3]);

const out = Buffer.alloc(stars.length * 10);
stars.forEach(([x, y, z, mag, ci], i) => {
  [x * 32767, y * 32767, z * 32767, mag * 1000, ci * 1000].forEach((v, k) =>
    out.writeInt16LE(Math.round(v), i * 10 + k * 2),
  );
});
await writeFile(OUT, out.toString('base64'));
console.log(`${stars.length} stars to magnitude ${MAG_LIMIT}, ${missingColour} without B-V, ${out.length} bytes`);
