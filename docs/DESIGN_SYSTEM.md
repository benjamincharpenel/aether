# Design system

Source de vérité : `src/styles/tokens.css`. Ce document explique l'apparence ; le comportement est dans [UX_GUIDELINES.md](UX_GUIDELINES.md).

> **« L'émerveillement précède la connaissance. »**

L'intention est dans [ART_DIRECTION.md](ART_DIRECTION.md), l'audit de départ dans [VISUAL_AUDIT.md](VISUAL_AUDIT.md).

**Règle.** Aucune feuille de style ne contient de couleur : un test le vérifie, ainsi que l'existence de chaque jeton utilisé.

## Couleurs

| Palette | Valeur | Rôles |
| --- | --- | --- |
| Void | `#050609` | `--background` |
| Obsidian | `#11151D` | `--surface` |
| Starlight | `#EDEFF4` | `--text`, fond du bouton principal |
| Mist | `#A5ABB8` | `--text-dim` |
| Celestial | `#B8D5F5` | `--accent` : focus, valeur que l'on règle, interrupteur allumé |
| Ember | `#EBC59F` | `--warm` : « où regarder », ce qui est artistique ou approché, élément désigné par la visite |

S'y ajoutent `--text-soft`, `--text-over-scene`, `--text-off` et `--text-inverse` (texte sur fond clair).

**Contraste.** Au moins 4,5:1 pour le texte des panneaux, des barres et des infobulles, calculé avec **un disque blanc derrière la surface** (`tests/unit/aura.test.ts`).

## Matière et profondeur

| Niveau | Jeton | Usage |
| --- | --- | --- |
| Creux | `--well` | Groupes dans un panneau, champs |
| Barre | `--float-fill`, `--lift-1` | Navigation, commandes, mesures |
| Panneau | `--panel-fill`, `--lift-2` | Panneau, dialogues |
| Infobulle | `--popover-fill`, `--lift-2` | Explications, cartes de la visite |

- **Verre** : le réglage « Surfaces en verre » pose `data-material='glass'` sur la racine. `--glass` vaut `none` sinon. Une feuille ne doit jamais écrire `backdrop-filter` autrement qu'avec ce jeton (vérifié par test).
- Moins de transparence ou plus de contraste demandés au système : surfaces opaques, filets plus visibles.
- Les filets (`--line`) sont rares. On sépare d'abord par l'espace, puis par un creux.

## États

`--hover`, `--press`, `--plate` : une plaque de lumière de plus en plus dense. L'état actif a toujours une plaque **et** un texte plus gras, ou une icône. Indisponible : pas de plaque, `--text-off` ou `--text-dim`, et des mots qui le disent.

## Typographie

Une famille, Poppins, dans `--sans`. Aucune graisse ni police propre à un composant (vérifié par test).

| Graisse | Valeur | Usage |
| --- | --- | --- |
| `--w-title`, `--w-question` | 500 | Titres, questions, noms d'articles, nom du lieu |
| `--w-strong` | 500 | Boutons, choix actif, nom d'un réglage |
| `--w-voice`, `--w-label`, `--w-text` | 400 | Accroches, navigation, valeurs, lecture |

| Usage | Jeton |
| --- | --- |
| Titre d'écran, nom de lieu | `--title-xl`, 28 à 38 px |
| Titre de dialogue, d'article | `--title-l`, 24 px |
| Titre de groupe, question, accroche | `--title-m`, `--question`, `--voice`, 18 px |
| Première phrase | `--size-lead`, 17 px |
| Lecture | `--size-body`, 16 px, interligne `--leading` 1,65 |
| Appui | `--size-small`, 14 px ; `--size-tiny`, 13 px |
| Mot sous une icône, version | `--size-caption`, 12 px, le minimum |
| Valeur, constante, conversion | `--figure`, ou `--figures` pour la seule police : chiffres à largeur fixe |

**Quatre fichiers se complètent**, déclarés dans `src/styles/fonts.css` : Poppins ; `AETHER Figures`, ses chiffres à largeur fixe ; `AETHER Signs`, exposants, indices et signes ; `Manrope Greek`. Un signe nouveau s'ajoute dans `scripts/build-figures-font.py`. `Poppins Fallback` a les proportions de Poppins, pour que rien ne bouge pendant le chargement.

`r_s` s'écrit avec le composant `Rich` (italique et vrai indice). Les polices sont servies par l'application, jamais par un tiers.

**Comparer deux états de l'interface** : `node scripts/capture-interface.mjs BUILD SORTIE`, onze écrans, mêmes réglages. La date et le commit y sont masqués.

## Version affichée

`VersionMark` : une ligne de 12 px dans la marge du bas, à gauche ; sous le nom du lieu sur téléphone. Jamais un badge, jamais animée. Elle s'estompe et disparaît avec l'interface. Une version stable ne l'affiche pas.

## Formes et espace

- Rayons : `--round-s` 8, `--round-m` 12, `--round-l` 18, `--round-xl` 26, `--round-full`. Le rayon intérieur est le rayon extérieur moins l'écart. La capsule est réservée aux boutons en mots et aux barres.
- Espacements par pas de quatre, de `--s-1` à `--s-7`.
- Marge d'écran `--edge`, à laquelle s'ajoutent toujours les zones réservées des téléphones (`--safe-*`).
- Panneau de 440 px. Sous 860 px, feuille au-dessus de la navigation ; téléphone tenu de côté, moitié droite. Toute modification se reporte dans `src/hooks/useSubjectShift.ts`, qui recentre le sujet.

## Mouvement

`--t-1` 140 ms pour obéir, `--t-2` 240 ms pour apparaître, `--t-3` 420 ms pour se déplacer, `--ease` partout. Aucun rebond. Deux boucles dans l'interface : le halo de la visite, et le schéma de l'espace entraîné, tant qu'il est ouvert. Avec le mouvement réduit : pas de halo ni de glissement, un schéma fixe, pas d'approche ni de dérive de la caméra. Le disque continue de tourner, car c'est le sujet ; `Espace` l'arrête.

## Composants

| Composant | Rôle |
| --- | --- |
| `Button` | Action en mots. `main` : une par vue au plus. `quiet` : ce que l'on peut ignorer |
| `IconButton` | Icône, infobulle avec la touche, et mot dessous (`caption`) pour les commandes principales |
| `Segmented` | Choix exclusif. La plaque glisse sous le mot |
| `Slider`, `Toggle`, `DataRow` | Réglage continu, interrupteur, ligne de valeur |
| `EvidenceMark` | Étiquette de preuve : symbole et mot, jamais la couleur seule |
| `Dialog` | Panneau modal : focus piégé et rendu, Échap. `wide` : plein écran |
| `Notice` | Erreurs plein écran, avec l'action possible |
| `Explain`, `ExplainPopover` | Rend un mot ou une valeur explicable. Soulignement pointillé, jamais d'icône. Une infobulle à la fois |
| `Quantity`, `MeasureRow` | Valeur, libellé, comparaison dessous |
| `Formula` | Équation, symboles, calcul. L'accent relie un symbole à sa ligne |
| `SizeFigure`, `RadiiFigure` | Traits fins ; pointillé pour ce que l'on ne voit pas ; légende d'échelle obligatoire |
| `IntentNav` | Les quatre intentions, en mots ; barre basse à icônes et mots sur petit écran |
| `ModuleIndex`, `ModuleArt` | Catalogue : destination ouverte, points de vue, voyages à venir |
| `Guide`, `Tips` | Carte et ligne au-dessus des commandes ; progression en points lumineux |
| `Contemplation` | Cinq commandes en mots, dans une barre qui s'efface |
| `LevelPicker` | Trois mots au pied du panneau |
| `OpenKnowledge` | Dialogue plein écran : recherche, salles, listes, fiches. Statut d'une source : un point plein, à moitié, ou en pointillé, **et** une phrase. Nature d'un modèle : un carré, deux traits, un disque ou un losange, **et** un mot. Le fond est plus dense que celui d'Explorer (0,90 au lieu de 0,84) : il porte de longs textes |
| `ReportForm` | Champs avec libellé visible et contour `--field-line`, d'un contraste d'au moins 3:1 |
| `SoundSettings` | Un interrupteur, quatre curseurs. Zéro s'écrit « Muet » |
| `Pace` | Curseur logarithmique, cran à 1×. Une ligne dans la contemplation, un champ dans Paramètres |
| `ResetPreferences` | Dit ce qui sera effacé, demande une fois, met la réponse sans risque sous la main |

## Ton

Phrases courtes, vocabulaire courant, chiffre et unité exacts. Pas de superlatif : l'image s'en charge. Une limite se dit aussi simplement qu'un résultat.

## À éviter

Voir [ART_DIRECTION.md](ART_DIRECTION.md), « Ce que nous évitons ». Et aussi : étoiles en emoji, animations décoratives, plus d'un bouton clair par vue.
