/* Runs the shaders of the experiment in a page. Plain WebGL 2, no library, nothing sent anywhere. */
window.kerr = (() => {
  const QUAD = `#version 300 es
in vec3 position; out vec2 vUv;
void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }`;
  let gl, canvas;
  const programs = new Map();

  function start() {
    canvas = document.createElement('canvas');
    gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('WebGL 2 avec cibles flottantes indisponible');
    gl.getExtension('OES_texture_float_linear');
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW);
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return { renderer: gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER), timer: !!gl.getExtension('EXT_disjoint_timer_query_webgl2') };
  }

  function program(name, source) {
    if (programs.has(name)) return programs.get(name);
    const t = performance.now();
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, source]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(name + '\n' + gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(name + '\n' + gl.getProgramInfoLog(p));
    const at = gl.getAttribLocation(p, 'position');
    const uniforms = new Map();
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const u = gl.getActiveUniform(p, i);
      uniforms.set(u.name, [gl.getUniformLocation(p, u.name), u.type]);
    }
    const made = { p, at, uniforms, compile: performance.now() - t };
    programs.set(name, made);
    return made;
  }

  function texture(width, height, internal, format, type, data, repeat, mip) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, width, height, 0, format, type, data);
    const wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return { t, kind: gl.TEXTURE_2D };
  }
  const row = (values, channels) => {
    const data = new Float32Array((values.length / channels) * 4);
    for (let i = 0; i < values.length / channels; i++) for (let c = 0; c < channels; c++) data[i * 4 + c] = values[i * channels + c];
    return texture(data.length / 4, 1, gl.RGBA16F, gl.RGBA, gl.FLOAT, data, false, false);
  };

  function emptySky() {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_CUBE_MAP, t);
    for (let f = 0; f < 6; f++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return { t, kind: gl.TEXTURE_CUBE_MAP };
  }

  function target(width, height, internal = gl.RGBA32F) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, internal, width, height);
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { f, t, width, height };
  }

  function draw(made, values, to) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.f);
    gl.viewport(0, 0, to.width, to.height);
    gl.useProgram(made.p);
    let unit = 0;
    for (const [name, [at, type]] of made.uniforms) {
      const v = values[name];
      if (v === undefined) throw new Error('missing uniform ' + name);
      if (type === gl.SAMPLER_2D || type === gl.SAMPLER_CUBE) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(v.kind, v.t);
        gl.uniform1i(at, unit++);
      } else if (type === gl.INT) gl.uniform1i(at, v);
      else if (type === gl.FLOAT) gl.uniform1f(at, v);
      else if (type === gl.FLOAT_VEC2) gl.uniform2fv(at, v);
      else if (type === gl.FLOAT_VEC3) gl.uniform3fv(at, v);
      else if (type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(at, false, v);
      else gl.uniformMatrix4fv(at, false, v);
    }
    gl.enableVertexAttribArray(made.at);
    gl.vertexAttribPointer(made.at, 3, gl.FLOAT, false, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function read(from) {
    const out = new Float32Array(from.width * from.height * 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, from.f);
    gl.readPixels(0, 0, from.width, from.height, gl.RGBA, gl.FLOAT, out);
    return out;
  }

  /** Same camera as AETHER: orbit around the origin, 40 degrees high. Distance in r_s. */
  function view(polar, distance, width, height, azimuth = 0.55, fov = 40) {
    const flat = Math.sin(polar) * distance;
    const pos = [Math.sin(azimuth) * flat, Math.cos(polar) * distance, Math.cos(azimuth) * flat];
    const back = pos.map((v) => v / distance);
    const right = [Math.cos(azimuth), 0, -Math.sin(azimuth)];
    const up = [back[1] * right[2] - back[2] * right[1], back[2] * right[0] - back[0] * right[2], back[0] * right[1] - back[1] * right[0]];
    const tan = Math.tan((fov * Math.PI) / 360);
    return {
      uCamera: pos, uRight: right, uUp: up, uForward: back.map((v) => -v), uHalf: [(tan * width) / height, tan],
      // Inverse projection reduced to what cameraRay needs: (x, y, -1).
      uInverseProjection: [(tan * width) / height, 0, 0, 0, 0, tan, 0, 0, 0, 0, 0, 0, 0, 0, -1, 1],
      uCameraWorld: [...right, 0, ...up, 0, ...back, 0, ...pos, 1],
      uPixelAngle: (fov * Math.PI) / 180 / height,
    };
  }

  const horizon = (a) => 1 + Math.sqrt(1 - a * a);
  const photon = (a) => 2 * (1 + Math.cos((2 / 3) * Math.acos(-Math.abs(a))));
  const isco = (a) => {
    const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a));
    const z2 = Math.sqrt(3 * a * a + z1 * z1);
    return 3 + z2 - Math.sign(a) * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2));
  };
  const spin = (a) => ({ uSpin: a, uHole: [horizon(a), photon(a)] });

  return { start, program, texture, row, emptySky, target, draw, read, view, spin, isco, horizon, get gl() { return gl; } };
})();
