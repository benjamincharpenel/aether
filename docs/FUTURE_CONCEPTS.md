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

**Rattachée à RESONANCE (v0.2.4). Non développée.** Répond à l'article 04 de la [charte](../AETHER_CHARTER.md). Spécification arrêtée par le fondateur :

| Point | Décision |
| --- | --- |
| Portée | La caméra automatique du mode Contempler. **Pas le mouvement du disque**, qui garde son réglage « Vitesse du temps » |
| Plage | 0,25× à 2×, nominal à 1× |
| Mémoire | Préférence gardée, réinitialisable, comprise dans « Réinitialiser les préférences » |
| Changement | Progressif, sans saut de caméra |
| Plafond | 3 degrés par seconde. La vitesse effective peut donc rester sous la vitesse demandée |
| Animations réduites | Le réglage agit sur la durée des vues fixes, sans remettre de mouvement |
| Priorité | La main de l'utilisateur, toujours |
| Science | Aucun effet sur les calculs ni sur « Vitesse du temps » |
| Musique | Tempo et hauteur inchangés. Accord conçu et jugé à 1× |

Points d'appui dans le code : `TourPath` sépare le tracé et le temps, donc la vitesse ne change pas le trajet ; `VIEW_SECONDS` et `STILL_SECONDS` portent les durées ; un test vérifie déjà le plafond à 1×.

À prévoir : dire simplement à l'utilisateur quand le plafond limite la vitesse demandée.

## AETHER STUDIO

**Au stade de concept. Non développé, sans date.** Production audiovisuelle et présentation cinématographique du projet.

Limites déjà fixées par les règles du projet :

- une image du moteur est annoncée comme calculée, jamais comme une photographie ;
- un choix de mise en scène est dit artistique, et une fonction absente n'est pas montrée comme existante ;
- les droits des musiques, des voix et des images sont vérifiés avant usage ;
- les images où apparaît le ciel dépendent de la question ouverte E-03 (CC BY-SA 4.0).

À préciser par le fondateur : formats, publics, moyens de production, budget, et part de ce qui se ferait dans l'application ou en dehors.

## Partenariat potentiel avec Zebroloss

**Au stade de concept uniquement.** Autour d'ODYSSEY et du lancement. **Rien n'est convenu** : ni contact, ni accord, ni engagement ne sont consignés ici, et ce nom ne doit apparaître ni dans l'application ni dans une communication sans accord écrit des deux parties.

À préciser par le fondateur : rôle envisagé, contenus, droits, rémunération éventuelle, relecture scientifique et calendrier. Une collaboration rémunérée devrait être annoncée comme telle au public ; à vérifier avec un juriste.

## « Sous le capot d'AETHER »

**À préparer avant la v1.0. Non commencée.** Une documentation technologique publique : comment AETHER calcule, dessine et vérifie ce qu'il montre.

Matière existante : [ARCHITECTURE.md](ARCHITECTURE.md), [SCIENCE.md](SCIENCE.md), [MODELS.md](MODELS.md), [SOURCES.md](SOURCES.md), [PERFORMANCE.md](PERFORMANCE.md). Ces documents sont internes : ils devront être réécrits pour le public, pas seulement publiés.

À décider par le fondateur : ce qui reste privé, la langue, le support, et la licence des extraits de code. **Aucune licence publique n'est choisie à ce jour.** Les performances n'y figureront que mesurées sur de vraies machines.
