# Phase D.2 : anneau lissé, confiance visible, repli, et trois façons de montrer l'éclat

> 25 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `fae7ea7`. **v0.3.0-dev.9.** Tout est mesuré en rendu logiciel (SwiftShader) : aucune durée ne vient d'une carte graphique. Aucune relecture humaine à ce jour.
>
> **Rectifié en D.3** ([KERR_D3.md](KERR_D3.md)) : le compte des pixels magenta était faux dès que l'exposition différait de 1 (E-27) ; il est refait. La cible du lissage, moyenne de 256 images, portait jusqu'à 0,46 % d'erreur au bord de l'ombre. Le moteur est devenu celui de l'application, et le traitement AETHER son défaut.

## 1. En bref

- **L'anneau ne scintille plus.** En mouvement rapide, son pire clignotement passe de 49 % à 8 %. Le moteur actuel est à 15 %.
- **Le bord de l'ombre est de 3,7 à 8,3 fois plus juste** qu'en D.1 dans six cas sur sept, et environ trois fois plus que dans le moteur actuel.
- **La confiance dans l'image se voit** : une vue dit où le calcul est sûr, lissé, indécis ou contredit. Sur 10 millions de pixels, aucun verdict contredit, aucun pixel sans réponse.
- **Si une carte graphique refuse ce moteur, l'image d'AETHER reste**, et la page le dit.
- **Trois traitements de l'éclat sont prêts à comparer.** Le choix revient au fondateur.
- **Rien n'a changé pour un visiteur.** Moteur actuel, exposition et halo sont intacts. Tout reste derrière `#debug`.

| Développé | Testé | Démontré | Approché | Inconnu |
| --- | --- | --- | --- | --- |
| Lissage, vue de confiance, repli, trois traitements | Tout, en rendu logiciel et dans l'application | Rien de nouveau | La bande représentée par un rayon ; le nombre de rayons | Vraie carte graphique ; effet perçu par une personne |

## 2. Le bord de l'ombre

**Pourquoi un rayon par pixel ne suffit pas.** Près du bord, la lumière fait un tour de plus chaque fois que la distance au bord est divisée par une vingtaine. Une infinité d'anneaux de plus en plus fins s'y empilent.

**Ce qui est fait :**

1. **Le bord est localisé dans chaque pixel, sans suivre de rayon.** Le verdict de D.1 fournit une quantité qui s'annule exactement au bord. Ses variations d'un pixel au voisin donnent la distance, en pixels, et la perpendiculaire.
2. **Les rayons se placent sur cette perpendiculaire, de plus en plus serrés vers le bord** : régulièrement dans la racine de la distance, avec le poids de ce qu'ils représentent. Un anneau large d'un centième de pixel compte pour un centième, où qu'il tombe.
3. **Le poids s'annule à un pixel de distance** : une ligne fine passe d'un pixel au suivant sans à-coup.
4. **Chaque rayon représente une bande du disque, et non un point.** En vue rasante, la bande suit la lumière. Après un tour, elle court sur le rayon. Elle est moyennée. C'est ce qui lisse aussi les contours du disque.

Seuls les pixels à moins de 16 du bord reçoivent plus d'un rayon : 8 en qualité Haute, moins en s'éloignant.

**Ce n'est pas un réglage esthétique** : la cible est la moyenne de 256 images décalées, la même que donnerait un calcul sans limite.

| Écart moyen au bord de l'ombre, en % de l'échelle d'éclat | Moteur actuel | D.1 | D.2 |
| --- | --- | --- | --- |
| Repos, de face | 1,85 | 4,08 | **0,58** |
| Repos, de près | 2,66 | 4,34 | **0,82** |
| 0,9, de face | | 2,04 | **0,27** |
| 0,9, de près | | 1,96 | **0,34** |
| 0,9, presque par la tranche | | 2,45 | **0,67** |
| 0,998, de près | | 0,26 | **0,18** |
| −0,9, de près | | 5,56 | **0,67** |

![Lissage et mouvement](../../research/kerr/figures/d2-smoothing.png)

![Anneau agrandi](../../research/kerr/figures/d2-anneau.jpg)

**En mouvement**, pire aller-retour d'un pixel de l'anneau en trois images :

| Séquence | Moteur actuel | D.1 | D.2 |
| --- | --- | --- | --- |
| Caméra qui avance vite, repos | 0,153 | 0,487 | **0,075** |
| Caméra qui tourne vite, repos | 0,118 | 0,132 | **0,106** |
| Rotation de 0 à 0,9 | | 0,403 | **0,048** |
| Caméra qui avance vite, 0,9 | | 0,087 | **0,051** |
| Caméra qui tourne vite, 0,9 | | 0,035 | 0,041 |

- **La rupture signalée en D.1 a disparu** : quand la rotation change, le pire pixel varie maintenant deux fois moins à 120 qu'à 60 images par seconde (1,94), comme un mouvement continu. Il valait 1,01.
- **Une ligne se dégrade légèrement** : caméra qui tourne, 0,9. L'écart est petit et l'anneau y est presque caché par le disque.
- *La zone « anneau » de cette mesure est définie pour un trou noir au repos. À 0,9, elle n'en suit qu'une partie.*

## 3. La confiance dans l'image

`aether.kerr(0.9, { doubt: true })` :

| Couleur | Sens |
| --- | --- |
| Gris | L'image |
| Bleu | Zone lissée autour du bord |
| Ambre | Le pixel touche la zone où le verdict direct refuse de trancher. Plus vif quand elle est large |
| Rouge | Le rayon suivi contredit le verdict. **Aucun pixel sur 10 millions** |
| Magenta | Aucun trajet trouvé, pour plus d'un vingtième du pixel. *Annoncé : aucun sur 103 millions. **Non établi** : 31 millions de ces pixels étaient mal comptés. Refait en D.3* |

![Confiance](../../research/kerr/figures/d2-confiance.jpg)

**Elle a trouvé une erreur dès sa première image** : un petit cercle ambre au cœur de l'ombre, pour tout trou noir en rotation. La distance au bord y changeait de signe, là où la barrière passe par la caméra elle-même. L'image finale n'en souffrait pas. Corrigé.

**Pixels magenta** : deux sont apparus à 0,998, de près, pendant le développement. Un rayon parmi huit y tombait presque exactement sur le bord. Un tel rayon est maintenant écarté de la moyenne, et le pixel n'est déclaré inconnu qu'au-delà d'un vingtième de son poids. **C'est une tolérance nouvelle, à juger.**

## 4. Le repli

Le moteur se compile hors de l'image, en arrière-plan quand la carte le permet. S'il est refusé, l'image d'AETHER continue, une phrase le dit, et rien ne reste bloqué. Vérifié en donnant au navigateur un vrai shader illisible, et non en simulant la réponse.

*Reste possible* : un pilote qui accepte le shader mais calcule faux. Seuls les essais matériels le diront.

## 5. Trois façons de montrer l'éclat

**Le problème.** L'éclat est rapporté à l'anneau le plus chaud. Plus le trou noir tourne vite, plus cet anneau est petit et brûlant, et plus le reste paraît sombre. À 10 r_s, le disque a 35 % de l'éclat maximal au repos, 2,4 % à 0,9, et **0,19 % à 0,998**.

| | 1. Exposition fixe | 2. Appareil photo | 3. Interprétation AETHER |
| --- | --- | --- | --- |
| Loi | Aucune | Ouverture = 0,7 × log₂(0,13 / lumière moyenne) | Éclat du disque élevé à la puissance √(ln é₀ / ln é), à 10 r_s |
| Bornes | | De −2 à +4 diaphragmes, en une à deux secondes | Jamais plus de contraste que le calcul |
| Agit sur | Rien | Toute l'image, ciel compris | Le disque seul, d'un anneau à l'autre |
| Au repos | Image d'aujourd'hui | Change selon la vue | **Image d'aujourd'hui** |
| Gaz qui approche plus brillant | Calculé | Calculé | Calculé : seul le contraste entre anneaux change |
| Teinte | Celle d'aujourd'hui | Celle d'aujourd'hui | Plus chaude que calculée au loin |
| À 10 r_s, rotation 0,998 | 0,19 % | 0,19 % × l'ouverture | 7,6 % |
| Ce qu'on perd | Le disque, à grande vitesse | La comparaison entre deux vues | La vraie chute de l'éclat |
| **Phrase pour l'onglet Modèle** | L'éclat se compare d'une rotation à l'autre. | L'exposition suit la lumière reçue : l'éclat ne se compare plus d'une vue à l'autre. | Le contraste du disque est adouci. C'est un choix artistique, pas un calcul. |

é est l'éclat à 10 r_s rapporté au maximum, é₀ le même au repos. Compenser tout l'écart donnerait le même disque à toutes les rotations : essayé, l'image devient plate et tous les trous noirs se ressemblent. La racine s'arrête à mi-chemin, en logarithme.

![Lois](../../research/kerr/figures/d2-brightness.png)

![Rotation 0,9](../../research/kerr/figures/d2-eclat-0.9.jpg)

![Rotation 0,998](../../research/kerr/figures/d2-eclat-0.998.jpg)

**Ce que je lis sur les images**, sans pouvoir juger à la place du fondateur :

- **1** est la seule où l'éclat se compare. À 0,998, vu de haut, on ne voit presque rien.
- **2** montre toujours quelque chose, mais fait monter le ciel et les étoiles, et assombrit les vues rapprochées déjà validées au repos.
- **3** garde le disque entier, la palette d'AETHER et l'image actuelle au repos. C'est la moins fidèle.

**Ma proposition, à trancher** : 3 par défaut, dite comme telle, et 1 à portée d'un geste, comme référence scientifique.

## 6. Coût, en rendu logiciel seulement

Millisecondes par image, 860 × 360, médiane de cinq :

| | Moteur actuel | D.1, 0,9 | D.2, 0 | D.2, 0,9 | D.2, 0,998 |
| --- | --- | --- | --- | --- | --- |
| De face, Basse | 322 | 194 | 205 | 283 | 287 |
| De face, Haute | 482 | 279 | 256 | 356 | 365 |
| Rapprochée, Haute | 1 160 | 326 | 389 | 614 | 609 |

Le lissage coûte de 28 à 88 % selon la vue. **Ne pas en déduire la vitesse sur une carte.**

## 7. Tests

| Contrôle | Résultat |
| --- | --- |
| Validation complète de D.1, refaite avec le nouveau fragment | **Résultats identiques au bit près** : 55 430 rayons, aucun mal classé au pas 0,1 |
| Tests unitaires | **463 sur 463** ; 460 avant |
| Scénarios Chromium | **67 sur 67** ; 65 avant |
| Moteur actuel, 19 vues de référence | 19 sur 19 identiques au bit près |
| Types, ESLint, build, vulnérabilités | Corrects, 0 vulnérabilité, aucune dépendance ajoutée |
| GitHub Actions | **Non lancé** |

**Échecs rencontrés** : faux bord au cœur de l'ombre et pixels magenta, ci-dessus. Traits parasites dans le ciel, quand la lumière repart presque dans le plan du disque : la bande y devenait sans fin, elle est bornée. Avertissement en console sur les cartes sans compilation en arrière-plan : la méthode est choisie avant.

**Tests existants modifiés** : le test qui interdisait tout réglage propre au moteur de Kerr nomme maintenant les deux seuls autorisés, neutres par défaut, et vérifie qu'ils ne touchent pas aux trajets. Le garde-fou des dépendances admet `brightness.ts`. **Aucun seuil relâché.**

## 8. Limites

- Le lissage est mesuré sur des images de 320 × 240 et 688 × 288, plus sévères qu'un grand écran. La texture du disque, hors du bord, n'est pas lissée davantage que dans le moteur actuel : léger moirage de l'arche aux petites tailles.
- Le trou noir vu exactement par la tranche garde quelques pixels faux, 0,15 au pire.
- L'appareil photo mesure 64 × 36 pixels : il peut manquer un point très petit et très brillant.
- Repères, étiquettes, valeurs et interrupteurs d'effets ne suivent toujours pas la rotation : c'est D.3.

## 9. Arbitrages à rendre

1. **Quel traitement de l'éclat**, 1, 2 ou 3, et lequel par défaut ? *Fondateur.*
2. **D.3 peut-elle commencer** : passage du moteur principal, si les images le justifient, repères et mesures qui suivent la rotation ? *Fondateur.*

## 10. Questions pour ChatGPT

1. Écarter un rayon indéterminé qui pèse moins d'un vingtième du pixel : acceptable, puisque la vue de confiance montre la zone ?
2. L'interprétation AETHER comprime le flux, et la teinte suit. Faut-il garder la teinte calculée, quitte à obtenir un disque rouge vif ? Essayé : très loin de la palette du projet.
3. La loi d'exposition, 0,7 et bornes de −2 à +4, vous paraît-elle défendable ?
4. La cible du lissage est une moyenne pondérée sur un pixel de rayon. Un filtre plus étroit serait plus net et moins stable. Bon compromis ?
