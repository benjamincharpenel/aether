# Conventions du moteur de Kerr

> Validées par le fondateur et appliquées en phase B. Depuis C.2, `src/core/physics/units.ts` sert aussi au disque affiché, à spin nul ; `src/modules/singularity/physics/kerr/` ne sert, depuis D.1, qu'au moteur de diagnostic.

## Unités

| Grandeur | Moteur de Kerr | AETHER aujourd'hui, et à l'écran | Passage |
| --- | --- | --- | --- |
| Longueur | **M** = GM/c², rayon gravitationnel | **r_s** = 2GM/c² | r[M] = 2 · r[r_s] |
| Temps | GM/c³ | r_s/c | t[M] = 2 · t[r_s/c] |
| Vitesse angulaire | c³/GM | c/r_s | Ω[M] = Ω[r_s] / 2 |
| Paramètre d'impact, moment cinétique du photon par unité d'énergie (λ) | M | r_s | λ[M] = 2 · λ[r_s] |
| Constante de Carter réduite (η) | M² | r_s² | η[M] = 4 · η[r_s] |
| Spin | a = Jc/(GM²), sans dimension, entre −1 et 1 | absent | Rotation dimensionnée : J/(Mc) = a · GM/c² |

**Pourquoi changer d'unité.** Toutes les sources de Kerr écrivent en GM/c². Les réécrire en r_s mettrait un facteur 2 ou 4 dans chaque équation, sans contrôle possible face aux articles. **L'interface, les textes et les réglages restent en r_s.**

**Contre l'erreur de facteur deux** :

1. Une seule paire de fonctions de passage, dans un seul fichier.
2. Des types distincts en TypeScript (`LengthM`, `LengthRs`, `TimeM`, `RateM`…). *Correction d'une affirmation de la phase A* : additionner deux unités compile, TypeScript ne sachant pas l'interdire. Mais la somme redevient un nombre nu, refusé partout où une unité est attendue. Un test le vérifie.
3. Un suffixe obligatoire dans les shaders : `rM`, `rS`.
4. Des entrées contrôlées : une longueur négative, un spin au-delà de 0,998, un nombre infini ou invalide lèvent une erreur.
5. Des tests avec des valeurs connues dans les deux unités : horizon 2 M = 1 r_s, dernière orbite stable 6 M = 3 r_s, sphère de photons 3 M = 1,5 r_s, bord de l'ombre √27 M = 2,598 r_s, vitesse angulaire à 3 r_s, face au moteur actuel.

**SI** : GM☉ nominal (UAI 2015, B3) et constantes CODATA 2022, déjà dans `src/core/physics/constants.ts`. GM/c² vaut 1 476,6 m par masse solaire.

## Géométrie

| Point | Convention |
| --- | --- |
| Signature | (−, +, +, +), comme Bardeen, Press et Teukolsky 1972 |
| Coordonnées | Boyer-Lindquist (t, r, θ, φ). Kerr-Schild cartésiennes pour la référence indépendante |
| Fonctions | Σ = r² + a²cos²θ ; Δ = r² − 2r + a² ; A = (r² + a²)² − a²Δ sin²θ |
| Énergie, moment cinétique | E = −p_t, L = p_φ ; λ = L/E ; η = Q/E² |
| Temps de Mino | dτ = E dλ_affine / Σ : le long d'un rayon, dr/dτ = Σ dr/dλ_affine / E |

## Axes et sens de rotation

- **Le disque tourne toujours autour de +y**, dans le sens de l'azimut croissant de la caméra. C'est déjà le cas aujourd'hui.
- **Le signe du spin est celui du trou noir par rapport au disque.** a > 0 : même sens (prograde). a < 0 : sens contraire (rétrograde). Le disque ne change donc jamais de sens à l'écran.
- **Scène vers Boyer-Lindquist** : X = z, Y = x, Z = y. C'est une permutation circulaire, donc l'orientation est conservée, et φ est exactement l'azimut de la caméra.
- **Inverser le spin retourne les trajets de la lumière comme dans un miroir, pas l'image.** Le disque, lui, continue de tourner dans le même sens : sa dernière orbite stable se déplace, et le côté lumineux reste le même. Un spin −a ne donne donc jamais l'image miroir d'un spin +a. Les tests vérifient les deux points.

## Partage entre Doppler et gravitation

Le facteur total g = ν_reçue/ν_émise est unique. Son partage ne l'est pas. AETHER prend, à l'endroit du gaz, l'observateur sans moment cinétique, dont l'horloge bat à α = √(ΣΔ/A) :

- **gravitation** : α, rapporté à l'observateur final ;
- **Doppler** : tout le reste, donc la vitesse du gaz mesurée par cet observateur *et* l'entraînement, 1 − ωλ.

À spin nul, c'est le partage habituel, √(1 − r_s/r) et √(1 − β²)/(1 − ΩL). Couper un effet remplace son facteur par 1 : c'est une expérience pédagogique, dite comme telle. Le produit des deux est toujours g, à l'arrondi près.

**Couper la courbure** suit la lumière autour d'un trou noir 10⁵ fois moins massif, vu d'autant plus loin : la lumière y va presque droit. Elle tourne encore de 4 × 10⁻⁵/b radian, b étant sa distance de passage en GM/c² : 0,06 pixel au pire sur un écran de 1 080 pixels de haut, contre l'horizon d'un trou noir presque extrême ([KERR_D31.md](KERR_D31.md), § 6). La transition passe par de vrais trous noirs. Le disque, ses vitesses et son flux restent ceux du trou noir choisi.

## Observateur

| Point | Convention |
| --- | --- |
| Position | (r, θ, φ) de Boyer-Lindquist |
| Distance affichée | r, **une coordonnée et non une distance mesurée à la règle** |
| Inclinaison | θ, angle depuis l'axe de rotation : 0° à la verticale, 90° dans le plan. L'interface affiche déjà la hauteur au-dessus du plan, 90° − θ |
| État de mouvement | **Immobile par rapport aux étoiles lointaines** (statique), tant que r dépasse la limite statique |
| Repère local | Tétrade orthonormée de l'observateur sans moment cinétique (ZAMO), puis poussée de Lorentz vers l'observateur voulu |

**L'axe.** Le tableau des tétrades de `observer.ts` divise par sin θ : il est singulier sur l'axe parce que l'azimut l'est. C'est le tableau qui a une limite, pas la lumière ni l'observateur. `photonFrom` et `rays.ts` n'en ont pas besoin.

**ZAMO** : gardé comme référence physique et numérique. **Repère principal** : outil interne de `shadowEdge`, jamais une caméra.

## Frontières d'un trajet

Un rayon vit entre deux surfaces r = constante, `stop` et `until`, **toutes deux comprises**. Règle fixée en phase B.1 :

| Départ | Traitement |
| --- | --- |
| Sur une surface, vers l'extérieur du domaine | Fini tout de suite, zéro pas. `until` : échappé, avec la direction de départ. `stop` : capturé |
| Sur une surface, vers l'intérieur | Suivi. S'il revient, il finit là |
| Sur une surface, sans vitesse radiale | L'accélération w″ décide. Si elle est nulle aussi, orbite circulaire : suivi jusqu'à épuisement, non résolu |
| Hors du domaine | **Erreur**. La question n'a pas de réponse, et épuiser le budget le cachait |
| `stop` ≥ `until`, ou `stop` sur l'horizon ou dessous | Erreur |
| Passage dans le plan exactement sur la surface | Compté : la surface est comprise. À l'arrondi près, il est vu une fois ou pas du tout, jamais deux |

Le shader de diagnostic suit les mêmes règles et rend un code « départ invalide » au lieu d'une erreur. *Une limite lui est propre* : il ne regarde que la fin de chaque pas. Un rayon qui effleurerait une surface `stop` placée loin de l'horizon et ressortirait dans le même pas lui échapperait ; `rays.ts` le voit. Avec l'arrêt par défaut, au ras de l'horizon, aucun rayon ne fait cela.

La forme r = constante n'est plus une sphère quand a ≠ 0 : c'est un ellipsoïde aplati. Près de l'axe, à r égal, on est plus près du centre que dans le plan, dans l'image cartésienne de Kerr-Schild.

**Distance propre et distance coordonnée.** Dans le plan équatorial, entre deux rayons voisins : dℓ = r dr/√Δ. Elle dépasse toujours dr hors de l'horizon. Aucune distance propre n'est affichée aujourd'hui, et il ne faudra pas appeler « distance » autre chose que r sans le dire.

## Temps de simulation

Le temps de la scène est le **temps coordonné** t, celui d'une horloge très lointaine. Tout le disque est montré au même t : le retard de la lumière reste ignoré, comme aujourd'hui. La période d'une orbite est 2π/Ω, avec Ω = 1/(r^(3/2) + a).

**Espace entraîné.** ω = 2ar/[(r² + a²)² − a²Δ], vitesse angulaire dφ/dt d'un observateur sans moment cinétique dans le plan équatorial. Même signe que la rotation, zéro à l'arrêt, a/(2r₊) sur l'horizon, ≈ 2a/r³ au loin. Valable sous la limite statique, où toute vitesse permise a ce signe. Le schéma de l'application dessine la coordonnée r, à l'échelle, vue du côté d'où le gaz tourne à l'envers des aiguilles d'une montre.

**Comparer.** Deux rotations se comparent à même M, même r et même t. Le même r n'est pas la même distance propre : l'écart est d'ordre a² et n'est pas corrigé.

## Ce que mesure l'observateur

| Quantité | Coordonnée ou mesurée |
| --- | --- |
| r, θ, φ, t, Ω | Coordonnées |
| Direction d'un rayon, taille de l'ombre, fréquence reçue, rythme de son horloge | Mesurées dans son repère local |
| Température du gaz | Mesurée dans le repère du gaz |
| λ, η | Constantes du photon, valables partout |
