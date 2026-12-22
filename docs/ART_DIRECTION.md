# Direction artistique : Celestial Elegance

> **« L'émerveillement précède la connaissance. »**

Nom de travail de l'identité introduite par AURA (v0.2.2). **Elle attend la validation du fondateur** : voir « À valider » en fin de page.

## L'intention

On n'ouvre pas AETHER pour lire des nombres. On l'ouvre comme on lève la tête, une nuit claire. L'interface tient la main, puis la lâche.

Trois images nous guident :

- **La nuit n'est pas noire.** Les surfaces sont une obsidienne réchauffée par la lumière du disque, pas un noir technique ni un bleu d'écran de contrôle.
- **Le livre avant le tableau de bord.** Une question se lit comme un titre de chapitre. Le nombre vient après, si on le veut.
- **Le galet, pas la dalle.** Rien n'est posé contre le bord de l'écran. Tout flotte, avec des angles que l'on aurait envie de toucher.

## Ce qui nous distingue

| Choix | Pourquoi |
| --- | --- |
| Un serif léger, Newsreader, pour les titres et les questions | Il donne une voix à l'application. Les simulateurs et les tableaux de bord n'en ont pas |
| Deux lumières seulement : céleste et braise | Le bleu clair dit « ceci répond » ; la braise, prise au disque, dit « regardez » et signale ce qui est artistique ou approché |
| Une plaque de lumière pour l'état actif | Elle glisse d'un mot à l'autre. L'état se lit par la forme et la graisse, pas par la couleur |
| Pas de flou par défaut | La scène change à chaque image : un flou devrait être recalculé à chaque image. Une surface presque opaque, un reflet en haut et une ombre donnent la profondeur sans ce coût |
| L'interface se retire quand on ne la touche plus | Après 12 secondes sans geste ni lecture, elle passe à 30 %. Le premier geste la ramène |

## Ce que nous évitons

Panneaux collés aux bords, filets visibles, capitales espacées, chiffres en police de terminal, néon, dégradés multicolores, verre dépoli partout, rebonds, et toute ressemblance avec un cockpit ou un outil de gestion. Aucun produit existant n'est copié ; les inspirations citées par le fondateur (visionOS, Interstellar, Star Citizen, Linear, Apple TV) n'ont servi que de repères d'ambiance.

## Voix

Une phrase courte, au présent. Une question plutôt qu'un intitulé quand c'est possible. « Vous êtes ici » plutôt que « Module actif ».

## Images

| Ressource | Provenance | Droits |
| --- | --- | --- |
| Grande vue de SINGULARITY et sept points de vue (`src/assets/destinations/*.webp`) | Captures du moteur d'AETHER, faites par `scripts/capture-destinations.mjs` | Création du projet. Le ciel dérive du catalogue HYG v4.1, CC BY-SA 4.0 |
| Dessins des six voyages à venir (`ModuleArt.tsx`) | Tracés en SVG dans le code | Création du projet |
| Newsreader | Production Type, par le paquet `@fontsource-variable/newsreader` | SIL Open Font License 1.1 |

Un dessin ne ressemble jamais à une capture, et la page dit que ces dessins sont des évocations. **Aucune image d'illustration ne tient lieu d'un module qui n'existe pas.**

## À valider par le fondateur

1. Le serif Newsreader pour les titres.
2. La teinte des surfaces (obsidienne neutre, réchauffée par la scène).
3. Le retrait de l'interface après 12 secondes sans geste.
4. Le verre dépoli laissé en option, éteint par défaut.
5. Les noms de modules écrits « Singularity » et non « SINGULARITY » dans l'interface. Le code et les documents gardent les capitales.
6. Les dessins des voyages à venir.
