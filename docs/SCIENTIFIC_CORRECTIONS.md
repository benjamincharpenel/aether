# Corrections scientifiques

> Écrit à partir de `src/data/corrections.ts` par `npm run docs`. Ne pas modifier à la main : corriger le registre.

Distinct du journal des versions. Seules y figurent les corrections réellement faites et documentées dans le dépôt : l’historique antérieur à la v0.2.1 n’a pas été reconstitué.

## SC-001 : Constantes portées à CODATA 2022

2026-12-22, version 0.2.1.

- **Avant** : CODATA 2018 : σ_T = 6,6524587321 × 10⁻²⁹ m², m_p = 1,67262192369 × 10⁻²⁷ kg.
- **Après** : CODATA 2022 : σ_T = 6,6524587051 × 10⁻²⁹ m², m_p = 1,67262192595 × 10⁻²⁷ kg. Les autres constantes n’ont pas changé.
- **Pourquoi** : Une édition plus récente était publiée.
- **Impact** : Écarts inférieurs à 10⁻⁸, invisibles à l’écran.
- **Références** : P. J. Mohr 2025
- **Tests** : `tests/unit/units.test.ts`

## SC-002 : Ce que GRAVITY a mesuré sur l’étoile S2

2026-12-22, version 0.2.1.

- **Avant** : « La lumière de S2 a montré le décalage gravitationnel prévu. »
- **Après** : Elle porte sur la somme du décalage gravitationnel et de l’effet Doppler transverse.
- **Pourquoi** : C’est ce que dit l’article, une fois ouvert.
- **Impact** : Texte seulement. L’image et les calculs ne changent pas.
- **Références** : GRAVITY Collaboration 2018
- **Tests** : aucun

## SC-003 : La dernière orbite stable

2026-12-22, version 0.2.3.

- **Avant** : « En deçà d’une certaine distance, aucune vitesse ne suffit » pour tourner, à propos du bord du disque à 3 r_s.
- **Après** : À moins de 3 r_s, une orbite circulaire est encore possible mais instable : le moindre écart fait plonger la matière.
- **Pourquoi** : L’ancienne phrase n’est vraie que sous 1,5 r_s. Entre 1,5 et 3 r_s, des orbites instables existent, ce que le niveau Expert disait déjà.
- **Impact** : Texte seulement. L’image et les calculs ne changent pas.
- **Références** : S. M. Carroll 1997
- **Tests** : `tests/unit/physics.test.ts`

## SC-004 : Couleur de 112 étoiles

2026-12-22, version 0.2.3.

- **Avant** : La couleur des 41 487 étoiles était dite mesurée pour toutes.
- **Après** : 112 d’entre elles n’ont pas d’indice de couleur au catalogue et reçoivent celui du Soleil.
- **Pourquoi** : Recomptage à partir du catalogue d’origine.
- **Impact** : Texte seulement. L’image et les calculs ne changent pas.
- **Références** : D. Nash (astronexus)
- **Tests** : `tests/unit/integrity.test.ts`

## SC-005 : Déviation de la lumière à 10 r_s

2026-12-22, version 0.2.3.

- **Avant** : 11,5° « environ », sans dire que la formule sous-estime la valeur.
- **Après** : La valeur est annoncée au premier ordre. Le calcul exact donne 13,5°, soit 18 % de plus.
- **Pourquoi** : À 10 r_s, le terme suivant n’est plus négligeable.
- **Impact** : Libellé et textes. L’image utilisait déjà le calcul complet à cette distance.
- **Références** : J.-P. Luminet 1979
- **Tests** : `tests/unit/geodesic.test.ts`, `tests/unit/integrity.test.ts`

## SC-006 : « Température maximale réelle » du disque

2026-12-22, version 0.2.3.

- **Avant** : La valeur calculée était dite réelle.
- **Après** : Elle est dite « selon le modèle ». L’écart avec la solution relativiste, 23 % de trop au même débit pour un bord interne à 3 r_s, est documenté.
- **Pourquoi** : Le mot voulait la distinguer de la teinte à l’écran, mais il promettait une mesure. C’est le résultat d’un modèle, le disque mince newtonien.
- **Impact** : Texte seulement. L’image et les calculs ne changent pas.
- **Références** : N. I. Shakura 1973 ; D. N. Page 1974 ; J.-P. Luminet 1979
- **Tests** : `tests/unit/integrity.test.ts`

## SC-007 : Sources mieux attribuées

2026-12-22, version 0.2.3.

- **Avant** : Des affirmations sur l’horizon, les trois nombres qui décrivent un trou noir ou la chute libre renvoyaient à l’article de Schwarzschild de 1916.
- **Après** : Elles renvoient à un cours de relativité ouvert et vérifié. L’article de 1916 ne garde que la métrique.
- **Pourquoi** : L’article de 1916 ne traite ni d’horizon ni de trou noir.
- **Impact** : Références seulement.
- **Références** : K. Schwarzschild 1916 ; S. M. Carroll 1997
- **Tests** : `tests/unit/integrity.test.ts`

## SC-008 : Un modèle n’est pas une simple hypothèse

2026-12-22, version 0.2.3.

- **Avant** : La fiche du disque mince et sa formule de température étaient étiquetées « Hypothèse ».
- **Après** : Une fiche dit d’abord ce qu’est le modèle : théorie, approximation, données ou choix artistique. Le disque mince est un modèle théorique ; sa formule, newtonienne, est une approximation. Ses hypothèses restent listées à part.
- **Pourquoi** : Un modèle publié repose sur des hypothèses, mais ne s’y réduit pas : il donne des résultats que l’on peut calculer et comparer.
- **Impact** : Étiquettes seulement. Aucune valeur ni équation ne change.
- **Références** : N. I. Shakura 1973 ; D. N. Page 1974
- **Tests** : `tests/unit/integrity.test.ts`

## SC-009 : Un disque relativiste

2026-12-24, version 0.3.0.

- **Avant** : Profil newtonien, et débit déduit d’un rendement fixe de 5,7 %. À luminosité égale, la température maximale était 23 % trop haute avec un bord interne à 3 r_s, et 17 % trop basse à 9 r_s.
- **Après** : Solution relativiste de Page et Thorne, et rendement qui suit le bord interne. Les deux sont corrigés ensemble : leurs erreurs se compensaient en partie.
- **Pourquoi** : Près du trou noir, la formule newtonienne surestime l’énergie disponible. Et un disque qui s’arrête plus loin change moins de masse en lumière.
- **Impact** : Températures, couleur la plus émise et formules. Sur l’image, la lumière est répartie autrement : bord interne plus sombre, disque plus clair au loin. Exposition, teinte, trajets de la lumière et ombre inchangés.
- **Références** : D. N. Page 1974 ; K. S. Thorne 1974 ; J.-P. Luminet 1979 ; N. I. Shakura 1973
- **Tests** : `tests/unit/accretion.test.ts`, `tests/unit/integrity.test.ts`

## SC-010 : Un trou noir qui peut tourner

2026-12-25, version 0.3.0.

- **Avant** : Le trou noir de la scène ne tournait pas. Loin de lui dans l’image, la lumière du ciel était déviée par une formule approchée : jusqu’à 7,6 × 10⁻³ radian d’écart, vu de 62 r_s.
- **Après** : La lumière est suivie jusqu’au bout dans l’espace-temps d’un trou noir qui peut tourner. À rotation nulle, l’image reste celle d’avant à ces petits écarts près. L’épaisseur du disque, elle, n’est plus dessinée.
- **Pourquoi** : Presque tous les vrais trous noirs tournent sans doute, et la rotation change l’ombre, le disque et ses couleurs.
- **Impact** : Image, mesures, repères, formules et textes. Les cartes graphiques qui refusent ce calcul gardent l’ancienne image et ses valeurs.
- **Références** : R. P. Kerr 1963 ; B. Carter 1968 ; J. M. Bardeen 1972 ; V. Perlick 2022
- **Tests** : `tests/unit/kerr-rays.test.ts`, `tests/unit/kerr-measures.test.ts`, `tests/unit/kerr-shader.test.ts`

## SC-011 : Ce que la rotation permet, et ce qu’elle ne fait pas

2026-12-25, version 0.3.0.

- **Avant** : « Le gaz ne peut pas tourner si près », sous la dernière orbite stable. La « sphère de photons » nommée ainsi même autour d’un trou noir qui tourne. L’ombre couvrant « exactement la moitié du ciel » à 1,5 r_s, sans dire que c’est vrai sans rotation seulement.
- **Après** : Le modèle n’a pas d’orbite circulaire stable aussi près. Avec rotation, on parle de région photonique. Ce qui ne vaut que sans rotation, ou seulement vu de loin, le dit. Les deux tailles de l’horizon sont expliquées, et distinguées de l’ombre.
- **Pourquoi** : Des orbites instables existent sous la dernière orbite stable. Et le curseur compare des trous noirs différents : il n’en fait accélérer aucun.
- **Impact** : Texte seulement. L’image et les calculs ne changent pas.
- **Références** : J. M. Bardeen 1972 ; V. Perlick 2022
- **Tests** : `tests/unit/kerr-measures.test.ts`, `tests/unit/integrity.test.ts`
