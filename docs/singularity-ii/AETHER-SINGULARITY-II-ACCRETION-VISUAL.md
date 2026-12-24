# AETHER — SINGULARITY II v0.3.0 — Phase C.2 : le disque relativiste à l'image

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche `singularity-ii-v0.3.0`, à la suite de `fbd6b0f` (phase C.1). Fichier produit par `research/consolidate-accretion-visual.mjs` : corriger les documents d'origine, pas celui-ci.

## Questions posées à la revue

1. **Le shader** (annexe A, `diskFlux`) : cette lecture de la table peut-elle échouer sur une vraie carte, par exemple si `int(place)` arrondit autrement au dernier intervalle ?
2. **La preuve d'isolement** (partie 1, § 4 et 9) : l'ancien profil remis dans le shader redonne les 19 images au bit près. Reste-t-il un changement involontaire que cette méthode ne verrait pas ?
3. **La normalisation** : l'éclat maximal vaut 1 quel que soit le bord, comme avant. Un disque tronqué paraît donc aussi lumineux qu'un disque complet. Faut-il le dire au visiteur ?
4. **La lumière de retour** (partie 1, § 8) : notre explication des 2,4 points manquants à spin 0,9999 est-elle la bonne ?
5. **Les textes** (annexe B) : une phrase promet-elle plus que le modèle ?
6. **Les images** : le blanc du côté qui s'approche vient-il encore du modèle, ou déjà de la compression des tons ?

## Partie 1. Résultats

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `fbd6b0f` (phase C.1). **Première modification volontaire de l'image.** Images et mesures en rendu logiciel : aucune ne vient d'une carte graphique. Aucune relecture humaine à ce jour. La décision artistique appartient à Benjamin.

### Résumé pour le fondateur

- **Le disque d'AETHER suit maintenant la relativité**, dans l'image, dans les nombres et dans les textes, en français et en anglais.
- **Avec un bord à 3 r_s, l'image change nettement** : bord interne plus sombre et plus doux, disque bien plus clair au loin. De face, le disque envoie 47 % de lumière en plus, et l'image finale est 20 % plus claire.
- **Avec un bord à 6 r_s, elle ne change presque pas** : 0,5 % au plus.
- **Rien d'autre n'a bougé** : trajets de la lumière, ombre, ciel, exposition, halo, teinte, textures, son. C'est prouvé, pas supposé.
- **L'exposition n'a pas été corrigée**, comme décidé. Le côté qui s'approche est plus blanc qu'avant : c'est le point à regarder.

*[Les huit configurations : `ensemble-image.jpg`]*

### 1. Correction préalable de `readTable`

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

### 2. Intégration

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

### 3. E-17 : valeurs avant et après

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

### 4. Les huit comparaisons

3440 × 1440, qualité Ultra, même instant, même grain, même exposition. Faites avec **les classes de rendu de l'application**, pas une imitation.

| Vue | Lumière du disque, avant tons | Image finale | Pixels presque blancs (≥ 235) | Écart à l'écran : centile 99,9 | Maximum |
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

**Série thermique**, Doppler et décalage coupés :

| Vue | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lumière du disque | +47,0 % | +0,49 % | +11,4 % | +33,9 % | +0,31 % | +31,7 % | +0,25 % | +0,45 % |

L'effet vient donc du profil lui-même : couper les effets relativistes ne le change guère.

*[Série thermique : `ensemble-thermal.jpg`]*

#### Où l'image change, vue de face, bord à 3 r_s

Chaque pixel est classé selon le premier anneau que son rayon rencontre. Il contient aussi ce que l'on voit derrière, à travers le gaz : ce n'est donc pas le profil pur.

| Rayon / bord | 1 à 1,02 | 1,05 | 1,1 | 1,2 | 1,36 | 1,6 | 2 | 3 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lumière, après / avant | 0,44 | 0,68 | 0,79 | 0,97 | 1,10 | 1,18 | 1,36 | 2,05 | 2,37 |

- **Bord interne** : jusqu'à deux fois plus sombre, et son contour s'adoucit.
- **Point le plus lumineux** : il s'éloigne, de 5,6 à 6,4 r_s de face, de 5,9 à 6,4 de près. Les textures du gaz le déplacent un peu.
- **Disque extérieur** : deux fois plus clair et plus. C'est l'essentiel de la lumière gagnée.

**Profil physique et image ne coïncident pas exactement**, et c'est normal : l'opacité du bord, les textures et les images secondaires s'y ajoutent, avant puis après.

#### Hors du disque

| Contrôle, 16 images | Résultat |
| --- | --- |
| Endroit où chaque rayon rencontre le disque, ancien et nouveau shader | Identique au bit près |
| Ciel sans disque | Identique au bit près |
| Lumière hors du disque, avant halo | **Aucun pixel changé** |
| Image finale hors du disque, sans halo, à plus de 2 pixels de lui | **Aucun pixel changé** |
| Avec halo, plus loin, vue 1 | Jusqu'à 27 / 255 : le halo d'un disque plus clair est plus clair |
| À moins de 2 pixels du disque | Jusqu'à 73 : le lissage des contours lit les pixels voisins |

**Avec un bord à 6 r_s, l'écart n'est pas borné par les 3 % du profil.** Quelques pixels isolés changent de 9 à 17 niveaux, et de 53 au plus dans la série thermique. Ils sont sur les contours, où le lissage se déclenche ou non selon un seuil. Pour 99,9 % des pixels, l'écart est d'un niveau au plus.

### 5. Mouvement et transitions

Séquences au soixantième de seconde, qualité Basse, 860 × 360. Luminance moyenne sur 255.

| Séquence | Plus grand pas d'une image à l'autre, avant | Après |
| --- | --- | --- |
| Tout arrêté | 0 | 0 |
| Gaz en mouvement | 0,018 | 0,021 |
| Caméra qui descend et tourne | 12,3 | 12,5 |
| Bord de 3 à 6 r_s | 3,17 | **1,58** |
| Bord de 6 à 3 r_s | 1,82 | 1,76 |

**Aucun saut, aucune rupture, aucun scintillement nouveau** dans ces séquences. L'exposition n'est pas automatique : elle ne peut pas sauter. Changer de qualité donne le même éclat moyen, à 2 % près, avant comme après.

### 6. Coût

Rendu logiciel, 860 × 360, image complète, ancien et nouveau en alternance :

| | Ancien | Nouveau |
| --- | --- | --- |
| De face, qualité Basse | 357 ms | 355 ms |
| De face, Haute | 542 ms | 542 ms |
| Rapprochée, Basse | 777 ms | 784 ms |
| Rapprochée, Haute | 1 317 ms | 1 304 ms |

Écart de 1 % au plus, dans le bruit de la mesure. **Cela ne dit rien d'une vraie carte.** JavaScript livré : 12 Ko de plus, avant compression.

### 7. Textes, en français et en anglais

| Endroit | Ce qui change |
| --- | --- |
| Expérimenter | « Puissance émise par le disque », « Énergie de masse changée en lumière », une phrase sous le bord interne quand il dépasse la dernière orbite stable |
| Atlas, disque d'accrétion | Quatre affirmations réécrites, aux niveaux Passionné et Expert. Découverte inchangé : il restait vrai |
| Onglet Modèle | Deux lignes : profil relativiste, et approximation d'un bord plus lointain |
| Formules | Rendement selon le bord, débit, température avec sa correction relativiste 𝓡 |
| Fiche de modèle | Équations, hypothèses, limites, lumière avalée et de retour |
| Sources et corrections | Li et al. 2005 ajoutée ; correction SC-009 |

La luminosité est dite « émise », jamais « reçue ». Pour un disque tronqué, la fiche ne cite qu'un cas étudié (20 % à 6 r_s), présenté comme tel et non comme une borne.

### 8. Lumière de retour

**Li, Zimmerman, Narayan et McClintock 2005 : ouverte, partie 3.1 lue. Les deux chiffres annoncés y sont.** Ils suivent trois destins, en énergie : retour sur le disque, capture, fuite. La lumière qui retombe *à l'intérieur* du bord compte comme capturée.

| Part de l'énergie émise | Retour | Capture | Fuite |
| --- | --- | --- | --- |
| Li et al., spin nul | 1,7 % | 0,66 % | 97,6 % |
| **AETHER, mêmes définitions** | **1,68 %** | **0,66 %** | **97,7 %** |
| Li et al., spin 0,9999 | 27 % | 4 % | 69 % |
| **AETHER** | 24,6 % | 3,9 % | 71,6 % |

À spin nul, l'accord est complet. À 0,9999, il manque 2,4 points de retour. **Explication probable, non démontrée** : leur total compte aussi la lumière absorbée puis réémise, surtout au centre, d'où elle retombe facilement. Le nôtre s'arrête à la première interception.

Nos 17 % à spin 0,998 ont cette même définition : énergie, première interception. Les 53 % concernent un seul anneau, le plus brillant. Les 5,2 % de lumière avalée de C.1 supposent un disque transparent, comme chez Thorne : **une autre question**. Référence inscrite pour la phase E. Aucune auto-irradiation n'est ajoutée ici.

### 9. Non-régression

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

### 10. Limites

- **Aucune carte graphique réelle.** Les écarts d'arrondi, les durées et le rendu des contours y seront à vérifier.
- L'image ne reprend du modèle que la *répartition* de la lumière. Son éclat général et sa teinte restent des réglages artistiques.
- Les séquences animées sont courtes et en basse définition.
- Les images d'Explorer montrent encore l'ancien disque : elles seront refaites après validation.
- E-22 reste ouvert. Avant la phase D : domaine numérique écrit, distance à l'horizon et Δ sans soustraction, verdict indécidable rendu comme tel.

### 11. Décisions prises sans consigne

1. Placer le modèle dans `core/physics`, pour ne pas écrire deux fois ses équations.
2. Comparer avec le vrai code de rendu, ciel et halo compris, plutôt qu'avec un montage.
3. Ajouter une ligne et une phrase à Expérimenter, rien de plus.
4. Ne pas refaire les images d'Explorer avant votre décision.
5. Garder les images sans perte hors du dépôt (290 Mo), avec leurs empreintes.

### 12. Décisions artistiques à soumettre à Benjamin

1. **L'exposition.** La garder, ou la baisser légèrement pour retrouver l'éclat d'avant ? Le réglage « Exposition » d'Expérimenter permet déjà d'essayer.
2. **Le côté qui s'approche.** La zone presque blanche grandit d'un tiers de face. Acceptable, ou trop ?
3. **Le bord interne plus doux** : plus juste, moins tranché. Vous convient-il ?

### 13. Essayer sur la RTX 4070 Ti Super

Un seul fichier, `AETHER-comparaison-disque.html`, sans installation ni connexion :

1. L'ouvrir dans Chrome ou Edge, puis F11 pour le plein écran.
2. Vérifier que la ligne « Carte utilisée » nomme bien la RTX.
3. **Espace** passe de l'ancien au nouveau, les **flèches** changent de vue, **3** montre la différence, **H** cache la barre.
4. « Mesurer les durées » compare les deux profils en 1920 × 1080 et 3440 × 1440. Copier le texte obtenu.
5. « Enregistrer les 24 images » produit les huit comparaisons à la définition choisie, sans perte.

---

## Partie 2. État des écarts

#### E-17. Température du disque 23 % trop haute (nouveau)

- **Constat** : à débit égal et bord interne à 3 r_s, le profil newtonien donne une température maximale 23 % plus haute que la solution relativiste, et la place à 4,1 r_s au lieu de 4,8. L'écart dépend de ces conditions.
- **Décision du fondateur, 22 décembre 2026** : traiter ensemble le profil relativiste et le rendement énergétique dans SINGULARITY II (v0.3.0), sous réserve de validation scientifique et technique. Rien n'est implémenté.
- **Fait** : préparation complète dans DISK_PROFILE.md ; écart écrit dans l'Atlas et dans la fiche du modèle.
- **Reste** : la réalisation, les tests, les images avant et après, et leur validation. **L'écart reste ouvert jusque-là.**
- **22 décembre 2026** : les trois écarts (+23 %, +12 %, −17 %) sont recalculés de façon indépendante par ChatGPT, et retrouvés à l'identique. La phase B de SINGULARITY II fournit les orbites nécessaires. **Toujours ouvert** : la correction appartient à la phase C.
- **24 décembre 2026, phase C.1** : le disque relativiste est écrit et testé, sans être branché. Les trois écarts sont retrouvés avec le code de l'application, et leurs deux causes séparées : profil trop chaud, débit calculé avec un rendement fixe. Détail dans ACCRETION.md. **Toujours ouvert** : la fermeture dépend de l'intégration visuelle (C.2) et de la validation du fondateur.
- **24 décembre 2026, phase C.2** : profil et rendement corrigés ensemble, dans l'image, les nombres, les formules et les textes. Les huit comparaisons sont prêtes. **Toujours ouvert** : il manque la validation des images par le fondateur, sur une vraie carte graphique de préférence.

#### E-22. Bord de l'ombre imprécis tout contre l'horizon (nouveau)

- **Constat**, seconde revue de ChatGPT, reproduit le 24 décembre 2026 : `shadowEdge` répond 0,785 rad au lieu de 2,6 × 10⁻⁷ pour un observateur à 10⁻¹⁴ rayon d'horizon au-dessus de lui.
- **Domaine** : l'erreur relative dépasse un millième à partir de 3 × 10⁻¹⁰ au-dessus de l'horizon à spin ±0,998, et de 3 × 10⁻¹² à spin nul. Elle grandit ensuite, et **la fonction ne le signale pas**.
- **Causes** : r² − 2r + a² perd ses chiffres près de l'horizon ; puis une réponse « indécidable » est prise pour une position précise du bord.
- **Gravité** : basse. Rien n'utilise cette fonction dans l'application, et la caméra ne descend pas sous 2 r_s. À cette distance et au-delà, 12 600 directions contrôlées, aucune en défaut. **La précision n'est en revanche pas garantie pour tout observateur hors de l'horizon**, et les documents ne le disent plus.
- **Solutions envisagées**, de la plus simple à la plus complète : refuser un observateur trop proche, à une distance écrite ; donner la distance à l'horizon elle-même, et calculer Δ = (r − r₊)(r − r₋) sans soustraction ; rendre un encadrement au lieu d'un point quand le verdict est indécidable ; remplacer la dichotomie par l'équation 48 de Perlick et Tsupko. Proposition : les deux premières.
- **Échéance** : avant la phase D. Non corrigé en C.1, comme demandé. Un test fixe le domaine sûr.

---

## Annexe A. Code

### Dans `blackhole.frag.glsl`

```glsl
// Flux of the disk over its greatest value, r > uRin (Page & Thorne 1974, no rotation). Mirror of
// readTable() in rendering/diskTable.ts: changing one means changing the other. The factors that vanish
// at the edge are written out, from r - uRin and not from 1 - xi, which has no digits left there.
float diskFlux(float r) {
  float xi = sqrt(uRin / r);
  int last = textureSize(uDiskTable, 0).x - 1;
  float place = xi * float(last);
  int i = min(int(place), last - 1);
  float smoothPart = mix(texelFetch(uDiskTable, ivec2(i, 0), 0).r, texelFetch(uDiskTable, ivec2(i + 1, 0), 0).r, place - float(i));
  float gap = (r - uRin) / (r * (1.0 + xi));
  float xi2 = xi * xi;
  return uDiskScale * xi2 * xi2 * xi2 * gap * (0.5 * gap + uDiskSlack * xi) * smoothPart / (1.0 - 1.5 / r);
}

// … dans crossDisk()
// Frequency ratio observed / emitted, split into its gravitational and Doppler factors.
  float gravity = sqrt(1.0 - 1.0 / r) / lapseObserver;
  float beta2 = 0.5 / (r - 1.0);
  float doppler = sqrt(1.0 - beta2) / (1.0 - omega * photonL);
  float g = mix(1.0, gravity, uRedshift) * mix(1.0, doppler, uDoppler);

  float relative = g * sqrt(sqrt(diskFlux(r))); // temperature over the greatest one, as received
  float r2 = relative * relative;
  vec3 source = blackbody(relative * uTemperature) * r2 * r2 * filaments * uDiskGain;
```

### `src/modules/singularity/rendering/diskTable.ts`

```ts
/**
 * The profile of the disk, prepared for a shader. Used by no image yet: the shader of today keeps its own.
 *
 * With xi = sqrt(r_in / r), from 1 at the edge to 0 far away, and slack = 1 - sqrt(last stable orbit / r_in):
 *
 *   flux / greatest flux = scale xi^6 (1 - xi) ((1 - xi)/2 + slack xi) T(xi) / (1 - 3 z^2 + 2 a z^3),  z = xi / sqrt(r_in)
 *
 * T alone is in the table. What vanishes at the edge, as the square of the distance at the last stable orbit
 * and in proportion to it elsewhere, is written out: the flux there is zero, not nearly zero, and never
 * negative. A table of the temperature itself cannot follow its vertical slope: it is wrong by
 * 100 % next to the edge, whatever its size (research/kerr/c/tables.mjs).
 *
 * Mass and accretion rate only scale the flux: the table depends on the spin and the inner edge, no more.
 */
import { brightestRing, innerEdge, release, rootGap } from '@/core/physics/accretion/pageThorne';
import { lastStableOrbit } from '@/core/physics/kerrOrbits';
import type { LengthM, Spin } from '@/core/physics/units';

/** Smallest power of two whose worst error on the flux stays under one part in a thousand. */
export const TABLE_SIZE = 256;

export interface DiskTable {
  readonly spin: Spin;
  readonly inner: LengthM;
  /** T at xi = i / (size - 1), one kilobyte. */
  readonly values: Float32Array;
  readonly scale: number;
  /** Zero when the disk goes down to the last stable orbit. Given whole: a shader could not subtract it. */
  readonly slack: number;
}

const lean = (xi: number, slack: number): number => 0.5 * (1 - xi) + slack * xi;

export function diskTable(a: Spin, asked?: LengthM, size = TABLE_SIZE): DiskTable {
  const inner = innerEdge(a, asked);
  const slack = rootGap(inner, lastStableOrbit(a)) / Math.sqrt(inner);
  const values = Float32Array.from({ length: size }, (_, i) => {
    // Both ends are limits: infinity, where T is 2, and the edge, where it is a ratio of two zeros.
    if (i === 0) return 2;
    const xi = Math.min(i / (size - 1), 1 - 1e-7);
    return release((inner / (xi * xi)) as LengthM, inner, a).mean / lean(xi, slack);
  });
  return { spin: a, inner, values, slack, scale: 3 / (8 * Math.PI * inner ** 3 * brightestRing(inner, a).shape) };
}

/** What the shader will do with it. Flux over the greatest flux; the fourth root is the temperature. */
export function readTable({ spin: a, inner, values, slack, scale }: DiskTable, r: LengthM): number {
  if (r <= inner) return 0;
  const xi = Math.sqrt(inner / r);
  const place = xi * (values.length - 1);
  const i = Math.min(Math.floor(place), values.length - 2);
  const [left = NaN, right = NaN] = values.subarray(i, i + 2);
  const z = xi / Math.sqrt(inner);
  // 1 - xi from r - r_in, which is exact next to the edge: 1 - xi itself has lost its digits there.
  const gap = (r - inner) / (r * (1 + xi));
  return (scale * xi ** 6 * gap * (0.5 * gap + slack * xi) * (left + (place - i) * (right - left))) / (1 - 3 * z * z + 2 * a * z ** 3);
}

/** One table at a time, remade only when the spin or the edge has changed: never once per image. */
export function diskTableKeeper(): (a: Spin, asked?: LengthM) => DiskTable {
  let kept: DiskTable | undefined;
  return (a, asked) => {
    const inner = innerEdge(a, asked);
    if (kept?.spin !== a || kept.inner !== inner) kept = diskTable(a, inner);
    return kept;
  };
}
```

### `src/modules/singularity/BlackHoleMaterial.ts`

```ts
import type { Matrix3 } from 'three';
import {
  DataTexture,
  FloatType,
  Matrix4,
  RedFormat,
  Vector2,
  Vector3,
  type PerspectiveCamera,
  type RawShaderMaterial,
  type Texture,
} from 'three';
import { createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { lengthRs, rsToM, spin } from '@/core/physics/units';
import type { QualityPreset } from '@/core/quality';
import fragmentShader from '@/shaders/blackhole.frag.glsl?raw';
import type { PhenomenonId } from './content/types';
import { diskTableKeeper, TABLE_SIZE } from './rendering/diskTable';
import type { Params } from './store';

/** The pattern repeats every PERIOD = 70 in the shader; wrapping keeps the uniform precise. */
const TIME_WRAP = 7000;
/** Disk aspect ratio H / r. */
const THICKNESS = 0.014;

/** The black hole on screen does not rotate. */
const STILL = spin(0);

const damp = (from: number, to: number, rate: number, dt: number): number =>
  to + (from - to) * Math.exp(-rate * dt);

/** Owns the shader and eases every parameter towards its target so that no change is abrupt. */
export class BlackHoleMaterial {
  readonly material: RawShaderMaterial;
  private readonly u;
  /** Profile of the disk. One texture for the life of the material: its content changes, not its size. */
  private readonly profile = new DataTexture(new Float32Array(TABLE_SIZE), TABLE_SIZE, 1, RedFormat, FloatType);
  private readonly tableFor = diskTableKeeper();
  private written: ReturnType<typeof this.tableFor> | null = null;

  constructor(textures: { sky: Texture; noise: Texture; blackbody: Texture }, skyRotation: Matrix3) {
    this.u = {
      uSky: { value: textures.sky },
      uNoise: { value: textures.noise },
      uBlackbody: { value: textures.blackbody },
      uInverseProjection: { value: new Matrix4() },
      uCameraWorld: { value: new Matrix4() },
      uCamera: { value: new Vector3() },
      uSkyRotation: { value: skyRotation },
      uPixelAngle: { value: 0.001 },
      uRayStep: { value: 0.1 },
      uMaxSteps: { value: 150 },
      uBound: { value: 24 },
      uLensing: { value: 1 },
      uDoppler: { value: 1 },
      uRedshift: { value: 1 },
      uTime: { value: 900 },
      uDisk: { value: 0 },
      uRin: { value: 3 },
      uDiskTable: { value: this.profile },
      uDiskScale: { value: 0 },
      uDiskSlack: { value: 0 },
      uRout: { value: 15 },
      uThickness: { value: THICKNESS },
      uOpticalDepth: { value: 3 },
      uTemperature: { value: 5200 },
      uContrast: { value: 0.85 },
      uDiskGain: { value: 1.35 },
      uSkyGain: { value: 1 },
      uGrid: { value: 0 },
      uGuides: { value: new Vector2() },
    };
    this.material = createFullscreenMaterial(fragmentShader, this.u);
    this.writeProfile();
  }

  /** Follows the inner edge. The table is made again, about a millisecond, only while that edge moves. */
  private writeProfile(): void {
    const table = this.tableFor(STILL, rsToM(lengthRs(this.u.uRin.value)));
    if (table === this.written) return;
    this.written = table;
    (this.profile.image.data as Float32Array).set(table.values);
    this.profile.needsUpdate = true;
    this.u.uDiskScale.value = table.scale;
    this.u.uDiskSlack.value = table.slack;
  }

  /** @param timeStep advance of the disk, in r_s / c */
  update(
    p: Params & { phenomenon: PhenomenonId | null },
    camera: PerspectiveCamera,
    renderHeight: number,
    preset: QualityPreset,
    dt: number,
    timeStep: number,
  ): void {
    const u = this.u;
    u.uInverseProjection.value.copy(camera.projectionMatrixInverse);
    u.uCameraWorld.value.copy(camera.matrixWorld);
    u.uCamera.value.copy(camera.position);
    u.uPixelAngle.value = (camera.fov * Math.PI) / 180 / Math.max(1, renderHeight);
    u.uRayStep.value = preset.rayStep;
    u.uMaxSteps.value = preset.maxSteps;

    u.uTime.value = (u.uTime.value + timeStep) % TIME_WRAP;
    const ease = (uniform: { value: number }, target: number, rate = 5): void => {
      const next = damp(uniform.value, target, rate, dt);
      uniform.value = Math.abs(next - target) < 1e-4 * Math.max(1, Math.abs(target)) ? target : next;
    };
    ease(u.uLensing, p.lensing ? 1 : 0, 2.2);
    ease(u.uDoppler, p.doppler ? 1 : 0, 3);
    ease(u.uRedshift, p.redshift ? 1 : 0, 3);
    ease(u.uDisk, 1, 1.2);
    ease(u.uRin, p.innerRadius);
    this.writeProfile();
    ease(u.uRout, p.outerRadius);
    // Wide enough to hold the disk; beyond, bending is first-order.
    u.uBound.value = Math.max(20, u.uRout.value * 1.15);
    ease(u.uOpticalDepth, 6 * p.opacity ** 2.2);
    ease(u.uTemperature, p.temperature);
    ease(u.uContrast, p.contrast);
    ease(u.uSkyGain, p.stars);
    ease(u.uGrid, p.grid ? 1 : 0, 6);
    const k = 1 - Math.exp(-6 * dt);
    const guides = u.uGuides.value;
    guides.x += ((p.guides || p.phenomenon === 'isco' ? 1 : 0) - guides.x) * k;
    guides.y += ((p.guides ? 1 : 0) - guides.y) * k;
  }

  dispose(): void {
    this.material.dispose();
    this.profile.dispose();
  }
}
```

### `src/modules/singularity/derived.ts`

```ts
import { hottestRing, peakBand, THIN_DISK_RANGE, thinDisk } from '@/core/physics/accretion/disk';
import { G_STANDARD } from '@/core/physics/constants';
import { lengthRs, rsToM, solarMasses, spin } from '@/core/physics/units';
import {
  hawkingTemperature,
  lightCrossingTime,
  orbitalPeriod,
  schwarzschildRadius,
  tidalStretch,
} from './physics/schwarzschild';
import type { PhysicalParams } from './store';

/** Dimensional values that follow from the physical parameters. */
export function derive(p: PhysicalParams) {
  const rs = schwarzschildRadius(p.mass);
  const disk = thinDisk({ mass: solarMasses(p.mass), spin: spin(0), eddington: p.eddington, inner: rsToM(lengthRs(p.innerRadius)) });
  const { temperature } = hottestRing(disk);
  return {
    rs,
    timeUnit: lightCrossingTime(p.mass),
    innerPeriod: orbitalPeriod(p.mass, p.innerRadius),
    temperature,
    /** Share of the rest mass turned into light, all of it: also what the hole then swallows. */
    efficiency: disk.efficiency,
    luminosity: disk.luminosity,
    ...peakBand(temperature),
    thinDiskValid: p.eddington >= THIN_DISK_RANGE[0] && p.eddington <= THIN_DISK_RANGE[1],
    /** In units of standard gravity. */
    tide: tidalStretch(p.mass, 1, 2) / G_STANDARD,
    hawking: hawkingTemperature(p.mass),
  };
}

export type Derived = ReturnType<typeof derive>;

/** Real objects whose measured mass can be picked. */
export const MASS_PRESETS = [
  { name: 'Cygnus X-1', mass: 21.2, source: 'millerjones2021' },
  { name: 'Sagittarius A*', mass: 4.3e6, source: 'gravity2022' },
  { name: 'M87*', mass: 6.5e9, source: 'eht2019' },
] as const;
```

### `src/core/physics/accretion/pageThorne.ts`

```ts
/**
 * Flux of a thin relativistic disk: Page & Thorne 1974 (PT below). G = c = M = Mdot = 1.
 *
 * Conservation of angular momentum and energy (PT 32), with E, L and Omega of circular orbits, w the
 * torque carried outwards and f = 4 pi r F, F being the energy that leaves ONE face, per unit of area and
 * of proper time, in the frame of the gas:
 *
 *   (L - w)' = f L        (E - Omega w)' = f E        with  E' = Omega L'
 *   =>  f = -Omega' / (E - Omega L)^2 [ integral from r_in to r of (E - Omega L) L' dr  +  constant ]
 *
 * The constant is w (E - Omega L) at r_in. PT set it to zero at the last stable orbit because the gas falls
 * from there. The equations ask for circular orbits only: they hold for any r_in at or outside that orbit,
 * where setting it to zero is one more hypothesis, NO TORQUE ON A TRUNCATED EDGE. Below that orbit L grows
 * inwards and the flux would be negative: such a disk is refused.
 *
 * With x = sqrt(r), D = x^3 - 3 x + 2 a and q = sqrt(last stable orbit):
 *
 *   F = 3 / (8 pi x^4 D) W,   W = integral from x_in to x of (x - q) (x^3 + q x^2 + (q^2 - 6) x + q^3 - 6 q + 8 a) / (x D) dx
 *
 * PT 15n is this integral in closed form. It subtracts nearly equal numbers next to the edge; here every
 * factor is positive outside q, so nothing cancels and the flux cannot be negative. The closed form is in
 * the tests, as the other route. Derivation: docs/singularity-ii/ACCRETION.md.
 */
import { lastStableOrbit, photonOrbit } from '../kerrOrbits';
import type { LengthM, Spin } from '../units';

/** A disk that the model cannot describe. Never silently replaced by another one. */
export class ImpossibleDisk extends RangeError {}

/** Inner edge of the disk: the last stable orbit unless another is asked for, which cannot be nearer. */
export function innerEdge(a: Spin, asked?: LengthM): LengthM {
  const last = lastStableOrbit(a);
  if (asked === undefined) return last;
  if (!Number.isFinite(asked) || asked < last) throw new ImpossibleDisk(`no steady thin disk down to ${asked} M: for a spin of ${a}, orbits are stable from ${last} M`);
  return asked;
}

/** Sixteen Gauss-Legendre nodes and weights on (0, 1): the positive half, the other being its mirror. */
const GAUSS: readonly (readonly [node: number, weight: number])[] = [
  [0.09501250983763744, 0.1894506104550685], [0.2816035507792589, 0.18260341504492358],
  [0.45801677765722737, 0.16915651939500254], [0.6178762444026438, 0.14959598881657674],
  [0.755404408355003, 0.12462897125553388], [0.8656312023878318, 0.09515851168249279],
  [0.9445750230732326, 0.062253523938647894], [0.9894009349916499, 0.027152459411754096],
].flatMap(([x = 0, w = 0]) => [[0.5 * (1 - x), 0.5 * w], [0.5 * (1 + x), 0.5 * w]] as const);

/** sqrt(p) - sqrt(q) without cancellation. */
export const rootGap = (p: number, q: number): number => (p - q) / (Math.sqrt(p) + Math.sqrt(q));

/**
 * The parts of F: `mean` is W / (x - x_in), the mean of the integrand, finite and smooth down to the edge;
 * `room` is D. Kept apart because the table for the image stores the smooth part only.
 */
export function release(r: LengthM, inner: LengthM, a: Spin): { gap: number; mean: number; room: number } {
  const last = lastStableOrbit(a);
  const x0 = Math.sqrt(inner);
  const q = Math.sqrt(last);
  const fromLast = rootGap(inner, last);
  // D = (x - p)(x^2 + p x + p^2 - 3), p^2 being the radius of the circular orbit of light.
  const p = Math.sqrt(photonOrbit(a));
  const start = rootGap(inner, p * p);
  const gap = rootGap(r, inner);
  const integrand = (d: number): number => {
    const x = x0 + d;
    return ((fromLast + d) * (((x + q) * x + q * q - 6) * x + q ** 3 - 6 * q + 8 * a)) / (x * (x * x + p * x + p * p - 3));
  };
  const x = x0 + gap;
  const room = (start + gap) * (x * x + p * x + p * p - 3);
  if (gap === 0) return { gap, mean: integrand(0) / start, room };
  // x - p = start * exp(t) removes the nearest singularity, and makes any distance a matter of a few pieces.
  const length = Math.log1p(gap / start);
  const pieces = Math.ceil(length);
  let sum = 0;
  for (let k = 0; k < pieces; k++) for (const [node, weight] of GAUSS) sum += weight * integrand(start * Math.expm1((length * (k + node)) / pieces));
  return { gap, mean: (sum * length) / pieces / gap, room };
}

/**
 * Energy leaving one face of the disk, in the frame of the gas, in units of Mdot c^2 / (GM/c^2)^2.
 * Exactly zero at the inner edge, and inside it where there is no disk.
 */
export function fluxShape(r: LengthM, inner: LengthM, a: Spin): number {
  if (!Number.isFinite(r) || r < 0) throw new RangeError(`not a radius: ${r}`);
  innerEdge(a, inner);
  if (r <= inner) return 0;
  const { gap, mean, room } = release(r, inner, a);
  return ((3 / (8 * Math.PI)) * gap * mean) / (r * r * room);
}

/** Ring where the flux is greatest. The flux is flat there: its value is exact, its place good to 1e-7. */
export function brightestRing(inner: LengthM, a: Spin): { r: LengthM; shape: number } {
  const ratio = (Math.sqrt(5) - 1) / 2;
  const at = (s: number): LengthM => (inner * Math.exp(s)) as LengthM;
  // Between the edge and three times its radius: 49/36 for a Newtonian disk, 1.2 to 1.6 for the others.
  let [lo, hi] = [0, Math.log(3)];
  for (let i = 0; i < 45; i++) {
    const [s, t] = [hi - ratio * (hi - lo), lo + ratio * (hi - lo)];
    if (fluxShape(at(s), inner, a) > fluxShape(at(t), inner, a)) hi = t;
    else lo = s;
  }
  const r = at(0.5 * (lo + hi));
  return { r, shape: fluxShape(r, inner, a) };
}
```

### `src/core/physics/accretion/disk.ts`

```ts
/**
 * The disk of Page & Thorne in SI units, for a mass, a spin and a brightness.
 *
 * Six quantities that are easily taken for one another:
 *   flux          W/m^2 leaving ONE face, measured by the gas, per unit of ITS time
 *   luminosity    W far away: both faces, each ring weighted by the energy its light keeps once far away
 *   efficiency    luminosity / (Mdot c^2) = 1 - E(r_in): light that the hole swallows is still COUNTED
 *   temperature   (flux / sigma)^(1/4), effective, in the frame of the gas
 *   what reaches infinity: luminosity less the light swallowed: 0.4 % less without rotation, 5 % at 0.998
 *   the colour shown on screen: an artistic setting, which lives elsewhere and does not come from here
 */
import { C, GM_SUN, M_PROTON, SIGMA_SB, SIGMA_T, WIEN_B } from '../constants';
import { bindingEfficiency } from '../kerrOrbits';
import { gravitationalRadius, type Kelvins, type KilogramsPerSecond, type LengthM, type SolarMasses, type Spin, type Watts, type WattsPerSquareMetre } from '../units';
import { brightestRing, fluxShape, innerEdge } from './pageThorne';

/** Range of Eddington ratios where the thin-disk model is usually considered applicable. */
export const THIN_DISK_RANGE = [0.01, 0.3] as const;

/** Eddington luminosity in watts for ionised hydrogen. Mass in solar masses. */
export const eddingtonLuminosity = (mass: number): number => (4 * Math.PI * GM_SUN * mass * M_PROTON * C) / SIGMA_T;

export interface DiskSettings {
  mass: SolarMasses;
  spin: Spin;
  /** Luminosity over that of Eddington, as defined above: before any capture. */
  eddington: number;
  /** Inner edge. The last stable orbit when absent; never nearer. */
  inner?: LengthM;
}

export interface ThinDisk {
  readonly mass: SolarMasses;
  readonly spin: Spin;
  readonly inner: LengthM;
  readonly efficiency: number;
  readonly luminosity: Watts;
  readonly accretionRate: KilogramsPerSecond;
  /** Mdot c^2 / (GM/c^2)^2, which turns `fluxShape` into W/m^2. */
  readonly fluxUnit: WattsPerSquareMetre;
}

export function thinDisk({ mass, spin, eddington, inner: asked }: DiskSettings): ThinDisk {
  if (!Number.isFinite(eddington) || eddington <= 0) throw new RangeError(`not a luminosity: ${eddington}`);
  const inner = innerEdge(spin, asked);
  const efficiency = bindingEfficiency(inner, spin);
  const luminosity = eddington * eddingtonLuminosity(mass);
  const accretionRate = luminosity / (efficiency * C ** 2);
  const fluxUnit = (accretionRate * C ** 2) / gravitationalRadius(mass) ** 2;
  return { mass, spin, inner, efficiency, luminosity: luminosity as Watts, accretionRate: accretionRate as KilogramsPerSecond, fluxUnit: fluxUnit as WattsPerSquareMetre };
}

/** Energy leaving one face, in the frame of the gas. */
export const fluxAt = (disk: ThinDisk, r: LengthM): WattsPerSquareMetre => (disk.fluxUnit * fluxShape(r, disk.inner, disk.spin)) as WattsPerSquareMetre;

/** Temperature of the black body that would give the same flux. No hardening of the spectrum. */
export const effectiveTemperature = (flux: WattsPerSquareMetre): Kelvins => (flux / SIGMA_SB) ** 0.25 as Kelvins;

export function hottestRing(disk: ThinDisk): { r: LengthM; temperature: Kelvins } {
  const { r, shape } = brightestRing(disk.inner, disk.spin);
  return { r, temperature: effectiveTemperature((disk.fluxUnit * shape) as WattsPerSquareMetre) };
}

export type SpectralBand = 'infrared' | 'visible' | 'ultraviolet' | 'xray';

/** Band holding the peak of B_lambda (Wien). */
export function peakBand(T: number): { wavelength: number; band: SpectralBand } {
  const wavelength = WIEN_B / T;
  const nm = wavelength * 1e9;
  const band = nm < 10 ? 'xray' : nm < 380 ? 'ultraviolet' : nm < 780 ? 'visible' : 'infrared';
  return { wavelength, band };
}
```

### `src/core/physics/kerrOrbits.ts`

```ts
/**
 * Circular orbits in the plane of the disk, and the light they send. G = c = M = 1.
 *
 * Bardeen, Press & Teukolsky 1972 write two signs, for direct and retrograde orbits, with a >= 0. Here
 * the gas always turns towards increasing phi and the spin carries the sign: it is the same formula.
 */
import type { LengthM, RateM, Spin } from './units';

const m = (value: number): LengthM => value as LengthM;

/** Innermost circular orbit of light for gas-like motion (BPT 2.18): 3 M without rotation. */
export const photonOrbit = (a: Spin): LengthM => m(2 * (1 + Math.cos((2 / 3) * Math.acos(-1 * a))));

/** Both circular orbits of light in the plane, the nearest first: bounds of the photon region. */
export function photonOrbits(a: Spin): readonly [inner: LengthM, outer: LengthM] {
  const size = Math.abs(a) as Spin;
  return [photonOrbit(size), photonOrbit((-1 * size) as Spin)];
}

/**
 * Last stable circular orbit (BPT 2.21): 6 M without rotation.
 *
 * With p, q = cbrt(1 + a), cbrt(1 - a), BPT write Z1 = 1 + p q (p + q) and take the root of 3 - Z1, which loses
 * every digit when the spin is nearly zero. As p^3 + q^3 = 2, 3 - Z1 is (p + q)(p - q)^2 exactly, and p - q is
 * 2 a / (p^2 + p q + q^2): nothing is subtracted, and the sign of the spin comes by itself.
 */
export function lastStableOrbit(a: Spin): LengthM {
  const p = Math.cbrt(1 + a);
  const q = Math.cbrt(1 - a);
  const z1 = 1 + p * q * (p + q);
  const z2 = Math.sqrt(3 * a * a + z1 * z1);
  return m(3 + z2 - ((2 * a) / (p * p + p * q + q * q)) * Math.sqrt((p + q) * (3 + z1 + 2 * z2)));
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

### `research/accretion/newtonian.mjs`

```js
/**
 * The shader of AETHER with the disk it had up to version 0.2.4. Written as the reverse of the change made in phase
 * C.2, so that a comparison can only show the profile. capture.mjs checks the outcome against the fingerprint taken
 * in phase A: the restored shader is the old one, to the byte.
 */
const CHANGES = [
  [`//                     by a static observer, gravitational and Doppler shifts of circular orbits,
//                     flux of a thin relativistic disk without torque at its inner edge.
`, `//                     by a static observer, gravitational and Doppler shifts of circular orbits.
`],
  ['uniform highp sampler2D uDiskTable; // smooth part of the flux of the disk\n', ''],
  [`uniform float uDiskScale;    // makes the greatest flux 1
uniform float uDiskSlack;    // 1 - sqrt(3 / uRin), exact
`, ''],
  [/\/\/ Flux of the disk over its greatest value[\s\S]*?\n}\n\n/, ''],
  ['  float relative = g * sqrt(sqrt(diskFlux(r))); // temperature over the greatest one, as received\n', `  float x = uRin / r;
  float profile = pow(x, 0.75) * pow(max(1.0 - sqrt(x), 0.0), 0.25) / 0.48796;
  float relative = g * profile;
`],
];

export function newtonian(shader) {
  return CHANGES.reduce((text, [now, before]) => {
    const next = text.replace(now, () => before);
    if (next === text) throw new Error(`not found in the shader: ${String(now).slice(0, 60)}`);
    return next;
  }, shader);
}

/** Writes in the red channel the radius where a ray first meets the disk. Geometry only, for the measures. */
export const firstCrossing = (shader) =>
  shader
    .replace('in vec2 vUv;', () => 'float firstRadius = 0.0;\nin vec2 vUv;')
    .replace('if (r <= uRin || r >= uRout) return;', (line) => `${line}\n  if (firstRadius == 0.0) firstRadius = r;`)
    .replace('Light light = trace(dir);', (line) => `${line}\n  outColor = vec4(firstRadius, 0.0, 0.0, 1.0);\n  return;`);
```

### `research/accretion/stage.js`

```js
/**
 * Draws one picture with the classes of the application itself: sky, black hole, halo, tones. Nothing is imitated.
 * Two materials share the same uniforms; only the profile of the disk differs. Time, noise and grain are frozen.
 */
import { DataUtils, LinearSRGBColorSpace, NoToneMapping, PerspectiveCamera, Scene, Mesh, WebGLRenderer } from 'three';
import { bakeSky } from '@/core/gpu/bakeSky';
import { createFullscreenGeometry, createFullscreenMaterial } from '@/core/gpu/FullscreenPass';
import { PostPipeline } from '@/core/gpu/PostPipeline';
import { bakeNoise } from '@/core/gpu/textures';
import { presetFor } from '@/core/quality';
import { decodeStars } from '@/data/stars';
import { BlackHoleMaterial } from '@/modules/singularity/BlackHoleMaterial';
import { DEFAULT_PARAMS } from '@/modules/singularity/store';
import { blackbodyLut } from '@/scenes/blackbodyLut';
import { SKY_ROTATION } from '@/scenes/skyOrientation';
import shader from '@/shaders/blackhole.frag.glsl?raw';
import stars from '../../public/assets/stars.txt?raw';
import { firstCrossing, newtonian } from './newtonian.mjs';

const BLOOM_GAIN = 0.55; // BlackHoleScene.tsx
const LUMA = [0.2126, 0.7152, 0.0722];

export function createStage(canvas) {
  // The settings of Stage.tsx.
  const gl = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  gl.toneMapping = NoToneMapping;
  gl.setPixelRatio(1);
  const noise = bakeNoise(gl);
  const catalogue = decodeStars(stars);
  const camera = new PerspectiveCamera(40, 1, 0.1, 2000);
  const scene = new Scene();
  const mesh = new Mesh(createFullscreenGeometry());
  mesh.frustumCulled = false;
  scene.add(mesh);
  let made = null;

  function prepare(quality) {
    if (made?.quality === quality) return made;
    made?.sky.dispose();
    made?.hole.dispose();
    made?.pipeline.dispose();
    const preset = presetFor(quality);
    const sky = bakeSky(gl, preset.skySize, blackbodyLut(), catalogue);
    const hole = new BlackHoleMaterial({ sky: sky.texture, noise: noise.texture, blackbody: blackbodyLut() }, SKY_ROTATION);
    const uniforms = hole.material.uniforms;
    made = { quality, preset, sky, hole, pipeline: new PostPipeline(preset.bloomLevels), materials: { new: hole.material, old: createFullscreenMaterial(newtonian(shader), uniforms), radius: createFullscreenMaterial(firstCrossing(shader), uniforms), radiusOld: createFullscreenMaterial(firstCrossing(newtonian(shader)), uniforms) } };
    return made;
  }

  /**
   * @param profile 'new', 'old', 'none' (no disk) or 'radius'
   * @param step seconds since the last picture: long, everything is settled; short, the settings are still moving
   * @param flow advance of the gas, in r_s / c
   * @param halo 0 to draw without it
   */
  function draw({ polar, distance, inner, doppler = true, redshift = true, profile = 'new', quality = 'ultra', width, height, step = 1000, flow = 0, halo = 1 }) {
    const { hole, materials, pipeline, preset } = prepare(quality);
    gl.setSize(width, height, false);
    const p = (polar * Math.PI) / 180;
    const [a, flat] = [0.55, Math.sin(p) * distance];
    camera.aspect = width / height;
    camera.position.set(Math.sin(a) * flat, Math.cos(p) * distance, Math.cos(a) * flat);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    pipeline.setSize(width, height);
    // A very long step, and no advance of the disk: every parameter is on its target, time stays at its start.
    hole.update({ ...DEFAULT_PARAMS, innerRadius: inner, doppler, redshift, phenomenon: null }, camera, height, preset, step, flow);
    if (profile.startsWith('none')) hole.material.uniforms.uDisk.value = 0;
    mesh.material = profile === 'noneOld' ? materials.old : (materials[profile] ?? materials.new);
    pipeline.frame = 0; // same grain
    pipeline.render(gl, scene, camera, { exposure: DEFAULT_PARAMS.exposure, bloom: halo * DEFAULT_PARAMS.bloom * BLOOM_GAIN, fade: 1 });
  }

  const HALF = Float32Array.from({ length: 65536 }, (_, i) => DataUtils.fromHalfFloat(i));
  /** Light before the halo and the tones, as the shader gives it: three floats per pixel. */
  function light() {
    const [w, h] = made.pipeline.resolution;
    const raw = new Uint16Array(w * h * 4);
    gl.readRenderTargetPixels(made.pipeline.scene, 0, 0, w, h, raw);
    const out = new Float32Array(w * h * 3);
    for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = HALF[raw[i * 4 + k]];
    return out;
  }
  /** What the screen shows: bytes, first row at the bottom like the light. */
  function screen() {
    const g = gl.getContext();
    const [w, h] = [g.drawingBufferWidth, g.drawingBufferHeight];
    const out = new Uint8Array(w * h * 4);
    gl.setRenderTarget(null);
    g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, out);
    return out;
  }
  const info = () => { const g = gl.getContext(); const e = g.getExtension('WEBGL_debug_renderer_info'); return g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER); };
  /** Waits for the card, so that a time means something. */
  const finish = () => { const g = gl.getContext(); gl.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(4)); };
  return { draw, light, screen, info, finish, memory: () => ({ ...gl.info.memory }), LUMA, space: LinearSRGBColorSpace, uniforms: () => made.hole.material.uniforms };
}

/**
 * Everything measured on one configuration. Heavy on memory, light on time: the pictures are drawn once each.
 * @param seen called after each picture is drawn, to keep it
 */
export function measure(stage, options, seen = () => {}) {
  const take = (profile) => { stage.draw({ ...options, profile }); seen(profile); return { light: stage.light(), screen: stage.screen() }; };
  const [before, after, empty] = ['old', 'new', 'none'].map(take);
  stage.draw({ ...options, profile: 'radius' });
  const radius = stage.light();
  // The light paths, drawn with the old shader and with the new one: where each ray meets the disk, and the empty sky.
  const alike = (a, b) => a.every((v, i) => v === b[i]);
  stage.draw({ ...options, profile: 'radiusOld' });
  const sameRadius = alike(radius, stage.light());
  stage.draw({ ...options, profile: 'noneOld' });
  const geometry = { sameFirstCrossings: sameRadius, sameEmptySky: alike(empty.light, stage.light()) };
  const n = options.width * options.height;
  const lum = (a, i) => a[i * 3] * LUMA[0] + a[i * 3 + 1] * LUMA[1] + a[i * 3 + 2] * LUMA[2];
  const at = (i) => [i % options.width, options.height - 1 - Math.floor(i / options.width)];
  const EDGES = [1, 1.02, 1.05, 1.1, 1.2, 1.36, 1.6, 2, 3, 5];
  const bins = EDGES.map((from, k) => ({ from, to: EDGES[k + 1] ?? 9, pixels: 0, before: 0, after: 0 }));
  const top = { before: { value: 0 }, after: { value: 0 } };
  const out = { pixels: n, disk: 0, elsewhere: { pixels: 0, lightChanged: 0, screenChanged: 0, screenMax: 0 }, saturated: { before: 0, after: 0 }, bright: { before: 0, after: 0 }, screenTop: { before: 0, after: 0 }, sum: { before: 0, after: 0 }, screenSum: { before: 0, after: 0 }, notFinite: 0, negative: 0 };
  const steps = [];
  for (let i = 0; i < n; i++) {
    let [touched, moved, step] = [false, false, 0];
    for (let k = 0; k < 3; k++) {
      const [b, a, e] = [before.light[i * 3 + k], after.light[i * 3 + k], empty.light[i * 3 + k]];
      if (!Number.isFinite(a) || !Number.isFinite(b)) out.notFinite++;
      if (a < 0) out.negative++;
      if (a !== e || b !== e) touched = true;
      if (a !== b) moved = true;
      step = Math.max(step, Math.abs(after.screen[i * 4 + k] - before.screen[i * 4 + k]));
    }
    steps.push(step);
    for (const [key, shot] of [['before', before], ['after', after]]) {
      const c = [0, 1, 2].map((k) => shot.screen[i * 4 + k]);
      if (Math.max(...c) === 255) out.saturated[key]++;
      if (Math.max(...c) >= 235) out.bright[key]++; // nearly white: detail is being lost
      out.screenTop[key] = Math.max(out.screenTop[key], ...c);
      out.screenSum[key] += (c[0] * LUMA[0] + c[1] * LUMA[1] + c[2] * LUMA[2]) / 255;
      const l = lum(shot.light, i);
      if (touched) out.sum[key] += l - lum(empty.light, i);
      if (touched && l > top[key].value) top[key] = { value: l, at: at(i), radius: radius[i * 3] };
    }
    if (touched) {
      out.disk++;
      const r = radius[i * 3] / options.inner;
      const bin = r > 0 && bins.findLast((q) => r >= q.from);
      // Direct image and everything seen through it: the ray is filed under the first ring it meets.
      if (bin) { bin.pixels++; bin.before += lum(before.light, i) - lum(empty.light, i); bin.after += lum(after.light, i) - lum(empty.light, i); }
    } else {
      out.elsewhere.pixels++;
      if (moved) out.elsewhere.lightChanged++;
      if (step > 0) out.elsewhere.screenChanged++;
      out.elsewhere.screenMax = Math.max(out.elsewhere.screenMax, step);
    }
  }
  steps.sort((a, b) => a - b);
  const q = (p) => steps[Math.min(n - 1, Math.floor(p * n))];
  seen('difference', before.screen, after.screen);
  return { ...out, geometry, brightest: top, rings: bins.filter((b) => b.pixels).map((b) => ({ ...b, ratio: b.after / b.before })), screenStep: { median: q(0.5), p99: q(0.99), p999: q(0.999), max: steps[n - 1] } };
}

/** Where the picture changes outside the disk: the halo, or the smoothing of contours, which looks one pixel around. */
export function around(stage, options) {
  const { width: w, height: h } = options;
  const shot = (o) => { stage.draw({ ...options, ...o }); return stage.screen(); };
  stage.draw({ ...options, profile: 'none' });
  const empty = stage.light();
  stage.draw({ ...options, profile: 'new' });
  const disk = stage.light();
  const touched = Uint8Array.from({ length: w * h }, (_, i) => Number([0, 1, 2].some((k) => disk[i * 3 + k] !== empty[i * 3 + k])));
  const near = Uint8Array.from(touched, (_, i) => { for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) if (touched[i + y * w + x]) return 1; return 0; });
  const count = (halo) => {
    const [a, b] = ['old', 'new'].map((profile) => shot({ profile, halo }));
    const out = { besideTheDisk: { pixels: 0, changed: 0, max: 0 }, farther: { pixels: 0, changed: 0, max: 0 } };
    for (let i = 0; i < w * h; i++) if (!touched[i]) {
      const bin = near[i] ? out.besideTheDisk : out.farther;
      const d = Math.max(...[0, 1, 2].map((k) => Math.abs(a[i * 4 + k] - b[i * 4 + k])));
      bin.pixels++;
      if (d) bin.changed++;
      bin.max = Math.max(bin.max, d);
    }
    return out;
  };
  return { withHalo: count(1), withoutHalo: count(0) };
}

/**
 * A short film, one picture per sixtieth of a second, twice: how much the picture changes from one to the next.
 * A jump would show as one step far above its neighbours.
 */
export function film(stage, frames, options) {
  const run = (profile) => {
    let before = null;
    const out = { mean: [], change: [], worst: [] };
    frames.forEach((f, i) => {
      stage.draw({ ...options, ...f, profile, step: i ? 1 / 60 : 1000 });
      const now = stage.screen();
      let [sum, change] = [0, 0];
      const steps = new Uint32Array(256);
      for (let k = 0; k < now.length; k += 4) {
        const l = now[k] * LUMA[0] + now[k + 1] * LUMA[1] + now[k + 2] * LUMA[2];
        sum += l;
        if (before) { const d = Math.abs(l - (before[k] * LUMA[0] + before[k + 1] * LUMA[1] + before[k + 2] * LUMA[2])); change += d; steps[Math.round(d)]++; }
      }
      const n = now.length / 4;
      out.mean.push(sum / n);
      if (before) { let left = n * 0.001, v = 255; while ((left -= steps[v]) > 0) v--; out.change.push(change / n); out.worst.push(v); }
      before = now;
    });
    return out;
  };
  return { old: run('old'), new: run('new') };
}
```

### `research/accretion/flux.mjs`

```js
/**
 * The flux of the disk, four times: the full computation, the table read by the processor, the diagnostic shader of
 * phase C.1, and diskFlux() cut out of the shader of the application, in single precision. Writes results/flux.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = new URL('../../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const [{ fluxShape, brightestRing }, { diskTable, readTable }] = await Promise.all(['core/physics/accretion/pageThorne', 'modules/singularity/rendering/diskTable'].map((p) => server.ssrLoadModule(`/src/${p}.ts`)));
await server.close();
const f32 = Math.fround;
const EDGES = [3, 3.0001, 3.003, 3.006, 3.05, 3.5, 4, 5, 6, 7.5, 9].map(f32);
const W = 1024;
const production = /float diskFlux\(float r\) \{[\s\S]*?\n\}/.exec(read('src/shaders/blackhole.frag.glsl'))[0];
const integrated = `#version 300 es
precision highp float; precision highp int;
uniform highp sampler2D uDiskTable, uRing; uniform float uRin, uDiskScale, uDiskSlack;
out vec4 outFlux;
${production}
void main() { float r = texelFetch(uRing, ivec2(gl_FragCoord.xy), 0).r; outFlux = vec4(r > uRin ? diskFlux(r) : 0.0, 0.0, 0.0, 1.0); }`;
const rows = EDGES.map((rin) => {
  const table = diskTable(0, 2 * rin);
  // Half of the rings against the edge, half over the disk, out to 28 r_s.
  const radii = Array.from({ length: W }, (_, i) => f32(i < W / 2 ? rin * (1 + 10 ** (-7 + (i * 5) / (W / 2))) : rin * 1.01 + ((i - W / 2) / (W / 2 - 1)) * (28 - rin * 1.01)));
  return { rin, table, radii };
});
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const seen = await page.evaluate(([sources, rows, W]) => {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl.getExtension('EXT_color_buffer_float');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, internal, format, w, data) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, 1, 0, format, gl.FLOAT, data); return t; };
  return sources.map((source, which) => {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, source]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
    gl.linkProgram(p); gl.useProgram(p);
    const at = (n) => gl.getUniformLocation(p, n);
    return rows.map((row) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      if (which === 0) { texture(0, gl.R32F, gl.RED, row.values.length, new Float32Array(row.values)); texture(1, gl.R32F, gl.RED, W, new Float32Array(row.radii)); gl.uniform1i(at('uDiskTable'), 0); gl.uniform1i(at('uRing'), 1); gl.uniform1f(at('uRin'), row.rin); gl.uniform1f(at('uDiskScale'), row.scale); gl.uniform1f(at('uDiskSlack'), row.slack); }
      else { const r3 = Math.sqrt(3); texture(0, gl.R32F, gl.RED, row.values.length, new Float32Array(row.values)); texture(1, gl.RGBA32F, gl.RGBA, W, new Float32Array(row.radii.flatMap((r) => [2 * r, 2 * row.rin, 0, row.scale]))); texture(2, gl.RGBA32F, gl.RGBA, W, new Float32Array(row.radii.flatMap(() => [row.slack, r3, 0, -r3]))); texture(3, gl.RGBA32F, gl.RGBA, W, new Float32Array(W * 4)); ['uTable', 'uRing', 'uRoots', 'uRow'].forEach((n, i) => { gl.uniform1i(at(n), i); }); }
      const f = gl.createFramebuffer(); const t = texture(4, gl.RGBA32F, gl.RGBA, W, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, W, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
      const out = new Float32Array(W * 4); gl.readPixels(0, 0, W, 1, gl.RGBA, gl.FLOAT, out);
      return Array.from({ length: W }, (_, i) => out[i * 4 + which]);
    });
  });
}, [[integrated, read('research/kerr/c/disk.glsl')], rows.map(({ rin, table, radii }) => ({ rin, radii, values: Array.from(table.values), scale: table.scale, slack: table.slack })), W]);
await browser.close();
const spread = (v) => { const s = v.toSorted((a, b) => a - b); const at = (p) => s[Math.min(s.length - 1, Math.floor(p * s.length))]; return { n: s.length, median: at(0.5), p99: at(0.99), max: s.at(-1) }; };
const out = {};
const names = ['integrated shader', 'diagnostic shader', 'processor, table'];
names.forEach((name, which) => {
  const near = [], far = [], absolute = [], T = [];
  let [negative, notFinite] = [0, 0];
  rows.forEach(({ rin, table, radii }, k) => { const top = brightestRing(2 * rin, 0).shape; radii.forEach((r, i) => {
    if (!(r > rin)) return;
    const exact = fluxShape(2 * r, 2 * rin, 0) / top;
    const got = which === 2 ? readTable(table, 2 * r) : seen[which][k][i];
    if (!Number.isFinite(got)) notFinite++;
    if (got < 0) negative++;
    (r / rin - 1 < 0.01 ? near : far).push(Math.abs(got / exact - 1));
    absolute.push(Math.abs(got - exact));
    T.push(Math.abs(Math.max(got, 0) ** 0.25 - exact ** 0.25));
  }); });
  out[name] = { relativeNearEdge: spread(near), relativeBeyond: spread(far), absolute: spread(absolute), temperature: spread(T), negative, notFinite };
});
const direct = rows.flatMap(({ radii, rin }, k) => radii.map((r, i) => (r > rin ? Math.abs(seen[0][k][i] / seen[1][k][i] - 1) : 0)));
out['integrated against diagnostic'] = spread(direct);
writeFileSync(new URL('results/flux.json', import.meta.url), JSON.stringify({ edges: EDGES, rings: rows.length * W, ...out }, null, 1));
for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isInteger(x) ? Number(x.toPrecision(2)) : x)));
```

### `tests/unit/diskMaterial.test.ts`

```ts
/** The profile of the disk, from the control to the uniforms of the shader. No graphics card is needed. */
import type { DataTexture} from 'three';
import { Matrix3, PerspectiveCamera, Texture } from 'three';
import { describe, expect, it, vi } from 'vitest';
import { lengthRs, rsToM, spin } from '@/core/physics/units';
import { QUALITY_PRESETS } from '@/core/quality';
import { BlackHoleMaterial } from '@/modules/singularity/BlackHoleMaterial';
import { diskTable } from '@/modules/singularity/rendering/diskTable';
import { DEFAULT_PARAMS } from '@/modules/singularity/store';
import shader from '@/shaders/blackhole.frag.glsl?raw';

const make = (): BlackHoleMaterial => new BlackHoleMaterial({ sky: new Texture(), noise: new Texture(), blackbody: new Texture() }, new Matrix3());
const frame = (m: BlackHoleMaterial, innerRadius: number, dt = 1 / 60): void => { m.update({ ...DEFAULT_PARAMS, innerRadius, phenomenon: null }, new PerspectiveCamera(), 400, QUALITY_PRESETS.low, dt, 0); };
const read = (m: BlackHoleMaterial): { rin: number; slack: number; scale: number; texture: DataTexture; values: Float32Array } => {
  const u = m.material.uniforms;
  const texture = u.uDiskTable?.value as DataTexture;
  return { rin: u.uRin?.value as number, slack: u.uDiskSlack?.value as number, scale: u.uDiskScale?.value as number, texture, values: texture.image.data as Float32Array };
};

describe('profile of the disk in the shader', () => {
  it('has the table of the inner edge from the first image on, and at each step while the edge moves', () => {
    const m = make();
    expect(read(m).slack).toBe(0);
    for (const target of [6, 9, 3, 4.5]) for (let i = 0; i < 40; i++) {
      frame(m, target);
      const { rin, slack, scale, values } = read(m);
      const table = diskTable(spin(0), rsToM(lengthRs(rin)));
      expect(rin).toBeGreaterThanOrEqual(3);
      expect([slack, scale]).toEqual([table.slack, table.scale]);
      expect(values).toEqual(table.values);
    }
  });

  it('is not computed again, nor sent again to the card, while the edge stays', () => {
    const m = make();
    for (let i = 0; i < 600; i++) frame(m, 6);
    expect(read(m).rin).toBe(6);
    const { texture } = read(m);
    const { version } = texture;
    for (let i = 0; i < 600; i++) frame(m, 6);
    expect(read(m).texture).toBe(texture);
    expect(texture.version).toBe(version);
  });

  it('gives its texture back with the material', () => {
    const m = make();
    const gone = vi.fn();
    read(m).texture.addEventListener('dispose', gone);
    m.dispose();
    expect(gone).toHaveBeenCalledOnce();
  });

  it('has a sampler precise enough for its 32 bits, and no other profile left', () => {
    // Samplers are of low precision unless said otherwise.
    expect(shader).toContain('uniform highp sampler2D uDiskTable;');
    expect(shader).not.toContain('0.48796');
    expect(shader.match(/diskFlux\(/g)).toHaveLength(2);
  });
});
```

### `tests/unit/newtonianDisk.ts`

```ts
/**
 * The disk of AETHER up to version 0.2.4: Shakura & Sunyaev (1973), Newtonian, with a fixed efficiency. The application
 * no longer uses it. Kept to measure gap E-17, and for the pictures before and after in research/accretion.
 */
import { eddingtonLuminosity } from '@/core/physics/accretion/disk';
import { C, GM_SUN, SIGMA_SB } from '@/core/physics/constants';

/** Energy released per unit rest mass down to the last stable orbit, used whatever the inner edge. */
export const ISCO_EFFICIENCY = 1 - Math.sqrt(8 / 9);

/** Radius of the temperature maximum, in units of the inner radius. */
export const PEAK_RADIUS = 49 / 36;

const shape = (x: number): number => x ** -0.75 * (1 - Math.sqrt(1 / x)) ** 0.25;
/** Maximum of the unnormalised profile, about 0.488. */
export const PEAK_SHAPE = shape(PEAK_RADIUS);

/** T(r) / T_max, with r and rIn in the same unit. */
export const temperatureProfile = (r: number, rIn: number): number => (r <= rIn ? 0 : shape(r / rIn) / PEAK_SHAPE);

/** Maximum temperature in kelvin. Mass in solar masses, inner radius in units of r_s. */
export function diskPeakTemperature(mass: number, eddingtonRatio: number, rIn: number): number {
  const mdot = (eddingtonRatio * eddingtonLuminosity(mass)) / (ISCO_EFFICIENCY * C ** 2);
  const r = (rIn * 2 * GM_SUN * mass) / C ** 2;
  return PEAK_SHAPE * ((3 * GM_SUN * mass * mdot) / (8 * Math.PI * SIGMA_SB * r ** 3)) ** 0.25;
}
```

---

## Annexe B. Textes, français et anglais

### Fiche du modèle

```ts
thinDisk: {
    module: 'singularity', nature: 'theory',
    title: t('Température et éclat du disque mince', 'Temperature and brightness of the thin disk'),
    represents: t('La chaleur du gaz qui s’approche du trou noir, la lumière qu’il émet à chaque distance, et la couleur où il brille le plus.', 'The heat of the gas nearing the black hole, the light it gives off at each distance, and the colour where it shines most.'),
    equations: [
      eq('T = [3GMṀ/(8πσr³) · 𝓡]^(1/4)', String.raw`T=\left[\frac{3GM\dot{M}}{8\pi\sigma r^3}\,\mathcal{R}\right]^{1/4}`),
      eq('𝓡 = xW/(x² − 3), x = √(2r/r_s)', String.raw`\mathcal{R}=\frac{x\,W}{x^2-3},\quad x=\sqrt{\frac{2r}{r_s}}`),
      eq('W = x − x_in − ∫ 3 dx/(x² − 3), entre x_in et x', String.raw`W=x-x_\mathrm{in}-\int_{x_\mathrm{in}}^{x}\frac{3\,dx}{x^2-3}`, { text: 'W = x − x_in − ∫ 3 dx/(x² − 3), from x_in to x', tex: String.raw`W=x-x_\mathrm{in}-\int_{x_\mathrm{in}}^{x}\frac{3\,dx}{x^2-3}` }),
      eq('Ṁ = λ L_Edd/(η c²)', String.raw`\dot{M}=\frac{\lambda\,L_\mathrm{Edd}}{\eta\,c^2}`),
      eq('η = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in))', String.raw`\eta=1-\frac{1-\frac{r_s}{r_\mathrm{in}}}{\sqrt{1-\frac{3\,r_s}{2\,r_\mathrm{in}}}}`),
    ],
    formulas: ['diskTemperature', 'accretionRate', 'efficiency', 'eddington', 'wien', 'stefan'],
    sources: ['pageThorne1974', 'thorne1974', 'luminet1979', 'bardeen1972', 'abramowicz2013', 'li2005'],
    assumptions: [
      t('Disque mince, opaque et stationnaire, sur des orbites circulaires.', 'Thin, opaque, steady disk, on circular orbits.'),
      t('Aucun couple au bord interne : rien n’y freine ni n’y pousse le gaz. L’hypothèse est classique, et discutée.', 'No torque at the inner edge: nothing holds back or pushes the gas there. The assumption is classical, and debated.'),
      t('Chaque anneau rayonne comme un corps noir, autant dans toutes les directions.', 'Each ring radiates like a blackbody, evenly in every direction.'),
      t('Hydrogène ionisé pour la limite d’Eddington.', 'Ionised hydrogen for the Eddington limit.'),
    ],
    validity: [
      t('De 1 à 30 % environ de la limite d’Eddington. La borne haute est appuyée par une source ouverte ; la borne basse est un usage courant, sans source vérifiée ici.', 'From about 1 to 30 % of the Eddington limit. The upper bound rests on an opened source; the lower one is common usage, without a source checked here.'),
      t('Bord interne à 3 r_s, la dernière orbite stable : le cas des articles. Plus loin, c’est une approximation : le gaz y tourne encore sans tomber, et le modèle ne dit pas ce qui arrête le disque.', 'Inner edge at 3 r_s, the last stable orbit: the case of the papers. Farther out, it is an approximation: the gas there still circles without falling, and the model does not say what stops the disk.'),
    ],
    simplifications: [
      t('La luminosité compte toute la lumière émise. Une petite part tombe dans le trou noir : moins de 1 % sans rotation.', 'The luminosity counts all the light given off. A small part falls into the black hole: less than 1 % without rotation.'),
      t('La lumière que le disque se renvoie n’est pas ajoutée : 1,7 % de l’énergie émise, sans rotation et avec un bord à 3 r_s.', 'The light that the disk sends back onto itself is not added: 1.7 % of the energy given off, without rotation and with an edge at 3 r_s.'),
    ],
    uncertainties: [
      t('La température affichée est celle du modèle, pas une mesure. Elle situe un domaine (rayons X, ultraviolet, visible).', 'The temperature displayed is that of the model, not a measurement. It tells a range (X-rays, ultraviolet, visible).'),
      t('Si un couple agit au bord d’un disque éloigné, le gaz y est plus chaud. Dans un cas étudié, bord à 6 r_s et disque qui continue sans briller, de 20 % au maximum de température.', 'If a torque acts on the edge of a disk that stops farther out, the gas is hotter. In one case studied, edge at 6 r_s and a disk going on without shining, by 20 % at the peak temperature.'),
    ],
    absent: [
      t('Durcissement du spectre par l’atmosphère du disque, couronne, vents, champs magnétiques.', 'Hardening of the spectrum by the atmosphere of the disk, corona, winds, magnetic fields.'),
      t('Écoulements chauds à faible débit, comme celui de Sagittarius A*.', 'Hot flows at low accretion rates, such as that of Sagittarius A*.'),
    ],
    artistic: [t('La température utilisée pour la teinte à l’écran est un réglage visuel, distinct de celle-ci. L’image ne reprend du modèle que la répartition de la lumière.', 'The temperature used for the hue on screen is a visual setting, distinct from this one. The image only takes from the model how the light is spread.')],
    tests: [
      { file: 'tests/unit/accretion.test.ts', title: 'is that of the conservation laws, integrated in 34 digits from the metric alone' },
      { file: 'tests/unit/accretion.test.ts', title: 'agrees with the numbers printed by Luminet (1979) and Thorne (1974)' },
      { file: 'tests/unit/accretion.test.ts', title: 'sends far away the luminosity it was asked for, both faces together, in watts' },
      { file: 'tests/unit/accretion.test.ts', title: 'gives the flux within one part in a thousand everywhere, edge included' },
      { file: 'tests/unit/physics.test.ts', title: 'has 5.7 % efficiency and a 1.26e31 W Eddington luminosity per solar mass' },
    ],
    testLimits: [t('Les tests vérifient que les formules sont bien calculées, pas qu’un disque réel les suit.', 'Tests check that the formulas are computed properly, not that a real disk follows them.')],
    since: '0.1.0', changed: '0.3.0',
  },
```

### Atlas, disque d'accrétion

```ts
accretionDisk: {
    category: 'astrophysics',
    title: ['Disque d’accrétion', 'Accretion disk'],
    aliases: ['accrétion, gaz, disque de gaz', 'accretion, gas, gas disk'],
    short: ['Du gaz qui tourne autour du trou noir avant d’y tomber. En frottant, il chauffe et brille.', 'Gas circling the black hole before falling in. As it rubs against itself, it heats up and shines.'],
    levels: {
      discovery: [
        calculated(['shakura1973'], 'Le gaz ne tombe pas tout droit : il tourne, comme l’eau autour d’une bonde. Ses couches frottent les unes contre les autres, chauffent, et c’est cette lumière que l’on voit.', 'Gas does not fall straight in: it circles, like water around a drain. Its layers rub against one another and heat up, and that is the light we see.'),
        artistic([], 'Les filaments et la teinte orangée sont des choix visuels. Un vrai disque brillerait souvent surtout en ultraviolet ou en rayons X, invisibles à l’œil.', 'The filaments and the orange hue are visual choices. A real disk would often shine mostly in ultraviolet or X-rays, invisible to the eye.', ['model:diskLayer']),
      ],
      enthusiast: [
        hypothesis(['shakura1973', 'abramowicz2013'], 'Le modèle du disque mince suppose une turbulence qui évacue le [[angularMomentum|moment cinétique]] du gaz.', 'The thin-disk model assumes turbulence that carries away the [[angularMomentum|angular momentum]] of the gas.'),
        calculated(['pageThorne1974', 'luminet1979'], 'Le gaz n’est pas le plus chaud tout au bord. Avec un bord à 3 r_s, la température culmine à 4,8 r_s, puis décroît vers l’extérieur.', 'The gas is not hottest right at the edge. With an edge at 3 r_s, temperature peaks at 4.8 r_s, then falls outwards.', ['model:thinDisk']),
        calculated(['pageThorne1974'], 'La température calculée dépend de la masse, du débit de matière et du bord interne. Elle place souvent le maximum du rayonnement dans l’ultraviolet ou les rayons X.', 'The computed temperature depends on the mass, on the inflow of matter and on the inner edge. It often puts the peak of the emission in the ultraviolet or X-rays.', ['model:thinDisk']),
        artistic([], 'Les filaments du gaz et la teinte orangée sont des choix visuels. Le mouvement suit la vitesse orbitale réelle à chaque rayon.', 'The gas filaments and the orange hue are visual choices. The motion follows the real orbital speed at each radius.', ['model:diskLayer']),
      ],
      expert: [
        calculated(['pageThorne1974', 'luminet1979'], 'Profil relativiste, stationnaire, à couple nul au bord interne : le gaz y perd de l’énergie, mais les frottements l’emportent plus loin avant qu’elle ne rayonne. L’éclat est donc nul au bord et maximal à 4,8 r_s pour un bord à 3 r_s.', 'Relativistic, steady profile with zero torque at the inner edge: gas loses energy there, but friction carries it farther out before it is radiated. Brightness is thus zero at the edge and greatest at 4.8 r_s for an edge at 3 r_s.', ['model:thinDisk']),
        approximation([], 'Le disque est rendu comme une couche gaussienne avec H/r = 0,014, d’opacité réglable. Il n’y a ni transfert radiatif, ni champ magnétique, ni matière sous la dernière orbite stable.', 'The disk is rendered as a Gaussian layer with H/r = 0.014 and adjustable opacity. There is no radiative transfer, no magnetic field and no matter below the last stable orbit.', ['model:diskLayer']),
        approximation(['pageThorne1974', 'bardeen1972'], 'Le débit se déduit de la luminosité et de l’énergie cédée jusqu’au bord : 5,7 % de la masse à 3 r_s, 3,8 % à 6 r_s. Au-delà de 3 r_s, supposer qu’aucun couple n’agit au bord est une approximation. La luminosité compte toute la lumière émise, y compris celle qui tombe dans le trou noir ou retombe sur le disque.', 'The inflow follows from the luminosity and from the energy given up on the way to the edge: 5.7% of the mass at 3 r_s, 3.8% at 6 r_s. Beyond 3 r_s, assuming that no torque acts on the edge is an approximation. The luminosity counts all the light given off, including what falls into the black hole or back onto the disk.', ['model:thinDisk']),
      ],
    },
    main: ['orbitalSpeed', 'wien'],
    detailed: ['diskTemperature', 'accretionRate', 'efficiency', 'stefan'],
    related: ['isco', 'relativisticDoppler', 'eddingtonLimit', 'blackbody', 'angularMomentum', 'kelvin'],
  },
} as const satisfies Record<string, Draft>;
```

### Formules

```ts
  relativity: { tex: '\\mathcal{R}', name: { fr: 'correction relativiste, nulle au bord du disque', en: 'relativistic correction, zero at the edge of the disk' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'multiple', si: share(v) }) },
  Mdot: { tex: '\\dot M', name: { fr: 'masse avalée chaque seconde', en: 'mass swallowed every second' }, entry: 'accretionDisk', measure: (v) => ({ aspect: 'multiple', si: mdot(v) }), unit: 'kg\\,s^{-1}' },
  lambdaEdd: { tex: '\\lambda', name: { fr: 'luminosité demandée, comparée à la limite d’Eddington', en: 'luminosity asked for, against the Eddington limit' }, entry: 'eddingtonLimit', measure: (v) => ({ aspect: 'share', si: v.lambda }) },
  eta: { tex: '\\eta', name: { fr: 'part de l’énergie de masse libérée', en: 'share of the rest-mass energy released' }, entry: 'isco', measure: (v) => ({ aspect: 'share', si: diskOf(v).efficiency }) },
  efficiency: f('Énergie libérée jusqu’au bord interne', 'Energy released down to the inner edge', '<eta>', '=', '1-\\frac{1-\\frac{<Rs>}{<rin>}}{\\sqrt{1-\\frac{3*<Rs>}{2*<rin>}}}', 'η = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in))', 'calculated', ['bardeen1972']),
  accretionRate: f('Matière avalée chaque seconde', 'Matter swallowed every second', '<Mdot>', '=', '\\frac{<lambdaEdd>*<Ledd>}{<eta>*<c>^2}', 'Ṁ = λ L_Edd/(η c²)', 'calculated', ['pageThorne1974']),
  diskTemperature: f('Température maximale du disque mince', 'Peak temperature of the thin disk', '<Tmax>', '=', '\\left[\\frac{3*<G>*<M>*<Mdot>}{8\\pi*<sigma>*<rpeak>^3}*<relativity>\\right]^{1/4}', 'T = [3GMṀ/(8πσr³) · 𝓡]^¼', 'calculated', ['pageThorne1974']),
```

### Expérimenter et onglet Modèle

```ts
// fr
{ id: 'exact.disk', evidence: 'calculated', sources: ['pageThorne1974', 'luminet1979'], basis: ['model:thinDisk'], text: 'Répartition de la lumière dans le disque : solution relativiste d’un disque mince, sans couple au bord interne.' },
{ id: 'approximated.edge', evidence: 'approximation', sources: ['pageThorne1974'], basis: ['model:thinDisk'], text: 'Un bord interne plus loin que 3 r_s : le modèle suppose que rien n’y freine le gaz, sans dire ce qui arrête le disque.' },
luminosity: 'Puissance émise par le disque',
efficiency: 'Énergie de masse changée en lumière',
computedNote: 'Déduites de la masse, de la luminosité et du rayon interne. Une petite part de la lumière émise tombe dans le trou noir.',
edgeNote: 'Au-delà de la dernière orbite stable, le modèle est une approximation : il ne dit pas ce qui arrête le disque.',
// en
luminosity: 'Power given off by the disk',
efficiency: 'Rest-mass energy turned into light',
computedNote: 'Derived from the mass, the luminosity and the inner radius. A small part of the light given off falls into the black hole.',
edgeNote: 'Beyond the last stable orbit, the model is an approximation: it does not say what stops the disk.',
{ id: 'exact.disk', evidence: 'calculated', sources: ['pageThorne1974', 'luminet1979'], basis: ['model:thinDisk'], text: 'How light is spread over the disk: relativistic solution of a thin disk, without torque at the inner edge.' },
{ id: 'approximated.edge', evidence: 'approximation', sources: ['pageThorne1974'], basis: ['model:thinDisk'], text: 'An inner edge farther than 3 r_s: the model assumes that nothing holds back the gas there, without saying what stops the disk.' },
```

### Correction

```ts
id: 'SC-009', date: '2026-12-24', version: '0.3.0',
    title: t('Un disque relativiste', 'A relativistic disk'),
    before: t('Profil newtonien, et débit déduit d’un rendement fixe de 5,7 %. À luminosité égale, la température maximale était 23 % trop haute avec un bord interne à 3 r_s, et 17 % trop basse à 9 r_s.', 'Newtonian profile, and an accretion rate derived from a fixed efficiency of 5.7 %. At the same luminosity, the peak temperature was 23 % too high with the inner edge at 3 r_s, and 17 % too low at 9 r_s.'),
    after: t('Solution relativiste de Page et Thorne, et rendement qui suit le bord interne. Les deux sont corrigés ensemble : leurs erreurs se compensaient en partie.', 'Relativistic solution of Page and Thorne, and an efficiency that follows the inner edge. Both were corrected together: their errors partly made up for each other.'),
    why: t('Près du trou noir, la formule newtonienne surestime l’énergie disponible. Et un disque qui s’arrête plus loin change moins de masse en lumière.', 'Near the black hole, the Newtonian formula overestimates the energy available. And a disk that stops farther out turns less mass into light.'),
    sources: ['pageThorne1974', 'thorne1974', 'luminet1979', 'shakura1973'],
    impact: t('Températures, couleur la plus émise et formules. Sur l’image, la lumière est répartie autrement : bord interne plus sombre, disque plus clair au loin. Exposition, teinte, trajets de la lumière et ombre inchangés.', 'Temperatures, most emitted colour and formulas. On the image, light is spread differently: darker inner edge, brighter disk far out. Exposure, hue, light paths and shadow unchanged.'),
    tests: ['tests/unit/accretion.test.ts', 'tests/unit/integrity.test.ts'],
  },
];
```

---

## Annexe C. Mesures brutes

`research/accretion/results/flux.json`

```json
{
 "edges": [
  3,
  3.0000998973846436,
  3.003000020980835,
  3.00600004196167,
  3.049999952316284,
  3.5,
  4,
  5,
  6,
  7.5,
  9
 ],
 "rings": 11264,
 "integrated shader": {
  "relativeNearEdge": {
   "n": 5638,
   "median": 4.0239763798854966e-7,
   "p99": 0.00016832134780164765,
   "max": 0.0001974552747835423
  },
  "relativeBeyond": {
   "n": 5626,
   "median": 5.932737425773382e-7,
   "p99": 0.000004538572717205369,
   "max": 0.000011810263567446633
  },
  "absolute": {
   "n": 11264,
   "median": 1.8482356173299408e-8,
   "p99": 0.0000028339118259834706,
   "max": 0.0000048440554502038324
  },
  "temperature": {
   "n": 11264,
   "median": 4.794541241803785e-8,
   "p99": 0.000005810027449204558,
   "max": 0.000008611440701189466
  },
  "negative": 0,
  "notFinite": 0
 },
 "diagnostic shader": {
  "relativeNearEdge": {
   "n": 5638,
   "median": 4.333671871359357e-7,
   "p99": 0.00016831498880287565,
   "max": 0.0001974552747835423
  },
  "relativeBeyond": {
   "n": 5626,
   "median": 5.935178857274792e-7,
   "p99": 0.000004533090797176342,
   "max": 0.000011810263567446633
  },
  "absolute": {
   "n": 11264,
   "median": 1.8765404480314274e-8,
   "p99": 0.0000027844359264950214,
   "max": 0.000004903660094979223
  },
  "temperature": {
   "n": 11264,
   "median": 4.833340971899247e-8,
   "p99": 0.000005816856247564672,
   "max": 0.000008607733484794489
  },
  "negative": 0,
  "notFinite": 0
 },
 "processor, table": {
  "relativeNearEdge": {
   "n": 5638,
   "median": 2.1447391207463085e-7,
   "p99": 0.0001679948989218305,
   "max": 0.00019732804355543365
  },
  "relativeBeyond": {
   "n": 5626,
   "median": 5.804631253436554e-7,
   "p99": 0.0000046737342824787476,
   "max": 0.000011816749848736485
  },
  "absolute": {
   "n": 11264,
   "median": 1.599815251107639e-8,
   "p99": 0.000002848058522908481,
   "max": 0.000004634430094463404
  },
  "temperature": {
   "n": 11264,
   "median": 3.7387940632349626e-8,
   "p99": 0.00000580719583592737,
   "max": 0.000008607446987662914
  },
  "negative": 0,
  "notFinite": 0
 },
 "integrated against diagnostic": {
  "n": 11264,
  "median": 0,
  "p99": 2.590381318334778e-7,
  "max": 3.7607554081997563e-7
 }
}
```

Les seize comparaisons, une par ligne :

```json
{"id":"1-face-3","series":"image","gain":4,"disk":1873959,"sum":{"before":263804.1734254206,"after":388663.64001912024},"screenSum":{"before":720001.9227808217,"after":862039.2169045815},"bright":{"before":34692,"after":47313},"screenTop":{"before":250,"after":250},"brightest":{"before":{"value":4.06933359375,"at":[1319,707],"radius":5.578125},"after":{"value":4.15248203125,"at":[1223,713],"radius":6.38671875}},"screenStep":{"median":0,"p99":54,"p999":70,"max":133},"elsewhere":{"pixels":3079641,"lightChanged":0,"screenChanged":345702,"screenMax":50},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,8856,0.4419],[1.02,7571,0.5173],[1.05,6109,0.6748],[1.1,12290,0.7902],[1.2,20861,0.9651],[1.36,32052,1.0986],[1.6,64773,1.1775],[2,265422,1.3602],[3,1452015,2.0494],[5,3527,2.374]]}
{"id":"1-face-3","series":"thermal","gain":4,"disk":1873716,"sum":{"before":250209.88020655725,"after":367746.0524033752},"screenSum":{"before":792068.5357525008,"after":949936.9767188523},"bright":{"before":110,"after":81},"screenTop":{"before":239,"after":239},"brightest":{"before":{"value":1.686851953125,"at":[1421,590],"radius":3.3046875},"after":{"value":1.6302539062499999,"at":[1524,453],"radius":4.2578125}},"screenStep":{"median":0,"p99":49,"p999":84,"max":100},"elsewhere":{"pixels":3079884,"lightChanged":0,"screenChanged":386108,"screenMax":45},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,8863,0.4369],[1.02,7571,0.4974],[1.05,6110,0.6354],[1.1,12294,0.7589],[1.2,20866,0.9724],[1.36,32056,1.1452],[1.6,64780,1.2772],[2,265422,1.3515],[3,1451744,2.067],[5,3527,2.7756]]}
{"id":"2-face-6","series":"image","gain":32,"disk":1717110,"sum":{"before":714877.1758834213,"after":718436.663409159},"screenSum":{"before":1083616.3186770855,"after":1085572.1279247468},"bright":{"before":104615,"after":105578},"screenTop":{"before":250,"after":250},"brightest":{"before":{"value":3.884930078125,"at":[970,791],"radius":9.5234375},"after":{"value":3.888836328125,"at":[970,791],"radius":9.5234375}},"screenStep":{"median":0,"p99":1,"p999":1,"max":16},"elsewhere":{"pixels":3236490,"lightChanged":0,"screenChanged":33218,"screenMax":1},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,25267,1],[1.02,28198,1.0001],[1.05,16479,1.0005],[1.1,30824,1.001],[1.2,68233,1.0017],[1.36,161154,1.002],[1.6,443117,1.0042],[2,943433,1.0089]]}
{"id":"2-face-6","series":"thermal","gain":32,"disk":1716832,"sum":{"before":665345.8137002508,"after":668619.2273885416},"screenSum":{"before":1172446.6489642058,"after":1174546.0413311692},"bright":{"before":9659,"after":9789},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":2.2275794921874996,"at":[1517,903],"radius":10.71875},"after":{"value":2.2334388671874996,"at":[1517,903],"radius":10.71875}},"screenStep":{"median":0,"p99":1,"p999":1,"max":13},"elsewhere":{"pixels":3236768,"lightChanged":0,"screenChanged":34283,"screenMax":3},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,25251,1],[1.02,28218,1.0001],[1.05,16471,1.0005],[1.1,30792,1.001],[1.2,68237,1.0018],[1.36,161154,1.0021],[1.6,443117,1.0041],[2,943187,1.009]]}
{"id":"3-pres-3","series":"image","gain":4,"disk":3561733,"sum":{"before":2410818.027143497,"after":2629950.766398282},"screenSum":{"before":1930303.5110973837,"after":2022491.3698078538},"bright":{"before":468818,"after":524404},"screenTop":{"before":252,"after":251},"brightest":{"before":{"value":5.87365703125,"at":[515,856],"radius":5.87890625},"after":{"value":5.75350859375,"at":[230,1083],"radius":6.41796875}},"screenStep":{"median":10,"p99":80,"p999":141,"max":168},"elsewhere":{"pixels":1391867,"lightChanged":0,"screenChanged":305152,"screenMax":39},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,69401,0.6274],[1.02,62390,0.6341],[1.05,35422,0.8689],[1.1,71446,0.9873],[1.2,121362,1.1272],[1.36,239511,1.1396],[1.6,1188066,0.9423],[2,1642824,1.2629],[3,129814,2.9593]]}
{"id":"3-pres-3","series":"thermal","gain":4,"disk":3561779,"sum":{"before":1897104.35808241,"after":2113193.511983213},"screenSum":{"before":2341699.429535215,"after":2418917.3858046285},"bright":{"before":26311,"after":39534},"screenTop":{"before":244,"after":245},"brightest":{"before":{"value":2.1772953125,"at":[2400,954],"radius":6.0234375},"after":{"value":2.2284582031249998,"at":[1645,1099],"radius":5.92578125}},"screenStep":{"median":15,"p99":95,"p999":109,"max":128},"elsewhere":{"pixels":1391821,"lightChanged":0,"screenChanged":386788,"screenMax":43},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,69424,0.6172],[1.02,62404,0.6234],[1.05,35433,0.8498],[1.1,71462,0.9856],[1.2,121395,1.1495],[1.36,239561,1.2361],[1.6,1188202,0.9604],[2,1642824,1.2783],[3,129577,3.1337]]}
{"id":"4-haut-3","series":"image","gain":4,"disk":2486972,"sum":{"before":288372.4235448121,"after":411557.4992973454},"screenSum":{"before":659746.5810254763,"after":856054.8302778051},"bright":{"before":155,"after":253},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":1.7778808593750002,"at":[1375,755],"radius":4.71484375},"after":{"value":1.9482458984375,"at":[1375,755],"radius":4.71484375}},"screenStep":{"median":1,"p99":47,"p999":64,"max":89},"elsewhere":{"pixels":2466628,"lightChanged":0,"screenChanged":70061,"screenMax":30},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,2593,0.7058],[1.02,8842,0.9986],[1.05,17011,0.257],[1.1,33321,0.429],[1.2,58590,0.7127],[1.36,96944,1.0033],[1.6,192854,1.2695],[2,657613,1.5555],[3,1418316,1.8082],[5,11,1.9274]]}
{"id":"4-haut-3","series":"thermal","gain":4,"disk":2486981,"sum":{"before":472188.2384611945,"after":632469.4772243393},"screenSum":{"before":868947.1316433279,"after":1078406.8648002895},"bright":{"before":1651,"after":1928},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":2.0298697265625,"at":[1507,913],"radius":4.08984375},"after":{"value":2.0932998046874998,"at":[1375,755],"radius":4.71484375}},"screenStep":{"median":1,"p99":52,"p999":84,"max":102},"elsewhere":{"pixels":2466619,"lightChanged":0,"screenChanged":108704,"screenMax":41},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,2597,0.6078],[1.02,8842,0.767],[1.05,17011,0.2693],[1.1,33321,0.4436],[1.2,58590,0.712],[1.36,96944,0.9991],[1.6,192854,1.2632],[2,657613,1.5456],[3,1418321,1.8006],[5,11,1.9403]]}
{"id":"5-haut-6","series":"image","gain":32,"disk":2077892,"sum":{"before":641928.9692722752,"after":644044.06614821},"screenSum":{"before":1053317.8610561131,"after":1055357.1849534605},"bright":{"before":3720,"after":3746},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":2.1220449218749997,"at":[1171,689],"radius":7.6875},"after":{"value":2.1221154296874998,"at":[1171,689],"radius":7.6875}},"screenStep":{"median":0,"p99":1,"p999":1,"max":9},"elsewhere":{"pixels":2875708,"lightChanged":0,"screenChanged":8148,"screenMax":9},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,19286,0.9997],[1.02,33776,0.9995],[1.05,57502,0.9995],[1.1,121574,0.9997],[1.2,215422,1.0003],[1.36,374562,1.0018],[1.6,650233,1.0048],[2,604705,1.0089]]}
{"id":"5-haut-6","series":"thermal","gain":32,"disk":2077914,"sum":{"before":841136.7707025713,"after":843706.3664267936},"screenSum":{"before":1207305.8521633008,"after":1209394.0037922189},"bright":{"before":8052,"after":8102},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":2.3370585937499997,"at":[1809,1287],"radius":8.203125},"after":{"value":2.3390117187499997,"at":[1809,1287],"radius":8.203125}},"screenStep":{"median":0,"p99":1,"p999":1,"max":9},"elsewhere":{"pixels":2875686,"lightChanged":0,"screenChanged":10797,"screenMax":3},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,19308,0.9997],[1.02,33776,0.9995],[1.05,57502,0.9995],[1.1,121574,0.9997],[1.2,215422,1.0003],[1.36,374562,1.0018],[1.6,650233,1.0048],[2,604705,1.009]]}
{"id":"6-tranche-3","series":"image","gain":4,"disk":449508,"sum":{"before":60793.17611478744,"after":82393.7307227812},"screenSum":{"before":468838.51429154014,"after":499312.9776270961},"bright":{"before":5177,"after":5931},"screenTop":{"before":248,"after":248},"brightest":{"before":{"value":3.1931511718749994,"at":[1463,710],"radius":14.859375},"after":{"value":3.10053515625,"at":[1412,712],"radius":14.9375}},"screenStep":{"median":0,"p99":42,"p999":54,"max":122},"elsewhere":{"pixels":4504092,"lightChanged":0,"screenChanged":326764,"screenMax":33},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,5109,0.5719],[1.02,5056,0.5622],[1.05,3343,0.7225],[1.1,5921,0.8691],[1.2,10194,1.0386],[1.36,15258,1.2254],[1.6,24134,1.4262],[2,58113,1.6213],[3,320660,1.4944],[5,1253,1.7536]]}
{"id":"6-tranche-3","series":"thermal","gain":4,"disk":449667,"sum":{"before":73912.898700145,"after":97305.4520223868},"screenSum":{"before":498126.22943608905,"after":530980.7806426937},"bright":{"before":8,"after":8},"screenTop":{"before":240,"after":240},"brightest":{"before":{"value":1.4443976562499998,"at":[1685,510],"radius":4.16015625},"after":{"value":1.509386328125,"at":[1583,548],"radius":4.26953125}},"screenStep":{"median":0,"p99":43,"p999":69,"max":88},"elsewhere":{"pixels":4503933,"lightChanged":0,"screenChanged":360086,"screenMax":39},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,5112,0.5357],[1.02,5056,0.5148],[1.05,3343,0.6527],[1.1,5921,0.8082],[1.2,10194,0.9935],[1.36,15258,1.193],[1.6,24134,1.4138],[2,58113,1.6246],[3,320816,1.5465],[5,1253,1.8982]]}
{"id":"7-pres-6","series":"image","gain":32,"disk":1054376,"sum":{"before":462324.80211297463,"after":463489.3133100523},"screenSum":{"before":729882.4333165758,"after":730477.461292228},"bright":{"before":15122,"after":15188},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":2.988666796875,"at":[904,28],"radius":6.6171875},"after":{"value":2.991176171875,"at":[904,28],"radius":6.6171875}},"screenStep":{"median":0,"p99":1,"p999":1,"max":14},"elsewhere":{"pixels":3899224,"lightChanged":0,"screenChanged":18134,"screenMax":9},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,269039,1.0013],[1.02,318907,1.0017],[1.05,174766,1.0017],[1.1,47883,1.0042],[1.2,64038,1.0055],[1.36,72851,1.0076],[1.6,84144,1.0103],[2,20639,1.0121]]}
{"id":"7-pres-6","series":"thermal","gain":32,"disk":1054874,"sum":{"before":439197.205892036,"after":440307.954447654},"screenSum":{"before":754972.8733473846,"after":755567.2968776198},"bright":{"before":1100,"after":1120},"screenTop":{"before":239,"after":239},"brightest":{"before":{"value":2.3081322265625,"at":[2346,1367],"radius":6.12890625},"after":{"value":2.3105005859375,"at":[2346,1367],"radius":6.12890625}},"screenStep":{"median":0,"p99":1,"p999":1,"max":14},"elsewhere":{"pixels":3898726,"lightChanged":0,"screenChanged":17726,"screenMax":11},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,269228,1.0013],[1.02,319119,1.0018],[1.05,175145,1.0017],[1.1,47883,1.0041],[1.2,64038,1.0054],[1.36,72851,1.0075],[1.6,84027,1.0103],[2,20473,1.0121]]}
{"id":"8-tranche-6","series":"image","gain":32,"disk":396752,"sum":{"before":127727.37062572771,"after":128330.46713300314},"screenSum":{"before":537181.6392706294,"after":537627.4695804717},"bright":{"before":8456,"after":8552},"screenTop":{"before":244,"after":244},"brightest":{"before":{"value":2.3110312499999996,"at":[1229,705],"radius":14.2578125},"after":{"value":2.3129843749999996,"at":[1229,705],"radius":14.2578125}},"screenStep":{"median":0,"p99":1,"p999":1,"max":17},"elsewhere":{"pixels":4556848,"lightChanged":0,"screenChanged":28379,"screenMax":3},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,10460,1.0013],[1.02,13023,1.001],[1.05,7812,1.0011],[1.1,11953,1.0016],[1.2,18443,1.0022],[1.36,27879,1.0036],[1.6,47106,1.0055],[2,259764,1.006]]}
{"id":"8-tranche-6","series":"thermal","gain":32,"disk":396924,"sum":{"before":138169.91683652956,"after":138789.72420054625},"screenSum":{"before":561410.8626518428,"after":561879.6487993501},"bright":{"before":951,"after":961},"screenTop":{"before":240,"after":240},"brightest":{"before":{"value":1.7495130859374999,"at":[1692,454],"radius":8.203125},"after":{"value":1.7514662109374999,"at":[1692,454],"radius":8.203125}},"screenStep":{"median":0,"p99":1,"p999":1,"max":53},"elsewhere":{"pixels":4556676,"lightChanged":0,"screenChanged":31202,"screenMax":3},"geometry":{"sameFirstCrossings":true,"sameEmptySky":true},"notFinite":0,"negative":0,"rings":[[1,10460,1.0013],[1.02,13023,1.0009],[1.05,7812,1.0009],[1.1,11953,1.0014],[1.2,18443,1.002],[1.36,27879,1.0035],[1.6,47190,1.0057],[2,259852,1.0061]]}
```
