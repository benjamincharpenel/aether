# Phase D.3.1 : consolidation du moteur de Kerr

> **BROUILLON : mesures en cours.** Les tableaux vides et les passages entre @@ seront remplis à partir des résultats bruts.

> 25 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `e3374a7`. **v0.3.0-dev.11.** Tout est mesuré en rendu logiciel (SwiftShader) : aucune durée ne vient d'une carte graphique. Aucune relecture humaine à ce jour.
>
> Les tableaux chiffrés sont écrits par `node research/kerr/d31/report.mjs` à partir des résultats bruts. Aucun nombre n'y est recopié à la main.

## 1. En bref

**ChatGPT avait raison sur les quatre points.** En les vérifiant, trois défauts de plus sont apparus.

| Observation | Verdict | Ce qui change |
| --- | --- | --- |
| 3.1 Scintillement « à un demi-point près » | **Confirmée.** Le rapport contredisait ses propres chiffres. *Trouvé en plus* : les films comparés n'étaient pas synchronisés | Mesure refaite, conclusion réécrite |
| 3.2 Convergence spatiale | **Confirmée.** L'erreur annoncée pour 1 024 images était celle du pas d'intégration | Deux erreurs mesurées séparément, jusqu'à 4 096 échantillons |
| 3.3 Le magenta encore lu dans une couleur | **Confirmée** | Une sortie de mesure : lumière et état des mêmes rayons |
| 3.4 Entrées incohérentes encore acceptées | **Confirmée, et plus large** : 69 cas sur 120, et non trois | Aucune conversion implicite |
| *Trouvé en plus* : courbure coupée, « à moins d'un centième de pixel » | **Faux**, jamais mesuré | 0,06 pixel au pire, mesuré et dit |

**L'image n'a pas changé** : les 48 vues de référence sont identiques au bit près.

| Développé | Testé | Démontré | Approché | Inconnu |
| --- | --- | --- | --- | --- |
| Sortie de mesure ; pixels complets, partiels, inconnus ; contrôles d'entrée ; noms des commandes ; textes | Tout, en rendu logiciel, dans Chromium | Le partage Doppler et gravitation, et les deux tailles de l'horizon, vérifiés contre la métrique | Le moteur au bord de l'ombre, § 3 et 4 ; la courbure coupée, § 6 ; le disque sans épaisseur | Une vraie carte graphique ; l'erreur vraie de la référence, seulement estimée ; l'effet sur une personne |

## 2. Décisions du fondateur, enregistrées

Moteur de Kerr principal ; 29 références nouvelles à côté des 19 ; disque plus fin par la tranche ; direction artistique ; trois traitements de la lumière, AETHER par défaut ; curseur signé ; suivi de la dernière orbite stable ; ancien moteur en secours. Voir [DECISIONS.md](../DECISIONS.md), 94 à 106, et [KERR_D3.md](KERR_D3.md), annoté.

## 3. Scintillement

### 3.1 Les écarts de D.3, recalculés depuis ses données brutes

Aller-retour d'un pixel en trois images, centile 99, 60 images par seconde, en % de l'échelle d'éclat :

<!-- data:gaps-before -->
<!-- /data:gaps-before -->

ChatGPT a lu 0,80 et 1,00 pour deux de ces lignes, à partir de nombres arrondis dans le dossier ; les données brutes donnent les valeurs ci-dessus. Sa conclusion ne change pas.

### 3.2 Les séries n'étaient pas au même instant

Dans D.3, le gaz avançait d'un dessin au suivant, d'une série à l'autre. Le moteur et sa référence suivaient la même caméra et la même rotation, **mais le gaz était ailleurs** : 2,1 r_s/c plus tard pour la référence, soit un vingt-deuxième de tour au bord d’un disque sans rotation. Les filaments qui passent sur l'anneau n'étaient donc pas les mêmes.

**Corrigé.** Chaque dessin reçoit un instant absolu. Après chaque dessin, l'instant, la rotation, la place de la caméra, le bord du disque, le pas et le budget sont *relus dans les réglages du shader* et comparés à ceux du film. Un seul écart arrête la mesure. À 120 images par seconde, une image sur deux tombe exactement sur un instant de la série à 60.

### 3.3 Mesure refaite

Référence de 256 images décalées, au lieu de 64. Deux références de 64, à deux grilles différentes, disent ce qu'une telle référence vaut. Une dernière série remet le défaut de synchronisme, seul.

<!-- data:flicker -->
<!-- /data:flicker -->

<!-- data:flicker-words -->
<!-- /data:flicker-words -->

<!-- data:states -->
<!-- /data:states -->

![Scintillement](../../research/kerr/figures/d31-flicker.png)

### 3.4 Pourquoi le moteur est parfois *sous* la référence

**Les quatre films signalés, avec une référence de plus en plus fine** :

<!-- data:finer -->
<!-- /data:finer -->

Trois explications possibles, donc trois mesures, sur les mêmes pixels et aux mêmes instants. **Contraste local** : différences entre pixels voisins, rapportées à celles de la référence. Moins de 1 : des détails sont perdus. Plus de 1 : il y a des détails faux.

<!-- data:detail -->
<!-- /data:detail -->

@@DETAIL@@

### 3.5 Ce que l'on peut dire, et ce que l'on ne peut pas dire

@@FLICKERSAY@@

## 4. Convergence

**L'erreur de méthode de D.3.** Ses deux références, « 1 024 » et « fine », avaient la même grille de 32 × 32 décalages. Seul le pas changeait. La colonne « erreur de la référence de 1 024 » mesurait donc l'intégrateur.

**Ici, une seule chose change à la fois** : la grille, au pas de 0,1 ; puis le pas, sur une même grille. Écart quadratique moyen au bord de l'ombre, à deux pixels au plus, en % de l'échelle d'éclat, images de 240 × 180 :

<!-- data:grid -->
<!-- /data:grid -->

<!-- data:grid-words -->
<!-- /data:grid-words -->

**Quatre erreurs, à ne pas confondre :**

| Erreur | Comment elle est mesurée |
| --- | --- |
| D'intégration | Même grille de 256, pas de 0,1 puis 0,05 puis 0,025 |
| D'échantillonnage spatial | Même pas, grilles de 256, 1 024 et 4 096 |
| Du moteur temps réel | Moteur contre la meilleure estimation : grille de 4 096, corrigée de l'effet du pas |
| Résiduelle de la référence | Dispersion des quatre quarts entrelacés de la grille de 4 096, divisée par deux. *C'est une estimation*, qui suppose ces quarts indépendants |

**Configurations retenues** : les dix-huit de D.3, toutes jusqu'à 4 096, pour rester comparables ; plus deux au contact, à 2 r_s dans le plan, aux deux rotations extrêmes, là où l'ombre est la plus grande et la lumière la plus déviée. Aucune n'a été écartée pour son coût.

![Convergence de la grille](../../research/kerr/figures/d31-grid.png)

![Convergence du pas](../../research/kerr/figures/d31-step.png)

@@CONVSAY@@

## 5. États du moteur, et E-24

### 5.1 Une sortie de mesure

`uShow` a une quatrième valeur. Le shader y écrit la lumière avant toute exposition et, dans le quatrième nombre, l'état *des rayons dont cette lumière est faite*. Les références suréchantillonnées et les films s'en servent à chaque image, à chaque décalage. Un rayon sans réponse est écarté parce que le moteur le dit. Un test lit tous les scripts de `research` et refuse qu'un état soit déduit d'une couleur, sauf dans `counter.mjs`, qui démontre le défaut.

**Rien n'a changé dans l'image** : vérifié au bit près sur les 48 références.

### 5.2 Complet, partiel, inconnu

Tolérance de 5 % conservée, surveillance dès 3 %. Chaque pixel est d'un des trois genres, et le diagnostic peint les partiels en violet, plus vif dès 3 %.

<!-- data:lost -->
<!-- /data:lost -->

**Les deux pixels inconnus de la qualité Basse**, avant le doublement du budget, retrouvés au même endroit :

<!-- data:unknown -->
<!-- /data:unknown -->

Après le doublement, aucun pixel partiel ni inconnu dans ces images. La tolérance ne sert donc plus, dans ces vues ; elle reste, pour les autres.

### 5.3 E-24

| Entrée | Avant | Maintenant |
| --- | --- | --- |
| `height.blur: null` | Accepté, lu comme 0 | **Refusé** |
| `height.blur: "0"` | Accepté, lu comme 0 | **Refusé** |
| `sinTheta` négatif | Accepté | **Refusé** : entre les pôles, il ne l'est jamais. L'autre côté de l'axe se dit par l'azimut |
| Texte, liste, objet `Number`, `true`, champ absent, sur r, θ, φ, hauteur, vitesse, visée, photon | 59 cas acceptés | **Refusés** |
| cos θ = 2, quand seul le rayon est donné | Accepté, refusé seulement plus loin | **Refusé tout de suite** |
| Vitesse d'un autre référentiel ; référentiel inconnu | Acceptés | **Refusés** |
| Hauteur sous 10⁻⁸⁰, la limite vérifiée | Acceptée par copie | **Refusée**, comme par `placeAbove` |

**Contrat TypeScript.** Les types interdisent déjà `null` et `"0"`. Ils ne protègent ni d'un `as`, ni d'un fichier JSON, ni d'un script. La règle retenue : *un nombre d'entrée est un nombre fini, sans conversion*, vérifié aux deux portes, le lieu et le photon. Coût : quelques comparaisons par observateur, rien par pas de rayon.

**Préservé, par des tests** : 10⁻⁸⁰ GM/c² au-dessus de l'horizon ; un rayon qui s'arrondit à l'horizon ; les pôles ; les incertitudes valides, si grandes soient-elles ; 6 216 lieux.

**Reste possible** : échanger deux hauteurs trop petites pour changer le rayon ; un objet dont un champ change de valeur entre deux lectures.

## 6. Courbure coupée : l'erreur de l'approximation

Couper la courbure suit la lumière autour d'un trou noir 100 000 fois moins massif, vu d'autant plus loin. Ce n'est pas une ligne droite. Comparé à une vraie droite, aux pires endroits de l'application : 2, 3, 8, 23 et 250 r_s ; cinq inclinaisons, plan et pôle compris ; rotations −0,998, 0 et 0,998 ; rayons passant à un demi-millième du rayon de l'horizon.

<!-- data:straight -->
<!-- /data:straight -->

- **La déviation suit la loi attendue**, 4 × 10⁻⁵/b radian, b en GM/c². Elle est la plus forte contre l'horizon d'un trou noir presque extrême, le plus petit.
- **D.3 annonçait « moins d'un centième de pixel ». C'était faux**, d'un facteur six au pire. Cela reste invisible.
- **Limites, dites dans l'application** : la tache noire n'est plus une ombre mais l'horizon, dessiné comme une boule de rayon r₊ ; les vitesses, le flux et les mesures restent ceux du modèle complet ; aucun trou noir ne se comporte ainsi.

## 7. Doppler et gravitation : convention ZAMO, aux trois niveaux

| Niveau | Ce qui est dit |
| --- | --- |
| Découverte | Le gaz va vite, et il est au fond d'un creux. On peut couper l'une ou l'autre chose, pour voir ce que chacune apporte |
| Passionné | Autour d'un trou noir qui tourne, deux mouvements s'ajoutent : le gaz sur son orbite, et l'espace qui l'emporte. Les deux vont à l'effet Doppler. C'est une convention : seul l'effet total se mesure |
| Expert | g = (N/N_obs) × √(1 − β²)/(1 − Ωλ) ; 1 − Ωλ = (1 − ωλ)(1 − β cos ψ). N est l'horloge du ZAMO, et non α, que Poppins ne distingue pas de la rotation a. Définition du référentiel, raison du choix, limite |

**Vérifié contre la métrique** : le produit des deux facteurs est le facteur total à 10⁻¹⁰ près, à sept rotations. Et la raison du choix : sous la limite statique, où le disque descend au-delà d'une rotation de 0,94, aucun observateur immobile n'existe.

## 8. Horizon : deux tailles, une image

Le tour de l'horizon à l'équateur vaut 2π r_s, quelle que soit la rotation, à masse égale. La coordonnée r, elle, passe de 1 r_s à 0,53 r_s à 0,998. **Pourquoi** : loin du trou noir, r mesure le tour des cercles, 2πr. Près de lui, la rotation agrandit ce tour. Un même tour porte donc un r plus petit. Ni l'un ni l'autre n'est la taille de la tache noire, un angle qui dépend de l'endroit d'où l'on regarde.

Dit sous les valeurs calculées, dans Observer et dans l'Atlas. Vérifié : tour à l'équateur constant, tour par les pôles plus petit, donc une surface aplatie.

## 9. Commandes et textes

| Où | Avant | Français | Anglais |
| --- | --- | --- | --- |
| Barre de la scène | Rotation | **Orbite caméra** | **Camera orbit** |
| Téléphone de moins de 380 px | Rotation | Caméra | Camera |
| Paramètres physiques | Rotation | **Rotation du trou noir** | **Black hole spin** |
| Infobulle, lecteur d'écran, aide, touche O | Rotation automatique | Orbite caméra automatique | Camera orbit, automatic |

La prise en main ne nommait ni l'une ni l'autre commande : rien à y changer, vérifié.

| Texte corrigé | Avant | Maintenant |
| --- | --- | --- |
| Bord impossible | « Le gaz ne peut pas tourner si près » | « Le modèle n'a pas d'orbite circulaire stable aussi près » |
| Dernière orbite stable | « … où la matière peut tourner sans tomber » | « L'orbite circulaire la plus proche qui soit stable » |
| Sphère de photons, avec rotation | Titre et texte inchangés | **Région photonique** ; l'article explique le passage de l'une à l'autre |
| Ombre | « À 1,5 r_s, elle couvre la moitié du ciel » | « Sans rotation, … » |
| Curseur | « Faites tourner le trou noir » ; « un trou noir qui accélère » | « Choisissez un trou noir qui tourne » ; « un autre trou noir, de même masse, qui tourne depuis toujours ainsi » |
| Limite statique | | Ni l'horizon, d'où l'on ne ressort pas, ni la dernière orbite stable, qui peut se trouver dessous |
| Effet coupé | Une phrase générale | **Une phrase par effet** ; un avertissement dans Observer ; le nom « Ombre » disparaît quand la courbure est coupée |

Fiche publique : correction scientifique SC-011.

![Deux commandes](../../research/kerr/figures/d31-commandes.jpg)

![Téléphone](../../research/kerr/figures/d31-telephone.jpg)

![Textes corrigés, français](../../research/kerr/figures/d31-textes-fr.jpg)

![Textes corrigés, anglais](../../research/kerr/figures/d31-textes-en.jpg)

## 10. Tests

@@TESTS@@

## 11. Statut des écarts

| Écart | Statut |
| --- | --- |
| E-24, lieux incohérents | Corrigé et vérifié, élargi |
| E-27, état lu dans une couleur | Corrigé et vérifié, généralisé |
| **E-28**, affirmations plus fortes que leurs données | **Nouveau**, corrigé et vérifié |
| Les autres | Inchangés : [CHARTER_GAPS.md](../CHARTER_GAPS.md) |

## 12. Limites

- **La référence n'est pas une vérité.** C'est la moyenne du même intégrateur, sur plus de points. Elle ne dit rien d'une erreur commune aux deux ; pour cela, il y a les méthodes indépendantes de la phase B et de D.1.
- Films de 560 × 240 et images de 240 × 180 : plus sévères qu'un grand écran.
- Seule la partie centrale des films est dessinée, pour le temps de calcul. Écart avec l'image entière : mesuré à chaque film, dans les données.
- Le texte de l'application n'a été relu ni par un physicien, ni par un anglophone de naissance.
- Toujours absents : vraie carte graphique, vrais téléphones, lumière que le disque se renvoie, épaisseur du disque.

## 13. État de préparation de la phase E

**Rien de la phase E n'est commencé.** Le moteur, les mesures et les textes de base sont prêts à la porter.

| Reste à faire en phase E | Prêt | Manque |
| --- | --- | --- |
| Basculer entre la rotation choisie et zéro, caméra identique | Le retour à zéro existe et glisse | La touche et son texte |
| Schéma de l'entraînement : une couronne de points emportée par l'espace | La vitesse d'entraînement est calculée et testée | Le dessin, annoncé comme schéma |
| Six questions du niveau Découverte | Les articles de fond | L'écriture ; une source à ouvrir pour l'entraînement mesuré autour de la Terre |
| Dire la lumière que le disque se renvoie, à rotation élevée | Chiffres et source, vérifiés en C.2 | Le texte |

**Rien ne la bloque techniquement.** Avant un déploiement, et non avant la phase E : les essais sur de vrais appareils, reportés par le fondateur.

## 14. Arbitrages à rendre

1. **Valider D.3.1.** *Fondateur.*
2. **Ouvrir la phase E ?** *Fondateur.*

## 15. Questions pour ChatGPT

1. L'incertitude de la référence est estimée par la dispersion de quatre grilles entrelacées. Est-ce assez prudent ?
2. « Orbite caméra » en barre, « Caméra » seul sous 380 px : la distinction reste-t-elle immédiate ?
3. À la rotation 0,998, le lissage reste moins bon qu'un seul rayon, de face. Faut-il l'y couper, ou garder une seule règle ?
