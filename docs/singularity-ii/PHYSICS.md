# Dossier scientifique

> Écrit en phase A, complété en phase B. Unités : G = c = M = 1, voir [CONVENTIONS.md](CONVENTIONS.md). Chaque équation dit d'où elle vient et ce qui a été contrôlé.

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

### La forme retenue, sans singularité polaire

> **Dérivation propre à ce travail : ni publiée, ni relue.** Ses trois identités sont vérifiées par calcul formel (`research/kerr/symbolic.py`) et ses résultats par deux méthodes indépendantes. ChatGPT en a contrôlé la cohérence avec les équations de Kerr en décembre 2026. **Aucune nouveauté mathématique n'est revendiquée** : une forme équivalente a pu être publiée ailleurs, et la relecture d'un physicien reste à faire.

Poser w = 1/r et u = cosθ :

    (w′)² = W(w) = 1 + (a² − λ² − η)w² + 2[(λ − a)² + η]w³ − a²η w⁴

Séparer φ en deux : φ = ψ + χ, avec ψ′ = λ/sin²θ (mouvement sur la sphère) et χ′ = a(2w − aλw²)/(1 − 2w + a²w²) (entraînement seul). L'équation en θ devient θ′² + λ²/sin²θ = η + λ² + a²u² : c'est l'énergie d'un point qui se déplace sur la sphère unité dans le potentiel −a²u²/2. Le vecteur n = (sinθ cosψ, sinθ sinψ, cosθ) obéit donc à :

    n″ = a²u ẑ − (η + λ² + 2a²u²) n
    w″ = W′(w)/2 = w[(a² − λ² − η) + 3((λ − a)² + η)w − 2a²η w²]
    χ′ = a w(2 − aλw)/(1 − 2w + a²w²)    le long du photon, vers le futur ; signe opposé en remontant le temps

*Vérification.* Pour une force dérivant d'un potentiel V sur la sphère unité : n″ = −∇V + (n·∇V)n − |n′|²n. Avec V = −a²u²/2, ∇V = −a²u ẑ, donc n″ = a²uẑ − a²u²n − |n′|²n, et |n′|² = η + λ² + a²u².

Ce que cela apporte :

- **Pas de singularité polaire** : rien ne diverge sur l'axe, et aucune fonction trigonométrique n'est nécessaire pendant le trajet.
- **Des retournements implicites.** Les rayons font toujours demi-tour, en rayon et en latitude. Mais l'équation est du second ordre : la dérivée s'annule et change de signe d'elle-même, sans qu'il faille détecter le point ni choisir une racine.
- **L'infini est à distance finie** : w = 0 est atteint en un temps de Mino fini. L'approximation du champ lointain, nécessaire aujourd'hui, disparaît.
- **À spin nul**, w″ = −λ²w + 3λ²w² (à l'équateur, η = 0) : c'est l'équation de Binet, exacte pour Schwarzschild.
- Une seule division par évaluation, celle de χ′.

### Ce que cette forme ne règle pas

| Point | Ce qui reste vrai | Ce que fait le code |
| --- | --- | --- |
| **L'horizon** | Les coordonnées de Boyer-Lindquist y restent singulières. χ′ y diverge comme 1/Δ : l'azimut n'y a pas de limite, sans que rien de physique ne s'y passe | Arrêt à 1,001 fois l'horizon. Dans un pas, l'entraînement n'est jamais évalué au-delà du point cherché |
| **L'approche de l'horizon** | L'azimut perd en précision avant même l'arrêt | Mesuré plus bas. Le disque commence à 1,16 fois l'horizon, au plus près |
| **L'axe** | L'azimut n'a pas de sens *sur* l'axe : c'est une propriété des coordonnées sphériques. **Rien de physique n'y arrive** : un photon traverse l'axe comme n'importe quel autre endroit | Le trajet passe sans rien remarquer. Seul l'azimut d'un point situé exactement sur l'axe reste indéfini |
| **Les orbites critiques** | Racine double du potentiel radial : toute erreur grandit de façon exponentielle à chaque tour | Aucun pas n'y remédie. Le sort du rayon se décide sans le suivre (plus bas) ; s'il faut le suivre, il peut finir « non résolu » |

**Précision de l'azimut près de l'horizon**, au pas 0,1, loin du bord de l'ombre (shader, simple précision) :

<!-- horizon -->
| r / r₊ | Passages | Médiane (rad) | Centile 99 | Maximum |
| --- | --- | --- | --- | --- |
| 1,001 à 1,01 | 4 | 7,3 × 10⁻⁷ | 0,33 | 0,33 |
| 1,01 à 1,02 | 8 | 3,8 × 10⁻⁴ | 0,018 | 0,018 |
| 1,02 à 1,05 | 47 | 2,7 × 10⁻⁴ | 0,024 | 0,024 |
| 1,05 à 1,1 | 97 | 3,4 × 10⁻⁵ | 0,0067 | 0,0067 |
| 1,1 à 1,2 | 237 | 4,4 × 10⁻⁶ | 0,0017 | 0,002 |
| 1,2 à 1,5 | 986 | 1,1 × 10⁻⁶ | 1,4 × 10⁻⁴ | 9,0 × 10⁻⁴ |
| 1,5 à 100 | 18 250 | 1,0 × 10⁻⁷ | 9,9 × 10⁻⁶ | 6,4 × 10⁻⁵ |
<!-- /horizon -->

### Conditions initiales, signes et sens

1. **Le photon qui arrive.** p est sa quantité de mouvement, dirigée vers le futur. Il arrive à la caméra : son impulsion locale est l'opposé de la ligne de visée. Dans le repère de l'observateur, pour un regard (droite, haut, avant) de longueur 1 et une énergie locale de 1 : p^(r) = +avant, p^(θ) = +haut, p^(φ) = −droite. « Droite » va vers φ croissant, « haut » vers θ décroissant, « avant » vers r décroissant.
2. **Vers le ZAMO.** Poussée de vitesse β le long de φ : E_z = γ(1 + βp^(φ)), p_z^(φ) = γ(p^(φ) + β). Pour un ZAMO, β = 0.
3. **Constantes.** v = √(A/Σ) p_z^(φ) est λ/sin θ, avant normalisation : **c'est v qui est calculé, et non λ divisé par sin θ**, ce qui reste régulier sur l'axe. E = √(ΣΔ/A) E_z + ω v sin θ. Puis λ = v sin θ/E et η = Σ(p^(θ)/E)² + cos²θ (v²/E² − a²).
4. **Sens de l'intégration.** On remonte le temps : toutes les dérivées premières changent de signe, les constantes λ et η gardent le leur.
   - w₀ = 1/r, w₀′ = +√(ΣΔ) p^(r)/(E r²) : positif quand on regarde vers le trou noir ;
   - n₀ = (sin θ cos φ, sin θ sin φ, cos θ) ;
   - n₀′ = −(√Σ p^(θ)/E) e_θ − (v/E) e_φ ;
   - χ₀ = 0, et χ′ = −a w(2 − aλw)/(1 − 2w + a²w²).
5. **Position.** φ = angle(n) + χ. À l'infini, la même somme donne la direction du ciel d'où vient la lumière.

### Le sort d'un rayon, sans le suivre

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

**La tolérance, et pourquoi elle n'est pas arbitraire.** Seul doute possible : |w′| et h égaux à l'arrondi près. L'arrondi se propage selon deux pertes de chiffres connues : la hauteur au-dessus de l'horizon, quand elle est déduite d'un rayon, et l'énergie à l'infini, quand ses deux termes s'annulent presque. `photonFrom` compte l'une et l'autre. Une fois ces pertes comptées, le pire de 12 000 rayons, de 100 rayons d'horizon jusqu'à 10⁻³⁰ au-dessus de lui, face à 120 chiffres, est de **7,7 unités** de 2⁻⁵³. La borne est fixée à 32, soit une marge de quatre. *(Chiffres de C.2.1. En phase B, Δ était calculé autrement : 2,1 unités et une borne de 16, mais avec un facteur de perte bien plus grand près de l'horizon.)* En deçà, la réponse est `undecided`, jamais un sort au hasard. *C'est une borne mesurée et motivée, pas une preuve d'analyse d'erreur.* Premier essai rejeté : 64 unités sans ces facteurs, dépassées jusqu'à 1 200 près de l'horizon.

**Deux conditions implicites, écrites à la demande de la seconde revue.** λ et η sont divisés par l'énergie à l'infini : tout ceci suppose E ≠ 0, et en pratique E > 0. Dans l'ergosphère, un photon peut avoir E ≤ 0. C'est **une branche distincte**, traitée avant ce raisonnement et non par lui : cette lumière ne peut venir du ciel, `photonFrom` la refuse et `shadowEdge` la compte dans l'ombre.

**Une limite reste.** Au bord de l'ombre, à moins de 10⁻¹² près en direction, ce sont λ et η eux-mêmes qui sont arrondis : le verdict est alors celui du rayon arrondi.

### Deux passages dans le plan ne tiennent jamais dans un même pas

> Avis favorable de ChatGPT, décembre 2026. Hypothèses et portée précisées en phase B.1.

**Énoncé.** Sur une solution *exacte*, non contenue dans le plan, deux passages successifs sont séparés d'au moins π/√(η + λ² + a²) en temps de Mino.

**Hypothèses** : |a| < 1 ; λ et η finis et constants ; rayon hors de l'horizon ; −1 ≤ u ≤ 1, avec u = cos θ.

**Démonstration.** u″ = −q u avec q = η + λ² − a² + 2a²u². Comme u² ≤ 1, q ≤ M = η + λ² + a². Et M ≥ 0, car η + λ² + a²u² = |n′|². Le théorème de comparaison de Sturm, contre v″ = −Mv, donne la séparation π/√M. Le pas vaut s/√(max(η + λ², 0) + a² + 1), plus petit que s/√M : il y a donc plus de π/s pas entre deux passages, soit plus de 15 pour s ≤ 0,2.

| Cas dégénéré | Ce qui se passe |
| --- | --- |
| **Coplanaire** : u = u′ = 0 au départ, donc η = 0 | Par unicité de la solution, u reste nul. Le théorème ne s'applique pas : pas de passages isolés. Signalé `coplanar` |
| η = 0, hors du plan | u′ = 0 en u = 0 : le plan ne peut être atteint en un temps fini. Si \|λ\| < \|a\|, le rayon peut s'en approcher sans fin |
| η < 0 | Le plan n'est jamais atteint : on aurait (u′)² = η < 0 |
| η > 0 | (u′)² = η au passage : il est franc, jamais tangent. Un η très petit donne un rayon rasant, qui traverse très en biais |
| M = 0 | Rayon couché sur l'axe (λ = 0, η = −a²), ou radial à spin nul. u ne change pas : aucun passage |

**Ce que la démonstration ne couvre pas.** Elle porte sur la solution continue. Le programme, lui, relie ses points par une cubique, qui peut avoir trois racines. Pour un rayon très rasant, une erreur de calcul comparable à √η pourrait créer ou supprimer un passage. Là, seules les mesures parlent :

- `rays.ts` cherche toutes les racines de la cubique, jusqu'à trois ;
- le shader n'en cherche qu'une par pas ;
- au pas 0,1, sur 36 000 rayons, la liste des passages est celle de la référence, sauf pour 2 dans `rays.ts` (quatre premiers passages comparés) et aucun dans le shader (trois premiers). Les deux exceptions sont un passage au ras de l'horizon, vu ou manqué. Au pas 0,2 : 22 et 1 ; au pas 0,05 : 1 et 0.

### Région photonique et ombre

Les rayons qui tournent sans fin sont sur des orbites sphériques de rayon r_p, entre les deux orbites de la lumière (Perlick et Tsupko 2022, équation 58) :

    λ(r_p) = −[r_p²(r_p − 3) + a²(r_p + 1)] / [a(r_p − 1)]
    η(r_p) = r_p³[4a² − r_p(r_p − 3)²] / [a²(r_p − 1)²]

**Chercher le bord, pour n'importe quel observateur.** `shadowEdge` procède par dichotomie, et une dichotomie suppose un début dans l'ombre, une fin hors de l'ombre et **un seul** bord entre les deux. Autour de la direction « avant » d'un observateur immobile, c'est faux près de la limite statique : le trou noir peut y occuper même la direction opposée. Mesuré sur 7 440 demi-plans : 384 exceptions, toutes là.

La recherche se fait donc dans le **repère principal** (observateur de Carter, vitesse angulaire a/(r² + a²)), puis la direction trouvée est ramenée à l'observateur. Dans ce repère, d'après Perlick et Tsupko 2022, texte entre leurs équations 45 et 46 : droit devant est le rayon principal entrant, droit derrière le rayon principal sortant, et à chaque angle autour de cet axe correspond exactement une orbite sphérique, donc un seul bord. Contrôlé sur 8 736 demi-plans, de 1,01 rayon d'horizon à 120 GM/c² : aucune exception. Conséquence pour l'appelant : l'angle demandé se compte dans ce repère, et le résultat donne la direction dans celui de l'observateur. À spin nul, les deux coïncident.

**Domaine** : tout observateur hors de l'horizon, ergosphère comprise pour un ZAMO. **Par le calcul aussi, depuis C.2.1**, à une condition : tout près de l'horizon, donner la **hauteur** h = r − r₊ et non r.

- *Pourquoi.* r et r₊ y partagent tous leurs chiffres. Une position nommée par son rayon, avec rotation, est donc connue à 2√(1 − a²)/h unités d'arrondi près. Ce n'est pas un défaut du calcul : c'est la question posée qui est imprécise. Sans rotation r₊ = 2 exactement, et rien ne se perd.
- *Δ sans soustraction* : Δ = (r − r₊)(r − r₋) = h (h + 2√(1 − a²)), avec √(1 − a²) = √((1 − a)(1 + a)).
- *Direction.* La dernière fenêtre de ciel a un demi-angle proportionnel à √Δ. On la cherche par t = tan(y/2), y compté depuis la direction opposée au trou noir, sur une échelle logarithmique.
- *Un verdict indécidable n'est pas une position.* La recherche se referme alors des deux côtés, sur le dernier rayon qui s'échappe sûrement et le premier qui tombe sûrement. Résultat : `located`, avec une valeur, si l'encadrement est plus étroit qu'un millionième ; sinon `undetermined`, avec ses bornes seules.
- *Plancher* : h ≥ 10⁻⁸⁰ GM/c², la profondeur contrôlée. En dessous, une erreur.
 Une partie de la lumière que ce dernier reçoit n'a pas d'énergie positive au loin : elle ne peut venir du ciel, et compte dans l'ombre.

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

**Implémentés et contrôlés séparément en phase B** (`observer.ts`) : tétrades, constantes, aller et retour, refus. Le détail à 2, 8, 23 et 60 r_s est dans [KERR.md](KERR.md).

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

> **Réalisé en phase C.1** : démonstration, cas tronqué, contrôles et limites dans [ACCRETION.md](ACCRETION.md), qui fait foi. Ce qui suit est l'étude de la phase A.

### Cinq grandeurs à ne pas confondre

| Grandeur | Définition | À spin nul | À spin 0,998 | Où |
| --- | --- | --- | --- | --- |
| **Rendement de liaison** | 1 − E(r_in) : énergie cédée par la matière jusqu'au bord interne | 5,72 % | 32,1 % | `bindingEfficiency`, phase B |
| **Rendement après capture** | Le même, moins la lumière que le trou noir avale | 5,70 % | 30,4 % | Recherche ; Thorne 1974 pour contrôle |
| **Puissance émise localement** | σT⁴ par face, dans le repère du gaz, par unité de *son* temps | Selon le rayon | Selon le rayon | Phase C |
| **Puissance reçue à l'infini** | La précédente, pondérée par l'énergie des photons et les horloges : c'est elle que compte le rendement | Ṁc² × rendement | Idem | Phase C |
| **Luminosité affichée** | Choix de l'écran : exposition, teinte, halo | Réglage | Réglage | Phase D |

Les deux premières sont des nombres sans dimension, les deux suivantes des watts, la dernière n'est pas une grandeur physique.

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

**Troisième calcul, par ChatGPT, pendant la revue de la phase A** : +23,0002 %, +11,9523 % et −16,5971 %, avec des maximums à 4,0833 et 4,7755 r_s. Les valeurs calculées ici sont les mêmes, à la dernière décimale donnée. Ces chiffres deviennent des références de la phase C.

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
| L.-X. Li, E. R. Zimmerman, R. Narayan, J. E. McClintock 2005, KERRBB, arXiv [astro-ph/0411583](https://arxiv.org/abs/astro-ph/0411583) | **Vérifiée** | § 2 : couple au bord, durcissement. **§ 3.1, rouverte en C.2** : lumière de retour, définitions et chiffres. Lue en partie seulement |
| E. Agol, J. H. Krolik 1999, arXiv [astro-ph/9908049](https://arxiv.org/abs/astro-ph/9908049) | **Vérifiée** | § 2.1, équations 1 à 9, programmées et comparées en C.1 ; résumé, § 2.2. Lue en partie seulement |
| M. Visser 2007, arXiv [0706.0622](https://arxiv.org/abs/0706.0622) | Partielle | Forme de Kerr-Schild |
| S. E. Gralla, A. Lupsasca 2020, « Lensing by Kerr black holes », arXiv [1910.12873](https://arxiv.org/abs/1910.12873) | Partielle | Résumé, 37 à 43 |
| A. Cárdenas-Avendaño et al. 2022, AART, arXiv [2211.07469](https://arxiv.org/abs/2211.07469) ; A. Riazuelo, arXiv [1511.06025](https://arxiv.org/abs/1511.06025) | Partielle | Résumés, et le rendu des étoiles chez Riazuelo |
| R. P. Kerr 1963, Phys. Rev. Lett. 11, 237 | **Non consultée** | Éditeur inaccessible d'ici. Une copie trouvée en ligne vient d'un hébergeur dont les droits ne sont pas établis : non ouverte. Le récit de l'auteur (2007) a été lu à la place |
| B. Carter 1968, Phys. Rev. 174, 1559, [10.1103/PhysRev.174.1559](https://doi.org/10.1103/PhysRev.174.1559) | **Non consultée** | Même situation : une copie aux droits inconnus, non ouverte. La page de l'auteur à l'Observatoire de Paris renvoie vers un serveur non autorisé ici ; d'après sa description, elle ne porte que deux chapitres de sa thèse, pas cet article. Ses résultats sont pris chez BPT |
| I. D. Novikov, K. S. Thorne 1973, dans *Black Holes (Les Astres Occlus)*, p. 343 | **Non consultée** | Livre épuisé, aucune version légale trouvée (Internet Archive, NASA NTRS, recherche web). Le certificat du site de K. Thorne à Caltech n'est pas valable : non consulté. Le modèle est pris chez Page et Thorne, et chez Abramowicz et Fragile |

Les références bibliographiques des trois documents non consultés ont été relevées dans les listes des articles ouverts.

**Au registre de l'application depuis la phase B** : les sept sources qu'une fiche de modèle utilise, chacune avec son vrai statut. Les autres ne servent qu'à la recherche et restent ici.
