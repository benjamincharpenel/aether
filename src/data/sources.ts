/**
 * The one registry of references. Everything else points here: texts, formulas, units, models,
 * corrections. Open Knowledge shows it, `docs/SOURCES.md` is written from it.
 *
 * Rules, checked by tests/unit/integrity.test.ts:
 *   - never write a date, an identifier or a licence by deduction: `null` or absent means unknown;
 *   - `check` tells what was really done. A partial reading never becomes a complete one;
 *   - identifiers are stable: a source that is no longer used is marked `superseded`, not removed.
 *
 * Before v0.2.3 there was a single field, `access: 'opened' | 'excerpt'`. It is now derived from
 * `check.status`: 'opened' when the document itself was read, in full or in part, 'excerpt' when only
 * extracts of it were, 'unconsulted' when nothing of it was.
 */
import type { Localized } from '@/i18n/types';

export type SourceStatus =
  /** The document, or its preprint, was opened and what is used here was found in it. */
  | 'verified'
  /** Opened, but only part of what is used here was found in it. */
  | 'partial'
  /** Extracts of the document itself were read, not the document. */
  | 'excerpts'
  /** Never consulted, not even by extracts: known through opened documents that cite it, named in `through`. */
  | 'indirect'
  /** Never consulted, and nothing opened says what it holds. */
  | 'unread'
  /** Was checked, but the content that uses it has changed since. */
  | 'recheck'
  /** Kept for the record, replaced by a better reference. */
  | 'superseded';

export type SourceType = 'article' | 'review' | 'lecture' | 'standard' | 'page' | 'catalogue' | 'dataset';

export interface SourceCheck {
  status: SourceStatus;
  /** Day the document was last consulted, ISO; null when it never was. */
  on: string | null;
  /** For an indirect source: the opened sources that cite it, when they are in this registry. */
  through?: readonly string[];
  /** What was read: version, preprint, page. */
  read: Localized<string>;
  /** What was found in it. */
  found: readonly Localized<string>[];
  /** What was not, or what to be careful about. */
  limits: readonly Localized<string>[];
}

export interface License {
  name: Localized<string>;
  /** What it applies to, and where it was read. */
  covers: Localized<string>;
}

interface SourceRecord {
  type: SourceType;
  authors: string;
  year?: number;
  /** Full date of publication, when the document states it. */
  date?: string;
  title: string;
  venue: string;
  url: string;
  doi?: string;
  arxiv?: string;
  /** Version of the document or of the catalogue. */
  version?: string;
  /**
   * Licence of the document, as stated by the document or by the site that distributes it. Absent
   * when it was not read. What AETHER does with the document is another matter: see `useOf`.
   */
  license?: License;
  /** Notice of ownership, copied from the document. Absent when none was read. */
  owner?: string;
  check: SourceCheck;
}

export interface Source extends SourceRecord {
  /** @see the note on the field `access` above. */
  access: 'opened' | 'excerpt' | 'unconsulted';
}

const doi = (id: string): { doi: string; url: string } => ({ doi: id, url: `https://doi.org/${id}` });
const arxiv = (id: string): { arxiv: string; url: string } => ({ arxiv: id, url: `https://arxiv.org/abs/${id}` });
const both = (fr: string, en: string): Localized<string> => ({ fr, en });
const PREPRINT = (version: string): Localized<string> => both(`Prépublication arXiv, ${version}`, `arXiv preprint, ${version}`);
const PAGE = both('Page web officielle', 'Official web page');
const PRINTED = both('La version imprimée n’a pas été comparée à la prépublication.', 'The printed version was not compared with the preprint.');

const checked = (status: 'verified' | 'partial', on: string, read: Localized<string>, found: readonly Localized<string>[], limits: readonly Localized<string>[] = []): SourceCheck =>
  ({ status, on, read, found, limits });
const indirect = (through: readonly string[], found: readonly Localized<string>[], limits: readonly Localized<string>[]): SourceCheck =>
  ({ status: 'indirect', on: null, through, read: both('Rien de ce document, ni en entier ni par extraits', 'Nothing of this document, neither whole nor by extracts'), found, limits });
const DAY = '2026-12-22';

const same = (s: string): Localized<string> => ({ fr: s, en: s });
const preprintUnder = (name: string): License => ({ name: same(name), covers: both('Pour la prépublication, d’après sa page arXiv.', 'For the preprint, according to its arXiv page.') });
const ARXIV_ONLY: License = {
  name: both('Licence de diffusion accordée à arXiv', 'Licence to distribute granted to arXiv'),
  covers: both('Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.', 'For the preprint, according to its arXiv page. It lets arXiv distribute it and says nothing about reuse by others.'),
};
const ASSUMED: License = {
  name: both('Licence de diffusion présumée par arXiv', 'Licence to distribute assumed by arXiv'),
  covers: both('Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.', 'For the preprint, according to its arXiv page. It lets arXiv distribute it and says nothing about reuse by others.'),
};
/** Read on the page of each preprint on 22 December 2026. The published version may differ. */
const PREPRINT_LICENSES: Readonly<Record<string, License>> = {
  '0709.0685': ASSUMED,
  '0911.1955': ARXIV_ONLY,
  '1104.5499': ARXIV_ONLY,
  '1201.1809': ARXIV_ONLY,
  '1502.03808': preprintUnder('CC BY-NC-SA 3.0'),
  '1510.06262': ARXIV_ONLY,
  '1605.09788': ARXIV_ONLY,
  '1807.09409': ARXIV_ONLY,
  '1906.00873': ARXIV_ONLY,
  '1906.11238': ARXIV_ONLY,
  '2102.09091': ARXIV_ONLY,
  '2105.07101': ARXIV_ONLY,
  '2112.07478': preprintUnder('CC BY 4.0'),
  '2311.08680': preprintUnder('CC BY 4.0'),
  '2409.03787': preprintUnder('CC BY 4.0'),
  'astro-ph/0201117': ASSUMED,
  'astro-ph/9403052': ASSUMED,
  'gr-qc/9712019': ASSUMED,
  'hep-th/0409024': ASSUMED,
  'physics/9905030': ASSUMED,
};

const LIST = {
  schwarzschild1916: {
    type: 'article',
    authors: 'K. Schwarzschild',
    year: 1916,
    date: '1916-01-13',
    title: 'On the gravitational field of a mass point according to Einstein’s theory (English translation)',
    venue: 'Sitzungsber. Preuss. Akad. Wiss., 189',
    ...arxiv('physics/9905030'),
    check: checked('verified', DAY, both('Traduction anglaise de S. Antoci et A. Loinger, arXiv v1', 'English translation by S. Antoci and A. Loinger, arXiv v1'), [
      both('La solution à symétrie sphérique et statique, et l’équation des trajectoires.', 'The static, spherically symmetric solution, and the equation of motion.'),
    ], [
      both('L’article ne parle ni d’horizon ni de trou noir : ces notions, bien plus tardives, sont appuyées sur d’autres sources.', 'The paper mentions neither horizon nor black hole: these much later notions rely on other sources.'),
      both('La date est celle de la communication à l’Académie.', 'The date is that of the communication to the Academy.'),
    ]),
  },
  carroll1997: {
    type: 'lecture',
    authors: 'S. M. Carroll',
    year: 1997,
    date: '1997-12-03',
    title: 'Lecture notes on general relativity',
    venue: 'Institute for Theoretical Physics, Santa Barbara',
    ...arxiv('gr-qc/9712019'),
    version: 'v1',
    check: checked('verified', DAY, PREPRINT('v1'), [
      both('Horizon en r = 2GM, surface de genre lumière ; singularité de coordonnées (chapitre 7).', 'Horizon at r = 2GM, a null surface; coordinate singularity (chapter 7).'),
      both('Orbite circulaire de la lumière en 3GM (éq. 7.51) ; dernière orbite stable en 6GM, L = √12 GM (éq. 7.54 et 7.55).', 'Circular orbit of light at 3GM (eq. 7.51); last stable orbit at 6GM, L = √12 GM (eqs. 7.54 and 7.55).'),
      both('Masse, charge et moment cinétique suffisent à décrire un trou noir ; déviation géodésique et décalage gravitationnel.', 'Mass, charge and angular momentum are enough to describe a black hole; geodesic deviation and gravitational redshift.'),
    ], [
      both('L’équation 7.30 donne 12G²M²/r⁶ pour l’invariant de Kretschmann. Le calcul refait ici donne 12 r_s²/r⁶, soit quatre fois plus : c’est cette valeur qui est affichée.', 'Equation 7.30 gives 12G²M²/r⁶ for the Kretschmann invariant. The computation made here gives 12 r_s²/r⁶, four times more: this is the value displayed.'),
    ]),
  },
  dyson1920: {
    type: 'article',
    authors: 'F. W. Dyson, A. S. Eddington, C. Davidson',
    year: 1920,
    title: 'A determination of the deflection of light by the Sun’s gravitational field, from observations made at the total eclipse of May 29, 1919',
    venue: 'Phil. Trans. R. Soc. A 220, 291',
    ...doi('10.1098/rsta.1920.0009'),
    check: checked('partial', DAY, both('Texte issu de la numérisation, archive.org, philtrans06337895', 'Text from the scan, archive.org, philtrans06337895'), [
      both('Valeur prévue de 1,75″, conclusion en faveur de cette valeur, et plaques discordantes de Sobral à 0,93″.', 'Predicted value of 1.75″, conclusion in favour of this value, and discordant plates of Sobral at 0.93″.'),
    ], [
      both('Le résultat principal, 1,98″, est illisible dans le texte numérisé. Il est lu dans Kennefick 2007, qui cite l’article.', 'The main result, 1.98″, cannot be read in the scanned text. It is read in Kennefick 2007, which cites the paper.'),
    ]),
  },
  kennefick2007: {
    type: 'article',
    authors: 'D. Kennefick',
    title: 'Not only because of theory: Dyson, Eddington and the competing myths of the 1919 eclipse expedition',
    venue: 'arXiv',
    ...arxiv('0709.0685'),
    check: checked('verified', DAY, both('Prépublication arXiv', 'arXiv preprint'), [
      both('Tableau des mesures de 1919 et de leur réanalyse de 1979 : 1,98 ± 0,18″, puis 1,90 ± 0,11″, pour 1,75″ prévus.', 'Table of the 1919 measurements and of their 1979 re-analysis: 1.98 ± 0.18″, then 1.90 ± 0.11″, for a prediction of 1.75″.'),
    ]),
  },
  synge1966: {
    type: 'article',
    authors: 'J. L. Synge',
    year: 1966,
    title: 'The escape of photons from gravitationally intense stars',
    venue: 'MNRAS 131, 463',
    ...doi('10.1093/mnras/131.3.463'),
    owner: '© Royal Astronomical Society',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Équation 14, demi-angle du cône d’échappement : sin²χ = (27/4)(ρ − 1)/ρ³, avec ρ = r/r_s. C’est la formule utilisée ici pour l’ombre.', 'Equation 14, half-angle of the escape cone: sin²χ = (27/4)(ρ − 1)/ρ³, with ρ = r/r_s. This is the formula used here for the shadow.'),
      both('À plus de 1,5 r_s, tout rayon émis vers l’extérieur s’échappe.', 'Beyond 1.5 r_s, every ray sent outwards escapes.'),
    ], [both('L’article parle d’une étoile, jamais d’une ombre : le lien est fait par Perlick et Tsupko 2022.', 'The paper speaks of a star, never of a shadow: the link is made by Perlick and Tsupko 2022.')]),
  },
  perlick2022: {
    type: 'review',
    authors: 'V. Perlick, O. Yu. Tsupko',
    year: 2022,
    date: '2022-01-25',
    title: 'Calculating black hole shadows: review of analytical studies',
    venue: 'arXiv',
    ...arxiv('2105.07101'),
    version: 'v2',
    check: checked('verified', DAY, PREPRINT('v2'), [
      both('Formule de Synge pour un observateur statique (éq. 2) ; sphère de photons en 3m ; paramètre d’impact critique 3√3 m (éq. 8).', 'Synge’s formula for a static observer (eq. 2); photon sphere at 3m; critical impact parameter 3√3 m (eq. 8).'),
      both('L’existence d’une formule linéarisée de la déviation, donnée par Einstein en 1915, sans qu’elle y soit écrite.', 'The existence of a linearised formula for the bending, given by Einstein in 1915, without it being written there.'),
      both('L’ombre couvre la moitié du ciel pour un observateur placé sur la sphère de photons.', 'The shadow covers half of the sky for an observer on the photon sphere.'),
    ], [both('La date est celle de la version 2 de la prépublication.', 'The date is that of version 2 of the preprint.')]),
  },
  bardeen1972: {
    type: 'article',
    authors: 'J. M. Bardeen, W. H. Press, S. A. Teukolsky',
    year: 1972,
    title: 'Rotating black holes: locally nonrotating frames, energy extraction, and scalar synchrotron radiation',
    venue: 'ApJ 178, 347',
    ...doi('10.1086/151796'),
    owner: '© 1972. The American Astronomical Society. All rights reserved.',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Sans rotation : orbite des photons en 3M, dernière orbite stable en 6M (équations 2.18 à 2.21).', 'Without rotation: photon orbit at 3M, last stable orbit at 6M (equations 2.18 to 2.21).'),
      both('À rotation maximale, énergie de la dernière orbite stable égale à 1/√3 (équation 2.23), soit 42 % libérés.', 'At maximum rotation, energy of the last stable orbit equal to 1/√3 (equation 2.23), so 42 % released.'),
      both('Avec rotation : métrique, horizon, limite statique, constantes du mouvement et orbites circulaires (équations 2.1 à 2.21), observateur sans moment cinétique (équations 3.1 et 3.2).', 'With rotation: metric, horizon, static limit, constants of the motion and circular orbits (equations 2.1 to 2.21), observer without angular momentum (equations 3.1 and 3.2).'),
    ]),
  },
  kerr1963: {
    type: 'article',
    authors: 'R. P. Kerr',
    year: 1963,
    title: 'Gravitational field of a spinning mass as an example of algebraically special metrics',
    venue: 'Physical Review Letters 11, 237',
    ...doi('10.1103/PhysRevLett.11.237'),
    check: indirect(['bardeen1972'], [
      both('Première solution pour une masse en rotation. Référence relevée dans des articles ouverts, et racontée par son auteur en 2007 (arXiv 0706.1109), dont le début a été lu.', 'First solution for a rotating mass. Reference taken from opened papers, and told by its author in 2007 (arXiv 0706.1109), of which the beginning was read.'),
    ], [both('L’article de 1963 n’a pas été ouvert : AETHER prend la métrique chez Bardeen et al. (1972).', 'The 1963 paper was not opened: AETHER takes the metric from Bardeen et al. (1972).')]),
  },
  carter1968: {
    type: 'article',
    authors: 'B. Carter',
    year: 1968,
    title: 'Global structure of the Kerr family of gravitational fields',
    venue: 'Physical Review 174, 1559',
    ...doi('10.1103/PhysRev.174.1559'),
    check: indirect(['bardeen1972', 'grallaLupsasca2020', 'perlick2022'], [
      both('Quatrième constante du mouvement, qui sépare les équations des trajets. Citée ainsi par Bardeen et al. (1972), Gralla et Lupsasca (2020), Perlick et Tsupko (2022).', 'Fourth constant of the motion, which separates the equations of the paths. Quoted so by Bardeen et al. (1972), Gralla and Lupsasca (2020), Perlick and Tsupko (2022).'),
    ], [both('L’article n’a pas été ouvert : les équations viennent de Bardeen et al. (1972).', 'The paper was not opened: the equations come from Bardeen et al. (1972).')]),
  },
  novikovThorne1973: {
    type: 'article',
    authors: 'I. D. Novikov, K. S. Thorne',
    year: 1973,
    title: 'Astrophysics of black holes',
    venue: 'Black Holes (Les Astres Occlus), Gordon and Breach, p. 343',
    url: 'https://ui.adsabs.harvard.edu/abs/1973blho.conf..343N/abstract',
    check: indirect(['pageThorne1974', 'abramowicz2013'], [
      both('Disque mince relativiste. Citée ainsi par Page et Thorne (1974), Abramowicz et Fragile (2013), Li et al. (2005).', 'Relativistic thin disk. Quoted so by Page and Thorne (1974), Abramowicz and Fragile (2013), Li et al. (2005).'),
    ], [both('Le livre n’a pas été ouvert. AETHER ne calcule pas encore son disque ainsi.', 'The book was not opened. AETHER does not compute its disk this way yet.')]),
  },
  thorne1974: {
    type: 'article',
    authors: 'K. S. Thorne',
    year: 1974,
    date: '1974-07-15',
    title: 'Disk-accretion onto a black hole. II. Evolution of the hole',
    venue: 'ApJ 191, 507',
    url: 'https://ui.adsabs.harvard.edu/abs/1974ApJ...191..507T/abstract',
    owner: '© 1974. The American Astronomical Society. All rights reserved.',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Rotation limitée à 0,998 environ par la lumière du disque que le trou noir avale.', 'Rotation limited to about 0.998 by the light of the disk that the hole swallows.'),
      both('Tableau 1, énergie libérée sans puis avec la lumière avalée : 0,0572 et 0,0570 sans rotation ; 0,318 et 0,302 à 0,9978. Les quatre valeurs ont été recalculées ici.', 'Table 1, energy released without then with the light swallowed: 0.0572 and 0.0570 without rotation; 0.318 and 0.302 at 0.9978. The four values were computed again here.'),
    ]),
  },
  cunningham1975: {
    type: 'article',
    authors: 'C. T. Cunningham',
    year: 1975,
    date: '1975-12-15',
    title: 'The effects of redshifts and focusing on the spectrum of an accretion disk around a Kerr black hole',
    venue: 'ApJ 202, 788',
    ...doi('10.1086/154033'),
    owner: '© 1975. The American Astronomical Society. All rights reserved.',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Équations A7 à A10 : vitesse du gaz en orbite et rapport des fréquences reçue et émise.', 'Equations A7 to A10: velocity of the orbiting gas and ratio of the received to the emitted frequency.'),
    ]),
  },
  grallaLupsasca2020: {
    type: 'article',
    authors: 'S. E. Gralla, A. Lupsasca',
    year: 2020,
    title: 'Null geodesics of the Kerr exterior',
    venue: 'Physical Review D',
    ...arxiv('1910.12881'),
    version: 'v3',
    license: ARXIV_ONLY,
    check: checked('verified', DAY, PREPRINT('v3'), [
      both('Solutions exactes des trajets par fonctions elliptiques. Les équations 19, 38, 95 et B35 à B59 ont été programmées et servent de contrôle.', 'Exact solutions of the paths with elliptic functions. Equations 19, 38, 95 and B35 to B59 were programmed and serve as a check.'),
    ], [PRINTED]),
  },
  li2005: {
    type: 'article',
    authors: 'L.-X. Li, E. R. Zimmerman, R. Narayan, J. E. McClintock',
    year: 2005,
    title: 'Multi-temperature blackbody spectrum of a thin accretion disk around a Kerr black hole: model computations and comparison with observations',
    venue: 'arXiv',
    ...arxiv('astro-ph/0411583'),
    version: 'v2',
    license: ASSUMED,
    check: checked('verified', '2026-12-24', PREPRINT('v2'), [
      both('Partie 3.1 : pour un disque standard sans rotation, 1,7 % de l’énergie émise revient sur le disque, 0,66 % est captée par le trou noir, 97,6 % s’échappe. À une rotation de 0,9999 : 27, 4 et 69 %.', 'Section 3.1: for a standard disk without rotation, 1.7 % of the energy given off returns to the disk, 0.66 % is captured by the hole, 97.6 % escapes. At a rotation of 0.9999: 27, 4 and 69 %.'),
    ], [
      both('Seules la partie 3.1 et les définitions qu’elle utilise ont été lues. Leur disque absorbe puis réémet cette lumière, ce qu’AETHER ne fait pas.', 'Only section 3.1 and the definitions it uses were read. Their disk absorbs this light and sends it out again, which AETHER does not do.'),
      PRINTED,
    ]),
  },
  cunningham1976: {
    type: 'article',
    authors: 'C. Cunningham',
    year: 1976,
    date: '1976-09-01',
    title: 'Returning radiation in accretion disks around black holes',
    venue: 'ApJ 208, 534',
    url: 'https://articles.adsabs.harvard.edu/full/1976ApJ...208..534C',
    owner: '© 1976. The American Astronomical Society. All rights reserved.',
    check: checked('verified', '2026-12-25', both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Tableau 5 : flux qui revient sur le disque, comparé au flux produit sur place, anneau par anneau, pour 0,9, 0,99, 0,9981 et 0,9999. Négligeable jusqu’à 0,9 ; comparable ou supérieur à partir de 0,999.', 'Table 5: flux returning to the disk, against the flux made on the spot, ring by ring, for 0.9, 0.99, 0.9981 and 0.9999. Negligible up to 0.9; comparable or greater from 0.999 on.'),
      both('Le bord interne ne recule presque pas. Le spectre change au-dessus de 10 keV et au-dessous de 10 eV environ, dans son modèle.', 'The inner edge hardly moves. The spectrum changes above about 10 keV and below about 10 eV, in this model.'),
    ], [
      both('Son tableau 5 compare des flux mesurés par qui tourne avec le gaz, anneau par anneau : ce ne sont pas les parts d’énergie totale de Li et al. (2005). Les deux ne se comparent pas directement.', 'Its table 5 compares fluxes measured by whoever circles with the gas, ring by ring: these are not the shares of total energy of Li et al. (2005). The two cannot be compared directly.'),
      both('Les parties sur le disque externe ont été parcourues, non vérifiées.', 'The parts on the outer disk were skimmed, not checked.'),
    ]),
  },
  everitt2011: {
    type: 'article',
    authors: 'C. W. F. Everitt et al.',
    year: 2011,
    title: 'Gravity Probe B: Final Results of a Space Experiment to Test General Relativity',
    venue: 'Physical Review Letters 106, 221101',
    ...doi('10.1103/PhysRevLett.106.221101'),
    arxiv: '1105.3456',
    version: 'v1',
    license: ARXIV_ONLY,
    check: checked('verified', '2026-12-25', PREPRINT('v1'), [
      both('Quatre gyroscopes en orbite polaire autour de la Terre, à 642 km. Entraînement mesuré : −37,2 ± 7,2 millièmes de seconde d’arc par an ; prédit : −39,2.', 'Four gyroscopes in polar orbit around the Earth, at 642 km. Frame dragging measured: −37.2 ± 7.2 thousandths of an arcsecond per year; predicted: −39.2.'),
      both('Effet géodétique, dans la même expérience : −6 601,8 ± 18,3 mesuré, −6 606,1 prédit.', 'Geodetic effect, in the same experiment: −6,601.8 ± 18.3 measured, −6,606.1 predicted.'),
      both('Des charges électriques à la surface des gyroscopes ont créé des forces imprévues, modélisées ensuite dans l’analyse.', 'Electric patches on the gyroscopes created unexpected torques, modelled afterwards in the analysis.'),
    ], [PRINTED]),
  },
  ciufolini2019: {
    type: 'article',
    authors: 'I. Ciufolini et al.',
    year: 2019,
    title: 'An improved test of the general relativistic effect of frame-dragging using the LARES and LAGEOS satellites',
    venue: 'Eur. Phys. J. C 79, 872',
    ...doi('10.1140/epjc/s10052-019-7386-z'),
    arxiv: '1910.09908',
    version: 'v2',
    license: ARXIV_ONLY,
    check: checked('verified', '2026-12-25', PREPRINT('v2'), [
      both('Tirs laser sur trois satellites : 7 ans pour LARES, 26 ans pour LAGEOS et LAGEOS 2. Entraînement mesuré : 0,9910 fois la prédiction, avec 0,0006 d’erreur statistique et 0,02 à 0,04 d’erreur systématique estimée.', 'Laser ranging on three satellites: 7 years for LARES, 26 years for LAGEOS and LAGEOS 2. Frame dragging measured: 0.9910 times the prediction, with a statistical error of 0.0006 and an estimated systematic error of 0.02 to 0.04.'),
    ], [
      both('L’erreur systématique vient surtout du champ de gravité de la Terre. Elle est estimée par les auteurs ; celle de mesures antérieures par LAGEOS a été discutée (Iorio et al. 2011).', 'The systematic error mostly comes from the gravity field of the Earth. It is estimated by the authors; that of earlier LAGEOS measurements was disputed (Iorio et al. 2011).'),
      PRINTED,
    ]),
  },
  iorio2011: {
    type: 'review',
    authors: 'L. Iorio, H. I. M. Lichtenegger, M. L. Ruggiero, C. Corda',
    year: 2011,
    title: 'Phenomenology of the Lense-Thirring effect in the Solar System',
    venue: 'Astrophysics and Space Science 331, 351',
    ...doi('10.1007/s10509-010-0489-5'),
    arxiv: '1009.3225',
    version: 'v2',
    license: ARXIV_ONLY,
    check: checked('partial', '2026-12-25', PREPRINT('v2'), [
      both('Pour les mesures LAGEOS de l’époque, l’incertitude totale est encore débattue : 20 à 30 % selon des évaluations prudentes, 10 à 15 % selon d’autres.', 'For the LAGEOS measurements of the time, the total uncertainty is still debated: 20 to 30 % by conservative evaluations, 10 to 15 % by others.'),
    ], [
      both('Seuls le résumé et l’introduction de la partie 2 ont été lus. Antérieur à LARES, lancé en 2012.', 'Only the abstract and the introduction of section 2 were read. Earlier than LARES, launched in 2012.'),
      PRINTED,
    ]),
  },
  lenseThirring1918: {
    type: 'article',
    authors: 'J. Lense, H. Thirring',
    year: 1918,
    title: 'Über den Einfluss der Eigenrotation der Zentralkörper auf die Bewegung der Planeten und Monde nach der Einsteinschen Gravitationstheorie',
    venue: 'Physikalische Zeitschrift 19, 156',
    url: 'https://arxiv.org/abs/1105.3456',
    check: indirect(['everitt2011', 'iorio2011', 'ciufolini2019'], [
      both('Premier calcul de l’entraînement du plan d’une orbite autour d’un corps qui tourne, d’après Everitt et al. (2011).', 'First computation of the dragging of the plane of an orbit around a rotating body, according to Everitt et al. (2011).'),
    ], [
      both('L’article lui-même n’a pas été consulté. Le lien mène au document qui le cite.', 'The paper itself was not consulted. The link leads to the document that cites it.'),
    ]),
  },
  visser2007: {
    type: 'review',
    authors: 'M. Visser',
    year: 2007,
    title: 'The Kerr spacetime: a brief introduction',
    venue: 'arXiv',
    ...arxiv('0706.0622'),
    version: 'v3',
    license: ASSUMED,
    check: checked('partial', DAY, PREPRINT('v3'), [
      both('Coordonnées cartésiennes de Kerr-Schild, régulières à l’horizon et sur l’axe : elles servent aux calculs de contrôle.', 'Cartesian Kerr–Schild coordinates, regular at the horizon and on the axis: they serve the checking computations.'),
    ], [both('Seules les parties sur ces coordonnées ont été lues.', 'Only the parts on these coordinates were read.')]),
  },
  shakura1973: {
    type: 'article',
    authors: 'N. I. Shakura, R. A. Sunyaev',
    year: 1973,
    title: 'Black holes in binary systems. Observational appearance',
    venue: 'A&A 24, 337',
    url: 'https://ui.adsabs.harvard.edu/abs/1973A%26A....24..337S/abstract',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Équation 2.6, énergie rayonnée par chaque face : (3/8π) GMṀ/R³ [1 − √(R₀/R)], avec un maximum en R = 1,36 R₀.', 'Equation 2.6, energy radiated by each face: (3/8π) GMṀ/R³ [1 − √(R₀/R)], with a maximum at R = 1.36 R₀.'),
      both('Couple négligé sur la dernière orbite stable ; efficacité α du transport, laissée libre.', 'Torque neglected on the last stable orbit; efficiency α of the transport, left free.'),
    ], [
      both('Les auteurs renvoient eux-mêmes à Novikov et Thorne pour une théorie relativiste.', 'The authors themselves refer to Novikov and Thorne for a relativistic theory.'),
    ]),
  },
  pageThorne1974: {
    type: 'article',
    authors: 'D. N. Page, K. S. Thorne',
    year: 1974,
    date: '1974-07-15',
    title: 'Disk-accretion onto a black hole. I. Time-averaged structure of accretion disk',
    venue: 'ApJ 191, 499',
    url: 'https://ui.adsabs.harvard.edu/abs/1974ApJ...191..499P/abstract',
    owner: '© 1974. The American Astronomical Society. All rights reserved.',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Équations 11b, 12 et 15n : énergie rayonnée par chaque face d’un disque mince, relativité générale comprise.', 'Equations 11b, 12 and 15n: energy radiated by each face of a thin disk, general relativity included.'),
      both('Sans rotation, l’équation 15n donne un coefficient √3/2 devant le logarithme. L’intégrale de l’équation 12, refaite ici, donne la même valeur.', 'Without rotation, equation 15n gives a coefficient √3/2 before the logarithm. The integral of equation 12, computed again here, gives the same value.'),
    ], [
      both('Les auteurs jugent eux-mêmes peu raisonnable de négliger la lumière que le disque se renvoie.', 'The authors themselves call it not very reasonable to neglect the light the disk sends back to itself.'),
      both('AETHER ne calcule pas encore son disque ainsi : ce modèle ne sert qu’à mesurer l’écart.', 'AETHER does not compute its disk this way yet: this model only serves to measure the gap.'),
    ]),
  },
  abramowicz2013: {
    type: 'review',
    authors: 'M. A. Abramowicz, P. C. Fragile',
    year: 2013,
    date: '2013-01-21',
    title: 'Foundations of black hole accretion disk theory',
    venue: 'Living Reviews in Relativity',
    ...arxiv('1104.5499'),
    version: 'v3',
    check: checked('verified', DAY, PREPRINT('v3'), [
      both('Le disque mince cesse de convenir vers 0,3 fois la limite d’Eddington, quand l’advection compte (partie 6).', 'The thin disk stops being suitable near 0.3 times the Eddington limit, when advection matters (section 6).'),
      both('Contraintes attribuées à la turbulence, sans doute d’origine magnétique ; écoulements dominés par l’advection.', 'Stresses attributed to turbulence, probably of magnetic origin; advection-dominated flows.'),
      both('Limite d’Eddington : 1,2 × 10³⁸ erg/s par masse solaire (valeur arrondie de l’article).', 'Eddington limit: 1.2 × 10³⁸ erg/s per solar mass (rounded in the article).'),
    ], [
      both('La borne basse de 1 % utilisée ici n’y est pas énoncée comme limite du disque mince.', 'The lower bound of 1 % used here is not stated there as a limit of the thin disk.'),
      both('La date est celle de la version 3 de la prépublication.', 'The date is that of version 3 of the preprint.'),
    ]),
  },
  hawking1975: {
    type: 'article',
    authors: 'S. W. Hawking',
    year: 1975,
    title: 'Particle creation by black holes',
    venue: 'Commun. Math. Phys. 43, 199',
    ...doi('10.1007/BF02345020'),
    check: indirect(['page2004'], [
      both('La relation T = κ/2π, lue dans Page 2004, qui l’attribue à Hawking.', 'The relation T = κ/2π, read in Page 2004, who attributes it to Hawking.'),
    ], [
      both('Ouverture tentée le 22 décembre 2026 : le site qui l’héberge refuse les lectures automatiques. Une personne peut l’ouvrir.', 'Opening attempted on 22 December 2026: the site that hosts it refuses automated reading. A person can open it.'),
    ]),
  },
  page2004: {
    type: 'review',
    authors: 'D. N. Page',
    year: 2004,
    date: '2004-12-31',
    title: 'Hawking radiation and black hole thermodynamics',
    venue: 'New Journal of Physics, Focus Issue on Relativity',
    ...arxiv('hep-th/0409024'),
    version: 'v3',
    check: checked('verified', DAY, PREPRINT('v3'), [
      both('Température proportionnelle à la gravité de surface, T = κ/2π en unités naturelles, et sa découverte par Hawking.', 'Temperature proportional to surface gravity, T = κ/2π in natural units, and its discovery by Hawking.'),
    ], [both('La date est celle de la version 3 de la prépublication.', 'The date is that of version 3 of the preprint.')]),
  },
  luminet1979: {
    type: 'article',
    authors: 'J.-P. Luminet',
    year: 1979,
    title: 'Image of a spherical black hole with thin accretion disk',
    venue: 'A&A 75, 228',
    url: 'https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L/abstract',
    check: checked('verified', DAY, both('Article numérisé, NASA Astrophysics Data System', 'Scanned paper, NASA Astrophysics Data System'), [
      both('Paramètre d’impact critique 3√3 M ; déviation proche de 4M/P loin du trou noir.', 'Critical impact parameter 3√3 M; bending close to 4M/P far from the black hole.'),
      both('Équation 19, décalage d’un gaz en orbite ; éclat total variant comme sa puissance quatrième.', 'Equation 19, shift of orbiting gas; total brightness varying as its fourth power.'),
      both('Disque relativiste de Page et Thorne : éclat maximal vers r = 9,55 M.', 'Relativistic disk of Page and Thorne: brightest near r = 9.55 M.'),
    ], [
      both('L’équation 15 imprime un coefficient √3/3. Les valeurs numériques de l’article, 9,55 et 1,146 × 10⁻⁴, ne se retrouvent qu’avec √3/2, qui est aussi celui de Page et Thorne 1974.', 'Equation 15 prints a coefficient √3/3. The numerical values of the paper, 9.55 and 1.146 × 10⁻⁴, are only recovered with √3/2, which is also that of Page and Thorne 1974.'),
    ]),
  },
  ballesteros2012: {
    type: 'article',
    authors: 'F. J. Ballesteros',
    year: 2012,
    title: 'New insights into black bodies',
    venue: 'EPL 97, 34008',
    ...doi('10.1209/0295-5075/97/34008'),
    arxiv: '1201.1809',
    check: checked('verified', DAY, PREPRINT('v2'), [both('Équation 14, température d’après l’indice B−V : les quatre coefficients.', 'Equation 14, temperature from the B−V index: the four coefficients.')], [PRINTED]),
  },
  wyman2013: {
    type: 'article',
    authors: 'C. Wyman, P.-P. Sloan, P. Shirley',
    year: 2013,
    title: 'Simple analytic approximations to the CIE XYZ color matching functions',
    venue: 'Journal of Computer Graphics Techniques 2(2)',
    url: 'https://jcgt.org/published/0002/02/01/',
    license: { name: same('CC BY-ND 3.0'), covers: both('Pour l’article, d’après sa dernière page.', 'For the paper, according to its last page.') },
    check: checked('verified', DAY, both('Article complet, site de la revue', 'Full paper, journal website'), [
      both('Tableau 1 : les sept amplitudes et les sept longueurs d’onde centrales, identiques à celles utilisées.', 'Table 1: the seven amplitudes and the seven centre wavelengths, identical to those used.'),
      both('Les quatorze largeurs y sont données par leur inverse ; celles utilisées en sont les inverses, arrondis au dixième de nanomètre.', 'The fourteen widths are given there by their inverse; those used are the inverses, rounded to a tenth of a nanometre.'),
      both('Écart maximal avec la table CIE 1931, de 380 à 780 nm : 0,024 mesuré ici, 0,022 d’après l’article.', 'Largest deviation from the CIE 1931 table, from 380 to 780 nm: 0.024 measured here, 0.022 according to the paper.'),
    ]),
  },
  cie1931: {
    type: 'dataset',
    authors: 'Colour Developers',
    title: 'CIE 1931 2° standard observer, colour matching functions, 1 nm table',
    venue: 'colour-science/colour',
    url: 'https://github.com/colour-science/colour',
    license: { name: same('BSD 3-Clause'), covers: both('Pour la bibliothèque qui contient la table, d’après son fichier LICENSE. Celle de la publication de la CIE n’a pas été relevée.', 'For the library that holds the table, according to its LICENSE file. That of the CIE publication was not read.') },
    owner: 'Copyright 2013 Colour Developers',
    check: checked('verified', DAY, both('Fichier colour/colorimetry/datasets/cmfs.py, branche develop', 'File colour/colorimetry/datasets/cmfs.py, develop branch'), [
      both('Table de 360 à 830 nm, qui sert à contrôler l’ajustement de Wyman et al.', 'Table from 360 to 830 nm, used to check the fit of Wyman et al.'),
    ], [both('Copie faite par une bibliothèque libre : la publication d’origine de la CIE n’a pas été ouverte.', 'Copy made by an open-source library: the original CIE publication was not opened.')]),
  },
  james2015: {
    type: 'article',
    authors: 'O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne',
    year: 2015,
    title: 'Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar',
    venue: 'Class. Quantum Grav. 32, 065001',
    ...doi('10.1088/0264-9381/32/6/065001'),
    arxiv: '1502.03808',
    check: checked('verified', DAY, PREPRINT('v2'), [
      both('Ombre aplatie d’un côté par la rotation ; décalages Doppler volontairement omis dans le film.', 'Shadow flattened on one side by rotation; Doppler shifts deliberately left out of the film.'),
    ], [PRINTED]),
  },
  prsa2016: {
    type: 'standard',
    authors: 'A. Prša et al.',
    year: 2016,
    title: 'Nominal values for selected solar and planetary quantities: IAU 2015 Resolution B3',
    venue: 'AJ 152, 41',
    ...arxiv('1605.09788'),
    check: checked('verified', DAY, PREPRINT('v1'), [
      both('Valeurs nominales du Soleil (GM, rayon, luminosité, température), de la Terre et de Jupiter (GM, rayon équatorial).', 'Nominal values for the Sun (GM, radius, luminosity, temperature), Earth and Jupiter (GM, equatorial radius).'),
      both('Unité astronomique : 149 597 870 700 m.', 'Astronomical unit: 149,597,870,700 m.'),
    ], [PRINTED]),
  },
  gravity2018: {
    type: 'article',
    authors: 'GRAVITY Collaboration',
    year: 2018,
    title: 'Detection of the gravitational redshift in the orbit of the star S2 near the Galactic centre massive black hole',
    venue: 'A&A 615, L15',
    ...doi('10.1051/0004-6361/201833718'),
    arxiv: '1807.09409',
    check: checked('verified', DAY, PREPRINT('v1'), [
      both('Détection de la somme du décalage gravitationnel et de l’effet Doppler transverse.', 'Detection of the sum of the gravitational redshift and of the transverse Doppler effect.'),
    ], [PRINTED]),
  },
  eht2019: {
    type: 'article',
    authors: 'Event Horizon Telescope Collaboration',
    year: 2019,
    title: 'First M87 Event Horizon Telescope results. I. The shadow of the supermassive black hole',
    venue: 'ApJL 875, L1',
    ...doi('10.3847/2041-8213/ab0ec7'),
    arxiv: '1906.11238',
    check: checked('verified', DAY, both('Article complet', 'Full paper'), [
      both('Anneau de 42 ± 3 µas, masse de (6,5 ± 0,7) × 10⁹ masses solaires, distance de 16,8 ± 0,8 Mpc, observation à 1,3 mm.', 'Ring of 42 ± 3 µas, mass of (6.5 ± 0.7) × 10⁹ solar masses, distance of 16.8 ± 0.8 Mpc, observation at 1.3 mm.'),
    ]),
  },
  nasa2019: {
    type: 'page',
    authors: 'NASA Goddard Space Flight Center, J. Schnittman',
    year: 2019,
    date: '2019-09-25',
    title: 'Black hole accretion disk visualization',
    venue: 'NASA SVS 13326',
    url: 'https://svs.gsfc.nasa.gov/13326/',
    check: checked('verified', DAY, PAGE, [
      both('L’anneau de photons : plusieurs anneaux de plus en plus fins, faits de lumière qui a contourné le trou noir deux ou trois fois, ou plus.', 'The photon ring: several rings, thinner and thinner, made of light that circled the black hole two or three times, or more.'),
      both('Le côté du disque qui s’approche paraît plus clair. L’image ne dépend pas de la masse.', 'The side of the disk that approaches looks brighter. The image does not depend on the mass.'),
    ], [both('La page dit l’ombre « environ deux fois » plus grande que l’horizon ; la valeur calculée vue de loin est 2,6.', 'The page calls the shadow “roughly twice” the size of the horizon; the value computed from afar is 2.6.')]),
  },
  millerjones2021: {
    type: 'article',
    authors: 'J. C. A. Miller-Jones et al.',
    year: 2021,
    title: 'Cygnus X-1 contains a 21-solar mass black hole. Implications for massive star winds',
    venue: 'Science 371, 1046',
    ...doi('10.1126/science.abb3363'),
    arxiv: '2102.09091',
    check: checked('verified', DAY, PREPRINT('v1'), [
      both('Masse de 21,2 ± 2,2 masses solaires ; rotation estimée proche du maximum, a* > 0,9985.', 'Mass of 21.2 ± 2.2 solar masses; spin estimated close to the maximum, a* > 0.9985.'),
    ], [PRINTED]),
  },
  gravity2022: {
    type: 'article',
    authors: 'GRAVITY Collaboration',
    year: 2022,
    title: 'Mass distribution in the Galactic Center based on interferometric astrometry of multiple stellar orbits',
    venue: 'A&A 657, L12',
    ...doi('10.1051/0004-6361/202142465'),
    arxiv: '2112.07478',
    check: checked('verified', DAY, PREPRINT('v1'), [both('Masse centrale de 4,30 × 10⁶ masses solaires (4,297 ± 0,012).', 'Central mass of 4.30 × 10⁶ solar masses (4.297 ± 0.012).')], [PRINTED]),
  },
  eht2022: {
    type: 'article',
    authors: 'Event Horizon Telescope Collaboration',
    year: 2022,
    title: 'First Sagittarius A* Event Horizon Telescope results. I. The shadow of the supermassive black hole in the center of the Milky Way',
    venue: 'ApJL 930, L12',
    ...doi('10.3847/2041-8213/ac6674'),
    arxiv: '2311.08680',
    check: checked('verified', DAY, PREPRINT('v2'), [
      both('Anneau de 51,8 ± 2,3 µas ; diamètre de l’ombre estimé à 48,7 ± 7,0 µas.', 'Ring of 51.8 ± 2.3 µas; diameter of the shadow estimated at 48.7 ± 7.0 µas.'),
    ], [PRINTED]),
  },
  bipm2019: {
    type: 'standard',
    authors: 'BIPM',
    year: 2019,
    title: 'The International System of Units (SI Brochure), 9th edition',
    venue: 'Bureau international des poids et mesures',
    ...doi('10.59161/AUEZ1291'),
    version: '9',
    license: { name: same('CC BY 4.0'), covers: both('Pour la brochure, d’après sa mention de droits.', 'For the brochure, according to its copyright statement.') },
    check: checked('verified', DAY, both('Brochure du SI, fichier PDF', 'SI Brochure, PDF file'), [
      both('Vitesse de la lumière, définitions du SI, table des unités hors SI (unité astronomique, minute, heure, jour, degré).', 'Speed of light, SI definitions, table of non-SI units (astronomical unit, minute, hour, day, degree).'),
    ]),
  },
  codata2022: {
    type: 'standard',
    authors: 'P. J. Mohr, D. B. Newell, B. N. Taylor, E. Tiesinga',
    year: 2025,
    title: 'CODATA recommended values of the fundamental physical constants: 2022',
    venue: 'Rev. Mod. Phys. 97, 025002',
    ...arxiv('2409.03787'),
    version: '2022',
    check: checked('verified', DAY, PREPRINT('v1'), [
      both('G, σ, σ_T, m_p et la constante de Wien, chiffre par chiffre.', 'G, σ, σ_T, m_p and the Wien constant, digit by digit.'),
    ], [PRINTED]),
  },
  iauMeasuring: {
    type: 'page',
    authors: 'International Astronomical Union',
    title: 'Measuring the Universe: the IAU and astronomical units',
    venue: 'IAU',
    url: 'https://iauarchive.eso.org/public/themes/measuring/',
    check: indirect(['bipm2019', 'prsa2016'], [
      both('L’unité astronomique, retrouvée dans la brochure du SI et dans Prša 2016.', 'The astronomical unit, found in the SI Brochure and in Prša 2016.'),
    ], [
      both('Ouverture tentée le 22 décembre 2026 : page introuvable sur iau.org, en panne sur son archive.', 'Opening attempted on 22 December 2026: page not found on iau.org, out of order on its archive.'),
      both('La définition de l’année-lumière par l’année julienne n’a pas été lue dans un document ouvert.', 'The definition of the light-year by the Julian year was not read in an opened document.'),
    ]),
  },
  mamajek2015: {
    type: 'standard',
    authors: 'E. E. Mamajek et al.',
    year: 2015,
    title: 'IAU 2015 Resolution B2 on recommended zero points for the bolometric magnitude scales',
    venue: 'IAU',
    ...arxiv('1510.06262'),
    check: checked('verified', DAY, PREPRINT('v2'), [both('Valeur du parsec et points zéro des magnitudes.', 'Value of the parsec and zero points of magnitudes.')]),
  },
  nasaMoon: {
    type: 'page',
    authors: 'NASA, D. R. Williams',
    title: 'Moon fact sheet',
    venue: 'NASA Space Science Data Coordinated Archive',
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
    check: checked('verified', DAY, PAGE, [both('Rayon moyen de 1737,4 km, demi-grand axe de 0,3844 × 10⁶ km, révolution de 27,3217 jours.', 'Mean radius of 1737.4 km, semi-major axis of 0.3844 × 10⁶ km, revolution of 27.3217 days.')]),
  },
  nasaNeptune: {
    type: 'page',
    authors: 'NASA, D. R. Williams',
    title: 'Neptune fact sheet',
    venue: 'NASA Space Science Data Coordinated Archive',
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html',
    check: checked('verified', DAY, PAGE, [both('Demi-grand axe de 30,069 ua.', 'Semi-major axis of 30.069 au.')]),
  },
  nasaStation: {
    type: 'page',
    authors: 'NASA Johnson Space Center',
    title: 'Space Station orbit tutorial',
    venue: 'NASA',
    url: 'https://eol.jsc.nasa.gov/Tools/orbitTutorial.htm',
    check: checked('verified', DAY, PAGE, [both('Une orbite dure de 90 à 93 minutes ; 92 est utilisé ici.', 'One orbit takes 90 to 93 minutes; 92 is used here.')]),
  },
  nasaSun: {
    type: 'page',
    authors: 'NASA',
    title: 'Sun: facts',
    venue: 'NASA Science',
    url: 'https://science.nasa.gov/sun/facts',
    check: checked('verified', DAY, PAGE, [both('Cœur du Soleil à environ 15 millions de degrés.', 'Core of the Sun at about 15 million degrees.')]),
  },
  nasaProxima: {
    type: 'page',
    authors: 'NASA',
    title: 'Our nearest celestial neighbor',
    venue: 'NASA Science',
    url: 'https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system',
    check: checked('verified', DAY, PAGE, [both('Proxima du Centaure à 4,25 années-lumière.', 'Proxima Centauri at 4.25 light-years.')]),
  },
  nasaAnatomy: {
    type: 'page',
    authors: 'NASA',
    title: 'Black hole anatomy',
    venue: 'NASA Science',
    url: 'https://science.nasa.gov/universe/black-holes/anatomy',
    check: checked('verified', DAY, PAGE, [both('La singularité : un point de densité infinie prévu par la relativité générale.', 'The singularity: a point of infinite density predicted by general relativity.')]),
  },
  esaGalaxy: {
    type: 'page',
    authors: 'ESA',
    title: 'Guide to our Galaxy',
    venue: 'ESA, Gaia',
    url: 'https://www.esa.int/Science_Exploration/Space_Science/Gaia/Guide_to_our_galaxy',
    check: checked('verified', DAY, PAGE, [both('Rayon du disque d’étoiles : environ 50 000 années-lumière.', 'Radius of the stellar disc: about 50,000 light-years.')]),
  },
  fixsen2009: {
    type: 'article',
    authors: 'D. J. Fixsen',
    year: 2009,
    title: 'The temperature of the cosmic microwave background',
    venue: 'ApJ 707, 916',
    ...doi('10.1088/0004-637X/707/2/916'),
    arxiv: '0911.1955',
    check: checked('verified', DAY, PREPRINT('v2'), [both('Température de 2,72548 ± 0,00057 K.', 'Temperature of 2.72548 ± 0.00057 K.')], [PRINTED]),
  },
  gralla2019: {
    type: 'article',
    authors: 'S. E. Gralla, D. E. Holz, R. M. Wald',
    year: 2019,
    title: 'Black hole shadows, photon rings, and lensing rings',
    venue: 'Phys. Rev. D 100, 024018',
    ...doi('10.1103/PhysRevD.100.024018'),
    arxiv: '1906.00873',
    check: checked('verified', DAY, PREPRINT('v2'), [
      both('Intervalles de l’anneau de lentille (5,02 à 6,17 M) et de l’anneau de photons (5,19 à 5,23 M), vus de face.', 'Ranges of the lensing ring (5.02 to 6.17 M) and of the photon ring (5.19 to 5.23 M), seen face-on.'),
      both('Une zone sombre plus petite que la courbe critique si le gaz émet jusqu’à l’horizon.', 'A dark area smaller than the critical curve if the gas emits down to the horizon.'),
    ], [PRINTED]),
  },
  ashby2003: {
    type: 'review',
    authors: 'N. Ashby',
    year: 2003,
    title: 'Relativity in the Global Positioning System',
    venue: 'Living Rev. Relativ. 6, 1',
    ...doi('10.12942/lrr-2003-1'),
    owner: '© The Author(s) 2003',
    check: checked('verified', DAY, both('Article complet, PubMed Central, PMC5253894', 'Full paper, PubMed Central, PMC5253894'), [
      both('Avance prévue de 446,5 × 10⁻¹², mesurée à 442,5 × 10⁻¹² sur le satellite NTS-2 : 38 microsecondes par jour.', 'Predicted gain of 446.5 × 10⁻¹², measured at 442.5 × 10⁻¹² on the satellite NTS-2: 38 microseconds a day.'),
      both('Sans ces corrections, le système ne fonctionnerait pas.', 'Without these corrections, the system would not work.'),
    ], [both('Les « kilomètres par jour » viennent d’un calcul : 38 microsecondes multipliées par la vitesse de la lumière.', 'The “kilometres a day” come from a computation: 38 microseconds times the speed of light.')]),
  },
  narayan1994: {
    type: 'article',
    authors: 'R. Narayan, I. Yi',
    year: 1994,
    title: 'Advection-dominated accretion: a self-similar solution',
    venue: 'ApJ 428, L13',
    ...doi('10.1086/187381'),
    arxiv: 'astro-ph/9403052',
    check: checked('partial', DAY, PREPRINT('v1'), [
      both('Écoulements où l’énergie est emportée par le gaz au lieu d’être rayonnée.', 'Flows where energy is carried by the gas instead of being radiated.'),
    ], [
      both('L’interruption du disque mince à distance du trou noir, à faible débit, n’y a pas été trouvée.', 'The interruption of the thin disk away from the black hole, at low accretion rate, was not found in it.'),
      PRINTED,
    ]),
  },
  beloborodov2002: {
    type: 'article',
    authors: 'A. M. Beloborodov',
    year: 2002,
    title: 'Gravitational bending of light near compact objects',
    venue: 'ApJ 566, L85',
    ...doi('10.1086/339511'),
    arxiv: 'astro-ph/0201117',
    check: checked('verified', DAY, PREPRINT('v1'), [both('La relation 1 − cos α = (1 − cos ψ)(1 − r_s/R).', 'The relation 1 − cos α = (1 − cos ψ)(1 − r_s/R).')], [PRINTED]),
  },
  hyg: {
    type: 'catalogue',
    authors: 'D. Nash (astronexus)',
    title: 'HYG Database: Hipparcos, Yale Bright Star and Gliese catalogues',
    venue: 'astronexus',
    url: 'https://codeberg.org/astronexus/hyg',
    version: '4.1',
    license: { name: same('CC BY-SA 4.0'), covers: both('Pour le catalogue, d’après le fichier hyg/README.md de son ancien dépôt.', 'For the catalogue, according to the file hyg/README.md of its former repository.') },
    check: checked('verified', DAY, both('Fichier hygdata_v41.csv, depuis l’ancien dépôt GitHub de l’auteur', 'File hygdata_v41.csv, from the author’s former GitHub repository'), [
      both('41 487 étoiles jusqu’à la magnitude 8, dont 112 sans indice de couleur. Le fichier livré se régénère à l’identique.', '41,487 stars down to magnitude 8, 112 of them without a colour index. The shipped file is rebuilt identically.'),
    ], [
      both('Le dépôt actuel de l’auteur, sur Codeberg, a refusé la lecture (trop de demandes). La licence est lue dans le fichier hyg/README.md de l’ancien dépôt.', 'The author’s current repository, on Codeberg, refused reading (too many requests). The licence was read in the file hyg/README.md of the former one.'),
    ]),
  },
} as const satisfies Record<string, SourceRecord>;

export type SourceId = keyof typeof LIST;
export const SOURCE_IDS = Object.keys(LIST) as SourceId[];
/** `recheck` and `superseded` say nothing of the reading: such a source was opened, or it would be `indirect`. */
const ACCESS: Record<SourceStatus, Source['access']> = { verified: 'opened', partial: 'opened', recheck: 'opened', superseded: 'opened', excerpts: 'excerpt', indirect: 'unconsulted', unread: 'unconsulted' };

export const SOURCES = Object.fromEntries(
  Object.entries(LIST as Record<string, SourceRecord>).map(([id, s]) => [id, { ...s, ...(!s.license && s.arxiv && PREPRINT_LICENSES[s.arxiv] && { license: PREPRINT_LICENSES[s.arxiv] }), access: ACCESS[s.check.status] }]),
) as Readonly<Record<SourceId, Source>>;
export type Evidence = 'observed' | 'calculated' | 'hypothesis' | 'artistic' | 'approximation';
