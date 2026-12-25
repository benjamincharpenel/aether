import { approximation, calculated, definition, observed, type Draft } from './draft';

export const RELATIVITY = {
  generalRelativity: {
    category: 'relativity',
    title: ['Relativité générale', 'General relativity'],
    aliases: ['Einstein, gravitation, gravité', 'Einstein, gravitation, gravity'],
    short: ['La théorie de la gravité d’Einstein : la matière courbe l’espace et le temps, et cette courbure guide les mouvements.', 'Einstein’s theory of gravity: matter curves space and time, and this curvature guides motion.'],
    levels: {
      discovery: [
        calculated(['carroll1997'], 'Pour Einstein, la gravité n’est pas une force qui tire. Une masse déforme l’espace et le temps autour d’elle, et les objets suivent cette déformation, comme une bille sur une surface creusée.', 'For Einstein, gravity is not a force that pulls. A mass warps space and time around it, and objects follow the warp, like a marble on a dented surface.'),
        approximation([], 'L’image de la surface creusée aide, mais elle est trompeuse : c’est surtout le temps qui est déformé, et non l’espace seul.', 'The picture of the dented surface helps but misleads: it is mostly time that is warped, not space alone.', [{ fr: 'Limite d’une analogie : elle ne représente que l’espace.', en: 'Limit of an analogy: it only shows space.' }]),
        observed(['ashby2003'], 'Elle sert tous les jours : sans elle, la localisation par satellite dériverait de plusieurs kilomètres par jour.', 'It is used every day: without it, satellite positioning would drift by several kilometres a day.'),
      ],
      enthusiast: [
        observed(['dyson1920', 'gravity2018', 'ashby2003'], 'Ses prédictions ont été vérifiées : déviation de la lumière en 1919, rougissement de la lumière de l’étoile S2 en 2018, avance de 38 microsecondes par jour des horloges GPS.', 'Its predictions have been checked: bending of light in 1919, reddening of the light of the star S2 in 2018, GPS clocks gaining 38 microseconds a day.'),
        calculated(['carroll1997'], 'Loin des masses, elle redonne la gravité de Newton. L’écart devient important quand r se rapproche de r_s.', 'Far from masses, it gives back Newton’s gravity. The difference becomes large as r approaches r_s.'),
      ],
      expert: [
        calculated(['carroll1997'], 'Les équations G_μν = (8πG/c⁴) T_μν relient la courbure au contenu en énergie. La scène utilise une solution du vide, T_μν = 0 : le disque ne courbe pas l’espace-temps.', 'The equations G_μν = (8πG/c⁴) T_μν link curvature to energy content. The scene uses a vacuum solution, T_μν = 0: the disk does not curve spacetime.', ['model:kerrLight']),
      ],
    },
    detailed: ['metric'],
    related: ['spacetime', 'gravitationalLensing', 'timeDilation', 'blackHole', 'gravitationalConstant'],
  },
  spacetime: {
    category: 'relativity',
    title: ['Espace-temps', 'Spacetime'],
    aliases: ['espace temps, courbure', 'space-time, curvature'],
    short: ['L’espace et le temps réunis en un seul ensemble, que la matière peut déformer.', 'Space and time joined into a single whole, which matter can warp.'],
    levels: {
      discovery: [
        definition('Pour donner un rendez-vous, il faut un lieu et une heure : quatre nombres. L’espace-temps est l’ensemble de tous ces « rendez-vous » possibles.', 'To set up a meeting you need a place and a time: four numbers. Spacetime is the set of all possible “meetings”.'),
        calculated(['carroll1997'], 'Près d’une masse, il se déforme : les distances changent, et le temps s’écoule moins vite.', 'Near a mass it warps: distances change, and time runs slower.'),
      ],
      enthusiast: [
        calculated(['carroll1997'], 'Une règle de calcul, la métrique, donne la séparation entre deux événements voisins. Toute la gravité est contenue dans cette règle.', 'A rule, the metric, gives the separation between two nearby events. All of gravity is contained in that rule.'),
      ],
      expert: [
        definition('Variété de dimension 4 munie d’une métrique lorentzienne, ici de signature (−, +, +, +). Les objets libres suivent ses géodésiques.', 'Four-dimensional manifold with a Lorentzian metric, here of signature (−, +, +, +). Free objects follow its geodesics.'),
      ],
    },
    detailed: ['metric'],
    related: ['generalRelativity', 'schwarzschildMetric', 'geodesic', 'timeDilation'],
  },
  schwarzschildMetric: {
    category: 'relativity',
    title: ['Métrique de Schwarzschild', 'Schwarzschild metric'],
    aliases: ['solution de Schwarzschild, modèle', 'Schwarzschild solution, model'],
    symbol: 'ds²',
    short: ['La description exacte, trouvée en 1916, de l’espace et du temps autour d’une masse sphérique qui ne tourne pas.', 'The exact description, found in 1916, of space and time around a spherical mass that does not spin.'],
    levels: {
      discovery: [
        calculated(['schwarzschild1916'], 'C’est le modèle de la scène quand la rotation est à zéro. Il décrit un trou noir parfaitement rond et sans rotation. Un seul nombre le règle : sa masse.', 'This is the model of the scene when rotation is at zero. It describes a perfectly round black hole that does not spin. A single number sets it: its mass.'),
      ],
      enthusiast: [
        calculated(['schwarzschild1916'], 'Elle est valable à l’extérieur de toute masse sphérique, trou noir ou étoile. Le facteur 1 − r_s/r y règle à la fois le rythme des horloges et l’étirement des distances.', 'It holds outside any spherical mass, black hole or star. The factor 1 − r_s/r sets both the rate of clocks and the stretching of distances.'),
      ],
      expert: [
        definition('r est la coordonnée aréolaire : une sphère de coordonnée r a pour aire 4πr². La distance propre radiale entre r₁ et r₂ est plus grande que r₂ − r₁.', 'r is the areal coordinate: a sphere at coordinate r has area 4πr². The proper radial distance between r₁ and r₂ is larger than r₂ − r₁.'),
        approximation([], 'La scène dessine l’espace en coordonnées pseudo-cartésiennes construites sur r. Les rayons sont exacts, mais ces coordonnées ne sont pas des distances mesurées à la règle.', 'The scene draws space in pseudo-Cartesian coordinates built on r. The rays are exact, but these coordinates are not distances measured with a ruler.', ['model:kerrLight']),
      ],
    },
    detailed: ['metric'],
    related: ['schwarzschildRadius', 'eventHorizon', 'geodesic', 'spacetime', 'modelAndApproximation'],
  },
  geodesic: {
    category: 'relativity',
    title: ['Géodésique', 'Geodesic'],
    aliases: ['trajet de la lumière, rayon lumineux', 'path of light, light ray'],
    short: ['Le chemin le plus direct possible dans un espace courbe. C’est celui que suit la lumière.', 'The straightest possible path in a curved space. It is the one light follows.'],
    levels: {
      discovery: [
        definition('Sur le globe terrestre, le trajet le plus court entre deux villes paraît courbe sur une carte. La lumière fait de même près d’un trou noir : elle va tout droit, dans un espace qui ne l’est pas.', 'On the globe, the shortest route between two cities looks curved on a map. Light does the same near a black hole: it goes straight, in a space that is not.'),
      ],
      enthusiast: [
        calculated(['schwarzschild1916'], 'Pour chaque pixel, le programme part de votre œil et remonte le chemin de la lumière jusqu’au disque, au ciel, ou au trou noir.', 'For every pixel, the program starts from your eye and follows the path of light backwards to the disk, the sky or the black hole.'),
      ],
      expert: [
        calculated(['schwarzschild1916'], 'Sans rotation, avec un paramètre affine et en coordonnées pseudo-cartésiennes, la forme d’une géodésique nulle obéit à x″ = −(3/2) r_s h² x/|x|⁵, avec h = |x × x′| constant. C’est exact pour la forme du rayon.', 'Without rotation, with an affine parameter and in pseudo-Cartesian coordinates, the shape of a null geodesic obeys x″ = −(3/2) r_s h² x/|x|⁵, with h = |x × x′| constant. This is exact for the shape of the ray.'),
        approximation([], 'L’[[numericalIntegration|intégration]] est un schéma de Runge-Kutta d’ordre 4, dont le pas est presque un angle constant. Avec rotation, la scène suit une forme équivalente des équations de Kerr, sans difficulté aux pôles.', 'The [[numericalIntegration|integration]] is a fourth-order Runge–Kutta scheme whose step is almost a constant angle. With rotation, the scene follows an equivalent form of the Kerr equations, without trouble at the poles.', ['model:kerrLight']),
      ],
    },
    detailed: ['geodesic'],
    related: ['gravitationalLensing', 'light', 'photonSphere', 'numericalIntegration'],
  },
  gravitationalLensing: {
    category: 'relativity',
    title: ['Lentille gravitationnelle', 'Gravitational lensing'],
    aliases: ['déviation de la lumière, courbure, mirage gravitationnel', 'bending of light, deflection'],
    short: ['La gravité dévie la lumière. Elle agit comme une loupe déformante : on voit même l’arrière du disque, par-dessus le trou noir.', 'Gravity bends light. It acts like a distorting lens: you even see the back of the disk, over the top of the black hole.'],
    levels: {
      discovery: [
        calculated(['luminet1979', 'james2015'], 'L’arche au-dessus de l’ombre est la face arrière du disque. Sa lumière passe par-dessus le trou noir et se courbe vers nous.', 'The arch above the shadow is the far side of the disk. Its light passes over the black hole and bends towards us.'),
        observed(['dyson1920', 'kennefick2007'], 'Le Soleil aussi dévie la lumière, très faiblement. On l’a mesuré sur des étoiles pendant l’éclipse de 1919.', 'The Sun bends light too, very slightly. It was measured on stars during the eclipse of 1919.'),
      ],
      enthusiast: [
        approximation(['luminet1979', 'perlick2022'], 'Un rayon passant très loin du trou noir, à la distance b, est dévié d’un angle proche de 2 r_s / b. À 10 r_s, cette formule donne déjà 15 % de moins que le calcul exact. Plus près, l’angle augmente sans limite.', 'A ray passing very far from the black hole, at a distance b, is bent by an angle close to 2 r_s / b. At 10 r_s, this formula already gives 15 % less than the exact computation. Closer in, the angle grows without limit.', ['model:farField']),
        observed(['dyson1920', 'kennefick2007'], 'La déviation de la lumière par une masse a été mesurée pour la première fois sur des étoiles proches du Soleil, pendant l’éclipse du 29 mai 1919.', 'The bending of light by a mass was first measured on stars seen near the Sun, during the eclipse of 29 May 1919.'),
        approximation([], 'Ici, chaque pixel suit un rayon intégré pas à pas dans l’espace-temps du trou noir, qu’il tourne ou non. Désactivez la lentille dans Expérimenter pour comparer.', 'Here, each pixel follows a ray integrated step by step in the spacetime of the black hole, whether it spins or not. Turn lensing off under Experiment to compare.', ['model:kerrLight']),
      ],
      expert: [
        calculated(['luminet1979'], 'La déviation exacte est une intégrale elliptique, qui diverge comme un logarithme quand b tend vers b_c. Au premier ordre, 2r_s/b ; le terme suivant est (15π/16)(r_s/b)².', 'The exact bending is an elliptic integral, which diverges logarithmically as b tends to b_c. To first order it is 2r_s/b; the next term is (15π/16)(r_s/b)².'),
        approximation([], 'La scène suit la lumière jusqu’au bout, sans cette formule. Seul le moteur de secours, sans rotation, l’utilise hors d’une sphère d’au moins 20 r_s.', 'The scene follows light to the end, without this formula. Only the fallback engine, without rotation, uses it outside a sphere of at least 20 r_s.', ['model:kerrLight', 'model:farField']),
        approximation(['beloborodov2002'], 'Sans rotation, les repères du disque sont posés sur l’image déviée grâce à une formule analytique approchée, juste à 2 % près dans les cas testés. Avec rotation, leur place est trouvée en suivant la lumière.', 'Without rotation, labels on the disk are placed on the bent image with an approximate analytic formula, good to 2% in the cases tested. With rotation, their place is found by following light.', ['model:guides']),
      ],
    },
    main: ['deflection'],
    detailed: ['geodesic'],
    related: ['geodesic', 'photonRing', 'shadow', 'light', 'generalRelativity'],
  },
  timeDilation: {
    category: 'relativity',
    title: ['Dilatation temporelle', 'Time dilation'],
    aliases: ['ralentissement du temps, horloge, temps, dilatation du temps', 'slowing of time, clock, time'],
    short: ['Le temps passe moins vite près d’une masse. Près du trou noir, une horloge prend du retard sur une horloge lointaine.', 'Time runs slower near a mass. Close to the black hole, a clock falls behind a distant one.'],
    levels: {
      discovery: [
        calculated(['carroll1997'], 'Plus une horloge est proche de l’horizon, plus elle retarde. Celui qui la porte ne remarque rien : la différence n’apparaît qu’en comparant deux horloges.', 'The closer a clock is to the horizon, the more it falls behind. Whoever carries it notices nothing: the difference only shows when two clocks are compared.'),
        observed(['ashby2003'], 'L’effet existe aussi sur Terre, minuscule. Les horloges des satellites GPS avancent de 38 microsecondes par jour, et il faut les corriger.', 'The effect exists on Earth too, but tiny. The clocks of GPS satellites gain 38 microseconds a day and must be corrected.'),
      ],
      enthusiast: [
        calculated(['schwarzschild1916'], 'Une horloge immobile au rayon r bat à √(1 − r_s/r) fois le rythme d’une horloge lointaine. À 3 r_s, elle compte 49 minutes quand il s’écoule une heure au loin.', 'A clock at rest at radius r ticks at √(1 − r_s/r) times the rate of a distant one. At 3 r_s, it counts 49 minutes while one hour passes far away.'),
        calculated(['bardeen1972'], 'Une horloge en orbite retarde encore plus, car sa vitesse s’ajoute à l’effet de la gravité : √(1 − 1,5 r_s/r) au total.', 'A clock in orbit falls behind even more, as its speed adds to the effect of gravity: √(1 − 1.5 r_s/r) in total.'),
      ],
      expert: [
        calculated(['schwarzschild1916'], 'Pour un observateur statique, dτ = √(−g_tt) dt/c avec −g_tt/c² = 1 − r_s/r. La même racine donne le [[gravitationalRedshift|décalage]] des fréquences entre deux observateurs statiques.', 'For a static observer, dτ = √(−g_tt) dt/c with −g_tt/c² = 1 − r_s/r. The same root gives the [[gravitationalRedshift|shift]] of frequencies between two static observers.'),
        calculated(['bardeen1972'], 'Autour d’un trou noir en rotation, −g_tt/c² = 1 − 2r/Σ avec Σ = r² + a² cos² θ, en unités GM/c² : dans le plan du disque, l’horloge immobile est la même qu’à rotation nulle. Sous la limite statique, aucune horloge immobile n’existe.', 'Around a rotating black hole, −g_tt/c² = 1 − 2r/Σ with Σ = r² + a² cos² θ, in units GM/c²: in the plane of the disk, the clock at rest is the same as at zero rotation. Below the static limit, no clock at rest exists.', ['model:clocks']),
        approximation([], 'L’horloge locale affichée suppose la caméra immobile. Son propre mouvement est ignoré.', 'The local clock on display assumes a camera at rest. Its own motion is ignored.', ['model:clocks']),
      ],
    },
    main: ['timeDilation'],
    detailed: ['metric'],
    related: ['gravitationalRedshift', 'eventHorizon', 'spacetime', 'second', 'ratio'],
  },
  gravitationalRedshift: {
    category: 'relativity',
    title: ['Décalage gravitationnel vers le rouge', 'Gravitational redshift'],
    aliases: ['redshift, rougissement, décalage vers le rouge', 'redshift, reddening'],
    symbol: 'z',
    short: ['La lumière qui s’éloigne d’une masse perd de l’énergie : elle devient plus rouge et plus faible.', 'Light climbing away from a mass loses energy: it becomes redder and fainter.'],
    levels: {
      discovery: [
        calculated(['carroll1997'], 'Un ballon lancé en l’air ralentit. La lumière, elle, ne peut pas ralentir : elle perd de l’énergie autrement, en changeant de couleur vers le rouge.', 'A ball thrown upwards slows down. Light cannot slow down: it loses energy another way, by shifting in colour towards the red.'),
        observed(['gravity2018'], 'Cet effet, mêlé à celui de la vitesse, a été détecté en 2018 dans la lumière d’une étoile passée tout près du trou noir central de notre galaxie.', 'This effect, mixed with that of speed, was detected in 2018 in the light of a star that passed very close to the central black hole of our galaxy.'),
      ],
      enthusiast: [
        calculated(['schwarzschild1916'], 'Sans rotation, la fréquence reçue au loin est celle émise multipliée par √(1 − r_s/r). Depuis le bord interne du disque, à 3 r_s, elle est réduite de 18 %.', 'Without rotation, the frequency received far away is the emitted one multiplied by √(1 − r_s/r). From the inner edge of the disk, at 3 r_s, it is reduced by 18%.'),
        approximation(['bardeen1972'], 'Avec rotation, l’espace emporte aussi le gaz. AETHER range cet entraînement du côté de l’[[relativisticDoppler|effet Doppler]], et garde ici le seul effet de la profondeur. C’est une convention, pas une mesure.', 'With rotation, space carries the gas along too. AETHER puts this dragging on the side of the [[relativisticDoppler|Doppler effect]], and keeps here the effect of depth alone. It is a convention, not a measurement.', ['model:shifts']),
        observed(['gravity2018'], 'Ce rougissement a été détecté dans la lumière de l’étoile S2 lors de son passage près de Sagittarius A*, en 2018. La mesure porte sur sa somme avec l’effet Doppler transverse, dû à la vitesse de l’étoile.', 'This reddening was detected in the light of the star S2 as it passed near Sagittarius A* in 2018. What is measured is its sum with the transverse Doppler effect, due to the speed of the star.'),
      ],
      expert: [
        calculated(['bardeen1972', 'luminet1979'], 'Sans rotation, pour le gaz en orbite, le facteur total est g = √(1 − r_s/r)/√(1 − r_s/r_obs) × D, D étant le facteur [[relativisticDoppler|Doppler]]. L’intensité bolométrique varie comme g⁴.', 'Without rotation, for orbiting gas, the total factor is g = √(1 − r_s/r)/√(1 − r_s/r_obs) × D, D being the [[relativisticDoppler|Doppler]] factor. Bolometric intensity varies as g⁴.'),
        approximation(['bardeen1972'], 'Avec rotation, le facteur dit gravitationnel est N/N_obs : N = √(ΣΔ/A) est le rythme d’horloge d’un observateur sans moment cinétique à l’endroit du gaz, N_obs = √(−g_tt) celui de la caméra. À rotation nulle, c’est exactement l’expression ci-dessus.', 'With rotation, the factor called gravitational is N/N_obs: N = √(ΣΔ/A) is the clock rate of an observer without angular momentum where the gas is, N_obs = √(−g_tt) that of the camera. At zero rotation, it is exactly the expression above.', ['model:shifts']),
        approximation([], 'À l’écran, la couleur suit un corps noir à température décalée. La teinte de départ étant artistique, la couleur affichée n’est pas une mesure.', 'On screen, colour follows a blackbody at the shifted temperature. As the starting hue is artistic, the displayed colour is not a measurement.', ['model:shifts']),
      ],
    },
    main: ['redshift'],
    related: ['timeDilation', 'relativisticDoppler', 'light', 'electromagneticSpectrum'],
  },
  tidalForces: {
    category: 'relativity',
    title: ['Forces de marée', 'Tidal forces'],
    aliases: ['marée, spaghettification, étirement', 'tides, spaghettification, stretching'],
    short: ['La gravité tire plus fort sur vos pieds que sur votre tête. Près d’un petit trou noir, cette différence étire et déchire.', 'Gravity pulls harder on your feet than on your head. Near a small black hole, that difference stretches and tears.'],
    levels: {
      discovery: [
        calculated([], 'C’est le même effet qui fait monter les océans : la Lune attire davantage le côté proche de la Terre que le côté opposé.', 'It is the same effect that raises the oceans: the Moon pulls the near side of Earth more than the far side.', ['formula:tide']),
        calculated([], 'Curieusement, plus un trou noir est gros, plus son bord est doux. Essayez : passez de Cygnus X-1 à M87* dans Expérimenter.', 'Curiously, the bigger a black hole, the gentler its edge. Try it: go from Cygnus X-1 to M87* under Experiment.', ['formula:tide']),
      ],
      enthusiast: [
        calculated([], 'L’étirement varie comme M/r³. À l’horizon, r étant proportionnel à M, il varie comme 1/M².', 'The stretch varies as M/r³. At the horizon, as r is proportional to M, it varies as 1/M².', ['formula:tide']),
      ],
      expert: [
        calculated(['carroll1997'], 'Pour un corps en chute libre radiale, l’équation de déviation géodésique donne Δa = 2GMℓ/r³ dans la direction radiale et −GMℓ/r³ dans les autres, exactement comme chez Newton avec r aréolaire.', 'For a body in radial free fall, the geodesic deviation equation gives Δa = 2GMℓ/r³ radially and −GMℓ/r³ sideways, exactly as in Newton’s theory with areal r.', ['formula:tide']),
      ],
    },
    main: ['tide'],
    related: ['eventHorizon', 'standardGravity', 'freeFall', 'cygnusX1'],
  },
  freeFall: {
    category: 'relativity',
    title: ['Chute libre', 'Free fall'],
    aliases: ['apesanteur, orbite', 'weightlessness, orbit'],
    short: ['Tomber sans que rien ne retienne. Être en orbite, c’est tomber en permanence à côté de l’astre.', 'Falling with nothing holding you back. To be in orbit is to keep falling past the body.'],
    levels: {
      discovery: [
        definition('Dans la Station spatiale, les astronautes flottent parce qu’ils tombent en même temps que leur vaisseau. En tombant dans un trou noir, on ne sentirait pas non plus son poids.', 'In the Space Station, astronauts float because they fall along with their ship. Falling into a black hole, you would not feel your weight either.'),
        approximation([], 'La caméra d’AETHER ne tombe pas : elle reste immobile, comme retenue par un moteur.', 'The camera of AETHER does not fall: it stays at rest, as if held by an engine.', ['model:clocks']),
      ],
      enthusiast: [
        definition('L’idée qu’une chute libre est localement indiscernable de l’absence de gravité est le principe d’équivalence, point de départ de la relativité générale.', 'The idea that free fall is locally indistinguishable from the absence of gravity is the equivalence principle, the starting point of general relativity.'),
      ],
      expert: [
        calculated(['carroll1997'], 'Un corps lâché au repos de très loin atteint r avec la vitesse √(r_s/r) c, mesurée par un observateur statique local. Elle tend vers c à l’horizon, qu’il franchit en un temps propre fini.', 'A body released at rest from very far reaches r at speed √(r_s/r) c, measured by a local static observer. It tends to c at the horizon, which it crosses in a finite proper time.', [{ fr: 'Énergie conservée égale à l’énergie de masse, dans la métrique de Schwarzschild.', en: 'Conserved energy equal to the rest-mass energy, in the Schwarzschild metric.' }, 'formula:metric']),
      ],
    },
    related: ['tidalForces', 'geodesic', 'eventHorizon', 'generalRelativity'],
  },
} as const satisfies Record<string, Draft>;
