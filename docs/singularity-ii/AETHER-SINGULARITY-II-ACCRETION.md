# AETHER — SINGULARITY II v0.3.0 — Phase C.1 : ACCRETION

> Dossier autonome, pour revue indépendante. Écrit par un assistant, sans relecture humaine à ce jour. Branche `singularity-ii-v0.3.0`, à la suite de `fff6b02` (phase B.1). Fichier produit par `research/consolidate-accretion.mjs` : corriger les documents d'origine, pas celui-ci.

## Questions posées à la revue

1. **Le bord tronqué** (partie 1, § 1 et 3) : la solution générale, avec sa constante de couple, est-elle bien établie pour tout bord au-delà de l'ISCO ? Les hypothèses supplémentaires sont-elles toutes dites ?
2. **La forme positive de l'intégrale** (partie 1, § 1, et `pageThorne.ts`) : la factorisation par x − q est-elle valable sur tout le domaine, spins négatifs compris ?
3. **La correction de `lastStableOrbit`** (annexe A) : l'identité 3 − Z₁ = (p + q)(p − q)² et le signe obtenu sont-ils exacts pour les deux sens de rotation ?
4. **Les définitions de l'énergie** (partie 1, § 2) : la luminosité comptée avant capture est-elle le bon sens à donner au réglage « part de la limite d'Eddington » ?
5. **La lumière de retour** : 17 % de l'énergie totale et 53 % pour l'anneau le plus brillant, à spin 0,998. Ces chiffres sont-ils plausibles ? Faut-il les annoncer au visiteur en phase E ?
6. **La table** (partie 1, § 6, et `diskTable.ts`) : un cas échappe-t-il au critère, par exemple un bord à peine plus loin que l'ISCO ?
7. **E-22** (partie 1, § 8) : les deux solutions proposées suffisent-elles ?

**Pour casser le code** : `fluxShape(r, inner, a)` et `readTable(diskTable(a, inner), r)`, à ±0,998, tout près du bord, et pour un bord à 1 + 10⁻⁶ fois l'ISCO. G = c = M = 1.

## Partie 1. Le modèle et ses contrôles

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `fff6b02` (phase B.1). **L'application livrée est identique au bit près à celle d'avant** : le modèle est écrit et testé, et n'est branché sur rien. L'étape C.2, l'image, n'est pas commencée. Aucune relecture humaine à ce jour.

### Résumé pour le fondateur

- **Le disque d'AETHER a maintenant un modèle juste, calculé à part.** Celui de Page et Thorne, 1974 : il tient compte de la relativité, du spin et du bord choisi.
- **Tous les nombres publiés que nous avons pu contrôler sont retrouvés**, dont le rendement de Thorne, lumière avalée déduite.
- **Un disque tronqué est possible, mais pas gratuit.** Les équations restent valables. Il faut en revanche admettre une hypothèse de plus : au bord choisi, plus rien ne freine la matière. Trop près du trou noir, le modèle refuse de répondre.
- **E-17 est confirmé et expliqué** : deux erreurs qui se compensent en partie. Il reste ouvert jusqu'aux images de C.2.
- **À savoir avant C.2** : l'image changera nettement avec un bord à 3 r_s, et **presque pas avec un bord à 6 r_s**.

### Fichiers

| Fichier | Couche | Rôle |
| --- | --- | --- |
| `physics/accretion/pageThorne.ts` | Modèle d'accrétion | Bord interne, flux sans dimension, anneau le plus brillant |
| `physics/accretion/disk.ts` | Modèle d'accrétion | Le même disque en unités SI : débit, luminosité, flux, température |
| `rendering/diskTable.ts` | Données graphiques | Table de 256 valeurs pour le futur shader |
| `physics/kerr/orbits.ts` | Physique fondamentale | Réutilisé : orbites, énergie de liaison. **Une correction**, plus bas |
| `physics/units.ts` | Physique fondamentale | Quatre unités ajoutées : W, W/m², kg/s, K |
| `research/kerr/c/` | Recherche | Références, comparaisons, figures. Jamais livré |

Les réglages artistiques et l'interface ne sont pas touchés. Aucune dépendance ajoutée.

### 1. Équations et démonstration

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

#### Facteurs et dimensions

    F = Ṁ c² / (GM/c²)² × F sans dimension      [kg/s · m²/s² / m² = W/m²]
    T = (F/σ)^(1/4)      Ṁ = λ L_Edd/(η c²)      η = 1 − E(r_in)      L_Edd = 4πGM m_p c/σ_T

| Facteur | D'où il vient |
| --- | --- |
| 3/2 | La pente de Ω, en r^(−3/2) |
| 4πr | Deux faces, fois 2πr |
| c⁶/(G²M²) | Ṁc² est une puissance, (GM/c²)² une aire. À grande distance on retrouve 3GMṀ/(8πr³) |
| E dans le bilan, pas dans F | Un joule émis dans le disque vaut E joules une fois au loin, horloges comprises |

L_Edd suppose de l'hydrogène ionisé, comme dans l'application actuelle. La fonction existante est réutilisée.

### 2. Huit grandeurs à ne pas confondre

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

*[Figure jointe à part : Rendement, `c-efficiency.png`]*

### 3. Le disque tronqué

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

*[Figure jointe à part : Troncature, `c-edges.png`]*

Le terme de couple a été comparé à l'équation 8 d'Agol et Krolik : accord à 2 × 10⁻¹⁷. Il n'est pas dans l'application : ce serait un réglage de plus, sans donnée pour le fixer.

**Ce qui est refusé.** Un bord plus proche que la dernière orbite stable donnerait un flux négatif : L y croît vers l'intérieur. `innerEdge` lève `ImpossibleDisk`, sans corriger la valeur en silence. **Conséquence pour l'interface** : avec un spin négatif, le réglage de 3 r_s devient impossible. À −0,998 le bord ne peut descendre sous 4,5 r_s.

**Le flux ne part pas de zéro de la même façon** : comme le carré de la distance au bord à l'ISCO, comme la distance elle-même ailleurs. La table en tient compte.

### 4. Références et contrôles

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

Le dernier chiffre arrondit entre 0,308 et 0,309 : c'est la limite de notre échantillonnage. Thorne cite aussi « environ 30 % » de photons repris par le disque dans les régions internes, d'après une communication privée. **Ce n'est pas la même grandeur que nos 17 % et 53 %** (énergie, disque entier ou un anneau) : même ordre, pas une confirmation.

**Bilan d'énergie** : ∫ 4πr F E dr = 1 − E(r_in), à mieux que 10⁻⁶ pour les sept spins et tous les bords admis, sans dimension puis en watts.

**Retour au newtonien** : F/F_newton = 1 − K/√r, avec K = (√3/2) ln[(√6 + √3)/(√6 − √3)] = 1,527 à spin nul et bord à 3 r_s. L'écart de température vaut encore 1 % vers 1 500 GM/c². L'ancien critère, « moins de 1 % au-delà d'un certain rayon », est remplacé par cette loi.

*[Figure jointe à part : Flux, `c-flux.png`]*

*[Figure jointe à part : Spins, `c-spins.png`]*

### 5. Stabilité numérique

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

### 6. La table pour le futur shader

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

*[Figure jointe à part : Table, `c-table.png`]*

### 7. E-17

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

*[Figure jointe à part : E-17, `c-e17.png`]*

*[Figure jointe à part : Température, `c-temperature.png`]*

### 8. E-22, l'écart numérique du moteur de Kerr

**Reproduit exactement** : 0,7853981634 rad à 10⁻¹⁴ et 1,5707963268 à 10⁻¹⁵, là où Synge donne 2,597 × 10⁻⁷ et 8,657 × 10⁻⁸. **Le défaut commence plus loin que dans l'exemple de la revue** :

| Erreur relative sur la fenêtre de ciel | Spin nul | ±0,5 | ±0,9 | ±0,998 |
| --- | --- | --- | --- | --- |
| Dépasse 10⁻⁶ dès (r/r₊ − 1) | 3 × 10⁻⁹ | 3 × 10⁻⁹ | 10⁻⁸ | 3 × 10⁻⁷ |
| Dépasse 10⁻³ dès | 3 × 10⁻¹² | 10⁻¹¹ | 10⁻¹¹ | 3 × 10⁻¹⁰ |
| Dépasse 10 % dès | 3 × 10⁻¹⁴ | 3 × 10⁻¹⁴ | 3 × 10⁻¹³ | 10⁻¹¹ |

**L'hypothèse de la revue est juste, et il y a deux causes** : r² − 2r + a² perd ses chiffres progressivement, puis `shadowEdge` prend une réponse « indécidable » pour le bord lui-même. **Là où AETHER regarde**, à 2 r_s et au-delà : 12 600 directions, `margin` au plus 3,1 × 10⁻¹⁴, norme juste à 9 × 10⁻¹⁶. Le contrôle de ChatGPT est confirmé.

Gravité basse, sans effet aujourd'hui. Solutions et échéance : CHARTER_GAPS.md.

### 9. Hypothèses et limites

- Disque mince, à l'équateur, stationnaire en moyenne, orbites circulaires, refroidi sur place par rayonnement. Valable de 1 à 30 % environ d'Eddington. Le calcul répond aussi hors de cette plage : à l'interface de le dire, comme aujourd'hui.
- **Couple nul au bord**, contesté même à l'ISCO (Agol et Krolik ; Abramowicz et Fragile, § 5.3).
- Lumière avalée et lumière de retour : mesurées, non corrigées.
- Corps noir à la température effective, sans durcissement du spectre. Émission supposée égale dans toutes les directions.
- **Aucune mesure sur une vraie carte graphique.** La simple précision est celle d'un rendu logiciel.
- Un même assistant a écrit le modèle, les références et ce document.

### 10. Sources

| Source | Statut | Utilisé ici |
| --- | --- | --- |
| Page et Thorne 1974 | Ouverte | Rouverte pour C.1 : équations 11, 12, 15n, 32 à 34, étapes i à vi, note 2 |
| Thorne 1974 | Ouverte | Rouverte : équations 4 à 9, tableau 1, figures 3 à 5, p. 509 à 513 |
| Agol et Krolik 1999, arXiv astro-ph/9908049 | Ouverte, lue en partie | § 2.1, équations 1 à 9 : programmées et comparées |
| Bardeen, Press et Teukolsky 1972 ; Luminet 1979 ; Abramowicz et Fragile 2013 | Ouvertes, phases précédentes | Orbites ; maximum ; conditions au bord |
| Shakura et Sunyaev 1973 | Ouverte, phase précédente | Profil newtonien actuel |
| Novikov et Thorne 1973 | **Non consultée** | Citée par les précédentes |

Aucune correction empirique n'est utilisée. Aucune nouveauté scientifique n'est revendiquée.

### 11. Tests et non-régression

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

### 12. Décisions prises sans consigne

1. Calculer le flux par une intégrale positive plutôt que par la formule publiée, gardée comme contrôle.
2. Corriger `lastStableOrbit`, une fonction de la phase B.
3. Ranger dans la table la seule partie lisse, plutôt que la température.
4. Créer un dossier `rendering/` pour séparer les données graphiques de la physique.
5. Ne rien ajouter à Open Knowledge : une fiche de plus aurait modifié l'application livrée.
6. Calculer la lumière qui revient sur le disque, pour chiffrer une limite jusque-là citée d'après Thorne.

### 13. Préparation de C.2, sans développement

**Les huit configurations de DISK_PROFILE.md sont maintenues.** Prévision, à température affichée égale :

| Rayon / bord | 1,03 | 1,1 | 1,2 | 1,36 | 1,6 | 2 | 3 | 5 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Éclat nouveau / actuel, bord à 3 r_s | 0,13 | 0,37 | 0,61 | 0,87 | 1,11 | 1,32 | 1,56 | 1,74 |
| Bord à 6 r_s | 0,999 | 0,999 | 0,999 | 1,000 | 1,002 | 1,005 | 1,015 | 1,029 |

**Les vues 2, 5, 7 et 8 montreront donc une différence presque nulle.** C'est un résultat, pas une panne : l'image y serait déjà juste, et seule la température annoncée changerait (112 783 K contre 121 532 K). Elles servent de témoin ; l'amplification devra être forte et écrite sur l'image.

À modifier alors : le profil dans `blackhole.frag.glsl` et son matériau ; `derived.ts` ; les formules du rendement et de la température ; les textes du disque dans l'Atlas, l'onglet Modèle et Expérimenter, dans les deux langues ; la fiche de modèle ; une fiche de correction. **Textes à préparer** : dire qu'un bord éloigné est une approximation, et que la luminosité compte la lumière que le trou noir avale.

**À décider par le fondateur, après avoir vu les images** : garder l'exposition actuelle, ou compenser l'assombrissement du liseré interne.

---

## Partie 2. Profil du disque : préparation et huit comparaisons


> **Le modèle est écrit et testé depuis la phase C.1** : singularity-ii/ACCRETION.md, qui fait foi pour les calculs. **L'image n'a pas changé**, et E-17 reste ouvert jusqu'à C.2 et à la validation du fondateur. Ce document garde la préparation, et la liste des huit comparaisons.

Rayons en rayons de Schwarzschild, r_s = 2GM/c². Trou noir sans rotation. Chiffres recalculés le 22 décembre 2026.

### Deux modèles

**Aujourd'hui, newtonien.** Shakura et Sunyaev 1973, équation 2.6. Énergie rayonnée par chaque face, dans le référentiel du gaz :

```
F = (3GMṀ / 8πr³) · [1 − √(r_in/r)]        T = (F/σ)^(1/4)
```

**Envisagé, relativiste.** Page et Thorne 1974, équations 11b, 12 et 15n. Avec x = √(rc²/GM) = √(2r/r_s) et x₀ = √6 à la dernière orbite stable :

```
F = (3Ṁc⁶ / 8πG²M²) · 1/(x⁵(x² − 3)) · { x − x₀ + (√3/2) ln[ (x + √3)(x₀ − √3) / ((x − √3)(x₀ + √3)) ] }
```

C'est l'équation 15n sans rotation. Le coefficient √3/2 a été contrôlé de trois façons : l'équation générale de Page et Thorne, l'intégrale de leur équation 12 refaite numériquement, et les valeurs publiées par Luminet 1979 (maximum vers r = 9,55 GM/c², soit 1,146 × 10⁻⁴). L'équation 15 de Luminet imprime √3/3, qui ne redonne pas ses propres valeurs.

Les deux articles ont été ouverts et lus. Détail dans SOURCES.md.

### Conditions de validité

- Disque mince, stationnaire en moyenne, dans le plan de l'équateur ; gaz sur des orbites circulaires géodésiques.
- Débit de 1 à 30 % environ de la limite d'Eddington, comme aujourd'hui.
- Couple nul à la dernière orbite stable. Les auteurs signalent que des champs magnétiques intenses pourraient changer ce point, surtout tout près du bord.
- Lumière que le disque se renvoie négligée. Les auteurs eux-mêmes jugent cette hypothèse peu raisonnable.
- **Bord interne à 3 r_s.** Le réglage d'AETHER va jusqu'à 9 r_s. Changer la constante d'intégration donne une formule pour un disque tronqué, mais cette extension n'est pas dans l'article : à étiqueter comme approximation, ou à appuyer sur une autre source.

### D'où viennent les 23 %

**Définition.** Rapport des températures maximales, T_max (newtonien) / T_max (relativiste).

**Conditions exactes.** Même masse, même débit d'accrétion Ṁ, bord interne à 3 r_s, couple nul au bord, température effective dans le référentiel du gaz, chaque maximum pris à son propre rayon.

| | Newtonien | Relativiste |
| --- | --- | --- |
| Rayon du maximum | 4,08 r_s | 4,78 r_s |
| Flux maximal, en 3Ṁc⁶/(8πG²M²) | 2,623 × 10⁻⁴ | 1,146 × 10⁻⁴ |

Rapport des flux : 2,289. Puissance un quart : **1,230**. La valeur newtonienne est donc 23 % plus haute ; la relativiste, 19 % plus basse. C'est le même écart.

**Ce chiffre change avec les conditions.**

| Comparaison | Rapport newtonien / relativiste |
| --- | --- |
| Même débit, bord à 3 r_s | 1,23 |
| Même débit, bord à 4, 5, 6 et 9 r_s | 1,08 ; 1,05 ; 1,03 ; 1,01 |
| Même puissance rayonnée, bord à 3 r_s | 1,12 |
| Au même rayon : 3,2 ; 4 ; 10 r_s | 1,72 ; 1,29 ; 1,09 |

Il ne faut donc pas écrire « 23 % » sans ses conditions.

**Valeurs de référence**, calculées trois fois de façon indépendante, dont une par ChatGPT le 22 décembre 2026 : +23,0002 % à même débit et +11,9523 % à même puissance, bord à 3 r_s ; −16,5971 % avec le réglage actuel, bord à 9 r_s ; maximums à 4,0833 et 4,7755 r_s.

### Rendement, débit et profil : une incohérence à lever

Le débit est déduit de la luminosité demandée : Ṁ = λ L_Edd / (η c²), avec η fixé à 5,7 %.

1. **Le profil newtonien ne rayonne pas 5,7 %.** Intégré sur les deux faces, il donne r_s/(4 r_in), soit 8,3 % à 3 r_s : 46 % de puissance en trop.
2. **Le profil relativiste est cohérent.** Son énergie, comptée à l'infini, redonne exactement 1 − √(8/9) = 5,7 % à 3 r_s.
3. **Un η fixe est faux si l'on éloigne le bord.** Il devrait suivre η(r_in) = 1 − (1 − r_s/r_in)/√(1 − 3r_s/(2r_in)).

| Bord interne | η cohérent | Température affichée aujourd'hui, face au calcul relativiste à luminosité demandée égale |
| --- | --- | --- |
| 3 r_s | 5,72 % | +23 % |
| 4 r_s | 5,13 % | +6 % |
| 5 r_s | 4,38 % | −2 % |
| 6 r_s | 3,78 % | −7 % |
| 9 r_s | 2,63 % | −17 % |

L'erreur change donc de signe avec le réglage. **Orientation confirmée : changer ensemble le profil et le rendement.** Changer un seul des deux laisserait une incohérence. La luminosité ainsi définie compte toute l'énergie émise ; la part avalée par le trou noir reste négligée.

### Conséquences sur l'image

Dans le shader, la température affichée est un réglage visuel, et l'éclat suit sa puissance quatrième. Le profil est ramené à 1 à son maximum. Remplacer le profil change donc la **répartition** de la lumière, pas la teinte générale. À température affichée égale, avant exposition et textures :

| Rayon | 3,2 r_s | 3,5 r_s | 4 r_s | 5 r_s | 6 r_s | 10 r_s | 15 r_s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Éclat relativiste / actuel | 0,26 | 0,54 | 0,84 | 1,15 | 1,32 | 1,60 | 1,74 |

On attend un liseré interne plus sombre et plus étroit en lumière, un maximum plus lointain et un disque externe plus clair. Le côté qui s'approche restera dominant. L'exposition et le halo devront peut-être être réglés de nouveau : **c'est l'identité visuelle, donc une décision du fondateur.** Coût de calcul : au moins un logarithme de plus par passage dans le disque, à mesurer.

Changeront aussi : la température maximale et la longueur d'onde affichées dans Expérimenter, la formule du disque, l'Atlas, l'onglet Modèle et la fiche du modèle.

### Tests scientifiques nécessaires

1. Maximum à 9,55 GM/c² et flux de 1,146 × 10⁻⁴ (Luminet 1979). *Existe déjà.*
2. Accord entre la formule et l'intégrale de l'équation 12. *Existe déjà.*
3. Énergie totale à l'infini égale à η(r_in), pour plusieurs bords internes.
4. Retour au profil newtonien loin du trou noir, par une loi de décroissance. *L'ancien critère, « moins de 1 % au-delà d'un certain rayon », ne serait satisfait que très loin : l'écart est encore de 3 % à 100 r_s.*
5. Flux nul au bord interne, positif ensuite, sans valeur invalide en simple précision près du bord.
6. Accord entre le shader et son double TypeScript, sur toute la plage de réglages.
7. Accord entre la valeur affichée, la formule de l'Atlas et le profil dessiné.
8. Taille de l'ombre et trajets de la lumière inchangés.
9. Relecture par un spécialiste, avant toute présentation comme acquis.

### Comparaisons à soumettre au fondateur

Mêmes réglages, même exposition, puis exposition ajustée si nécessaire, à qualité Ultra sur une vraie carte graphique :

**Les huit configurations**, arrêtées le 24 décembre 2026. Les six premières étaient déjà là ; les deux dernières viennent de la revue de la phase B.

| N° | Vue | Distance | Bord interne |
| --- | --- | --- | --- |
| 1 | De face | 23 r_s | 3 r_s |
| 2 | De face | 23 r_s | 6 r_s |
| 3 | De près | 8 r_s | 3 r_s |
| 4 | D'en haut | 30 r_s | 3 r_s |
| 5 | D'en haut | 30 r_s | 6 r_s |
| 6 | Presque par la tranche | Celle de la vue existante | 3 r_s |
| **7** | **De près** | **8 r_s** | **6 r_s** |
| **8** | **Presque par la tranche, même caméra que la 6** | **Idem** | **6 r_s** |

Chaque vue est ainsi montrée avec les deux bords. *Prévision de C.1* : avec un bord à 6 r_s, la répartition de la lumière change de 3 % au plus. Ces quatre vues serviront surtout de témoin.

Pour chaque configuration, à **exposition identique** : avant, après, et la différence amplifiée, avec le facteur d'amplification écrit sur l'image. Une **série complémentaire**, Doppler et décalage coupés, isole l'effet du profil thermique. Les trois traitements de l'éclat n'en font pas partie : ils restent en phase D. L'écart E-17 se ferme quand les tests passent **et** que le fondateur a validé ces images.

---

## Partie 3. Compléments à la phase B

#### Le sort d'un rayon, sans le suivre

> **Réécrit en phase B.1**, après la revue de ChatGPT. La première version cherchait le minimum de W *entre la caméra et l'horizon* et regardait son signe. Quand un rayon part tangentiellement, ce minimum est au départ même et vaut zéro : le signe était celui d'un arrondi. Comme plus haut, c'est un raisonnement interne, contrôlé par le calcul. **Avis favorable de ChatGPT, décembre 2026, dans son domaine physique ; aucune relecture humaine.**

Écrire W′(w) = 2w(A + Bw + Cw²), avec A = a² − λ² − η, B = 3k, C = −2a²η et **k = (λ − a)² + η**.

**1. k n'est jamais négatif.** k = (p_θ/E)² + (λ/sin θ − a sin θ)² : c'est la constante de Carter K, une somme de carrés.

**2. Hors de l'horizon, W a au plus un minimum local, w\*.** Le crochet g(w) = A + Bw + Cw² ne peut passer du négatif au positif qu'une fois pour w > 0 :
- si η ≥ 0, g est concave : une parabole tournée vers le bas ne remonte à travers zéro qu'une fois ;
- si η < 0, g est convexe et sa pente en 0 est B ≥ 0 : elle ne fait que croître ;
- dans les deux cas, si A ≥ 0, elle part déjà positive : aucun minimum.

    w* = −2A / (B + √(B² + 8a²ηA)),   existe si A < 0, si B² + 8a²ηA > 0 et si w* < 1/r₊

Le discriminant doit être **strictement** positif. S'il est nul, g touche zéro sans changer de signe : W a un point d'inflexion à tangente horizontale, pas un minimum, et ne barre rien.

**3. Aux deux bouts, W n'est pas négatif.** W(0) = 1. À l'horizon, W = (r₊² + a² − aλ)²/r₊⁴ : un carré.

**4. Conclusion.** Poser W* = W(w*).

| Cas | Racines de W hors de l'horizon | Sort du rayon, suivi vers le passé |
| --- | --- | --- |
| Pas de w*, ou W* > 0 | Aucune | Il ne fait jamais demi-tour : **son sens de départ décide** |
| W* < 0 | Deux, simples, de part et d'autre de w* | w* est infranchissable : **le côté où l'on se trouve décide**, quel que soit le sens de départ. Dehors, tout vient du ciel. Dedans, tout vient du trou noir |
| W* = 0 | Une, double | En allant vers w*, il s'en approche sans fin : ni capturé, ni échappé. En s'en éloignant : son côté décide |

**Les départs tangentiels n'ont besoin d'aucun cas particulier.** Partir avec w′ = 0, c'est partir *sur* une racine. Si W* < 0, cette racine est d'un côté de w*, et la deuxième ligne répond. Il ne reste d'indécis que le départ tangentiel sur l'orbite critique elle-même : 3 GM/c² à spin nul, où le rayon tourne pour toujours.

*Vérification à spin nul* : w* = 1/3 et W* = 1 − b²/27, nul pour b = √27. Départ tangentiel à r : b² = r³/(r − 2), donc W* < 0 partout sauf à r = 3, et le rayon s'échappe si r > 3, tombe si r < 3.

**Que mesure `margin` ?** |W*|, donc l'écart entre **les constantes** du rayon et celles d'une orbite critique. Ce n'est *pas* W au départ, qui peut être nul loin de tout bord. Et un W* presque nul ne met le rayon au bord de l'ombre que s'il va *vers* w* : c'est le champ `towards`. Sans barrière, `margin` est infini.

**Éviter la soustraction.** Au voisinage de w*, exactement : W(w) = W* + (w − w*)² S(w). À la caméra W = w′², donc W* < 0 revient à |w′| < h, avec h = |w − w*| √S. Le code compare |w′| à h : rien ne s'annule, et un départ tangentiel a w′ = 0 exactement.

**La tolérance, et pourquoi elle n'est pas arbitraire.** Seul doute possible : |w′| et h égaux à l'arrondi près. L'arrondi se propage selon deux pertes de chiffres connues, r² − 2r + a² près de l'horizon (facteur r²/Δ) et l'énergie à l'infini (facteur : l'énergie locale). Une fois ces deux facteurs comptés, le pire de 12 000 rayons, de 1,01 à 100 rayons d'horizon, face à 40 chiffres, est de **2,1 unités** de 2⁻⁵³. La borne est fixée à 16, soit une marge de presque huit. En deçà, la réponse est `undecided`, jamais un sort au hasard. *C'est une borne mesurée et motivée, pas une preuve d'analyse d'erreur.* Premier essai rejeté : 64 unités sans ces facteurs, dépassées jusqu'à 1 200 près de l'horizon.

**Deux conditions implicites, écrites à la demande de la seconde revue.** λ et η sont divisés par l'énergie à l'infini : tout ceci suppose E ≠ 0, et en pratique E > 0. Dans l'ergosphère, un photon peut avoir E ≤ 0. C'est **une branche distincte**, traitée avant ce raisonnement et non par lui : cette lumière ne peut venir du ciel, `photonFrom` la refuse et `shadowEdge` la compte dans l'ombre.

**Une limite reste.** Au bord de l'ombre, à moins de 10⁻¹² près en direction, ce sont λ et η eux-mêmes qui sont arrondis : le verdict est alors celui du rayon arrondi.

#### E-22. Bord de l'ombre imprécis tout contre l'horizon (nouveau)

- **Constat**, seconde revue de ChatGPT, reproduit le 24 décembre 2026 : `shadowEdge` répond 0,785 rad au lieu de 2,6 × 10⁻⁷ pour un observateur à 10⁻¹⁴ rayon d'horizon au-dessus de lui.
- **Domaine** : l'erreur relative dépasse un millième à partir de 3 × 10⁻¹⁰ au-dessus de l'horizon à spin ±0,998, et de 3 × 10⁻¹² à spin nul. Elle grandit ensuite, et **la fonction ne le signale pas**.
- **Causes** : r² − 2r + a² perd ses chiffres près de l'horizon ; puis une réponse « indécidable » est prise pour une position précise du bord.
- **Gravité** : basse. Rien n'utilise cette fonction dans l'application, et la caméra ne descend pas sous 2 r_s. À cette distance et au-delà, 12 600 directions contrôlées, aucune en défaut. **La précision n'est en revanche pas garantie pour tout observateur hors de l'horizon**, et les documents ne le disent plus.
- **Solutions envisagées**, de la plus simple à la plus complète : refuser un observateur trop proche, à une distance écrite ; donner la distance à l'horizon elle-même, et calculer Δ = (r − r₊)(r − r₋) sans soustraction ; rendre un encadrement au lieu d'un point quand le verdict est indécidable ; remplacer la dichotomie par l'équation 48 de Perlick et Tsupko. Proposition : les deux premières.
- **Échéance** : avant la phase D. Non corrigé en C.1, comme demandé. Un test fixe le domaine sûr.

---

## Partie 4. Sources et leur statut

### 8. Sources

Les mêmes mots qu'au registre de l'application, et un test les compare. *Vérifiée* : document ouvert, ce qui est utilisé y a été retrouvé ; cela ne veut pas dire lu en entier. *Partielle* : document ouvert, une partie seulement de ce qui est utilisé a été retrouvée, ou une partie seulement a été lue sans tout contrôler. *Extraits* : des passages du document lus, pas le document ; aucun ici. *Non consultée* : rien du document n'a été lu ; il est connu par ceux, ouverts, qui le citent.

| Référence | Statut | Ce qui y a été lu |
| --- | --- | --- |
| J. M. Bardeen, W. H. Press, S. A. Teukolsky 1972, ApJ 178, 347, [10.1086/151796](https://doi.org/10.1086/151796) | **Vérifiée** | 2.1 à 2.21, 3.1, 3.2, dans le document numérisé |
| D. N. Page, K. S. Thorne 1974, ApJ 191, 499, [10.1086/152990](https://doi.org/10.1086/152990) | **Vérifiée** | Hypothèses (§ II), 7 à 12, 15n, 21 à 34 et les étapes i à vi, note 2 |
| K. S. Thorne 1974, ApJ 191, 507, [10.1086/152991](https://doi.org/10.1086/152991) | **Vérifiée** | Limite 0,998, équations 4 à 9, tableau 1, figures 3 à 5. *DOI déduit de la série, non contrôlé* |
| C. T. Cunningham 1975, ApJ 202, 788, [10.1086/154033](https://doi.org/10.1086/154033) | **Vérifiée** | A5 à A14 |
| V. Perlick, O. Yu. Tsupko 2022, arXiv [2105.07101](https://arxiv.org/abs/2105.07101) | **Vérifiée** | 44 à 58, tableau I. Déjà au registre |
| S. E. Gralla, A. Lupsasca 2020, « Null geodesics of the Kerr exterior », arXiv [1910.12881](https://arxiv.org/abs/1910.12881) v3 | **Vérifiée** | 19, 38, 95, B13, B35 à B59 : programmées et comparées |
| Récit de R. P. Kerr 2007, « Discovering the Kerr and Kerr-Schild metrics », arXiv [0706.1109](https://arxiv.org/abs/0706.1109) | Partielle | Début, jusqu'à la forme de Kerr-Schild (1.27), par l'auteur de la solution |
| J.-P. Luminet 1979, A&A 75, 228 | **Vérifiée** en v0.2.3 | Valeurs du maximum. Coquille √3/3 dans son équation 15 |
| M. A. Abramowicz, P. C. Fragile 2013, arXiv [1104.5499](https://arxiv.org/abs/1104.5499) | **Vérifiée** | § 5.3, conditions au bord interne. Lue en partie seulement |
| O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne 2015, arXiv [1502.03808](https://arxiv.org/abs/1502.03808) | **Vérifiée** | § 1 et 2, annexe A.1 à A.3. Lue en partie seulement |
| C. T. Cunningham, J. M. Bardeen 1973, ApJ 183, 237 | Partielle | Résumé |
| J. Dexter, E. Agol 2009, arXiv [0903.0620](https://arxiv.org/abs/0903.0620) | Partielle | Introduction, § 5 (précision et vitesse) |
| C. Chan, D. Psaltis, F. Özel 2013, GRay, arXiv [1303.5057](https://arxiv.org/abs/1303.5057) | Partielle | Méthode, difficulté au pôle, mesures |
| H.-Y. Pu et al. 2016, Odyssey, arXiv [1601.02063](https://arxiv.org/abs/1601.02063) | Partielle | Méthode, mesures |
| L.-X. Li et al. 2005, KERRBB, arXiv [astro-ph/0411583](https://arxiv.org/abs/astro-ph/0411583) | Partielle | Résumé, § 2 : couple au bord, durcissement |
| E. Agol, J. H. Krolik 1999, arXiv [astro-ph/9908049](https://arxiv.org/abs/astro-ph/9908049) | **Vérifiée** | § 2.1, équations 1 à 9, programmées et comparées en C.1 ; résumé, § 2.2. Lue en partie seulement |
| M. Visser 2007, arXiv [0706.0622](https://arxiv.org/abs/0706.0622) | Partielle | Forme de Kerr-Schild |
| S. E. Gralla, A. Lupsasca 2020, « Lensing by Kerr black holes », arXiv [1910.12873](https://arxiv.org/abs/1910.12873) | Partielle | Résumé, 37 à 43 |
| A. Cárdenas-Avendaño et al. 2022, AART, arXiv [2211.07469](https://arxiv.org/abs/2211.07469) ; A. Riazuelo, arXiv [1511.06025](https://arxiv.org/abs/1511.06025) | Partielle | Résumés, et le rendu des étoiles chez Riazuelo |
| R. P. Kerr 1963, Phys. Rev. Lett. 11, 237 | **Non consultée** | Éditeur inaccessible d'ici. Une copie trouvée en ligne vient d'un hébergeur dont les droits ne sont pas établis : non ouverte. Le récit de l'auteur (2007) a été lu à la place |
| B. Carter 1968, Phys. Rev. 174, 1559, [10.1103/PhysRev.174.1559](https://doi.org/10.1103/PhysRev.174.1559) | **Non consultée** | Même situation : une copie aux droits inconnus, non ouverte. La page de l'auteur à l'Observatoire de Paris renvoie vers un serveur non autorisé ici ; d'après sa description, elle ne porte que deux chapitres de sa thèse, pas cet article. Ses résultats sont pris chez BPT |
| I. D. Novikov, K. S. Thorne 1973, dans *Black Holes (Les Astres Occlus)*, p. 343 | **Non consultée** | Livre épuisé, aucune version légale trouvée (Internet Archive, NASA NTRS, recherche web). Le certificat du site de K. Thorne à Caltech n'est pas valable : non consulté. Le modèle est pris chez Page et Thorne, et chez Abramowicz et Fragile |

Les références bibliographiques des trois documents non consultés ont été relevées dans les listes des articles ouverts.

**Au registre de l'application depuis la phase B** : les sept sources qu'une fiche de modèle utilise, chacune avec son vrai statut. Les autres ne servent qu'à la recherche et restent ici.

---

## Annexe A. Code de l'application, isolé

### `src/modules/singularity/physics/accretion/pageThorne.ts`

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
import { lastStableOrbit, photonOrbit } from '../kerr/orbits';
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

### `src/modules/singularity/physics/accretion/disk.ts`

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
import { C, SIGMA_SB } from '@/core/physics/constants';
import { eddingtonLuminosity } from '../disk';
import { bindingEfficiency } from '../kerr/orbits';
import { gravitationalRadius, type Kelvins, type KilogramsPerSecond, type LengthM, type SolarMasses, type Spin, type Watts, type WattsPerSquareMetre } from '../units';
import { brightestRing, fluxShape, innerEdge } from './pageThorne';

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
import { brightestRing, innerEdge, release, rootGap } from '../physics/accretion/pageThorne';
import { lastStableOrbit } from '../physics/kerr/orbits';
import type { LengthM, Spin } from '../physics/units';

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
  return (scale * xi ** 6 * (1 - xi) * lean(xi, slack) * (left + (place - i) * (right - left))) / (1 - 3 * z * z + 2 * a * z ** 3);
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

### `src/modules/singularity/physics/kerr/orbits.ts`

```ts
/**
 * Circular orbits in the plane of the disk, and the light they send. G = c = M = 1.
 *
 * Bardeen, Press & Teukolsky 1972 write two signs, for direct and retrograde orbits, with a >= 0. Here
 * the gas always turns towards increasing phi and the spin carries the sign: it is the same formula.
 */
import type { LengthM, RateM, Spin } from '../units';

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

### `src/modules/singularity/physics/units.ts`

```ts
/**
 * Units of the rotating black hole, and the only place where they are converted.
 *
 * Every source on the Kerr metric counts lengths in GM/c^2, called M here. AETHER counts and shows
 * them in Schwarzschild radii, r_s = 2 GM/c^2. The factor two between them is the easiest mistake to
 * make, so each quantity has a type of its own: a length in r_s cannot be given where one in M is
 * expected. TypeScript still lets any two numbers be added, and gives back a plain number: that plain
 * number is then refused wherever a unit is required, until it is named again on purpose.
 */
import { C, GM_SUN } from '@/core/physics/constants';

declare const unit: unique symbol;
type Quantity<U extends string> = number & { readonly [unit]: U };

/** Length in GM/c^2. */
export type LengthM = Quantity<'length M'>;
/** Length in Schwarzschild radii. */
export type LengthRs = Quantity<'length r_s'>;
export type Metres = Quantity<'metres'>;
/** Time in GM/c^3. */
export type TimeM = Quantity<'time M'>;
/** Time in r_s / c. */
export type TimeRs = Quantity<'time r_s'>;
export type Seconds = Quantity<'seconds'>;
/** Angular velocity in c^3 / GM. */
export type RateM = Quantity<'rate 1/M'>;
/** Angular velocity in c / r_s. */
export type RateRs = Quantity<'rate 1/r_s'>;
/** Mass in solar masses. */
export type SolarMasses = Quantity<'solar masses'>;
export type KilogramsPerSecond = Quantity<'kilograms per second'>;
export type Watts = Quantity<'watts'>;
export type WattsPerSquareMetre = Quantity<'watts per square metre'>;
/** Effective temperature of the gas. The colour shown on screen is another number, in another place. */
export type Kelvins = Quantity<'kelvins'>;
/** Dimensionless spin J c / (G M^2). Positive when the hole turns the same way as the disk. */
export type Spin = Quantity<'spin'>;

/**
 * Largest spin of the model. Thorne (1974): the light of the disk swallowed by the hole slows its
 * rotation down and holds it near 0.998. A result of a model, not a measurement.
 */
export const MAX_SPIN = 0.998;
/** r_s = 2 GM/c^2, by definition. */
const M_PER_RS = 2;

function finite(value: number, name: string): number {
  if (!Number.isFinite(value)) throw new RangeError(`${name} is not a finite number: ${value}`);
  return value;
}
function notNegative(value: number, name: string): number {
  if (finite(value, name) < 0) throw new RangeError(`${name} is negative: ${value}`);
  return value;
}
function positive(value: number, name: string): number {
  if (finite(value, name) <= 0) throw new RangeError(`${name} is not positive: ${value}`);
  return value;
}

// --- Giving a unit to a number. The value is checked, never changed. ---

export const lengthM = (value: number): LengthM => notNegative(value, 'length') as LengthM;
export const lengthRs = (value: number): LengthRs => notNegative(value, 'length') as LengthRs;
export const metres = (value: number): Metres => notNegative(value, 'length') as Metres;
/** Times and rates may be negative: before, or the other way round. */
export const timeM = (value: number): TimeM => finite(value, 'time') as TimeM;
export const timeRs = (value: number): TimeRs => finite(value, 'time') as TimeRs;
export const rateM = (value: number): RateM => finite(value, 'rate') as RateM;
export const solarMasses = (value: number): SolarMasses => positive(value, 'mass') as SolarMasses;

export function spin(value: number): Spin {
  if (Math.abs(finite(value, 'spin')) > MAX_SPIN) throw new RangeError(`spin beyond ${MAX_SPIN}: ${value}`);
  return value as Spin;
}

// --- GM/c^2 and r_s. Doubling is exact in floating point: going back and forth changes nothing. ---

export const rsToM = (value: LengthRs): LengthM => (value * M_PER_RS) as LengthM;
export const mToRs = (value: LengthM): LengthRs => (value / M_PER_RS) as LengthRs;
export const timeRsToM = (value: TimeRs): TimeM => (value * M_PER_RS) as TimeM;
export const timeMToRs = (value: TimeM): TimeRs => (value / M_PER_RS) as TimeRs;
/** A rate is one over a time: the factor goes the other way. */
export const rateMToRs = (value: RateM): RateRs => (value * M_PER_RS) as RateRs;
export const rateRsToM = (value: RateRs): RateM => (value / M_PER_RS) as RateM;

// --- SI. GM is known far better than G and M: G is not used. ---

/** GM/c^2 in metres: 1476.6 m for one solar mass. */
export const gravitationalRadius = (mass: SolarMasses): Metres => ((GM_SUN * mass) / C ** 2) as Metres;
export const mToMetres = (value: LengthM, mass: SolarMasses): Metres => (value * gravitationalRadius(mass)) as Metres;
export const metresToM = (value: Metres, mass: SolarMasses): LengthM => (value / gravitationalRadius(mass)) as LengthM;
/** GM/c^3 in seconds: 4.93 microseconds for one solar mass. */
export const gravitationalTime = (mass: SolarMasses): Seconds => ((GM_SUN * mass) / C ** 3) as Seconds;
export const timeMToSeconds = (value: TimeM, mass: SolarMasses): Seconds => (value * gravitationalTime(mass)) as Seconds;
```

### `src/modules/singularity/physics/disk.ts`

```ts
/**
 * Geometrically thin, optically thick accretion disk: Shakura & Sunyaev (1973) temperature
 * profile with zero torque at the inner edge.
 */
import { C, GM_SUN, M_PROTON, SIGMA_SB, SIGMA_T, WIEN_B } from '@/core/physics/constants';
import { ISCO_EFFICIENCY, schwarzschildRadius } from './schwarzschild';

/** Radius of the temperature maximum, in units of the inner radius. */
export const PEAK_RADIUS = 49 / 36;

const shape = (x: number): number => x ** -0.75 * (1 - Math.sqrt(1 / x)) ** 0.25;
/** Maximum of the unnormalised profile, about 0.488. */
export const PEAK_SHAPE = shape(PEAK_RADIUS);

/** T(r) / T_max, with r and rIn in the same unit. */
export const temperatureProfile = (r: number, rIn: number): number =>
  r <= rIn ? 0 : shape(r / rIn) / PEAK_SHAPE;

/** Eddington luminosity in watts for ionised hydrogen. */
export const eddingtonLuminosity = (mass: number): number =>
  (4 * Math.PI * GM_SUN * mass * M_PROTON * C) / SIGMA_T;

/**
 * Maximum effective temperature of the disk in kelvin.
 * @param mass solar masses
 * @param eddingtonRatio luminosity over Eddington luminosity
 * @param rIn inner radius in units of r_s
 */
export function diskPeakTemperature(mass: number, eddingtonRatio: number, rIn: number): number {
  const mdot = (eddingtonRatio * eddingtonLuminosity(mass)) / (ISCO_EFFICIENCY * C ** 2);
  const r = rIn * schwarzschildRadius(mass);
  return PEAK_SHAPE * ((3 * GM_SUN * mass * mdot) / (8 * Math.PI * SIGMA_SB * r ** 3)) ** 0.25;
}

export type SpectralBand = 'infrared' | 'visible' | 'ultraviolet' | 'xray';

/** Band holding the peak of B_lambda (Wien). */
export function peakBand(T: number): { wavelength: number; band: SpectralBand } {
  const wavelength = WIEN_B / T;
  const nm = wavelength * 1e9;
  const band = nm < 10 ? 'xray' : nm < 380 ? 'ultraviolet' : nm < 780 ? 'visible' : 'infrared';
  return { wavelength, band };
}

/** Range of Eddington ratios where the thin-disk model is usually considered applicable. */
export const THIN_DISK_RANGE = [0.01, 0.3] as const;
```

---

## Annexe B. Références indépendantes

### `research/kerr/c/gold.py`

```python
"""Reference values of the relativistic thin disk, made without any code or formula of the application.

Everything starts from the metric. The orbits come from its derivatives (Omega solves g_tt' + 2 Omega g_tp' + Omega^2
g_pp' = 0), E and L from the four-velocity; nothing is taken from Bardeen, Press & Teukolsky nor from equation 15n.

route 1   Page & Thorne 1974, equation 12, integrated in 30 digits with numerical derivatives (mpmath)
route 2   the two conservation laws themselves, equations 32a and 33, stepped outwards as a differential equation
          from a torque of zero at the inner edge (order 8, double precision); equation 32b is then a check

Units G = c = M = Mdot = 1. Writes tests/unit/fixtures/accretion-gold.json (frozen) and results/gold.json.
"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import mpmath as mp
import numpy as np
from scipy.integrate import solve_ivp

mp.mp.dps = 34
SPINS = (-0.998, -0.9, -0.5, -1e-3, -1e-6, 0.0, 1e-6, 1e-3, 0.5, 0.9, 0.998)
STEPS = (1e-8, 1e-5, 1e-3, 1e-2, 0.1, 0.5, 1.0, 3.0, 10.0, 100.0, 1e3, 1e5)


def orbit(r, a):
    """Omega, E, L from the metric in the plane."""
    gtt, gtp, gpp = lambda q: -(1 - 2 / q), lambda q: -2 * a / q, lambda q: q * q + a * a + 2 * a * a / q
    dtt, dtp, dpp = -2 / r**2, 2 * a / r**2, 2 * r - 2 * a * a / r**2
    om = (-dtp + mp.sqrt(dtp**2 - dtt * dpp)) / dpp
    ut = 1 / mp.sqrt(-(gtt(r) + 2 * om * gtp(r) + om**2 * gpp(r)))
    return om, -ut * (gtt(r) + om * gtp(r)), ut * (gtp(r) + om * gpp(r))


def last_stable(a):
    """Where the energy is least: dE/dr = 0."""
    light = 2 * (1 + mp.cos(mp.mpf(2) / 3 * mp.acos(-a)))  # no circular orbit below: only a bracket
    with mp.workdps(50):  # plain halving: slow, and never lost
        lo, hi = light * mp.mpf('1.02'), mp.mpf('9.5')
        for _ in range(115):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if mp.diff(lambda q: orbit(q, a)[1], mid) < 0 else (lo, mid)
        return (lo + hi) / 2


def job(args):
    a, name, last = args
    A = mp.mpf(a)
    inner = last if name == 'last' else mp.mpf(float(last) * name) if name < 3 else mp.mpf(name)
    if inner < last:
        return None
    rows, total, before = [], mp.mpf(0), inner
    inside = lambda r: (orbit(r, A)[1] - orbit(r, A)[0] * orbit(r, A)[2]) * mp.diff(lambda q: orbit(q, A)[2], r)
    for k in STEPS:
        r = inner * (1 + mp.mpf(k))
        r = mp.mpf(float(r))  # the very number the application will be given
        # In s, r = before + (r - before) s^2: harmless next to the edge.
        span = [before, r] if r / before < 4 else [before * (r / before) ** (mp.mpf(i) / 6) for i in range(7)]
        total += mp.quad(inside, span)
        before = r
        om, E, L = orbit(r, A)
        f = -mp.diff(lambda q: orbit(q, A)[0], r) / (E - om * L) ** 2 * total
        rows.append([float(r), float(f / (4 * mp.pi * r))])
    # Route 2, in double precision.
    fa = float(a)

    def orb(r):
        dtt, dtp, dpp = -2 / r**2, 2 * fa / r**2, 2 * r - 2 * fa * fa / r**2
        om = (-dtp + np.sqrt(dtp**2 - dtt * dpp)) / dpp
        gtt, gtp, gpp = -(1 - 2 / r), -2 * fa / r, r * r + fa * fa + 2 * fa * fa / r
        ut = 1 / np.sqrt(-(gtt + 2 * om * gtp + om**2 * gpp))
        return om, -ut * (gtt + om * gtp), ut * (gtp + om * gpp)

    def slope(i, r, h=2e-3):
        h *= r
        g = lambda q: orb(q)[i]
        return (45 * (g(r + h) - g(r - h)) - 9 * (g(r + 2 * h) - g(r - 2 * h)) + g(r + 3 * h) - g(r - 3 * h)) / (60 * h)

    def law(s, y):  # s = ln r; y = L - w and E - Omega w
        r = np.exp(s)
        om, E, L = orb(r)
        w = L - y[0]
        f = -slope(0, r) * w / (E - om * L)
        return [r * f * L, r * f * E]

    ri = float(inner)
    om, E, L = orb(ri)
    radii = [r for r, _ in rows if r / ri > 1.05 and r / ri < 2000]
    done = solve_ivp(law, [np.log(ri), np.log(radii[-1]) + 1e-12], [L, E], method='DOP853', rtol=1e-12, atol=1e-13, t_eval=np.log(radii))
    second, closure = [], 0
    for r, y0, y1 in zip(radii, *done.y):
        om, E, L = orb(r)
        w = L - y0
        second.append([r, float(-slope(0, r) * w / (E - om * L) / (4 * np.pi * r))])
        closure = max(closure, abs((E - om * w) - y1))
    return dict(spin=a, inner=float(inner), lastStable=float(last), atLastStable=name == 'last', efficiency=float(1 - orbit(inner, A)[1]), flux=rows, second=second, energyClosure=closure)


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool:
        lasts = dict(zip(SPINS, pool.map(last_stable, map(mp.mpf, SPINS))))
    jobs = [(a, k, lasts[a]) for a in SPINS for k in ('last', 1.000001, 1.001, 1.5, 6.0, 12.0, 18.0)]
    with ProcessPoolExecutor(4) as pool:
        out = [q for q in pool.map(job, jobs, chunksize=1) if q]
    gaps = [abs(f2 / dict(map(tuple, q['flux']))[r] - 1) for q in out for r, f2 in q['second']]
    closure = max(q['energyClosure'] for q in out)
    text = lambda some: '{"disks": [\n' + ',\n'.join(json.dumps(q) for q in some) + '\n]}\n'
    here = Path(__file__).resolve().parent
    (here.parents[2] / 'tests/unit/fixtures/accretion-gold.json').write_text(text([{k: v for k, v in q.items() if k not in ('second', 'energyClosure')} for q in out]))
    report = dict(disks=len(out), values=sum(len(q['flux']) for q in out), compared=len(gaps), routes_median=float(np.median(gaps)), routes_p99=float(np.percentile(gaps, 99)), routes_worst=float(np.max(gaps)), energy_law_worst=closure)
    (here / 'results/gold.json').write_text(json.dumps(report, indent=1))
    print(json.dumps(report))
```

### `research/kerr/c/checks.py`

```python
"""What the model says, against what was published, and the physics of a truncated edge. Nothing from the application.

Closed forms in 30 digits. Writes results/checks.json. Units G = c = M = Mdot = 1.
"""
import json
from pathlib import Path

import mpmath as mp
import sympy as sp

mp.mp.dps = 30
out = {}

# --- The algebra, by formal calculation ---
x, a, q, dl = sp.symbols('x a q dl', positive=True)
root = sp.sqrt(x**3 - 3 * x + 2 * a)
E = (x**3 - 2 * x + a) / (x ** sp.Rational(3, 2) * root)
L = (x**4 - 2 * a * x + a**2) / (x ** sp.Rational(3, 2) * root)
Om = 1 / (x**3 + a)
D = x**3 - 3 * x + 2 * a
N = x**4 - 6 * x**2 + 8 * a * x - 3 * a**2
same = lambda p: sp.simplify(p) == 0
numeric = lambda p: max(abs(complex(p.subs({x: v, a: w}).evalf(30))) for v, w in ((sp.Rational(27, 10), sp.Rational(3, 10)), (sp.Rational(39, 10), sp.Rational(9, 10)), (sp.Rational(11, 2), sp.Rational(1, 20)))) < 1e-25
out['algebra'] = {
    "E' = Omega L'": numeric(sp.diff(E, x) - Om * sp.diff(L, x)),
    "(E - Omega L) L_x = N / (x D)": numeric((E - Om * L) * sp.diff(L, x) - N / (x * D)),
    'N = x D - 3 (x - a)^2': same(sp.expand(N - x * D + 3 * (x - a) ** 2)),
    "-Omega_r / (E - Omega L)^2 / (4 pi r) = 3 / (8 pi x^4 D)": numeric(-sp.diff(Om, x) / (2 * x) / (E - Om * L) ** 2 / (4 * sp.pi * x**2) - 3 / (8 * sp.pi * x**4 * D)),
    'N = (x - q)(x^3 + q x^2 + (q^2 - 6) x + q^3 - 6 q + 8 a) when N(q) = 0': same(sp.expand(N - (x - q) * (x**3 + q * x**2 + (q**2 - 6) * x + q**3 - 6 * q + 8 * a) - N.subs(x, q))),
    "N'(q) = 4 D(q)": same(sp.expand(sp.diff(N, x) - 4 * D)),
}
u, v = sp.symbols('u v')
out['algebra']['3 - Z1 = (p + q)(p - q)^2 when p^3 + q^3 = 2'] = same(sp.expand((u**3 + v**3) - u * v * (u + v) - (u + v) * (u - v) ** 2))


def orbit(r, s):
    y = mp.sqrt(r)
    d = mp.sqrt(y**3 - 3 * y + 2 * s)
    return 1 / (y**3 + s), (y**3 - 2 * y + s) / (y ** mp.mpf(1.5) * d), (y**4 - 2 * s * y + s * s) / (y ** mp.mpf(1.5) * d)


def isco(s):
    s = mp.mpf(s)
    if s == 0:
        return mp.mpf(6)
    c, d = mp.cbrt(1 + s), mp.cbrt(1 - s)
    z1 = 1 + c * d * (c + d)
    z2 = mp.sqrt(3 * s * s + z1 * z1)
    return 3 + z2 - mp.sign(s) * mp.sqrt((3 - z1) * (3 + z1 + 2 * z2))


def released(r, inner, s):
    f = lambda y: (y**4 - 6 * y * y + 8 * s * y - 3 * s * s) / (y * (y**3 - 3 * y + 2 * s))
    lo, hi = mp.sqrt(inner), mp.sqrt(r)
    return mp.quad(f, [lo * (hi / lo) ** (mp.mpf(i) / 6) for i in range(7)])


def flux(r, inner, s, torque=0):
    """`torque` is Omega w at the edge: the extra efficiency Delta epsilon of Agol & Krolik."""
    y, y0 = mp.sqrt(r), mp.sqrt(inner)
    om, e, l = orbit(inner, s)
    return 3 / (8 * mp.pi * y**4 * (y**3 - 3 * y + 2 * s)) * (released(r, inner, s) + torque / om * (e - om * l))


def top(f, inner):
    g = (mp.sqrt(5) - 1) / 2
    lo, hi = mp.mpf(0), mp.log(3)
    for _ in range(50):
        p, q_ = hi - g * (hi - lo), lo + g * (hi - lo)
        lo, hi = (lo, q_) if f(inner * mp.exp(p)) > f(inner * mp.exp(q_)) else (p, hi)
    r = inner * mp.exp((lo + hi) / 2)
    return r, f(r)


def share(inner, s, lo, hi, torque=0):
    g = lambda z: 4 * mp.pi * (inner / z**2) * flux(inner / z**2, inner, s, torque) * orbit(inner / z**2, s)[1] * 2 * inner / z**3
    return mp.quad(g, [mp.sqrt(inner / hi) if hi else mp.mpf(10) ** -12, mp.mpf('0.3'), mp.sqrt(inner / lo)] if not hi or mp.sqrt(inner / hi) < 0.3 else [mp.sqrt(inner / hi), mp.sqrt(inner / lo)])


mp.mp.dps = 18
f = float
r0, f0 = top(lambda r: flux(r, 6, 0), mp.mpf(6))
s = mp.mpf('0.9982')
i1 = isco(s)
r1, f1 = top(lambda r: flux(r, i1, s), i1)
newton = lambda r: 3 / (8 * mp.pi * r**3)
out['published'] = [
    dict(what='Place of the greatest flux, no rotation, GM/c^2', source='Luminet 1979', published=9.55, here=f(r0)),
    dict(what='Greatest flux, no rotation, in 3 Mdot c^6 / (8 pi G^2 M^2)', source='Luminet 1979', published=1.146e-4, here=f(f0 * 8 * mp.pi / 3)),
    dict(what='Greatest flux, no rotation, in Mdot / M^2', source='Thorne 1974, fig. 4', published=1.37e-5, here=f(f0)),
    dict(what='Greatest flux, a = 0.9982, in Mdot / M^2', source='Thorne 1974, fig. 3', published=0.00498, here=f(f1)),
    dict(what='Greatest flux over 3 Mdot M / (8 pi r^3) there, no rotation', source='Thorne 1974, eq. 9', published=0.10, here=f(f0 / newton(r0))),
    dict(what='The same, a = 0.9982', source='Thorne 1974, eq. 9', published=0.16, here=f(f1 / newton(r1))),
    dict(what='Share of the energy sent from inside the ergosphere, a = 0.9982', source='Thorne 1974, p. 512', published=0.14, here=f(share(i1, s, i1, 2) / (1 - orbit(i1, s)[1]))),
    dict(what='1 - E at the last stable orbit, a = 0', source='Thorne 1974, table 1', published=0.0572, here=f(1 - orbit(mp.mpf(6), 0)[1])),
    dict(what='The same, a = 0.9978', source='Thorne 1974, table 1', published=0.318, here=f(1 - orbit(isco('0.9978'), mp.mpf('0.9978'))[1])),
    dict(what='The same, a = 0.9982', source='Thorne 1974, table 1', published=0.324, here=f(1 - orbit(i1, s)[1])),
    dict(what='The same, a = 1 (limit; outside the model)', source='BPT 1972, 2.23 ; Thorne 1974', published=0.423, here=f(1 - 1 / mp.sqrt(3))),
]
# Far away the disk radiates three times what gravity gives locally (Thorne 1974, fig. 5).
r = mp.mpf(10) ** 6
out['published'].append(dict(what='Energy radiated over binding energy released, at 10^6 GM/c^2, no rotation', source='Thorne 1974, fig. 5', published=3, here=f(4 * mp.pi * r * flux(r, mp.mpf(6), 0) * orbit(r, 0)[1] / mp.diff(lambda q_: orbit(q_, 0)[1], r, h=mp.mpf(1)))))

# --- How the relativistic flux joins the Newtonian one: F / F_newton = 1 - K / sqrt(r) + ... ---
K = lambda inner, s: mp.quad(lambda y: 3 * (y - s) ** 2 / (y * (y**3 - 3 * y + 2 * s)), [mp.sqrt(inner), 4 * mp.sqrt(inner), 60 * mp.sqrt(inner), mp.inf])
ratio = lambda r, inner, s: flux(r, inner, s) / (newton(r) * (1 - mp.sqrt(inner / r)))
out['decay'] = [dict(spin=f(s_), inner=f(i_), K=f(K(i_, s_)), rows=[dict(r=f(r_), temperature_gap=f(ratio(r_, i_, s_) ** mp.mpf(-0.25) - 1), law=f(K(i_, s_) / (4 * mp.sqrt(r_)))) for r_ in map(mp.mpf, (60, 200, 2000, 2e4, 2e6))]) for s_, i_ in ((mp.mpf(0), mp.mpf(6)), (mp.mpf(0), mp.mpf(12)), (mp.mpf('0.998'), isco('0.998')), (mp.mpf('-0.998'), isco('-0.998')))]
out['decay_no_rotation_K'] = f(mp.sqrt(3) / 2 * mp.log((mp.sqrt(6) + mp.sqrt(3)) / (mp.sqrt(6) - mp.sqrt(3))))

# --- The truncated edge ---
rows = []
for s_, i_ in ((0, 12), (0, 18), (0.5, 12), (0.9, 6), (0.998, 6), (0.998, 12), (-0.9, 12)):
    s_, i_ = mp.mpf(s_), mp.mpf(i_)
    last = isco(s_)
    om, e, l = orbit(i_, s_)
    # Torque that a disk going on to the last stable orbit exerts at r_in: its profile outside is then that of the whole disk.
    going_on = om * flux(i_, last, s_) * 4 * mp.pi * i_ * (e - om * l) / (-mp.diff(lambda q_: orbit(q_, s_)[0], i_))
    r_t, f_t = top(lambda r_: flux(r_, i_, s_), i_)
    rows.append(dict(spin=f(s_), inner=f(i_), eta=f(1 - e), eta_from_flux=f(share(i_, s_, i_, None)), eta_last=f(1 - orbit(last, s_)[1]),
                     extra_if_torque=f(going_on), torque_profile_equals_whole_disk=f(abs(flux(2 * i_, i_, s_, going_on) / flux(2 * i_, last, s_) - 1)),
                     peak=f(r_t), temperature_at_peak_whole_over_truncated=f((flux(r_t, last, s_) / f_t) ** mp.mpf(0.25)), temperature_far=f((flux(10 * i_, last, s_) / flux(10 * i_, i_, s_)) ** mp.mpf(0.25))))
out['truncated'] = rows
# The torque term against Agol & Krolik 2000, equation 8.
gaps = []
for s_ in (0, 0.5, 0.9, 0.998):
    s_ = mp.mpf(s_)
    last = isco(s_)
    C = lambda r_: 1 - 3 / r_ + 2 * s_ / r_ ** mp.mpf(1.5)
    for k in (1.1, 2, 10):
        r_ = last * mp.mpf(k)
        gaps.append(abs((flux(r_, last, s_, mp.mpf('0.1')) - flux(r_, last, s_)) / (3 / (8 * mp.pi * r_**3) * last ** mp.mpf(1.5) * mp.sqrt(C(last)) * mp.mpf('0.1') / (C(r_) * mp.sqrt(r_))) - 1))
out['torque_term_against_agol_krolik'] = f(max(gaps))
# Inside the last stable orbit the same formula gives a negative flux: refused.
out['too_near'] = [dict(spin=s_, inner=k * f(isco(s_)), flux_just_outside=f(flux(isco(s_) * mp.mpf(k) * mp.mpf('1.01'), isco(s_) * mp.mpf(k), mp.mpf(s_)))) for s_ in (0, 0.9) for k in (0.9, 0.99)]
Path(__file__).with_name('results').joinpath('checks.json').write_text(json.dumps(out, indent=1))
print(json.dumps(out, indent=1))
```

### `research/kerr/c/light.mjs`

```js
/**
 * Where the light of the disk goes: swallowed by the hole, back on the disk, or away. Every ray is followed with
 * rays.ts. A photon sent by the gas with (E, p_r, p_theta, p_phi) has the path, mirrored in phi, of one received
 * with (E, -p_r, -p_theta, p_phi): the metric does not change under (t, phi) -> (-t, -phi).
 *
 * Energies at infinity, each ring weighted by its flux. Two laws of emission: even in every direction, and
 * 1 + 2 cos (Thorne 1974, 5a and 5b). "swallowed" is counted as Thorne does, the disk being transparent.
 * Writes results/light.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/modules/singularity/physics/${path}.ts`);
const [{ fluxShape, brightestRing }, { lastStableOrbit, orbitalEnergy, orbitalRate, bindingEfficiency }, { metricFunctions }, { photonFrom, energyFarAway }, { trace }] = await Promise.all(['accretion/pageThorne', 'kerr/orbits', 'kerr/metric', 'kerr/observer', 'kerr/rays'].map(load));
await server.close();

const GAUSS = [[0.0765265211334973, 0.152753387130726], [0.227785851141645, 0.149172986472604], [0.37370608871542, 0.142096109318382], [0.510867001950827, 0.131688638449177], [0.636053680726515, 0.118194531961518], [0.746331906460151, 0.10193011981724], [0.839116971822219, 0.0832767415767048], [0.912234428251326, 0.0626720483341091], [0.963971927277914, 0.0406014298003869], [0.993128599185095, 0.0176140071391521]].flatMap(([x, w]) => [[(1 - x) / 2, w / 2], [(1 + x) / 2, w / 2]]);
const [UP, AROUND] = [44, 88];

function ring(r, inner, a) {
  const { sigma, delta, bigA, omega } = metricFunctions(r, 0, a);
  const beta = ((orbitalRate(r, a) - omega) * bigA) / (sigma * Math.sqrt(delta));
  const gas = { r, cosTheta: 0, sinTheta: 1, phi: 0, frame: 'zamo', spin: a, beta };
  const sums = { even: { all: 0, swallowed: 0, back: 0, first: 0, away: 0 }, limb: { all: 0, swallowed: 0, back: 0, first: 0, away: 0 } };
  for (let i = 0; i < UP; i++) for (let j = 0; j < AROUND; j++) {
    const mu = Math.sqrt((i + 0.5) / UP); // cos to the normal, drawn as the energy of an even emitter
    const angle = ((j + 0.5) / AROUND) * 2 * Math.PI;
    const look = { up: mu, forward: Math.sqrt(1 - mu * mu) * Math.cos(angle), right: Math.sqrt(1 - mu * mu) * Math.sin(angle) };
    const energy = energyFarAway(gas, look);
    let [falls, back] = [true, false];
    if (energy > 0) {
      const t = trace(photonFrom(gas, look), a, { step: 0.1, maxSteps: 3000 });
      if (t.fate === 'unresolved') throw new Error('unresolved');
      falls = t.fate === 'captured';
      back = t.crossings.length > 0 && t.crossings.some((c) => c.r >= inner);
    }
    for (const [law, w] of [['even', 1], ['limb', 1 + 2 * mu]]) {
      const s = sums[law];
      s.all += w * energy;
      if (falls) s.swallowed += w * energy;
      if (back) s.back += w * energy;
      else if (falls) s.first += w * energy;
      else s.away += w * energy;
    }
  }
  return sums;
}
const out = [];
for (const [a, k] of [[-0.998, 1], [-0.5, 1], [0, 1], [0.5, 1], [0.9, 1], [0.9978, 1], [0.998, 1], [0.9982, 1], [0, 2], [0.998, 3]]) {
  const inner = lastStableOrbit(a) * k;
  const total = { even: { all: 0, swallowed: 0, back: 0, first: 0, away: 0 }, limb: { all: 0, swallowed: 0, back: 0, first: 0, away: 0 } };
  let power = 0;
  for (const [s, w] of GAUSS) { // r = r_in / s^2 maps the whole disk to 0 < s < 1
    const r = inner / (s * s);
    const share = 4 * Math.PI * r * fluxShape(r, inner, a) * orbitalEnergy(r, a) * ((2 * inner) / s ** 3) * w;
    power += share;
    const here = ring(r, inner, a);
    for (const law of ['even', 'limb']) for (const key of Object.keys(total[law])) total[law][key] += (share * here[law][key]) / here[law].all;
  }
  const row = { spin: a, inner, binding: bindingEfficiency(inner, a), fromFlux: power };
  for (const law of ['even', 'limb']) row[law] = { afterCapture: power - total[law].swallowed, swallowed: total[law].swallowed / power, backOnDisk: total[law].back / power, swallowedAtOnce: total[law].first / power, awayAtOnce: total[law].away / power };
  // The ring that shines most, alone: the figure of 30 % given by Thorne is for the inner regions.
  const bright = ring(brightestRing(inner, a).r, inner, a).even;
  row.brightestRing = { r: brightestRing(inner, a).r, backOnDisk: bright.back / bright.all, swallowedAtOnce: bright.first / bright.all };
  out.push(row);
  console.log(a, k, inner.toFixed(3), 'liaison', row.binding.toFixed(5), 'flux', power.toFixed(5), '| égal', Object.values(row.even).map((x) => x.toFixed(4)).join(' '), '| limbe', Object.values(row.limb).map((x) => x.toFixed(4)).join(' '), '| anneau', row.brightestRing.backOnDisk.toFixed(3));
}
writeFileSync(new URL('results/light.json', import.meta.url), JSON.stringify({ raysPerRing: UP * AROUND, rings: GAUSS.length, thorne1974: { 0: [0.0572, 0.057], 0.9978: [0.318, 0.302], 0.9982: [0.324, 0.308] }, rows: out }, null, 1));
```

### `research/kerr/c/tables.mjs`

```js
/**
 * How to hand the profile of the disk to a shader. Seven ways, same number of values, linear interpolation between
 * values rounded to single precision; the rest in double precision, to see the table and nothing else.
 * Criterion, fixed before measuring: relative error of the flux under 1e-3 everywhere, edge included.
 * Writes results/tables.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/modules/singularity/physics/${path}.ts`);
const [{ fluxShape, release, brightestRing }, { lastStableOrbit }] = await Promise.all(['accretion/pageThorne', 'kerr/orbits'].map(load));
await server.close();

const FAR = 60; // GM/c^2: beyond the widest disk of the application, 28 r_s
const cases = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].flatMap((a) => {
  const last = lastStableOrbit(a);
  return [...new Set([last, last * 1.0001, last * 1.001, last * 1.01, last * 1.05, last * 1.2, 6, 12, 18])].filter((r) => r >= last).map((inner) => ({ a, inner, last, top: brightestRing(inner, a).shape }));
});
const NEWTON = 3 / (8 * Math.PI);
/** `put`: position of a value to radius; `find`: the reverse; `store` and `read`: what is written, and flux / maximum from it. */
const temperature = { store: (c, r) => (fluxShape(r, c.inner, c.a) / c.top) ** 0.25, read: (c, r, v) => v ** 4 };
const xi = { put: (c, s) => c.inner / Math.max(s, 1e-9) ** 2, find: (c, r) => Math.sqrt(c.inner / r) };
const lean = (c, x) => (1 + x) / 2 - Math.sqrt(c.last / c.inner) * x;
const roomOf = (c, x) => { const z = x / Math.sqrt(c.inner); return 1 - 3 * z * z + 2 * c.a * z ** 3; };
const ratio = (c, r) => { const { mean, room } = release(r, c.inner, c.a); return (mean * r ** 1.5) / room; };
const outer = (c, x) => (NEWTON / c.top) * (x ** 6 * (1 - x)) / c.inner ** 3;
const WAYS = {
  'temperature, even in r': { put: (c, s) => c.inner + s * (FAR - c.inner), find: (c, r) => (r - c.inner) / (FAR - c.inner), ...temperature },
  'temperature, even in log r': { put: (c, s) => c.inner * (FAR / c.inner) ** s, find: (c, r) => Math.log(r / c.inner) / Math.log(FAR / c.inner), ...temperature },
  'temperature, crowded at the edge': { put: (c, s) => c.inner + s * s * (FAR - c.inner), find: (c, r) => Math.sqrt((r - c.inner) / (FAR - c.inner)), ...temperature },
  'temperature, even in xi': { ...xi, ...temperature },
  'ratio to Newton, even in xi': { ...xi, store: ratio, read: (c, r, v) => { const x = xi.find(c, r); return outer(c, x) * v; } },
  'ratio less its zero, even in xi': { ...xi, store: (c, r) => { const x = xi.find(c, r); return ratio(c, Math.max(r, c.inner * (1 + 1e-9))) / (r === c.inner ? lean(c, 1 - 5e-10) : lean(c, x)); }, read: (c, r, v) => { const x = xi.find(c, r); return outer(c, x) * v * lean(c, x); } },
  'smooth part only, even in xi': { ...xi, store: (c, r) => { const x = xi.find(c, r); const at = Math.max(r, c.inner * (1 + 1e-9)); return release(at, c.inner, c.a).mean / lean(c, r === c.inner ? 1 - 5e-10 : x); }, read: (c, r, v) => { const x = xi.find(c, r); return (outer(c, x) * v * lean(c, x)) / roomOf(c, x); } },
};
const radii = (c) => [...Array.from({ length: 400 }, (_, i) => c.inner * (1 + 10 ** (-6 + (i * 6) / 400))), ...Array.from({ length: 1600 }, (_, i) => c.inner + ((i + 0.5) / 1600) * (FAR - c.inner))].filter((r) => r > c.inner && r < FAR);
const out = [];
for (const [name, way] of Object.entries(WAYS)) for (const n of [32, 64, 128, 256, 512]) {
  let [worst, worstT, where] = [0, 0, null];
  const all = [];
  for (const c of cases) {
    const values = Float32Array.from({ length: n }, (_, i) => way.store(c, way.put(c, i / (n - 1))));
    for (const r of radii(c)) {
      const s = way.find(c, r) * (n - 1);
      const i = Math.min(n - 2, Math.floor(s));
      const got = way.read(c, r, values[i] + (s - i) * (values[i + 1] - values[i]));
      const exact = fluxShape(r, c.inner, c.a) / c.top;
      const e = Math.abs(got / exact - 1);
      all.push(e);
      worstT = Math.max(worstT, Math.abs(got ** 0.25 - exact ** 0.25));
      if (e > worst) [worst, where] = [e, { spin: c.a, inner: c.inner, overEdge: r / c.inner - 1 }];
    }
  }
  all.sort((x, y) => x - y);
  const at = (p) => all[Math.min(all.length - 1, Math.floor(p * all.length))];
  out.push({ way: name, values: n, samples: all.length, flux: { median: at(0.5), p99: at(0.99), max: worst }, temperatureMax: worstT, where });
}
writeFileSync(new URL('results/tables.json', import.meta.url), JSON.stringify({ criterion: 1e-3, cases: cases.length, far: FAR, ways: out }, null, 1));
console.table(out.map((o) => ({ way: o.way, n: o.values, 'flux p50': o.flux.median.toExponential(1), 'flux p99': o.flux.p99.toExponential(1), 'flux max': o.flux.max.toExponential(1), 'T max': o.temperatureMax.toExponential(1), a: o.where?.spin, inner: o.where?.inner.toFixed(2), edge: o.where?.overEdge.toExponential(1) })));
```

### `research/kerr/c/compare.mjs`

```js
/**
 * The TypeScript against gold.py, in double precision; then the closed form and the table in single precision, in a
 * real shader (software rendering). Writes results/compare.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/modules/singularity/${path}.ts`);
const [{ fluxShape, brightestRing }, { lastStableOrbit, bindingEfficiency }, { diskTable, readTable }] = await Promise.all(['physics/accretion/pageThorne', 'physics/kerr/orbits', 'rendering/diskTable'].map(load));
await server.close();
const { disks } = JSON.parse(readFileSync(new URL('tests/unit/fixtures/accretion-gold.json', root), 'utf8'));
const spread = (list) => { const v = list.filter(Number.isFinite).sort((a, b) => a - b); const at = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))]; return { n: v.length, notFinite: list.length - v.length, median: at(0.5), p95: at(0.95), p99: at(0.99), max: v.at(-1) }; };

const roots = (a) => { const t = Math.acos(a); return [2 * Math.cos((t - Math.PI) / 3), 2 * Math.cos((t + Math.PI) / 3), -2 * Math.cos(t / 3)]; };
function closed(r, inner, a) {
  const [x, x0, R] = [Math.sqrt(r), Math.sqrt(inner), roots(a)];
  let w = x - x0 - 1.5 * a * Math.log(x / x0);
  R.forEach((p, i) => { const [q, s] = R.filter((_, k) => k !== i); if (Math.abs(p) > 1e-12) w -= ((3 * (p - a) ** 2) / (p * (p - q) * (p - s))) * Math.log((x - p) / (x0 - p)); });
  return ((3 / (8 * Math.PI)) * w) / (r * r * (x ** 3 - 3 * x + 2 * a));
}

const rows = [];
for (const d of disks) {
  const inner = d.atLastStable ? lastStableOrbit(d.spin) : d.inner;
  for (const [r, f] of d.flux) rows.push({ spin: d.spin, last: d.atLastStable, step: r / d.inner - 1, ours: Math.abs(fluxShape(r, inner, d.spin) / f - 1), closed: Math.abs(closed(r, inner, d.spin) / f - 1) });
}
const BANDS = [[0, 1e-6], [1e-6, 1e-4], [1e-4, 5e-2], [5e-2, 1e9]];
const byDistance = BANDS.map(([lo, hi]) => { const q = rows.filter((x) => x.step >= lo && x.step < hi); return { from: lo, to: hi, ours: spread(q.map((x) => x.ours)), closed: spread(q.map((x) => x.closed)) }; });
const orbits = disks.map((d) => ({ efficiency: Math.abs(bindingEfficiency(d.atLastStable ? lastStableOrbit(d.spin) : d.inner, d.spin) / d.efficiency - 1), last: Math.abs(lastStableOrbit(d.spin) / d.lastStable - 1) }));

// Single precision, in a shader. Radii are rounded first: the question is the arithmetic, not the entry.
const f32 = Math.fround;
const list = disks.filter((d) => Math.abs(d.spin) !== 1e-6).map((d) => ({ a: f32(d.spin), inner: f32(Math.max(d.atLastStable ? lastStableOrbit(d.spin) : d.inner, lastStableOrbit(d.spin))) })).map((d) => ({ ...d, inner: d.inner < lastStableOrbit(d.a) ? f32(d.inner * (1 + 1.2e-7)) : d.inner }));
const tables = list.map((d) => diskTable(d.a, d.inner));
const pixels = list.flatMap((d, row) => Array.from({ length: 128 }, (_, i) => ({ ...d, row, r: f32(i < 64 ? d.inner * (1 + 10 ** (-6.5 + (i * 6.5) / 64)) : d.inner + ((i - 63) / 65) * (60 - d.inner)) })));
const [w, h] = [128, list.length];
const pack = (f) => pixels.flatMap(f);
const input = [pack((p) => [p.r, p.inner, p.a, tables[p.row].scale]), pack((p) => [tables[p.row].slack, ...roots(p.a)]), pack((p) => [p.row, 0, 0, 0])];
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
const seen = await page.evaluate(([source, w, h, input, table, size]) => {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl.getExtension('EXT_color_buffer_float');
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, source]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const texture = (unit, internal, format, w, h, data) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, gl.FLOAT, data);
    return t;
  };
  input.forEach((data, i) => { texture(i, gl.RGBA32F, gl.RGBA, w, h, new Float32Array(data)); });
  const t = [];
  for (const type of ['R32F', 'R16F']) {
    texture(3, gl[type], gl.RED, size, h, new Float32Array(table));
    gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture(4, gl.RGBA32F, gl.RGBA, w, h, null), 0);
    gl.viewport(0, 0, w, h);
    ['uRing', 'uRoots', 'uRow', 'uTable'].forEach((n, i) => { gl.uniform1i(gl.getUniformLocation(p, n), i); });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const out = new Float32Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.FLOAT, out);
    t.push(Array.from(out));
  }
  return t;
}, [readFileSync(new URL('disk.glsl', import.meta.url), 'utf8'), w, h, input, tables.flatMap((t) => Array.from(t.values)), tables[0].values.length]);
await browser.close();
const exact = pixels.map((p) => fluxShape(p.r, p.inner, p.a) / brightestRing(p.inner, p.a).shape);
const single = (k, image) => {
  const q = pixels.map((p, i) => ({ got: seen[image][i * 4 + k], exact: exact[i], step: p.r / p.inner - 1 })).filter((x) => x.exact > 0);
  const e = (x) => Math.abs(x.got / x.exact - 1);
  return { all: spread(q.map(e)), nearEdge: spread(q.filter((x) => x.step < 1e-2).map(e)), beyond: spread(q.filter((x) => x.step >= 1e-2).map(e)), negative: q.filter((x) => x.got < 0).length, temperature: spread(q.map((x) => Math.abs(Math.max(x.got, 0) ** 0.25 - x.exact ** 0.25))) };
};
// The table read in double precision, and the time it takes.
const dense = pixels.map((p, i) => Math.abs(readTable(tables[p.row], p.r) / exact[i] - 1)).filter((_, i) => exact[i] > 0);
const times = Array.from({ length: 60 }, (_, i) => { const t = performance.now(); diskTable((i % 20) / 21, undefined); return performance.now() - t; }).slice(10).sort((a, b) => a - b);
const out = { disks: disks.length, values: rows.length, all: { ours: spread(rows.map((r) => r.ours)), closed: spread(rows.map((r) => r.closed)) }, byDistance, efficiency: spread(orbits.map((o) => o.efficiency)), lastStable: spread(orbits.map((o) => o.last)), single: { rings: pixels.length, disks: list.length, closedForm: single(0, 0), table32: single(1, 0), table16: single(1, 1) }, tableDouble: spread(dense), tableMs: { median: times[25], max: times.at(-1) } };
writeFileSync(new URL('results/single.json', import.meta.url), JSON.stringify(pixels.map((p, i) => [p.r / p.inner - 1, seen[0][i * 4] / exact[i] - 1, seen[0][i * 4 + 1] / exact[i] - 1]).filter((q, i) => i % 3 === 0 && q.every(Number.isFinite)).map((q) => q.map((x) => Number(x.toPrecision(3))))));
writeFileSync(new URL('results/compare.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out, null, 1));
```

### `research/kerr/c/e17.mjs`

```js
/** Gap E-17, with the code of the application as it is today against the new model. Writes results/e17.json. */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (path) => server.ssrLoadModule(`/src/modules/singularity/physics/${path}.ts`);
const [today, { thinDisk, hottestRing }, { ISCO_EFFICIENCY }, { fluxShape, brightestRing }] = await Promise.all(['disk', 'accretion/disk', 'schwarzschild', 'accretion/pageThorne'].map(load));
await server.close();
const settings = { mass: 4.3e6, spin: 0, eddington: 0.1 };
const rows = [3, 3.5, 4, 4.5, 5, 6, 9].map((rs) => {
  const disk = thinDisk({ ...settings, inner: 2 * rs });
  const ring = hottestRing(disk);
  const shown = today.diskPeakTemperature(settings.mass, settings.eddington, rs);
  // The same Newtonian profile, fed first with the right accretion rate, then with the power it really radiates.
  const rate = shown * (ISCO_EFFICIENCY / disk.efficiency) ** 0.25;
  const newton = 1 / (4 * rs);
  const power = shown * (ISCO_EFFICIENCY / newton) ** 0.25;
  return {
    inner: rs, shown, relativistic: ring.temperature, peakToday: today.PEAK_RADIUS * rs, peak: ring.r / 2, efficiency: disk.efficiency, efficiencyToday: ISCO_EFFICIENCY, efficiencyOfNewton: newton,
    ratio: { shown: shown / ring.temperature, sameRate: rate / ring.temperature, samePower: power / ring.temperature },
    // shown / relativistic = profile x accretion rate
    causes: { profile: rate / ring.temperature, accretionRate: (disk.efficiency / ISCO_EFFICIENCY) ** 0.25 },
  };
});
// Where the error changes sign.
let [lo, hi] = [4, 5];
const gap = (rs) => today.diskPeakTemperature(settings.mass, settings.eddington, rs) / hottestRing(thinDisk({ ...settings, inner: 2 * rs })).temperature - 1;
for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; if (gap(mid) > 0) lo = mid; else hi = mid; }
// The light of the image: same greatest temperature on screen, profile changed (brightness goes as the flux).
const image = [3, 6].map((rs) => ({ inner: rs, rows: [1.03, 1.1, 1.2, 1.36, 1.6, 2, 3, 5].map((k) => ({ r: rs * k, newOverOld: fluxShape(2 * rs * k, 2 * rs, 0) / brightestRing(2 * rs, 0).shape / today.temperatureProfile(rs * k, rs) ** 4 })) }));
const out = { settings, historical: { sameRate3: 0.230002, samePower3: 0.119523, shown9: -0.165971 }, rows, signChange: lo, image };
writeFileSync(new URL('results/e17.json', import.meta.url), JSON.stringify(out, null, 1));
console.table(rows.map((r) => ({ bord: r.inner, 'affichée K': Math.round(r.shown), 'relativiste K': Math.round(r.relativistic), affiché: r.ratio.shown.toFixed(6), débit: r.ratio.sameRate.toFixed(6), puissance: r.ratio.samePower.toFixed(6), 'cause débit': r.causes.accretionRate.toFixed(4), pic: r.peak.toFixed(4) })));
console.log('signe', lo, JSON.stringify(image));
```

### `research/kerr/b/near-horizon.mjs`

```js
/**
 * Gap E-22: how close to the horizon `shadowEdge` can be trusted. Observers in the plane, right and left edges, in the
 * principal frame, against equation 48 of Perlick & Tsupko (2022); without rotation this is the formula of Synge.
 * The distance to the horizon enters the reference by itself, not as a difference. Writes results/near-horizon.json.
 */
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const root = new URL('../../../', import.meta.url);
const server = await createServer({ root: root.pathname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const load = (name) => server.ssrLoadModule(`/src/modules/singularity/physics/kerr/${name}.ts`);
const [{ observe, place, photonFrom, principalObserver }, { shadowEdge, verdict }, { horizon }, { photonOrbits }] = await Promise.all(['observer', 'shadow', 'metric', 'orbits'].map(load));
await server.close();

const rows = [];
for (const a of [0, 0.5, -0.5, 0.9, -0.9, 0.998, -0.998]) for (let k = 2; k <= 15; k += 0.5) {
  const plus = horizon(a);
  const r = plus * (1 + 10 ** -k);
  const above = r - plus; // exact, both being close
  const deltaO = above * (above + 2 * Math.sqrt(1 - a * a));
  if (!(above > 0)) continue;
  const o = principalObserver(place(r, Math.PI / 2), a);
  const expected = (a === 0 ? [3, 3] : photonOrbits(a)).map((p) => Math.asin(Math.min(1, (2 * p * Math.sqrt(p * p - 2 * p + a * a) * Math.sqrt(deltaO)) / (r * r * (p - 1) + p ** 3 - 3 * p * p + 2 * p * a * a))));
  for (const angle of [0, Math.PI]) {
    const edge = shadowEdge(o, angle);
    const got = Math.PI - edge.opening;
    rows.push({ spin: a, epsilon: 10 ** -k, error: Math.min(...expected.map((e) => Math.abs(got / e - 1))), expected, got, undecided: verdict(photonFrom(o, edge.look), a).fate === 'undecided' });
  }
}
const limit = (bound) => Object.fromEntries([...new Set(rows.map((x) => x.spin))].map((a) => [a, Math.max(...rows.filter((x) => x.spin === a && x.error > bound).map((x) => x.epsilon), 0)]));
const zamo = [1e-12, 1e-13, 1e-14, 1e-15].map((e) => { const r = 2 * (1 + e); return { epsilon: e, synge: Math.asin((Math.sqrt(27 * ((r - 2) / r)) / r)), got: Math.PI - shadowEdge(observe('zamo', place(r, 1), 0), 0).opening }; });
// Where AETHER looks from: 2 r_s and beyond.
let [worst, size, n] = [0, 0, 0];
for (const a of [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998]) for (const r of [4, 16, 46, 120]) for (const theta of [0.01, 0.4, 0.8, 1.2, 1.5707963267948966]) for (let i = 0; i < 45; i++) for (const frame of ['static', 'zamo']) {
  const o = observe(frame, place(r, theta), a);
  const { look } = shadowEdge(o, (i / 45) * 2 * Math.PI);
  worst = Math.max(worst, verdict(photonFrom(o, look), a).margin);
  size = Math.max(size, Math.abs(Math.hypot(look.right, look.up, look.forward) - 1));
  n++;
}
const out = { review: zamo, firstEpsilonWithErrorAbove: { '1e-6': limit(1e-6), '1e-3': limit(1e-3), '1e-1': limit(1e-1) }, aether: { directions: n, worstMargin: worst, worstLength: size }, rows };
writeFileSync(new URL('results/near-horizon.json', import.meta.url), JSON.stringify(out));
console.log(JSON.stringify({ ...out, rows: rows.length }, null, 1));
console.log([2, 4, 6, 8, 10, 11, 12, 13, 14].map((k) => `${k}: ${Math.max(...rows.filter((x) => Math.abs(Math.log10(x.epsilon) + k) < 0.01).map((x) => x.error)).toExponential(1)}`).join(' | '));
```

### `research/kerr/c/disk.glsl`

```glsl
#version 300 es
// Diagnostic shader of phase C.1, used by no image: the profile of the disk in single precision, two ways.
// One ring per pixel. Writes flux / greatest flux from the closed form (PT 15n) and from the table.
precision highp float;
precision highp int;
uniform highp sampler2D uRing;   // r, r_in, spin, scale
uniform highp sampler2D uRoots;  // slack, x1, x2, x3
uniform highp sampler2D uTable;  // one row per disk
uniform highp sampler2D uRow;    // row of the table
layout(location = 0) out vec4 outFlux; // closed form, table, r <= r_in, 0

float term(float p, float q, float s, float a, float x, float x0) {
  return abs(p) < 1e-6 ? 0.0 : 3.0 * (p - a) * (p - a) / (p * (p - q) * (p - s)) * log((x - p) / (x0 - p));
}
void main() {
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 ring = texelFetch(uRing, at, 0), roots = texelFetch(uRoots, at, 0);
  float r = ring.x, inner = ring.y, a = ring.z, scale = ring.w;
  if (r <= inner) { outFlux = vec4(0.0, 0.0, 1.0, 0.0); return; }
  float x = sqrt(r), x0 = sqrt(inner);
  float w = x - x0 - 1.5 * a * log(x / x0) - term(roots.y, roots.z, roots.w, a, x, x0) - term(roots.z, roots.y, roots.w, a, x, x0) - term(roots.w, roots.y, roots.z, a, x, x0);
  float closed = scale * inner * inner * inner * w / (x * x * x * x * (x * x * x - 3.0 * x + 2.0 * a));
  float xi = sqrt(inner / r);
  int size = textureSize(uTable, 0).x;
  float place = xi * float(size - 1);
  int i = min(int(place), size - 2), row = int(texelFetch(uRow, at, 0).x);
  float T = mix(texelFetch(uTable, ivec2(i, row), 0).x, texelFetch(uTable, ivec2(i + 1, row), 0).x, place - float(i));
  // 1 - xi from the gap itself: r - r_in is exact next to the edge, xi is not.
  float gap = (r - inner) / (r * (1.0 + xi));
  float z = xi / x0, xi2 = xi * xi;
  outFlux = vec4(closed, scale * xi2 * xi2 * xi2 * gap * (0.5 * gap + roots.x * xi) * T / (1.0 + z * z * (2.0 * a * z - 3.0)), 0.0, 0.0);
}
```

---

## Annexe C. Tests

### `tests/unit/accretion.test.ts`

```ts
/**
 * The relativistic thin disk (Page & Thorne 1974). References: research/kerr/c/gold.py, which starts from the metric
 * and uses none of the formulas under test; the closed form of the paper, below; numbers printed in papers.
 *
 * Tolerance on the flux: 1e-12, plus what the radius itself allows. A radius is known to one part in 2^52, and
 * the flux vanishes at the edge as the square of the distance at most: at a relative distance s, its last
 * digits mean a few 2^-52 / s, whatever the method. 32 of them are allowed.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { C, G, GM_SUN, SIGMA_SB } from '@/core/physics/constants';
import { effectiveTemperature, fluxAt, hottestRing, thinDisk } from '@/modules/singularity/physics/accretion/disk';
import { brightestRing, fluxShape, ImpossibleDisk, innerEdge } from '@/modules/singularity/physics/accretion/pageThorne';
import { diskPeakTemperature, eddingtonLuminosity, temperatureProfile } from '@/modules/singularity/physics/disk';
import { bindingEfficiency, lastStableOrbit, orbitalEnergy, orbitalMomentum, orbitalRate } from '@/modules/singularity/physics/kerr/orbits';
import { ISCO_EFFICIENCY } from '@/modules/singularity/physics/schwarzschild';
import { lengthM, lengthRs, rsToM, solarMasses, spin, type LengthM, type Spin } from '@/modules/singularity/physics/units';
import { diskTable, diskTableKeeper, readTable, TABLE_SIZE } from '@/modules/singularity/rendering/diskTable';

const SPINS = [-0.998, -0.9, -0.5, 0, 0.5, 0.9, 0.998].map(spin);
const NEWTON = 3 / (8 * Math.PI);
const still = spin(0);
const gap = (x: number, y: number): number => Math.abs(x / y - 1);
/** Last stable orbit, just outside, and the edges of the present control when the model allows them. */
const edges = (a: Spin): LengthM[] => [lastStableOrbit(a), ...[1.001, 1.3].map((k) => lengthM(lastStableOrbit(a) * k)), ...[3, 6, 9].map((r) => rsToM(lengthRs(r)))].filter((r) => r >= lastStableOrbit(a));

/** Page & Thorne 15n, with their lower limit x0 left free. */
function closedForm(r: number, inner: number, a: number): number {
  const [x, x0, t] = [Math.sqrt(r), Math.sqrt(inner), Math.acos(a)];
  const roots = [2 * Math.cos((t - Math.PI) / 3), 2 * Math.cos((t + Math.PI) / 3), -2 * Math.cos(t / 3)];
  let w = x - x0 - 1.5 * a * Math.log(x / x0);
  for (const p of roots) {
    const [q = NaN, s = NaN] = roots.filter((o) => o !== p);
    if (Math.abs(p) > 1e-12) w -= ((3 * (p - a) ** 2) / (p * (p - q) * (p - s))) * Math.log((x - p) / (x0 - p));
  }
  return (NEWTON * w) / (r * r * (x ** 3 - 3 * x + 2 * a));
}

/** Integral over the whole disk of f(r) dr, with r = r_in / s^2, by a rule unrelated to the one under test. */
function overDisk(inner: number, f: (r: LengthM) => number): number {
  const n = 2000; // Simpson; the integrand vanishes at both ends
  let sum = 0;
  for (let i = 1; i < n; i++) sum += (i % 2 ? 4 : 2) * f((inner / (i / n) ** 2) as LengthM) * ((2 * inner) / (i / n) ** 3);
  return sum / (3 * n);
}

describe('flux of the relativistic disk', () => {
  interface Known { spin: number; inner: number; atLastStable: boolean; efficiency: number; flux: [number, number][] }
  const { disks } = JSON.parse(readFileSync('tests/unit/fixtures/accretion-gold.json', 'utf8')) as { disks: Known[] };

  it('is that of the conservation laws, integrated in 34 digits from the metric alone', () => {
    let seen = 0;
    for (const d of disks) {
      const a = spin(d.spin);
      const inner = d.atLastStable ? lastStableOrbit(a) : lengthM(d.inner);
      expect(gap(bindingEfficiency(inner, a), d.efficiency)).toBeLessThan(1e-12);
      for (const [r, f] of d.flux) {
        expect(gap(fluxShape(lengthM(r), inner, a), f)).toBeLessThan(1e-12 + (32 * 2 ** -52) / (r / d.inner - 1));
        seen++;
      }
    }
    expect(seen).toBe(864);
  });

  it('is the closed form of Page & Thorne where that one keeps its digits', () => {
    for (const a of SPINS) for (const inner of edges(a)) for (const k of [1.05, 1.5, 3, 20, 1e3, 1e6]) expect(gap(fluxShape(lengthM(inner * k), inner, a), closedForm(inner * k, inner, a))).toBeLessThan(1e-10);
  });

  it('obeys both conservation laws, with the orbits of the Kerr engine', () => {
    const slope = (f: (r: LengthM) => number, r: number): number => { const h = 1e-3 * r; return (8 * (f(lengthM(r + h)) - f(lengthM(r - h))) - f(lengthM(r + 2 * h)) + f(lengthM(r - 2 * h))) / (12 * h); };
    for (const a of SPINS) for (const inner of edges(a)) for (const k of [1.2, 2, 8]) {
      const r = lengthM(inner * k);
      const f = (q: LengthM): number => 4 * Math.PI * q * fluxShape(q, inner, a);
      // PT 33: the torque that goes with this flux.
      const w = (q: LengthM): number => (f(q) * (orbitalEnergy(q, a) - orbitalRate(q, a) * orbitalMomentum(q, a))) / -slope((s) => orbitalRate(s, a), q);
      expect(gap(slope((q) => orbitalMomentum(q, a) - w(q), r), f(r) * orbitalMomentum(r, a))).toBeLessThan(1e-7);
      expect(gap(slope((q) => orbitalEnergy(q, a) - orbitalRate(q, a) * w(q), r), f(r) * orbitalEnergy(r, a))).toBeLessThan(1e-7);
      expect(w(r)).toBeGreaterThan(0);
    }
  });

  it('gives back, once far away, exactly the energy that the gas has lost: any spin, any edge', () => {
    for (const a of SPINS) for (const inner of edges(a)) expect(gap(overDisk(inner, (r) => 4 * Math.PI * r * fluxShape(r, inner, a) * orbitalEnergy(r, a)), bindingEfficiency(inner, a))).toBeLessThan(1e-6);
  });

  it('agrees with the numbers printed by Luminet (1979) and Thorne (1974)', () => {
    const top = brightestRing(lengthM(6), still);
    expect(top.r).toBeCloseTo(9.55, 2);
    expect(top.shape / NEWTON).toBeCloseTo(1.146e-4, 7);
    expect(top.shape).toBeCloseTo(1.37e-5, 7); // Thorne, figure 4
    expect(top.shape / (NEWTON / top.r ** 3)).toBeCloseTo(0.1, 2); // equation 9
    const fast = 0.9982 as Spin; // beyond the range of the application, for the comparison only
    const inner = lastStableOrbit(fast);
    const bright = brightestRing(inner, fast);
    expect(bright.shape).toBeCloseTo(0.00498, 5); // figure 3
    expect(bright.shape / (NEWTON / bright.r ** 3)).toBeCloseTo(0.16, 2); // equation 9
    expect(bindingEfficiency(inner, fast)).toBeCloseTo(0.324, 3); // table 1
    expect(bindingEfficiency(lastStableOrbit(0.9978 as Spin), 0.9978 as Spin)).toBeCloseTo(0.318, 3);
    expect(bindingEfficiency(lengthM(6), still)).toBeCloseTo(0.0572, 4);
    const ergosphere = overDisk(inner, (r) => (r < 2 ? 4 * Math.PI * r * fluxShape(r, inner, fast) * orbitalEnergy(r, fast) : 0));
    expect(ergosphere / bindingEfficiency(inner, fast)).toBeCloseTo(0.14, 2); // page 512
  });

  it('radiates far away three times what gravity gives there, as Thorne notes', () => {
    const r = lengthM(1e7);
    expect((4 * Math.PI * r * fluxShape(r, lengthM(6), still)) / (0.5 / r ** 2)).toBeCloseTo(3, 1);
  });

  it('joins the Newtonian profile as one over the square root of the radius, and no faster', () => {
    // F / F_newton = 1 - K / sqrt(r), with K = (sqrt(3)/2) ln[(sqrt(6) + sqrt(3)) / (sqrt(6) - sqrt(3))] without rotation.
    const K = (Math.sqrt(3) / 2) * Math.log((Math.sqrt(6) + Math.sqrt(3)) / (Math.sqrt(6) - Math.sqrt(3)));
    const missing = (r: number): number => 1 - fluxShape(lengthM(r), lengthM(6), still) / ((NEWTON / r ** 3) * (1 - Math.sqrt(6 / r)));
    for (const r of [1e4, 1e6, 1e8]) expect(Math.abs(missing(r) * Math.sqrt(r) - K)).toBeLessThan(3 / Math.sqrt(r));
    // The former criterion, « less than 1 % beyond some radius », is met on the temperature at some 1500 M only.
    expect(missing(1000) / 4).toBeGreaterThan(0.01);
  });
});

describe('edge of the disk', () => {
  it('has no flux at all, and never a negative one beside it', () => {
    for (const a of SPINS) for (const inner of edges(a)) {
      expect(fluxShape(inner, inner, a)).toBe(0);
      expect(fluxShape(lengthM(inner / 2), inner, a)).toBe(0);
      let before = 0;
      for (let k = 0; k < 52; k += 0.5) {
        const f = fluxShape(lengthM(inner * (1 + 2 ** (k - 52))), inner, a);
        expect(f).toBeGreaterThanOrEqual(before); // rises, up to the brightest ring
        if (k > 45) break;
        before = f;
      }
    }
  });

  it('starts as the square of the distance at the last stable orbit, in proportion to it when truncated', () => {
    for (const a of SPINS) {
      const power = (inner: LengthM): number => Math.log2(fluxShape(lengthM(inner * (1 + 2e-5)), inner, a) / fluxShape(lengthM(inner * (1 + 1e-5)), inner, a));
      expect(power(lastStableOrbit(a))).toBeCloseTo(2, 3);
      expect(power(lengthM(lastStableOrbit(a) * 1.5))).toBeCloseTo(1, 3);
    }
  });

  it('is the last stable orbit unless asked otherwise, and is refused any nearer', () => {
    for (const a of SPINS) {
      const last = lastStableOrbit(a);
      expect(innerEdge(a)).toBe(last);
      expect(innerEdge(a, last)).toBe(last);
      for (const k of [1 - 1e-12, 0.9, 0]) expect(() => innerEdge(a, lengthM(last * k))).toThrow(ImpossibleDisk);
      expect(() => fluxShape(lengthM(50), lengthM(last * 0.99), a)).toThrow(ImpossibleDisk);
      // The reason: the same formula would give light that cools the disk by a negative amount.
      expect(closedForm(last * 0.92, last * 0.9, a)).toBeLessThan(0);
    }
    // 3 r_s, the present default, is not possible when the hole turns against the disk.
    expect(() => innerEdge(spin(-0.5), rsToM(lengthRs(3)))).toThrow(ImpossibleDisk);
    expect(innerEdge(spin(-0.998), rsToM(lengthRs(6)))).toBe(12);
  });

  it('refuses what is not a number', () => {
    for (const bad of [NaN, Infinity, -Infinity, -1]) {
      expect(() => innerEdge(still, bad as LengthM)).toThrow(RangeError);
      expect(() => fluxShape(bad as LengthM, lengthM(6), still)).toThrow(RangeError);
      expect(() => thinDisk({ mass: solarMasses(10), spin: still, eddington: bad })).toThrow(RangeError);
    }
    expect(() => thinDisk({ mass: solarMasses(10), spin: still, eddington: 0 })).toThrow(RangeError);
  });

  it('moves the flux smoothly, with the spin through zero and with the edge from the last stable orbit', () => {
    const at = (a: number, k = 1): number => { const s = spin(a); const inner = lengthM(lastStableOrbit(s) * k); return fluxShape(lengthM(12), inner, s); };
    for (const e of [1e-3, 1e-6, 1e-9, 1e-12]) {
      expect(gap(at(e), at(0))).toBeLessThan(2 * e);
      expect(gap(at(-e), at(0))).toBeLessThan(2 * e);
      expect(gap(at(0.9, 1 + e), at(0.9))).toBeLessThan(2 * e);
      // Same slope on both sides of zero.
      expect(Math.abs((at(e) + at(-e)) / at(0) - 2)).toBeLessThan(2 * e * e + 1e-14);
    }
  });

  it('keeps the last stable orbit exact when the spin is nearly zero, where the published form loses its digits', () => {
    // r = 6 - 4 sqrt(2/3) a + ...
    for (const e of [1e-4, 1e-6, 1e-8, 1e-10]) for (const s of [1, -1]) expect(gap((6 - lastStableOrbit(spin(s * e))) / (s * e), 4 * Math.sqrt(2 / 3))).toBeLessThan(e + 1e-14 / e);
    expect(lastStableOrbit(still)).toBe(6);
  });
});

describe('disk in SI units', () => {
  const settings = { mass: solarMasses(4.3e6), spin: still, eddington: 0.1 };

  it('has the flux of Page & Thorne with every c and G written out', () => {
    const disk = thinDisk(settings);
    const kg = (GM_SUN * settings.mass) / G;
    const rate = (0.1 * eddingtonLuminosity(settings.mass)) / ((1 - Math.sqrt(8 / 9)) * C ** 2);
    expect(gap(disk.accretionRate, rate)).toBeLessThan(1e-12);
    // 3 Mdot c^6 / (8 pi G^2 M^2): kg/s (m/s)^6 / (m^3 kg^-1 s^-2)^2 / kg^2 = kg s^-3 = W/m^2.
    const unit = (3 * rate * C ** 6) / (8 * Math.PI * G ** 2 * kg ** 2);
    expect(gap(fluxAt(disk, lengthM(9.55)), unit * (closedForm(9.55, 6, 0) / NEWTON))).toBeLessThan(1e-10);
    expect(gap(effectiveTemperature(fluxAt(disk, lengthM(9.55))), (fluxAt(disk, lengthM(9.55)) / SIGMA_SB) ** 0.25)).toBeLessThan(1e-15);
  });

  it('sends far away the luminosity it was asked for, both faces together, in watts', () => {
    for (const a of SPINS) for (const inner of edges(a)) {
      const disk = thinDisk({ mass: solarMasses(10), spin: a, eddington: 0.2, inner });
      const rg = (GM_SUN * 10) / C ** 2;
      // Two faces, 2 pi r dr of the coordinate r in metres, each joule worth E once far away.
      const watts = overDisk(inner, (r) => 2 * fluxAt(disk, r) * orbitalEnergy(r, a) * 2 * Math.PI * (r * rg) * rg);
      expect(gap(watts, 0.2 * eddingtonLuminosity(10))).toBeLessThan(1e-6);
      expect(disk.luminosity).toBe(0.2 * eddingtonLuminosity(10));
    }
  });

  it('scales as it must: hotter when lighter or fed more, same shape for every mass', () => {
    const hot = (mass: number, eddington: number): { r: LengthM; temperature: number } => hottestRing(thinDisk({ mass: solarMasses(mass), spin: spin(0.5), eddington }));
    const one = hot(10, 0.1);
    expect(gap(hot(1e5, 0.1).temperature, one.temperature / 10)).toBeLessThan(1e-12); // M^(-1/4)
    expect(gap(hot(10, 0.0016).temperature, one.temperature * 0.016 ** 0.25)).toBeLessThan(1e-12); // Mdot^(1/4)
    expect(hot(6.5e9, 0.01).r).toBe(one.r);
  });

  it('gets hotter with the spin, at the same accretion rate and at the same luminosity', () => {
    const last = SPINS.map((a) => { const d = thinDisk({ ...settings, spin: a }); const { temperature } = hottestRing(d); return [temperature, temperature / d.accretionRate ** 0.25] as const; });
    for (let i = 1; i < last.length; i++) for (const k of [0, 1] as const) expect(last[i]?.[k]).toBeGreaterThan(last[i - 1]?.[k] ?? NaN);
  });
});

describe('gap E-17: the disk of today against the relativistic one', () => {
  const settings = { mass: solarMasses(4.3e6), spin: still, eddington: 0.1 };
  const ratio = (rs: number): { shown: number; sameRate: number; samePower: number } => {
    const disk = thinDisk({ ...settings, inner: rsToM(lengthRs(rs)) });
    const shown = diskPeakTemperature(settings.mass, settings.eddington, rs) / hottestRing(disk).temperature;
    return { shown, sameRate: shown * (ISCO_EFFICIENCY / disk.efficiency) ** 0.25, samePower: shown * (ISCO_EFFICIENCY * 4 * rs) ** 0.25 };
  };

  it('is +23.0002 %, +11.9523 % and -16.5971 %, as computed three times before', () => {
    expect(ratio(3).shown).toBeCloseTo(1.230002, 6);
    expect(ratio(3).sameRate).toBeCloseTo(1.230002, 6);
    expect(ratio(3).samePower).toBeCloseTo(1.119523, 6);
    expect(ratio(9).shown).toBeCloseTo(0.834029, 6);
    expect(hottestRing(thinDisk(settings)).r / 2).toBeCloseTo(4.7755, 4);
  });

  it('comes from two causes, the profile and the accretion rate, which pull against each other', () => {
    for (const rs of [3, 4, 6, 9]) {
      const { efficiency } = thinDisk({ ...settings, inner: rsToM(lengthRs(rs)) });
      expect(gap(ratio(rs).shown, ratio(rs).sameRate * (efficiency / ISCO_EFFICIENCY) ** 0.25)).toBeLessThan(1e-12);
      expect(ratio(rs).sameRate).toBeGreaterThan(1);
      expect(efficiency).toBeLessThan(ISCO_EFFICIENCY + 1e-12);
    }
    // The profile alone, brightness for brightness at the same peak: dimmer inside, brighter outside.
    const change = (rs: number): number => fluxShape(lengthM(2 * rs), lengthM(6), still) / brightestRing(lengthM(6), still).shape / temperatureProfile(rs, 3) ** 4;
    expect(change(3.2)).toBeCloseTo(0.26, 2);
    expect(change(15)).toBeCloseTo(1.74, 2);
  });
});

describe('table for the image', () => {
  it('gives the flux within one part in a thousand everywhere, edge included', () => {
    // Fixed before it was measured: a quarter of one step out of 255.
    for (const a of SPINS) for (const inner of [...edges(a), ...[1.0001, 1.01, 1.05].map((k) => lengthM(lastStableOrbit(a) * k))]) {
      const table = diskTable(a, inner);
      const top = brightestRing(inner, a).shape;
      for (let i = 0; i < 300; i++) {
        const r = lengthM(inner * (1 + 10 ** (-7 + i / 33)));
        const exact = fluxShape(r, inner, a) / top;
        expect(gap(readTable(table, r), exact)).toBeLessThan(1e-3);
        expect(Math.abs(readTable(table, r) ** 0.25 - exact ** 0.25)).toBeLessThan(2.5e-4);
      }
    }
  });

  it('is exactly zero at the edge and inside it, finite and never negative', () => {
    for (const a of SPINS) for (const inner of edges(a)) {
      const table = diskTable(a, inner);
      expect(table.values).toHaveLength(TABLE_SIZE);
      expect(table.values.every((v) => Number.isFinite(v) && v > 0)).toBe(true);
      expect(readTable(table, inner)).toBe(0);
      expect(readTable(table, lengthM(inner * 0.99))).toBe(0);
      for (const k of [2 ** -50, 1e-9, 1e6]) expect(readTable(table, lengthM(inner * (1 + k)))).toBeGreaterThanOrEqual(0);
    }
  });

  it('is made again only when the spin or the edge changes', () => {
    const keep = diskTableKeeper();
    const first = keep(spin(0.5));
    expect(keep(spin(0.5))).toBe(first);
    expect(keep(spin(0.5), lastStableOrbit(spin(0.5)))).toBe(first);
    expect(keep(spin(0.6))).not.toBe(first);
    expect(() => keep(spin(0.6), lengthM(1))).toThrow(ImpossibleDisk);
    expect(keep(spin(0.6)).spin).toBe(0.6);
  });
});
```

---

## Annexe D. Résultats bruts

`research/kerr/c/results/gold.json`

```json
{
 "disks": 72,
 "values": 864,
 "compared": 504,
 "routes_median": 1.237343560944737e-13,
 "routes_p99": 1.8501032927886465e-11,
 "routes_worst": 2.1037838138227016e-11,
 "energy_law_worst": 2.788658193253468e-12
}
```

`research/kerr/c/results/compare.json`

```json
{
 "disks": 72,
 "values": 864,
 "all": {
  "ours": {
   "n": 864,
   "notFinite": 0,
   "median": 3.3306690738754696e-16,
   "p95": 8.251177519014163e-13,
   "p99": 6.938197683048486e-9,
   "max": 1.6647319212026446e-7
  },
  "closed": {
   "n": 864,
   "notFinite": 0,
   "median": 4.440892098500626e-16,
   "p95": 8.130814119766683e-7,
   "p99": 0.24963367762227806,
   "max": 0.7935510197936084
  }
 },
 "byDistance": [
  {
   "from": 0,
   "to": 0.000001,
   "ours": {
    "n": 72,
    "notFinite": 0,
    "median": 6.661338147750939e-16,
    "p95": 1.5847031464844008e-8,
    "p99": 1.6647319212026446e-7,
    "max": 1.6647319212026446e-7
   },
   "closed": {
    "n": 72,
    "notFinite": 0,
    "median": 3.097056262557629e-7,
    "p95": 0.539971509760516,
    "p99": 0.7935510197936084,
    "max": 0.7935510197936084
   }
  },
  {
   "from": 0.000001,
   "to": 0.0001,
   "ours": {
    "n": 72,
    "notFinite": 0,
    "median": 7.771561172376096e-16,
    "p95": 4.712741308310342e-11,
    "p99": 1.6647017098136985e-10,
    "max": 1.6647017098136985e-10
   },
   "closed": {
    "n": 72,
    "notFinite": 0,
    "median": 4.2420400525600144e-11,
    "p95": 0.000001880150342969955,
    "p99": 0.000002614354398966512,
    "max": 0.000002614354398966512
   }
  },
  {
   "from": 0.0001,
   "to": 0.05,
   "ours": {
    "n": 144,
    "notFinite": 0,
    "median": 4.440892098500626e-16,
    "p95": 1.8851586958135158e-13,
    "p99": 1.6622259124687844e-12,
    "max": 1.6686652060116103e-12
   },
   "closed": {
    "n": 144,
    "notFinite": 0,
    "median": 3.6126657221302594e-13,
    "p95": 8.721157129798485e-11,
    "p99": 2.1356294510610496e-10,
    "max": 4.3322101461740203e-10
   }
  },
  {
   "from": 0.05,
   "to": 1000000000,
   "ours": {
    "n": 576,
    "notFinite": 0,
    "median": 2.220446049250313e-16,
    "p95": 9.992007221626409e-16,
    "p99": 4.773959005888173e-15,
    "max": 1.887379141862766e-14
   },
   "closed": {
    "n": 576,
    "notFinite": 0,
    "median": 2.220446049250313e-16,
    "p95": 5.218048215738236e-15,
    "p99": 2.353672812205332e-14,
    "max": 7.405187574249794e-14
   }
  }
 ],
 "efficiency": {
  "n": 72,
  "notFinite": 0,
  "median": 1.9984014443252818e-15,
  "p95": 9.325873406851315e-15,
  "p99": 1.4432899320127035e-14,
  "max": 1.4432899320127035e-14
 },
 "lastStable": {
  "n": 72,
  "notFinite": 0,
  "median": 0,
  "p95": 8.881784197001252e-16,
  "p99": 8.881784197001252e-16,
  "max": 8.881784197001252e-16
 },
 "single": {
  "rings": 7552,
  "disks": 59,
  "closedForm": {
   "all": {
    "n": 7552,
    "notFinite": 0,
    "median": 3.9722863909297246e-7,
    "p95": 51.97983891678596,
    "p99": 30519.38285538982,
    "max": 1547478.6430370375
   },
   "nearEdge": {
    "n": 2655,
    "notFinite": 0,
    "median": 0.020491309421090675,
    "p95": 7457.027462983917,
    "p99": 133330.58023410809,
    "max": 1547478.6430370375
   },
   "beyond": {
    "n": 4897,
    "notFinite": 0,
    "median": 1.733147438898186e-7,
    "p95": 0.000009428502590225207,
    "p99": 0.00016198906501585508,
    "max": 0.0027376567655861272
   },
   "negative": 360,
   "temperature": {
    "n": 7552,
    "notFinite": 0,
    "median": 8.398096817963108e-8,
    "p95": 0.0153949628231442,
    "p99": 0.03747427299066157,
    "max": 0.09856834473423365
   }
  },
  "table32": {
   "all": {
    "n": 7552,
    "notFinite": 0,
    "median": 5.701096360555269e-7,
    "p95": 0.000011425147344756859,
    "p99": 0.00015242945419569054,
    "max": 0.0003990202596839687
   },
   "nearEdge": {
    "n": 2655,
    "notFinite": 0,
    "median": 4.1656473703799435e-7,
    "p95": 0.00008571033992355037,
    "p99": 0.00019914484143390698,
    "max": 0.0003990202596839687
   },
   "beyond": {
    "n": 4897,
    "notFinite": 0,
    "median": 6.778814553021206e-7,
    "p95": 0.000005800488356966227,
    "p99": 0.000025825895814124422,
    "max": 0.0002589125611958121
   },
   "negative": 0,
   "temperature": {
    "n": 7552,
    "notFinite": 0,
    "median": 6.068578684015336e-8,
    "p95": 0.0000011422237130576107,
    "p99": 0.000006867660405390774,
    "max": 0.000028144963724385796
   }
  },
  "table16": {
   "all": {
    "n": 7552,
    "notFinite": 0,
    "median": 0.00012078943792626085,
    "p95": 0.00031847014136765495,
    "p99": 0.00038351802318925543,
    "max": 0.0004576855395235224
   },
   "nearEdge": {
    "n": 2655,
    "notFinite": 0,
    "median": 0.00010020444735658884,
    "p95": 0.0003300975005982032,
    "p99": 0.00038224032842137934,
    "max": 0.0003890684373211162
   },
   "beyond": {
    "n": 4897,
    "notFinite": 0,
    "median": 0.00012482528230495227,
    "p95": 0.0003109406404906423,
    "p99": 0.00038748843678093614,
    "max": 0.0004576855395235224
   },
   "negative": 0,
   "temperature": {
    "n": 7552,
    "notFinite": 0,
    "median": 0.0000106859603843934,
    "p95": 0.00005237858707440868,
    "p99": 0.00007030570023713878,
    "max": 0.00011296347913258842
   }
  }
 },
 "tableDouble": {
  "n": 7552,
  "notFinite": 0,
  "median": 5.019239690540189e-7,
  "p95": 0.000011254348090128374,
  "p99": 0.00015247172195642644,
  "max": 0.00040041489090025806
 },
 "tableMs": {
  "median": 0.968159999999898,
  "max": 1.5892549999998664
 }
}
```

`research/kerr/c/results/checks.json`

```json
{
 "algebra": {
  "E' = Omega L'": true,
  "(E - Omega L) L_x = N / (x D)": true,
  "N = x D - 3 (x - a)^2": true,
  "-Omega_r / (E - Omega L)^2 / (4 pi r) = 3 / (8 pi x^4 D)": true,
  "N = (x - q)(x^3 + q x^2 + (q^2 - 6) x + q^3 - 6 q + 8 a) when N(q) = 0": true,
  "N'(q) = 4 D(q)": true,
  "3 - Z1 = (p + q)(p - q)^2 when p^3 + q^3 = 2": true
 },
 "published": [
  {
   "what": "Place of the greatest flux, no rotation, GM/c^2",
   "source": "Luminet 1979",
   "published": 9.55,
   "here": 9.550928075385164
  },
  {
   "what": "Greatest flux, no rotation, in 3 Mdot c^6 / (8 pi G^2 M^2)",
   "source": "Luminet 1979",
   "published": 0.0001146,
   "here": 0.00011458947324417217
  },
  {
   "what": "Greatest flux, no rotation, in Mdot / M^2",
   "source": "Thorne 1974, fig. 4",
   "published": 1.37e-05,
   "here": 1.3678110819829865e-05
  },
  {
   "what": "Greatest flux, a = 0.9982, in Mdot / M^2",
   "source": "Thorne 1974, fig. 3",
   "published": 0.00498,
   "here": 0.004983436742841909
  },
  {
   "what": "Greatest flux over 3 Mdot M / (8 pi r^3) there, no rotation",
   "source": "Thorne 1974, eq. 9",
   "published": 0.1,
   "here": 0.0998346837882133
  },
  {
   "what": "The same, a = 0.9982",
   "source": "Thorne 1974, eq. 9",
   "published": 0.16,
   "here": 0.15946305178531198
  },
  {
   "what": "Share of the energy sent from inside the ergosphere, a = 0.9982",
   "source": "Thorne 1974, p. 512",
   "published": 0.14,
   "here": 0.14412063855200483
  },
  {
   "what": "1 - E at the last stable orbit, a = 0",
   "source": "Thorne 1974, table 1",
   "published": 0.0572,
   "here": 0.05719095841793664
  },
  {
   "what": "The same, a = 0.9978",
   "source": "Thorne 1974, table 1",
   "published": 0.318,
   "here": 0.31814850101925735
  },
  {
   "what": "The same, a = 0.9982",
   "source": "Thorne 1974, table 1",
   "published": 0.324,
   "here": 0.3240648648951774
  },
  {
   "what": "The same, a = 1 (limit; outside the model)",
   "source": "BPT 1972, 2.23 ; Thorne 1974",
   "published": 0.423,
   "here": 0.4226497308103742
  },
  {
   "what": "Energy radiated over binding energy released, at 10^6 GM/c^2, no rotation",
   "source": "Thorne 1974, fig. 5",
   "published": 3,
   "here": 2.988092731672993
  }
 ],
 "decay": [
  {
   "spin": 0.0,
   "inner": 6.0,
   "K": 1.5265838331670776,
   "rows": [
    {
     "r": 60.0,
     "temperature_gap": 0.048465091312605714,
     "law": 0.04927028135371311
    },
    {
     "r": 200.0,
     "temperature_gap": 0.026350298945597077,
     "law": 0.026986444512054845
    },
    {
     "r": 2000.0,
     "temperature_gap": 0.00844413393699264,
     "law": 0.00853386306078446
    },
    {
     "r": 20000.0,
     "temperature_gap": 0.002688927041840387,
     "law": 0.0026986444512054845
    },
    {
     "r": 2000000.0,
     "temperature_gap": 0.00026976426237049515,
     "law": 0.0002698644451205484
    }
   ]
  },
  {
   "spin": 0.0,
   "inner": 12.0,
   "K": 0.951426150896346,
   "rows": [
    {
     "r": 60.0,
     "temperature_gap": 0.022292720269918905,
     "law": 0.03070714697973144
    },
    {
     "r": 200.0,
     "temperature_gap": 0.014232118595891513,
     "law": 0.01681899707742554
    },
    {
     "r": 2000.0,
     "temperature_gap": 0.0050542245654715,
     "law": 0.005318633872438005
    },
    {
     "r": 20000.0,
     "temperature_gap": 0.0016552629955900362,
     "law": 0.0016818997077425542
    },
    {
     "r": 2000000.0,
     "temperature_gap": 0.00016792276424493647,
     "law": 0.0001681899707742554
    }
   ]
  },
  {
   "spin": 0.998,
   "inner": 1.2369706551751842,
   "K": 1.5585024644692163,
   "rows": [
    {
     "r": 60.0,
     "temperature_gap": 0.039592702262963846,
     "law": 0.05030045074927076
    },
    {
     "r": 200.0,
     "temperature_gap": 0.02424968499188012,
     "law": 0.02755069152805323
    },
    {
     "r": 2000.0,
     "temperature_gap": 0.008373345666715729,
     "law": 0.008712293634135296
    },
    {
     "r": 20000.0,
     "temperature_gap": 0.002720862186462642,
     "law": 0.002755069152805323
    },
    {
     "r": 2000000.0,
     "temperature_gap": 0.0002751634964160783,
     "law": 0.0002755069152805323
    }
   ]
  },
  {
   "spin": -0.998,
   "inner": 8.99437445480357,
   "K": 1.6476912566883881,
   "rows": [
    {
     "r": 60.0,
     "temperature_gap": 0.060651874246374256,
     "law": 0.05317900664038081
    },
    {
     "r": 200.0,
     "temperature_gap": 0.030553441564328078,
     "law": 0.029127341522653588
    },
    {
     "r": 2000.0,
     "temperature_gap": 0.009307643271766579,
     "law": 0.009210874139718227
    },
    {
     "r": 20000.0,
     "temperature_gap": 0.0029212266594270597,
     "law": 0.002912734152265359
    },
    {
     "r": 2000000.0,
     "temperature_gap": 0.0002913537109801047,
     "law": 0.00029127341522653587
    }
   ]
  }
 ],
 "decay_no_rotation_K": 1.5265838331670776,
 "truncated": [
  {
   "spin": 0.0,
   "inner": 12.0,
   "eta": 0.037749551350623724,
   "eta_from_flux": 0.037749551350623724,
   "eta_last": 0.05719095841793664,
   "extra_if_torque": 0.012207060835662356,
   "torque_profile_equals_whole_disk": 1.0842021724855044e-19,
   "peak": 16.346734998760272,
   "temperature_at_peak_whole_over_truncated": 1.1957645311913194,
   "temperature_far": 1.0157448345761206
  },
  {
   "spin": 0.0,
   "inner": 18.0,
   "eta": 0.026271008879704686,
   "eta_from_flux": 0.026271008879704686,
   "eta_last": 0.05719095841793664,
   "extra_if_torque": 0.014594317707754477,
   "torque_profile_equals_whole_disk": 2.168404344971009e-19,
   "peak": 24.44306342532258,
   "temperature_at_peak_whole_over_truncated": 1.2867936036536034,
   "temperature_far": 1.0281976510747002
  },
  {
   "spin": 0.5,
   "inner": 12.0,
   "eta": 0.03914869895798961,
   "eta_from_flux": 0.03914869895798961,
   "eta_last": 0.08211799333922426,
   "extra_if_torque": 0.020594094311627925,
   "torque_profile_equals_whole_disk": 0.0,
   "peak": 16.240373234562902,
   "temperature_at_peak_whole_over_truncated": 1.2777191938448536,
   "temperature_far": 1.0260743156162293
  },
  {
   "spin": 0.9,
   "inner": 6.0,
   "eta": 0.07740037372037831,
   "eta_from_flux": 0.07740037372037831,
   "eta_last": 0.15575299199446402,
   "extra_if_torque": 0.037263219347226394,
   "torque_profile_equals_whole_disk": 0.0,
   "peak": 8.032707577099101,
   "temperature_at_peak_whole_over_truncated": 1.2652193848150333,
   "temperature_far": 1.0222289201863066
  },
  {
   "spin": 0.998,
   "inner": 6.0,
   "eta": 0.0787649173310547,
   "eta_from_flux": 0.0787649173310547,
   "eta_last": 0.32099416561619887,
   "extra_if_torque": 0.05761015506239161,
   "torque_profile_equals_whole_disk": 0.0,
   "peak": 8.015254913022495,
   "temperature_at_peak_whole_over_truncated": 1.352618753448997,
   "temperature_far": 1.0338181320978355
  },
  {
   "spin": 0.998,
   "inner": 12.0,
   "eta": 0.04027246082852054,
   "eta_from_flux": 0.04027246082852054,
   "eta_last": 0.32099416561619887,
   "extra_if_torque": 0.03978763963208112,
   "torque_profile_equals_whole_disk": 0.0,
   "peak": 16.188063491204232,
   "temperature_at_peak_whole_over_truncated": 1.420578368856214,
   "temperature_far": 1.0486659317893052
  },
  {
   "spin": -0.9,
   "inner": 12.0,
   "eta": 0.03446252770776907,
   "eta_from_flux": 0.03446252770776907,
   "eta_last": 0.03899834564528205,
   "extra_if_torque": 0.0037028365445091597,
   "torque_profile_equals_whole_disk": 2.168404344971009e-19,
   "peak": 16.826799474530546,
   "temperature_at_peak_whole_over_truncated": 1.0793071711549136,
   "temperature_far": 1.0049132478266363
  }
 ],
 "torque_term_against_agol_krolik": 1.6046192152785466e-17,
 "too_near": [
  {
   "spin": 0,
   "inner": 5.4,
   "flux_just_outside": -1.9164779067744226e-06
  },
  {
   "spin": 0,
   "inner": 5.9399999999999995,
   "flux_just_outside": -5.621803611685284e-08
  },
  {
   "spin": 0.9,
   "inner": 2.0887947375856983,
   "flux_just_outside": -9.937166780885343e-05
  },
  {
   "spin": 0.9,
   "inner": 2.297674211344268,
   "flux_just_outside": -2.25496458179305e-06
  }
 ]
}
```

`research/kerr/c/results/light.json`

```json
{
 "raysPerRing": 3872,
 "rings": 20,
 "thorne1974": {
  "0": [
   0.0572,
   0.057
  ],
  "0.9978": [
   0.318,
   0.302
  ],
  "0.9982": [
   0.324,
   0.308
  ]
 },
 "rows": [
  {
   "spin": -0.998,
   "inner": 8.994374454803571,
   "binding": 0.03777362529209327,
   "fromFlux": 0.0377736252920934,
   "even": {
    "afterCapture": 0.037720164842355006,
    "swallowed": 0.0014152851182539254,
    "backOnDisk": 0.009220187292736813,
    "swallowedAtOnce": 0.0014152851182539254,
    "awayAtOnce": 0.9893645275890098
   },
   "limb": {
    "afterCapture": 0.03774206537928585,
    "swallowed": 0.0008355012939188351,
    "backOnDisk": 0.006477693375100312,
    "swallowedAtOnce": 0.0008355012939188351,
    "awayAtOnce": 0.9926868053309813
   },
   "brightestRing": {
    "r": 14.542783878872083,
    "backOnDisk": 0.029633932097048125,
    "swallowedAtOnce": 0.007178924067248918
   }
  },
  {
   "spin": -0.5,
   "inner": 7.554584714512359,
   "binding": 0.04514222695272363,
   "fromFlux": 0.04514222695272384,
   "even": {
    "afterCapture": 0.045037491882677284,
    "swallowed": 0.0023201130541529893,
    "backOnDisk": 0.012158326989084957,
    "swallowedAtOnce": 0.0023201130541529893,
    "awayAtOnce": 0.9855215599567623
   },
   "limb": {
    "afterCapture": 0.045078574167983526,
    "swallowed": 0.0014100497258802249,
    "backOnDisk": 0.00880528088013534,
    "swallowedAtOnce": 0.0014100497258802249,
    "awayAtOnce": 0.9897846693939844
   },
   "brightestRing": {
    "r": 12.140206657902457,
    "backOnDisk": 0.03659995038007048,
    "swallowedAtOnce": 0.011327936222658966
   }
  },
  {
   "spin": 0,
   "inner": 6,
   "binding": 0.057190958417936755,
   "fromFlux": 0.05719095841793662,
   "even": {
    "afterCapture": 0.056952791063756086,
    "swallowed": 0.004164423202004676,
    "backOnDisk": 0.016756661633629478,
    "swallowedAtOnce": 0.004164423202004676,
    "awayAtOnce": 0.9790789151643657
   },
   "limb": {
    "afterCapture": 0.05703869733104534,
    "swallowed": 0.002662327946641393,
    "backOnDisk": 0.012690940769501549,
    "swallowedAtOnce": 0.002662327946641393,
    "awayAtOnce": 0.9846467312838568
   },
   "brightestRing": {
    "r": 9.550928115081849,
    "backOnDisk": 0.0497222501200005,
    "swallowedAtOnce": 0.01930792020867329
   }
  },
  {
   "spin": 0.5,
   "inner": 4.233002529530825,
   "binding": 0.0821179933392242,
   "fromFlux": 0.08211799333922425,
   "even": {
    "afterCapture": 0.08140560462818608,
    "swallowed": 0.008675184110933251,
    "backOnDisk": 0.02730649921307663,
    "swallowedAtOnce": 0.008675184110933251,
    "awayAtOnce": 0.9640183166759906
   },
   "limb": {
    "afterCapture": 0.08162625191173241,
    "swallowed": 0.005988229954188997,
    "backOnDisk": 0.022087423390638915,
    "swallowedAtOnce": 0.005988229954188997,
    "awayAtOnce": 0.9719243466551721
   },
   "brightestRing": {
    "r": 6.615087613854891,
    "backOnDisk": 0.07660862618622502,
    "swallowedAtOnce": 0.03838795630420347
   }
  },
  {
   "spin": 0.9,
   "inner": 2.320883041761887,
   "binding": 0.15575299199446402,
   "fromFlux": 0.1557529919944636,
   "even": {
    "afterCapture": 0.15194704664711195,
    "swallowed": 0.024435776793853985,
    "backOnDisk": 0.060536927359238636,
    "swallowedAtOnce": 0.02271032115608927,
    "awayAtOnce": 0.9167527514846721
   },
   "limb": {
    "afterCapture": 0.15275819669398785,
    "swallowed": 0.019227850856195387,
    "backOnDisk": 0.05479849244605113,
    "swallowedAtOnce": 0.01780757596382309,
    "awayAtOnce": 0.9273939315901257
   },
   "brightestRing": {
    "r": 3.441843330086379,
    "backOnDisk": 0.15910723738636462,
    "swallowedAtOnce": 0.08430376477528091
   }
  },
  {
   "spin": 0.9978,
   "inner": 1.2459230283602132,
   "binding": 0.3181485010192552,
   "fromFlux": 0.31814850044644255,
   "even": {
    "afterCapture": 0.3016633672639347,
    "swallowed": 0.051815844360023705,
    "backOnDisk": 0.17000443016232927,
    "swallowedAtOnce": 0.03951068892381598,
    "awayAtOnce": 0.7904848809138542
   },
   "limb": {
    "afterCapture": 0.3031668832296438,
    "swallowed": 0.04709001361243489,
    "backOnDisk": 0.16978655015977062,
    "swallowedAtOnce": 0.034772609776876844,
    "awayAtOnce": 0.7954408400633518
   },
   "brightestRing": {
    "r": 1.5981136689111315,
    "backOnDisk": 0.5214481937169512,
    "swallowedAtOnce": 0.09404438518549725
   }
  },
  {
   "spin": 0.998,
   "inner": 1.2369706551751833,
   "binding": 0.32099416561620353,
   "fromFlux": 0.3209941648657223,
   "even": {
    "afterCapture": 0.30427324994649657,
    "swallowed": 0.052091024540026794,
    "backOnDisk": 0.17238115566699802,
    "swallowedAtOnce": 0.03959886985843152,
    "awayAtOnce": 0.78801997447457
   },
   "limb": {
    "afterCapture": 0.30576206158406605,
    "swallowed": 0.04745289774357149,
    "backOnDisk": 0.17226065035971183,
    "swallowedAtOnce": 0.03489347324920039,
    "awayAtOnce": 0.7928458763910884
   },
   "brightestRing": {
    "r": 1.5811845899021073,
    "backOnDisk": 0.5307574969113028,
    "swallowedAtOnce": 0.09383559789769261
   }
  },
  {
   "spin": 0.9982,
   "inner": 1.2274945929143901,
   "binding": 0.3240648648951796,
   "fromFlux": 0.3240648638877101,
   "even": {
    "afterCapture": 0.30702622747579217,
    "swallowed": 0.05257785804826371,
    "backOnDisk": 0.17561118886993118,
    "swallowedAtOnce": 0.039596658475300854,
    "awayAtOnce": 0.7847921526547685
   },
   "limb": {
    "afterCapture": 0.3085046587517091,
    "swallowed": 0.048015711883509435,
    "backOnDisk": 0.17567345427616038,
    "swallowedAtOnce": 0.034945120817525196,
    "awayAtOnce": 0.7893814249063139
   },
   "brightestRing": {
    "r": 1.563162661142568,
    "backOnDisk": 0.5449037656056008,
    "swallowedAtOnce": 0.09313839281974946
   }
  },
  {
   "spin": 0,
   "inner": 12,
   "binding": 0.037749551350623634,
   "fromFlux": 0.037749551350623724,
   "even": {
    "afterCapture": 0.03771124972665175,
    "swallowed": 0.0010146246141106235,
    "backOnDisk": 0.0076237641000034065,
    "swallowedAtOnce": 0.0010146246141106235,
    "awayAtOnce": 0.9913616112858858
   },
   "limb": {
    "afterCapture": 0.0377279454542083,
    "swallowed": 0.0005723484291174705,
    "backOnDisk": 0.005170932056684295,
    "swallowedAtOnce": 0.0005723484291174705,
    "awayAtOnce": 0.9942567195141984
   },
   "brightestRing": {
    "r": 16.346734988220522,
    "backOnDisk": 0.02165694033378081,
    "swallowedAtOnce": 0.004836644048736042
   }
  },
  {
   "spin": 0.998,
   "inner": 3.71091196552555,
   "binding": 0.1245865725600851,
   "fromFlux": 0.12458657256008505,
   "even": {
    "afterCapture": 0.1229787131509358,
    "swallowed": 0.01290555937216931,
    "backOnDisk": 0.037976545630739406,
    "swallowedAtOnce": 0.01285484133700361,
    "awayAtOnce": 0.9491686130322569
   },
   "limb": {
    "afterCapture": 0.12342485198245187,
    "swallowed": 0.009324605001657844,
    "backOnDisk": 0.032223431618485704,
    "swallowedAtOnce": 0.009295418577148076,
    "awayAtOnce": 0.9584811498043656
   },
   "brightestRing": {
    "r": 4.892492623083427,
    "backOnDisk": 0.0930542869241855,
    "swallowedAtOnce": 0.04787539249251213
   }
  }
 ]
}
```

`research/kerr/c/results/e17.json`

```json
{
 "settings": {
  "mass": 4300000,
  "spin": 0,
  "eddington": 0.1
 },
 "historical": {
  "sameRate3": 0.230002,
  "samePower3": 0.119523,
  "shown9": -0.165971
 },
 "rows": [
  {
   "inner": 3,
   "shown": 189676.99495850556,
   "relativistic": 154208.73461882203,
   "peakToday": 4.083333333333334,
   "peak": 4.775464057540924,
   "efficiency": 0.057190958417936755,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.08333333333333333,
   "ratio": {
    "shown": 1.230001630110999,
    "sameRate": 1.2300016301109986,
    "samePower": 1.1195225406770537
   },
   "causes": {
    "profile": 1.2300016301109986,
    "accretionRate": 1.0000000000000004
   }
  },
  {
   "inner": 3.5,
   "shown": 168968.04075324096,
   "relativistic": 151089.28007723848,
   "peakToday": 4.763888888888889,
   "peak": 5.048163436607715,
   "efficiency": 0.05508881747693184,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.07142857142857142,
   "ratio": {
    "shown": 1.1183324234973036,
    "sameRate": 1.1288517162685792,
    "samePower": 1.0578760112335928
   },
   "causes": {
    "profile": 1.1288517162685792,
    "accretionRate": 0.9906814219975257
   }
  },
  {
   "inner": 4,
   "shown": 152865.89665579173,
   "relativistic": 144939.71199691686,
   "peakToday": 5.444444444444445,
   "peak": 5.585652505055377,
   "efficiency": 0.05131670194948612,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.0625,
   "ratio": {
    "shown": 1.0546860798167135,
    "sameRate": 1.0836533388141831,
    "samePower": 1.0315375775360112
   },
   "causes": {
    "profile": 1.0836533388141831,
    "accretionRate": 0.973268887789182
   }
  },
  {
   "inner": 4.5,
   "shown": 139941.40060244477,
   "relativistic": 138383.49404308316,
   "peakToday": 6.125,
   "peak": 6.202194225689014,
   "efficiency": 0.047420655584319626,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.05555555555555555,
   "ratio": {
    "shown": 1.0112578929310498,
    "sameRate": 1.0597462282519212,
    "samePower": 1.018619285145262
   },
   "causes": {
    "profile": 1.0597462282519212,
    "accretionRate": 0.9542453334315197
   }
  },
  {
   "inner": 5,
   "shown": 129308.80502712735,
   "relativistic": 132208.21874126847,
   "peakToday": 6.805555555555555,
   "peak": 6.847993887133028,
   "efficiency": 0.043817112532485325,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.05,
   "ratio": {
    "shown": 0.9780693383380705,
    "sameRate": 1.045419385936789,
    "samePower": 1.011483929134221
   },
   "causes": {
    "profile": 1.045419385936789,
    "accretionRate": 0.9355760487085604
   }
  },
  {
   "inner": 6,
   "shown": 112782.61597849503,
   "relativistic": 121532.38102025386,
   "peakToday": 8.166666666666668,
   "peak": 8.173367494110261,
   "efficiency": 0.037749551350623634,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.041666666666666664,
   "ratio": {
    "shown": 0.9280046604180276,
    "sameRate": 1.0295656684002086,
    "samePower": 1.0044650062714648
   },
   "causes": {
    "profile": 1.0295656684002086,
    "accretionRate": 0.9013554830941561
   }
  },
  {
   "inner": 9,
   "shown": 83209.6546399367,
   "relativistic": 99768.27391540539,
   "peakToday": 12.25,
   "peak": 12.221531775947874,
   "efficiency": 0.026271008879704683,
   "efficiencyToday": 0.057190958417936644,
   "efficiencyOfNewton": 0.027777777777777776,
   "ratio": {
    "shown": 0.834029209631221,
    "sameRate": 1.0130804083450826,
    "samePower": 0.9990534634877253
   },
   "causes": {
    "profile": 1.0130804083450826,
    "accretionRate": 0.8232606244884839
   }
  }
 ],
 "signChange": 4.656896428154018,
 "image": [
  {
   "inner": 3,
   "rows": [
    {
     "r": 3.09,
     "newOverOld": 0.12802730335061904
    },
    {
     "r": 3.3000000000000003,
     "newOverOld": 0.36814816899407404
    },
    {
     "r": 3.5999999999999996,
     "newOverOld": 0.6147334983970593
    },
    {
     "r": 4.08,
     "newOverOld": 0.874249310400703
    },
    {
     "r": 4.800000000000001,
     "newOverOld": 1.107885778994963
    },
    {
     "r": 6,
     "newOverOld": 1.3218286309346516
    },
    {
     "r": 9,
     "newOverOld": 1.558436372681276
    },
    {
     "r": 15,
     "newOverOld": 1.73731420985677
    }
   ]
  },
  {
   "inner": 6,
   "rows": [
    {
     "r": 6.18,
     "newOverOld": 0.9987744266743754
    },
    {
     "r": 6.6000000000000005,
     "newOverOld": 0.9988645883612216
    },
    {
     "r": 7.199999999999999,
     "newOverOld": 0.9991624262363247
    },
    {
     "r": 8.16,
     "newOverOld": 0.9999895079051102
    },
    {
     "r": 9.600000000000001,
     "newOverOld": 1.0017754543417614
    },
    {
     "r": 12,
     "newOverOld": 1.0054121975506771
    },
    {
     "r": 18,
     "newOverOld": 1.0146260439674781
    },
    {
     "r": 30,
     "newOverOld": 1.0287625264230797
    }
   ]
  }
 ]
}
```
