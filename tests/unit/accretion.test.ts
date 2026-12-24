/**
 * The relativistic thin disk (Page & Thorne 1974). References: research/kerr/c/gold.py, which starts from the metric
 * and uses none of the formulas under test; the closed form of the paper, below; numbers printed in papers.
 *
 * Tolerance on the flux: 1e-12, plus what the radius itself allows. A radius is known to one part in 2^52, and
 * the flux vanishes at the edge as the square of the distance at most: at a relative distance s, its last
 * digits mean a few 2^-52 / s, whatever the method. 32 of them are allowed.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { C, G, GM_SUN, SIGMA_SB } from '@/core/physics/constants';
import { eddingtonLuminosity, effectiveTemperature, fluxAt, hottestRing, thinDisk } from '@/core/physics/accretion/disk';
import { brightestRing, fluxShape, ImpossibleDisk, innerEdge } from '@/core/physics/accretion/pageThorne';
import { bindingEfficiency, lastStableOrbit, orbitalEnergy, orbitalMomentum, orbitalRate } from '@/core/physics/kerrOrbits';
import { lengthM, lengthRs, rsToM, solarMasses, spin, type LengthM, type Spin } from '@/core/physics/units';
import { diskTable, diskTableKeeper, readTable, TABLE_SIZE } from '@/modules/singularity/rendering/diskTable';
import { diskPeakTemperature, ISCO_EFFICIENCY, temperatureProfile } from './newtonianDisk';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const NEWTON = 3 / (8 * Math.PI);
const still = spin(0);
const gap = (x: number, y: number): number => Math.abs(x / y - 1);
/** Last stable orbit, just outside, and the edges of the present control when the model allows them. */
const edges = (a: Spin): LengthM[] => [lastStableOrbit(a), ...[1.001, 1.3].map((k) => lengthM(lastStableOrbit(a) * k)), ...[3, 6, 9].map((r) => rsToM(lengthRs(r)))].filter((r) => r >= lastStableOrbit(a));

/** Page & Thorne 15n, with their lower limit x0 left free. */
function closedForm(r: number, inner: number, a: number): number {
  const [x, x0, t] = [Math.sqrt(r), Math.sqrt(inner), Math.acos(a)];
  const roots = [2 * Math.cos((t - Math.PI) / 3), 2 * Math.cos((t + Math.PI) / 3), -2 * Math.cos(t / 3)];
  let w = x - x0 - 1.5 * a * Math.log(x / x0);
  for (const p of roots) {
    const [q = NaN, s = NaN] = roots.filter((o) => o !== p);
    if (Math.abs(p) > 1e-12) w -= ((3 * (p - a) ** 2) / (p * (p - q) * (p - s))) * Math.log((x - p) / (x0 - p));
  }
  return (NEWTON * w) / (r * r * (x ** 3 - 3 * x + 2 * a));
}

/** Integral over the whole disk of f(r) dr, with r = r_in / s^2, by a rule unrelated to the one under test. */
function overDisk(inner: number, f: (r: LengthM) => number): number {
  const n = 2000; // Simpson; the integrand vanishes at both ends
  let sum = 0;
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f((inner / (i / n) ** 2) as LengthM) * ((2 * inner) / (i / n) ** 3);
  return sum / (3 * n);
}

describe('flux of the relativistic disk', () => {
  interface Known { spin: number; inner: number; atLastStable: boolean; efficiency: number; flux: [number, number][] }
  const { disks } = JSON.parse(readFileSync('tests/unit/fixtures/accretion-gold.json', 'utf8')) as { disks: Known[] };

  it('is that of the conservation laws, integrated in 34 digits from the metric alone', () => {
    let seen = 0;
    for (const d of disks) {
      const a = spin(d.spin);
      const inner = d.atLastStable ? lastStableOrbit(a) : lengthM(d.inner);
      expect(gap(bindingEfficiency(inner, a), d.efficiency)).toBeLessThan(1e-12);
      for (const [r, f] of d.flux) {
        expect(gap(fluxShape(lengthM(r), inner, a), f)).toBeLessThan(1e-12 + (32 * 2 ** -52) / (r / d.inner - 1));
        seen++;
      }
    }
    expect(seen).toBe(864);
  });

  it('is the closed form of Page & Thorne where that one keeps its digits', () => {
    for (const a of SPINS) for (const inner of edges(a)) for (const k of [1.05, 1.5, 3, 20, 1e3, 1e6]) expect(gap(fluxShape(lengthM(inner * k), inner, a), closedForm(inner * k, inner, a))).toBeLessThan(1e-10);
  });

  it('obeys both conservation laws, with the orbits of the Kerr engine', () => {
    const slope = (f: (r: LengthM) => number, r: number): number => { const h = 1e-3 * r; return (8 * (f(lengthM(r + h)) - f(lengthM(r - h))) - f(lengthM(r + 2 * h)) + f(lengthM(r - 2 * h))) / (12 * h); };
    for (const a of SPINS) for (const inner of edges(a)) for (const k of [1.2, 2, 8]) {
      const r = lengthM(inner * k);
      const f = (q: LengthM): number => 4 * Math.PI * q * fluxShape(q, inner, a);
      // PT 33: the torque that goes with this flux.
      const w = (q: LengthM): number => (f(q) * (orbitalEnergy(q, a) - orbitalRate(q, a) * orbitalMomentum(q, a))) / -slope((s) => orbitalRate(s, a), q);
      expect(gap(slope((q) => orbitalMomentum(q, a) - w(q), r), f(r) * orbitalMomentum(r, a))).toBeLessThan(1e-7);
      expect(gap(slope((q) => orbitalEnergy(q, a) - orbitalRate(q, a) * w(q), r), f(r) * orbitalEnergy(r, a))).toBeLessThan(1e-7);
      expect(w(r)).toBeGreaterThan(0);
    }
  });

  it('gives back, once far away, exactly the energy that the gas has lost: any spin, any edge', () => {
    for (const a of SPINS) for (const inner of edges(a)) expect(gap(overDisk(inner, (r) => 4 * Math.PI * r * fluxShape(r, inner, a) * orbitalEnergy(r, a)), bindingEfficiency(inner, a))).toBeLessThan(1e-6);
  });

  it('agrees with the numbers printed by Luminet (1979) and Thorne (1974)', () => {
    const top = brightestRing(lengthM(6), still);
    expect(top.r).toBeCloseTo(9.55, 2);
    expect(top.shape / NEWTON).toBeCloseTo(1.146e-4, 7);
    expect(top.shape).toBeCloseTo(1.37e-5, 7); // Thorne, figure 4
    expect(top.shape / (NEWTON / top.r ** 3)).toBeCloseTo(0.1, 2); // equation 9
    const fast = 0.9982 as Spin; // beyond the range of the application, for the comparison only
    const inner = lastStableOrbit(fast);
    const bright = brightestRing(inner, fast);
    expect(bright.shape).toBeCloseTo(0.00498, 5); // figure 3
    expect(bright.shape / (NEWTON / bright.r ** 3)).toBeCloseTo(0.16, 2); // equation 9
    expect(bindingEfficiency(inner, fast)).toBeCloseTo(0.324, 3); // table 1
    expect(bindingEfficiency(lastStableOrbit(0.9978 as Spin), 0.9978 as Spin)).toBeCloseTo(0.318, 3);
    expect(bindingEfficiency(lengthM(6), still)).toBeCloseTo(0.0572, 4);
    const ergosphere = overDisk(inner, (r) => (r < 2 ? 4 * Math.PI * r * fluxShape(r, inner, fast) * orbitalEnergy(r, fast) : 0));
    expect(ergosphere / bindingEfficiency(inner, fast)).toBeCloseTo(0.14, 2); // page 512
  });

  it('radiates far away three times what gravity gives there, as Thorne notes', () => {
    const r = lengthM(1e7);
    expect((4 * Math.PI * r * fluxShape(r, lengthM(6), still)) / (0.5 / r ** 2)).toBeCloseTo(3, 1);
  });

  it('joins the Newtonian profile as one over the square root of the radius, and no faster', () => {
    // F / F_newton = 1 - K / sqrt(r), with K = (sqrt(3)/2) ln[(sqrt(6) + sqrt(3)) / (sqrt(6) - sqrt(3))] without rotation.
    const K = (Math.sqrt(3) / 2) * Math.log((Math.sqrt(6) + Math.sqrt(3)) / (Math.sqrt(6) - Math.sqrt(3)));
    const missing = (r: number): number => 1 - fluxShape(lengthM(r), lengthM(6), still) / ((NEWTON / r ** 3) * (1 - Math.sqrt(6 / r)));
    for (const r of [1e4, 1e6, 1e8]) expect(Math.abs(missing(r) * Math.sqrt(r) - K)).toBeLessThan(3 / Math.sqrt(r));
    // The former criterion, « less than 1 % beyond some radius », is met on the temperature at some 1500 M only.
    expect(missing(1000) / 4).toBeGreaterThan(0.01);
  });
});

describe('edge of the disk', () => {
  it('has no flux at all, and never a negative one beside it', () => {
    for (const a of SPINS) for (const inner of edges(a)) {
      expect(fluxShape(inner, inner, a)).toBe(0);
      expect(fluxShape(lengthM(inner / 2), inner, a)).toBe(0);
      let before = 0;
      for (let k = 0; k < 52; k += 0.5) {
        const f = fluxShape(lengthM(inner * (1 + 2 ** (k - 52))), inner, a);
        expect(f).toBeGreaterThanOrEqual(before); // rises, up to the brightest ring
        if (k > 45) break;
        before = f;
      }
    }
  });

  it('starts as the square of the distance at the last stable orbit, in proportion to it when truncated', () => {
    for (const a of SPINS) {
      const power = (inner: LengthM): number => Math.log2(fluxShape(lengthM(inner * (1 + 2e-5)), inner, a) / fluxShape(lengthM(inner * (1 + 1e-5)), inner, a));
      expect(power(lastStableOrbit(a))).toBeCloseTo(2, 3);
      expect(power(lengthM(lastStableOrbit(a) * 1.5))).toBeCloseTo(1, 3);
    }
  });

  it('is the last stable orbit unless asked otherwise, and is refused any nearer', () => {
    for (const a of SPINS) {
      const last = lastStableOrbit(a);
      expect(innerEdge(a)).toBe(last);
      expect(innerEdge(a, last)).toBe(last);
      for (const k of [1 - 1e-12, 0.9, 0]) expect(() => innerEdge(a, lengthM(last * k))).toThrow(ImpossibleDisk);
      expect(() => fluxShape(lengthM(50), lengthM(last * 0.99), a)).toThrow(ImpossibleDisk);
      // The reason: the same formula would give light that cools the disk by a negative amount.
      expect(closedForm(last * 0.92, last * 0.9, a)).toBeLessThan(0);
    }
    // 3 r_s, the present default, is not possible when the hole turns against the disk.
    expect(() => innerEdge(spin(-0.5), rsToM(lengthRs(3)))).toThrow(ImpossibleDisk);
    expect(innerEdge(spin(-0.998), rsToM(lengthRs(6)))).toBe(12);
  });

  it('refuses what is not a number', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1]) {
      expect(() => innerEdge(still, bad as LengthM)).toThrow(RangeError);
      expect(() => fluxShape(bad as LengthM, lengthM(6), still)).toThrow(RangeError);
      expect(() => thinDisk({ mass: solarMasses(10), spin: still, eddington: bad })).toThrow(RangeError);
    }
    expect(() => thinDisk({ mass: solarMasses(10), spin: still, eddington: 0 })).toThrow(RangeError);
  });

  it('moves the flux smoothly, with the spin through zero and with the edge from the last stable orbit', () => {
    const at = (a: number, k = 1): number => { const s = spin(a); const inner = lengthM(lastStableOrbit(s) * k); return fluxShape(lengthM(12), inner, s); };
    for (const e of [1e-3, 1e-6, 1e-9, 1e-12]) {
      expect(gap(at(e), at(0))).toBeLessThan(2 * e);
      expect(gap(at(-e), at(0))).toBeLessThan(2 * e);
      expect(gap(at(0.9, 1 + e), at(0.9))).toBeLessThan(2 * e);
      // Same slope on both sides of zero.
      expect(Math.abs((at(e) + at(-e)) / at(0) - 2)).toBeLessThan(2 * e * e + 1e-14);
    }
  });

  it('keeps the last stable orbit exact when the spin is nearly zero, where the published form loses its digits', () => {
    // r = 6 - 4 sqrt(2/3) a + ...
    for (const e of [1e-4, 1e-6, 1e-8, 1e-10]) for (const s of [1, -1]) expect(gap((6 - lastStableOrbit(spin(s * e))) / (s * e), 4 * Math.sqrt(2 / 3))).toBeLessThan(e + 1e-14 / e);
    expect(lastStableOrbit(still)).toBe(6);
  });
});

describe('disk in SI units', () => {
  const settings = { mass: solarMasses(4.3e6), spin: still, eddington: 0.1 };

  it('has the flux of Page & Thorne with every c and G written out', () => {
    const disk = thinDisk(settings);
    const kg = (GM_SUN * settings.mass) / G;
    const rate = (0.1 * eddingtonLuminosity(settings.mass)) / ((1 - Math.sqrt(8 / 9)) * C ** 2);
    expect(gap(disk.accretionRate, rate)).toBeLessThan(1e-12);
    // 3 Mdot c^6 / (8 pi G^2 M^2): kg/s (m/s)^6 / (m^3 kg^-1 s^-2)^2 / kg^2 = kg s^-3 = W/m^2.
    const unit = (3 * rate * C ** 6) / (8 * Math.PI * G ** 2 * kg ** 2);
    expect(gap(fluxAt(disk, lengthM(9.55)), unit * (closedForm(9.55, 6, 0) / NEWTON))).toBeLessThan(1e-10);
    expect(gap(effectiveTemperature(fluxAt(disk, lengthM(9.55))), (fluxAt(disk, lengthM(9.55)) / SIGMA_SB) ** 0.25)).toBeLessThan(1e-15);
  });

  it('sends far away the luminosity it was asked for, both faces together, in watts', () => {
    for (const a of SPINS) for (const inner of edges(a)) {
      const disk = thinDisk({ mass: solarMasses(10), spin: a, eddington: 0.2, inner });
      const rg = (GM_SUN * 10) / C ** 2;
      // Two faces, 2 pi r dr of the coordinate r in metres, each joule worth E once far away.
      const watts = overDisk(inner, (r) => 2 * fluxAt(disk, r) * orbitalEnergy(r, a) * 2 * Math.PI * (r * rg) * rg);
      expect(gap(watts, 0.2 * eddingtonLuminosity(10))).toBeLessThan(1e-6);
      expect(disk.luminosity).toBe(0.2 * eddingtonLuminosity(10));
    }
  });

  it('scales as it must: hotter when lighter or fed more, same shape for every mass', () => {
    const hot = (mass: number, eddington: number): { r: LengthM; temperature: number } => hottestRing(thinDisk({ mass: solarMasses(mass), spin: spin(0.5), eddington }));
    const one = hot(10, 0.1);
    expect(gap(hot(1e5, 0.1).temperature, one.temperature / 10)).toBeLessThan(1e-12); // M^(-1/4)
    expect(gap(hot(10, 0.0016).temperature, one.temperature * 0.016 ** 0.25)).toBeLessThan(1e-12); // Mdot^(1/4)
    expect(hot(6.5e9, 0.01).r).toBe(one.r);
  });

  it('gets hotter with the spin, at the same accretion rate and at the same luminosity', () => {
    const last = SPINS.map((a) => { const d = thinDisk({ ...settings, spin: a }); const { temperature } = hottestRing(d); return [temperature, temperature / d.accretionRate ** 0.25] as const; });
    for (let i = 1; i < last.length; i++) for (const k of [0, 1] as const) expect(last[i]?.[k]).toBeGreaterThan(last[i - 1]?.[k] ?? NaN);
  });
});

describe('gap E-17: the disk of today against the relativistic one', () => {
  const settings = { mass: solarMasses(4.3e6), spin: still, eddington: 0.1 };
  const ratio = (rs: number): { shown: number; sameRate: number; samePower: number } => {
    const disk = thinDisk({ ...settings, inner: rsToM(lengthRs(rs)) });
    const shown = diskPeakTemperature(settings.mass, settings.eddington, rs) / hottestRing(disk).temperature;
    return { shown, sameRate: shown * (ISCO_EFFICIENCY / disk.efficiency) ** 0.25, samePower: shown * (ISCO_EFFICIENCY * 4 * rs) ** 0.25 };
  };

  it('is +23.0002 %, +11.9523 % and -16.5971 %, as computed three times before', () => {
    expect(ratio(3).shown).toBeCloseTo(1.230002, 6);
    expect(ratio(3).sameRate).toBeCloseTo(1.230002, 6);
    expect(ratio(3).samePower).toBeCloseTo(1.119523, 6);
    expect(ratio(9).shown).toBeCloseTo(0.834029, 6);
    expect(hottestRing(thinDisk(settings)).r / 2).toBeCloseTo(4.7755, 4);
  });

  it('comes from two causes, the profile and the accretion rate, which pull against each other', () => {
    for (const rs of [3, 4, 6, 9]) {
      const { efficiency } = thinDisk({ ...settings, inner: rsToM(lengthRs(rs)) });
      expect(gap(ratio(rs).shown, ratio(rs).sameRate * (efficiency / ISCO_EFFICIENCY) ** 0.25)).toBeLessThan(1e-12);
      expect(ratio(rs).sameRate).toBeGreaterThan(1);
      expect(efficiency).toBeLessThan(ISCO_EFFICIENCY + 1e-12);
    }
    // The profile alone, brightness for brightness at the same peak: dimmer inside, brighter outside.
    const change = (rs: number): number => fluxShape(lengthM(2 * rs), lengthM(6), still) / brightestRing(lengthM(6), still).shape / temperatureProfile(rs, 3) ** 4;
    expect(change(3.2)).toBeCloseTo(0.26, 2);
    expect(change(15)).toBeCloseTo(1.74, 2);
  });
});

describe('table for the image', () => {
  it('gives the flux within one part in a thousand everywhere, edge included', () => {
    // Fixed before it was measured: a quarter of one step out of 255.
    for (const a of SPINS) for (const inner of [...edges(a), ...[1.0001, 1.01, 1.05].map((k) => lengthM(lastStableOrbit(a) * k))]) {
      const table = diskTable(a, inner);
      const top = brightestRing(inner, a).shape;
      for (let i = 0; i < 300; i++) {
        const r = lengthM(inner * (1 + 10 ** (-7 + i / 33)));
        const exact = fluxShape(r, inner, a) / top;
        expect(gap(readTable(table, r), exact)).toBeLessThan(1e-3);
        expect(Math.abs(readTable(table, r) ** 0.25 - exact ** 0.25)).toBeLessThan(2.5e-4);
      }
    }
  });

  it('is exactly zero at the edge and inside it, finite and never negative', () => {
    for (const a of SPINS) for (const inner of edges(a)) {
      const table = diskTable(a, inner);
      expect(table.values).toHaveLength(TABLE_SIZE);
      expect(table.values.every((v) => Number.isFinite(v) && v > 0)).toBe(true);
      expect(readTable(table, inner)).toBe(0);
      expect(readTable(table, lengthM(inner * 0.99))).toBe(0);
      for (const k of [2 ** -50, 1e-9, 1e6]) expect(readTable(table, lengthM(inner * (1 + k)))).toBeGreaterThanOrEqual(0);
    }
  });

  it('keeps its digits on the very edge, where 1 - xi has none left (review of phase C.1)', () => {
    // The case of the review: one step of a double above 6 M. The table used to answer 7.97e-30.
    const r = lengthM(6 * (1 + Number.EPSILON));
    expect(fluxShape(r, lengthM(6), still) / brightestRing(lengthM(6), still).shape).toBeCloseTo(3.541273340649244e-30, 40);
    expect(gap(readTable(diskTable(still), r), 3.541273340649244e-30)).toBeLessThan(1e-5);
    // Relative error, on 10 000 points within a millionth of the edge. The flux itself is under 1e-11 there: the
    // defect could not be seen, but a ratio of two such numbers would have been wrong by a factor two.
    let seen = 0;
    for (const a of SPINS) for (const k of [1, 1 + 1e-6, 1.0001, 1.002, 1.05, 1.5, 3]) {
      const inner = lengthM(lastStableOrbit(a) * k);
      const table = diskTable(a, inner);
      const top = brightestRing(inner, a).shape;
      for (let e = -15.6; e < -6; e += 0.045) {
        const q = lengthM(inner * (1 + 10 ** e));
        if (q <= inner) continue;
        expect(gap(readTable(table, q), fluxShape(q, inner, a) / top)).toBeLessThan(1e-3);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(10_000);
  });

  it('is made again only when the spin or the edge changes', () => {
    const keep = diskTableKeeper();
    const first = keep(spin(0.5));
    expect(keep(spin(0.5))).toBe(first);
    expect(keep(spin(0.5), lastStableOrbit(spin(0.5)))).toBe(first);
    expect(keep(spin(0.6))).not.toBe(first);
    expect(() => keep(spin(0.6), lengthM(1))).toThrow(ImpossibleDisk);
    expect(keep(spin(0.6)).spin).toBe(0.6);
  });
});
