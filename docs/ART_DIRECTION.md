# Direction artistique : Celestial Elegance

> **« L'émerveillement précède la connaissance. »**

Nom de travail de l'identité introduite par AURA (v0.2.2). **Validée par le fondateur le 22 décembre 2026.**

## L'intention

On n'ouvre pas AETHER pour lire des nombres. On l'ouvre comme on lève la tête, une nuit claire. L'interface tient la main, puis la lâche.

Trois images nous guident :

- **La nuit n'est pas noire.** Les surfaces sont une obsidienne réchauffée par la lumière du disque, pas un noir technique ni un bleu d'écran de contrôle.
- **La question avant le tableau de bord.** Une question se lit comme un titre de chapitre. Le nombre vient après, si on le veut.
- **Le galet, pas la dalle.** Rien n'est posé contre le bord de l'écran. Tout flotte, avec des angles que l'on aurait envie de toucher.

## Ce qui nous distingue

| Choix | Pourquoi |
| --- | --- |
| Une seule famille, Poppins, ronde et calme | Elle prolonge les formes arrondies de l'interface. Ni terminal, ni police de science-fiction |
| Deux lumières seulement : céleste et braise | Le bleu clair dit « ceci répond » ; la braise, prise au disque, dit « regardez » et signale ce qui est artistique ou approché |
| Une plaque de lumière pour l'état actif | Elle glisse d'un mot à l'autre. L'état se lit par la forme et la graisse, pas par la couleur |
| Pas de flou par défaut | La scène change à chaque image : un flou devrait être recalculé à chaque image. Une surface presque opaque, un reflet en haut et une ombre donnent la profondeur sans ce coût |
| L'interface se retire quand on ne la touche plus | Après 12 secondes sans geste ni lecture, elle passe à 30 %. Le premier geste la ramène. Le délai se règle, et l'effet se coupe |

## Typographie : une géométrie douce

**Poppins, partout**, depuis C.2.1, par décision du fondateur (24 décembre 2026). Le serif Newsreader et les chiffres de terminal IBM Plex Mono donnaient à l'interface un air de machine à écrire. Poppins est ronde, calme, contemporaine, et répond aux boutons arrondis.

- **Deux graisses** : 500 pour les titres, les questions, les boutons et ce qui est actif ; 400 pour tout le reste. La hiérarchie vient de la taille, de l'espace et de la couleur. La graisse 300 n'est pas employée : sur un fond d'étoiles, elle s'efface.
- **Des tailles un peu plus petites, des lettres aussi grandes.** Poppins est large et ses minuscules sont hautes : à 16 px, elles dépassent celles de l'ancienne police à 17 px (contrôlé par test).
- **Les chiffres ne bougent pas.** Poppins n'a pas de chiffres à largeur fixe. Une petite police dérivée, faite de ses propres chiffres, les lui donne, avec les exposants, ☉, ⊕, ≈ et quelques signes. Les lettres grecques viennent de Manrope, qui lui ressemble.
- **Les vraies équations** gardent leur typographie mathématique, KaTeX.
- **Le logo est un dessin**, pas un texte : il n'a pas changé.

Polices servies par l'application : 21 Ko, et 9 de plus quand une lettre grecque apparaît, au lieu de 181. Un remplacement aux mêmes proportions évite que la page bouge pendant leur arrivée.

## Ce que nous évitons

Panneaux collés aux bords, filets visibles, capitales espacées, chiffres en police de terminal, néon, dégradés multicolores, verre dépoli partout, rebonds, et toute ressemblance avec un cockpit ou un outil de gestion. Aucun produit existant n'est copié ; les inspirations citées par le fondateur (visionOS, Interstellar, Star Citizen, Linear, Apple TV) n'ont servi que de repères d'ambiance.

## Voix

Une phrase courte, au présent. Une question plutôt qu'un intitulé quand c'est possible. « Vous êtes ici » plutôt que « Module actif ».

Une **accroche** évoque, elle ne définit pas. Celle de Singularity, écrite par le fondateur, est « Aux frontières de l'espace et du temps, là où la lumière elle-même ne peut plus s'échapper. » Elle est composée plus grand, et une ligne factuelle dit dessous le vrai sujet. Une accroche ne remplace jamais une explication de l'Atlas.

## Images

| Ressource | Provenance | Droits |
| --- | --- | --- |
| Grande vue de SINGULARITY et sept points de vue (`src/assets/destinations/*.webp`) | Captures du moteur d'AETHER, faites par `scripts/capture-destinations.mjs` | Création du projet. Le ciel dérive du catalogue HYG v4.1, CC BY-SA 4.0 |
| Dessins des six voyages à venir (`ModuleArt.tsx`) | Tracés en SVG dans le code | Création du projet |
| Poppins ; chiffres et signes qui en dérivent ; grec de Manrope | Paquets Fontsource ; `scripts/build-figures-font.py` | SIL Open Font License 1.1 |

Un dessin ne ressemble jamais à une capture, et la page dit que ces dessins sont des évocations. **Aucune image d'illustration ne tient lieu d'un module qui n'existe pas.**

## Décisions du fondateur

| Sujet | Décision |
| --- | --- |
| Surfaces flottantes et arrondies, teintes, navigation, catalogue, sept points de vue, dessins des voyages à venir | Conservés |
| « Singularity » plutôt que « SINGULARITY » à l'écran | Conservé |
| Verre dépoli | En option, éteint par défaut |
| Newsreader, combinaison typographique C | Validés en 0.2.2, **remplacés par Poppins le 24 décembre 2026** |
| Effacement automatique | Conservé, réglable et désactivable |
| Accroche de Singularity | Texte du fondateur |
