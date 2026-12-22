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

## Open Knowledge

Section citée par le fondateur lors d'AURA. Son contenu reste à préciser avec lui. Les composants de l'Atlas ont été écrits pour pouvoir la servir.
