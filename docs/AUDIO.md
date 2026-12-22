# Le son d'AETHER

Ce qui existe depuis RESONANCE (v0.2.4). Les principes et leur raison sont dans [AUDIO_VISION.md](AUDIO_VISION.md), les essais à faire dans [LISTENING.md](LISTENING.md).

> **Aucune oreille humaine n'a encore jugé ces sons.** Ils ont été écrits, rendus et mesurés dans un environnement sans haut-parleur, par un assistant qui n'entend pas. Ce sont des propositions. **La validation artistique appartient au fondateur.**

## Ce que l'on entend

| Pièce | Durée | Rôle |
| --- | --- | --- |
| **Beyond the Horizon** | 6 min 32 s | Musique de SINGULARITY |
| Air de l'horizon | 3 min 24 s | Ambiance : air, vibraphone à l'archet, verres frottés, violons lointains |
| Fond de l'horizon | 2 min 50 s | Ambiance : cordes graves qui montent et se retirent, gong ralenti quatre fois |
| Huit sons d'interaction | 1,4 à 3,6 s | Ouvrir, fermer, choisir, confirmer, activer, désactiver, entrer en contemplation, en sortir |

**Rien de tout cela n'est une donnée.** Aucun signal n'est converti en son : c'est une œuvre, et l'application le dit.

### Beyond the Horizon

Ré majeur, 57,14 battements par minute. La caméra met 42 secondes par vue au rythme nominal : exactement dix mesures, huit pour la phrase et deux pour respirer. Les neuf sections suivent les vues dans l'ordre où la caméra les rencontre.

| Section | Vue | Ce qui se passe |
| --- | --- | --- |
| Seuil | Face au disque | Verres et carillons ; le motif seulement suggéré |
| Thème | Sous l'arche | Le thème au piano, sur des cordes tenues |
| Réponse | En surplomb | Les violoncelles le reprennent, avec la harpe |
| Descente | À la verticale | Si bémol majeur ; les violoncelles chantent sur une basse qui descend |
| Grand large | Le grand large | Un seul ré tenu, la flûte, le thème deux fois plus lent |
| Montée | Au ras du disque | Arpèges ; le motif monte par degrés aux altos |
| Sommet | Par-dessous | Tout l'orchestre, plein mais jamais fort |
| Retour | Face au disque | Le piano, presque seul |
| Au-delà | Sous l'arche | Le motif s'arrête sur sa tierce : il ne conclut pas |

Le motif : une quinte qui monte, un pas de plus, une lente retombée (la, mi, fa dièse ; mi, ré, do dièse, la, si).

**L'accord avec l'image est de forme, pas d'horloge.** Si l'on entre en contemplation pendant le silence entre deux passages, la pièce et la première vue partent ensemble. Sinon la musique continue : elle n'est jamais coupée ni redémarrée pour suivre la caméra. Elle garde son tempo et sa hauteur à toutes les vitesses.

**Les ambiances ne tiennent que sur ré, la et mi**, notes communes à toutes les pages de la pièce, si bémol compris. Elles s'accordent donc toujours avec elle.

## Comment c'est fait

La partition est écrite en code et jouée par de **vrais instruments enregistrés**, puis mélangée dans une salle calculée. Méthode et commandes : [tools/score/README.md](../tools/score/README.md).

| Choix | Pourquoi |
| --- | --- |
| Instruments enregistrés plutôt que synthèse | Des timbres crédibles : la charte écarte le robotique |
| Rendu à l'avance plutôt que dans le navigateur | Qualité constante, presque aucun calcul chez le visiteur |
| Partition en code | Tout se corrige à la note près et se refait à l'identique |
| Aucune IA générative de musique | Pas de droits incertains venant de ses données d'entraînement |

### Droits

| Quoi | Droits |
| --- | --- |
| Partition, mixage | Création du projet, avec une assistance par IA. Statut juridique à confirmer (E-18) |
| Violons, altos, violoncelles, contrebasse, cor, flûte | VSCO 2 Community Edition, Versilian Studios, CC0 1.0 |
| Piano, harpe, vibraphone, carillon, verres, gong | VCSL, Versilian Studios, CC0 1.0 |
| Outils | Python, numpy, ffmpeg : ils n'imposent rien au résultat, et ne sont pas livrés |

Fiches complètes dans [ASSETS.md](ASSETS.md) et dans Open Knowledge. **Restent incertains** : la ressemblance involontaire avec une œuvre existante, que personne n'a pu vérifier, et l'accord individuel de chaque interprète des banques.

## Le moteur

`SoundEngine` (`src/core/audio`) est le seul endroit où AETHER fait du son. Il ne connaît ni React ni les réglages ; `useSound` l'y relie.

```
musique ──────┐
ambiance ─────┼─ général ─ limiteur ─ sortie
interactions ─┘
```

| Fichier | Rôle |
| --- | --- |
| `SoundEngine` | Bus, volumes, fondus, silence, destination, contemplation |
| `LongPlayer` | Un long enregistrement qui se répète : deux lecteurs qui se croisent, ou un silence entre deux passages |
| `SignPlayer` | Sons courts gardés en mémoire ; un geste, un son |
| `signs` | L'interface annonce ce qui se passe. Sans son, personne n'écoute |

**Règles tenues par des tests**

- Avant un geste explicite : ni contexte audio, ni téléchargement. Une page rechargée est muette.
- Couper le son l'éteint en 0,35 seconde, puis suspend tout. Le silence ne coûte rien.
- Une famille à zéro est mise en pause, pas seulement inaudible.
- Une page cachée se tait. Elle ne reprend que si le son était actif.
- Un fichier manquant n'arrête pas le reste, et un message le dit dans Paramètres.
- Un même geste ne produit qu'un son. Les répétitions s'adoucissent. Quatre voix au plus.
- Déplacer la caméra, survoler ou taper ne produit aucun son.

**Mémoire.** Les longues pièces sont lues en flux : décodée d'un bloc, la musique occuperait environ 150 Mo.

### Réglages

| Réglage | Origine | Pourquoi |
| --- | --- | --- |
| Son | Éteint, à chaque visite | Consentement |
| Général | 60 | Valeur d'avant RESONANCE, conservée |
| Musique | 80 | Présente, sous la voix d'une conversation |
| Ambiances | 70 | Environ 12 décibels sous la musique |
| Interactions | 70 | Audibles sans surprendre |

Ces valeurs viennent de mesures et non d'une écoute : **à ajuster par le fondateur.** L'échelle suit une puissance 1,5, pour que chaque pas s'entende à peu près autant.

### Niveaux mesurés

| Fichier | Niveau (LUFS) | Écart de dynamique | Crête |
| --- | --- | --- | --- |
| Beyond the Horizon | −20,1 | 10,3 LU | −4,0 dB |
| Air de l'horizon | −30,1 | 5,4 LU | −16,4 dB |
| Fond de l'horizon | −29,9 | 4,1 LU | −18,4 dB |
| Sons d'interaction | | | −17 dB |

Aucun clic détecté. Le thème domine ses notes voisines dans toutes ses mesures au piano ; il est plus fondu aux violoncelles (9 notes sur 17). **Ces chiffres ne disent rien du niveau réel dans une oreille**, qui dépend de l'appareil et de son volume.

### Formats

| Format | Pour | Poids total |
| --- | --- | --- |
| Opus dans WebM | Navigateurs récents, choisi en premier | 9,2 Mo : musique 5,9, ambiances 3,1, interactions 0,14 |
| MP3 | Les autres | 12,1 Mo |

Un visiteur ne télécharge qu'un des deux, et seulement s'il active le son. Le navigateur choisit lui-même d'après ce qu'il sait lire. Seul Chromium a été essayé.

## Vitesse de la contemplation

De 0,25× à 2×, 1× à l'origine, gardée et réinitialisable. Dans la contemplation et dans Paramètres.

- **La caméra seule.** Ni la physique, ni la rotation du disque, ni la musique.
- **3 degrés par seconde au plus**, à toutes les vitesses, mise en route comprise. Le trajet reste le même, parcouru plus lentement. À 1×, le trajet ne dépasse pas 2,1 degrés par seconde ; à 2×, la limite agit environ un sixième du temps, et l'interface le dit.
- **Sans à-coup** : une nouvelle vitesse s'atteint en une à deux secondes.
- **Animations réduites** : aucun mouvement. La vitesse change la durée de chaque vue fixe, 45 secondes à 1×.

## Pour la suite

Rien de ce qui suit n'est développé.

| Besoin | Où l'ajouter |
| --- | --- |
| Une nouvelle destination | Un `soundscape` dans son `ModuleBundle` : le moteur fond l'ancien dans le nouveau |
| Une bande originale | Plusieurs pièces dans `Soundscape.music` ; `LongPlayer` sait déjà attendre entre deux |
| Une narration (ODYSSEY) | Un quatrième nom dans `BUSES`, avec son volume |
| Baisser la musique sous la voix | Un gain entre le bus musique et le général, abaissé pendant la lecture |
| Sous-titres et transcriptions | Avec la narration : le moteur ne porte aucun texte |
| AETHER STUDIO | Les rendus WAV de `tools/score`, sans perte, piste par piste si besoin |

## Limites

- Aucune écoute humaine, sur aucun appareil.
- Safari, Firefox et les téléphones non essayés. Safari sur iPhone peut refuser le second lecteur d'une ambiance ; elle reprend alors depuis son début, avec un court silence.
- Une seule pièce : son retour, après une minute d'ambiance seule, peut finir par se remarquer.
- Les cordes sont des sections enregistrées note à note : pas de vrai legato.
