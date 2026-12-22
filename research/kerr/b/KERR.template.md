# SINGULARITY II, phase B : KERR

> 22 décembre 2026. Fondations physiques et numériques du trou noir en rotation. **L'image d'AETHER n'a pas changé** : rien de ce qui suit n'y est branché. Dans l'attente de la revue de ChatGPT et de la validation du fondateur.

## Ce qui existe maintenant

| Fichier | Rôle |
| --- | --- |
| `physics/units.ts` | Unités distinctes, passages, contrôle des entrées |
| `physics/kerr/metric.ts` | Métrique et son inverse, horizon, limite statique, ergosphère, distance propre |
| `physics/kerr/orbits.ts` | Orbites, dernière orbite stable, orbites de la lumière, décalage de fréquence, énergie de liaison |
| `physics/kerr/observer.ts` | Observateur statique et ZAMO, tétrades, photon reçu, aller et retour, axes de la scène |
| `physics/kerr/rays.ts` | Trajets de la lumière, événements ordonnés, rayon non résolu |
| `physics/kerr/shadow.ts` | Sort d'un rayon sans le suivre, bord de l'ombre |

Équations, conditions initiales et démonstrations : [PHYSICS.md](PHYSICS.md). Conventions : [CONVENTIONS.md](CONVENTIONS.md).

## Trois références, aucune tirée du code testé

| Référence | Méthode | Rayons |
| --- | --- | --- |
| **Trente chiffres** (`gold.py`) | Quadratures et fonctions elliptiques, aucune intégration pas à pas. Jusqu'à l'infini | 336, deux par configuration, figés dans les tests |
| **Kerr-Schild** (`reference.py`) | Autres coordonnées, autres équations, ordre 8. L'observateur est construit par orthonormalisation dans cette métrique, sans les formules de l'application | @@N_ALL@@ |
| **Valeurs publiées** | Bardeen et al. 1972, Thorne 1974, Synge 1966, Perlick et Tsupko 2022 | |

**Les deux premières l'une contre l'autre, sans l'application** : @@CROSS@@

**Ce que ces contrôles ne garantissent pas.** Un même assistant a écrit les trois. Une erreur de compréhension commune reste possible, réduite par les valeurs publiées.

### Trois fois où la référence avait tort

Le code et sa référence ont divergé trois fois. J'ai chaque fois cherché laquelle se trompait, par une troisième voie :

1. **76 passages en trop** dans la référence de Kerr-Schild : caméra dans le plan du disque, elle comptait un passage là où la caméra se trouve. Corrigé.
2. **5 rayons sur @@N_ALL@@** classés échappés à tort par Kerr-Schild, au bord même de l'ombre. Tranché en trente chiffres par le signe du potentiel radial de Bardeen et al. (`arbitrate.py`). Les propres résultats de Kerr-Schild à deux pas différents ne s'accordaient pas.
3. **2 rayons sur 336** mal intégrés par la première version du calcul en trente chiffres, près de l'axe. Quadrature resserrée ; l'écart est retombé sur la valeur du code.

Le seul défaut trouvé du côté du code nouveau l'a été dans le shader de diagnostic : sa recherche du point de passage rejetait la bonne réponse une fois atteinte. Corrigé.

## Les 168 configurations

7 spins × 6 inclinaisons × 4 distances, @@PER@@ rayons chacune, soit **@@N_MAIN@@ rayons**. Détail ligne à ligne : [KERR_MATRIX.md](KERR_MATRIX.md).

**Le tirage est volontairement sévère** : un tiers dans toutes les directions, un tiers dans le champ de l'application, un tiers collé au bord de l'ombre, entre 10⁻⁵ et 10⁻¹ de son rayon. Les colonnes sont séparées pour cette raison.

**Conditions** : TypeScript en double précision ; shader de diagnostic en simple précision, WebGL 2, **rendu logiciel** SwiftShader. Pixel de 1080p : 6,46 × 10⁻⁴ rad, champ de 40°. Seuls entrent dans les erreurs les rayons dont la référence est elle-même sûre à 10⁻⁷.

### Classement des rayons

| | Pas | Rayons | Non résolus | Mal classés | Mal classés à plus de 10⁻³ du bord |
| --- | --- | --- | --- | --- | --- |
@@FATES@@

Le verdict analytique, qui ne suit pas le rayon, ne se trompe sur aucun des @@N_ALL@@.

### Direction du ciel (rad)

@@SKY@@

### Position des passages dans le disque

Écart relatif, rayon et azimut réunis, entre la dernière orbite stable et 60 GM/c², au pas 0,1 :

@@DISK@@

**Azimut seul** : @@AZIMUTH@@ **Ordre des passages** : aucune inversion.

**Images successives du disque**, shader, pas 0,1 : @@IMAGES@@

### Déplacement réel dans l'image

Shader, pas 0,1. De combien faut-il bouger à l'écran pour annuler l'erreur ?

@@SCREEN@@

![Erreur sur le ciel et déplacement dans l'image](../../research/kerr/figures/b-errors.png)

*Chaque point est un rayon. À gauche, l'erreur grandit en approchant du bord de l'ombre. À droite, le même rayon : la lentille comprime si fort le ciel à cet endroit que l'erreur disparaît de l'image.*

### Analyse des maximums

**Sur le ciel, @@OVER@@ rayons sur @@N_SCREEN@@ se déplacent de plus d'un dixième de pixel.** Les voici tous :

@@LARGEST@@

- **Le maximum, @@MAXPX@@ pixels, n'est pas une erreur du trajet** : ce rayon se trompe de 1,5 × 10⁻⁶ rad sur le ciel. Mais il sort près d'une caustique, où la lentille étire le ciel @@STRETCH@@ fois : un point du ciel y devient un arc, et n'a plus de place unique dans l'image.
- **Les autres** sont tous à 2 ou 8 r_s, presque tous au bord de l'ombre.

**Sur le disque, @@DISK_OVER@@ passages sur @@N_DISK@@ dépassent un dixième de pixel, et @@DISK_OVER1@@ dépasse un pixel.** Les huit premiers :

@@LARGEST_DISK@@

Deux causes différentes :

- **La vue presque par la tranche, au bord de l'ombre.** L'erreur sur le disque est celle de la simple précision, moins d'un millionième. Mais le disque y est écrasé des centaines ou des milliers de fois : bouger d'un pixel parcourt toute sa surface. Rien à corriger dans le trajet ; c'est au lissage de l'image de traiter ces zones.
- **Le bord interne d'un trou noir presque extrême, vu de 2 r_s.** Ici l'erreur est réelle, de l'ordre du millième : l'azimut est mal intégré près de l'horizon, à 1,3 GM/c². Elle atteint 0,8 pixel au pas 0,1. **La phase D devra raccourcir le pas dans cette région**, ou intégrer à part la partie singulière de l'entraînement, connue en forme fermée.

**Aucune garantie par rayon n'est revendiquée.** Un autre tirage trouvera d'autres maximums.

## Observateurs

L'application utilisera l'observateur **statique**. Le prototype de la phase A utilisait le ZAMO.

| Contrôle | Résultat |
| --- | --- |
| Tétrades orthonormées, deux observateurs, quatre distances, sept spins, sept inclinaisons hors de l'axe | 10⁻⁹ ou mieux |
| Photon de masse nulle ; λ, η et énergie retrouvés depuis la métrique | 10⁻⁹ |
| Constantes, face à l'observateur construit en Kerr-Schild | 2 × 10⁻¹⁴ |
| Aller et retour regard, photon, regard, axe compris | 10⁻¹² |
| Statique : même énergie dans toutes les directions, horloge 1/√(1 − 2r/Σ) | 10⁻¹² |
| À spin nul : les deux observateurs sont le même. À spin faible : écart proportionnel au spin | Vérifié |
| Statique refusé dans l'ergosphère et jusqu'à 5 % au-dessus ; ZAMO accepté jusqu'à l'horizon | Vérifié |
| Aucune position de la caméra d'AETHER n'est refusée | Vérifié à 2 r_s, tous spins, toutes inclinaisons |

**Ce que l'on verrait changer**, vu à 89° de l'axe, champ de l'application :

@@OBSERVERS@@

![Écart entre les observateurs](../../research/kerr/figures/b-observers.png)

**Lecture.** Au-delà de 23 r_s, le choix ne se voit presque pas. À 2 r_s, il déplace l'image de plusieurs centaines de pixels et change l'éclat : la phase D devra employer l'observateur statique, avec exactement ces formules.

## Événements dans un pas

**Le défaut du prototype.** Il testait l'arrêt du rayon avant de chercher un passage dans le plan. Quand un même pas contenait les deux, le passage était perdu, même s'il venait avant.

**Ce que fait `rays.ts`** : dans chaque pas, tous les événements sont placés sur la même courbe (passages dans le plan, sortie, chute), triés, puis comptés jusqu'à la fin du rayon. Un passage à la jonction de deux pas appartient à un seul.

| Cas | Traitement et test |
| --- | --- |
| Passage au début ou à la fin d'un pas | Compté une fois, jamais deux ni zéro |
| Passage et chute dans le même pas | Compté s'il vient avant. Testé en arrêtant le rayon juste avant puis juste après chaque passage |
| Nombre de passages selon la longueur du pas | Identique de 0,01 à 0,2, sur les sept spins |
| Rayon dans le plan | Signalé `coplanar`, aucun passage |
| Caméra dans le plan | Aucun passage à l'endroit de la caméra |
| Rayon rasant ; rayon tangent | Le rasant traverse. Le tangent n'existe pas : démontré dans [PHYSICS.md](PHYSICS.md) |
| Deux passages dans un pas | Impossible jusqu'au pas 0,2 : démontré, et vérifié |
| Retournements en rayon et en latitude | Aucun saut, quel que soit le découpage |
| Bord de l'ombre | À 10⁻⁵ de part et d'autre, le rayon tombe ou s'échappe comme il se doit : 84 vues |
| Orbite critique exacte | Tourne jusqu'à épuisement, **déclarée non résolue** |
| Budget épuisé | `unresolved`, raison `budget`. **Jamais « capturé »**. Les passages déjà trouvés sont gardés |
| Valeur non finie | `unresolved`, raison `not finite` |
| Images secondaires | Tous les passages sont rendus, dans l'ordre. Jusqu'à quatre et plus au bord de l'ombre |

**Près de l'horizon**, l'azimut perd en précision, puis n'a plus de sens. Mesures dans [PHYSICS.md](PHYSICS.md). Un passage à moins de 2 % de l'horizon n'est pas comparé en azimut : c'est une limite des coordonnées, et le disque n'y descend pas.

## Continuité et symétries

| Contrôle | Résultat |
| --- | --- |
| Spins +10⁻⁶, 0, −10⁻⁶ | Continu, et la pente est la même des deux côtés : ce que +a ajoute, −a le retire, à 10⁻⁷ près |
| Spins ±10⁻³ et ±10⁻⁶, contre les références | Même précision qu'ailleurs |
| Inverser le spin | Les **trajets** sont retournés. Le **disque** ne l'est pas : son bord interne se déplace de plus de 3 GM/c² |
| Vu du plan, haut et bas | Identiques à 10⁻¹² |
| Vu d'un pôle ou de l'autre | Identiques à 10⁻¹¹ |
| Tourner la caméra autour de l'axe | Seul l'azimut change |
| Passer par l'axe | Aucun effet |
| Spin nul, contre l'intégrale exacte de Schwarzschild | 10⁻⁶ rad |
| Ordre de convergence | 4 |

## Critères de [VALIDATION.md](VALIDATION.md)

| Critère | Seuil | Obtenu | |
| --- | --- | --- | --- |
@@CRITERIA@@

**Non refait en phase B** : la dérive des invariants le long du rayon, mesurée en phase A sur le même schéma (condition nulle, 9 × 10⁻⁵ au pas 0,1, pour un seuil de 10⁻³).

## Ce qui a été contrôlé, et comment

| Nature | Quoi |
| --- | --- |
| **Exécuté** | Tout ce qui précède, avec ses scripts et ses résultats |
| **Théorique, démontré sans mesure** | Pas de tangence ; pas de double passage dans un pas (aussi vérifié) |
| **Demande une vraie carte graphique** | Durées ; arrondis des divisions et des racines ; qualité réelle de sa trigonométrie |
| **Demande une personne** | Relecture de la dérivation par un physicien ; jugement artistique |

## Non-régression

| Contrôle | Avant la phase B | Après |
| --- | --- | --- |
| Tests unitaires | 286 sur 286 | 341 sur 341 |
| Scénarios Chromium | 49 sur 49 | 50 sur 50 |
| Types, ESLint, build, dépendances | Corrects, 0 vulnérabilité, aucune dépendance ajoutée | Idem |
| 19 vues de référence | Identiques au bit près | Identiques au bit près |
| Code livré de la scène, du shader, du son et du trou noir | | Identique, aux noms de fichiers près |
| Accessibilité des fiches modifiées, axe-core, WCAG 2.2 A et AA | | Aucun défaut, à 390 et 1100 px, dans les deux langues |
| Intégration continue, GitHub | Réussie sur `main` | **Non lancée sur cette branche**, pour ne pas consommer de minutes sans accord |

**Seuls changements visibles**, tous dans Open Knowledge : trois fiches « en préparation », sept sources, une phrase corrigée sur le son.

## Limites

- **Le shader de diagnostic n'est pas celui de l'application**, qui n'existe pas encore. Il partage ses formules, pas son disque ni son ciel.
- Rendu logiciel : simple précision conforme à la norme, mais aucune carte réelle.
- La référence de Kerr-Schild ne sait plus répondre très près du bord de l'ombre. Ces rayons sont classés, pas mesurés.
- Au pas 0,2, @@WRONG02@@ rayons sur @@N_MAIN@@ sont mal classés, tous au bord de l'ombre. Au pas 0,1, aucun.
- Le retard de la lumière, la chute libre et les caméras en mouvement sont hors de la v0.3.0.

## Refaire

Voir `research/kerr/b/README.md`.
