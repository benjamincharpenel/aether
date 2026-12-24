import { DataTexture, FloatType, Matrix3, RedFormat, Vector2, Vector3, Vector4, type PerspectiveCamera, type RawShaderMaterial } from 'three';
import { createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { spin, type LengthM, type Spin } from '@/core/physics/units';
import type { QualityLevel } from '@/core/quality';
import type { BlackHoleMaterial } from './BlackHoleMaterial';
import { observe, placeInScene } from './physics/kerr/observer';
import { diskTableKeeper, TABLE_SIZE } from './rendering/diskTable';
import { KERR_STEPS, kerrShader } from './rendering/kerrShader';
import { kerrView, lookMatrix } from './rendering/kerrView';

/** How fast the spin on screen follows the one asked for, per second. */
const RATE = 1.5;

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
      uShowUnknown: { value: 1 },
    };
    this.material = createFullscreenMaterial(kerrShader, { ...still.material.uniforms, ...this.u });
  }

  /** Spin being drawn, on its way to the one asked for. */
  get spin(): Spin {
    return spin(this.current ?? 0);
  }

  /** Called after the hole on screen has been updated: it reads its settings. */
  update(target: Spin, camera: PerspectiveCamera, quality: QualityLevel, dt: number): void {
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
  }

  dispose(): void {
    this.material.dispose();
    this.profile.dispose();
  }
}
