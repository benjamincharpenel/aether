# Dossier scientifique

> Phase A de SINGULARITY II. Unités : G = c = M = 1, voir [CONVENTIONS.md](CONVENTIONS.md). Chaque équation dit d'où elle vient et ce qui a été contrôlé.

**Nature** : *exact* (résultat mathématique dans le modèle), *numérique* (solution calculée, erreur connue), *approximation physique*, *simplification graphique*, *artistique*, *observé*.

## 1. L'espace-temps

| Quantité | Équation | Source | Nature |
| --- | --- | --- | --- |
| Métrique | ds² = −(1 − 2r/Σ)dt² − (4ar sin²θ/Σ)dt dφ + (Σ/Δ)dr² + Σdθ² + (r² + a² + 2a²r sin²θ/Σ) sin²θ dφ² | BPT 2.1 | Exact |
| Fonctions | Σ, Δ, A | BPT 2.3 | Exact |
| Entraînement des référentiels | ω = 2ar/A | BPT 2.5 | Exact |
| Horizon extérieur | r₊ = 1 + √(1 − a²) | BPT 2.6 | Exact |
| Limite statique | r₀ = 1 + √(1 − a²cos²θ) | BPT 2.7 | Exact |
| Kerr-Schild | g = η_plat + 2H l l, H = r³/(r⁴ + a²z²) | Visser 2007 | Exact |

BPT désigne Bardeen, Press et Teukolsky 1972.

- **Hypothèses** : vide, stationnaire, axisymétrique, sans charge, |a| < 1. Le disque ne pèse rien.
- **Ergosphère** : entre r₊ et r₀. Rien n'y reste immobile par rapport aux étoiles lointaines. À l'équateur r₀ = 2 quel que soit le spin ; sur l'axe, elle touche l'horizon.
- **Coordonnées.** Boyer-Lindquist : celles des articles, mais singulières sur l'axe et à l'horizon, sans raison physique. Kerr-Schild : régulières aux deux endroits.

![Horizon, ergosphère et disque en coupe](../../research/kerr/figures/meridian.png)

*Coupe verticale en coordonnées cartésiennes de Kerr-Schild. Surfaces géométriques : l'ergosphère et l'horizon ne se voient pas.*

## 2. Orbites circulaires dans le plan du disque

| Quantité | Équation (a porte le signe : a < 0 pour rétrograde) | Source | Nature |
| --- | --- | --- | --- |
| Énergie par unité de masse | E = (r^(3/2) − 2r^(1/2) + a) / (r^(3/4) √(r^(3/2) − 3r^(1/2) + 2a)) | BPT 2.12 | Exact |
| Moment cinétique | L = (r² − 2a r^(1/2) + a²) / (r^(3/4) √(r^(3/2) − 3r^(1/2) + 2a)) | BPT 2.13 | Exact |
| Vitesse angulaire | Ω = 1/(r^(3/2) + a) | BPT 2.16 | Exact |
| Orbite de la lumière | r_ph = 2{1 + cos[⅔ arccos(−a)]} | BPT 2.18 | Exact |
| Dernière orbite stable | r_ms = 3 + Z₂ ∓ √((3 − Z₁)(3 + Z₁ + 2Z₂)), Z₁ = 1 + ∛(1 − a²)(∛(1+a) + ∛(1−a)), Z₂ = √(3a² + Z₁²) | BPT 2.21 | Exact |
| Énergie de liaison à cette orbite | 1 − E(r_ms) | BPT, d'après 2.12 | Exact |

BPT écrivent deux signes, ± pour prograde et rétrograde, avec a ≥ 0. Porter le signe dans a est équivalent, et évite un drapeau de plus.

### Valeurs de référence

| Spin | Horizon | Orbite de la lumière | Dernière orbite stable | En r_s | 1 − E | Rendement, lumière avalée déduite |
| --- | --- | --- | --- | --- | --- | --- |
| −0,998 | 1,0632 | 3,9982 | 8,9944 | 4,497 | 3,78 % | 3,77 % |
| −0,9 | 1,4359 | 3,9103 | 8,7174 | 4,359 | 3,90 % | 3,89 % |
| −0,5 | 1,8660 | 3,5321 | 7,5546 | 3,777 | 4,51 % | 4,50 % |
| 0 | 2 | 3 | 6 | 3 | 5,72 % | 5,70 % |
| +0,5 | 1,8660 | 2,3473 | 4,2330 | 2,117 | 8,21 % | 8,14 % |
| +0,9 | 1,4359 | 1,5579 | 2,3209 | 1,160 | 15,58 % | 15,20 % |
| +0,998 | 1,0632 | 1,0739 | 1,2370 | 0,618 | 32,10 % | 30,42 % |

![Rayons et rendement selon le spin](../../research/kerr/figures/radii.png)

**Le spin maximal réaliste est 0,998.** Thorne 1974 : la lumière du disque avalée par le trou noir freine sa rotation et la bloque vers 0,998. C'est un résultat de modèle, pas une mesure. Il fixe naturellement la borne du futur curseur.

## 3. Trajets de la lumière

Constantes : énergie E, moment cinétique λ = L/E, constante de Carter η = Q/E² (BPT 2.8, μ = 0) :

    η = p_θ²/E² + cos²θ (λ²/sin²θ − a²)

Équations séparées, BPT 2.9 et 2.10, en temps de Mino :

    (dr/dτ)² = R(r) = (r² + a² − aλ)² − Δ[(λ − a)² + η]
    (dθ/dτ)² = Θ(θ) = η + a²cos²θ − λ²cot²θ
    dφ/dτ = a(r² + a² − aλ)/Δ − a + λ/sin²θ

**Source première** : Carter 1968, non consulté ici. Les équations viennent de BPT, et concordent avec Cunningham 1975 (A3 à A5) et Gralla et Lupsasca 2020.

### La forme retenue, sans pôle

> **Dérivation propre à ce travail : ni publiée, ni relue.** Ses trois identités sont vérifiées par calcul formel (`research/kerr/symbolic.py`) et ses résultats par deux méthodes indépendantes. À relire en priorité.

Poser w = 1/r et u = cosθ :

    (w′)² = W(w) = 1 + (a² − λ² − η)w² + 2[(λ − a)² + η]w³ − a²η w⁴

Séparer φ en deux : φ = ψ + χ, avec ψ′ = λ/sin²θ (mouvement sur la sphère) et χ′ = a(2w − aλw²)/(1 − 2w + a²w²) (entraînement seul). L'équation en θ devient θ′² + λ²/sin²θ = η + λ² + a²u² : c'est l'énergie d'un point qui se déplace sur la sphère unité dans le potentiel −a²u²/2. Le vecteur n = (sinθ cosψ, sinθ sinψ, cosθ) obéit donc à :

    n″ = a²u ẑ − (η + λ² + 2a²u²) n
    w″ = W′(w)/2 = w[(a² − λ² − η) + 3((λ − a)² + η)w − 2a²η w²]
    χ′ = a w(2 − aλw)/(1 − 2w + a²w²)

*Vérification.* Pour une force dérivant d'un potentiel V sur la sphère unité : n″ = −∇V + (n·∇V)n − |n′|²n. Avec V = −a²u²/2, ∇V = −a²u ẑ, donc n″ = a²uẑ − a²u²n − |n′|²n, et |n′|² = η + λ² + a²u².

Ce que cela apporte :

- **Pas de pôle** : rien ne diverge sur l'axe, et aucune fonction trigonométrique n'est nécessaire pendant le trajet.
- **Pas de point de retournement à gérer** : l'équation est du second ordre, le signe s'inverse seul.
- **L'infini est à distance finie** : w = 0 est atteint en un temps de Mino fini. L'approximation du champ lointain, nécessaire aujourd'hui, disparaît.
- **À spin nul**, w″ = −λ²w + 3λ²w² (à l'équateur, η = 0) : c'est l'équation de Binet, exacte pour Schwarzschild.
- Une seule division par évaluation, celle de χ′. Elle ne diverge qu'à l'horizon, que les rayons utiles n'atteignent pas.

### Région photonique et ombre

Les rayons qui tournent sans fin sont sur des orbites sphériques de rayon r_p, entre les deux orbites de la lumière (Perlick et Tsupko 2022, équation 58) :

    λ(r_p) = −[r_p²(r_p − 3) + a²(r_p + 1)] / [a(r_p − 1)]
    η(r_p) = r_p³[4a² − r_p(r_p − 3)²] / [a²(r_p − 1)²]

Le bord de l'ombre est l'ensemble des directions qui portent ces constantes. Pour un observateur lointain (Perlick et Tsupko, 57) : α = −λ/sin i, β = ±√(η + a²cos²i − λ²cot²i). **Exact**, à distance finie aussi, à condition de passer par le repère local de l'observateur.

Perlick et Tsupko signalent une coquille dans l'équation 42b de Bardeen 1973.

![Ombres calculées](../../research/kerr/figures/shadows.png)

*L'ombre se décale vers le côté qui s'éloigne et s'aplatit du côté qui s'approche. L'effet s'efface vu de dessus.*

**Décaler l'ombre de Schwarzschild au lieu de la calculer** ne suffit pas. Écart maximal, vu dans le plan, avec un décalage de 2a :

| Spin | 0,1 | 0,3 | 0,5 | 0,9 | 0,998 |
| --- | --- | --- | --- | --- | --- |
| Écart, en part du rayon de l'ombre | 0,06 % | 0,6 % | 1,9 % | 10,6 % | 21,0 % |

## 4. Observateurs

| Observateur | Existe | Moment cinétique | Usage |
| --- | --- | --- | --- |
| Statique | r > r₀ seulement | Non nul si a ≠ 0 | **Première version** : c'est la caméra immobile d'aujourd'hui |
| ZAMO | Partout hors de l'horizon | Nul | Base du calcul. Tourne avec l'espace à la vitesse ω |
| En orbite circulaire | r > r_ph ; stable si r ≥ r_ms | BPT 2.13 | Gaz du disque ; caméra embarquée plus tard |
| En chute libre depuis l'infini | Partout, horizon compris | Au choix | Extension |

**Repère du ZAMO** (BPT 3.2, James et al. A.3) :

    p^(t) = √(A/ΣΔ) (E − ωL)    p^(r) = √(Δ/Σ) p_r    p^(θ) = p_θ/√Σ    p^(φ) = √(Σ/A) L/sinθ

**Du ZAMO à l'observateur statique** : poussée de Lorentz de vitesse β = −ω sinθ A/(Σ√Δ) le long de φ. β atteint 1 à la limite statique : c'est là que l'observateur immobile cesse d'exister. Contrôlé : l'énergie mesurée vaut E/√(1 − 2r/Σ) quelle que soit la direction, à 2 × 10⁻¹⁵ près.

| Distance à l'équateur | Vitesse du statique vu par le ZAMO, a = 0,5 | a = 0,998 | Déplacement maximal du ciel, a = 0,998 |
| --- | --- | --- | --- |
| 2 r_s (minimum d'AETHER) | 0,087 c | 0,166 c | 9,6° |
| 5 r_s | 0,011 c | 0,022 c | 1,3° |
| 23 r_s (vue d'ouverture) | 0,0005 c | 0,001 c | 0,06° |

**Conséquence heureuse : la caméra d'AETHER ne descend pas sous 2 r_s, et la limite statique ne dépasse jamais 1 r_s.** Aucune position actuelle n'est impossible. La première version peut garder l'observateur immobile, sans changer le sens de « immobile ».

**Règle proposée** : sous 1,05 fois la limite statique, un observateur statique est *refusé* par la fonction, qui renvoie une erreur, jamais une valeur. Descendre plus bas demandera un autre observateur, nommé à l'écran.

**Aberration et décalage propres à la caméra.** La même poussée de Lorentz donne les deux. Le déplacement de la caméra quand on tourne autour du trou noir reste un **changement de point de vue** (cinématographique), pas un mouvement physique : sinon le ciel se déformerait à chaque geste. À dire dans l'onglet Modèle, comme aujourd'hui.

## 5. Décalage de fréquence

Pour un gaz en orbite circulaire et un observateur quelconque (Cunningham 1975, A7 à A9) :

    g = ν_reçue/ν_émise = E_obs / [uᵗ(1 − Ωλ)],    uᵗ = (1 + a r^(−3/2)) / √(1 − 3/r + 2a r^(−3/2))

E_obs est l'énergie locale mesurée pour E = 1. Nature : **exact** dans le modèle. À spin nul, égal au produit des deux facteurs du shader actuel, à 7 × 10⁻¹⁶ près.

**Les interrupteurs actuels sont à redéfinir.** « Décalage gravitationnel » et « Doppler » se séparent proprement à spin nul. Avec la rotation, la coupure dépend de l'observateur local choisi. Proposition : partie gravitationnelle = celle d'un émetteur ZAMO, partie Doppler = vitesse du gaz par rapport au ZAMO. C'est une **convention**, à étiqueter.

L'intensité totale varie comme g⁴ et la température comme g, inchangé.

**Retard de la lumière** : dt/dτ = (r² + a²)(r² + a² − aλ)/Δ + a(λ − a sin²θ). Une variable de plus. Extension possible, non retenue pour les phases B à D.

## 6. Le disque relativiste

**Page et Thorne 1974, équations 11b et 12.** Énergie quittant une face, dans le repère du gaz, avec Ṁ le débit de masse :

    F(r) = −(Ṁ/4πr) · Ω′/(E − ΩL)² · ∫ de r_in à r de (E − ΩL) L′ dr

**Forme fermée, équation 15n**, avec x = √r, x₀ = √r_in et x₁, x₂, x₃ les racines de x³ − 3x + 2a :

    F = (3Ṁ/8π) / [r²(x³ − 3x + 2a)] · { x − x₀ − (3/2) a ln(x/x₀)
        − Σ_i 3(x_i − a)² / [x_i(x_i − x_j)(x_i − x_k)] · ln[(x − x_i)/(x₀ − x_i)] }
    x₁ = 2cos[(arccos a − π)/3]   x₂ = 2cos[(arccos a + π)/3]   x₃ = −2cos[(arccos a)/3]

À a = 0, un terme est de la forme 0/0 : il vaut zéro, et le code doit le traiter à part.

**Rendement.** Par conservation (équation 29), l'énergie reçue à l'infini est exactement 1 − E(r_in) si le couple est nul en r_in.

### Contrôles

| Contrôle | Résultat |
| --- | --- |
| Forme fermée contre intégrale numérique, 7 spins, 5 rayons | 3 × 10⁻¹¹ au plus |
| Maximum à spin nul, contre Luminet 1979 | r = 9,551 et 1,146 × 10⁻⁴ : ses valeurs |
| Flux maximal à a = 0,9982, contre Thorne 1974 (figure 3) | 0,004983 contre 0,00498 |
| Énergie totale rayonnée contre 1 − E(r_in), 11 spins et 6 disques tronqués | Accord à toutes les décimales calculées |
| Rendement, lumière avalée déduite, contre Thorne 1974 (tableau 1) | 0,0570 contre 0,0570 ; 0,3017 contre 0,302 |

Le dernier contrôle est le plus fort : il combine le disque, les orbites, le repère du gaz et les points de retournement de la lumière, face à un résultat publié et obtenu autrement.

### Hypothèses, une par une

| Hypothèse | Statut |
| --- | --- |
| Disque mince, dans le plan de l'équateur, orbites circulaires | Valable de 1 à 30 % environ de la limite d'Eddington |
| Stationnaire en moyenne | Hypothèse du modèle |
| Refroidissement par rayonnement, sur place | Hypothèse du modèle |
| Couple nul au bord interne | **Contestée** : Abramowicz et Fragile 2013 (§ 5.3) la disent « remise en cause à plusieurs reprises ». Agol et Krolik 1999, Li et al. 2005 la relâchent |
| Lumière avalée négligée | Coût connu : 0,4 % de l'énergie à spin nul, 5 % à 0,998 |
| Lumière qui retombe sur le disque négligée | Page et Thorne eux-mêmes la jugent « not very reasonable ». Thorne 1974 : environ 30 % des photons des régions internes, à spin élevé |
| Rayonnement de corps noir à la température effective | Li et al. 2005 utilisent un durcissement de 1,7 pour des trous noirs stellaires. Absent d'AETHER |

### Bord tronqué

Le réglage « bord interne » d'AETHER va de 3 à 9 r_s. **La formule reste mathématiquement cohérente** quand on remplace r_ms par r_in : l'énergie est conservée. **Mais la physique change** : elle suppose un couple nul à un endroit où la matière est encore en orbite stable, et une matière qui ne brille plus du tout au-delà. Page et Thorne ne le démontrent que pour r_ms.

Proposition :

- Par défaut, le bord interne **est** la dernière orbite stable, et suit le spin. Modèle théorique.
- Un bord plus lointain reste possible, avec l'étiquette « approximation » et une phrase qui dit pourquoi.
- Un bord plus proche que la dernière orbite stable est impossible.

## 7. L'écart E-17, recalculé

Calcul refait de zéro : autre langage, intégrale numérique au lieu de la formule, recherche directe du maximum. **Les trois valeurs annoncées sont confirmées.**

| Comparaison | Annoncé | Recalculé |
| --- | --- | --- |
| Même débit, bord à 3 r_s | +23 % | **+23,0 %** |
| Même puissance rayonnée, bord à 3 r_s | +12 % | **+12,0 %** |
| Luminosité demandée égale, bord à 9 r_s | −17 % | **−16,6 %** |

| Bord interne | Maximum actuel | Maximum relativiste | η cohérent | Même débit | Même puissance | Affiché aujourd'hui |
| --- | --- | --- | --- | --- | --- | --- |
| 3 r_s | 4,08 r_s | 4,78 r_s | 5,72 % | 1,230 | 1,120 | 1,230 |
| 3,5 r_s | 4,76 | 5,05 | 5,51 % | 1,129 | 1,058 | 1,118 |
| 4 r_s | 5,44 | 5,59 | 5,13 % | 1,084 | 1,032 | 1,055 |
| 5 r_s | 6,81 | 6,85 | 4,38 % | 1,045 | 1,011 | 0,978 |
| 6 r_s | 8,17 | 8,17 | 3,77 % | 1,030 | 1,004 | 0,928 |
| 9 r_s | 12,25 | 12,22 | 2,63 % | 1,013 | 0,999 | 0,834 |

Rapports de température, calcul actuel sur calcul relativiste. L'erreur s'annule vers 4,6 r_s, puis change de signe.

![Profils et écarts](../../research/kerr/figures/e17.png)

**Un ajout au dossier de la v0.2.3** : loin du trou noir, le profil newtonien ne rejoint le relativiste que lentement. À débit égal et bord à 3 r_s, l'écart est encore de 9 % à 10 r_s, 5 % à 30 r_s et 3 % à 100 r_s. Le test n° 4 de [DISK_PROFILE.md](../DISK_PROFILE.md), « moins de 1 % au-delà d'un certain rayon », ne serait satisfait que très loin : le remplacer par une loi de décroissance.

### Traitement conjoint proposé

| Quantité | Règle |
| --- | --- |
| Spin a | Réglage physique, −0,998 à 0,998 |
| Bord interne | r_ms(a) par défaut |
| Rendement | η = 1 − E(r_in), affiché. La lumière avalée est mentionnée, pas déduite |
| Débit | Ṁ = λ_Edd L_Edd/(ηc²) : la luminosité demandée reste le réglage |
| Profil | Page et Thorne, par une table d'une ligne calculée sur le processeur |
| Température effective affichée | Maximum du profil, en kelvins |
| Température de la teinte à l'écran | Réglage artistique, séparé, comme aujourd'hui |
| Spectre | Corps noir décalé de g, sans durcissement, dit dans la fiche du modèle |

**Température maximale selon le spin** :

| Spin | −0,998 | −0,5 | 0 | +0,5 | +0,9 | +0,998 |
| --- | --- | --- | --- | --- | --- | --- |
| À même débit | ×0,72 | ×0,83 | 1 | ×1,33 | ×2,23 | ×4,32 |
| À même luminosité | ×0,80 | ×0,88 | 1 | ×1,21 | ×1,74 | ×2,81 |

**E-17 reste ouvert** jusqu'à la réalisation et à la validation de la phase C.

## 8. Sources

*Vérifiée* : document ouvert, équations retrouvées. *Partielle* : ouvert, seules les parties citées ont été lues. *Non consultée* : rien n'en est tiré directement.

| Référence | Statut | Ce qui y a été lu |
| --- | --- | --- |
| J. M. Bardeen, W. H. Press, S. A. Teukolsky 1972, ApJ 178, 347, [10.1086/151796](https://doi.org/10.1086/151796) | **Vérifiée** | 2.1 à 2.21, 3.1, 3.2, dans le document numérisé |
| D. N. Page, K. S. Thorne 1974, ApJ 191, 499, [10.1086/152990](https://doi.org/10.1086/152990) | **Vérifiée** | Hypothèses (§ II), 7 à 12, 15n, 21 à 29 |
| K. S. Thorne 1974, ApJ 191, 507, [10.1086/152991](https://doi.org/10.1086/152991) | **Vérifiée** | Limite 0,998, tableau 1, flux maximal de la figure 3. *DOI déduit de la série, non contrôlé* |
| C. T. Cunningham 1975, ApJ 202, 788, [10.1086/154033](https://doi.org/10.1086/154033) | **Vérifiée** | A5 à A14 |
| V. Perlick, O. Yu. Tsupko 2022, arXiv [2105.07101](https://arxiv.org/abs/2105.07101) | **Vérifiée** | 44 à 58, tableau I. Déjà au registre |
| S. E. Gralla, A. Lupsasca 2020, « Null geodesics of the Kerr exterior », arXiv [1910.12881](https://arxiv.org/abs/1910.12881) v3 | **Vérifiée** | 19, 38, 95, B13, B35 à B59 : programmées et comparées |
| J.-P. Luminet 1979, A&A 75, 228 | **Vérifiée** en v0.2.3 | Valeurs du maximum. Coquille √3/3 dans son équation 15 |
| M. A. Abramowicz, P. C. Fragile 2013, arXiv [1104.5499](https://arxiv.org/abs/1104.5499) | Partielle | § 5.3, conditions au bord interne |
| O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne 2015, arXiv [1502.03808](https://arxiv.org/abs/1502.03808) | Partielle | § 1 et 2, annexe A.1 à A.3 |
| C. T. Cunningham, J. M. Bardeen 1973, ApJ 183, 237 | Partielle | Résumé |
| J. Dexter, E. Agol 2009, arXiv [0903.0620](https://arxiv.org/abs/0903.0620) | Partielle | Introduction, § 5 (précision et vitesse) |
| C. Chan, D. Psaltis, F. Özel 2013, GRay, arXiv [1303.5057](https://arxiv.org/abs/1303.5057) | Partielle | Méthode, difficulté au pôle, mesures |
| H.-Y. Pu et al. 2016, Odyssey, arXiv [1601.02063](https://arxiv.org/abs/1601.02063) | Partielle | Méthode, mesures |
| L.-X. Li et al. 2005, KERRBB, arXiv [astro-ph/0411583](https://arxiv.org/abs/astro-ph/0411583) | Partielle | Résumé, § 2 : couple au bord, durcissement |
| E. Agol, J. H. Krolik 1999, arXiv [astro-ph/9908049](https://arxiv.org/abs/astro-ph/9908049) | Partielle | Résumé, § 2.2 |
| M. Visser 2007, arXiv [0706.0622](https://arxiv.org/abs/0706.0622) | Partielle | Forme de Kerr-Schild |
| S. E. Gralla, A. Lupsasca 2020, « Lensing by Kerr black holes », arXiv [1910.12873](https://arxiv.org/abs/1910.12873) | Partielle | Résumé, 37 à 43 |
| A. Cárdenas-Avendaño et al. 2022, AART, arXiv [2211.07469](https://arxiv.org/abs/2211.07469) ; A. Riazuelo, arXiv [1511.06025](https://arxiv.org/abs/1511.06025) | Partielle | Résumés, et le rendu des étoiles chez Riazuelo |
| R. P. Kerr 1963, Phys. Rev. Lett. 11, 237 | **Non consultée** | Site de l'éditeur inaccessible d'ici |
| B. Carter 1968, Phys. Rev. 174, 1559, [10.1103/PhysRev.174.1559](https://doi.org/10.1103/PhysRev.174.1559) | **Non consultée** | Idem. Ses résultats sont pris chez BPT |
| I. D. Novikov, K. S. Thorne 1973, dans *Black Holes (Les Astres Occlus)*, p. 343 | **Non consultée** | Livre. Le modèle est pris chez Page et Thorne, et chez Abramowicz et Fragile |

Les références bibliographiques des trois documents non consultés ont été relevées dans les listes des articles ouverts.

**Ces sources ne sont pas encore au registre de l'application.** `src/data/sources.ts` est affiché dans Open Knowledge : l'enrichir changerait la version validée. Elles y entreront en phase B, avec les affirmations qu'elles appuient.
