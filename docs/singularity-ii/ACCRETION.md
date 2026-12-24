# SINGULARITY II, phase C.1 : le disque d'accrétion relativiste

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `fff6b02` (phase B.1). À la fin de C.1, l'application livrée était identique au bit près à celle d'avant. **Le modèle est à l'image depuis C.2** : [ACCRETION_VISUAL.md](ACCRETION_VISUAL.md). Ses fichiers sont maintenant dans `src/core/physics`. Aucune relecture humaine à ce jour.

## Résumé pour le fondateur

- **Le disque d'AETHER a maintenant un modèle juste, calculé à part.** Celui de Page et Thorne, 1974 : il tient compte de la relativité, du spin et du bord choisi.
- **Tous les nombres publiés que nous avons pu contrôler sont retrouvés**, dont le rendement de Thorne, lumière avalée déduite.
- **Un disque tronqué est possible, mais pas gratuit.** Les équations restent valables. Il faut en revanche admettre une hypothèse de plus : au bord choisi, plus rien ne freine la matière. Trop près du trou noir, le modèle refuse de répondre.
- **E-17 est confirmé et expliqué** : deux erreurs qui se compensent en partie. Il reste ouvert jusqu'aux images de C.2.
- **À savoir avant C.2** : l'image changera nettement avec un bord à 3 r_s, et **presque pas avec un bord à 6 r_s**.

## Fichiers

| Fichier | Couche | Rôle |
| --- | --- | --- |
| `physics/accretion/pageThorne.ts` | Modèle d'accrétion | Bord interne, flux sans dimension, anneau le plus brillant |
| `physics/accretion/disk.ts` | Modèle d'accrétion | Le même disque en unités SI : débit, luminosité, flux, température |
| `rendering/diskTable.ts` | Données graphiques | Table de 256 valeurs pour le futur shader |
| `physics/kerr/orbits.ts` | Physique fondamentale | Réutilisé : orbites, énergie de liaison. **Une correction**, plus bas |
| `physics/units.ts` | Physique fondamentale | Quatre unités ajoutées : W, W/m², kg/s, K |
| `research/kerr/c/` | Recherche | Références, comparaisons, figures. Jamais livré |

Les réglages artistiques et l'interface ne sont pas touchés. Aucune dépendance ajoutée.

## 1. Équations et démonstration

G = c = M = Ṁ = 1. E, L et Ω sont l'énergie, le moment cinétique et la vitesse angulaire d'une orbite circulaire, déjà fournis par la phase B. F est l'énergie qui quitte **une** face, par unité d'aire et de temps propre, dans le repère du gaz.

**Deux lois de conservation** (Page et Thorne, 32a et 32b), avec f = 4πrF et w le couple transporté vers l'extérieur, divisé par Ṁ :

    (L − w)′ = f L          moment cinétique : ce que le gaz perd, moins ce que le couple emporte, part en lumière
    (E − Ωw)′ = f E         énergie

**Leur solution.** Comme E′ = ΩL′, retrancher Ω fois la première à la seconde donne w = f (E − ΩL)/(−Ω′). En reportant, [w (E − ΩL)]′ = (E − ΩL) L′, donc :

    f = −Ω′/(E − ΩL)² · [ ∫ de r_in à r de (E − ΩL) L′ dr + w_in (E − ΩL)_in ]

**Le dernier terme est libre** : c'est le couple au bord. Page et Thorne l'annulent dans une étape séparée (leur étape v), avec un argument physique et non mathématique : à la dernière orbite stable, la matière tombe et ne tire plus sur le disque.

**Forme calculée.** Avec x = √r, D = x³ − 3x + 2a et q = √r_ms :

    F = 3/(8π x⁴ D) · ∫ de x_in à x de N/(x D) dx,     N = x⁴ − 6x² + 8ax − 3a² = (x − q)(x³ + qx² + (q² − 6)x + q³ − 6q + 8a)

Vérifié par calcul formel. N = xD − 3(x − a)² redonne, par décomposition en éléments simples, la formule fermée 15n de Page et Thorne, **avec une borne inférieure quelconque** : 15n ne contient aucune propriété particulière de l'ISCO.

**Pourquoi cette forme.** Au-delà de q, tous les facteurs sont positifs : rien ne se soustrait, et **le flux ne peut pas être négatif**. Aucun écrêtage n'est donc nécessaire, et il n'y en a pas. La formule fermée, elle, retranche des nombres presque égaux près du bord.

### Facteurs et dimensions

    F = Ṁ c² / (GM/c²)² × F sans dimension      [kg/s · m²/s² / m² = W/m²]
    T = (F/σ)^(1/4)      Ṁ = λ L_Edd/(η c²)      η = 1 − E(r_in)      L_Edd = 4πGM m_p c/σ_T

| Facteur | D'où il vient |
| --- | --- |
| 3/2 | La pente de Ω, en r^(−3/2) |
| 4πr | Deux faces, fois 2πr |
| c⁶/(G²M²) | Ṁc² est une puissance, (GM/c²)² une aire. À grande distance on retrouve 3GMṀ/(8πr³) |
| E dans le bilan, pas dans F | Un joule émis dans le disque vaut E joules une fois au loin, horloges comprises |

L_Edd suppose de l'hydrogène ionisé, comme dans l'application actuelle. La fonction existante est réutilisée.

## 2. Huit grandeurs à ne pas confondre

| Grandeur | Définition ici | À spin nul | À spin 0,998 |
| --- | --- | --- | --- |
| Flux local d'une face | F, en W/m², dans le repère du gaz | | |
| Flux des deux faces | 2F | | |
| Énergie de liaison | 1 − E(r_in) | 5,72 % | 32,1 % |
| Luminosité du modèle | Énergie comptée au loin, deux faces, **avant toute capture** : λ L_Edd | = liaison | = liaison |
| Lumière avalée par le trou noir | Part de cette énergie | 0,42 % | 5,2 % |
| Lumière qui revient sur le disque | Part de cette énergie | 1,7 % | 17 % |
| Température effective | (F/σ)^(1/4) : physique, sans durcissement du spectre | | |
| Température de la teinte | Réglage artistique de l'écran, 4 700 K au départ. **Aucun lien avec ce modèle** | | |

**1 − E(r_in) n'est pas le rendement reçu au loin.** Il compte la lumière émise. Lumière avalée déduite, il reste 5,70 % à spin nul et 30,4 % à spin 0,998. Le retour sur le disque n'est pas corrigé : cette lumière le chaufferait, surtout au centre. À spin 0,998, **53 % de l'énergie émise par l'anneau le plus brillant y revient**. C'est la plus grosse omission du modèle à spin élevé.

Ces parts viennent de 3 872 rayons par anneau, 20 anneaux, suivis avec le moteur de la phase B (`light.mjs`).

![Rendement](../../research/kerr/figures/c-efficiency.png)

## 3. Le disque tronqué

**Ce qui reste démontré.** Les lois de conservation ne demandent que des orbites circulaires. Elles valent pour tout bord situé à la dernière orbite stable ou au-delà. L'énergie rayonnée est alors exactement 1 − E(r_in).

**Ce qu'il faut admettre en plus**, et que Page et Thorne ne disent pas :

1. **Aucun couple à ce bord**, alors que la matière y est encore sur une orbite stable. Leur argument, la chute libre, ne s'y applique pas.
2. **Quelque chose retire la matière et son moment cinétique** à cet endroit : évaporation, champ magnétique, passage à un écoulement chaud. Le modèle ne dit pas quoi.
3. **Rien ne brille à l'intérieur.** L'énergie que le gaz perd ensuite n'est pas comptée.

**C'est donc une approximation, à annoncer comme telle.** Son poids se mesure en la comparant à l'autre extrême : un disque qui continue, invisible, jusqu'à l'ISCO, et exerce au bord le couple correspondant.

| Spin | Bord | η sans couple | Énergie de plus avec couple | Température au maximum, avec couple / sans | Dix fois plus loin |
| --- | --- | --- | --- | --- | --- |
| 0 | 6 r_s | 3,77 % | +1,22 % | × 1,20 | × 1,016 |
| 0 | 9 r_s | 2,63 % | +1,46 % | × 1,29 | × 1,028 |
| 0,9 | 3 r_s | 7,74 % | +3,73 % | × 1,27 | × 1,022 |
| 0,998 | 3 r_s | 7,88 % | +5,76 % | × 1,35 | × 1,034 |
| −0,9 | 6 r_s | 3,45 % | +0,37 % | × 1,08 | × 1,005 |

![Troncature](../../research/kerr/figures/c-edges.png)

Le terme de couple a été comparé à l'équation 8 d'Agol et Krolik : accord à 2 × 10⁻¹⁷. Il n'est pas dans l'application : ce serait un réglage de plus, sans donnée pour le fixer.

**Ce qui est refusé.** Un bord plus proche que la dernière orbite stable donnerait un flux négatif : L y croît vers l'intérieur. `innerEdge` lève `ImpossibleDisk`, sans corriger la valeur en silence. **Conséquence pour l'interface** : avec un spin négatif, le réglage de 3 r_s devient impossible. À −0,998 le bord ne peut descendre sous 4,5 r_s.

**Le flux ne part pas de zéro de la même façon** : comme le carré de la distance au bord à l'ISCO, comme la distance elle-même ailleurs. La table en tient compte.

## 4. Références et contrôles

| Voie | Principe | Partage avec le code testé |
| --- | --- | --- |
| 1. `gold.py` | Équation 12 en 34 chiffres. Orbites tirées des dérivées de la métrique, dérivées numériques | Rien |
| 2. `gold.py` | Les deux lois de conservation, intégrées comme une équation différentielle depuis un couple nul | Rien, pas même l'équation 12 |
| 3. Tests | Formule fermée 15n | Les racines de D |
| 4. Valeurs imprimées | Luminet 1979, Thorne 1974, Bardeen et al. 1972 | |

**Voies 1 et 2 entre elles** : 504 valeurs, écart médian 1 × 10⁻¹³, maximum 2 × 10⁻¹¹. La seconde loi, non utilisée pour avancer, est respectée à 3 × 10⁻¹².

**Code contre voie 1**, double précision : 11 spins, 72 disques, 864 valeurs, aucune exclue, aucune non finie.

| Distance relative au bord | Valeurs | Code : médiane | Centile 99 | Maximum | Formule 15n : maximum |
| --- | --- | --- | --- | --- | --- |
| Moins de 10⁻⁶ | 72 | 7 × 10⁻¹⁶ | 1,7 × 10⁻⁷ | 1,7 × 10⁻⁷ | **0,79** |
| 10⁻⁶ à 10⁻⁴ | 72 | 8 × 10⁻¹⁶ | 1,7 × 10⁻¹⁰ | 1,7 × 10⁻¹⁰ | 2,6 × 10⁻⁶ |
| 10⁻⁴ à 0,05 | 144 | 4 × 10⁻¹⁶ | 1,7 × 10⁻¹² | 1,7 × 10⁻¹² | 4 × 10⁻¹⁰ |
| Au-delà de 0,05 | 576 | 2 × 10⁻¹⁶ | 5 × 10⁻¹⁵ | 2 × 10⁻¹⁴ | 7 × 10⁻¹⁴ |

L'erreur restante près du bord n'est pas celle du calcul : le rayon lui-même n'est connu qu'à 2 × 10⁻¹⁶ près, et le flux y dépend de sa distance au bord. La tolérance des tests suit cette règle, écrite avant la mesure.

**Valeurs publiées** :

| Grandeur | Source | Publié | Calculé |
| --- | --- | --- | --- |
| Rayon du flux maximal, spin nul | Luminet 1979 | 9,55 GM/c² | 9,551 |
| Flux maximal, en 3Ṁc⁶/(8πG²M²) | Luminet 1979 | 1,146 × 10⁻⁴ | 1,1459 × 10⁻⁴ |
| Le même, en Ṁ/M² | Thorne 1974, figure 4 | 1,37 × 10⁻⁵ | 1,368 × 10⁻⁵ |
| Flux maximal, spin 0,9982 | Thorne 1974, figure 3 | 0,00498 | 0,004983 |
| Flux maximal sur 3ṀM/(8πr³) | Thorne 1974, équation 9 | 0,10 ; 0,16 | 0,0998 ; 0,1595 |
| Part émise dans l'ergosphère, 0,9982 | Thorne 1974, p. 512 | 14 % | 14,4 % |
| Loin : rayonné sur libéré sur place | Thorne 1974, figure 5 | 3 | 2,99 à 10⁶ GM/c² |
| 1 − E à l'ISCO : 0 ; 0,9978 ; 0,9982 | Thorne 1974, tableau 1 | 0,0572 ; 0,318 ; 0,324 | 0,0572 ; 0,3181 ; 0,3241 |
| 1 − E, spin 1 (limite, hors du modèle) | Bardeen et al. 1972, 2.23 | 0,423 | 0,4226 |
| Après capture, émission égale : 0 ; 0,9978 | Thorne 1974, tableau 1 | 0,0570 ; 0,302 | 0,0570 ; 0,3017 |
| Après capture, émission en 1 + 2 cos : 0,9982 | Thorne 1974, tableau 1 | 0,308 | 0,3085 |

Le dernier chiffre arrondit entre 0,308 et 0,309 : c'est la limite de notre échantillonnage. Thorne cite aussi « environ 30 % » de photons repris par le disque dans les régions internes, d'après une communication privée. **Ce n'est pas la même grandeur que nos 17 % et 53 %** (énergie, disque entier ou un anneau) : même ordre, pas une confirmation. *Depuis C.2, un vrai contrôle existe : Li et al. 2005, voir [ACCRETION_VISUAL.md](ACCRETION_VISUAL.md), § 8.*

**Bilan d'énergie** : ∫ 4πr F E dr = 1 − E(r_in), à mieux que 10⁻⁶ pour les sept spins et tous les bords admis, sans dimension puis en watts.

**Retour au newtonien** : F/F_newton = 1 − K/√r, avec K = (√3/2) ln[(√6 + √3)/(√6 − √3)] = 1,527 à spin nul et bord à 3 r_s. L'écart de température vaut encore 1 % vers 1 500 GM/c². L'ancien critère, « moins de 1 % au-delà d'un certain rayon », est remplacé par cette loi.

![Flux](../../research/kerr/figures/c-flux.png)

![Spins](../../research/kerr/figures/c-spins.png)

## 5. Stabilité numérique

| Cas | Résultat |
| --- | --- |
| Spin nul, ±10⁻³ à ±10⁻¹² | Continu, même pente des deux côtés |
| ±0,998, progrades et rétrogrades | Aucun cas particulier dans le code |
| Bord exactement à l'ISCO | Flux **exactement** nul, croissant ensuite, jusqu'à 2⁻⁵² près du bord |
| Bord à peine au-dessus, 10⁻⁶ à 5 % | Continu |
| Rayons jusqu'à 100 000 fois le bord | 2 × 10⁻¹⁴ ou mieux |
| Valeurs non finies ou négatives | Erreur, jamais un nombre |

**Un défaut de la phase B corrigé.** `lastStableOrbit` suivait la formule publiée, qui prend la racine de 3 − Z₁. Près du spin nul, cette soustraction perd tous ses chiffres : erreur de 5 × 10⁻¹¹ sur le rayon à spin 10⁻⁶. Avec p, q = ∛(1 ± a), on a exactement 3 − Z₁ = (p + q)(p − q)². Résultat : 9 × 10⁻¹⁶. Sans effet visible, mais il suffisait à fausser le flux au ras du bord. Les 76 tests de Kerr passent toujours.

**Simple précision**, dans un vrai shader, en rendu logiciel : 7 552 anneaux, 59 disques.

| | Erreur relative du flux, médiane | Centile 99 | Maximum | Flux négatifs |
| --- | --- | --- | --- | --- |
| Formule 15n, à moins de 1 % du bord | 0,020 | 1,3 × 10⁵ | **1,5 × 10⁶** | **360** |
| Formule 15n, plus loin | 1,7 × 10⁻⁷ | 1,6 × 10⁻⁴ | 0,0027 | 0 |
| Table, à moins de 1 % du bord | 4,2 × 10⁻⁷ | 2,0 × 10⁻⁴ | 4,0 × 10⁻⁴ | 0 |
| Table, plus loin | 6,8 × 10⁻⁷ | 2,6 × 10⁻⁵ | 2,6 × 10⁻⁴ | 0 |

**La formule publiée ne doit donc pas entrer telle quelle dans un shader.**

## 6. La table pour le futur shader

Critère fixé avant toute mesure : **erreur relative du flux sous 10⁻³ partout**, soit un quart de niveau sur 255.

| Ce que l'on range | Pire erreur, 128 valeurs | 256 | 512 |
| --- | --- | --- | --- |
| Température, points réguliers en r, en log r ou en √(r_in/r) | 100 % | 100 % | 100 % |
| Température, points serrés au bord | 100 % | 100 % | 99 % |
| Rapport au profil newtonien | 18 % | 9,7 % | 5,0 % |
| Le même, zéro du bord écrit à part | 0,74 % | 0,19 % | 0,049 % |
| **Partie lisse seule** | 0,11 % | **0,040 %** | 0,029 % |

Ranger la température échoue au ras du bord quelle que soit la taille : sa pente y est verticale, et aucune interpolation ne la suit. La solution : **écrire exactement ce qui s'annule, et ne ranger que ce qui est lisse**. Avec ξ = √(r_in/r) et s = 1 − √(r_ms/r_in) :

    flux / flux maximal = échelle · ξ⁶ (1 − ξ) [(1 − ξ)/2 + s ξ] T(ξ) / (1 − 3z² + 2az³),    z = ξ/√r_in

| Point | Choix |
| --- | --- |
| Taille | **256 valeurs** : la plus petite puissance de deux qui tient le critère |
| Mémoire | 1 Ko, en 32 bits, lue sans filtrage matériel. En 16 bits : 4,6 × 10⁻⁴ au pire, encore sous le critère |
| Recalcul | 1 à 2 ms, mesuré sur ce processeur |
| Quand | Seulement si le **spin** ou le **bord** change. Masse et débit ne font que multiplier le flux. `diskTableKeeper` garde la dernière table : jamais de recalcul par image |

![Table](../../research/kerr/figures/c-table.png)

## 7. E-17

| Bord | Affichée aujourd'hui | Relativiste | Écart affiché | Cause 1 : le profil | Cause 2 : le débit |
| --- | --- | --- | --- | --- | --- |
| 3 r_s | 189 677 K | 154 209 K | **+23,0002 %** | × 1,2300 | × 1 |
| 3,5 r_s | 168 968 K | 151 089 K | +11,8 % | × 1,1289 | × 0,9907 |
| 4 r_s | 152 866 K | 144 940 K | +5,5 % | × 1,0837 | × 0,9733 |
| 5 r_s | 129 309 K | 132 208 K | −2,2 % | × 1,0454 | × 0,9356 |
| 6 r_s | 112 783 K | 121 532 K | −7,2 % | × 1,0296 | × 0,9014 |
| 9 r_s | 83 210 K | 99 768 K | **−16,5971 %** | × 1,0131 | × 0,8233 |

*4,3 millions de masses solaires, 10 % d'Eddington, spin nul. À puissance rayonnée égale et bord à 3 r_s : +11,9523 %.*

**Deux erreurs indépendantes, de sens contraires** :

1. **Le profil newtonien est trop chaud.** Près du trou noir, il surestime l'énergie disponible et ignore que le couple l'emporte plus loin. L'erreur s'atténue quand le bord s'éloigne.
2. **Le débit est calculé avec un rendement fixe de 5,72 %**, qui n'est vrai qu'à 3 r_s. Un disque tronqué convertit moins bien : il faut plus de matière pour la même lumière. L'erreur grandit quand le bord s'éloigne.

Elles s'annulent à 4,66 r_s. **Corriger l'une sans l'autre aggraverait certains réglages.** E-17 reste ouvert.

![E-17](../../research/kerr/figures/c-e17.png)

![Température](../../research/kerr/figures/c-temperature.png)

## 8. E-22, l'écart numérique du moteur de Kerr

> **Résolu en C.2.1** : [PHYSICS.md](PHYSICS.md), « Domaine », et [CHARTER_GAPS.md](../CHARTER_GAPS.md). Ce qui suit décrit l'état d'avant.

**Reproduit exactement** : 0,7853981634 rad à 10⁻¹⁴ et 1,5707963268 à 10⁻¹⁵, là où Synge donne 2,597 × 10⁻⁷ et 8,657 × 10⁻⁸. **Le défaut commence plus loin que dans l'exemple de la revue** :

| Erreur relative sur la fenêtre de ciel | Spin nul | ±0,5 | ±0,9 | ±0,998 |
| --- | --- | --- | --- | --- |
| Dépasse 10⁻⁶ dès (r/r₊ − 1) | 3 × 10⁻⁹ | 3 × 10⁻⁹ | 10⁻⁸ | 3 × 10⁻⁷ |
| Dépasse 10⁻³ dès | 3 × 10⁻¹² | 10⁻¹¹ | 10⁻¹¹ | 3 × 10⁻¹⁰ |
| Dépasse 10 % dès | 3 × 10⁻¹⁴ | 3 × 10⁻¹⁴ | 3 × 10⁻¹³ | 10⁻¹¹ |

**L'hypothèse de la revue est juste, et il y a deux causes** : r² − 2r + a² perd ses chiffres progressivement, puis `shadowEdge` prend une réponse « indécidable » pour le bord lui-même. **Là où AETHER regarde**, à 2 r_s et au-delà : 12 600 directions, `margin` au plus 3,1 × 10⁻¹⁴, norme juste à 9 × 10⁻¹⁶. Le contrôle de ChatGPT est confirmé.

Gravité basse, sans effet aujourd'hui. Solutions et échéance : [CHARTER_GAPS.md](../CHARTER_GAPS.md).

## 9. Hypothèses et limites

- Disque mince, à l'équateur, stationnaire en moyenne, orbites circulaires, refroidi sur place par rayonnement. Valable de 1 à 30 % environ d'Eddington. Le calcul répond aussi hors de cette plage : à l'interface de le dire, comme aujourd'hui.
- **Couple nul au bord**, contesté même à l'ISCO (Agol et Krolik ; Abramowicz et Fragile, § 5.3).
- Lumière avalée et lumière de retour : mesurées, non corrigées.
- Corps noir à la température effective, sans durcissement du spectre. Émission supposée égale dans toutes les directions.
- **Aucune mesure sur une vraie carte graphique.** La simple précision est celle d'un rendu logiciel.
- Un même assistant a écrit le modèle, les références et ce document.

## 10. Sources

| Source | Statut | Utilisé ici |
| --- | --- | --- |
| Page et Thorne 1974 | Ouverte | Rouverte pour C.1 : équations 11, 12, 15n, 32 à 34, étapes i à vi, note 2 |
| Thorne 1974 | Ouverte | Rouverte : équations 4 à 9, tableau 1, figures 3 à 5, p. 509 à 513 |
| Agol et Krolik 1999, arXiv astro-ph/9908049 | Ouverte, lue en partie | § 2.1, équations 1 à 9 : programmées et comparées |
| Bardeen, Press et Teukolsky 1972 ; Luminet 1979 ; Abramowicz et Fragile 2013 | Ouvertes, phases précédentes | Orbites ; maximum ; conditions au bord |
| Shakura et Sunyaev 1973 | Ouverte, phase précédente | Profil newtonien actuel |
| Novikov et Thorne 1973 | **Non consultée** | Citée par les précédentes |

Aucune correction empirique n'est utilisée. Aucune nouveauté scientifique n'est revendiquée.

## 11. Tests et non-régression

`tests/unit/accretion.test.ts`, 22 tests. Un test de plus pour le domaine sûr de `shadowEdge`.

| Contrôle | Résultat |
| --- | --- |
| Types, ESLint, build, vulnérabilités | Corrects, 0 vulnérabilité, aucune dépendance ajoutée |
| Tests unitaires | 390 sur 390 ; 367 avant |
| **Application construite** | **Identique au bit près à celle d'avant, tous fichiers** |
| Scénarios Chromium | 51 sur 51, aucun modifié |
| 19 vues de référence | 19 sur 19 identiques au bit près |
| GitHub Actions | **Non lancé**, comme demandé |

**Tests existants modifiés** : un seul, `integrity.test.ts`. Le garde-fou qui interdit à l'application d'importer le moteur de Kerr couvre aussi le disque et sa table. Aucun test supprimé, aucun seuil relâché.

## 12. Décisions prises sans consigne

1. Calculer le flux par une intégrale positive plutôt que par la formule publiée, gardée comme contrôle.
2. Corriger `lastStableOrbit`, une fonction de la phase B.
3. Ranger dans la table la seule partie lisse, plutôt que la température.
4. Créer un dossier `rendering/` pour séparer les données graphiques de la physique.
5. Ne rien ajouter à Open Knowledge : une fiche de plus aurait modifié l'application livrée.
6. Calculer la lumière qui revient sur le disque, pour chiffrer une limite jusque-là citée d'après Thorne.

## 13. Préparation de C.2, sans développement

**Les huit configurations de [DISK_PROFILE.md](../DISK_PROFILE.md) sont maintenues.** Prévision, à température affichée égale :

| Rayon / bord | 1,03 | 1,1 | 1,2 | 1,36 | 1,6 | 2 | 3 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Éclat nouveau / actuel, bord à 3 r_s | 0,13 | 0,37 | 0,61 | 0,87 | 1,11 | 1,32 | 1,56 | 1,74 |
| Bord à 6 r_s | 0,999 | 0,999 | 0,999 | 1,000 | 1,002 | 1,005 | 1,015 | 1,029 |

**Les vues 2, 5, 7 et 8 montreront donc une différence presque nulle.** C'est un résultat, pas une panne : l'image y serait déjà juste, et seule la température annoncée changerait (112 783 K contre 121 532 K). Elles servent de témoin ; l'amplification devra être forte et écrite sur l'image.

À modifier alors : le profil dans `blackhole.frag.glsl` et son matériau ; `derived.ts` ; les formules du rendement et de la température ; les textes du disque dans l'Atlas, l'onglet Modèle et Expérimenter, dans les deux langues ; la fiche de modèle ; une fiche de correction. **Textes à préparer** : dire qu'un bord éloigné est une approximation, et que la luminosité compte la lumière que le trou noir avale.

**À décider par le fondateur, après avoir vu les images** : garder l'exposition actuelle, ou compenser l'assombrissement du liseré interne.
