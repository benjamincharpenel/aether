import {
  AdditiveBlending,
  HalfFloatType,
  LinearFilter,
  Vector2,
  WebGLRenderTarget,
  type Camera,
  type Scene,
  type Texture,
  type WebGLRenderer,
} from 'three';
import downShader from '@/shaders/bloom-down.frag.glsl?raw';
import upShader from '@/shaders/bloom-up.frag.glsl?raw';
import compositeShader from '@/shaders/composite.frag.glsl?raw';
import { FullscreenPass } from './FullscreenPass';

export interface PostSettings {
  exposure: number;
  bloom: number;
  fade: number;
}

const hdrTarget = (): WebGLRenderTarget =>
  new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthBuffer: false,
  });

/**
 * Scene to screen: HDR render at an adjustable resolution, multi-scale bloom, composite.
 * Any module scene goes through it, whether it is a fullscreen shader or ordinary meshes.
 */
export class PostPipeline {
  private readonly scene: WebGLRenderTarget;
  private readonly levels: WebGLRenderTarget[] = [];
  private readonly down = new FullscreenPass(downShader, {
    uSource: { value: null as Texture | null },
    uTexel: { value: new Vector2() },
    uFirst: { value: 0 },
  });
  private readonly up = new FullscreenPass(
    upShader,
    {
      uSource: { value: null as Texture | null },
      uTexel: { value: new Vector2() },
      uWeight: { value: 1 },
    },
    { blending: AdditiveBlending, transparent: true },
  );
  private readonly composite = new FullscreenPass(compositeShader, {
    uScene: { value: null as Texture | null },
    uBloom: { value: null as Texture | null },
    uSceneTexel: { value: new Vector2() },
    uExposure: { value: 1 },
    uBloomStrength: { value: 0 },
    uFade: { value: 1 },
    uSeed: { value: 0 },
    uAspect: { value: 1 },
  });
  private frame = 0;

  constructor(levelCount: number) {
    this.scene = hdrTarget();
    // Module scenes made of meshes need a depth buffer.
    this.scene.depthBuffer = true;
    for (let i = 0; i < levelCount; i++) this.levels.push(hdrTarget());
  }

  /** Size of the 3D render in physical pixels. */
  get resolution(): readonly [number, number] {
    return [this.scene.width, this.scene.height];
  }

  setSize(width: number, height: number): void {
    let w = Math.max(2, Math.round(width));
    let h = Math.max(2, Math.round(height));
    if (w === this.scene.width && h === this.scene.height) return;
    this.scene.setSize(w, h);
    for (const level of this.levels) {
      w = Math.max(1, w >> 1);
      h = Math.max(1, h >> 1);
      level.setSize(w, h);
    }
  }

  render(gl: WebGLRenderer, scene: Scene, camera: Camera, settings: PostSettings): void {
    gl.setRenderTarget(this.scene);
    gl.render(scene, camera);

    const autoClear = gl.autoClear;
    let source = this.scene;
    this.levels.forEach((level, i) => {
      this.down.uniforms.uSource.value = source.texture;
      this.down.uniforms.uTexel.value.set(1 / source.width, 1 / source.height);
      this.down.uniforms.uFirst.value = i === 0 ? 1 : 0;
      this.down.render(gl, level);
      source = level;
    });
    gl.autoClear = false;
    for (let i = this.levels.length - 1; i > 0; i--) {
      const from = this.levels[i];
      const to = this.levels[i - 1];
      if (!from || !to) continue;
      this.up.uniforms.uSource.value = from.texture;
      this.up.uniforms.uTexel.value.set(1 / from.width, 1 / from.height);
      this.up.uniforms.uWeight.value = 0.85;
      this.up.render(gl, to);
    }
    gl.autoClear = autoClear;

    const u = this.composite.uniforms;
    u.uScene.value = this.scene.texture;
    u.uBloom.value = this.levels[0]?.texture ?? null;
    u.uSceneTexel.value.set(1 / this.scene.width, 1 / this.scene.height);
    u.uExposure.value = settings.exposure;
    u.uBloomStrength.value = settings.bloom / Math.max(1, this.levels.length);
    u.uFade.value = settings.fade;
    this.frame = (this.frame + 1) % 64;
    u.uSeed.value = this.frame * 1.37;
    u.uAspect.value = this.scene.width / this.scene.height;
    this.composite.render(gl, null);
  }

  dispose(): void {
    this.scene.dispose();
    this.levels.forEach((level) => level.dispose());
    this.down.dispose();
    this.up.dispose();
    this.composite.dispose();
  }
}
