# SINGULARITY II, phase C.2 : le disque relativiste à l'image

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `fbd6b0f` (phase C.1). **Première modification volontaire de l'image.** Images et mesures en rendu logiciel : aucune ne vient d'une carte graphique. Aucune relecture humaine à ce jour. La décision artistique appartient à Benjamin.

## Résumé pour le fondateur

- **Le disque d'AETHER suit maintenant la relativité**, dans l'image, dans les nombres et dans les textes, en français et en anglais.
- **Avec un bord à 3 r_s, l'image change nettement** : bord interne plus sombre et plus doux, disque bien plus clair au loin. De face, le disque envoie 47 % de lumière en plus, et l'image finale est 20 % plus claire.
- **Avec un bord à 6 r_s, elle ne change presque pas** : 0,5 % au plus.
- **Rien d'autre n'a bougé** : trajets de la lumière, ombre, ciel, exposition, halo, teinte, textures, son. C'est prouvé, pas supposé.
- **L'exposition n'a pas été corrigée**, comme décidé. Le côté qui s'approche est plus blanc qu'avant : c'est le point à regarder.

![Les huit configurations](../../research/accretion/figures/ensemble-image.jpg)

## 1. Correction préalable de `readTable`

Défaut signalé par ChatGPT, **reproduit** : à 6 × (1 + 2⁻⁵²), la table répondait 7,97 × 10⁻³⁰ au lieu de 3,54 × 10⁻³⁰. La soustraction 1 − ξ n'avait plus de chiffres. Corrigé avec la forme du shader de diagnostic : écart = (r − r_in)/[r (1 + ξ)].

| 57 288 points, sept spins, onze bords | Avant | Après |
| --- | --- | --- |
| Pire erreur relative, à moins d'un millionième du bord | **125 %** | 1,3 × 10⁻⁶ |
| Pire erreur relative, ailleurs | 4,8 × 10⁻⁴ | 4,8 × 10⁻⁴ |
| Pire erreur **absolue**, partout (maximum du flux = 1) | 7,1 × 10⁻⁵ | 7,1 × 10⁻⁵ |

**Relatif et absolu ne disent pas la même chose.** Au ras du bord, le flux est sous 10⁻¹¹ : une erreur de 125 % y est invisible. Elle comptait pour la justesse, pas pour l'image. La table garde 256 valeurs.

**Processeur et shaders**, bords de 3 à 9 r_s, 11 264 anneaux, simple précision en rendu logiciel :

| Face au calcul complet | Médiane relative | Centile 99 | Maximum | Maximum absolu | Négatifs, non finis |
| --- | --- | --- | --- | --- | --- |
| Table lue par le processeur | 4 × 10⁻⁷ | 1,7 × 10⁻⁴ | 2,0 × 10⁻⁴ | 4,6 × 10⁻⁶ | 0 |
| Shader de diagnostic | 5 × 10⁻⁷ | 1,7 × 10⁻⁴ | 2,0 × 10⁻⁴ | 4,9 × 10⁻⁶ | 0 |
| **Shader de l'application** | 5 × 10⁻⁷ | 1,7 × 10⁻⁴ | 2,0 × 10⁻⁴ | 4,8 × 10⁻⁶ | 0 |

Le shader intégré et celui de diagnostic diffèrent de 3,8 × 10⁻⁷ au plus.

## 2. Intégration

| Exigence | Réalisation |
| --- | --- |
| Profil | `diskFlux()` dans `blackhole.frag.glsl`, double de `readTable()`. Aucune intégrale dans un fragment |
| Table | Une texture de 256 × 1, 32 bits, 1 Ko, lue sans filtrage matériel |
| Mise à jour | Pendant que le bord bouge, et alors seulement. 0,9 ms de calcul par image sur ce processeur. Aucun calcul ni envoi au repos : testé sur 600 images |
| Mémoire | Une seule texture pour toute la vie du matériau, rendue avec lui. Aucune ressource de plus après trente changements de bord |
| Contexte perdu | La scène est reconstruite, table comprise. Scénario existant, toujours réussi |
| Qualités et repli | Même table dans les quatre qualités. WebGL 2 seul requis, comme avant : aucune extension nouvelle |
| Flux au bord | Exactement nul, jamais négatif |

**Architecture.** Le modèle sert à l'image et aux formules de l'Atlas : il vit maintenant dans `src/core/physics` (`units.ts`, `kerrOrbits.ts`, `accretion/`). La table reste dans le module. L'ancien profil a quitté l'application ; il n'existe plus que dans les tests (`newtonianDisk.ts`) et dans l'outil de comparaison (`research/accretion/newtonian.mjs`).

**Garde-fou resserré.** Le moteur de trajectoires de Kerr n'est importé par rien. Les orbites, le disque et la table ne le sont que par des fichiers nommés. Et `spin(…)` ne peut être appelé dans l'application qu'avec zéro.

**Retour arrière** : annuler le commit de C.2. Ou, pour l'image seule, appliquer `newtonian.mjs` au shader.

## 3. E-17 : valeurs avant et après

4,3 millions de masses solaires, 10 % d'Eddington, spin nul. Valeurs retrouvées par le modèle, jamais écrites en dur.

| Bord | Affichée avant | Affichée maintenant | Rendement avant | Maintenant |
| --- | --- | --- | --- | --- |
| 3 r_s | 189 677 K | **154 209 K** | 5,72 % | 5,72 % |
| 3,5 r_s | 168 968 K | **151 089 K** | 5,72 % | 5,51 % |
| 4 r_s | 152 866 K | **144 940 K** | 5,72 % | 5,13 % |
| 5 r_s | 129 309 K | **132 208 K** | 5,72 % | 4,38 % |
| 6 r_s | 112 783 K | **121 532 K** | 5,72 % | 3,77 % |
| 9 r_s | 83 210 K | **99 768 K** | 5,72 % | 2,63 % |

Suivent aussi : débit, longueur d'onde la plus émise, puissance par mètre carré, et les formules de l'Atlas. **E-17 reste ouvert** jusqu'à la validation des images par Benjamin.

## 4. Les huit comparaisons

3440 × 1440, qualité Ultra, même instant, même grain, même exposition. Faites avec **les classes de rendu de l'application**, pas une imitation.

| Vue | Lumière du disque, avant tons | Image finale | Au moins un canal ≥ 235 | Écart à l'écran : centile 99,9 | Maximum |
| --- | --- | --- | --- | --- | --- |
| 1. De face, 3 r_s | **+47,3 %** | +19,7 % | 34 692 → 47 313 | 70 / 255 | 133 |
| 2. De face, 6 r_s | +0,50 % | +0,18 % | 104 615 → 105 578 | 1 | 16 |
| 3. Rapprochée, 3 r_s | +9,1 % | +4,8 % | 468 818 → 524 404 | 141 | 168 |
| 4. En hauteur, 3 r_s | **+42,7 %** | +29,8 % | 155 → 253 | 64 | 89 |
| 5. En hauteur, 6 r_s | +0,33 % | +0,19 % | 3 720 → 3 746 | 1 | 9 |
| 6. Tranche, 3 r_s | **+35,5 %** | +6,5 % | 5 177 → 5 931 | 54 | 122 |
| 7. Rapprochée, 6 r_s | +0,25 % | +0,08 % | 15 122 → 15 188 | 1 | 14 |
| 8. Tranche, 6 r_s | +0,47 % | +0,08 % | 8 456 → 8 552 | 1 | 17 |

Aucun canal n'atteint 255, ni avant ni après. Le plus clair reste à 250 de face et 251 de près (252 avant).

> **Corrigé en C.2.1** : cette colonne s'appelait « pixels presque blancs ». Un seul canal très lumineux ne fait pas un pixel blanc. Le vrai compte des blancs, les parts du halo et de la courbe : [C21.md](C21.md).

**Série thermique**, Doppler et décalage coupés :

| Vue | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lumière du disque | +47,0 % | +0,49 % | +11,4 % | +33,9 % | +0,31 % | +31,7 % | +0,25 % | +0,45 % |

L'effet vient donc du profil lui-même : couper les effets relativistes ne le change guère.

![Série thermique](../../research/accretion/figures/ensemble-thermal.jpg)

### Où l'image change, vue de face, bord à 3 r_s

Chaque pixel est classé selon le premier anneau que son rayon rencontre. Il contient aussi ce que l'on voit derrière, à travers le gaz : ce n'est donc pas le profil pur.

| Rayon / bord | 1 à 1,02 | 1,05 | 1,1 | 1,2 | 1,36 | 1,6 | 2 | 3 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lumière, après / avant | 0,44 | 0,68 | 0,79 | 0,97 | 1,10 | 1,18 | 1,36 | 2,05 | 2,37 |

- **Bord interne** : jusqu'à deux fois plus sombre, et son contour s'adoucit.
- **Point le plus lumineux** : il s'éloigne, de 5,6 à 6,4 r_s de face, de 5,9 à 6,4 de près. Les textures du gaz le déplacent un peu.
- **Disque extérieur** : deux fois plus clair et plus. C'est l'essentiel de la lumière gagnée.

**Profil physique et image ne coïncident pas exactement**, et c'est normal : l'opacité du bord, les textures et les images secondaires s'y ajoutent, avant puis après.

### Hors du disque

| Contrôle, 16 images | Résultat |
| --- | --- |
| Endroit où chaque rayon rencontre le disque, ancien et nouveau shader | Identique au bit près |
| Ciel sans disque | Identique au bit près |
| Lumière hors du disque, avant halo | **Aucun pixel changé** |
| Image finale hors du disque, sans halo, à plus de 2 pixels de lui | **Aucun pixel changé** |
| Avec halo, plus loin, vue 1 | Jusqu'à 27 / 255 : le halo d'un disque plus clair est plus clair |
| À moins de 2 pixels du disque | Jusqu'à 73 : le lissage des contours lit les pixels voisins |

**Avec un bord à 6 r_s, l'écart n'est pas borné par les 3 % du profil.** Quelques pixels isolés changent de 9 à 17 niveaux, et de 53 au plus dans la série thermique. Ils sont sur les contours, où le lissage se déclenche ou non selon un seuil. Pour 99,9 % des pixels, l'écart est d'un niveau au plus.

## 5. Mouvement et transitions

Séquences au soixantième de seconde, qualité Basse, 860 × 360. Luminance moyenne sur 255.

| Séquence | Plus grand pas d'une image à l'autre, avant | Après |
| --- | --- | --- |
| Tout arrêté | 0 | 0 |
| Gaz en mouvement | 0,018 | 0,021 |
| Caméra qui descend et tourne | 12,3 | 12,5 |
| Bord de 3 à 6 r_s | 3,17 | **1,58** |
| Bord de 6 à 3 r_s | 1,82 | 1,76 |

**Aucun saut ni rupture de la luminosité moyenne** dans ces séquences. Une moyenne ne voit pas un scintillement local : contrôles par zone dans [C21.md](C21.md). L'exposition n'est pas automatique : elle ne peut pas sauter. Changer de qualité donne le même éclat moyen, à 2 % près, avant comme après.

## 6. Coût

Rendu logiciel, 860 × 360, image complète, ancien et nouveau en alternance :

| | Ancien | Nouveau |
| --- | --- | --- |
| De face, qualité Basse | 357 ms | 355 ms |
| De face, Haute | 542 ms | 542 ms |
| Rapprochée, Basse | 777 ms | 784 ms |
| Rapprochée, Haute | 1 317 ms | 1 304 ms |

Écart de 1 % au plus, dans le bruit de la mesure. **Cela ne dit rien d'une vraie carte.** JavaScript livré : 12 Ko de plus, avant compression.

## 7. Textes, en français et en anglais

| Endroit | Ce qui change |
| --- | --- |
| Expérimenter | « Puissance émise par le disque », « Énergie de masse changée en lumière », une phrase sous le bord interne quand il dépasse la dernière orbite stable |
| Atlas, disque d'accrétion | Quatre affirmations réécrites, aux niveaux Passionné et Expert. Découverte inchangé : il restait vrai |
| Onglet Modèle | Deux lignes : profil relativiste, et approximation d'un bord plus lointain |
| Formules | Rendement selon le bord, débit, température avec sa correction relativiste 𝓡 |
| Fiche de modèle | Équations, hypothèses, limites, lumière avalée et de retour |
| Sources et corrections | Li et al. 2005 ajoutée ; correction SC-009 |

La luminosité est dite « émise », jamais « reçue ». Pour un disque tronqué, la fiche ne cite qu'un cas étudié (20 % à 6 r_s), présenté comme tel et non comme une borne.

## 8. Lumière de retour

**Li, Zimmerman, Narayan et McClintock 2005 : ouverte, partie 3.1 lue. Les deux chiffres annoncés y sont.** Ils suivent trois destins, en énergie : retour sur le disque, capture, fuite. La lumière qui retombe *à l'intérieur* du bord compte comme capturée.

| Part de l'énergie émise | Retour | Capture | Fuite |
| --- | --- | --- | --- |
| Li et al., spin nul | 1,7 % | 0,66 % | 97,6 % |
| **AETHER, mêmes définitions** | **1,68 %** | **0,66 %** | **97,7 %** |
| Li et al., spin 0,9999 | 27 % | 4 % | 69 % |
| **AETHER** | 24,6 % | 3,9 % | 71,6 % |

À spin nul, l'accord est complet. À 0,9999, il manque 2,4 points de retour. **Écart inexpliqué quantitativement.** Li et al. suivent aussi la lumière absorbée, retraitée puis réémise, ce que le nôtre ne fait pas. Rien ne montre que cela suffise à expliquer ces 2,4 points.

Nos 17 % à spin 0,998 ont cette même définition : énergie, première interception. Les 53 % concernent un seul anneau, le plus brillant. Les 5,2 % de lumière avalée de C.1 supposent un disque transparent, comme chez Thorne : **une autre question**. Référence inscrite pour la phase E. Aucune auto-irradiation n'est ajoutée ici.

## 9. Non-régression

| Contrôle | Résultat |
| --- | --- |
| Types, ESLint, build, licences, vulnérabilités | Corrects, 0 vulnérabilité, aucune dépendance ajoutée |
| Tests unitaires | 398 sur 398 ; 390 avant |
| Scénarios Chromium | 52 sur 52 ; 51 avant. Deux scénarios cherchaient l'ancien titre de la fiche du disque : échoués une fois, adaptés, réussis |
| 19 vues historiques, avec l'ancien profil remis dans le shader d'aujourd'hui | **19 sur 19 identiques au bit près** : seul le profil a changé |
| 19 vues candidates, nouveau profil | Enregistrées à part, refaites à l'identique |
| GitHub Actions | **Non lancé** |

**Les anciennes références sont intactes.** L'outil refuse désormais de les réécrire. Les nouvelles les remplaceront seulement après votre validation.

**Tests modifiés** : `physics.test.ts` (l'ancien profil n'y est plus testé, il l'est dans la comparaison d'E-17), `knowledge.test.ts` et `integrity.test.ts` (formules, 58 équations au lieu de 54, garde-fou), `kerr.test.ts` (importation). Un scénario ajouté, trois ajustés : nombre d'équations, et nouveau titre de la fiche du disque. **Aucun seuil relâché.**

## 10. Limites

- **Aucune carte graphique réelle.** Les écarts d'arrondi, les durées et le rendu des contours y seront à vérifier.
- L'image ne reprend du modèle que la *répartition* de la lumière. Son éclat général et sa teinte restent des réglages artistiques.
- Les séquences animées sont courtes et en basse définition.
- Les images d'Explorer montrent encore l'ancien disque : elles seront refaites après validation.
- E-22 : ouvert à cette date, résolu en C.2.1.

## 11. Décisions prises sans consigne

1. Placer le modèle dans `core/physics`, pour ne pas écrire deux fois ses équations.
2. Comparer avec le vrai code de rendu, ciel et halo compris, plutôt qu'avec un montage.
3. Ajouter une ligne et une phrase à Expérimenter, rien de plus.
4. Ne pas refaire les images d'Explorer avant votre décision.
5. Garder les images sans perte hors du dépôt (290 Mo), avec leurs empreintes.

## 12. Décisions artistiques à soumettre à Benjamin

> **Tranchées le 24 décembre 2026** : exposition gardée, hautes lumières et bord interne validés tels quels.

1. **L'exposition.** La garder, ou la baisser légèrement pour retrouver l'éclat d'avant ? Le réglage « Exposition » d'Expérimenter permet déjà d'essayer.
2. **Le côté qui s'approche.** La zone blanche, trois canaux à 235 ou plus, grandit de 29 % de face. Acceptable, ou trop ?
3. **Le bord interne plus doux** : plus juste, moins tranché. Vous convient-il ?

## 13. Essayer sur la RTX 4070 Ti Super

> Reporté juste avant le déploiement : essai M5 de la [liste](../RELEASE_CHECKLIST.md).

Un seul fichier, `AETHER-comparaison-disque.html`, sans installation ni connexion :

1. L'ouvrir dans Chrome ou Edge, puis F11 pour le plein écran.
2. Vérifier que la ligne « Carte utilisée » nomme bien la RTX.
3. **Espace** passe de l'ancien au nouveau, les **flèches** changent de vue, **3** montre la différence, **H** cache la barre.
4. « Mesurer les durées » compare les deux profils en 1920 × 1080 et 3440 × 1440. Copier le texte obtenu.
5. « Enregistrer les 24 images » produit les huit comparaisons à la définition choisie, sans perte.
