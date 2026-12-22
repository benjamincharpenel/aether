/**
 * What the application computes, what it simplifies and where it stops being right. One record per
 * model or approximation, for every module: a new module adds its own records here and nothing else
 * changes. The Model tab stays the short version; Open Knowledge and `docs/MODELS.md` read this.
 */
import type { SourceId } from '@/data/sources';
import type { Localized } from '@/i18n/types';
import { frenchSpacing } from '@/i18n/typography';
import type { FormulaId } from './formulas';

/** A test that backs a model: its file, and words of its title. Existence is checked by a test. */
export interface ModelTest {
  file: string;
  title: string;
}

/** An equation as text, for the search, the documents and the time the engine loads, and as TeX. */
export interface Equation {
  text: Localized<string>;
  tex: Localized<string>;
}

/**
 * What a model is, which is not how sure one of its statements is: that is `Evidence`. A theory is
 * not a mere hypothesis: it has assumptions, listed apart, and gives results, which are calculated.
 */
export type Nature = 'theory' | 'approximation' | 'observation' | 'artistic';

export interface ModelRecord {
  /** Module it belongs to; `common` when several can use it. */
  module: 'singularity' | 'common';
  nature: Nature;
  title: Localized<string>;
  /** The phenomenon it stands for. */
  represents: Localized<string>;
  /** `formulas` links to those of the Atlas. */
  equations: readonly Equation[];
  formulas: readonly FormulaId[];
  sources: readonly SourceId[];
  assumptions: readonly Localized<string>[];
  validity: readonly Localized<string>[];
  simplifications: readonly Localized<string>[];
  uncertainties: readonly Localized<string>[];
  absent: readonly Localized<string>[];
  artistic: readonly Localized<string>[];
  tests: readonly ModelTest[];
  testLimits: readonly Localized<string>[];
  since: string;
  changed: string;
}

const t = (fr: string, en: string): Localized<string> => ({ fr: frenchSpacing(fr), en });
/**
 * KaTeX breaks a line after an operator, but never inside \left and \right: a long bracket uses \biggl.
 * Written with a decimal point and in French words; `en` holds the words that differ.
 */
const eq = (text: string, tex: string, en: { text: string; tex: string } = { text, tex }): Equation => ({
  text: { fr: text.replace(/(\d)\.(\d)/g, '$1,$2'), en: en.text },
  tex: { fr: tex.replace(/(\d)\.(\d)/g, '$1{,}$2'), en: en.tex },
});
const EYE = t('L’accord à l’œil avec des images publiées n’est pas une vérification.', 'Looking like published images is not a verification.');

export const MODEL_IDS = ['lightPaths', 'farField', 'thinDisk', 'diskLayer', 'shifts', 'colours', 'clocks', 'guides', 'stars', 'milkyWay', 'figures', 'ambience'] as const;
export type ModelId = (typeof MODEL_IDS)[number];

export const MODELS: Readonly<Record<ModelId, ModelRecord>> = {
  lightPaths: {
    module: 'singularity', nature: 'theory',
    title: t('Trajets de la lumière', 'Paths of light'),
    represents: t('La déviation de la lumière, l’ombre et l’anneau de photons autour d’un trou noir sans rotation.', 'The bending of light, the shadow and the photon ring around a non-rotating black hole.'),
    equations: [
      eq('x″ = −(3/2) r_s h² x/|x|⁵, h = |x × x′|', String.raw`\mathbf{x}''=-\frac{3}{2}\,r_s\,h^2\,\frac{\mathbf{x}}{|\mathbf{x}|^5},\quad h=|\mathbf{x}\times\mathbf{x}'|`),
      eq('|x′|² = 1 + h²/r³ (r_s = 1)', String.raw`|\mathbf{x}'|^2=1+\frac{h^2}{r^3}\quad(r_s=1)`),
      eq('sin α = (3√3/2)(r_s/r)√(1 − r_s/r)', String.raw`\sin\alpha=\frac{3\sqrt{3}}{2}\,\frac{r_s}{r}\,\sqrt{1-\frac{r_s}{r}}`),
    ],
    formulas: ['geodesic', 'metric', 'shadowNear', 'shadowFar', 'photonSphere'],
    sources: ['schwarzschild1916', 'carroll1997', 'perlick2022', 'synge1966'],
    assumptions: [
      t('Trou noir sans rotation ni charge, dans le vide.', 'Black hole without rotation nor charge, in vacuum.'),
      t('Le disque et les étoiles ne courbent pas l’espace-temps.', 'The disk and the stars do not bend spacetime.'),
      t('Optique géométrique : la longueur d’onde est infime devant r_s.', 'Geometrical optics: the wavelength is tiny compared with r_s.'),
      t('Observateur immobile à la position de la caméra.', 'Observer at rest where the camera is.'),
    ],
    validity: [
      t('Partout hors de l’horizon pour la forme des rayons. Un rayon qui passe sous 1,5 r_s vers l’intérieur est arrêté : il ne ressort pas.', 'Everywhere outside the horizon for the shape of the rays. A ray going inwards below 1.5 r_s is stopped: it never comes back.'),
      t('r est la coordonnée de Schwarzschild, pas une distance mesurée à la règle.', 'r is the Schwarzschild coordinate, not a distance measured with a ruler.'),
    ],
    simplifications: [
      t('Runge-Kutta d’ordre 4, pas de 0,20 r à 0,08 r, 72 à 220 pas au plus.', 'Fourth-order Runge–Kutta, steps of 0.20 r to 0.08 r, at most 72 to 220 steps.'),
      t('Un rayon qui tourne encore au dernier pas est compté comme capturé.', 'A ray still circling at the last step is counted as captured.'),
      t('Simple précision sur la carte graphique.', 'Single precision on the graphics card.'),
    ],
    uncertainties: [t('Angle de sortie : au plus 4,6 × 10⁻³ rad d’écart avec la solution exacte en qualité Basse, pour des périapses de 1,6 à 10 r_s.', 'Exit angle: at most 4.6 × 10⁻³ rad away from the exact solution at Low quality, for periapses from 1.6 to 10 r_s.')],
    absent: [t('Rotation (métrique de Kerr).', 'Rotation (Kerr metric).'), t('Mouvement de la caméra : ni aberration, ni décalage propre.', 'Motion of the camera: neither aberration nor shift of its own.')],
    artistic: [],
    tests: [
      { file: 'tests/unit/geodesic.test.ts', title: 'separates captured from escaping rays at the critical impact parameter' },
      { file: 'tests/unit/physics.test.ts', title: 'has a shadow filling half the sky at the photon sphere' },
      { file: 'tests/e2e/scenarios.mjs', title: 'physics: the rendered shadow has the size predicted by general relativity' },
    ],
    testLimits: [t('Les tests portent sur le double TypeScript de l’intégrateur ; sur l’image, seule la taille de l’ombre est mesurée, à 12 et 23 r_s, à 3 % près.', 'Tests run on the TypeScript twin of the integrator; on the image, only the size of the shadow is measured, at 12 and 23 r_s, within 3 %.'), EYE],
    since: '0.1.0', changed: '0.1.0',
  },
  farField: {
    module: 'singularity', nature: 'approximation',
    title: t('Déviation au loin', 'Bending far away'),
    represents: t('La faible déviation des rayons loin du trou noir.', 'The slight bending of rays far from the black hole.'),
    equations: [
      eq('α ≈ 2 r_s/b', String.raw`\alpha\approx\frac{2\,r_s}{b}`),
      eq('α = 2 r_s/b + (15π/16)(r_s/b)² + …', String.raw`\alpha=\frac{2\,r_s}{b}+\frac{15\pi}{16}\left(\frac{r_s}{b}\right)^2+\dots`),
    ],
    formulas: ['deflection'],
    sources: ['perlick2022', 'luminet1979'],
    assumptions: [t('Champ faible : b très grand devant r_s.', 'Weak field: b much larger than r_s.')],
    validity: [
      t('Utilisé pour l’image hors d’une sphère d’au moins 20 r_s, où ne reste qu’une petite part de la déviation.', 'Used for the image outside a sphere of at least 20 r_s, where only a small part of the bending is left.'),
      t('Pour un rayon entier, la formule donne 15 % de moins que le calcul exact à b = 10 r_s (0,200 rad au lieu de 0,236), 1,5 % à 100 r_s.', 'For a whole ray, the formula gives 15 % less than the exact computation at b = 10 r_s (0.200 rad instead of 0.236), 1.5 % at 100 r_s.'),
    ],
    simplifications: [t('Premier ordre seulement.', 'First order only.')],
    uncertainties: [],
    absent: [],
    artistic: [],
    tests: [
      { file: 'tests/unit/geodesic.test.ts', title: 'tends to 2 r_s / b, with the known second-order term, in the weak field' },
      { file: 'tests/unit/geodesic.test.ts', title: 'is continuous across the bounding sphere to less than one 1080p pixel (45 degree field)' },
      { file: 'tests/unit/integrity.test.ts', title: 'states how far first-order bending is from the exact one' },
    ],
    testLimits: [],
    since: '0.1.0', changed: '0.2.3',
  },
  thinDisk: {
    module: 'singularity', nature: 'theory',
    title: t('Température du disque mince', 'Temperature of the thin disk'),
    represents: t('La chaleur du gaz qui s’approche du trou noir, et la couleur où il brille le plus.', 'The heat of the gas nearing the black hole, and the colour where it shines most.'),
    equations: [
      eq('T = [3GMṀ/(8πσr³) · (1 − √(r_in/r))]^(1/4)', String.raw`T=\left[\frac{3GM\dot{M}}{8\pi\sigma r^3}\left(1-\sqrt{\frac{r_\mathrm{in}}{r}}\right)\right]^{1/4}`),
      eq('Ṁ = λ L_Edd/(η c²), η = 1 − √(8/9)', String.raw`\dot{M}=\frac{\lambda\,L_\mathrm{Edd}}{\eta\,c^2},\quad\eta=1-\sqrt{\frac{8}{9}}`),
      eq('maximum : r = (49/36) r_in', String.raw`\text{maximum : }r=\frac{49}{36}\,r_\mathrm{in}`, { text: 'maximum: r = (49/36) r_in', tex: String.raw`\text{maximum: }r=\frac{49}{36}\,r_\mathrm{in}` }),
    ],
    formulas: ['diskTemperature', 'eddington', 'efficiency', 'wien', 'stefan'],
    sources: ['shakura1973', 'abramowicz2013', 'bardeen1972', 'pageThorne1974', 'luminet1979'],
    assumptions: [
      t('Disque mince, opaque et stationnaire, sans couple au bord interne.', 'Thin, opaque, steady disk, without torque at the inner edge.'),
      t('Chaque anneau rayonne comme un corps noir.', 'Each ring radiates like a blackbody.'),
      t('Hydrogène ionisé pour la limite d’Eddington.', 'Ionised hydrogen for the Eddington limit.'),
    ],
    validity: [t('De 1 à 30 % environ de la limite d’Eddington. La borne haute est appuyée par une source ouverte ; la borne basse est un usage courant, sans source vérifiée ici.', 'From about 1 to 30 % of the Eddington limit. The upper bound rests on an opened source; the lower one is common usage, without a source checked here.')],
    simplifications: [
      t('Profil newtonien, sans correction relativiste de structure. Bord interne à 3 r_s et débit égal : la solution relativiste de Page et Thorne culmine à 4,8 r_s au lieu de 4,1, avec une température maximale 19 % plus basse. Celle affichée est donc 23 % trop haute. L’écart tombe à 8 % pour un bord à 4 r_s et à 1 % à 9 r_s.', 'Newtonian profile, without relativistic corrections of the structure. With the inner edge at 3 r_s and the same accretion rate, the relativistic solution of Page and Thorne peaks at 4.8 r_s instead of 4.1, with a peak temperature 19 % lower. The one displayed is thus 23 % too high. The gap falls to 8 % for an edge at 4 r_s and to 1 % at 9 r_s.'),
      t('Le débit est déduit d’un rendement relativiste fixe de 5,7 %, alors que ce profil newtonien rayonne r_s/(4 r_in) de l’énergie de masse, soit 8,3 % à 3 r_s. La puissance de ce disque dépasse donc de 46 % celle demandée.', 'The accretion rate comes from a fixed relativistic efficiency of 5.7 %, while this Newtonian profile radiates r_s/(4 r_in) of the rest-mass energy, 8.3 % at 3 r_s. This disk is thus 46 % more powerful than asked.'),
    ],
    uncertainties: [t('La température affichée est celle du modèle, pas une mesure. Elle situe un domaine (rayons X, ultraviolet, visible).', 'The temperature displayed is that of the model, not a measurement. It tells a range (X-rays, ultraviolet, visible).')],
    absent: [
      t('Durcissement du spectre par l’atmosphère du disque, couronne, vents, champs magnétiques.', 'Hardening of the spectrum by the atmosphere of the disk, corona, winds, magnetic fields.'),
      t('Écoulements chauds à faible débit, comme celui de Sagittarius A*.', 'Hot flows at low accretion rates, such as that of Sagittarius A*.'),
    ],
    artistic: [t('La température utilisée pour la teinte à l’écran est un réglage visuel, distinct de celle-ci.', 'The temperature used for the hue on screen is a visual setting, distinct from this one.')],
    tests: [
      { file: 'tests/unit/physics.test.ts', title: 'peaks at 49/36 of the inner radius with the 0.488 factor' },
      { file: 'tests/unit/physics.test.ts', title: 'has 5.7 % efficiency and a 1.26e31 W Eddington luminosity per solar mass' },
      { file: 'tests/unit/integrity.test.ts', title: 'documents the energy budget of the Newtonian disk' },
      { file: 'tests/unit/integrity.test.ts', title: 'says how far the Newtonian disk is from the relativistic one' },
    ],
    testLimits: [t('Les tests vérifient que les formules sont bien calculées, pas qu’un disque réel les suit.', 'Tests check that the formulas are computed properly, not that a real disk follows them.')],
    since: '0.1.0', changed: '0.2.3',
  },
  diskLayer: {
    module: 'singularity', nature: 'approximation',
    title: t('Matière du disque', 'Matter of the disk'),
    represents: t('L’épaisseur, l’opacité et le mouvement du gaz.', 'The thickness, the opacity and the motion of the gas.'),
    equations: [
      eq('H/r = 0.014', String.raw`\frac{H}{r}=0.014`),
      eq('ω = √(1/2r³) (r_s = c = 1)', String.raw`\omega=\sqrt{\frac{1}{2r^3}}\quad(r_s=c=1)`),
      eq('β = 1/√(2(r − 1))', String.raw`\beta=\frac{1}{\sqrt{2(r-1)}}`),
    ],
    formulas: ['orbitalSpeed', 'period', 'isco'],
    sources: ['bardeen1972', 'carroll1997', 'shakura1973'],
    assumptions: [t('Orbites circulaires, dans un seul plan, jusqu’au bord interne.', 'Circular orbits, in a single plane, down to the inner edge.')],
    validity: [t('Bord interne à 3 r_s ou plus : plus près, les orbites circulaires sont instables.', 'Inner edge at 3 r_s or more: closer in, circular orbits are unstable.')],
    simplifications: [
      t('Couche gaussienne d’épaisseur proportionnelle au rayon, d’opacité réglable, sans transfert radiatif.', 'Gaussian layer of thickness proportional to the radius, of adjustable opacity, without radiative transfer.'),
      t('Le retard de la lumière est ignoré : tout le disque est montré au même instant.', 'The delay of light is ignored: the whole disk is shown at one instant.'),
      t('La texture est renouvelée par fondu, pour ne pas s’enrouler sans fin.', 'The texture is renewed by cross-fading, so that it does not wind up forever.'),
    ],
    uncertainties: [],
    absent: [t('Matière en chute sous la dernière orbite stable, jets, champs magnétiques.', 'Matter falling below the last stable orbit, jets, magnetic fields.')],
    artistic: [t('Filaments, contraste, bord extérieur et luminosité absolue.', 'Filaments, contrast, outer edge and absolute brightness.')],
    tests: [
      { file: 'tests/unit/physics.test.ts', title: 'puts ISCO matter at half the speed of light' },
      { file: 'tests/unit/physics.test.ts', title: 'matches Kepler for the coordinate period' },
    ],
    testLimits: [t('Aucun test ne compare la texture à un gaz réel : c’est un choix visuel.', 'No test compares the texture with real gas: it is a visual choice.')],
    since: '0.1.0', changed: '0.1.0',
  },
  shifts: {
    module: 'singularity', nature: 'theory',
    title: t('Décalages de la lumière', 'Shifts of light'),
    represents: t('Le côté du disque qui paraît plus clair, et le rougissement près du trou noir.', 'The side of the disk that looks brighter, and the reddening near the black hole.'),
    equations: [
      eq('g = √(1 − r_s/r)/√(1 − r_s/r_obs) · √(1 − β²)/(1 − ωL)', String.raw`g=\frac{\sqrt{1-\frac{r_s}{r}}}{\sqrt{1-\frac{r_s}{r_\mathrm{obs}}}}\cdot\frac{\sqrt{1-\beta^2}}{1-\omega L}`),
      eq('I ∝ g⁴, T_obs = g T', String.raw`I\propto g^4,\quad T_\mathrm{obs}=g\,T`),
    ],
    formulas: ['doppler', 'redshift'],
    sources: ['luminet1979', 'bardeen1972', 'carroll1997', 'james2015'],
    assumptions: [t('Gaz en orbite circulaire, observateur immobile, émission isotrope de corps noir.', 'Gas on circular orbits, observer at rest, isotropic blackbody emission.')],
    validity: [t('Exact dans le modèle. Dès qu’un interrupteur est coupé, l’image ne correspond plus à aucune situation physique.', 'Exact within the model. As soon as a switch is off, the image matches no physical situation.')],
    simplifications: [], uncertainties: [],
    absent: [t('Mouvement propre de la caméra.', 'Motion of the camera itself.')],
    artistic: [t('Les couleurs partent d’une teinte choisie : elles montrent le sens du décalage, pas une couleur mesurée.', 'Colours start from a chosen hue: they show the direction of the shift, not a measured colour.')],
    tests: [{ file: 'tests/unit/physics.test.ts', title: 'splits the orbiting clock rate into gravitational and Doppler parts' }],
    testLimits: [t('Le facteur est vérifié par le calcul ; l’asymétrie de l’image n’est pas mesurée automatiquement.', 'The factor is checked by computation; the asymmetry of the image is not measured automatically.')],
    since: '0.1.0', changed: '0.1.0',
  },
  colours: {
    module: 'common', nature: 'approximation',
    title: t('Couleur d’un corps chaud', 'Colour of a hot body'),
    represents: t('La teinte des étoiles et du disque selon leur température.', 'The hue of stars and of the disk according to their temperature.'),
    equations: [
      eq('T = 4600 [1/(0.92(B−V) + 1.7) + 1/(0.92(B−V) + 0.62)]', String.raw`T=4600\,\biggl[\frac{1}{0.92(B-V)+1.7}+\frac{1}{0.92(B-V)+0.62}\biggr]`),
      eq('loi de Planck × CIE 1931 → sRGB', String.raw`\text{loi de Planck}\times\text{CIE 1931}\to\text{sRGB}`, { text: 'Planck’s law × CIE 1931 → sRGB', tex: String.raw`\text{Planck’s law}\times\text{CIE 1931}\to\text{sRGB}` }),
    ],
    formulas: ['stefan', 'wien'],
    sources: ['ballesteros2012', 'wyman2013', 'cie1931', 'codata2022'],
    assumptions: [t('Étoiles et gaz rayonnent comme des corps noirs.', 'Stars and gas radiate like blackbodies.')],
    validity: [t('Teinte seule, de 800 à 40 000 K. L’éclat est réglé à part.', 'Hue only, from 800 to 40,000 K. Brightness is set separately.')],
    simplifications: [
      t('Fonctions colorimétriques remplacées par sept courbes en cloche. Écart maximal avec la table CIE 1931 : 0,024 ; écart de chromaticité d’un corps noir de 2 000 à 40 000 K : moins de 0,003.', 'Colour matching functions replaced by seven bell curves. Largest deviation from the CIE 1931 table: 0.024; chromaticity of a blackbody from 2,000 to 40,000 K: within 0.003.'),
      t('Les teintes que l’écran ne peut pas montrer sont ramenées à la plus proche composante nulle.', 'Hues the screen cannot show have their negative component set to zero.'),
    ],
    uncertainties: [t('Largeurs arrondies au dixième de nanomètre par rapport à l’article.', 'Widths rounded to a tenth of a nanometre with respect to the paper.')],
    absent: [t('Rougissement des étoiles par la poussière, raies de leur spectre.', 'Reddening of stars by dust, lines in their spectrum.')],
    artistic: [],
    tests: [
      { file: 'tests/unit/integrity.test.ts', title: 'follows the CIE 1931 table' },
      { file: 'tests/unit/physics.test.ts', title: 'recovers the solar temperature from its B-V index' },
    ],
    testLimits: [t('La table de contrôle est une copie, faite par une bibliothèque libre.', 'The table used as a check is a copy, made by an open-source library.')],
    since: '0.1.0', changed: '0.2.3',
  },
  clocks: {
    module: 'singularity', nature: 'theory',
    title: t('Horloge locale', 'Local clock'),
    represents: t('Le temps qui s’écoule moins vite près du trou noir.', 'Time running slower near the black hole.'),
    equations: [
      eq('Δτ/Δt = √(1 − r_s/r)', String.raw`\frac{\Delta\tau}{\Delta t}=\sqrt{1-\frac{r_s}{r}}`),
    ],
    formulas: ['timeDilation'],
    sources: ['schwarzschild1916', 'carroll1997'],
    assumptions: [t('Horloge immobile, comme tenue par un moteur.', 'Clock at rest, as if held by an engine.')],
    validity: [t('Hors de l’horizon.', 'Outside the horizon.')],
    simplifications: [t('Le mouvement de la caméra est ignoré.', 'The motion of the camera is ignored.')],
    uncertainties: [], absent: [t('Horloge en chute libre ou en orbite.', 'Clock in free fall or in orbit.')], artistic: [],
    tests: [{ file: 'tests/unit/knowledge.test.ts', title: 'agrees with the physics that draws the scene' }],
    testLimits: [],
    since: '0.1.0', changed: '0.2.0',
  },
  guides: {
    module: 'singularity', nature: 'approximation',
    title: t('Repères posés sur l’image', 'Marks laid on the image'),
    represents: t('Où se trouvent des lieux que l’on ne voit pas, et les noms sur la scène.', 'Where places one cannot see are, and the names on the scene.'),
    equations: [
      eq('1 − cos α = (1 − cos ψ)(1 − r_s/R)', String.raw`1-\cos\alpha=(1-\cos\psi)\left(1-\frac{r_s}{R}\right)`),
    ],
    formulas: [],
    sources: ['beloborodov2002'],
    assumptions: [t('Gaz devant ou à côté du trou noir, pas juste derrière.', 'Gas in front of or beside the black hole, not right behind it.')],
    validity: [t('R supérieur à 2 r_s.', 'R above 2 r_s.')],
    simplifications: [t('L’horizon et la sphère de photons sont dessinés à la taille qu’ils auraient sans déviation. Ces cercles situent, ils ne montrent pas ce que l’on verrait.', 'The horizon and the photon sphere are drawn at the size they would have without bending. These circles locate, they do not show what one would see.')],
    uncertainties: [t('Position des noms : moins de 2 % d’écart dans les cas testés.', 'Position of the names: within 2 % in the cases tested.')],
    absent: [], artistic: [],
    tests: [{ file: 'tests/unit/annotations.test.ts', title: 'accounts for an observer at %d r_s' }],
    testLimits: [t('Ces formules ne servent jamais à l’image elle-même.', 'These formulas are never used for the image itself.')],
    since: '0.1.0', changed: '0.2.0',
  },
  stars: {
    module: 'common', nature: 'observation',
    title: t('Ciel étoilé', 'Starry sky'),
    represents: t('41 487 étoiles réelles, vues de la Terre, jusqu’à la magnitude 8.', '41,487 real stars, seen from Earth, down to magnitude 8.'),
    equations: [],
    formulas: ['magnitude'],
    sources: ['hyg', 'ballesteros2012'],
    assumptions: [t('Positions J2000, sans mouvement propre.', 'J2000 positions, without proper motion.')],
    validity: [t('Directions et éclats relatifs. Le trou noir est placé devant ce ciel sans qu’aucun lieu réel ne soit reconstitué.', 'Directions and relative brightness. The black hole is set in front of this sky without recreating any real place.')],
    simplifications: [
      t('112 étoiles n’ont pas d’indice de couleur dans le catalogue : elles reçoivent celui du Soleil, 0,65.', '112 stars have no colour index in the catalogue: they are given that of the Sun, 0.65.'),
      t('Les étoiles sont de petites taches, que la lentille étire. Une vraie étoile resterait un point et changerait d’éclat.', 'Stars are small patches, which the lens stretches. A real star would stay a point and change in brightness.'),
      t('Contraste d’éclat comprimé pour l’écran.', 'Brightness contrast compressed for the screen.'),
    ],
    uncertainties: [], absent: [t('Distances, parallaxe, étoiles plus faibles.', 'Distances, parallax, fainter stars.')],
    artistic: [t('Orientation du ciel choisie pour la composition.', 'Orientation of the sky chosen for the composition.')],
    tests: [{ file: 'tests/e2e/scenarios.mjs', title: 'sky: catalogue stars are drawn where they should be' }],
    testLimits: [t('Le test contrôle quelques étoiles brillantes, pas les 41 487.', 'The test checks a few bright stars, not all 41,487.')],
    since: '0.1.0', changed: '0.2.3',
  },
  milkyWay: {
    module: 'common', nature: 'artistic',
    title: t('Voie lactée', 'Milky Way'),
    represents: t('La bande pâle qui traverse le ciel.', 'The pale band across the sky.'),
    equations: [], formulas: [], sources: ['esaGalaxy'],
    assumptions: [], validity: [t('Seul le plan de la bande est réel (coordonnées galactiques J2000).', 'Only the plane of the band is real (J2000 galactic coordinates).')],
    simplifications: [], uncertainties: [], absent: [t('Toute donnée photométrique.', 'Any photometric data.')],
    artistic: [t('Nuages, poussières, bulbe et couleurs sont inventés.', 'Clouds, dust, bulge and colours are invented.')],
    tests: [], testLimits: [t('Rien à vérifier : c’est un décor.', 'Nothing to check: it is scenery.')],
    since: '0.1.0', changed: '0.1.0',
  },
  figures: {
    module: 'common', nature: 'approximation',
    title: t('Valeurs et comparaisons', 'Values and comparisons'),
    represents: t('Les nombres affichés, leurs conversions et ce à quoi on les compare.', 'The numbers displayed, their conversions and what they are compared with.'),
    equations: [
      eq('r_s = 2GM/c²', String.raw`r_s=\frac{2GM}{c^2}`),
      eq('t = r/c', String.raw`t=\frac{r}{c}`),
    ],
    formulas: ['schwarzschildRadius', 'lightTime', 'tide', 'hawking'],
    sources: ['codata2022', 'prsa2016', 'bipm2019'],
    assumptions: [t('Les durées de trajet et les distances supposent un espace plat.', 'Travel times and distances assume flat space.')],
    validity: [t('Comparaisons entre grandeurs de même nature seulement : jamais un rayon avec un diamètre.', 'Comparisons only between quantities of the same kind: never a radius with a diameter.')],
    simplifications: [t('Trois chiffres significatifs pour les valeurs, deux pour les comparaisons.', 'Three significant digits for values, two for comparisons.')],
    uncertainties: [t('La masse en kilogrammes est limitée par la précision de G (2 × 10⁻⁵).', 'The mass in kilograms is limited by the precision of G (2 × 10⁻⁵).')],
    absent: [], artistic: [],
    tests: [
      { file: 'tests/unit/units.test.ts', title: 'agrees with the published values of the constants' },
      { file: 'tests/unit/compare.test.ts', title: 'never crosses aspects: no mass against a volume, no radius against a diameter' },
      { file: 'tests/unit/integrity.test.ts', title: 'has the same dimensions on both sides' },
    ],
    testLimits: [],
    since: '0.2.0', changed: '0.2.1',
  },
  ambience: {
    module: 'singularity', nature: 'artistic',
    title: t('Musique et ambiances', 'Music and ambience'),
    represents: t('Rien de physique : une présence, une émotion.', 'Nothing physical: a presence, an emotion.'),
    equations: [], formulas: [], sources: [],
    assumptions: [], validity: [], simplifications: [], uncertainties: [],
    absent: [t('Tout signal réel. Le son ne se propage pas dans le vide, et aucune donnée n’est convertie en son.', 'Any real signal. Sound does not travel through a vacuum, and no data is turned into sound.')],
    artistic: [
      t('Une pièce originale, deux ambiances et des sons d’interaction, joués par des instruments enregistrés. Coupés par défaut.', 'An original piece, two layers of ambience and interaction sounds, played by recorded instruments. Off by default.'),
      t('Écrite pour la contemplation à 1× : dix mesures par vue. La vitesse de la caméra ne change jamais le tempo ni la hauteur.', 'Written for contemplation at 1×: ten bars per view. The pace of the camera never changes the tempo nor the pitch.'),
    ],
    tests: [], testLimits: [t('Les tests vérifient le silence, les niveaux et les transitions, pas la beauté. Le fondateur a choisi la musique à l’écoute ; les ambiances attendent la sienne.', 'Tests check silence, levels and transitions, not beauty. The founder chose the music by listening; the ambience awaits theirs.')],
    since: '0.1.0', changed: '0.2.4',
  },
};

export const isModelId = (id: string): id is ModelId => Object.hasOwn(MODELS, id);
