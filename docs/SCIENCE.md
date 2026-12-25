# Science

Ce document décrit ce que SINGULARITY calcule, ce qu'il approche et ce qu'il invente. L'onglet Modèle de l'application en donne la version courte.

## Étiquettes

| Étiquette | Sens |
| --- | --- |
| Observé | Mesuré ou détecté, avec une source |
| Calculé | Découle d'équations établies |
| Hypothèse | Repose sur un modèle non confirmé ou incomplet, ou suppose un mécanisme |
| Artistique | Choix visuel, sans valeur physique |
| Approximation | Simplification connue du calcul |

Une définition ou une convention ne porte pas d'étiquette.

**Une fiche de modèle porte autre chose : sa nature.** Modèle théorique, approximation, données observées ou choix artistique. Un modèle théorique repose sur des hypothèses, listées à part, sans être une simple hypothèse. Quatre fiches sont des modèles théoriques : trajets de la lumière, disque mince, décalages, horloge locale. Trois autres portent la rotation : orbites, observateurs, lumière. Le rayonnement de Hawking reste une hypothèse : il est calculé, jamais observé. Le registre des unités et les règles de comparaison sont dans [UNITS.md](UNITS.md).

## Unités

Longueurs en rayons de Schwarzschild, r_s = 2GM/c². Temps en r_s/c. L'image ne dépend donc pas de la masse. Les valeurs en kilomètres, secondes et kelvins sont calculées à part, à partir de GM☉ nominal (UAI 2015, résolution B3) et des constantes CODATA 2022.

## Rotation

Depuis la 0.3.0-dev.10, le trou noir peut tourner. Le spin a = Jc/(GM²) va de −0,998 à +0,998, positif dans le sens du disque. **À toutes les rotations, zéro compris, l'image vient du moteur de Kerr.** Détail : [singularity-ii/KERR.md](singularity-ii/KERR.md), [KERR_D1.md](singularity-ii/KERR_D1.md), [KERR_D3.md](singularity-ii/KERR_D3.md).

- **Trajets** : géodésiques nulles de Kerr, avec une forme des équations sans difficulté aux pôles. Bord de l'ombre donné par un verdict direct, qui sait dire « indéterminé ».
- **Observateur** : immobile par rapport aux étoiles lointaines.
- **Disque** : dans le plan équatorial, toujours dans le même sens. Son bord suit la dernière orbite stable, ou s'arrête plus loin ; jamais plus près. Profil, rendement et température sont recalculés pour chaque rotation.
- **Des trous noirs stationnaires, comparés l'un à l'autre.** Bouger le curseur ne simule pas une évolution.
- **Doppler et gravitation** : leur partage est une convention (observateur sans moment cinétique). Leur produit ne l'est pas.
- **Comparaison avec une rotation nulle** : même masse, même distance r, même instant t. Le bord du disque suit la limite de chaque rotation. Rien n'est interpolé : la transition passe par de vrais trous noirs intermédiaires.
- **Espace entraîné** : schéma à part, ω = 2ar/[(r² + a²)² − a²Δ] dans le plan du disque, pour un observateur sans moment cinétique et le temps d'une horloge lointaine. Sans amplification ni lentille. Une vitesse angulaire n'a de sens qu'avec le temps qui la mesure.
- **Absent** : la lumière que le disque se renvoie. Négligeable jusqu'à 0,9 d'après Cunningham (1976), elle atteint 27 % de l'énergie émise à 0,9999 d'après Li et al. (2005). AETHER trouve 24,6 % avec les mêmes définitions : écart inexpliqué.

Trois traitements de la lumière, tous après le calcul : AETHER, par défaut, artistique ; Photographique ; Scientifique, à exposition fixe. **Le mode Scientifique reste une image** : maximum du disque ramené au même niveau à chaque rotation, teinte choisie, trois couleurs au lieu d'un spectre, halo et courbe de contraste.

**Moteur de secours.** Les parties qui suivent décrivent le premier moteur, sans rotation. Il dessine pendant que l'autre se prépare, et pour de bon si la carte le refuse. Il sert aussi de référence de comparaison.

## Lumière, moteur sans rotation

En coordonnées pseudo-cartésiennes et avec un paramètre affine ramené à l'énergie unité, une géodésique nulle de Schwarzschild suit

    x″ = −(3/2) h² x / |x|⁵,   h = |x × x′| constant,   |x′|² = 1 + h²/r³

C'est exact pour la **forme** du rayon. Restent approchés :

- **L'intégration** : Runge-Kutta d'ordre 4, pas proportionnel au rayon. Écart mesuré avec la solution exacte, pour des périapses de 1,6 à 10 r_s : au plus 4,6 × 10⁻³ rad (0,26°) en qualité Basse, beaucoup moins aux niveaux supérieurs. Le test exige moins de 5 × 10⁻³ rad.
- **Le lointain** : pour un rayon entier, le premier ordre donne 15 % de moins que le calcul exact à 10 r_s et 1,5 % à 100 r_s. Il ne sert à l'image que hors d'une sphère qui contient le disque (au moins 20 r_s). Total : 2 r_s/b. Le raccord est continu à moins d'un pixel en 1080p (test). Vu de 62 r_s, le ciel loin du trou noir est décalé de 7,6 × 10⁻³ rad au plus (mesuré en D.1).
- **Les rayons qui tournent longtemps** autour de 1,5 r_s sont considérés comme capturés quand le nombre maximal de pas est atteint.

La direction de départ est celle vue par un observateur **immobile** à la position de la caméra. L'ombre a donc la taille angulaire de Synge (1966) :

    sin α = (3√3/2) (r_s/r) √(1 − r_s/r)

Contrôle sur l'image rendue, à 12 et 23 r_s : écart inférieur à 3 % (test de bout en bout). Autre contrôle : avec 6,5 × 10⁹ M☉ à 16,8 Mpc, la formule donne pour M87* un diamètre compatible avec l'anneau de 42 ± 3 µas mesuré par l'EHT. L'anneau mesuré n'est pas exactement le bord de l'ombre ; c'est un contrôle d'ordre de grandeur, pas une preuve.

## Disque

- **Mouvement** : orbites circulaires képlériennes, ω = √(1/2r³) en temps lointain, vitesse locale 1/√(2(r−1)), soit c/2 à 3 r_s.
- **Décalages** : facteur gravitationnel √(1−1/r) / √(1−1/r_obs), facteur Doppler √(1−β²) / (1 − ω L), L étant le moment du photon selon l'axe du disque. L'intensité totale est multipliée par la puissance quatrième du produit. La couleur est celle d'un corps noir à la température décalée.
- **Température et éclat** : disque mince relativiste de Page et Thorne 1974, à couple nul au bord interne : aucun frottement n'y transmet de rotation, mais la gravité y agit toujours. Intensité isotrope dans le repère local du gaz. Éclat nul au bord, maximal à 4,8 r_s pour un bord à 3 r_s. **Le maximum est toujours ramené au même niveau à l'écran** : l'image montre une répartition, pas une puissance. L'image lit une table de 256 valeurs (`rendering/diskTable.ts`), que le shader reprend dans `diskFlux()`. **Modifier l'un impose de modifier l'autre.** Démonstration et contrôles : [singularity-ii/ACCRETION.md](singularity-ii/ACCRETION.md).
- **Température maximale, selon le modèle** : le débit se déduit de la luminosité et du rendement 1 − E(r_in), qui suit le bord interne : 5,72 % à 3 r_s, 3,77 % à 6 r_s. Indicative hors de 1 à 30 % de la limite d'Eddington. La luminosité compte toute la lumière émise, y compris celle que le trou noir avale. Au-delà de 3 r_s, l'absence de couple au bord est une approximation. Jusqu'à la 0.2.4, un profil newtonien et un rendement fixe donnaient 23 % de trop à 3 r_s et 17 % de moins à 9 r_s (E-17).
- **Approché** : disque traversé en un point de son plan, sans épaisseur (couche gaussienne, H/r = 0,014, dans le moteur sans rotation), opacité réglable, aucun transfert radiatif, aucun retard de la lumière.
- **Artistique** : filaments, contraste, luminosité absolue, température affichée. Le bruit est entraîné à la vraie vitesse angulaire, mais il est renouvelé périodiquement par fondu, pour ne pas s'enrouler sans fin.

Les interrupteurs Courbure, Doppler et Décalage gravitationnel isolent chaque effet. Une fois l'un d'eux coupé, l'image ne correspond plus à aucune situation physique, ce que le panneau indique.

## Ciel

- Positions, éclats et couleurs de 41 487 étoiles (magnitude ≤ 8) du catalogue HYG v4.1. Indice de couleur solaire quand le catalogue n'en donne pas.
- Température d'après B−V par la formule de Ballesteros (2012), couleur par la loi de Planck et les fonctions CIE 1931 dans l'ajustement de Wyman et al. (2013).
- Le contraste d'éclat est comprimé pour l'écran. Les étoiles sont de petites taches dans une carte cubique : la lentille les étire, alors qu'une vraie étoile resterait ponctuelle et changerait d'éclat.
- Le ciel est celui de la Terre, avec une orientation choisie pour la composition. Aucun trou noir réel n'est reconstitué.
- La Voie lactée suit le vrai plan galactique ; ses nuages sont procéduraux.

Les coefficients des deux ajustements ont été relus dans leurs articles : équation 14 de Ballesteros, tableau 1 de Wyman et al., dont les largeurs sont données par leur inverse. Le second s'écarte au plus de 0,024 de la table CIE 1931 entre 380 et 780 nm. 112 étoiles n'ont pas d'indice de couleur au catalogue et reçoivent celui du Soleil.

## Annotations

Les repères du disque sont placés sur l'image déviée grâce à l'approximation de Beloborodov (2002), corrigée pour un observateur à distance finie. Écart inférieur à 2 % dans les cas testés. Elle ne sert jamais à l'image. **Avec rotation**, elle ne vaut plus : la place d'un nom est cherchée en suivant la lumière, et le contour de l'ombre vient des orbites sphériques de la lumière.

## Horizon, sphère de photons, ombre, anneau

| | Rayon | Nature | Dans la scène |
| --- | --- | --- | --- |
| Horizon des événements | r_s | Lieu, invisible | Cercle en pointillé, à la taille qu'il aurait sans déviation de la lumière |
| Sphère de photons | 1,5 r_s | Lieu, invisible | Cercle en pointillé, même convention |
| Ombre | 2,6 r_s vue de loin | Image : directions d'où ne vient aucune lumière | Cercle plein, taille angulaire exacte de Synge |
| Anneau de photons | Collé au bord de l'ombre | Image très comprimée du disque | Visible dans le rendu |

Les cercles en pointillé sont des repères : ils situent, ils ne montrent pas ce que l'on verrait.

Ce tableau vaut sans rotation. Avec rotation :

| | Ce que l'application affiche |
| --- | --- |
| Horizon | Rayon en coordonnée r, et diamètre d'après son tour à l'équateur, toujours 2 r_s. Aucun cercle |
| Limite statique | 1 r_s dans le plan du disque. Repère en petits points, vu à travers la lentille |
| Région photonique | Les deux orbites circulaires de la lumière, dans le plan. Aucun cercle « à plat » |
| Ombre | Largeur et hauteur, contour calculé. Pas de diamètre |
| Étirement de marée | « Dépend de la chute » : aucun nombre |
| Horloge immobile | −g_tt à la distance et à l'inclinaison de la caméra |

## Formules affichées

Elles sont calculées à partir des paramètres de la scène, en SI et en double précision. Des tests évaluent chaque écriture et la comparent aux fonctions physiques du module. La déviation à 10 r_s et le temps de trajet de la lumière sont des approximations, étiquetées comme telles. L'effet Doppler est donné pour du gaz venant droit vers l'observateur : c'est la valeur extrême, pas celle de chaque point.

## Absent

- Lumière que le disque se renvoie ; évolution de la rotation ; disque incliné sur l'axe du trou noir.
- Matière sous la dernière orbite stable, champs magnétiques, jets, couronne.
- Mouvement de la caméra : elle est immobile à chaque instant, sans aberration ni décalage propre.
- Rayonnement de Hawking : seule sa température théorique est affichée. Il n'a jamais été observé.

## Références et registres

Une information n'a qu'un seul endroit :

| Quoi | Registre | Document écrit à partir du registre |
| --- | --- | --- |
| Sources, et ce qui y a vraiment été vérifié | `src/data/sources.ts` | [SOURCES.md](SOURCES.md) |
| Modèles, hypothèses, domaines de validité | `src/knowledge/models.ts` | [MODELS.md](MODELS.md) |
| Corrections scientifiques | `src/data/corrections.ts` | [SCIENTIFIC_CORRECTIONS.md](SCIENTIFIC_CORRECTIONS.md) |

Chaque affirmation porte une étiquette et renvoie à une source ou à un fondement : un modèle, une formule ou une courte dérivation. Les liens se lisent dans les deux sens (`src/knowledge/trace.ts`), et des tests refusent une affirmation sans appui.

## Contrôles faits en v0.2.3

| Point | Résultat |
| --- | --- |
| Taille de l'ombre | Formule identique à l'équation 14 de Synge |
| Dimensions | Les douze formules dimensionnées sont homogènes ; les autres sont sans dimension ou écrites sans valeurs |
| Invariant de Kretschmann | 12 r_s²/r⁶, refait en calcul formel. Le cours de Carroll imprime une valeur quatre fois plus petite |
| Facteurs Doppler et gravitationnel | Équivalents à l'équation 19 de Luminet, pour un observateur éloigné |
| Profil du disque | Page et Thorne 1974, équations 12 et 15n ; maximum à 9,55 GM/c² chez Luminet 1979 ; valeurs de Thorne 1974 |
| Rendement | 1 − E au bord interne : 5,7 % à 3 r_s ; 42 % à rotation maximale : Bardeen et al., Thorne |
| Constantes | Relues chiffre par chiffre dans CODATA 2022 et la résolution B3 de l'UAI |
| Anneau observé, anneau de photons, ombre | Distingués dans les textes ; intervalles relus dans Gralla et al. |
| Étoiles | Le fichier livré se régénère à l'identique depuis le catalogue |

**Aucun de ces contrôles ne remplace la relecture d'un astrophysicien.**
