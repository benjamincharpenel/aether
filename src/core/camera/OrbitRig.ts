import type { TourPath } from './TourPath';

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

export type CameraMode = 'free' | 'observe' | 'flight' | 'tour';

/** Size of a move: radians for a turn, logarithm of the distance ratio for a zoom. */
export type InputListener = (kind: 'turn' | 'zoom', amount: number) => void;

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

/** No automatic turn goes faster, whatever the pace asked for: 3 degrees per second. */
export const COMFORT = (3 * Math.PI) / 180;
/** Seconds in which a new pace is reached, about. */
const PACE_SECONDS = 1.6;
const POLE = 0.03;
/** Time a tour takes to pick up the camera where it is. */
const JOIN_SECONDS = 14;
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
  /** Holds the automatic turn where it is, for as long as two pictures are compared. The hand still moves the camera. */
  still = false;
  private readonly listeners = new Set<InputListener>();
  private tour: { path: TourPath; time: number; blend: number; base: Orbit; turns: number } | null = null;
  /** Pace asked for on a tour, and the one the camera has reached. */
  private asked = 1;
  private reached = 1;
  private held = 0;

  /** Hears every move asked by the user, never the scripted ones. Returns the way to stop. */
  listen(listener: InputListener): () => void {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  }

  /** Pace of the tour: 1 is the one it was composed for. Reached little by little. */
  setPace(pace: number): void {
    this.asked = pace;
    if (!this.tour) this.reached = pace;
  }

  /** The comfort limit has been holding the tour back for a moment. */
  get paceHeld(): boolean {
    return this.tour !== null && this.held > 0.5;
  }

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

  /** Where the camera is going, or stays. */
  get destination(): Orbit {
    return { ...(this.flight?.to ?? this.goal) };
  }

  /** Moves instantly, without animation. */
  jump(orbit: Orbit): void {
    this.flight = null;
    this.tour = null;
    this.current = { ...orbit };
    this.goal = { ...orbit };
    this.setMode('free');
  }

  /** A user input always takes over from scripted motion. */
  private takeControl(): void {
    if (this._mode === 'free') return;
    const pending = this.flight?.onDone;
    this.flight = null;
    this.tour = null;
    this.goal = { ...this.current };
    this.setMode('free');
    pending?.();
  }

  rotate(deltaAzimuth: number, deltaPolar: number): void {
    this.takeControl();
    this.goal.azimuth += deltaAzimuth;
    this.goal.polar = clamp(this.goal.polar + deltaPolar, POLE, Math.PI - POLE);
    for (const heard of this.listeners) heard('turn', Math.hypot(deltaAzimuth, deltaPolar));
  }

  /** factor > 1 moves away. */
  zoom(factor: number): void {
    this.setDistance(this.goal.distance * factor);
  }

  setDistance(distance: number): void {
    this.takeControl();
    const before = this.goal.distance;
    this.goal.distance = clamp(distance, this.profile.minDistance, this.profile.maxDistance);
    for (const heard of this.listeners) heard('zoom', Math.abs(Math.log(this.goal.distance / before)));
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
    this.tour = null;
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
    this.tour = null;
    this.observeTime = 0;
    this.observeBase = { ...this.current };
    this.setMode('observe');
  }

  /** Joins a tour smoothly from wherever the camera is, at the start of one of its views. */
  startTour(path: TourPath, view = 0): void {
    this.flight = null;
    this.reached = this.asked;
    this.held = 0;
    const time = path.startOf(view);
    // The shortest way round, chosen once: choosing again on the way would make the camera leap.
    const turns = Math.round((path.at(time).azimuth - this.current.azimuth) / (2 * Math.PI));
    this.tour = { path, time, blend: 0, base: { ...this.current }, turns };
    this.setMode('tour');
  }

  /** Index of the view the tour is showing; -1 without a tour. */
  get tourView(): number {
    return this.tour ? this.tour.path.viewAt(this.tour.time) : -1;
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
    if (this.tour) {
      this.follow(this.tour, dt);
      return;
    }
    if (this._mode === 'observe') {
      if (!this.still) this.observe(dt);
      return;
    }
    const c = this.current;
    c.azimuth = damp(c.azimuth, this.goal.azimuth, this.rate, dt);
    c.polar = damp(c.polar, this.goal.polar, this.rate, dt);
    c.distance *= (this.goal.distance / c.distance) ** (1 - Math.exp(-this.rate * dt));
  }

  private follow(tour: NonNullable<OrbitRig['tour']>, dt: number): void {
    this.reached = damp(this.reached, this.asked, 3 / PACE_SECONDS, dt);
    let step = this.reached * dt;
    let next = this.along(tour, step);
    // Shortens the step until the turn is comfortable: the path stays the same, only slower.
    for (let i = 0; i < 4; i++) {
      const turn = Math.hypot(next.azimuth - this.current.azimuth, next.polar - this.current.polar);
      if (turn <= COMFORT * dt * 1.001) break;
      step *= (COMFORT * dt) / turn;
      next = this.along(tour, step);
    }
    const short = step < this.reached * dt * 0.97;
    this.held = damp(this.held, short ? 1 : 0, 1.2, dt);
    tour.time += step;
    tour.blend = Math.min(1, tour.blend + step / JOIN_SECONDS);
    this.current = next;
    this.goal = { ...next };
  }

  /** Where the tour stands a little later. */
  private along(tour: NonNullable<OrbitRig['tour']>, step: number): Orbit {
    const target = tour.path.at(tour.time + step);
    const { base } = tour;
    const blend = Math.min(1, tour.blend + step / JOIN_SECONDS);
    const azimuth = target.azimuth - tour.turns * 2 * Math.PI;
    // Smootherstep: leaves and arrives without any jolt.
    const k = blend ** 3 * (blend * (blend * 6 - 15) + 10);
    return {
      azimuth: base.azimuth + (azimuth - base.azimuth) * k,
      polar: base.polar + (target.polar - base.polar) * k,
      distance: base.distance * (target.distance / base.distance) ** k,
    };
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
