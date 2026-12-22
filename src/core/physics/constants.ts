/**
 * SI constants. Values: CODATA 2018 (NIST) except where noted.
 * See `src/data/sources.ts` for the references.
 */
export const C = 299_792_458; // m/s, exact
export const G = 6.6743e-11; // m^3 kg^-1 s^-2
export const H_PLANCK = 6.62607015e-34; // J s, exact
export const K_B = 1.380649e-23; // J/K, exact
export const SIGMA_SB = 5.670374419e-8; // W m^-2 K^-4
export const SIGMA_T = 6.6524587321e-29; // m^2, Thomson cross-section
export const M_PROTON = 1.67262192369e-27; // kg
export const WIEN_B = 2.897771955e-3; // m K

/** IAU 2015 Resolution B3 nominal solar mass parameter, m^3 s^-2. */
export const GM_SUN = 1.3271244e20;

/** IAU 2015 Resolution B3 nominal terrestrial and jovian mass parameters, m^3 s^-2. */
export const GM_EARTH = 3.986004e14;
export const GM_JUPITER = 1.2668653e17;
/** IAU 2015 Resolution B3 nominal radii (equatorial for the planets), m. */
export const R_SUN = 6.957e8;
export const R_EARTH = 6.3781e6;
export const R_JUPITER = 7.1492e7;
/** IAU 2015 Resolution B3 nominal solar luminosity (W) and effective temperature (K). */
export const L_SUN = 3.828e26;
export const T_SUN = 5772;

export const AU = 149_597_870_700; // m, exact (IAU 2012 B2)
export const DAY = 86_400; // s
export const YEAR = 365.25 * DAY; // s, Julian year
export const LIGHT_YEAR = C * YEAR; // m, exact (IAU)
export const PARSEC = (AU * 648_000) / Math.PI; // m, exact (IAU 2015 B2)
export const G_STANDARD = 9.80665; // m s^-2, conventional standard gravity
