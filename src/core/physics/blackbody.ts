import { C, H_PLANCK, K_B } from './constants';

export type Rgb = [number, number, number];

/** Piecewise Gaussian lobe used by the Wyman et al. fit. */
function lobe(x: number, mu: number, s1: number, s2: number): number {
  const t = (x - mu) / (x < mu ? s1 : s2);
  return Math.exp(-0.5 * t * t);
}

/** CIE 1931 2-degree colour matching functions, multi-lobe fit of Wyman, Sloan & Shirley (2013). */
export function cieXyz(nm: number): Rgb {
  return [
    1.056 * lobe(nm, 599.8, 37.9, 31.0) +
      0.362 * lobe(nm, 442.0, 16.0, 26.7) -
      0.065 * lobe(nm, 501.1, 20.4, 26.2),
    0.821 * lobe(nm, 568.8, 46.9, 40.5) + 0.286 * lobe(nm, 530.9, 16.3, 31.1),
    1.217 * lobe(nm, 437.0, 11.8, 36.0) + 0.681 * lobe(nm, 459.0, 26.0, 13.8),
  ];
}

/** Planck spectral radiance B_lambda, arbitrary common scale. */
function planck(nm: number, T: number): number {
  const l = nm * 1e-9;
  return 1e-30 / (l ** 5 * Math.expm1((H_PLANCK * C) / (l * K_B * T)));
}

/** CIE 1931 (x, y) chromaticity of a blackbody at temperature T. */
export function blackbodyChromaticity(T: number): [number, number] {
  let X = 0;
  let Y = 0;
  let Z = 0;
  for (let nm = 380; nm <= 780; nm += 5) {
    const b = planck(nm, T);
    const [x, y, z] = cieXyz(nm);
    X += b * x;
    Y += b * y;
    Z += b * z;
  }
  const sum = X + Y + Z;
  return [X / sum, Y / sum];
}

/**
 * Linear sRGB hue of a blackbody. Carries the colour only: the strongest channel is
 * normalised to 1 and out-of-gamut channels are clipped to 0.
 */
export function blackbodyRgb(T: number): Rgb {
  const [x, y] = blackbodyChromaticity(T);
  const X = x / y;
  const Z = (1 - x - y) / y;
  const rgb: Rgb = [
    3.2404542 * X - 1.5371385 - 0.4985314 * Z,
    -0.969266 * X + 1.8760108 + 0.041556 * Z,
    0.0556434 * X - 0.2040259 + 1.0572252 * Z,
  ];
  const max = Math.max(...rgb);
  return rgb.map((v) => Math.max(0, v) / max) as Rgb;
}

/** Colour temperature from the B-V index, Ballesteros (2012). */
export function temperatureFromBV(bv: number): number {
  return 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
}
