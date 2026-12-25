import { DataTexture, FloatType, Matrix3, RedFormat, Vector2, Vector3, Vector4, type PerspectiveCamera, type RawShaderMaterial, type WebGLRenderer } from 'three';
import { createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { spin, type LengthM, type Spin } from '@/core/physics/units';
import type { QualityLevel } from '@/core/quality';
import type { BlackHoleMaterial } from './BlackHoleMaterial';
import { observe, placeInScene } from './physics/kerr/observer';
import { compressionFor, stopsFor, type KerrLook } from './rendering/brightness';
import { diskTableKeeper, TABLE_SIZE } from './rendering/diskTable';
import { KERR_STEPS, kerrShader } from './rendering/kerrShader';
import { kerrView, lookMatrix } from './rendering/kerrView';
import { LightMeter } from './rendering/LightMeter';

/** How fast the spin on screen follows the one asked for, per second. */
const RATE = 1.5;
/** How fast the camera of the `camera` treatment opens or closes, per second, and how often it looks at the light. */
const OPENING = 1.6;
const LOOKS_EVERY = 0.2;

const PLAIN: KerrLook = { brightness: 'fixed', doubt: false };

/**
 * The rotating black hole, for the diagnostic access. Shares every artistic setting with the hole on screen, whose
 * uniforms it reads: nothing is tuned here to make rotation look like something.
 */
export class KerrMaterial {
  readonly material: RawShaderMaterial;
  private readonly u;
  private readonly profile = new DataTexture(new Float32Array(TABLE_SIZE), TABLE_SIZE, 1, RedFormat, FloatType);
  private readonly tableFor = diskTableKeeper();
  private written: ReturnType<typeof this.tableFor> | null = null;
  private current: number | null = null;
  private readonly meter: LightMeter;
  private stops = 0;
  private aimed = 0;
  private since = Infinity;

  constructor(private readonly still: BlackHoleMaterial) {
    this.u = {
      uSpin: { value: 0 },
      uHorizons: { value: new Vector2() },
      uDragScale: { value: 0 },
      uPlace: { value: new Vector4() },
      uFar: { value: new Vector2() },
      uAlong: { value: new Vector2() },
      uScales: { value: new Vector2() },
      uEnds: { value: new Vector2() },
      uInnerEdge: { value: 1 },
      uStep: { value: 0.1 },
      uBudget: { value: 300 },
      uLookAxes: { value: new Matrix3() },
      uKerrDiskTable: { value: this.profile },
      uKerrDisk: { value: new Vector3() },
      uGain: { value: 1 },
      uCompression: { value: 1 },
      uDoubt: { value: 0 },
      uSamples: { value: 8 },
      uShowUnknown: { value: 1 },
    };
    this.material = createFullscreenMaterial(kerrShader, { ...still.material.uniforms, ...this.u });
    this.meter = new LightMeter(this.material);
  }

  /**
   * Compiles out of sight. False when the card refuses: the hole on screen has not been touched, and goes on.
   */
  async prepare(gl: WebGLRenderer): Promise<boolean> {
    try {
      return await this.meter.accepted(gl);
    } catch (error) {
      console.warn('[aether] the engine in preparation cannot be used', error);
      return false;
    }
  }

  /** Spin being drawn, on its way to the one asked for. */
  get spin(): Spin {
    return spin(this.current ?? 0);
  }

  /** Called after the hole on screen has been updated: it reads its settings. */
  update(target: Spin, camera: PerspectiveCamera, quality: QualityLevel, dt: number, { brightness, doubt }: KerrLook = PLAIN): void {
    const next = this.current === null ? target : target + (this.current - target) * Math.exp(-RATE * dt);
    this.current = Math.abs(next - target) < 1e-4 ? target : next;
    const a = this.spin;
    // The control of the inner edge keeps its meaning: a multiple of the last stable orbit, which follows the spin.
    const inner = (lastStableOrbit(a) * ((this.still.material.uniforms.uRin?.value as number) / 3)) as LengthM;
    const table = this.tableFor(a, inner);
    if (table !== this.written) {
      this.written = table;
      (this.profile.image.data as Float32Array).set(table.values);
      this.profile.needsUpdate = true;
      this.u.uKerrDisk.value.set(table.inner, table.scale, table.slack);
    }
    const o = observe('static', placeInScene(camera.position.toArray()), a);
    const view = kerrView(o, { inner: table.inner });
    this.u.uSpin.value = view.uSpin;
    this.u.uDragScale.value = view.uDragScale;
    this.u.uInnerEdge.value = view.uInnerEdge;
    for (const name of ['uHorizons', 'uFar', 'uAlong', 'uScales', 'uEnds'] as const) this.u[name].value.fromArray(view[name]);
    this.u.uPlace.value.fromArray(view.uPlace);
    this.u.uLookAxes.value.fromArray(lookMatrix(o));
    this.u.uStep.value = KERR_STEPS[quality].step;
    this.u.uBudget.value = KERR_STEPS[quality].budget;
    this.u.uSamples.value = KERR_STEPS[quality].samples;
    this.u.uDoubt.value = Number(doubt);
    this.u.uCompression.value = brightness === 'aether' ? compressionFor(table) : 1;
    if (brightness !== 'camera' || doubt) [this.stops, this.aimed, this.since] = [0, 0, Infinity];
    this.u.uGain.value = 2 ** this.stops;
  }

  /**
   * The `camera` treatment: looks at the light as it is before any gain, and follows it. After `update`.
   * @param wait for a picture drawn alone: settles at once
   */
  adapt(gl: WebGLRenderer, dt: number, wait = false): void {
    this.since += dt;
    if (wait || this.since >= LOOKS_EVERY) {
      this.since = 0;
      this.u.uGain.value = 1;
      if (wait) this.stops = this.aimed = stopsFor(this.meter.readNow(gl));
      else this.meter.read(gl, (mean) => (this.aimed = stopsFor(mean)));
    }
    this.stops += (this.aimed - this.stops) * (1 - Math.exp(-OPENING * dt));
    this.u.uGain.value = 2 ** this.stops;
  }

  dispose(): void {
    this.material.dispose();
    this.meter.dispose();
    this.profile.dispose();
  }
}
