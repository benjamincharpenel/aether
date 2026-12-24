# SINGULARITY II, phase B : KERR

> 22 décembre 2026. Fondations physiques et numériques du trou noir en rotation. **L'image d'AETHER n'a pas changé** : rien de ce qui suit n'y est branché. **Validation conditionnelle** après revue de ChatGPT. Corrigé le 24 décembre 2026 (phase B.1), dans l'attente de la validation du fondateur.

## Ce qui existe maintenant

| Fichier | Rôle |
| --- | --- |
| `physics/units.ts` | Unités distinctes, passages, contrôle des entrées |
| `physics/kerr/metric.ts` | Métrique et son inverse, horizon, limite statique, ergosphère, distance propre |
| `physics/kerr/orbits.ts` | Orbites, dernière orbite stable, orbites de la lumière, décalage de fréquence, énergie de liaison |
| `physics/kerr/observer.ts` | Observateur statique et ZAMO, tétrades, photon reçu, aller et retour, axes de la scène |
| `physics/kerr/rays.ts` | Trajets de la lumière, événements ordonnés, rayon non résolu |
| `physics/kerr/shadow.ts` | Sort d'un rayon sans le suivre (échappé, capturé ou indécidable), bord de l'ombre |

Équations, conditions initiales et démonstrations : [PHYSICS.md](PHYSICS.md). Conventions : [CONVENTIONS.md](CONVENTIONS.md).

## Trois références, aucune tirée du code testé

| Référence | Méthode | Rayons |
| --- | --- | --- |
| **Trente chiffres** (`gold.py`) | Quadratures et fonctions elliptiques, aucune intégration pas à pas. Jusqu'à l'infini | 336, deux par configuration, figés dans les tests |
| **Kerr-Schild** (`reference.py`) | Autres coordonnées, autres équations, ordre 8. L'observateur est construit par orthonormalisation dans cette métrique, sans les formules de l'application | 36 000 |
| **Valeurs publiées** | Bardeen et al. 1972, Thorne 1974, Synge 1966, Perlick et Tsupko 2022 | |

**Les deux premières l'une contre l'autre, sans l'application** : 336 rayons, aucun classé autrement ; 584 passages comparés, écart de rayon 1,2 × 10⁻¹¹ en médiane et 4,6 × 10⁻⁹ au maximum, écart d'azimut 5,7 × 10⁻¹¹ et 1,4 × 10⁻⁸ rad. 9 passages écartés parce que Kerr-Schild n'en était pas sûr lui-même.

**Ce que ces contrôles ne garantissent pas.** Un même assistant a écrit les trois. Une erreur de compréhension commune reste possible, réduite par les valeurs publiées.

### Trois fois où la référence avait tort

Le code et sa référence ont divergé trois fois. J'ai chaque fois cherché laquelle se trompait, par une troisième voie :

1. **76 passages en trop** dans la référence de Kerr-Schild : caméra dans le plan du disque, elle comptait un passage là où la caméra se trouve. Corrigé.
2. **5 rayons sur 36 000** classés échappés à tort par Kerr-Schild, au bord même de l'ombre. Tranché en trente chiffres par le signe du potentiel radial de Bardeen et al. (`arbitrate.py`). Les propres résultats de Kerr-Schild à deux pas différents ne s'accordaient pas.
3. **2 rayons sur 336** mal intégrés par la première version du calcul en trente chiffres, près de l'axe. Quadrature resserrée ; l'écart est retombé sur la valeur du code.

Du côté du code nouveau, la phase B avait trouvé un défaut, dans le shader de diagnostic : sa recherche du point de passage rejetait la bonne réponse une fois atteinte.

**La revue de ChatGPT en a trouvé trois autres, que ces références ne pouvaient pas voir** : aucun rayon tiré ne partait tangentiellement, et aucune caméra n'était sous 4 GM/c². Détail dans [KERR_B1.md](KERR_B1.md). Une troisième référence couvre depuis cette région :

- 5 030 rayons, dont 1 632 tangentiels : 0 mal classé par le verdict, 0 par le trajet. Direction du ciel : 2,6 × 10⁻⁹ rad en médiane, 9,1 × 10⁻⁶ au maximum, pas 0,02.

## Les 168 configurations

*Refaites en B.1, après les corrections : tous les résultats de la phase B sont identiques, chiffre pour chiffre.*

7 spins × 6 inclinaisons × 4 distances, 150 rayons chacune, soit **25 200 rayons**. Détail ligne à ligne : [KERR_MATRIX.md](KERR_MATRIX.md).

**Le tirage est volontairement sévère** : un tiers dans toutes les directions, un tiers dans le champ de l'application, un tiers collé au bord de l'ombre, entre 10⁻⁵ et 10⁻¹ de son rayon. Les colonnes sont séparées pour cette raison.

**Conditions** : TypeScript en double précision ; shader de diagnostic en simple précision, WebGL 2, **rendu logiciel** SwiftShader. Pixel de 1080p : 6,46 × 10⁻⁴ rad, champ de 40°. Seuls entrent dans les erreurs les rayons dont la référence est elle-même sûre à 10⁻⁷.

### Classement des rayons

| | Pas | Rayons | Non résolus | Mal classés | Mal classés à plus de 10⁻³ du bord |
| --- | --- | --- | --- | --- | --- |
| TypeScript, double précision | 0,2 | 25 200 | 0 | 4 | 0 sur 21 293 |
| TypeScript, double précision | 0,1 | 25 200 | 0 | 0 | 0 sur 21 293 |
| TypeScript, double précision | 0,05 | 25 200 | 0 | 0 | 0 sur 21 293 |
| Shader, simple précision | 0,2 | 25 200 | 0 | 4 | 0 sur 21 293 |
| Shader, simple précision | 0,1 | 25 200 | 0 | 0 | 0 sur 21 293 |
| Shader, simple précision | 0,05 | 25 200 | 0 | 0 | 0 sur 21 293 |

Le verdict analytique, qui ne suit pas le rayon, ne se trompe sur aucun des 36 000.

### Direction du ciel (rad)

|  | Pas | Zone | Rayons | Médiane | Centile 95 | Centile 99 | Maximum |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TypeScript, double précision | 0,1 | Toutes directions | 7 795 | 3,9 × 10⁻⁷ | 1,9 × 10⁻⁶ | 2,6 × 10⁻⁶ | 8,9 × 10⁻⁴ |
| TypeScript, double précision | 0,1 | Champ de l’application | 5 459 | 1,1 × 10⁻⁶ | 3,0 × 10⁻⁶ | 4,0 × 10⁻⁶ | 1,8 × 10⁻⁴ |
| TypeScript, double précision | 0,1 | Bord de l’ombre | 3 819 | 5,6 × 10⁻⁵ | 0,0046 | 0,0096 | 0,021 |
| Shader, simple précision | 0,2 | Toutes directions | 7 795 | 6,0 × 10⁻⁶ | 3,1 × 10⁻⁵ | 4,1 × 10⁻⁵ | 0,014 |
| Shader, simple précision | 0,2 | Champ de l’application | 5 459 | 1,7 × 10⁻⁵ | 4,9 × 10⁻⁵ | 6,6 × 10⁻⁵ | 0,0026 |
| Shader, simple précision | 0,2 | Bord de l’ombre | 3 819 | 9,8 × 10⁻⁴ | 0,077 | 0,16 | 0,35 |
| Shader, simple précision | 0,1 | Toutes directions | 7 795 | 4,1 × 10⁻⁷ | 2,0 × 10⁻⁶ | 3,1 × 10⁻⁶ | 8,3 × 10⁻⁴ |
| Shader, simple précision | 0,1 | Champ de l’application | 5 459 | 1,1 × 10⁻⁶ | 3,3 × 10⁻⁶ | 5,2 × 10⁻⁶ | 3,2 × 10⁻⁴ |
| Shader, simple précision | 0,1 | Bord de l’ombre | 3 819 | 7,3 × 10⁻⁵ | 0,0063 | 0,015 | 0,04 |
| Shader, simple précision | 0,05 | Toutes directions | 7 795 | 1,2 × 10⁻⁷ | 4,2 × 10⁻⁷ | 1,5 × 10⁻⁶ | 0,001 |
| Shader, simple précision | 0,05 | Champ de l’application | 5 459 | 1,9 × 10⁻⁷ | 8,9 × 10⁻⁷ | 3,5 × 10⁻⁶ | 1,2 × 10⁻⁴ |
| Shader, simple précision | 0,05 | Bord de l’ombre | 3 819 | 6,2 × 10⁻⁵ | 0,0052 | 0,013 | 0,033 |

### Position des passages dans le disque

Écart relatif, rayon et azimut réunis, entre la dernière orbite stable et 60 GM/c², au pas 0,1 :

|  | Zone | Passages | Médiane | Centile 95 | Centile 99 | Maximum |
| --- | --- | --- | --- | --- | --- | --- |
| TypeScript, double précision | Toutes directions | 2 393 | 2,5 × 10⁻⁷ | 4,8 × 10⁻⁶ | 1,1 × 10⁻⁵ | 2,4 × 10⁻⁵ |
| TypeScript, double précision | Champ de l’application | 4 292 | 2,8 × 10⁻⁷ | 5,4 × 10⁻⁶ | 1,5 × 10⁻⁵ | 9,0 × 10⁻⁴ |
| TypeScript, double précision | Bord de l’ombre | 7 549 | 1,2 × 10⁻⁶ | 3,6 × 10⁻⁴ | 0,0027 | 0,026 |
| Shader, simple précision | Toutes directions | 2 393 | 2,7 × 10⁻⁷ | 5,1 × 10⁻⁶ | 1,4 × 10⁻⁵ | 1,4 × 10⁻⁴ |
| Shader, simple précision | Champ de l’application | 4 292 | 3,2 × 10⁻⁷ | 5,4 × 10⁻⁶ | 1,6 × 10⁻⁵ | 9,0 × 10⁻⁴ |
| Shader, simple précision | Bord de l’ombre | 6 695 | 1,0 × 10⁻⁶ | 8,5 × 10⁻⁵ | 3,1 × 10⁻⁴ | 0,0016 |

**Azimut seul** : shader, champ de l'application, 7,5 × 10⁻⁸ rad en médiane, 4,3 × 10⁻⁶ au centile 99, 9,0 × 10⁻⁴ au maximum ; bord de l'ombre, 4,6 × 10⁻⁷, 1,2 × 10⁻⁴ et 8,8 × 10⁻⁴. **Ordre des passages** : aucune inversion.

**Images successives du disque**, shader, pas 0,1 : première, 9 468 passages, centile 99 de 6,6 × 10⁻⁶ ; deuxième, 2 401 passages, centile 99 de 3,9 × 10⁻⁵ ; troisième, 1 511 passages, centile 99 de 6,5 × 10⁻⁴.

### Déplacement réel dans l'image

Shader, pas 0,1. De combien faut-il bouger à l'écran pour annuler l'erreur ? C'est une **estimation linéaire**, en pixels du centre de l'image ; méthode et limites dans [NUMERICAL_METHODS.md](NUMERICAL_METHODS.md). Elle ne mesure pas ce qu'une personne percevrait. Vérifiée en suivant chaque rayon depuis la direction déplacée, elle rend compte de l'erreur à un dixième près dans presque tous les cas. Ciel : 9 258 sur 9 278. Disque : 10 948 sur 10 987.

| Ce que l’on voit | Zone | Points | Médiane (pixels) | Centile 95 | Centile 99 | Maximum |
| --- | --- | --- | --- | --- | --- | --- |
| Ciel | Champ de l’application | 5 459 | 6,9 × 10⁻⁴ | 0,0013 | 0,0044 | 5,2 |
| Ciel | Bord de l’ombre | 3 819 | 2,1 × 10⁻⁴ | 0,0044 | 0,017 | 0,3 |
| Disque, toutes images | Champ de l’application | 4 292 | 2,0 × 10⁻⁴ | 0,003 | 0,0097 | 0,82 |
| Disque, toutes images | Bord de l’ombre | 6 695 | 2,9 × 10⁻⁴ | 0,0063 | 0,03 | 4,1 |

![Erreur sur le ciel et déplacement dans l'image](../../research/kerr/figures/b-errors.png)

*Chaque point est un rayon. À gauche, l'erreur grandit en approchant du bord de l'ombre. À droite, le même rayon : la lentille comprime si fort le ciel à cet endroit que l'erreur devient un déplacement minuscule. Estimation linéaire : les points les plus hauts à droite sont hors de son domaine.*

### Analyse des maximums

**Sur le ciel, 7 rayons sur 9 278 dépassent un dixième de pixel dans cette estimation.** Les voici tous, avec le déplacement résolu pas à pas quand la ligne droite ne suffit pas :

| Estimation (pixels) | Déplacement résolu | Erreur sur le ciel (rad) | Étirement du ciel | Spin | Distance | Zone |
| --- | --- | --- | --- | --- | --- | --- |
| 5,2 | aucun trouvé | 1,5 × 10⁻⁶ | × 33 000 | 0,9 | 23 r_s | champ |
| 0,3 | 7,8 × 10⁻⁴ | 0,0013 | × 150 | 0,5 | 2 r_s | bord |
| 0,16 | 0,16 | 0,014 | × 1,3 | 0,9 | 2 r_s | bord |
| 0,15 | 0,15 | 9,7 × 10⁻⁵ | × 8 200 | 0,9 | 2 r_s | bord |
| 0,13 | 0,13 | 1,9 × 10⁻⁶ | × 120 | −0,998 | 2 r_s | bord |
| 0,11 | 0,11 | 0,0074 | × 4,5 | −0,5 | 2 r_s | bord |
| 0,11 | 0,11 | 2,1 × 10⁻⁶ | × 600 | −0,998 | 8 r_s | champ |

- **Le « maximum » de 5,2 pixels n'est pas un déplacement.** *Rectifié en B.1.* Le rayon se trompe de 1,5 × 10⁻⁶ rad sur le ciel, tout près d'une caustique, où la lentille étire le ciel 33 000 fois. Déplacé de cette valeur, il manque le but de 27 fois l'erreur : la ligne droite n'y vaut rien. Aucune direction voisine menant au point erroné n'a été trouvée, ce qui est attendu de l'autre côté d'une caustique.
- **Les autres** sont tous à 2 ou 8 r_s, presque tous au bord de l'ombre.

**Sur le disque, 24 passages sur 10 987 dépassent un dixième de pixel, et 1 dépasse un pixel.** Les huit premiers :

| Estimation (pixels) | Déplacement résolu | Erreur relative sur le disque | Étirement | Rayon | Spin | Distance | Inclinaison | Image |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4,1 | 3,3 | 5,9 × 10⁻⁷ | × 4 500 | 3,5 GM/c² | 0,998 | 2 r_s | 89° | 1 |
| 0,82 | 0,82 | 9,0 × 10⁻⁴ | × 8,9 | 1,3 GM/c² | 0,998 | 2 r_s | 60° | 1 |
| 0,75 | 0,75 | 7,6 × 10⁻⁴ | × 8,6 | 1,3 GM/c² | 0,998 | 2 r_s | 75° | 1 |
| 0,43 | 0,42 | 6,1 × 10⁻⁷ | × 570 | 2,7 GM/c² | 0,998 | 23 r_s | 89° | 1 |
| 0,32 | 0,32 | 7,8 × 10⁻⁷ | × 310 | 3,1 GM/c² | 0,998 | 8 r_s | 89° | 1 |
| 0,3 | 0,3 | 7,0 × 10⁻⁷ | × 270 | 3,3 GM/c² | 0,9 | 2 r_s | 89° | 1 |
| 0,28 | 0,28 | 9,6 × 10⁻⁷ | × 380 | 3,4 GM/c² | 0,9 | 2 r_s | 89° | 1 |
| 0,23 | 0,23 | 2,7 × 10⁻⁶ | × 270 | 3,2 GM/c² | 0,9 | 2 r_s | 89° | 1 |

Deux causes différentes :

- **La vue presque par la tranche, au bord de l'ombre.** L'erreur sur le disque est celle de la simple précision, moins d'un millionième. Mais le disque y est écrasé des centaines ou des milliers de fois : bouger d'un pixel parcourt toute sa surface. Rien à corriger dans le trajet ; c'est au lissage de l'image de traiter ces zones.
- **Le bord interne d'un trou noir presque extrême, vu de 2 r_s.** Ici l'erreur est réelle, de l'ordre du millième : l'azimut est mal intégré près de l'horizon, à 1,3 GM/c². Elle atteint 0,8 pixel au pas 0,1, et là l'estimation est fiable. **La phase D devra raccourcir le pas dans cette région**, ou intégrer à part la partie singulière de l'entraînement, connue en forme fermée.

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

| Distance | Spin | Vitesse du statique vu par le ZAMO | Écart maximal | En pixels de 1080p | Bords de l’ombre, statique | Bords de l’ombre, ZAMO | Énergie reçue, ZAMO sur statique |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 r_s | 0,5 | 0,087 c | 5° | 130 | −53,14° et +78,95° | −50,04° et +79,87° | 0,957 à 1,051 |
| 2 r_s | 0,9 | 0,15 c | 8,7° | 240 | −39,11° et +87,89° | −32,00° et +88,19° | 0,930 à 1,094 |
| 2 r_s | 0,998 | 0,17 c | 9,6° | 260 | −31,22° et +89,95° | −22,65° et +89,96° | 0,924 à 1,104 |
| 8 r_s | 0,5 | 0,0042 c | 0,24° | 6,5 | −14,09° et +20,76° | −13,86° et +20,98° | 0,998 à 1,002 |
| 8 r_s | 0,9 | 0,0075 c | 0,43° | 12 | −9,99° et +23,03° | −9,57° et +23,42° | 0,996 à 1,004 |
| 8 r_s | 0,998 | 0,0083 c | 0,48° | 13 | −7,55° et +23,57° | −7,08° et +24,00° | 0,996 à 1,004 |
| 23 r_s | 0,5 | 4,8 × 10⁻⁴ c | 0,028° | 0,75 | −5,02° et +7,47° | −5,00° et +7,50° | 1,000 à 1,000 |
| 23 r_s | 0,9 | 8,7 × 10⁻⁴ c | 0,05° | 1,3 | −3,52° et +8,30° | −3,47° et +8,35° | 1,000 à 1,000 |
| 23 r_s | 0,998 | 9,6 × 10⁻⁴ c | 0,055° | 1,5 | −2,63° et +8,50° | −2,57° et +8,55° | 0,999 à 1,001 |
| 60 r_s | 0,5 | 7,0 × 10⁻⁵ c | 0,004° | 0,11 | −1,94° et +2,90° | −1,94° et +2,91° | 1,000 à 1,000 |
| 60 r_s | 0,9 | 1,3 × 10⁻⁴ c | 0,0072° | 0,19 | −1,35° et +3,23° | −1,35° et +3,24° | 1,000 à 1,000 |
| 60 r_s | 0,998 | 1,4 × 10⁻⁴ c | 0,008° | 0,22 | −1,01° et +3,31° | −1,00° et +3,31° | 1,000 à 1,000 |

![Écart entre les observateurs](../../research/kerr/figures/b-observers.png)

**Lecture.** Au-delà de 23 r_s, le choix ne se voit presque pas. À 2 r_s, il déplace l'image de plusieurs centaines de pixels et change l'éclat : la phase D devra employer l'observateur statique, avec exactement ces formules.

## Événements dans un pas

**Le défaut du prototype.** Il testait l'arrêt du rayon avant de chercher un passage dans le plan. Quand un même pas contenait les deux, le passage était perdu, même s'il venait avant.

**Ce que fait `rays.ts`** : dans chaque pas, tous les événements sont placés sur la même courbe (passages dans le plan, sortie, chute), triés, puis comptés jusqu'à la fin du rayon. Un passage à la jonction de deux pas appartient à un seul.

| Cas | Traitement et test |
| --- | --- |
| Passage au début ou à la fin d'un pas | Compté une fois, jamais deux ni zéro |
| Passage et chute dans le même pas | Compté s'il vient avant. Testé en arrêtant le rayon juste avant puis juste après chaque passage |
| Nombre de passages selon la longueur du pas | Identique de 0,01 à 0,2 sur les rayons du test. **Pas toujours au bord de l'ombre** : sur 36 000 rayons, listes différentes de la référence, pas 0,2, 22 pour `rays.ts` et 1 pour le shader ; pas 0,1, 2 pour `rays.ts` et 0 pour le shader ; pas 0,05, 1 pour `rays.ts` et 0 pour le shader. *Ajouté en B.1 : la phase B ne le disait pas* |
| Rayon dans le plan | Signalé `coplanar`, aucun passage |
| Caméra dans le plan | Aucun passage à l'endroit de la caméra |
| Rayon rasant ; rayon tangent | Le rasant traverse. Le tangent n'existe pas : démontré dans [PHYSICS.md](PHYSICS.md) |
| Deux passages dans un pas | Impossible jusqu'au pas 0,2 : démontré, et vérifié |
| Retournements en rayon et en latitude | Aucun saut, quel que soit le découpage |
| Bord de l'ombre | À 10⁻⁵ de part et d'autre, le rayon tombe ou s'échappe comme il se doit : 84 vues |
| Orbite critique exacte | Tourne jusqu'à épuisement, **déclarée non résolue** ; `verdict` la dit `undecided` |
| Départ sur une surface d'arrêt | Fini tout de suite s'il en sort, suivi s'il y entre. Hors du domaine : erreur. Règles dans [CONVENTIONS.md](CONVENTIONS.md) |
| Mêmes départs dans le shader | 324 départs, 0 différence |
| Budget épuisé | `unresolved`, raison `budget`. **Jamais « capturé »**. Les passages déjà trouvés sont gardés |
| Valeur non finie | `unresolved`, raison `not finite` |
| Images secondaires, `rays.ts` | Tous les passages sont rendus, dans l'ordre |

**Ce qui est contrôlé, et ce qui ne l'est pas, au-delà du troisième passage.** Le shader de diagnostic garde la place des **trois premiers** passages et se contente de compter les suivants. Leurs positions ne sont donc pas validées dans le shader. Pour `rays.ts`, les quatre premières sont comparées à une référence ; au-delà, seul le code les donne. Mesure : 192 rayons enroulés près du bord de l'ombre : 86 ont plus de trois passages, jusqu'à 9, soit 169 passages dont le shader ne garde pas la place. Leur **nombre** est celui de `rays.ts` sauf pour 3 rayons, où un passage au ras de l'horizon, à moins de 3 % de lui et donc sous tout disque, est vu par l'un et pas par l'autre. Le shader de la phase D devra décider combien d'images il trace.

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
| Classement à plus de 10⁻³ du bord | 0 erreur | 0 sur 21 293 | Tenu |
| Shader, ciel, centile 99, champ de l’application, pas 0,1 | 3,3 × 10⁻⁴ rad | 5,2 × 10⁻⁶ rad | Tenu |
| Références entre elles, centile 99 | 10⁻⁸ | 1,1 × 10⁻⁹ et 7,0 × 10⁻⁹ | Tenu |
| Ordre de convergence | 4 ± 0,2 | 3,85 à 4,05, médiane sur 720 rayons, pas de 0,4 à 0,05 | Tenu |
| Valeurs non finies, 36 000 rayons | Aucune | 0 | Tenu |
| Bord de l’ombre contre les orbites sphériques | 10⁻³ GM/c² | moins de 2 × 10⁻⁶, 576 directions | Tenu |

**Non refait en phase B** : la dérive des invariants le long du rayon, mesurée en phase A sur le même schéma (condition nulle, 9 × 10⁻⁵ au pas 0,1, pour un seuil de 10⁻³).

## Ce qui a été contrôlé, et comment

| Nature | Quoi |
| --- | --- |
| **Exécuté** | Tout ce qui précède, avec ses scripts et ses résultats |
| **Théorique, démontré** | Pour la solution exacte : pas de tangence au plan, pas de double passage dans un pas, une seule barrière radiale. Aussi vérifié par le calcul. **Démonstrations internes, non relues par un physicien** |
| **Demande une vraie carte graphique** | Durées ; arrondis des divisions et des racines ; qualité réelle de sa trigonométrie |
| **Demande une personne** | Relecture de la dérivation par un physicien ; jugement artistique |

## Non-régression, à la fin de la phase B

*État après la B.1 : [KERR_B1.md](KERR_B1.md).*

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
- Au pas 0,2, 4 rayons sur 25 200 sont mal classés, tous au bord de l'ombre. Au pas 0,1, aucun.
- Le retard de la lumière, la chute libre et les caméras en mouvement sont hors de la v0.3.0.

## Refaire

Voir `research/kerr/b/README.md`.
