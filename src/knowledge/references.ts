/** Familiar objects against which values are compared, each measured in one precise aspect. */
import { AU, GM_EARTH, GM_JUPITER, GM_SUN, G, DAY, L_SUN, R_EARTH, R_JUPITER, R_SUN, T_SUN, YEAR } from '@/core/physics/constants';
import type { SourceId } from '@/data/sources';
import type { Localized } from '@/i18n/types';
import type { Aspect } from './types';

export interface ReferenceObject {
  id: string;
  aspect: Aspect;
  si: number;
  /** Name alone, for figures. */
  name: Localized<string>;
  /** Completes "the diameter ...": "of Earth". */
  of: Localized<string>;
  sources: readonly SourceId[];
}

const KM = 1000;
const MOON_DISTANCE = 384_400 * KM;
const MOON_DIAMETER = 2 * 1737.4 * KM;

export const REFERENCES: readonly ReferenceObject[] = [
  { id: 'earthMass', aspect: 'mass', si: GM_EARTH / G, name: { fr: 'Terre', en: 'Earth' }, of: { fr: 'de la Terre', en: 'of Earth' }, sources: ['prsa2016'] },
  { id: 'jupiterMass', aspect: 'mass', si: GM_JUPITER / G, name: { fr: 'Jupiter', en: 'Jupiter' }, of: { fr: 'de Jupiter', en: 'of Jupiter' }, sources: ['prsa2016'] },
  { id: 'sunMass', aspect: 'mass', si: GM_SUN / G, name: { fr: 'Soleil', en: 'Sun' }, of: { fr: 'du Soleil', en: 'of the Sun' }, sources: ['prsa2016'] },
  { id: 'sgrMass', aspect: 'mass', si: (4.3e6 * GM_SUN) / G, name: { fr: 'Sagittarius A*', en: 'Sagittarius A*' }, of: { fr: 'de Sagittarius A*, au centre de la Voie lactée', en: 'of Sagittarius A*, at the centre of the Milky Way' }, sources: ['gravity2022'] },

  { id: 'moonDiameter', aspect: 'diameter', si: MOON_DIAMETER, name: { fr: 'Lune', en: 'Moon' }, of: { fr: 'de la Lune', en: 'of the Moon' }, sources: ['nasaMoon'] },
  { id: 'earthDiameter', aspect: 'diameter', si: 2 * R_EARTH, name: { fr: 'Terre', en: 'Earth' }, of: { fr: 'de la Terre', en: 'of Earth' }, sources: ['prsa2016'] },
  { id: 'jupiterDiameter', aspect: 'diameter', si: 2 * R_JUPITER, name: { fr: 'Jupiter', en: 'Jupiter' }, of: { fr: 'de Jupiter', en: 'of Jupiter' }, sources: ['prsa2016'] },
  { id: 'sunDiameter', aspect: 'diameter', si: 2 * R_SUN, name: { fr: 'Soleil', en: 'Sun' }, of: { fr: 'du Soleil', en: 'of the Sun' }, sources: ['prsa2016'] },
  { id: 'earthOrbit', aspect: 'diameter', si: 2 * AU, name: { fr: 'Orbite de la Terre', en: 'Orbit of Earth' }, of: { fr: 'de l’orbite de la Terre', en: 'of the orbit of Earth' }, sources: ['iauMeasuring'] },
  { id: 'neptuneOrbit', aspect: 'diameter', si: 2 * 30.07 * AU, name: { fr: 'Orbite de Neptune', en: 'Orbit of Neptune' }, of: { fr: 'de l’orbite de Neptune', en: 'of the orbit of Neptune' }, sources: ['nasaNeptune'] },

  { id: 'earthMoon', aspect: 'distance', si: MOON_DISTANCE, name: { fr: 'Terre–Lune', en: 'Earth–Moon' }, of: { fr: 'de la Terre à la Lune', en: 'from Earth to the Moon' }, sources: ['nasaMoon'] },
  { id: 'earthSun', aspect: 'distance', si: AU, name: { fr: 'Terre–Soleil', en: 'Earth–Sun' }, of: { fr: 'de la Terre au Soleil', en: 'from Earth to the Sun' }, sources: ['iauMeasuring'] },
  { id: 'sunNeptune', aspect: 'distance', si: 30.07 * AU, name: { fr: 'Soleil–Neptune', en: 'Sun–Neptune' }, of: { fr: 'du Soleil à Neptune', en: 'from the Sun to Neptune' }, sources: ['nasaNeptune'] },

  { id: 'stationOrbit', aspect: 'period', si: 92 * 60, name: { fr: 'Station spatiale', en: 'Space Station' }, of: { fr: 'd’un tour de la Terre par la Station spatiale', en: 'of one orbit of the Space Station around Earth' }, sources: ['nasaStation'] },
  { id: 'moonOrbit', aspect: 'period', si: 27.32 * DAY, name: { fr: 'Lune', en: 'Moon' }, of: { fr: 'd’un tour de la Lune autour de la Terre', en: 'of one orbit of the Moon around Earth' }, sources: ['nasaMoon'] },
  { id: 'earthRevolution', aspect: 'period', si: YEAR, name: { fr: 'Terre', en: 'Earth' }, of: { fr: 'd’un tour de la Terre autour du Soleil', en: 'of one orbit of Earth around the Sun' }, sources: ['iauMeasuring'] },

  { id: 'hour', aspect: 'duration', si: 3600, name: { fr: 'Heure', en: 'Hour' }, of: { fr: 'd’une heure', en: 'of an hour' }, sources: ['bipm2019'] },
  { id: 'day', aspect: 'duration', si: DAY, name: { fr: 'Jour', en: 'Day' }, of: { fr: 'd’une journée', en: 'of a day' }, sources: ['bipm2019'] },
  { id: 'yearSpan', aspect: 'duration', si: YEAR, name: { fr: 'Année', en: 'Year' }, of: { fr: 'd’une année', en: 'of a year' }, sources: ['iauMeasuring'] },
  { id: 'lifetime', aspect: 'duration', si: 80 * YEAR, name: { fr: 'Vie humaine', en: 'Human life' }, of: { fr: 'd’une vie de 80 ans', en: 'of an 80-year life' }, sources: [] },

  { id: 'sunSurface', aspect: 'temperature', si: T_SUN, name: { fr: 'Surface du Soleil', en: 'Surface of the Sun' }, of: { fr: 'de la surface du Soleil', en: 'of the surface of the Sun' }, sources: ['prsa2016'] },
  { id: 'sunCore', aspect: 'temperature', si: 1.5e7, name: { fr: 'Cœur du Soleil', en: 'Core of the Sun' }, of: { fr: 'du cœur du Soleil', en: 'of the core of the Sun' }, sources: ['nasaSun'] },
  { id: 'cosmicBackground', aspect: 'temperature', si: 2.72548, name: { fr: 'Fond du ciel', en: 'Cosmic background' }, of: { fr: 'du vide intergalactique (fond cosmologique)', en: 'of intergalactic space (cosmic background)' }, sources: ['fixsen2009'] },

  { id: 'fullMoon', aspect: 'angle', si: 2 * Math.asin(MOON_DIAMETER / 2 / MOON_DISTANCE), name: { fr: 'Pleine lune', en: 'Full Moon' }, of: { fr: 'de la pleine lune vue de la Terre', en: 'of the full Moon seen from Earth' }, sources: ['nasaMoon'] },

  { id: 'sunPower', aspect: 'power', si: L_SUN, name: { fr: 'Soleil', en: 'Sun' }, of: { fr: 'du Soleil', en: 'of the Sun' }, sources: ['prsa2016'] },
];
