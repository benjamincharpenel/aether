/**
 * The TypeScript against gold.py, in double precision; then the closed form and the table in single precision, in a
 * real shader (software rendering). Writes results/compare.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/${path}.ts`);
const [{ fluxShape, brightestRing }, { lastStableOrbit, bindingEfficiency }, { diskTable, readTable }] = await Promise.all(['core/physics/accretion/pageThorne', 'core/physics/kerrOrbits', 'modules/singularity/rendering/diskTable'].map(load));
await server.close();
const { disks } = JSON.parse(readFileSync(new URL('tests/unit/fixtures/accretion-gold.json', root), 'utf8'));
const spread = (list) => { const v = list.filter(Number.isFinite).sort((a, b) => a - b); const at = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))]; return { n: v.length, notFinite: list.length - v.length, median: at(0.5), p95: at(0.95), p99: at(0.99), max: v.at(-1) }; };

const roots = (a) => { const t = Math.acos(a); return [2 * Math.cos((t - Math.PI) / 3), 2 * Math.cos((t + Math.PI) / 3), -2 * Math.cos(t / 3)]; };
function closed(r, inner, a) {
  const [x, x0, R] = [Math.sqrt(r), Math.sqrt(inner), roots(a)];
  let w = x - x0 - 1.5 * a * Math.log(x / x0);
  R.forEach((p, i) => { const [q, s] = R.filter((_, k) => k !== i); if (Math.abs(p) > 1e-12) w -= ((3 * (p - a) ** 2) / (p * (p - q) * (p - s))) * Math.log((x - p) / (x0 - p)); });
  return ((3 / (8 * Math.PI)) * w) / (r * r * (x ** 3 - 3 * x + 2 * a));
}

const rows = [];
for (const d of disks) {
  const inner = d.atLastStable ? lastStableOrbit(d.spin) : d.inner;
  for (const [r, f] of d.flux) rows.push({ spin: d.spin, last: d.atLastStable, step: r / d.inner - 1, ours: Math.abs(fluxShape(r, inner, d.spin) / f - 1), closed: Math.abs(closed(r, inner, d.spin) / f - 1) });
}
const BANDS = [[0, 1e-6], [1e-6, 1e-4], [1e-4, 5e-2], [5e-2, 1e9]];
const byDistance = BANDS.map(([lo, hi]) => { const q = rows.filter((x) => x.step >= lo && x.step < hi); return { from: lo, to: hi, ours: spread(q.map((x) => x.ours)), closed: spread(q.map((x) => x.closed)) }; });
const orbits = disks.map((d) => ({ efficiency: Math.abs(bindingEfficiency(d.atLastStable ? lastStableOrbit(d.spin) : d.inner, d.spin) / d.efficiency - 1), last: Math.abs(lastStableOrbit(d.spin) / d.lastStable - 1) }));

// Single precision, in a shader. Radii are rounded first: the question is the arithmetic, not the entry.
const f32 = Math.fround;
const list = disks.filter((d) => Math.abs(d.spin) !== 1e-6).map((d) => ({ a: f32(d.spin), inner: f32(Math.max(d.atLastStable ? lastStableOrbit(d.spin) : d.inner, lastStableOrbit(d.spin))) })).map((d) => ({ ...d, inner: d.inner < lastStableOrbit(d.a) ? f32(d.inner * (1 + 1.2e-7)) : d.inner }));
const tables = list.map((d) => diskTable(d.a, d.inner));
const pixels = list.flatMap((d, row) => Array.from({ length: 128 }, (_, i) => ({ ...d, row, r: f32(i < 64 ? d.inner * (1 + 10 ** (-6.5 + (i * 6.5) / 64)) : d.inner + ((i - 63) / 65) * (60 - d.inner)) })));
const [w, h] = [128, list.length];
const pack = (f) => pixels.flatMap(f);
const input = [pack((p) => [p.r, p.inner, p.a, tables[p.row].scale]), pack((p) => [tables[p.row].slack, ...roots(p.a)]), pack((p) => [p.row, 0, 0, 0])];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const seen = await page.evaluate(([source, w, h, input, table, size]) => {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl.getExtension('EXT_color_buffer_float');
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, source]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, internal, format, w, h, data) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.FLOAT, data);
    return t;
  };
  input.forEach((data, i) => { texture(i, gl.RGBA32F, gl.RGBA, w, h, new Float32Array(data)); });
  const t = [];
  for (const type of ['R32F', 'R16F']) {
    texture(3, gl[type], gl.RED, size, h, new Float32Array(table));
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture(4, gl.RGBA32F, gl.RGBA, w, h, null), 0);
    gl.viewport(0, 0, w, h);
    ['uRing', 'uRoots', 'uRow', 'uTable'].forEach((n, i) => { gl.uniform1i(gl.getUniformLocation(p, n), i); });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const out = new Float32Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, out);
    t.push(Array.from(out));
  }
  return t;
}, [readFileSync(new URL('disk.glsl', import.meta.url), 'utf8'), w, h, input, tables.flatMap((t) => Array.from(t.values)), tables[0].values.length]);
await browser.close();
const exact = pixels.map((p) => fluxShape(p.r, p.inner, p.a) / brightestRing(p.inner, p.a).shape);
const single = (k, image) => {
  const q = pixels.map((p, i) => ({ got: seen[image][i * 4 + k], exact: exact[i], step: p.r / p.inner - 1 })).filter((x) => x.exact > 0);
  const e = (x) => Math.abs(x.got / x.exact - 1);
  return { all: spread(q.map(e)), nearEdge: spread(q.filter((x) => x.step < 1e-2).map(e)), beyond: spread(q.filter((x) => x.step >= 1e-2).map(e)), negative: q.filter((x) => x.got < 0).length, temperature: spread(q.map((x) => Math.abs(Math.max(x.got, 0) ** 0.25 - x.exact ** 0.25))) };
};
// The table read in double precision, and the time it takes.
const dense = pixels.map((p, i) => Math.abs(readTable(tables[p.row], p.r) / exact[i] - 1)).filter((_, i) => exact[i] > 0);
const times = Array.from({ length: 60 }, (_, i) => { const t = performance.now(); diskTable((i % 20) / 21, undefined); return performance.now() - t; }).slice(10).sort((a, b) => a - b);
const out = { disks: disks.length, values: rows.length, all: { ours: spread(rows.map((r) => r.ours)), closed: spread(rows.map((r) => r.closed)) }, byDistance, efficiency: spread(orbits.map((o) => o.efficiency)), lastStable: spread(orbits.map((o) => o.last)), single: { rings: pixels.length, disks: list.length, closedForm: single(0, 0), table32: single(1, 0), table16: single(1, 1) }, tableDouble: spread(dense), tableMs: { median: times[25], max: times.at(-1) } };
writeFileSync(new URL('results/single.json', import.meta.url), JSON.stringify(pixels.map((p, i) => [p.r / p.inner - 1, seen[0][i * 4] / exact[i] - 1, seen[0][i * 4 + 1] / exact[i] - 1]).filter((q, i) => i % 3 === 0 && q.every(Number.isFinite)).map((q) => q.map((x) => Number(x.toPrecision(3))))));
writeFileSync(new URL('results/compare.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
