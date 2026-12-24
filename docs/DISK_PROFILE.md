# Profil relativiste du disque : préparation

> **Le modèle est écrit et testé depuis la phase C.1** : [singularity-ii/ACCRETION.md](singularity-ii/ACCRETION.md), qui fait foi pour les calculs. **À l'image depuis C.2** : [singularity-ii/ACCRETION_VISUAL.md](singularity-ii/ACCRETION_VISUAL.md). E-17 est fermé : images validées par le fondateur le 24 décembre 2026. Ce document garde la préparation, et la liste des huit comparaisons.

Rayons en rayons de Schwarzschild, r_s = 2GM/c². Trou noir sans rotation. Chiffres recalculés le 22 décembre 2026.

## Deux modèles

**Aujourd'hui, newtonien.** Shakura et Sunyaev 1973, équation 2.6. Énergie rayonnée par chaque face, dans le référentiel du gaz :

```
F = (3GMṀ / 8πr³) · [1 − √(r_in/r)]        T = (F/σ)^(1/4)
```

**Envisagé, relativiste.** Page et Thorne 1974, équations 11b, 12 et 15n. Avec x = √(rc²/GM) = √(2r/r_s) et x₀ = √6 à la dernière orbite stable :

```
F = (3Ṁc⁶ / 8πG²M²) · 1/(x⁵(x² − 3)) · { x − x₀ + (√3/2) ln[ (x + √3)(x₀ − √3) / ((x − √3)(x₀ + √3)) ] }
```

C'est l'équation 15n sans rotation. Le coefficient √3/2 a été contrôlé de trois façons : l'équation générale de Page et Thorne, l'intégrale de leur équation 12 refaite numériquement, et les valeurs publiées par Luminet 1979 (maximum vers r = 9,55 GM/c², soit 1,146 × 10⁻⁴). L'équation 15 de Luminet imprime √3/3, qui ne redonne pas ses propres valeurs.

Les deux articles ont été ouverts et lus. Détail dans [SOURCES.md](SOURCES.md).

## Conditions de validité

- Disque mince, stationnaire en moyenne, dans le plan de l'équateur ; gaz sur des orbites circulaires géodésiques.
- Débit de 1 à 30 % environ de la limite d'Eddington, comme aujourd'hui.
- Couple nul à la dernière orbite stable. Les auteurs signalent que des champs magnétiques intenses pourraient changer ce point, surtout tout près du bord.
- Lumière que le disque se renvoie négligée. Les auteurs eux-mêmes jugent cette hypothèse peu raisonnable.
- **Bord interne à 3 r_s.** Le réglage d'AETHER va jusqu'à 9 r_s. Changer la constante d'intégration donne une formule pour un disque tronqué, mais cette extension n'est pas dans l'article : à étiqueter comme approximation, ou à appuyer sur une autre source.

## D'où viennent les 23 %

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

## Rendement, débit et profil : une incohérence à lever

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

## Conséquences sur l'image

Dans le shader, la température affichée est un réglage visuel, et l'éclat suit sa puissance quatrième. Le profil est ramené à 1 à son maximum. Remplacer le profil change donc la **répartition** de la lumière, pas la teinte générale. À température affichée égale, avant exposition et textures :

| Rayon | 3,2 r_s | 3,5 r_s | 4 r_s | 5 r_s | 6 r_s | 10 r_s | 15 r_s |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Éclat relativiste / actuel | 0,26 | 0,54 | 0,84 | 1,15 | 1,32 | 1,60 | 1,74 |

On attend un liseré interne plus sombre et plus étroit en lumière, un maximum plus lointain et un disque externe plus clair. Le côté qui s'approche restera dominant. L'exposition et le halo devront peut-être être réglés de nouveau : **c'est l'identité visuelle, donc une décision du fondateur.** Coût de calcul : au moins un logarithme de plus par passage dans le disque, à mesurer.

Changeront aussi : la température maximale et la longueur d'onde affichées dans Expérimenter, la formule du disque, l'Atlas, l'onglet Modèle et la fiche du modèle.

## Tests scientifiques nécessaires

1. Maximum à 9,55 GM/c² et flux de 1,146 × 10⁻⁴ (Luminet 1979). *Existe déjà.*
2. Accord entre la formule et l'intégrale de l'équation 12. *Existe déjà.*
3. Énergie totale à l'infini égale à η(r_in), pour plusieurs bords internes.
4. Retour au profil newtonien loin du trou noir, par une loi de décroissance. *L'ancien critère, « moins de 1 % au-delà d'un certain rayon », ne serait satisfait que très loin : l'écart est encore de 3 % à 100 r_s.*
5. Flux nul au bord interne, positif ensuite, sans valeur invalide en simple précision près du bord.
6. Accord entre le shader et son double TypeScript, sur toute la plage de réglages.
7. Accord entre la valeur affichée, la formule de l'Atlas et le profil dessiné.
8. Taille de l'ombre et trajets de la lumière inchangés.
9. Relecture par un spécialiste, avant toute présentation comme acquis.

## Comparaisons à soumettre au fondateur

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
