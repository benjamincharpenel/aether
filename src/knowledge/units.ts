/**
 * The one registry of units, constants and notations. No component holds a unit symbol, a
 * conversion factor or a definition of its own: they all come from here, and the Atlas builds its
 * "Units and constants" entries from the same records.
 */
import {
  AU,
  C,
  DAY,
  G,
  G_STANDARD,
  GM_EARTH,
  GM_SUN,
  H_PLANCK,
  K_B,
  L_SUN,
  LIGHT_YEAR,
  M_PROTON,
  PARSEC,
  SIGMA_SB,
  SIGMA_T,
  WIEN_B,
  YEAR,
} from '@/core/physics/constants';
import type { SourceId } from '@/data/sources';
import type { Localized } from '@/i18n/types';
import { frenchSpacing } from '@/i18n/typography';
import type { QuantityId } from './types';

export const UNIT_IDS = [
  'kilogram', 'solarMass', 'earthMass',
  'metre', 'kilometre', 'nanometre', 'astronomicalUnit', 'lightYear', 'parsec', 'schwarzschildRadius',
  'second', 'millisecond', 'minute', 'hour', 'day', 'year',
  'speedOfLight', 'kilometrePerSecond', 'standardGravity',
  'kelvin', 'hertz', 'degree', 'radian', 'microarcsecond',
  'watt', 'solarLuminosity',
  'percent', 'ratio', 'powerOfTen', 'magnitude',
  'gravitationalConstant', 'planckConstant', 'boltzmannConstant', 'stefanBoltzmannConstant',
  'thomsonCrossSection', 'protonMass', 'wienConstant',
] as const;
export type UnitId = (typeof UNIT_IDS)[number];

export interface UnitDefinition {
  id: UnitId;
  kind: 'unit' | 'constant' | 'notation';
  symbol: Localized<string>;
  /** Other spellings, for the search. */
  aliases: readonly string[];
  name: Localized<string>;
  quantity: QuantityId | null;
  /** Value of one unit in the coherent SI unit; null when it depends on the context or has none. */
  si: number | null;
  /** True when `si` is exact by definition. */
  exact: boolean;
  /** SI unit of a constant whose dimension is not a named quantity. */
  siUnit?: string;
  /** One or two sentences anyone can follow. */
  simple: Localized<string>;
  scientific: Localized<string>;
  examples: readonly Localized<string>[];
  sources: readonly SourceId[];
}

const same = (s: string): Localized<string> => ({ fr: s, en: s });
const t = (fr: string, en: string): Localized<string> => ({ fr: frenchSpacing(fr), en });
type Draft = Omit<UnitDefinition, 'id' | 'aliases' | 'kind'> & { kind?: UnitDefinition['kind']; aliases?: readonly string[] };

const DRAFTS: Record<UnitId, Draft> = {
  kilogram: {
    symbol: same('kg'), name: t('Kilogramme', 'Kilogram'), quantity: 'mass', si: 1, exact: true,
    simple: t('L’unité de masse de tous les jours : la quantité de matière d’un objet.', 'The everyday unit of mass: how much matter an object holds.'),
    scientific: t('Unité de masse du SI, définie depuis 2019 en fixant la constante de Planck h à 6,62607015 × 10⁻³⁴ J·s.', 'SI unit of mass, defined since 2019 by fixing the Planck constant h at 6.62607015 × 10⁻³⁴ J·s.'),
    examples: [t('Un litre d’eau a une masse d’environ 1 kg.', 'One litre of water has a mass of about 1 kg.')],
    sources: ['bipm2019'],
  },
  solarMass: {
    symbol: same('M☉'), aliases: ['msun', 'm sun', 'msol', 'masse du soleil', 'mass of the sun', 'solar masses', 'masses solaires', '☉'],
    name: t('Masse solaire', 'Solar mass'), quantity: 'mass', si: GM_SUN / G, exact: false,
    simple: t('La masse de notre Soleil, prise comme étalon. Un objet de 10 M☉ contient autant de matière que dix Soleils.', 'The mass of our Sun, used as a yardstick. An object of 10 M☉ holds as much matter as ten Suns.'),
    scientific: t('Environ 1,988 × 10³⁰ kg. Les mouvements des planètes donnent très précisément le produit GM☉ (valeur nominale UAI : 1,3271244 × 10²⁰ m³·s⁻²). La masse en kilogrammes, elle, est limitée par la précision de G.', 'About 1.988 × 10³⁰ kg. Planetary motions give the product GM☉ very precisely (IAU nominal value: 1.3271244 × 10²⁰ m³·s⁻²). The mass in kilograms is limited by the precision of G.'),
    examples: [t('Le Soleil contient environ 333 000 fois la masse de la Terre.', 'The Sun holds about 333,000 times the mass of Earth.')],
    sources: ['prsa2016', 'codata2022'],
  },
  earthMass: {
    symbol: same('M⊕'), aliases: ['mearth', 'masse de la terre', 'mass of the earth'],
    name: t('Masse terrestre', 'Earth mass'), quantity: 'mass', si: GM_EARTH / G, exact: false,
    simple: t('La masse de la Terre, utile pour parler des planètes.', 'The mass of Earth, handy when talking about planets.'),
    scientific: t('Environ 5,972 × 10²⁴ kg, déduits de la valeur nominale GM⊕ = 3,986004 × 10¹⁴ m³·s⁻² et de G.', 'About 5.972 × 10²⁴ kg, from the nominal value GM⊕ = 3.986004 × 10¹⁴ m³·s⁻² and G.'),
    examples: [t('Jupiter a la masse de 318 Terres environ.', 'Jupiter has the mass of about 318 Earths.')],
    sources: ['prsa2016', 'codata2022'],
  },
  metre: {
    symbol: same('m'), aliases: ['mètre', 'metre', 'meter'], name: t('Mètre', 'Metre'), quantity: 'length', si: 1, exact: true,
    simple: t('L’unité de longueur de tous les jours : à peu près un grand pas.', 'The everyday unit of length: roughly one long stride.'),
    scientific: t('Unité de longueur du SI : trajet de la lumière dans le vide en 1/299 792 458 de seconde.', 'SI unit of length: the path travelled by light in vacuum in 1/299,792,458 of a second.'),
    examples: [t('Une porte mesure environ 2 m de haut.', 'A door is about 2 m high.')],
    sources: ['bipm2019'],
  },
  kilometre: {
    symbol: same('km'), aliases: ['kilometer'], name: t('Kilomètre', 'Kilometre'), quantity: 'length', si: 1000, exact: true,
    simple: t('Mille mètres : environ douze minutes de marche.', 'One thousand metres: about twelve minutes on foot.'),
    scientific: t('Multiple décimal du mètre : 1 km = 10³ m.', 'Decimal multiple of the metre: 1 km = 10³ m.'),
    examples: [t('La Terre mesure environ 12 756 km de diamètre à l’équateur.', 'Earth is about 12,756 km across at the equator.')],
    sources: ['bipm2019', 'prsa2016'],
  },
  nanometre: {
    symbol: same('nm'), aliases: ['nanometer'], name: t('Nanomètre', 'Nanometre'), quantity: 'length', si: 1e-9, exact: true,
    simple: t('Un milliardième de mètre. C’est l’échelle des ondes de la lumière.', 'A billionth of a metre. This is the scale of light waves.'),
    scientific: t('1 nm = 10⁻⁹ m. Le domaine visible va d’environ 380 à 780 nm.', '1 nm = 10⁻⁹ m. The visible range runs from about 380 to 780 nm.'),
    examples: [t('La lumière verte a une longueur d’onde d’environ 530 nm.', 'Green light has a wavelength of about 530 nm.')],
    sources: ['bipm2019'],
  },
  astronomicalUnit: {
    symbol: { fr: 'ua', en: 'au' }, aliases: ['ua', 'au', 'unité astronomique', 'astronomical unit'],
    name: t('Unité astronomique', 'Astronomical unit'), quantity: 'length', si: AU, exact: true,
    simple: t('La distance moyenne entre la Terre et le Soleil. Elle évite d’aligner les zéros dans le Système solaire.', 'The average distance between Earth and the Sun. It avoids long strings of zeros within the Solar System.'),
    scientific: t('Longueur conventionnelle fixée à 149 597 870 700 m exactement (UAI 2012, résolution B2).', 'Conventional length set to exactly 149,597,870,700 m (IAU 2012 Resolution B2).'),
    examples: [t('Neptune tourne à environ 30 ua du Soleil.', 'Neptune orbits about 30 au from the Sun.')],
    sources: ['bipm2019', 'prsa2016', 'iauMeasuring', 'nasaNeptune'],
  },
  lightYear: {
    symbol: { fr: 'al', en: 'ly' }, aliases: ['a.-l.', 'a.l.', 'ly', 'année-lumière', 'light-year', 'light year', 'année lumière'],
    name: t('Année-lumière', 'Light-year'), quantity: 'length', si: LIGHT_YEAR, exact: true,
    simple: t('La distance que la lumière parcourt en un an. C’est une distance, pas une durée.', 'The distance light travels in one year. It is a distance, not a duration.'),
    scientific: t('Trajet de la lumière dans le vide pendant une année julienne de 365,25 jours : 9 460 730 472 580,8 km.', 'Path of light in vacuum during a Julian year of 365.25 days: 9,460,730,472,580.8 km.'),
    examples: [t('L’étoile la plus proche du Soleil, Proxima du Centaure, est à un peu plus de 4 années-lumière.', 'The closest star to the Sun, Proxima Centauri, is a little over 4 light-years away.')],
    sources: ['iauMeasuring', 'nasaProxima'],
  },
  parsec: {
    symbol: same('pc'), aliases: ['parsecs'], name: t('Parsec', 'Parsec'), quantity: 'length', si: PARSEC, exact: true,
    simple: t('Une unité de distance des astronomes, qui vaut environ 3,26 années-lumière.', 'A unit of distance used by astronomers, worth about 3.26 light-years.'),
    scientific: t('Distance à laquelle une longueur de 1 ua est vue sous un angle d’une seconde d’arc : 648 000/π ua.', 'Distance at which a length of 1 au spans an angle of one arcsecond: 648,000/π au.'),
    examples: [t('Le centre de la Voie lactée est à environ 8 000 pc de nous.', 'The centre of the Milky Way is about 8,000 pc from us.')],
    sources: ['mamajek2015', 'iauMeasuring'],
  },
  schwarzschildRadius: {
    symbol: same('r_s'), aliases: ['rs', 'r_s', 'rayon gravitationnel', 'schwarzschild'],
    name: t('Rayon de Schwarzschild', 'Schwarzschild radius'), quantity: 'length', si: null, exact: false,
    simple: t('Le rayon de l’horizon d’un trou noir sans rotation. Il sert de règle graduée : à 3 r_s, on est à trois fois ce rayon du centre.', 'The radius of the horizon of a non-rotating black hole. It works as a ruler: at 3 r_s, you are three times that radius from the centre.'),
    scientific: t('r_s = 2GM/c², proportionnel à la masse : 2,95 km par masse solaire. C’est une coordonnée radiale : un cercle à la coordonnée r a pour périmètre 2πr, mais r n’est pas la distance que l’on mesurerait jusqu’au centre.', 'r_s = 2GM/c², proportional to mass: 2.95 km per solar mass. It is a radial coordinate: a circle at coordinate r has circumference 2πr, but r is not the distance one would measure to the centre.'),
    examples: [t('Pour devenir un trou noir, la Terre devrait tenir dans une bille de 9 mm de rayon.', 'To become a black hole, Earth would have to fit inside a ball 9 mm in radius.')],
    sources: ['schwarzschild1916'],
  },
  second: {
    symbol: same('s'), aliases: ['sec', 'seconde'], name: t('Seconde', 'Second'), quantity: 'time', si: 1, exact: true,
    simple: t('L’unité de temps de base.', 'The basic unit of time.'),
    scientific: t('Unité de temps du SI : 9 192 631 770 périodes d’une transition de l’atome de césium 133.', 'SI unit of time: 9,192,631,770 periods of a transition of the caesium-133 atom.'),
    examples: [t('En une seconde, la lumière parcourt presque 300 000 km.', 'In one second, light covers almost 300,000 km.')],
    sources: ['bipm2019'],
  },
  millisecond: {
    symbol: same('ms'), name: t('Milliseconde', 'Millisecond'), quantity: 'time', si: 1e-3, exact: true,
    simple: t('Un millième de seconde, bien plus bref qu’un clin d’œil.', 'A thousandth of a second, far shorter than the blink of an eye.'),
    scientific: t('1 ms = 10⁻³ s.', '1 ms = 10⁻³ s.'),
    examples: [t('En 1 ms, la lumière parcourt 300 km environ.', 'In 1 ms, light covers about 300 km.')],
    sources: ['bipm2019'],
  },
  minute: {
    symbol: same('min'), name: t('Minute', 'Minute'), quantity: 'time', si: 60, exact: true,
    simple: t('Soixante secondes.', 'Sixty seconds.'), scientific: t('1 min = 60 s, unité hors SI.', '1 min = 60 s, a non-SI unit.'),
    examples: [t('La lumière du Soleil met un peu plus de 8 min pour nous parvenir.', 'Sunlight takes a little over 8 min to reach us.')],
    sources: ['bipm2019'],
  },
  hour: {
    symbol: same('h'), aliases: ['heure'], name: t('Heure', 'Hour'), quantity: 'time', si: 3600, exact: true,
    simple: t('Soixante minutes.', 'Sixty minutes.'), scientific: t('1 h = 3 600 s, unité hors SI.', '1 h = 3,600 s, a non-SI unit.'),
    examples: [t('La lumière du Soleil met environ 4 h pour atteindre Neptune.', 'Sunlight takes about 4 h to reach Neptune.')],
    sources: ['bipm2019', 'nasaNeptune'],
  },
  day: {
    symbol: { fr: 'jours', en: 'days' }, aliases: ['jour', 'day', 'j', 'd'], name: t('Jour', 'Day'), quantity: 'time', si: DAY, exact: true,
    simple: t('Vingt-quatre heures.', 'Twenty-four hours.'), scientific: t('1 jour = 86 400 s, unité hors SI.', '1 day = 86,400 s, a non-SI unit.'),
    examples: [t('La Lune fait le tour de la Terre en 27,3 jours environ.', 'The Moon circles Earth in about 27.3 days.')],
    sources: ['bipm2019', 'nasaMoon'],
  },
  year: {
    symbol: { fr: 'ans', en: 'years' }, aliases: ['an', 'année', 'année julienne', 'julian year', 'yr'], name: t('Année', 'Year'), quantity: 'time', si: YEAR, exact: true,
    simple: t('Le temps que met la Terre pour faire le tour du Soleil.', 'The time Earth takes to go around the Sun.'),
    scientific: t('Année julienne des astronomes : 365,25 jours de 86 400 s.', 'The Julian year of astronomers: 365.25 days of 86,400 s.'),
    examples: [t('Un an compte environ 31,6 millions de secondes.', 'A year holds about 31.6 million seconds.')],
    sources: ['iauMeasuring'],
  },
  speedOfLight: {
    kind: 'constant', symbol: same('c'), aliases: ['vitesse de la lumière', 'speed of light', 'célérité'],
    name: t('Vitesse de la lumière dans le vide', 'Speed of light in vacuum'), quantity: 'speed', si: C, exact: true,
    simple: t('La vitesse la plus grande possible : presque 300 000 km chaque seconde. Rien ne la dépasse.', 'The highest speed possible: almost 300,000 km every second. Nothing outruns it.'),
    scientific: t('c = 299 792 458 m/s exactement. Cette valeur fixée définit le mètre. Une vitesse de 0,5 c est la moitié de celle de la lumière.', 'c = 299,792,458 m/s exactly. This fixed value defines the metre. A speed of 0.5 c is half that of light.'),
    examples: [t('À cette vitesse, on ferait sept fois et demie le tour de la Terre en une seconde.', 'At that speed, you would circle Earth seven and a half times in one second.')],
    sources: ['bipm2019'],
  },
  kilometrePerSecond: {
    symbol: same('km/s'), name: t('Kilomètre par seconde', 'Kilometre per second'), quantity: 'speed', si: 1000, exact: true,
    simple: t('Le nombre de kilomètres parcourus chaque seconde.', 'The number of kilometres covered every second.'),
    scientific: t('1 km/s = 1 000 m/s = 3 600 km/h.', '1 km/s = 1,000 m/s = 3,600 km/h.'),
    examples: [t('La Terre tourne autour du Soleil à près de 30 km/s.', 'Earth goes around the Sun at nearly 30 km/s.')],
    sources: ['bipm2019'],
  },
  standardGravity: {
    symbol: same('g'), aliases: ['pesanteur', 'gravity', 'g0'], name: t('Pesanteur terrestre normale', 'Standard gravity'), quantity: 'acceleration', si: G_STANDARD, exact: true,
    simple: t('La pesanteur ressentie à la surface de la Terre. À 2 g, on se sentirait deux fois plus lourd. À ne pas confondre avec le gramme.', 'The gravity felt at the surface of Earth. At 2 g, you would feel twice as heavy. Not to be confused with the gram.'),
    scientific: t('Accélération conventionnelle de 9,80665 m/s².', 'Conventional acceleration of 9.80665 m/s².'),
    examples: [t('Un objet qui tombe gagne environ 35 km/h chaque seconde, sans l’air.', 'A falling object gains about 35 km/h every second, without air.')],
    sources: ['bipm2019'],
  },
  kelvin: {
    symbol: same('K'), aliases: ['kelvins', 'température', 'temperature'], name: t('Kelvin', 'Kelvin'), quantity: 'temperature', si: 1, exact: true,
    simple: t('L’unité de température des scientifiques. Elle part du froid absolu : 0 K vaut −273,15 °C. Un écart de 1 K est un écart de 1 °C.', 'The scientific unit of temperature. It starts from absolute zero: 0 K is −273.15 °C. A step of 1 K is a step of 1 °C.'),
    scientific: t('Unité de température thermodynamique du SI, définie en fixant la constante de Boltzmann à 1,380649 × 10⁻²³ J/K. T(K) = t(°C) + 273,15.', 'SI unit of thermodynamic temperature, defined by fixing the Boltzmann constant at 1.380649 × 10⁻²³ J/K. T(K) = t(°C) + 273.15.'),
    examples: [t('La surface du Soleil est à environ 5 772 K, soit 5 500 °C.', 'The surface of the Sun is at about 5,772 K, or 5,500 °C.')],
    sources: ['bipm2019', 'prsa2016'],
  },
  hertz: {
    symbol: same('Hz'), aliases: ['fréquence', 'frequency'], name: t('Hertz', 'Hertz'), quantity: 'frequency', si: 1, exact: true,
    simple: t('Le nombre de fois qu’un phénomène se répète chaque seconde.', 'How many times something repeats every second.'),
    scientific: t('Unité de fréquence du SI : 1 Hz = 1 s⁻¹. La fréquence est l’inverse de la période.', 'SI unit of frequency: 1 Hz = 1 s⁻¹. Frequency is the inverse of the period.'),
    examples: [t('Un tour complet en 10 ms correspond à 100 Hz.', 'One full turn in 10 ms corresponds to 100 Hz.')],
    sources: ['bipm2019'],
  },
  degree: {
    symbol: same('°'), aliases: ['deg', 'degré', 'degrés', 'degrees'], name: t('Degré d’angle', 'Degree of angle'), quantity: 'angle', si: Math.PI / 180, exact: true,
    simple: t('Une mesure d’angle : un tour complet compte 360°. Ici, il dit quelle place un objet occupe dans le champ de vision.', 'A measure of angle: a full turn has 360°. Here it tells how much of the view an object fills.'),
    scientific: t('1° = π/180 rad ≈ 0,01745 rad.', '1° = π/180 rad ≈ 0.01745 rad.'),
    examples: [t('Vue de la Terre, la pleine lune mesure environ un demi-degré.', 'Seen from Earth, the full Moon spans about half a degree.')],
    sources: ['bipm2019', 'nasaMoon'],
  },
  radian: {
    symbol: same('rad'), aliases: ['radians'], name: t('Radian', 'Radian'), quantity: 'angle', si: 1, exact: true,
    simple: t('L’autre unité d’angle, préférée dans les calculs. Un tour complet vaut environ 6,28 radians.', 'The other unit of angle, preferred in calculations. A full turn is about 6.28 radians.'),
    scientific: t('Rapport entre la longueur d’un arc et son rayon, donc sans dimension. Un tour vaut 2π rad, et 1 rad ≈ 57,3°.', 'Ratio of the length of an arc to its radius, hence dimensionless. A turn is 2π rad, and 1 rad ≈ 57.3°.'),
    examples: [t('Pour un petit angle, taille apparente ≈ taille réelle divisée par la distance.', 'For a small angle, apparent size ≈ real size divided by distance.')],
    sources: ['bipm2019'],
  },
  microarcsecond: {
    symbol: same('µas'), aliases: ['uas', 'µas', 'microseconde d’arc', 'microarcsecond', 'seconde d’arc', 'arcsecond'],
    name: t('Microseconde d’arc', 'Microarcsecond'), quantity: 'angle', si: Math.PI / 180 / 3600 / 1e6, exact: true,
    simple: t('Un angle minuscule : un degré en contient 3,6 milliards. On mesure ainsi l’ombre des trous noirs vus de la Terre.', 'A tiny angle: one degree holds 3.6 billion of them. It is used to measure the shadows of black holes seen from Earth.'),
    scientific: t('Un millionième de seconde d’arc. 1″ = 1/3600 de degré, donc 1 µas ≈ 4,85 × 10⁻¹² rad.', 'One millionth of an arcsecond. 1″ = 1/3600 of a degree, so 1 µas ≈ 4.85 × 10⁻¹² rad.'),
    examples: [t('À la distance de la Lune, 1 µas correspond à environ 2 mm.', 'At the distance of the Moon, 1 µas spans about 2 mm.')],
    sources: ['bipm2019', 'eht2019', 'nasaMoon'],
  },
  watt: {
    symbol: same('W'), aliases: ['puissance', 'power'], name: t('Watt', 'Watt'), quantity: 'power', si: 1, exact: true,
    simple: t('La quantité d’énergie produite ou reçue chaque seconde.', 'How much energy is produced or received every second.'),
    scientific: t('Unité de puissance du SI : 1 W = 1 J/s.', 'SI unit of power: 1 W = 1 J/s.'),
    examples: [t('Une ampoule LED consomme environ 10 W.', 'An LED bulb uses about 10 W.')],
    sources: ['bipm2019'],
  },
  solarLuminosity: {
    symbol: same('L☉'), aliases: ['lsun', 'luminosité solaire', 'solar luminosity'], name: t('Luminosité solaire', 'Solar luminosity'), quantity: 'power', si: L_SUN, exact: true,
    simple: t('Toute la lumière émise par le Soleil chaque seconde, prise comme étalon.', 'All the light the Sun gives off every second, used as a yardstick.'),
    scientific: t('Valeur nominale UAI : 3,828 × 10²⁶ W.', 'IAU nominal value: 3.828 × 10²⁶ W.'),
    examples: [t('Un objet de 1 000 L☉ brille comme mille Soleils.', 'An object of 1,000 L☉ shines like a thousand Suns.')],
    sources: ['prsa2016'],
  },
  percent: {
    kind: 'notation', symbol: same('%'), aliases: ['pour cent', 'pourcentage', 'percentage'], name: t('Pour cent', 'Percent'), quantity: 'ratio', si: 0.01, exact: true,
    simple: t('Une part sur cent. 50 % veut dire la moitié.', 'One part in a hundred. 50% means half.'),
    scientific: t('Rapport sans dimension : 1 % = 0,01.', 'Dimensionless ratio: 1% = 0.01.'),
    examples: [t('Un gaz à 50 % de la vitesse de la lumière va deux fois moins vite qu’elle.', 'Gas at 50% of the speed of light moves half as fast as light.')],
    sources: ['bipm2019'],
  },
  ratio: {
    kind: 'notation', symbol: same('×'), aliases: ['rapport', 'sans dimension', 'sans unité', 'dimensionless', 'fois', 'times'],
    name: t('Rapport sans dimension', 'Dimensionless ratio'), quantity: 'ratio', si: 1, exact: true,
    simple: t('Un nombre sans unité : combien de fois une chose en contient une autre. × 2 veut dire deux fois plus, × 0,5 deux fois moins.', 'A number without a unit: how many times one thing holds another. × 2 means twice as much, × 0.5 half as much.'),
    scientific: t('Quotient de deux grandeurs de même dimension. Sa valeur ne dépend pas des unités choisies.', 'Quotient of two quantities of the same dimension. Its value does not depend on the units chosen.'),
    examples: [t('Une horloge à × 0,9 avance de 54 minutes pendant qu’une autre avance d’une heure.', 'A clock at × 0.9 advances 54 minutes while another advances one hour.')],
    sources: ['bipm2019'],
  },
  powerOfTen: {
    kind: 'notation', symbol: same('10ⁿ'), aliases: ['puissance de dix', 'notation scientifique', 'scientific notation', 'exposant', 'exponent', '10^', 'x10'],
    name: t('Puissances de dix et notation scientifique', 'Powers of ten and scientific notation'), quantity: null, si: null, exact: true,
    simple: t('Une écriture courte des très grands et très petits nombres. Le petit chiffre dit de combien de rangs déplacer la virgule : 10³ vaut 1 000, 10⁻³ vaut 0,001.', 'A short way to write very large and very small numbers. The small figure tells how many places to move the decimal point: 10³ is 1,000 and 10⁻³ is 0.001.'),
    scientific: t('Tout nombre s’écrit a × 10ⁿ avec 1 ≤ a < 10. Les chiffres de a sont significatifs, et n donne l’ordre de grandeur. Pour multiplier, on additionne les exposants.', 'Any number can be written a × 10ⁿ with 1 ≤ a < 10. The digits of a are significant, and n gives the order of magnitude. To multiply, add the exponents.'),
    examples: [t('4,3 × 10⁶ se lit « 4,3 millions ».', '4.3 × 10⁶ reads “4.3 million”.'), t('10⁹ est un milliard.', '10⁹ is a billion.')],
    sources: ['bipm2019'],
  },
  magnitude: {
    symbol: same('mag'), aliases: ['magnitude apparente', 'apparent magnitude', 'éclat'], name: t('Magnitude apparente', 'Apparent magnitude'), quantity: null, si: null, exact: false,
    simple: t('L’éclat d’une étoile vue de la Terre. L’échelle est à l’envers : plus le nombre est petit, plus l’étoile brille.', 'How bright a star looks from Earth. The scale runs backwards: the smaller the number, the brighter the star.'),
    scientific: t('Échelle logarithmique : une différence de 5 magnitudes correspond à un rapport d’éclat de 100, soit m₁ − m₂ = −2,5 log₁₀(F₁/F₂).', 'Logarithmic scale: a difference of 5 magnitudes is a brightness ratio of 100, so m₁ − m₂ = −2.5 log₁₀(F₁/F₂).'),
    examples: [t('Sirius, l’étoile la plus brillante de la nuit, a une magnitude de −1,44 dans le catalogue utilisé ici.', 'Sirius, the brightest star of the night, has a magnitude of −1.44 in the catalogue used here.')],
    sources: ['hyg', 'mamajek2015'],
  },
  gravitationalConstant: {
    kind: 'constant', symbol: same('G'), aliases: ['constante gravitationnelle', 'constante de newton', 'newton'], name: t('Constante gravitationnelle', 'Gravitational constant'), quantity: null, si: G, exact: false, siUnit: 'm³·kg⁻¹·s⁻²',
    simple: t('Le nombre qui dit à quel point la matière attire la matière. Il est le même partout dans l’Univers, pour autant qu’on sache.', 'The number that tells how strongly matter attracts matter. As far as we know, it is the same everywhere in the Universe.'),
    scientific: t('G = 6,67430(15) × 10⁻¹¹ m³·kg⁻¹·s⁻². L’incertitude relative, 2,2 × 10⁻⁵, est très grande pour une constante fondamentale.', 'G = 6.67430(15) × 10⁻¹¹ m³·kg⁻¹·s⁻². Its relative uncertainty, 2.2 × 10⁻⁵, is very large for a fundamental constant.'),
    examples: [t('Deux masses de 1 kg à 1 m l’une de l’autre s’attirent avec une force de 0,000 000 000 067 newton.', 'Two 1 kg masses 1 m apart attract each other with a force of 0.000 000 000 067 newton.')],
    sources: ['codata2022'],
  },
  planckConstant: {
    kind: 'constant', symbol: same('h'), aliases: ['planck', 'ħ', 'hbar'], name: t('Constante de Planck', 'Planck constant'), quantity: null, si: H_PLANCK, exact: true, siUnit: 'J·s',
    simple: t('La constante du monde quantique : elle relie la couleur d’un grain de lumière à son énergie.', 'The constant of the quantum world: it links the colour of a grain of light to its energy.'),
    scientific: t('h = 6,62607015 × 10⁻³⁴ J·s exactement. Énergie d’un photon : E = hν. On note ħ = h/2π.', 'h = 6.62607015 × 10⁻³⁴ J·s exactly. Energy of a photon: E = hν. One writes ħ = h/2π.'),
    examples: [t('Un photon bleu porte plus d’énergie qu’un photon rouge.', 'A blue photon carries more energy than a red one.')],
    sources: ['bipm2019'],
  },
  boltzmannConstant: {
    kind: 'constant', symbol: { fr: 'k_B', en: 'k_B' }, aliases: ['kb', 'boltzmann'], name: t('Constante de Boltzmann', 'Boltzmann constant'), quantity: null, si: K_B, exact: true, siUnit: 'J/K',
    simple: t('Elle relie la température d’un corps à l’agitation de ses particules.', 'It links the temperature of a body to the jostling of its particles.'),
    scientific: t('k_B = 1,380649 × 10⁻²³ J/K exactement.', 'k_B = 1.380649 × 10⁻²³ J/K exactly.'),
    examples: [t('Doubler la température en kelvins double l’énergie moyenne d’agitation d’un gaz.', 'Doubling the temperature in kelvins doubles the average energy of motion in a gas.')],
    sources: ['bipm2019'],
  },
  stefanBoltzmannConstant: {
    kind: 'constant', symbol: same('σ'), aliases: ['sigma', 'stefan'], name: t('Constante de Stefan-Boltzmann', 'Stefan–Boltzmann constant'), quantity: null, si: SIGMA_SB, exact: true, siUnit: 'W·m⁻²·K⁻⁴',
    simple: t('Elle dit combien de lumière émet une surface selon sa température.', 'It tells how much light a surface emits, given its temperature.'),
    scientific: t('σ = 5,670374419… × 10⁻⁸ W·m⁻²·K⁻⁴. Flux d’un corps noir : F = σT⁴.', 'σ = 5.670374419… × 10⁻⁸ W·m⁻²·K⁻⁴. Flux of a blackbody: F = σT⁴.'),
    examples: [t('Une surface deux fois plus chaude, en kelvins, rayonne 16 fois plus.', 'A surface twice as hot, in kelvins, radiates 16 times more.')],
    sources: ['codata2022'],
  },
  thomsonCrossSection: {
    kind: 'constant', symbol: same('σ_T'), aliases: ['thomson', 'sigma t'], name: t('Section efficace de Thomson', 'Thomson cross-section'), quantity: null, si: SIGMA_T, exact: false, siUnit: 'm²',
    simple: t('La taille apparente d’un électron quand la lumière vient le heurter.', 'The apparent size of an electron when light runs into it.'),
    scientific: t('σ_T ≈ 6,6524587 × 10⁻²⁹ m². Elle fixe la pression que la lumière exerce sur un gaz ionisé.', 'σ_T ≈ 6.6524587 × 10⁻²⁹ m². It sets the pressure that light exerts on ionised gas.'),
    examples: [t('Elle intervient dans la limite d’Eddington.', 'It enters the Eddington limit.')],
    sources: ['codata2022'],
  },
  protonMass: {
    kind: 'constant', symbol: same('m_p'), aliases: ['proton', 'mp'], name: t('Masse du proton', 'Proton mass'), quantity: 'mass', si: M_PROTON, exact: false,
    simple: t('La masse du noyau d’hydrogène, l’élément le plus courant de l’Univers.', 'The mass of the nucleus of hydrogen, the most common element in the Universe.'),
    scientific: t('m_p = 1,67262192595(52) × 10⁻²⁷ kg (CODATA 2022).', 'm_p = 1.67262192595(52) × 10⁻²⁷ kg (CODATA 2022).'),
    examples: [t('Il faut environ 6 × 10²⁶ protons pour faire 1 kg.', 'It takes about 6 × 10²⁶ protons to make 1 kg.')],
    sources: ['codata2022'],
  },
  wienConstant: {
    kind: 'constant', symbol: same('b'), aliases: ['wien'], name: t('Constante de Wien', 'Wien displacement constant'), quantity: null, si: WIEN_B, exact: true, siUnit: 'm·K',
    simple: t('Elle relie la température d’un corps à la couleur qu’il émet le plus.', 'It links the temperature of a body to the colour it emits most.'),
    scientific: t('b = 2,897771955… × 10⁻³ m·K. Maximum d’émission par longueur d’onde : λ_max = b/T.', 'b = 2.897771955… × 10⁻³ m·K. Peak emission per wavelength: λ_max = b/T.'),
    examples: [t('À 5 772 K, comme le Soleil, le maximum est vers 502 nm.', 'At 5,772 K, like the Sun, the peak is near 502 nm.')],
    sources: ['codata2022'],
  },
};

export const UNITS: Readonly<Record<UnitId, UnitDefinition>> = Object.fromEntries(
  UNIT_IDS.map((id) => [id, { kind: 'unit', aliases: [], ...DRAFTS[id], id }]),
) as unknown as Record<UnitId, UnitDefinition>;

/** Units offered as conversions, by quantity, smallest first. */
export const CONVERSIONS: Partial<Record<QuantityId, readonly UnitId[]>> = {
  mass: ['kilogram', 'earthMass', 'solarMass'],
  length: ['nanometre', 'metre', 'kilometre', 'astronomicalUnit', 'lightYear', 'parsec'],
  time: ['millisecond', 'second', 'minute', 'hour', 'day', 'year'],
  speed: ['kilometrePerSecond', 'speedOfLight'],
  angle: ['microarcsecond', 'degree', 'radian'],
  power: ['watt', 'solarLuminosity'],
  ratio: ['percent', 'ratio'],
};

/** Converts between units of the same quantity; throws on anything else. */
export function convert(value: number, from: UnitId, to: UnitId): number {
  const a = UNITS[from];
  const b = UNITS[to];
  if (a.quantity === null || a.quantity !== b.quantity) throw new Error(`Cannot convert ${from} to ${to}`);
  if (a.si === null || b.si === null) throw new Error(`${a.si === null ? from : to} depends on the context`);
  return (value * a.si) / b.si;
}
