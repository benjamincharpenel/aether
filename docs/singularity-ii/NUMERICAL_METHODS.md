# Méthodes de calcul

> **Rectification, phase B.** La première version de ce document disait l'erreur « sous le pixel ». C'est vrai de 99 % des rayons, pas de chacun. Détail juste après la recommandation.

> Six approches comparées, dont cinq programmées. *Mesuré* : obtenu ici, script et résultat dans `research/kerr`. *Estimé* : déduit, non mesuré. *Publié* : lu dans une source.

## Recommandation

**Intégrer les équations séparées en temps de Mino, sous la forme sans pôle décrite dans [PHYSICS.md](PHYSICS.md), par Runge-Kutta d'ordre 4 à pas d'angle constant. Garder l'Hamiltonien de Kerr-Schild et les solutions elliptiques comme références indépendantes, sur le processeur.**

Raisons, dans l'ordre :

1. **Aucun rayon mal classé** sur 60 480, en simple précision, dans un vrai shader, de −0,998 à 0,998 et de 0° à 89°.
2. **Erreur petite devant le pixel pour l'immense majorité des rayons** : voir la rectification ci-dessous.
3. **Deux fois moins de pas** que Kerr-Schild pour une erreur vingt fois plus petite au centile 99.
4. **Peu de cas particuliers** : ni singularité polaire, ni signe à inverser, ni champ lointain. L'horizon et les orbites critiques demandent toujours des précautions : [PHYSICS.md](PHYSICS.md).
5. **À spin nul**, elle redonne Schwarzschild exactement : un seul moteur peut servir aux deux.

Sa faiblesse : la forme sans pôle est une dérivation propre à ce travail. **Elle est démontrée par calcul formel et contrôlée par deux autres méthodes, mais n'a aucune relecture humaine.**

## Rectification des affirmations de précision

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

### Comment une erreur devient un déplacement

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

### Où étaient les erreurs

La phase B a trouvé trois causes, corrigées dans le shader de diagnostic :

1. **Les sinus et cosinus du rendu logiciel.** La norme leur permet une erreur de l'ordre de 5 × 10⁻⁴, et SwiftShader, seul environnement mesuré, s'en approche assez pour que cela compte. **Une vraie carte peut être meilleure ou pire : ce n'est pas mesuré.** Les polynômes, eux, ne dépendent que des additions et des multiplications. Le même calcul, avec eux puis avec des polynômes, passe de 9,2 × 10⁻⁵ à 5,2 × 10⁻⁶ rad au centile 99. **C'était l'essentiel du 9,1 × 10⁻⁵ de la phase A.**
2. **L'entraînement interpolé en ligne droite** à l'intérieur d'un pas. Il est maintenant intégré.
3. **L'ordre des événements** : un rayon pouvait s'arrêter sans compter un passage dans le plan situé plus tôt dans le même pas.

![Sinus et cosinus du rendu logiciel, ou polynômes](../../research/kerr/figures/b-trigonometry.png)

Les résultats de la phase B, sur 168 configurations, sont dans [KERR.md](KERR.md).

## Précision, mesures de la phase A

10 080 rayons : 7 spins × 6 inclinaisons, caméra à 23 r_s. Référence : temps de Mino en double précision, pas 0,005.

### Les trois références se valident entre elles

| Comparaison, double précision | Médiane | Centile 99 | Maximum | Rayons classés autrement |
| --- | --- | --- | --- | --- |
| Mino et Kerr-Schild : direction de sortie (rad) | 1,7 × 10⁻¹¹ | 2,1 × 10⁻⁹ | 7,8 × 10⁻² | 0 |
| Mino et Kerr-Schild : premier passage dans le plan (relatif) | 1,2 × 10⁻¹² | 2,0 × 10⁻¹⁰ | 1,3 × 10⁻⁸ | 0 |
| Mino et formules elliptiques : passages (relatif) | 1,6 × 10⁻¹² | 2,0 × 10⁻¹⁰ | 3,9 × 10⁻⁹ | 49 listes différentes |

- **Le maximum de 7,8 × 10⁻² rad** vient d'un rayon presque critique : il tourne longtemps près de l'orbite de la lumière, et toute erreur y grandit de façon exponentielle. Aucune méthode n'y échappe.
- **Les 49 listes différentes** ont été examinées sur un second tirage de 6 000 rayons (12 cas) : un passage très loin du disque, au-delà de 400 GM/c², que l'intégrateur ne notait pas à son dernier pas (**le défaut d'ordre des événements, corrigé en phase B**) ; ou un passage à moins de 1 % de l'horizon. **Aucun ne touche le disque.**

### Les candidates en simple précision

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

![Précision et convergence](../../research/kerr/figures/accuracy.png)

**Pourquoi Boyer-Lindquist échoue ici.** Deux causes, vérifiées à part :

- **L'axe.** Avec une caméra à la verticale ou à 1°, plus de 96 % des directions de sortie sont fausses. À partir de 30°, il en reste 8 à 10 %.
- **Des pas trop longs près de l'horizon**, où p_r diverge. À spin 0,9, 146 rayons sur 2 400 sont mal classés au pas 0,1 r, aucun au pas 0,02 r.

**La double précision ne change rien** : ce n'est pas la carte graphique, ce sont les coordonnées. Un pas adaptatif et un traitement de l'axe y remédient, comme dans GRay (Chan et al. 2013), qui décrit la même difficulté au pôle. C'est du code et des branchements en plus, pour rejoindre ce que les autres font d'emblée.

**Limite de cette comparaison** : les passages dans le plan sont localisés par une corde en Boyer-Lindquist, par une cubique en Mino et par dichotomie en Kerr-Schild. Les colonnes ci-dessus portent sur la sortie, pas sur ces passages.

### Dans un vrai shader

WebGL 2, GLSL ES 3.00, 60 480 pixels, relus et comparés à la double précision. Simple précision IEEE, rendu logiciel (SwiftShader).

| Pas | Sortie : médiane | Centile 99 | Maximum | Passage dans le plan, centile 99 | Mal classés |
| --- | --- | --- | --- | --- | --- |
| 0,2 | 2,3 × 10⁻⁵ | 2,2 × 10⁻⁴ | 2,6 × 10⁻³ | 9,2 × 10⁻⁵ | 0 |
| 0,1 | 7,9 × 10⁻⁶ | 9,1 × 10⁻⁵ | 9,9 × 10⁻⁴ | 5,7 × 10⁻⁶ | 0 |
| 0,05 | 6,1 × 10⁻⁶ | 8,7 × 10⁻⁵ | 9,5 × 10⁻⁴ | 2,8 × 10⁻⁶ | 0 |

Sous 0,1, la simple précision devient la limite : raffiner ne sert plus à rien. **Une vraie carte peut arrondir un peu autrement** les divisions et les racines : à refaire sur la vôtre.

### Convergence

Double précision, spin 0,9. L'erreur est divisée par 16 quand le pas est divisé par deux : ordre mesuré 3,97 à 4,04, pour 4 attendu.

Dérive des invariants au pas 0,1, simple précision : condition nulle 9 × 10⁻⁵, longueur de n 9 × 10⁻⁷, moment cinétique 7 × 10⁻⁶.

## Coût

Opérations d'une évaluation du second membre, comptées par programme (`candidates.py`), et d'un pas complet d'ordre 4 :

| Méthode | Additions | Produits | Divisions | Racines | Trigonométrie | Par pas | Pas moyens, vue d'ouverture |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Shader actuel (Schwarzschild) | 2 | 8 | 1 | 1 | 0 | 120 | 32 (Haute) |
| **Mino sans pôle** | 12 | 24 | 1 | 0 | 0 | 256 | 33 au pas 0,1 ; 17 au pas 0,2 |
| Hamilton, Boyer-Lindquist | 13 | 36 | 4 | 0 | 2 | | |
| Géodésique directe, Boyer-Lindquist | 28 | 96 | 3 | 0 | 2 | | |
| Hamilton, Kerr-Schild | 30 | 78 | 11 | 2 | 0 | 556 | |

Le trajet de Kerr demande donc environ **deux fois les opérations** du trajet actuel, à pas égaux. Le compte n'est pas une durée : voir [PERFORMANCE.md](PERFORMANCE.md).

## Tables et méthodes hybrides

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

## Solutions elliptiques

Programmées d'après Gralla et Lupsasca 2020 (19, 38, 95, B35 à B59), sans l'azimut.

- **Précises même en simple précision** : passages dans le plan à 8 × 10⁻⁶ près au centile 99.
- **Pas de pas** : un passage se calcule directement. Dexter et Agol 2009 ont mesuré un facteur d'environ 100 sur processeur face à l'intégration, pour ce cas précis ; et environ 3 quand il faut des points tout au long du trajet (*publié*).
- **Mais** : quatre intégrales de première espèce et une complète par rayon, puis une fonction de Jacobi par passage, trois familles de racines à distinguer, et l'azimut demande en plus des intégrales de troisième espèce, non programmées ici. La texture du disque et le ciel ont besoin de l'azimut.
- Sur carte graphique, Chan et al. 2013 trouvent l'intégration directe plus de 1 000 fois plus rapide que Geokerr, qui tourne sur un cœur de processeur (*publié*). La comparaison mêle matériel et méthode.

**Verdict** : excellente référence, et piste sérieuse pour une qualité « Ultra » du seul anneau de photons. Trop complexe pour une première version.

## Matrice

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

## Refaire ces calculs

Voir `research/kerr/README.md`. Tout se relance en moins de dix minutes sur quatre cœurs.
