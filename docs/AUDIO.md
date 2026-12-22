# Le son d'AETHER

Ce qui existe depuis RESONANCE (v0.2.4). Les principes et leur raison sont dans [AUDIO_VISION.md](AUDIO_VISION.md), les essais à faire dans [LISTENING.md](LISTENING.md).

> **La première version de la musique a été écoutée par le fondateur le 22 décembre 2026** : appréciée, elle manquait encore de douceur. Une variation plus douce a été écrite, et **le fondateur l'a choisie après écoute, le même jour**. **L'ensemble du son a été validé par le fondateur le 22 décembre 2026** : musique, ambiances, interactions, écoute prolongée, entrée, accord avec l'image. Tout reste écrit et mesuré par un assistant qui n'entend pas : une retouche future devra être écoutée de nouveau.

## Ce que l'on entend

| Pièce | Durée | Rôle |
| --- | --- | --- |
| **Beyond the Horizon, en apesanteur** | 6 min 32 s | Musique de SINGULARITY |
| Beyond the Horizon, première version | 6 min 32 s | Gardée pour comparer, pas livrée |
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

#### La variation en apesanteur

Même thème, même harmonie, mêmes dix mesures par vue. **Même niveau général : la douceur vient du jeu, pas du volume.**

| | Première version | Variation |
| --- | --- | --- |
| Piano | Frappes moyennes dans le chant, quatre notes par mesure à la main gauche | Frappes les plus douces, bord arrondi, aigus voilés, deux notes par mesure |
| Thème | Le piano seul | Un souffle de violons éclot derrière chaque note et la porte |
| Cordes | Entrent en 1,3 s, sortent en 1,9 s | Entrent en 2,4 s, sortent en 3,2 s, et tiennent ce que deux accords ont en commun |
| Harmonie | Les accords de tension se résolvent | Ils flottent sur leur quarte ou leur neuvième, puis se dissolvent |
| Basse | Presque partout | Se tait pendant des phrases entières |
| Harpe | Huit notes par mesure | Quatre |
| Sommet | Six instruments en doublure | Une éclaircie : violons, violoncelles en retrait, rien qui pousse |
| Seuil et fin | Carillons à main | Vibraphone doux |
| Salle | 5,2 s | 6,8 s, plus sombre et plus lointaine |
| Notes | 885 | 583 |

Mesuré sur les deux fichiers, au même niveau de −20,1 LUFS :

| | Première version | Variation |
| --- | --- | --- |
| Montées soudaines de plus de 4 dB | 25,6 par minute | 15,3 |
| Brillance (centre du spectre) | 1 085 Hz | 889 Hz |
| Part de 2 à 5 kHz | −16,0 dB | −21,4 dB |
| Part sous 90 Hz | −17,3 dB | −25,9 dB |
| Écart de dynamique | 10,3 LU | 6,6 LU |
| Page la plus forte, face à la moyenne | +3,6 dB | +2,1 dB |

Ces chiffres disent que les attaques, les aigus, les graves et les sommets sont adoucis. Ils ne disent pas si la pièce est plus belle. **Risque connu** : les violoncelles et les altos ressortent moins qu'au départ.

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

- Avant un geste explicite : ni contexte audio, ni téléchargement. Une page rechargée est muette jusqu'à l'entrée.
- Couper le son l'éteint en 0,35 seconde, puis suspend tout. Le silence ne coûte rien.
- Une famille à zéro est mise en pause, pas seulement inaudible.
- Une page cachée se tait. Elle ne reprend que si le son était actif.
- Un fichier manquant n'arrête pas le reste, et un message le dit dans Paramètres.
- Un même geste ne produit qu'un son. Les répétitions s'adoucissent. Quatre voix au plus.
- Déplacer la caméra, survoler ou taper ne produit aucun son.

**Mémoire.** Les longues pièces sont lues en flux : décodée d'un bloc, la musique occuperait environ 150 Mo.

### L'entrée

Décision du fondateur, 22 décembre 2026 : l'immersion sonore commence en entrant dans AETHER.

- L'introduction le dit **avant** : « En entrant, vous activez la musique et les sons. » À côté, « Entrer en silence ».
- C'est le geste d'entrée lui-même qui démarre le son : aucune restriction de navigateur n'est contournée. Le son monte en sept secondes, pendant l'approche.
- **Le silence choisi est retenu**, à l'entrée comme plus tard. À la visite suivante, l'écran dit « En silence, comme la dernière fois » et propose l'inverse.
- Échap entre en silence sans changer ce choix : cette touche ne vaut pas accord, et les navigateurs ne la comptent pas comme un geste.
- Couper le son reste à une touche (`S`) ou un bouton, partout.

### Réglages

| Réglage | Origine | Pourquoi |
| --- | --- | --- |
| Son | Activé par l'entrée, ou silence si c'est le dernier choix | Annoncé avant, refusable au même endroit |
| Général | 60 | Valeur d'avant RESONANCE, conservée |
| Musique | 80 | Présente, sous la voix d'une conversation |
| Ambiances | 70 | Environ 12 décibels sous la musique |
| Interactions | 70 | Audibles sans surprendre |

Ces valeurs viennent de mesures ; le fondateur les a approuvées à l'écoute. L'échelle suit une puissance 1,5, pour que chaque pas s'entende à peu près autant.

### Niveaux mesurés

| Fichier | Niveau (LUFS) | Écart de dynamique | Crête |
| --- | --- | --- | --- |
| Beyond the Horizon, variation | −20,1 | 6,6 LU | −4,8 dB |
| Beyond the Horizon, première version | −20,1 | 10,3 LU | −4,0 dB |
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

- Écouté par une seule personne, le fondateur. Les appareils utilisés ne sont pas consignés.
- Safari, Firefox et les téléphones non essayés. Safari sur iPhone peut refuser le second lecteur d'une ambiance ; elle reprend alors depuis son début, avec un court silence.
- Une seule pièce : son retour, après une minute d'ambiance seule, peut finir par se remarquer.
- Les cordes sont des sections enregistrées note à note : pas de vrai legato.
