import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { OrbitRig, type CameraProfile } from '@/core/camera/OrbitRig';
import { MODULES } from '@/core/modules/registry';
import { SOURCES } from '@/data/sources';
import { decodeStars } from '@/data/stars';
import { en as moduleEn } from '@/modules/singularity/content/en';
import { fr as moduleFr } from '@/modules/singularity/content/fr';
import { formatNumber } from '@/i18n/format';
import { formatMeasure } from '@/knowledge/measure';
import { frenchSpacing } from '@/i18n/typography';

const profile: CameraProfile = {
  home: { azimuth: 0.5, polar: 1.4, distance: 20 },
  far: { azimuth: 0, polar: 1.5, distance: 200 },
  minDistance: 2,
  maxDistance: 250,
};
const makeRig = (): OrbitRig => {
  const rig = new OrbitRig();
  rig.setProfile(profile);
  rig.jump(profile.home);
  return rig;
};
const run = (rig: OrbitRig, seconds: number): void => {
  for (let t = 0; t < seconds; t += 1 / 60) rig.update(1 / 60);
};

describe('OrbitRig', () => {
  it('stays within its limits', () => {
    const rig = makeRig();
    rig.zoom(1e-6);
    rig.rotate(0, -100);
    run(rig, 5);
    expect(rig.current.distance).toBeCloseTo(2, 3);
    expect(rig.current.polar).toBeGreaterThan(0);
  });

  it('flies to its target by the shortest way round', () => {
    const rig = makeRig();
    rig.jump({ ...profile.home, azimuth: 6 * Math.PI + 0.4 });
    let done = 0;
    rig.flyTo(profile.home, { duration: 1, onDone: () => done++ });
    run(rig, 1.2);
    expect(rig.current.azimuth).toBeCloseTo(6 * Math.PI + 0.5, 6);
    expect(rig.mode).toBe('free');
    expect(done).toBe(1);
  });

  it('gives control back on input without losing the end of the flight', () => {
    const rig = makeRig();
    let done = 0;
    rig.flyTo({ distance: 100 }, { duration: 10, onDone: () => done++ });
    run(rig, 1);
    rig.rotate(0.1, 0);
    expect(rig.mode).toBe('free');
    expect(done).toBe(1);
  });

  it('starts observing without a jump and keeps a safe distance', () => {
    const rig = makeRig();
    rig.setObserving(true);
    const before = { ...rig.current };
    rig.update(1 / 60);
    expect(Math.abs(rig.current.polar - before.polar)).toBeLessThan(0.005);
    for (let i = 0; i < 6000; i++) {
      rig.update(1 / 20);
      expect(rig.current.distance).toBeGreaterThan(profile.minDistance);
    }
  });
});

describe('content', () => {
  it('only loads modules that exist', () => {
    expect(MODULES.filter((m) => m.load).map((m) => m.id)).toEqual(['singularity']);
  });

  it('has the same evidence and the same sources in both languages', () => {
    const outline = (copy: typeof moduleFr): unknown => ({
      simple: copy.model.simple.map((s) => [s.evidence, s.sources]),
      method: copy.model.method.items.map((s) => [s.evidence, s.sources]),
      notes: Object.entries(copy.model.notes).map(([id, n]) => [id, n.items.map((s) => [s.evidence, s.sources])]),
    });
    expect(outline(moduleEn)).toEqual(outline(moduleFr));
  });

  it('backs every observed statement with a source', () => {
    for (const copy of [moduleFr, moduleEn]) {
      const statements = [
        ...copy.model.simple,
        ...copy.model.method.items,
        ...Object.values(copy.model.notes).flatMap((n) => n.items),
      ];
      for (const s of statements) {
        if (s.evidence === 'observed') expect(s.sources.length, s.text).toBeGreaterThan(0);
        for (const id of s.sources) expect(SOURCES[id].url).toMatch(/^https:\/\//);
      }
    }
  });
});

describe('star catalogue', () => {
  const file = readFileSync('public/assets/stars.txt', 'utf8');
  const stars = decodeStars(file);

  it('holds the number of stars quoted in the interface', () => {
    expect(stars.count).toBe(41487);
  });

  it('puts Sirius first, at its catalogue position', () => {
    // RA 101.287 deg, Dec -16.716 deg, V = -1.44 (Hipparcos).
    const [x = 0, y = 0, z = 0] = stars.directions;
    expect((Math.atan2(y, x) * 180) / Math.PI).toBeCloseTo(101.287, 1);
    expect((Math.asin(z) * 180) / Math.PI).toBeCloseTo(-16.716, 1);
    expect(stars.photometry[0]).toBeCloseTo(-1.44, 2);
  });
});

describe('formatting', () => {
  it('writes powers of ten and units in each language', () => {
    expect(formatNumber(4.3e6, 'fr')).toBe('4,3\u00a0×\u00a010⁶');
    expect(formatNumber(1.43e-14, 'en')).toBe('1.43\u00a0×\u00a010⁻¹⁴');
    expect(formatNumber(9.999e6, 'en')).toBe('1\u00a0×\u00a010⁷');
    expect(formatMeasure({ aspect: 'radius', si: 1.27e10 }, 'fr')).toBe('1,27\u00a0×\u00a010⁷\u00a0km');
  });
  it('adds French no-break spaces', () => {
    expect(frenchSpacing({ a: ['Oui : non ?'] })).toEqual({ a: ['Oui\u00a0: non\u00a0?'] });
  });
});
