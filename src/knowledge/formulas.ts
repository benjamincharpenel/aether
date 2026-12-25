/**
 * Formulas of the application, written once: symbols, meaning, status, sources, and how to compute
 * them from the values on screen.
 *
 * Notation of `left` and `right`: TeX in which <X> stands for the symbol X and `*` for a product.
 * The same template gives the symbolic formula and the numerical one, where every symbol is
 * replaced by its value, so that the two can never disagree.
 */
import { hottestRing, thinDisk } from '@/core/physics/accretion/disk';
import { C, G, GM_SUN, H_PLANCK, K_B, M_PROTON, SIGMA_SB, SIGMA_T, WIEN_B } from '@/core/physics/constants';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import { lengthM, solarMasses, spin } from '@/core/physics/units';
import type { Evidence, SourceId } from '@/data/sources';
import { formatNumber } from '@/i18n/format';
import type { Language, Localized } from '@/i18n/types';
import type { Measure } from './measure';
import type { EntryId } from './atlas/types';

/** Values of the active scene, in SI. Every formula is computed from these alone. */
export interface LiveValues {
  /** Mass of the black hole, kg. */
  M: number;
  /** Position of the observer, m. */
  r: number;
  /** Inner edge of the disk, m. */
  rin: number;
  /** Luminosity over the Eddington luminosity. */
  lambda: number;
  /** Rotation, from -0.998 to 0.998; zero at rest. */
  spin: number;
}

/** Used when no scene provides values: a black hole of one solar mass seen from ten radii. */
export const EXAMPLE_VALUES: LiveValues = {
  M: GM_SUN / G,
  r: (20 * GM_SUN) / C ** 2,
  rin: (6 * GM_SUN) / C ** 2,
  lambda: 0.1,
  spin: 0,
};

interface SymbolDefinition {
  tex: string;
  name: Localized<string>;
  /** Atlas entry that explains it. */
  entry: EntryId;
  /** Value for the current scene; absent for symbols without one. */
  measure?: (v: LiveValues) => Measure;
  /** Unit in which the value enters the formula, in TeX. Empty for a pure number. */
  unit?: string;
}

const rs = (v: LiveValues): number => (2 * G * v.M) / C ** 2;
const ledd = (v: LiveValues): number => (4 * Math.PI * G * v.M * M_PROTON * C) / SIGMA_T;

function solveDisk(v: LiveValues): { efficiency: number; accretionRate: number; r: number; temperature: number } {
  const unit = rs(v) / 2; // GM/c^2
  // The edge comes back from metres: rounding may have put it a hair under the last stable orbit.
  const inner = lengthM(Math.max(v.rin / unit, lastStableOrbit(spin(v.spin))));
  const disk = thinDisk({ mass: solarMasses((v.M * G) / GM_SUN), spin: spin(v.spin), eddington: v.lambda, inner });
  const ring = hottestRing(disk);
  return { efficiency: disk.efficiency, accretionRate: disk.accretionRate, r: ring.r * unit, temperature: ring.temperature };
}
let solved: { values: LiveValues; disk: ReturnType<typeof solveDisk> } | undefined;
/** The disk of the scene. Several symbols of a formula ask for it in a row: the last answer is kept. */
const diskOf = (v: LiveValues): ReturnType<typeof solveDisk> => (solved?.values === v ? solved : (solved = { values: v, disk: solveDisk(v) })).disk;
const mdot = (v: LiveValues): number => diskOf(v).accretionRate;
const rpeak = (v: LiveValues): number => diskOf(v).r;
const tdisk = (v: LiveValues): number => diskOf(v).temperature;
/** What relativity and the edge leave of the Newtonian flux 3 G M Mdot / (8 pi r^3). */
const share = (v: LiveValues): number => (SIGMA_SB * tdisk(v) ** 4 * 8 * Math.PI * rpeak(v) ** 3) / (3 * G * v.M * mdot(v));
const beta = (v: LiveValues): number => Math.sqrt(rs(v) / (2 * (v.rin - rs(v))));

const constant = (unit: string, si: number): Pick<SymbolDefinition, 'measure' | 'unit'> => ({
  measure: () => ({ aspect: 'multiple', si }),
  unit,
});

export const SYMBOLS = {
  Rs: { tex: 'r_s', name: { fr: 'rayon de Schwarzschild', en: 'Schwarzschild radius' }, entry: 'schwarzschildRadius', measure: (v) => ({ aspect: 'radius', si: rs(v) }), unit: 'm' },
  G: { tex: 'G', name: { fr: 'constante gravitationnelle', en: 'gravitational constant' }, entry: 'gravitationalConstant', ...constant('m^3\\,kg^{-1}\\,s^{-2}', G) },
  M: { tex: 'M', name: { fr: 'masse du trou noir', en: 'mass of the black hole' }, entry: 'solarMass', measure: (v) => ({ aspect: 'mass', si: v.M }), unit: 'kg' },
  c: { tex: 'c', name: { fr: 'vitesse de la lumière dans le vide', en: 'speed of light in vacuum' }, entry: 'speedOfLight', ...constant('m\\,s^{-1}', C) },
  r: { tex: 'r', name: { fr: 'votre distance au centre', en: 'your distance to the centre' }, entry: 'metre', measure: (v) => ({ aspect: 'distance', si: v.r }), unit: 'm' },
  rin: { tex: 'r_{\\mathrm{in}}', name: { fr: 'rayon interne du disque', en: 'inner radius of the disk' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'radius', si: v.rin }), unit: 'm' },
  rpeak: { tex: 'r', name: { fr: 'rayon où le disque est le plus chaud', en: 'radius where the disk is hottest' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'radius', si: rpeak(v) }), unit: 'm' },
  rph: { tex: 'r_{\\mathrm{ph}}', name: { fr: 'rayon de la sphère de photons', en: 'radius of the photon sphere' }, entry: 'photonSphere', measure: (v) => ({ aspect: 'radius', si: 1.5 * rs(v) }), unit: 'm' },
  risco: { tex: 'r_{\\mathrm{isco}}', name: { fr: 'rayon de la dernière orbite stable', en: 'radius of the last stable orbit' }, entry: 'isco', measure: (v) => ({ aspect: 'radius', si: 3 * rs(v) }), unit: 'm' },
  bc: { tex: 'b_c', name: { fr: 'rayon apparent de l’ombre vue de très loin', en: 'apparent radius of the shadow from very far away' }, entry: 'shadow', measure: (v) => ({ aspect: 'radius', si: 1.5 * Math.sqrt(3) * rs(v) }), unit: 'm' },
  theta: { tex: '\\alpha', name: { fr: 'rayon angulaire de l’ombre, d’ici', en: 'angular radius of the shadow, from here' }, entry: 'shadow', measure: (v) => ({ aspect: 'angle', si: Math.asin(Math.min(1, 1.5 * Math.sqrt(3) * (rs(v) / v.r) * Math.sqrt(1 - rs(v) / v.r))) }) },
  b: { tex: 'b', name: { fr: 'distance de passage du rayon lumineux, ici 10 r_s', en: 'passing distance of the light ray, here 10 r_s' }, entry: 'gravitationalLensing', measure: (v) => ({ aspect: 'distance', si: 10 * rs(v) }), unit: 'm' },
  delta: { tex: '\\hat\\alpha', name: { fr: 'angle de déviation de la lumière', en: 'bending angle of light' }, entry: 'gravitationalLensing', measure: () => ({ aspect: 'angle', si: 0.2 }) },
  rate: { tex: '\\frac{\\Delta\\tau}{\\Delta t}', name: { fr: 'rythme de votre horloge, face à une horloge lointaine', en: 'rate of your clock, against a distant one' }, entry: 'timeDilation', measure: (v) => ({ aspect: 'clockRate', si: Math.sqrt(1 - rs(v) / v.r) }) },
  z: { tex: 'z', name: { fr: 'décalage vers le rouge, du bord du disque jusqu’à l’infini', en: 'redshift, from the edge of the disk to infinity' }, entry: 'gravitationalRedshift', measure: (v) => ({ aspect: 'multiple', si: 1 / Math.sqrt(1 - rs(v) / v.rin) - 1 }) },
  T: { tex: 'T_{\\mathrm{orb}}', name: { fr: 'durée d’une orbite, vue de loin', en: 'duration of one orbit, seen from afar' }, entry: 'isco', measure: (v) => ({ aspect: 'period', si: 2 * Math.PI * Math.sqrt(v.rin ** 3 / (G * v.M)) }), unit: 's' },
  beta: { tex: '\\beta', name: { fr: 'vitesse du gaz divisée par c, au bord interne', en: 'gas speed divided by c, at the inner edge' }, entry: 'relativisticDoppler', measure: (v) => ({ aspect: 'multiple', si: beta(v) }) },
  mu: { tex: '\\cos\\theta', name: { fr: 'direction du mouvement : 1 quand le gaz vient droit vers nous', en: 'direction of motion: 1 when the gas comes straight at us' }, entry: 'relativisticDoppler', measure: () => ({ aspect: 'multiple', si: 1 }) },
  D: { tex: '\\frac{\\nu_{\\mathrm{obs}}}{\\nu_{\\mathrm{em}}}', name: { fr: 'fréquence reçue divisée par fréquence émise', en: 'received frequency divided by emitted frequency' }, entry: 'relativisticDoppler', measure: (v) => ({ aspect: 'multiple', si: Math.sqrt(1 - beta(v) ** 2) / (1 - beta(v)) }) },
  Tmax: { tex: 'T', name: { fr: 'température maximale du disque', en: 'peak temperature of the disk' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'temperature', si: tdisk(v) }), unit: 'K' },
  relativity: { tex: '\\mathcal{R}', name: { fr: 'correction relativiste, nulle au bord du disque', en: 'relativistic correction, zero at the edge of the disk' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'multiple', si: share(v) }) },
  Mdot: { tex: '\\dot M', name: { fr: 'masse avalée chaque seconde', en: 'mass swallowed every second' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'multiple', si: mdot(v) }), unit: 'kg\\,s^{-1}' },
  sigma: { tex: '\\sigma', name: { fr: 'constante de Stefan-Boltzmann', en: 'Stefan–Boltzmann constant' }, entry: 'stefanBoltzmannConstant', ...constant('W\\,m^{-2}\\,K^{-4}', SIGMA_SB) },
  Ledd: { tex: 'L_{\\mathrm{Edd}}', name: { fr: 'limite d’Eddington', en: 'Eddington limit' }, entry: 'eddingtonLimit', measure: (v) => ({ aspect: 'power', si: ledd(v) }), unit: 'W' },
  lambdaEdd: { tex: '\\lambda', name: { fr: 'luminosité demandée, comparée à la limite d’Eddington', en: 'luminosity asked for, against the Eddington limit' }, entry: 'eddingtonLimit', measure: (v) => ({ aspect: 'share', si: v.lambda }) },
  mp: { tex: 'm_p', name: { fr: 'masse du proton', en: 'proton mass' }, entry: 'protonMass', ...constant('kg', M_PROTON) },
  sigmaT: { tex: '\\sigma_T', name: { fr: 'section efficace de Thomson', en: 'Thomson cross-section' }, entry: 'thomsonCrossSection', ...constant('m^2', SIGMA_T) },
  lambdaMax: { tex: '\\lambda_{\\mathrm{max}}', name: { fr: 'longueur d’onde la plus émise', en: 'most emitted wavelength' }, entry: 'electromagneticSpectrum', measure: (v) => ({ aspect: 'wavelength', si: WIEN_B / tdisk(v) }), unit: 'm' },
  bw: { tex: 'b', name: { fr: 'constante de Wien', en: 'Wien displacement constant' }, entry: 'wienConstant', ...constant('m\\,K', WIEN_B) },
  F: { tex: 'F', name: { fr: 'puissance rayonnée par mètre carré', en: 'power radiated per square metre' }, entry: 'blackbody', measure: (v) => ({ aspect: 'multiple', si: SIGMA_SB * tdisk(v) ** 4 }), unit: 'W\\,m^{-2}' },
  TH: { tex: 'T_H', name: { fr: 'température de Hawking', en: 'Hawking temperature' }, entry: 'hawkingRadiation', measure: (v) => ({ aspect: 'temperature', si: (H_PLANCK * C ** 3) / (16 * Math.PI ** 2 * G * v.M * K_B) }), unit: 'K' },
  h: { tex: 'h', name: { fr: 'constante de Planck', en: 'Planck constant' }, entry: 'planckConstant', ...constant('J\\,s', H_PLANCK) },
  kB: { tex: 'k_B', name: { fr: 'constante de Boltzmann', en: 'Boltzmann constant' }, entry: 'boltzmannConstant', ...constant('J\\,K^{-1}', K_B) },
  l: { tex: '\\ell', name: { fr: 'taille de l’objet étiré, ici 2 m', en: 'size of the stretched object, here 2 m' }, entry: 'tidalForces', measure: () => ({ aspect: 'distance', si: 2 }), unit: 'm' },
  da: { tex: '\\Delta a', name: { fr: 'étirement à l’horizon', en: 'stretch at the horizon' }, entry: 'tidalForces', measure: (v) => ({ aspect: 'acceleration', si: (2 * G * v.M * 2) / rs(v) ** 3 }), unit: 'm\\,s^{-2}' },
  t: { tex: 't', name: { fr: 'temps de trajet de la lumière', en: 'travel time of light' }, entry: 'light', measure: (v) => ({ aspect: 'duration', si: v.r / C }), unit: 's' },
  eta: { tex: '\\eta', name: { fr: 'part de l’énergie de masse libérée', en: 'share of the rest-mass energy released' }, entry: 'isco', measure: (v) => ({ aspect: 'share', si: diskOf(v).efficiency }) },
  ds: { tex: 'ds^2', name: { fr: 'écart entre deux événements voisins', en: 'separation of two nearby events' }, entry: 'schwarzschildMetric' },
  dt: { tex: 'dt', name: { fr: 'durée pour une horloge lointaine', en: 'duration for a distant clock' }, entry: 'timeDilation' },
  dr: { tex: 'dr', name: { fr: 'variation de la coordonnée radiale', en: 'change of the radial coordinate' }, entry: 'schwarzschildRadius' },
  dOmega: { tex: 'd\\Omega^2', name: { fr: 'écart d’angle sur la sphère', en: 'angular separation on the sphere' }, entry: 'radian' },
  rgen: { tex: 'r', name: { fr: 'coordonnée radiale', en: 'radial coordinate' }, entry: 'schwarzschildRadius' },
  xvec: { tex: '\\vec x', name: { fr: 'position le long du rayon lumineux', en: 'position along the light ray' }, entry: 'geodesic' },
  hang: { tex: 'h', name: { fr: 'moment cinétique du rayon, constant', en: 'angular momentum of the ray, constant' }, entry: 'geodesic' },
  m1: { tex: 'm_1-m_2', name: { fr: 'différence de magnitude', en: 'difference in magnitude' }, entry: 'magnitude' },
  a: { tex: 'a', name: { fr: 'rotation : 0 à l’arrêt, positive dans le sens du disque', en: 'rotation: 0 at rest, positive in the direction of the disk' }, entry: 'rotatingBlackHole', measure: (v) => ({ aspect: 'multiple', si: v.spin }) },
  rplus: { tex: 'r_+', name: { fr: 'rayon de l’horizon, en coordonnée r', en: 'radius of the horizon, as the coordinate r' }, entry: 'eventHorizon', measure: (v) => ({ aspect: 'radius', si: 0.5 * rs(v) * (1 + Math.sqrt(1 - v.spin ** 2)) }), unit: 'm' },
  rstatic: { tex: 'r_E', name: { fr: 'limite statique, à la latitude θ', en: 'static limit, at the latitude θ' }, entry: 'ergosphere' },
  mulat: { tex: '\\cos\\theta', name: { fr: 'position entre le plan du disque, 0, et l’axe, 1', en: 'position between the plane of the disk, 0, and the axis, 1' }, entry: 'ergosphere' },
  Tkerr: { tex: 'T_{\\mathrm{orb}}', name: { fr: 'durée d’une orbite, vue de loin', en: 'duration of one orbit, seen from afar' }, entry: 'isco', measure: (v) => ({ aspect: 'period', si: 2 * Math.PI * (Math.sqrt(v.rin ** 3 / (G * v.M)) + (v.spin * G * v.M) / C ** 3) }), unit: 's' },
  omegad: { tex: '\\omega', name: { fr: 'vitesse angulaire de l’entraînement, vue de loin', en: 'angular velocity of the dragging, seen from afar' }, entry: 'frameDragging', measure: (v) => ({ aspect: 'multiple', si: (2 * v.spin * (G * v.M) ** 2) / (C * v.r) ** 3 }), unit: 's^{-1}' },
  Z1: { tex: 'Z_1', name: { fr: 'intermédiaire de calcul, 3 à l’arrêt', en: 'intermediate quantity, 3 at rest' }, entry: 'isco' },
  Z2: { tex: 'Z_2', name: { fr: 'intermédiaire de calcul, 3 à l’arrêt', en: 'intermediate quantity, 3 at rest' }, entry: 'isco' },
  F12: { tex: '\\frac{F_1}{F_2}', name: { fr: 'rapport des éclats', en: 'ratio of brightnesses' }, entry: 'ratio' },
} as const satisfies Record<string, SymbolDefinition>;

export type SymbolId = keyof typeof SYMBOLS;
export const symbol = (id: SymbolId): SymbolDefinition => SYMBOLS[id];

export interface Formula {
  title: Localized<string>;
  left: string;
  relation: '=' | '\\approx';
  right: string;
  /** Plain text for screen readers, the search and the time KaTeX takes to load. */
  plain: string;
  evidence: Evidence;
  sources: readonly SourceId[];
  /** False for a law written without values, such as a metric. */
  computable: boolean;
  /** Holds without rotation only: never computed with the values of a hole that rotates. */
  atRest: boolean;
}

const f = (
  fr: string, en: string, left: string, relation: Formula['relation'], right: string, plain: string,
  evidence: Evidence, sources: readonly SourceId[], computable = true,
): Formula => ({ title: { fr, en }, left, relation, right, plain, evidence, sources, computable, atRest: false });
const atRest = (formula: Formula): Formula => ({ ...formula, atRest: true });

export const FORMULAS = {
  schwarzschildRadius: f('Rayon de Schwarzschild', 'Schwarzschild radius', '<Rs>', '=', '\\frac{2*<G>*<M>}{<c>^2}', 'r_s = 2GM/c²', 'calculated', ['schwarzschild1916']),
  photonSphere: atRest(f('Sphère de photons', 'Photon sphere', '<rph>', '=', '\\frac{3}{2}*<Rs>', 'r_ph = 3/2 r_s', 'calculated', ['bardeen1972'])),
  shadowFar: atRest(f('Rayon de l’ombre vue de très loin', 'Radius of the shadow from very far away', '<bc>', '=', '\\frac{3\\sqrt{3}}{2}*<Rs>', 'b_c = (3√3/2) r_s ≈ 2,6 r_s', 'calculated', ['synge1966', 'luminet1979'])),
  shadowNear: atRest(f('Taille angulaire de l’ombre, d’ici', 'Angular size of the shadow, from here', '\\sin <theta>', '=', '\\frac{3\\sqrt{3}}{2}*\\frac{<Rs>}{<r>}*\\sqrt{1-\\frac{<Rs>}{<r>}}', 'sin α = (3√3/2)(r_s/r)√(1 − r_s/r)', 'calculated', ['synge1966'])),
  isco: atRest(f('Dernière orbite stable', 'Last stable orbit', '<risco>', '=', '3*<Rs>', 'r_isco = 3 r_s = 6GM/c²', 'calculated', ['bardeen1972'])),
  efficiency: atRest(f('Énergie libérée jusqu’au bord interne', 'Energy released down to the inner edge', '<eta>', '=', '1-\\frac{1-\\frac{<Rs>}{<rin>}}{\\sqrt{1-\\frac{3*<Rs>}{2*<rin>}}}', 'η = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in))', 'calculated', ['bardeen1972'])),
  accretionRate: f('Matière avalée chaque seconde', 'Matter swallowed every second', '<Mdot>', '=', '\\frac{<lambdaEdd>*<Ledd>}{<eta>*<c>^2}', 'Ṁ = λ L_Edd/(η c²)', 'calculated', ['pageThorne1974']),
  period: atRest(f('Durée d’une orbite au bord interne', 'Duration of one orbit at the inner edge', '<T>', '=', '2\\pi*\\sqrt{\\frac{<rin>^3}{<G>*<M>}}', 'T = 2π√(r³/GM)', 'calculated', ['bardeen1972'])),
  orbitalSpeed: atRest(f('Vitesse du gaz au bord interne', 'Gas speed at the inner edge', '<beta>', '=', '\\sqrt{\\frac{<Rs>}{2*\\left(<rin>-<Rs>\\right)}}', 'β = √(r_s / 2(r − r_s))', 'calculated', ['bardeen1972'])),
  doppler: atRest(f('Effet Doppler, gaz venant droit vers nous', 'Doppler effect, gas coming straight at us', '<D>', '=', '\\frac{\\sqrt{1-<beta>^2}}{1-<beta>*<mu>}', 'ν_obs/ν_ém = √(1 − β²) / (1 − β cos θ)', 'calculated', ['luminet1979'])),
  deflection: f('Déviation de la lumière, loin du trou noir', 'Bending of light, far from the black hole', '<delta>', '\\approx', '\\frac{2*<Rs>}{<b>}', 'α ≈ 2 r_s/b = 4GM/(c²b)', 'approximation', ['luminet1979']),
  timeDilation: atRest(f('Rythme d’une horloge immobile', 'Rate of a clock at rest', '<rate>', '=', '\\sqrt{1-\\frac{<Rs>}{<r>}}', 'Δτ/Δt = √(1 − r_s/r)', 'calculated', ['schwarzschild1916'])),
  redshift: atRest(f('Décalage gravitationnel vers le rouge', 'Gravitational redshift', '1+<z>', '=', '\\frac{1}{\\sqrt{1-\\frac{<Rs>}{<rin>}}}', '1 + z = 1/√(1 − r_s/r)', 'calculated', ['schwarzschild1916'])),
  diskTemperature: f('Température maximale du disque mince', 'Peak temperature of the thin disk', '<Tmax>', '=', '\\left[\\frac{3*<G>*<M>*<Mdot>}{8\\pi*<sigma>*<rpeak>^3}*<relativity>\\right]^{1/4}', 'T = [3GMṀ/(8πσr³) · 𝓡]^¼', 'calculated', ['pageThorne1974']),
  eddington: f('Limite d’Eddington', 'Eddington limit', '<Ledd>', '=', '\\frac{4\\pi*<G>*<M>*<mp>*<c>}{<sigmaT>}', 'L_Edd = 4πGM m_p c/σ_T', 'calculated', ['shakura1973']),
  wien: f('Couleur la plus émise', 'Most emitted colour', '<lambdaMax>', '=', '\\frac{<bw>}{<Tmax>}', 'λ_max = b/T', 'calculated', ['codata2022']),
  stefan: f('Rayonnement d’un corps noir', 'Radiation of a blackbody', '<F>', '=', '<sigma>*<Tmax>^4', 'F = σT⁴', 'calculated', ['codata2022']),
  hawking: atRest(f('Température de Hawking', 'Hawking temperature', '<TH>', '=', '\\frac{<h>*<c>^3}{16\\pi^2*<G>*<M>*<kB>}', 'T_H = hc³/(16π²GMk_B)', 'hypothesis', ['hawking1975'])),
  tide: atRest(f('Étirement de marée à l’horizon', 'Tidal stretch at the horizon', '<da>', '=', '\\frac{2*<G>*<M>*<l>}{<Rs>^3}', 'Δa = 2GMℓ/r_s³', 'calculated', ['schwarzschild1916'])),
  lightTime: f('Temps de trajet de la lumière, en espace plat', 'Travel time of light, in flat space', '<t>', '=', '\\frac{<r>}{<c>}', 't = r/c', 'approximation', ['bipm2019']),
  metric: atRest(f('Métrique de Schwarzschild', 'Schwarzschild metric', '<ds>', '=', '-\\left(1-\\frac{<Rs>}{<rgen>}\\right)<c>^2<dt>^2+\\frac{<dr>^2}{1-\\frac{<Rs>}{<rgen>}}+<rgen>^2<dOmega>', 'ds² = −(1 − r_s/r)c²dt² + dr²/(1 − r_s/r) + r²dΩ²', 'calculated', ['schwarzschild1916'], false)),
  geodesic: atRest(f('Trajet de la lumière, tel que calculé ici', 'Path of light, as computed here', '\\ddot{<xvec>}', '=', '-\\frac{3}{2}*<Rs>*<hang>^2*\\frac{<xvec>}{\\left|<xvec>\\right|^5}', 'x″ = −(3/2) r_s h² x/|x|⁵', 'calculated', ['schwarzschild1916'], false)),
  horizonKerr: f('Horizon d’un trou noir en rotation', 'Horizon of a rotating black hole', '<rplus>', '=', '\\frac{<Rs>}{2}*\\left(1+\\sqrt{1-<a>^2}\\right)', 'r₊ = (r_s/2)(1 + √(1 − a²))', 'calculated', ['bardeen1972']),
  staticLimit: f('Limite statique', 'Static limit', '<rstatic>', '=', '\\frac{<Rs>}{2}*\\left(1+\\sqrt{1-<a>^2*<mulat>^2}\\right)', 'r_E = (r_s/2)(1 + √(1 − a² cos²θ))', 'calculated', ['bardeen1972'], false),
  iscoKerr: f('Dernière orbite stable, avec rotation', 'Last stable orbit, with rotation', '<risco>', '=', '\\frac{<Rs>}{2}*\\left(3+<Z2>\\mp\\sqrt{(3-<Z1>)(3+<Z1>+2*<Z2>)}\\right)', 'r_isco = (r_s/2)[3 + Z₂ ∓ √((3 − Z₁)(3 + Z₁ + 2Z₂))]', 'calculated', ['bardeen1972'], false),
  periodKerr: f('Durée d’une orbite au bord interne, avec rotation', 'Duration of one orbit at the inner edge, with rotation', '<Tkerr>', '=', '2\\pi*\\left(\\sqrt{\\frac{<rin>^3}{<G>*<M>}}+\\frac{<a>*<G>*<M>}{<c>^3}\\right)', 'T = 2π(√(r³/GM) + aGM/c³)', 'calculated', ['bardeen1972']),
  dragging: f('Entraînement de l’espace, loin du trou noir', 'Dragging of space, far from the black hole', '<omegad>', '\\approx', '\\frac{2*<a>*<G>^2*<M>^2}{<c>^3*<r>^3}', 'ω ≈ 2aG²M²/(c³r³)', 'approximation', ['bardeen1972']),
  magnitude: f('Magnitude et éclat', 'Magnitude and brightness', '<m1>', '=', '-2.5*\\log_{10}<F12>', 'm₁ − m₂ = −2,5 log₁₀(F₁/F₂)', 'calculated', ['mamajek2015'], false),
} as const satisfies Record<string, Formula>;

export type FormulaId = keyof typeof FORMULAS;
export const formula = (id: FormulaId): Formula => FORMULAS[id];

const TOKEN = /<(\w+)>/g;
const symbolsIn = (tex: string): SymbolId[] => [...tex.matchAll(TOKEN)].map((m) => m[1] as SymbolId);

/** Symbols of a formula in reading order, each once. */
export const symbolsOf = (id: FormulaId): SymbolId[] => [...new Set(symbolsIn(formula(id).left + formula(id).right))];

/** A number in TeX, "6{,}674\times 10^{-11}". */
export function texNumber(value: number, lang: Language, digits = 4): string {
  const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  return formatNumber(value, lang, digits)
    // First, as the next replacement brings commas of its own.
    .replace(/,/g, '{,}')
    .replace(/\u00a0×\u00a010(⁻?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, sign: string, power: string) =>
      `\\times 10^{${sign && '-'}${power.replace(/./g, (d) => String(superscripts.indexOf(d)))}}`)
    .replace(/[\u00a0\u202f]/g, '\\,')
    .replace('\u2212', '-');
}

/** Symbolic TeX. Every symbol carries its identifier, which the interface makes interactive. */
export function symbolicTex(id: FormulaId, lang: Language): string {
  const { left, relation, right } = formula(id);
  const tex = `${left} ${relation} ${right}`.replaceAll('*', '\\,');
  const marked = tex.replace(TOKEN, (_, s: SymbolId) => `\\htmlData{symbol=${s}}{${SYMBOLS[s].tex}}`);
  return lang === 'fr' ? marked.replace(/(\d)\.(\d)/g, '$1{,}$2') : marked;
}

/** The right-hand side with every symbol replaced by its value in SI units. */
export function numericTex(id: FormulaId, values: LiveValues, lang: Language): string {
  return formula(id).right.replace(/<(\w+)>(\^)?/g, (_, s: SymbolId, power?: string) => {
    const measure = symbol(s).measure?.(values);
    const n = measure ? texNumber(measure.si, lang, 3) : SYMBOLS[s].tex;
    return power ? `\\left(${n}\\right)^` : n;
  }).replaceAll('*', '\\times ');
}

/** What a formula gives for the current values. The left-hand symbol carries the result. */
export function result(id: FormulaId, values: LiveValues): Measure | null {
  const target = symbolsIn(formula(id).left)[0];
  if (!formula(id).computable || !target) return null;
  return symbol(target).measure?.(values) ?? null;
}
