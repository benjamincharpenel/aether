# Modèles et approximations

> Écrit à partir de `src/knowledge/models.ts` par `npm run docs`. Ne pas modifier à la main : corriger le registre.

Un nouveau module ajoute ses fiches au même registre. L’onglet Modèle en donne la version courte ; Open Knowledge les affiche en entier.

La **nature** dit ce qu’est la fiche. Un modèle théorique repose sur des hypothèses, listées à part, sans être une simple hypothèse ; ce qu’il donne est calculé, pas observé.

## Trajets de la lumière (`lightPaths`)

**Nature : modèle théorique.** La déviation de la lumière, l’ombre et l’anneau de photons autour d’un trou noir sans rotation. Module : `singularity`. Introduit en 0.1.0, revu en 0.1.0.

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
  - Utilisé pour l’image hors d’une sphère d’au moins 20 r_s, où ne reste qu’une petite part de la déviation.
  - Pour un rayon entier, la formule donne 15 % de moins que le calcul exact à b = 10 r_s (0,200 rad au lieu de 0,236), 1,5 % à 100 r_s.
- **Simplifications**
  - Premier ordre seulement.
- **Tests**
  - `tests/unit/geodesic.test.ts` : tends to 2 r_s / b, with the known second-order term, in the weak field
  - `tests/unit/geodesic.test.ts` : is continuous across the bounding sphere to less than one 1080p pixel (45 degree field)
  - `tests/unit/integrity.test.ts` : states how far first-order bending is from the exact one

## Température du disque mince (`thinDisk`)

**Nature : modèle théorique.** La chaleur du gaz qui s’approche du trou noir, et la couleur où il brille le plus. Module : `singularity`. Introduit en 0.1.0, revu en 0.2.3.

- **Équations** : `T = [3GMṀ/(8πσr³) · (1 − √(r_in/r))]^(1/4)` ; `Ṁ = λ L_Edd/(η c²), η = 1 − √(8/9)` ; `maximum : r = (49/36) r_in`
- **Sources** : N. I. Shakura 1973 (vérifiée) ; M. A. Abramowicz 2013 (vérifiée) ; J. M. Bardeen 1972 (vérifiée) ; D. N. Page 1974 (vérifiée) ; J.-P. Luminet 1979 (vérifiée)
- **Hypothèses**
  - Disque mince, opaque et stationnaire, sans couple au bord interne.
  - Chaque anneau rayonne comme un corps noir.
  - Hydrogène ionisé pour la limite d’Eddington.
- **Domaine de validité**
  - De 1 à 30 % environ de la limite d’Eddington. La borne haute est appuyée par une source ouverte ; la borne basse est un usage courant, sans source vérifiée ici.
- **Simplifications**
  - Profil newtonien, sans correction relativiste de structure. Bord interne à 3 r_s et débit égal : la solution relativiste de Page et Thorne culmine à 4,8 r_s au lieu de 4,1, avec une température maximale 19 % plus basse. Celle affichée est donc 23 % trop haute. L’écart tombe à 8 % pour un bord à 4 r_s et à 1 % à 9 r_s.
  - Le débit est déduit d’un rendement relativiste fixe de 5,7 %, alors que ce profil newtonien rayonne r_s/(4 r_in) de l’énergie de masse, soit 8,3 % à 3 r_s. La puissance de ce disque dépasse donc de 46 % celle demandée.
- **Incertitudes**
  - La température affichée est celle du modèle, pas une mesure. Elle situe un domaine (rayons X, ultraviolet, visible).
- **Absent**
  - Durcissement du spectre par l’atmosphère du disque, couronne, vents, champs magnétiques.
  - Écoulements chauds à faible débit, comme celui de Sagittarius A*.
- **Choix artistiques**
  - La température utilisée pour la teinte à l’écran est un réglage visuel, distinct de celle-ci.
- **Tests**
  - `tests/unit/physics.test.ts` : peaks at 49/36 of the inner radius with the 0.488 factor
  - `tests/unit/physics.test.ts` : has 5.7 % efficiency and a 1.26e31 W Eddington luminosity per solar mass
  - `tests/unit/integrity.test.ts` : documents the energy budget of the Newtonian disk
  - `tests/unit/integrity.test.ts` : says how far the Newtonian disk is from the relativistic one
- **Ce que les tests ne disent pas**
  - Les tests vérifient que les formules sont bien calculées, pas qu’un disque réel les suit.

## Matière du disque (`diskLayer`)

**Nature : approximation.** L’épaisseur, l’opacité et le mouvement du gaz. Module : `singularity`. Introduit en 0.1.0, revu en 0.1.0.

- **Équations** : `H/r = 0,014` ; `ω = √(1/2r³) (r_s = c = 1)` ; `β = 1/√(2(r − 1))`
- **Sources** : J. M. Bardeen 1972 (vérifiée) ; S. M. Carroll 1997 (vérifiée) ; N. I. Shakura 1973 (vérifiée)
- **Hypothèses**
  - Orbites circulaires, dans un seul plan, jusqu’au bord interne.
- **Domaine de validité**
  - Bord interne à 3 r_s ou plus : plus près, les orbites circulaires sont instables.
- **Simplifications**
  - Couche gaussienne d’épaisseur proportionnelle au rayon, d’opacité réglable, sans transfert radiatif.
  - Le retard de la lumière est ignoré : tout le disque est montré au même instant.
  - La texture est renouvelée par fondu, pour ne pas s’enrouler sans fin.
- **Absent**
  - Matière en chute sous la dernière orbite stable, jets, champs magnétiques.
- **Choix artistiques**
  - Filaments, contraste, bord extérieur et luminosité absolue.
- **Tests**
  - `tests/unit/physics.test.ts` : puts ISCO matter at half the speed of light
  - `tests/unit/physics.test.ts` : matches Kepler for the coordinate period
- **Ce que les tests ne disent pas**
  - Aucun test ne compare la texture à un gaz réel : c’est un choix visuel.

## Décalages de la lumière (`shifts`)

**Nature : modèle théorique.** Le côté du disque qui paraît plus clair, et le rougissement près du trou noir. Module : `singularity`. Introduit en 0.1.0, revu en 0.1.0.

- **Équations** : `g = √(1 − r_s/r)/√(1 − r_s/r_obs) · √(1 − β²)/(1 − ωL)` ; `I ∝ g⁴, T_obs = g T`
- **Sources** : J.-P. Luminet 1979 (vérifiée) ; J. M. Bardeen 1972 (vérifiée) ; S. M. Carroll 1997 (vérifiée) ; O. James 2015 (vérifiée)
- **Hypothèses**
  - Gaz en orbite circulaire, observateur immobile, émission isotrope de corps noir.
- **Domaine de validité**
  - Exact dans le modèle. Dès qu’un interrupteur est coupé, l’image ne correspond plus à aucune situation physique.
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

**Nature : modèle théorique.** Le temps qui s’écoule moins vite près du trou noir. Module : `singularity`. Introduit en 0.1.0, revu en 0.2.0.

- **Équations** : `Δτ/Δt = √(1 − r_s/r)`
- **Sources** : K. Schwarzschild 1916 (vérifiée) ; S. M. Carroll 1997 (vérifiée)
- **Hypothèses**
  - Horloge immobile, comme tenue par un moteur.
- **Domaine de validité**
  - Hors de l’horizon.
- **Simplifications**
  - Le mouvement de la caméra est ignoré.
- **Absent**
  - Horloge en chute libre ou en orbite.
- **Tests**
  - `tests/unit/knowledge.test.ts` : agrees with the physics that draws the scene

## Repères posés sur l’image (`guides`)

**Nature : approximation.** Où se trouvent des lieux que l’on ne voit pas, et les noms sur la scène. Module : `singularity`. Introduit en 0.1.0, revu en 0.2.0.

- **Équations** : `1 − cos α = (1 − cos ψ)(1 − r_s/R)`
- **Sources** : A. M. Beloborodov 2002 (vérifiée)
- **Hypothèses**
  - Gaz devant ou à côté du trou noir, pas juste derrière.
- **Domaine de validité**
  - R supérieur à 2 r_s.
- **Simplifications**
  - L’horizon et la sphère de photons sont dessinés à la taille qu’ils auraient sans déviation. Ces cercles situent, ils ne montrent pas ce que l’on verrait.
- **Incertitudes**
  - Position des noms : moins de 2 % d’écart dans les cas testés.
- **Tests**
  - `tests/unit/annotations.test.ts` : accounts for an observer at %d r_s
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

**Nature : choix artistique.** Rien de physique : une présence, une émotion. Module : `singularity`. Introduit en 0.1.0, revu en 0.2.4.

- **Absent**
  - Tout signal réel. Le son ne se propage pas dans le vide, et aucune donnée n’est convertie en son.
- **Choix artistiques**
  - Une pièce originale, deux ambiances et des sons d’interaction, joués par des instruments enregistrés. Coupés par défaut.
  - Écrite pour la contemplation à 1× : dix mesures par vue. La vitesse de la caméra ne change jamais le tempo ni la hauteur.
- **Tests** : aucun
- **Ce que les tests ne disent pas**
  - Les tests vérifient le silence, les niveaux et les transitions, pas la beauté. Le fondateur a choisi la musique à l’écoute ; les ambiances attendent la sienne.
