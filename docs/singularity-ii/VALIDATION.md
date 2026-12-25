# Protocole de validation

> Critères fixés en phase A. **Les résultats de la phase B sont dans [KERR.md](KERR.md) et [KERR_MATRIX.md](KERR_MATRIX.md).** Aucun seuil n'a été relâché.

Trois familles, séparées dans les fichiers comme dans les rapports :

- **Physique** : le modèle est-il celui des articles ?
- **Numérique** : le calcul est-il assez précis ?
- **Graphique** : l'image a-t-elle changé sans raison ?

**Règle** : une fonction n'est jamais validée par une seconde copie de sa propre formule. La référence vient d'une autre méthode, d'une valeur publiée ou d'une loi de conservation. Les valeurs de référence sont produites par `research/kerr` et figées dans un fichier.

## Paramètres

Spins −0,998 ; −0,9 ; −0,5 ; 0 ; 0,5 ; 0,9 ; 0,998. Inclinaisons 0°, 30°, 60°, 75°, 85°, 89°. **Les 42 combinaisons ont été calculées en phase A, sans valeur invalide ni rayon mal classé : la plage est confirmée**, pour la caméra à 23 r_s. À étendre à 2, 8 et 60 r_s en phase B.

## Physique

| Test | Référence indépendante | Tolérance, et pourquoi | Obtenu en phase A |
| --- | --- | --- | --- |
| Horizon, orbites aux spins 0, 1 et −1 | Valeurs imprimées par BPT : 2, 1 ; 3, 1, 4 ; 6, 1, 9 | 10⁻¹² : formules fermées | Exact |
| Dernière orbite stable | Minimum de E(r), cherché numériquement | 10⁻⁹ | 4 × 10⁻¹¹ |
| Orbites circulaires | u·u = −1 | 10⁻¹² | 1,3 × 10⁻¹⁵ |
| Prograde et rétrograde | Miroir pour la **lumière** seulement : spin −a, trajets retournés. Le disque ne se retourne pas | Identité des trajets ; bords internes différents | Identique ; écart de plus de 3 GM/c² |
| Haut et bas, vus du plan | Symétrie | 10⁻¹² | 8 × 10⁻¹⁶ |
| Retour à Schwarzschild, spin 0 | Déviation exacte par quadrature | 10⁻⁶ rad | 6 × 10⁻⁸ |
| Continuité, spin 10⁻⁶ contre 0 | L'un par l'autre | 10⁻⁴ : rayons critiques | 4 × 10⁻⁵ au pire, 1 × 10⁻⁷ en médiane |
| Décalage de fréquence, spin 0 | Les deux facteurs du shader actuel | 10⁻¹² | 7 × 10⁻¹⁶ |
| **Bord de l'ombre**, taille et forme | Orbites sphériques, Perlick et Tsupko 58. Bord trouvé par dichotomie sur les rayons | 10⁻³ GM/c², un trentième de pixel en 1080p à 23 r_s | 2,9 × 10⁻⁴ sur 216 directions |
| Observateur statique | Même énergie dans toutes les directions | 10⁻¹² | 1,8 × 10⁻¹⁵ |
| Observateur impossible | Refus, dans l'ergosphère | Erreur levée | 2 sur 2 |
| Flux du disque | Intégrale numérique ; Luminet 1979 ; Thorne 1974 | 10⁻⁸ ; 3 et 4 chiffres publiés | 3 × 10⁻¹¹ ; égal ; 0,004983 contre 0,00498 |
| Rendement | Énergie totale rayonnée = 1 − E(r_in) | 10⁻⁶ | Accord à 6 décimales |
| Rendement, lumière avalée déduite | Thorne 1974, tableau 1 | 10⁻³ : trois chiffres publiés | 0,0570 et 0,3017 contre 0,0570 et 0,302 |

## Numérique

| Test | Critère, et pourquoi | Obtenu en phase A |
| --- | --- | --- |
| Équations du trajet | Identiques à celles de BPT par calcul formel | 3 identités sur 3 |
| Convergence | Ordre 4 ± 0,2 | 3,97 à 4,04 |
| Condition nulle, moment cinétique, longueur de n | Moins de 10⁻³ en simple précision au pas 0,1 : dix fois l'attendu | 9 × 10⁻⁵ ; 7 × 10⁻⁶ ; 9 × 10⁻⁷ |
| Shader contre double précision | Sortie : centile 99 sous un demi-pixel en 1080p, soit 3,3 × 10⁻⁴ rad | 9 × 10⁻⁵ au pas 0,1 |
| Capturés et échappés | Zéro erreur à plus de 10⁻³ du bord de l'ombre | 0 sur 60 480, partout |
| Points de retournement | Aucun saut du passage dans le plan entre deux pas de grille | Couvert par la comparaison elliptique |
| Valeurs invalides | Aucune, spins extrêmes et caméra sur l'axe compris | Aucune |
| Trois références d'accord | Mino, Kerr-Schild, elliptique : 10⁻⁸ au centile 99 | 2 × 10⁻⁹ |
| Passages d'unités | Valeurs connues dans les deux unités | Phase B |

**Près du bord de l'ombre, une tolérance fixe n'a pas de sens** : l'erreur y grandit de façon exponentielle avec le nombre de tours. On y contrôle la position du bord, pas chaque rayon.

## Ajouts de la phase B.1

La matrice des 168 configurations ne pouvait pas voir les défauts de la revue : **aucun de ses rayons ne partait tangentiellement, et aucune caméra n'était sous 4 GM/c²**. Ces contrôles sont permanents et indépendants d'elle (`tests/unit/kerr-review.test.ts`).

| Test | Référence indépendante | Critère | Obtenu |
| --- | --- | --- | --- |
| Départs tangentiels, 7 spins, 7 distances, 4 hauteurs, 3 observateurs, 7 directions | Côté de l'orbite critique, et rayon suivi | Aucun désaccord ; indécis sur l'orbite seulement | 0 désaccord |
| Jusqu'à 4 GM/c² : sort, ciel, premier passage | Kerr-Schild, ordre 8 (`inner.py`) | Aucun désaccord ; ciel à 10⁻⁵ rad | 0 sur 5 030, dont 1 632 tangentiels |
| Un seul minimum du potentiel | Balayage du potentiel | Au plus un | Vérifié |
| Bord de l'ombre à 2,5, 3, 4, 6, 16, 46 et 120 GM/c² | Synge 1966, avec la bonne branche | 10⁻¹¹ rad ; 10⁻⁷ à 3, où l'arc sinus est plat | Tenu |
| Bord de l'ombre, 7 spins, jusqu'à 1,02 rayon d'horizon | Capturé d'un côté, échappé de l'autre, à 10⁻⁶ rad | Aucune exception | 0 |
| Frontières `stop` et `until` | Règles de [CONVENTIONS.md](CONVENTIONS.md) ; shader contre TypeScript | Même issue, à un pas près | 324 départs sur 324 |

## Disque relativiste, phase C.1

Tolérances écrites avant les mesures. Détail : [ACCRETION.md](ACCRETION.md).

| Test | Référence indépendante | Critère, et pourquoi | Obtenu |
| --- | --- | --- | --- |
| Flux, 11 spins, 72 disques | Équation 12 en 34 chiffres, depuis la métrique | 10⁻¹² + 32 × 2⁻⁵² / distance relative au bord : ce que le rayon lui-même permet | Tenu, 864 valeurs |
| Flux, contre 15n | Formule fermée | 10⁻¹⁰, à plus de 5 % du bord : elle perd ses chiffres plus près | 7 × 10⁻¹⁴ |
| Lois de conservation | Dérivées numériques | 10⁻⁷ : précision des dérivées | Tenu |
| Énergie totale, sans dimension et en watts | 1 − E(r_in) ; λ L_Edd | 10⁻⁶ : précision de Simpson | Tenu |
| Valeurs imprimées | Luminet 1979, Thorne 1974 | Leur dernier chiffre | Tenu |
| Retour au newtonien | Loi en 1/√r | Terme suivant, en 1/r | Tenu |
| Bord de l'ombre, de 120 GM/c² à 10⁻⁸⁰ rayon d'horizon | 7 152 bords par les orbites sphériques, 240 chiffres | Toujours dans l'encadrement ; 10⁻¹³ si la hauteur est donnée | Tenu |
| Table | Le calcul direct | 10⁻³ sur le flux : un quart de niveau sur 255 | 4 × 10⁻⁴ |

## Graphique

> **Depuis C.2**, l'image a changé volontairement. **Validée le 24 décembre 2026** : `--check` compare le shader aux 19 vues du nouveau disque ; `--phase-a` remet l'ancien profil et doit retrouver les 19 vues d'avant. Mesures : [ACCRETION_VISUAL.md](ACCRETION_VISUAL.md).

- `research/reference` : 19 vues du shader actuel, en flottants, avant halo et grain. Chaque vue est accompagnée de tous ses paramètres : caméra, orientation, champ, définition, qualité, réglages physiques et artistiques, temps de simulation, effets relativistes. Le bruit n'a pas de graine : il est entièrement fixé par son shader.
- `node research/reference/capture.mjs --check` redessine et compare. **Refait deux fois de suite : 19 sur 19 identiques au bit près.** Ailleurs, comparer les images réduites, avec une tolérance de 2 × 10⁻³.
- En phase D : même jeu pour Kerr à spin nul face à Schwarzschild, avec des seuils fixés après examen, puisque le profil du disque aura changé.
- **`research/reference/kerr.mjs --check`** : 29 vues du moteur de Kerr, validées par le fondateur le 25 décembre 2026. **48 vues de référence en tout.** Aucune ne se met à jour sans une anomalie démontrée, un avant et un après, et son accord.
- **Une chose à la fois** : la convergence de la grille se mesure à pas constant, celle du pas à grille constante. Deux films se comparent au même instant, relu dans chaque dessin.
- Le ciel étoilé, le halo et l'interface restent contrôlés par les scénarios de navigateur.
- **Matériel réel** : aucun essai avant le déploiement, par décision du fondateur. La liste est unique : [RELEASE_CHECKLIST.md](../RELEASE_CHECKLIST.md). Un rendu logiciel n'est jamais présenté comme une mesure de carte.

## Ce que ces tests ne diront pas

- Qu'un vrai disque suit ce modèle.
- Que la dérivation sans pôle est bien *présentée*. **Relecture par un physicien demandée.**
- Que l'image est belle : le fondateur en juge.

## Condition nulle, décision du 24 décembre 2026

- **Critère absolu, inchangé** : dérive sous 10⁻³.
- **Pas de référence pour la validation : 0,07.** Il le tient sur 25 910 rayons, 3,4 × 10⁻⁴ au pire. Au pas 0,1 de la qualité Haute, 28 rayons le dépassent, 1,4 × 10⁻³ au pire : **écart connu, non masqué**.
- **Indicateur complémentaire, sans seuil** : la même dérive, rapportée à la taille de ses termes. 3,9 × 10⁻⁵ au pire au pas 0,1. `research/kerr/d/checks.mjs` donne les deux.
