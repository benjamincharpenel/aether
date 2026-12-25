# Phase D.3.1 : consolidation du moteur de Kerr

> 25 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `e3374a7`. **v0.3.0-dev.11.** Tout est mesuré en rendu logiciel (SwiftShader) : aucune durée ne vient d'une carte graphique. Aucune relecture humaine à ce jour.
>
> **Validée par le fondateur le 25 décembre 2026, après contre-expertise de ChatGPT.** Une formulation corrigée en phase E, § 4 : le facteur 2,4 est celui du passage de 256 à 1 024 échantillons, les deux comparés à 4 096.
>
> Les tableaux chiffrés sont écrits par `node research/kerr/d31/report.mjs` à partir des résultats bruts. Aucun nombre n'y est recopié à la main.

## 1. En bref

**ChatGPT avait raison sur les quatre points.** En les vérifiant, d'autres défauts sont apparus, signalés par « trouvé en plus ».

| Observation | Verdict | Ce qui change |
| --- | --- | --- |
| 3.1 Scintillement « à un demi-point près » | **Confirmée.** Le rapport contredisait ses propres chiffres. *Trouvé en plus* : les films comparés n'étaient pas synchronisés | Mesure refaite, conclusion réécrite |
| 3.2 Convergence spatiale | **Confirmée.** L'erreur annoncée pour 1 024 images était celle du pas d'intégration | Deux erreurs mesurées séparément, jusqu'à 4 096 échantillons |
| 3.3 Le magenta encore lu dans une couleur | **Confirmée** | Une sortie de mesure : lumière et état des mêmes rayons |
| 3.4 Entrées incohérentes encore acceptées | **Confirmée, et plus large** : 69 cas sur 120, et non trois | Aucune conversion implicite |
| *Trouvé en plus* : vue au contact, à 2 r_s, jamais mesurée par D.3 | L'erreur du moteur y est de **2,8 %**, contre 1,15 % au pire annoncé | Mesurée et dite. Le moteur n'est pas modifié : décision au § 14 |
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
| Séquence | Moteur | Référence de D.3 | Écart, en points |
| --- | --- | --- | --- |
| Avance, repos | 24,54 | 25,32 | **−0,78** |
| Avance, 0,9 | 21,42 | 21,48 | −0,07 |
| Avance, 0,998 | 1,17 | 0,90 | +0,27 |
| Avance, −0,998 | 28,16 | 28,52 | −0,36 |
| Tour, repos | 6,30 | 5,83 | +0,47 |
| Tour, 0,9 | 2,03 | 1,80 | +0,23 |
| Tour, 0,998 | 0,32 | 0,35 | −0,03 |
| Tour, −0,998 | 6,71 | 6,30 | +0,41 |
| Rotation de 0 à 0,9 | 26,36 | 27,36 | **−1,01** |
| Rotation de −0,15 à 0,15 | 4,32 | 5,20 | **−0,88** |
| Rotation de 0,9 à 0,998 | 2,29 | 2,78 | −0,49 |
| Rotation de −0,9 à −0,998 | 1,74 | 4,45 | **−2,71** |

**4 films sur 12 dépassent un demi-point**, en gras. Le pire : 2,71 points.
<!-- /data:gaps-before -->

ChatGPT a lu 0,80 et 1,00 pour deux de ces lignes, à partir de nombres arrondis dans le dossier ; les données brutes donnent les valeurs ci-dessus. Sa conclusion ne change pas.

### 3.2 Les séries n'étaient pas au même instant

Dans D.3, le gaz avançait d'un dessin au suivant, d'une série à l'autre. Le moteur et sa référence suivaient la même caméra et la même rotation, **mais le gaz était ailleurs** : 2,1 r_s/c plus tard pour la référence, soit un vingt-deuxième de tour au bord d’un disque sans rotation. Les filaments qui passent sur l'anneau n'étaient donc pas les mêmes.

**Corrigé.** Chaque dessin reçoit un instant absolu. Après chaque dessin, l'instant, la rotation, la place de la caméra, le bord du disque, le pas et le budget sont *relus dans les réglages du shader* et comparés à ceux du film. Un seul écart arrête la mesure. À 120 images par seconde, une image sur deux tombe exactement sur un instant de la série à 60.

### 3.3 Mesure refaite

Référence de 256 images décalées, au lieu de 64. Deux références de 64, à deux grilles différentes, disent ce qu'une telle référence vaut. Une dernière série remet le défaut de synchronisme, seul.

<!-- data:flicker -->
| Séquence | Un rayon | **Moteur** | Référence, 256 | **Écart** | Ce que 64 images doivent à leur grille | Effet du défaut de synchronisme |
| --- | --- | --- | --- | --- | --- | --- |
| Avance, repos | 35,06 | **24,53** | 25,33 | **−0,81** | ± 0,39 | +0,09 |
| Avance, 0,9 | 25,61 | **21,41** | 21,39 | **+0,02** | ± 0,26 | +0,15 |
| Avance, 0,998 | 1,88 | **1,44** | 1,55 | **−0,12** | ± 0,01 | −0,32 |
| Avance, −0,998 | 43,02 | **28,13** | 28,45 | **−0,32** | ± 0,29 | +0,02 |
| Tour, repos | 7,52 | **6,14** | 5,04 | **+1,09** | ± 0,12 | +0,55 |
| Tour, 0,9 | 3,11 | **1,61** | 1,45 | **+0,16** | ± 0,14 | +0,34 |
| Tour, 0,998 | 0,45 | **0,29** | 0,27 | **+0,02** | ± 0,00 | +0,05 |
| Tour, −0,998 | 25,08 | **7,67** | 6,48 | **+1,19** | ± 0,84 | −0,61 |
| Rotation de 0 à 0,9 | 37,49 | **26,34** | 27,31 | **−0,96** | ± 0,46 | +0,03 |
| Rotation de −0,15 à 0,15 | 26,42 | **4,31** | 5,14 | **−0,83** | ± 0,61 | −0,05 |
| Rotation de 0,9 à 0,998 | 10,65 | **2,26** | 2,52 | **−0,26** | ± 0,39 | +0,07 |
| Rotation de −0,9 à −0,998 | 5,80 | **1,73** | 1,29 | **+0,44** | ± 3,55 | +0,02 |
<!-- /data:flicker -->

<!-- data:flicker-words -->
- **Écart absolu entre le moteur et la référence, au centile 99** : de 0,02 à 1,19 points. Le plus grand : tour, −0,998. Il dépasse un demi-point dans 5 films sur 12.
- **Le moteur est au-dessus de la référence dans 6 films, au-dessous dans 6.**
- **Un seul rayon par pixel** est à 0,18 à 21,27 points au-dessus de la référence.
- **Une référence de 64 images, celle de D.3, est elle-même incertaine** : jusqu'à 3,55 points selon la place de sa grille (rotation de −0,9 à −0,998).
- **Le gaz en retard, comme en D.3, change la référence** de 0,02 à 0,61 points à lui seul.
<!-- /data:flicker-words -->

<!-- data:states -->
68 460 dessins pour les films : **0 rayon ou pixel sans réponse, 0 partiel**. 5 129 millions de rayons pour les références de convergence : **0 sans réponse**. Chaque état vient du même dessin que la lumière qu'il accompagne.
<!-- /data:states -->

![Scintillement](../../research/kerr/figures/d31-flicker.png)

### 3.4 Pourquoi le moteur est parfois *sous* la référence

**Les quatre films signalés, avec une référence de plus en plus fine** :

<!-- data:finer -->
| Séquence signalée | Écart en D.3 | Référence de 64 | de 256 | **de 1 024** | **Moteur** | **Écart** | Contraste local |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Avance, repos | −0,78 | 25,23 | 25,33 | **25,31** | **24,53** | **−0,78** | 1,052 |
| Rotation de 0 à 0,9 | −1,01 | 27,34 | 27,31 | **27,23** | **26,34** | **−0,89** | 0,994 |
| Rotation de −0,15 à 0,15 | −0,88 | 5,26 | 5,14 | **5,01** | **4,31** | **−0,70** | 1,000 |
| Rotation de −0,9 à −0,998 | −2,71 | 4,43 | 1,29 | **0,80** | **1,73** | **+0,93** | 1,016 |
<!-- /data:finer -->

Trois explications possibles, donc trois mesures, sur les mêmes pixels et aux mêmes instants. **Contraste local** : différences entre pixels voisins, rapportées à celles de la référence. Moins de 1 : des détails sont perdus. Plus de 1 : il y a des détails faux.

<!-- data:detail -->
| Séquence | Écart quadratique moyen, moteur | Écart quadratique moyen, un rayon | Contraste local, moteur / référence | Contraste local, un rayon / référence | Aller-retour, moteur moins référence, au même pixel |
| --- | --- | --- | --- | --- | --- |
| Avance, repos | 0,97 % | 3,23 % | 1,052 | 1,842 | +0,174 |
| Avance, 0,9 | 0,20 % | 1,40 % | 0,987 | 1,615 | +0,023 |
| Avance, 0,998 | 0,21 % | 0,30 % | 1,025 | 1,055 | +0,000 |
| Avance, −0,998 | 1,11 % | 4,11 % | 1,057 | 1,952 | +0,168 |
| Tour, repos | 0,63 % | 4,49 % | 0,952 | 1,954 | +0,074 |
| Tour, 0,9 | 0,24 % | 1,68 % | 0,975 | 1,601 | +0,020 |
| Tour, 0,998 | 0,07 % | 0,11 % | 1,031 | 1,062 | +0,001 |
| Tour, −0,998 | 0,79 % | 5,93 % | 0,960 | 2,121 | +0,151 |
| Rotation de 0 à 0,9 | 0,69 % | 2,96 % | 0,995 | 1,606 | −0,042 |
| Rotation de −0,15 à 0,15 | 1,04 % | 4,49 % | 1,001 | 1,774 | −0,008 |
| Rotation de 0,9 à 0,998 | 0,23 % | 1,70 % | 0,981 | 1,481 | −0,005 |
| Rotation de −0,9 à −0,998 | 1,19 % | 5,85 % | 1,016 | 2,046 | +0,038 |
<!-- /data:detail -->

**Réponse, séquence par séquence :**

| Séquences | Explication | Pourquoi |
| --- | --- | --- |
| Rotation de −0,9 à −0,998, l'écart de 2,7 points de D.3 | **Limite de la méthode** | C'est la référence de 64 images qui clignotait. En l'affinant, 64 puis 256 puis 1 024 images, son propre aller-retour tombe, et *le moteur passe au-dessus d'elle*. Son avantage n'existait pas |
| Avance au repos ; rotation de 0 à 0,9 ; passage par zéro | **Ni amélioration, ni perte de détail démontrées** | L'écart, de 0,7 à 1 point, reste avec une référence plus fine, et le contraste local est conservé. Le moteur s'écarte simplement de la référence, et cet écart abaisse par hasard le centile 99. Pixel par pixel, l'aller-retour moyen n'est pas toujours plus faible : pendant l'avance, il est plus élevé |
| Tour, au repos et à −0,998 | **Le moteur clignote davantage**, et perd un peu de contraste | Contraste local de 4 à 5 % sous la référence, aller-retour d'environ un point au-dessus |

**Aucune de ces séquences ne montre une amélioration réelle par rapport à la référence.** Être au-dessous d'une bonne référence est une erreur comme une autre, pas un mérite.

### 3.5 Ce que l'on peut dire, et ce que l'on ne peut pas dire

- **Établi** : dans ces douze films, le moteur est plus proche de la référence qu'un seul rayon par pixel, par l'écart quadratique moyen comme par le contraste local. Un seul rayon invente des détails : son contraste local va jusqu'au double de celui de la référence.
- **Établi** : l'écart au centile 99 dépasse un demi-point dans plusieurs films, et atteint environ un point. « À un demi-point près » était faux, et le reste avec des mesures synchronisées.
- **Établi** : quand la scène traverse vite les pixels, la référence elle-même fait des allers-retours de 21 à 28 points : avance à 0, à 0,9 et à −0,998, et rotation de 0 à 0,9. Cette part-là vient du mouvement échantillonné à 60 images par seconde.
- **Non établi** : que le moteur soit optimal, qu'aucun autre ne ferait mieux, ou que ces écarts soient invisibles à l'œil. Aucune personne n'a jugé ces films.
- **Limite** : 13 images par film, soit 0,2 seconde, à 60 images par seconde ; un seul format, une seule qualité, Haute.

## 4. Convergence

**L'erreur de méthode de D.3.** Ses deux références, « 1 024 » et « fine », avaient la même grille de 32 × 32 décalages. Seul le pas changeait. La colonne « erreur de la référence de 1 024 » mesurait donc l'intégrateur.

**Ici, une seule chose change à la fois** : la grille, au pas de 0,1 ; puis le pas, sur une même grille. Écart quadratique moyen au bord de l'ombre, à deux pixels au plus, en % de l'échelle d'éclat, images de 240 × 180 :

<!-- data:grid -->
| Rotation, vue | Grille de 256 | Grille de 1 024 | Ce qui reste à 4 096 | Pas de 0,1 | Pas de 0,05 | **Moteur temps réel** | Son pire pixel | Un rayon |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Repos, de face | 0,295 | 0,058 | 0,038 | 0,0092 | 0,0019 | **0,53** | 3,2 | 4,93 |
| Repos, de près | 0,196 | 0,070 | 0,033 | 0,0269 | 0,0038 | **0,74** | 6,5 | 4,86 |
| Repos, tranche | 0,112 | 0,052 | 0,027 | 0,0028 | 0,0006 | **1,15** | 12,9 | 5,04 |
| 0,5, de face | 0,164 | 0,054 | 0,019 | 0,0052 | 0,0010 | **0,40** | 2,2 | 3,88 |
| 0,5, de près | 0,138 | 0,045 | 0,025 | 0,0217 | 0,0029 | **0,65** | 4,5 | 4,05 |
| 0,5, tranche | 0,081 | 0,038 | 0,021 | 0,0022 | 0,0003 | **0,58** | 7,8 | 4,97 |
| 0,9, de face | 0,079 | 0,022 | 0,005 | 0,0008 | 0,0001 | **0,24** | 3,1 | 2,28 |
| 0,9, de près | 0,105 | 0,015 | 0,009 | 0,0055 | 0,0029 | **0,35** | 2,7 | 2,07 |
| 0,9, tranche | 0,040 | 0,015 | 0,007 | 0,0011 | 0,0002 | **0,62** | 8,5 | 2,99 |
| 0,998, de face | 0,001 | 0,000 | 0,000 | 0,0001 | 0,0000 | **0,31** | 2,8 | 0,17 |
| 0,998, de près | 0,012 | 0,001 | 0,001 | 0,0003 | 0,0002 | **0,08** | 0,9 | 0,25 |
| 0,998, tranche | 0,008 | 0,001 | 0,001 | 0,0021 | 0,0003 | **1,13** | 20,7 | 1,23 |
| −0,9, de face | 0,301 | 0,081 | 0,051 | 0,0181 | 0,0069 | **0,75** | 2,9 | 5,20 |
| −0,9, de près | 0,314 | 0,084 | 0,045 | 0,0283 | 0,0064 | **0,74** | 4,8 | 6,14 |
| −0,9, tranche | 0,219 | 0,070 | 0,039 | 0,0107 | 0,0012 | **0,80** | 5,0 | 5,27 |
| −0,998, de face | 0,321 | 0,141 | 0,056 | 0,0173 | 0,0036 | **0,78** | 3,1 | 5,86 |
| −0,998, de près | 0,404 | 0,134 | 0,065 | 0,0270 | 0,0257 | **0,83** | 4,2 | 6,41 |
| −0,998, tranche | 0,193 | 0,108 | 0,042 | 0,0122 | 0,0015 | **0,92** | 6,3 | 5,95 |
| 0,998, au contact, 2 r_s | 0,233 | 0,057 | 0,030 | 0,0150 | 0,0098 | **2,38** | 9,4 | 10,68 |
| −0,998, au contact, 2 r_s | 1,102 | 0,757 | 0,183 | 0,1814 | 0,2474 | **2,78** | 11,8 | 10,72 |
<!-- /data:grid -->

<!-- data:grid-words -->
- **Erreur d'intégration**, pas de 0,1 contre 0,025, même grille : 0,181 % au pire (−0,998, au contact, 2 r_s).
- **Erreur d'échantillonnage spatial** d'une grille de 1 024, même pas : 0,757 % au pire (−0,998, au contact, 2 r_s). **D.3 annonçait 0,026 %, en mesurant le pas.**
- **De 256 à 1 024 échantillons**, l'un et l'autre comparés à la référence de 4 096, l'écart passe en moyenne de 0,216 à 0,090 %, pour une grille quatre fois plus dense : un facteur 2,4. C'est lent, sans doute parce que le bord de l'ombre empile des anneaux de plus en plus fins.
- **Incertitude résiduelle de la référence de 4 096** : 0,183 % au pire (−0,998, au contact, 2 r_s).
- **Erreur du moteur temps réel** : de 0,08 à 2,78 %. Elle vaut au moins 13 fois l'incertitude de la référence : elle ne se confond donc pas avec elle.
<!-- /data:grid-words -->

**Quatre erreurs, à ne pas confondre :**

| Erreur | Comment elle est mesurée |
| --- | --- |
| D'intégration | Même grille de 256, pas de 0,1 et 0,05 comparés à 0,025 |
| D'échantillonnage spatial | Même pas, grilles de 256, 1 024 et 4 096 |
| Du moteur temps réel | Moteur contre la meilleure estimation : grille de 4 096, corrigée de l'effet du pas |
| Résiduelle de la référence | Dispersion des quatre quarts entrelacés de la grille de 4 096, divisée par deux. *C'est une estimation*, qui suppose ces quarts indépendants. À −0,998 au contact elle est sans doute optimiste : la grille de 1 024 s'y écarte deux fois plus que cette dispersion ne le prévoit. L'incertitude réelle peut y approcher 0,4 % |

**Configurations retenues** : les dix-huit de D.3, toutes jusqu'à 4 096, pour rester comparables ; plus deux au contact, à 2 r_s dans le plan, aux deux rotations extrêmes, là où l'ombre est la plus grande et la lumière la plus déviée. Celles-ci sont en 334 × 140 : dans une image étroite, l'ombre remplit tout et son bord n'y est pas. Aucune configuration n'a été écartée pour son coût.

![Convergence de la grille](../../research/kerr/figures/d31-grid.png)

![Convergence du pas](../../research/kerr/figures/d31-step.png)

**Ce que cela change :**

- **Le classement ne change pas** : le moteur reste loin au-dessus de l'incertitude de sa référence, et le plus souvent très en dessous d'un seul rayon par pixel. Deux exceptions à la rotation 0,998, que D.3 montrait déjà : vue de face, un seul rayon fait mieux ; par la tranche, les deux se valent presque.
- **Le pire cas, lui, change.** Au contact, à 2 r_s dans le plan du disque, l'erreur du moteur est plus du double de la pire des autres vues. D.3 n'avait pas mesuré la convergence à cet endroit : son maximum publié, 1,15 %, ne valait que pour trois vues.
- **À −0,998, de près et au contact, réduire le pas ne réduit plus l'écart** : l'écart du pas de 0,05 au pas de 0,025 y est aussi grand que celui du pas de 0,1. L'intégrateur n'y converge donc plus, et cette part, 0,03 % de près et 0,2 % au contact, borne ce que la référence peut dire. Cause probable, non démontrée : l'arrondi en simple précision, sur les quelques rayons qui frôlent l'orbite de la lumière.
- **1 024 échantillons** suffisent pour situer le moteur dans toutes ces vues : leur erreur y est au moins trois fois plus petite que la sienne. Ils ne suffisent pas pour annoncer des centièmes de pour cent.

## 5. États du moteur, et E-24

### 5.1 Une sortie de mesure

`uShow` a une quatrième valeur. Le shader y écrit la lumière avant toute exposition et, dans le quatrième nombre, l'état *des rayons dont cette lumière est faite*. Les références suréchantillonnées et les films s'en servent à chaque image, à chaque décalage. Un rayon sans réponse est écarté parce que le moteur le dit. Un test lit tous les scripts de `research` et refuse qu'un état soit déduit d'une couleur, sauf dans `counter.mjs`, qui démontre le défaut.

**Rien n'a changé dans l'image** : vérifié au bit près sur les 48 références.

### 5.2 Complet, partiel, inconnu

Tolérance de 5 % conservée, surveillance dès 3 %. Chaque pixel est d'un des trois genres, et le diagnostic peint les partiels en violet, plus vif dès 3 %.

<!-- data:lost -->
|  | Haute, budget de D.2 | Basse, budget de D.2 | Haute, maintenant | Basse, maintenant |
| --- | --- | --- | --- | --- |
| Pixels regardés | 60 681 600 | 60 681 600 | 60 681 600 | 60 681 600 |
| **Complets** | 60 681 385 | 60 681 512 | 60 681 600 | 60 681 600 |
| **Partiels** | 215 | 86 | 0 | 0 |
| dont surveillés, de 3 à 5 % | 0 | 13 | 0 | 0 |
| **Inconnus**, plus de 5 % | 0 | 2 | 0 | 0 |
| Plus grande part écartée | 2,7 % | 6,8 % | 0,0 % | 0,0 % |
<!-- /data:lost -->

**Les deux pixels inconnus de la qualité Basse**, avant le doublement du budget, retrouvés au même endroit :

<!-- data:unknown -->
| Rotation | Vue | Pixel, sur 1 720 × 720 | Part sans réponse | Distance au bord |
| --- | --- | --- | --- | --- |
| −0,998 | de près, 8 r_s | 990 ; 445 | 6,8 % | −0,29 pixel |
| −0,998 | de près, 8 r_s | 990 ; 274 | 6,8 % | −0,29 pixel |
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
| Écart à la droite, en pixels d'un écran de 1 080 | Médiane | Centile 99 | Maximum |
| --- | --- | --- | --- |
| Approximation seule, double précision, ciel | 0,0297 | 0,058 | **0,058** |
| Approximation seule, double précision, passage dans le disque | 0,0005 | 0,034 | **0,055** |
| Shader, qualité Haute, ciel | 0,0297 | 0,058 | **0,058** |
| Shader, qualité Haute, passage dans le disque | 0,0006 | 0,034 | **0,055** |
| Shader, qualité Basse, ciel | 0,0298 | 0,058 | **0,059** |
| Shader, qualité Basse, passage dans le disque | 0,0009 | 0,035 | **0,055** |

11 430 rayons par ligne : **0 sans réponse, 0 du mauvais côté de l'horizon.**
<!-- /data:straight -->

- **La déviation suit la loi attendue**, 4 × 10⁻⁵/b radian, b en GM/c². Elle est la plus forte contre l'horizon d'un trou noir presque extrême, le plus petit.
- **D.3 annonçait « moins d'un centième de pixel ». C'était faux**, d'un facteur six au pire. Cela reste bien en dessous d'un pixel.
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
| Téléphone de 400 px ou moins | Rotation | Caméra | Camera |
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

| Contrôle | Résultat |
| --- | --- |
| Tests unitaires | **487 sur 487** ; 480 avant |
| Scénarios Chromium | **75 sur 75**, dont 7 avec les vrais morceaux ; 74 avant. Suite complète jouée deux fois, la seconde avec le code livré : aucun échec |
| Vues de référence | **48 sur 48 identiques** : 19 de l'ancien moteur, 29 du moteur de Kerr. Aucune n'a été refaite |
| Types, ESLint, builds ordinaire et privé | Corrects |
| Vulnérabilités connues | 0, aucune dépendance ajoutée |
| GitHub Actions, matériel du fondateur | **Non lancés**, comme demandé |

**Différences visuelles** : aucune dans l'image du trou noir. Il n'y a donc pas de planche avant et après : elle serait vide.

**Nouveaux tests** : entrées sans conversion ; direction et vitesse incohérentes ; partage Doppler et gravitation contre la métrique ; deux tailles de l'horizon ; pixels complets, partiels, inconnus ; aucun état lu dans une couleur, dans tout le dépôt ; ce rapport comparé à ses données. **Nouveau scénario** : les deux commandes ne portent jamais le même nom, à la souris, au clavier et au doigt, à 1 280, 834, 390 et 320 pixels, en français et en anglais.

**Tests existants modifiés** : le nom du curseur, quatre phrases attendues, et la sortie de mesure ajoutée au scénario des verdicts. **Aucun seuil n'a été relâché.**

**Rencontré en chemin :**

- La barre débordait sur les petits téléphones avec « Orbite caméra » : à 320 pixels, puis, vu sur les planches, à 390 pixels en pause, où « Reprendre » est plus long que « Pause ». D'où « Caméra » seul jusqu'à 400 pixels. Le scénario essaie maintenant sept largeurs, en marche et en pause.
- Deux tests unitaires ont dépassé leur délai de 5 s pendant que quatre mesures occupaient le processeur. Rejoués sans elles, ils passent ; le délai n'a pas changé.
- Première mesure au contact sans valeur : le bord de l'ombre n'était pas dans l'image. Le script refuse maintenant une image sans bord.
- Niveau Expert, article Doppler : « _obs » s'affichait brut, et α se lisait « a ».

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

> **Rendus.** D.3.1 validée ; écart de 2,78 % au contact accepté provisoirement (E-29) ; lissage uniforme, sans exception à +0,998 de face ; phase E ouverte.

1. **Valider D.3.1.** *Fondateur.*
2. **L'erreur de 2,8 % au contact** : l'accepter, ou améliorer le lissage à cet endroit ? Recommandation : l'accepter pour l'instant. Un seul rayon par pixel y ferait 10,7 %, la vue est la plus extrême que l'application permette, et y toucher changerait des références validées. *Fondateur, après l'avis de ChatGPT.*
3. **Ouvrir la phase E ?** *Fondateur.*

## 15. Questions pour ChatGPT

1. L'incertitude de la référence est estimée par la dispersion de quatre grilles entrelacées. À −0,998 au contact, elle est sans doute deux fois trop petite, § 4. Quelle estimation préférer ?
2. « Orbite caméra » en barre, « Caméra » seul jusqu'à 400 px : la distinction reste-t-elle immédiate ?
3. À la rotation 0,998, le lissage reste moins bon qu'un seul rayon, de face. Faut-il l'y couper, ou garder une seule règle ?
