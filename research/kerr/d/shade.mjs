/** Runs the light paths of the application on a list of rays, one draw per observer, as the application would. */
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const root = new URL('../../../', import.meta.url);
const read = (f) => readFileSync(new URL(f, root), 'utf8');
export const VALIDATE = read('research/kerr/d/validate.glsl').replace('//@rays', () => read('src/shaders/kerr-rays.glsl')).replace('//@gas', () => read('src/shaders/kerr-gas.glsl'));

/** @param views what kerrView() returns for each observer, with `rays`, the lines of sight, and any uniform to add */
export async function draw(views, { steps, budget = 4000, source = VALIDATE, uniforms = {} }) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => { throw e; });
    return await page.evaluate(([source, views, steps, budget, uniforms]) => {
      const gl = document.createElement('canvas').getContext('webgl2');
      gl.getExtension('EXT_color_buffer_float');
      const p = gl.createProgram();
      for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { vec2 q = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(q * 2.0 - 1.0, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, source]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, text); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      gl.useProgram(p);
      const width = Math.max(...views.map((v) => v.rays.length));
      const make = (unit, data) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, 1, 0, gl.RGBA, gl.FLOAT, data);
        return t;
      };
      const looks = make(0, null);
      const N = 5;
      gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
      for (let k = 0; k < N; k++) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, make(1 + k, null), 0);
      gl.drawBuffers(Array.from({ length: N }, (_, k) => gl.COLOR_ATTACHMENT0 + k));
      const set = (name, v) => {
        const at = gl.getUniformLocation(p, name);
        if (at === null) return;
        if (typeof v === 'number') gl.uniform1f(at, v);
        else gl[`uniform${v.length}f`](at, ...v);
      };
      gl.uniform1i(gl.getUniformLocation(p, 'uLook'), 0);
      gl.uniform1i(gl.getUniformLocation(p, 'uBudget'), budget);
      for (const [k, v] of Object.entries(uniforms)) set(k, v);
      gl.viewport(0, 0, width, 1);
      return steps.map((step) => {
        set('uStep', step);
        const out = Array.from({ length: N }, () => []);
        for (const { rays, ...view } of views) {
          const data = new Float32Array(width * 4);
          rays.forEach((r, i) => data.set(r, i * 4));
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, looks);
          gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, 1, gl.RGBA, gl.FLOAT, data);
          for (const [k, v] of Object.entries(view)) set(k, v);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
          for (let k = 0; k < N; k++) {
            const got = new Float32Array(width * 4);
            gl.readBuffer(gl.COLOR_ATTACHMENT0 + k);
            gl.readPixels(0, 0, width, 1, gl.RGBA, gl.FLOAT, got);
            for (let i = 0; i < rays.length * 4; i++) out[k].push(got[i]);
          }
        }
        return out;
      });
    }, [source, views, steps, budget, uniforms]);
  } finally {
    await browser.close();
  }
}

/** Same call as ../b/shade.mjs: a flat list of rays, consecutive ones of the same observer being drawn together. */
export async function shadeRays(list, { observe, place, kerrView }, { steps, until, stop, budget }) {
  const views = [];
  let last = '';
  for (const q of list) {
    const key = [q.spin, q.r, q.theta, q.frame].join(' ');
    if (key !== last) views.push({ ...kerrView(observe(q.frame, place(q.r, q.theta), q.spin), { until, stop }), rays: [] });
    last = key;
    views.at(-1).rays.push(q.look);
  }
  return draw(views, { steps, budget });
}
