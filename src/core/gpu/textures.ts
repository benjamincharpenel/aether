import {
  ClampToEdgeWrapping,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  RepeatWrapping,
  RGBAFormat,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';
import { blackbodyRgb } from '@/core/physics/blackbody';
import noiseShader from '@/shaders/noise-bake.frag.glsl?raw';
import { FullscreenPass } from './FullscreenPass';

/** Temperature range of the blackbody texture; the shaders use the same mapping. */
const T_MIN = 800;
const T_SPAN = 50; // T_max / T_min

/** 1D lookup: blackbody hue in linear sRGB, logarithmic in temperature. */
export function createBlackbodyTexture(size = 256): DataTexture {
  const data = new Uint16Array(size * 4);
  for (let i = 0; i < size; i++) {
    const [r, g, b] = blackbodyRgb(T_MIN * T_SPAN ** (i / (size - 1)));
    data.set([r, g, b, 1].map((v) => DataUtils.toHalfFloat(v)), i * 4);
  }
  const texture = new DataTexture(data, size, 1, RGBAFormat, HalfFloatType);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.wrapS = ClampToEdgeWrapping;
  texture.colorSpace = NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/** Renders the tileable noise fields once. The caller disposes the target. */
export function bakeNoise(gl: WebGLRenderer, size = 512): WebGLRenderTarget {
  const target = new WebGLRenderTarget(size, size, {
    wrapS: RepeatWrapping,
    wrapT: RepeatWrapping,
    minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter,
    generateMipmaps: true,
    depthBuffer: false,
    anisotropy: 4,
  });
  const pass = new FullscreenPass(noiseShader, {});
  const previous = gl.getRenderTarget();
  pass.render(gl, target);
  gl.setRenderTarget(previous);
  pass.dispose();
  return target;
}
