/** The profile of the disk, from the control to the uniforms of the shader. No graphics card is needed. */
import type { DataTexture} from 'three';
import { Matrix3, PerspectiveCamera, Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { lengthRs, rsToM, spin } from '@/core/physics/units';
import { QUALITY_PRESETS } from '@/core/quality';
import { BlackHoleMaterial } from '@/modules/singularity/BlackHoleMaterial';
import { diskTable } from '@/modules/singularity/rendering/diskTable';
import { DEFAULT_PARAMS } from '@/modules/singularity/store';
import shader from '@/shaders/blackhole.frag.glsl?raw';

const make = (): BlackHoleMaterial => new BlackHoleMaterial({ sky: new Texture(), noise: new Texture(), blackbody: new Texture() }, new Matrix3());
const frame = (m: BlackHoleMaterial, innerRadius: number, dt = 1 / 60): void => { m.update({ ...DEFAULT_PARAMS, edgeFollows: false, innerRadius, phenomenon: null }, new PerspectiveCamera(), 400, QUALITY_PRESETS.low, dt, 0); };
const read = (m: BlackHoleMaterial): { rin: number; slack: number; scale: number; texture: DataTexture; values: Float32Array } => {
  const u = m.material.uniforms;
  const texture = u.uDiskTable?.value as DataTexture;
  return { rin: u.uRin?.value as number, slack: u.uDiskSlack?.value as number, scale: u.uDiskScale?.value as number, texture, values: texture.image.data as Float32Array };
};

describe('profile of the disk in the shader', () => {
  it('has the table of the inner edge from the first image on, and at each step while the edge moves', () => {
    const m = make();
    expect(read(m).slack).toBe(0);
    for (const target of [6, 9, 3, 4.5]) for (let i = 0; i < 40; i++) {
      frame(m, target);
      const { rin, slack, scale, values } = read(m);
      const table = diskTable(spin(0), rsToM(lengthRs(rin)));
      expect(rin).toBeGreaterThanOrEqual(3);
      expect([slack, scale]).toEqual([table.slack, table.scale]);
      expect(values).toEqual(table.values);
    }
  });

  it('is not computed again, nor sent again to the card, while the edge stays', () => {
    const m = make();
    for (let i = 0; i < 600; i++) frame(m, 6);
    expect(read(m).rin).toBe(6);
    const { texture } = read(m);
    const { version } = texture;
    for (let i = 0; i < 600; i++) frame(m, 6);
    expect(read(m).texture).toBe(texture);
    expect(texture.version).toBe(version);
  });

  it('gives its texture back with the material', () => {
    const m = make();
    const gone = vi.fn();
    read(m).texture.addEventListener('dispose', gone);
    m.dispose();
    expect(gone).toHaveBeenCalledOnce();
  });

  it('has a sampler precise enough for its 32 bits, and no other profile left', () => {
    // Samplers are of low precision unless said otherwise.
    expect(shader).toContain('uniform highp sampler2D uDiskTable;');
    expect(shader).not.toContain('0.48796');
    expect(shader.match(/diskFlux\(/g)).toHaveLength(2);
  });
});

describe('last interval of the table, in single precision', () => {
  // GLSL ES 3.0 lets a card be wrong by 2.5 units in the last place for a division, and asks nothing better of a root.
  const ulp = 2 ** -23;
  const last = 255;
  const coefficient = (r: number, edge: number, error: number): number => {
    const ratio = Math.fround(Math.fround(edge / r) * (1 + error));
    const place = Math.fround(Math.fround(Math.sqrt(ratio) * (1 + error)) * last);
    return Math.fround(place - Math.min(Math.trunc(place), last - 1));
  };

  it('never asks for more than the last value, with exact rounding: the first 100 000 numbers above each edge', () => {
    for (const edge of [3, 3.7, 4.66, 6, 9].map(Math.fround)) {
      const bits = new Uint32Array(1);
      const value = new Float32Array(bits.buffer);
      value[0] = edge;
      for (let i = 0; i < 100_000; i++) {
        bits[0]!++; // eslint-disable-line @typescript-eslint/no-non-null-assertion -- one element, just made
        const k = coefficient(value[0], edge, 0);
        if (k < 0 || k > 1) throw new Error(`${k} at ${value[0]}`);
      }
      expect(coefficient(edge, edge, 0)).toBe(1);
    }
  });

  it('would change the flux by less than a millionth on the least careful card allowed: no clamp is needed', () => {
    for (const edge of [3, 3.7, 4.66, 6, 9]) {
      const k = coefficient(edge * (1 + ulp), edge, 2.5 * ulp);
      expect(k).toBeGreaterThan(1);
      expect(k - 1).toBeLessThan(2e-4);
      const { values } = diskTable(spin(0), rsToM(lengthRs(edge)));
      const [before = NaN, end = NaN] = values.slice(-2);
      // Straight continuation of the last interval: what a clamp would remove. The table itself is right to 2e-4.
      expect(Math.abs(((k - 1) * (end - before)) / end)).toBeLessThan(1e-6);
    }
  });
});
