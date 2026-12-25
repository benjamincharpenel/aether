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

export const MODEL_IDS = ['lightPaths', 'farField', 'thinDisk', 'diskLayer', 'shifts', 'colours', 'clocks', 'guides', 'stars', 'milkyWay', 'figures', 'ambience', 'kerrOrbits', 'kerrObservers', 'kerrLight', 'dragging', 'lightTreatment'] as const;
export type ModelId = (typeof MODEL_IDS)[number];

export const MODELS: Readonly<Record<ModelId, ModelRecord>> = {
  lightPaths: {
    module: 'singularity', nature: 'theory',
    title: t('Trajets de la lumière, moteur sans rotation', 'Paths of light, engine without rotation'),
    represents: t('La déviation de la lumière, l’ombre et l’anneau de photons autour d’un trou noir sans rotation. C’est le premier moteur d’AETHER. Il dessine pendant que l’autre se prépare, prend le relais si la carte graphique refuse la rotation, et sert de référence de comparaison.', 'The bending of light, the shadow and the photon ring around a non-rotating black hole. This is the first engine of AETHER. It draws while the other one is being prepared, takes over if the graphics card refuses rotation, and serves as a reference for comparison.'),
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
    since: '0.1.0', changed: '0.3.0',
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
      t('Moteur sans rotation seulement : utilisé pour l’image hors d’une sphère d’au moins 20 r_s, où ne reste qu’une petite part de la déviation.', 'Engine without rotation only: used for the image outside a sphere of at least 20 r_s, where only a small part of the bending is left.'),
      t('Pour un rayon entier, la formule donne 15 % de moins que le calcul exact à b = 10 r_s (0,200 rad au lieu de 0,236), 1,5 % à 100 r_s.', 'For a whole ray, the formula gives 15 % less than the exact computation at b = 10 r_s (0.200 rad instead of 0.236), 1.5 % at 100 r_s.'),
    ],
    simplifications: [t('Premier ordre seulement.', 'First order only.')],
    uncertainties: [t('Position du ciel, loin du trou noir dans l’image : jusqu’à 7,6 × 10⁻³ rad d’écart avec le calcul exact, vu de 62 r_s.', 'Position of the sky, far from the black hole in the picture: up to 7.6 × 10⁻³ rad away from the exact computation, seen from 62 r_s.')],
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
    title: t('Température et éclat du disque mince', 'Temperature and brightness of the thin disk'),
    represents: t('La chaleur du gaz qui s’approche du trou noir, la lumière qu’il émet à chaque distance, et la couleur où il brille le plus.', 'The heat of the gas nearing the black hole, the light it gives off at each distance, and the colour where it shines most.'),
    equations: [
      eq('T = [3GMṀ/(8πσr³) · 𝓡]^(1/4)', String.raw`T=\left[\frac{3GM\dot{M}}{8\pi\sigma r^3}\,\mathcal{R}\right]^{1/4}`),
      eq('𝓡 = xW/(x² − 3), x = √(2r/r_s)', String.raw`\mathcal{R}=\frac{x\,W}{x^2-3},\quad x=\sqrt{\frac{2r}{r_s}}`),
      eq('W = x − x_in − ∫ 3 dx/(x² − 3), entre x_in et x', String.raw`W=x-x_\mathrm{in}-\int_{x_\mathrm{in}}^{x}\frac{3\,dx}{x^2-3}`, { text: 'W = x − x_in − ∫ 3 dx/(x² − 3), from x_in to x', tex: String.raw`W=x-x_\mathrm{in}-\int_{x_\mathrm{in}}^{x}\frac{3\,dx}{x^2-3}` }),
      eq('Ṁ = λ L_Edd/(η c²)', String.raw`\dot{M}=\frac{\lambda\,L_\mathrm{Edd}}{\eta\,c^2}`),
      eq('η = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in))', String.raw`\eta=1-\frac{1-\frac{r_s}{r_\mathrm{in}}}{\sqrt{1-\frac{3\,r_s}{2\,r_\mathrm{in}}}}`),
    ],
    formulas: ['diskTemperature', 'accretionRate', 'efficiency', 'eddington', 'wien', 'stefan'],
    sources: ['pageThorne1974', 'thorne1974', 'luminet1979', 'bardeen1972', 'abramowicz2013', 'li2005', 'cunningham1976'],
    assumptions: [
      t('Disque mince, opaque et stationnaire, sur des orbites circulaires.', 'Thin, opaque, steady disk, on circular orbits.'),
      t('Couple nul au bord interne : aucun frottement n’y transmet de rotation. Ce n’est pas l’absence de toute force : la gravité y agit comme ailleurs. L’hypothèse est classique, et discutée.', 'Zero torque at the inner edge: no friction passes rotation on there. This is not the absence of any force: gravity acts there as elsewhere. The assumption is classical, and debated.'),
      t('Chaque anneau rayonne comme un corps noir, avec la même intensité dans toutes les directions, pour qui tourne avec le gaz. La direction ne compte ensuite que par l’effet Doppler et la courbure de la lumière.', 'Each ring radiates like a blackbody, with the same intensity in every direction, for whoever circles with the gas. Direction then only matters through the Doppler effect and the bending of light.'),
      t('Hydrogène ionisé pour la limite d’Eddington.', 'Ionised hydrogen for the Eddington limit.'),
    ],
    validity: [
      t('De 1 à 30 % environ de la limite d’Eddington. La borne haute est appuyée par une source ouverte ; la borne basse est un usage courant, sans source vérifiée ici.', 'From about 1 to 30 % of the Eddington limit. The upper bound rests on an opened source; the lower one is common usage, without a source checked here.'),
      t('Les réglages d’AETHER vont plus loin que ce domaine, de 0,1 % à 100 % de la limite d’Eddington, pour laisser essayer. L’application le signale. Leurs bornes sont un choix, pas une limite de la physique.', 'The settings of AETHER go beyond this range, from 0.1 % to 100 % of the Eddington limit, to let you try. The application says so. Their bounds are a choice, not a limit of physics.'),
      t('Bord interne sur la dernière orbite stable, à 3 r_s sans rotation : le cas des articles. Plus loin, c’est une approximation : le gaz y tourne encore sans tomber, et le modèle ne dit pas ce qui arrête le disque.', 'Inner edge on the last stable orbit, at 3 r_s without rotation: the case of the papers. Farther out, it is an approximation: the gas there still circles without falling, and the model does not say what stops the disk.'),
    ],
    simplifications: [
      t('La luminosité compte toute la lumière émise. Une petite part tombe dans le trou noir : moins de 1 % sans rotation, 5 % à 0,998 d’après Thorne (1974).', 'The luminosity counts all the light given off. A small part falls into the black hole: less than 1 % without rotation, 5 % at 0.998 according to Thorne (1974).'),
      t('La lumière que le disque se renvoie n’est pas ajoutée : 1,7 % de l’énergie émise sans rotation, 27 % à 0,9999 d’après Li et al. (2005). Près de la rotation maximale, l’éclat du bord interne est donc à prendre avec réserve.', 'The light that the disk sends back onto itself is not added: 1.7 % of the energy given off without rotation, 27 % at 0.9999 according to Li et al. (2005). Near the maximal rotation, the brightness of the inner edge is therefore to be taken with caution.'),
    ],
    uncertainties: [
      t('La température affichée est celle du modèle, pas une mesure. Elle situe un domaine (rayons X, ultraviolet, visible).', 'The temperature displayed is that of the model, not a measurement. It tells a range (X-rays, ultraviolet, visible).'),
      t('Si un couple agit au bord d’un disque éloigné, le gaz y est plus chaud. Dans un cas étudié, bord à 6 r_s et disque qui continue sans briller, de 20 % au maximum de température.', 'If a torque acts on the edge of a disk that stops farther out, the gas is hotter. In one case studied, edge at 6 r_s and a disk going on without shining, by 20 % at the peak temperature.'),
    ],
    absent: [
      t('Durcissement du spectre par l’atmosphère du disque, couronne, vents, champs magnétiques.', 'Hardening of the spectrum by the atmosphere of the disk, corona, winds, magnetic fields.'),
      t('Écoulements chauds à faible débit, comme celui de Sagittarius A*.', 'Hot flows at low accretion rates, such as that of Sagittarius A*.'),
    ],
    artistic: [t('La température utilisée pour la teinte à l’écran est un réglage visuel, distinct de celle-ci. L’image ne reprend du modèle que la répartition de la lumière.', 'The temperature used for the hue on screen is a visual setting, distinct from this one. The image only takes from the model how the light is spread.'),
      t('Le point le plus lumineux est toujours ramené au même niveau, quels que soient la masse, la rotation, la luminosité et le bord interne. L’éclat à l’écran ne permet donc pas de comparer la puissance de deux disques : les valeurs calculées, si.', 'The brightest point is always brought back to the same level, whatever the mass, the rotation, the luminosity and the inner edge. Brightness on screen therefore does not tell which of two disks is more powerful: the computed values do.')],
    tests: [
      { file: 'tests/unit/accretion.test.ts', title: 'is that of the conservation laws, integrated in 34 digits from the metric alone' },
      { file: 'tests/unit/accretion.test.ts', title: 'agrees with the numbers printed by Luminet (1979) and Thorne (1974)' },
      { file: 'tests/unit/accretion.test.ts', title: 'sends far away the luminosity it was asked for, both faces together, in watts' },
      { file: 'tests/unit/accretion.test.ts', title: 'gives the flux within one part in a thousand everywhere, edge included' },
      { file: 'tests/unit/physics.test.ts', title: 'has 5.7 % efficiency and a 1.26e31 W Eddington luminosity per solar mass' },
    ],
    testLimits: [t('Les tests vérifient que les formules sont bien calculées, pas qu’un disque réel les suit.', 'Tests check that the formulas are computed properly, not that a real disk follows them.')],
    since: '0.1.0', changed: '0.3.0',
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
    validity: [t('Bord interne sur la dernière orbite stable ou plus loin : plus près, les orbites circulaires sont instables. Les deux dernières équations valent sans rotation ; les orbites avec rotation ont leur propre fiche.', 'Inner edge on the last stable orbit or farther out: closer in, circular orbits are unstable. The last two equations hold without rotation; orbits with rotation have their own record.')],
    simplifications: [
      t('Avec le moteur principal, la lumière traverse le disque en un point de son plan : son épaisseur est ignorée. Le moteur sans rotation garde une couche gaussienne d’épaisseur proportionnelle au rayon.', 'With the main engine, light crosses the disk at one point of its plane: its thickness is ignored. The engine without rotation keeps a Gaussian layer of thickness proportional to the radius.'),
      t('Opacité réglable, sans transfert radiatif.', 'Adjustable opacity, without radiative transfer.'),
      t('Le retard de la lumière est ignoré : tout le disque est montré au même instant.', 'The delay of light is ignored: the whole disk is shown at one instant.'),
      t('La texture est renouvelée par fondu, pour ne pas s’enrouler sans fin.', 'The texture is renewed by cross-fading, so that it does not wind up forever.'),
    ],
    uncertainties: [],
    absent: [t('Matière en chute sous la dernière orbite stable, jets, champs magnétiques.', 'Matter falling below the last stable orbit, jets, magnetic fields.')],
    artistic: [
      t('Filaments, contraste, bord extérieur et luminosité absolue.', 'Filaments, contrast, outer edge and absolute brightness.'),
      t('Le défilement des filaments est une animation : il suit la vitesse orbitale du modèle, sans montrer de vraies structures du gaz.', 'The drift of the filaments is an animation: it follows the orbital speed of the model, without showing real structures of the gas.'),
    ],
    tests: [
      { file: 'tests/unit/physics.test.ts', title: 'puts ISCO matter at half the speed of light' },
      { file: 'tests/unit/physics.test.ts', title: 'matches Kepler for the coordinate period' },
    ],
    testLimits: [t('Aucun test ne compare la texture à un gaz réel : c’est un choix visuel.', 'No test compares the texture with real gas: it is a visual choice.')],
    since: '0.1.0', changed: '0.3.0',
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
    assumptions: [t('Gaz en orbite circulaire, observateur immobile, corps noir d’intensité isotrope dans le repère local du gaz.', 'Gas on circular orbits, observer at rest, blackbody of isotropic intensity in the local frame of the gas.')],
    validity: [
      t('La première équation est celle d’un trou noir sans rotation. Avec rotation, le facteur total vient des orbites et de l’observateur en rotation, et redonne celle-ci à rotation nulle.', 'The first equation is that of a black hole without rotation. With rotation, the total factor comes from the orbits and the observer of the rotating case, and gives this one back at zero rotation.'),
      t('Partager ce facteur entre gravitation et effet Doppler est une convention. Celle d’AETHER : la gravitation est le ralentissement d’un observateur sans moment cinétique, à l’endroit du gaz ; tout le reste, entraînement de l’espace compris, est l’effet Doppler. Seul le produit des deux se mesure.', 'Sharing this factor between gravitation and the Doppler effect is a convention. That of AETHER: gravitation is the slowing down of an observer without angular momentum, where the gas is; all the rest, dragging of space included, is the Doppler effect. Only the product of the two can be measured.'),
      t('Exact dans le modèle. Dès qu’un interrupteur est coupé, l’image ne correspond plus à aucune situation physique : c’est une expérience pédagogique.', 'Exact within the model. As soon as a switch is off, the image matches no physical situation: this is a teaching experiment.'),
    ],
    simplifications: [], uncertainties: [],
    absent: [t('Mouvement propre de la caméra.', 'Motion of the camera itself.')],
    artistic: [t('Les couleurs partent d’une teinte choisie : elles montrent le sens du décalage, pas une couleur mesurée.', 'Colours start from a chosen hue: they show the direction of the shift, not a measured colour.')],
    tests: [{ file: 'tests/unit/physics.test.ts', title: 'splits the orbiting clock rate into gravitational and Doppler parts' }],
    testLimits: [t('Le facteur est vérifié par le calcul ; l’asymétrie de l’image n’est pas mesurée automatiquement.', 'The factor is checked by computation; the asymmetry of the image is not measured automatically.')],
    since: '0.1.0', changed: '0.3.0',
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
      eq('Δτ/Δt = √(1 − 2r/Σ), Σ = r² + a² cos² θ (GM/c² = 1)', String.raw`\frac{\Delta\tau}{\Delta t}=\sqrt{1-\frac{2r}{\Sigma}},\quad\Sigma=r^2+a^2\cos^2\theta\quad(GM/c^2=1)`),
    ],
    formulas: ['timeDilation'],
    sources: ['schwarzschild1916', 'carroll1997', 'bardeen1972'],
    assumptions: [t('Horloge immobile, comme tenue par un moteur.', 'Clock at rest, as if held by an engine.')],
    validity: [t('Hors de l’horizon sans rotation, hors de l’ergosphère avec : plus près, aucune horloge ne peut rester immobile.', 'Outside the horizon without rotation, outside the ergosphere with it: closer in, no clock can stay at rest.')],
    simplifications: [t('Le mouvement de la caméra est ignoré.', 'The motion of the camera is ignored.')],
    uncertainties: [], absent: [t('Horloge en chute libre ou en orbite.', 'Clock in free fall or in orbit.')], artistic: [],
    tests: [{ file: 'tests/unit/knowledge.test.ts', title: 'agrees with the physics that draws the scene' }],
    testLimits: [],
    since: '0.1.0', changed: '0.3.0',
  },
  guides: {
    module: 'singularity', nature: 'approximation',
    title: t('Repères posés sur l’image', 'Marks laid on the image'),
    represents: t('Où se trouvent des lieux que l’on ne voit pas, et les noms sur la scène.', 'Where places one cannot see are, and the names on the scene.'),
    equations: [
      eq('1 − cos α = (1 − cos ψ)(1 − r_s/R)', String.raw`1-\cos\alpha=(1-\cos\psi)\left(1-\frac{r_s}{R}\right)`),
    ],
    formulas: [],
    sources: ['beloborodov2002', 'perlick2022'],
    assumptions: [t('Sans rotation, formule approchée : gaz devant ou à côté du trou noir, pas juste derrière.', 'Without rotation, approximate formula: gas in front of or beside the black hole, not right behind it.')],
    validity: [
      t('Sans rotation : R supérieur à 2 r_s.', 'Without rotation: R above 2 r_s.'),
      t('Avec rotation, la formule n’est plus utilisée : la place d’un nom est cherchée en suivant la lumière, et le contour de l’ombre vient des orbites de la lumière.', 'With rotation, the formula is no longer used: the place of a name is found by following light, and the outline of the shadow comes from the orbits of light.'),
    ],
    simplifications: [t('L’horizon et la sphère de photons sont dessinés à la taille qu’ils auraient sans déviation. Ces cercles situent, ils ne montrent pas ce que l’on verrait. Avec rotation, ce ne sont plus des sphères : aucun cercle n’est dessiné.', 'The horizon and the photon sphere are drawn at the size they would have without bending. These circles locate, they do not show what one would see. With rotation, they are no longer spheres: no circle is drawn.')],
    uncertainties: [t('Position des noms : moins de 2 % d’écart dans les cas testés.', 'Position of the names: within 2 % in the cases tested.')],
    absent: [], artistic: [],
    tests: [{ file: 'tests/unit/annotations.test.ts', title: 'accounts for an observer at %d r_s' }, { file: 'tests/unit/kerr-measures.test.ts', title: 'draw the edge of the shadow where light stops coming, for any spin and any seat' }],
    testLimits: [t('Ces formules ne servent jamais à l’image elle-même.', 'These formulas are never used for the image itself.')],
    since: '0.1.0', changed: '0.3.0',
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
      t('Une musique générée avec Suno, une intelligence artificielle, et choisie par le fondateur. Quand elle se tait, deux ambiances jouées par des instruments enregistrés. Des sons d’interaction, joués de même. Selon la version, la musique peut être absente.', 'Music generated with Suno, an artificial intelligence, and chosen by the founder. When it stops, two layers of ambience played by recorded instruments. Interaction sounds, played the same way. Depending on the version, the music may be absent.'),
      t('Les sons commencent avec le geste d’entrée, que l’écran annonce ; on peut entrer en silence, et ce choix est retenu. Une page rechargée reste muette jusqu’à l’entrée.', 'Sounds start with the gesture of entering, which the screen announces; one can enter in silence, and that choice is kept. A page that is loaded again stays silent until one enters.'),
      t('La vitesse de la caméra ne change jamais le tempo ni la hauteur de la musique.', 'The pace of the camera never changes the tempo nor the pitch of the music.'),
    ],
    tests: [], testLimits: [t('Les tests vérifient le silence, les niveaux et les transitions, pas la beauté. Le fondateur a approuvé chaque morceau ; leur enchaînement dans l’application n’a pas encore été écouté.', 'Tests check silence, levels and transitions, not beauty. The founder approved each piece; the way they follow each other in the application has not been listened to yet.')],
    since: '0.1.0', changed: '0.3.0',
  },
  kerrOrbits: {
    module: 'singularity', nature: 'theory',
    title: t('Orbites autour d’un trou noir en rotation', 'Orbits around a rotating black hole'),
    represents: t('Jusqu’où la matière peut s’approcher sans tomber, et l’énergie qu’elle cède en chemin.', 'How close matter can come without falling, and the energy it gives up on the way.'),
    equations: [
      eq('ω = 2ar/A', String.raw`\omega=\frac{2ar}{A}`),
      eq('Ω = 1/(r√r + a)', String.raw`\Omega=\frac{1}{r\sqrt{r}+a}`),
      eq('η = 1 − E', String.raw`\eta=1-E`),
    ],
    formulas: ['iscoKerr', 'periodKerr', 'horizonKerr'],
    sources: ['bardeen1972', 'thorne1974', 'kerr1963', 'novikovThorne1973'],
    assumptions: [
      t('Trou noir en rotation, sans charge, dans le vide.', 'Rotating black hole, without charge, in vacuum.'),
      t('Gaz sur des orbites circulaires, dans le plan de l’équateur, toujours dans le même sens. Le signe de la rotation dit si le trou noir tourne avec lui ou contre lui.', 'Gas on circular orbits, in the plane of the equator, always turning the same way. The sign of the rotation says whether the hole turns with it or against it.'),
    ],
    validity: [
      t('Rotation de −0,998 à 0,998 fois la valeur extrême. Thorne (1974) : la lumière avalée par le trou noir l’empêche de tourner plus vite. C’est un résultat de modèle, pas une mesure.', 'Rotation from −0.998 to 0.998 times the extreme value. Thorne (1974): the light swallowed by the hole keeps it from turning faster. A result of a model, not a measurement.'),
      t('Longueurs comptées en GM/c², la moitié d’un rayon de Schwarzschild.', 'Lengths counted in GM/c², half a Schwarzschild radius.'),
    ],
    simplifications: [],
    uncertainties: [t('Le rendement 1 − E est une énergie de liaison. La lumière avalée en retire peu sans rotation, 5 % à rotation maximale.', 'The efficiency 1 − E is a binding energy. The light swallowed takes little of it without rotation, 5 % at maximum rotation.')],
    absent: [
      t('Matière sous la dernière orbite stable.', 'Matter below the last stable orbit.'),
    ],
    artistic: [],
    tests: [
      { file: 'tests/unit/kerr.test.ts', title: 'has the limits printed by Bardeen et al. (1972)' },
      { file: 'tests/unit/kerr.test.ts', title: 'follows geodesics: u.u = -1, constant E and L from the metric, and the right period' },
      { file: 'tests/unit/kerr.test.ts', title: 'releases what Thorne (1974) prints: 0.0572, 0.318 and 0.423' },
    ],
    testLimits: [],
    since: '0.3.0', changed: '0.3.0',
  },
  kerrObservers: {
    module: 'singularity', nature: 'theory',
    title: t('Regarder un trou noir en rotation', 'Looking at a rotating black hole'),
    represents: t('Ce que voit un observateur immobile, et pourquoi il ne peut plus l’être trop près.', 'What an observer at rest sees, and why there is no rest too close.'),
    equations: [
      eq('r_0 = 1 + √(1 − a² cos² θ)', String.raw`r_0=1+\sqrt{1-a^2\cos^2\theta}`),
      eq('β = −ωA sin θ/(Σ√Δ)', String.raw`\beta=-\frac{\omega A\sin\theta}{\Sigma\sqrt{\Delta}}`),
    ],
    formulas: ['staticLimit'],
    sources: ['bardeen1972', 'james2015'],
    assumptions: [
      t('Observateur principal : immobile par rapport aux étoiles lointaines, comme la caméra d’AETHER.', 'Main observer: at rest with respect to the distant stars, as the camera of AETHER.'),
      t('Second observateur, pour les calculs : sans moment cinétique, emporté par la rotation de l’espace.', 'Second observer, for the computations: without angular momentum, carried along by the rotation of space.'),
    ],
    validity: [
      t('L’observateur immobile existe hors de l’ergosphère seulement. Plus près, le calcul refuse de répondre.', 'The observer at rest exists only outside the ergosphere. Closer, the computation refuses to answer.'),
      t('La caméra d’AETHER ne descend pas sous 2 r_s : elle ne peut pas y entrer.', 'The camera of AETHER does not go below 2 r_s: it cannot enter there.'),
    ],
    simplifications: [t('Tourner autour du trou noir change le point de vue, sans que la caméra ait une vitesse.', 'Going around the hole changes the point of view, without giving the camera a speed.')],
    uncertainties: [t('Entre les deux observateurs, la même lumière est vue à 9,6° d’écart au plus à 2 r_s, et à 0,06° à 23 r_s.', 'Between the two observers, the same light is seen at most 9.6° apart at 2 r_s, and 0.06° at 23 r_s.')],
    absent: [t('Chute libre, orbite, traversée de l’horizon.', 'Free fall, orbit, crossing of the horizon.')],
    artistic: [],
    tests: [
      { file: 'tests/unit/kerr.test.ts', title: 'carries orthonormal frames, at the four distances' },
      { file: 'tests/unit/kerr.test.ts', title: 'refuses an observer that cannot exist, and never lets the camera of AETHER reach that place' },
    ],
    testLimits: [],
    since: '0.3.0', changed: '0.3.0',
  },
  kerrLight: {
    module: 'singularity', nature: 'theory',
    title: t('Lumière autour d’un trou noir en rotation', 'Light around a rotating black hole'),
    represents: t('Les trajets de la lumière quand l’espace est entraîné, et l’ombre décalée et aplatie qui en résulte.', 'The paths of light when space is dragged along, and the displaced, flattened shadow that follows.'),
    equations: [
      eq('R = (r² + a² − aλ)² − Δ((λ − a)² + η)', String.raw`R=(r^2+a^2-a\lambda)^2-\Delta((\lambda-a)^2+\eta)`),
      eq('Θ = η + a² cos² θ − λ² cos² θ/sin² θ', String.raw`\Theta=\eta+a^2\cos^2\theta-\lambda^2\frac{\cos^2\theta}{\sin^2\theta}`),
      eq('Δ = r² − 2r + a²', String.raw`\Delta=r^2-2r+a^2`),
    ],
    formulas: [],
    sources: ['carter1968', 'bardeen1972', 'grallaLupsasca2020', 'perlick2022', 'cunningham1975', 'visser2007'],
    assumptions: [
      t('Trou noir en rotation, sans charge, dans le vide. Le disque ne courbe pas l’espace-temps.', 'Rotating black hole, without charge, in vacuum. The disk does not bend spacetime.'),
      t('Optique géométrique : la longueur d’onde est infime devant le trou noir.', 'Geometrical optics: the wavelength is tiny compared with the hole.'),
    ],
    validity: [
      t('Hors de l’horizon. L’azimut n’y a pas de limite dans ces coordonnées : les rayons sont arrêtés juste avant.', 'Outside the horizon. The azimuth has no limit there in these coordinates: rays are stopped just before.'),
      t('Au bord même de l’ombre, la moindre erreur grandit à chaque tour. Aucun calcul par pas n’y échappe.', 'On the very edge of the shadow, the slightest error grows with every turn. No computation by steps escapes it.'),
    ],
    simplifications: [
      t('Runge-Kutta d’ordre 4, dont le pas est presque un angle constant.', 'Fourth-order Runge–Kutta, with a step that is almost a constant angle.'),
      t('Courbure coupée : la lumière est suivie autour d’un trou noir cent mille fois moins massif, vu d’autant plus loin. Elle va droit à 0,06 pixel près, au pire, sur un écran de 1 080 pixels de haut.', 'Bending off: light is followed around a hole a hundred thousand times less massive, seen from proportionally farther. It goes straight to within 0.06 pixel, at worst, on a screen 1,080 pixels high.'),
      t('Un rayon qui n’est pas suivi jusqu’au bout est déclaré non résolu, jamais capturé.', 'A ray that is not followed to its end is reported as unresolved, never as captured.'),
    ],
    uncertainties: [t('Dérivation interne : AETHER ne suit pas ces équations telles quelles, mais une forme équivalente, sans difficulté aux pôles. Elle est vérifiée par calcul formel et par deux autres méthodes. Aucun physicien ne l’a relue, et elle n’est pas présentée comme nouvelle.', 'Internal derivation: AETHER does not follow these equations as they stand, but an equivalent form, without trouble at the poles. It is checked by formal computation and by two other methods. No physicist has reviewed it, and it is not presented as new.')],
    absent: [t('Retard de la lumière. Lumière que le disque se renvoie.', 'Delay of light. Light that the disk sends back to itself.')],
    artistic: [],
    tests: [
      { file: 'tests/unit/kerr-rays.test.ts', title: 'finds the sky, and the place, the azimuth and the order of every crossing' },
      { file: 'tests/unit/kerr-rays.test.ts', title: 'is made of the light that circles for ever: Perlick & Tsupko (2022), equation 58' },
      { file: 'tests/unit/kerr-rays.test.ts', title: 'says so, instead of calling them captured' },
      { file: 'tests/unit/kerr-spin.test.ts', title: 'refuses the counterexample: an observer at 1.163 M around a hole whose horizon is at 2 M' },
      { file: 'tests/e2e/scenarios.mjs', title: 'kerr engine: its shader follows light as the reference in thirty digits does' },
    ],
    testLimits: [
      t('Les références ont été écrites par le même assistant, avec d’autres équations. Une erreur de compréhension commune reste possible.', 'The references were written by the same assistant, with other equations. A shared misunderstanding remains possible.'),
      t('Sur la carte graphique, l’image est comparée à une autre méthode, rayon par rayon, mais jamais encore sur une vraie carte : les tests tournent sur une carte simulée.', 'On the graphics card, the picture is compared with another method, ray by ray, but never yet on a real card: the tests run on a simulated one.'),
      t('Tout contre le bord de l’ombre, plusieurs rayons par pixel sont moyennés. Quand le verdict direct ne tranche pas pour une petite part d’entre eux, 5 % au plus, elle est écartée de la moyenne, et le diagnostic la signale dès 3 %. Au-delà, le pixel est peint en magenta.', 'Right against the edge of the shadow, several rays per pixel are averaged. When the direct verdict does not settle a small share of them, 5 % at most, that share is left out of the average, and the diagnostics point it out from 3 % on. Beyond, the pixel is painted magenta.'),
    ],
    since: '0.3.0', changed: '0.3.0',
  },
  dragging: {
    module: 'singularity', nature: 'theory',
    title: t('Schéma de l’espace entraîné', 'Diagram of dragged space'),
    represents: t('La vitesse à laquelle un trou noir en rotation emporte les repères autour de lui, dans le plan du disque. C’est un schéma : ses points ne sont pas des objets.', 'How fast a rotating black hole carries along the frames around it, in the plane of the disk. It is a diagram: its points are not objects.'),
    equations: [
      eq('ω = 2ar/((r² + a²)² − a²Δ)', String.raw`\omega=\frac{2ar}{(r^2+a^2)^2-a^2\Delta}`),
      eq('Ω = 1/(r√r + a)', String.raw`\Omega=\frac{1}{r\sqrt{r}+a}`),
    ],
    formulas: ['dragging'],
    sources: ['bardeen1972'],
    assumptions: [
      t('Ce qui tourne à la vitesse ω est un observateur sans moment cinétique, maintenu à distance constante. C’est le même que celui auquel AETHER compare la vitesse du gaz.', 'What turns at the rate ω is an observer without angular momentum, kept at a constant distance. It is the same one that AETHER measures the speed of the gas against.'),
      t('Le temps est celui d’une horloge très lointaine, t. Unités : G = c = M = 1. Le signe est celui de la rotation, positif dans le sens du disque.', 'Time is that of a very distant clock, t. Units: G = c = M = 1. The sign is that of the rotation, positive in the direction of the disk.'),
    ],
    validity: [
      t('Partout hors de l’horizon, ergosphère comprise : cet observateur y existe encore, alors qu’un observateur immobile n’existe plus. Sur l’horizon, sa vitesse devient celle du trou noir.', 'Everywhere outside the horizon, ergosphere included: this observer still exists there, whereas one at rest does not. On the horizon, its rate becomes that of the hole.'),
      t('Dans le plan du disque seulement. Ailleurs, l’entraînement dépend aussi de la latitude.', 'In the plane of the disk only. Elsewhere, dragging also depends on latitude.'),
    ],
    simplifications: [
      t('Le rayon dessiné est la coordonnée r, à l’échelle. Ce n’est pas une distance mesurée, et le dessin ne montre pas la courbure de l’espace.', 'The radius drawn is the coordinate r, to scale. It is not a measured distance, and the drawing does not show the curvature of space.'),
      t('Aucune amplification : les vitesses sont celles du modèle, au rythme de la scène. La ligne repart droite toutes les 60 r_s/c, soit 12 secondes au réglage de départ.', 'No amplification: the rates are those of the model, at the pace of the scene. The line starts straight again every 60 r_s/c, 12 seconds with the starting setting.'),
      t('Vu depuis l’axe, sans lentille gravitationnelle : la caméra de la scène ne le verrait pas ainsi.', 'Seen from the axis, without gravitational lensing: the camera of the scene would not see it that way.'),
    ],
    uncertainties: [t('Une vitesse angulaire dépend du temps choisi pour la mesurer. Un autre observateur en donnerait une autre valeur.', 'An angular velocity depends on the time it is measured with. Another observer would give another value.')],
    absent: [t('La chute vers le trou noir, et les forces nécessaires pour rester à distance constante.', 'The fall towards the hole, and the forces needed to stay at a constant distance.')],
    artistic: [t('Points, lignes, couleurs et fondus.', 'Points, lines, colours and fades.')],
    tests: [
      { file: 'tests/unit/dragging.test.ts', title: 'is the rate of the metric, at every radius and every rotation' },
      { file: 'tests/unit/dragging.test.ts', title: 'draws each mark where the equation puts it' },
    ],
    testLimits: [t('Les tests vérifient le calcul et le dessin, pas ce qu’une personne en comprend.', 'Tests check the computation and the drawing, not what a person understands of them.')],
    since: '0.3.0', changed: '0.3.0',
  },
  lightTreatment: {
    module: 'singularity', nature: 'artistic',
    title: t('Traitement de la lumière', 'Treatment of light'),
    represents: t('Trois façons de montrer le même disque, dont l’éclat change énormément avec la rotation.', 'Three ways of showing the same disk, whose brightness changes enormously with rotation.'),
    equations: [
      eq('I → I^k', String.raw`I\to I^{k}`),
      eq('k = √(ln F₀/ln F_a) ≤ 1', String.raw`k=\sqrt{\frac{\ln F_0}{\ln F_a}}\le 1`),
      eq('E = 0.7 log₂(0.13/m)', String.raw`E=0.7\,\log_2\frac{0.13}{m}`),
      eq('−2 ≤ E ≤ 4', String.raw`-2\le E\le 4`),
    ],
    formulas: [], sources: [],
    assumptions: [
      t('AETHER : k est l’exposant appliqué à l’éclat I du disque. Photographique : E est l’ouverture, en diaphragmes, et m la lumière moyenne de l’image.', 'AETHER: k is the exponent put on the brightness I of the disk. Photographic: E is the aperture, in stops, and m the mean light of the picture.'),
      t('F₀ et F_a sont les parts d’éclat à 10 r_s, comparées au maximum, sans rotation et avec celle qui est dessinée.', 'F₀ and F_a are the shares of brightness at 10 r_s, compared with the maximum, without rotation and with the one that is drawn.'),
    ],
    validity: [
      t('Les trajets, les décalages, le flux calculé et les valeurs affichées sont les mêmes dans les trois traitements.', 'The paths, the shifts, the computed flux and the values on display are the same in all three treatments.'),
      t('Le mode Scientifique garde la même exposition : deux rotations s’y comparent. Les deux autres ne le permettent pas.', 'The Scientific one keeps the same exposure: two rotations can be compared in it. The other two do not allow it.'),
      t('Aucun ne montre ce qu’un œil verrait.', 'None shows what an eye would see.'),
    ],
    simplifications: [
      t('Même en mode Scientifique, le maximum du disque est ramené au même niveau pour chaque rotation : on compare des formes et des contrastes, pas des puissances.', 'Even in the Scientific one, the maximum of the disk is brought back to the same level for each rotation: shapes and contrasts are compared, not powers.'),
      t('Le spectre est réduit à trois couleurs, à partir d’une teinte choisie. Le halo et la courbe de contraste de l’écran restent.', 'The spectrum is reduced to three colours, from a chosen hue. The glow and the contrast curve for the screen remain.'),
    ],
    uncertainties: [], absent: [t('Sensibilité de l’œil, éblouissement, couleurs réelles d’un disque de rayons X.', 'Sensitivity of the eye, glare, true colours of an X-ray disk.')],
    artistic: [t('Les deux lois sont des choix d’AETHER, retenus après comparaison. Elles n’imitent ni une pellicule ni un capteur précis.', 'Both laws are choices of AETHER, made after comparison. They imitate no particular film or sensor.')],
    tests: [{ file: 'tests/unit/kerr-shader.test.ts', title: 'softens the contrast more as the rotation grows, by half of what would erase it' }, { file: 'tests/unit/kerr-shader.test.ts', title: 'opens the camera by a written law, within bounds' }],
    testLimits: [],
    since: '0.3.0', changed: '0.3.0',
  },

};

export const isModelId = (id: string): id is ModelId => Object.hasOwn(MODELS, id);
