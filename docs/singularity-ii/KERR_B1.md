# SINGULARITY II, phase B.1 : corrections de KERR

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `a775b55` (phase B). Réponse à la revue de ChatGPT, qui a donné une validation conditionnelle à la phase B. **L'image, le son et les shaders d'AETHER n'ont pas changé**, et rien n'est branché. La phase C n'est pas commencée.

## En bref

- **Les contre-exemples de la revue sont tous exacts.** Reproduits avant toute modification.
- **Le défaut principal était plus large que signalé.** Face à une référence indépendante, l'ancien verdict se trompait pour 480 rayons sur 5 030 près du trou noir, tous des départs tangentiels. Il n'en reste aucun.
- **`trace`, qui suit le rayon, n'avait pas ce défaut** : 0 erreur sur les mêmes 5 030 rayons, avant comme après.
- **Aucun résultat de la matrice des 168 configurations n'a changé.** Elle ne pouvait pas voir ces défauts : aucun rayon n'y partait tangentiellement, aucune caméra n'y était sous 4 GM/c².
- En cherchant, **cinq autres défauts** ont été trouvés. Ils sont dits plus bas.

## Contre-exemples de la revue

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

## Causes réelles

1. **Verdict.** Le code cherchait le minimum du potentiel W *entre la caméra et l'horizon* et testait son signe. Pour un départ tangentiel, ce minimum est au départ même et vaut exactement zéro en théorie. Le signe testé était celui d'un arrondi.
2. **Bord de l'ombre.** `shadowEdge` s'appuie sur ce verdict. Sous la sphère des photons, le bord est au-delà de 90° ; la dichotomie butait sur 90°, là où le verdict devenait faux.
3. **Frontières.** Le début d'un pas appartient au pas précédent, ce qui est juste au milieu d'un trajet. Au tout premier pas, il n'y a pas de pas précédent : l'arrivée sur la surface n'était comptée par personne.

## Corrections

**Le verdict repose maintenant sur une propriété démontrée** : hors de l'horizon, W a au plus un minimum local, w\*. S'il est négatif, il forme une barrière infranchissable, et **le côté où se trouve la caméra décide, quel que soit le sens de départ**. S'il est positif, le rayon ne fait jamais demi-tour et son sens décide. Démonstration, racines simples et doubles, trajets asymptotiques : [PHYSICS.md](PHYSICS.md), § 3.

**Aucun epsilon choisi pour faire passer un cas.** Les départs tangentiels tombent dans le cas général. Une tolérance n'existe que pour les rayons qui visent l'orbite critique à l'arrondi près. Elle vient d'une mesure : le pire arrondi, sur 12 000 rayons face à 40 chiffres, est de 2,1 unités, et la borne est fixée à 16. Mon premier choix, 64 unités sans tenir compte de l'horizon, était faux ; la mesure l'a montré avant qu'il ne serve.

**Le bord de l'ombre se cherche dans un autre repère**, le seul où l'on sait qu'il est rencontré une fois et une seule (Perlick et Tsupko 2022, § de l'équation 45). Le domaine n'a pas été réduit : tout observateur hors de l'horizon.

**Les frontières ont des règles écrites** : [CONVENTIONS.md](CONVENTIONS.md). Partir hors du domaine est désormais une erreur.

## Trouvé en plus de la revue

1. **Près de la limite statique, le trou noir peut couvrir jusqu'à la direction opposée.** Corriger le seul verdict n'aurait pas suffi : la recherche du bord y était mal posée pour un observateur immobile. 384 demi-plans sur 7 440 concernés, tous à 2,2 GM/c² ou moins. Aucune position de la caméra d'AETHER n'y est.
2. **Le « maximum de 5,2 pixels » de la phase B n'était pas un déplacement.** L'estimation linéaire n'y a pas de sens, et aucune direction voisine ne mène au point erroné. Sur le disque, 4,1 devient 3,3 une fois résolu exactement. L'estimation tient à un dixième près pour 99,8 % des rayons et 99,6 % des passages.
3. **Quelques listes de passages différaient de la référence**, ce que la phase B ne disait pas : 2 sur 36 000 au pas 0,1. Toujours un passage au ras de l'horizon, sous tout disque possible.
4. **Hawking 1975 et la page de l'UAI** portaient le même statut inexact que les trois sources signalées.
5. **« Partielle » avait deux sens**, l'un dans PHYSICS.md, l'autre au registre. Deux lignes de PHYSICS.md alignées.

## Avant et après

| Contrôle | Avant | Après |
| --- | --- | --- |
| Verdict jusqu'à 4 GM/c², face à Kerr-Schild, 5 030 rayons | 480 faux | **0** |
| Dont départs tangentiels, 1 632 | 480 faux | **0** |
| Rayon suivi, mêmes rayons | 0 faux | 0 |
| Bord de l'ombre à spin nul, sept distances, face à Synge | Faux à 2,5 | 10⁻¹¹ rad ; 10⁻⁷ à 3 GM/c² |
| Départs sur ou près d'une frontière, shader contre TypeScript | Non contrôlé | 324 sur 324 |
| Matrice, 36 000 rayons, pas 0,1 | 0 mal classé, 0 non résolu | Identique, chiffre pour chiffre |

149 rayons sur 5 179 ont été écartés de la référence intérieure : 64 posés exactement sur l'orbite critique, 85 dont Kerr-Schild n'était pas sûr lui-même.

## Tests ajoutés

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

## Conséquences pour la suite

- **Architecture.** `verdict` a trois issues au lieu de deux, et l'appelant doit traiter la troisième. `shadowEdge` compte son angle dans le repère principal. `trace` peut lever une erreur. Rien n'utilise encore ces fonctions dans l'application : aucun coût aujourd'hui.
- **Phase D.** Si le shader arrête un rayon tôt pour gagner du temps, il devra employer la barrière, avec une tolérance refaite pour la simple précision. Et décider combien d'images du disque il trace : le shader de diagnostic ne garde la place que des trois premières.
- **Observateur** : statique pour la phase D, ZAMO gardé comme référence.

## Incertitudes restantes

- **Les démonstrations sont internes.** ChatGPT a donné un avis favorable à celle de Sturm. Celle de la barrière unique est nouvelle dans ce dossier, et aucune n'a été relue par un physicien.
- **Un même assistant** a écrit le code, les références et ce rapport.
- La tolérance d'arrondi est mesurée, pas prouvée.
- **Aucune mesure sur une vraie carte graphique.** Les conclusions sur les sinus et cosinus ne valent que pour le rendu logiciel SwiftShader.
- Les positions au-delà du troisième passage dans le shader, et du quatrième dans `rays.ts`, ne sont comparées à aucune référence.
- L'estimation en pixels n'est pas une mesure de ce qu'une personne percevrait.

## Phase C : les huit configurations

Confirmées dans [DISK_PROFILE.md](../DISK_PROFILE.md) : les six existantes, plus **8 r_s avec un bord interne à 6 r_s** et **presque par la tranche, même caméra, bord interne à 6 r_s**. Avant, après et différence amplifiée, à exposition identique ; série complémentaire pour le profil thermique. **E-17 reste ouvert.** Les trois traitements de l'éclat restent en phase D.
