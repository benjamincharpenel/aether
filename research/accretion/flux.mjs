/**
 * The flux of the disk, four times: the full computation, the table read by the processor, the diagnostic shader of
 * phase C.1, and diskFlux() cut out of the shader of the application, in single precision. Writes results/flux.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [{ fluxShape, brightestRing }, { diskTable, readTable }] = await Promise.all(['core/physics/accretion/pageThorne', 'modules/singularity/rendering/diskTable'].map((p) => server.ssrLoadModule(`/src/${p}.ts`)));
await server.close();
const f32 = Math.fround;
const EDGES = [3, 3.0001, 3.003, 3.006, 3.05, 3.5, 4, 5, 6, 7.5, 9].map(f32);
const W = 1024;
const production = /float diskFlux\(float r\) \{[\s\S]*?\n\}/.exec(read('src/shaders/blackhole.frag.glsl'))[0];
const integrated = `#version 300 es
precision highp float; precision highp int;
uniform highp sampler2D uDiskTable, uRing; uniform float uRin, uDiskScale, uDiskSlack;
out vec4 outFlux;
${production}
void main() { float r = texelFetch(uRing, ivec2(gl_FragCoord.xy), 0).r; outFlux = vec4(r > uRin ? diskFlux(r) : 0.0, 0.0, 0.0, 1.0); }`;
const rows = EDGES.map((rin) => {
  const table = diskTable(0, 2 * rin);
  // Half of the rings against the edge, half over the disk, out to 28 r_s.
  const radii = Array.from({ length: W }, (_, i) => f32(i < W / 2 ? rin * (1 + 10 ** (-7 + (i * 5) / (W / 2))) : rin * 1.01 + ((i - W / 2) / (W / 2 - 1)) * (28 - rin * 1.01)));
  return { rin, table, radii };
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const seen = await page.evaluate(([sources, rows, W]) => {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl.getExtension('EXT_color_buffer_float');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, internal, format, w, data) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, 1, 0, format, gl.FLOAT, data); return t; };
  return sources.map((source, which) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, source]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); gl.useProgram(p);
    const at = (n) => gl.getUniformLocation(p, n);
    return rows.map((row) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (which === 0) { texture(0, gl.R32F, gl.RED, row.values.length, new Float32Array(row.values)); texture(1, gl.R32F, gl.RED, W, new Float32Array(row.radii)); gl.uniform1i(at('uDiskTable'), 0); gl.uniform1i(at('uRing'), 1); gl.uniform1f(at('uRin'), row.rin); gl.uniform1f(at('uDiskScale'), row.scale); gl.uniform1f(at('uDiskSlack'), row.slack); }
      else { const r3 = Math.sqrt(3); texture(0, gl.R32F, gl.RED, row.values.length, new Float32Array(row.values)); texture(1, gl.RGBA32F, gl.RGBA, W, new Float32Array(row.radii.flatMap((r) => [2 * r, 2 * row.rin, 0, row.scale]))); texture(2, gl.RGBA32F, gl.RGBA, W, new Float32Array(row.radii.flatMap(() => [row.slack, r3, 0, -r3]))); texture(3, gl.RGBA32F, gl.RGBA, W, new Float32Array(W * 4)); ['uTable', 'uRing', 'uRoots', 'uRow'].forEach((n, i) => { gl.uniform1i(at(n), i); }); }
      const f = gl.createFramebuffer(); const t = texture(4, gl.RGBA32F, gl.RGBA, W, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, W, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const out = new Float32Array(W * 4); gl.readPixels(0, 0, W, 1, gl.RGBA, gl.FLOAT, out);
      return Array.from({ length: W }, (_, i) => out[i * 4 + which]);
    });
  });
}, [[integrated, read('research/kerr/c/disk.glsl')], rows.map(({ rin, table, radii }) => ({ rin, radii, values: Array.from(table.values), scale: table.scale, slack: table.slack })), W]);
await browser.close();
const spread = (v) => { const s = v.toSorted((a, b) => a - b); const at = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return { n: s.length, median: at(0.5), p99: at(0.99), max: s.at(-1) }; };
const out = {};
const names = ['integrated shader', 'diagnostic shader', 'processor, table'];
names.forEach((name, which) => {
  const near = [], far = [], absolute = [], T = [];
  let [negative, notFinite] = [0, 0];
  rows.forEach(({ rin, table, radii }, k) => { const top = brightestRing(2 * rin, 0).shape; radii.forEach((r, i) => {
    if (!(r > rin)) return;
    const exact = fluxShape(2 * r, 2 * rin, 0) / top;
    const got = which === 2 ? readTable(table, 2 * r) : seen[which][k][i];
    if (!Number.isFinite(got)) notFinite++;
    if (got < 0) negative++;
    (r / rin - 1 < 0.01 ? near : far).push(Math.abs(got / exact - 1));
    absolute.push(Math.abs(got - exact));
    T.push(Math.abs(Math.max(got, 0) ** 0.25 - exact ** 0.25));
  }); });
  out[name] = { relativeNearEdge: spread(near), relativeBeyond: spread(far), absolute: spread(absolute), temperature: spread(T), negative, notFinite };
});
const direct = rows.flatMap(({ radii, rin }, k) => radii.map((r, i) => (r > rin ? Math.abs(seen[0][k][i] / seen[1][k][i] - 1) : 0)));
out['integrated against diagnostic'] = spread(direct);
writeFileSync(new URL('results/flux.json', import.meta.url), JSON.stringify({ edges: EDGES, rings: rows.length * W, ...out }, null, 1));
for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isInteger(x) ? Number(x.toPrecision(2)) : x)));
