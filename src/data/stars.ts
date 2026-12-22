import { temperatureFromBV } from '@/core/physics/blackbody';

/** Star catalogue decoded from public/assets/stars.bin (see scripts/build-star-catalog.mjs). */
export interface StarCatalog {
  count: number;
  /** Unit vectors, equatorial J2000. */
  directions: Float32Array;
  /** Pairs: apparent visual magnitude, colour temperature in kelvin. */
  photometry: Float32Array;
}

const FIELDS = 5;

export function decodeStars(buffer: ArrayBuffer): StarCatalog {
  const view = new DataView(buffer);
  const count = Math.floor(buffer.byteLength / (FIELDS * 2));
  const directions = new Float32Array(count * 3);
  const photometry = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const at = (field: number): number => view.getInt16((i * FIELDS + field) * 2, true);
    directions.set([at(0) / 32767, at(1) / 32767, at(2) / 32767], i * 3);
    photometry.set([at(3) / 1000, temperatureFromBV(Math.max(-0.35, at(4) / 1000))], i * 2);
  }
  return { count, directions, photometry };
}

export async function loadStars(signal?: AbortSignal): Promise<StarCatalog> {
  const url = `${import.meta.env.BASE_URL}assets/stars.bin`;
  const response = await fetch(url, signal ? { signal } : undefined);
  if (!response.ok) throw new Error(`Star catalogue: HTTP ${response.status}`);
  return decodeStars(await response.arrayBuffer());
}
