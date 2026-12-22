import type {
  Matrix3} from 'three';
import {
  Matrix4,
  Vector2,
  Vector3,
  type PerspectiveCamera,
  type RawShaderMaterial,
  type Texture,
} from 'three';
import { createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import type { QualityPreset } from '@/core/quality';
import fragmentShader from '@/shaders/blackhole.frag.glsl?raw';
import type { PhenomenonId } from './content/types';
import type { Params } from './store';

/** The pattern repeats every PERIOD = 70 in the shader; wrapping keeps the uniform precise. */
const TIME_WRAP = 7000;
/** Disk aspect ratio H / r. */
const THICKNESS = 0.014;

const damp = (from: number, to: number, rate: number, dt: number): number =>
  to + (from - to) * Math.exp(-rate * dt);

/** Owns the shader and eases every parameter towards its target so that no change is abrupt. */
export class BlackHoleMaterial {
  readonly material: RawShaderMaterial;
  private readonly u;

  constructor(textures: { sky: Texture; noise: Texture; blackbody: Texture }, skyRotation: Matrix3) {
    this.u = {
      uSky: { value: textures.sky },
      uNoise: { value: textures.noise },
      uBlackbody: { value: textures.blackbody },
      uInverseProjection: { value: new Matrix4() },
      uCameraWorld: { value: new Matrix4() },
      uCamera: { value: new Vector3() },
      uSkyRotation: { value: skyRotation },
      uPixelAngle: { value: 0.001 },
      uRayStep: { value: 0.1 },
      uMaxSteps: { value: 150 },
      uBound: { value: 24 },
      uLensing: { value: 1 },
      uDoppler: { value: 1 },
      uRedshift: { value: 1 },
      uTime: { value: 900 },
      uDisk: { value: 0 },
      uRin: { value: 3 },
      uRout: { value: 15 },
      uThickness: { value: THICKNESS },
      uOpticalDepth: { value: 3 },
      uTemperature: { value: 5200 },
      uContrast: { value: 0.85 },
      uDiskGain: { value: 1.35 },
      uSkyGain: { value: 1 },
      uGrid: { value: 0 },
      uGuides: { value: new Vector2() },
    };
    this.material = createFullscreenMaterial(fragmentShader, this.u);
  }

  /** @param timeStep advance of the disk, in r_s / c */
  update(
    p: Params & { phenomenon: PhenomenonId | null },
    camera: PerspectiveCamera,
    renderHeight: number,
    preset: QualityPreset,
    dt: number,
    timeStep: number,
  ): void {
    const u = this.u;
    u.uInverseProjection.value.copy(camera.projectionMatrixInverse);
    u.uCameraWorld.value.copy(camera.matrixWorld);
    u.uCamera.value.copy(camera.position);
    u.uPixelAngle.value = (camera.fov * Math.PI) / 180 / Math.max(1, renderHeight);
    u.uRayStep.value = preset.rayStep;
    u.uMaxSteps.value = preset.maxSteps;

    u.uTime.value = (u.uTime.value + timeStep) % TIME_WRAP;
    const ease = (uniform: { value: number }, target: number, rate = 5): void => {
      const next = damp(uniform.value, target, rate, dt);
      uniform.value = Math.abs(next - target) < 1e-4 * Math.max(1, Math.abs(target)) ? target : next;
    };
    ease(u.uLensing, p.lensing ? 1 : 0, 2.2);
    ease(u.uDoppler, p.doppler ? 1 : 0, 3);
    ease(u.uRedshift, p.redshift ? 1 : 0, 3);
    ease(u.uDisk, 1, 1.2);
    ease(u.uRin, p.innerRadius);
    ease(u.uRout, p.outerRadius);
    // Wide enough to hold the disk; beyond, bending is first-order.
    u.uBound.value = Math.max(20, u.uRout.value * 1.15);
    ease(u.uOpticalDepth, 6 * p.opacity ** 2.2);
    ease(u.uTemperature, p.temperature);
    ease(u.uContrast, p.contrast);
    ease(u.uSkyGain, p.stars);
    ease(u.uGrid, p.grid ? 1 : 0, 6);
    const k = 1 - Math.exp(-6 * dt);
    const guides = u.uGuides.value;
    guides.x += ((p.guides || p.phenomenon === 'isco' ? 1 : 0) - guides.x) * k;
    guides.y += ((p.guides ? 1 : 0) - guides.y) * k;
  }

  dispose(): void {
    this.material.dispose();
  }
}
