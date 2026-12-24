# AETHER — SINGULARITY II v0.3.0 — Phase B : KERR, corrigée (B.1)

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche `singularity-ii-v0.3.0`, partie de `b300878` (phase A). Fichier produit par `research/consolidate-kerr.mjs` : corriger les documents d'origine, pas celui-ci.

## Ce qui est demandé à cette seconde revue

La première revue a donné une validation conditionnelle. La partie 1 y répond.

1. **La barrière unique** (partie 3, § 3) : les quatre étapes de la démonstration tiennent-elles, le cas η < 0 et l'ergosphère compris ?
2. **La tolérance du verdict** (partie 3, § 3, et `shadow.ts`) : le raisonnement sur les deux pertes de chiffres est-il recevable, sachant qu'il est mesuré et non prouvé ?
3. **Le bord de l'ombre dans le repère principal** : reste-t-il une position hors de l'horizon où la recherche serait mal posée ?
4. **Les frontières** (partie 4) : une situation manque-t-elle au tableau ?
5. **La conversion en pixels** (partie 5) : ses limites sont-elles toutes dites ?
6. **Les statuts des sources** (annexe A, et partie 3, § 8) : la distinction entre lue, lue par extraits, citée et non consultée est-elle claire ?

## Partie 1. SINGULARITY II, phase B.1 : corrections de KERR

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `a775b55` (phase B). Réponse à la revue de ChatGPT, qui a donné une validation conditionnelle à la phase B. **L'image, le son et les shaders d'AETHER n'ont pas changé**, et rien n'est branché. La phase C n'est pas commencée.

### En bref

- **Les contre-exemples de la revue sont tous exacts.** Reproduits avant toute modification.
- **Le défaut principal était plus large que signalé.** Face à une référence indépendante, l'ancien verdict se trompait pour 480 rayons sur 5 030 près du trou noir, tous des départs tangentiels. Il n'en reste aucun.
- **`trace`, qui suit le rayon, n'avait pas ce défaut** : 0 erreur sur les mêmes 5 030 rayons, avant comme après.
- **Aucun résultat de la matrice des 168 configurations n'a changé.** Elle ne pouvait pas voir ces défauts : aucun rayon n'y partait tangentiellement, aucune caméra n'y était sous 4 GM/c².
- En cherchant, **cinq autres défauts** ont été trouvés. Ils sont dits plus bas.

### Contre-exemples de la revue

| Observation | Verdict | Avant | Après |
| --- | --- | --- | --- |
| Départ tangentiel à 6, 16 et 120 GM/c², spin nul | **Confirmée** | Capturé | Échappé, comme le rayon suivi |
| Bord de l'ombre à 2,5 GM/c² | **Confirmée** | 90,000° | 111,640506°, valeur de Synge |
| Départ sur la surface `until`, vers l'extérieur | **Confirmée** | Non résolu, 100 pas | Échappé, 0 pas |
| `margin` nul ne veut pas dire « bord de l'ombre » | **Confirmée** | 2 × 10⁻¹⁶ à 16 GM/c² | 9,84 : la distance à l'orbite critique |
| Commentaire « les photons ne passent pas par l'axe » | **Confirmée** : faux tel qu'écrit | | Corrigé |
| Sources « par extraits », jamais consultées | **Confirmée**, et élargie | 3 signalées | 5 corrigées |

**Aucune observation n'a dû être réfutée.** Deux précisions seulement :

- À 46 GM/c², l'ancien code répondait juste, et à 4 aussi : l'arrondi tombait du bon côté. Le défaut n'est donc pas une question de distance, mais de hasard. Avec un spin de 0,5, c'est 16 qui était juste et 46 qui était faux.
- À 3 GM/c², spin nul, départ tangentiel, il n'y a pas de bonne réponse à retrouver : c'est l'orbite critique. Le verdict est maintenant `undecided`, et le rayon suivi, `unresolved`.

### Causes réelles

1. **Verdict.** Le code cherchait le minimum du potentiel W *entre la caméra et l'horizon* et testait son signe. Pour un départ tangentiel, ce minimum est au départ même et vaut exactement zéro en théorie. Le signe testé était celui d'un arrondi.
2. **Bord de l'ombre.** `shadowEdge` s'appuie sur ce verdict. Sous la sphère des photons, le bord est au-delà de 90° ; la dichotomie butait sur 90°, là où le verdict devenait faux.
3. **Frontières.** Le début d'un pas appartient au pas précédent, ce qui est juste au milieu d'un trajet. Au tout premier pas, il n'y a pas de pas précédent : l'arrivée sur la surface n'était comptée par personne.

### Corrections

**Le verdict repose maintenant sur une propriété démontrée** : hors de l'horizon, W a au plus un minimum local, w\*. S'il est négatif, il forme une barrière infranchissable, et **le côté où se trouve la caméra décide, quel que soit le sens de départ**. S'il est positif, le rayon ne fait jamais demi-tour et son sens décide. Démonstration, racines simples et doubles, trajets asymptotiques : PHYSICS.md, § 3.

**Aucun epsilon choisi pour faire passer un cas.** Les départs tangentiels tombent dans le cas général. Une tolérance n'existe que pour les rayons qui visent l'orbite critique à l'arrondi près. Elle vient d'une mesure : le pire arrondi, sur 12 000 rayons face à 40 chiffres, est de 2,1 unités, et la borne est fixée à 16. Mon premier choix, 64 unités sans tenir compte de l'horizon, était faux ; la mesure l'a montré avant qu'il ne serve.

**Le bord de l'ombre se cherche dans un autre repère**, le seul où l'on sait qu'il est rencontré une fois et une seule (Perlick et Tsupko 2022, § de l'équation 45). Le domaine n'a pas été réduit : tout observateur hors de l'horizon.

**Les frontières ont des règles écrites** : CONVENTIONS.md. Partir hors du domaine est désormais une erreur.

### Trouvé en plus de la revue

1. **Près de la limite statique, le trou noir peut couvrir jusqu'à la direction opposée.** Corriger le seul verdict n'aurait pas suffi : la recherche du bord y était mal posée pour un observateur immobile. 384 demi-plans sur 7 440 concernés, tous à 2,2 GM/c² ou moins. Aucune position de la caméra d'AETHER n'y est.
2. **Le « maximum de 5,2 pixels » de la phase B n'était pas un déplacement.** L'estimation linéaire n'y a pas de sens, et aucune direction voisine ne mène au point erroné. Sur le disque, 4,1 devient 3,3 une fois résolu exactement. L'estimation tient à un dixième près pour 99,8 % des rayons et 99,6 % des passages.
3. **Quelques listes de passages différaient de la référence**, ce que la phase B ne disait pas : 2 sur 36 000 au pas 0,1. Toujours un passage au ras de l'horizon, sous tout disque possible.
4. **Hawking 1975 et la page de l'UAI** portaient le même statut inexact que les trois sources signalées.
5. **« Partielle » avait deux sens**, l'un dans PHYSICS.md, l'autre au registre. Deux lignes de PHYSICS.md alignées.

### Avant et après

| Contrôle | Avant | Après |
| --- | --- | --- |
| Verdict jusqu'à 4 GM/c², face à Kerr-Schild, 5 030 rayons | 480 faux | **0** |
| Dont départs tangentiels, 1 632 | 480 faux | **0** |
| Rayon suivi, mêmes rayons | 0 faux | 0 |
| Bord de l'ombre à spin nul, sept distances, face à Synge | Faux à 2,5 | 10⁻¹¹ rad ; 10⁻⁷ à 3 GM/c² |
| Départs sur ou près d'une frontière, shader contre TypeScript | Non contrôlé | 324 sur 324 |
| Matrice, 36 000 rayons, pas 0,1 | 0 mal classé, 0 non résolu | Identique, chiffre pour chiffre |

149 rayons sur 5 179 ont été écartés de la référence intérieure : 64 posés exactement sur l'orbite critique, 85 dont Kerr-Schild n'était pas sûr lui-même.

### Tests ajoutés

`tests/unit/kerr-review.test.ts`, indépendant de la matrice : départs tangentiels, barrière unique, rayons critiques, bord de l'ombre, frontières, et 629 rayons de référence figés jusqu'à 4 GM/c². Dans `integrity.test.ts` : une source ne peut plus contredire son propre texte, ni PHYSICS.md, ni être dite « citée » sans nommer un document ouvert qui la cite.

**Deux tests anciens ont été adaptés**, sans toucher à leurs seuils : ils supposaient que l'angle passé à `shadowEdge` se comptait dans le repère de l'observateur.

| Non-régression | Résultat |
| --- | --- |
| Types, ESLint, build | Corrects, aucune dépendance ajoutée |
| Tests unitaires | 367 sur 367 ; 341 avant |
| Scénarios Chromium | 51 sur 51 ; 50 avant. Un ancien scénario cliquait sur le filtre « Par extraits », devenu vide : il a échoué une fois, puis réussi une fois adapté. Un nouveau contrôle les sources non consultées, accessibilité comprise |
| 19 vues de référence | 19 sur 19 identiques au bit près |
| Code livré : scène, shader, son | Identique, aux noms de fichiers près. Seuls changent les textes de l'Atlas et d'Open Knowledge |
| Physique de Kerr absente de l'application | Contrôlé par un test |
| GitHub Actions | **Non lancé**, comme demandé |

**Textes visibles modifiés** : le statut de cinq sources, « Citée, non consultée » et « Cited, not consulted », dans l'Atlas et Open Knowledge. Les trois mentions « En préparation » sont conservées.

### Conséquences pour la suite

- **Architecture.** `verdict` a trois issues au lieu de deux, et l'appelant doit traiter la troisième. `shadowEdge` compte son angle dans le repère principal. `trace` peut lever une erreur. Rien n'utilise encore ces fonctions dans l'application : aucun coût aujourd'hui.
- **Phase D.** Si le shader arrête un rayon tôt pour gagner du temps, il devra employer la barrière, avec une tolérance refaite pour la simple précision. Et décider combien d'images du disque il trace : le shader de diagnostic ne garde la place que des trois premières.
- **Observateur** : statique pour la phase D, ZAMO gardé comme référence.

### Incertitudes restantes

- **Les démonstrations sont internes.** ChatGPT a donné un avis favorable à celle de Sturm. Celle de la barrière unique est nouvelle dans ce dossier, et aucune n'a été relue par un physicien.
- **Un même assistant** a écrit le code, les références et ce rapport.
- La tolérance d'arrondi est mesurée, pas prouvée.
- **Aucune mesure sur une vraie carte graphique.** Les conclusions sur les sinus et cosinus ne valent que pour le rendu logiciel SwiftShader.
- Les positions au-delà du troisième passage dans le shader, et du quatrième dans `rays.ts`, ne sont comparées à aucune référence.
- L'estimation en pixels n'est pas une mesure de ce qu'une personne percevrait.

### Phase C : les huit configurations

Confirmées dans DISK_PROFILE.md : les six existantes, plus **8 r_s avec un bord interne à 6 r_s** et **presque par la tranche, même caméra, bord interne à 6 r_s**. Avant, après et différence amplifiée, à exposition identique ; série complémentaire pour le profil thermique. **E-17 reste ouvert.** Les trois traitements de l'éclat restent en phase D.

---

## Partie 2. SINGULARITY II, phase B : KERR

> 22 décembre 2026. Fondations physiques et numériques du trou noir en rotation. **L'image d'AETHER n'a pas changé** : rien de ce qui suit n'y est branché. **Validation conditionnelle** après revue de ChatGPT. Corrigé le 24 décembre 2026 (phase B.1), dans l'attente de la validation du fondateur.

### Ce qui existe maintenant

| Fichier | Rôle |
| --- | --- |
| `physics/units.ts` | Unités distinctes, passages, contrôle des entrées |
| `physics/kerr/metric.ts` | Métrique et son inverse, horizon, limite statique, ergosphère, distance propre |
| `physics/kerr/orbits.ts` | Orbites, dernière orbite stable, orbites de la lumière, décalage de fréquence, énergie de liaison |
| `physics/kerr/observer.ts` | Observateur statique et ZAMO, tétrades, photon reçu, aller et retour, axes de la scène |
| `physics/kerr/rays.ts` | Trajets de la lumière, événements ordonnés, rayon non résolu |
| `physics/kerr/shadow.ts` | Sort d'un rayon sans le suivre (échappé, capturé ou indécidable), bord de l'ombre |

Équations, conditions initiales et démonstrations : PHYSICS.md. Conventions : CONVENTIONS.md.

### Trois références, aucune tirée du code testé

| Référence | Méthode | Rayons |
| --- | --- | --- |
| **Trente chiffres** (`gold.py`) | Quadratures et fonctions elliptiques, aucune intégration pas à pas. Jusqu'à l'infini | 336, deux par configuration, figés dans les tests |
| **Kerr-Schild** (`reference.py`) | Autres coordonnées, autres équations, ordre 8. L'observateur est construit par orthonormalisation dans cette métrique, sans les formules de l'application | 36 000 |
| **Valeurs publiées** | Bardeen et al. 1972, Thorne 1974, Synge 1966, Perlick et Tsupko 2022 | |

**Les deux premières l'une contre l'autre, sans l'application** : 336 rayons, aucun classé autrement ; 584 passages comparés, écart de rayon 1,2 × 10⁻¹¹ en médiane et 4,6 × 10⁻⁹ au maximum, écart d'azimut 5,7 × 10⁻¹¹ et 1,4 × 10⁻⁸ rad. 9 passages écartés parce que Kerr-Schild n'en était pas sûr lui-même.

**Ce que ces contrôles ne garantissent pas.** Un même assistant a écrit les trois. Une erreur de compréhension commune reste possible, réduite par les valeurs publiées.

#### Trois fois où la référence avait tort

Le code et sa référence ont divergé trois fois. J'ai chaque fois cherché laquelle se trompait, par une troisième voie :

1. **76 passages en trop** dans la référence de Kerr-Schild : caméra dans le plan du disque, elle comptait un passage là où la caméra se trouve. Corrigé.
2. **5 rayons sur 36 000** classés échappés à tort par Kerr-Schild, au bord même de l'ombre. Tranché en trente chiffres par le signe du potentiel radial de Bardeen et al. (`arbitrate.py`). Les propres résultats de Kerr-Schild à deux pas différents ne s'accordaient pas.
3. **2 rayons sur 336** mal intégrés par la première version du calcul en trente chiffres, près de l'axe. Quadrature resserrée ; l'écart est retombé sur la valeur du code.

Du côté du code nouveau, la phase B avait trouvé un défaut, dans le shader de diagnostic : sa recherche du point de passage rejetait la bonne réponse une fois atteinte.

**La revue de ChatGPT en a trouvé trois autres, que ces références ne pouvaient pas voir** : aucun rayon tiré ne partait tangentiellement, et aucune caméra n'était sous 4 GM/c². Détail dans KERR_B1.md. Une troisième référence couvre depuis cette région :

- 5 030 rayons, dont 1 632 tangentiels : 0 mal classé par le verdict, 0 par le trajet. Direction du ciel : 2,6 × 10⁻⁹ rad en médiane, 9,1 × 10⁻⁶ au maximum, pas 0,02.

### Les 168 configurations

*Refaites en B.1, après les corrections : tous les résultats de la phase B sont identiques, chiffre pour chiffre.*

7 spins × 6 inclinaisons × 4 distances, 150 rayons chacune, soit **25 200 rayons**. Détail ligne à ligne : KERR_MATRIX.md.

**Le tirage est volontairement sévère** : un tiers dans toutes les directions, un tiers dans le champ de l'application, un tiers collé au bord de l'ombre, entre 10⁻⁵ et 10⁻¹ de son rayon. Les colonnes sont séparées pour cette raison.

**Conditions** : TypeScript en double précision ; shader de diagnostic en simple précision, WebGL 2, **rendu logiciel** SwiftShader. Pixel de 1080p : 6,46 × 10⁻⁴ rad, champ de 40°. Seuls entrent dans les erreurs les rayons dont la référence est elle-même sûre à 10⁻⁷.

#### Classement des rayons

| | Pas | Rayons | Non résolus | Mal classés | Mal classés à plus de 10⁻³ du bord |
| --- | --- | --- | --- | --- | --- |
| TypeScript, double précision | 0,2 | 25 200 | 0 | 4 | 0 sur 21 293 |
| TypeScript, double précision | 0,1 | 25 200 | 0 | 0 | 0 sur 21 293 |
| TypeScript, double précision | 0,05 | 25 200 | 0 | 0 | 0 sur 21 293 |
| Shader, simple précision | 0,2 | 25 200 | 0 | 4 | 0 sur 21 293 |
| Shader, simple précision | 0,1 | 25 200 | 0 | 0 | 0 sur 21 293 |
| Shader, simple précision | 0,05 | 25 200 | 0 | 0 | 0 sur 21 293 |

Le verdict analytique, qui ne suit pas le rayon, ne se trompe sur aucun des 36 000.

#### Direction du ciel (rad)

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

#### Position des passages dans le disque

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

#### Déplacement réel dans l'image

Shader, pas 0,1. De combien faut-il bouger à l'écran pour annuler l'erreur ? C'est une **estimation linéaire**, en pixels du centre de l'image ; méthode et limites dans NUMERICAL_METHODS.md. Elle ne mesure pas ce qu'une personne percevrait. Vérifiée en suivant chaque rayon depuis la direction déplacée, elle rend compte de l'erreur à un dixième près dans presque tous les cas. Ciel : 9 258 sur 9 278. Disque : 10 948 sur 10 987.

| Ce que l’on voit | Zone | Points | Médiane (pixels) | Centile 95 | Centile 99 | Maximum |
| --- | --- | --- | --- | --- | --- | --- |
| Ciel | Champ de l’application | 5 459 | 6,9 × 10⁻⁴ | 0,0013 | 0,0044 | 5,2 |
| Ciel | Bord de l’ombre | 3 819 | 2,1 × 10⁻⁴ | 0,0044 | 0,017 | 0,3 |
| Disque, toutes images | Champ de l’application | 4 292 | 2,0 × 10⁻⁴ | 0,003 | 0,0097 | 0,82 |
| Disque, toutes images | Bord de l’ombre | 6 695 | 2,9 × 10⁻⁴ | 0,0063 | 0,03 | 4,1 |

*[Figure jointe à part : Erreur sur le ciel et déplacement dans l'image, `b-errors.png`]*

*Chaque point est un rayon. À gauche, l'erreur grandit en approchant du bord de l'ombre. À droite, le même rayon : la lentille comprime si fort le ciel à cet endroit que l'erreur devient un déplacement minuscule. Estimation linéaire : les points les plus hauts à droite sont hors de son domaine.*

#### Analyse des maximums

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

### Observateurs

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

*[Figure jointe à part : Écart entre les observateurs, `b-observers.png`]*

**Lecture.** Au-delà de 23 r_s, le choix ne se voit presque pas. À 2 r_s, il déplace l'image de plusieurs centaines de pixels et change l'éclat : la phase D devra employer l'observateur statique, avec exactement ces formules.

### Événements dans un pas

**Le défaut du prototype.** Il testait l'arrêt du rayon avant de chercher un passage dans le plan. Quand un même pas contenait les deux, le passage était perdu, même s'il venait avant.

**Ce que fait `rays.ts`** : dans chaque pas, tous les événements sont placés sur la même courbe (passages dans le plan, sortie, chute), triés, puis comptés jusqu'à la fin du rayon. Un passage à la jonction de deux pas appartient à un seul.

| Cas | Traitement et test |
| --- | --- |
| Passage au début ou à la fin d'un pas | Compté une fois, jamais deux ni zéro |
| Passage et chute dans le même pas | Compté s'il vient avant. Testé en arrêtant le rayon juste avant puis juste après chaque passage |
| Nombre de passages selon la longueur du pas | Identique de 0,01 à 0,2 sur les rayons du test. **Pas toujours au bord de l'ombre** : sur 36 000 rayons, listes différentes de la référence, pas 0,2, 22 pour `rays.ts` et 1 pour le shader ; pas 0,1, 2 pour `rays.ts` et 0 pour le shader ; pas 0,05, 1 pour `rays.ts` et 0 pour le shader. *Ajouté en B.1 : la phase B ne le disait pas* |
| Rayon dans le plan | Signalé `coplanar`, aucun passage |
| Caméra dans le plan | Aucun passage à l'endroit de la caméra |
| Rayon rasant ; rayon tangent | Le rasant traverse. Le tangent n'existe pas : démontré dans PHYSICS.md |
| Deux passages dans un pas | Impossible jusqu'au pas 0,2 : démontré, et vérifié |
| Retournements en rayon et en latitude | Aucun saut, quel que soit le découpage |
| Bord de l'ombre | À 10⁻⁵ de part et d'autre, le rayon tombe ou s'échappe comme il se doit : 84 vues |
| Orbite critique exacte | Tourne jusqu'à épuisement, **déclarée non résolue** ; `verdict` la dit `undecided` |
| Départ sur une surface d'arrêt | Fini tout de suite s'il en sort, suivi s'il y entre. Hors du domaine : erreur. Règles dans CONVENTIONS.md |
| Mêmes départs dans le shader | 324 départs, 0 différence |
| Budget épuisé | `unresolved`, raison `budget`. **Jamais « capturé »**. Les passages déjà trouvés sont gardés |
| Valeur non finie | `unresolved`, raison `not finite` |
| Images secondaires, `rays.ts` | Tous les passages sont rendus, dans l'ordre |

**Ce qui est contrôlé, et ce qui ne l'est pas, au-delà du troisième passage.** Le shader de diagnostic garde la place des **trois premiers** passages et se contente de compter les suivants. Leurs positions ne sont donc pas validées dans le shader. Pour `rays.ts`, les quatre premières sont comparées à une référence ; au-delà, seul le code les donne. Mesure : 192 rayons enroulés près du bord de l'ombre : 86 ont plus de trois passages, jusqu'à 9, soit 169 passages dont le shader ne garde pas la place. Leur **nombre** est celui de `rays.ts` sauf pour 3 rayons, où un passage au ras de l'horizon, à moins de 3 % de lui et donc sous tout disque, est vu par l'un et pas par l'autre. Le shader de la phase D devra décider combien d'images il trace.

**Près de l'horizon**, l'azimut perd en précision, puis n'a plus de sens. Mesures dans PHYSICS.md. Un passage à moins de 2 % de l'horizon n'est pas comparé en azimut : c'est une limite des coordonnées, et le disque n'y descend pas.

### Continuité et symétries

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

### Critères de VALIDATION.md

| Critère | Seuil | Obtenu | |
| --- | --- | --- | --- |
| Classement à plus de 10⁻³ du bord | 0 erreur | 0 sur 21 293 | Tenu |
| Shader, ciel, centile 99, champ de l’application, pas 0,1 | 3,3 × 10⁻⁴ rad | 5,2 × 10⁻⁶ rad | Tenu |
| Références entre elles, centile 99 | 10⁻⁸ | 1,1 × 10⁻⁹ et 7,0 × 10⁻⁹ | Tenu |
| Ordre de convergence | 4 ± 0,2 | 3,85 à 4,05, médiane sur 720 rayons, pas de 0,4 à 0,05 | Tenu |
| Valeurs non finies, 36 000 rayons | Aucune | 0 | Tenu |
| Bord de l’ombre contre les orbites sphériques | 10⁻³ GM/c² | moins de 2 × 10⁻⁶, 576 directions | Tenu |

**Non refait en phase B** : la dérive des invariants le long du rayon, mesurée en phase A sur le même schéma (condition nulle, 9 × 10⁻⁵ au pas 0,1, pour un seuil de 10⁻³).

### Ce qui a été contrôlé, et comment

| Nature | Quoi |
| --- | --- |
| **Exécuté** | Tout ce qui précède, avec ses scripts et ses résultats |
| **Théorique, démontré** | Pour la solution exacte : pas de tangence au plan, pas de double passage dans un pas, une seule barrière radiale. Aussi vérifié par le calcul. **Démonstrations internes, non relues par un physicien** |
| **Demande une vraie carte graphique** | Durées ; arrondis des divisions et des racines ; qualité réelle de sa trigonométrie |
| **Demande une personne** | Relecture de la dérivation par un physicien ; jugement artistique |

### Non-régression, à la fin de la phase B

*État après la B.1 : KERR_B1.md.*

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

### Limites

- **Le shader de diagnostic n'est pas celui de l'application**, qui n'existe pas encore. Il partage ses formules, pas son disque ni son ciel.
- Rendu logiciel : simple précision conforme à la norme, mais aucune carte réelle.
- La référence de Kerr-Schild ne sait plus répondre très près du bord de l'ombre. Ces rayons sont classés, pas mesurés.
- Au pas 0,2, 4 rayons sur 25 200 sont mal classés, tous au bord de l'ombre. Au pas 0,1, aucun.
- Le retard de la lumière, la chute libre et les caméras en mouvement sont hors de la v0.3.0.

### Refaire

Voir `research/kerr/b/README.md`.

---

## Partie 3. Dossier scientifique

> Écrit en phase A, complété en phase B. Unités : G = c = M = 1, voir CONVENTIONS.md. Chaque équation dit d'où elle vient et ce qui a été contrôlé.

**Nature** : *exact* (résultat mathématique dans le modèle), *numérique* (solution calculée, erreur connue), *approximation physique*, *simplification graphique*, *artistique*, *observé*.

### 1. L'espace-temps

| Quantité | Équation | Source | Nature |
| --- | --- | --- | --- |
| Métrique | ds² = −(1 − 2r/Σ)dt² − (4ar sin²θ/Σ)dt dφ + (Σ/Δ)dr² + Σdθ² + (r² + a² + 2a²r sin²θ/Σ) sin²θ dφ² | BPT 2.1 | Exact |
| Fonctions | Σ, Δ, A | BPT 2.3 | Exact |
| Entraînement des référentiels | ω = 2ar/A | BPT 2.5 | Exact |
| Horizon extérieur | r₊ = 1 + √(1 − a²) | BPT 2.6 | Exact |
| Limite statique | r₀ = 1 + √(1 − a²cos²θ) | BPT 2.7 | Exact |
| Kerr-Schild | g = η_plat + 2H l l, H = r³/(r⁴ + a²z²) | Visser 2007 | Exact |

BPT désigne Bardeen, Press et Teukolsky 1972.

- **Hypothèses** : vide, stationnaire, axisymétrique, sans charge, |a| < 1. Le disque ne pèse rien.
- **Ergosphère** : entre r₊ et r₀. Rien n'y reste immobile par rapport aux étoiles lointaines. À l'équateur r₀ = 2 quel que soit le spin ; sur l'axe, elle touche l'horizon.
- **Coordonnées.** Boyer-Lindquist : celles des articles, mais singulières sur l'axe et à l'horizon, sans raison physique. Kerr-Schild : régulières aux deux endroits.

*[Figure jointe à part : Horizon, ergosphère et disque en coupe, `meridian.png`]*

*Coupe verticale en coordonnées cartésiennes de Kerr-Schild. Surfaces géométriques : l'ergosphère et l'horizon ne se voient pas.*

### 2. Orbites circulaires dans le plan du disque

| Quantité | Équation (a porte le signe : a < 0 pour rétrograde) | Source | Nature |
| --- | --- | --- | --- |
| Énergie par unité de masse | E = (r^(3/2) − 2r^(1/2) + a) / (r^(3/4) √(r^(3/2) − 3r^(1/2) + 2a)) | BPT 2.12 | Exact |
| Moment cinétique | L = (r² − 2a r^(1/2) + a²) / (r^(3/4) √(r^(3/2) − 3r^(1/2) + 2a)) | BPT 2.13 | Exact |
| Vitesse angulaire | Ω = 1/(r^(3/2) + a) | BPT 2.16 | Exact |
| Orbite de la lumière | r_ph = 2{1 + cos[⅔ arccos(−a)]} | BPT 2.18 | Exact |
| Dernière orbite stable | r_ms = 3 + Z₂ ∓ √((3 − Z₁)(3 + Z₁ + 2Z₂)), Z₁ = 1 + ∛(1 − a²)(∛(1+a) + ∛(1−a)), Z₂ = √(3a² + Z₁²) | BPT 2.21 | Exact |
| Énergie de liaison à cette orbite | 1 − E(r_ms) | BPT, d'après 2.12 | Exact |

BPT écrivent deux signes, ± pour prograde et rétrograde, avec a ≥ 0. Porter le signe dans a est équivalent, et évite un drapeau de plus.

#### Valeurs de référence

| Spin | Horizon | Orbite de la lumière | Dernière orbite stable | En r_s | 1 − E | Rendement, lumière avalée déduite |
| --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 1,0632 | 3,9982 | 8,9944 | 4,497 | 3,78 % | 3,77 % |
| −0,9 | 1,4359 | 3,9103 | 8,7174 | 4,359 | 3,90 % | 3,89 % |
| −0,5 | 1,8660 | 3,5321 | 7,5546 | 3,777 | 4,51 % | 4,50 % |
| 0 | 2 | 3 | 6 | 3 | 5,72 % | 5,70 % |
| +0,5 | 1,8660 | 2,3473 | 4,2330 | 2,117 | 8,21 % | 8,14 % |
| +0,9 | 1,4359 | 1,5579 | 2,3209 | 1,160 | 15,58 % | 15,20 % |
| +0,998 | 1,0632 | 1,0739 | 1,2370 | 0,618 | 32,10 % | 30,42 % |

*[Figure jointe à part : Rayons et rendement selon le spin, `radii.png`]*

**Le spin maximal réaliste est 0,998.** Thorne 1974 : la lumière du disque avalée par le trou noir freine sa rotation et la bloque vers 0,998. C'est un résultat de modèle, pas une mesure. Il fixe naturellement la borne du futur curseur.

### 3. Trajets de la lumière

Constantes : énergie E, moment cinétique λ = L/E, constante de Carter η = Q/E² (BPT 2.8, μ = 0) :

    η = p_θ²/E² + cos²θ (λ²/sin²θ − a²)

Équations séparées, BPT 2.9 et 2.10, en temps de Mino :

    (dr/dτ)² = R(r) = (r² + a² − aλ)² − Δ[(λ − a)² + η]
    (dθ/dτ)² = Θ(θ) = η + a²cos²θ − λ²cot²θ
    dφ/dτ = a(r² + a² − aλ)/Δ − a + λ/sin²θ

**Source première** : Carter 1968, non consulté ici. Les équations viennent de BPT, et concordent avec Cunningham 1975 (A3 à A5) et Gralla et Lupsasca 2020.

#### La forme retenue, sans singularité polaire

> **Dérivation propre à ce travail : ni publiée, ni relue.** Ses trois identités sont vérifiées par calcul formel (`research/kerr/symbolic.py`) et ses résultats par deux méthodes indépendantes. ChatGPT en a contrôlé la cohérence avec les équations de Kerr en décembre 2026. **Aucune nouveauté mathématique n'est revendiquée** : une forme équivalente a pu être publiée ailleurs, et la relecture d'un physicien reste à faire.

Poser w = 1/r et u = cosθ :

    (w′)² = W(w) = 1 + (a² − λ² − η)w² + 2[(λ − a)² + η]w³ − a²η w⁴

Séparer φ en deux : φ = ψ + χ, avec ψ′ = λ/sin²θ (mouvement sur la sphère) et χ′ = a(2w − aλw²)/(1 − 2w + a²w²) (entraînement seul). L'équation en θ devient θ′² + λ²/sin²θ = η + λ² + a²u² : c'est l'énergie d'un point qui se déplace sur la sphère unité dans le potentiel −a²u²/2. Le vecteur n = (sinθ cosψ, sinθ sinψ, cosθ) obéit donc à :

    n″ = a²u ẑ − (η + λ² + 2a²u²) n
    w″ = W′(w)/2 = w[(a² − λ² − η) + 3((λ − a)² + η)w − 2a²η w²]
    χ′ = a w(2 − aλw)/(1 − 2w + a²w²)    le long du photon, vers le futur ; signe opposé en remontant le temps

*Vérification.* Pour une force dérivant d'un potentiel V sur la sphère unité : n″ = −∇V + (n·∇V)n − |n′|²n. Avec V = −a²u²/2, ∇V = −a²u ẑ, donc n″ = a²uẑ − a²u²n − |n′|²n, et |n′|² = η + λ² + a²u².

Ce que cela apporte :

- **Pas de singularité polaire** : rien ne diverge sur l'axe, et aucune fonction trigonométrique n'est nécessaire pendant le trajet.
- **Des retournements implicites.** Les rayons font toujours demi-tour, en rayon et en latitude. Mais l'équation est du second ordre : la dérivée s'annule et change de signe d'elle-même, sans qu'il faille détecter le point ni choisir une racine.
- **L'infini est à distance finie** : w = 0 est atteint en un temps de Mino fini. L'approximation du champ lointain, nécessaire aujourd'hui, disparaît.
- **À spin nul**, w″ = −λ²w + 3λ²w² (à l'équateur, η = 0) : c'est l'équation de Binet, exacte pour Schwarzschild.
- Une seule division par évaluation, celle de χ′.

#### Ce que cette forme ne règle pas

| Point | Ce qui reste vrai | Ce que fait le code |
| --- | --- | --- |
| **L'horizon** | Les coordonnées de Boyer-Lindquist y restent singulières. χ′ y diverge comme 1/Δ : l'azimut n'y a pas de limite, sans que rien de physique ne s'y passe | Arrêt à 1,001 fois l'horizon. Dans un pas, l'entraînement n'est jamais évalué au-delà du point cherché |
| **L'approche de l'horizon** | L'azimut perd en précision avant même l'arrêt | Mesuré plus bas. Le disque commence à 1,16 fois l'horizon, au plus près |
| **L'axe** | L'azimut n'a pas de sens *sur* l'axe : c'est une propriété des coordonnées sphériques. **Rien de physique n'y arrive** : un photon traverse l'axe comme n'importe quel autre endroit | Le trajet passe sans rien remarquer. Seul l'azimut d'un point situé exactement sur l'axe reste indéfini |
| **Les orbites critiques** | Racine double du potentiel radial : toute erreur grandit de façon exponentielle à chaque tour | Aucun pas n'y remédie. Le sort du rayon se décide sans le suivre (plus bas) ; s'il faut le suivre, il peut finir « non résolu » |

**Précision de l'azimut près de l'horizon**, au pas 0,1, loin du bord de l'ombre (shader, simple précision) :

<!-- horizon -->
| r / r₊ | Passages | Médiane (rad) | Centile 99 | Maximum |
| --- | --- | --- | --- | --- |
| 1,001 à 1,01 | 4 | 7,3 × 10⁻⁷ | 0,33 | 0,33 |
| 1,01 à 1,02 | 8 | 3,8 × 10⁻⁴ | 0,018 | 0,018 |
| 1,02 à 1,05 | 47 | 2,7 × 10⁻⁴ | 0,024 | 0,024 |
| 1,05 à 1,1 | 97 | 3,4 × 10⁻⁵ | 0,0067 | 0,0067 |
| 1,1 à 1,2 | 237 | 4,4 × 10⁻⁶ | 0,0017 | 0,002 |
| 1,2 à 1,5 | 986 | 1,1 × 10⁻⁶ | 1,4 × 10⁻⁴ | 9,0 × 10⁻⁴ |
| 1,5 à 100 | 18 250 | 1,0 × 10⁻⁷ | 9,9 × 10⁻⁶ | 6,4 × 10⁻⁵ |
<!-- /horizon -->

#### Conditions initiales, signes et sens

1. **Le photon qui arrive.** p est sa quantité de mouvement, dirigée vers le futur. Il arrive à la caméra : son impulsion locale est l'opposé de la ligne de visée. Dans le repère de l'observateur, pour un regard (droite, haut, avant) de longueur 1 et une énergie locale de 1 : p^(r) = +avant, p^(θ) = +haut, p^(φ) = −droite. « Droite » va vers φ croissant, « haut » vers θ décroissant, « avant » vers r décroissant.
2. **Vers le ZAMO.** Poussée de vitesse β le long de φ : E_z = γ(1 + βp^(φ)), p_z^(φ) = γ(p^(φ) + β). Pour un ZAMO, β = 0.
3. **Constantes.** v = √(A/Σ) p_z^(φ) est λ/sin θ, avant normalisation : **c'est v qui est calculé, et non λ divisé par sin θ**, ce qui reste régulier sur l'axe. E = √(ΣΔ/A) E_z + ω v sin θ. Puis λ = v sin θ/E et η = Σ(p^(θ)/E)² + cos²θ (v²/E² − a²).
4. **Sens de l'intégration.** On remonte le temps : toutes les dérivées premières changent de signe, les constantes λ et η gardent le leur.
   - w₀ = 1/r, w₀′ = +√(ΣΔ) p^(r)/(E r²) : positif quand on regarde vers le trou noir ;
   - n₀ = (sin θ cos φ, sin θ sin φ, cos θ) ;
   - n₀′ = −(√Σ p^(θ)/E) e_θ − (v/E) e_φ ;
   - χ₀ = 0, et χ′ = −a w(2 − aλw)/(1 − 2w + a²w²).
5. **Position.** φ = angle(n) + χ. À l'infini, la même somme donne la direction du ciel d'où vient la lumière.

#### Le sort d'un rayon, sans le suivre

> **Réécrit en phase B.1**, après la revue de ChatGPT. La première version cherchait le minimum de W *entre la caméra et l'horizon* et regardait son signe. Quand un rayon part tangentiellement, ce minimum est au départ même et vaut zéro : le signe était celui d'un arrondi. Comme plus haut, c'est un raisonnement interne, contrôlé par le calcul, **sans relecture humaine**.

Écrire W′(w) = 2w(A + Bw + Cw²), avec A = a² − λ² − η, B = 3k, C = −2a²η et **k = (λ − a)² + η**.

**1. k n'est jamais négatif.** k = (p_θ/E)² + (λ/sin θ − a sin θ)² : c'est la constante de Carter K, une somme de carrés.

**2. Hors de l'horizon, W a au plus un minimum local, w\*.** Le crochet g(w) = A + Bw + Cw² ne peut passer du négatif au positif qu'une fois pour w > 0 :
- si η ≥ 0, g est concave : une parabole tournée vers le bas ne remonte à travers zéro qu'une fois ;
- si η < 0, g est convexe et sa pente en 0 est B ≥ 0 : elle ne fait que croître ;
- dans les deux cas, si A ≥ 0, elle part déjà positive : aucun minimum.

    w* = −2A / (B + √(B² + 8a²ηA)),   existe si A < 0, si la racine est réelle et si w* < 1/r₊

**3. Aux deux bouts, W n'est pas négatif.** W(0) = 1. À l'horizon, W = (r₊² + a² − aλ)²/r₊⁴ : un carré.

**4. Conclusion.** Poser W* = W(w*).

| Cas | Racines de W hors de l'horizon | Sort du rayon, suivi vers le passé |
| --- | --- | --- |
| Pas de w*, ou W* > 0 | Aucune | Il ne fait jamais demi-tour : **son sens de départ décide** |
| W* < 0 | Deux, simples, de part et d'autre de w* | w* est infranchissable : **le côté où l'on se trouve décide**, quel que soit le sens de départ. Dehors, tout vient du ciel. Dedans, tout vient du trou noir |
| W* = 0 | Une, double | En allant vers w*, il s'en approche sans fin : ni capturé, ni échappé. En s'en éloignant : son côté décide |

**Les départs tangentiels n'ont besoin d'aucun cas particulier.** Partir avec w′ = 0, c'est partir *sur* une racine. Si W* < 0, cette racine est d'un côté de w*, et la deuxième ligne répond. Il ne reste d'indécis que le départ tangentiel sur l'orbite critique elle-même : 3 GM/c² à spin nul, où le rayon tourne pour toujours.

*Vérification à spin nul* : w* = 1/3 et W* = 1 − b²/27, nul pour b = √27. Départ tangentiel à r : b² = r³/(r − 2), donc W* < 0 partout sauf à r = 3, et le rayon s'échappe si r > 3, tombe si r < 3.

**Que mesure `margin` ?** |W*|, donc l'écart entre **les constantes** du rayon et celles d'une orbite critique. Ce n'est *pas* W au départ, qui peut être nul loin de tout bord. Et un W* presque nul ne met le rayon au bord de l'ombre que s'il va *vers* w* : c'est le champ `towards`. Sans barrière, `margin` est infini.

**Éviter la soustraction.** Au voisinage de w*, exactement : W(w) = W* + (w − w*)² S(w). À la caméra W = w′², donc W* < 0 revient à |w′| < h, avec h = |w − w*| √S. Le code compare |w′| à h : rien ne s'annule, et un départ tangentiel a w′ = 0 exactement.

**La tolérance, et pourquoi elle n'est pas arbitraire.** Seul doute possible : |w′| et h égaux à l'arrondi près. L'arrondi se propage selon deux pertes de chiffres connues, r² − 2r + a² près de l'horizon (facteur r²/Δ) et l'énergie à l'infini (facteur : l'énergie locale). Une fois ces deux facteurs comptés, le pire de 12 000 rayons, de 1,01 à 100 rayons d'horizon, face à 40 chiffres, est de **2,1 unités** de 2⁻⁵³. La borne est fixée à 16, soit une marge de presque huit. En deçà, la réponse est `undecided`, jamais un sort au hasard. *C'est une borne mesurée et motivée, pas une preuve d'analyse d'erreur.* Premier essai rejeté : 64 unités sans ces facteurs, dépassées jusqu'à 1 200 près de l'horizon.

**Une limite reste.** Au bord de l'ombre, à moins de 10⁻¹² près en direction, ce sont λ et η eux-mêmes qui sont arrondis : le verdict est alors celui du rayon arrondi.

#### Deux passages dans le plan ne tiennent jamais dans un même pas

> Avis favorable de ChatGPT, décembre 2026. Hypothèses et portée précisées en phase B.1.

**Énoncé.** Sur une solution *exacte*, non contenue dans le plan, deux passages successifs sont séparés d'au moins π/√(η + λ² + a²) en temps de Mino.

**Hypothèses** : |a| < 1 ; λ et η finis et constants ; rayon hors de l'horizon ; −1 ≤ u ≤ 1, avec u = cos θ.

**Démonstration.** u″ = −q u avec q = η + λ² − a² + 2a²u². Comme u² ≤ 1, q ≤ M = η + λ² + a². Et M ≥ 0, car η + λ² + a²u² = |n′|². Le théorème de comparaison de Sturm, contre v″ = −Mv, donne la séparation π/√M. Le pas vaut s/√(max(η + λ², 0) + a² + 1), plus petit que s/√M : il y a donc plus de π/s pas entre deux passages, soit plus de 15 pour s ≤ 0,2.

| Cas dégénéré | Ce qui se passe |
| --- | --- |
| **Coplanaire** : u = u′ = 0 au départ, donc η = 0 | Par unicité de la solution, u reste nul. Le théorème ne s'applique pas : pas de passages isolés. Signalé `coplanar` |
| η = 0, hors du plan | u′ = 0 en u = 0 : le plan ne peut être atteint en un temps fini. Si \|λ\| < \|a\|, le rayon peut s'en approcher sans fin |
| η < 0 | Le plan n'est jamais atteint : on aurait (u′)² = η < 0 |
| η > 0 | (u′)² = η au passage : il est franc, jamais tangent. Un η très petit donne un rayon rasant, qui traverse très en biais |
| M = 0 | Rayon couché sur l'axe (λ = 0, η = −a²), ou radial à spin nul. u ne change pas : aucun passage |

**Ce que la démonstration ne couvre pas.** Elle porte sur la solution continue. Le programme, lui, relie ses points par une cubique, qui peut avoir trois racines. Pour un rayon très rasant, une erreur de calcul comparable à √η pourrait créer ou supprimer un passage. Là, seules les mesures parlent :

- `rays.ts` cherche toutes les racines de la cubique, jusqu'à trois ;
- le shader n'en cherche qu'une par pas ;
- au pas 0,1, sur 36 000 rayons, la liste des passages est celle de la référence, sauf pour 2 dans `rays.ts` (quatre premiers passages comparés) et aucun dans le shader (trois premiers). Les deux exceptions sont un passage au ras de l'horizon, vu ou manqué. Au pas 0,2 : 22 et 1 ; au pas 0,05 : 1 et 0.

#### Région photonique et ombre

Les rayons qui tournent sans fin sont sur des orbites sphériques de rayon r_p, entre les deux orbites de la lumière (Perlick et Tsupko 2022, équation 58) :

    λ(r_p) = −[r_p²(r_p − 3) + a²(r_p + 1)] / [a(r_p − 1)]
    η(r_p) = r_p³[4a² − r_p(r_p − 3)²] / [a²(r_p − 1)²]

**Chercher le bord, pour n'importe quel observateur.** `shadowEdge` procède par dichotomie, et une dichotomie suppose un début dans l'ombre, une fin hors de l'ombre et **un seul** bord entre les deux. Autour de la direction « avant » d'un observateur immobile, c'est faux près de la limite statique : le trou noir peut y occuper même la direction opposée. Mesuré sur 7 440 demi-plans : 384 exceptions, toutes là.

La recherche se fait donc dans le **repère principal** (observateur de Carter, vitesse angulaire a/(r² + a²)), puis la direction trouvée est ramenée à l'observateur. Dans ce repère, d'après Perlick et Tsupko 2022, texte entre leurs équations 45 et 46 : droit devant est le rayon principal entrant, droit derrière le rayon principal sortant, et à chaque angle autour de cet axe correspond exactement une orbite sphérique, donc un seul bord. Contrôlé sur 8 736 demi-plans, de 1,01 rayon d'horizon à 120 GM/c² : aucune exception. Conséquence pour l'appelant : l'angle demandé se compte dans ce repère, et le résultat donne la direction dans celui de l'observateur. À spin nul, les deux coïncident.

**Domaine** : tout observateur hors de l'horizon, ergosphère comprise pour un ZAMO. Une partie de la lumière que ce dernier reçoit n'a pas d'énergie positive au loin : elle ne peut venir du ciel, et compte dans l'ombre.

Le bord de l'ombre est l'ensemble des directions qui portent ces constantes. Pour un observateur lointain (Perlick et Tsupko, 57) : α = −λ/sin i, β = ±√(η + a²cos²i − λ²cot²i). **Exact**, à distance finie aussi, à condition de passer par le repère local de l'observateur.

Perlick et Tsupko signalent une coquille dans l'équation 42b de Bardeen 1973.

*[Figure jointe à part : Ombres calculées, `shadows.png`]*

*L'ombre se décale vers le côté qui s'éloigne et s'aplatit du côté qui s'approche. L'effet s'efface vu de dessus.*

**Décaler l'ombre de Schwarzschild au lieu de la calculer** ne suffit pas. Écart maximal, vu dans le plan, avec un décalage de 2a :

| Spin | 0,1 | 0,3 | 0,5 | 0,9 | 0,998 |
| --- | --- | --- | --- | --- | --- |
| Écart, en part du rayon de l'ombre | 0,06 % | 0,6 % | 1,9 % | 10,6 % | 21,0 % |

### 4. Observateurs

| Observateur | Existe | Moment cinétique | Usage |
| --- | --- | --- | --- |
| Statique | r > r₀ seulement | Non nul si a ≠ 0 | **Première version** : c'est la caméra immobile d'aujourd'hui |
| ZAMO | Partout hors de l'horizon | Nul | Base du calcul. Tourne avec l'espace à la vitesse ω |
| En orbite circulaire | r > r_ph ; stable si r ≥ r_ms | BPT 2.13 | Gaz du disque ; caméra embarquée plus tard |
| En chute libre depuis l'infini | Partout, horizon compris | Au choix | Extension |

**Repère du ZAMO** (BPT 3.2, James et al. A.3) :

    p^(t) = √(A/ΣΔ) (E − ωL)    p^(r) = √(Δ/Σ) p_r    p^(θ) = p_θ/√Σ    p^(φ) = √(Σ/A) L/sinθ

**Du ZAMO à l'observateur statique** : poussée de Lorentz de vitesse β = −ω sinθ A/(Σ√Δ) le long de φ. β atteint 1 à la limite statique : c'est là que l'observateur immobile cesse d'exister. Contrôlé : l'énergie mesurée vaut E/√(1 − 2r/Σ) quelle que soit la direction, à 2 × 10⁻¹⁵ près.

| Distance à l'équateur | Vitesse du statique vu par le ZAMO, a = 0,5 | a = 0,998 | Déplacement maximal du ciel, a = 0,998 |
| --- | --- | --- | --- |
| 2 r_s (minimum d'AETHER) | 0,087 c | 0,166 c | 9,6° |
| 5 r_s | 0,011 c | 0,022 c | 1,3° |
| 23 r_s (vue d'ouverture) | 0,0005 c | 0,001 c | 0,06° |

**Implémentés et contrôlés séparément en phase B** (`observer.ts`) : tétrades, constantes, aller et retour, refus. Le détail à 2, 8, 23 et 60 r_s est dans KERR.md.

**Conséquence heureuse : la caméra d'AETHER ne descend pas sous 2 r_s, et la limite statique ne dépasse jamais 1 r_s.** Aucune position actuelle n'est impossible. La première version peut garder l'observateur immobile, sans changer le sens de « immobile ».

**Règle proposée** : sous 1,05 fois la limite statique, un observateur statique est *refusé* par la fonction, qui renvoie une erreur, jamais une valeur. Descendre plus bas demandera un autre observateur, nommé à l'écran.

**Aberration et décalage propres à la caméra.** La même poussée de Lorentz donne les deux. Le déplacement de la caméra quand on tourne autour du trou noir reste un **changement de point de vue** (cinématographique), pas un mouvement physique : sinon le ciel se déformerait à chaque geste. À dire dans l'onglet Modèle, comme aujourd'hui.

### 5. Décalage de fréquence

Pour un gaz en orbite circulaire et un observateur quelconque (Cunningham 1975, A7 à A9) :

    g = ν_reçue/ν_émise = E_obs / [uᵗ(1 − Ωλ)],    uᵗ = (1 + a r^(−3/2)) / √(1 − 3/r + 2a r^(−3/2))

E_obs est l'énergie locale mesurée pour E = 1. Nature : **exact** dans le modèle. À spin nul, égal au produit des deux facteurs du shader actuel, à 7 × 10⁻¹⁶ près.

**Les interrupteurs actuels sont à redéfinir.** « Décalage gravitationnel » et « Doppler » se séparent proprement à spin nul. Avec la rotation, la coupure dépend de l'observateur local choisi. Proposition : partie gravitationnelle = celle d'un émetteur ZAMO, partie Doppler = vitesse du gaz par rapport au ZAMO. C'est une **convention**, à étiqueter.

L'intensité totale varie comme g⁴ et la température comme g, inchangé.

**Retard de la lumière** : dt/dτ = (r² + a²)(r² + a² − aλ)/Δ + a(λ − a sin²θ). Une variable de plus. Extension possible, non retenue pour les phases B à D.

### 6. Le disque relativiste

#### Cinq grandeurs à ne pas confondre

| Grandeur | Définition | À spin nul | À spin 0,998 | Où |
| --- | --- | --- | --- | --- |
| **Rendement de liaison** | 1 − E(r_in) : énergie cédée par la matière jusqu'au bord interne | 5,72 % | 32,1 % | `bindingEfficiency`, phase B |
| **Rendement après capture** | Le même, moins la lumière que le trou noir avale | 5,70 % | 30,4 % | Recherche ; Thorne 1974 pour contrôle |
| **Puissance émise localement** | σT⁴ par face, dans le repère du gaz, par unité de *son* temps | Selon le rayon | Selon le rayon | Phase C |
| **Puissance reçue à l'infini** | La précédente, pondérée par l'énergie des photons et les horloges : c'est elle que compte le rendement | Ṁc² × rendement | Idem | Phase C |
| **Luminosité affichée** | Choix de l'écran : exposition, teinte, halo | Réglage | Réglage | Phase D |

Les deux premières sont des nombres sans dimension, les deux suivantes des watts, la dernière n'est pas une grandeur physique.

**Page et Thorne 1974, équations 11b et 12.** Énergie quittant une face, dans le repère du gaz, avec Ṁ le débit de masse :

    F(r) = −(Ṁ/4πr) · Ω′/(E − ΩL)² · ∫ de r_in à r de (E − ΩL) L′ dr

**Forme fermée, équation 15n**, avec x = √r, x₀ = √r_in et x₁, x₂, x₃ les racines de x³ − 3x + 2a :

    F = (3Ṁ/8π) / [r²(x³ − 3x + 2a)] · { x − x₀ − (3/2) a ln(x/x₀)
        − Σ_i 3(x_i − a)² / [x_i(x_i − x_j)(x_i − x_k)] · ln[(x − x_i)/(x₀ − x_i)] }
    x₁ = 2cos[(arccos a − π)/3]   x₂ = 2cos[(arccos a + π)/3]   x₃ = −2cos[(arccos a)/3]

À a = 0, un terme est de la forme 0/0 : il vaut zéro, et le code doit le traiter à part.

**Rendement.** Par conservation (équation 29), l'énergie reçue à l'infini est exactement 1 − E(r_in) si le couple est nul en r_in.

#### Contrôles

| Contrôle | Résultat |
| --- | --- |
| Forme fermée contre intégrale numérique, 7 spins, 5 rayons | 3 × 10⁻¹¹ au plus |
| Maximum à spin nul, contre Luminet 1979 | r = 9,551 et 1,146 × 10⁻⁴ : ses valeurs |
| Flux maximal à a = 0,9982, contre Thorne 1974 (figure 3) | 0,004983 contre 0,00498 |
| Énergie totale rayonnée contre 1 − E(r_in), 11 spins et 6 disques tronqués | Accord à toutes les décimales calculées |
| Rendement, lumière avalée déduite, contre Thorne 1974 (tableau 1) | 0,0570 contre 0,0570 ; 0,3017 contre 0,302 |

Le dernier contrôle est le plus fort : il combine le disque, les orbites, le repère du gaz et les points de retournement de la lumière, face à un résultat publié et obtenu autrement.

#### Hypothèses, une par une

| Hypothèse | Statut |
| --- | --- |
| Disque mince, dans le plan de l'équateur, orbites circulaires | Valable de 1 à 30 % environ de la limite d'Eddington |
| Stationnaire en moyenne | Hypothèse du modèle |
| Refroidissement par rayonnement, sur place | Hypothèse du modèle |
| Couple nul au bord interne | **Contestée** : Abramowicz et Fragile 2013 (§ 5.3) la disent « remise en cause à plusieurs reprises ». Agol et Krolik 1999, Li et al. 2005 la relâchent |
| Lumière avalée négligée | Coût connu : 0,4 % de l'énergie à spin nul, 5 % à 0,998 |
| Lumière qui retombe sur le disque négligée | Page et Thorne eux-mêmes la jugent « not very reasonable ». Thorne 1974 : environ 30 % des photons des régions internes, à spin élevé |
| Rayonnement de corps noir à la température effective | Li et al. 2005 utilisent un durcissement de 1,7 pour des trous noirs stellaires. Absent d'AETHER |

#### Bord tronqué

Le réglage « bord interne » d'AETHER va de 3 à 9 r_s. **La formule reste mathématiquement cohérente** quand on remplace r_ms par r_in : l'énergie est conservée. **Mais la physique change** : elle suppose un couple nul à un endroit où la matière est encore en orbite stable, et une matière qui ne brille plus du tout au-delà. Page et Thorne ne le démontrent que pour r_ms.

Proposition :

- Par défaut, le bord interne **est** la dernière orbite stable, et suit le spin. Modèle théorique.
- Un bord plus lointain reste possible, avec l'étiquette « approximation » et une phrase qui dit pourquoi.
- Un bord plus proche que la dernière orbite stable est impossible.

### 7. L'écart E-17, recalculé

Calcul refait de zéro : autre langage, intégrale numérique au lieu de la formule, recherche directe du maximum. **Les trois valeurs annoncées sont confirmées.**

| Comparaison | Annoncé | Recalculé |
| --- | --- | --- |
| Même débit, bord à 3 r_s | +23 % | **+23,0 %** |
| Même puissance rayonnée, bord à 3 r_s | +12 % | **+12,0 %** |
| Luminosité demandée égale, bord à 9 r_s | −17 % | **−16,6 %** |

**Troisième calcul, par ChatGPT, pendant la revue de la phase A** : +23,0002 %, +11,9523 % et −16,5971 %, avec des maximums à 4,0833 et 4,7755 r_s. Les valeurs calculées ici sont les mêmes, à la dernière décimale donnée. Ces chiffres deviennent des références de la phase C.

| Bord interne | Maximum actuel | Maximum relativiste | η cohérent | Même débit | Même puissance | Affiché aujourd'hui |
| --- | --- | --- | --- | --- | --- | --- |
| 3 r_s | 4,08 r_s | 4,78 r_s | 5,72 % | 1,230 | 1,120 | 1,230 |
| 3,5 r_s | 4,76 | 5,05 | 5,51 % | 1,129 | 1,058 | 1,118 |
| 4 r_s | 5,44 | 5,59 | 5,13 % | 1,084 | 1,032 | 1,055 |
| 5 r_s | 6,81 | 6,85 | 4,38 % | 1,045 | 1,011 | 0,978 |
| 6 r_s | 8,17 | 8,17 | 3,77 % | 1,030 | 1,004 | 0,928 |
| 9 r_s | 12,25 | 12,22 | 2,63 % | 1,013 | 0,999 | 0,834 |

Rapports de température, calcul actuel sur calcul relativiste. L'erreur s'annule vers 4,6 r_s, puis change de signe.

*[Figure jointe à part : Profils et écarts, `e17.png`]*

**Un ajout au dossier de la v0.2.3** : loin du trou noir, le profil newtonien ne rejoint le relativiste que lentement. À débit égal et bord à 3 r_s, l'écart est encore de 9 % à 10 r_s, 5 % à 30 r_s et 3 % à 100 r_s. Le test n° 4 de DISK_PROFILE.md, « moins de 1 % au-delà d'un certain rayon », ne serait satisfait que très loin : le remplacer par une loi de décroissance.

#### Traitement conjoint proposé

| Quantité | Règle |
| --- | --- |
| Spin a | Réglage physique, −0,998 à 0,998 |
| Bord interne | r_ms(a) par défaut |
| Rendement | η = 1 − E(r_in), affiché. La lumière avalée est mentionnée, pas déduite |
| Débit | Ṁ = λ_Edd L_Edd/(ηc²) : la luminosité demandée reste le réglage |
| Profil | Page et Thorne, par une table d'une ligne calculée sur le processeur |
| Température effective affichée | Maximum du profil, en kelvins |
| Température de la teinte à l'écran | Réglage artistique, séparé, comme aujourd'hui |
| Spectre | Corps noir décalé de g, sans durcissement, dit dans la fiche du modèle |

**Température maximale selon le spin** :

| Spin | −0,998 | −0,5 | 0 | +0,5 | +0,9 | +0,998 |
| --- | --- | --- | --- | --- | --- | --- |
| À même débit | ×0,72 | ×0,83 | 1 | ×1,33 | ×2,23 | ×4,32 |
| À même luminosité | ×0,80 | ×0,88 | 1 | ×1,21 | ×1,74 | ×2,81 |

**E-17 reste ouvert** jusqu'à la réalisation et à la validation de la phase C.

### 8. Sources

Les mêmes mots qu'au registre de l'application, et un test les compare. *Vérifiée* : document ouvert, ce qui est utilisé y a été retrouvé ; cela ne veut pas dire lu en entier. *Partielle* : document ouvert, une partie seulement de ce qui est utilisé a été retrouvée, ou une partie seulement a été lue sans tout contrôler. *Extraits* : des passages du document lus, pas le document ; aucun ici. *Non consultée* : rien du document n'a été lu ; il est connu par ceux, ouverts, qui le citent.

| Référence | Statut | Ce qui y a été lu |
| --- | --- | --- |
| J. M. Bardeen, W. H. Press, S. A. Teukolsky 1972, ApJ 178, 347, [10.1086/151796](https://doi.org/10.1086/151796) | **Vérifiée** | 2.1 à 2.21, 3.1, 3.2, dans le document numérisé |
| D. N. Page, K. S. Thorne 1974, ApJ 191, 499, [10.1086/152990](https://doi.org/10.1086/152990) | **Vérifiée** | Hypothèses (§ II), 7 à 12, 15n, 21 à 29 |
| K. S. Thorne 1974, ApJ 191, 507, [10.1086/152991](https://doi.org/10.1086/152991) | **Vérifiée** | Limite 0,998, tableau 1, flux maximal de la figure 3. *DOI déduit de la série, non contrôlé* |
| C. T. Cunningham 1975, ApJ 202, 788, [10.1086/154033](https://doi.org/10.1086/154033) | **Vérifiée** | A5 à A14 |
| V. Perlick, O. Yu. Tsupko 2022, arXiv [2105.07101](https://arxiv.org/abs/2105.07101) | **Vérifiée** | 44 à 58, tableau I. Déjà au registre |
| S. E. Gralla, A. Lupsasca 2020, « Null geodesics of the Kerr exterior », arXiv [1910.12881](https://arxiv.org/abs/1910.12881) v3 | **Vérifiée** | 19, 38, 95, B13, B35 à B59 : programmées et comparées |
| Récit de R. P. Kerr 2007, « Discovering the Kerr and Kerr-Schild metrics », arXiv [0706.1109](https://arxiv.org/abs/0706.1109) | Partielle | Début, jusqu'à la forme de Kerr-Schild (1.27), par l'auteur de la solution |
| J.-P. Luminet 1979, A&A 75, 228 | **Vérifiée** en v0.2.3 | Valeurs du maximum. Coquille √3/3 dans son équation 15 |
| M. A. Abramowicz, P. C. Fragile 2013, arXiv [1104.5499](https://arxiv.org/abs/1104.5499) | **Vérifiée** | § 5.3, conditions au bord interne. Lue en partie seulement |
| O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne 2015, arXiv [1502.03808](https://arxiv.org/abs/1502.03808) | **Vérifiée** | § 1 et 2, annexe A.1 à A.3. Lue en partie seulement |
| C. T. Cunningham, J. M. Bardeen 1973, ApJ 183, 237 | Partielle | Résumé |
| J. Dexter, E. Agol 2009, arXiv [0903.0620](https://arxiv.org/abs/0903.0620) | Partielle | Introduction, § 5 (précision et vitesse) |
| C. Chan, D. Psaltis, F. Özel 2013, GRay, arXiv [1303.5057](https://arxiv.org/abs/1303.5057) | Partielle | Méthode, difficulté au pôle, mesures |
| H.-Y. Pu et al. 2016, Odyssey, arXiv [1601.02063](https://arxiv.org/abs/1601.02063) | Partielle | Méthode, mesures |
| L.-X. Li et al. 2005, KERRBB, arXiv [astro-ph/0411583](https://arxiv.org/abs/astro-ph/0411583) | Partielle | Résumé, § 2 : couple au bord, durcissement |
| E. Agol, J. H. Krolik 1999, arXiv [astro-ph/9908049](https://arxiv.org/abs/astro-ph/9908049) | Partielle | Résumé, § 2.2 |
| M. Visser 2007, arXiv [0706.0622](https://arxiv.org/abs/0706.0622) | Partielle | Forme de Kerr-Schild |
| S. E. Gralla, A. Lupsasca 2020, « Lensing by Kerr black holes », arXiv [1910.12873](https://arxiv.org/abs/1910.12873) | Partielle | Résumé, 37 à 43 |
| A. Cárdenas-Avendaño et al. 2022, AART, arXiv [2211.07469](https://arxiv.org/abs/2211.07469) ; A. Riazuelo, arXiv [1511.06025](https://arxiv.org/abs/1511.06025) | Partielle | Résumés, et le rendu des étoiles chez Riazuelo |
| R. P. Kerr 1963, Phys. Rev. Lett. 11, 237 | **Non consultée** | Éditeur inaccessible d'ici. Une copie trouvée en ligne vient d'un hébergeur dont les droits ne sont pas établis : non ouverte. Le récit de l'auteur (2007) a été lu à la place |
| B. Carter 1968, Phys. Rev. 174, 1559, [10.1103/PhysRev.174.1559](https://doi.org/10.1103/PhysRev.174.1559) | **Non consultée** | Même situation : une copie aux droits inconnus, non ouverte. La page de l'auteur à l'Observatoire de Paris renvoie vers un serveur non autorisé ici ; d'après sa description, elle ne porte que deux chapitres de sa thèse, pas cet article. Ses résultats sont pris chez BPT |
| I. D. Novikov, K. S. Thorne 1973, dans *Black Holes (Les Astres Occlus)*, p. 343 | **Non consultée** | Livre épuisé, aucune version légale trouvée (Internet Archive, NASA NTRS, recherche web). Le certificat du site de K. Thorne à Caltech n'est pas valable : non consulté. Le modèle est pris chez Page et Thorne, et chez Abramowicz et Fragile |

Les références bibliographiques des trois documents non consultés ont été relevées dans les listes des articles ouverts.

**Au registre de l'application depuis la phase B** : les sept sources qu'une fiche de modèle utilise, chacune avec son vrai statut. Les autres ne servent qu'à la recherche et restent ici.

---

## Partie 4. Conventions du moteur de Kerr

> Validées par le fondateur et appliquées en phase B : `src/modules/singularity/physics/units.ts` et `physics/kerr/`. Aucune image n'en dépend encore.

### Unités

| Grandeur | Moteur de Kerr | AETHER aujourd'hui, et à l'écran | Passage |
| --- | --- | --- | --- |
| Longueur | **M** = GM/c², rayon gravitationnel | **r_s** = 2GM/c² | r[M] = 2 · r[r_s] |
| Temps | GM/c³ | r_s/c | t[M] = 2 · t[r_s/c] |
| Vitesse angulaire | c³/GM | c/r_s | Ω[M] = Ω[r_s] / 2 |
| Paramètre d'impact, moment cinétique du photon par unité d'énergie (λ) | M | r_s | λ[M] = 2 · λ[r_s] |
| Constante de Carter réduite (η) | M² | r_s² | η[M] = 4 · η[r_s] |
| Spin | a = Jc/(GM²), sans dimension, entre −1 et 1 | absent | Rotation dimensionnée : J/(Mc) = a · GM/c² |

**Pourquoi changer d'unité.** Toutes les sources de Kerr écrivent en GM/c². Les réécrire en r_s mettrait un facteur 2 ou 4 dans chaque équation, sans contrôle possible face aux articles. **L'interface, les textes et les réglages restent en r_s.**

**Contre l'erreur de facteur deux** :

1. Une seule paire de fonctions de passage, dans un seul fichier.
2. Des types distincts en TypeScript (`LengthM`, `LengthRs`, `TimeM`, `RateM`…). *Correction d'une affirmation de la phase A* : additionner deux unités compile, TypeScript ne sachant pas l'interdire. Mais la somme redevient un nombre nu, refusé partout où une unité est attendue. Un test le vérifie.
3. Un suffixe obligatoire dans les shaders : `rM`, `rS`.
4. Des entrées contrôlées : une longueur négative, un spin au-delà de 0,998, un nombre infini ou invalide lèvent une erreur.
5. Des tests avec des valeurs connues dans les deux unités : horizon 2 M = 1 r_s, dernière orbite stable 6 M = 3 r_s, sphère de photons 3 M = 1,5 r_s, bord de l'ombre √27 M = 2,598 r_s, vitesse angulaire à 3 r_s, face au moteur actuel.

**SI** : GM☉ nominal (UAI 2015, B3) et constantes CODATA 2022, déjà dans `src/core/physics/constants.ts`. GM/c² vaut 1 476,6 m par masse solaire.

### Géométrie

| Point | Convention |
| --- | --- |
| Signature | (−, +, +, +), comme Bardeen, Press et Teukolsky 1972 |
| Coordonnées | Boyer-Lindquist (t, r, θ, φ). Kerr-Schild cartésiennes pour la référence indépendante |
| Fonctions | Σ = r² + a²cos²θ ; Δ = r² − 2r + a² ; A = (r² + a²)² − a²Δ sin²θ |
| Énergie, moment cinétique | E = −p_t, L = p_φ ; λ = L/E ; η = Q/E² |
| Temps de Mino | dτ = E dλ_affine / Σ : le long d'un rayon, dr/dτ = Σ dr/dλ_affine / E |

### Axes et sens de rotation

- **Le disque tourne toujours autour de +y**, dans le sens de l'azimut croissant de la caméra. C'est déjà le cas aujourd'hui.
- **Le signe du spin est celui du trou noir par rapport au disque.** a > 0 : même sens (prograde). a < 0 : sens contraire (rétrograde). Le disque ne change donc jamais de sens à l'écran.
- **Scène vers Boyer-Lindquist** : X = z, Y = x, Z = y. C'est une permutation circulaire, donc l'orientation est conservée, et φ est exactement l'azimut de la caméra.
- **Inverser le spin retourne les trajets de la lumière comme dans un miroir, pas l'image.** Le disque, lui, continue de tourner dans le même sens : sa dernière orbite stable se déplace, et le côté lumineux reste le même. Un spin −a ne donne donc jamais l'image miroir d'un spin +a. Les tests vérifient les deux points.

### Observateur

| Point | Convention |
| --- | --- |
| Position | (r, θ, φ) de Boyer-Lindquist |
| Distance affichée | r, **une coordonnée et non une distance mesurée à la règle** |
| Inclinaison | θ, angle depuis l'axe de rotation : 0° à la verticale, 90° dans le plan. L'interface affiche déjà la hauteur au-dessus du plan, 90° − θ |
| État de mouvement | **Immobile par rapport aux étoiles lointaines** (statique), tant que r dépasse la limite statique |
| Repère local | Tétrade orthonormée de l'observateur sans moment cinétique (ZAMO), puis poussée de Lorentz vers l'observateur voulu |

**L'axe.** Le tableau des tétrades de `observer.ts` divise par sin θ : il est singulier sur l'axe parce que l'azimut l'est. C'est le tableau qui a une limite, pas la lumière ni l'observateur. `photonFrom` et `rays.ts` n'en ont pas besoin.

**ZAMO** : gardé comme référence physique et numérique. **Repère principal** : outil interne de `shadowEdge`, jamais une caméra.

### Frontières d'un trajet

Un rayon vit entre deux surfaces r = constante, `stop` et `until`, **toutes deux comprises**. Règle fixée en phase B.1 :

| Départ | Traitement |
| --- | --- |
| Sur une surface, vers l'extérieur du domaine | Fini tout de suite, zéro pas. `until` : échappé, avec la direction de départ. `stop` : capturé |
| Sur une surface, vers l'intérieur | Suivi. S'il revient, il finit là |
| Sur une surface, sans vitesse radiale | L'accélération w″ décide. Si elle est nulle aussi, orbite circulaire : suivi jusqu'à épuisement, non résolu |
| Hors du domaine | **Erreur**. La question n'a pas de réponse, et épuiser le budget le cachait |
| `stop` ≥ `until`, ou `stop` sur l'horizon ou dessous | Erreur |
| Passage dans le plan exactement sur la surface | Compté : la surface est comprise. À l'arrondi près, il est vu une fois ou pas du tout, jamais deux |

Le shader de diagnostic suit les mêmes règles et rend un code « départ invalide » au lieu d'une erreur. *Une limite lui est propre* : il ne regarde que la fin de chaque pas. Un rayon qui effleurerait une surface `stop` placée loin de l'horizon et ressortirait dans le même pas lui échapperait ; `rays.ts` le voit. Avec l'arrêt par défaut, au ras de l'horizon, aucun rayon ne fait cela.

La forme r = constante n'est plus une sphère quand a ≠ 0 : c'est un ellipsoïde aplati. Près de l'axe, à r égal, on est plus près du centre que dans le plan, dans l'image cartésienne de Kerr-Schild.

**Distance propre et distance coordonnée.** Dans le plan équatorial, entre deux rayons voisins : dℓ = r dr/√Δ. Elle dépasse toujours dr hors de l'horizon. Aucune distance propre n'est affichée aujourd'hui, et il ne faudra pas appeler « distance » autre chose que r sans le dire.

### Temps de simulation

Le temps de la scène est le **temps coordonné** t, celui d'une horloge très lointaine. Tout le disque est montré au même t : le retard de la lumière reste ignoré, comme aujourd'hui. La période d'une orbite est 2π/Ω, avec Ω = 1/(r^(3/2) + a).

### Ce que mesure l'observateur

| Quantité | Coordonnée ou mesurée |
| --- | --- |
| r, θ, φ, t, Ω | Coordonnées |
| Direction d'un rayon, taille de l'ombre, fréquence reçue, rythme de son horloge | Mesurées dans son repère local |
| Température du gaz | Mesurée dans le repère du gaz |
| λ, η | Constantes du photon, valables partout |

---

## Partie 5. Méthodes de calcul

> **Rectification, phase B.** La première version de ce document disait l'erreur « sous le pixel ». C'est vrai de 99 % des rayons, pas de chacun. Détail juste après la recommandation.

> Six approches comparées, dont cinq programmées. *Mesuré* : obtenu ici, script et résultat dans `research/kerr`. *Estimé* : déduit, non mesuré. *Publié* : lu dans une source.

### Recommandation

**Intégrer les équations séparées en temps de Mino, sous la forme sans pôle décrite dans PHYSICS.md, par Runge-Kutta d'ordre 4 à pas d'angle constant. Garder l'Hamiltonien de Kerr-Schild et les solutions elliptiques comme références indépendantes, sur le processeur.**

Raisons, dans l'ordre :

1. **Aucun rayon mal classé** sur 60 480, en simple précision, dans un vrai shader, de −0,998 à 0,998 et de 0° à 89°.
2. **Erreur petite devant le pixel pour l'immense majorité des rayons** : voir la rectification ci-dessous.
3. **Deux fois moins de pas** que Kerr-Schild pour une erreur vingt fois plus petite au centile 99.
4. **Peu de cas particuliers** : ni singularité polaire, ni signe à inverser, ni champ lointain. L'horizon et les orbites critiques demandent toujours des précautions : PHYSICS.md.
5. **À spin nul**, elle redonne Schwarzschild exactement : un seul moteur peut servir aux deux.

Sa faiblesse : la forme sans pôle est une dérivation propre à ce travail. **Elle est démontrée par calcul formel et contrôlée par deux autres méthodes, mais n'a aucune relecture humaine.**

### Rectification des affirmations de précision

Shader de la phase A, pas 0,1, 60 480 rayons à 23 r_s, un pixel de 1080p valant 6,46 × 10⁻⁴ rad au centre de l'image :

| | Erreur angulaire sur le ciel | En pixels |
| --- | --- | --- |
| Médiane | 7,9 × 10⁻⁶ rad | 0,012 |
| Centile 99 | 9,1 × 10⁻⁵ rad | 0,14 |
| **Maximum** | **9,9 × 10⁻⁴ rad** | **1,5** |

**Aucune précision inférieure au pixel n'est garantie pour chaque rayon.** Le maximum dépassait un pixel, et le document ne le disait pas.

Sept mesures différentes, à ne jamais confondre :

| Mesure | Ce qu'elle dit |
| --- | --- |
| Médiane, centiles 95 et 99, maximum | Quatre choses différentes. Un centile ne borne rien |
| Erreur angulaire | Écart sur la direction du ciel, *après* la lentille |
| Erreur d'intersection | Écart sur le point du disque : rayon et azimut |
| Erreur de classement | Un rayon capturé dit échappé, ou l'inverse |
| **Déplacement dans l'image** | De combien il faut bouger à l'écran pour annuler l'erreur. Une grandeur géométrique : **elle ne dit pas si une personne le verrait** |
| Rayons non résolus | Ni capturés, ni échappés : on ne sait pas |
| Taille de l'échantillon et conditions | Sans elles, les autres nombres ne veulent rien dire |

**L'erreur angulaire et le déplacement dans l'image diffèrent beaucoup.** Au bord de l'ombre, la lentille comprime tout le ciel dans une bande plus fine qu'un pixel : une grande erreur sur le ciel y est un très petit déplacement. Près d'un point où la lentille étire le ciel, c'est l'inverse.

#### Comment une erreur devient un déplacement

`research/kerr/b/matrix.mjs`, fonction `shift`. Pour chaque rayon du champ et du bord :

1. **L'erreur** e : sur le ciel, la différence des deux directions unitaires ; sur le disque, celle des deux points (r cos φ, r sin φ).
2. **La dérivée** J : le rayon est suivi de nouveau, en double précision et au pas 0,05, depuis deux directions voisines, écartées de 10⁻⁷ rad.
3. **Le déplacement** δ : la plus petite solution de J δ = e, au sens des moindres carrés. |δ| est un angle, divisé par **6,46 × 10⁻⁴ rad, la taille d'un pixel au centre de l'image** en 1080p.

**Ce que cette méthode suppose, et où elle cède** :

| Limite | Conséquence |
| --- | --- |
| Elle remplace la lentille par sa tangente | Contrôlé en B.1 : le rayon est suivi depuis la direction déplacée, et l'on regarde ce qui reste de l'erreur. **Moins d'un dixième pour 9 258 rayons sur 9 278 et 10 948 passages sur 10 987** |
| Près d'une caustique, J devient presque singulière | Le nombre obtenu n'est plus un déplacement mais le signe d'un point mal conditionné. Au-dessus d'un dixième de pixel, la solution est alors cherchée pas à pas, et les deux nombres sont donnés |
| De l'autre côté d'une caustique | Aucune direction voisine ne mène au point erroné : pas de déplacement du tout. Un cas |
| Le pixel est celui du centre | Dans un coin de l'image, un pixel couvre un angle jusqu'à 1,5 fois plus petit : le déplacement y est sous-estimé d'autant |
| Une image a des centaines de milliers de rayons | Un tirage de quelques milliers ne montre pas ses pires pixels |

**Ce n'est pas une mesure de perception.** Un déplacement d'un dixième de pixel peut scintiller en mouvement, un déplacement d'un pixel peut passer inaperçu dans une zone unie. En juger demande des images et des personnes, en phase D.

#### Où étaient les erreurs

La phase B a trouvé trois causes, corrigées dans le shader de diagnostic :

1. **Les sinus et cosinus du rendu logiciel.** La norme leur permet une erreur de l'ordre de 5 × 10⁻⁴, et SwiftShader, seul environnement mesuré, s'en approche assez pour que cela compte. **Une vraie carte peut être meilleure ou pire : ce n'est pas mesuré.** Les polynômes, eux, ne dépendent que des additions et des multiplications. Le même calcul, avec eux puis avec des polynômes, passe de 9,2 × 10⁻⁵ à 5,2 × 10⁻⁶ rad au centile 99. **C'était l'essentiel du 9,1 × 10⁻⁵ de la phase A.**
2. **L'entraînement interpolé en ligne droite** à l'intérieur d'un pas. Il est maintenant intégré.
3. **L'ordre des événements** : un rayon pouvait s'arrêter sans compter un passage dans le plan situé plus tôt dans le même pas.

*[Figure jointe à part : Sinus et cosinus du rendu logiciel, ou polynômes, `b-trigonometry.png`]*

Les résultats de la phase B, sur 168 configurations, sont dans KERR.md.

### Précision, mesures de la phase A

10 080 rayons : 7 spins × 6 inclinaisons, caméra à 23 r_s. Référence : temps de Mino en double précision, pas 0,005.

#### Les trois références se valident entre elles

| Comparaison, double précision | Médiane | Centile 99 | Maximum | Rayons classés autrement |
| --- | --- | --- | --- | --- |
| Mino et Kerr-Schild : direction de sortie (rad) | 1,7 × 10⁻¹¹ | 2,1 × 10⁻⁹ | 7,8 × 10⁻² | 0 |
| Mino et Kerr-Schild : premier passage dans le plan (relatif) | 1,2 × 10⁻¹² | 2,0 × 10⁻¹⁰ | 1,3 × 10⁻⁸ | 0 |
| Mino et formules elliptiques : passages (relatif) | 1,6 × 10⁻¹² | 2,0 × 10⁻¹⁰ | 3,9 × 10⁻⁹ | 49 listes différentes |

- **Le maximum de 7,8 × 10⁻² rad** vient d'un rayon presque critique : il tourne longtemps près de l'orbite de la lumière, et toute erreur y grandit de façon exponentielle. Aucune méthode n'y échappe.
- **Les 49 listes différentes** ont été examinées sur un second tirage de 6 000 rayons (12 cas) : un passage très loin du disque, au-delà de 400 GM/c², que l'intégrateur ne notait pas à son dernier pas (**le défaut d'ordre des événements, corrigé en phase B**) ; ou un passage à moins de 1 % de l'horizon. **Aucun ne touche le disque.**

#### Les candidates en simple précision

| Méthode | Pas par rayon, médiane | Direction de sortie : médiane | Centile 95 | Centile 99 | Mal classés sur 10 080 |
| --- | --- | --- | --- | --- | --- |
| **Mino sans pôle, pas 0,2** | 17 | 7,2 × 10⁻⁵ | 2,1 × 10⁻⁴ | 2,3 × 10⁻⁴ | **0** |
| **Mino sans pôle, pas 0,1** | 33 | 1,3 × 10⁻⁵ | 3,5 × 10⁻⁵ | 3,9 × 10⁻⁵ | **0** |
| **Mino sans pôle, pas 0,05** | 66 | 2,8 × 10⁻⁶ | 7,3 × 10⁻⁶ | 8,5 × 10⁻⁶ | **0** |
| Kerr-Schild, pas 0,2 r | 36 | 3,3 × 10⁻⁵ | 1,3 × 10⁻³ | 1,2 × 10⁻² | 24 |
| Kerr-Schild, pas 0,1 r | 71 | 2,3 × 10⁻⁶ | 8,4 × 10⁻⁵ | 7,7 × 10⁻⁴ | 3 |
| Kerr-Schild, pas 0,05 r | 140 | 2,6 × 10⁻⁷ | 5,7 × 10⁻⁶ | 5,5 × 10⁻⁵ | 3 |
| Hamilton, Boyer-Lindquist, pas 0,1 r | 71 | 5,6 × 10⁻⁵ | 1,7 | 2,0 | 228 |
| Hamilton, Boyer-Lindquist, pas 0,025 r | 280 | 9,8 × 10⁻⁶ | 1,4 | 1,9 | 76 |
| Géodésique directe, Boyer-Lindquist, pas 0,1 r | 69 | 3,7 × 10⁻⁵ | 0,99 | 1,8 | 417 |
| Géodésique directe, Boyer-Lindquist, pas 0,025 r | 270 | 1,4 × 10⁻⁶ | 0,58 | 1,6 | 387 |

*[Figure jointe à part : Précision et convergence, `accuracy.png`]*

**Pourquoi Boyer-Lindquist échoue ici.** Deux causes, vérifiées à part :

- **L'axe.** Avec une caméra à la verticale ou à 1°, plus de 96 % des directions de sortie sont fausses. À partir de 30°, il en reste 8 à 10 %.
- **Des pas trop longs près de l'horizon**, où p_r diverge. À spin 0,9, 146 rayons sur 2 400 sont mal classés au pas 0,1 r, aucun au pas 0,02 r.

**La double précision ne change rien** : ce n'est pas la carte graphique, ce sont les coordonnées. Un pas adaptatif et un traitement de l'axe y remédient, comme dans GRay (Chan et al. 2013), qui décrit la même difficulté au pôle. C'est du code et des branchements en plus, pour rejoindre ce que les autres font d'emblée.

**Limite de cette comparaison** : les passages dans le plan sont localisés par une corde en Boyer-Lindquist, par une cubique en Mino et par dichotomie en Kerr-Schild. Les colonnes ci-dessus portent sur la sortie, pas sur ces passages.

#### Dans un vrai shader

WebGL 2, GLSL ES 3.00, 60 480 pixels, relus et comparés à la double précision. Simple précision IEEE, rendu logiciel (SwiftShader).

| Pas | Sortie : médiane | Centile 99 | Maximum | Passage dans le plan, centile 99 | Mal classés |
| --- | --- | --- | --- | --- | --- |
| 0,2 | 2,3 × 10⁻⁵ | 2,2 × 10⁻⁴ | 2,6 × 10⁻³ | 9,2 × 10⁻⁵ | 0 |
| 0,1 | 7,9 × 10⁻⁶ | 9,1 × 10⁻⁵ | 9,9 × 10⁻⁴ | 5,7 × 10⁻⁶ | 0 |
| 0,05 | 6,1 × 10⁻⁶ | 8,7 × 10⁻⁵ | 9,5 × 10⁻⁴ | 2,8 × 10⁻⁶ | 0 |

Sous 0,1, la simple précision devient la limite : raffiner ne sert plus à rien. **Une vraie carte peut arrondir un peu autrement** les divisions et les racines : à refaire sur la vôtre.

#### Convergence

Double précision, spin 0,9. L'erreur est divisée par 16 quand le pas est divisé par deux : ordre mesuré 3,97 à 4,04, pour 4 attendu.

Dérive des invariants au pas 0,1, simple précision : condition nulle 9 × 10⁻⁵, longueur de n 9 × 10⁻⁷, moment cinétique 7 × 10⁻⁶.

### Coût

Opérations d'une évaluation du second membre, comptées par programme (`candidates.py`), et d'un pas complet d'ordre 4 :

| Méthode | Additions | Produits | Divisions | Racines | Trigonométrie | Par pas | Pas moyens, vue d'ouverture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Shader actuel (Schwarzschild) | 2 | 8 | 1 | 1 | 0 | 120 | 32 (Haute) |
| **Mino sans pôle** | 12 | 24 | 1 | 0 | 0 | 256 | 33 au pas 0,1 ; 17 au pas 0,2 |
| Hamilton, Boyer-Lindquist | 13 | 36 | 4 | 0 | 2 | | |
| Géodésique directe, Boyer-Lindquist | 28 | 96 | 3 | 0 | 2 | | |
| Hamilton, Kerr-Schild | 30 | 78 | 11 | 2 | 0 | 556 | |

Le trajet de Kerr demande donc environ **deux fois les opérations** du trajet actuel, à pas égaux. Le compte n'est pas une durée : voir PERFORMANCE.md.

### Tables et méthodes hybrides

| Table | Taille | Verdict |
| --- | --- | --- |
| Direction de sortie complète (spin, distance, inclinaison, deux angles), 16 × 32 × 32 × 128 × 128 | 2,1 Go (*calculé*) | Impossible |
| Quantités radiales seules (spin, λ, η), 32 × 256 × 256 | 17 Mo (*calculé*) | Possible, mais singulière au bord de l'ombre : là où l'on regarde |
| Carte de la vue, à demi-définition, refaite quand la caméra bouge | 4 Mo (*calculé*) | Voir ci-dessous |
| Profil de température du disque, une ligne | 4 ko | **Retenue** : évite trois logarithmes par passage |

**Calculer à demi-définition et interpoler** (*mesuré*) :

| Vue | Une ligne sur deux : pixels décalés de plus d'un pixel | Sur quatre |
| --- | --- | --- |
| 23 r_s, spins 0 à 0,998 | 7 % | 13 % |
| 8 r_s, spin 0,9 | 31 % | 49 % |

L'erreur se concentre au bord de l'ombre et dans l'anneau. Une version hybride calculerait ces zones en entier et interpolerait le reste. **Non retenue au départ** : le gain n'est utile que si la mesure sur de vraies cartes le demande.

### Solutions elliptiques

Programmées d'après Gralla et Lupsasca 2020 (19, 38, 95, B35 à B59), sans l'azimut.

- **Précises même en simple précision** : passages dans le plan à 8 × 10⁻⁶ près au centile 99.
- **Pas de pas** : un passage se calcule directement. Dexter et Agol 2009 ont mesuré un facteur d'environ 100 sur processeur face à l'intégration, pour ce cas précis ; et environ 3 quand il faut des points tout au long du trajet (*publié*).
- **Mais** : quatre intégrales de première espèce et une complète par rayon, puis une fonction de Jacobi par passage, trois familles de racines à distinguer, et l'azimut demande en plus des intégrales de troisième espèce, non programmées ici. La texture du disque et le ciel ont besoin de l'azimut.
- Sur carte graphique, Chan et al. 2013 trouvent l'intégration directe plus de 1 000 fois plus rapide que Geokerr, qui tourne sur un cœur de processeur (*publié*). La comparaison mêle matériel et méthode.

**Verdict** : excellente référence, et piste sérieuse pour une qualité « Ultra » du seul anneau de photons. Trop complexe pour une première version.

### Matrice

Notes de 1 (faible) à 5 (fort), jugement argumenté par les mesures ci-dessus.

| Critère | Géodésique directe, BL | Hamilton, Kerr-Schild | **Mino, sans pôle** | Elliptique | Tables, hybride | Ombre déplacée |
| --- | --- | --- | --- | --- | --- | --- |
| Fidélité | 5 | 5 | **5** | 5 | 3 | 1 |
| Coût par pixel | 2 | 2 | **4** | Non mesuré | 4 à 5 | 5 |
| Stabilité numérique | 2 | 4 | **5** | 4 | 3 | 5 |
| Près de l'horizon | 2 | 5 | **4** : r_ph suffit | 4 | 3 | 1 |
| Points de retournement | 5 | 5 | **5** | 3 : cas à distinguer | Sans objet | Sans objet |
| Rayons presque critiques | 3 | 3 | **4** | 5 | 1 | 1 |
| WebGL 2, simple précision | 2 | 4 | **5** | 4 | 4 | 5 |
| Mémoire | 5 | 5 | **5** | 5 | 2 à 4 | 5 |
| Mobile (*estimé*) | 2 | 2 | **3** | 2 | 4 | 5 |
| Simplicité | 3 | 3 | **4** | 1 | 2 | 5 |
| Validation indépendante | 4 | 4 | **4** : trois références, pas de relecture | 5 | 3 | Sans objet |
| Extensions (retard, chute libre) | 5 | 5 : régulier à travers l'horizon | **3** : s'arrête à l'horizon | 3 | 1 | 1 |

**Où cette recommandation cesserait d'être bonne** : une chute libre *à travers* l'horizon demanderait Kerr-Schild. Un autre espace-temps que Kerr, non séparable, aussi.

### Refaire ces calculs

Voir `research/kerr/README.md`. Tout se relance en moins de dix minutes sur quatre cœurs.

---

## Partie 6. Architecture cible

> Proposée en phase A. **La partie « physique » est réalisée en phase B**, sans rien brancher sur l'image. Les écarts sont signalés.

### Principe

**Ajouter à côté, ne rien reconstruire.** L'architecture actuelle s'y prête : un module n'est connu que par son `ModuleBundle`, la physique est séparée du rendu, et le shader a déjà un double testable.

```mermaid
flowchart LR
  P[Réglages physiques<br/>masse, spin, luminosité, bord] --> U[units.ts<br/>r_s, GM/c², SI]
  U --> S{Espace-temps}
  S -->|spin 0| SCH[schwarzschild.ts<br/>inchangé]
  S -->|spin ≠ 0| K[kerr.ts]
  O[observer.ts<br/>statique, ZAMO] --> R
  K --> O
  K --> R[rays/mino.ts<br/>double du shader]
  K --> ORB[orbits.ts] --> D[disk/pageThorne.ts]
  D --> L[Table du profil]
  R -. même équation .- G[kerr.frag.glsl]
  L --> G
  SCH --> G0[blackhole.frag.glsl<br/>inchangé]
  G --> PP[Halo, tons, grain<br/>inchangés]
  G0 --> PP
  R --> A[Annotations, mesures]
  ORB --> A
  REF[research/kerr<br/>Kerr-Schild, elliptique] -. valeurs de référence .-> R
```

### Arborescence

```
src/modules/singularity/
  physics/
    units.ts               nouveau : LengthM, LengthRs et leurs passages, seul endroit
    schwarzschild.ts       inchangé
    geodesic.ts            inchangé, double du shader actuel
    disk.ts                inchangé jusqu'à la phase C
    kerr/
      metric.ts            Σ, Δ, A, ω, horizon, limite statique
      orbits.ts            E, L, Ω, dernière orbite stable, orbite de la lumière
      observer.ts          tétrades, poussée de Lorentz, refus d'un observateur impossible
      mino.ts              double testable de kerr.frag.glsl
      shadow.ts            bord exact de l'ombre, pour les repères et les tests
    disk/pageThorne.ts     phase C : profil, rendement, table
  KerrMaterial.ts          phase D, chargé seulement si le spin n'est pas nul
src/shaders/
  blackhole.frag.glsl      inchangé : référence et repli
  kerr.frag.glsl           phase D
tests/unit/
  kerr.test.ts, kerr-rays.test.ts, kerr-disk.test.ts
  fixtures/kerr.json       valeurs produites par research/kerr, jamais par src
research/                  hors de l'application, hors du build
```

**Pourquoi dans le module et non dans `core`.** Un seul module s'en sert. `core/physics` garde ce qui est commun : constantes, corps noir. Si un second objet compact arrive (étoile à neutrons), `physics/kerr` montera dans `core` d'un bloc : il n'importe rien du module.

### Ce que la phase B a réellement créé

```
src/modules/singularity/physics/
  units.ts            types distincts, passages, contrôle des entrées
  kerr/
    metric.ts         métrique et son inverse, horizon, limite statique, distance propre
    orbits.ts         orbites, dernière orbite stable, décalage de fréquence, énergie de liaison
    observer.ts       statique et ZAMO, tétrades, photon reçu, aller et retour, axes de la scène
    rays.ts           trajets, événements ordonnés, statut « non résolu »
    shadow.ts         barrière unique, verdict à trois issues, bord de l'ombre
tests/unit/
  kerr-units.test.ts, kerr.test.ts, kerr-rays.test.ts, kerr-review.test.ts
  fixtures/kerr-gold.json   336 rayons en trente chiffres, figés
research/kerr/b/      références, matrice, shader de diagnostic, comparaisons
```

| Écart avec la proposition | Raison |
| --- | --- |
| `mino.ts` s'appelle `rays.ts` | Le nom dit ce que l'on obtient, pas la variable employée |
| Pas d'interface `Spacetime` commune à Schwarzschild et Kerr | À spin nul, Kerr *est* Schwarzschild, et les tests le comparent au moteur actuel. Une interface sans second usage aurait été une abstraction de trop |
| **B.1** : le verdict a trois issues, `escaped`, `captured`, `undecided`, et dit si le rayon va vers la barrière | « Indécidable » est une réponse, comme « non résolu » pour un rayon suivi. L'appelant doit la traiter : le type l'y oblige |
| **B.1** : un troisième repère, `principal`, dans `observer.ts` | Le seul où le bord de l'ombre se cherche sans exception. Interne, jamais une caméra |
| **B.1** : `trace` refuse un départ hors de ses frontières | Une erreur de l'appelant ne doit pas ressembler à un rayon difficile |
| L'énergie est dans `orbits.ts` | Une seule fonction. Le reste appartient à la phase C |
| Le shader de diagnostic est dans `research/` | Il n'appartient pas à l'application. Il deviendra le cœur du shader de la phase D |

**Garde-fou** : un test lit tous les fichiers de `src` et échoue si l'un d'eux importe `physics/kerr` ou `physics/units`. La phase D devra le retirer, consciemment.

### Interfaces proposées

*Texte de la phase A. Les noms réels sont ceux du code.*

```ts
interface Spacetime {
  readonly spin: number;
  horizon(): LengthM;
  staticLimit(cosTheta: number): LengthM;
  lastStableOrbit(): LengthM;
  photonOrbits(): readonly [prograde: LengthM, retrograde: LengthM];
}
/** Lève une erreur si l'observateur ne peut pas exister : jamais de valeur silencieuse. */
interface Observer {
  readonly kind: 'static' | 'zeroAngularMomentum';
  photon(direction: Vec3): Photon; // λ, η, énergie locale, dérivées initiales
}
interface DiskModel {
  readonly innerEdge: LengthM;
  readonly efficiency: number;
  temperature(r: LengthM): number; // rapportée au maximum
  readonly peak: { radius: LengthM; temperature: number };
  readonly evidence: 'theoretical' | 'approximation'; // tronqué ou non
}
```

Schwarzschild et Kerr répondent aux mêmes questions. L'interface graphique, l'Atlas et les mesures ne savent pas lequel répond.

### Comparer le processeur et la carte graphique

Aujourd'hui, le double TypeScript est testé, mais **le shader ne l'est que par la taille de l'ombre**. Le prototype montre mieux : un shader de diagnostic écrit la direction de sortie et le rayon de passage dans une texture flottante, relue et comparée rayon par rayon. À reprendre en phase D, comme scénario de bout en bout.

### Duplication

La texture du disque, l'opacité et la grille du ciel sont communes aux deux shaders. GLSL n'a pas d'inclusion ici. Deux voies :

| Voie | Pour | Contre |
| --- | --- | --- |
| **A. Fragments assemblés** (`disk.glsl`, `sky.glsl`) importés par les deux | Une seule vérité | Touche au shader de production |
| B. Deux fichiers complets | Aucun risque pour l'existant | 150 lignes en double |

**Proposition** : A, en phase D, à une condition vérifiable. `research/reference/capture.mjs --check` redessine 19 vues : elles doivent rester **identiques au bit près**.

### Effets sur le reste

| Partie | Effet |
| --- | --- |
| Chargement | Un shader de plus, environ 10 ko de texte, demandé au premier spin non nul |
| Mémoire graphique | Une table de 512 × 1 |
| Réglages conservés | Aucun : les paramètres du module ne sont pas persistés. Pas de migration |
| Annotations | L'approximation de Beloborodov ne vaut pas pour Kerr. Il faut chercher le rayon qui touche le point, avec `mino.ts`, quelques fois par seconde. Coût faible, *non mesuré* |
| Repères | La dernière orbite stable, aujourd'hui fixe à 3 r_s, suit le spin : repère de zoom, cercle, étiquettes, texte |
| Mesures à l'écran | « Taille de l'ombre » : largeur et hauteur différentes. Horloge : √(1 − 2r/Σ), qui dépend de l'inclinaison |
| Caméra | Rien. Distance minimale 2 r_s, toujours hors de l'ergosphère |
| Contemplation | Rien. Les vues restent valables, l'ombre décentrée de 1 r_s au plus |
| Open Knowledge | Trois fiches de modèle : lumière en rotation, disque relativiste, observateurs. Une dizaine de sources |
| Son | Rien |

### Retour en arrière

1. **Spin nul par défaut** : le shader actuel dessine, inchangé, tant que l'on ne touche pas au curseur.
2. **Compilation refusée** : retour au shader actuel, spin remis à zéro, une phrase à l'écran.
3. **Une constante** pour masquer le curseur sans retirer le code.
4. **Retrait complet** : supprimer `physics/kerr`, `KerrMaterial.ts` et `kerr.frag.glsl`. Rien d'autre n'en dépend.

---

## Partie 7. Protocole de validation

> Critères fixés en phase A. **Les résultats de la phase B sont dans KERR.md et KERR_MATRIX.md.** Aucun seuil n'a été relâché.

Trois familles, séparées dans les fichiers comme dans les rapports :

- **Physique** : le modèle est-il celui des articles ?
- **Numérique** : le calcul est-il assez précis ?
- **Graphique** : l'image a-t-elle changé sans raison ?

**Règle** : une fonction n'est jamais validée par une seconde copie de sa propre formule. La référence vient d'une autre méthode, d'une valeur publiée ou d'une loi de conservation. Les valeurs de référence sont produites par `research/kerr` et figées dans un fichier.

### Paramètres

Spins −0,998 ; −0,9 ; −0,5 ; 0 ; 0,5 ; 0,9 ; 0,998. Inclinaisons 0°, 30°, 60°, 75°, 85°, 89°. **Les 42 combinaisons ont été calculées en phase A, sans valeur invalide ni rayon mal classé : la plage est confirmée**, pour la caméra à 23 r_s. À étendre à 2, 8 et 60 r_s en phase B.

### Physique

| Test | Référence indépendante | Tolérance, et pourquoi | Obtenu en phase A |
| --- | --- | --- | --- |
| Horizon, orbites aux spins 0, 1 et −1 | Valeurs imprimées par BPT : 2, 1 ; 3, 1, 4 ; 6, 1, 9 | 10⁻¹² : formules fermées | Exact |
| Dernière orbite stable | Minimum de E(r), cherché numériquement | 10⁻⁹ | 4 × 10⁻¹¹ |
| Orbites circulaires | u·u = −1 | 10⁻¹² | 1,3 × 10⁻¹⁵ |
| Prograde et rétrograde | Miroir pour la **lumière** seulement : spin −a, trajets retournés. Le disque ne se retourne pas | Identité des trajets ; bords internes différents | Identique ; écart de plus de 3 GM/c² |
| Haut et bas, vus du plan | Symétrie | 10⁻¹² | 8 × 10⁻¹⁶ |
| Retour à Schwarzschild, spin 0 | Déviation exacte par quadrature | 10⁻⁶ rad | 6 × 10⁻⁸ |
| Continuité, spin 10⁻⁶ contre 0 | L'un par l'autre | 10⁻⁴ : rayons critiques | 4 × 10⁻⁵ au pire, 1 × 10⁻⁷ en médiane |
| Décalage de fréquence, spin 0 | Les deux facteurs du shader actuel | 10⁻¹² | 7 × 10⁻¹⁶ |
| **Bord de l'ombre**, taille et forme | Orbites sphériques, Perlick et Tsupko 58. Bord trouvé par dichotomie sur les rayons | 10⁻³ GM/c², un trentième de pixel en 1080p à 23 r_s | 2,9 × 10⁻⁴ sur 216 directions |
| Observateur statique | Même énergie dans toutes les directions | 10⁻¹² | 1,8 × 10⁻¹⁵ |
| Observateur impossible | Refus, dans l'ergosphère | Erreur levée | 2 sur 2 |
| Flux du disque | Intégrale numérique ; Luminet 1979 ; Thorne 1974 | 10⁻⁸ ; 3 et 4 chiffres publiés | 3 × 10⁻¹¹ ; égal ; 0,004983 contre 0,00498 |
| Rendement | Énergie totale rayonnée = 1 − E(r_in) | 10⁻⁶ | Accord à 6 décimales |
| Rendement, lumière avalée déduite | Thorne 1974, tableau 1 | 10⁻³ : trois chiffres publiés | 0,0570 et 0,3017 contre 0,0570 et 0,302 |

### Numérique

| Test | Critère, et pourquoi | Obtenu en phase A |
| --- | --- | --- |
| Équations du trajet | Identiques à celles de BPT par calcul formel | 3 identités sur 3 |
| Convergence | Ordre 4 ± 0,2 | 3,97 à 4,04 |
| Condition nulle, moment cinétique, longueur de n | Moins de 10⁻³ en simple précision au pas 0,1 : dix fois l'attendu | 9 × 10⁻⁵ ; 7 × 10⁻⁶ ; 9 × 10⁻⁷ |
| Shader contre double précision | Sortie : centile 99 sous un demi-pixel en 1080p, soit 3,3 × 10⁻⁴ rad | 9 × 10⁻⁵ au pas 0,1 |
| Capturés et échappés | Zéro erreur à plus de 10⁻³ du bord de l'ombre | 0 sur 60 480, partout |
| Points de retournement | Aucun saut du passage dans le plan entre deux pas de grille | Couvert par la comparaison elliptique |
| Valeurs invalides | Aucune, spins extrêmes et caméra sur l'axe compris | Aucune |
| Trois références d'accord | Mino, Kerr-Schild, elliptique : 10⁻⁸ au centile 99 | 2 × 10⁻⁹ |
| Passages d'unités | Valeurs connues dans les deux unités | Phase B |

**Près du bord de l'ombre, une tolérance fixe n'a pas de sens** : l'erreur y grandit de façon exponentielle avec le nombre de tours. On y contrôle la position du bord, pas chaque rayon.

### Ajouts de la phase B.1

La matrice des 168 configurations ne pouvait pas voir les défauts de la revue : **aucun de ses rayons ne partait tangentiellement, et aucune caméra n'était sous 4 GM/c²**. Ces contrôles sont permanents et indépendants d'elle (`tests/unit/kerr-review.test.ts`).

| Test | Référence indépendante | Critère | Obtenu |
| --- | --- | --- | --- |
| Départs tangentiels, 7 spins, 7 distances, 4 hauteurs, 3 observateurs, 7 directions | Côté de l'orbite critique, et rayon suivi | Aucun désaccord ; indécis sur l'orbite seulement | 0 désaccord |
| Jusqu'à 4 GM/c² : sort, ciel, premier passage | Kerr-Schild, ordre 8 (`inner.py`) | Aucun désaccord ; ciel à 10⁻⁵ rad | 0 sur 5 030, dont 1 632 tangentiels |
| Un seul minimum du potentiel | Balayage du potentiel | Au plus un | Vérifié |
| Bord de l'ombre à 2,5, 3, 4, 6, 16, 46 et 120 GM/c² | Synge 1966, avec la bonne branche | 10⁻¹¹ rad ; 10⁻⁷ à 3, où l'arc sinus est plat | Tenu |
| Bord de l'ombre, 7 spins, jusqu'à 1,02 rayon d'horizon | Capturé d'un côté, échappé de l'autre, à 10⁻⁶ rad | Aucune exception | 0 |
| Frontières `stop` et `until` | Règles de CONVENTIONS.md ; shader contre TypeScript | Même issue, à un pas près | 324 départs sur 324 |

### Graphique

- `research/reference` : 19 vues du shader actuel, en flottants, avant halo et grain. Chaque vue est accompagnée de tous ses paramètres : caméra, orientation, champ, définition, qualité, réglages physiques et artistiques, temps de simulation, effets relativistes. Le bruit n'a pas de graine : il est entièrement fixé par son shader.
- `node research/reference/capture.mjs --check` redessine et compare. **Refait deux fois de suite : 19 sur 19 identiques au bit près.** Ailleurs, comparer les images réduites, avec une tolérance de 2 × 10⁻³.
- En phase D : même jeu pour Kerr à spin nul face à Schwarzschild, avec des seuils fixés après examen, puisque le profil du disque aura changé.
- Le ciel étoilé, le halo et l'interface restent contrôlés par les 49 scénarios.

### Ce que ces tests ne diront pas

- Qu'un vrai disque suit ce modèle.
- Que la dérivation sans pôle est bien *présentée*. **Relecture par un physicien demandée.**
- Que l'image est belle : le fondateur en juge.

---

## Partie 8. Performances : étude et protocole

> **Aucune mesure sur une vraie carte graphique.** Les durées ci-dessous viennent d'un rendu logiciel. Elles comparent des méthodes entre elles, sur un processeur. Elles ne prédisent pas une carte.

### Ce qui a été mesuré

Processeur Intel Xeon à 2,3 GHz, 4 cœurs, SwiftShader, 320 × 180, médiane, `research/kerr/gpu/try-bench.mjs`.

| Méthode | De face, 23 r_s | De près, 8 r_s |
| --- | --- | --- |
| Actuel, lumière seule, sans disque | 13 ms | 20 ms |
| Kerr sans pôle, lumière seule, pas 0,1, spin 0,9 | 11 ms | 19 ms |
| Actuel, sans l’anneau affiné | 99 ms | 195 ms |
| Actuel, complet, qualité Haute | 108 ms | 246 ms |
| Kerr sans pôle, pas 0,2, spin 0,9 | 20 ms | 29 ms |
| Kerr sans pôle, pas 0,1, spin 0,9 | 30 ms | 34 ms |
| Kerr sans pôle, pas 0,05, spin 0,9 | 40 ms | 41 ms |
| Kerr sans pôle, pas 0,1, spin 0,998 | 29 ms | 42 ms |
| Kerr-Schild, pas 0,11, spin 0,9 | 110 ms | 239 ms |

**Deux enseignements, à confirmer sur une vraie carte.**

1. **À lumière seule, Kerr coûte autant que Schwarzschild.** Deux fois plus d'opérations par pas, mais ni racine carrée ni champ lointain.
2. **C'est le disque qui coûte cher aujourd'hui, pas la relativité.** Le shader actuel consulte la matière à chaque pas. Le prototype la traverse une seule fois, à l'endroit exact du passage. **L'essentiel du gain vient de là, et profiterait aussi au moteur actuel.**

La variante Kerr-Schild consulte le disque à chaque pas, comme le shader actuel : sa durée ne se compare pas à celle des autres prototypes.

**Ce que le prototype ne fait pas** : les sept rayons de plus près de l'anneau de photons, l'épaisseur du disque vue exactement par la tranche, le ciel étoilé. Son avantage est donc surestimé.

### La page de mesure

`research/kerr/gpu/bench.html` : un fichier, sans installation ni réseau. Il mesure neuf variantes, deux vues, en 1920 × 1080 et 3440 × 1440, et rend un résultat à copier.

**À faire sur la RTX 4070 Ti Super**, puis si possible sur une carte intégrée et un téléphone :

1. Fermer les autres applications, brancher l'alimentation.
2. Ouvrir le fichier dans Chrome ou Edge. Vérifier que la ligne « Carte » nomme bien la carte graphique.
3. Lancer, laisser l'onglet au premier plan, copier le résultat.
4. Recommencer une fois : deux résultats proches valent mieux qu'un.

Décision attendue de cette mesure :

| Résultat, Kerr au pas 0,1, 3440 × 1440, de près | Suite |
| --- | --- |
| Moins de 8 ms | Qualité Ultra par défaut possible |
| 8 à 16 ms | Conforme à l'objectif de 60 images par seconde |
| Plus de 16 ms | Demi-définition hors de l'anneau, à étudier avant la phase D |

### Trois coûts à distinguer

| | Ce que l'on mesure | Où |
| --- | --- | --- |
| **Banc isolé** | Un shader seul, en boucle, sans rien d'autre | `bench.html`. Ce que le fondateur mesurera sur sa RTX |
| **Coût du shader dans l'application** | Le même, avec le ciel, les textures réelles et l'anneau affiné | Phase D |
| **Coût de l'application** | Tout : halo, tons, interface, navigateur | `npm run measure`, phases D et E |

Un bon résultat au banc ne garantit pas 60 images par seconde dans l'application.

**La page de mesure date de la phase A.** Elle utilise l'observateur ZAMO et les fonctions trigonométriques de la carte. Les corrections de la phase B n'y sont pas, volontairement, pour ne pas changer l'outil pendant que vous l'utilisez. Elles ajoutent une douzaine d'opérations par événement, et non par pas : *l'effet attendu est faible, il n'est pas mesuré*.

### Points étudiés

| Sujet | Constat |
| --- | --- |
| Itérations par rayon | 33 en moyenne au pas 0,1, 160 au plus. Les plus longs sont au bord de l'ombre |
| Précision | La simple précision suffit jusqu'à 0,998. `highp` obligatoire : `mediump` ne tient pas |
| Fonctions coûteuses | Une division par évaluation. Sinus, cosinus et arc tangente une fois par passage et une fois à la sortie, **en polynômes** : ceux de la carte ne sont pas assez précis |
| Branchements divergents | Les pixels voisins ont presque le même nombre de pas, sauf au bord de l'ombre. Sortie anticipée sous l'orbite de la lumière |
| Tables | Une ligne pour le profil du disque |
| Transferts | Une table de 512 valeurs, au changement de spin seulement |
| Calcul adaptatif | Le pas est déjà constant en angle : c'est la bonne échelle. Suréchantillonner près du bord de l'ombre, dont la courbe exacte est connue |
| Mise en cache | Caméra immobile : les trajets ne changent pas, seul le disque tourne. Garder la carte des passages réduirait le coût d'une vue fixe. Extension |
| Compilation | 6 à 9 ms en rendu logiciel. **Windows passe par Direct3D, qui déroule les boucles : à surveiller**, la page l'affiche |
| Mémoire | Inchangée, à une table près |
| Cartes intégrées | *Non mesuré.* Pas 0,2 et définition réduite : 17 pas par rayon, erreur sous le demi-pixel en 1080p |

### Qualités proposées

| | Basse | Moyenne | Haute | Ultra |
| --- | --- | --- | --- | --- |
| Pas, en radians | 0,2 | 0,15 | 0,1 | 0,07 |
| Erreur de direction, centile 99 | 2,2 × 10⁻⁴ | *entre les deux* | 9 × 10⁻⁵ | *simple précision* |
| Rayons de plus près de l'anneau | 0 | 4 | 7 | 7 |

**Cohérence scientifique.** La qualité ne change que le pas, la définition et le lissage. Jamais le spin, le profil du disque, les décalages ni les valeurs affichées, qui viennent toutes du processeur en double précision. Un test le vérifiera : mêmes mesures à l'écran dans les quatre qualités.

**Une version allégée sans relativité n'est pas proposée.** Une ombre simplement déplacée se trompe de 11 % à spin 0,9 : ce serait changer le sens de l'image sans le dire.

### Écrans ultra-larges

3440 × 1440 représente 2,4 fois les pixels du 1080p. Le mode automatique ajuste déjà la définition entre 0,4 et 1.

---

## Partie 9. Découpage de SINGULARITY II

> Phases A et B terminées. La phase B a reçu une **validation conditionnelle** ; ses corrections (B.1) sont faites : KERR_B1.md. **La phase C n'est pas commencée** : elle attend la validation de la B.1.

```mermaid
flowchart LR
  A[A. FOUNDATIONS<br/>validée] --> B[B. KERR<br/>corrigée, à valider]
  B --> C[C. ACCRETION<br/>E-17]
  B --> D[D. VISUALIZATION<br/>shader]
  C --> D --> E[E. DISCOVERY<br/>interface, Atlas]
```

### B. KERR

| | |
| --- | --- |
| **Livrables** | `physics/units.ts`, `physics/kerr/` (métrique, orbites, observateurs, trajets, ombre), valeurs de référence figées, fiches de modèle et sources au registre |
| **Dépend de** | Validation des conventions et de la méthode |
| **Risques** | Facteur deux entre unités ; dérivation sans pôle non relue |
| **Acceptation** | Tous les tests « Physique » et « Numérique » de VALIDATION.md, à 2, 8, 23 et 60 r_s. Aucune image modifiée |
| **Visible par le visiteur** | Rien |

### C. ACCRETION

| | |
| --- | --- |
| **Livrables** | Profil de Page et Thorne, rendement selon le bord et le spin, table pour le shader, température affichée, formule et textes, comparaisons avant et après |
| **Dépend de** | B |
| **Risques** | L'image actuelle change même à spin nul : liseré interne plus sombre, disque externe plus clair |
| **Acceptation** | Tests du disque ; les huit comparaisons de DISK_PROFILE.md **validées par le fondateur**. E-17 se ferme ici, pas avant |
| **Visible** | Oui, à spin nul |

### D. VISUALIZATION

| | |
| --- | --- |
| **Livrables** | `kerr.frag.glsl`, disque traversé au point exact, bord de l'ombre lissé, repli, préréglages, comparaison du shader à la double précision |
| **Dépend de** | B, C, et **une mesure sur la RTX** |
| **Risques** | Compilation sous Direct3D ; cartes intégrées ; éclat du disque à spin élevé |
| **Acceptation** | Zéro rayon mal classé ; centile 99 sous un demi-pixel ; 19 vues de référence identiques au bit près pour le shader actuel ; 60 images par seconde sur la RTX en 3440 × 1440, mesurées |
| **Visible** | Derrière `#debug` seulement |

**Trois traitements visuels à comparer**, demandés par le fondateur. Mêmes calculs physiques pour les trois, mêmes vues, mêmes spins (0 ; 0,5 ; 0,9 ; 0,998 ; −0,9) :

| Traitement | Principe | Ce qu'il faut dire au visiteur |
| --- | --- | --- |
| 1. Exposition fixe | Celle d'aujourd'hui, quel que soit le spin | Rien de plus. À 0,998, le disque devient presque illisible : c'est le point à étudier |
| 2. Exposition photographique adaptative | Comme un appareil photo : elle suit la lumière reçue, avec une loi écrite et des bornes | L'éclat d'une vue à l'autre ne se compare plus |
| 3. Interprétation artistique AETHER | Une compression des contrastes choisie, propre à AETHER | Choix artistique, réglable, séparé du modèle |

À fournir pour chacun : les images, la courbe appliquée, ce qu'elle fait à un point de référence, et la phrase de l'onglet Modèle. L'intervention artistique vit après le calcul, jamais dedans. **Rien n'est commencé.**

**Contraintes héritées de la phase B** : observateur statique, et non le ZAMO du prototype ; mêmes conventions que `observer.ts` et `rays.ts` ; trigonométrie en polynômes ; si un rayon est arrêté tôt grâce au verdict, le décider par le côté de la barrière et jamais par le signe d'un potentiel presque nul, avec une tolérance refaite pour la simple précision ; pas raccourci près du bord interne à spin élevé ; passage dans le plan cherché *avant* d'arrêter le rayon ; rayon non résolu signalé, jamais peint en noir sans le dire ; toutes les images du disque, et non la première seulement.

### E. DISCOVERY

| | |
| --- | --- |
| **Livrables** | Curseur, repères, comparaison, articles, trois niveaux, deux langues, Open Knowledge |
| **Dépend de** | D |
| **Risques** | Transformer AETHER en calculateur |
| **Acceptation** | 49 scénarios et les nouveaux ; accessibilité ; validation artistique du fondateur |

### Spécifications de l'expérience (phase E, rien n'est développé)

**Le curseur s'appelle « Rotation », pas « spin ».** De « contraire au disque » à « presque maximale », avec le nombre pour qui l'ouvre. À zéro, on est exactement dans l'AETHER d'aujourd'hui. **Pas de choix « Schwarzschild ou Kerr » pour un visiteur** : c'est la même famille, zéro en est un cas. Le nom des modèles vit au niveau Expert et dans l'onglet Modèle.

| Fonction | Forme proposée | Nature à annoncer |
| --- | --- | --- |
| Horizon | Cercle en pointillé, comme aujourd'hui | Lieu géométrique, invisible |
| Ergosphère | Contour en pointillé, plus large au milieu qu'aux pôles, jamais une surface lumineuse | Lieu géométrique, invisible |
| Dernière orbite stable | Le cercle actuel, qui suit la rotation | Lieu, repérable par le bord du disque |
| Entraînement | Une couronne de points au repos, vus d'en haut, que l'espace emporte | Schéma |
| Rendement | « Pour un kilo de matière qui tombe, l'énergie de… », avec les comparaisons existantes | Calculé |

**Comparer.** Trois niveaux de coût, du plus léger au plus lourd :

1. **Basculer** : une touche passe de la rotation choisie à zéro, caméra identique. Un seul rendu. *À faire en premier.*
2. **Deux images fixes** préparées à l'avance, pour les cartes modestes.
3. **Rideau** réglable, caméra commune : chaque moitié de l'écran n'est calculée que par un seul des deux shaders, donc un coût proche d'une image entière, et non de deux.

**Questions du niveau Découverte**, avec l'idée de la réponse, à écrire dans l'Atlas :

| Question | Idée |
| --- | --- |
| Que se passe-t-il quand un trou noir tourne ? | Il entraîne l'espace autour de lui. L'ombre se décale, le disque s'approche |
| Pourquoi l'espace-temps est-il entraîné ? | La rotation de la masse compte autant que la masse. Mesuré autour de la Terre, à toute petite échelle : *source à ouvrir* |
| Pourquoi la matière s'approche-t-elle davantage ? | Portée par l'espace qui tourne, elle garde une orbite stable plus bas |
| Qu'est-ce qu'une orbite stable ? | Une petite poussée ne la fait pas tomber |
| Pourquoi un côté du disque est-il plus lumineux ? | Il vient vers nous |
| Peut-on rester immobile près d'un trou noir en rotation ? | Au-delà d'une limite, non : aucun moteur n'y suffit |

**À ne pas dire** : que l'ergosphère se voit ; qu'un trou noir « aspire » ; que l'image montre un objet réel.

### Extensions : hors de la v0.3.0

| Extension | Difficulté | Proposition |
| --- | --- | --- |
| Étoiles ponctuelles, avec éclat amplifié | Moyenne : faisceaux de rayons, James et al. A.2 | 0.3.x, indépendante de Kerr |
| Retard de la lumière | Faible à moyenne : une variable de plus | 0.3.x |
| Aberration et décalage d'une caméra en mouvement | Moyenne : la mathématique est prête, l'expérience ne l'est pas | Version ultérieure |
| Chute libre jusqu'à l'horizon | Forte : autre observateur, Kerr-Schild | Version ultérieure |
| Étoiles à neutrons, pulsars | Forte : surface, atmosphère, magnétisme. **Un autre objet, pas une option de celui-ci** | Un module à part |

**Décision du fondateur, 22 décembre 2026 : les cinq sont hors de la v0.3.0.** `docs/ROADMAP.md` est à jour.

### Préparation de la phase C, sans développement

1. **Point de départ** : `orbits.ts` donne déjà E, L et Ω, vérifiés par trois voies.
2. **À écrire** : le flux de Page et Thorne (forme fermée et intégrale), le rendement selon le bord, la table du profil, la température affichée.
3. **Références déjà figées** : Luminet 1979 (9,55 et 1,146 × 10⁻⁴), Thorne 1974 (0,00498 ; 0,0570 ; 0,302), les trois écarts d'E-17 calculés trois fois.
4. **Ordre** : les nombres d'abord, l'image ensuite. L'image à spin nul changera : liseré interne plus sombre, disque externe plus clair.
5. **Décidé** : les huit configurations de comparaison sont arrêtées dans DISK_PROFILE.md, à exposition identique, avec une série qui isole le profil thermique.
6. **À remplacer** : le test « moins de 1 % au-delà d'un certain rayon », qui n'est vrai que très loin, par une loi de décroissance.

---

## Partie 10. Les 168 configurations, une par une

> Écrit par `research/kerr/b/matrix.mjs`. Ne pas modifier à la main.

**Conditions.** Shader de diagnostic, simple précision, pas 0,1, rendu logiciel SwiftShader. Observateur statique. 150 rayons par configuration, 25 200 en tout : un tiers dans toutes les directions, un tiers dans le champ de l'application, **un tiers collé au bord de l'ombre**, à une distance de 10⁻⁵ à 10⁻¹ de son rayon. C'est un tirage volontairement sévère : ces centiles ne sont pas ceux d'une image.

**Unités.** Ciel : erreur de direction, en radians. Position : écart relatif, rayon et azimut réunis, pour les passages entre la dernière orbite stable et 60 GM/c². Image : déplacement réel à l'écran, en pixels de 1080p, pour les rayons du champ et du bord. Un maximum vide : aucun rayon concerné.

### Caméra à 2 r_s

| Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 95 | Centile 99 | Maximum | Position sur le disque, médiane | Centile 99 | Maximum | Image, maximum (pixels) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 0° | 0 | 0 | 2,0 × 10⁻⁶ | 1,1 × 10⁻⁴ | 1,6 × 10⁻³ | 1,6 × 10⁻³ | 5,8 × 10⁻⁶ | 2,3 × 10⁻⁴ | 2,3 × 10⁻⁴ | 0,0099 |
| −0,998 | 30° | 0 | 0 | 2,0 × 10⁻⁶ | 7,2 × 10⁻⁴ | 4,3 × 10⁻³ | 4,3 × 10⁻³ | 4,1 × 10⁻⁶ | 3,1 × 10⁻⁵ | 3,1 × 10⁻⁵ | 0,13 |
| −0,998 | 60° | 0 | 0 | 1,8 × 10⁻⁶ | 1,2 × 10⁻³ | 2,7 × 10⁻³ | 2,7 × 10⁻³ | 3,4 × 10⁻⁶ | 1,4 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,067 |
| −0,998 | 75° | 0 | 0 | 1,9 × 10⁻⁶ | 1,3 × 10⁻³ | 4,1 × 10⁻³ | 4,1 × 10⁻³ | 9,3 × 10⁻⁶ | 5,2 × 10⁻⁴ | 5,2 × 10⁻⁴ | 0,0065 |
| −0,998 | 85° | 0 | 0 | 1,5 × 10⁻⁶ | 5,4 × 10⁻⁴ | 1,3 × 10⁻³ | 1,3 × 10⁻³ | 3,3 × 10⁻⁵ | 3,1 × 10⁻⁴ | 3,1 × 10⁻⁴ | 0,012 |
| −0,998 | 89° | 0 | 0 | 1,9 × 10⁻⁶ | 2,2 × 10⁻³ | 4,0 × 10⁻³ | 4,0 × 10⁻³ | 9,8 × 10⁻⁶ | 8,4 × 10⁻⁴ | 8,4 × 10⁻⁴ | 0,032 |
| −0,9 | 0° | 0 | 0 | 2,0 × 10⁻⁶ | 1,4 × 10⁻³ | 4,7 × 10⁻³ | 4,7 × 10⁻³ | 6,9 × 10⁻⁶ | 5,3 × 10⁻⁵ | 5,3 × 10⁻⁵ | 0,017 |
| −0,9 | 30° | 0 | 0 | 1,8 × 10⁻⁶ | 1,2 × 10⁻³ | 4,0 × 10⁻³ | 4,0 × 10⁻³ | 2,9 × 10⁻⁶ | 2,0 × 10⁻⁵ | 2,0 × 10⁻⁵ | 0,017 |
| −0,9 | 60° | 0 | 0 | 1,6 × 10⁻⁶ | 1,1 × 10⁻³ | 4,1 × 10⁻³ | 4,1 × 10⁻³ | 4,2 × 10⁻⁶ | 6,6 × 10⁻⁴ | 6,6 × 10⁻⁴ | 0,014 |
| −0,9 | 75° | 0 | 0 | 1,9 × 10⁻⁶ | 1,0 × 10⁻³ | 1,5 × 10⁻³ | 1,5 × 10⁻³ | 4,0 × 10⁻⁶ | 5,3 × 10⁻⁴ | 5,3 × 10⁻⁴ | 0,047 |
| −0,9 | 85° | 0 | 0 | 1,6 × 10⁻⁶ | 7,3 × 10⁻⁴ | 3,8 × 10⁻³ | 3,8 × 10⁻³ | 1,7 × 10⁻⁶ | 1,0 × 10⁻⁵ | 1,0 × 10⁻⁵ | 0,010 |
| −0,9 | 89° | 0 | 0 | 1,6 × 10⁻⁶ | 2,2 × 10⁻³ | 6,4 × 10⁻³ | 6,4 × 10⁻³ | 4,3 × 10⁻⁶ | 5,1 × 10⁻⁵ | 5,1 × 10⁻⁵ | 0,0051 |
| −0,5 | 0° | 0 | 0 | 1,7 × 10⁻⁶ | 9,8 × 10⁻⁴ | 7,4 × 10⁻³ | 7,4 × 10⁻³ | 2,2 × 10⁻⁶ | 7,5 × 10⁻⁵ | 7,5 × 10⁻⁵ | 0,11 |
| −0,5 | 30° | 0 | 0 | 2,0 × 10⁻⁶ | 9,4 × 10⁻³ | 1,2 × 10⁻² | 1,2 × 10⁻² | 2,7 × 10⁻⁶ | 9,6 × 10⁻⁵ | 9,6 × 10⁻⁵ | 0,018 |
| −0,5 | 60° | 0 | 0 | 1,7 × 10⁻⁶ | 2,9 × 10⁻³ | 1,2 × 10⁻² | 1,2 × 10⁻² | 3,7 × 10⁻⁶ | 2,7 × 10⁻⁴ | 2,7 × 10⁻⁴ | 0,023 |
| −0,5 | 75° | 0 | 0 | 1,6 × 10⁻⁶ | 3,0 × 10⁻³ | 1,2 × 10⁻² | 1,2 × 10⁻² | 1,7 × 10⁻⁶ | 7,6 × 10⁻⁶ | 7,6 × 10⁻⁶ | 0,026 |
| −0,5 | 85° | 0 | 0 | 1,9 × 10⁻⁶ | 3,8 × 10⁻³ | 1,3 × 10⁻² | 1,3 × 10⁻² | 6,0 × 10⁻⁶ | 4,2 × 10⁻⁵ | 4,2 × 10⁻⁵ | 0,0065 |
| −0,5 | 89° | 0 | 0 | 1,6 × 10⁻⁶ | 2,0 × 10⁻³ | 7,7 × 10⁻³ | 7,7 × 10⁻³ | 1,6 × 10⁻⁵ | 8,9 × 10⁻⁴ | 8,9 × 10⁻⁴ | 0,0095 |
| 0 | 0° | 0 | 0 | 1,6 × 10⁻⁶ | 6,8 × 10⁻³ | 1,1 × 10⁻² | 1,1 × 10⁻² | 3,4 × 10⁻⁶ | 1,7 × 10⁻⁴ | 1,7 × 10⁻⁴ | 0,0018 |
| 0 | 30° | 0 | 0 | 1,6 × 10⁻⁶ | 1,8 × 10⁻³ | 6,4 × 10⁻³ | 6,4 × 10⁻³ | 1,9 × 10⁻⁶ | 1,4 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,0017 |
| 0 | 60° | 0 | 0 | 1,8 × 10⁻⁶ | 2,2 × 10⁻³ | 1,3 × 10⁻² | 1,3 × 10⁻² | 4,2 × 10⁻⁶ | 5,8 × 10⁻⁴ | 5,8 × 10⁻⁴ | 0,022 |
| 0 | 75° | 0 | 0 | 1,7 × 10⁻⁶ | 2,7 × 10⁻³ | 3,4 × 10⁻³ | 3,4 × 10⁻³ | 1,8 × 10⁻⁶ | 8,6 × 10⁻⁴ | 8,6 × 10⁻⁴ | 0,095 |
| 0 | 85° | 0 | 0 | 1,8 × 10⁻⁶ | 3,8 × 10⁻³ | 8,1 × 10⁻³ | 8,1 × 10⁻³ | 5,4 × 10⁻⁶ | 1,6 × 10⁻³ | 1,6 × 10⁻³ | 0,024 |
| 0 | 89° | 0 | 0 | 1,7 × 10⁻⁶ | 1,4 × 10⁻³ | 7,5 × 10⁻³ | 7,5 × 10⁻³ | 3,1 × 10⁻⁶ | 1,9 × 10⁻⁴ | 1,9 × 10⁻⁴ | 0,0083 |
| 0,5 | 0° | 0 | 0 | 1,8 × 10⁻⁶ | 1,3 × 10⁻³ | 3,3 × 10⁻³ | 3,3 × 10⁻³ | 5,1 × 10⁻⁶ | 5,7 × 10⁻⁴ | 5,7 × 10⁻⁴ | 0,30 |
| 0,5 | 30° | 0 | 0 | 1,6 × 10⁻⁶ | 1,6 × 10⁻³ | 4,1 × 10⁻³ | 4,1 × 10⁻³ | 2,0 × 10⁻⁶ | 2,9 × 10⁻⁴ | 2,9 × 10⁻⁴ | 0,0039 |
| 0,5 | 60° | 0 | 0 | 2,1 × 10⁻⁶ | 7,9 × 10⁻³ | 9,7 × 10⁻³ | 9,7 × 10⁻³ | 1,4 × 10⁻⁶ | 3,8 × 10⁻⁴ | 3,8 × 10⁻⁴ | 0,0050 |
| 0,5 | 75° | 0 | 0 | 1,5 × 10⁻⁶ | 4,8 × 10⁻⁴ | 1,6 × 10⁻³ | 1,6 × 10⁻³ | 7,8 × 10⁻⁷ | 4,4 × 10⁻⁴ | 4,4 × 10⁻⁴ | 0,0065 |
| 0,5 | 85° | 0 | 0 | 1,8 × 10⁻⁶ | 1,6 × 10⁻³ | 1,8 × 10⁻² | 1,8 × 10⁻² | 2,1 × 10⁻⁶ | 1,5 × 10⁻³ | 1,5 × 10⁻³ | 0,034 |
| 0,5 | 89° | 0 | 0 | 1,7 × 10⁻⁶ | 1,4 × 10⁻³ | 1,2 × 10⁻² | 1,2 × 10⁻² | 1,7 × 10⁻⁶ | 5,6 × 10⁻⁴ | 5,6 × 10⁻⁴ | 0,030 |
| 0,9 | 0° | 0 | 0 | 3,8 × 10⁻⁶ | 1,6 × 10⁻³ | 1,4 × 10⁻² | 1,4 × 10⁻² | 1,4 × 10⁻⁶ | 7,9 × 10⁻⁵ | 2,2 × 10⁻⁴ | 0,16 |
| 0,9 | 30° | 0 | 0 | 1,7 × 10⁻⁶ | 2,3 × 10⁻³ | 1,4 × 10⁻² | 1,4 × 10⁻² | 1,2 × 10⁻⁶ | 1,6 × 10⁻⁴ | 2,3 × 10⁻⁴ | 0,065 |
| 0,9 | 60° | 0 | 0 | 2,1 × 10⁻⁶ | 5,1 × 10⁻³ | 1,6 × 10⁻² | 1,6 × 10⁻² | 9,3 × 10⁻⁷ | 3,0 × 10⁻⁴ | 3,8 × 10⁻⁴ | 0,016 |
| 0,9 | 75° | 0 | 0 | 1,7 × 10⁻⁶ | 9,3 × 10⁻⁴ | 2,1 × 10⁻³ | 2,1 × 10⁻³ | 7,9 × 10⁻⁷ | 1,8 × 10⁻⁴ | 4,6 × 10⁻⁴ | 0,023 |
| 0,9 | 85° | 0 | 0 | 2,0 × 10⁻⁶ | 1,8 × 10⁻³ | 5,7 × 10⁻³ | 5,7 × 10⁻³ | 5,8 × 10⁻⁷ | 6,0 × 10⁻⁴ | 1,3 × 10⁻³ | 0,013 |
| 0,9 | 89° | 0 | 0 | 1,5 × 10⁻⁶ | 1,4 × 10⁻³ | 2,6 × 10⁻³ | 2,6 × 10⁻³ | 6,0 × 10⁻⁷ | 2,3 × 10⁻⁴ | 2,7 × 10⁻⁴ | 0,0099 |
| 0,998 | 0° | 0 | 0 | 2,3 × 10⁻⁶ | 8,5 × 10⁻⁴ | 7,9 × 10⁻³ | 7,9 × 10⁻³ | 1,6 × 10⁻⁶ | 8,1 × 10⁻⁵ | 1,0 × 10⁻⁴ | 0,017 |
| 0,998 | 30° | 0 | 0 | 1,9 × 10⁻⁶ | 4,6 × 10⁻³ | 1,2 × 10⁻² | 1,2 × 10⁻² | 1,5 × 10⁻⁶ | 1,3 × 10⁻⁴ | 1,5 × 10⁻⁴ | 0,023 |
| 0,998 | 60° | 0 | 0 | 1,7 × 10⁻⁶ | 6,2 × 10⁻⁴ | 2,2 × 10⁻³ | 2,2 × 10⁻³ | 1,5 × 10⁻⁶ | 1,4 × 10⁻⁴ | 9,0 × 10⁻⁴ | 0,017 |
| 0,998 | 75° | 0 | 0 | 2,1 × 10⁻⁶ | 2,9 × 10⁻⁴ | 4,5 × 10⁻⁴ | 4,5 × 10⁻⁴ | 1,0 × 10⁻⁶ | 3,0 × 10⁻⁴ | 7,6 × 10⁻⁴ | 0,0095 |
| 0,998 | 85° | 0 | 0 | 1,7 × 10⁻⁶ | 1,2 × 10⁻³ | 2,7 × 10⁻³ | 2,7 × 10⁻³ | 1,1 × 10⁻⁶ | 1,3 × 10⁻⁴ | 1,3 × 10⁻⁴ | 0,063 |
| 0,998 | 89° | 0 | 0 | 1,6 × 10⁻⁶ | 1,7 × 10⁻³ | 6,1 × 10⁻³ | 6,1 × 10⁻³ | 1,3 × 10⁻⁶ | 4,6 × 10⁻⁴ | 4,9 × 10⁻⁴ | 0,0065 |

### Caméra à 8 r_s

| Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 95 | Centile 99 | Maximum | Position sur le disque, médiane | Centile 99 | Maximum | Image, maximum (pixels) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 0° | 0 | 0 | 2,3 × 10⁻⁶ | 1,7 × 10⁻⁴ | 3,6 × 10⁻³ | 4,0 × 10⁻³ | 8,5 × 10⁻⁷ | 1,4 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,0023 |
| −0,998 | 30° | 0 | 0 | 1,3 × 10⁻⁶ | 3,2 × 10⁻⁴ | 9,3 × 10⁻⁴ | 1,9 × 10⁻³ | 8,6 × 10⁻⁷ | 1,7 × 10⁻⁵ | 1,7 × 10⁻⁵ | 0,018 |
| −0,998 | 60° | 0 | 0 | 1,7 × 10⁻⁶ | 6,3 × 10⁻⁴ | 7,1 × 10⁻³ | 7,1 × 10⁻³ | 5,3 × 10⁻⁷ | 1,4 × 10⁻⁵ | 1,4 × 10⁻⁵ | 0,0099 |
| −0,998 | 75° | 0 | 0 | 1,0 × 10⁻⁶ | 7,5 × 10⁻⁵ | 1,7 × 10⁻³ | 1,7 × 10⁻³ | 2,8 × 10⁻⁷ | 7,1 × 10⁻⁶ | 7,1 × 10⁻⁶ | 0,11 |
| −0,998 | 85° | 0 | 0 | 1,7 × 10⁻⁶ | 1,6 × 10⁻⁴ | 3,6 × 10⁻³ | 3,6 × 10⁻³ | 1,4 × 10⁻⁷ | 1,4 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,0054 |
| −0,998 | 89° | 0 | 0 | 1,7 × 10⁻⁶ | 6,1 × 10⁻⁴ | 5,3 × 10⁻³ | 1,1 × 10⁻² | 3,1 × 10⁻⁷ | 1,1 × 10⁻⁵ | 1,1 × 10⁻⁵ | 0,016 |
| −0,9 | 0° | 0 | 0 | 2,4 × 10⁻⁶ | 1,8 × 10⁻³ | 1,1 × 10⁻² | 1,6 × 10⁻² | 1,3 × 10⁻⁶ | 1,3 × 10⁻⁴ | 1,3 × 10⁻⁴ | 0,0017 |
| −0,9 | 30° | 0 | 0 | 2,1 × 10⁻⁶ | 4,6 × 10⁻³ | 1,1 × 10⁻² | 2,0 × 10⁻² | 9,0 × 10⁻⁷ | 6,6 × 10⁻⁶ | 6,6 × 10⁻⁶ | 0,0047 |
| −0,9 | 60° | 0 | 0 | 1,6 × 10⁻⁶ | 4,5 × 10⁻³ | 9,2 × 10⁻³ | 1,5 × 10⁻² | 5,2 × 10⁻⁷ | 4,8 × 10⁻⁵ | 4,8 × 10⁻⁵ | 0,0064 |
| −0,9 | 75° | 0 | 0 | 1,6 × 10⁻⁶ | 1,1 × 10⁻³ | 6,3 × 10⁻³ | 1,7 × 10⁻² | 2,6 × 10⁻⁷ | 4,0 × 10⁻⁴ | 4,0 × 10⁻⁴ | 0,024 |
| −0,9 | 85° | 0 | 0 | 1,6 × 10⁻⁶ | 7,6 × 10⁻⁴ | 7,9 × 10⁻³ | 1,1 × 10⁻² | 1,7 × 10⁻⁷ | 1,0 × 10⁻⁵ | 1,0 × 10⁻⁵ | 0,0051 |
| −0,9 | 89° | 0 | 0 | 1,8 × 10⁻⁶ | 3,1 × 10⁻⁴ | 2,6 × 10⁻³ | 1,5 × 10⁻² | 3,6 × 10⁻⁷ | 2,0 × 10⁻⁵ | 2,0 × 10⁻⁵ | 0,012 |
| −0,5 | 0° | 0 | 0 | 2,1 × 10⁻⁶ | 7,7 × 10⁻⁴ | 5,1 × 10⁻³ | 1,7 × 10⁻² | 9,1 × 10⁻⁷ | 4,6 × 10⁻⁵ | 4,6 × 10⁻⁵ | 0,0013 |
| −0,5 | 30° | 0 | 0 | 2,1 × 10⁻⁶ | 9,4 × 10⁻⁴ | 2,0 × 10⁻³ | 1,4 × 10⁻² | 7,4 × 10⁻⁷ | 1,8 × 10⁻⁴ | 1,8 × 10⁻⁴ | 0,0043 |
| −0,5 | 60° | 0 | 0 | 1,6 × 10⁻⁶ | 4,3 × 10⁻⁴ | 3,0 × 10⁻³ | 1,2 × 10⁻² | 8,7 × 10⁻⁷ | 7,0 × 10⁻⁵ | 7,0 × 10⁻⁵ | 0,0036 |
| −0,5 | 75° | 0 | 0 | 1,8 × 10⁻⁶ | 3,6 × 10⁻³ | 1,8 × 10⁻² | 1,8 × 10⁻² | 2,7 × 10⁻⁷ | 4,3 × 10⁻⁴ | 4,3 × 10⁻⁴ | 0,012 |
| −0,5 | 85° | 0 | 0 | 1,9 × 10⁻⁶ | 1,1 × 10⁻³ | 1,3 × 10⁻² | 1,5 × 10⁻² | 1,3 × 10⁻⁷ | 1,6 × 10⁻⁵ | 1,6 × 10⁻⁵ | 0,0029 |
| −0,5 | 89° | 0 | 0 | 1,6 × 10⁻⁶ | 7,9 × 10⁻⁴ | 1,3 × 10⁻³ | 5,7 × 10⁻³ | 3,8 × 10⁻⁷ | 2,7 × 10⁻⁵ | 2,7 × 10⁻⁵ | 0,0024 |
| 0 | 0° | 0 | 0 | 1,8 × 10⁻⁶ | 1,1 × 10⁻³ | 6,4 × 10⁻³ | 8,4 × 10⁻³ | 5,5 × 10⁻⁷ | 1,4 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,0010 |
| 0 | 30° | 0 | 0 | 1,8 × 10⁻⁶ | 6,4 × 10⁻⁴ | 3,2 × 10⁻³ | 7,7 × 10⁻³ | 3,2 × 10⁻⁷ | 1,3 × 10⁻⁴ | 1,3 × 10⁻⁴ | 0,0013 |
| 0 | 60° | 0 | 0 | 1,7 × 10⁻⁶ | 2,7 × 10⁻³ | 6,3 × 10⁻³ | 9,3 × 10⁻³ | 3,2 × 10⁻⁷ | 8,6 × 10⁻⁵ | 8,6 × 10⁻⁵ | 0,0045 |
| 0 | 75° | 0 | 0 | 1,8 × 10⁻⁶ | 2,0 × 10⁻³ | 3,5 × 10⁻³ | 3,5 × 10⁻³ | 2,9 × 10⁻⁷ | 3,5 × 10⁻⁴ | 3,5 × 10⁻⁴ | 0,0035 |
| 0 | 85° | 0 | 0 | 1,7 × 10⁻⁶ | 2,9 × 10⁻³ | 1,9 × 10⁻² | 2,1 × 10⁻² | 1,6 × 10⁻⁷ | 1,5 × 10⁻⁴ | 1,5 × 10⁻⁴ | 0,0026 |
| 0 | 89° | 0 | 0 | 1,9 × 10⁻⁶ | 1,6 × 10⁻³ | 2,1 × 10⁻³ | 1,2 × 10⁻² | 3,4 × 10⁻⁷ | 6,8 × 10⁻⁶ | 3,0 × 10⁻⁵ | 0,0042 |
| 0,5 | 0° | 0 | 0 | 2,0 × 10⁻⁶ | 4,5 × 10⁻³ | 1,3 × 10⁻² | 1,9 × 10⁻² | 3,9 × 10⁻⁷ | 1,8 × 10⁻⁴ | 1,8 × 10⁻⁴ | 0,0011 |
| 0,5 | 30° | 0 | 0 | 1,9 × 10⁻⁶ | 2,2 × 10⁻³ | 6,6 × 10⁻³ | 6,7 × 10⁻³ | 4,1 × 10⁻⁷ | 1,4 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,0040 |
| 0,5 | 60° | 0 | 0 | 2,0 × 10⁻⁶ | 1,2 × 10⁻³ | 2,3 × 10⁻³ | 4,8 × 10⁻³ | 3,2 × 10⁻⁷ | 1,3 × 10⁻⁵ | 1,3 × 10⁻⁵ | 0,0093 |
| 0,5 | 75° | 0 | 0 | 1,6 × 10⁻⁶ | 3,0 × 10⁻³ | 1,1 × 10⁻² | 2,0 × 10⁻² | 3,0 × 10⁻⁷ | 1,3 × 10⁻⁴ | 1,3 × 10⁻⁴ | 0,0044 |
| 0,5 | 85° | 0 | 0 | 1,7 × 10⁻⁶ | 7,4 × 10⁻⁴ | 2,1 × 10⁻² | 2,1 × 10⁻² | 1,8 × 10⁻⁷ | 2,8 × 10⁻⁴ | 2,8 × 10⁻⁴ | 0,0059 |
| 0,5 | 89° | 0 | 0 | 2,0 × 10⁻⁶ | 2,3 × 10⁻⁴ | 4,6 × 10⁻³ | 7,1 × 10⁻³ | 3,8 × 10⁻⁷ | 2,4 × 10⁻⁵ | 1,6 × 10⁻⁴ | 0,0027 |
| 0,9 | 0° | 0 | 0 | 2,5 × 10⁻⁶ | 1,1 × 10⁻³ | 1,1 × 10⁻² | 1,6 × 10⁻² | 7,2 × 10⁻⁷ | 6,2 × 10⁻⁵ | 6,8 × 10⁻⁵ | 0,0022 |
| 0,9 | 30° | 0 | 0 | 1,8 × 10⁻⁶ | 6,9 × 10⁻⁴ | 8,6 × 10⁻³ | 2,9 × 10⁻² | 6,2 × 10⁻⁷ | 1,8 × 10⁻⁴ | 2,0 × 10⁻⁴ | 0,0032 |
| 0,9 | 60° | 0 | 0 | 1,5 × 10⁻⁶ | 4,6 × 10⁻⁴ | 1,9 × 10⁻³ | 3,2 × 10⁻³ | 8,3 × 10⁻⁷ | 2,7 × 10⁻⁴ | 4,5 × 10⁻⁴ | 0,0035 |
| 0,9 | 75° | 0 | 0 | 1,8 × 10⁻⁶ | 7,9 × 10⁻⁴ | 6,2 × 10⁻³ | 6,2 × 10⁻³ | 8,7 × 10⁻⁷ | 4,4 × 10⁻⁴ | 4,9 × 10⁻⁴ | 0,035 |
| 0,9 | 85° | 0 | 0 | 1,7 × 10⁻⁶ | 1,3 × 10⁻⁴ | 2,4 × 10⁻³ | 2,5 × 10⁻³ | 7,0 × 10⁻⁷ | 2,7 × 10⁻⁴ | 2,9 × 10⁻⁴ | 0,0074 |
| 0,9 | 89° | 0 | 0 | 1,7 × 10⁻⁶ | 4,1 × 10⁻⁴ | 2,3 × 10⁻³ | 4,7 × 10⁻³ | 7,2 × 10⁻⁷ | 4,0 × 10⁻⁴ | 1,1 × 10⁻³ | 0,0037 |
| 0,998 | 0° | 0 | 0 | 2,3 × 10⁻⁶ | 1,3 × 10⁻⁴ | 9,2 × 10⁻⁴ | 3,3 × 10⁻³ | 9,6 × 10⁻⁷ | 3,7 × 10⁻⁵ | 7,6 × 10⁻⁵ | 0,0052 |
| 0,998 | 30° | 0 | 0 | 2,3 × 10⁻⁶ | 4,8 × 10⁻⁵ | 1,5 × 10⁻³ | 5,7 × 10⁻³ | 1,0 × 10⁻⁶ | 5,5 × 10⁻⁵ | 3,8 × 10⁻⁴ | 0,024 |
| 0,998 | 60° | 0 | 0 | 2,0 × 10⁻⁶ | 9,3 × 10⁻⁴ | 7,7 × 10⁻³ | 7,7 × 10⁻³ | 1,0 × 10⁻⁶ | 1,4 × 10⁻⁴ | 2,4 × 10⁻⁴ | 0,062 |
| 0,998 | 75° | 0 | 0 | 2,0 × 10⁻⁶ | 3,4 × 10⁻⁴ | 1,8 × 10⁻³ | 2,9 × 10⁻³ | 1,0 × 10⁻⁶ | 1,5 × 10⁻⁴ | 3,6 × 10⁻⁴ | 0,037 |
| 0,998 | 85° | 0 | 0 | 1,7 × 10⁻⁶ | 2,1 × 10⁻³ | 7,9 × 10⁻³ | 1,1 × 10⁻² | 1,0 × 10⁻⁶ | 2,7 × 10⁻⁴ | 7,6 × 10⁻⁴ | 0,0027 |
| 0,998 | 89° | 0 | 0 | 1,6 × 10⁻⁶ | 4,2 × 10⁻⁴ | 2,7 × 10⁻³ | 4,8 × 10⁻³ | 8,7 × 10⁻⁷ | 1,6 × 10⁻⁴ | 2,7 × 10⁻⁴ | 0,0059 |

### Caméra à 23 r_s

| Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 95 | Centile 99 | Maximum | Position sur le disque, médiane | Centile 99 | Maximum | Image, maximum (pixels) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 0° | 0 | 0 | 1,0 × 10⁻⁶ | 2,9 × 10⁻⁴ | 5,4 × 10⁻³ | 7,1 × 10⁻³ | 3,6 × 10⁻⁷ | 5,0 × 10⁻⁵ | 5,0 × 10⁻⁵ | 0,0031 |
| −0,998 | 30° | 0 | 0 | 9,0 × 10⁻⁷ | 1,9 × 10⁻⁴ | 2,2 × 10⁻³ | 2,0 × 10⁻² | 3,4 × 10⁻⁷ | 1,0 × 10⁻⁴ | 1,0 × 10⁻⁴ | 0,0029 |
| −0,998 | 60° | 0 | 0 | 9,8 × 10⁻⁷ | 1,2 × 10⁻⁴ | 5,7 × 10⁻³ | 1,6 × 10⁻² | 2,6 × 10⁻⁷ | 1,9 × 10⁻⁵ | 1,9 × 10⁻⁵ | 0,0058 |
| −0,998 | 75° | 0 | 0 | 9,0 × 10⁻⁷ | 1,3 × 10⁻³ | 3,7 × 10⁻³ | 5,5 × 10⁻³ | 1,8 × 10⁻⁷ | 1,0 × 10⁻⁴ | 1,0 × 10⁻⁴ | 0,021 |
| −0,998 | 85° | 0 | 0 | 9,9 × 10⁻⁷ | 6,4 × 10⁻⁴ | 1,4 × 10⁻³ | 1,4 × 10⁻³ | 1,6 × 10⁻⁷ | 1,7 × 10⁻⁴ | 1,7 × 10⁻⁴ | 0,012 |
| −0,998 | 89° | 0 | 0 | 1,1 × 10⁻⁶ | 3,0 × 10⁻⁴ | 1,6 × 10⁻³ | 3,9 × 10⁻³ | 2,4 × 10⁻⁷ | 8,9 × 10⁻⁵ | 8,9 × 10⁻⁵ | 0,0016 |
| −0,9 | 0° | 0 | 0 | 1,1 × 10⁻⁶ | 1,4 × 10⁻⁴ | 3,8 × 10⁻³ | 7,3 × 10⁻³ | 3,0 × 10⁻⁷ | 1,8 × 10⁻⁴ | 1,8 × 10⁻⁴ | 0,0029 |
| −0,9 | 30° | 0 | 0 | 9,9 × 10⁻⁷ | 2,8 × 10⁻³ | 8,5 × 10⁻³ | 1,1 × 10⁻² | 4,0 × 10⁻⁷ | 3,6 × 10⁻⁵ | 3,6 × 10⁻⁵ | 0,0052 |
| −0,9 | 60° | 0 | 0 | 9,8 × 10⁻⁷ | 9,1 × 10⁻⁴ | 4,4 × 10⁻³ | 4,6 × 10⁻³ | 2,8 × 10⁻⁷ | 6,8 × 10⁻⁵ | 6,8 × 10⁻⁵ | 0,012 |
| −0,9 | 75° | 0 | 0 | 9,3 × 10⁻⁷ | 7,5 × 10⁻⁵ | 6,8 × 10⁻⁴ | 2,0 × 10⁻² | 2,1 × 10⁻⁷ | 3,8 × 10⁻⁵ | 3,8 × 10⁻⁵ | 0,029 |
| −0,9 | 85° | 0 | 0 | 9,5 × 10⁻⁷ | 3,1 × 10⁻⁴ | 1,3 × 10⁻³ | 1,3 × 10⁻² | 1,1 × 10⁻⁷ | 6,5 × 10⁻⁶ | 6,5 × 10⁻⁶ | 0,0038 |
| −0,9 | 89° | 0 | 0 | 1,1 × 10⁻⁶ | 4,1 × 10⁻⁴ | 2,1 × 10⁻³ | 3,7 × 10⁻³ | 3,4 × 10⁻⁷ | 2,3 × 10⁻⁴ | 2,3 × 10⁻⁴ | 0,012 |
| −0,5 | 0° | 0 | 0 | 8,9 × 10⁻⁷ | 2,8 × 10⁻⁴ | 7,4 × 10⁻³ | 1,1 × 10⁻² | 3,6 × 10⁻⁷ | 2,5 × 10⁻⁵ | 2,5 × 10⁻⁵ | 0,0032 |
| −0,5 | 30° | 0 | 0 | 1,2 × 10⁻⁶ | 1,6 × 10⁻³ | 1,2 × 10⁻² | 1,5 × 10⁻² | 3,8 × 10⁻⁷ | 1,1 × 10⁻⁴ | 1,1 × 10⁻⁴ | 0,0042 |
| −0,5 | 60° | 0 | 0 | 8,4 × 10⁻⁷ | 2,2 × 10⁻³ | 6,5 × 10⁻³ | 7,0 × 10⁻³ | 1,9 × 10⁻⁷ | 1,5 × 10⁻⁴ | 1,5 × 10⁻⁴ | 0,0024 |
| −0,5 | 75° | 0 | 0 | 9,4 × 10⁻⁷ | 1,5 × 10⁻⁴ | 1,2 × 10⁻³ | 2,0 × 10⁻³ | 1,9 × 10⁻⁷ | 9,0 × 10⁻⁵ | 9,0 × 10⁻⁵ | 0,0079 |
| −0,5 | 85° | 0 | 0 | 8,8 × 10⁻⁷ | 8,4 × 10⁻⁴ | 6,3 × 10⁻³ | 8,8 × 10⁻³ | 1,1 × 10⁻⁷ | 5,2 × 10⁻⁵ | 5,2 × 10⁻⁵ | 0,0027 |
| −0,5 | 89° | 0 | 0 | 1,0 × 10⁻⁶ | 4,3 × 10⁻⁴ | 3,0 × 10⁻³ | 6,4 × 10⁻³ | 3,0 × 10⁻⁷ | 1,3 × 10⁻⁴ | 1,3 × 10⁻⁴ | 0,0016 |
| 0 | 0° | 0 | 0 | 1,1 × 10⁻⁶ | 1,5 × 10⁻³ | 3,1 × 10⁻³ | 8,6 × 10⁻³ | 3,4 × 10⁻⁷ | 5,1 × 10⁻⁵ | 5,1 × 10⁻⁵ | 0,0012 |
| 0 | 30° | 0 | 0 | 9,9 × 10⁻⁷ | 1,5 × 10⁻³ | 8,3 × 10⁻³ | 1,0 × 10⁻² | 3,2 × 10⁻⁷ | 1,1 × 10⁻⁴ | 1,1 × 10⁻⁴ | 0,015 |
| 0 | 60° | 0 | 0 | 1,0 × 10⁻⁶ | 1,2 × 10⁻³ | 9,4 × 10⁻³ | 1,5 × 10⁻² | 2,9 × 10⁻⁷ | 3,0 × 10⁻⁴ | 3,0 × 10⁻⁴ | 0,0030 |
| 0 | 75° | 0 | 0 | 1,1 × 10⁻⁶ | 1,9 × 10⁻³ | 4,1 × 10⁻³ | 4,4 × 10⁻³ | 2,1 × 10⁻⁷ | 2,8 × 10⁻⁴ | 2,8 × 10⁻⁴ | 0,0013 |
| 0 | 85° | 0 | 0 | 9,9 × 10⁻⁷ | 7,9 × 10⁻⁴ | 5,9 × 10⁻³ | 1,2 × 10⁻² | 1,5 × 10⁻⁷ | 6,7 × 10⁻⁴ | 6,7 × 10⁻⁴ | 0,0040 |
| 0 | 89° | 0 | 0 | 9,8 × 10⁻⁷ | 6,9 × 10⁻⁴ | 2,4 × 10⁻³ | 3,0 × 10⁻³ | 6,7 × 10⁻⁷ | 2,2 × 10⁻⁴ | 3,1 × 10⁻⁴ | 0,0012 |
| 0,5 | 0° | 0 | 0 | 9,8 × 10⁻⁷ | 7,7 × 10⁻⁴ | 1,6 × 10⁻² | 2,0 × 10⁻² | 3,8 × 10⁻⁷ | 6,4 × 10⁻⁵ | 6,4 × 10⁻⁵ | 0,0012 |
| 0,5 | 30° | 0 | 0 | 1,0 × 10⁻⁶ | 2,2 × 10⁻⁴ | 2,0 × 10⁻³ | 2,3 × 10⁻² | 2,8 × 10⁻⁷ | 5,3 × 10⁻⁴ | 5,3 × 10⁻⁴ | 0,042 |
| 0,5 | 60° | 0 | 0 | 9,6 × 10⁻⁷ | 3,4 × 10⁻³ | 1,0 × 10⁻² | 1,0 × 10⁻² | 2,7 × 10⁻⁷ | 2,2 × 10⁻⁴ | 2,2 × 10⁻⁴ | 0,0020 |
| 0,5 | 75° | 0 | 0 | 1,0 × 10⁻⁶ | 1,1 × 10⁻³ | 3,4 × 10⁻³ | 6,3 × 10⁻³ | 2,4 × 10⁻⁷ | 2,1 × 10⁻⁴ | 2,1 × 10⁻⁴ | 0,055 |
| 0,5 | 85° | 0 | 0 | 9,4 × 10⁻⁷ | 1,1 × 10⁻⁴ | 1,7 × 10⁻³ | 3,8 × 10⁻³ | 2,2 × 10⁻⁷ | 3,0 × 10⁻⁴ | 3,0 × 10⁻⁴ | 0,020 |
| 0,5 | 89° | 0 | 0 | 9,5 × 10⁻⁷ | 1,0 × 10⁻³ | 5,9 × 10⁻³ | 2,1 × 10⁻² | 3,8 × 10⁻⁷ | 5,3 × 10⁻⁴ | 5,3 × 10⁻⁴ | 0,0014 |
| 0,9 | 0° | 0 | 0 | 9,5 × 10⁻⁷ | 1,5 × 10⁻⁴ | 1,2 × 10⁻² | 1,3 × 10⁻² | 4,9 × 10⁻⁷ | 4,5 × 10⁻⁵ | 6,6 × 10⁻⁵ | 0,0027 |
| 0,9 | 30° | 0 | 0 | 9,2 × 10⁻⁷ | 9,0 × 10⁻⁴ | 4,1 × 10⁻³ | 6,7 × 10⁻³ | 4,6 × 10⁻⁷ | 1,0 × 10⁻⁴ | 1,4 × 10⁻⁴ | 0,0077 |
| 0,9 | 60° | 0 | 0 | 1,1 × 10⁻⁶ | 5,2 × 10⁻⁴ | 1,5 × 10⁻² | 2,0 × 10⁻² | 5,2 × 10⁻⁷ | 9,6 × 10⁻⁵ | 1,2 × 10⁻⁴ | 0,014 |
| 0,9 | 75° | 0 | 0 | 1,2 × 10⁻⁶ | 4,4 × 10⁻⁴ | 4,6 × 10⁻³ | 5,3 × 10⁻³ | 6,4 × 10⁻⁷ | 1,1 × 10⁻⁴ | 2,3 × 10⁻⁴ | 0,010 |
| 0,9 | 85° | 0 | 0 | 9,9 × 10⁻⁷ | 4,8 × 10⁻⁴ | 4,6 × 10⁻³ | 1,3 × 10⁻² | 5,4 × 10⁻⁷ | 2,0 × 10⁻⁴ | 3,3 × 10⁻⁴ | 0,0037 |
| 0,9 | 89° | 0 | 0 | 1,0 × 10⁻⁶ | 6,2 × 10⁻⁴ | 2,4 × 10⁻³ | 6,6 × 10⁻³ | 7,7 × 10⁻⁷ | 3,1 × 10⁻⁴ | 3,2 × 10⁻⁴ | 5,2 |
| 0,998 | 0° | 0 | 0 | 9,2 × 10⁻⁷ | 1,1 × 10⁻³ | 4,2 × 10⁻³ | 7,4 × 10⁻³ | 5,6 × 10⁻⁷ | 5,7 × 10⁻⁵ | 6,7 × 10⁻⁵ | 0,0076 |
| 0,998 | 30° | 0 | 0 | 1,1 × 10⁻⁶ | 1,1 × 10⁻⁴ | 2,1 × 10⁻³ | 7,2 × 10⁻³ | 5,9 × 10⁻⁷ | 9,9 × 10⁻⁵ | 1,0 × 10⁻⁴ | 0,012 |
| 0,998 | 60° | 0 | 0 | 1,1 × 10⁻⁶ | 1,9 × 10⁻⁴ | 6,1 × 10⁻⁴ | 1,1 × 10⁻² | 6,7 × 10⁻⁷ | 2,1 × 10⁻⁴ | 2,8 × 10⁻⁴ | 0,036 |
| 0,998 | 75° | 0 | 0 | 9,7 × 10⁻⁷ | 2,3 × 10⁻⁴ | 1,6 × 10⁻³ | 6,4 × 10⁻³ | 7,0 × 10⁻⁷ | 1,7 × 10⁻⁴ | 6,0 × 10⁻⁴ | 0,011 |
| 0,998 | 85° | 0 | 0 | 9,1 × 10⁻⁷ | 2,3 × 10⁻⁴ | 8,9 × 10⁻⁴ | 7,5 × 10⁻³ | 6,3 × 10⁻⁷ | 4,3 × 10⁻⁴ | 6,2 × 10⁻⁴ | 0,041 |
| 0,998 | 89° | 0 | 0 | 8,8 × 10⁻⁷ | 1,8 × 10⁻⁴ | 2,5 × 10⁻³ | 5,7 × 10⁻³ | 8,1 × 10⁻⁷ | 4,0 × 10⁻⁴ | 6,5 × 10⁻⁴ | 0,061 |

### Caméra à 60 r_s

| Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 95 | Centile 99 | Maximum | Position sur le disque, médiane | Centile 99 | Maximum | Image, maximum (pixels) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 0° | 0 | 0 | 4,6 × 10⁻⁷ | 3,0 × 10⁻⁴ | 9,6 × 10⁻⁴ | 3,1 × 10⁻³ | 3,0 × 10⁻⁷ | 1,7 × 10⁻⁴ | 1,7 × 10⁻⁴ | 0,00083 |
| −0,998 | 30° | 0 | 0 | 4,1 × 10⁻⁷ | 7,9 × 10⁻⁵ | 4,8 × 10⁻³ | 5,0 × 10⁻³ | 3,0 × 10⁻⁷ | 7,4 × 10⁻⁵ | 7,4 × 10⁻⁵ | 0,0011 |
| −0,998 | 60° | 0 | 0 | 4,1 × 10⁻⁷ | 2,8 × 10⁻⁴ | 5,9 × 10⁻³ | 6,6 × 10⁻³ | 1,4 × 10⁻⁷ | 3,5 × 10⁻⁵ | 3,5 × 10⁻⁵ | 0,0024 |
| −0,998 | 75° | 0 | 0 | 4,4 × 10⁻⁷ | 3,6 × 10⁻⁴ | 1,2 × 10⁻³ | 1,2 × 10⁻³ | 2,0 × 10⁻⁷ | 3,0 × 10⁻⁶ | 3,0 × 10⁻⁶ | 0,0049 |
| −0,998 | 85° | 0 | 0 | 3,8 × 10⁻⁷ | 6,9 × 10⁻⁵ | 6,5 × 10⁻³ | 1,0 × 10⁻² | 1,8 × 10⁻⁷ | 4,6 × 10⁻⁵ | 4,6 × 10⁻⁵ | 0,0012 |
| −0,998 | 89° | 0 | 0 | 4,7 × 10⁻⁷ | 5,2 × 10⁻⁴ | 4,6 × 10⁻³ | 2,2 × 10⁻² | 1,4 × 10⁻⁶ | 8,4 × 10⁻⁴ | 8,4 × 10⁻⁴ | 0,0058 |
| −0,9 | 0° | 0 | 0 | 4,3 × 10⁻⁷ | 1,8 × 10⁻³ | 7,4 × 10⁻³ | 2,3 × 10⁻² | 2,6 × 10⁻⁷ | 1,1 × 10⁻⁴ | 1,1 × 10⁻⁴ | 0,00079 |
| −0,9 | 30° | 0 | 0 | 4,4 × 10⁻⁷ | 1,0 × 10⁻³ | 3,0 × 10⁻³ | 2,0 × 10⁻² | 3,5 × 10⁻⁷ | 1,5 × 10⁻⁴ | 1,5 × 10⁻⁴ | 0,0025 |
| −0,9 | 60° | 0 | 0 | 3,1 × 10⁻⁷ | 4,7 × 10⁻⁴ | 1,9 × 10⁻³ | 3,3 × 10⁻³ | 2,0 × 10⁻⁷ | 5,1 × 10⁻⁶ | 5,1 × 10⁻⁶ | 0,0022 |
| −0,9 | 75° | 0 | 0 | 4,2 × 10⁻⁷ | 5,5 × 10⁻⁴ | 4,5 × 10⁻³ | 9,1 × 10⁻³ | 2,6 × 10⁻⁷ | 3,6 × 10⁻⁴ | 3,6 × 10⁻⁴ | 0,013 |
| −0,9 | 85° | 0 | 0 | 3,4 × 10⁻⁷ | 1,4 × 10⁻⁴ | 8,2 × 10⁻³ | 1,1 × 10⁻² | 3,8 × 10⁻⁷ | 2,1 × 10⁻⁴ | 2,1 × 10⁻⁴ | 0,0014 |
| −0,9 | 89° | 0 | 0 | 3,6 × 10⁻⁷ | 6,8 × 10⁻⁵ | 1,7 × 10⁻³ | 2,6 × 10⁻³ | 3,0 × 10⁻⁶ | 1,6 × 10⁻⁴ | 1,6 × 10⁻⁴ | 0,0025 |
| −0,5 | 0° | 0 | 0 | 4,7 × 10⁻⁷ | 9,4 × 10⁻⁴ | 3,6 × 10⁻³ | 1,2 × 10⁻² | 2,9 × 10⁻⁷ | 1,6 × 10⁻⁴ | 1,6 × 10⁻⁴ | 0,0025 |
| −0,5 | 30° | 0 | 0 | 3,8 × 10⁻⁷ | 2,7 × 10⁻⁴ | 3,9 × 10⁻³ | 4,0 × 10⁻³ | 2,4 × 10⁻⁷ | 1,0 × 10⁻⁴ | 1,0 × 10⁻⁴ | 0,00090 |
| −0,5 | 60° | 0 | 0 | 4,9 × 10⁻⁷ | 1,2 × 10⁻³ | 6,7 × 10⁻³ | 1,1 × 10⁻² | 1,7 × 10⁻⁷ | 5,1 × 10⁻⁶ | 5,1 × 10⁻⁶ | 0,0055 |
| −0,5 | 75° | 0 | 0 | 4,6 × 10⁻⁷ | 3,7 × 10⁻³ | 1,9 × 10⁻² | 3,0 × 10⁻² | 2,7 × 10⁻⁷ | 2,1 × 10⁻⁵ | 2,1 × 10⁻⁵ | 0,0015 |
| −0,5 | 85° | 0 | 0 | 4,6 × 10⁻⁷ | 8,5 × 10⁻⁴ | 5,7 × 10⁻³ | 1,1 × 10⁻² | 2,7 × 10⁻⁷ | 3,9 × 10⁻⁶ | 3,9 × 10⁻⁶ | 0,00084 |
| −0,5 | 89° | 0 | 0 | 4,4 × 10⁻⁷ | 2,3 × 10⁻³ | 1,3 × 10⁻² | 1,7 × 10⁻² | 3,3 × 10⁻⁶ | 2,6 × 10⁻⁵ | 2,6 × 10⁻⁵ | 0,012 |
| 0 | 0° | 0 | 0 | 4,4 × 10⁻⁷ | 8,3 × 10⁻⁴ | 7,2 × 10⁻³ | 9,4 × 10⁻³ | 2,9 × 10⁻⁷ | 8,3 × 10⁻⁵ | 8,3 × 10⁻⁵ | 0,00088 |
| 0 | 30° | 0 | 0 | 4,1 × 10⁻⁷ | 1,1 × 10⁻³ | 1,6 × 10⁻² | 1,8 × 10⁻² | 4,0 × 10⁻⁷ | 2,5 × 10⁻⁴ | 2,5 × 10⁻⁴ | 0,0011 |
| 0 | 60° | 0 | 0 | 4,2 × 10⁻⁷ | 7,1 × 10⁻⁴ | 1,2 × 10⁻² | 1,5 × 10⁻² | 2,0 × 10⁻⁷ | 1,8 × 10⁻⁴ | 1,8 × 10⁻⁴ | 0,00099 |
| 0 | 75° | 0 | 0 | 4,2 × 10⁻⁷ | 1,8 × 10⁻³ | 9,7 × 10⁻³ | 1,3 × 10⁻² | 1,6 × 10⁻⁷ | 2,0 × 10⁻⁵ | 2,0 × 10⁻⁵ | 0,0049 |
| 0 | 85° | 0 | 0 | 4,8 × 10⁻⁷ | 2,5 × 10⁻⁴ | 3,1 × 10⁻³ | 5,4 × 10⁻³ | 2,9 × 10⁻⁷ | 7,1 × 10⁻⁵ | 7,1 × 10⁻⁵ | 0,0010 |
| 0 | 89° | 0 | 0 | 3,5 × 10⁻⁷ | 1,8 × 10⁻⁴ | 4,5 × 10⁻⁴ | 4,0 × 10⁻³ | 2,9 × 10⁻⁶ | 3,8 × 10⁻⁵ | 3,8 × 10⁻⁵ | 0,00099 |
| 0,5 | 0° | 0 | 0 | 4,2 × 10⁻⁷ | 2,9 × 10⁻⁴ | 3,4 × 10⁻³ | 6,6 × 10⁻³ | 3,2 × 10⁻⁷ | 6,5 × 10⁻⁵ | 6,5 × 10⁻⁵ | 0,00088 |
| 0,5 | 30° | 0 | 0 | 4,0 × 10⁻⁷ | 5,0 × 10⁻³ | 1,3 × 10⁻² | 2,6 × 10⁻² | 2,4 × 10⁻⁷ | 3,7 × 10⁻⁵ | 3,7 × 10⁻⁵ | 0,0013 |
| 0,5 | 60° | 0 | 0 | 4,5 × 10⁻⁷ | 6,1 × 10⁻³ | 1,4 × 10⁻² | 1,5 × 10⁻² | 2,2 × 10⁻⁷ | 5,4 × 10⁻⁵ | 5,4 × 10⁻⁵ | 0,0093 |
| 0,5 | 75° | 0 | 0 | 4,7 × 10⁻⁷ | 1,3 × 10⁻³ | 7,3 × 10⁻³ | 2,6 × 10⁻² | 2,0 × 10⁻⁷ | 2,9 × 10⁻⁵ | 2,9 × 10⁻⁵ | 0,00090 |
| 0,5 | 85° | 0 | 0 | 4,0 × 10⁻⁷ | 6,9 × 10⁻⁴ | 4,4 × 10⁻³ | 4,0 × 10⁻² | 4,1 × 10⁻⁷ | 7,8 × 10⁻⁴ | 7,8 × 10⁻⁴ | 0,0032 |
| 0,5 | 89° | 0 | 0 | 4,4 × 10⁻⁷ | 2,4 × 10⁻⁴ | 4,5 × 10⁻³ | 8,2 × 10⁻³ | 2,4 × 10⁻⁶ | 1,3 × 10⁻⁴ | 1,3 × 10⁻⁴ | 0,0037 |
| 0,9 | 0° | 0 | 0 | 4,0 × 10⁻⁷ | 1,0 × 10⁻³ | 1,4 × 10⁻² | 2,4 × 10⁻² | 4,0 × 10⁻⁷ | 6,5 × 10⁻⁵ | 6,8 × 10⁻⁵ | 0,00070 |
| 0,9 | 30° | 0 | 0 | 4,5 × 10⁻⁷ | 1,8 × 10⁻³ | 1,5 × 10⁻² | 1,9 × 10⁻² | 5,2 × 10⁻⁷ | 9,5 × 10⁻⁵ | 9,9 × 10⁻⁵ | 0,0026 |
| 0,9 | 60° | 0 | 0 | 3,5 × 10⁻⁷ | 3,2 × 10⁻⁴ | 2,2 × 10⁻³ | 1,1 × 10⁻² | 5,3 × 10⁻⁷ | 1,6 × 10⁻⁴ | 1,8 × 10⁻⁴ | 0,0094 |
| 0,9 | 75° | 0 | 0 | 4,3 × 10⁻⁷ | 6,7 × 10⁻⁴ | 3,5 × 10⁻³ | 1,5 × 10⁻² | 5,1 × 10⁻⁷ | 7,4 × 10⁻⁵ | 1,5 × 10⁻⁴ | 0,0030 |
| 0,9 | 85° | 0 | 0 | 3,6 × 10⁻⁷ | 2,6 × 10⁻⁴ | 5,6 × 10⁻³ | 1,6 × 10⁻² | 7,0 × 10⁻⁷ | 1,5 × 10⁻³ | 1,5 × 10⁻³ | 0,0013 |
| 0,9 | 89° | 0 | 0 | 3,8 × 10⁻⁷ | 5,7 × 10⁻⁴ | 1,6 × 10⁻³ | 2,5 × 10⁻³ | 1,6 × 10⁻⁶ | 2,7 × 10⁻⁴ | 2,7 × 10⁻⁴ | 0,016 |
| 0,998 | 0° | 0 | 0 | 3,5 × 10⁻⁷ | 1,2 × 10⁻³ | 8,4 × 10⁻³ | 9,4 × 10⁻³ | 5,4 × 10⁻⁷ | 4,8 × 10⁻⁵ | 5,0 × 10⁻⁵ | 0,00099 |
| 0,998 | 30° | 0 | 0 | 3,9 × 10⁻⁷ | 1,1 × 10⁻⁴ | 3,6 × 10⁻³ | 7,3 × 10⁻³ | 6,0 × 10⁻⁷ | 9,5 × 10⁻⁵ | 2,1 × 10⁻⁴ | 0,0034 |
| 0,998 | 60° | 0 | 0 | 3,8 × 10⁻⁷ | 7,4 × 10⁻⁵ | 1,9 × 10⁻³ | 1,2 × 10⁻² | 6,8 × 10⁻⁷ | 1,7 × 10⁻⁴ | 1,9 × 10⁻⁴ | 0,0073 |
| 0,998 | 75° | 0 | 0 | 3,6 × 10⁻⁷ | 3,2 × 10⁻⁵ | 4,8 × 10⁻³ | 1,3 × 10⁻² | 7,8 × 10⁻⁷ | 1,5 × 10⁻⁴ | 1,7 × 10⁻⁴ | 0,00096 |
| 0,998 | 85° | 0 | 0 | 3,3 × 10⁻⁷ | 2,5 × 10⁻⁴ | 5,2 × 10⁻³ | 7,5 × 10⁻³ | 7,4 × 10⁻⁷ | 3,0 × 10⁻⁴ | 3,6 × 10⁻⁴ | 0,0031 |
| 0,998 | 89° | 0 | 0 | 4,0 × 10⁻⁷ | 1,3 × 10⁻³ | 3,9 × 10⁻³ | 5,8 × 10⁻³ | 1,5 × 10⁻⁶ | 3,3 × 10⁻⁴ | 5,7 × 10⁻⁴ | 0,00092 |

### Cas limites

Plan du disque, autre côté du disque, voisinage de l'axe, spins presque nuls de part et d'autre de zéro.

| Distance | Spin | Inclinaison | Non résolus | Mal classés | Ciel, médiane | Centile 99 | Maximum | Position, centile 99 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 2 r_s | 0,9 | 90° | 0 | 0 | 1,8 × 10⁻⁶ | 3,0 × 10⁻³ | 3,0 × 10⁻³ | 8,8 × 10⁻⁴ |
| 2 r_s | −0,9 | 90° | 0 | 0 | 2,5 × 10⁻⁶ | 7,3 × 10⁻³ | 7,3 × 10⁻³ | 4,6 × 10⁻⁵ |
| 2 r_s | 0,998 | 90° | 0 | 0 | 2,0 × 10⁻⁶ | 7,8 × 10⁻³ | 7,8 × 10⁻³ | 9,8 × 10⁻⁴ |
| 2 r_s | 0,000001 | 60° | 0 | 0 | 1,6 × 10⁻⁶ | 2,1 × 10⁻² | 2,1 × 10⁻² | 2,2 × 10⁻⁴ |
| 2 r_s | −0,000001 | 60° | 0 | 0 | 1,4 × 10⁻⁶ | 8,0 × 10⁻³ | 8,0 × 10⁻³ | 1,2 × 10⁻⁴ |
| 2 r_s | 0,001 | 60° | 0 | 0 | 1,8 × 10⁻⁶ | 7,1 × 10⁻³ | 7,1 × 10⁻³ | 4,9 × 10⁻⁵ |
| 2 r_s | −0,001 | 60° | 0 | 0 | 1,8 × 10⁻⁶ | 6,5 × 10⁻³ | 6,5 × 10⁻³ | 8,0 × 10⁻⁵ |
| 2 r_s | 0,9 | 120° | 0 | 0 | 2,0 × 10⁻⁶ | 5,0 × 10⁻³ | 5,0 × 10⁻³ | 1,5 × 10⁻⁴ |
| 2 r_s | 0,9 | 179° | 0 | 0 | 2,2 × 10⁻⁶ | 1,1 × 10⁻² | 1,1 × 10⁻² | 8,5 × 10⁻⁵ |
| 8 r_s | 0,9 | 90° | 0 | 0 | 1,8 × 10⁻⁶ | 3,9 × 10⁻³ | 3,9 × 10⁻³ | 4,1 × 10⁻⁴ |
| 8 r_s | −0,9 | 90° | 0 | 0 | 1,8 × 10⁻⁶ | 2,1 × 10⁻³ | 3,6 × 10⁻³ | 5,6 × 10⁻⁵ |
| 8 r_s | 0,998 | 90° | 0 | 0 | 1,5 × 10⁻⁶ | 7,8 × 10⁻³ | 7,8 × 10⁻³ | 3,3 × 10⁻⁴ |
| 8 r_s | 0,000001 | 60° | 0 | 0 | 1,6 × 10⁻⁶ | 5,1 × 10⁻³ | 1,3 × 10⁻² | 6,1 × 10⁻⁴ |
| 8 r_s | −0,000001 | 60° | 0 | 0 | 1,6 × 10⁻⁶ | 8,0 × 10⁻³ | 1,4 × 10⁻² | 3,0 × 10⁻⁴ |
| 8 r_s | 0,001 | 60° | 0 | 0 | 2,0 × 10⁻⁶ | 8,6 × 10⁻³ | 1,5 × 10⁻² | 2,5 × 10⁻⁵ |
| 8 r_s | −0,001 | 60° | 0 | 0 | 1,8 × 10⁻⁶ | 4,1 × 10⁻³ | 1,7 × 10⁻² | 3,6 × 10⁻⁴ |
| 8 r_s | 0,9 | 120° | 0 | 0 | 1,6 × 10⁻⁶ | 1,5 × 10⁻² | 1,5 × 10⁻² | 3,6 × 10⁻⁴ |
| 8 r_s | 0,9 | 179° | 0 | 0 | 2,2 × 10⁻⁶ | 3,8 × 10⁻³ | 6,6 × 10⁻³ | 6,2 × 10⁻⁵ |
| 23 r_s | 0,9 | 90° | 0 | 0 | 1,0 × 10⁻⁶ | 3,8 × 10⁻³ | 5,0 × 10⁻³ | 1,1 × 10⁻³ |
| 23 r_s | −0,9 | 90° | 0 | 0 | 1,1 × 10⁻⁶ | 3,2 × 10⁻³ | 5,8 × 10⁻³ | 6,3 × 10⁻⁴ |
| 23 r_s | 0,998 | 90° | 0 | 0 | 1,0 × 10⁻⁶ | 1,3 × 10⁻³ | 3,6 × 10⁻³ | 4,6 × 10⁻⁴ |
| 23 r_s | 0,000001 | 60° | 0 | 0 | 1,0 × 10⁻⁶ | 9,7 × 10⁻³ | 1,0 × 10⁻² | 5,6 × 10⁻⁴ |
| 23 r_s | −0,000001 | 60° | 0 | 0 | 1,0 × 10⁻⁶ | 7,6 × 10⁻³ | 8,2 × 10⁻³ | 1,3 × 10⁻⁴ |
| 23 r_s | 0,001 | 60° | 0 | 0 | 1,1 × 10⁻⁶ | 5,9 × 10⁻³ | 1,1 × 10⁻² | 2,1 × 10⁻⁵ |
| 23 r_s | −0,001 | 60° | 0 | 0 | 9,3 × 10⁻⁷ | 8,6 × 10⁻³ | 1,8 × 10⁻² | 9,8 × 10⁻⁶ |
| 23 r_s | 0,9 | 120° | 0 | 0 | 9,0 × 10⁻⁷ | 2,3 × 10⁻³ | 8,1 × 10⁻³ | 1,2 × 10⁻⁴ |
| 23 r_s | 0,9 | 179° | 0 | 0 | 9,6 × 10⁻⁷ | 4,2 × 10⁻³ | 8,5 × 10⁻³ | 5,0 × 10⁻⁵ |
| 60 r_s | 0,9 | 90° | 0 | 0 | 3,4 × 10⁻⁷ | 9,4 × 10⁻⁴ | 9,0 × 10⁻³ | 3,3 × 10⁻⁴ |
| 60 r_s | −0,9 | 90° | 0 | 0 | 3,7 × 10⁻⁷ | 4,3 × 10⁻⁴ | 1,9 × 10⁻³ | 2,7 × 10⁻⁴ |
| 60 r_s | 0,998 | 90° | 0 | 0 | 3,9 × 10⁻⁷ | 1,6 × 10⁻⁴ | 9,8 × 10⁻³ | 3,4 × 10⁻⁴ |
| 60 r_s | 0,000001 | 60° | 0 | 0 | 4,3 × 10⁻⁷ | 5,0 × 10⁻³ | 5,3 × 10⁻³ | 1,2 × 10⁻⁴ |
| 60 r_s | −0,000001 | 60° | 0 | 0 | 4,3 × 10⁻⁷ | 5,5 × 10⁻³ | 1,4 × 10⁻² | 1,4 × 10⁻⁴ |
| 60 r_s | 0,001 | 60° | 0 | 0 | 4,6 × 10⁻⁷ | 4,8 × 10⁻³ | 1,5 × 10⁻² | 1,2 × 10⁻⁴ |
| 60 r_s | −0,001 | 60° | 0 | 0 | 4,2 × 10⁻⁷ | 6,7 × 10⁻³ | 1,4 × 10⁻² | 1,1 × 10⁻⁵ |
| 60 r_s | 0,9 | 120° | 0 | 0 | 4,2 × 10⁻⁷ | 4,0 × 10⁻³ | 8,2 × 10⁻³ | 7,9 × 10⁻⁵ |
| 60 r_s | 0,9 | 179° | 0 | 0 | 4,2 × 10⁻⁷ | 6,1 × 10⁻³ | 7,8 × 10⁻³ | 1,2 × 10⁻⁴ |

---

## Annexe A. Les trois fiches affichées dans Open Knowledge

Texte français, tel que produit depuis le registre. La version anglaise dit la même chose, ce qu'un test vérifie.

### Orbites autour d’un trou noir en rotation (`kerrOrbits`)

> **En préparation** : écrit et testé, utilisé par rien dans l’application.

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
  - Température et éclat du disque : calculés aujourd’hui sans rotation.
  - Matière sous la dernière orbite stable.
- **Tests**
  - `tests/unit/kerr.test.ts` : has the limits printed by Bardeen et al. (1972)
  - `tests/unit/kerr.test.ts` : follows geodesics: u.u = -1, constant E and L from the metric, and the right period
  - `tests/unit/kerr.test.ts` : releases what Thorne (1974) prints: 0.0572, 0.318 and 0.423
- **Ce que les tests ne disent pas**
  - Aucun test ne porte sur l’image : ce modèle n’y sert pas encore.

### Regarder un trou noir en rotation (`kerrObservers`)

> **En préparation** : écrit et testé, utilisé par rien dans l’application.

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

### Lumière autour d’un trou noir en rotation (`kerrLight`)

> **En préparation** : écrit et testé, utilisé par rien dans l’application.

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
  - Un rayon qui n’est pas suivi jusqu’au bout est déclaré non résolu, jamais capturé.
- **Incertitudes**
  - Dérivation interne : AETHER ne suit pas ces équations telles quelles, mais une forme équivalente, sans difficulté aux pôles. Elle est vérifiée par calcul formel et par deux autres méthodes. Aucun physicien ne l’a relue, et elle n’est pas présentée comme nouvelle.
- **Absent**
  - Retard de la lumière. Lumière que le disque se renvoie.
- **Tests**
  - `tests/unit/kerr-rays.test.ts` : finds the sky, and the place, the azimuth and the order of every crossing
  - `tests/unit/kerr-rays.test.ts` : is made of the light that circles for ever: Perlick & Tsupko (2022), equation 58
  - `tests/unit/kerr-rays.test.ts` : says so, instead of calling them captured
- **Ce que les tests ne disent pas**
  - Les références ont été écrites par le même assistant, avec d’autres équations. Une erreur de compréhension commune reste possible.
  - Aucun test ne porte sur l’image : ce modèle n’y sert pas encore.

---

## Annexe B. Code de l'application

### `src/modules/singularity/physics/units.ts`

```ts
/**
 * Units of the rotating black hole, and the only place where they are converted.
 *
 * Every source on the Kerr metric counts lengths in GM/c^2, called M here. AETHER counts and shows
 * them in Schwarzschild radii, r_s = 2 GM/c^2. The factor two between them is the easiest mistake to
 * make, so each quantity has a type of its own: a length in r_s cannot be given where one in M is
 * expected. TypeScript still lets any two numbers be added, and gives back a plain number: that plain
 * number is then refused wherever a unit is required, until it is named again on purpose.
 */
import { C, GM_SUN } from '@/core/physics/constants';

declare const unit: unique symbol;
type Quantity<U extends string> = number & { readonly [unit]: U };

/** Length in GM/c^2. */
export type LengthM = Quantity<'length M'>;
/** Length in Schwarzschild radii. */
export type LengthRs = Quantity<'length r_s'>;
export type Metres = Quantity<'metres'>;
/** Time in GM/c^3. */
export type TimeM = Quantity<'time M'>;
/** Time in r_s / c. */
export type TimeRs = Quantity<'time r_s'>;
export type Seconds = Quantity<'seconds'>;
/** Angular velocity in c^3 / GM. */
export type RateM = Quantity<'rate 1/M'>;
/** Angular velocity in c / r_s. */
export type RateRs = Quantity<'rate 1/r_s'>;
/** Mass in solar masses. */
export type SolarMasses = Quantity<'solar masses'>;
/** Dimensionless spin J c / (G M^2). Positive when the hole turns the same way as the disk. */
export type Spin = Quantity<'spin'>;

/**
 * Largest spin of the model. Thorne (1974): the light of the disk swallowed by the hole slows its
 * rotation down and holds it near 0.998. A result of a model, not a measurement.
 */
export const MAX_SPIN = 0.998;
/** r_s = 2 GM/c^2, by definition. */
const M_PER_RS = 2;

function finite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new RangeError(`${name} is not a finite number: ${value}`);
  return value;
}
function notNegative(value: number, name: string): number {
  if (finite(value, name) < 0) throw new RangeError(`${name} is negative: ${value}`);
  return value;
}
function positive(value: number, name: string): number {
  if (finite(value, name) <= 0) throw new RangeError(`${name} is not positive: ${value}`);
  return value;
}

// --- Giving a unit to a number. The value is checked, never changed. ---

export const lengthM = (value: number): LengthM => notNegative(value, 'length') as LengthM;
export const lengthRs = (value: number): LengthRs => notNegative(value, 'length') as LengthRs;
export const metres = (value: number): Metres => notNegative(value, 'length') as Metres;
/** Times and rates may be negative: before, or the other way round. */
export const timeM = (value: number): TimeM => finite(value, 'time') as TimeM;
export const timeRs = (value: number): TimeRs => finite(value, 'time') as TimeRs;
export const rateM = (value: number): RateM => finite(value, 'rate') as RateM;
export const solarMasses = (value: number): SolarMasses => positive(value, 'mass') as SolarMasses;

export function spin(value: number): Spin {
  if (Math.abs(finite(value, 'spin')) > MAX_SPIN) throw new RangeError(`spin beyond ${MAX_SPIN}: ${value}`);
  return value as Spin;
}

// --- GM/c^2 and r_s. Doubling is exact in floating point: going back and forth changes nothing. ---

export const rsToM = (value: LengthRs): LengthM => (value * M_PER_RS) as LengthM;
export const mToRs = (value: LengthM): LengthRs => (value / M_PER_RS) as LengthRs;
export const timeRsToM = (value: TimeRs): TimeM => (value * M_PER_RS) as TimeM;
export const timeMToRs = (value: TimeM): TimeRs => (value / M_PER_RS) as TimeRs;
/** A rate is one over a time: the factor goes the other way. */
export const rateMToRs = (value: RateM): RateRs => (value * M_PER_RS) as RateRs;
export const rateRsToM = (value: RateRs): RateM => (value / M_PER_RS) as RateM;

// --- SI. GM is known far better than G and M: G is not used. ---

/** GM/c^2 in metres: 1476.6 m for one solar mass. */
export const gravitationalRadius = (mass: SolarMasses): Metres => ((GM_SUN * mass) / C ** 2) as Metres;
export const mToMetres = (value: LengthM, mass: SolarMasses): Metres => (value * gravitationalRadius(mass)) as Metres;
export const metresToM = (value: Metres, mass: SolarMasses): LengthM => (value / gravitationalRadius(mass)) as LengthM;
/** GM/c^3 in seconds: 4.93 microseconds for one solar mass. */
export const gravitationalTime = (mass: SolarMasses): Seconds => ((GM_SUN * mass) / C ** 3) as Seconds;
export const timeMToSeconds = (value: TimeM, mass: SolarMasses): Seconds => (value * gravitationalTime(mass)) as Seconds;
```

### `src/modules/singularity/physics/kerr/metric.ts`

```ts
/**
 * Geometry of a rotating black hole in Boyer-Lindquist coordinates (t, r, theta, phi).
 *
 * Signature (-+++), G = c = M = 1. The spin carries its sign: positive when the hole turns the same
 * way as the disk, that is towards increasing phi. BPT is Bardeen, Press & Teukolsky 1972.
 * Nothing here is used by the image yet.
 */
import type { LengthM, RateM, Spin } from '../units';

const m = (value: number): LengthM => value as LengthM;

/** Outer event horizon (BPT 2.6). */
export const horizon = (a: Spin): LengthM => m(1 + Math.sqrt(1 - a * a));

/** Outer boundary of the ergosphere: nothing stays at rest below it (BPT 2.7). */
export const staticLimit = (a: Spin, cosTheta: number): LengthM => m(1 + Math.sqrt(1 - (a * cosTheta) ** 2));

export const inErgosphere = (r: LengthM, cosTheta: number, a: Spin): boolean => r > horizon(a) && r < staticLimit(a, cosTheta);

export interface MetricFunctions {
  /** r^2 + a^2 cos^2 theta */
  sigma: number;
  /** r^2 - 2 r + a^2, zero at the horizon */
  delta: number;
  /** (r^2 + a^2)^2 - a^2 delta sin^2 theta */
  bigA: number;
  /** Angular velocity at which space is dragged. */
  omega: RateM;
}

/** BPT 2.3 and 2.5. */
export function metricFunctions(r: LengthM, cosTheta: number, a: Spin): MetricFunctions {
  const a2 = a * a;
  const sigma = r * r + a2 * cosTheta * cosTheta;
  const delta = r * r - 2 * r + a2;
  const bigA = (r * r + a2) ** 2 - a2 * delta * (1 - cosTheta * cosTheta);
  return { sigma, delta, bigA, omega: ((2 * a * r) / bigA) as RateM };
}

type Row4 = readonly [number, number, number, number];
export type Matrix4 = readonly [Row4, Row4, Row4, Row4];

/** g_mu_nu, order t, r, theta, phi (BPT 2.1). */
export function covariantMetric(r: LengthM, cosTheta: number, a: Spin): Matrix4 {
  const { sigma, delta } = metricFunctions(r, cosTheta, a);
  const s2 = 1 - cosTheta * cosTheta;
  const cross = (-2 * a * r * s2) / sigma;
  return [
    [-(1 - (2 * r) / sigma), 0, 0, cross],
    [0, sigma / delta, 0, 0],
    [0, 0, sigma, 0],
    [cross, 0, 0, (r * r + a * a + (2 * a * a * r * s2) / sigma) * s2],
  ];
}

/** g^mu^nu, written from BPT 2.2 and not from an inversion, so that the two check each other. */
export function contravariantMetric(r: LengthM, cosTheta: number, a: Spin): Matrix4 {
  const { sigma, delta, bigA } = metricFunctions(r, cosTheta, a);
  const s2 = 1 - cosTheta * cosTheta;
  const cross = (-2 * a * r) / (sigma * delta);
  return [
    [-bigA / (sigma * delta), 0, 0, cross],
    [0, delta / sigma, 0, 0],
    [0, 0, 1 / sigma, 0],
    [cross, 0, 0, (delta - a * a * s2) / (sigma * delta * s2)],
  ];
}

/** Length measured with rulers along the radius, in the plane of the disk: dl = r dr / sqrt(delta). */
export function properRadialDistance(from: LengthM, to: LengthM, a: Spin): LengthM {
  if (from < horizon(a) || to < from) throw new RangeError('needs horizon <= from <= to');
  // Primitive of r / sqrt((r - 1)^2 - d^2), with d^2 = 1 - a^2.
  const d2 = 1 - a * a;
  const primitive = (r: number): number => {
    const root = Math.sqrt(Math.max(0, (r - 1) ** 2 - d2));
    return root + Math.log(r - 1 + root);
  };
  return m(primitive(to) - primitive(from));
}
```

### `src/modules/singularity/physics/kerr/orbits.ts`

```ts
/**
 * Circular orbits in the plane of the disk, and the light they send. G = c = M = 1.
 *
 * Bardeen, Press & Teukolsky 1972 write two signs, for direct and retrograde orbits, with a >= 0. Here
 * the gas always turns towards increasing phi and the spin carries the sign: it is the same formula.
 */
import type { LengthM, RateM, Spin } from '../units';

const m = (value: number): LengthM => value as LengthM;

/** Innermost circular orbit of light for gas-like motion (BPT 2.18): 3 M without rotation. */
export const photonOrbit = (a: Spin): LengthM => m(2 * (1 + Math.cos((2 / 3) * Math.acos(-1 * a))));

/** Both circular orbits of light in the plane, the nearest first: bounds of the photon region. */
export function photonOrbits(a: Spin): readonly [inner: LengthM, outer: LengthM] {
  const size = Math.abs(a) as Spin;
  return [photonOrbit(size), photonOrbit((-1 * size) as Spin)];
}

/** Last stable circular orbit (BPT 2.21): 6 M without rotation. */
export function lastStableOrbit(a: Spin): LengthM {
  const z1 = 1 + Math.cbrt(1 - a * a) * (Math.cbrt(1 + a) + Math.cbrt(1 - a));
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  return m(3 + z2 - Math.sign(a) * Math.sqrt((3 - z1) * (3 + z1 + 2 * z2)));
}

/** r^(3/2) - 3 r^(1/2) + 2 a: positive where circular orbits exist (BPT 2.17). */
function room(r: LengthM, a: Spin): number {
  const value = r ** 1.5 - 3 * Math.sqrt(r) + 2 * a;
  if (!(value > 0)) throw new RangeError(`no circular orbit at r = ${r} M for a spin of ${a}`);
  return value;
}

/** Energy of a unit mass on a circular orbit, rest mass included (BPT 2.12). */
export const orbitalEnergy = (r: LengthM, a: Spin): number => (r ** 1.5 - 2 * Math.sqrt(r) + a) / (r ** 0.75 * Math.sqrt(room(r, a)));

/** Angular momentum of a unit mass on a circular orbit (BPT 2.13). */
export const orbitalMomentum = (r: LengthM, a: Spin): number => (r * r - 2 * a * Math.sqrt(r) + a * a) / (r ** 0.75 * Math.sqrt(room(r, a)));

/** Angular velocity seen from far away (BPT 2.16). */
export const orbitalRate = (r: LengthM, a: Spin): RateM => (1 / (r ** 1.5 + a)) as RateM;

/** dt / d(proper time) of the gas. */
export const gasClock = (r: LengthM, a: Spin): number => (r ** 1.5 + a) / (r ** 0.75 * Math.sqrt(room(r, a)));

/**
 * Received over emitted frequency, for gas on a circular orbit (Cunningham 1975, A7 to A9).
 * @param lambda angular momentum over energy of the photon
 * @param localEnergy energy measured by the observer for a photon of unit energy at infinity
 */
export const frequencyRatio = (r: LengthM, a: Spin, lambda: number, localEnergy: number): number =>
  localEnergy / (gasClock(r, a) * (1 - orbitalRate(r, a) * lambda));

/**
 * Share of the rest mass released by gas brought slowly to a circular orbit: 1 - E. It is a binding
 * energy. Four other things must not be mistaken for it, and none is computed here: the efficiency
 * once the hole has swallowed part of the light, the power each ring emits in its own frame, the power
 * received far away, and the brightness chosen for the screen.
 */
export const bindingEfficiency = (inner: LengthM, a: Spin): number => 1 - orbitalEnergy(inner, a);
```

### `src/modules/singularity/physics/kerr/observer.ts`

```ts
/**
 * Who looks, and what light they receive. G = c = M = 1.
 *
 * Two observers are kept apart. `static`: at rest with respect to the distant stars, as the camera of
 * AETHER; it cannot exist inside the ergosphere, and asking for one there is an error, never a value.
 * `zamo`: zero angular momentum, carried around by the hole; it exists down to the horizon and is the
 * frame in which every formula is simplest (BPT 3.2). The static one is reached from it by a Lorentz
 * boost along phi. The static observer is the one of the image; the other stays as a reference.
 *
 * A third one, `principal`, turns at a / (r^2 + a^2). It is not offered to the camera: it is the frame in which
 * the shadow is simplest, and serves to find its edge.
 *
 * SIGNS. A photon is described by its own momentum p, which points to the future: it ARRIVES at the
 * camera. The line of sight points the other way. Rays are followed backwards in time, so the
 * derivatives kept in `Photon` already are those of the backward motion.
 */
import { lengthRs, rsToM, type LengthM, type Spin } from '../units';
import { horizon, metricFunctions, staticLimit, type Matrix4 } from './metric';

export type Vec3 = readonly [number, number, number];
export type Frame = 'static' | 'zamo' | 'principal';

/** Below this height over the plane of the disk, cos(theta) is taken for zero: cos(pi/2) is not, in floating point. */
const IN_PLANE = 1e-12;
/** Room kept above the static limit: the boost grows without bound there. */
const STATIC_MARGIN = 1.05;

export interface Place {
  r: LengthM;
  cosTheta: number;
  sinTheta: number;
  phi: number;
}

export function place(r: LengthM, theta: number, phi = 0): Place {
  if (!Number.isFinite(theta) || !Number.isFinite(phi) || theta < 0 || theta > Math.PI) throw new RangeError('needs 0 <= theta <= pi');
  const cos = Math.cos(theta);
  return { r, cosTheta: Math.abs(cos) < IN_PLANE ? 0 : cos, sinTheta: Math.sin(theta), phi };
}

/**
 * Axes of the scene (y is the axis of the disk) to axes of the hole (z is). A cyclic permutation: the
 * orientation is kept, and phi is the azimuth of the camera.
 */
export const toHoleAxes = ([x, y, z]: Vec3): Vec3 => [z, x, y];
export const toSceneAxes = ([x, y, z]: Vec3): Vec3 => [y, z, x];

/** Where the camera of the scene is; its coordinates are in Schwarzschild radii. */
export function placeInScene(position: Vec3): Place {
  const [x, y, z] = toHoleAxes(position);
  const distance = Math.hypot(x, y, z);
  return place(rsToM(lengthRs(distance)), Math.acos(Math.max(-1, Math.min(1, z / distance))), Math.atan2(y, x));
}

export class ImpossibleObserver extends RangeError {}

export interface Observer extends Place {
  frame: Frame;
  spin: Spin;
  /** Velocity along phi with respect to the zero-angular-momentum observer, in units of c. */
  beta: number;
}

export const canStandStill = (at: Place, a: Spin): boolean => at.r >= STATIC_MARGIN * staticLimit(a, at.cosTheta);

export function observe(frame: Frame, at: Place, a: Spin): Observer {
  if (frame === 'principal') return principalObserver(at, a);
  if (!(at.r > horizon(a))) throw new ImpossibleObserver(`no observer at r = ${at.r} M: the horizon is at ${horizon(a)} M`);
  if (frame === 'zamo') return { ...at, frame, spin: a, beta: 0 };
  if (!canStandStill(at, a)) throw new ImpossibleObserver(`nothing stands still at r = ${at.r} M: the static limit is at ${staticLimit(a, at.cosTheta)} M`);
  const { sigma, delta, bigA, omega } = metricFunctions(at.r, at.cosTheta, a);
  return { ...at, frame, spin: a, beta: (-1 * omega * at.sinTheta * bigA) / (sigma * Math.sqrt(delta)) };
}

/**
 * Orthonormal frame of the observer: rows are e_t, e_r, e_theta, e_phi, columns their components on
 * (t, r, theta, phi).
 *
 * This TABLE is singular on the axis, because the coordinate phi is: its last column divides by sin(theta).
 * Nothing physical happens there. Observers stand on the axis and light crosses it like any other place;
 * `photonFrom` and `rays.ts` use forms that never divide by sin(theta), so neither needs this table.
 */
export function tetrad(o: Observer): Matrix4 {
  const { sigma, delta, bigA, omega } = metricFunctions(o.r, o.cosTheta, o.spin);
  const clock = Math.sqrt(bigA / (sigma * delta));
  const round = Math.sqrt(sigma / bigA) / o.sinTheta;
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  // Zero-angular-momentum frame, BPT 3.2, then boost.
  const mix = (t: number, p: number): readonly [number, number, number, number] => [t * clock, 0, 0, t * omega * clock + p * round];
  return [mix(g, g * o.beta), [0, Math.sqrt(delta / sigma), 0, 0], [0, 0, 1 / Math.sqrt(sigma), 0], mix(g * o.beta, g)];
}

/**
 * The principal observer (Carter's frame) at the same place: angular velocity a / (r^2 + a^2). The two
 * principal rays, which neither turn back nor spiral, are straight ahead and straight behind it.
 */
export function principalObserver(at: Place, a: Spin): Observer {
  const { delta } = metricFunctions(at.r, at.cosTheta, a);
  if (!(at.r > horizon(a))) throw new ImpossibleObserver(`no observer at r = ${at.r} M: the horizon is at ${horizon(a)} M`);
  const { r, cosTheta, sinTheta, phi } = at;
  return { r, cosTheta, sinTheta, phi, frame: 'principal', spin: a, beta: (a * sinTheta * Math.sqrt(delta)) / (r * r + a * a) };
}

/** Line of sight in the frame of the observer. Need not be a unit vector. */
export interface Look {
  /** Towards increasing phi. */
  right: number;
  /** Towards decreasing theta: the upper pole. */
  up: number;
  /** Towards the hole. */
  forward: number;
}

/** A photon that reaches the observer, ready to be followed backwards. Energy at infinity is one. */
export interface Photon {
  /** Angular momentum along the axis, over energy. */
  lambda: number;
  /** Carter constant over energy squared. */
  eta: number;
  /** Energy measured by the observer. */
  localEnergy: number;
  /** 1 / r and its backward derivative in Mino time. */
  w: number;
  dw: number;
  /** Direction from the centre, on the unit sphere, and its backward derivative without dragging. */
  n: Vec3;
  dn: Vec3;
}

/** Momentum of a photon received with a local energy of one, along regular components. */
function received(o: Observer, look: Look): { pr: number; pTheta: number; along: number; atInfinity: number; sigma: number; delta: number } {
  const size = Math.hypot(look.right, look.up, look.forward);
  if (!Number.isFinite(size) || size === 0) throw new RangeError('the line of sight has no direction');
  const { sigma, delta, bigA, omega } = metricFunctions(o.r, o.cosTheta, o.spin);
  // Momentum in the frame of the observer, for a local energy of one: opposite to the line of sight.
  const pr = look.forward / size;
  const pTheta = look.up / size;
  const pPhi = -look.right / size;
  // To the zero-angular-momentum frame.
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  const energy = g * (1 + o.beta * pPhi);
  const along = Math.sqrt(bigA / sigma) * g * (pPhi + o.beta); // p_phi / sin(theta), regular on the axis
  const atInfinity = Math.sqrt((sigma * delta) / bigA) * energy + omega * o.sinTheta * along;
  return { pr, pTheta, along, atInfinity, sigma, delta };
}

/**
 * Energy far away of a photon received with a local energy of one. Zero or negative only below the static
 * limit: such light cannot have come from the sky, nor `photonFrom` describe it.
 */
export const energyFarAway = (o: Observer, look: Look): number => received(o, look).atInfinity;

export function photonFrom(o: Observer, look: Look): Photon {
  const { pr, pTheta, along, atInfinity, sigma, delta } = received(o, look);
  if (!(atInfinity > 0)) throw new ImpossibleObserver('this photon has no positive energy far away: it cannot come from the sky or the disk');
  const vPhi = along / atInfinity;
  const vTheta = (Math.sqrt(sigma) * pTheta) / atInfinity;
  const { cosTheta: c, sinTheta: s } = o;
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  return {
    lambda: s * vPhi,
    eta: vTheta * vTheta + c * c * (vPhi * vPhi - o.spin * o.spin),
    localEnergy: 1 / atInfinity,
    w: 1 / o.r,
    dw: (Math.sqrt(sigma * delta) * pr) / atInfinity / (o.r * o.r),
    n: [s * cp, s * sp, c],
    dn: [-(vTheta * c * cp - vPhi * sp), -(vTheta * c * sp + vPhi * cp), vTheta * s],
  };
}

/** The line of sight along which a photon is received: undoes `photonFrom`. */
export function lookOf(o: Observer, photon: Photon): Look {
  const { sigma, delta, bigA, omega } = metricFunctions(o.r, o.cosTheta, o.spin);
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  const [x, y, z] = photon.dn;
  const vTheta = -(x * o.cosTheta * cp + y * o.cosTheta * sp - z * o.sinTheta);
  const vPhi = x * sp - y * cp;
  const energy = Math.sqrt(bigA / (sigma * delta)) * (1 - omega * photon.lambda);
  const pPhi = Math.sqrt(sigma / bigA) * vPhi;
  const g = 1 / Math.sqrt(1 - o.beta * o.beta);
  const local = g * (energy - o.beta * pPhi);
  return {
    right: (-g * (pPhi - o.beta * energy)) / local,
    up: vTheta / Math.sqrt(sigma) / local,
    forward: (photon.dw * o.r * o.r) / Math.sqrt(sigma * delta) / local,
  };
}

/** Line of sight given in the axes of the scene, for an observer placed with `placeInScene`. */
export function lookInScene(o: Observer, direction: Vec3): Look {
  const d = toHoleAxes(direction);
  const cp = Math.cos(o.phi);
  const sp = Math.sin(o.phi);
  const { cosTheta: c, sinTheta: s } = o;
  return {
    right: -d[0] * sp + d[1] * cp,
    up: -(d[0] * c * cp + d[1] * c * sp - d[2] * s),
    forward: -(d[0] * s * cp + d[1] * s * sp + d[2] * c),
  };
}
```

### `src/modules/singularity/physics/kerr/rays.ts`

```ts
/**
 * Follows a photon backwards around a rotating black hole. CPU twin of the shader to come: once that
 * shader exists, changing one means changing the other. G = c = M = 1.
 *
 * FORM. With w = 1/r, Mino time tau and u = cos(theta), the separated equations of Carter (BPT 2.9 and
 * 2.10) become, for the direction n on the unit sphere and the dragging angle chi:
 *
 *   w''  = w [ a^2 - lambda^2 - eta + 3 ((lambda - a)^2 + eta) w - 2 a^2 eta w^2 ]
 *   n''  = a^2 u z - (eta + lambda^2 + 2 a^2 u^2) n
 *   chi' = + a w (2 - a lambda w) / (1 - 2 w + a^2 w^2)   along the photon, towards the future
 *   chi' = - a w (2 - a lambda w) / (1 - 2 w + a^2 w^2)   as computed here, backwards from the camera
 *   phi  = angle of n + chi
 *
 * The first two do not depend on the sense, being of the second order: going backwards only reverses the
 * first derivatives given by `observer.ts`. chi is of the first order, so its sign is reversed here. lambda
 * and eta are always those of the photon itself.
 *
 * An internal derivation, checked in research/kerr/symbolic.py: not a published result, and not
 * claimed to be new. What it does and does not do:
 * - Rays still turn back, in r and in theta. The second order carries them through without any sign to flip.
 * - Nothing diverges on the axis. At the horizon chi still does: phi itself has no limit there, in
 *   these coordinates. Rays are stopped before, and no stage of a step looks beyond that stop.
 * - Near a critical orbit (double root of the radial potential) every error grows exponentially with
 *   the number of turns. No step size cures that.
 *
 * EVENTS. A step can hold several: crossings of the plane, arrival at infinity, fall. They are located
 * on the same cubics, sorted, and a crossing counts if it comes before the end of the ray, or with it.
 *
 * BOUNDARIES. A ray lives between two spheres, `stop` and `until`, both included. Starting on one of them:
 * if it goes out, it ends there, after no step; if it comes in, it is followed, and ends when it returns.
 * Without radial speed, the acceleration tells. Starting outside is a mistake of the caller, and an error:
 * the question has no answer, and running out of steps would hide it.
 */
import type { LengthM, Spin } from '../units';
import { horizon } from './metric';
import type { Photon, Vec3 } from './observer';

export type Fate = 'escaped' | 'captured' | 'unresolved';

export interface Crossing {
  r: LengthM;
  /** Azimuth in (-pi, pi]. */
  phi: number;
  /** Mino time spent since the camera: sorts the crossings. */
  mino: number;
  /** Whether the ray, followed backwards, goes from above the disk to below. */
  downwards: boolean;
}

export interface Ray {
  /** `unresolved` is neither of the others: the ray was not followed to its end, and nothing is known. */
  fate: Fate;
  why: 'budget' | 'not finite' | null;
  /** Direction of the sky the light comes from, or where the ray met the sphere `until`. */
  sky: Vec3 | null;
  /** Every crossing of the plane of the disk, in order. The first is the direct image, the next ones the others. */
  crossings: readonly Crossing[];
  /** The ray lies in the plane of the disk: it never crosses it. */
  coplanar: boolean;
  steps: number;
}

export interface TraceOptions {
  /** Step, close to an angle in radians. */
  step: number;
  maxSteps: number;
  /** Radius where a leaving ray is stopped; infinity by default. The ray must start inside, or on it. */
  until?: LengthM;
  /** Radius where a falling ray is stopped; just above the horizon by default. The ray must start outside, or on it. */
  stop?: LengthM;
}

/** Fraction of the horizon radius kept as a margin. */
const HORIZON_MARGIN = 1e-3;

type Axis = 0 | 1 | 2;
const AXES: readonly Axis[] = [0, 1, 2];

/** Value at the fraction f of a step, from both ends and their derivatives times the step. */
export function cubic(p0: number, p1: number, d0: number, d1: number, f: number): number {
  const g = 1 - f;
  return p0 * g * g * (1 + 2 * f) + p1 * f * f * (3 - 2 * f) + f * g * (d0 * g - d1 * f);
}

/**
 * Sign changes of that cubic for 0 < f <= 1, in order. A value of zero at f = 0 belongs to the step
 * before, one at f = 1 to this one; touching zero without changing sign is not a crossing.
 */
export function signChanges(p0: number, p1: number, d0: number, d1: number): number[] {
  const at = (f: number): number => cubic(p0, p1, d0, d1, f);
  // p' = 3 A f^2 + 2 B f + d0
  const A = 2 * (p0 - p1) + d0 + d1;
  const B = 3 * (p1 - p0) - 2 * d0 - d1;
  const disc = B * B - 3 * A * d0;
  const bends: number[] = [];
  if (disc > 0) {
    // Written without cancellation; also right when A vanishes.
    const q = -(B + (B < 0 ? -1 : 1) * Math.sqrt(disc));
    for (const f of [q / (3 * A), d0 / q]) if (f > 0 && f < 1) bends.push(f);
    bends.sort((x, y) => x - y);
  }
  const found: number[] = [];
  let from = 0;
  let before = p0 === 0 ? Math.sign(d0) : Math.sign(p0);
  for (const to of [...bends, 1]) {
    const end = to === 1 ? p1 : at(to);
    // A zero reached exactly at the end of the step counts if the curve is going through.
    const after = end !== 0 ? Math.sign(end) : to === 1 ? Math.sign(d1) : before;
    if (after !== 0 && before !== 0 && after !== before) {
      let lo = from;
      let hi = to;
      for (let i = 0; i < 60 && hi - lo > 1e-16; i++) {
        const mid = 0.5 * (lo + hi);
        if (Math.sign(at(mid)) === before) lo = mid;
        else hi = mid;
      }
      const f = end === 0 && to === 1 ? 1 : 0.5 * (lo + hi);
      if (f > 0) found.push(f);
    }
    if (after !== 0) before = after;
    from = to;
  }
  return found;
}

interface State {
  w: number;
  dw: number;
  n: Vec3;
  dn: Vec3;
  chi: number;
}

const add = (p: Vec3, q: Vec3, k: number): Vec3 => [p[0] + k * q[0], p[1] + k * q[1], p[2] + k * q[2]];

function turned(n: Vec3, chi: number): Vec3 {
  const c = Math.cos(chi);
  const s = Math.sin(chi);
  const size = Math.hypot(...n);
  return [(c * n[0] - s * n[1]) / size, (s * n[0] + c * n[1]) / size, n[2] / size];
}

export function trace(photon: Photon, a: Spin, options: TraceOptions): Ray {
  const { step, maxSteps } = options;
  if (!(step > 0) || !Number.isInteger(maxSteps) || maxSteps < 1) throw new RangeError('needs a positive step and at least one step');
  const { lambda, eta } = photon;
  const a2 = a * a;
  const K = eta + lambda * lambda;
  const c1 = a2 - K;
  const c2 = 3 * ((lambda - a) ** 2 + eta);
  const c3 = 2 * a2 * eta;
  const h = step / Math.sqrt(Math.max(K, 0) + a2 + 1);
  const wOut = options.until === undefined ? 0 : 1 / options.until;
  const wIn = 1 / (options.stop ?? horizon(a) * (1 + HORIZON_MARGIN));
  if (!(wIn > wOut) || !(wIn < 1 / horizon(a))) throw new RangeError('needs horizon < stop < until');
  const coplanar = photon.n[2] === 0 && photon.dn[2] === 0;

  const fall = (w: number): number => w * (c1 + w * (c2 - c3 * w));
  const pull = (n: Vec3): Vec3 => {
    const k = K + 2 * a2 * n[2] * n[2];
    return [-k * n[0], -k * n[1], a2 * n[2] - k * n[2]];
  };
  // Backwards in time, hence the sign.
  const drag = (w: number): number => (-1 * a * w * (2 - a * lambda * w)) / (1 - w * (2 - a2 * w));

  const ray = (fate: Fate, steps: number, sky: Vec3 | null = null, why: Ray['why'] = null): Ray => ({ fate, why, sky, crossings, coplanar, steps });
  const crossings: Crossing[] = [];
  let y: State = { w: photon.w, dw: photon.dw, n: photon.n, dn: photon.dn, chi: 0 };
  if (![y.w, y.dw, ...y.n, ...y.dn, lambda, eta, h].every(Number.isFinite)) return ray('unresolved', 0, null, 'not finite');
  if (y.w < wOut || y.w > wIn) throw new RangeError(`the ray starts at r = ${1 / y.w} M, outside the space between ${1 / wIn} and ${1 / wOut} M`);
  if (y.w === wOut || y.w === wIn) {
    const heading = y.dw || fall(y.w);
    if (y.w === wOut && heading < 0) return ray('escaped', 0, turned(y.n, 0));
    if (y.w === wIn && heading > 0) return ray('captured', 0);
  }

  for (let i = 1; i <= maxSteps; i++) {
    const w1 = y.dw;
    const v1 = fall(y.w);
    const m1 = pull(y.n);
    const w2 = y.dw + 0.5 * h * v1;
    const v2 = fall(y.w + 0.5 * h * w1);
    const n2 = add(y.dn, m1, 0.5 * h);
    const m2 = pull(add(y.n, y.dn, 0.5 * h));
    const w3 = y.dw + 0.5 * h * v2;
    const v3 = fall(y.w + 0.5 * h * w2);
    const n3 = add(y.dn, m2, 0.5 * h);
    const m3 = pull(add(y.n, n2, 0.5 * h));
    const w4 = y.dw + h * v3;
    const v4 = fall(y.w + h * w3);
    const n4 = add(y.dn, m3, h);
    const m4 = pull(add(y.n, n3, h));
    const next: State = {
      w: y.w + (h / 6) * (w1 + 2 * w2 + 2 * w3 + w4),
      dw: y.dw + (h / 6) * (v1 + 2 * v2 + 2 * v3 + v4),
      n: AXES.map((k) => y.n[k] + (h / 6) * (y.dn[k] + 2 * n2[k] + 2 * n3[k] + n4[k])) as unknown as Vec3,
      dn: AXES.map((k) => y.dn[k] + (h / 6) * (m1[k] + 2 * m2[k] + 2 * m3[k] + m4[k])) as unknown as Vec3,
      chi: 0,
    };
    if (![next.w, next.dw, ...next.n, ...next.dn].every(Number.isFinite)) return ray('unresolved', i, null, 'not finite');

    // Inside the step. The dragging is integrated on w(f), never beyond the point asked for.
    const from = y;
    const wAt = (f: number): number => cubic(from.w, next.w, h * from.dw, h * next.dw, f);
    const chiAt = (f: number): number => from.chi + ((f * h) / 6) * (drag(from.w) + 4 * drag(wAt(0.5 * f)) + drag(wAt(f)));
    const nAt = (f: number): Vec3 => AXES.map((k) => cubic(from.n[k], next.n[k], h * from.dn[k], h * next.dn[k], f)) as unknown as Vec3;

    const leaves = signChanges(from.w - wOut, next.w - wOut, h * from.dw, h * next.dw)[0] ?? Infinity;
    const falls = signChanges(from.w - wIn, next.w - wIn, h * from.dw, h * next.dw)[0] ?? Infinity;
    const end = Math.min(leaves, falls);

    if (!coplanar) {
      let above = from.n[2] > 0 || (from.n[2] === 0 && from.dn[2] > 0);
      for (const f of signChanges(from.n[2], next.n[2], h * from.dn[2], h * next.dn[2])) {
        if (f > end) break;
        const n = turned(nAt(f), chiAt(f));
        crossings.push({ r: (1 / wAt(f)) as LengthM, phi: Math.atan2(n[1], n[0]), mino: (i - 1 + f) * h, downwards: above });
        above = !above;
      }
    }
    if (falls < leaves) return ray('captured', i);
    if (leaves < Infinity) return ray('escaped', i, turned(nAt(leaves), chiAt(leaves)));
    next.chi = chiAt(1);
    y = next;
  }
  return ray('unresolved', maxSteps, null, 'budget');
}
```

### `src/modules/singularity/physics/kerr/shadow.ts`

```ts
/**
 * Which rays fall, decided without following any, and the edge of the shadow. G = c = M = 1.
 *
 * THE ONE BARRIER. Along a ray (dw/dtau)^2 = W(w) = 1 + A w^2 + (2/3) B w^3 + (C/2) w^4, with w = 1/r,
 *   A = a^2 - lambda^2 - eta,   B = 3 ((lambda - a)^2 + eta) >= 0,   C = -2 a^2 eta.
 * B is three times the constant K of Carter, never negative for light. Then W' = 2 w (A + B w + C w^2)
 * goes from negative to positive at one place at most, w*: outside the horizon W has at most ONE local
 * minimum. Besides, W(0) = 1 and W >= 0 at the horizon, where it is a square. So, with W* = W(w*):
 *   - no minimum outside the horizon, or W* > 0: the ray never turns back. Its direction decides.
 *   - W* < 0: light cannot cross w*. The SIDE of the observer decides, whatever the direction: from
 *     outside every ray comes from the sky, from inside every ray comes from the hole. A ray that starts
 *     tangentially needs no special case.
 *   - W* = 0: a double root. A ray going towards w* winds for ever; one going away is as above.
 * Proof and rounding analysis: docs/singularity-ii/PHYSICS.md.
 */
import type { LengthM, Spin } from '../units';
import { horizon } from './metric';
import { energyFarAway, lookOf, photonFrom, principalObserver, type Look, type Observer, type Photon } from './observer';

type Constants = Pick<Photon, 'lambda' | 'eta'>;

/** Right-hand side of (dw/dtau)^2, zero at the turning points. */
export function radialPotential(w: number, { lambda, eta }: Constants, a: Spin): number {
  const c = (lambda - a) ** 2 + eta;
  return 1 + w * w * (a * a - lambda * lambda - eta + w * (2 * c - a * a * eta * w));
}

/** The only local minimum of the potential, and W''/2 there; null when there is none outside the horizon. */
export function barrier({ lambda, eta }: Constants, a: Spin): { w: number; curvature: number } | null {
  const A = a * a - lambda * lambda - eta;
  if (A >= 0) return null; // W' is then positive, or positive before being negative: no minimum
  const B = 3 * ((lambda - a) ** 2 + eta);
  const disc = B * B + 8 * a * a * eta * A;
  if (!(disc > 0)) return null; // falls all the way to the horizon, where it is not negative
  // The root where W' goes from negative to positive, without cancellation: A < 0 and B >= 0.
  const slope = Math.sqrt(disc); // of A + B w + C w^2, at that root
  const w = (-2 * A) / (B + slope);
  return w > 0 && w < 1 / horizon(a) ? { w, curvature: w * slope } : null;
}

export interface Verdict {
  /** `undecided`: heading for a critical orbit, closer to it than rounding can tell. Neither fate is known. */
  fate: 'escaped' | 'captured' | 'undecided';
  /**
   * |W*|: how far the CONSTANTS of the ray are from those of light that circles for ever. Infinite when
   * there is no barrier. Zero does not mean that the ray is on the edge of the shadow: see `towards`.
   */
  margin: number;
  /** Whether the ray heads for the barrier. The edge of the shadow is where margin is zero AND this is true. */
  towards: boolean;
}

/**
 * Rounding, in units of 2^-53, of what `verdict` compares. Two subtractions lose digits next to the horizon:
 * r^2 - 2 r + a^2, by a factor r^2 / delta, and the energy at infinity, by the local energy. Once both are
 * counted, the worst of 12 000 rays from 1.01 to 100 horizon radii, against 40 digits, is 2.1 units
 * (research/kerr/b/rounding.py). The bound keeps a factor of nearly eight above it.
 */
const ROUNDING = 16 * 2 ** -53;

/**
 * Whether a photon received by an observer comes from the hole or from afar.
 *
 * Near w*, W = W* + (w - w*)^2 S(w), exactly. At the observer W is dw^2, so W* < 0 means |dw| < h, with
 * h = |w - w*| sqrt(S). Comparing |dw| with h, instead of computing W*, leaves nothing to cancel: a ray that
 * starts tangentially has dw = 0, exactly, and is never in doubt unless it starts on the critical orbit.
 */
export function verdict(photon: Photon, a: Spin): Verdict {
  const { lambda, eta, w, dw } = photon;
  const inwards: Verdict['fate'] = dw > 0 ? 'captured' : 'escaped';
  const found = barrier(photon, a);
  if (found === null) return { fate: inwards, margin: Infinity, towards: false };
  const at = found.w;
  const d = w - at;
  // S = W''(w*)/2 + W'''(w*) d/6 + W''''d^2/24, with W as above.
  const q = a * a * eta;
  const S = found.curvature + d * (2 * ((lambda - a) ** 2 + eta) - q * (4 * at + d));
  const root = Math.sqrt(Math.max(0, S));
  const h = Math.abs(d) * root;
  const speed = Math.abs(dw);
  const side: Verdict['fate'] = d < 0 ? 'escaped' : 'captured';
  // Without speed the ray leaves on the side where it is: the potential rises away from its minimum.
  const towards = dw !== 0 && d !== 0 && dw > 0 === d < 0;
  const margin = Math.abs(speed - h) * (speed + h);
  const unit = ROUNDING * (1 / (1 - w * (2 - a * a * w)) + photon.localEnergy);
  const doubt = unit * (speed + h + (w + at) * root);
  if (speed < h - doubt) return { fate: side, margin, towards };
  if (speed > h + doubt) return { fate: inwards, margin, towards };
  // Critical constants, to rounding. Away from the orbit both answers are the same.
  if (!towards && Math.abs(d) > unit * (w + at)) return { fate: side, margin, towards };
  return { fate: 'undecided', margin, towards };
}

/** Constants of the light that circles for ever at radius r (Perlick & Tsupko 2022, 58). Needs a spin. */
export function sphericalOrbit(r: LengthM, a: Spin): { lambda: number; eta: number } {
  if (a === 0) throw new RangeError('without rotation every circling ray is at 3 M: use lambda^2 + eta = 27');
  return {
    lambda: -(r * r * (r - 3) + a * a * (r + 1)) / (a * (r - 1)),
    eta: (r ** 3 * (4 * a * a - r * (r - 3) ** 2)) / (a * a * (r - 1) ** 2),
  };
}

/**
 * A point of the edge of the shadow, for any observer outside the horizon.
 *
 * The search is done in the principal frame, where two facts hold everywhere: straight ahead is the
 * ingoing principal ray, which falls, and straight behind the outgoing one, which escapes; between the two,
 * each half-plane meets the edge exactly once (Perlick & Tsupko 2022, after their equation 45). The
 * direction is then carried to the frame of the observer. Searching around the forward direction of the
 * observer itself is not enough: next to the static limit, the shadow reaches behind an observer at rest.
 *
 * @param angle which point: 0 is on the right, pi/2 at the top, seen from the principal frame. Points on the
 *   horizontal and symmetric pairs stay so for every observer; other angles turn a little with the frame.
 * @returns the line of sight in the frame of `o`, and its angle to the forward direction, up to pi
 */
export function shadowEdge(o: Observer, angle: number): { opening: number; look: Look } {
  const principal = principalObserver(o, o.spin);
  const at = (x: number): Look => ({ right: Math.sin(x) * Math.cos(angle), up: Math.sin(x) * Math.sin(angle), forward: Math.cos(x) });
  let lo = 0;
  let hi = Math.PI;
  for (let i = 0; i < 60; i++) {
    const mid = 0.5 * (lo + hi);
    // Below the static limit, some light has no positive energy far away: it cannot come from the sky.
    const fate = energyFarAway(principal, at(mid)) > 0 ? verdict(photonFrom(principal, at(mid)), o.spin).fate : 'captured';
    if (fate === 'undecided') {
      lo = hi = mid; // on the edge, to rounding
      break;
    }
    if (fate === 'captured') lo = mid;
    else hi = mid;
  }
  const look = lookOf(o, photonFrom(principal, at(0.5 * (lo + hi))));
  return { opening: Math.atan2(Math.hypot(look.right, look.up), look.forward), look };
}
```

---

## Annexe C. Shader de diagnostic

### `research/kerr/b/diagnostic.glsl`

```glsl
#version 300 es
// Diagnostic shader of phase B: rays.ts and observer.ts, line for line, in single precision.
// Not used by the application. Reads one ray per pixel, writes where it goes. G = c = M = 1.
precision highp float;
precision highp int;

uniform highp sampler2D uPlace; // spin, r, cos(theta), sin(theta)
uniform highp sampler2D uLook;  // right, up, forward, frame (0 static, 1 zamo)
uniform float uStep;
uniform float uUntil;           // radius of the sphere where leaving rays stop, 0 for infinity
uniform float uStop;            // radius where falling rays stop, 0 for just above the horizon
uniform int uMaxSteps;

layout(location = 0) out vec4 outSky;    // direction, fate: 0 escaped, 1 captured, 2 budget, 3 not finite, 4 invalid start
layout(location = 1) out vec4 outFirst;  // r and phi of the first two crossings of the plane
// Only the first three crossings have their coordinates kept; the count goes on beyond them.
layout(location = 2) out vec4 outThird;  // r and phi of the third, number of ALL crossings, steps

struct Photon { float lambda; float eta; float energy; float w; float dw; vec3 n; vec3 dn; };

Photon photonFrom(vec4 at, vec4 look) {
  float a = at.x, r = at.y, c = at.z, s = at.w;
  float a2 = a * a, r2 = r * r;
  float sigma = r2 + a2 * c * c, delta = r2 - 2.0 * r + a2;
  float bigA = (r2 + a2) * (r2 + a2) - a2 * delta * (1.0 - c * c);
  float omega = 2.0 * a * r / bigA;
  float beta = look.w > 0.5 ? 0.0 : -omega * s * bigA / (sigma * sqrt(delta));
  vec3 d = normalize(look.xyz);
  float pr = d.z, pt = d.y, pp = -d.x;
  float g = 1.0 / sqrt(1.0 - beta * beta);
  float energy = g * (1.0 + beta * pp);
  float along = sqrt(bigA / sigma) * g * (pp + beta);
  float far = sqrt(sigma * delta / bigA) * energy + omega * s * along;
  float vPhi = along / far, vTheta = sqrt(sigma) * pt / far;
  Photon p;
  p.lambda = s * vPhi;
  p.eta = vTheta * vTheta + c * c * (vPhi * vPhi - a2);
  p.energy = 1.0 / far;
  p.w = 1.0 / r;
  p.dw = sqrt(sigma * delta) * pr / far / r2;
  p.n = vec3(s, 0.0, c);
  p.dn = vec3(-vTheta * c, -vPhi, vTheta * s);
  return p;
}

float cubic(float p0, float p1, float d0, float d1, float f) {
  float g = 1.0 - f;
  return p0 * g * g * (1.0 + 2.0 * f) + p1 * f * f * (3.0 - 2.0 * f) + f * g * (d0 * g - d1 * f);
}
// One sign change at most: two crossings of the plane are always more than pi / uStep steps apart.
float root(float p0, float p1, float d0, float d1) {
  // A step can start on zero, when the ray starts on a boundary: the derivative gives the side.
  float before = p0 != 0.0 ? sign(p0) : sign(d0);
  float lo = 0.0, hi = 1.0, f = p0 != 0.0 ? p0 / (p0 - p1) : 0.5;
  for (int i = 0; i < 6; i++) {
    float v = cubic(p0, p1, d0, d1, f);
    if (sign(v) == before) lo = f; else hi = f;
    float g = 1.0 - f;
    float slope = 6.0 * f * g * (p1 - p0) + d0 * g * (1.0 - 3.0 * f) + d1 * f * (3.0 * f - 2.0);
    float next = f - v / slope;
    f = next >= lo && next <= hi ? next : 0.5 * (lo + hi); // on the solution, next is a bound itself
  }
  return f;
}

// The GLSL specification lets sin, cos and atan be wrong by some 5e-4, and the software renderer used here
// is, enough to matter. What real cards do was not measured. These are good to about 1e-7 (coefficients of
// the Cephes library, single precision), and used only at events.
vec2 cosSin(float x) {
  float k = floor(x * 0.63661977 + 0.5);
  float y = (x - k * 1.5707964) + k * 4.3711388e-8;
  float z = y * y;
  float s = y + y * z * (-1.6666654611e-1 + z * (8.3321608736e-3 - z * 1.9515295891e-4));
  float c = 1.0 - 0.5 * z + z * z * (4.166664568298827e-2 + z * (-1.388731625493765e-3 + z * 2.443315711809948e-5));
  int q = int(k) & 3;
  return q == 0 ? vec2(c, s) : q == 1 ? vec2(-s, c) : q == 2 ? vec2(-c, -s) : vec2(s, -c);
}
float azimuth(vec2 v) {
  vec2 m = abs(v);
  float t = min(m.x, m.y) / max(m.x, m.y), base = 0.0;
  if (t > 0.41421356) { t = (t - 1.0) / (t + 1.0); base = 0.78539816; }
  float z = t * t;
  float f = base + t + t * z * (-3.33329491539e-1 + z * (1.99777106478e-1 + z * (-1.38776856032e-1 + z * 8.05374449538e-2)));
  if (m.y > m.x) f = 1.5707963 - f;
  if (v.x < 0.0) f = 3.1415927 - f;
  return v.y < 0.0 ? -f : f;
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  vec4 at = texelFetch(uPlace, px, 0);
  Photon ph = photonFrom(at, texelFetch(uLook, px, 0));
  float a = at.x, a2 = a * a, K = ph.eta + ph.lambda * ph.lambda;
  vec3 c = vec3(a2 - K, 3.0 * ((ph.lambda - a) * (ph.lambda - a) + ph.eta), 2.0 * a2 * ph.eta);
  float h = uStep / sqrt(max(K, 0.0) + a2 + 1.0);
  // The same division as photonFrom: a ray that starts on a boundary starts exactly on it.
  float wIn = uStop > 0.0 ? 1.0 / uStop : 1.0 / ((1.0 + sqrt(1.0 - a2)) * 1.001);
  float wOut = uUntil > 0.0 ? 1.0 / uUntil : 0.0;
  float w = ph.w, dw = ph.dw, chi = 0.0;
  vec3 n = ph.n, dn = ph.dn;
  vec4 first = vec4(0.0);
  vec2 third = vec2(0.0);
  int count = 0, steps = 0;
  outSky = vec4(0.0, 0.0, 0.0, 2.0);

  #define FALL(W) ((W) * (c.x + (W) * (c.y - c.z * (W))))
  #define PULL(N) (vec3(0.0, 0.0, a2 * (N).z) - (K + 2.0 * a2 * (N).z * (N).z) * (N))
  #define DRAG(W) (-a * (W) * (2.0 - a * ph.lambda * (W)) / (1.0 - (W) * (2.0 - a2 * (W))))
  outFirst = first;
  outThird = vec4(0.0);
  if (w < wOut || w > wIn) { outSky.w = 4.0; return; }
  float heading = dw != 0.0 ? dw : FALL(w);
  if (w == wOut && heading < 0.0) { outSky = vec4(normalize(n), 0.0); return; }
  if (w == wIn && heading > 0.0) { outSky.w = 1.0; return; }

  #define W_AT(F) cubic(w, w9, h * dw, h * dw9, F)
  #define CHI_AT(F) (chi + (F) * h / 6.0 * (DRAG(w) + 4.0 * DRAG(W_AT(0.5 * (F))) + DRAG(W_AT(F))))

  for (int i = 1; i <= 4000; i++) {
    if (i > uMaxSteps) break;
    steps = i;
    float v1 = FALL(w), w2 = dw + 0.5 * h * v1, v2 = FALL(w + 0.5 * h * dw);
    float w3 = dw + 0.5 * h * v2, v3 = FALL(w + 0.5 * h * w2), w4 = dw + h * v3, v4 = FALL(w + h * w3);
    vec3 m1 = PULL(n), na = n + 0.5 * h * dn, n2 = dn + 0.5 * h * m1, m2 = PULL(na);
    vec3 nb = n + 0.5 * h * n2, n3 = dn + 0.5 * h * m2, m3 = PULL(nb), nc = n + h * n3, n4 = dn + h * m3, m4 = PULL(nc);
    float w9 = w + h / 6.0 * (dw + 2.0 * w2 + 2.0 * w3 + w4), dw9 = dw + h / 6.0 * (v1 + 2.0 * v2 + 2.0 * v3 + v4);
    vec3 n9 = n + h / 6.0 * (dn + 2.0 * n2 + 2.0 * n3 + n4), dn9 = dn + h / 6.0 * (m1 + 2.0 * m2 + 2.0 * m3 + m4);
    if (isnan(w9) || isinf(w9) || isnan(n9.x + n9.y + n9.z)) { outSky.w = 3.0; break; }

    // The end of the ray first, only to know where it is: what comes before it still counts.
    bool leaves = w9 <= wOut && (w > wOut || dw > 0.0), falls = w9 >= wIn && (w < wIn || dw < 0.0);
    float end = 1.0;
    if (leaves) end = root(w - wOut, w9 - wOut, h * dw, h * dw9);
    if (falls) end = root(w - wIn, w9 - wIn, h * dw, h * dw9);
    if (n.z * n9.z < 0.0 || (n9.z == 0.0 && n.z != 0.0)) {
      float f = n9.z == 0.0 ? 1.0 : root(n.z, n9.z, h * dn.z, h * dn9.z);
      if (f <= end) {
        vec2 q = vec2(cubic(n.x, n9.x, h * dn.x, h * dn9.x, f), cubic(n.y, n9.y, h * dn.y, h * dn9.y, f));
        float phi = azimuth(q) + CHI_AT(f);
        vec2 hit = vec2(1.0 / W_AT(f), phi);
        if (count == 0) first.xy = hit;
        else if (count == 1) first.zw = hit;
        else if (count == 2) third = hit;
        count++;
      }
    }
    if (falls) { outSky.w = 1.0; break; }
    if (leaves) {
      vec3 q = vec3(cubic(n.x, n9.x, h * dn.x, h * dn9.x, end), cubic(n.y, n9.y, h * dn.y, h * dn9.y, end), cubic(n.z, n9.z, h * dn.z, h * dn9.z, end));
      vec2 t = cosSin(CHI_AT(end));
      outSky = vec4(normalize(vec3(t.x * q.x - t.y * q.y, t.y * q.x + t.x * q.y, q.z)), 0.0);
      break;
    }
    chi = CHI_AT(1.0);
    w = w9; dw = dw9; n = n9; dn = dn9;
  }
  outFirst = first;
  outThird = vec4(third, float(count), float(steps));
}
```

---

## Annexe D. Références indépendantes et tests

### `research/kerr/b/gold.py`

```python
"""The strictest reference: separated equations solved by closed forms and quadratures, 30 digits.

No step, no coordinates to integrate. The radius comes from the inverse of the elliptic integral, found
by root search on a quadrature; the height over the plane from Gralla & Lupsasca 2020, eq. 38; the
azimuth from quadratures of BPT 2.9c along both. Goes to infinity, unlike reference.py.
Writes tests/unit/fixtures/kerr-gold.json, frozen: tests compare with it, nothing rewrites it.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import mpmath as mp
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from reference import DISTANCES_RS, INCLINATIONS, SPINS, constants, looks  # noqa: E402

mp.mp.dps = 30


def solve(a, r_obs, theta, look):
    """Fate, sky at infinity, crossings (r, phi) of one ray received by the static observer."""
    a, r_obs, look = mp.mpf(repr(a)), mp.mpf(r_obs), [mp.mpf(repr(float(x))) for x in look]
    size = mp.sqrt(sum(x * x for x in look))
    right, up, forward = (x / size for x in look)
    c, s = mp.cos(theta), mp.sin(theta)
    axis = s == 0
    if abs(c) < mp.mpf(10) ** -12:
        c = mp.mpf(0)
    # Static observer straight from the metric: u = d_t / sqrt(-g_tt), then orthonormal vectors.
    sig, dl = r_obs**2 + a * a * c * c, r_obs**2 - 2 * r_obs + a * a
    k_p, k_r, k_th = -right, forward, up  # the photon that arrives: local energy 1, opposite to the look
    lapse = mp.sqrt(1 - 2 * r_obs / sig)
    if axis:  # g_t_phi vanishes; lambda does too, but not lambda / sin(theta)
        E, lam = lapse, mp.mpf(0)
        across = mp.sqrt(sig) * k_p / E
    else:
        g_tt, g_tp = -(1 - 2 * r_obs / sig), -2 * a * r_obs * s * s / sig
        g_pp = (r_obs**2 + a * a + 2 * a * a * r_obs * s * s / sig) * s * s
        # e_phi = (d_phi - (g_tp / g_tt) d_t) / sqrt(g_pp - g_tp^2 / g_tt), orthogonal to d_t
        norm = mp.sqrt(g_pp - g_tp**2 / g_tt)
        E = lapse
        lam = (g_tp / lapse + k_p * (g_pp - g_tp**2 / g_tt) / norm) / E
        across = lam / s
    p_th = mp.sqrt(sig) * k_th / E
    p_r = mp.sqrt(sig / dl) * k_r / E
    eta = p_th**2 + c * c * (across**2 - a * a)
    # Radial motion in w = 1/r.
    coef = [-a * a * eta, 2 * ((lam - a) ** 2 + eta), a * a - lam**2 - eta, 0, 1]
    W = lambda w: 1 + w * w * (coef[2] + w * (coef[1] + w * coef[0]))
    roots = mp.polyroots(coef if coef[0] != 0 else coef[1:], maxsteps=400, extraprec=200)
    real = sorted(mp.re(x) for x in roots if abs(mp.im(x)) < mp.mpf(10) ** -18 and mp.re(x) > 0)
    w0, wh = 1 / r_obs, 1 / (1 + mp.sqrt(1 - a * a))
    inward = p_r > 0
    turn = next((x for x in real if x > w0), None) if inward else None
    if inward and (turn is None or turn >= wh):
        fate, path = 'captured', [(w0, wh * (1 - mp.mpf(10) ** -3), 1)]
        # Same stop as the application: 1.001 times the horizon.
        path = [(w0, wh / mp.mpf('1.001'), 1)]
    elif inward:
        fate, path = 'escaped', [(w0, turn, 1), (turn, mp.mpf(0), -1)]
    else:
        back = next((x for x in reversed(real) if x < w0), None)
        if back is not None:
            fate, path = 'captured', [(w0, back, -1), (back, wh / mp.mpf('1.001'), 1)]
        else:
            fate, path = 'escaped', [(w0, mp.mpf(0), -1)]

    every = [mp.mpc(x) for x in roots]

    def breaks(lo, hi, to_x, skip=None):
        """Cuts that close in on every root near the way: a quadrature sees only what its points see."""
        cuts = {lo, hi}
        for root in every:
            if skip is not None and abs(root - skip) < mp.mpf(10) ** -15:
                continue
            centre, width = to_x(root)
            if width == 0 or not lo - 40 * width < centre < hi + 40 * width:
                continue
            for k in range(-6, 14):
                for sign in (-1, 0, 1):
                    q = centre + sign * width * mp.mpf(2) ** k
                    if lo < q < hi:
                        cuts.add(q)
        cuts = sorted(cuts)
        return [cuts[0]] + [q for p, q in zip(cuts, cuts[1:]) if q - p > (hi - lo) * mp.mpf(10) ** -12 or q == hi]

    def integral(f, lo, hi):
        """Integral of f(w) dw / sqrt(W), with the square root at a turning point removed."""
        ends = [e for e in (lo, hi) if turn_point(e)]
        lo, hi = min(lo, hi), max(lo, hi)
        if lo == hi:
            return mp.mpf(0)
        if not ends:
            return mp.quad(lambda w: f(w) / mp.sqrt(W(w)), breaks(lo, hi, lambda q: (mp.re(q), abs(mp.im(q)) or min(abs(mp.re(q) - lo), abs(mp.re(q) - hi)))))
        e = ends[0]
        q = polynomial_quotient(e)
        far = lo if e == hi else hi
        sign = 1 if far > e else -1
        # Seen from x = sqrt(|w - e|), another root at distance d is a scale sqrt(d).
        return mp.quad(lambda x: 2 * f(e + sign * x * x) / mp.sqrt(sign * q(e + sign * x * x)), breaks(mp.mpf(0), mp.sqrt(abs(far - e)), lambda z: (mp.mpf(0), mp.sqrt(abs(z - e))), e))

    turn_point = lambda e: any(abs(e - x) < mp.mpf(10) ** -15 for x in real)

    def polynomial_quotient(e):
        """W(w) / (w - e), exactly, by synthetic division."""
        out, carry = [], mp.mpf(0)
        for k in coef:
            carry = carry * e + k
            out.append(carry)
        return lambda w: mp.polyval(out[:-1], w)

    one = lambda w: mp.mpf(1)
    legs = [abs(integral(one, p, q)) for p, q, _ in path]
    total = sum(legs)

    def radius(tau):
        for (p, q, _), leg in zip(path, legs):
            if tau <= leg:
                return mp.findroot(lambda w: abs(integral(one, p, w)) - tau, (p + (q - p) * tau / leg * mp.mpf('0.9'), p + (q - p) * min(1, tau / leg * mp.mpf('1.1'))), solver='anderson', tol=mp.mpf(10) ** -24)
            tau -= leg
        raise ValueError

    def drag(tau):
        """a (2 w - a lam w^2) / (1 - 2 w + a^2 w^2) integrated from the camera."""
        f = lambda w: a * (2 * w - a * lam * w * w) / (1 - 2 * w + a * a * w * w)
        left, out = tau, mp.mpf(0)
        for (p, q, _), leg in zip(path, legs):
            if left <= leg:
                return out + abs_sign(integral(f, p, radius(tau)))
            out += abs_sign(integral(f, p, q))
            left -= leg
        return out

    abs_sign = lambda x: x  # integrals above run from the lower to the upper bound: always along the ray

    # Polar motion, GL 19 and 38.
    if a != 0:
        dth = (1 - (eta + lam**2) / a**2) / 2
        up2, um2 = dth + mp.sqrt(dth**2 + eta / a**2), dth - mp.sqrt(dth**2 + eta / a**2)
        rate, m = mp.sqrt(-um2) * abs(a), up2 / um2
    else:
        up2, rate, m = eta / (eta + lam**2), mp.sqrt(eta + lam**2), mp.mpf(0)
    way = -1 if axis else 1 if p_th > 0 else -1  # backwards, cos(theta) grows when the arriving photon goes down
    f0 = mp.re(mp.ellipf(mp.asin(max(-1, min(1, c / mp.sqrt(up2)))), m))
    u = lambda tau: mp.sqrt(up2) * mp.re(mp.ellipfun('sn', f0 + way * rate * tau, m=m))
    half = 2 * mp.re(mp.ellipk(m)) / rate
    first = -way * f0 / rate
    if first <= mp.mpf(10) ** -15:
        first += half

    def azimuth(tau):
        if axis:  # a meridian: the azimuth jumps by pi at each pole
            return mp.atan2(-across, -p_th) + mp.pi * int(tau / half) - drag(tau)
        # The azimuth turns quickly next to a pole: cuts close in on each closest approach.
        cuts, turn_at, width = set(mp.linspace(0, tau, 2 + int(6 * tau / half))), first - half / 2, mp.sqrt(max(1 - up2, mp.mpf(10) ** -40)) / rate
        while turn_at < tau + half:
            cuts |= {q for k in range(-3, 40) for sign in (-1, 0, 1) if 0 < (q := turn_at + sign * width * mp.mpf(2) ** k) < tau and width * mp.mpf(2) ** k < half}
            turn_at += half
        spin_part = mp.quad(lambda x: lam / (1 - u(x) ** 2), sorted(cuts))
        return -(spin_part + drag(tau))  # backwards in time

    crossings, tau = [], first
    while tau < total and len(crossings) < 4:
        crossings.append([float(1 / radius(tau)), float(mp.atan2(mp.sin(azimuth(tau)), mp.cos(azimuth(tau))))])
        tau += half
    sky = None
    if fate == 'escaped':
        ue, ph = u(total), azimuth(total)
        q = mp.sqrt(1 - ue * ue)
        sky = [float(q * mp.cos(ph)), float(q * mp.sin(ph)), float(ue)]
    return dict(fate=fate, sky=sky, crossings=crossings, **{'lambda': float(lam), 'eta': float(eta)})


def one(job):
    a, r_rs, inc, seed = job
    rng = np.random.default_rng(seed)
    theta = mp.radians(inc)
    found = []
    look, band = looks(2.0 * r_rs, max(float(theta), 1e-9), a, rng, 30)
    for b in (1, 2):  # one ray in the field, one near the edge of the shadow
        for k in np.flatnonzero(band == b):
            _, eta = constants(2.0 * r_rs, max(float(theta), 1e-9), a, 'static', look[:, [k]])
            if eta[0] > 1e-3:
                try:
                    r = solve(a, 2 * r_rs, theta, look[:, k])
                except Exception as error:  # a search that fails is reported, not hidden
                    if k == np.flatnonzero(band == b)[-1]:
                        print('no ray for', a, r_rs, inc, b, repr(error)[:80])
                    continue
                found.append(dict(spin=a, distanceRs=r_rs, inclinationDeg=inc, look=[float(x) for x in look[:, k]], **r))
                break
    return found


if __name__ == '__main__':
    jobs = [(a, r, i, 1000 + n) for n, (r, a, i) in enumerate((r, a, i) for r in DISTANCES_RS for a in SPINS for i in INCLINATIONS)]
    if len(sys.argv) > 1:
        jobs = jobs[1 :: int(sys.argv[1])]
    with ProcessPoolExecutor(4) as pool:
        rays = [q for part in pool.map(one, jobs, chunksize=4) for q in part]
    out = Path(__file__).resolve().parents[3] / 'tests/unit/fixtures/kerr-gold.json'
    if len(sys.argv) > 1:
        out = Path('/tmp/claude-0/s/994213272047/scratchpad/b/gold-sample.json')
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(dict(made='research/kerr/b/gold.py, 30 digits', rays=rays)))
    print(len(rays), 'rays,', sum(r['fate'] == 'captured' for r in rays), 'captured,', sum(len(r['crossings']) for r in rays), 'crossings')
```

### `research/kerr/b/reference.py`

```python
"""Reference rays of phase B, made without any code of the application.

Two routes, neither of which uses Mino time stepping nor the pole-free form:

schild   Hamilton's equations in Cartesian Kerr-Schild coordinates, eighth-order Runge-Kutta. The
         observer is built by orthonormalising vectors with the Kerr-Schild metric, not from the
         formulas of the application. The photon is followed as light SENT along the line of sight in
         the time-reversed hole (spin -a), which is the same curve.
gold     closed forms and quadratures in 30 digits (mpmath): see gold.py.

Writes results/rays.json (description) and results/rays.bin (float64), read by matrix.mjs and by the
diagnostic shader, and a small frozen sample in tests/unit/fixtures/kerr-rays.json.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from scipy.integrate._ivp import dop853_coefficients as D

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from kerr import INCLINATIONS, SPINS, horizon  # noqa: E402
from trace import schild_radius, schild_rhs, tortoise_phi  # noqa: E402

DISTANCES_RS = (2, 8, 23, 60)
UNTIL = 1000.0
MAX_CROSSINGS = 4
COLUMNS = ['spin', 'r_obs', 'theta', 'frame', 'band', 'right', 'up', 'forward', 'lambda', 'eta', 'fate', 'sky_x', 'sky_y', 'sky_z', 'sky_error',
           *[f'{k}{i}' for i in range(MAX_CROSSINGS) for k in ('r', 'phi', 'cross_error')], 'crossings', 'closest_to_critical']
A = D.A[:12, :12]
B = D.B


def step(y, ar, size):
    k = np.empty((12, *y.shape))
    for i in range(12):
        k[i] = schild_rhs(y + size * np.tensordot(A[i, :i], k[:i], axes=1), ar) if i else schild_rhs(y, ar)
    return y + size * np.tensordot(B, k, axes=1)


def metric(x, ar):
    r = schild_radius(x[0], x[1], x[2], ar)
    q = 1 / (r * r + ar * ar)
    l = np.array([1, (r * x[0] + ar * x[1]) * q, (r * x[1] - ar * x[0]) * q, x[2] / r])
    f = 2 * r**3 / (r**4 + (ar * x[2]) ** 2)
    return np.diag([-1.0, 1, 1, 1]) + f * np.outer(l, l)


def emitter(r, theta, a, frame, look):
    """Position and covariant momentum of light sent along `look` by the observer, spin -a."""
    ar = -a
    delta = r * r - 2 * r + ar * ar
    s, c = np.sin(theta), np.cos(theta)
    c = 0.0 if abs(c) < 1e-12 else c  # a camera in the plane does not cross it where it stands
    ph = ar * tortoise_phi(r, a)  # so that the Boyer-Lindquist azimuth of the camera is zero
    x = np.array([s * (r * np.cos(ph) - ar * np.sin(ph)), s * (r * np.sin(ph) + ar * np.cos(ph)), r * c])
    g = metric(x, ar)
    dot = lambda u, v: u @ g @ v
    # Boyer-Lindquist coordinate vectors, carried to Kerr-Schild components (t, x, y, z).
    turn = np.array([0, -x[1], x[0], 0.0])
    d_r = np.array([2 * r / delta, s * np.cos(ph), s * np.sin(ph), c]) + ar / delta * turn
    d_th = np.array([0, c * (r * np.cos(ph) - ar * np.sin(ph)), c * (r * np.sin(ph) + ar * np.cos(ph)), -r * s])
    # On the axis the azimuthal direction is taken in the limit: the direction of +phi at azimuth zero.
    d_ph = turn / s if s > 1e-9 else np.array([0, -(r * np.sin(ph) + ar * np.cos(ph)), r * np.cos(ph) - ar * np.sin(ph), 0.0])
    d_t = np.array([1.0, 0, 0, 0])
    if frame == 'static':
        e_t = d_t / np.sqrt(-dot(d_t, d_t))
    else:  # orthogonal to d_r, d_theta, d_phi
        v = d_t - d_ph * dot(d_t, d_ph) / dot(d_ph, d_ph)
        e_t = v / np.sqrt(-dot(v, v))
    e_r, e_th = d_r / np.sqrt(dot(d_r, d_r)), d_th / np.sqrt(dot(d_th, d_th))
    v = d_ph + e_t * dot(d_ph, e_t)
    e_ph = v / np.sqrt(dot(v, v))
    frame_error = np.abs(np.array([[dot(u, v) for v in (e_t, e_r, e_th, e_ph)] for u in (e_t, e_r, e_th, e_ph)]) - np.diag([-1, 1, 1, 1])).max()
    assert frame_error < 1e-10, frame_error
    k = e_t[:, None] + e_ph[:, None] * look[0] - e_th[:, None] * look[1] - e_r[:, None] * look[2]
    p = g @ k
    p = p / -p[0]
    return np.concatenate([np.repeat(x[:, None], look.shape[1], 1), p[1:]]), ar


def tortoise(r, a):
    d = np.sqrt(1 - a * a)
    return np.log((r - 1 - d) / (r - 1 + d)) / (2 * d)


def follow(y, spin, h, crossings=MAX_CROSSINGS, limit=6000):
    """All rays together, each with its own spin."""
    n = y.shape[1]
    out = dict(fate=np.full(n, 2), sky=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), count=np.zeros(n, int))
    idx = np.arange(n)
    ar = spin
    r_in = horizon(ar) * (1 + 1e-3)

    def angles(at, ar):
        r = schild_radius(at[0], at[1], at[2], ar)
        return r, np.arctan2(at[1], at[0]) - np.arctan2(ar, r) - ar * tortoise(r, ar), at[2] / r

    def find(y0, y1, size, ar, value):
        """Fraction of the step where value vanishes: secant kept inside a bracket (Illinois)."""
        lo, hi = np.zeros(size.size), np.ones(size.size)
        vl, vh = value(y0), value(y1)
        for _ in range(15):
            f = np.where(vh != vl, (lo * vh - hi * vl) / np.where(vh != vl, vh - vl, 1), 0.5 * (lo + hi))
            at = step(y0, ar, f * size)
            v = value(at)
            same = np.sign(v) == np.sign(vh)
            vl, vh = np.where(same, vl * 0.5, v), np.where(same, v, vh * 0.5)
            hi, lo = np.where(same, f, hi), np.where(same, lo, f)
        return f, at

    r0 = schild_radius(y[0], y[1], y[2], ar)
    for _ in range(limit):
        if idx.size == 0:
            break
        size = h * r0
        new = step(y, ar, size)
        r1 = schild_radius(new[0], new[1], new[2], ar)
        fell, gone = r1 <= r_in, r1 >= UNTIL
        done = fell | gone
        end = np.ones(idx.size)
        if done.any():
            bound, spins = np.where(fell, r_in, UNTIL)[done], ar[done]
            f, at = find(y[:, done], new[:, done], size[done], spins, lambda q: schild_radius(q[0], q[1], q[2], spins) - bound)
            end[done] = f
            _, phi, u = angles(at, spins)
            s = np.sqrt(np.maximum(1 - u * u, 0))
            j, esc = idx[done], gone[done]
            out['fate'][j] = np.where(esc, 0, 1)
            out['sky'][:, j[esc]] = np.stack([s * np.cos(phi), s * np.sin(phi), u])[:, esc]
        hit = y[2] * new[2] < 0
        if hit.any():
            f, at = find(y[:, hit], new[:, hit], size[hit], ar[hit], lambda q: q[2])
            r, phi, _ = angles(at, ar[hit])
            ok = (f <= end[hit]) & (out['count'][idx[hit]] < crossings)
            j = idx[hit][ok]
            c = out['count'][j]
            out['r'][c, j], out['phi'][c, j] = r[ok], phi[ok]
            out['count'][j] += 1
        keep = ~done
        y, idx, ar, r_in, r0 = new[:, keep], idx[keep], ar[keep], r_in[keep], r1[keep]
    return out


def lowest(lo, hi, lam, eta, a):
    W = lambda w: 1 + w * w * (a * a - lam**2 - eta + w * (2 * ((lam - a) ** 2 + eta) - a * a * eta * w))
    grid = np.linspace(0, 1, 801)[:, None]
    return np.min(W(lo + (hi - lo) * grid), axis=0)


def constants(r, theta, a, frame, look):
    y, ar = emitter(r, theta, a, frame, look)
    lam = -(y[0] * y[4] - y[1] * y[3])  # back to the photon that arrives, spin a
    # Carter constant from p_theta, Kerr-Schild azimuth and time shifts do not touch it.
    s, c = np.sin(theta), np.cos(theta)
    ph = ar * tortoise_phi(r, a)
    X, Y = r * np.cos(ph) - ar * np.sin(ph), r * np.sin(ph) + ar * np.cos(ph)
    p_th = y[3] * c * X + y[4] * c * Y - y[5] * r * s
    turn = -(y[3] * -Y + y[4] * X)  # lambda / sin(theta)
    return lam, p_th**2 + c * c * (turn**2 - a * a)


def looks(r, theta, a, rng, n):
    """Directions: over the whole sky, in the field of the application, and against the edge of the shadow."""
    sky = rng.normal(size=(3, n // 3))
    sky /= np.linalg.norm(sky, axis=0)
    x, y = rng.uniform(-0.58, 0.58, n // 3), rng.uniform(-0.364, 0.364, n // 3)
    f = 1 / np.sqrt(1 + x * x + y * y)
    m = n - 2 * (n // 3)
    ang = rng.uniform(0, 2 * np.pi, m)
    lo, hi = np.zeros(m), np.full(m, np.pi)
    at = lambda o: np.stack([np.sin(o) * np.cos(ang), np.sin(o) * np.sin(ang), np.cos(o)])
    for _ in range(45):
        mid = 0.5 * (lo + hi)
        lam, eta = constants(r, theta, a, 'static', at(mid))
        inward = at(mid)[2] > 0
        falls = np.where(inward, lowest(1 / r, 1 / horizon(a), lam, eta, a) > 0, lowest(0, 1 / r, lam, eta, a) <= 0)
        lo, hi = np.where(falls, mid, lo), np.where(falls, hi, mid)
    offset = 10 ** rng.uniform(-5, -1, m) * rng.choice([-1, 1], m)
    return np.concatenate([sky, np.stack([x * f, y * f, f]), at(lo * (1 + offset))], axis=1), np.repeat([0, 1, 2], [n // 3, n // 3, m])


def prepare(job):
    a, r_rs, inc, frame, n = job
    r, theta = 2.0 * r_rs, np.radians(inc)
    rng = np.random.default_rng(int(1e6 * abs(a)) + 7919 * r_rs + inc + int(a < 0))
    look, band = looks(r, theta, a, rng, n)
    start, _ = emitter(r, theta, a, frame, look)
    lam, eta = constants(r, theta, a, frame, look)
    margin = np.where(look[2] > 0, np.abs(lowest(1 / r, 1 / horizon(a), lam, eta, a)), np.abs(lowest(0, 1 / r, lam, eta, a)))
    one = np.ones(n)
    return start, np.stack([a * one, r * one, theta * one, (0 if frame == 'static' else 1) * one, band, *look, lam, eta]), margin


def chunk(job):
    jobs, h = job
    np.seterr(all='ignore')
    ready = [prepare(j) for j in jobs]
    start = np.concatenate([q[0] for q in ready], 1)
    head = np.concatenate([q[1] for q in ready], 1)
    fine, coarse = follow(start, -head[0], h), follow(start, -head[0], 1.6 * h)
    rows = np.full((start.shape[1], len(COLUMNS)), np.nan)
    rows[:, :10] = head.T
    rows[:, 10], rows[:, 11:14] = fine['fate'], fine['sky'].T
    rows[:, 14] = np.linalg.norm(fine['sky'] - coarse['sky'], axis=0)
    for i in range(MAX_CROSSINGS):
        gap = np.hypot(fine['r'][i] / coarse['r'][i] - 1, np.angle(np.exp(1j * (fine['phi'][i] - coarse['phi'][i]))))
        rows[:, 15 + 3 * i:18 + 3 * i] = np.stack([fine['r'][i], np.angle(np.exp(1j * fine['phi'][i])), gap], 1)
    rows[:, -2], rows[:, -1] = fine['count'], np.concatenate([q[2] for q in ready])
    return rows


if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    h = 0.05
    jobs = [(a, r, i, 'static', n) for r in DISTANCES_RS for a in SPINS for i in INCLINATIONS]
    extra = [(a, r, i, 'static', n) for r in DISTANCES_RS for a, i in ((0.9, 90), (-0.9, 90), (0.998, 90), (1e-6, 60), (-1e-6, 60), (1e-3, 60), (-1e-3, 60), (0.9, 120), (0.9, 179))]
    zamo = [(a, r, i, 'zamo', n) for r in DISTANCES_RS for a in (-0.998, 0.5, 0.998) for i in (0, 60, 89)]
    with ProcessPoolExecutor(4) as pool:
        every = jobs + extra + zamo
        parts = list(pool.map(chunk, [(every[i:i + 15], h) for i in range(0, len(every), 15)]))
    data = np.concatenate(parts)
    here = Path(__file__).parent
    data.astype('<f8').tofile(here / 'results/rays.bin')
    (here / 'results/rays.json').write_text(json.dumps(dict(columns=COLUMNS, per_configuration=n, main=len(jobs), limits=len(extra), zamo=len(zamo), until=UNTIL, step=h)))
    e = data[:, COLUMNS.index('sky_error')]
    c = np.concatenate([data[:, COLUMNS.index(f'cross_error{i}')] for i in range(MAX_CROSSINGS)])
    pct = lambda v: ['%.1e' % np.nanpercentile(v, q) for q in (50, 95, 99, 100)]
    print(len(data), 'rays; fates', np.bincount(data[:, COLUMNS.index('fate')].astype(int)), 'sky', pct(e), 'crossings', pct(c))
```

### `research/kerr/b/arbitrate.py`

```python
"""Rays on which the application and the Kerr-Schild reference disagree, settled in 30 digits.

Only the sign of the lowest value of the radial potential matters. Reads results/rays.bin, writes
results/arbitrate.json.
"""
import json
from pathlib import Path

import mpmath as mp
import numpy as np

mp.mp.dps = 30
here = Path(__file__).parent / 'results'
meta = json.loads((here / 'rays.json').read_text())
C = {c: i for i, c in enumerate(meta['columns'])}
x = np.fromfile(here / 'rays.bin').reshape(-1, len(C))


def lowest(row):
    """Constants from the metric itself, then the potential at the roots of its derivative."""
    a, r, th = (mp.mpf(repr(float(row[C[k]]))) for k in ('spin', 'r_obs', 'theta'))
    k_p, k_th, k_r = -mp.mpf(float(row[C['right']])), mp.mpf(float(row[C['up']])), mp.mpf(float(row[C['forward']]))
    size = mp.sqrt(k_p**2 + k_th**2 + k_r**2)
    k_p, k_th, k_r = k_p / size, k_th / size, k_r / size
    c, s = mp.cos(th), mp.sin(th)
    sig = r * r + a * a * c * c
    g_tt, g_tp = -(1 - 2 * r / sig), -2 * a * r * s * s / sig
    g_pp = (r * r + a * a + 2 * a * a * r * s * s / sig) * s * s
    if row[C['frame']] == 0 or s == 0:
        E = mp.sqrt(-g_tt)
        across = (g_tp / E / s + k_p * mp.sqrt(g_pp - g_tp**2 / g_tt) / s) / E if s != 0 else mp.sqrt(sig) * k_p / E
    else:
        lapse, w = mp.sqrt(g_tp**2 / g_pp - g_tt), -g_tp / g_pp
        L = k_p * mp.sqrt(g_pp)
        E = lapse + w * L
        across = L / s / E
    lam = across * s
    eta = (mp.sqrt(sig) * k_th / E) ** 2 + c * c * (across**2 - a * a)
    A, B, D = a * a - lam**2 - eta, 2 * ((lam - a) ** 2 + eta), -a * a * eta
    W = lambda w: 1 + w * w * (A + w * (B + D * w))
    lo, hi = (1 / r, 1 / (1 + mp.sqrt(1 - a * a))) if k_r > 0 else (mp.mpf(0), 1 / r)
    # W' / w = 2 A + 3 B w + 4 D w^2, solved without cancellation.
    disc = 9 * B * B - 32 * A * D
    q = -(3 * B + (1 if B >= 0 else -1) * mp.sqrt(disc)) / 2 if disc >= 0 else None
    points = [lo, hi] + ([] if q is None else [2 * A / q] + ([q / (4 * D)] if D != 0 else []))
    return min(W(p) for p in points if lo <= p <= hi), k_r > 0


# Every ray close enough to the edge for the two to disagree, not only those that do.
near = np.flatnonzero(x[:, C['closest_to_critical']] < 1e-3)
rows, wrong_ks = [], 0
for i in near:
    low, inward = lowest(x[i])
    truth = 1 if (low > 0) == inward else 0
    ks = int(x[i, C['fate']])
    if truth != ks:
        wrong_ks += 1
        rows.append(dict(ray=int(i), spin=x[i, 0], r_obs=x[i, 1], inclination=float(np.degrees(x[i, 2])), lowest_potential=float(low), truth=['escaped', 'captured'][truth], kerr_schild=['escaped', 'captured'][ks], reference_uncertainty=None if np.isnan(x[i, C['sky_error']]) else float(x[i, C['sky_error']])))
(here / 'arbitrate.json').write_text(json.dumps(dict(examined=len(near), wrong_reference=rows), indent=1))
print(len(near), 'rayons à moins de 1e-3 du bord ; référence Kerr-Schild en défaut sur', wrong_ks)
for r in rows:
    print(r)
```

### `research/kerr/b/crosscheck.py`

```python
"""The two references against each other, without the application: thirty digits against Kerr-Schild.

Follows the rays of tests/unit/fixtures/kerr-gold.json with reference.py. Writes results/crosscheck.json.
"""
import json
from pathlib import Path

import numpy as np

from reference import emitter, follow, horizon

np.seterr(all='ignore')
rays = json.loads((Path(__file__).resolve().parents[3] / 'tests/unit/fixtures/kerr-gold.json').read_text())['rays']
start = np.concatenate([emitter(2.0 * q['distanceRs'], np.radians(q['inclinationDeg']), q['spin'], 'static', np.array(q['look'])[:, None])[0] for q in rays], 1)
spin = np.array([q['spin'] for q in rays])
found, coarse = follow(start, -spin, 0.04), follow(start, -spin, 0.06)
radius, azimuth, unsure, fates = [], [], 0, 0
for i, q in enumerate(rays):
    fates += ['escaped', 'captured'][found['fate'][i]] != q['fate']
    for k, (r, phi) in enumerate(q['crossings']):
        if not 1.02 * horizon(q['spin']) < r < 900:
            continue
        gap = lambda f: (abs(f['r'][k, i] / r - 1), abs(np.angle(np.exp(1j * (f['phi'][k, i] - phi)))))
        mine = np.hypot(found['r'][k, i] / coarse['r'][k, i] - 1, np.angle(np.exp(1j * (found['phi'][k, i] - coarse['phi'][k, i]))))
        if not mine < 1e-7:  # Kerr-Schild itself does not know
            unsure += 1
            continue
        a, b = gap(found)
        radius.append(a)
        azimuth.append(b)
pct = lambda v: [float(np.percentile(v, q)) for q in (50, 95, 99, 100)]
out = dict(rays=len(rays), other_fate=int(fates), crossings=len(radius), left_out_kerr_schild_unsure=unsure, radius=pct(radius), azimuth=pct(azimuth))
(Path(__file__).parent / 'results/crosscheck.json').write_text(json.dumps(out, indent=1))
print(out)
```

### `research/kerr/b/inner.py`

```python
"""Reference rays where the matrix does not go: observers under 4 M, on both sides of the photon region.

Same independent route as reference.py (Kerr-Schild, order 8, observer built with the metric). Added for the
review of phase B: its counter-examples were there. Writes results/inner.json (not versioned)
and one ray in eight, frozen, in tests/unit/fixtures/kerr-inner.json. Compared by inner.mjs.
"""
import json
from collections import Counter
from pathlib import Path

import numpy as np

from reference import UNTIL, constants, emitter, follow, horizon

np.seterr(all='ignore')
rng = np.random.default_rng(20261224)
rows, start = [], []
for a in (-0.998, -0.9, -0.5, 0.0, 0.5, 0.9, 0.998):
    for degrees in (0, 35, 75, 89):
        th = np.radians(degrees)
        rest = 1 + np.sqrt(1 - (a * np.cos(th)) ** 2)
        places = [('zamo', 1.05 * horizon(a)), ('zamo', 1.3 * horizon(a)), ('zamo', 3.0), ('static', 1.06 * rest), ('static', 2.5), ('static', 3.0), ('static', 3.6), ('static', 4.0)]
        for frame, r in places:
            if frame == 'static' and r < 1.055 * rest:
                continue
            look = rng.normal(size=(3, 24))
            look[2, 16:] = 0  # a third start tangentially
            look /= np.linalg.norm(look, axis=0)
            y, _ = emitter(r, th, a, frame, look)
            # Below the static limit, part of what a ZAMO receives has no positive energy far away: no such ray here.
            sig, dl = r * r + (a * np.cos(th)) ** 2, r * r - 2 * r + a * a
            big = (r * r + a * a) ** 2 - a * a * dl * np.sin(th) ** 2
            energy = np.ones(24) if frame == 'static' else np.sqrt(sig * dl / big) - 2 * a * r / big * np.sin(th) * np.sqrt(big / sig) * look[0]
            lam, eta = constants(r, th, a, frame, look)
            for i in np.flatnonzero(energy > 1e-6):
                rows.append([a, r, th, frame, *look[:, i], lam[i], eta[i]])
                start.append(y[:, i])
start = np.array(start).T
spin = np.array([-q[0] for q in rows])
fine, coarse = follow(start, spin, 0.04), follow(start, spin, 0.07)
# Light that leaves along the horizon needs shorter steps, or Kerr-Schild itself gets its fate wrong.
known = lambda i: fine['fate'][i] == coarse['fate'][i] != 2 and not np.linalg.norm(fine['sky'][:, i] - coarse['sky'][:, i]) > 1e-7
again = np.array([i for i in range(len(rows)) if not known(i)])
closer = [follow(start[:, again], spin[again], h, limit=20000) for h in (0.012, 0.02)]
for old, new in zip((fine, coarse), closer):
    for k in old:
        old[k][..., again] = new[k]
out, left, why = [], 0, Counter()
for i, q in enumerate(rows):
    if q[0] == 0 and q[1] == 3 and q[6] == 0:
        why['on the critical orbit itself'] += 1
        left += 1
        continue
    if not known(i):
        left += 1
        why['fate differs' if fine['fate'][i] != coarse['fate'][i] else 'not followed to its end' if fine['fate'][i] == 2 else 'sky known to worse than 1e-7'] += 1
        continue
    first = [float(fine['r'][0, i]), float(np.angle(np.exp(1j * fine['phi'][0, i])))] if fine['count'][i] and abs(fine['r'][0, i] / coarse['r'][0, i] - 1) < 1e-7 else None
    out.append(dict(spin=q[0], r=q[1], theta=q[2], frame=q[3], look=[float(x) for x in q[4:7]], fate='escaped' if fine['fate'][i] == 0 else 'captured',
                    sky=[float(x) for x in fine['sky'][:, i]] if fine['fate'][i] == 0 else None, first=first))
text = lambda some: '{"until": %g, "rays": [\n%s\n]}\n' % (UNTIL, ',\n'.join(json.dumps(q) for q in some))
here = Path(__file__).resolve().parent
(here / 'results/inner.json').write_text(text(out))
(here.parents[2] / 'tests/unit/fixtures/kerr-inner.json').write_text(text(out[::8]))
print(len(again), 'followed again;', len(rows), 'rays,', len(out), 'kept,', left, 'left out', dict(why), ';', sum(q['fate'] == 'escaped' for q in out), 'escaped')
```

### `research/kerr/b/halfplanes.py`

```python
"""Does each half-plane around the forward direction meet the edge of the shadow once?

It must, for a search by halves to mean anything. Three observers, 7 spins, 13 distances from 1.01 horizon radii,
4 heights, 24 half-planes, 721 directions each. Answer: always for the principal observer and the ZAMO, not for
an observer at rest next to the static limit, whose backward direction can lie inside the shadow.
Writes results/halfplanes.json.
"""
import json
from pathlib import Path

import numpy as np

OUT = {}


def fate(lam,eta,a,w0,dw):
    A=a*a-lam**2-eta; B=3*((lam-a)**2+eta); C=-2*a*a*eta
    disc=B*B-4*A*C; ws=np.where((A<0)&(disc>0),2*(-A)/(B+np.sqrt(np.maximum(disc,0))),np.inf)
    wh=1/(1+np.sqrt(1-a*a)); W=lambda w:1+w*w*(A+w*(2*B/3-a*a*eta*w))
    bar=(ws<wh)&(W(np.where(np.isfinite(ws),ws,0))<0)
    return np.where(bar,np.where(w0<ws,0,1),np.where(dw>0,1,0))
def photon(r,th,a,beta,right,up,fwd):
    c,s=np.cos(th),np.sin(th); sg=r*r+a*a*c*c; D=r*r-2*r+a*a; AA=(r*r+a*a)**2-a*a*D*s*s; om=2*a*r/AA; g=1/np.sqrt(1-beta**2)
    pp=-right; e=g*(1+beta*pp); al=np.sqrt(AA/sg)*g*(pp+beta); E=np.sqrt(sg*D/AA)*e+om*s*al; v=al/E; vt=np.sqrt(sg)*up/E
    return s*v,vt**2+c*c*(v**2-a*a),1/r,np.sqrt(sg*D)*fwd/E/r**2,E
def scan(frame):
    bad={}; n=0
    op=np.linspace(0,np.pi,721)
    for a in (-.998,-.9,-.5,0.,.5,.9,.998):
        rp=1+np.sqrt(1-a*a)
        for r in [rp*1.01,rp*1.1,rp*1.3,2.11,2.2,2.5,3,3.5,4,6,16,46,120]:
            for th in np.radians([1,30,60,90]):
                sg=r*r+(a*np.cos(th))**2; D=r*r-2*r+a*a; s=np.sin(th); AA=(r*r+a*a)**2-a*a*D*s*s
                if D<=0: continue
                if frame=='static':
                    if r<1.05*(1+np.sqrt(1-(a*np.cos(th))**2)): continue
                    b=-2*a*r/AA*s*AA/(sg*np.sqrt(D))
                else: b=0. if frame=='zamo' else a*s*np.sqrt(D)/(r*r+a*a)
                for ang in np.linspace(0,2*np.pi,24,endpoint=False):
                    l,e,w,dw,E=photon(r,th,a,b,np.sin(op)*np.cos(ang),np.sin(op)*np.sin(ang),np.cos(op))
                    f=np.where(E>0,fate(l,e,a,w,dw),1); n+=1; t=np.abs(np.diff(f)).sum()
                    k=('forward escapes' if f[0]==0 else 'backward falls' if f[-1]==1 else 'several edges' if t!=1 else 'ok')
                    bad.setdefault(k,[]).append((a,round(r,3),round(np.degrees(th)),round(np.degrees(ang))))
    OUT[frame] = dict(half_planes=n, **{k: len(v) for k, v in bad.items()}, first_exceptions=[v[:3] for k, v in bad.items() if k != 'ok'])
for f in ('static','zamo','principal'): scan(f)
(Path(__file__).parent / 'results/halfplanes.json').write_text(json.dumps(OUT, indent=1))
print(json.dumps(OUT))
```

### `research/kerr/b/rounding.py`

```python
"""How wrong the numbers compared by `verdict` really are: double precision against 40 digits.

The bound in shadow.ts is 16 units u = 2^-53 of (|dw| + h + (w + w*) sqrt(S)), times the two losses of
digits: r^2 / delta, and the local energy of a photon of unit energy. Reads the output of
rounding.mjs, writes results/rounding.json.
"""
import json
from pathlib import Path

import mpmath as mp

mp.mp.dps = 40
here = Path(__file__).parent / 'results'
rows = json.loads((here / 'rounding-input.json').read_text())
U = mp.mpf(2) ** -53
errors, wrong_side = [], 0
for row in rows:
    a, r, th, frame, right, up, fwd, w, dw, at, S, loss = map(mp.mpf, row)
    c, s = mp.cos(th), mp.sin(th)
    if abs(c) < mp.mpf(10) ** -12:
        c, s = mp.mpf(0), mp.mpf(1)
    size = mp.sqrt(right**2 + up**2 + fwd**2)
    kp, kt, kr = -right / size, up / size, fwd / size
    sig, dl = r * r + a * a * c * c, r * r - 2 * r + a * a
    g_tt, g_tp = -(1 - 2 * r / sig), -2 * a * r * s * s / sig
    g_pp = (r * r + a * a + 2 * a * a * r * s * s / sig) * s * s
    if frame == 0:  # along d_t
        E = mp.sqrt(-g_tt)
        lam = (g_tp / E + kp * mp.sqrt(g_pp - g_tp**2 / g_tt)) / E
    else:
        L = kp * mp.sqrt(g_pp)
        E = mp.sqrt(g_tp**2 / g_pp - g_tt) - g_tp / g_pp * L
        lam = L / E
    eta = sig * (kt / E) ** 2 + c * c * ((lam / s) ** 2 - a * a)
    x_dw = mp.sqrt(sig * dl) * kr / E / r**2
    A, k, q = a * a - lam**2 - eta, (lam - a) ** 2 + eta, a * a * eta
    slope = mp.sqrt(9 * k * k + 8 * q * A)
    x_at = -2 * A / (3 * k + slope)
    d = 1 / r - x_at
    x_S = x_at * slope + d * (2 * k - q * (4 * x_at + d))
    h, x_h = abs(w - at) * mp.sqrt(max(S, 0)), abs(d) * mp.sqrt(max(x_S, 0))
    scale = abs(x_dw) + x_h + (1 / r + x_at) * mp.sqrt(max(x_S, 0))
    errors.append((float((abs(abs(dw) - abs(x_dw)) + abs(h - x_h)) / scale / U / loss), float(r / (1 + mp.sqrt(1 - a * a))), float(a)))
errors.sort(reverse=True)
v = [e[0] for e in errors][::-1]
pct = lambda p: v[min(len(v) - 1, int(p * len(v)))]
out = dict(rays=len(v), unit='2^-53, times r^2/delta + local energy', bound=16, median=pct(0.5), p99=pct(0.99), p999=pct(0.999), worst=v[-1], worst_cases=[dict(error=e, r_over_horizon=q, spin=a) for e, q, a in errors[:5]])
(here / 'rounding.json').write_text(json.dumps(out, indent=1))
print(json.dumps(out))
```

### `tests/unit/kerr-units.test.ts`

```ts
import { describe, expect, expectTypeOf, it } from 'vitest';
import {
  gravitationalRadius, gravitationalTime, lengthM, lengthRs, MAX_SPIN, metres, metresToM, mToMetres, mToRs, rateM, rateMToRs, rateRsToM, rsToM,
  solarMasses, spin, timeM, timeMToRs, timeMToSeconds, timeRs, timeRsToM, type LengthM, type LengthRs, type RateRs,
} from '@/modules/singularity/physics/units';
import { horizon, staticLimit } from '@/modules/singularity/physics/kerr/metric';
import { lastStableOrbit, orbitalRate, photonOrbit } from '@/modules/singularity/physics/kerr/orbits';
import {
  B_CRITICAL, lightCrossingTime, orbitalOmega, orbitalPeriod, R_ISCO, R_PHOTON_SPHERE, schwarzschildRadius,
} from '@/modules/singularity/physics/schwarzschild';

describe('units of the rotating black hole', () => {
  it('gives the places of a black hole without rotation in both units, against the present engine', () => {
    const still = spin(0);
    expect(mToRs(horizon(still))).toBe(1);
    expect(mToRs(staticLimit(still, 0.3))).toBe(1);
    expect(mToRs(photonOrbit(still))).toBeCloseTo(R_PHOTON_SPHERE, 14);
    expect(mToRs(lastStableOrbit(still))).toBeCloseTo(R_ISCO, 14);
    expect(mToRs(lengthM(Math.sqrt(27)))).toBeCloseTo(B_CRITICAL, 14);
  });

  it('turns rates the other way round from times: orbits last as long in both units', () => {
    for (const r of [3, 4.7, 15, 60]) {
      expect(rateMToRs(orbitalRate(rsToM(lengthRs(r)), spin(0)))).toBeCloseTo(orbitalOmega(r), 14);
    }
    const mass = solarMasses(21.2);
    const period = timeM((2 * Math.PI) / orbitalRate(lengthM(6), spin(0)));
    expect(timeMToSeconds(period, mass) / orbitalPeriod(21.2, 3)).toBeCloseTo(1, 12);
    // Rate times time has no unit: the same number whatever the unit.
    const [t, w] = [timeM(12.5), rateM(0.04)];
    expect(rateMToRs(w) * timeMToRs(t)).toBe(w * t);
  });

  it('measures the Sun: 1476.6 m and 4.93 microseconds', () => {
    const sun = solarMasses(1);
    expect(gravitationalRadius(sun)).toBeCloseTo(1476.625, 2);
    expect(gravitationalTime(sun) * 1e6).toBeCloseTo(4.9255, 3);
    expect(mToMetres(lengthM(2), sun)).toBeCloseTo(schwarzschildRadius(1), 9);
    expect(timeMToSeconds(timeRsToM(timeRs(1)), sun) / lightCrossingTime(1)).toBeCloseTo(1, 14);
  });

  it('comes back exactly, however many times and however large or small', () => {
    for (const x of [0, 1e-300, 4.9e-324 * 8, 1e-9, 1 / 3, 3, 1e9, 1e300]) {
      let r: LengthRs = lengthRs(x);
      for (let i = 0; i < 1000; i++) r = mToRs(rsToM(r));
      expect(r).toBe(x);
      expect(rateMToRs(rateRsToM(x as RateRs))).toBe(x);
      expect(timeMToRs(timeRsToM(timeRs(-x)))).toBe(-x);
    }
    for (const m of [3, 4.3e6, 6.5e9]) expect(metresToM(mToMetres(lengthM(7.25), solarMasses(m)), solarMasses(m))).toBeCloseTo(7.25, 13);
  });

  it('refuses what is not a quantity', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      for (const make of [lengthM, lengthRs, metres, timeM, timeRs, rateM, solarMasses, spin]) expect(() => make(bad)).toThrow(RangeError);
    }
    expect(() => lengthM(-1)).toThrow(RangeError);
    expect(() => lengthRs(-1e-12)).toThrow(RangeError);
    expect(() => solarMasses(0)).toThrow(RangeError);
    expect(() => spin(0.9981)).toThrow(RangeError);
    expect(() => spin(-1)).toThrow(RangeError);
    expect(spin(-MAX_SPIN)).toBe(-0.998);
  });

  it('keeps units apart in the types', () => {
    expectTypeOf<LengthM>().not.toExtend<LengthRs>();
    expectTypeOf<number>().not.toExtend<LengthM>();
    // @ts-expect-error a length in Schwarzschild radii where GM/c^2 is expected
    void mToRs(lengthRs(3));
    // @ts-expect-error a bare number where a unit is expected
    void mToRs(6);
    // Adding the two is allowed by TypeScript, but the sum has lost its unit and is refused.
    const sum = lengthM(1) + lengthRs(1);
    // @ts-expect-error a bare number again
    void mToRs(sum);
    expect(sum).toBe(2);
  });

  it('survives single precision, as the shader will hold it', () => {
    for (const r of [2, 8, 23, 60, 250]) expect(Math.fround(rsToM(lengthRs(r)))).toBe(rsToM(lengthRs(Math.fround(r))));
  });
});
```

### `tests/unit/kerr.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import { lengthM, lengthRs, rsToM, spin, type Spin } from '@/modules/singularity/physics/units';
import {
  contravariantMetric, covariantMetric, horizon, inErgosphere, metricFunctions, properRadialDistance, staticLimit, type Matrix4,
} from '@/modules/singularity/physics/kerr/metric';
import {
  canStandStill, ImpossibleObserver, lookInScene, lookOf, observe, photonFrom, place, placeInScene, tetrad, toHoleAxes, toSceneAxes, type Frame, type Look,
} from '@/modules/singularity/physics/kerr/observer';
import {
  bindingEfficiency, frequencyRatio, gasClock, lastStableOrbit, orbitalEnergy, orbitalMomentum, orbitalRate, photonOrbit, photonOrbits,
} from '@/modules/singularity/physics/kerr/orbits';
import { ISCO_EFFICIENCY, lapse, orbitalOmega, orbitalSpeed } from '@/modules/singularity/physics/schwarzschild';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const DISTANCES = [2, 8, 23, 60].map((r) => rsToM(lengthRs(r)));
const rad = (d: number): number => (d * Math.PI) / 180;
const ANGLES = [0, 30, 60, 75, 85, 89, 90, 120, 180].map(rad);
/** The limit formulas of the paper hold at spin one, which the model does not reach. */
const extreme = (sign: 1 | -1): Spin => sign as Spin;
/** Beyond any special direction. */
const LOOKS: Look[] = [
  { right: 0.3, up: -0.2, forward: 0.9 }, { right: -0.7, up: 0.1, forward: 0.4 }, { right: 0.05, up: 0.9, forward: -0.3 },
  { right: 1, up: 0, forward: 0 }, { right: 0, up: 1, forward: 0 }, { right: 0, up: 0, forward: 1 }, { right: 0, up: 0, forward: -1 },
];
const unit = (l: Look): Look => {
  const s = Math.hypot(l.right, l.up, l.forward);
  return { right: l.right / s, up: l.up / s, forward: l.forward / s };
};
const product = (p: Matrix4, q: Matrix4): number[][] => p.map((row) => [0, 1, 2, 3].map((k) => row.reduce((sum, x, j) => sum + x * (q[j]?.[k] ?? NaN), 0)));

describe('Kerr metric', () => {
  it('has its horizon and static limit where Bardeen et al. (1972) print them', () => {
    expect(horizon(spin(0))).toBe(2);
    expect(horizon(extreme(1))).toBe(1);
    for (const a of SPINS) {
      expect(staticLimit(a, 0)).toBe(2);
      expect(staticLimit(a, 1)).toBeCloseTo(horizon(a), 14);
      expect(metricFunctions(horizon(a), 0.4, a).delta).toBeCloseTo(0, 14);
      // On the static limit a clock at rest would stop: g_tt = 0.
      const edge = staticLimit(a, 0.4);
      expect(covariantMetric(edge, 0.4, a)[0][0]).toBeCloseTo(0, 14);
      expect(inErgosphere(lengthM(1.99), 0, a)).toBe(a !== 0);
      expect(inErgosphere(lengthM(2.01), 0, a)).toBe(false);
    }
  });

  it('agrees with its inverse, the two being written from different equations', () => {
    for (const a of SPINS) for (const r of [1.2, 2.5, 4, 46]) for (const c of [0, 0.3, -0.9]) {
      if (r <= horizon(a)) continue;
      const identity = product(covariantMetric(lengthM(r), c, a), contravariantMetric(lengthM(r), c, a));
      identity.forEach((row, i) => row.forEach((x, k) => expect(x).toBeCloseTo(i === k ? 1 : 0, 9)));
    }
  });

  it('measures more than the coordinate says along a radius', () => {
    // Without rotation: sqrt(r (r - 2)) + ln(r - 1 + sqrt(r (r - 2))).
    const still = (r: number): number => Math.sqrt(r * (r - 2)) + Math.log(r - 1 + Math.sqrt(r * (r - 2)));
    expect(properRadialDistance(lengthM(2), lengthM(10), spin(0))).toBeCloseTo(still(10) - still(2), 12);
    for (const a of SPINS) {
      let sum = 0;
      for (let i = 0; i < 20000; i++) {
        const r = 4 + (6 * (i + 0.5)) / 20000;
        sum += (r / Math.sqrt(r * r - 2 * r + a * a)) * (6 / 20000);
      }
      expect(properRadialDistance(lengthM(4), lengthM(10), a)).toBeCloseTo(sum, 7);
      expect(sum).toBeGreaterThan(6);
    }
    expect(() => properRadialDistance(lengthM(1), lengthM(3), spin(0))).toThrow(RangeError);
  });
});

describe('circular orbits', () => {
  it('has the limits printed by Bardeen et al. (1972)', () => {
    expect(photonOrbit(spin(0))).toBeCloseTo(3, 14);
    expect(photonOrbit(extreme(1))).toBeCloseTo(1, 14);
    expect(photonOrbit(extreme(-1))).toBeCloseTo(4, 14);
    expect(lastStableOrbit(spin(0))).toBeCloseTo(6, 14);
    expect(lastStableOrbit(extreme(1))).toBeCloseTo(1, 14);
    expect(lastStableOrbit(extreme(-1))).toBeCloseTo(9, 14);
    expect(photonOrbits(spin(-0.9))).toEqual(photonOrbits(spin(0.9)));
  });

  it('puts the last stable orbit where the energy is lowest', () => {
    for (const a of SPINS) {
      const r = lastStableOrbit(a);
      const e = orbitalEnergy(r, a);
      expect(orbitalEnergy(lengthM(r * 1.01), a)).toBeGreaterThan(e);
      expect(orbitalEnergy(lengthM(r * 0.99), a)).toBeGreaterThan(e);
      const d = 2e-3 * r;
      const at = (k: number): number => orbitalEnergy(lengthM(r + k * d), a);
      // Slope of the energy, sixth order.
      expect(Math.abs(45 * (at(1) - at(-1)) - 9 * (at(2) - at(-2)) + at(3) - at(-3)) / (60 * d)).toBeLessThan(1e-9);
    }
  });

  it('follows geodesics: u.u = -1, constant E and L from the metric, and the right period', () => {
    for (const a of SPINS) for (const k of [1, 1.4, 5, 40]) {
      const r = lengthM(lastStableOrbit(a) * k);
      const g = covariantMetric(r, 0, a);
      const ut = gasClock(r, a);
      const up = ut * orbitalRate(r, a);
      expect(g[0][0] * ut * ut + 2 * g[0][3] * ut * up + g[3][3] * up * up).toBeCloseTo(-1, 12);
      expect(-(g[0][0] * ut + g[0][3] * up)).toBeCloseTo(orbitalEnergy(r, a), 11);
      expect((g[0][3] * ut + g[3][3] * up) / orbitalMomentum(r, a)).toBeCloseTo(1, 11);
      // No radial force: d(g_mn)/dr u^m u^n = 0.
      const d = 1e-3 * r;
      const pull = (x: number): number => {
        const m = covariantMetric(lengthM(x), 0, a);
        return m[0][0] * ut * ut + 2 * m[0][3] * ut * up + m[3][3] * up * up;
      };
      expect((8 * (pull(r + d) - pull(r - d)) - pull(r + 2 * d) + pull(r - 2 * d)) / (12 * d)).toBeCloseTo(0, 9);
    }
  });

  it('has no orbit below that of light', () => {
    for (const a of SPINS) {
      expect(() => orbitalEnergy(lengthM(photonOrbit(a) * 0.999), a)).toThrow(RangeError);
      expect(() => gasClock(lengthM(photonOrbit(a) * 1.001), a)).not.toThrow();
    }
  });

  it('releases what Thorne (1974) prints: 0.0572, 0.318 and 0.423', () => {
    expect(bindingEfficiency(lengthM(6), spin(0))).toBeCloseTo(ISCO_EFFICIENCY, 14);
    expect(bindingEfficiency(lengthM(6), spin(0))).toBeCloseTo(0.0572, 4);
    expect(bindingEfficiency(lastStableOrbit(spin(0.9978)), spin(0.9978))).toBeCloseTo(0.318, 3);
    expect(1 - 1 / Math.sqrt(3)).toBeCloseTo(0.423, 3);
  });

  it('shifts light as the present shader without rotation', () => {
    for (const r of [3, 5, 14]) for (const lambda of [-2.4, 0, 1.7]) {
      const present = ((lapse(r) / lapse(23)) * Math.sqrt(1 - orbitalSpeed(r) ** 2)) / (1 - orbitalOmega(r) * lambda);
      expect(frequencyRatio(rsToM(lengthRs(r)), spin(0), 2 * lambda, 1 / lapse(23))).toBeCloseTo(present, 13);
    }
  });
});

describe('observers', () => {
  const each = (check: (frame: Frame, r: (typeof DISTANCES)[number], theta: number, a: Spin) => void): void => {
    for (const frame of ['static', 'zamo'] as const) for (const r of DISTANCES) for (const theta of ANGLES) for (const a of SPINS) check(frame, r, theta, a);
  };

  it('carries orthonormal frames, at the four distances', () => {
    each((frame, r, theta, a) => {
      if (Math.sin(theta) < 1e-9) return; // phi means nothing on the axis
      const o = observe(frame, place(r, theta), a);
      const e = tetrad(o);
      const g = covariantMetric(r, o.cosTheta, a);
      for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) {
        let dot = 0;
        for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) dot += (e[i]?.[m] ?? NaN) * (g[m]?.[n] ?? NaN) * (e[k]?.[n] ?? NaN);
        expect(dot).toBeCloseTo(i !== k ? 0 : i === 0 ? -1 : 1, 9);
      }
      // What each observer is by definition.
      if (frame === 'static') expect(e[0][3]).toBeCloseTo(0, 14);
      else expect(g[0][3] * e[0][0] + g[3][3] * e[0][3]).toBeCloseTo(0, 10);
    });
  });

  it('receives null photons whose constants are those of the metric', () => {
    each((frame, r, theta, a) => {
      if (Math.sin(theta) < 1e-9) return;
      const o = observe(frame, place(r, theta), a);
      const e = tetrad(o);
      const g = covariantMetric(r, o.cosTheta, a);
      for (const raw of LOOKS) {
        const l = unit(raw);
        const p = photonFrom(o, l);
        const up = [0, 1, 2, 3].map((m) => (e[0][m] ?? NaN) + l.forward * (e[1][m] ?? NaN) + l.up * (e[2][m] ?? NaN) - l.right * (e[3][m] ?? NaN));
        const low = [0, 1, 2, 3].map((m) => up.reduce((s, x, n) => s + x * (g[m]?.[n] ?? NaN), 0));
        const energy = -(low[0] ?? NaN);
        expect(low.reduce((s, x, m) => s + x * (up[m] ?? NaN), 0)).toBeCloseTo(0, 9);
        expect((low[3] ?? NaN) / energy).toBeCloseTo(p.lambda, 9);
        expect(1 / energy).toBeCloseTo(p.localEnergy, 11);
        // Carter constant, from BPT 2.8.
        const c = o.cosTheta;
        const carter = ((low[2] ?? NaN) / energy) ** 2 + c * c * ((p.lambda / o.sinTheta) ** 2 - a * a);
        expect(Math.abs(p.eta - carter)).toBeLessThan(1e-11 * (1 + r * r));
      }
    });
  });

  it('sees the direction it was given, back and forth, on the axis too', () => {
    each((frame, r, theta, a) => {
      const o = observe(frame, place(r, theta, 0.7), a);
      for (const raw of LOOKS) {
        const l = unit(raw);
        const back = lookOf(o, photonFrom(o, l));
        expect(Math.hypot(back.right - l.right, back.up - l.up, back.forward - l.forward)).toBeLessThan(1e-12);
      }
    });
  });

  it('gives the static observer the same energy in every direction, and the clock 1/sqrt(1 - 2r/sigma)', () => {
    for (const a of SPINS) for (const r of DISTANCES) for (const theta of ANGLES) {
      const o = observe('static', place(r, theta), a);
      const clock = 1 / Math.sqrt(1 - (2 * r) / metricFunctions(r, o.cosTheta, a).sigma);
      for (const l of LOOKS) expect(photonFrom(o, l).localEnergy / clock).toBeCloseTo(1, 12);
    }
  });

  it('has a single kind of observer without rotation, and close to it', () => {
    for (const r of DISTANCES) for (const l of LOOKS) {
      const at = place(r, rad(60));
      const still = photonFrom(observe('static', at, spin(0)), l);
      const carried = photonFrom(observe('zamo', at, spin(0)), l);
      for (const k of ['lambda', 'eta', 'localEnergy', 'dw'] as const) expect(carried[k] === still[k]).toBe(true);
      // The gap shrinks in proportion to the spin.
      const gap = (a: number): number => Math.abs(photonFrom(observe('static', at, spin(a)), l).lambda - photonFrom(observe('zamo', at, spin(a)), l).lambda);
      expect(gap(1e-3)).toBeLessThan(0.02 * r);
      if (gap(1e-3) > 1e-9) expect(gap(1e-3) / gap(1e-4)).toBeCloseTo(10, 1);
    }
  });

  it('refuses an observer that cannot exist, and never lets the camera of AETHER reach that place', () => {
    for (const a of SPINS) {
      expect(() => observe('static', place(lengthM(2.05), Math.PI / 2), a)).toThrow(ImpossibleObserver);
      expect(() => observe('zamo', place(horizon(a), 1), a)).toThrow(ImpossibleObserver);
      if (horizon(a) < 1.9) expect(observe('zamo', place(lengthM(1.95), Math.PI / 2), a).beta).toBe(0);
      for (const theta of ANGLES) expect(canStandStill(place(rsToM(lengthRs(2)), theta), a)).toBe(true);
    }
    const o = observe('static', place(lengthM(8), 1), spin(0.5));
    expect(() => photonFrom(o, { right: 0, up: 0, forward: 0 })).toThrow(RangeError);
    expect(() => photonFrom(o, { right: NaN, up: 0, forward: 1 })).toThrow(RangeError);
    expect(() => place(lengthM(8), -0.1)).toThrow(RangeError);
  });

  it('keeps the axes of the scene: same handedness, azimuth of the camera, straight ahead is the hole', () => {
    expect(toSceneAxes(toHoleAxes([1, 2, 3]))).toEqual([1, 2, 3]);
    const [x, y, z] = [toHoleAxes([1, 0, 0]), toHoleAxes([0, 1, 0]), toHoleAxes([0, 0, 1])];
    expect([x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]).toEqual([...z]);
    // Position written as CameraDriver does.
    const [azimuth, polar, distance] = [0.55, rad(82), 23];
    const flat = Math.sin(polar) * distance;
    const position = [Math.sin(azimuth) * flat, Math.cos(polar) * distance, Math.cos(azimuth) * flat] as const;
    const at = placeInScene(position);
    expect(at.r).toBeCloseTo(46, 12);
    expect(at.phi).toBeCloseTo(azimuth, 12);
    expect(Math.acos(at.cosTheta)).toBeCloseTo(polar, 12);
    const o = observe('static', at, spin(0.9));
    const ahead = lookInScene(o, [-position[0] / 23, -position[1] / 23, -position[2] / 23]);
    expect(Math.hypot(ahead.right, ahead.up, ahead.forward - 1)).toBeLessThan(1e-12);
    // The right of the screen is where the azimuth grows, the top is towards +y.
    const right = lookInScene(o, [Math.cos(azimuth), 0, -Math.sin(azimuth)]);
    expect(right.right).toBeCloseTo(1, 12);
    expect(lookInScene(o, [0, 1, 0]).up).toBeCloseTo(Math.sin(polar), 12);
  });
});
```

### `tests/unit/kerr-rays.test.ts`

```ts
import { describe, expect, it } from 'vitest';
import gold from './fixtures/kerr-gold.json';
import { lengthM, lengthRs, rsToM, spin, type LengthM, type Spin } from '@/modules/singularity/physics/units';
import { horizon } from '@/modules/singularity/physics/kerr/metric';
import { observe, photonFrom, place, principalObserver, type Look, type Photon } from '@/modules/singularity/physics/kerr/observer';
import { lastStableOrbit, photonOrbits } from '@/modules/singularity/physics/kerr/orbits';
import { signChanges, trace, type Ray } from '@/modules/singularity/physics/kerr/rays';
import { radialPotential, shadowEdge, sphericalOrbit, verdict } from '@/modules/singularity/physics/kerr/shadow';
import { exactDeflection } from '@/modules/singularity/physics/geodesic';
import { shadowAngularRadius } from '@/modules/singularity/physics/schwarzschild';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const rad = (d: number): number => (d * Math.PI) / 180;
const FINE = { step: 0.02, maxSteps: 20000 };
const wrap = (x: number): number => Math.abs(Math.atan2(Math.sin(x), Math.cos(x)));
const gap = (p: readonly number[] | null, q: readonly number[] | null): number => (p && q ? Math.hypot(...p.map((x, i) => x - (q[i] ?? NaN))) : NaN);
const from = (distanceRs: number, deg: number, a: Spin, look: Look, phi = 0): Photon => photonFrom(observe('static', place(rsToM(lengthRs(distanceRs)), rad(deg), phi), a), look);
/** Directions spread over a square around the hole, never symmetric. */
const spreadLooks = (half: number, n = 7): Look[] =>
  Array.from({ length: n * n }, (_, i) => ({ right: half * (((i % n) + 0.43) / n - 0.5) * 2, up: half * ((Math.floor(i / n) + 0.61) / n - 0.5) * 2, forward: 1 }));

describe('light paths against a reference in thirty digits', () => {
  const rays = gold.rays.map((q) => {
    const a = spin(q.spin);
    const [right = NaN, up = NaN, forward = NaN] = q.look;
    const photon = from(q.distanceRs, q.inclinationDeg, a, { right, up, forward });
    return { q, a, photon };
  });

  it('covers the 168 configurations', () => {
    expect(new Set(gold.rays.map((q) => `${q.spin} ${q.distanceRs} ${q.inclinationDeg}`)).size).toBe(168);
  });

  it('starts from the same constants of motion', () => {
    for (const { q, photon } of rays) {
      const scale = 1 + q.lambda ** 2 + Math.abs(q.eta);
      expect(Math.abs(photon.lambda - q.lambda) / Math.sqrt(scale)).toBeLessThan(1e-12);
      expect(Math.abs(photon.eta - q.eta) / scale).toBeLessThan(1e-12);
    }
  });

  it('knows which rays fall, by following them and without following them', () => {
    for (const { q, a, photon } of rays) {
      expect(trace(photon, a, FINE).fate).toBe(q.fate);
      expect(verdict(photon, a).fate).toBe(q.fate);
    }
  });

  it('finds the sky, and the place, the azimuth and the order of every crossing', () => {
    for (const { q, a, photon } of rays) {
      const ray = trace(photon, a, { step: 0.005, maxSteps: 60000 });
      // Near the edge of the shadow an error grows with every turn: the bound follows the distance to it.
      const bound = 1e-7 * Math.max(1, 0.01 / verdict(photon, a).margin);
      if (q.sky) expect(gap(ray.sky, q.sky)).toBeLessThan(bound);
      q.crossings.forEach(([r = NaN, phi = NaN], k) => {
        const c = ray.crossings[k];
        expect(c).toBeDefined();
        if (!c) return;
        // Dragging has no limit at the horizon: closer than 2 % of it, the azimuth is not compared.
        if (r < 1.02 * horizon(a)) return;
        // Beyond 100 M nothing is drawn, and 1/r is what is computed.
        expect(Math.abs(c.r / r - 1) / Math.max(1, r / 100)).toBeLessThan(10 * bound);
        expect(wrap(c.phi - phi)).toBeLessThan(10 * bound);
      });
      ray.crossings.forEach((c, k) => {
        const before = ray.crossings[k - 1];
        if (before) {
          expect(c.mino).toBeGreaterThan(before.mino);
          expect(c.downwards).toBe(!before.downwards);
        }
      });
    }
  });
});

describe('limits and symmetries of light paths', () => {
  it('bends light as the exact Schwarzschild integral, once the spin is zero', () => {
    for (const r0 of [1.6, 2, 3, 10]) {
      const { b, deflection } = exactDeflection(r0);
      const far = 1e7;
      const w = 1 / far;
      const lambda = 2 * b;
      const photon: Photon = { lambda, eta: 0, localEnergy: 1, w, dw: Math.sqrt(1 - lambda * lambda * w * w * (1 - 2 * w)), n: [1, 0, 0], dn: [0, -lambda, 0] };
      const ray = trace(photon, spin(0), { step: 0.02, maxSteps: 5000 });
      const [x = NaN, y = NaN] = ray.sky ?? [];
      expect(wrap(Math.atan2(-y, x) - (Math.PI + deflection - lambda / far))).toBeLessThan(1e-6);
    }
  });

  it('goes smoothly from one sense of rotation to the other', () => {
    for (const look of spreadLooks(0.35)) {
      const at = (a: number): Ray => trace(from(23, 70, spin(a), look), spin(a), FINE);
      const [still, plus, minus] = [at(0), at(1e-6), at(-1e-6)];
      if (verdict(from(23, 70, spin(0), look), spin(0)).margin < 1e-2) continue;
      expect([plus.fate, minus.fate]).toEqual([still.fate, still.fate]);
      if (!still.sky) continue;
      expect(gap(plus.sky, still.sky)).toBeLessThan(1e-4);
      // Continuous, and with one slope: what +a adds, -a removes.
      const sum = still.sky.map((x, i) => (plus.sky?.[i] ?? NaN) + (minus.sky?.[i] ?? NaN) - 2 * x);
      expect(Math.hypot(...sum)).toBeLessThan(1e-7);
      expect(still.crossings.length).toBe(plus.crossings.length);
    }
  });

  it('has for only symmetries those of the hole: reversing the spin mirrors light, not the disk', () => {
    for (const a of SPINS) for (const { right, up, forward } of spreadLooks(0.35, 4)) {
      const opposite = spin(-1 * a);
      const ray = trace(from(23, 70, a, { right, up, forward }), a, FINE);
      const mirror = trace(from(23, 70, opposite, { right: -right, up, forward }), opposite, FINE);
      expect(mirror.fate).toBe(ray.fate);
      if (ray.sky && mirror.sky) expect(gap([mirror.sky[0], -mirror.sky[1], mirror.sky[2]], ray.sky)).toBeLessThan(1e-12);
      ray.crossings.forEach((c, k) => {
        expect(mirror.crossings[k]?.r).toBeCloseTo(c.r, 9);
        expect(wrap((mirror.crossings[k]?.phi ?? NaN) + c.phi)).toBeLessThan(1e-9);
      });
      // The gas keeps turning the same way: its inner edge moves, so the picture is not a mirror image.
      if (a !== 0) expect(Math.abs(lastStableOrbit(a) - lastStableOrbit(opposite))).toBeGreaterThan(3);
    }
  });

  it('sees the same above and below from the plane, and the same from both poles', () => {
    for (const a of SPINS) for (const { right, up, forward } of spreadLooks(0.35, 4)) {
      const high = trace(from(23, 90, a, { right, up, forward }), a, FINE);
      const low = trace(from(23, 90, a, { right, up: -up, forward }), a, FINE);
      expect(low.fate).toBe(high.fate);
      if (high.sky && low.sky) expect(gap([low.sky[0], low.sky[1], -low.sky[2]], high.sky)).toBeLessThan(1e-12);
      const north = trace(from(23, 40, a, { right, up, forward }), a, FINE);
      const south = trace(from(23, 140, a, { right, up: -up, forward }), a, FINE);
      if (north.sky && south.sky) expect(gap([south.sky[0], south.sky[1], -south.sky[2]], north.sky)).toBeLessThan(1e-11);
    }
  });

  it('turns with the camera: only the azimuth changes', () => {
    const a = spin(0.9);
    for (const look of spreadLooks(0.35, 4)) {
      const [here, there] = [trace(from(8, 60, a, look), a, FINE), trace(from(8, 60, a, look, 1.1), a, FINE)];
      here.crossings.forEach((c, k) => expect(wrap((there.crossings[k]?.phi ?? NaN) - c.phi - 1.1)).toBeLessThan(1e-10));
    }
  });

  it('goes through the pole without noticing', () => {
    // From the axis every ray has no angular momentum and meets the pole again.
    for (const a of SPINS) for (const tilt of [0, 1e-9, 1e-4]) {
      const at = (deg: number): Ray => trace(from(23, deg, a, { right: 0.21, up: 0.13, forward: 1 }), a, FINE);
      const ray = at(tilt);
      expect(ray.fate).toBe('escaped');
      expect(gap(ray.sky, at(0).sky)).toBeLessThan(0.05 * tilt + 1e-9);
    }
  });

  it('is of the fourth order, within 0.2', () => {
    const photons = [-0.9, 0.5, 0.998].map(spin).flatMap((a) => [2, 8, 23].flatMap((r) => spreadLooks(1.2, 5).map((look) => ({ a, photon: from(r, 63, a, look) }))));
    const best = photons.map(({ a, photon }) => trace(photon, a, { step: 0.01, maxSteps: 30000 }));
    const median = (step: number): number => {
      const errors = photons.map(({ a, photon }, i) => gap(trace(photon, a, { step, maxSteps: 9000 }).sky, best[i]?.sky ?? null)).filter(Number.isFinite).toSorted((p, q) => p - q);
      expect(errors.length).toBeGreaterThan(80);
      return errors[errors.length >> 1] ?? NaN;
    };
    const [coarse, middle, fine] = [median(0.2), median(0.1), median(0.05)];
    for (const order of [Math.log2(coarse / middle), Math.log2(middle / fine)]) expect(Math.abs(order - 4)).toBeLessThan(0.2);
  });
});

describe('the edge of the shadow', () => {
  it('has the size of Synge (1966) without rotation, at every distance', () => {
    for (const r of [2, 8, 23, 60]) for (const angle of [0, 1, 2.5, 4]) {
      expect(shadowEdge(observe('static', place(rsToM(lengthRs(r)), 1.1), spin(0)), angle).opening).toBeCloseTo(shadowAngularRadius(r), 10);
    }
  });

  it('is made of the light that circles for ever: Perlick & Tsupko (2022), equation 58', () => {
    for (const a of SPINS) for (const r of [2, 8, 23, 60]) for (const deg of [30, 60, 89]) for (const frame of ['static', 'zamo'] as const) {
      if (a === 0) continue;
      const o = observe(frame, place(rsToM(lengthRs(r)), rad(deg)), a);
      const [inner, outer] = photonOrbits(a);
      for (const angle of [0.2, 1.7, 2.9, 4.4]) {
        const { lambda, eta } = photonFrom(o, shadowEdge(o, angle).look);
        // Radius whose circling ray has this angular momentum: lambda falls steadily with the radius for a > 0.
        let [lo, hi]: [number, number] = [inner, outer];
        const sense = Math.sign(sphericalOrbit(inner, a).lambda - sphericalOrbit(outer, a).lambda);
        for (let i = 0; i < 80; i++) {
          const mid = 0.5 * (lo + hi);
          if (sense * (sphericalOrbit(lengthM(mid), a).lambda - lambda) > 0) lo = mid;
          else hi = mid;
        }
        const exact = sphericalOrbit(lengthM(lo), a);
        expect(Math.abs(Math.sqrt(Math.max(0, eta + lambda ** 2)) - Math.sqrt(Math.max(0, exact.eta + exact.lambda ** 2)))).toBeLessThan(2e-6);
      }
    }
  });

  it('separates rays that fall from rays that leave, a hundred-thousandth away on each side', () => {
    for (const a of SPINS) for (const r of [2, 8, 23, 60]) for (const deg of [0, 60, 89]) {
      const o = observe('static', place(rsToM(lengthRs(r)), rad(deg)), a);
      for (const angle of [0.3, 2, 3.4, 5]) {
        // The half-planes are those of the principal frame, where each meets the edge once.
        const p = principalObserver(o, a);
        const { opening } = shadowEdge(p, angle);
        const at = (x: number): Ray =>
          trace(photonFrom(p, { right: Math.sin(x) * Math.cos(angle), up: Math.sin(x) * Math.sin(angle), forward: Math.cos(x) }), a, { step: 0.05, maxSteps: 4000 });
        expect(at(opening * (1 - 1e-5)).fate).toBe('captured');
        expect(at(opening * (1 + 1e-5)).fate).toBe('escaped');
      }
    }
  });

  it('is displaced to the receding side, and flattened on the other, when the hole turns with the disk', () => {
    const o = observe('static', place(lengthM(46), rad(89)), spin(0.998));
    const [right, left, top] = [0, Math.PI, Math.PI / 2].map((angle) => shadowEdge(o, angle).opening * 46);
    expect(right).toBeGreaterThan(6.5);
    expect(left).toBeLessThan(2.5);
    expect(top).toBeGreaterThan(4);
  });

  it('refuses to describe circling rays without a spin', () => {
    expect(() => sphericalOrbit(lengthM(3), spin(0))).toThrow(RangeError);
  });
});

describe('events inside a step', () => {
  it('finds the sign changes of a cubic, in order, and only them', () => {
    // (f - 0.2)(f - 0.5)(f - 0.9), from its ends and derivatives.
    const p = (f: number): number => (f - 0.2) * (f - 0.5) * (f - 0.9);
    const d = (f: number): number => (f - 0.5) * (f - 0.9) + (f - 0.2) * (f - 0.9) + (f - 0.2) * (f - 0.5);
    const three = signChanges(p(0), p(1), d(0), d(1));
    expect(three).toHaveLength(3);
    [0.2, 0.5, 0.9].forEach((f, i) => expect(three[i]).toBeCloseTo(f, 12));
    // Two crossings in one step: both ends on the same side.
    const two = signChanges(1, 1, -6, 6);
    expect(two).toHaveLength(2);
    expect((two[0] ?? NaN) + (two[1] ?? NaN)).toBeCloseTo(1, 12);
    // Touching is not crossing: (f - 0.5)^2.
    expect(signChanges(0.25, 0.25, -1, 1)).toEqual([]);
    expect(signChanges(1, 2, 0.1, 0.1)).toEqual([]);
  });

  it('gives an event at a boundary to one step only', () => {
    expect(signChanges(1, 0, -1, -1)).toEqual([1]);
    expect(signChanges(0, -1, -1, -1)).toEqual([]);
    expect(signChanges(0, 1, 1, 1)).toEqual([]);
    // Reaching zero to turn back is not a crossing.
    expect(signChanges(1, 0, -2, 0)).toEqual([]);
  });

  it('loses no crossing to the end of the ray, whatever the step: the fault found in the phase A prototype', () => {
    // The same crossings must be listed whether the last step is long or short.
    for (const a of SPINS) for (const deg of [30, 75, 89]) for (const look of spreadLooks(0.3, 6)) {
      const photon = from(23, deg, a, look);
      if (verdict(photon, a).margin < 1e-3) continue;
      const stop = lengthM(1.02 * horizon(a));
      const list = (step: number): Ray => trace(photon, a, { step, maxSteps: 20000, until: lengthM(400), stop });
      const fine = list(0.01);
      for (const step of [0.05, 0.13, 0.2]) {
        const coarse = list(step);
        const inside = (r: Ray): number => r.crossings.filter((c) => c.r < 390 && c.r > 1.03 * horizon(a)).length;
        expect(inside(coarse)).toBe(inside(fine));
      }
    }
  });

  it('keeps a crossing that shares its step with the fall, and drops what would come after it', () => {
    const a = spin(0.5);
    let shared = 0;
    for (const look of spreadLooks(0.12, 9)) {
      const photon = from(23, 60, a, look);
      const whole = trace(photon, a, FINE);
      if (whole.fate !== 'captured') continue;
      for (const c of whole.crossings) {
        // Stop just below, then just above, this crossing, with a long step.
        const below = trace(photon, a, { step: 0.2, maxSteps: 500, stop: lengthM(c.r * 0.995) });
        const above = trace(photon, a, { step: 0.2, maxSteps: 500, stop: lengthM(c.r * 1.005) });
        expect(below.crossings.length).toBe(above.crossings.length + 1);
        shared++;
      }
    }
    expect(shared).toBeGreaterThan(20);
  });

  it('never crosses the plane twice in a step up to 0.2 (see docs/singularity-ii/PHYSICS.md)', () => {
    for (const a of SPINS) for (const look of spreadLooks(0.3, 6)) {
      const photon = from(8, 75, a, look);
      const h = 0.2 / Math.sqrt(Math.max(photon.eta + photon.lambda ** 2, 0) + a * a + 1);
      const { crossings } = trace(photon, a, { step: 0.05, maxSteps: 20000 });
      crossings.slice(1).forEach((c, k) => expect(c.mino - (crossings[k]?.mino ?? NaN)).toBeGreaterThan((Math.PI / 0.2) * h * 0.999));
    }
  });

  it('follows rays that lie in the plane, graze it, or start from it', () => {
    for (const a of SPINS) {
      // In the plane: no crossing, whatever the turns.
      const flat = trace(from(23, 90, a, { right: 0.25, up: 0, forward: 1 }), a, FINE);
      expect(flat.coplanar).toBe(true);
      expect(flat.crossings).toEqual([]);
      expect(flat.fate).toBe('escaped');
      expect(flat.sky?.[2]).toBe(0);
      // A hair above: it crosses, first after about half a turn, never where the camera stands.
      const grazing = trace(from(23, 90, a, { right: 0.25, up: 1e-6, forward: 1 }), a, FINE);
      expect(gap(grazing.sky, flat.sky)).toBeLessThan(1e-4);
      for (const c of grazing.crossings) expect(c.mino).toBeGreaterThan(0.01);
      // Along the plane from slightly above it.
      const low = trace(from(23, 89.9, a, { right: 0.25, up: 0, forward: 1 }), a, FINE);
      expect(low.fate).toBe('escaped');
      expect(low.crossings.length).toBeGreaterThan(0);
    }
  });

  it('passes the turning points without a jump: radius and height of a ray cut at any length', () => {
    const a = spin(0.9);
    const photon = from(23, 40, a, { right: -0.11, up: 0.14, forward: 1 });
    const whole = trace(photon, a, FINE);
    expect(whole.fate).toBe('escaped');
    expect(whole.crossings.length).toBeGreaterThanOrEqual(1);
    // The potential is positive along the way and vanishes where the ray turns.
    expect(radialPotential(photon.w, photon, a)).toBeGreaterThan(0);
    for (const step of [0.05, 0.07, 0.11, 0.19]) {
      const other = trace(photon, a, { step, maxSteps: 5000 });
      expect(other.crossings.length).toBe(whole.crossings.length);
      expect(gap(other.sky, whole.sky)).toBeLessThan(3 * step ** 4);
    }
  });

  it('sees the disk several times: direct image, then the others', () => {
    const a = spin(0.5);
    const counts = new Set<number>();
    const o = observe('static', place(lengthM(46), rad(80)), a);
    const { opening, look: edge } = shadowEdge(o, 1.4);
    const side = Math.atan2(edge.up, edge.right);
    for (const x of [1.4, 1.02, 1.0004, 1.0000003]) {
      const look = { right: Math.sin(opening * x) * Math.cos(side), up: Math.sin(opening * x) * Math.sin(side), forward: Math.cos(opening * x) };
      counts.add(trace(photonFrom(o, look), a, FINE).crossings.length);
    }
    expect(Math.max(...counts)).toBeGreaterThanOrEqual(4);
    expect(counts.size).toBe(4);
  });
});

describe('rays that are not followed to their end', () => {
  const a = spin(0.9);
  /** On the radius of a circling ray, with its constants: a double root of the potential. */
  const critical = (r: LengthM): Photon => {
    const { lambda, eta } = sphericalOrbit(r, a);
    return { lambda, eta, localEnergy: 1, w: 1 / r, dw: 0, n: [1, 0, 0], dn: [0, -lambda, Math.sqrt(eta)] };
  };

  it('says so, instead of calling them captured', () => {
    const photon = from(23, 60, a, { right: 0.02, up: 0.02, forward: 1 });
    expect(trace(photon, a, FINE).fate).toBe('captured');
    for (const maxSteps of [1, 5, 10]) {
      const cut = trace(photon, a, { step: 0.05, maxSteps });
      expect(cut).toMatchObject({ fate: 'unresolved', why: 'budget', sky: null, steps: maxSteps });
    }
    // What was found before the cut is kept: the same ray, cut just after its first crossing.
    const other = from(23, 60, a, { right: 0.12, up: -0.1, forward: 1 });
    const whole = trace(other, a, { step: 0.05, maxSteps: 4000 });
    const h = 0.05 / Math.sqrt(other.eta + other.lambda ** 2 + a * a + 1);
    const cut = trace(other, a, { step: 0.05, maxSteps: Math.ceil((whole.crossings[0]?.mino ?? NaN) / h) });
    expect(cut.fate).toBe('unresolved');
    expect(cut.crossings).toEqual(whole.crossings.slice(0, 1));
  });

  it('circles on a critical orbit until the budget runs out, crossing the plane at each half turn', () => {
    const r = lengthM(2.4);
    const photon = critical(r);
    expect(radialPotential(1 / r, photon, a)).toBeCloseTo(0, 12);
    expect(verdict({ ...photon, dw: 1e-9 }, a).margin).toBeLessThan(1e-9);
    const ray = trace(photon, a, { step: 0.05, maxSteps: 200 });
    expect(ray.fate).toBe('unresolved');
    expect(ray.crossings.length).toBeGreaterThan(2);
    // Unstable: rounding errors grow, but the first turns stay on the sphere.
    for (const c of ray.crossings.slice(0, 2)) expect(c.r).toBeCloseTo(r, 6);
  });

  it('reports numbers that are not finite, and refuses senseless settings', () => {
    const photon = from(23, 60, a, { right: 0.1, up: 0.1, forward: 1 });
    expect(trace({ ...photon, eta: NaN }, a, FINE)).toMatchObject({ fate: 'unresolved', why: 'not finite' });
    // Too large for its square: found on the way, not at the start.
    expect(trace({ ...photon, lambda: 1e200 }, a, { step: 0.1, maxSteps: 50 })).toMatchObject({ fate: 'unresolved', why: 'not finite', steps: 1 });
    expect(() => trace(photon, a, { step: 0, maxSteps: 10 })).toThrow(RangeError);
    expect(() => trace(photon, a, { step: 0.1, maxSteps: 0 })).toThrow(RangeError);
    expect(() => trace(photon, a, { step: NaN, maxSteps: 10 })).toThrow(RangeError);
  });
});
```

### `tests/unit/kerr-review.test.ts`

```ts
/**
 * Counter-examples of the review of phase B (ChatGPT, December 2026) and their family, kept for ever and
 * independent of the 168 configurations.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { horizon, staticLimit } from '@/modules/singularity/physics/kerr/metric';
import { energyFarAway, observe, photonFrom, place, principalObserver, type Frame, type Look, type Observer, type Photon } from '@/modules/singularity/physics/kerr/observer';
import { photonOrbits } from '@/modules/singularity/physics/kerr/orbits';
import { trace } from '@/modules/singularity/physics/kerr/rays';
import { barrier, radialPotential, shadowEdge, sphericalOrbit, verdict } from '@/modules/singularity/physics/kerr/shadow';
import { lengthM, spin, type LengthM, type Spin } from '@/modules/singularity/physics/units';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const RADII = [2.5, 3, 4, 6, 16, 46, 120].map(lengthM);
const deg = 180 / Math.PI;
const PLANE = Math.PI / 2;
const still = spin(0);
const LONG = { step: 0.01, maxSteps: 10000 };
const toLook = (opening: number, angle: number): Look => ({ right: Math.sin(opening) * Math.cos(angle), up: Math.sin(opening) * Math.sin(angle), forward: Math.cos(opening) });
const at = (r: LengthM, a: Spin, theta = PLANE, frame: Frame = 'static'): Observer => observe(frame, place(r, theta), a);
/** Every sense of the word tangential: right, left, up, down and between. */
const TANGENT: Look[] = [0, 0.7, PLANE, 2.2, Math.PI, 4, 3 * PLANE].map((x) => ({ right: Math.cos(x), up: Math.sin(x), forward: 0 }));

/** With light of no positive energy far away, which exists below the static limit, counted as what it is: not from the sky. */
const fateOf = (o: Observer, look: Look): string => (energyFarAway(o, look) > 0 ? verdict(photonFrom(o, look), o.spin).fate : 'captured');

describe('rays that start tangentially', () => {
  it.each([6, 16, 120])('escape at %d M without rotation, which the review found called captured', (r) => {
    const photon = photonFrom(at(lengthM(r), still), { right: 1, up: 0, forward: 0 });
    expect(trace(photon, still, LONG).fate).toBe('escaped');
    expect(verdict(photon, still).fate).toBe('escaped');
  });

  it('go to the side of the critical orbit where they start, for every spin, height and observer', () => {
    let seen = 0;
    for (const a of SPINS) for (const r of RADII) for (const theta of [0.4, 1.1, PLANE, 2.5]) for (const frame of ['static', 'zamo', 'principal'] as const) for (const look of TANGENT) {
      const photon = photonFrom(at(r, a, theta, frame), look);
      expect(photon.dw).toBe(0);
      const v = verdict(photon, a);
      const place = barrier(photon, a);
      if (place && Math.abs(photon.w / place.w - 1) < 1e-9) {
        expect(v.fate).toBe('undecided'); // on the critical orbit itself: 3 M without rotation
        continue;
      }
      seen++;
      expect(v.fate).not.toBe('undecided');
      expect(v.towards).toBe(false);
      expect(trace(photon, a, { step: 0.05, maxSteps: 4000 }).fate).toBe(v.fate);
    }
    expect(seen).toBeGreaterThan(3900);
  });

  it('have no margin problem: starting at a zero of the potential is not being on the edge of the shadow', () => {
    const photon = photonFrom(at(lengthM(16), still), { right: 1, up: 0, forward: 0 });
    expect(radialPotential(photon.w, photon, still)).toBeCloseTo(0, 14);
    // b^2 = r^3 / (r - 2), and the lowest potential is 1 - b^2 / 27.
    expect(verdict(photon, still).margin).toBeCloseTo(16 ** 3 / 14 / 27 - 1, 12);
  });

  it('change fate where they should when tilted by a hair, and agree with the ray that is followed', () => {
    for (const r of [2.5, 4, 16]) for (const tilt of [-1e-3, -1e-9, -1e-15, 1e-15, 1e-9, 1e-3]) {
      const photon = photonFrom(at(lengthM(r), still), { right: 1, up: 0, forward: tilt });
      const expected = r > 3 ? 'escaped' : 'captured';
      expect(verdict(photon, still).fate).toBe(expected);
      expect(trace(photon, still, LONG).fate).toBe(expected);
    }
  });
});

describe('the one barrier', () => {
  const each = (check: (photon: Photon, a: Spin, r: LengthM) => void): void => {
    for (const a of SPINS) for (const k of [1.02, 1.2, 1.6, 2.4, 5, 30]) for (const theta of [0.3, 1.2, PLANE]) for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) {
      const r = lengthM(k * horizon(a));
      const o = at(r, a, theta, 'zamo');
      const look = toLook(((i + 0.31) / 9) * Math.PI, ((j + 0.17) / 8) * 2 * Math.PI);
      if (energyFarAway(o, look) > 0) check(photonFrom(o, look), a, r);
      else {
        expect(r).toBeLessThan(staticLimit(a, Math.cos(theta)));
        expect(() => photonFrom(o, look)).toThrow(/no positive energy/);
      }
    }
  };

  it('is the only local minimum of the potential outside the horizon', () => {
    each((photon, a) => {
      const end = 1 / horizon(a);
      const n = 400;
      const v = Array.from({ length: n + 1 }, (_, i) => radialPotential((end * i) / n, photon, a));
      const minima = v.flatMap((x, i) => (i > 0 && i < n && x < (v[i - 1] ?? NaN) && x <= (v[i + 1] ?? NaN) ? [i / n] : []));
      expect(minima.length).toBeLessThanOrEqual(1);
      const found = barrier(photon, a);
      if (minima[0] !== undefined) expect(Math.abs((found?.w ?? NaN) / end - minima[0])).toBeLessThan(1.01 / n);
      else if (found) expect(Math.min(found.w / end, 1 - found.w / end)).toBeLessThan(1.01 / n);
      // Ends of the proof: one at infinity, a square at the horizon, K of Carter never negative.
      expect(v[0]).toBe(1);
      expect(v[n]).toBeGreaterThan(-1e-9 * (1 + photon.lambda ** 2 + Math.abs(photon.eta)));
      expect((photon.lambda - a) ** 2 + photon.eta).toBeGreaterThan(-1e-9 * (1 + photon.lambda ** 2));
    });
  });

  it('gives the fate of every ray, coming in or going out, on both sides of the photon region', () => {
    let [inside, outside, open] = [0, 0, 0];
    each((photon, a) => {
      const v = verdict(photon, a);
      expect(v.fate).not.toBe('undecided');
      const found = barrier(photon, a);
      if (!found || radialPotential(found.w, photon, a) > 0) open++;
      else if (photon.w > found.w) inside++;
      else outside++;
      if (v.margin < 1e-4) return; // winds for too long
      expect(trace(photon, a, { step: 0.05, maxSteps: 3000 }).fate).toBe(v.fate);
    });
    expect(Math.min(inside, outside, open)).toBeGreaterThan(500);
  });

  it('has the depth it announces, computed without cancellation', () => {
    each((photon, a) => {
      const found = barrier(photon, a);
      const { margin } = verdict(photon, a);
      if (!found) expect(margin).toBe(Infinity);
      else expect(Math.abs(margin - Math.abs(radialPotential(found.w, photon, a)))).toBeLessThan(1e-9 * (1 + photon.lambda ** 2 + Math.abs(photon.eta)));
    });
  });
});

describe('critical rays', () => {
  /** Exactly the constants of a circling ray, seen from another radius. */
  const asymptotic = (orbit: number, a: Spin, r: number, sense: 1 | -1): Photon => {
    const { lambda, eta } = sphericalOrbit(lengthM(orbit), a);
    const w = 1 / r;
    return { lambda, eta, localEnergy: 1, w, dw: sense * Math.sqrt(Math.max(0, radialPotential(w, { lambda, eta }, a))), n: [1, 0, 0], dn: [0, -lambda, Math.sqrt(eta)] };
  };

  it('are undecided when they head for the orbit, and decided when they leave it', () => {
    const a = spin(0.9);
    for (const orbit of [1.8, 2.4, 3.1, 3.6]) {
      for (const [r, sense] of [[20, 1], [orbit * 1.3, 1], [Math.max(1.5, orbit * 0.85), -1]] as const) {
        const v = verdict(asymptotic(orbit, a, r, sense), a);
        expect(v.towards).toBe(true);
        expect(v.margin).toBeLessThan(1e-11);
        // Rounding of the constants themselves can tip it: then the margin still says how close it was.
        expect(['undecided', 'captured', 'escaped']).toContain(v.fate);
      }
      expect(verdict(asymptotic(orbit, a, 20, -1), a)).toMatchObject({ fate: 'escaped', towards: false });
      expect(verdict(asymptotic(orbit, a, Math.max(1.5, orbit * 0.85), 1), a)).toMatchObject({ fate: 'captured', towards: false });
    }
  });

  it('are undecided on the orbit, where the followed ray circles until its budget is spent', () => {
    const photon = photonFrom(at(lengthM(3), still), { right: 1, up: 0, forward: 0 });
    expect(verdict(photon, still)).toMatchObject({ fate: 'undecided', margin: 0, towards: false });
    expect(trace(photon, still, { step: 0.1, maxSteps: 200 })).toMatchObject({ fate: 'unresolved', why: 'budget' });
  });

  it('are the only undecided ones: a millionth of a millionth away, the answer is right', () => {
    // Without rotation the edge is known exactly: sin(opening) = sqrt(27 (1 - 2/r)) / r.
    for (const r of [4, 16, 120]) {
      const edge = Math.asin(Math.sqrt(27 * (1 - 2 / r)) / r);
      for (const e of [1e-6, 1e-9, 1e-12]) {
        expect(verdict(photonFrom(at(lengthM(r), still), toLook(edge * (1 - e), 1)), still).fate).toBe('captured');
        expect(verdict(photonFrom(at(lengthM(r), still), toLook(edge * (1 + e), 1)), still).fate).toBe('escaped');
      }
      // Within rounding it may be undecided, never wrong by more than rounding.
      expect(verdict(photonFrom(at(lengthM(r), still), toLook(edge, 1)), still).margin).toBeLessThan(1e-12);
    }
  });
});

describe('the edge of the shadow, everywhere outside the horizon', () => {
  /** Synge (1966), with the branch that a camera below the orbit of light needs. */
  const synge = (r: number): number => {
    const x = Math.asin(Math.min(1, Math.sqrt(27 * (1 - 2 / r)) / r));
    return r >= 3 ? x : Math.PI - x;
  };

  it('is that of Synge at 2.5, 3, 4, 6, 16, 46 and 120 M: 111.640506 degrees at 2.5 M', () => {
    for (const r of RADII) for (const angle of [0, 1, PLANE, 2.5, Math.PI, 5]) for (const theta of [0, 0.8, PLANE]) {
      // The angle itself, as good as an arc sine lets it be next to a right angle.
      expect(Math.abs(shadowEdge(at(r, still, theta), angle).opening - synge(r))).toBeLessThan(r === 3 ? 1e-7 : 1e-11);
    }
    expect(shadowEdge(at(lengthM(2.5), still), 0).opening * deg).toBeCloseTo(111.640506, 6);
  });

  it('separates the rays that fall from those that leave, for both observers and every spin, at every place they can stand', () => {
    let behind = 0;
    for (const a of SPINS) for (const theta of [0, 0.6, 1.2, PLANE]) {
      const near = [1.02, 1.15].map((k) => k * horizon(a));
      const rest = 1.06 * staticLimit(a, Math.cos(theta));
      for (const [frame, radii] of [['zamo', [...near, ...RADII]], ['static', [rest, rest * 1.05, ...RADII.filter((r) => r > rest)]]] as const) for (const r of radii) for (const angle of [0, 0.9, PLANE, 2.4, Math.PI, 5.2]) {
        const o = at(lengthM(r), a, theta, frame);
        const principal = principalObserver(o, a);
        const { opening, look } = shadowEdge(o, angle);
        const edge = photonFrom(o, look);
        expect(verdict(edge, a).margin).toBeLessThan(1e-9 * (1 + edge.lambda ** 2 + edge.eta));
        // Just inside and just outside, moving along the half-plane of the principal frame.
        const own = shadowEdge(principal, angle).opening;
        for (const [e, fate] of [[-1e-6, 'captured'], [1e-6, 'escaped']] as const) {
          expect(fateOf(principal, toLook(own + e, angle))).toBe(fate);
        }
        if (opening > PLANE) behind++;
      }
    }
    expect(behind).toBeGreaterThan(200);
  });

  it('covers even the direction opposite to the hole, for a camera at rest next to the static limit', () => {
    // Found while checking the review: searching around the forward direction had no meaning there.
    const a = spin(0.998);
    const o = at(lengthM(1.055 * staticLimit(a, 0)), a);
    expect(verdict(photonFrom(o, { right: 0, up: 0, forward: -1 }), a).fate).toBe('captured');
    expect(trace(photonFrom(o, { right: 0, up: 0, forward: -1 }), a, LONG).fate).toBe('captured');
    // Light comes from the sky through a window on one side only.
    const [right, left] = [shadowEdge(o, 0), shadowEdge(o, Math.PI)];
    expect(Math.sign(right.look.right)).toBe(Math.sign(left.look.right));
  });

  it('is met once by each half-plane between the two principal rays, which never turn back', () => {
    for (const a of SPINS) for (const r of [1.02 * horizon(a), 2.2, 3.1, 7, 120]) for (const theta of [0.3, 1.2, PLANE]) {
      const o = principalObserver(place(lengthM(r), theta), a);
      expect(verdict(photonFrom(o, toLook(0, 0)), a)).toMatchObject({ fate: 'captured', margin: Infinity });
      expect(verdict(photonFrom(o, { right: 0, up: 0, forward: -1 }), a)).toMatchObject({ fate: 'escaped', margin: Infinity });
      for (const angle of [0, 1.3, 2.9, 4.5]) {
        const fates = Array.from({ length: 181 }, (_, i) => fateOf(o, toLook((i * Math.PI) / 180, angle))).filter((f) => f !== 'undecided');
        expect(fates.filter((f, i) => i > 0 && f !== fates[i - 1])).toEqual(['escaped']);
      }
    }
  });

  it('meets the photon region: an observer on a circular orbit of light sees the edge straight to the side', () => {
    for (const a of SPINS) {
      const [inner, outer] = photonOrbits(a);
      // The outer orbit turns against the hole: light received from it comes along the plane, without radial motion.
      for (const r of [inner, outer]) {
        const o = at(r, a, PLANE, 'principal');
        const sides = [0, Math.PI].map((angle) => Math.abs(shadowEdge(o, angle).opening - PLANE));
        expect(Math.min(...sides)).toBeLessThan(2e-6);
      }
    }
  });
});

describe('the spheres where a ray stops', () => {
  const look = (forward: number, right = 0): Look => ({ right, up: 0, forward });
  const from = (r: number, l: Look, a = still): Photon => photonFrom(at(lengthM(r), a), l);
  const SHORT = { step: 0.1, maxSteps: 100 };

  it('ends at once a ray that starts on the outer one and goes out: the case of the review', () => {
    const ray = trace(from(16, look(-1)), still, { ...SHORT, until: lengthM(16) });
    expect(ray).toMatchObject({ fate: 'escaped', why: null, steps: 0, crossings: [] });
    // It has not moved: the direction is that of the camera.
    expect(ray.sky).toEqual([1, 0, 0]);
  });

  it('ends at once a ray that starts on the inner one and goes in', () => {
    expect(trace(from(16, look(1)), still, { ...SHORT, stop: lengthM(16) })).toMatchObject({ fate: 'captured', steps: 0 });
  });

  it('follows a ray that comes in from either of them, and ends it when it returns', () => {
    const through = trace(from(16, look(1, 0.7)), still, { ...LONG, until: lengthM(16) });
    expect(through.fate).toBe('escaped');
    expect(through.steps).toBeGreaterThan(50);
    expect(trace(from(16, look(1)), still, { ...LONG, until: lengthM(16) }).fate).toBe('captured');
    expect(trace(from(2.6, look(-1)), still, { ...LONG, stop: lengthM(2.6) }).fate).toBe('escaped');
    // Out from the inner sphere, turned back by the barrier, and in again.
    const back = trace(from(2.6, look(-0.05, 1)), still, { ...LONG, stop: lengthM(2.6) });
    expect(back.fate).toBe('captured');
    expect(back.steps).toBeGreaterThan(2);
  });

  it('comes back within the first step if it must: a chord just under the surface', () => {
    const ray = trace(from(16, look(1e-3, 1)), still, { step: 0.2, maxSteps: 50, until: lengthM(16) });
    expect(ray).toMatchObject({ fate: 'escaped', steps: 1 });
    expect(ray.sky?.[0]).toBeGreaterThan(0.99);
  });

  it('uses the acceleration when there is no radial speed', () => {
    // Above 3 M a tangential ray leaves; below, it falls.
    expect(trace(from(16, look(0, 1)), still, { ...SHORT, until: lengthM(16) })).toMatchObject({ fate: 'escaped', steps: 0 });
    expect(trace(from(16, look(0, 1)), still, { ...LONG, stop: lengthM(16) }).fate).toBe('escaped');
    expect(trace(from(2.5, look(0, 1)), still, { ...SHORT, stop: lengthM(2.5) })).toMatchObject({ fate: 'captured', steps: 0 });
    expect(trace(from(2.5, look(0, 1)), still, { ...LONG, until: lengthM(2.5) }).fate).toBe('captured');
    // On the circular orbit itself it stays on the sphere: neither in nor out.
    expect(trace(from(3, look(0, 1)), still, { ...SHORT, until: lengthM(3) })).toMatchObject({ fate: 'unresolved', why: 'budget' });
  });

  it('refuses a ray that starts outside, and spheres in the wrong order, instead of running out of steps', () => {
    for (const forward of [-1, 1]) {
      expect(() => trace(from(16, look(forward)), still, { ...SHORT, until: lengthM(15.9) })).toThrow(/outside the space/);
      expect(() => trace(from(16, look(forward)), still, { ...SHORT, stop: lengthM(16.1) })).toThrow(/outside the space/);
      expect(trace(from(16, look(forward)), still, { ...SHORT, until: lengthM(16.1), stop: lengthM(15.9) }).fate).toBe(forward > 0 ? 'captured' : 'escaped');
    }
    expect(() => trace(from(16, look(1)), still, { ...SHORT, until: lengthM(20), stop: lengthM(20) })).toThrow(/horizon < stop < until/);
    expect(() => trace(from(16, look(1)), still, { ...SHORT, stop: lengthM(2) })).toThrow(/horizon < stop < until/);
  });

  it('counts a crossing of the plane that happens on the sphere itself, and none beyond', () => {
    const a = spin(0.5);
    const photon = photonFrom(at(lengthM(23), a, 1.1), { right: 0.3, up: -0.3, forward: 1 });
    const whole = trace(photon, a, LONG);
    const first = whole.crossings[0];
    expect(first).toBeDefined();
    if (!first) return;
    const cut = (r: number, step: number): number => trace(photon, a, { step, maxSteps: 5000, stop: lengthM(r) }).crossings.length;
    for (const step of [0.01, 0.1]) {
      // On either side of it, by a millionth: beyond the error of the step.
      expect(cut(first.r * (1 - 1e-6), 0.01)).toBe(1);
      expect(cut(first.r * (1 + 1e-6), 0.01)).toBe(0);
      expect(cut(first.r * 0.99, step)).toBe(1);
      expect(cut(first.r * 1.01, step)).toBe(0);
    }
    // Exactly together, rounding chooses: the crossing is seen once or not at all, never twice.
    expect([0, 1]).toContain(cut(first.r, 0.01));
  });
});

describe('close to the hole, under 4 M', () => {
  interface Known { spin: number; r: number; theta: number; frame: Frame; look: [number, number, number]; fate: string; sky: [number, number, number] | null; first: [number, number] | null }
  const { until, rays } = JSON.parse(readFileSync('tests/unit/fixtures/kerr-inner.json', 'utf8')) as { until: number; rays: Known[] };

  it('agrees with rays followed in other coordinates, by other equations: fate, sky, first crossing', () => {
    expect(rays.length).toBeGreaterThan(600);
    expect(rays.filter((q) => q.look[2] === 0).length).toBeGreaterThan(150);
    for (const q of rays) {
      const a = spin(q.spin);
      const photon = photonFrom(at(lengthM(q.r), a, q.theta, q.frame), { right: q.look[0], up: q.look[1], forward: q.look[2] });
      expect(verdict(photon, a).fate).toBe(q.fate);
      const ray = trace(photon, a, { step: 0.02, maxSteps: 8000, until: lengthM(until) });
      expect(ray.fate).toBe(q.fate);
      if (q.sky) expect(Math.hypot(...q.sky.map((x, i) => x - (ray.sky?.[i] ?? NaN)))).toBeLessThan(1e-5);
      if (q.first) expect(Math.abs((ray.crossings[0]?.r ?? NaN) / q.first[0] - 1)).toBeLessThan(1e-4);
    }
  });
});
```

---

## Annexe E. Résultats bruts

```json
{
 "rays": 336,
 "other_fate": 0,
 "crossings": 584,
 "left_out_kerr_schild_unsure": 9,
 "radius": [
  1.2183587472236468e-11,
  1.7699264276416226e-10,
  1.084999529110667e-09,
  4.575731238354308e-09
 ],
 "azimuth": [
  5.656874968451575e-11,
  1.4038820439488123e-09,
  7.011428270077718e-09,
  1.4242857782065244e-08
 ]
}
```

```json
{
 "examined": 5089,
 "wrong_reference": [
  {
   "ray": 567,
   "spin": -0.998,
   "r_obs": 4.0,
   "inclination": 75.0,
   "lowest_potential": 1.921976812083775e-06,
   "truth": "captured",
   "kerr_schild": "escaped",
   "reference_uncertainty": null
  },
  {
   "ray": 13193,
   "spin": -0.998,
   "r_obs": 46.0,
   "inclination": 75.0,
   "lowest_potential": 1.893957816582669e-06,
   "truth": "captured",
   "kerr_schild": "escaped",
   "reference_uncertainty": null
  },
  {
   "ray": 13499,
   "spin": -0.998,
   "r_obs": 46.0,
   "inclination": 89.0,
   "lowest_potential": 6.590134969044658e-07,
   "truth": "captured",
   "kerr_schild": "escaped",
   "reference_uncertainty": null
  },
  {
   "ray": 18711,
   "spin": 0.998,
   "r_obs": 46.0,
   "inclination": 85.0,
   "lowest_potential": 2.61186223303951e-06,
   "truth": "captured",
   "kerr_schild": "escaped",
   "reference_uncertainty": null
  },
  {
   "ray": 19636,
   "spin": -0.998,
   "r_obs": 120.0,
   "inclination": 85.0,
   "lowest_potential": 2.13828644494075e-06,
   "truth": "captured",
   "kerr_schild": "escaped",
   "reference_uncertainty": null
  }
 ]
}
```

`inner-summary.json`

```json
{
 "rays": 5030,
 "tangential": 1632,
 "verdict_wrong": 0,
 "verdict_undecided": 0,
 "trace_wrong": 0,
 "trace_unresolved": 0,
 "sky": {
  "count": 2214,
  "median": 2.645269839030772e-9,
  "p99": 3.019457281769645e-8,
  "worst": 0.000009109117840996959
 },
 "first": {
  "count": 2706,
  "median": 2.9743585372443704e-10,
  "p99": 2.9533869683184832e-8,
  "worst": 0.00003698063138402041
 }
}
```

`halfplanes.json`

```json
{
 "static": {
  "half_planes": 7440,
  "ok": 7056,
  "backward falls": 384,
  "first_exceptions": [
   [
    [
     -0.998,
     2.11,
     60,
     0
    ],
    [
     -0.998,
     2.11,
     60,
     15
    ],
    [
     -0.998,
     2.11,
     60,
     30
    ]
   ]
  ]
 },
 "zamo": {
  "half_planes": 8736,
  "ok": 8736,
  "first_exceptions": []
 },
 "principal": {
  "half_planes": 8736,
  "ok": 8736,
  "first_exceptions": []
 }
}
```

`boundaries.json`

```json
{
 "step": 0.1,
 "boundary_rays": 324,
 "different": [],
 "by_place": {
  "until inside": {
   "invalid": 54
  },
  "stop inside": {
   "escaped": 31,
   "captured": 23
  },
  "until on": {
   "escaped": 36,
   "captured": 18
  },
  "stop on": {
   "escaped": 27,
   "captured": 27
  },
  "until outside": {
   "escaped": 34,
   "captured": 20
  },
  "stop outside": {
   "invalid": 54
  }
 },
 "wound_rays": 192,
 "more_than_three": 86,
 "crossings_beyond": 169,
 "most": 9,
 "other_count": 3,
 "other_count_at": [
  {
   "cpu": 5,
   "gpu": 4,
   "spin": 0,
   "fate": "captured",
   "lastRadii": [
    2.9458333268067447,
    2.0137954508208384
   ],
   "shaderThird": 2.99786114692688,
   "relativeDistanceToEdge": 0.000001
  },
  {
   "cpu": 3,
   "gpu": 4,
   "spin": 0.9,
   "fate": "captured",
   "lastRadii": [
    2.79951261205395,
    2.6528735078363628
   ],
   "shaderThird": 2.6530568599700928,
   "relativeDistanceToEdge": 0.00009999999999999999
  },
  {
   "cpu": 7,
   "gpu": 6,
   "spin": 0.998,
   "fate": "captured",
   "lastRadii": [
    1.103373626394949,
    1.0889187082279395
   ],
   "shaderThird": 1.1115076541900635,
   "relativeDistanceToEdge": 0.000001
  }
 ],
 "kept": 487,
 "worst_kept_radius": 0.0004818921579250457,
 "worst_kept_azimuth": 0.00251853572069061
}
```

`rounding.json`

```json
{
 "rays": 12000,
 "unit": "2^-53, times r^2/delta + local energy",
 "bound": 16,
 "median": 0.11127973682283672,
 "p99": 1.1043296001995266,
 "p999": 1.6342299416194608,
 "worst": 2.0511002322312546,
 "worst_cases": [
  {
   "error": 2.0511002322312546,
   "r_over_horizon": 82.83360797279623,
   "spin": 0.5
  },
  {
   "error": 1.9098297787348248,
   "r_over_horizon": 28.457729741251377,
   "spin": 0.5
  },
  {
   "error": 1.8744412475372578,
   "r_over_horizon": 78.49114129278254,
   "spin": 0.9
  },
  {
   "error": 1.8702074810505813,
   "r_over_horizon": 81.07270173094895,
   "spin": -0.998
  },
  {
   "error": 1.8279500410835154,
   "r_over_horizon": 60.7586418687924,
   "spin": 0.998
  }
 ]
}
```
