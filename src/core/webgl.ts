export type WebGLSupport = 'ok' | 'no-webgl2' | 'no-float-target';

/** Checks what the renderer needs, on a throwaway context. */
export function detectWebGL(): WebGLSupport {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return 'no-webgl2';
  const ok = gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return ok ? 'ok' : 'no-float-target';
}
