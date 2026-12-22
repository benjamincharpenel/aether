import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  CubeCamera,
  DoubleSide,
  Float32BufferAttribute,
  GLSL3,
  HalfFloatType,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  RawShaderMaterial,
  Scene,
  WebGLCubeRenderTarget,
  type Texture,
  type WebGLRenderer,
} from 'three';
import type { StarCatalog } from '@/data/stars';
import galaxyFragment from '@/shaders/sky-galaxy.frag.glsl?raw';
import galaxyVertex from '@/shaders/sky-galaxy.vert.glsl?raw';
import starsFragment from '@/shaders/sky-stars.frag.glsl?raw';
import starsVertex from '@/shaders/sky-stars.vert.glsl?raw';

/**
 * Renders the celestial sphere once into an HDR cube map: catalogue stars over a procedural
 * Milky Way. The cube axes are the equatorial J2000 axes. The caller disposes the target.
 */
export function bakeSky(
  gl: WebGLRenderer,
  size: number,
  blackbody: Texture,
  stars: StarCatalog | null,
): WebGLCubeRenderTarget {
  const target = new WebGLCubeRenderTarget(size, {
    type: HalfFloatType,
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  });
  const scene = new Scene();

  const box = new BoxGeometry(2, 2, 2);
  const galaxy = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: galaxyVertex,
    fragmentShader: galaxyFragment,
    side: BackSide,
    depthTest: false,
    depthWrite: false,
  });
  scene.add(new Mesh(box, galaxy));

  const quads = new InstancedBufferGeometry();
  const points = new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader: starsVertex,
    fragmentShader: starsFragment,
    uniforms: { uBlackbody: { value: blackbody }, uTexel: { value: Math.PI / 2 / size } },
    // Cube cameras mirror the image, which flips the winding of the quads.
    side: DoubleSide,
    blending: AdditiveBlending,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  if (stars) {
    quads.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    quads.setIndex([0, 1, 2, 0, 2, 3]);
    quads.setAttribute('aDirection', new InstancedBufferAttribute(stars.directions, 3));
    quads.setAttribute('aPhotometry', new InstancedBufferAttribute(stars.photometry, 2));
    quads.instanceCount = stars.count;
    const mesh = new Mesh(quads, points);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    scene.add(mesh);
  }

  const camera = new CubeCamera(0.1, 10, target);
  camera.update(gl, scene);

  box.dispose();
  galaxy.dispose();
  quads.dispose();
  points.dispose();
  return target;
}
