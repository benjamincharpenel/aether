import { CustomBlending, DataTexture, FloatType, Matrix3, OneMinusSrcAlphaFactor, RedFormat, SrcAlphaFactor, Vector2, Vector3, Vector4, type PerspectiveCamera, type RawShaderMaterial, type WebGLRenderer } from 'three';
import { createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { lengthM, spin, type LengthM, type Spin } from '@/core/physics/units';
import type { QualityLevel } from '@/core/quality';
import type { BlackHoleMaterial } from './BlackHoleMaterial';
import { appliedEdge, type DiskEdge } from './diskEdge';
import { circlingLight } from './physics/kerr/measures';
import { horizon } from './physics/kerr/metric';
import { observe, placeInScene } from './physics/kerr/observer';
import { compressionFor, stopsFor, type KerrLook } from './rendering/brightness';
import { diskTableKeeper, TABLE_SIZE } from './rendering/diskTable';
import { KERR_STEPS, kerrShader } from './rendering/kerrShader';
import { kerrView, lookMatrix } from './rendering/kerrView';
import { LightMeter } from './rendering/LightMeter';

/** How fast the spin on screen follows the one asked for, per second, and how fast the disk follows its edge. */
const RATE = 1.5;
const EDGE_RATE = 5;
/** How fast the camera of the `camera` treatment opens or closes, per second, and how often it looks at the light. */
const OPENING = 1.6;
const LOOKS_EVERY = 0.2;
/** Smallest mass that bends light, over that of the hole. Light then turns by 4 STRAIGHT / b, b in GM/c^2: 0.06
 * pixel of a 1080-pixel screen at worst, against an extreme horizon (research/kerr/d31/straight.mjs). */
const STRAIGHT = 1e-5;

/** What the engine is asked to draw, besides the settings it shares with the other one. */
export interface KerrScene extends KerrLook, DiskEdge {
  spin: number;
  /** The circular orbits of light are drawn with the other guides. */
  guides: boolean;
  /** How many times faster than usual it goes from one rotation to another; Infinity for at once. */
  haste?: number;
}

/**
 * The black hole of the application, at rest or rotating. Shares every setting that is not about rotation with the
 * engine without rotation, whose uniforms it reads: the two can only differ by what they compute.
 */
export class KerrMaterial {
  readonly material: RawShaderMaterial;
  private readonly u;
  private readonly profile = new DataTexture(new Float32Array(TABLE_SIZE), TABLE_SIZE, 1, RedFormat, FloatType);
  private readonly tableFor = diskTableKeeper();
  private written: ReturnType<typeof this.tableFor> | null = null;
  private current: number | null = null;
  private edge: number | null = null;
  /** The picture is that of the rotation asked for, and no longer on its way to it. */
  arrived = false;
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
      uClock: { value: 1 },
      uScale: { value: 1 },
      uOrbits: { value: new Vector4() },
      uStep: { value: 0.1 },
      uBudget: { value: 300 },
      uLookAxes: { value: new Matrix3() },
      uKerrDiskTable: { value: this.profile },
      uKerrDisk: { value: new Vector3() },
      uGain: { value: 1 },
      uOpacity: { value: 1 },
      uCompression: { value: 1 },
      uSamples: { value: 8 },
      uShow: { value: 0 },
    };
    this.material = createFullscreenMaterial(kerrShader, { ...still.material.uniforms, ...this.u }, {
      // The usual mixing by opacity, but said so from the start: turned on later, it would compile everything again.
      blending: CustomBlending, blendSrc: SrcAlphaFactor, blendDst: OneMinusSrcAlphaFactor,
    });
    this.meter = new LightMeter(this.material);
  }

  /** Compiles out of sight. False when the card refuses: the hole on screen has not been touched, and goes on. */
  async prepare(gl: WebGLRenderer): Promise<boolean> {
    try {
      return await this.meter.accepted(gl);
    } catch (error) {
      console.warn('[aether] the engine cannot be used', error);
      return false;
    }
  }

  /** Laid over the other engine, from 0 to 1. */
  layOver(value: number): void {
    this.u.uOpacity.value = value;
  }

  /** Spin being drawn, on its way to the one asked for. */
  get spin(): Spin {
    return spin(this.current ?? 0);
  }

  /** Called after the engine without rotation has been updated: it reads its settings. */
  update(scene: KerrScene, camera: PerspectiveCamera, quality: QualityLevel, dt: number): void {
    const target = scene.spin;
    const { haste = 1 } = scene;
    const left = (rate: number): number => (haste === Infinity ? 0 : Math.exp(-rate * haste * dt));
    const next = this.current === null ? target : target + (this.current - target) * left(RATE);
    this.current = Math.abs(next - target) < 1e-4 ? target : next;
    const a = this.spin;
    const { uLensing, uGuides } = this.still.material.uniforms as { uLensing: { value: number }; uGuides: { value: Vector2 } };

    // The edge glides to where it is asked, and never below the last stable orbit of the spin on screen at this very moment.
    const wanted = appliedEdge(scene, a);
    const edge = this.edge === null ? wanted : wanted + (this.edge - wanted) * left(EDGE_RATE);
    this.edge = Math.max(Math.abs(edge - wanted) < 1e-4 ? wanted : edge, lastStableOrbit(a));
    this.arrived = this.current === target && this.edge === wanted;
    const table = this.tableFor(a, this.edge as LengthM);
    if (table !== this.written) {
      this.written = table;
      (this.profile.image.data as Float32Array).set(table.values);
      this.profile.needsUpdate = true;
      this.u.uKerrDisk.value.set(table.inner, table.scale, table.slack);
    }

    // Without bending, light is that of a hole of vanishing mass: seen from here, one goes to the other through real holes.
    const scale = Math.max(uLensing.value, STRAIGHT);
    const at = placeInScene(camera.position.toArray());
    const here = observe('static', at, a);
    const o = scale === 1 ? here : observe('static', placeInScene(camera.position.clone().divideScalar(scale).toArray()), a);
    // Circles below the edge of the disk can only be drawn by light that is followed that far.
    const guided = uGuides.value.x + uGuides.value.y > 0;
    const view = kerrView(o, {
      ...(!guided && { inner: lengthM(table.inner / scale) }),
      ...(scale < 1 && { stop: lengthM((horizon(a) * 1.001) / scale) }),
    });
    this.u.uSpin.value = view.uSpin;
    this.u.uDragScale.value = view.uDragScale;
    this.u.uInnerEdge.value = view.uInnerEdge;
    this.u.uScale.value = scale;
    this.u.uClock.value = kerrView(here).uClock;
    // A radius of zero is met by no ray: the explanation of rotation shows two circles only, and names both.
    const [along, against] = scene.guides ? circlingLight(a) : [0, 0];
    this.u.uOrbits.value.set(lastStableOrbit(a), along, against, 2).multiplyScalar(0.5);
    for (const name of ['uHorizons', 'uFar', 'uAlong', 'uScales', 'uEnds'] as const) this.u[name].value.fromArray(view[name]);
    this.u.uPlace.value.fromArray(view.uPlace);
    this.u.uLookAxes.value.fromArray(lookMatrix(o));
    const { step, budget, samples } = KERR_STEPS[quality];
    this.u.uStep.value = step;
    this.u.uBudget.value = budget;
    this.u.uSamples.value = samples;

    this.u.uShow.value = Number(scene.doubt);
    this.u.uCompression.value = scene.brightness === 'aether' ? compressionFor(table) : 1;
    if (scene.brightness !== 'camera') this.aimed = 0;
    this.open(left(OPENING));
  }

  /**
   * The `camera` treatment: looks at the light as it is before any gain, and aims at it. After `update`.
   * @param wait for a picture drawn alone: settles at once
   */
  adapt(gl: WebGLRenderer, dt: number, wait = false): void {
    this.since += dt;
    if (!wait && this.since < LOOKS_EVERY) return;
    this.since = 0;
    const { uGain } = this.u;
    const now = uGain.value;
    uGain.value = 1;
    if (wait) {
      this.stops = this.aimed = stopsFor(this.meter.readNow(gl));
      uGain.value = 2 ** this.stops;
      return;
    }
    this.meter.read(gl, (mean) => (this.aimed = stopsFor(mean)));
    uGain.value = now;
  }

  dispose(): void {
    this.material.dispose();
    this.meter.dispose();
    this.profile.dispose();
  }

  /** Opens or closes little by little, also when the treatment changes: light never jumps. */
  private open(left: number): void {
    const next = this.aimed + (this.stops - this.aimed) * left;
    this.stops = Math.abs(next - this.aimed) < 1e-3 ? this.aimed : next;
    this.u.uGain.value = 2 ** this.stops;
  }
}
