/** Position on a sphere around the origin. Polar angle is measured from the +y axis. */
export interface Orbit {
  azimuth: number;
  polar: number;
  distance: number;
}

export interface CameraProfile {
  home: Orbit;
  /** Where the introduction starts from. */
  far: Orbit;
  minDistance: number;
  maxDistance: number;
}

export type CameraMode = 'free' | 'observe' | 'flight';

interface Flight {
  from: Orbit;
  to: Orbit;
  duration: number;
  elapsed: number;
  ease: (t: number) => number;
  doneAt: number;
  onDone: (() => void) | null;
}

export interface FlightOptions {
  duration?: number;
  ease?: (t: number) => number;
  onDone?: () => void;
  /** Fraction of the duration at which onDone fires; the end of a flight is almost still. */
  doneAt?: number;
}

const POLE = 0.03;
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));
const damp = (from: number, to: number, rate: number, dt: number): number =>
  to + (from - to) * Math.exp(-rate * dt);

/** Slow start, long deceleration. */
export const easeCinematic = (t: number): number =>
  t < 0.42 ? 0.5 * (t / 0.42) ** 3 : 1 - 0.5 * ((1 - t) / 0.58) ** (3 * (0.58 / 0.42));
export const easeInOut = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/**
 * Orbital camera without any dependency on three.js or the DOM. Zoom is logarithmic, inputs move
 * a goal that the camera follows with exponential damping, scripted moves take over the goal.
 */
export class OrbitRig {
  current: Orbit = { azimuth: 0, polar: Math.PI / 2, distance: 30 };
  private goal: Orbit = { ...this.current };
  private profile: CameraProfile = {
    home: { ...this.current },
    far: { ...this.current },
    minDistance: 1,
    maxDistance: 1000,
  };
  private flight: Flight | null = null;
  private observeTime = 0;
  private observeBase: Orbit = { ...this.current };
  private _mode: CameraMode = 'free';
  /** Damping rate in 1/s; lower is smoother. */
  private readonly rate = 5;
  onModeChange: ((mode: CameraMode) => void) | null = null;

  get mode(): CameraMode {
    return this._mode;
  }

  get limits(): readonly [number, number] {
    return [this.profile.minDistance, this.profile.maxDistance];
  }

  private setMode(mode: CameraMode): void {
    if (mode === this._mode) return;
    this._mode = mode;
    this.onModeChange?.(mode);
  }

  setProfile(profile: CameraProfile): void {
    this.profile = profile;
  }

  /** Moves instantly, without animation. */
  jump(orbit: Orbit): void {
    this.flight = null;
    this.current = { ...orbit };
    this.goal = { ...orbit };
    this.setMode('free');
  }

  /** A user input always takes over from scripted motion. */
  private takeControl(): void {
    if (this._mode === 'free') return;
    const pending = this.flight?.onDone;
    this.flight = null;
    this.goal = { ...this.current };
    this.setMode('free');
    pending?.();
  }

  rotate(deltaAzimuth: number, deltaPolar: number): void {
    this.takeControl();
    this.goal.azimuth += deltaAzimuth;
    this.goal.polar = clamp(this.goal.polar + deltaPolar, POLE, Math.PI - POLE);
  }

  /** factor > 1 moves away. */
  zoom(factor: number): void {
    this.setDistance(this.goal.distance * factor);
  }

  setDistance(distance: number): void {
    this.takeControl();
    this.goal.distance = clamp(distance, this.profile.minDistance, this.profile.maxDistance);
  }

  /** Turns slowly without counting as a user input (introduction). */
  drift(deltaAzimuth: number): void {
    this.current.azimuth += deltaAzimuth;
    this.goal.azimuth += deltaAzimuth;
  }

  flyTo(target: Partial<Orbit>, options: FlightOptions = {}): void {
    const { duration = 2.4, ease = easeInOut, onDone, doneAt = 1 } = options;
    const to: Orbit = { ...this.current, ...target };
    if (target.azimuth !== undefined) {
      // Shortest way round.
      const turn = 2 * Math.PI;
      to.azimuth -= Math.round((to.azimuth - this.current.azimuth) / turn) * turn;
    }
    if (duration <= 0) {
      this.jump(to);
      onDone?.();
      return;
    }
    this.flight = { from: { ...this.current }, to, duration, elapsed: 0, ease, doneAt, onDone: onDone ?? null };
    this.setMode('flight');
  }

  /** Ends a scripted move at once, at its destination. */
  finishFlight(): void {
    const flight = this.flight;
    if (!flight) return;
    this.jump(flight.to);
    flight.onDone?.();
  }

  reset(duration = 2.4): void {
    this.flyTo(this.profile.home, { duration });
  }

  setObserving(on: boolean): void {
    if (!on) {
      this.takeControl();
      return;
    }
    this.flight = null;
    this.observeTime = 0;
    this.observeBase = { ...this.current };
    this.setMode('observe');
  }

  update(dt: number): void {
    if (this.flight) {
      const f = this.flight;
      f.elapsed += dt;
      const t = clamp(f.elapsed / f.duration, 0, 1);
      const e = f.ease(t);
      this.current = {
        azimuth: f.from.azimuth + (f.to.azimuth - f.from.azimuth) * e,
        polar: f.from.polar + (f.to.polar - f.from.polar) * e,
        distance: f.from.distance * (f.to.distance / f.from.distance) ** e,
      };
      this.goal = { ...this.current };
      if (t >= 1) {
        this.flight = null;
        this.setMode('free');
      }
      if (t >= f.doneAt && f.onDone) {
        const done = f.onDone;
        f.onDone = null;
        done();
      }
      return;
    }
    if (this._mode === 'observe') {
      this.observe(dt);
      return;
    }
    const c = this.current;
    c.azimuth = damp(c.azimuth, this.goal.azimuth, this.rate, dt);
    c.polar = damp(c.polar, this.goal.polar, this.rate, dt);
    c.distance *= (this.goal.distance / c.distance) ** (1 - Math.exp(-this.rate * dt));
  }

  /** Automatic observation: slow orbit crossing the equatorial plane, with a breathing distance. */
  private observe(dt: number): void {
    this.observeTime += dt;
    const t = this.observeTime;
    const { home, minDistance } = this.profile;
    const blend = 1 - Math.exp(-t / 14);
    const polar = Math.PI / 2 - 0.42 * Math.sin(t * 0.055 + 0.35);
    const distance = Math.max(minDistance * 1.6, home.distance * 0.82 * Math.exp(0.32 * Math.sin(t * 0.041)));
    this.current.azimuth += dt * 0.055 * Math.min(1, t / 3);
    this.current.polar = this.observeBase.polar + (polar - this.observeBase.polar) * blend;
    this.current.distance =
      this.observeBase.distance * (distance / this.observeBase.distance) ** blend;
    this.goal = { ...this.current };
  }
}

/** The single camera of the application, shared by the 3D stage and the interface. */
export const rig = new OrbitRig();
