# Phase E : comprendre la rotation

> 25 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `311eeca`. **v0.3.0-dev.12.** Tout est vérifié en rendu logiciel (SwiftShader) : aucune durée ne vient d'une carte graphique. Aucun visiteur, physicien ni anglophone de naissance n'a encore relu cette phase.

## 1. En bref

**On peut maintenant sentir ce que fait la rotation, puis comprendre pourquoi.**

- **Un bouton, « Voir sans rotation ».** Maintenu, il montre le même trou noir à l'arrêt ; relâché, tout revient. Touché, il garde la comparaison à l'écran.
- **Un schéma de l'espace entraîné.** Des repères partent en ligne droite, et la rotation enroule la ligne. Rien n'est amplifié.
- **Six questions, chacune avec son expérience.** Un geste règle la rotation, la vue et les repères ; un autre rend tout.
- **La lumière que le disque se renvoie** est expliquée aux trois niveaux, avec notre écart de 2,4 points, toujours inexpliqué.
- **Quatre publications ouvertes** : Cunningham 1976, Gravity Probe B, LARES et LAGEOS, et une revue critique.

**L'image n'a pas changé** : les 48 vues de référence sont identiques. Les moteurs, la musique et les réglages non plus.

| Développé | Testé | Démontré | Approché | Inconnu |
| --- | --- | --- | --- | --- |
| Comparaison, schéma, six expériences, quatre articles nouveaux et quatre enrichis | Tout, dans Chromium, à la souris, au doigt et au clavier | La vitesse d'entraînement, contre la métrique écrite à part ; la restauration des réglages | Le schéma : coordonnée r, plan du disque, sans lentille ; la mesure terrestre ne dit rien d'un trou noir | Ce qu'une personne en comprend ; la fluidité sur une vraie carte graphique |

## 2. Décisions enregistrées

D.3.1 validée ; écart de 2,78 % au contact accepté provisoirement ([E-29](../CHARTER_GAPS.md)) ; incertitude de la référence, jusqu'à 0,4 %, *estimée et non démontrée* ; lissage uniforme à toutes les rotations ; facteur 2,4 reformulé dans [KERR_D31.md](KERR_D31.md). Voir [DECISIONS.md](../DECISIONS.md), 107 à 112.

## 3. Comparer avec et sans rotation

### 3.1 Le geste

| Geste | Effet |
| --- | --- |
| Maintenir, à la souris ou au doigt | Le trou noir à l'arrêt, tant que l'on maintient |
| Toucher ou cliquer, moins de 0,35 s | La comparaison reste, jusqu'à ce qu'on la rende |
| Entrée ou Espace sur le bouton ; touche **Z** partout | Idem |
| Échap ; « Revenir à +0,9 », sur la scène | Retour |

**Pourquoi un seul bouton.** Maintenir est le geste le plus parlant : l'œil voit la différence au moment où le doigt agit. Mais il est impossible à certains, et fatigant pour qui veut lire. Le même bouton fait donc les deux. Ni rideau ni double image : un seul rendu, au coût d'une image.

### 3.2 Pourquoi la restauration est exacte

**Rien n'est modifié, donc rien n'est à restaurer.** La rotation choisie reste dans les réglages. La comparaison est un état à part, qui dit seulement « dessiner zéro ». Mesures, repères et formules partaient déjà de la rotation *dessinée* : ils suivent d'eux-mêmes.

| Gardé | Suit la rotation, et c'est dit |
| --- | --- |
| Masse, luminosité, caméra, champ, distance, traitement, qualité, musique, préférences | Trajets de la lumière, vitesse et éclat du gaz |
| L'instant : le temps du disque attend, du début de la comparaison jusqu'au retour | Bord du disque, s'il suit la dernière orbite stable |
| L'orbite automatique de la caméra, qui attend aussi | Bord réglé à la main, s'il est impossible à zéro : la valeur demandée et celle appliquée sont écrites |

**Limite de « même instant »** : le motif du gaz est artistique, et défile à chaque rayon à la vitesse orbitale. Celle-ci dépend un peu de la rotation. Au même instant, un filament du bord n'est donc pas exactement au même angle dans les deux images.

### 3.3 La lumière

En traitement Photographique, l'exposition suit la lumière reçue. Mesuré, en diaphragmes par rapport au réglage neutre :

| Vue | −0,998 | 0 | 0,5 | 0,9 | 0,998 |
| --- | --- | --- | --- | --- | --- |
| De face, 23 r_s | −0,49 | −0,03 | +0,44 | +1,15 | +1,64 |
| De près, 12 r_s | −1,16 | −1,23 | −0,84 | +0,22 | +1,78 |
| De haut, 20 r_s | −0,94 | −0,62 | −0,06 | +1,40 | **+3,73** |

Garder l'exposition de +0,998 vue de haut rendrait l'image sans rotation 20 fois trop claire. **Chaque image a donc la sienne, et le panneau le dit** : « Une image plus claire n'est pas un effet de la rotation. » Une phrase propre à chaque traitement rappelle que l'éclat maximal du disque est ramené au même niveau : on compare des formes, pas des puissances.

### 3.4 Quand elle s'arrête d'elle-même

Doigt qui glisse, autre fenêtre, onglet caché, panneau fermé : la version maintenue prend fin. La version gardée reste, avec son bouton sur la scène, même panneau fermé. Toutes deux s'arrêtent si la rotation change, si le moteur change, si une expérience commence, ou si l'interface est masquée, car plus rien ne dirait alors ce que l'on voit. À zéro, le bouton est éteint et dit pourquoi. Avec le moteur de secours, il n'existe pas.

La transition dure un tiers de seconde. Avec les animations réduites, c'est une coupe.

![Avec et sans rotation](../../research/kerr/figures/e-comparaison.jpg)

## 4. L'espace entraîné

### 4.1 Deux solutions, une retenue

| | Dans la scène | **Schéma à part** |
| --- | --- | --- |
| Exactitude | Les points passeraient par la lentille : on verrait la déviation de la lumière mêlée à l'entraînement | Une seule grandeur, sans mélange |
| Risque de contresens | Fort : pris pour de la matière, ou confondus avec le gaz | Faible : il s'appelle schéma |
| Coût graphique | Dans le shader, à chaque pixel | Aucun |
| Charte | Surcharge la scène | N'existe que lorsqu'on l'ouvre |

### 4.2 Ce qu'il montre

| | |
| --- | --- |
| Grandeur | ω(r) = −g_tφ/g_φφ = **2ar/[(r² + a²)² − a²Δ]**, Δ = r² − 2r + a² |
| Qui tourne | Un observateur sans moment cinétique (ZAMO), tenu à r constant, dans le plan équatorial |
| Temps | t, celui d'une horloge très lointaine. Unités G = c = M = 1 |
| Signe | Celui de la rotation, positif dans le sens du disque ; vu de dessus, le gaz tourne à l'envers des aiguilles d'une montre |
| Vérification | Contre la métrique, réécrite à part et inversée en **fractions exactes** : 3 × 10⁻¹⁶ d'écart relatif au pire, sept rotations, neuf rayons |
| Rayon dessiné | La coordonnée r, à l'échelle. *Ce n'est pas une distance mesurée* |
| Amplification | **Aucune.** Le rythme est celui de la scène ; la pause l'arrête |
| Reprise | La ligne repart droite, en fondu, toutes les 60 r_s/c : 12 s au réglage de départ |

**Près de l'horizon.** Cet observateur existe jusqu'à l'horizon, où ω devient la vitesse du trou noir, a/(2r₊). Six cercles sont au-dessus de la limite statique ; un septième, à mi-chemin de l'horizon, n'apparaît que lorsque la rotation lui fait de la place.

**Le gaz, sur demande.** En orange, il tourne même sans rotation, toujours dans le même sens, plus vite que l'espace n'est entraîné. À rotation négative, les deux vont en sens contraires : c'est la meilleure façon de ne pas les confondre.

**Animations réduites** : une image fixe, à un instant annoncé.

![Six rotations](../../research/kerr/figures/e-entrainement.jpg)

### 4.3 Ce qu'il ne faut pas y lire

Les points ne sont ni du gaz, ni des particules, ni des morceaux d'espace : la légende le dit à chaque niveau. Le schéma ne montre ni la chute, ni la courbure, ni l'entraînement hors du plan. Une vitesse angulaire dépend du temps choisi : un autre observateur en donnerait une autre.

### 4.4 Équations employées

G = c = M = 1, plan équatorial, a positif dans le sens du disque. Toutes viennent de Bardeen, Press et Teukolsky 1972, déjà ouvert.

| Grandeur | Équation |
| --- | --- |
| Entraînement | ω = 2ar/A, A = (r² + a²)² − a²Δ, Δ = r² − 2r + a² |
| Au loin | ω ≈ 2a/r³, soit 2GJ/(c²r³) |
| Sur l'horizon | ω = a/(2r₊), r₊ = 1 + √(1 − a²) |
| Vitesses permises à un rayon | ω ± r²√Δ/A. La borne basse s'annule à r = 2, la limite statique |
| Gaz | Ω = 1/(r√r + a), au-dessus du bord du disque |
| Bord de l'ombre, observateur équatorial lointain | −λ des deux orbites circulaires de la lumière : −2,11 et 7,00 à a = 0,998 ; ± 5,20 à l'arrêt |

## 5. Six questions, six expériences

| Question | Expérience | Article |
| --- | --- | --- |
| Que se passe-t-il quand un trou noir tourne ? | +0,998, de trois quarts | Trou noir en rotation, enrichi |
| Pourquoi l'espace est-il entraîné ? | +0,9, d'en haut, avec le schéma | Entraînement de l'espace, enrichi |
| Pourquoi le disque peut-il s'approcher davantage ? | +0,9, d'en haut, bord souligné | **Nouveau** : disque dans le sens du trou noir |
| Peut-on rester immobile près d'un trou noir qui tourne ? | +0,998, au plus près, limite statique | Ergosphère, enrichi |
| Qu'est-ce qui décale et aplatit l'ombre ? | +0,998, dans le plan ; contour, et cercle qu'elle aurait sans rotation | **Nouveau** : ombre d'un trou noir qui tourne |
| Un trou noir peut-il tourner à l'envers de son disque ? | −0,998 | **Nouveau** : disque à contresens |

**Deux listes, réunies.** La feuille de route et le brief ne donnaient pas les mêmes six questions. Toutes sont couvertes : « Pourquoi un côté est-il plus lumineux ? » avait déjà son entrée, et « Qu'est-ce qu'une orbite stable ? » est répondue dans l'article sur la dernière orbite stable, là où elle se pose. « Un trou noir peut-il tourner ? » et « très vite ? » ne font qu'une avec la première.

**Une expérience ne mémorise que ce qu'elle change** : rotation, suivi du bord, trois effets, et vue. Passer de l'une à l'autre garde les réglages d'avant la première. « Retrouver mes réglages » est dans la question et sur la scène.

**Un même chemin** : ce que l'on voit, puis pourquoi, puis les équations. Aucune formule au niveau Découverte, vérifié par test.

![Trois niveaux](../../research/kerr/figures/e-niveaux.jpg)

![Six expériences](../../research/kerr/figures/e-questions.jpg)

## 6. La lumière de retour

Nouvel article de l'Atlas, trois niveaux, relié au disque et à l'onglet Modèle. **Aucun calcul n'est ajouté à l'image.**

| Grandeur | Qui la donne | Ce qu'elle compte |
| --- | --- | --- |
| Part de l'énergie émise, vue de l'infini | Li et al. 2005 : 1,7 % à l'arrêt, 27 % à 0,9999 | Tout le disque |
| Flux de retour sur flux produit sur place | Cunningham 1976, tableau 5 : 0,087 pour 0,088 à a = 0,9981 et r = 1,43 GM/c² | **Un anneau**, pour qui tourne avec le gaz |
| Luminosité reçue par un observateur | Aucune des deux | |
| Part de photons | Aucune des deux | |

**Notre écart demeure** : 24,6 % contre 27 % à 0,9999, soit 2,4 points, *inexpliqués*. Cunningham n'aide pas à trancher, puisqu'il mesure autre chose. Il confirme en revanche que l'effet est négligeable jusqu'à 0,9.

## 7. Sources

| Publication | Statut | Ce qui y a été lu |
| --- | --- | --- |
| **Everitt et al. 2011**, Gravity Probe B, PRL 106, 221101 | **Vérifiée**, prépublication | −37,2 ± 7,2 millièmes de seconde d'arc par an mesurés, −39,2 prédits. Forces imprévues dues à des charges électriques, modélisées après coup |
| **Ciufolini et al. 2019**, LARES et LAGEOS, EPJC 79, 872 | **Vérifiée**, prépublication | 0,9910 fois la prédiction ; ± 0,0006 statistique, ± 0,02 à 0,04 systématique, *selon les auteurs* |
| **Iorio et al. 2011**, revue | Partielle | L'incertitude des mesures LAGEOS d'alors était débattue : 10 à 15 % pour les uns, 20 à 30 % pour d'autres |
| **Cunningham 1976**, ApJ 208, 534 | **Vérifiée**, numérisation NASA | Flux de retour, anneau par anneau |
| **Lense et Thirring 1918** | **Citée, non consultée** | Connue par les trois articles ci-dessus |

Kerr, ergosphère, orbites stables, région photonique et forme de l'ombre reposent sur des sources déjà ouvertes : Bardeen et al. 1972, Perlick et Tsupko 2022, Gralla et Lupsasca 2020, James et al. 2015.

**Ce qu'une mesure terrestre ne prouve pas**, écrit dans l'article : elle porte sur un champ plus d'un milliard de fois plus faible. L'étendre au voisinage d'un trou noir est une extrapolation, et ne valide pas la métrique de Kerr employée ici.

![Open Knowledge](../../research/kerr/figures/e-open-knowledge.jpg)

## 8. Coût

Application construite, 860 × 560, qualité Basse, **rendu logiciel**. *Ces durées ne disent rien d'une carte graphique.* Moyennes sur six secondes :

| État | Entre deux images | Scripts, par image | Styles et mise en page | Ressources graphiques |
| --- | --- | --- | --- | --- |
| Rotation +0,9, panneau ouvert | 149 ms | 0,50 ms | 0 | 44 |
| « Voir sans rotation », gardé | 115 ms | 0,49 ms | 0 | 44 |
| Espace entraîné | 147 ms | 0,63 ms | 0,16 ms | 44 |
| Espace entraîné, avec le gaz | 150 ms | 0,75 ms | 0,19 ms | 44 |
| Refermé | 145 ms | 0,42 ms | 0 | 44 |

- **La comparaison ne coûte rien** : une seule image est calculée. Elle va même plus vite, la lumière étant plus simple à suivre sans rotation.
- **Le schéma ajoute 0,3 à 0,4 ms de processeur par image**, aucune ressource graphique, et plus rien une fois refermé.
- Le nombre de ressources graphiques ne bouge pas, après des dizaines d'aller-retour : vérifié par test.

## 9. Tests

| Contrôle | Résultat |
| --- | --- |
| Tests unitaires | **507 sur 507** ; 487 avant |
| Scénarios Chromium | **83 sur 83**, dont 7 avec les vrais morceaux ; 75 avant. Une première suite complète avait donné 80 : deux comptes écrits en dur dans des tests, et la pastille ci-dessous, corrigée. Suite entière rejouée ensuite sur le code livré |
| Vues de référence | **48 sur 48 identiques** : 19 de l'ancien moteur, 29 du moteur de Kerr. Aucune n'a été refaite |
| Types, ESLint, builds ordinaire et privé | Corrects |
| Vulnérabilités connues | 0, aucune dépendance ajoutée |
| GitHub Actions, matériel du fondateur | **Non lancés**, comme demandé |

**Nouveaux scénarios**, huit : maintenir, toucher et taper la comparaison, dix fois de suite, aux deux rotations extrêmes ; image rendue identique au grain près, et caméra automatique qui attend ; doigt qui glisse ou que l'on interrompt ; vitesses du schéma lues dans la page et comparées à l'équation, dans les deux sens, à l'arrêt, en pause ; schéma fixe sans animations ; six expériences dans les deux langues et aux trois niveaux, accessibilité comprise, avec restitution complète ; annonces sur huit écrans de 320 à 2 560 pixels, sans rien recouvrir ; moteur de secours.

**Musique** : le scénario qui surveille la lecture passe maintenant aussi par une comparaison maintenue, une gardée, le schéma et une expérience. Aucun arrêt, saut ni rechargement.

**Tests existants modifiés** : seize entrées dans Observer au lieu de onze ; nombre d'équations, de modèles et de sources non consultées ; liste des modèles et des fichiers qui lisent la rotation choisie. **Aucun seuil n'a été relâché.**

**Régressions** : aucune trouvée. **Rencontré et corrigé en chemin :**

- Sur téléphone, l'annonce recouvrait le trou noir, puis débordait de sa pastille à 320 pixels en français et à 390 en anglais. Le test ne regardait que son contour ; il regarde maintenant ce qu'elle contient.
- À 320 pixels, elle touchait encore le numéro de version, un peu plus large en « dev.12 ».
- Une étiquette de la scène passait sous la barre à 320 pixels. *Défaut antérieur à cette phase.*
- La légende du schéma disait bleu, et les points étaient blancs.
- Une première vidéo superposait deux animations : l'horloge de tournage ignorait les annulations. L'application, elle, était juste. Les films ont été refaits.

**Vidéos** : rendu logiciel, tournées image par image à la vitesse réelle de l'application. *Elles ne montrent pas la fluidité d'une vraie machine.*

## 10. Limites

- **Personne n'a essayé.** Les tests disent que le schéma est juste, pas qu'il est compris.
- L'adaptation de l'exposition en traitement Photographique prend une fraction de seconde après la transition.
- Le contour de l'ombre sans rotation suppose la même distance r et la même masse. Une image réelle n'a pas ce repère.
- L'article sur le disque à contresens dit que c'est possible, pas que c'est fréquent : aucune source n'a été cherchée sur ce point.
- Un disque incliné, que l'entraînement tordrait, n'est pas calculé.
- Toujours absents : lumière de retour dans l'image, épaisseur du disque, vraie carte graphique, vrais téléphones.

## 11. Statut des écarts

| Écart | Statut |
| --- | --- |
| **E-29**, bord de l'ombre au plus près | **Nouveau**, reporté, accepté provisoirement par le fondateur |
| E-06, sources et relecture spécialisée | En cours : cinq sources de plus, aucune relecture |
| E-12, accessibilité | En cours : nouveaux écrans sans défaut automatique ; essais humains toujours à faire |
| Les autres | Inchangés : [CHARTER_GAPS.md](../CHARTER_GAPS.md) |

## 12. Où en est SINGULARITY II

| Phase | État |
| --- | --- |
| A, B, C, D | Validées |
| **E** | **Terminée, à valider** |

**Avant sa clôture :**

1. Revue de cette phase, puis validation du fondateur.
2. Un relevé des documents : plusieurs décrivent encore des étapes intermédiaires.
3. Décider du sort de l'accès `#debug` et de la fusion dans `main`.
4. Les essais sur de vrais appareils restent groupés juste avant le déploiement, comme décidé.

## 13. Arbitrages à rendre

1. **Valider la phase E.** *Fondateur.*
2. **Le schéma reste-t-il dans le panneau**, ou faut-il pouvoir l'agrandir par-dessus la scène ? Recommandation : le garder là. *Fondateur.*
3. **Clore SINGULARITY II, ou d'abord une passe de finition ?** *Fondateur, après l'avis de ChatGPT.*

## 14. Questions pour ChatGPT

1. Le schéma prend le ZAMO et le temps t. Est-ce le bon choix pour un débutant, ou faudrait-il montrer aussi la chute libre ?
2. L'image du tourbillon, avec sa limite annoncée, vous paraît-elle acceptable au niveau Découverte ?
3. L'exposition qui s'adapte pendant la comparaison, en Photographique : la phrase suffit-elle ?
4. Pour l'écart de 2,4 points : quelle expérience numérique isolerait la réémission du reste ?
