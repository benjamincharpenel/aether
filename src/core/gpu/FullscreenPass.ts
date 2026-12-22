import {
  BufferGeometry,
  Float32BufferAttribute,
  GLSL3,
  Mesh,
  OrthographicCamera,
  RawShaderMaterial,
  Scene,
  type IUniform,
  type ShaderMaterialParameters,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import vertexShader from '@/shaders/fullscreen.vert.glsl?raw';

/** One triangle that covers the screen, in clip space. */
export function createFullscreenGeometry(): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  return geometry;
}

export function createFullscreenMaterial(
  fragmentShader: string,
  uniforms: Record<string, IUniform>,
  extra: ShaderMaterialParameters = {},
): RawShaderMaterial {
  return new RawShaderMaterial({
    glslVersion: GLSL3,
    vertexShader,
    fragmentShader,
    uniforms,
    depthTest: false,
    depthWrite: false,
    ...extra,
  });
}

/** Renders a fragment shader over a whole target. Owns its geometry and material. */
export class FullscreenPass<U extends Record<string, IUniform>> {
  readonly uniforms: U;
  private readonly material: RawShaderMaterial;
  private readonly geometry = createFullscreenGeometry();
  private readonly scene = new Scene();
  private readonly camera = new OrthographicCamera();

  constructor(fragmentShader: string, uniforms: U, extra?: ShaderMaterialParameters) {
    this.uniforms = uniforms;
    this.material = createFullscreenMaterial(fragmentShader, uniforms, extra);
    const mesh = new Mesh(this.geometry, this.material);
    mesh.frustumCulled = false;
    this.scene.add(mesh);
  }

  render(gl: WebGLRenderer, target: WebGLRenderTarget | null): void {
    gl.setRenderTarget(target);
    gl.render(this.scene, this.camera);
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
