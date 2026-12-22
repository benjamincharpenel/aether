# Science

Ce document décrit ce que SINGULARITY calcule, ce qu'il approche et ce qu'il invente. L'onglet Modèle de l'application en donne la version courte.

## Étiquettes

| Étiquette | Sens |
| --- | --- |
| Observé | Mesuré ou détecté, avec une source |
| Calculé | Découle d'équations établies |
| Hypothèse | Repose sur un modèle non confirmé ou incomplet |
| Artistique | Choix visuel, sans valeur physique |
| Approximation | Simplification connue du calcul |

Une définition ou une convention ne porte pas d'étiquette. Le registre des unités et les règles de comparaison sont dans [UNITS.md](UNITS.md).

## Unités

Longueurs en rayons de Schwarzschild, r_s = 2GM/c². Temps en r_s/c. L'image ne dépend donc pas de la masse. Les valeurs en kilomètres, secondes et kelvins sont calculées à part, à partir de GM☉ nominal (UAI 2015, résolution B3) et des constantes CODATA 2022.

## Lumière

En coordonnées pseudo-cartésiennes et avec un paramètre affine ramené à l'énergie unité, une géodésique nulle de Schwarzschild suit

    x″ = −(3/2) h² x / |x|⁵,   h = |x × x′| constant,   |x′|² = 1 + h²/r³

C'est exact pour la **forme** du rayon. Restent approchés :

- **L'intégration** : Runge-Kutta d'ordre 4, pas proportionnel au rayon. Écart mesuré avec la solution exacte, pour des périapses de 1,6 à 10 r_s : au plus 4,6 × 10⁻³ rad (0,26°) en qualité Basse, beaucoup moins aux niveaux supérieurs. Le test exige moins de 5 × 10⁻³ rad.
- **Le lointain** : hors d'une sphère qui contient le disque (au moins 20 r_s), la déviation suit la formule du premier ordre, de total 2 r_s/b. Le raccord est continu à moins d'un pixel en 1080p (test).
- **Les rayons qui tournent longtemps** autour de 1,5 r_s sont considérés comme capturés quand le nombre maximal de pas est atteint.

La direction de départ est celle vue par un observateur **immobile** à la position de la caméra. L'ombre a donc la taille angulaire de Synge (1966) :

    sin α = (3√3/2) (r_s/r) √(1 − r_s/r)

Contrôle sur l'image rendue, à 12 et 23 r_s : écart inférieur à 3 % (test de bout en bout). Autre contrôle : avec 6,5 × 10⁹ M☉ à 16,8 Mpc, la formule donne pour M87* un diamètre compatible avec l'anneau de 42 ± 3 µas mesuré par l'EHT. L'anneau mesuré n'est pas exactement le bord de l'ombre ; c'est un contrôle d'ordre de grandeur, pas une preuve.

## Disque

- **Mouvement** : orbites circulaires képlériennes, ω = √(1/2r³) en temps lointain, vitesse locale 1/√(2(r−1)), soit c/2 à 3 r_s.
- **Décalages** : facteur gravitationnel √(1−1/r) / √(1−1/r_obs), facteur Doppler √(1−β²) / (1 − ω L), L étant le moment du photon selon l'axe du disque. L'intensité totale est multipliée par la puissance quatrième du produit. La couleur est celle d'un corps noir à la température décalée.
- **Température** : profil de disque mince T ∝ r^(−3/4) (1 − √(r_in/r))^(1/4), maximum à 49/36 du rayon interne. C'est la version newtonienne de Shakura et Sunyaev, sans les corrections relativistes de structure.
- **Maximum réel** : calculé avec un rendement fixe de 5,7 %, même si l'on éloigne le bord interne. Indicatif hors de 1 à 30 % de la limite d'Eddington.
- **Approché** : couche gaussienne (H/r = 0,014), opacité réglable, aucun transfert radiatif, aucun retard de la lumière.
- **Artistique** : filaments, contraste, luminosité absolue, température affichée. Le bruit est entraîné à la vraie vitesse angulaire, mais il est renouvelé périodiquement par fondu, pour ne pas s'enrouler sans fin.

Les interrupteurs Courbure, Doppler et Décalage gravitationnel isolent chaque effet. Une fois l'un d'eux coupé, l'image ne correspond plus à aucune situation physique, ce que le panneau indique.

## Ciel

- Positions, éclats et couleurs de 41 487 étoiles (magnitude ≤ 8) du catalogue HYG v4.1. Indice de couleur solaire quand le catalogue n'en donne pas.
- Température d'après B−V par la formule de Ballesteros (2012), couleur par la loi de Planck et les fonctions CIE 1931 dans l'ajustement de Wyman et al. (2013).
- Le contraste d'éclat est comprimé pour l'écran. Les étoiles sont de petites taches dans une carte cubique : la lentille les étire, alors qu'une vraie étoile resterait ponctuelle et changerait d'éclat.
- Le ciel est celui de la Terre, avec une orientation choisie pour la composition. Aucun trou noir réel n'est reconstitué.
- La Voie lactée suit le vrai plan galactique ; ses nuages sont procéduraux.

**Réserve.** La formule de Ballesteros a été vérifiée dans l'article (équation 14). Les coefficients de Wyman et al. n'ont pas pu l'être : leurs longueurs d'onde centrales sont confirmées par des extraits, pas les amplitudes ni les largeurs. Ils sont validés numériquement sur trois points du lieu des corps noirs, à 0,005 près en (x, y). Une relecture sur l'article ([JCGT 2(2)](https://research.nvidia.com/publication/2013-07_simple-analytic-approximations-cie-xyz-color-matching-functions)) reste à faire.

## Annotations

Les repères du disque sont placés sur l'image déviée grâce à l'approximation de Beloborodov (2002), corrigée pour un observateur à distance finie. Écart inférieur à 2 % dans les cas testés. Elle ne sert jamais à l'image.

## Horizon, sphère de photons, ombre, anneau

| | Rayon | Nature | Dans la scène |
| --- | --- | --- | --- |
| Horizon des événements | r_s | Lieu, invisible | Cercle en pointillé, à la taille qu'il aurait sans déviation de la lumière |
| Sphère de photons | 1,5 r_s | Lieu, invisible | Cercle en pointillé, même convention |
| Ombre | 2,6 r_s vue de loin | Image : directions d'où ne vient aucune lumière | Cercle plein, taille angulaire exacte de Synge |
| Anneau de photons | Collé au bord de l'ombre | Image très comprimée du disque | Visible dans le rendu |

Les cercles en pointillé sont des repères : ils situent, ils ne montrent pas ce que l'on verrait.

## Formules affichées

Elles sont calculées à partir des paramètres de la scène, en SI et en double précision. Des tests évaluent chaque écriture et la comparent aux fonctions physiques du module. La déviation à 10 r_s et le temps de trajet de la lumière sont des approximations, étiquetées comme telles. L'effet Doppler est donné pour du gaz venant droit vers l'observateur : c'est la valeur extrême, pas celle de chaque point.

## Absent

- Rotation (Kerr) : ombre décentrée et disque plus proche. Beaucoup de trous noirs réels tournent.
- Matière sous la dernière orbite stable, champs magnétiques, jets, couronne.
- Mouvement de la caméra : elle est immobile à chaque instant, sans aberration ni décalage propre.
- Rayonnement de Hawking : seule sa température théorique est affichée. Il n'a jamais été observé.

## Références

Liste centralisée dans `src/data/sources.ts`, affichée dans l'application. Le champ `access` de chaque source dit jusqu'où elle a été vérifiée, et l'application l'affiche.

**Ouvertes en v0.2.1, chiffres utilisés retrouvés dans le texte (24)** : Schwarzschild, Ballesteros, James et al., Prša et al., Mamajek et al., GRAVITY 2018 et 2022, EHT 2019 et 2022, Miller-Jones et al., Gralla et al., Fixsen, Narayan et Yi, Beloborodov, CODATA 2022 (versions arXiv), brochure du SI, six pages de la NASA, ESA, catalogue HYG.

**Confirmées par des extraits de recherche seulement (10)** : Dyson 1920, Synge 1966, Bardeen 1972, Shakura et Sunyaev 1973, Hawking 1975, Luminet 1979, Ashby 2003, Wyman 2013, NASA SVS 13326, page de l'UAI. Ces sites n'étaient pas accessibles.

Deux corrections en sont issues : les constantes passent à CODATA 2022 (écarts inférieurs à 10⁻⁸, invisibles à l'écran), et la détection de 2018 sur l'étoile S2 est désormais décrite comme la somme du décalage gravitationnel et de l'effet Doppler transverse.

| Usage | Référence |
| --- | --- |
| Métrique | Schwarzschild 1916, [physics/9905030](https://arxiv.org/abs/physics/9905030) |
| Taille de l'ombre | Synge 1966, [10.1093/mnras/131.3.463](https://doi.org/10.1093/mnras/131.3.463) |
| Orbites, rendement | Bardeen, Press, Teukolsky 1972, [10.1086/151796](https://doi.org/10.1086/151796) |
| Disque mince | Shakura, Sunyaev 1973, [A&A 24, 337](https://ui.adsabs.harvard.edu/abs/1973A%26A....24..337S/abstract) |
| Température de Hawking | Hawking 1975, [10.1007/BF02345020](https://doi.org/10.1007/BF02345020) |
| Image d'un disque | Luminet 1979, [A&A 75, 228](https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L/abstract) |
| Placement des repères | Beloborodov 2002, [10.1086/339511](https://doi.org/10.1086/339511) |
| Rendu, Interstellar | James et al. 2015, [10.1088/0264-9381/32/6/065001](https://doi.org/10.1088/0264-9381/32/6/065001) |
| Visualisation NASA | Schnittman 2019, [SVS 13326](https://svs.gsfc.nasa.gov/13326/) |
| Déviation observée | Dyson, Eddington, Davidson 1920, [10.1098/rsta.1920.0009](https://doi.org/10.1098/rsta.1920.0009) |
| Rougissement observé | GRAVITY 2018, [10.1051/0004-6361/201833718](https://doi.org/10.1051/0004-6361/201833718) |
| Masse de Sgr A* | GRAVITY 2022, [10.1051/0004-6361/202142465](https://doi.org/10.1051/0004-6361/202142465) |
| M87* | EHT 2019, [10.3847/2041-8213/ab0ec7](https://doi.org/10.3847/2041-8213/ab0ec7) |
| Ombre de Sgr A* | EHT 2022, [10.3847/2041-8213/ac6674](https://doi.org/10.3847/2041-8213/ac6674) |
| Masse de Cygnus X-1 | Miller-Jones et al. 2021, [10.1126/science.abb3363](https://doi.org/10.1126/science.abb3363) |
| Constantes solaires | Prša et al. 2016, [1605.09788](https://arxiv.org/abs/1605.09788) |
| Couleur des étoiles | Ballesteros 2012, [10.1209/0295-5075/97/34008](https://doi.org/10.1209/0295-5075/97/34008) |
| Fonctions colorimétriques | Wyman, Sloan, Shirley 2013, [JCGT 2(2)](https://research.nvidia.com/publication/2013-07_simple-analytic-approximations-cie-xyz-color-matching-functions) |
| Unités SI | BIPM 2019, [10.59161/AUEZ1291](https://doi.org/10.59161/AUEZ1291) |
| Constantes | CODATA 2022, [2409.03787](https://arxiv.org/abs/2409.03787) |
| ua, année-lumière | [UAI](https://iauarchive.eso.org/public/themes/measuring/) |
| Parsec, magnitudes | Mamajek et al. 2015, [1510.06262](https://arxiv.org/abs/1510.06262) |
| Lune, Neptune | NASA, [Lune](https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html), [Neptune](https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html) |
| Station spatiale, Soleil, Proxima | NASA, [orbite](https://eol.jsc.nasa.gov/Tools/orbitTutorial.htm), [Soleil](https://science.nasa.gov/sun/facts), [Proxima](https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system) |
| Anatomie d'un trou noir | NASA, [science.nasa.gov](https://science.nasa.gov/universe/black-holes/anatomy) |
| Voie lactée | [ESA, Gaia](https://www.esa.int/Science_Exploration/Space_Science/Gaia/Guide_to_our_galaxy) |
| Fond cosmologique | Fixsen 2009, [10.1088/0004-637X/707/2/916](https://doi.org/10.1088/0004-637X/707/2/916) |
| Ombre et anneaux | Gralla, Holz, Wald 2019, [10.1103/PhysRevD.100.024018](https://doi.org/10.1103/PhysRevD.100.024018) |
| Horloges GPS | Ashby 2003, [10.12942/lrr-2003-1](https://doi.org/10.12942/lrr-2003-1) |
| Écoulements chauds | Narayan, Yi 1994, [10.1086/187381](https://doi.org/10.1086/187381) |
| Étoiles | [HYG Database v4.1](https://codeberg.org/astronexus/hyg), CC BY-SA 4.0 |
