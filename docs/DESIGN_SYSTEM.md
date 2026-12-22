# Design system

Source de vérité : `src/styles/tokens.css`. Ce document explique l'apparence ; le comportement est dans [UX_GUIDELINES.md](UX_GUIDELINES.md).

> **« L'émerveillement précède la connaissance. »**

## Couleurs

| Jeton | Valeur | Usage |
| --- | --- | --- |
| `--background` | `#030508` | Fond, noir légèrement bleu |
| `--surface` | `#0B1018` | Surfaces opaques |
| `--surface-veil` | `rgb(7 11 17 / .9)` | Panneau posé sur la scène |
| `--text` | `#F1F4F8` | Texte |
| `--text-dim` | `#8290A3` | Texte secondaire sur une surface |
| `--text-over-scene` | `#B4C0CE` | Texte secondaire posé sur la scène |
| `--text-soft`, `--text-off` | `#C3CCD8`, `#66717F` | Texte d'appui, élément indisponible |
| `--accent` | `#91C9FF` | Actif, focus, valeur que l'on règle |
| `--warm` | `#E5B98A` | Étiquettes « artistique » et « approximation », teinte du disque |
| `--line`, `--line-strong` | blanc à 8 % et 22 % | Filets |

Posé directement sur la scène, le texte secondaire prend `--text-over-scene` et une ombre : le disque peut être très lumineux derrière. Les couleurs vives appartiennent à la scène, pas à l'interface.

## Typographie

- **Hanken Grotesk** pour tout ce qui se lit. Titres de module en capitales espacées (`--tracking-title`), graisse 300 en grand, 500 en petit. Jamais de gras au-delà.
- **IBM Plex Mono** pour les mesures et unités uniquement.
- `r_s` s'écrit avec le composant `Rich` (italique et vrai indice).
- Corps à 15 px, rien sous 11,5 px.

## Formes et espace

Filets plutôt que cartes, angles droits, pas d'ombre portée. Marge d'écran `--edge` (16 à 32 px). Panneau de 400 px, plein écran sous 860 px. Un dégradé sombre aux bords garantit la lecture sans encadrer la scène.

## Composants

| Composant | Rôle |
| --- | --- |
| `Controls` | Bouton-icône, interrupteur, curseur, choix exclusif ; tous natifs ou avec rôle ARIA |
| `EvidenceMark` | Étiquette de preuve : symbole et mot, jamais la couleur seule |
| `Dialog` | Panneau modal : focus piégé et rendu, Échap |
| `Notice` | Erreurs plein écran, avec l'action possible |
| `Wordmark` | Logo tracé en SVG |

| `Explain` | Rend un mot ou une valeur explicable. Soulignement pointillé sous l'unité ou le terme, jamais d'icône |
| `ExplainPopover` | Fond `--surface` opaque, filet `--line-strong`, 330 px au plus. Une seule à la fois |
| `Quantity`, `MeasureRow` | Valeur en mono, libellé en texte, comparaison dessous en `--text-dim` |
| `Formula` | Équation, symboles, calcul. L'accent bleu relie un symbole à sa ligne |
| `SizeFigure`, `RadiiFigure` | Filets fins sur fond noir ; pointillé pour ce que l'on ne voit pas, comme dans la scène ; légende d'échelle obligatoire |
| `IntentNav` | Les quatre intentions, en mots. Filet d'accent sous l'active ; barre basse à icônes sur petit écran |
| `IconButton` | Icône, infobulle avec la touche, et mot dessous (`caption`) pour les commandes principales |
| `Guide`, `Tips` | Carte et ligne au-dessus du dock, fond `rgb(7 11 17 / .92)`, filet `--line-strong`. Élément désigné : contour d'accent qui respire |
| `Contemplation` | Cinq commandes en mots, sur un dégradé, qui s'effacent |
| `LevelPicker` | Trois mots en tête de panneau |

## Mouvement

Transitions de 180 ms pour les commandes. Les mouvements longs sont réservés à la caméra. Avec le mouvement réduit : pas d'approche ni de dérive, des coupes à la place. Le disque continue de tourner, car c'est le sujet ; `Espace` l'arrête.

## Ton

Phrases courtes, vocabulaire courant, chiffre et unité exacts. Pas de superlatif : l'image s'en charge. Une limite se dit aussi simplement qu'un résultat.

## À éviter

Cartes arrondies, dégradés violets, néons, tableaux de bord, animations décoratives, étoiles en emoji.
