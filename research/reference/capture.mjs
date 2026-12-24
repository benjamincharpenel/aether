/**
 * Reference pictures of the shader, and proof that nothing moved.
 *
 *   node research/reference/capture.mjs --check      the shader of today against reference.json: 19 of 19 to the byte
 *   node research/reference/capture.mjs --phase-a    the OLD disk, put back in the shader of today, against phase-a.json
 *   node research/reference/capture.mjs --write      writes the reference again: only when the founder has accepted
 *                                                    a change of the picture, and after keeping the former one
 *
 * phase-a.json and pictures-phase-a/: the picture up to version 0.2.4, kept as history. reference.json and pictures/:
 * the relativistic disk, accepted by the founder on 24 December 2026.
 *
 * The shader is read from src/, drawn with every uniform written down, into 32-bit floats, before
 * bloom, tone mapping and grain. The sky is a grid, so that lensing can be compared too: the baked
 * star field is tested in tests/e2e. Same machine, same browser: same bytes. Elsewhere, compare the
 * reduced pictures in reference.json with a tolerance.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { chromium } from 'playwright';
import { ingredients, PAGE } from '../kerr/gpu/scene.mjs';

const here = new URL('.', import.meta.url);
const former = process.argv.includes('--phase-a');
const check = former || process.argv.includes('--check');
if (!check && !process.argv.includes('--write')) throw new Error('use --check, --phase-a or --write');
const PRESETS = { low: [0.2, 72], high: [0.11, 150], ultra: [0.08, 220] };
const size = [640, 400];
const deg = (d) => (d * Math.PI) / 180;
const VIEWS = { face: [82, 23], arch: [78, 12], above: [56, 19], vertical: [24, 30], far: [72, 62], edge: [87.5, 34], below: [106, 21], close: [82, 8], nearest: [70, 2] };
const cases = [
  ...Object.keys(VIEWS).map((view) => ({ id: `view-${view}`, view })),
  { id: 'quality-low', view: 'face', quality: 'low' },
  { id: 'quality-ultra', view: 'face', quality: 'ultra' },
  { id: 'no-lensing', view: 'face', set: { uLensing: 0 } },
  { id: 'no-doppler', view: 'face', set: { uDoppler: 0 } },
  { id: 'no-redshift', view: 'face', set: { uRedshift: 0 } },
  { id: 'inner-6', view: 'face', set: { uRin: 6 } },
  { id: 'inner-9', view: 'face', set: { uRin: 9 } },
  { id: 'outer-28', view: 'above', set: { uRout: 28, uBound: 32.2 } },
  { id: 'hot', view: 'face', set: { uTemperature: 10000 } },
  { id: 'smooth', view: 'face', set: { uContrast: 0 } },
];

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
await page.addScriptTag({ content: readFileSync(new URL('../kerr/gpu/runner.js', here), 'utf8') + PAGE });
const data = await ingredients();
const { renderer } = await page.evaluate((d) => {
  const info = window.kerr.start();
  window.d = d;
  window.s = window.kerrScene(d);
  return info;
}, data);

/** Smallest valid PNG writer: 8-bit RGB. */
function png(width, height, rgb) {
  const crc = (buf) => { let c = ~0; for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (type, body) => {
    const head = Buffer.concat([Buffer.from(type), body]);
    const out = Buffer.alloc(body.length + 12);
    out.writeUInt32BE(body.length, 0); head.copy(out, 4); out.writeUInt32BE(crc(head), body.length + 8);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header.set([8, 2, 0, 0, 0], 8);
  const rows = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y++) rgb.copy(rows, y * (width * 3 + 1) + 1, y * width * 3, (y + 1) * width * 3);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const [w, h] = size;
const CELL = 20;
const results = [];
for (const c of cases) {
  const [polar, distance] = VIEWS[c.view];
  const [uRayStep, uMaxSteps] = PRESETS[c.quality ?? 'high'];
  const { base64, uniforms } = await page.evaluate(([polar, distance, more, size, former]) => {
    const k = window.kerr;
    const v = k.view(polar, distance, ...size);
    const values = { ...window.s.base, uGrid: 1, ...v, ...more };
    if (!former) {
      const { values: table, scale, slack } = window.d.tables[values.uRin];
      const gl = k.gl, t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, table.length, 1, 0, gl.RED, gl.FLOAT, new Float32Array(table));
      for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
      Object.assign(values, { uDiskTable: { t, kind: gl.TEXTURE_2D }, uDiskScale: scale, uDiskSlack: slack });
    }
    const to = k.target(...size);
    const name = former ? 'production' : 'relativistic';
    k.draw(k.program(name, window.d.shaders[name]), values, to);
    const bytes = new Uint8Array(k.read(to).buffer);
    let text = '';
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
    return { base64: btoa(text), uniforms: Object.fromEntries(Object.entries(values).filter(([, x]) => typeof x === 'number' || Array.isArray(x))) };
  }, [deg(polar), distance, { uRayStep, uMaxSteps, ...c.set }, size, former]);
  const raw = Buffer.from(base64, 'base64');
  const px = new Float32Array(raw.buffer, raw.byteOffset, w * h * 4);
  const reduced = [];
  for (let y = 0; y < h; y += CELL) for (let x = 0; x < w; x += CELL) for (let k = 0; k < 3; k++) {
    let sum = 0;
    for (let j = 0; j < CELL; j++) for (let i = 0; i < CELL; i++) sum += px[((y + j) * w + x + i) * 4 + k];
    reduced.push(Number((sum / CELL ** 2).toPrecision(5)));
  }
  for (const key of ['uRight', 'uUp', 'uForward', 'uHalf']) delete uniforms[key];
  results.push({
    id: c.id, sha256: createHash('sha256').update(raw).digest('hex'),
    camera: { azimuthRad: 0.55, polarDeg: polar, distanceRs: distance, verticalFovDeg: 40, looksAt: [0, 0, 0], up: '+y' },
    size, quality: c.quality ?? 'high', uniforms, reduced,
  });
  if (!check) {
    const rgb = Buffer.alloc(w * h * 3);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++) {
      const v = Math.max(0, px[((h - 1 - y) * w + x) * 4 + k]) * 0.9;
      const t = Math.min(1, (v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14));
      rgb[(y * w + x) * 3 + k] = Math.round(255 * (t <= 0.0031308 ? 12.92 * t : 1.055 * t ** (1 / 2.4) - 0.055));
    }
    mkdirSync(new URL('pictures/', here), { recursive: true });
    writeFileSync(new URL(`pictures/${c.id}.png`, here), png(w, h, rgb));
  }
}
await browser.close();

const file = new URL(former ? 'phase-a.json' : 'reference.json', here);
if (check) {
  const old = JSON.parse(readFileSync(file, 'utf8'));
  let worst = 0, same = 0;
  for (const r of results) {
    const o = old.cases.find((x) => x.id === r.id);
    if (o.sha256 === r.sha256) same++;
    const gap = Math.sqrt(r.reduced.reduce((s, v, i) => s + (v - o.reduced[i]) ** 2, 0) / r.reduced.length);
    worst = Math.max(worst, gap);
    if (gap > 2e-3) console.log(`DIFFERENT ${r.id}: rms ${gap.toExponential(2)}`);
  }
  console.log(`${same} of ${results.length} identical to the byte, worst rms on the reduced pictures ${worst.toExponential(2)}`);
  process.exitCode = worst > 2e-3 ? 1 : 0;
} else {
  const shader = createHash('sha256').update(readFileSync(new URL('../../src/shaders/blackhole.frag.glsl', here))).digest('hex');
  writeFileSync(file, JSON.stringify({ renderer, shaderSha256: shader, note: 'time uTime in r_s / c; noise baked by src/shaders/noise-bake.frag.glsl, which has no random seed', cell: CELL, cases: results }));
  console.log(renderer, results.length, 'pictures');
}
