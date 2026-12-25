/**
 * Scientific corrections, apart from the general changelog. Only those that really happened and are
 * documented in the repository. A correction is never edited afterwards: a new one refers to it.
 */
import type { Localized } from '@/i18n/types';
import type { SourceId } from './sources';

export interface Correction {
  /** Stable: SC-001, SC-002… in the order they were made. */
  id: string;
  date: string;
  version: string;
  title: Localized<string>;
  before: Localized<string>;
  after: Localized<string>;
  why: Localized<string>;
  sources: readonly SourceId[];
  /** On what one reads, and on the picture. */
  impact: Localized<string>;
  tests: readonly string[];
}

const t = (fr: string, en: string): Localized<string> => ({ fr, en });
const TEXT_ONLY = t('Texte seulement. L’image et les calculs ne changent pas.', 'Text only. The image and the computations do not change.');

export const CORRECTIONS: readonly Correction[] = [
  {
    id: 'SC-001', date: '2026-12-22', version: '0.2.1',
    title: t('Constantes portées à CODATA 2022', 'Constants moved to CODATA 2022'),
    before: t('CODATA 2018 : σ_T = 6,6524587321 × 10⁻²⁹ m², m_p = 1,67262192369 × 10⁻²⁷ kg.', 'CODATA 2018: σ_T = 6.6524587321 × 10⁻²⁹ m², m_p = 1.67262192369 × 10⁻²⁷ kg.'),
    after: t('CODATA 2022 : σ_T = 6,6524587051 × 10⁻²⁹ m², m_p = 1,67262192595 × 10⁻²⁷ kg. Les autres constantes n’ont pas changé.', 'CODATA 2022: σ_T = 6.6524587051 × 10⁻²⁹ m², m_p = 1.67262192595 × 10⁻²⁷ kg. The other constants did not change.'),
    why: t('Une édition plus récente était publiée.', 'A more recent edition had been published.'),
    sources: ['codata2022'],
    impact: t('Écarts inférieurs à 10⁻⁸, invisibles à l’écran.', 'Differences below 10⁻⁸, invisible on screen.'),
    tests: ['tests/unit/units.test.ts'],
  },
  {
    id: 'SC-002', date: '2026-12-22', version: '0.2.1',
    title: t('Ce que GRAVITY a mesuré sur l’étoile S2', 'What GRAVITY measured on the star S2'),
    before: t('« La lumière de S2 a montré le décalage gravitationnel prévu. »', '“The light of S2 showed the predicted gravitational redshift.”'),
    after: t('Elle porte sur la somme du décalage gravitationnel et de l’effet Doppler transverse.', 'It bears on the sum of the gravitational redshift and of the transverse Doppler effect.'),
    why: t('C’est ce que dit l’article, une fois ouvert.', 'This is what the paper says, once opened.'),
    sources: ['gravity2018'], impact: TEXT_ONLY, tests: [],
  },
  {
    id: 'SC-003', date: '2026-12-22', version: '0.2.3',
    title: t('La dernière orbite stable', 'The last stable orbit'),
    before: t('« En deçà d’une certaine distance, aucune vitesse ne suffit » pour tourner, à propos du bord du disque à 3 r_s.', '“Below a certain distance, no speed is enough” to stay in orbit, about the edge of the disk at 3 r_s.'),
    after: t('À moins de 3 r_s, une orbite circulaire est encore possible mais instable : le moindre écart fait plonger la matière.', 'Below 3 r_s, a circular orbit is still possible but unstable: the slightest deviation sends matter plunging.'),
    why: t('L’ancienne phrase n’est vraie que sous 1,5 r_s. Entre 1,5 et 3 r_s, des orbites instables existent, ce que le niveau Expert disait déjà.', 'The former sentence only holds below 1.5 r_s. Between 1.5 and 3 r_s, unstable orbits exist, as the Expert level already said.'),
    sources: ['carroll1997'], impact: TEXT_ONLY, tests: ['tests/unit/physics.test.ts'],
  },
  {
    id: 'SC-004', date: '2026-12-22', version: '0.2.3',
    title: t('Couleur de 112 étoiles', 'Colour of 112 stars'),
    before: t('La couleur des 41 487 étoiles était dite mesurée pour toutes.', 'The colour of all 41,487 stars was said to be measured.'),
    after: t('112 d’entre elles n’ont pas d’indice de couleur au catalogue et reçoivent celui du Soleil.', '112 of them have no colour index in the catalogue and are given that of the Sun.'),
    why: t('Recomptage à partir du catalogue d’origine.', 'Recount from the original catalogue.'),
    sources: ['hyg'], impact: TEXT_ONLY, tests: ['tests/unit/integrity.test.ts'],
  },
  {
    id: 'SC-005', date: '2026-12-22', version: '0.2.3',
    title: t('Déviation de la lumière à 10 r_s', 'Bending of light at 10 r_s'),
    before: t('11,5° « environ », sans dire que la formule sous-estime la valeur.', '“About” 11.5°, without saying that the formula underestimates the value.'),
    after: t('La valeur est annoncée au premier ordre. Le calcul exact donne 13,5°, soit 18 % de plus.', 'The value is stated to first order. The exact computation gives 13.5°, 18 % more.'),
    why: t('À 10 r_s, le terme suivant n’est plus négligeable.', 'At 10 r_s, the next term is no longer negligible.'),
    sources: ['luminet1979'], impact: t('Libellé et textes. L’image utilisait déjà le calcul complet à cette distance.', 'Label and texts. The image already used the full computation at this distance.'), tests: ['tests/unit/geodesic.test.ts', 'tests/unit/integrity.test.ts'],
  },
  {
    id: 'SC-006', date: '2026-12-22', version: '0.2.3',
    title: t('« Température maximale réelle » du disque', '“Actual peak temperature” of the disk'),
    before: t('La valeur calculée était dite réelle.', 'The computed value was called actual.'),
    after: t('Elle est dite « selon le modèle ». L’écart avec la solution relativiste, 23 % de trop au même débit pour un bord interne à 3 r_s, est documenté.', 'It is said to be “according to the model”. The gap with the relativistic solution, 23 % too high at the same accretion rate with the inner edge at 3 r_s, is documented.'),
    why: t('Le mot voulait la distinguer de la teinte à l’écran, mais il promettait une mesure. C’est le résultat d’un modèle, le disque mince newtonien.', 'The word was meant to tell it from the hue on screen, but it promised a measurement. It is the outcome of a model, the Newtonian thin disk.'),
    sources: ['shakura1973', 'pageThorne1974', 'luminet1979'], impact: TEXT_ONLY, tests: ['tests/unit/integrity.test.ts'],
  },
  {
    id: 'SC-007', date: '2026-12-22', version: '0.2.3',
    title: t('Sources mieux attribuées', 'Better attributed sources'),
    before: t('Des affirmations sur l’horizon, les trois nombres qui décrivent un trou noir ou la chute libre renvoyaient à l’article de Schwarzschild de 1916.', 'Statements on the horizon, on the three numbers describing a black hole or on free fall pointed to Schwarzschild’s 1916 paper.'),
    after: t('Elles renvoient à un cours de relativité ouvert et vérifié. L’article de 1916 ne garde que la métrique.', 'They point to lecture notes on relativity, opened and checked. The 1916 paper only keeps the metric.'),
    why: t('L’article de 1916 ne traite ni d’horizon ni de trou noir.', 'The 1916 paper deals with neither horizons nor black holes.'),
    sources: ['schwarzschild1916', 'carroll1997'], impact: t('Références seulement.', 'References only.'), tests: ['tests/unit/integrity.test.ts'],
  },
  {
    id: 'SC-008', date: '2026-12-22', version: '0.2.3',
    title: t('Un modèle n’est pas une simple hypothèse', 'A model is not a mere hypothesis'),
    before: t('La fiche du disque mince et sa formule de température étaient étiquetées « Hypothèse ».', 'The sheet of the thin disk and its temperature formula were labelled “Hypothesis”.'),
    after: t('Une fiche dit d’abord ce qu’est le modèle : théorie, approximation, données ou choix artistique. Le disque mince est un modèle théorique ; sa formule, newtonienne, est une approximation. Ses hypothèses restent listées à part.', 'A sheet first says what the model is: theory, approximation, data or artistic choice. The thin disk is a theoretical model; its formula, Newtonian, is an approximation. Its assumptions stay listed apart.'),
    why: t('Un modèle publié repose sur des hypothèses, mais ne s’y réduit pas : il donne des résultats que l’on peut calculer et comparer.', 'A published model rests on assumptions but does not come down to them: it gives results that can be computed and compared.'),
    sources: ['shakura1973', 'pageThorne1974'], impact: t('Étiquettes seulement. Aucune valeur ni équation ne change.', 'Labels only. No value or equation changes.'), tests: ['tests/unit/integrity.test.ts'],
  },
  {
    id: 'SC-009', date: '2026-12-24', version: '0.3.0',
    title: t('Un disque relativiste', 'A relativistic disk'),
    before: t('Profil newtonien, et débit déduit d’un rendement fixe de 5,7 %. À luminosité égale, la température maximale était 23 % trop haute avec un bord interne à 3 r_s, et 17 % trop basse à 9 r_s.', 'Newtonian profile, and an accretion rate derived from a fixed efficiency of 5.7 %. At the same luminosity, the peak temperature was 23 % too high with the inner edge at 3 r_s, and 17 % too low at 9 r_s.'),
    after: t('Solution relativiste de Page et Thorne, et rendement qui suit le bord interne. Les deux sont corrigés ensemble : leurs erreurs se compensaient en partie.', 'Relativistic solution of Page and Thorne, and an efficiency that follows the inner edge. Both were corrected together: their errors partly made up for each other.'),
    why: t('Près du trou noir, la formule newtonienne surestime l’énergie disponible. Et un disque qui s’arrête plus loin change moins de masse en lumière.', 'Near the black hole, the Newtonian formula overestimates the energy available. And a disk that stops farther out turns less mass into light.'),
    sources: ['pageThorne1974', 'thorne1974', 'luminet1979', 'shakura1973'],
    impact: t('Températures, couleur la plus émise et formules. Sur l’image, la lumière est répartie autrement : bord interne plus sombre, disque plus clair au loin. Exposition, teinte, trajets de la lumière et ombre inchangés.', 'Temperatures, most emitted colour and formulas. On the image, light is spread differently: darker inner edge, brighter disk far out. Exposure, hue, light paths and shadow unchanged.'),
    tests: ['tests/unit/accretion.test.ts', 'tests/unit/integrity.test.ts'],
  },
  {
    id: 'SC-010', date: '2026-12-25', version: '0.3.0',
    title: t('Un trou noir qui peut tourner', 'A black hole that can rotate'),
    before: t('Le trou noir de la scène ne tournait pas. Loin de lui dans l’image, la lumière du ciel était déviée par une formule approchée : jusqu’à 7,6 × 10⁻³ radian d’écart, vu de 62 r_s.', 'The black hole of the scene did not rotate. Far from it in the picture, the light of the sky was bent by an approximate formula: up to 7.6 × 10⁻³ radian off, seen from 62 r_s.'),
    after: t('La lumière est suivie jusqu’au bout dans l’espace-temps d’un trou noir qui peut tourner. À rotation nulle, l’image reste celle d’avant à ces petits écarts près. L’épaisseur du disque, elle, n’est plus dessinée.', 'Light is followed to its end in the spacetime of a black hole that can rotate. At zero rotation, the picture stays what it was but for these small differences. The thickness of the disk, however, is no longer drawn.'),
    why: t('Presque tous les vrais trous noirs tournent sans doute, et la rotation change l’ombre, le disque et ses couleurs.', 'Almost all real black holes probably rotate, and rotation changes the shadow, the disk and its colours.'),
    sources: ['kerr1963', 'carter1968', 'bardeen1972', 'perlick2022'],
    impact: t('Image, mesures, repères, formules et textes. Les cartes graphiques qui refusent ce calcul gardent l’ancienne image et ses valeurs.', 'Picture, measures, guides, formulas and texts. Graphics cards that refuse this computation keep the former picture and its values.'),
    tests: ['tests/unit/kerr-rays.test.ts', 'tests/unit/kerr-measures.test.ts', 'tests/unit/kerr-shader.test.ts'],
  },
  {
    id: 'SC-011', date: '2026-12-25', version: '0.3.0',
    title: t('Ce que la rotation permet, et ce qu’elle ne fait pas', 'What rotation allows, and what it does not do'),
    before: t('« Le gaz ne peut pas tourner si près », sous la dernière orbite stable. La « sphère de photons » nommée ainsi même autour d’un trou noir qui tourne. L’ombre couvrant « exactement la moitié du ciel » à 1,5 r_s, sans dire que c’est vrai sans rotation seulement.', '“Gas cannot circle that close”, below the last stable orbit. The “photon sphere” so named even around a black hole that rotates. The shadow covering “exactly half the sky” at 1.5 r_s, without saying that this only holds without rotation.'),
    after: t('Le modèle n’a pas d’orbite circulaire stable aussi près. Avec rotation, on parle de région photonique. Ce qui ne vaut que sans rotation, ou seulement vu de loin, le dit. Les deux tailles de l’horizon sont expliquées, et distinguées de l’ombre.', 'The model has no stable circular orbit that close. With rotation, one speaks of a photon region. What only holds without rotation, or only from afar, says so. The two sizes of the horizon are explained, and told apart from the shadow.'),
    why: t('Des orbites instables existent sous la dernière orbite stable. Et le curseur compare des trous noirs différents : il n’en fait accélérer aucun.', 'Unstable orbits exist below the last stable one. And the slider compares different black holes: it speeds none of them up.'),
    sources: ['bardeen1972', 'perlick2022'], impact: TEXT_ONLY, tests: ['tests/unit/kerr-measures.test.ts', 'tests/unit/integrity.test.ts'],
  },
];
