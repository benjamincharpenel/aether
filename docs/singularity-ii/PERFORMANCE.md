# Performances : étude et protocole

> **Aucune mesure sur une vraie carte graphique.** Les durées ci-dessous viennent d'un rendu logiciel. Elles comparent des méthodes entre elles, sur un processeur. Elles ne prédisent pas une carte.

## Ce qui a été mesuré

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

> **Depuis D.3, le moteur de Kerr est celui de l'application.** Coût à jour : [KERR_D3.md](KERR_D3.md), § 9.
>
> **Depuis D.2**, il affine l'anneau. Rendu logiciel, 860 × 360, qualité Haute, rotation 0,9 : 356 ms de face et 614 de près, contre 482 et 1 160 pour le moteur actuel. [KERR_D2.md](KERR_D2.md).

## La page de mesure

`research/kerr/gpu/bench.html` : un fichier, sans installation ni réseau. Il mesure neuf variantes, deux vues, en 1920 × 1080 et 3440 × 1440, et rend un résultat à copier.

**À faire juste avant le déploiement** (essai M2 de la [liste](../RELEASE_CHECKLIST.md)), sur la RTX 4070 Ti Super, puis si possible sur une carte intégrée et un téléphone. Rien n'attend cette mesure d'ici là :

1. Fermer les autres applications, brancher l'alimentation.
2. Ouvrir le fichier dans Chrome ou Edge. Vérifier que la ligne « Carte » nomme bien la carte graphique.
3. Lancer, laisser l'onglet au premier plan, copier le résultat.
4. Recommencer une fois : deux résultats proches valent mieux qu'un.

Décision attendue de cette mesure :

| Résultat, Kerr au pas 0,1, 3440 × 1440, de près | Suite |
| --- | --- |
| Moins de 8 ms | Qualité Ultra par défaut possible |
| 8 à 16 ms | Conforme à l'objectif de 60 images par seconde |
| Plus de 16 ms | Demi-définition hors de l'anneau, à étudier avant publication |

## Trois coûts à distinguer

| | Ce que l'on mesure | Où |
| --- | --- | --- |
| **Banc isolé** | Un shader seul, en boucle, sans rien d'autre | `bench.html`. Ce que le fondateur mesurera sur sa RTX |
| **Coût du shader dans l'application** | Le même, avec le ciel, les textures réelles et l'anneau affiné | Phase D |
| **Coût de l'application** | Tout : halo, tons, interface, navigateur | `npm run measure`, phases D et E |

Un bon résultat au banc ne garantit pas 60 images par seconde dans l'application.

**La page de mesure date de la phase A.** Elle utilise l'observateur ZAMO et les fonctions trigonométriques de la carte. Les corrections de la phase B n'y sont pas, volontairement, pour ne pas changer l'outil pendant que vous l'utilisez. Elles ajoutent une douzaine d'opérations par événement, et non par pas : *l'effet attendu est faible, il n'est pas mesuré*.

## Points étudiés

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

## Qualités proposées

| | Basse | Moyenne | Haute | Ultra |
| --- | --- | --- | --- | --- |
| Pas, en radians | 0,2 | 0,15 | 0,1 | 0,07 |
| Erreur de direction, centile 99 | 2,2 × 10⁻⁴ | *entre les deux* | 9 × 10⁻⁵ | *simple précision* |
| Rayons de plus près de l'anneau | 0 | 4 | 7 | 7 |

**Cohérence scientifique.** La qualité ne change que le pas, la définition et le lissage. Jamais le spin, le profil du disque, les décalages ni les valeurs affichées, qui viennent toutes du processeur en double précision. Un test le vérifiera : mêmes mesures à l'écran dans les quatre qualités.

**Une version allégée sans relativité n'est pas proposée.** Une ombre simplement déplacée se trompe de 11 % à spin 0,9 : ce serait changer le sens de l'image sans le dire.

## Écrans ultra-larges

3440 × 1440 représente 2,4 fois les pixels du 1080p. Le mode automatique ajuste déjà la définition entre 0,4 et 1.
