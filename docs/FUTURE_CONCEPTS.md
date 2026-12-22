# Concepts futurs

> **Idées retenues par le fondateur, non développées.** Rien ici n'est présent dans l'application ni ne doit y être annoncé comme disponible.

## ODYSSEY

Raconter l'Univers, et pas seulement le montrer. ODYSSEY relie une voix, une caméra, des annotations et une musique.

### Ce qu'elle devra permettre

- la lecture audio des articles scientifiques ;
- des visites guidées immersives ;
- des documentaires interactifs ;
- des histoires scientifiques organisées en chapitres ;
- la synchronisation de la narration, de la caméra, des annotations et de la musique ;
- des sous-titres et des transcriptions ;
- des commandes de lecture accessibles ;
- un volume de narration indépendant ;
- une expérience en français et en anglais.

### Exigences

- **Une narration naturelle, agréable et rigoureuse.** Le texte dit suit les règles de [SCIENCE.md](SCIENCE.md) : sources, étiquettes de preuve, incertitudes dites à voix haute quand elles comptent.
- **La main gagne toujours.** On interrompt, on explore, on reprend où l'on était.
- **Tout ce qui s'entend se lit.** Une histoire se suit entièrement sans le son.
- Jamais de lecture automatique.
- Les textes viennent de l'Atlas et ne le contredisent pas.

### Ce qui existe déjà et pourra servir

| Besoin | Existant |
| --- | --- |
| Faire voyager la caméra | `OrbitRig` : vols et courbe continue, reprise en main immédiate |
| Montrer un phénomène | Repères et point de vue de chaque phénomène |
| Textes | Atlas, trois niveaux, deux langues |
| Points de vue | `vistas` de chaque module |

### Questions ouvertes

- Voix humaine enregistrée ou voix de synthèse ? Qualité, coût, droits et mise à jour des textes en dépendent.
- Format d'un chapitre : comment décrire une histoire sans écrire de code ?
- Une histoire peut-elle traverser plusieurs modules ?

### Dépendances

RESONANCE d'abord : mixage par famille et place prévue pour la voix ([AUDIO_VISION.md](AUDIO_VISION.md)). **D'ici là, ni service de synthèse vocale, ni service externe, ni dépendance propre à ODYSSEY.**

## Vitesse de la contemplation

Un curseur pour ralentir ou accélérer les animations du mode Contempler. Répond à l'article 04 de la [charte](../AETHER_CHARTER.md), qui laisse la plage aux spécifications. Version à choisir par le fondateur.

### Ce qui est décidé

- De **0,25× à 2×**, avec **1×** pour vitesse nominale.
- Le choix est mémorisé, et l'on revient à 1× d'un geste.
- La vitesse des animations ne touche jamais au tempo de la musique ; l'accord entre les deux est décrit dans [AUDIO_VISION.md](AUDIO_VISION.md).
- La réduction des animations l'emporte sur le curseur.

### Ce que l'existant impose

- **Le voyage de la caméra** est une courbe parcourue dans le temps (`TourPath`) : changer sa vitesse ne change pas son tracé. À 1×, elle reste sous 3 degrés par seconde, une limite de confort vérifiée par test. À 2×, cette limite serait à revoir ou à garder comme plafond.
- **Le mouvement du disque** a déjà son réglage, « Vitesse du temps », dans Expérimenter. C'est un paramètre du modèle, affiché comme un multiple du temps réel. Deux commandes sur la même animation se contrediraient, et la valeur affichée doit rester vraie.
- **Avec le mouvement réduit**, le voyage est une suite de vues fixes : rien ne glisse, quelle que soit la vitesse choisie.

### Questions ouvertes

- Le curseur règle-t-il la caméra seule, ou aussi le disque ? Dans le second cas, comment l'accorder avec « Vitesse du temps » ?
- Avec le mouvement réduit, le curseur est-il masqué, ou change-t-il la durée de chaque vue ?

## Open Knowledge

Demandée par l'article 07 de la [charte](../AETHER_CHARTER.md). Sa forme reste à préciser avec le fondateur. Les composants de l'Atlas ont été écrits pour pouvoir la servir.
