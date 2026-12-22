# Audit visuel

Fait sur FLOW v0.2.1, à partir de quatorze captures (ordinateur 1440 × 900, téléphone 390 × 844) et de la lecture de toutes les feuilles de style. C'est un jugement de conception, pas un essai avec des visiteurs.

## Ce qui rappelait un logiciel scientifique

| # | Constat | Réponse dans AURA |
| --- | --- | --- |
| 1 | Panneau rectangulaire collé au bord, avec un filet : une fenêtre d'outil | Panneau flottant, 26 px de rayon, sans contour, un reflet en haut et une ombre |
| 2 | Trois rangées de commandes soulignées avant le premier mot (niveau, sections, navigation) | Une rangée en tête pour les sections ; le niveau passe au pied du panneau |
| 3 | IBM Plex Mono pour les étiquettes de preuve, les citations, les valeurs, les durées | Le mono ne reste que pour les constantes et les conversions, à comparer chiffre à chiffre |
| 4 | « SINGULARITY » en capitales espacées, dans la navigation | Le nom du lieu, en serif, à côté du logo |
| 5 | Une seule famille de caractères, deux graisses proches : tout a la même importance | Serif léger pour ce qui invite, sans-serif pour ce qui explique |
| 6 | Le terme technique en titre, la question en gris dessous | Au niveau Découverte, la question est le titre, le terme vient dessous |
| 7 | Soulignements bleus d'un pixel pour l'état actif, partout | Une plaque de lumière qui glisse, avec un texte plus gras |
| 8 | Curseurs en trait vertical, règle graduée, interrupteurs anguleux | Poignées rondes, piste épaisse, interrupteurs arrondis |
| 9 | Actions importantes en petit texte bleu, comme des liens | Boutons en mots, avec un fond ; un seul bouton clair par vue |
| 10 | Explorer : une liste de noms, séparés par des filets | Un catalogue : une grande vue, des vignettes, des voyages dessinés |
| 11 | Paramètres et aide : formulaire à filets | Groupes posés sur un fond léger, titres clairs |
| 12 | Commandes posées à nu sur la scène, peu lisibles sur le disque | Une barre flottante, lisible devant un disque blanc |
| 13 | Barres de défilement du système dans certains panneaux | Fines, arrondies, discrètes partout |
| 14 | Bleu froid (`#030508`, `#91C9FF`) en contraste dur avec l'or du disque | Obsidienne neutre, bleu plus pâle, braise prise au disque |

## Ce qui fonctionnait et a été gardé

La navigation en quatre mots, le logo, Hanken Grotesk pour la lecture, les étiquettes de preuve avec un symbole **et** un mot, le soulignement pointillé des termes, la contemplation sans interface, la place laissée à la scène.

## Vu pendant le travail, puis corrigé

- Les premières surfaces étaient bleu nuit : à côté du disque, elles paraissaient froides. Elles ont été ramenées vers le neutre.
- Explorer laissait voir les commandes de la scène au travers. Elles s'effacent maintenant.
- Avec le verre dépoli, le texte secondaire tombait à 4,15:1 devant un disque blanc. Le fond est assombri davantage ; le seuil de 4,5:1 est vérifié par un test.
- Sur téléphone, « Explorer librement » débordait de la carte d'accueil. Vu sur les captures, pas par les tests : la vérification a été ajoutée, à 320, 360 et 390 px.

## Finitions demandées par le fondateur

- Typographie jugée trop fine : graisses et tailles relevées, après comparaison sur la scène ([ART_DIRECTION.md](ART_DIRECTION.md)).
- Ces lettres plus larges ont créé trois débordements, trouvés sur les captures et par les tests, puis corrigés : boutons d'accueil sur deux lignes, « Atlas » hors de sa barre sur téléphone, icônes hors de l'écran à 320 px. Chacun a maintenant sa vérification.
- Une vignette d'Explorer restait encadrée après un toucher : l'effet est réservé à la souris.
