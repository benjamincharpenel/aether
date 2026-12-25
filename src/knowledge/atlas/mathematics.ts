import { approximation, calculated, definition, type Draft } from './draft';

export const MATHEMATICS = {
  orderOfMagnitude: {
    category: 'mathematics',
    title: ['Ordre de grandeur', 'Order of magnitude'],
    aliases: ['échelle, grandeur approximative', 'scale, rough size'],
    short: ['La taille approchée d’un nombre, à un facteur dix près. Souvent, c’est tout ce qu’il faut retenir.', 'The rough size of a number, within a factor of ten. Often that is all you need to remember.'],
    levels: {
      discovery: [
        definition('Un trou noir stellaire se mesure en dizaines de kilomètres, un trou noir géant en milliards de kilomètres. Voilà deux ordres de grandeur à retenir, plus utiles qu’un nombre exact.', 'A stellar black hole is measured in tens of kilometres, a giant one in billions of kilometres. Those orders of magnitude are worth more than an exact number.'),
      ],
      enthusiast: [
        definition('On compare deux ordres de grandeur en soustrayant les exposants : de 10¹ km à 10¹⁰ km, il y a neuf ordres de grandeur, soit un facteur d’un milliard.', 'Compare two orders of magnitude by subtracting exponents: from 10¹ km to 10¹⁰ km there are nine orders of magnitude, a factor of a billion.'),
      ],
      expert: [
        approximation([], 'Les comparaisons d’AETHER sont arrondies à deux chiffres significatifs et précédées de « environ » : elles situent une valeur, elles ne la mesurent pas.', 'Comparisons in AETHER are rounded to two significant digits and introduced by “about”: they place a value, they do not measure it.', ['model:figures']),
      ],
    },
    related: ['powerOfTen', 'logarithmicScale', 'ratio'],
  },
  apparentSize: {
    category: 'mathematics',
    title: ['Taille apparente', 'Apparent size'],
    aliases: ['taille angulaire, diamètre angulaire, angle', 'angular size, angular diameter, angle'],
    short: ['La place qu’un objet occupe dans le champ de vision. Elle dépend de sa taille et de sa distance.', 'How much of your view an object fills. It depends on its size and its distance.'],
    levels: {
      discovery: [
        definition('Une pièce de monnaie tenue à bout de bras peut cacher la Lune. Elle n’est pas aussi grande : elle a seulement une plus grande taille apparente.', 'A coin held at arm’s length can hide the Moon. It is not as big: it just has a larger apparent size.'),
      ],
      enthusiast: [
        calculated([], 'Pour un petit angle, taille apparente (en radians) ≈ diamètre / distance. Doubler la distance divise la taille apparente par deux.', 'For a small angle, apparent size (in radians) ≈ diameter / distance. Doubling the distance halves the apparent size.', [{ fr: 'Géométrie : la tangente d’un petit angle vaut l’angle, en radians.', en: 'Geometry: the tangent of a small angle equals the angle, in radians.' }]),
      ],
      expert: [
        calculated(['synge1966'], 'Près d’un trou noir, cette règle échoue : la déviation de la lumière agrandit l’image, et la formule de Synge remplace le simple arc tangente.', 'Near a black hole this rule fails: the bending of light enlarges the image, and Synge’s formula replaces the plain arctangent.'),
      ],
    },
    detailed: ['shadowNear'],
    related: ['degree', 'radian', 'shadow', 'microarcsecond'],
  },
  inverseProportion: {
    category: 'mathematics',
    title: ['Proportionnalité', 'Proportionality'],
    aliases: ['proportionnel, inversement proportionnel, carré, racine carrée', 'proportional, inversely proportional, square, square root'],
    short: ['La façon dont une grandeur change quand une autre change : au même rythme, à l’inverse, ou bien plus vite.', 'How one quantity changes when another does: at the same pace, the opposite way, or much faster.'],
    levels: {
      discovery: [
        calculated([], 'Un trou noir deux fois plus lourd est deux fois plus large : sa taille est proportionnelle à sa masse. Mais il est deux fois plus froid : sa température de Hawking est inversement proportionnelle.', 'A black hole twice as heavy is twice as wide: its size is proportional to its mass. But it is half as warm: its Hawking temperature is inversely proportional.', ['formula:schwarzschildRadius', 'formula:hawking']),
      ],
      enthusiast: [
        definition('On écrit y ∝ xⁿ. Si n = 1, doubler x double y ; si n = 2, y est multiplié par 4 ; si n = −1, y est divisé par 2 ; si n = 1/2, y est multiplié par 1,41.', 'One writes y ∝ xⁿ. If n = 1, doubling x doubles y; if n = 2, y is multiplied by 4; if n = −1, y is halved; if n = 1/2, y is multiplied by 1.41.'),
      ],
      expert: [
        calculated(['shakura1973'], 'Lois d’échelle de cette scène : r_s ∝ M, durées ∝ M, marée à l’horizon ∝ M⁻², T_H ∝ M⁻¹, et T_disque ∝ M^(−1/4) à fraction d’Eddington fixée.', 'Scaling laws of this scene: r_s ∝ M, durations ∝ M, tide at the horizon ∝ M⁻², T_H ∝ M⁻¹, and T_disk ∝ M^(−1/4) at fixed Eddington fraction.'),
      ],
    },
    related: ['ratio', 'orderOfMagnitude', 'schwarzschildRadius', 'hawkingRadiation'],
  },
  logarithmicScale: {
    category: 'mathematics',
    title: ['Échelle logarithmique', 'Logarithmic scale'],
    aliases: ['logarithme, log', 'logarithm, log'],
    short: ['Une règle où chaque pas multiplie au lieu d’ajouter. Elle permet de montrer ensemble le minuscule et l’immense.', 'A ruler where each step multiplies instead of adding. It lets you show the tiny and the immense together.'],
    levels: {
      discovery: [
        definition('Sur la règle de distance en bas de l’écran, l’espace entre 3 et 30 est le même qu’entre 10 et 100 : dans les deux cas, on multiplie par dix.', 'On the distance ruler at the bottom of the screen, the gap between 3 and 30 is the same as between 10 and 100: both multiply by ten.'),
      ],
      enthusiast: [
        definition('La position est proportionnelle au logarithme de la valeur. Les curseurs de masse et de luminosité sont logarithmiques, car ils couvrent plusieurs ordres de grandeur.', 'Position is proportional to the logarithm of the value. The mass and luminosity sliders are logarithmic because they span several orders of magnitude.'),
      ],
      expert: [
        calculated([], 'Curseur de masse : M(t) = M_min (M_max/M_min)^t avec t ∈ [0, 1], de 3 à 10¹⁰ masses solaires, soit 9,5 décades en 400 pas.', 'Mass slider: M(t) = M_min (M_max/M_min)^t with t ∈ [0, 1], from 3 to 10¹⁰ solar masses, or 9.5 decades in 400 steps.', [{ fr: 'Définition du curseur.', en: 'Definition of the slider.' }]),
      ],
    },
    detailed: ['magnitude'],
    related: ['powerOfTen', 'orderOfMagnitude', 'magnitude'],
  },
  numericalIntegration: {
    category: 'mathematics',
    title: ['Intégration numérique', 'Numerical integration'],
    aliases: ['Runge-Kutta, RK4, calcul pas à pas, simulation', 'Runge–Kutta, RK4, step-by-step computation, simulation'],
    short: ['Calculer un trajet par petits pas successifs, quand aucune formule simple ne donne le résultat d’un coup.', 'Computing a path in small successive steps, when no simple formula gives the answer at once.'],
    levels: {
      discovery: [
        definition('Pour chaque pixel, l’ordinateur suit un rayon de lumière pas à pas : il avance un peu, regarde dans quel sens la gravité le courbe, corrige, puis recommence.', 'For every pixel, the computer follows a ray of light step by step: it moves a little, checks which way gravity bends it, corrects, and starts again.'),
      ],
      enthusiast: [
        definition('Des pas plus courts donnent un résultat plus juste mais demandent plus de calcul. C’est ce que règle la qualité graphique.', 'Shorter steps give a more accurate result but take more computing. This is what the graphics quality sets.'),
      ],
      expert: [
        approximation([], 'Runge-Kutta d’ordre 4, par pas d’environ 0,2 radian (qualité basse) à 0,07 (ultra), 300 à 800 pas au plus. Écart avec une méthode indépendante, en qualité haute : de l’ordre du millionième de radian pour la moitié des rayons, jusqu’au centième tout contre le bord de l’ombre.', 'Fourth-order Runge–Kutta, in steps of about 0.2 radian (low quality) to 0.07 (ultra), at most 300 to 800 steps. Deviation from an independent method, at high quality: around a millionth of a radian for half of the rays, up to a hundredth right against the edge of the shadow.', ['model:kerrLight']),
        approximation([], 'Un rayon qui tourne encore au dernier pas n’est pas compté comme capturé : son trajet est déclaré non résolu, et peint en magenta s’il en reste. Le calcul sur la carte graphique est en simple précision.', 'A ray still circling at the last step is not counted as captured: its path is reported as unresolved, and painted magenta if any is left. Computation on the graphics card is in single precision.', ['model:kerrLight']),
      ],
    },
    detailed: ['geodesic'],
    related: ['geodesic', 'modelAndApproximation'],
  },
  modelAndApproximation: {
    category: 'mathematics',
    title: ['Modèle et approximation', 'Model and approximation'],
    aliases: ['modèle, simplification, étiquettes, preuve', 'simplification, labels, evidence'],
    short: ['Un modèle est une description simplifiée du réel. Savoir ce qu’il néglige est aussi important que son résultat.', 'A model is a simplified description of reality. Knowing what it leaves out matters as much as its result.'],
    levels: {
      discovery: [
        definition('AETHER étiquette ce qu’il affirme. « Observé » : on l’a mesuré. « Calculé » : cela découle d’équations établies. « Hypothèse » : on n’en est pas sûr. « Approximation » : c’est simplifié. « Artistique » : c’est un choix visuel.', 'AETHER labels what it states. “Observed”: it was measured. “Calculated”: it follows from established equations. “Hypothesis”: we are not sure. “Approximation”: it is simplified. “Artistic”: it is a visual choice.'),
      ],
      enthusiast: [
        definition('Un résultat calculé n’est pas plus sûr que le modèle dont il vient. Le calcul peut être exact et le modèle incomplet : ici, aucun jet ni champ magnétique, alors que de vrais trous noirs en ont.', 'A calculated result is no safer than the model behind it. The calculation can be exact and the model incomplete: here there are no jets nor magnetic fields, while real black holes have some.'),
      ],
      expert: [
        definition('Trois sources d’écart se distinguent : le modèle (Schwarzschild, disque mince), sa résolution numérique (pas fini, simple précision) et l’affichage (compression des contrastes, teinte choisie). L’onglet Modèle les sépare.', 'Three sources of discrepancy are kept apart: the model (Schwarzschild, thin disk), its numerical solution (finite step, single precision) and the display (contrast compression, chosen hue). The Model tab separates them.'),
      ],
    },
    related: ['numericalIntegration', 'schwarzschildMetric', 'rotatingBlackHole'],
  },
} as const satisfies Record<string, Draft>;
