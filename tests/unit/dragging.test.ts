/** Phase E: the diagram of dragged space, and the comparison with a hole at rest. */
import { afterEach, describe, expect, it } from 'vitest';
import { rig } from '@/core/camera/OrbitRig';
import { lastStableOrbit, orbitalRate, photonOrbit } from '@/core/physics/kerrOrbits';
import { lengthM, lengthRs, rsToM, spin, type LengthM } from '@/core/physics/units';
import { EXAMPLE_VALUES, symbol } from '@/knowledge/formulas';
import { comparable, endComparison, letGo, press, release, TAP_MS, toggleComparison } from '@/modules/singularity/compare';
import { ROTATION_QUESTIONS } from '@/modules/singularity/content/types';
import { appliedEdge } from '@/modules/singularity/diskEdge';
import { activeSpin, useEngine } from '@/modules/singularity/engine';
import { EXPERIENCE_SPINS, forgetExperience, leaveExperience, startExperience, useExperience } from '@/modules/singularity/experience';
import bundle from '@/modules/singularity';
import { live } from '@/modules/singularity/live';
import { allowedRates, CIRCLES, draggingRate, GAS_CIRCLES, gasRate, horizonRate, innerCircle, REACH } from '@/modules/singularity/physics/kerr/dragging';
import { shadowBounds, shadowOutline } from '@/modules/singularity/physics/kerr/measures';
import { covariantMetric, horizon, staticLimit } from '@/modules/singularity/physics/kerr/metric';
import { observe, place } from '@/modules/singularity/physics/kerr/observer';
import { lineAt, SCALE, turned } from '@/modules/singularity/panel/draggingShapes';
import { DEFAULT_PARAMS, comparing, useComparison, useSingularity } from '@/modules/singularity/store';
import { useSession } from '@/stores/session';
import { useSettings } from '@/stores/settings';

const SPINS = [-0.998, -0.9, -0.5, -0.01, 0, 0.01, 0.5, 0.9, 0.998].map(spin);
const RADII = [2.0001, 2.4, 3, 6, 12, 40, 1000].map(lengthM);

describe('dragging of space', () => {
  it('is the rate of the metric, at every radius and every rotation', () => {
    for (const a of SPINS) for (const r of RADII) {
      const g = covariantMetric(r, 0, a);
      // -g_t_phi / g_phi_phi, from the metric written apart (BPT 2.1 and 3.2).
      expect(draggingRate(r, a)).toBeCloseTo((-1 * g[0][3]) / g[3][3], 13);
      // And the closed form that the application writes.
      const delta = r * r - 2 * r + a * a;
      expect(draggingRate(r, a)).toBeCloseTo((2 * a * r) / ((r * r + a * a) ** 2 - a * a * delta), 13);
    }
  });

  it('is nothing at rest, turns round with the rotation, and changes nothing else', () => {
    for (const r of RADII) {
      expect(draggingRate(r, spin(0))).toBe(0);
      for (const a of [0.01, 0.5, 0.9, 0.998]) expect(draggingRate(r, spin(-a))).toBe(-1 * draggingRate(r, spin(a)));
    }
  });

  it('fades with distance, ever closer to the cube of it', () => {
    for (const a of [0.3, 0.9, 0.998].map(spin)) {
      const rates = [horizon(a), innerCircle(a) ?? lengthM(2), ...CIRCLES].map((r) => draggingRate(r, a));
      for (const [i, w] of rates.entries()) if (i) expect(w).toBeLessThan(rates[i - 1] ?? 0);
      for (const [r, within] of [[6, 0.15], [20, 0.02], [500, 1e-4]] as const) {
        expect(Math.abs(draggingRate(lengthM(r), a) / draggingRate(lengthM(2 * r), a) / 8 - 1)).toBeLessThan(within);
        expect(Math.abs(draggingRate(lengthM(r), a) / ((2 * a) / r ** 3) - 1)).toBeLessThan(within);
      }
    }
  });

  it('grows with the rotation at a given place, and becomes the rate of the hole on its horizon', () => {
    for (const r of RADII) expect(SPINS.map((a) => draggingRate(r, a))).toEqual(SPINS.map((a) => draggingRate(r, a)).toSorted((x, y) => x - y));
    for (const a of SPINS) {
      expect(draggingRate(horizon(a), a)).toBeCloseTo(horizonRate(a), 12);
      expect(() => draggingRate(lengthM(horizon(a) * 0.999), a)).toThrow(RangeError);
    }
  });

  it('leaves a choice above the static limit, and none below: everything there turns with the hole', () => {
    for (const a of [-0.998, -0.7, 0.7, 0.998].map(spin)) {
      const limit = staticLimit(a, 0);
      expect(limit).toBe(2);
      const backwards = (r: number): number => { const [least, most] = allowedRates(lengthM(r), a); return a > 0 ? least : -most; };
      expect(backwards(2)).toBeCloseTo(0, 12);
      for (const r of [2.01, 3, 10]) expect(backwards(r)).toBeLessThan(0);
      for (const r of [1.99, (horizon(a) + 2) / 2, horizon(a) * 1.001]) expect(backwards(r)).toBeGreaterThan(0);
      const [least, most] = allowedRates(horizon(a), a);
      expect(most - least).toBeCloseTo(0, 9);
    }
  });

  it('keeps every circle of the diagram where such an observer exists, and the inner one below the static limit', () => {
    for (const r of CIRCLES) expect(r).toBeGreaterThan(2);
    expect(Math.max(...CIRCLES, ...GAS_CIRCLES)).toBeLessThan(REACH);
    for (const a of SPINS) {
      const inner = innerCircle(a);
      if (Math.abs(a) < 0.8) expect(inner).toBeNull();
      else { expect(inner).toBeGreaterThan(horizon(a)); expect(inner).toBeLessThan(2); }
    }
  });

  it('is not the motion of the gas, which circles its own way around any hole, and only above the edge of the disk', () => {
    for (const a of SPINS) {
      const edge = lastStableOrbit(a);
      for (const r of GAS_CIRCLES) {
        const gas = gasRate(r, a, edge);
        if (r < edge) { expect(gas).toBeNull(); continue; }
        expect(gas).toBe(orbitalRate(r, a));
        expect(gas).toBeGreaterThan(Math.abs(draggingRate(r, a)));
      }
    }
  });

  it('draws each mark where the equation puts it', () => {
    for (const a of [-0.998, 0, 0.9].map(spin)) for (const t of [0, 24, 97]) {
      const points = lineAt(t, a, 2.4).slice(1).split('L').map((p) => p.split(' ').map(Number) as [number, number]);
      for (const [i, [x, y]] of points.entries()) {
        const r = 2.4 * (REACH / 2.4) ** (i / (points.length - 1));
        // Up at first, then anticlockwise for a positive rotation: x to the left. To the tenth of a pixel that is written.
        const angle = draggingRate(lengthM(r), a) * t;
        expect(Math.abs(x + r * SCALE * Math.sin(angle))).toBeLessThan(0.051);
        expect(Math.abs(y + r * SCALE * Math.cos(angle))).toBeLessThan(0.051);
      }
      // A mark starts at the top, where the line does, and its rotation is written clockwise.
      const degrees = Number(/rotate\((.*)\)/.exec(turned(draggingRate(lengthM(6), a), t))?.[1]);
      expect(degrees).toBeCloseTo((draggingRate(lengthM(6), a) * t * -180) / Math.PI, 2);
    }
  });

  it('gives the far formula of the Atlas its value in SI', () => {
    const v = { ...EXAMPLE_VALUES, spin: 0.9 };
    const perSecond = symbol('omegad').measure?.(v).si ?? 0;
    // 20 GM/c^2 from a solar mass: 2 a / 8000, once every GM/c^3.
    expect(perSecond * 4.925490947e-6).toBeCloseTo((2 * 0.9) / 8000, 9);
  });

  it('shifts and flattens the shadow by what the Atlas says', () => {
    const far = lengthM(1e5);
    const seen = (a: number) => { const b = shadowBounds(shadowOutline(observe('static', place(far, Math.PI / 2), spin(a)), 400)); return { left: b.left * far, right: b.right * far, width: (b.width * far) / 2, height: (b.height * far) / 2 }; };
    const [rest, fast, back] = [seen(0), seen(0.998), seen(-0.998)];
    expect(rest.width).toBeCloseTo(5.196, 2);
    expect(fast.height).toBeCloseTo(rest.height, 2);
    expect(fast.width).toBeCloseTo(4.56, 1);
    expect((fast.left + fast.right) / 4).toBeCloseTo(1.22, 1);
    expect([fast.left, fast.right].map((x) => Number(x.toFixed(2)))).toEqual([-2.11, 7]);
    // The other way round, a mirror.
    expect(back.left).toBeCloseTo(-fast.right, 6);
    expect(photonOrbit(spin(0.998))).toBeLessThan(photonOrbit(spin(-0.998)));
  });
});

describe('with and without rotation', () => {
  const ready = (over: object = {}): void => {
    // At once, as for who does not want motion: nothing here runs a clock.
    useSettings.setState({ motion: 'reduced' });
    useEngine.setState({ status: 'ready', forced: null });
    useSession.setState({ interfaceVisible: true });
    useSingularity.setState({ ...DEFAULT_PARAMS, spin: 0.9, ...over });
  };
  afterEach(() => { endComparison(); forgetExperience(); useSingularity.setState({ ...DEFAULT_PARAMS, phenomenon: null }); useEngine.setState({ status: 'preparing', forced: null }); rig.still = false; });

  it('holds while pressed, keeps after a tap, and never writes a setting', () => {
    ready({ edgeFollows: false, innerRadius: 1.4, mass: 21.2, exposure: 1.7 });
    const before = JSON.stringify(useSingularity.getState());
    for (let i = 0; i < 20; i++) {
      press(1000);
      expect([useComparison.getState().how, activeSpin()]).toEqual(['held', 0]);
      release(1000 + TAP_MS + 1);
      expect([useComparison.getState().how, activeSpin()]).toEqual([null, 0.9]);
      press(5000);
      release(5000 + TAP_MS - 1);
      expect(useComparison.getState().how).toBe('kept');
      press(9000);
      expect(comparing()).toBe(false);
      release(9010);
      expect(comparing()).toBe(false);
    }
    expect(JSON.stringify(useSingularity.getState())).toBe(before);
  });

  it('is let go with the press that held it, and survives what takes away a finger when it is kept', () => {
    ready();
    press(0); letGo();
    expect(comparing()).toBe(false);
    release(10);
    expect(comparing()).toBe(false);
    toggleComparison(); letGo();
    expect(useComparison.getState().how).toBe('kept');
    toggleComparison();
    expect(comparing()).toBe(false);
  });

  it('has nothing to show at zero, nor with an engine without rotation', () => {
    ready({ spin: 0 });
    toggleComparison(); press(0);
    expect([comparable(), comparing()]).toEqual([false, false]);
    ready();
    useEngine.setState({ status: 'refused' });
    toggleComparison(); press(0);
    expect([comparable(), comparing()]).toEqual([false, false]);
  });

  it('ends when what it compares changes, or when nothing would say what is on screen', () => {
    const ways: (() => void)[] = [
      () => useSingularity.setState({ spin: 0.5 }),
      () => useSingularity.getState().resetParams(),
      () => useEngine.setState({ forced: 'schwarzschild' }),
      () => useSession.setState({ interfaceVisible: false }),
      () => startExperience('retrogradeDisk'),
      () => void bundle.undo?.(),
    ];
    for (const way of ways) { ready(); toggleComparison(); expect(comparing()).toBe(true); way(); expect(comparing(), String(way)).toBe(false); }
  });

  it('measures what is on screen, and puts the edge where each rotation allows it', () => {
    ready();
    expect(live.get().spin).toBe(0.9);
    toggleComparison();
    expect(live.get().spin).toBe(0);
    endComparison();
    expect(live.get().spin).toBe(0.9);
    const edge = (o: { edgeFollows: boolean; innerRadius: number }, a: number): LengthM => appliedEdge(o, spin(a));
    expect(edge({ edgeFollows: true, innerRadius: 3 }, 0.9)).toBeLessThan(edge({ edgeFollows: true, innerRadius: 3 }, 0));
    expect(edge({ edgeFollows: false, innerRadius: 1.4 }, 0)).toBe(6);
    expect(edge({ edgeFollows: false, innerRadius: 1.4 }, 0.9)).toBeCloseTo(rsToM(lengthRs(1.4)), 12);
    expect(edge({ edgeFollows: false, innerRadius: 7 }, 0)).toBe(edge({ edgeFollows: false, innerRadius: 7 }, 0.998));
  });

  it('stops the camera that turns by itself, not the hand', () => {
    ready();
    rig.jump({ azimuth: 1, polar: 1, distance: 20 });
    rig.setObserving(true);
    toggleComparison();
    rig.update(1);
    expect(rig.current.azimuth).toBe(1);
    rig.still = false;
    rig.update(1);
    expect(rig.current.azimuth).toBeGreaterThan(1);
    rig.still = true;
    rig.rotate(0.5, 0);
    for (let i = 0; i < 200; i++) rig.update(0.05);
    expect(rig.current.azimuth).toBeGreaterThan(1.4);
  });

  it('runs every experiment, one after the other, and gives back what there was before the first', () => {
    ready({ spin: -0.4, edgeFollows: false, innerRadius: 7, lensing: false, mass: 6.5e9 });
    rig.jump({ azimuth: 0.3, polar: 1.2, distance: 31 });
    const { spin: a, edgeFollows, innerRadius, lensing, mass } = useSingularity.getState();
    for (const id of ROTATION_QUESTIONS) {
      startExperience(id);
      const s = useSingularity.getState();
      expect([s.spin, s.edgeFollows, s.lensing, s.doppler, s.redshift, s.phenomenon]).toEqual([EXPERIENCE_SPINS[id], true, true, true, true, id]);
      expect(s.spin).not.toBe(0);
    }
    useSingularity.setState({ spin: 0.2, exposure: 2 });
    expect(bundle.undo?.()).toBe(true);
    const s = useSingularity.getState();
    expect([s.spin, s.edgeFollows, s.innerRadius, s.lensing, s.mass]).toEqual([a, edgeFollows, innerRadius, lensing, mass]);
    // What the experiments never touched is the visitor's.
    expect(s.exposure).toBe(2);
    expect(rig.destination).toEqual({ azimuth: 0.3, polar: 1.2, distance: 31 });
    expect(useExperience.getState()).toEqual({ running: null, before: null });
    expect(bundle.undo?.()).toBe(false);
    leaveExperience();
    expect(useSingularity.getState().spin).toBe(a);
  });
});
