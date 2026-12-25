import { approximation, artistic, calculated, definition, hypothesis, observed, type Draft } from './draft';

export const BLACK_HOLES = {
  blackHole: {
    category: 'blackHoles',
    title: ['Trou noir', 'Black hole'],
    aliases: ['trous noirs, astre compact', 'black holes, compact object'],
    short: ['Une région de l’espace où la gravité est si forte que rien ne peut en ressortir, pas même la lumière.', 'A region of space where gravity is so strong that nothing can get back out, not even light.'],
    levels: {
      discovery: [
        definition('Un trou noir n’est pas un trou : c’est énormément de matière dans très peu de place. Sa frontière s’appelle l’[[eventHorizon|horizon]].', 'A black hole is not a hole: it is an enormous amount of matter in very little room. Its boundary is called the [[eventHorizon|horizon]].'),
        calculated(['carroll1997'], 'De loin, il attire comme n’importe quel astre de même masse. Il n’aspire pas tout autour de lui : si le Soleil devenait un trou noir, la Terre garderait la même orbite.', 'From afar, it pulls like any other body of the same mass. It does not suck in everything around it: if the Sun became a black hole, Earth would keep the same orbit.'),
        observed(['eht2019', 'gravity2022'], 'On ne le voit pas lui-même. On voit la matière chaude qui l’entoure, et le mouvement des étoiles proches.', 'We do not see the hole itself. We see the hot matter around it, and the motion of nearby stars.'),
      ],
      enthusiast: [
        calculated(['carroll1997'], 'Trois nombres suffisent à décrire un trou noir isolé : sa masse, sa rotation et sa charge électrique. Celui de cette scène n’a qu’une masse.', 'Three numbers are enough to describe an isolated black hole: its mass, its spin and its electric charge. The one in this scene only has a mass.'),
        observed(['millerjones2021', 'eht2019'], 'On connaît des trous noirs stellaires, comme [[cygnusX1|Cygnus X-1]] (21 [[solarMass|masses solaires]]), et des trous noirs supermassifs, comme [[messier87|M87*]] (6,5 milliards).', 'Stellar black holes are known, such as [[cygnusX1|Cygnus X-1]] (21 [[solarMass|solar masses]]), and supermassive ones, such as [[messier87|M87*]] (6.5 billion).'),
      ],
      expert: [
        calculated(['schwarzschild1916', 'carroll1997'], 'Le modèle est la solution du vide, statique et à symétrie sphérique, des équations d’Einstein. Le seul paramètre est M, qui n’est qu’une échelle : en unités de r_s, tous les trous noirs de Schwarzschild sont identiques.', 'The model is the static, spherically symmetric vacuum solution of the Einstein equations. The only parameter is M, a mere scale: in units of r_s, all Schwarzschild black holes are identical.'),
        approximation(['james2015'], 'La [[rotatingBlackHole|rotation]] et la masse du disque sont négligées. La charge des trous noirs réels est supposée négligeable.', '[[rotatingBlackHole|Rotation]] and the mass of the disk are neglected. The charge of real black holes is assumed to be negligible.'),
      ],
    },
    main: ['schwarzschildRadius'],
    detailed: ['metric'],
    related: ['eventHorizon', 'shadow', 'accretionDisk', 'singularity', 'schwarzschildRadius', 'rotatingBlackHole'],
  },
  eventHorizon: {
    category: 'blackHoles',
    title: ['Horizon des événements', 'Event horizon'],
    aliases: ['horizon, point de non-retour, frontière', 'horizon, point of no return, boundary'],
    short: ['La frontière du trou noir. Une fois franchie, impossible de revenir ou d’envoyer un signal. Ce n’est pas une surface solide.', 'The boundary of the black hole. Once crossed, there is no coming back and no sending a signal. It is not a solid surface.'],
    levels: {
      discovery: [
        calculated(['carroll1997'], 'L’horizon est une limite invisible. En deçà, tous les chemins mènent vers l’intérieur, même ceux de la lumière.', 'The horizon is an invisible limit. Inside it, every path leads inwards, even those of light.'),
        calculated(['perlick2022'], 'On ne le voit pas dans la scène. La tache noire au centre est l’[[shadow|ombre]], 2,6 fois plus large que lui, vue de loin et sans rotation.', 'You cannot see it in the scene. The dark patch in the centre is the [[shadow|shadow]], 2.6 times wider than the horizon, from afar and without rotation.', ['formula:shadowFar']),
        calculated(['carroll1997'], 'Rien ne marque son passage : pour un trou noir géant, un voyageur le franchirait sans rien sentir de particulier.', 'Nothing marks its crossing: for a giant black hole, a traveller would pass it without feeling anything special.', ['formula:tide']),
      ],
      enthusiast: [
        calculated(['carroll1997'], 'Sans rotation, l’horizon des événements est la surface de rayon r_s = 2GM/c². Ce rayon est [[inverseProportion|proportionnel à la masse]] : 2,95 km par [[solarMass|masse solaire]].', 'Without rotation, the event horizon is the surface of radius r_s = 2GM/c². This radius is [[inverseProportion|proportional to mass]]: 2.95 km per [[solarMass|solar mass]].', ['formula:schwarzschildRadius']),
        calculated(['bardeen1972'], 'Un horizon qui tourne a deux tailles, à masse égale. Son tour à l’équateur, 2π r_s, reste le même quelle que soit la rotation. La coordonnée r qui le désigne, elle, passe de 1 r_s à 0,53 à la rotation 0,998 : loin du trou noir, r mesure le tour des cercles, mais près de lui la rotation agrandit ce tour. Un même tour porte donc un r plus petit.', 'A rotating horizon has two sizes, for one mass. Its girth at the equator, 2π r_s, stays the same whatever the spin. The coordinate r that names it goes from 1 r_s to 0.53 at a spin of 0.998: far from the black hole, r measures the girth of circles, but close to it rotation makes that girth larger. The same girth then bears a smaller r.', ['formula:horizonKerr']),
        definition('Ne pas confondre ces deux tailles avec le diamètre apparent de l’[[shadow|ombre]], un angle qui dépend de l’endroit d’où l’on regarde.', 'Not to be confused with the apparent size of the [[shadow|shadow]], an angle that depends on where one looks from.'),
        calculated(['carroll1997'], 'À l’approche de l’horizon, une horloge immobile paraît ralentir sans limite pour un observateur lointain, et sa lumière rougit jusqu’à disparaître.', 'Near the horizon, a clock at rest appears to slow down without limit for a distant observer, and its light reddens until it vanishes.'),
        calculated([], 'Les [[tidalForces|forces de marée]] à l’horizon sont d’autant plus faibles que le trou noir est massif : elles varient comme 1/M².', '[[tidalForces|Tidal forces]] at the horizon are weaker for more massive black holes: they vary as 1/M².', ['formula:tide']),
      ],
      expert: [
        calculated(['carroll1997'], 'En r = r_s, le coefficient de dt² s’annule et celui de dr² diverge. C’est une singularité de coordonnées, que d’autres coordonnées font disparaître : la courbure y reste finie. L’horizon est une surface de genre lumière.', 'At r = r_s, the coefficient of dt² vanishes and that of dr² diverges. This is a coordinate singularity, removed by other coordinates: curvature stays finite there. The horizon is a null surface.'),
        calculated(['bardeen1972'], 'Avec rotation, l’horizon est en r₊ = (GM/c²)(1 + √(1 − a²)) : la coordonnée tend vers la moitié de r_s à rotation extrême. Le tour d’un cercle équatorial vaut 2π√g_φφ, avec g_φφ = r² + a² + 2a²/r, plus grand que r². Sur l’horizon il vaut 2π r_s, quel que soit a, tandis que le tour par les pôles diminue : la surface s’aplatit.', 'With rotation, the horizon lies at r₊ = (GM/c²)(1 + √(1 − a²)): the coordinate tends to half of r_s at extreme spin. The girth of an equatorial circle is 2π√g_φφ, with g_φφ = r² + a² + 2a²/r, larger than r². On the horizon it is 2π r_s, whatever a, while the girth through the poles shrinks: the surface flattens.', ['formula:horizonKerr', { fr: 'g_φφ(r₊, θ = π/2) = (r₊² + a²)²/r₊² = 4, car r₊² + a² = 2r₊ (GM/c² = 1).', en: 'g_φφ(r₊, θ = π/2) = (r₊² + a²)²/r₊² = 4, as r₊² + a² = 2r₊ (GM/c² = 1).' }]),
        approximation([], 'Dans la scène, un rayon n’est suivi que s’il peut revenir ou rencontrer le disque. L’horizon lui-même n’est jamais atteint par le calcul.', 'In the scene, a ray is only followed if it can come back or meet the disk. The computation never reaches the horizon itself.', ['model:kerrLight']),
      ],
    },
    main: ['schwarzschildRadius'],
    detailed: ['horizonKerr', 'metric', 'tide'],
    related: ['shadow', 'photonSphere', 'schwarzschildRadius', 'timeDilation', 'tidalForces', 'singularity'],
  },
  shadow: {
    category: 'blackHoles',
    title: ['Ombre du trou noir', 'Shadow of the black hole'],
    aliases: ['silhouette, tache noire', 'silhouette, dark patch'],
    short: ['La tache noire au centre de l’image. Aucune lumière ne nous arrive de ces directions. Elle est plus grande que l’horizon.', 'The dark patch in the centre of the image. No light reaches us from those directions. It is larger than the horizon.'],
    levels: {
      discovery: [
        calculated(['synge1966', 'luminet1979', 'perlick2022'], 'L’ombre n’est pas un objet : c’est une absence de lumière. Le trou noir avale aussi les rayons qui passent un peu à côté de lui, si bien que la tache est 2,6 fois plus large que l’[[eventHorizon|horizon]], vue de loin et sans rotation.', 'The shadow is not an object: it is missing light. The black hole also swallows rays that pass slightly beside it, so the patch is 2.6 times wider than the [[eventHorizon|horizon]], seen from afar and without rotation.'),
        observed(['eht2019', 'eht2022'], 'En 2019, des télescopes répartis sur toute la Terre ont montré pour la première fois celle d’un trou noir, dans la galaxie M87.', 'In 2019, telescopes spread across the whole Earth showed the shadow of a black hole for the first time, in the galaxy M87.'),
      ],
      enthusiast: [
        calculated(['synge1966', 'luminet1979', 'perlick2022'], 'Sans rotation, tout rayon lumineux visant à moins de 2,6 r_s du centre est capturé. Vue de loin, l’ombre est donc 2,6 fois plus large que l’horizon.', 'Without rotation, any light ray aimed closer than 2.6 r_s to the centre is captured. From far away, the shadow is therefore 2.6 times wider than the horizon.'),
        calculated(['synge1966', 'perlick2022'], 'Sa taille apparente grandit quand on s’approche. Sans rotation, pour un observateur immobile à 1,5 r_s, elle couvre exactement la moitié du ciel.', 'Its apparent size grows as you approach. Without rotation, for an observer at rest at 1.5 r_s, it covers exactly half the sky.'),
        calculated(['bardeen1972', 'james2015'], 'Quand le trou noir tourne, elle n’est plus ronde et n’a donc plus un diamètre, mais une largeur et une hauteur. La lumière qui tourne avec lui peut passer plus près : ce bord s’aplatit. Vue le long de l’axe, elle reste ronde.', 'When the black hole spins, it is no longer round, so it has no single diameter, but a width and a height. Light turning with the hole can pass closer: that edge flattens. Seen along the axis, it stays round.', ['model:kerrLight']),
        observed(['eht2019', 'eht2022'], 'L’Event Horizon Telescope a mesuré un anneau de 42 ± 3 [[microarcsecond|microsecondes d’arc]] autour de M87*, et de 51,8 ± 2,3 autour de Sagittarius A*. L’anneau entoure l’ombre ; il n’en est pas exactement le bord.', 'The Event Horizon Telescope measured a ring of 42 ± 3 [[microarcsecond|microarcseconds]] around M87*, and 51.8 ± 2.3 around Sagittarius A*. The ring surrounds the shadow; it is not exactly its edge.'),
      ],
      expert: [
        calculated(['synge1966', 'perlick2022'], 'Sans rotation, le bord est la courbe critique, de paramètre d’impact b_c = (3√3/2) r_s. Pour un observateur statique en r : sin α = (b_c/r) √(1 − r_s/r), avec α > π/2 si r < 1,5 r_s.', 'Without rotation, the edge is the critical curve, with impact parameter b_c = (3√3/2) r_s. For a static observer at r: sin α = (b_c/r) √(1 − r_s/r), with α > π/2 if r < 1.5 r_s.'),
        calculated(['perlick2022', 'grallaLupsasca2020'], 'Avec rotation, le bord est formé par les orbites sphériques de la lumière, une par rayon de la région photonique. AETHER le trace ainsi, sans suivre de rayon, puis le compare à l’image dans ses tests.', 'With rotation, the edge is formed by the spherical orbits of light, one per radius of the photon region. AETHER draws it that way, without following any ray, then compares it with the picture in its tests.', ['model:kerrLight', 'model:guides']),
        calculated(['gralla2019'], 'La zone sombre d’une image réelle dépend aussi de l’endroit où le gaz émet. Elle ne coïncide pas toujours avec la courbe critique : si l’émission descend jusqu’à l’horizon, la région noire est nettement plus petite.', 'The dark area of a real image also depends on where the gas emits. It does not always match the critical curve: if emission reaches down to the horizon, the dark region is clearly smaller.'),
        approximation([], 'Contrôle : dans les tests, sans rotation, l’ombre affichée à 12 et 23 r_s a la taille prévue à moins de 3 % près.', 'Check: in the tests, without rotation, the shadow displayed at 12 and 23 r_s has the predicted size to within 3%.', ['model:lightPaths']),
      ],
    },
    main: ['shadowFar'],
    detailed: ['shadowNear'],
    related: ['eventHorizon', 'photonSphere', 'photonRing', 'gravitationalLensing', 'eventHorizonTelescope', 'apparentSize'],
  },
  photonSphere: {
    category: 'blackHoles',
    title: ['Sphère de photons', 'Photon sphere'],
    aliases: ['région photonique, sphère photonique, orbite des photons', 'photon region, photon orbit, light sphere'],
    short: ['Là où la lumière peut faire le tour du trou noir. S’il ne tourne pas, c’est une sphère, à 1,5 fois le rayon de l’horizon. S’il tourne, c’est une région, épaisse.', 'Where light can go all the way round the black hole. If it does not spin, this is a sphere, at 1.5 times the radius of the horizon. If it spins, it is a region, with a thickness.'],
    levels: {
      discovery: [
        calculated(['bardeen1972', 'carroll1997'], 'Près du trou noir, la gravité courbe tellement la lumière qu’elle peut faire le tour. Sans rotation, cela n’arrive qu’à une distance : c’est la sphère de photons. Quand le trou noir tourne, chaque direction a la sienne, et la sphère devient une région.', 'Near the black hole, gravity bends light so much that it can go all the way round. Without rotation, this happens at one distance only: the photon sphere. When the black hole spins, each direction has its own, and the sphere becomes a region.'),
        calculated(['bardeen1972', 'carroll1997'], 'C’est un lieu dans l’espace, pas une chose visible. À ne pas confondre avec l’[[photonRing|anneau de photons]], qui est une image, ni avec l’[[eventHorizon|horizon]], situé plus près.', 'It is a place in space, not something you can see. Do not confuse it with the [[photonRing|photon ring]], which is an image, nor with the [[eventHorizon|horizon]], which lies closer in.'),
      ],
      enthusiast: [
        calculated(['bardeen1972', 'carroll1997'], 'Sans rotation, à 1,5 r_s, la lumière peut suivre une orbite circulaire. Cette orbite est instable : le moindre écart la fait tomber ou s’échapper.', 'Without rotation, at 1.5 r_s, light can follow a circular orbit. That orbit is unstable: the slightest offset makes it fall in or escape.'),
        calculated(['bardeen1972', 'perlick2022'], 'Quand le trou noir tourne, il n’y a plus une sphère mais une région photonique, épaisse, entre l’orbite de la lumière qui tourne avec lui et celle qui tourne à contresens. À 0,998, dans le plan du disque : 0,54 et 2 r_s.', 'When the black hole spins, there is no longer a sphere but a photon region, with a thickness, between the orbit of light turning with it and that of light turning the other way. At 0.998, in the plane of the disk: 0.54 and 2 r_s.', ['model:kerrLight']),
        calculated(['synge1966', 'perlick2022'], 'Les rayons qui frôlent cette sphère, ou cette région, dessinent le bord de l’[[shadow|ombre]]. C’est pourquoi, sans rotation et vue de loin, l’ombre paraît avoir un rayon de 2,6 r_s et non de 1,5 : la lumière est encore déviée en repartant.', 'Rays that graze this sphere, or this region, draw the edge of the [[shadow|shadow]]. This is why, without rotation and from afar, the shadow appears to have a radius of 2.6 r_s and not 1.5: light is bent again on its way out.'),
      ],
      expert: [
        calculated(['bardeen1972', 'carroll1997'], 'C’est le maximum du potentiel effectif des photons, (1 − r_s/r) h²/r², atteint en r = 3r_s/2 quel que soit h. Autour d’un trou noir en rotation, ce rayon unique devient une famille d’orbites.', 'It is the maximum of the effective potential of photons, (1 − r_s/r) h²/r², reached at r = 3r_s/2 for any h. Around a rotating black hole, this single radius becomes a family of orbits.'),
        approximation([], 'Sans rotation, le cercle affiché par les repères a le rayon de la sphère sans déviation de la lumière. Il sert à situer, pas à montrer ce que l’on verrait. Avec rotation, aucun cercle n’est affiché : seul le bord de l’ombre, que cette région dessine, est tracé.', 'Without rotation, the circle drawn by the guides has the radius of the sphere without any bending of light. It is there to locate, not to show what one would see. With rotation, no circle is drawn: only the edge of the shadow, which this region shapes, is outlined.', ['model:guides']),
      ],
    },
    main: ['photonSphere'],
    detailed: ['geodesic'],
    related: ['photonRing', 'shadow', 'eventHorizon', 'photon', 'geodesic'],
  },
  photonRing: {
    category: 'blackHoles',
    title: ['Anneau de photons', 'Photon ring'],
    aliases: ['anneau de lumière, images secondaires', 'light ring, secondary images'],
    short: ['Le mince fil lumineux qui borde l’ombre. C’est de la lumière qui a contourné le trou noir avant de nous parvenir.', 'The thin bright line around the shadow. It is light that went around the black hole before reaching us.'],
    levels: {
      discovery: [
        calculated(['luminet1979', 'nasa2019'], 'Une partie de la lumière du disque fait un demi-tour, ou plus, autour du trou noir avant d’arriver à nos yeux. Elle dessine ce fin contour.', 'Part of the light of the disk makes half a turn, or more, around the black hole before it reaches our eyes. It draws this thin outline.'),
        calculated(['luminet1979'], 'L’anneau est donc une image très comprimée du [[accretionDisk|disque]], pas un objet posé là.', 'The ring is therefore a very squeezed image of the [[accretionDisk|disk]], not an object sitting there.'),
      ],
      enthusiast: [
        calculated(['luminet1979', 'nasa2019'], 'L’anneau est une superposition d’images du disque de plus en plus fines, une par demi-tour supplémentaire. Elles s’accumulent contre le bord de l’ombre.', 'The ring is a stack of ever thinner images of the disk, one for each additional half turn. They pile up against the edge of the shadow.'),
        calculated(['gralla2019'], 'Malgré son éclat apparent, il contribue peu à la lumière totale, car il est extrêmement mince.', 'Despite its apparent brightness, it adds little to the total light, because it is extremely thin.'),
      ],
      expert: [
        calculated(['gralla2019'], 'Certains auteurs distinguent l’anneau de lentille (rayons coupant deux fois le plan du disque, 5,02 M < b < 6,17 M vu de face) et l’anneau de photons proprement dit (trois fois ou plus, 5,19 M < b < 5,23 M), en unités G = c = 1.', 'Some authors separate the lensing ring (rays crossing the disk plane twice, 5.02 M < b < 6.17 M seen face-on) from the photon ring proper (three times or more, 5.19 M < b < 5.23 M), in units G = c = 1.'),
        approximation([], 'Plus fin qu’un pixel, il est lissé ici par plusieurs rayons par pixel, davantage quand la qualité monte. Les images d’ordre élevé, encore plus fines, ne sont pas résolues.', 'Thinner than a pixel, it is smoothed here with several rays per pixel, more as quality rises. Higher-order images, thinner still, are not resolved.', ['model:kerrLight']),
      ],
    },
    main: ['photonSphere', 'shadowFar'],
    related: ['photonSphere', 'shadow', 'gravitationalLensing', 'accretionDisk'],
  },
  isco: {
    category: 'blackHoles',
    title: ['Dernière orbite stable', 'Last stable orbit'],
    aliases: ['ISCO, orbite circulaire stable la plus interne, 6GM/c²', 'ISCO, innermost stable circular orbit'],
    symbol: 'r_isco',
    short: ['L’orbite circulaire la plus proche qui soit stable. Plus près, le moindre écart fait plonger la matière.', 'The closest circular orbit that is stable. Any closer, the slightest deviation sends matter plunging.'],
    levels: {
      discovery: [
        calculated(['bardeen1972', 'carroll1997'], 'Autour d’une planète, un satellite peut tourner au ras de l’air. Autour d’un trou noir, non : trop près, l’orbite n’est plus stable. Au moindre écart, la matière plonge.', 'Around a planet, a satellite can turn just above the air. Around a black hole, it cannot: too close in, the orbit is no longer stable. At the slightest deviation, matter plunges.'),
        calculated(['bardeen1972', 'carroll1997'], 'C’est là que s’arrête le bord intérieur du disque : à trois fois le rayon de l’horizon si le trou noir ne tourne pas, bien plus près s’il tourne vite dans le même sens que le gaz.', 'This is where the inner edge of the disk stops: at three times the radius of the horizon if the black hole does not spin, much closer if it spins fast the same way as the gas.'),
      ],
      enthusiast: [
        calculated(['bardeen1972', 'carroll1997'], 'Pour un trou noir sans rotation, la dernière orbite circulaire stable se trouve à 3 r_s. Le bord interne du disque suit cette orbite par défaut, quelle que soit la rotation.', 'For a non-rotating black hole, the innermost stable circular orbit lies at 3 r_s. The inner edge of the disk follows this orbit by default, whatever the rotation.'),
        calculated(['bardeen1972'], 'En descendant jusque-là, la matière libère 5,7 % de son énergie de masse. À la rotation extrême, dans le même sens, ce serait 42 % ; en sens contraire, 3,8 %.', 'On its way down to that point, matter releases 5.7% of its rest-mass energy. At the extreme rotation, the same way round, it would be 42%; the other way, 3.8%.'),
        hypothesis(['narayan1994', 'abramowicz2013'], 'À faible débit, le disque mince s’interromprait plus loin et laisserait place à un gaz chaud et ténu. Le réglage du rayon interne permet d’en voir l’effet.', 'At low inflow, the thin disk is thought to stop farther out and give way to hot, tenuous gas. The inner radius control shows the effect.'),
      ],
      expert: [
        calculated(['bardeen1972', 'carroll1997'], 'Sans rotation, c’est le point d’inflexion du potentiel effectif d’une particule massive, V² = (1 − r_s/r)(1 + L²/r²c²), où minimum et maximum se confondent : r = 6GM/c² et L = √3 r_s c par unité de masse.', 'Without rotation, it is the inflection point of the effective potential of a massive particle, V² = (1 − r_s/r)(1 + L²/r²c²), where minimum and maximum merge: r = 6GM/c² and L = √3 r_s c per unit mass.'),
        calculated(['bardeen1972', 'carroll1997'], 'Entre 1,5 et 3 r_s, des orbites circulaires existent mais sont instables. L’énergie de liaison à 3 r_s donne le rendement η = 1 − √(8/9).', 'Between 1.5 and 3 r_s, circular orbits exist but are unstable. The binding energy at 3 r_s gives the efficiency η = 1 − √(8/9).'),
      ],
    },
    main: ['isco', 'period'],
    detailed: ['iscoKerr', 'periodKerr', 'efficiency', 'orbitalSpeed'],
    related: ['accretionDisk', 'angularMomentum', 'photonSphere', 'rotatingBlackHole', 'frameDragging', 'schwarzschildRadius'],
  },
  singularity: {
    category: 'blackHoles',
    title: ['Singularité', 'Singularity'],
    aliases: ['centre du trou noir', 'centre of the black hole'],
    short: ['Le centre du trou noir selon la théorie, où la densité deviendrait infinie. Personne ne sait ce qui s’y passe vraiment.', 'The centre of the black hole according to theory, where density would become infinite. Nobody knows what really happens there.'],
    levels: {
      discovery: [
        hypothesis(['nasaAnatomy'], 'D’après la relativité générale, toute la matière avalée finit écrasée en un point. Un résultat infini signale surtout que la théorie atteint ses limites.', 'According to general relativity, all swallowed matter ends up crushed to a point. An infinite result mostly signals that the theory has reached its limits.'),
        definition('Elle est cachée derrière l’[[eventHorizon|horizon]] : rien de ce qui s’y passe ne peut être vu. Cette scène ne la montre pas.', 'It is hidden behind the [[eventHorizon|horizon]]: nothing that happens there can be seen. This scene does not show it.'),
      ],
      enthusiast: [
        calculated(['carroll1997'], 'En r = 0, la courbure de l’espace-temps devient infinie. Après l’horizon, la singularité n’est plus un lieu mais un moment : elle est dans l’avenir de tout ce qui est entré.', 'At r = 0, the curvature of spacetime becomes infinite. Past the horizon, the singularity is no longer a place but a moment: it lies in the future of everything that went in.'),
        hypothesis(['carroll1997'], 'On pense qu’une théorie quantique de la gravitation la remplacerait par autre chose. Une telle théorie n’est pas encore établie.', 'A quantum theory of gravity is thought to replace it with something else. No such theory is established yet.'),
      ],
      expert: [
        calculated(['carroll1997'], 'L’invariant de Kretschmann vaut K = 12 r_s²/r⁶ : fini en r = r_s, divergent en r = 0. La singularité est donc physique dans la théorie classique, contrairement à celle de l’horizon.', 'The Kretschmann invariant is K = 12 r_s²/r⁶: finite at r = r_s, divergent at r = 0. The singularity is therefore physical in the classical theory, unlike the one at the horizon.', [{ fr: 'Calcul direct des composantes de la courbure à partir de la métrique, refait en calcul formel.', en: 'Direct computation of the curvature components from the metric, redone with computer algebra.' }, 'formula:metric']),
      ],
    },
    detailed: ['metric'],
    related: ['blackHole', 'eventHorizon', 'generalRelativity', 'spacetime'],
  },
  hawkingRadiation: {
    category: 'blackHoles',
    title: ['Rayonnement de Hawking', 'Hawking radiation'],
    aliases: ['température de Hawking, évaporation', 'Hawking temperature, evaporation'],
    symbol: 'T_H',
    short: ['Une lumière très faible que les trous noirs devraient émettre selon la théorie. Elle n’a jamais été observée.', 'A very faint glow that black holes should emit according to theory. It has never been observed.'],
    levels: {
      discovery: [
        hypothesis(['hawking1975', 'page2004'], 'En 1975, Stephen Hawking a calculé qu’un trou noir devait rayonner comme un corps à peine tiède. Plus il est gros, plus il est froid.', 'In 1975, Stephen Hawking calculated that a black hole should glow like a barely warm body. The bigger it is, the colder it is.'),
        hypothesis(['hawking1975', 'fixsen2009'], 'Pour les trous noirs connus, cette température est bien plus basse que celle du vide intergalactique. Impossible à détecter aujourd’hui.', 'For known black holes, that temperature is far below that of intergalactic space. It cannot be detected today.'),
      ],
      enthusiast: [
        hypothesis(['hawking1975', 'page2004'], 'La température est inversement proportionnelle à la masse : 6 × 10⁻⁸ K pour une masse solaire. Un trou noir isolé perdrait ainsi de la masse, avec une lenteur extrême.', 'The temperature is inversely proportional to mass: 6 × 10⁻⁸ K for one solar mass. An isolated black hole would thus lose mass, extremely slowly.'),
      ],
      expert: [
        hypothesis(['hawking1975', 'page2004'], 'Résultat semi-classique : champ quantique sur un espace-temps fixe. T_H = ħκ/(2πck_B), où κ = c⁴/(4GM) est la gravité de surface. La rétroaction sur la métrique est négligée.', 'Semi-classical result: a quantum field on a fixed spacetime. T_H = ħκ/(2πck_B), where κ = c⁴/(4GM) is the surface gravity. Back-reaction on the metric is neglected.'),
      ],
    },
    main: ['hawking'],
    related: ['blackbody', 'eventHorizon', 'planckConstant', 'boltzmannConstant'],
  },
  rotatingBlackHole: {
    category: 'blackHoles',
    title: ['Trou noir en rotation', 'Rotating black hole'],
    aliases: ['Kerr, métrique de Kerr, spin', 'Kerr, Kerr metric, spin'],
    symbol: 'a',
    short: ['Un trou noir qui tourne sur lui-même et entraîne l’espace autour de lui. Dans Expérimenter, « Rotation du trou noir » en compare plusieurs.', 'A black hole that spins and drags space around with it. Under Experiment, “Black hole spin” compares several of them.'],
    levels: {
      discovery: [
        hypothesis(['millerjones2021'], 'On s’attend à ce que presque tous les trous noirs réels tournent, comme les étoiles dont ils sont issus.', 'Almost all real black holes are expected to spin, like the stars they come from.', [{ fr: 'Conservation du moment cinétique lors de l’effondrement. Fréquence réelle inconnue.', en: 'Conservation of angular momentum during collapse. Actual frequency unknown.' }]),
        calculated(['bardeen1972', 'james2015'], 'À côté d’un trou noir immobile de même masse, son [[shadow|ombre]] est décalée et aplatie d’un côté. Si le disque tourne dans le même sens, ses [[isco|orbites stables]] descendent bien plus près.', 'Next to a black hole at rest of the same mass, its [[shadow|shadow]] is shifted and flattened on one side. If the disk turns the same way, its [[isco|stable orbits]] reach much closer in.', ['model:kerrLight']),
      ],
      enthusiast: [
        calculated(['bardeen1972'], 'Dans le sens de la rotation, plus elle est rapide, plus la dernière orbite stable est proche de l’horizon. La matière libère alors jusqu’à 42 % de son énergie de masse, contre 5,7 % sans rotation.', 'In the direction of spin, the faster it is, the closer the last stable orbit lies to the horizon. Matter then releases up to 42% of its rest-mass energy, against 5.7% without rotation.'),
        calculated(['bardeen1972'], 'En sens contraire, on parle d’un disque rétrograde : la dernière orbite stable est plus loin, jusqu’à 4,5 r_s, et le disque cède moins d’énergie.', 'The other way round, the disk is called retrograde: the last stable orbit lies farther out, up to 4.5 r_s, and the disk gives up less energy.'),
        calculated(['thorne1974'], 'Le curseur s’arrête à 0,998 fois la valeur extrême. D’après Thorne (1974), la lumière du disque avalée par le trou noir l’empêche de tourner plus vite.', 'The slider stops at 0.998 times the extreme value. According to Thorne (1974), the light of the disk swallowed by the black hole keeps it from spinning faster.'),
      ],
      expert: [
        calculated(['kerr1963', 'carter1968', 'bardeen1972'], 'La métrique de Kerr dépend de M et du paramètre a = J/Mc, borné par GM/c² ; AETHER affiche a rapporté à cette borne. Les géodésiques n’y sont plus planes : elles gardent l’énergie, le moment axial et la constante de Carter.', 'The Kerr metric depends on M and on the parameter a = J/Mc, bounded by GM/c²; AETHER displays a over that bound. Its geodesics are no longer planar: they keep the energy, the axial momentum and the Carter constant.'),
        approximation([], 'Chaque valeur est un espace-temps stationnaire, comparé aux autres. Passer de l’une à l’autre à l’écran n’est pas une évolution : aucun gain de moment cinétique n’est calculé. L’axe du disque et celui du trou noir sont confondus.', 'Each value is a stationary spacetime, compared with the others. Going from one to another on screen is not an evolution: no gain of angular momentum is computed. The axes of the disk and of the hole are one.', ['model:kerrLight', 'model:kerrOrbits']),
      ],
    },
    main: ['horizonKerr'],
    detailed: ['iscoKerr', 'staticLimit'],
    related: ['blackHole', 'frameDragging', 'ergosphere', 'isco', 'shadow', 'angularMomentum', 'modelAndApproximation'],
  },
  ergosphere: {
    category: 'blackHoles',
    title: ['Ergosphère', 'Ergosphere'],
    aliases: ['limite statique, ergorégion', 'static limit, ergoregion'],
    short: ['La zone, juste au-dessus de l’horizon d’un trou noir qui tourne, où rien ne peut rester immobile. On peut en ressortir.', 'The zone, just above the horizon of a spinning black hole, where nothing can stay still. One can get out of it.'],
    levels: {
      discovery: [
        calculated(['bardeen1972'], 'Autour d’un trou noir en rotation, l’espace est entraîné comme l’eau d’un tourbillon. Dans l’ergosphère, le courant est trop fort : même avec un moteur parfait, il faut tourner avec lui.', 'Around a spinning black hole, space is dragged along like water in a whirlpool. In the ergosphere, the current is too strong: even with a perfect engine, you have to turn with it.'),
        calculated(['bardeen1972'], 'On peut encore en sortir : ce n’est pas l’[[eventHorizon|horizon]]. Sans rotation, elle n’existe pas.', 'You can still get out of it: it is not the [[eventHorizon|horizon]]. Without rotation, it does not exist.'),
      ],
      enthusiast: [
        calculated(['bardeen1972'], 'Son bord extérieur est la limite statique. Dans le plan du disque, sa coordonnée r vaut toujours 1 r_s, quelle que soit la rotation, alors que celle de l’horizon diminue. Aux pôles, les deux se touchent. Ce n’est ni l’horizon, d’où l’on ne ressort pas, ni la [[isco|dernière orbite stable]], qui peut se trouver dessous.', 'Its outer edge is the static limit. In the plane of the disk, its coordinate r is always 1 r_s, whatever the spin, while that of the horizon gets smaller. At the poles, the two touch. It is neither the horizon, from which nothing returns, nor the [[isco|last stable orbit]], which may lie below it.'),
        approximation([], 'Les repères la montrent par un cercle en petits points, tel que la lumière déviée le fait voir dans le plan du disque. La caméra ne peut pas y entrer.', 'The guides show it as a circle of small dots, as bent light makes it look in the plane of the disk. The camera cannot enter it.', ['model:guides', 'model:kerrObservers']),
      ],
      expert: [
        calculated(['bardeen1972'], 'La limite statique est la surface g_tt = 0, soit r_E = (GM/c²)(1 + √(1 − a² cos² θ)). En deçà, ∂_t est de genre espace : aucun observateur statique n’existe, seuls restent ceux que la rotation entraîne.', 'The static limit is the surface g_tt = 0, that is r_E = (GM/c²)(1 + √(1 − a² cos² θ)). Below it, ∂_t is spacelike: no static observer exists, only those carried along by rotation.'),
      ],
    },
    detailed: ['staticLimit', 'horizonKerr'],
    related: ['rotatingBlackHole', 'frameDragging', 'eventHorizon', 'timeDilation'],
  },
  frameDragging: {
    category: 'relativity',
    title: ['Entraînement de l’espace', 'Frame dragging'],
    aliases: ['entraînement des référentiels, effet Lense-Thirring', 'dragging of inertial frames, Lense–Thirring effect'],
    symbol: 'ω',
    short: ['Une masse qui tourne emporte avec elle l’espace qui l’entoure. Près d’un trou noir, la lumière et le gaz suivent.', 'A mass that spins carries along the space around it. Near a black hole, light and gas follow.'],
    levels: {
      discovery: [
        calculated(['bardeen1972'], 'Lâchez un objet tout droit vers un trou noir qui tourne : il ne tombe pas droit. Il se met à tourner avec lui, sans que rien ne le pousse.', 'Drop an object straight towards a spinning black hole: it does not fall straight. It starts turning with it, though nothing pushes it.'),
        calculated(['bardeen1972', 'james2015'], 'La lumière aussi est emportée. Celle qui passe du côté qui s’éloigne de nous doit remonter le courant : c’est ce qui décale l’[[shadow|ombre]].', 'Light is carried along too. The light passing on the side that moves away from us has to go against the current: this is what shifts the [[shadow|shadow]].', ['model:kerrLight']),
      ],
      enthusiast: [
        calculated(['bardeen1972'], 'Une orbite dans le sens de la rotation est dite directe, l’autre rétrograde. La première peut être stable bien plus près du trou noir. Pour la lumière aussi, les deux sens n’ont pas la même orbite circulaire.', 'An orbit in the direction of spin is called direct, the other one retrograde. The first can be stable much closer to the black hole. For light too, the two ways round do not have the same circular orbit.'),
        calculated(['bardeen1972'], 'L’effet s’éteint vite : il décroît comme le cube de la distance. Au loin, seul reste l’effet de la masse.', 'The effect fades quickly: it falls off as the cube of the distance. Far away, only the effect of mass remains.'),
      ],
      expert: [
        calculated(['bardeen1972'], 'Un observateur sans moment cinétique tourne à ω = −g_tφ/g_φφ = 2Mar/A. Bardeen et al. (1972) le nomment repère localement sans rotation (ZAMO). C’est par rapport à lui que l’on mesure ici la vitesse du gaz et que l’on définit le décalage gravitationnel.', 'An observer without angular momentum turns at ω = −g_tφ/g_φφ = 2Mar/A. Bardeen et al. (1972) call it the locally nonrotating frame (ZAMO). It is against it that the speed of the gas is measured here, and that the gravitational shift is defined.', ['model:shifts']),
        calculated([], 'Pour la lumière, le terme croisé rend différents les trajets λ et −λ, à même constante de Carter : l’ombre n’est plus symétrique, sauf vue le long de l’axe.', 'For light, the cross term makes the paths λ and −λ different, for one Carter constant: the shadow is no longer symmetrical, except seen along the axis.', ['model:kerrLight']),
      ],
    },
    related: ['rotatingBlackHole', 'ergosphere', 'angularMomentum', 'shadow', 'relativisticDoppler'],
  },
  accretionDisk: {
    category: 'astrophysics',
    title: ['Disque d’accrétion', 'Accretion disk'],
    aliases: ['accrétion, gaz, disque de gaz', 'accretion, gas, gas disk'],
    short: ['Du gaz qui tourne autour du trou noir avant d’y tomber. En frottant, il chauffe et brille.', 'Gas circling the black hole before falling in. As it rubs against itself, it heats up and shines.'],
    levels: {
      discovery: [
        calculated(['shakura1973'], 'Le gaz ne tombe pas tout droit : il tourne, comme l’eau autour d’une bonde. Ses couches frottent les unes contre les autres, chauffent, et c’est cette lumière que l’on voit.', 'Gas does not fall straight in: it circles, like water around a drain. Its layers rub against one another and heat up, and that is the light we see.'),
        artistic([], 'Les filaments et la teinte orangée sont des choix visuels. Un vrai disque brillerait souvent surtout en ultraviolet ou en rayons X, invisibles à l’œil.', 'The filaments and the orange hue are visual choices. A real disk would often shine mostly in ultraviolet or X-rays, invisible to the eye.', ['model:diskLayer']),
      ],
      enthusiast: [
        hypothesis(['shakura1973', 'abramowicz2013'], 'Le modèle du disque mince suppose une turbulence qui évacue le [[angularMomentum|moment cinétique]] du gaz.', 'The thin-disk model assumes turbulence that carries away the [[angularMomentum|angular momentum]] of the gas.'),
        calculated(['pageThorne1974', 'luminet1979'], 'Le gaz n’est pas le plus chaud tout au bord. Avec un bord à 3 r_s, la température culmine à 4,8 r_s, puis décroît vers l’extérieur.', 'The gas is not hottest right at the edge. With an edge at 3 r_s, temperature peaks at 4.8 r_s, then falls outwards.', ['model:thinDisk']),
        calculated(['pageThorne1974'], 'La température calculée dépend de la masse, du débit de matière et du bord interne. Elle place souvent le maximum du rayonnement dans l’ultraviolet ou les rayons X.', 'The computed temperature depends on the mass, on the inflow of matter and on the inner edge. It often puts the peak of the emission in the ultraviolet or X-rays.', ['model:thinDisk']),
        artistic([], 'Les filaments du gaz et la teinte orangée sont des choix visuels. Leur défilement est une animation, réglée à chaque rayon sur la vitesse orbitale du modèle.', 'The gas filaments and the orange hue are visual choices. Their drift is an animation, set at each radius to the orbital speed of the model.', ['model:diskLayer']),
      ],
      expert: [
        calculated(['pageThorne1974', 'luminet1979'], 'Profil relativiste, stationnaire, à couple nul au bord interne : le gaz y perd de l’énergie, mais les frottements l’emportent plus loin avant qu’elle ne rayonne. L’éclat est donc nul au bord et maximal à 4,8 r_s pour un bord à 3 r_s.', 'Relativistic, steady profile with zero torque at the inner edge: gas loses energy there, but friction carries it farther out before it is radiated. Brightness is thus zero at the edge and greatest at 4.8 r_s for an edge at 3 r_s.', ['model:thinDisk']),
        approximation([], 'Le disque est rendu comme une couche gaussienne avec H/r = 0,014, d’opacité réglable. Il n’y a ni transfert radiatif, ni champ magnétique, ni matière sous la dernière orbite stable.', 'The disk is rendered as a Gaussian layer with H/r = 0.014 and adjustable opacity. There is no radiative transfer, no magnetic field and no matter below the last stable orbit.', ['model:diskLayer']),
        approximation(['pageThorne1974', 'bardeen1972'], 'Le débit se déduit de la luminosité et de l’énergie cédée jusqu’au bord : sans rotation, 5,7 % de la masse à 3 r_s et 3,8 % à 6 r_s. Au-delà de la dernière orbite stable, garder un couple nul au bord est une approximation. La luminosité compte toute la lumière émise, y compris celle qui tombe dans le trou noir ou retombe sur le disque.', 'The inflow follows from the luminosity and from the energy given up on the way to the edge: without rotation, 5.7% of the mass at 3 r_s and 3.8% at 6 r_s. Beyond the last stable orbit, keeping a zero torque at the edge is an approximation. The luminosity counts all the light given off, including what falls into the black hole or back onto the disk.', ['model:thinDisk']),
      ],
    },
    main: ['orbitalSpeed', 'wien'],
    detailed: ['diskTemperature', 'accretionRate', 'efficiency', 'stefan'],
    related: ['isco', 'relativisticDoppler', 'eddingtonLimit', 'blackbody', 'angularMomentum', 'kelvin'],
  },
} as const satisfies Record<string, Draft>;
