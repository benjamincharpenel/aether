import { approximation, artistic, calculated, definition, hypothesis, observed, type Draft } from './draft';

export const COSMOS = {
  light: {
    category: 'light',
    title: ['Lumière', 'Light'],
    aliases: ['rayon lumineux, onde', 'ray, wave'],
    short: ['Le messager de l’Univers. Elle voyage à presque 300 000 km par seconde, et c’est grâce à elle que nous connaissons les astres.', 'The messenger of the Universe. It travels at almost 300,000 km per second, and it is how we know about the sky.'],
    levels: {
      discovery: [
        observed(['bipm2019'], 'Rien ne va plus vite. Pourtant l’Univers est si grand que la lumière met plus de 8 minutes à venir du Soleil, et plus de 4 ans depuis l’étoile suivante.', 'Nothing goes faster. Yet the Universe is so large that light takes over 8 minutes to come from the Sun, and over 4 years from the next star.'),
        calculated([], 'Regarder loin, c’est donc regarder dans le passé.', 'To look far away is therefore to look into the past.', ['formula:lightTime']),
      ],
      enthusiast: [
        calculated(['bipm2019'], 'Une onde a une longueur d’onde λ et une fréquence ν, liées par λν = c. Plus la fréquence est haute, plus chaque [[photon|photon]] porte d’énergie.', 'A wave has a wavelength λ and a frequency ν, linked by λν = c. The higher the frequency, the more energy each [[photon|photon]] carries.', [{ fr: 'Définition de la vitesse d’une onde, et énergie hν d’un photon.', en: 'Definition of the speed of a wave, and energy hν of a photon.' }]),
      ],
      expert: [
        approximation([], 'L’optique géométrique suffit ici : les longueurs d’onde sont infimes devant r_s. Le temps de trajet dans le disque est ignoré, si bien que tout le disque est montré au même instant.', 'Geometric optics is enough here: wavelengths are minute compared with r_s. Travel time within the disk is ignored, so the whole disk is shown at the same instant.', ['model:lightPaths', 'model:diskLayer']),
      ],
    },
    main: ['lightTime'],
    related: ['speedOfLight', 'photon', 'lightYear', 'electromagneticSpectrum', 'gravitationalLensing'],
  },
  photon: {
    category: 'light',
    title: ['Photon', 'Photon'],
    aliases: ['grain de lumière, quantum', 'grain of light, quantum'],
    short: ['Un grain de lumière. Il n’a pas de masse, mais il suit la courbure de l’espace comme tout le reste.', 'A grain of light. It has no mass, yet it follows the curvature of space like everything else.'],
    levels: {
      discovery: [
        definition('Une ampoule en émet des milliards de milliards chaque seconde. Chacun porte un peu d’énergie : beaucoup pour un photon bleu, moins pour un rouge.', 'A light bulb emits billions of billions of them every second. Each carries a little energy: more for a blue photon, less for a red one.'),
      ],
      enthusiast: [
        calculated(['bipm2019'], 'Son énergie vaut E = hν. Un photon qui s’éloigne d’une masse voit sa fréquence baisser, donc son énergie aussi : c’est le [[gravitationalRedshift|décalage gravitationnel]].', 'Its energy is E = hν. A photon climbing away from a mass sees its frequency drop, and so its energy: this is the [[gravitationalRedshift|gravitational redshift]].'),
      ],
      expert: [
        calculated(['bardeen1972'], 'Le long d’une géodésique de Schwarzschild, l’énergie à l’infini E et le moment cinétique L sont conservés. Seul le rapport b = L/E compte pour la forme du trajet.', 'Along a Schwarzschild geodesic, the energy at infinity E and the angular momentum L are conserved. Only the ratio b = L/E matters for the shape of the path.'),
      ],
    },
    related: ['light', 'photonSphere', 'planckConstant', 'gravitationalRedshift'],
  },
  electromagneticSpectrum: {
    category: 'light',
    title: ['Spectre électromagnétique', 'Electromagnetic spectrum'],
    aliases: ['rayons X, ultraviolet, infrarouge, visible, couleur, longueur d’onde', 'X-rays, ultraviolet, infrared, visible, colour, wavelength'],
    short: ['Toutes les sortes de lumière, des ondes radio aux rayons gamma. Nos yeux n’en voient qu’une petite tranche.', 'All the kinds of light, from radio waves to gamma rays. Our eyes only see a thin slice.'],
    levels: {
      discovery: [
        definition('Du moins au plus énergétique : radio, infrarouge (la chaleur que l’on sent), visible, ultraviolet, rayons X, rayons gamma. C’est toujours de la lumière.', 'From least to most energetic: radio, infrared (the heat you feel), visible, ultraviolet, X-rays, gamma rays. It is all light.'),
      ],
      enthusiast: [
        definition('Limites utilisées ici, en longueur d’onde : rayons X sous 10 nm, ultraviolet de 10 à 380 nm, visible de 380 à 780 nm, infrarouge au-delà. Ces frontières sont des conventions.', 'Limits used here, in wavelength: X-rays below 10 nm, ultraviolet from 10 to 380 nm, visible from 380 to 780 nm, infrared beyond. These borders are conventions.'),
        calculated(['codata2022'], 'Un corps deux fois plus chaud émet surtout à une longueur d’onde deux fois plus courte.', 'A body twice as hot emits mostly at a wavelength half as long.'),
      ],
      expert: [
        approximation([], 'Le domaine affiché est celui du maximum de B_λ. En fréquence, le maximum de B_ν tombe ailleurs ; et un disque réel, qui additionne des anneaux de températures différentes, a un spectre plus large qu’un seul corps noir.', 'The displayed band is that of the peak of B_λ. In frequency, the peak of B_ν falls elsewhere; and a real disk, which adds rings at different temperatures, has a broader spectrum than a single blackbody.', ['model:thinDisk', 'formula:wien']),
      ],
    },
    main: ['wien'],
    related: ['blackbody', 'light', 'nanometre', 'accretionDisk'],
  },
  blackbody: {
    category: 'light',
    title: ['Corps noir', 'Blackbody'],
    aliases: ['rayonnement thermique, incandescence, Planck', 'thermal radiation, incandescence, Planck'],
    short: ['Un objet qui brille seulement parce qu’il est chaud, comme un métal chauffé. Sa couleur révèle sa température.', 'An object that glows only because it is hot, like heated metal. Its colour reveals its temperature.'],
    levels: {
      discovery: [
        calculated([], 'Chauffé, un métal devient rouge, puis orange, puis blanc. Une étoile bleue est plus chaude qu’une étoile rouge, pour la même raison.', 'Heated metal turns red, then orange, then white. A blue star is hotter than a red one for the same reason.', ['formula:wien']),
        definition('Le nom est trompeur : un corps noir peut être éblouissant. On l’appelle ainsi parce qu’il absorbe toute la lumière qu’il reçoit.', 'The name misleads: a blackbody can be dazzling. It is so called because it absorbs all the light it receives.'),
      ],
      enthusiast: [
        calculated(['codata2022'], 'Deux lois simples : la couleur la plus émise suit λ = b/T, et la puissance rayonnée par mètre carré suit T⁴.', 'Two simple laws: the most emitted colour follows λ = b/T, and the power radiated per square metre follows T⁴.'),
        observed(['hyg', 'ballesteros2012'], 'Les couleurs des étoiles du ciel d’AETHER viennent de leur indice de couleur mesuré, converti en température.', 'The colours of the stars in the sky of AETHER come from their measured colour index, converted to temperature.'),
      ],
      expert: [
        calculated(['wyman2013', 'ballesteros2012'], 'Les teintes sont obtenues en intégrant la loi de Planck avec un ajustement des fonctions colorimétriques CIE 1931, de 380 à 780 nm, puis en passant en sRGB linéaire.', 'Hues are obtained by integrating Planck’s law with a fit of the CIE 1931 colour matching functions, from 380 to 780 nm, then converting to linear sRGB.', ['model:colours']),
        approximation([], 'Les composantes hors du gamut sRGB sont ramenées à zéro. Les coefficients des deux ajustements ont été vérifiés dans leurs articles, et le second contre la table CIE de 1931.', 'Components outside the sRGB gamut are clipped to zero. The conversion of colour indices was checked against the original paper; the CIE fit was checked against the 1931 table, not in the paper.', ['model:colours']),
      ],
    },
    main: ['wien'],
    detailed: ['stefan'],
    related: ['kelvin', 'electromagneticSpectrum', 'stefanBoltzmannConstant', 'accretionDisk', 'star'],
  },
  relativisticDoppler: {
    category: 'light',
    title: ['Effet Doppler relativiste', 'Relativistic Doppler effect'],
    aliases: ['Doppler, amplification, beaming, décalage vers le bleu', 'Doppler, beaming, blueshift'],
    short: ['La lumière d’un objet qui vient vers nous paraît plus bleue et plus vive. C’est pourquoi un côté du disque est plus brillant.', 'Light from something coming towards us looks bluer and brighter. This is why one side of the disk is brighter.'],
    levels: {
      discovery: [
        calculated(['luminet1979'], 'Une sirène paraît plus aiguë quand l’ambulance approche. Pour la lumière, c’est pareil : le gaz qui vient vers nous paraît plus bleu et bien plus brillant, celui qui s’éloigne plus rouge et plus sombre.', 'A siren sounds higher when the ambulance approaches. Light does the same: gas coming towards us looks bluer and much brighter, gas moving away looks redder and darker.'),
        definition('Dans la lumière du disque, deux choses se mêlent : le gaz va vite, et il est au fond d’un creux dont sa lumière doit remonter. Expérimenter permet de couper l’une ou l’autre, pour voir ce que chacune apporte.', 'Two things mix in the light of the disk: the gas goes fast, and it sits deep in a hollow that its light has to climb out of. Experiment lets you turn off one or the other, to see what each brings.'),
        artistic(['james2015'], 'Dans le film Interstellar, cet effet a été volontairement retiré, car il déroute. Il est conservé ici.', 'In the film Interstellar, this effect was deliberately removed because it is confusing. It is kept here.'),
      ],
      enthusiast: [
        calculated(['bardeen1972', 'luminet1979'], 'Sans rotation, à 3 r_s, le gaz tourne à la moitié de la vitesse de la lumière pour un observateur immobile sur place. Sa lumière est concentrée vers l’avant et décalée vers le bleu.', 'Without rotation, at 3 r_s, the gas orbits at half the speed of light for a local observer at rest. Its light is concentrated forwards and shifted to the blue.'),
        calculated(['luminet1979'], 'L’intensité totale reçue varie comme la puissance quatrième du rapport des fréquences : un faible décalage suffit à créer un fort contraste.', 'The total intensity received varies as the fourth power of the frequency ratio: a small shift is enough to create a strong contrast.'),
        approximation(['bardeen1972'], 'Autour d’un trou noir qui tourne, deux mouvements s’ajoutent : celui du gaz sur son orbite, et celui de l’[[frameDragging|espace, qui l’emporte]]. AETHER compte les deux dans l’effet Doppler. Ce qui reste, la profondeur d’où vient la lumière, est le [[gravitationalRedshift|décalage gravitationnel]]. Ce partage est une convention : seul l’effet total se mesure.', 'Around a spinning black hole, two motions add up: that of the gas on its orbit, and that of [[frameDragging|space, which carries it]]. AETHER counts both in the Doppler effect. What is left, the depth the light comes from, is the [[gravitationalRedshift|gravitational redshift]]. This split is a convention: only the total effect can be measured.', ['model:shifts']),
        artistic(['james2015'], 'L’équipe du film Interstellar a volontairement écarté cette asymétrie, jugée déroutante pour le public. Elle est conservée ici.', 'The team behind the film Interstellar deliberately left this asymmetry out, as it would confuse audiences. It is kept here.'),
      ],
      expert: [
        calculated(['bardeen1972'], 'Sans rotation, le facteur est D = √(1 − β²)/(1 − ωL), où ω = √(1/2r³) et L est le moment du photon selon l’axe, en unités de r_s et c. Il inclut l’effet Doppler transverse.', 'Without rotation, the factor is D = √(1 − β²)/(1 − ωL), where ω = √(1/2r³) and L is the angular momentum of the photon along the axis, in units of r_s and c. It includes the transverse Doppler effect.', ['model:shifts']),
        approximation(['bardeen1972'], 'Avec rotation, g = (N/N_obs) × √(1 − β²)/(1 − Ωλ). La référence est l’observateur sans moment cinétique (ZAMO) à l’endroit du gaz : N est le rythme de son horloge, N_obs = √(−g_tt) celui de la caméra, β la vitesse du gaz qu’il mesure, Ω = 1/(r√r + a) la vitesse angulaire du gaz, λ le moment axial de la lumière rapporté à son énergie. Le premier facteur est dit gravitationnel, le second Doppler. Celui-ci contient l’entraînement : 1 − Ωλ = (1 − ωλ)(1 − β cos ψ).', 'With rotation, g = (N/N_obs) × √(1 − β²)/(1 − Ωλ). The reference is the observer without angular momentum (ZAMO) where the gas is: N is the rate of its clock, N_obs = √(−g_tt) that of the camera, β the speed of the gas it measures, Ω = 1/(r√r + a) the angular velocity of the gas, λ the axial momentum of the light over its energy. The first factor is called gravitational, the second Doppler. The latter holds the dragging: 1 − Ωλ = (1 − ωλ)(1 − β cos ψ).', ['model:shifts', 'model:kerrOrbits']),
        approximation(['bardeen1972'], 'Pourquoi cet observateur : il existe jusqu’à l’horizon, alors qu’un observateur immobile n’existe plus sous la [[ergosphere|limite statique]], où le disque peut descendre. Limite : un autre choix changerait les deux facteurs, jamais leur produit. Couper l’un des deux ne décrit aucun trou noir.', 'Why this observer: it exists down to the horizon, whereas none at rest exists below the [[ergosphere|static limit]], where the disk may reach. Limit: another choice would change both factors, never their product. Turning one of them off describes no black hole.', ['model:shifts']),
        calculated(['luminet1979'], 'I_ν/ν³ étant invariant, l’intensité intégrée sur le spectre varie comme g⁴, et un corps noir reste un corps noir de température gT.', 'As I_ν/ν³ is invariant, intensity integrated over the spectrum varies as g⁴, and a blackbody remains a blackbody at temperature gT.'),
      ],
    },
    main: ['doppler'],
    detailed: ['orbitalSpeed'],
    related: ['gravitationalRedshift', 'accretionDisk', 'speedOfLight', 'hertz'],
  },
  eddingtonLimit: {
    category: 'astrophysics',
    title: ['Limite d’Eddington', 'Eddington limit'],
    aliases: ['luminosité d’Eddington, débit maximal', 'Eddington luminosity, maximum inflow'],
    symbol: 'L_Edd',
    short: ['L’éclat au-delà duquel la lumière repousse le gaz plus fort que la gravité ne l’attire. Un trou noir ne peut guère briller davantage.', 'The brightness beyond which light pushes gas away harder than gravity pulls it in. A black hole can hardly shine more.'],
    levels: {
      discovery: [
        calculated(['shakura1973', 'abramowicz2013'], 'La lumière pousse la matière, très légèrement. Si le disque brille trop, cette poussée finit par chasser le gaz, et le trou noir s’affame lui-même.', 'Light pushes matter, very slightly. If the disk shines too much, this push ends up driving the gas away, and the black hole starves itself.'),
      ],
      enthusiast: [
        calculated(['shakura1973', 'abramowicz2013'], 'Elle est proportionnelle à la masse : 1,26 × 10³¹ W par masse solaire, soit environ 33 000 fois l’éclat du Soleil.', 'It is proportional to mass: 1.26 × 10³¹ W per solar mass, about 33,000 times the output of the Sun.'),
        hypothesis(['abramowicz2013'], 'Le disque mince est jugé valable entre 1 et 30 % environ de cette limite.', 'The thin disk is considered valid between about 1 and 30% of this limit.', ['model:thinDisk']),
      ],
      expert: [
        approximation(['abramowicz2013'], 'Équilibre entre pression de radiation sur les électrons (diffusion Thomson) et gravité sur les protons, pour un hydrogène ionisé et une émission à symétrie sphérique. Un disque n’a pas cette symétrie et peut dépasser la limite.', 'Balance between radiation pressure on electrons (Thomson scattering) and gravity on protons, for ionised hydrogen and spherically symmetric emission. A disk lacks that symmetry and can exceed the limit.', ['formula:eddington']),
      ],
    },
    main: ['eddington'],
    related: ['accretionDisk', 'solarLuminosity', 'thomsonCrossSection', 'protonMass'],
  },
  eventHorizonTelescope: {
    category: 'astrophysics',
    title: ['Event Horizon Telescope', 'Event Horizon Telescope'],
    aliases: ['EHT, première image d’un trou noir, radiotélescope', 'EHT, first image of a black hole, radio telescope'],
    short: ['Un réseau de radiotélescopes grand comme la Terre. Il a produit la première image de l’ombre d’un trou noir, en 2019.', 'A network of radio telescopes the size of Earth. It produced the first image of the shadow of a black hole, in 2019.'],
    levels: {
      discovery: [
        observed(['eht2019', 'eht2022'], 'Il a photographié deux trous noirs : [[messier87|M87*]] en 2019, puis [[sagittariusA|Sagittarius A*]], au centre de notre galaxie, en 2022.', 'It has imaged two black holes: [[messier87|M87*]] in 2019, then [[sagittariusA|Sagittarius A*]], at the centre of our galaxy, in 2022.'),
        definition('L’image d’AETHER est une simulation, pas une photographie. Elle est bien plus nette que tout ce que l’on sait observer.', 'The image in AETHER is a simulation, not a photograph. It is far sharper than anything we can observe.'),
      ],
      enthusiast: [
        observed(['eht2019', 'eht2022'], 'Il observe des ondes radio de 1,3 mm. Diamètres mesurés : 42 ± 3 [[microarcsecond|µas]] pour M87*, 51,8 ± 2,3 µas pour Sagittarius A*.', 'It observes radio waves of 1.3 mm. Measured diameters: 42 ± 3 [[microarcsecond|µas]] for M87*, 51.8 ± 2.3 µas for Sagittarius A*.'),
      ],
      expert: [
        observed(['eht2019'], 'Interférométrie à très longue base : la résolution vaut environ λ/B, avec B proche du diamètre terrestre, soit une vingtaine de µas. L’image est reconstruite à partir de mesures incomplètes, par plusieurs méthodes indépendantes.', 'Very-long-baseline interferometry: resolution is about λ/B, with B close to the diameter of Earth, or some twenty µas. The image is reconstructed from incomplete measurements by several independent methods.'),
      ],
    },
    related: ['shadow', 'messier87', 'sagittariusA', 'microarcsecond'],
  },
  angularMomentum: {
    category: 'astrophysics',
    title: ['Moment cinétique', 'Angular momentum'],
    aliases: ['rotation, élan de rotation', 'spin, rotation'],
    symbol: 'L',
    short: ['L’élan d’un objet qui tourne. Il se conserve, et c’est lui qui empêche le gaz de tomber tout droit.', 'The momentum of a turning object. It is conserved, and it is what keeps gas from falling straight in.'],
    levels: {
      discovery: [
        calculated([], 'Une patineuse qui ramène les bras tourne plus vite. De même, un gaz qui s’approche du trou noir accélère sa rotation au lieu de tomber.', 'A skater who pulls in their arms spins faster. Likewise, gas that comes closer to the black hole circles faster instead of falling.', [{ fr: 'Conservation du moment cinétique.', en: 'Conservation of angular momentum.' }]),
      ],
      enthusiast: [
        hypothesis(['shakura1973', 'abramowicz2013'], 'Pour s’approcher, le gaz doit céder son moment cinétique à des couches plus lointaines. La turbulence du disque jouerait ce rôle.', 'To move closer, gas must hand its angular momentum over to layers farther out. Turbulence in the disk is thought to do this.'),
      ],
      expert: [
        hypothesis(['shakura1973', 'abramowicz2013'], 'Le modèle α paramètre la contrainte turbulente par t_rφ = αP, sans en donner l’origine. La température de surface, elle, ne dépend pas de α à l’état stationnaire.', 'The α model parametrises the turbulent stress as t_rφ = αP, without giving its origin. Surface temperature does not depend on α in steady state.'),
      ],
    },
    related: ['accretionDisk', 'isco', 'rotatingBlackHole'],
  },
  star: {
    category: 'astronomy',
    title: ['Étoile', 'Star'],
    aliases: ['étoiles, soleil, Sirius', 'stars, sun, Sirius'],
    short: ['Une boule de gaz si massive que son cœur produit de l’énergie nucléaire. Le Soleil en est une.', 'A ball of gas so massive that its core produces nuclear energy. The Sun is one.'],
    levels: {
      discovery: [
        observed(['hyg'], 'Les 41 487 étoiles du ciel d’AETHER sont réelles : position et éclat viennent d’un catalogue de mesures, et la couleur aussi, sauf pour 112 d’entre elles.', 'The 41,487 stars in the sky of AETHER are real: position and brightness come from a catalogue of measurements, and so does colour, except for 112 of them.', ['model:stars']),
        artistic([], 'Le ciel est celui de la Terre, placé derrière un trou noir imaginaire.', 'The sky is the one seen from Earth, placed behind an imaginary black hole.', ['model:stars']),
      ],
      enthusiast: [
        observed(['hyg', 'ballesteros2012'], 'Le catalogue va jusqu’à la [[magnitude|magnitude]] 8, un peu au-delà de ce que voit l’œil nu. Les couleurs sont tirées de l’indice B−V.', 'The catalogue goes down to [[magnitude|magnitude]] 8, slightly beyond what the naked eye can see. Colours are derived from the B−V index.'),
      ],
      expert: [
        approximation([], 'Les étoiles sont de petites taches dans une carte cubique, que la lentille étire. Une vraie étoile resterait ponctuelle et serait amplifiée par le jacobien de la déviation. Le contraste d’éclat est comprimé.', 'Stars are small spots in a cube map, which the lens stretches. A real star would stay point-like and be magnified by the Jacobian of the bending. Brightness contrast is compressed.', ['model:stars']),
      ],
    },
    detailed: ['magnitude'],
    related: ['magnitude', 'milkyWay', 'blackbody', 'solarMass'],
  },
  milkyWay: {
    category: 'astronomy',
    title: ['Voie lactée', 'Milky Way'],
    aliases: ['notre galaxie, galaxie', 'our galaxy, galaxy'],
    short: ['Notre galaxie : une centaine de milliards d’étoiles, dont le Soleil.', 'Our galaxy: about a hundred billion stars, including the Sun.'],
    levels: {
      discovery: [
        observed(['esaGalaxy'], 'Son disque mesure environ 100 000 [[lightYear|années-lumière]] de diamètre. Vu de l’intérieur, il forme une bande pâle qui traverse le ciel.', 'Its disk is about 100,000 [[lightYear|light-years]] across. Seen from inside, it forms a pale band across the sky.'),
        artistic([], 'Dans la scène, la bande suit le vrai plan de la galaxie, mais ses nuages sont inventés.', 'In the scene, the band follows the true plane of the galaxy, but its clouds are invented.', ['model:milkyWay']),
      ],
      enthusiast: [
        observed(['gravity2022', 'esaGalaxy'], 'En son centre se trouve [[sagittariusA|Sagittarius A*]], un trou noir de 4,3 millions de masses solaires.', 'At its centre lies [[sagittariusA|Sagittarius A*]], a black hole of 4.3 million solar masses.'),
      ],
      expert: [
        artistic([], 'Bande procédurale : profil de densité dans le plan galactique J2000, bulbe et poussières ajoutés par un bruit fractal. Aucune donnée photométrique n’est utilisée.', 'Procedural band: density profile in the J2000 galactic plane, with bulge and dust added by fractal noise. No photometric data are used.', ['model:milkyWay']),
      ],
    },
    related: ['sagittariusA', 'star', 'lightYear'],
  },
  sagittariusA: {
    category: 'astronomy',
    title: ['Sagittarius A*', 'Sagittarius A*'],
    aliases: ['Sgr A*, centre galactique, trou noir central', 'Sgr A*, galactic centre, central black hole'],
    short: ['Le trou noir au centre de notre galaxie : 4,3 millions de fois la masse du Soleil.', 'The black hole at the centre of our galaxy: 4.3 million times the mass of the Sun.'],
    levels: {
      discovery: [
        observed(['gravity2022', 'eht2022'], 'On l’a pesé en suivant des étoiles qui tournent autour de lui, puis on a vu son ombre en 2022.', 'It was weighed by following stars that orbit it, then its shadow was seen in 2022.'),
        observed(['eht2022'], 'Il avale très peu de matière et n’a pas le beau disque brillant de cette scène.', 'It swallows very little matter and does not have the bright disk of this scene.'),
      ],
      enthusiast: [
        observed(['gravity2022', 'gravity2018'], 'Le suivi de plusieurs étoiles, dont S2, donne environ 4,30 × 10⁶ masses solaires. La lumière de S2 a montré le [[gravitationalRedshift|décalage]] prévu par la relativité.', 'Tracking several stars, including S2, gives about 4.30 × 10⁶ solar masses. The light of S2 showed the [[gravitationalRedshift|shift]] predicted by relativity.'),
      ],
      expert: [
        hypothesis(['narayan1994', 'abramowicz2013'], 'Son éclat est très inférieur à la limite d’Eddington. On le décrit par un écoulement chaud et peu rayonnant, et non par un disque mince : la température calculée ici ne s’y applique pas.', 'Its output is far below the Eddington limit. It is described by a hot, radiatively inefficient flow, not by a thin disk: the temperature computed here does not apply to it.'),
      ],
    },
    related: ['milkyWay', 'eventHorizonTelescope', 'blackHole', 'messier87'],
  },
  messier87: {
    category: 'astronomy',
    title: ['M87*', 'M87*'],
    aliases: ['Messier 87, M87, Virgo A', 'Messier 87, M87, Virgo A'],
    short: ['Un trou noir géant de 6,5 milliards de masses solaires, le premier dont on ait vu l’ombre.', 'A giant black hole of 6.5 billion solar masses, the first whose shadow was seen.'],
    levels: {
      discovery: [
        observed(['eht2019'], 'Il se trouve au centre de la galaxie M87. Son horizon est si grand que tout notre système solaire, jusqu’à Neptune, y tiendrait largement.', 'It sits at the centre of the galaxy M87. Its horizon is so large that our whole Solar System, out to Neptune, would easily fit inside.'),
      ],
      enthusiast: [
        observed(['eht2019'], 'L’Event Horizon Telescope a mesuré une masse de (6,5 ± 0,7) × 10⁹ masses solaires, à une distance de 16,8 millions de [[parsec|parsecs]].', 'The Event Horizon Telescope measured a mass of (6.5 ± 0.7) × 10⁹ solar masses, at a distance of 16.8 million [[parsec|parsecs]].'),
      ],
      expert: [
        calculated(['eht2019', 'synge1966'], 'Avec ces valeurs, un trou noir sans rotation aurait une ombre de 39,7 µas environ. C’est compatible avec l’anneau de 42 ± 3 µas, qui n’en est pas exactement le bord. C’est un contrôle d’ordre de grandeur.', 'With these values, a non-rotating black hole would have a shadow of about 39.7 µas. This is compatible with the ring of 42 ± 3 µas, which is not exactly its edge. It is an order-of-magnitude check.'),
      ],
    },
    detailed: ['shadowFar'],
    related: ['eventHorizonTelescope', 'shadow', 'sagittariusA', 'parsec'],
  },
  cygnusX1: {
    category: 'astronomy',
    title: ['Cygnus X-1', 'Cygnus X-1'],
    aliases: ['Cygne X-1, trou noir stellaire', 'Cyg X-1, stellar black hole'],
    short: ['Un trou noir né d’une étoile, 21 fois plus massif que le Soleil. Il arrache du gaz à une étoile voisine.', 'A black hole born from a star, 21 times as massive as the Sun. It strips gas from a neighbouring star.'],
    levels: {
      discovery: [
        observed(['millerjones2021'], 'Son horizon ne mesure que 125 km de diamètre environ : il tiendrait dans une région française. Il brille en rayons X grâce au gaz qu’il avale.', 'Its horizon is only about 125 km across: you could drive that far in under two hours. It shines in X-rays thanks to the gas it swallows.'),
      ],
      enthusiast: [
        observed(['millerjones2021'], 'Une mesure de 2021 a relevé sa masse à 21,2 ± 2,2 masses solaires, ce qui a obligé à revoir la perte de matière des étoiles massives.', 'A 2021 measurement raised its mass to 21.2 ± 2.2 solar masses, which forced a revision of how much matter massive stars lose.'),
      ],
      expert: [
        approximation(['millerjones2021'], 'Avec le disque mince de cette scène, sa température maximale tombe dans les rayons X. Le véritable objet tourne probablement vite : le curseur Rotation permet d’en approcher, sans reconstituer cet objet.', 'With the thin disk of this scene, its peak temperature falls in the X-rays. The real object probably spins fast: the Rotation slider comes near it, without reconstructing that object.', ['model:thinDisk']),
      ],
    },
    related: ['blackHole', 'accretionDisk', 'tidalForces', 'electromagneticSpectrum'],
  },
} as const satisfies Record<string, Draft>;
