# Modèles et approximations

> Écrit à partir de `src/knowledge/models.ts` par `npm run docs`. Ne pas modifier à la main : corriger le registre.

Un nouveau module ajoute ses fiches au même registre. L’onglet Modèle en donne la version courte ; Open Knowledge les affiche en entier.

La **nature** dit ce qu’est la fiche. Un modèle théorique repose sur des hypothèses, listées à part, sans être une simple hypothèse ; ce qu’il donne est calculé, pas observé.

## Trajets de la lumière, moteur sans rotation (`lightPaths`)

**Nature : modèle théorique.** La déviation de la lumière, l’ombre et l’anneau de photons autour d’un trou noir sans rotation. C’est le premier moteur d’AETHER. Il dessine pendant que l’autre se prépare, prend le relais si la carte graphique refuse la rotation, et sert de référence de comparaison. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Équations** : `x″ = −(3/2) r_s h² x/|x|⁵, h = |x × x′|` ; `|x′|² = 1 + h²/r³ (r_s = 1)` ; `sin α = (3√3/2)(r_s/r)√(1 − r_s/r)`
- **Sources** : K. Schwarzschild 1916 (vérifiée) ; S. M. Carroll 1997 (vérifiée) ; V. Perlick 2022 (vérifiée) ; J. L. Synge 1966 (vérifiée)
- **Hypothèses**
  - Trou noir sans rotation ni charge, dans le vide.
  - Le disque et les étoiles ne courbent pas l’espace-temps.
  - Optique géométrique : la longueur d’onde est infime devant r_s.
  - Observateur immobile à la position de la caméra.
- **Domaine de validité**
  - Partout hors de l’horizon pour la forme des rayons. Un rayon qui passe sous 1,5 r_s vers l’intérieur est arrêté : il ne ressort pas.
  - r est la coordonnée de Schwarzschild, pas une distance mesurée à la règle.
- **Simplifications**
  - Runge-Kutta d’ordre 4, pas de 0,20 r à 0,08 r, 72 à 220 pas au plus.
  - Un rayon qui tourne encore au dernier pas est compté comme capturé.
  - Simple précision sur la carte graphique.
- **Incertitudes**
  - Angle de sortie : au plus 4,6 × 10⁻³ rad d’écart avec la solution exacte en qualité Basse, pour des périapses de 1,6 à 10 r_s.
- **Absent**
  - Rotation (métrique de Kerr).
  - Mouvement de la caméra : ni aberration, ni décalage propre.
- **Tests**
  - `tests/unit/geodesic.test.ts` : separates captured from escaping rays at the critical impact parameter
  - `tests/unit/physics.test.ts` : has a shadow filling half the sky at the photon sphere
  - `tests/e2e/scenarios.mjs` : physics: the rendered shadow has the size predicted by general relativity
- **Ce que les tests ne disent pas**
  - Les tests portent sur le double TypeScript de l’intégrateur ; sur l’image, seule la taille de l’ombre est mesurée, à 12 et 23 r_s, à 3 % près.
  - L’accord à l’œil avec des images publiées n’est pas une vérification.

## Déviation au loin (`farField`)

**Nature : approximation.** La faible déviation des rayons loin du trou noir. Module : `singularity`. Introduit en 0.1.0, revu en 0.2.3.

- **Équations** : `α ≈ 2 r_s/b` ; `α = 2 r_s/b + (15π/16)(r_s/b)² + …`
- **Sources** : V. Perlick 2022 (vérifiée) ; J.-P. Luminet 1979 (vérifiée)
- **Hypothèses**
  - Champ faible : b très grand devant r_s.
- **Domaine de validité**
  - Moteur sans rotation seulement : utilisé pour l’image hors d’une sphère d’au moins 20 r_s, où ne reste qu’une petite part de la déviation.
  - Pour un rayon entier, la formule donne 15 % de moins que le calcul exact à b = 10 r_s (0,200 rad au lieu de 0,236), 1,5 % à 100 r_s.
- **Simplifications**
  - Premier ordre seulement.
- **Incertitudes**
  - Position du ciel, loin du trou noir dans l’image : jusqu’à 7,6 × 10⁻³ rad d’écart avec le calcul exact, vu de 62 r_s.
- **Tests**
  - `tests/unit/geodesic.test.ts` : tends to 2 r_s / b, with the known second-order term, in the weak field
  - `tests/unit/geodesic.test.ts` : is continuous across the bounding sphere to less than one 1080p pixel (45 degree field)
  - `tests/unit/integrity.test.ts` : states how far first-order bending is from the exact one

## Température et éclat du disque mince (`thinDisk`)

**Nature : modèle théorique.** La chaleur du gaz qui s’approche du trou noir, la lumière qu’il émet à chaque distance, et la couleur où il brille le plus. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Équations** : `T = [3GMṀ/(8πσr³) · 𝓡]^(1/4)` ; `𝓡 = xW/(x² − 3), x = √(2r/r_s)` ; `W = x − x_in − ∫ 3 dx/(x² − 3), entre x_in et x` ; `Ṁ = λ L_Edd/(η c²)` ; `η = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in))`
- **Sources** : D. N. Page 1974 (vérifiée) ; K. S. Thorne 1974 (vérifiée) ; J.-P. Luminet 1979 (vérifiée) ; J. M. Bardeen 1972 (vérifiée) ; M. A. Abramowicz 2013 (vérifiée) ; L.-X. Li 2005 (vérifiée) ; C. Cunningham 1976 (vérifiée)
- **Hypothèses**
  - Disque mince, opaque et stationnaire, sur des orbites circulaires.
  - Couple nul au bord interne : aucun frottement n’y transmet de rotation. Ce n’est pas l’absence de toute force : la gravité y agit comme ailleurs. L’hypothèse est classique, et discutée.
  - Chaque anneau rayonne comme un corps noir, avec la même intensité dans toutes les directions, pour qui tourne avec le gaz. La direction ne compte ensuite que par l’effet Doppler et la courbure de la lumière.
  - Hydrogène ionisé pour la limite d’Eddington.
- **Domaine de validité**
  - De 1 à 30 % environ de la limite d’Eddington. La borne haute est appuyée par une source ouverte ; la borne basse est un usage courant, sans source vérifiée ici.
  - Les réglages d’AETHER vont plus loin que ce domaine, de 0,1 % à 100 % de la limite d’Eddington, pour laisser essayer. L’application le signale. Leurs bornes sont un choix, pas une limite de la physique.
  - Bord interne sur la dernière orbite stable, à 3 r_s sans rotation : le cas des articles. Plus loin, c’est une approximation : le gaz y tourne encore sans tomber, et le modèle ne dit pas ce qui arrête le disque.
- **Simplifications**
  - La luminosité compte toute la lumière émise. Une petite part tombe dans le trou noir : moins de 1 % sans rotation, 5 % à 0,998 d’après Thorne (1974).
  - La lumière que le disque se renvoie n’est pas ajoutée : 1,7 % de l’énergie émise sans rotation, 27 % à 0,9999 d’après Li et al. (2005). Près de la rotation maximale, l’éclat du bord interne est donc à prendre avec réserve.
- **Incertitudes**
  - La température affichée est celle du modèle, pas une mesure. Elle situe un domaine (rayons X, ultraviolet, visible).
  - Si un couple agit au bord d’un disque éloigné, le gaz y est plus chaud. Dans un cas étudié, bord à 6 r_s et disque qui continue sans briller, de 20 % au maximum de température.
- **Absent**
  - Durcissement du spectre par l’atmosphère du disque, couronne, vents, champs magnétiques.
  - Écoulements chauds à faible débit, comme celui de Sagittarius A*.
- **Choix artistiques**
  - La température utilisée pour la teinte à l’écran est un réglage visuel, distinct de celle-ci. L’image ne reprend du modèle que la répartition de la lumière.
  - Le point le plus lumineux est toujours ramené au même niveau, quels que soient la masse, la rotation, la luminosité et le bord interne. L’éclat à l’écran ne permet donc pas de comparer la puissance de deux disques : les valeurs calculées, si.
- **Tests**
  - `tests/unit/accretion.test.ts` : is that of the conservation laws, integrated in 34 digits from the metric alone
  - `tests/unit/accretion.test.ts` : agrees with the numbers printed by Luminet (1979) and Thorne (1974)
  - `tests/unit/accretion.test.ts` : sends far away the luminosity it was asked for, both faces together, in watts
  - `tests/unit/accretion.test.ts` : gives the flux within one part in a thousand everywhere, edge included
  - `tests/unit/physics.test.ts` : has 5.7 % efficiency and a 1.26e31 W Eddington luminosity per solar mass
- **Ce que les tests ne disent pas**
  - Les tests vérifient que les formules sont bien calculées, pas qu’un disque réel les suit.

## Matière du disque (`diskLayer`)

**Nature : approximation.** L’épaisseur, l’opacité et le mouvement du gaz. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Équations** : `H/r = 0,014` ; `ω = √(1/2r³) (r_s = c = 1)` ; `β = 1/√(2(r − 1))`
- **Sources** : J. M. Bardeen 1972 (vérifiée) ; S. M. Carroll 1997 (vérifiée) ; N. I. Shakura 1973 (vérifiée)
- **Hypothèses**
  - Orbites circulaires, dans un seul plan, jusqu’au bord interne.
- **Domaine de validité**
  - Bord interne sur la dernière orbite stable ou plus loin : plus près, les orbites circulaires sont instables. Les deux dernières équations valent sans rotation ; les orbites avec rotation ont leur propre fiche.
- **Simplifications**
  - Avec le moteur principal, la lumière traverse le disque en un point de son plan : son épaisseur est ignorée. Le moteur sans rotation garde une couche gaussienne d’épaisseur proportionnelle au rayon.
  - Opacité réglable, sans transfert radiatif.
  - Le retard de la lumière est ignoré : tout le disque est montré au même instant.
  - La texture est renouvelée par fondu, pour ne pas s’enrouler sans fin.
- **Absent**
  - Matière en chute sous la dernière orbite stable, jets, champs magnétiques.
- **Choix artistiques**
  - Filaments, contraste, bord extérieur et luminosité absolue.
  - Le défilement des filaments est une animation : il suit la vitesse orbitale du modèle, sans montrer de vraies structures du gaz.
- **Tests**
  - `tests/unit/physics.test.ts` : puts ISCO matter at half the speed of light
  - `tests/unit/physics.test.ts` : matches Kepler for the coordinate period
- **Ce que les tests ne disent pas**
  - Aucun test ne compare la texture à un gaz réel : c’est un choix visuel.

## Décalages de la lumière (`shifts`)

**Nature : modèle théorique.** Le côté du disque qui paraît plus clair, et le rougissement près du trou noir. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Équations** : `g = √(1 − r_s/r)/√(1 − r_s/r_obs) · √(1 − β²)/(1 − ωL)` ; `I ∝ g⁴, T_obs = g T`
- **Sources** : J.-P. Luminet 1979 (vérifiée) ; J. M. Bardeen 1972 (vérifiée) ; S. M. Carroll 1997 (vérifiée) ; O. James 2015 (vérifiée)
- **Hypothèses**
  - Gaz en orbite circulaire, observateur immobile, corps noir d’intensité isotrope dans le repère local du gaz.
- **Domaine de validité**
  - La première équation est celle d’un trou noir sans rotation. Avec rotation, le facteur total vient des orbites et de l’observateur en rotation, et redonne celle-ci à rotation nulle.
  - Partager ce facteur entre gravitation et effet Doppler est une convention. Celle d’AETHER : la gravitation est le ralentissement d’un observateur sans moment cinétique, à l’endroit du gaz ; tout le reste, entraînement de l’espace compris, est l’effet Doppler. Seul le produit des deux se mesure.
  - Exact dans le modèle. Dès qu’un interrupteur est coupé, l’image ne correspond plus à aucune situation physique : c’est une expérience pédagogique.
- **Absent**
  - Mouvement propre de la caméra.
- **Choix artistiques**
  - Les couleurs partent d’une teinte choisie : elles montrent le sens du décalage, pas une couleur mesurée.
- **Tests**
  - `tests/unit/physics.test.ts` : splits the orbiting clock rate into gravitational and Doppler parts
- **Ce que les tests ne disent pas**
  - Le facteur est vérifié par le calcul ; l’asymétrie de l’image n’est pas mesurée automatiquement.

## Couleur d’un corps chaud (`colours`)

**Nature : approximation.** La teinte des étoiles et du disque selon leur température. Module : `common`. Introduit en 0.1.0, revu en 0.2.3.

- **Équations** : `T = 4600 [1/(0,92(B−V) + 1,7) + 1/(0,92(B−V) + 0,62)]` ; `loi de Planck × CIE 1931 → sRGB`
- **Sources** : F. J. Ballesteros 2012 (vérifiée) ; C. Wyman 2013 (vérifiée) ; Colour Developers (vérifiée) ; P. J. Mohr 2025 (vérifiée)
- **Hypothèses**
  - Étoiles et gaz rayonnent comme des corps noirs.
- **Domaine de validité**
  - Teinte seule, de 800 à 40 000 K. L’éclat est réglé à part.
- **Simplifications**
  - Fonctions colorimétriques remplacées par sept courbes en cloche. Écart maximal avec la table CIE 1931 : 0,024 ; écart de chromaticité d’un corps noir de 2 000 à 40 000 K : moins de 0,003.
  - Les teintes que l’écran ne peut pas montrer sont ramenées à la plus proche composante nulle.
- **Incertitudes**
  - Largeurs arrondies au dixième de nanomètre par rapport à l’article.
- **Absent**
  - Rougissement des étoiles par la poussière, raies de leur spectre.
- **Tests**
  - `tests/unit/integrity.test.ts` : follows the CIE 1931 table
  - `tests/unit/physics.test.ts` : recovers the solar temperature from its B-V index
- **Ce que les tests ne disent pas**
  - La table de contrôle est une copie, faite par une bibliothèque libre.

## Horloge locale (`clocks`)

**Nature : modèle théorique.** Le temps qui s’écoule moins vite près du trou noir. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Équations** : `Δτ/Δt = √(1 − r_s/r)` ; `Δτ/Δt = √(1 − 2r/Σ), Σ = r² + a² cos² θ (GM/c² = 1)`
- **Sources** : K. Schwarzschild 1916 (vérifiée) ; S. M. Carroll 1997 (vérifiée) ; J. M. Bardeen 1972 (vérifiée)
- **Hypothèses**
  - Horloge immobile, comme tenue par un moteur.
- **Domaine de validité**
  - Hors de l’horizon sans rotation, hors de l’ergosphère avec : plus près, aucune horloge ne peut rester immobile.
- **Simplifications**
  - Le mouvement de la caméra est ignoré.
- **Absent**
  - Horloge en chute libre ou en orbite.
- **Tests**
  - `tests/unit/knowledge.test.ts` : agrees with the physics that draws the scene

## Repères posés sur l’image (`guides`)

**Nature : approximation.** Où se trouvent des lieux que l’on ne voit pas, et les noms sur la scène. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Équations** : `1 − cos α = (1 − cos ψ)(1 − r_s/R)`
- **Sources** : A. M. Beloborodov 2002 (vérifiée) ; V. Perlick 2022 (vérifiée)
- **Hypothèses**
  - Sans rotation, formule approchée : gaz devant ou à côté du trou noir, pas juste derrière.
- **Domaine de validité**
  - Sans rotation : R supérieur à 2 r_s.
  - Avec rotation, la formule n’est plus utilisée : la place d’un nom est cherchée en suivant la lumière, et le contour de l’ombre vient des orbites de la lumière.
- **Simplifications**
  - L’horizon et la sphère de photons sont dessinés à la taille qu’ils auraient sans déviation. Ces cercles situent, ils ne montrent pas ce que l’on verrait. Avec rotation, ce ne sont plus des sphères : aucun cercle n’est dessiné.
- **Incertitudes**
  - Position des noms : moins de 2 % d’écart dans les cas testés.
- **Tests**
  - `tests/unit/annotations.test.ts` : accounts for an observer at %d r_s
  - `tests/unit/kerr-measures.test.ts` : draw the edge of the shadow where light stops coming, for any spin and any seat
- **Ce que les tests ne disent pas**
  - Ces formules ne servent jamais à l’image elle-même.

## Ciel étoilé (`stars`)

**Nature : données observées.** 41 487 étoiles réelles, vues de la Terre, jusqu’à la magnitude 8. Module : `common`. Introduit en 0.1.0, revu en 0.2.3.

- **Sources** : D. Nash (astronexus) (vérifiée) ; F. J. Ballesteros 2012 (vérifiée)
- **Hypothèses**
  - Positions J2000, sans mouvement propre.
- **Domaine de validité**
  - Directions et éclats relatifs. Le trou noir est placé devant ce ciel sans qu’aucun lieu réel ne soit reconstitué.
- **Simplifications**
  - 112 étoiles n’ont pas d’indice de couleur dans le catalogue : elles reçoivent celui du Soleil, 0,65.
  - Les étoiles sont de petites taches, que la lentille étire. Une vraie étoile resterait un point et changerait d’éclat.
  - Contraste d’éclat comprimé pour l’écran.
- **Absent**
  - Distances, parallaxe, étoiles plus faibles.
- **Choix artistiques**
  - Orientation du ciel choisie pour la composition.
- **Tests**
  - `tests/e2e/scenarios.mjs` : sky: catalogue stars are drawn where they should be
- **Ce que les tests ne disent pas**
  - Le test contrôle quelques étoiles brillantes, pas les 41 487.

## Voie lactée (`milkyWay`)

**Nature : choix artistique.** La bande pâle qui traverse le ciel. Module : `common`. Introduit en 0.1.0, revu en 0.1.0.

- **Sources** : ESA (vérifiée)
- **Domaine de validité**
  - Seul le plan de la bande est réel (coordonnées galactiques J2000).
- **Absent**
  - Toute donnée photométrique.
- **Choix artistiques**
  - Nuages, poussières, bulbe et couleurs sont inventés.
- **Tests** : aucun
- **Ce que les tests ne disent pas**
  - Rien à vérifier : c’est un décor.

## Valeurs et comparaisons (`figures`)

**Nature : approximation.** Les nombres affichés, leurs conversions et ce à quoi on les compare. Module : `common`. Introduit en 0.2.0, revu en 0.2.1.

- **Équations** : `r_s = 2GM/c²` ; `t = r/c`
- **Sources** : P. J. Mohr 2025 (vérifiée) ; A. Prša et al. 2016 (vérifiée) ; BIPM 2019 (vérifiée)
- **Hypothèses**
  - Les durées de trajet et les distances supposent un espace plat.
- **Domaine de validité**
  - Comparaisons entre grandeurs de même nature seulement : jamais un rayon avec un diamètre.
- **Simplifications**
  - Trois chiffres significatifs pour les valeurs, deux pour les comparaisons.
- **Incertitudes**
  - La masse en kilogrammes est limitée par la précision de G (2 × 10⁻⁵).
- **Tests**
  - `tests/unit/units.test.ts` : agrees with the published values of the constants
  - `tests/unit/compare.test.ts` : never crosses aspects: no mass against a volume, no radius against a diameter
  - `tests/unit/integrity.test.ts` : has the same dimensions on both sides

## Musique et ambiances (`ambience`)

**Nature : choix artistique.** Rien de physique : une présence, une émotion. Module : `singularity`. Introduit en 0.1.0, revu en 0.3.0.

- **Absent**
  - Tout signal réel. Le son ne se propage pas dans le vide, et aucune donnée n’est convertie en son.
- **Choix artistiques**
  - Une musique générée avec Suno, une intelligence artificielle, et choisie par le fondateur. Quand elle se tait, deux ambiances jouées par des instruments enregistrés. Des sons d’interaction, joués de même. Selon la version, la musique peut être absente.
  - Les sons commencent avec le geste d’entrée, que l’écran annonce ; on peut entrer en silence, et ce choix est retenu. Une page rechargée reste muette jusqu’à l’entrée.
  - La vitesse de la caméra ne change jamais le tempo ni la hauteur de la musique.
- **Tests** : aucun
- **Ce que les tests ne disent pas**
  - Les tests vérifient le silence, les niveaux et les transitions, pas la beauté. Le fondateur a approuvé chaque morceau ; leur enchaînement dans l’application n’a pas encore été écouté.

## Orbites autour d’un trou noir en rotation (`kerrOrbits`)

**Nature : modèle théorique.** Jusqu’où la matière peut s’approcher sans tomber, et l’énergie qu’elle cède en chemin. Module : `singularity`. Introduit en 0.3.0, revu en 0.3.0.

- **Équations** : `ω = 2ar/A` ; `Ω = 1/(r√r + a)` ; `η = 1 − E`
- **Sources** : J. M. Bardeen 1972 (vérifiée) ; K. S. Thorne 1974 (vérifiée) ; R. P. Kerr 1963 (citée, non consultée) ; I. D. Novikov 1973 (citée, non consultée)
- **Hypothèses**
  - Trou noir en rotation, sans charge, dans le vide.
  - Gaz sur des orbites circulaires, dans le plan de l’équateur, toujours dans le même sens. Le signe de la rotation dit si le trou noir tourne avec lui ou contre lui.
- **Domaine de validité**
  - Rotation de −0,998 à 0,998 fois la valeur extrême. Thorne (1974) : la lumière avalée par le trou noir l’empêche de tourner plus vite. C’est un résultat de modèle, pas une mesure.
  - Longueurs comptées en GM/c², la moitié d’un rayon de Schwarzschild.
- **Incertitudes**
  - Le rendement 1 − E est une énergie de liaison. La lumière avalée en retire peu sans rotation, 5 % à rotation maximale.
- **Absent**
  - Matière sous la dernière orbite stable.
- **Tests**
  - `tests/unit/kerr.test.ts` : has the limits printed by Bardeen et al. (1972)
  - `tests/unit/kerr.test.ts` : follows geodesics: u.u = -1, constant E and L from the metric, and the right period
  - `tests/unit/kerr.test.ts` : releases what Thorne (1974) prints: 0.0572, 0.318 and 0.423

## Regarder un trou noir en rotation (`kerrObservers`)

**Nature : modèle théorique.** Ce que voit un observateur immobile, et pourquoi il ne peut plus l’être trop près. Module : `singularity`. Introduit en 0.3.0, revu en 0.3.0.

- **Équations** : `r_0 = 1 + √(1 − a² cos² θ)` ; `β = −ωA sin θ/(Σ√Δ)`
- **Sources** : J. M. Bardeen 1972 (vérifiée) ; O. James 2015 (vérifiée)
- **Hypothèses**
  - Observateur principal : immobile par rapport aux étoiles lointaines, comme la caméra d’AETHER.
  - Second observateur, pour les calculs : sans moment cinétique, emporté par la rotation de l’espace.
- **Domaine de validité**
  - L’observateur immobile existe hors de l’ergosphère seulement. Plus près, le calcul refuse de répondre.
  - La caméra d’AETHER ne descend pas sous 2 r_s : elle ne peut pas y entrer.
- **Simplifications**
  - Tourner autour du trou noir change le point de vue, sans que la caméra ait une vitesse.
- **Incertitudes**
  - Entre les deux observateurs, la même lumière est vue à 9,6° d’écart au plus à 2 r_s, et à 0,06° à 23 r_s.
- **Absent**
  - Chute libre, orbite, traversée de l’horizon.
- **Tests**
  - `tests/unit/kerr.test.ts` : carries orthonormal frames, at the four distances
  - `tests/unit/kerr.test.ts` : refuses an observer that cannot exist, and never lets the camera of AETHER reach that place

## Lumière autour d’un trou noir en rotation (`kerrLight`)

**Nature : modèle théorique.** Les trajets de la lumière quand l’espace est entraîné, et l’ombre décalée et aplatie qui en résulte. Module : `singularity`. Introduit en 0.3.0, revu en 0.3.0.

- **Équations** : `R = (r² + a² − aλ)² − Δ((λ − a)² + η)` ; `Θ = η + a² cos² θ − λ² cos² θ/sin² θ` ; `Δ = r² − 2r + a²`
- **Sources** : B. Carter 1968 (citée, non consultée) ; J. M. Bardeen 1972 (vérifiée) ; S. E. Gralla 2020 (vérifiée) ; V. Perlick 2022 (vérifiée) ; C. T. Cunningham 1975 (vérifiée) ; M. Visser 2007 (partielle)
- **Hypothèses**
  - Trou noir en rotation, sans charge, dans le vide. Le disque ne courbe pas l’espace-temps.
  - Optique géométrique : la longueur d’onde est infime devant le trou noir.
- **Domaine de validité**
  - Hors de l’horizon. L’azimut n’y a pas de limite dans ces coordonnées : les rayons sont arrêtés juste avant.
  - Au bord même de l’ombre, la moindre erreur grandit à chaque tour. Aucun calcul par pas n’y échappe.
- **Simplifications**
  - Runge-Kutta d’ordre 4, dont le pas est presque un angle constant.
  - Courbure coupée : la lumière est suivie autour d’un trou noir cent mille fois moins massif, vu d’autant plus loin. Elle va droit à 0,06 pixel près, au pire, sur un écran de 1 080 pixels de haut.
  - Un rayon qui n’est pas suivi jusqu’au bout est déclaré non résolu, jamais capturé.
- **Incertitudes**
  - Dérivation interne : AETHER ne suit pas ces équations telles quelles, mais une forme équivalente, sans difficulté aux pôles. Elle est vérifiée par calcul formel et par deux autres méthodes. Aucun physicien ne l’a relue, et elle n’est pas présentée comme nouvelle.
- **Absent**
  - Retard de la lumière. Lumière que le disque se renvoie.
- **Tests**
  - `tests/unit/kerr-rays.test.ts` : finds the sky, and the place, the azimuth and the order of every crossing
  - `tests/unit/kerr-rays.test.ts` : is made of the light that circles for ever: Perlick & Tsupko (2022), equation 58
  - `tests/unit/kerr-rays.test.ts` : says so, instead of calling them captured
  - `tests/unit/kerr-spin.test.ts` : refuses the counterexample: an observer at 1.163 M around a hole whose horizon is at 2 M
  - `tests/e2e/scenarios.mjs` : kerr engine: its shader follows light as the reference in thirty digits does
- **Ce que les tests ne disent pas**
  - Les références ont été écrites par le même assistant, avec d’autres équations. Une erreur de compréhension commune reste possible.
  - Sur la carte graphique, l’image est comparée à une autre méthode, rayon par rayon, mais jamais encore sur une vraie carte : les tests tournent sur une carte simulée.
  - Tout contre le bord de l’ombre, plusieurs rayons par pixel sont moyennés. Quand le verdict direct ne tranche pas pour une petite part d’entre eux, 5 % au plus, elle est écartée de la moyenne, et le diagnostic la signale dès 3 %. Au-delà, le pixel est peint en magenta.

## Schéma de l’espace entraîné (`dragging`)

**Nature : modèle théorique.** La vitesse à laquelle un trou noir en rotation emporte les repères autour de lui, dans le plan du disque. C’est un schéma : ses points ne sont pas des objets. Module : `singularity`. Introduit en 0.3.0, revu en 0.3.0.

- **Équations** : `ω = 2ar/((r² + a²)² − a²Δ)` ; `Ω = 1/(r√r + a)`
- **Sources** : J. M. Bardeen 1972 (vérifiée)
- **Hypothèses**
  - Ce qui tourne à la vitesse ω est un observateur sans moment cinétique, maintenu à distance constante. C’est le même que celui auquel AETHER compare la vitesse du gaz.
  - Le temps est celui d’une horloge très lointaine, t. Unités : G = c = M = 1. Le signe est celui de la rotation, positif dans le sens du disque.
- **Domaine de validité**
  - Partout hors de l’horizon, ergosphère comprise : cet observateur y existe encore, alors qu’un observateur immobile n’existe plus. Sur l’horizon, sa vitesse devient celle du trou noir.
  - Dans le plan du disque seulement. Ailleurs, l’entraînement dépend aussi de la latitude.
- **Simplifications**
  - Le rayon dessiné est la coordonnée r, à l’échelle. Ce n’est pas une distance mesurée, et le dessin ne montre pas la courbure de l’espace.
  - Aucune amplification : les vitesses sont celles du modèle, au rythme de la scène. La ligne repart droite toutes les 60 r_s/c, soit 12 secondes au réglage de départ.
  - Vu depuis l’axe, sans lentille gravitationnelle : la caméra de la scène ne le verrait pas ainsi.
- **Incertitudes**
  - Une vitesse angulaire dépend du temps choisi pour la mesurer. Un autre observateur en donnerait une autre valeur.
- **Absent**
  - La chute vers le trou noir, et les forces nécessaires pour rester à distance constante.
- **Choix artistiques**
  - Points, lignes, couleurs et fondus.
- **Tests**
  - `tests/unit/dragging.test.ts` : is the rate of the metric, at every radius and every rotation
  - `tests/unit/dragging.test.ts` : draws each mark where the equation puts it
- **Ce que les tests ne disent pas**
  - Les tests vérifient le calcul et le dessin, pas ce qu’une personne en comprend.

## Traitement de la lumière (`lightTreatment`)

**Nature : choix artistique.** Trois façons de montrer le même disque, dont l’éclat change énormément avec la rotation. Module : `singularity`. Introduit en 0.3.0, revu en 0.3.0.

- **Équations** : `I → I^k` ; `k = √(ln F₀/ln F_a) ≤ 1` ; `E = 0,7 log₂(0,13/m)` ; `−2 ≤ E ≤ 4`
- **Hypothèses**
  - AETHER : k est l’exposant appliqué à l’éclat I du disque. Photographique : E est l’ouverture, en diaphragmes, et m la lumière moyenne de l’image.
  - F₀ et F_a sont les parts d’éclat à 10 r_s, comparées au maximum, sans rotation et avec celle qui est dessinée.
- **Domaine de validité**
  - Les trajets, les décalages, le flux calculé et les valeurs affichées sont les mêmes dans les trois traitements.
  - Le mode Scientifique garde la même exposition : deux rotations s’y comparent. Les deux autres ne le permettent pas.
  - Aucun ne montre ce qu’un œil verrait.
- **Simplifications**
  - Même en mode Scientifique, le maximum du disque est ramené au même niveau pour chaque rotation : on compare des formes et des contrastes, pas des puissances.
  - Le spectre est réduit à trois couleurs, à partir d’une teinte choisie. Le halo et la courbe de contraste de l’écran restent.
- **Absent**
  - Sensibilité de l’œil, éblouissement, couleurs réelles d’un disque de rayons X.
- **Choix artistiques**
  - Les deux lois sont des choix d’AETHER, retenus après comparaison. Elles n’imitent ni une pellicule ni un capteur précis.
- **Tests**
  - `tests/unit/kerr-shader.test.ts` : softens the contrast more as the rotation grows, by half of what would erase it
  - `tests/unit/kerr-shader.test.ts` : opens the camera by a written law, within bounds
