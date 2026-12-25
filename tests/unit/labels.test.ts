/** Labels over the picture: every one of them, from every seat, with and without rotation. A label is never worth a crash. */
import { beforeEach, describe, expect, it } from 'vitest';
import { view } from '@/core/camera/view';
import { spin } from '@/core/physics/units';
import { fr } from '@/modules/singularity/content/fr';
import { drawn } from '@/modules/singularity/engine';
import { placeLabel, type LabelId } from '@/modules/singularity/labels';
import { useSingularity } from '@/modules/singularity/store';

const IDS = Object.keys(fr.annotations) as LabelId[];
const SPINS = [-0.998, -0.9, -0.3, 0, 1e-6, 1e-3, 0.3, 0.9, 0.998];
/** The camera of the application: looks at the hole, y upwards. */
function sit(polarDeg: number, distance: number, azimuth = 0.55): void {
  const p = (polarDeg * Math.PI) / 180;
  const to = [Math.sin(p) * Math.sin(azimuth), Math.cos(p), Math.sin(p) * Math.cos(azimuth)] as const;
  const right = [Math.cos(azimuth), 0, -Math.sin(azimuth)] as const;
  const up = [to[1] * right[2] - to[2] * right[1], to[2] * right[0] - to[0] * right[2], to[0] * right[1] - to[1] * right[0]] as const;
  Object.assign(view, { width: 1440, height: 900, cx: 520, cy: 450, focal: 1236, right, up, toCamera: to, distance });
}

describe('labels', () => {
  beforeEach(() => { drawn.spin = spin(0); });

  it('are finite or absent, for every rotation, distance and height', () => {
    const lost: string[] = [];
    let asked = 0;
    for (const a of SPINS) for (const polar of [3, 24, 68, 82, 89.5, 112, 176]) for (const distance of [2, 3.2, 9, 23, 165]) for (const lensing of [true, false]) {
      drawn.spin = spin(a);
      sit(polar, distance);
      const state = { ...useSingularity.getState(), spin: a, lensing };
      for (const id of IDS) {
        const at = placeLabel(id, state, true);
        if (at) for (const v of [...at.anchor, ...(at.leader ?? [])]) expect(Number.isFinite(v), `${id} at ${a}, ${polar}, ${distance}`).toBe(true);
        expect(at?.outline ?? '', `${id} at ${a}`).not.toMatch(/NaN|Infinity/);
        // From the seats where the visitor is sent, a place that exists has its label.
        if (lensing && a !== 0 && distance >= 9 && distance < 100 && polar > 20 && polar < 160 && ['isco', 'disk', 'staticLimit', 'approaching', 'receding'].includes(id)) { asked++; if (!at) lost.push(`${id} ${a} ${polar} ${distance}`); }
      }
    }
    expect(asked).toBeGreaterThan(300);
    expect(lost).toEqual([]);
  }, 60_000);

  it('draws no circle for a surface that rotation has deformed', () => {
    sit(68, 13);
    const state = useSingularity.getState();
    expect([placeLabel('horizon', state, false), placeLabel('photonSphere', state, false)]).not.toContain(null);
    expect([placeLabel('horizonRotating', state, false), placeLabel('photonRegion', state, false), placeLabel('staticLimit', state, false)]).toEqual([null, null, null]);
    drawn.spin = spin(0.9);
    expect([placeLabel('horizon', state, false), placeLabel('photonSphere', state, false)]).toEqual([null, null]);
    expect(placeLabel('horizonRotating', state, false)?.outline).toBeUndefined();
    expect(placeLabel('photonRegion', state, false)?.outline).toBe(placeLabel('shadow', state, true)?.outline);
  });

  it('costs little: a picture that moves asks for all of them at every frame', () => {
    drawn.spin = spin(0.9);
    const state = useSingularity.getState();
    const start = performance.now();
    for (let i = 0; i < 40; i++) { sit(60 + i * 0.5, 14); for (const id of IDS) placeLabel(id, state, true); }
    const each = (performance.now() - start) / 40;
    expect(each).toBeLessThan(60); // a guard against a mistake, not a measure of a machine
  });
});
