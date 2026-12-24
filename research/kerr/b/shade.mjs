import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

export const DIAGNOSTIC = readFileSync(new URL('diagnostic.glsl', import.meta.url), 'utf8');
export const CODES = ['escaped', 'captured', 'unresolved', 'not finite', 'invalid'];

/**
 * Runs the diagnostic shader on a list of rays, one per pixel. Returns, for each step size, the three images
 * described in diagnostic.glsl.
 */
export async function shade(source, rays, { steps, until = 0, stop = 0, maxSteps = 4000 }) {
  const [w, h] = [Math.min(256, rays.length), Math.ceil(rays.length / 256)];
  const places = new Float32Array(w * h * 4);
  const looks = new Float32Array(w * h * 4);
  rays.forEach(({ spin, r, theta, frame, look }, i) => {
    const cos = Math.cos(theta);
    places.set([spin, r, Math.abs(cos) < 1e-12 ? 0 : cos, Math.sin(theta)], i * 4);
    looks.set([...look, frame === 'zamo' ? 1 : 0], i * 4);
  });
  for (let i = rays.length; i < w * h; i++) { places.set([0, 46, 0, 1], i * 4); looks.set([0, 1, 0, 0], i * 4); }
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage();
  const found = await page.evaluate(([source, w, h, places, looks, steps, until, stop, maxSteps]) => {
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
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const texture = (unit, data) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
      return t;
    };
    texture(0, new Float32Array(places));
    texture(1, new Float32Array(looks));
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    for (let k = 0; k < 3; k++) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + k, gl.TEXTURE_2D, texture(2 + k, null), 0);
    gl.drawBuffers([0, 1, 2].map((k) => gl.COLOR_ATTACHMENT0 + k));
    gl.viewport(0, 0, w, h);
    const u = (name) => gl.getUniformLocation(p, name);
    gl.uniform1i(u('uPlace'), 0);
    gl.uniform1i(u('uLook'), 1);
    gl.uniform1f(u('uUntil'), until);
    gl.uniform1f(u('uStop'), stop);
    gl.uniform1i(u('uMaxSteps'), maxSteps);
    return steps.map((step) => {
      gl.uniform1f(u('uStep'), step);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return [0, 1, 2].map((k) => {
        const out = new Float32Array(w * h * 4);
        gl.readBuffer(gl.COLOR_ATTACHMENT0 + k);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, out);
        return Array.from(out);
      });
    });
  }, [source, w, h, Array.from(places), Array.from(looks), steps, until, stop, maxSteps]);
  await browser.close();
  return found;
}
