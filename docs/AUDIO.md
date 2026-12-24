# Le son d'AETHER

Depuis RESONANCE 0 (v0.3.0-dev.8), la musique est une **playlist**. Les principes et leur raison sont dans [AUDIO_VISION.md](AUDIO_VISION.md), les essais à faire dans [LISTENING.md](LISTENING.md).

> **Les deux morceaux sont approuvés par le fondateur (24 décembre 2026). Leur enchaînement et leur niveau dans l'application n'ont été écoutés par personne** : ils sont écrits et mesurés par un assistant qui n'entend pas. Les ambiances et les sons d'interaction gardent leur validation du 22 décembre 2026.

## Ce que l'on entend

| Pièce | Durée | Rôle |
| --- | --- | --- |
| **AETHER** | 4 min 44 s | Identité musicale. Toujours le premier morceau d'une visite |
| **GENESIS** | 4 min 48 s | La suite, plus douce. Puis retour à AETHER |
| Air et Fond de l'horizon | 3 min 24 s, 2 min 50 s | Ambiance, **quand la musique se tait** |
| Huit sons d'interaction | 1,4 à 3,6 s | Ouvrir, fermer, choisir, confirmer, activer, désactiver, entrer en contemplation, en sortir |

**Rien de tout cela n'est une donnée.** Aucun signal n'est converti en son, et l'application le dit.

**Musique et ambiance ne se superposent pas.** Les morceaux ont été approuvés seuls : une nappe par-dessus les aurait modifiés. L'ambiance revient en trois secondes quand la musique est en pause, à zéro, absente ou illisible. Un visiteur qui écoute la musique ne la télécharge même pas.

### Les deux fichiers, tels que fournis

| | AETHER | GENESIS |
| --- | --- | --- |
| Durée | 283,96 s | 288,40 s |
| Format | Opus dans MP4 (`.m4a`) | Opus dans MP4 (`.m4a`) |
| Échantillonnage, canaux | 48 kHz, stéréo | 48 kHz, stéréo |
| Débit, poids | 135 kbit/s, 4,86 Mo | 135 kbit/s, 4,92 Mo |
| Niveau intégré | −13,6 LUFS | −14,2 LUFS |
| Écart de dynamique | 6,8 LU | 4,2 LU |
| Crête réelle | −0,8 dBFS | −2,4 dBFS |
| Silence au début, à la fin | 0,21 s, 0,43 s | 0,34 s, 0,32 s |
| Début | Monte en 5 s | Monte en 8 s |
| Fin | Pleine jusqu'à 3 s de la fin, puis chute | S'éteint seule en 8 s |
| Tonalité estimée par calcul | Sol majeur | Sol majeur, passages en la mineur et do majeur |

- **Saturation** : aucune dans les fichiers. AETHER, à −0,8 dB, n'a presque pas de marge : deux morceaux superposés à plein niveau satureraient. D'où l'abaissement ci-dessous.
- **Aucune conversion.** Opus est déjà un format compressé avec perte : le passer en AAC ou en MP3 en ajouterait une seconde.
- **Navigateurs** : lu par Chromium, essayé. Chrome et Edge partagent ce moteur. **Firefox et Safari n'ont pas été essayés**, et Opus dans MP4 est le point à vérifier sur Safari. S'il échoue, l'ambiance prend la place, et une copie en AAC s'ajoute au catalogue, l'original gardé.

### Niveaux

Chaque morceau est abaissé **à la lecture** à −20 LUFS : −6,4 dB pour AETHER, −5,8 dB pour GENESIS. C'est le niveau de la première musique, dont l'équilibre avec le reste avait été approuvé. Les fichiers ne sont pas touchés.

### Transitions

| Passage | Recouvrement | Pourquoi |
| --- | --- | --- |
| AETHER vers GENESIS | 10 s | AETHER finit d'un coup, GENESIS arrive lentement |
| GENESIS vers AETHER | 8 s | GENESIS s'éteint déjà seule pendant 8 s |

**La courbe.** Un fondu classique, à puissance constante, ajoute sa baisse à celle que les morceaux contiennent déjà, et creuse un trou. Ici, le morceau qui arrive atteint son niveau à mi-parcours ; celui qui part garde le sien pendant 35 % du temps, puis s'efface en cosinus. Creux calculé sur les vrais fichiers, à −20 LUFS :

| Passage | Fondu classique | Courbe retenue |
| --- | --- | --- |
| AETHER vers GENESIS | −24 dB | **−22 dB** |
| GENESIS vers AETHER | −28 dB | **−25 dB** |

**Mesuré à la sortie de l'application**, tous volumes au maximum, limiteur compris : crêtes de 0,37 et 0,43 sur 1. Aucune saturation.

- Le fondu ne commence que lorsque le morceau suivant **sonne vraiment** : un réseau lent n'ouvre pas de trou.
- S'il n'arrive pas, le morceau en cours va jusqu'au bout, puis le même lecteur enchaîne.
- **Changer de morceau à la main** : le morceau quitte en 0,7 s, l'autre entre en 1,6 s, jamais ensemble. Dix clics rapides ne téléchargent que le dernier choix.
- **Pause** : un souffle de 0,4 s, puis reprise exacte.

## Comment c'est fait

**La musique** est générée avec **Suno**, un service d'intelligence artificielle, sur une direction du fondateur et de ChatGPT, puis choisie par le fondateur. Elle n'a été ni composée ni enregistrée par des musiciens. Aucun lien entre l'application et Suno : elle ne lit que ses propres fichiers.

**Les ambiances et les sons d'interaction** ont une partition écrite en code et jouée par de **vrais instruments enregistrés**, puis mélangée dans une salle calculée. Méthode et commandes : [tools/score/README.md](../tools/score/README.md).

| Choix | Pourquoi |
| --- | --- |
| Instruments enregistrés plutôt que synthèse | Des timbres crédibles : la charte écarte le robotique |
| Rendu à l'avance plutôt que dans le navigateur | Qualité constante, presque aucun calcul chez le visiteur |
| Partition en code | Tout se corrige à la note près et se refait à l'identique |

### Droits

| Quoi | Droits |
| --- | --- |
| **AETHER, GENESIS** | Créés avec Suno par le fondateur, selon sa déclaration. Conditions de Suno **non vérifiées** : hors de toute version diffusée. [music/README.md](../music/README.md) |
| Partition et mixage des ambiances | Création du projet, avec une assistance par IA. Statut juridique à confirmer (E-18) |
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
| `src/data/music.ts` | **Le catalogue** : une entrée par morceau, et l'ordre. Rien d'autre à modifier pour en ajouter un |
| `tools/music.ts` | Décide quels morceaux un build peut contenir |
| `Playlist` | Deux lecteurs utilisés tour à tour, quel que soit le nombre de morceaux |
| `SoundEngine` | Bus, volumes, silence, passage de la musique à l'ambiance |
| `LongPlayer` | Une ambiance qui se répète en se croisant avec elle-même |
| `SignPlayer` | Sons courts gardés en mémoire ; un geste, un son |
| `signs`, `transport` | L'interface annonce ce qui se passe et ce que l'on demande. Sans son, personne n'écoute |

**Règles tenues par des tests**

- Avant un geste explicite : ni contexte audio, ni téléchargement. Une page rechargée est muette jusqu'à l'entrée.
- Couper le son l'éteint en 0,35 seconde, puis suspend tout. Le silence ne coûte rien.
- Une famille à zéro est mise en pause, pas seulement inaudible.
- Une page cachée se tait. Elle ne reprend que si le son était actif.
- Un morceau manquant ou abîmé est passé ; si aucun ne se lit, l'ambiance prend la place. Un message le dit. Remettre le son suffit pour réessayer.
- Le morceau suivant se télécharge 45 secondes avant la transition, jamais plus tôt.
- La musique ne s'interrompt ni ne se recharge en changeant de vue, de mode, de langue, de qualité ou en plein écran.
- Mettre la musique en pause ne touche pas à la simulation, et l'inverse non plus.
- Un même geste ne produit qu'un son. Les répétitions s'adoucissent. Quatre voix au plus.
- Déplacer la caméra, survoler ou taper ne produit aucun son.

**Page cachée.** Elle se tait et reprend à l'endroit exact : comportement d'origine, gardé. Continuer en arrière-plan est possible, mais surprendrait qui a simplement changé d'onglet. À décider par le fondateur.

**Touches multimédias** du clavier ou d'un casque : pause, reprise, morceau suivant et précédent. Sans cela, le navigateur arrêtait la musique sans que l'interface le sache.

**Mémoire.** Les morceaux sont lus en flux : décodé d'un bloc, chacun occuperait environ 110 Mo. Chromium garde en mémoire ce qu'il a téléchargé : environ 3 Mo par changement, jusqu'à un plafond de 200 Mo atteint après 80 changements. **Ce n'est pas une fuite d'AETHER** : un lecteur nu, sans son code, donne la même courbe, et 350 changements ne dépassent pas ce plafond.

### L'entrée

Décision du fondateur, 22 décembre 2026 : l'immersion sonore commence en entrant dans AETHER.

- **Jamais avant ce geste**, même si le navigateur l'autorisait. Étudié pour RESONANCE 0, et écarté : l'écran annonce le son et propose le silence ; jouer déjà retirerait ce choix.
- L'introduction le dit **avant** : « En entrant, vous activez la musique et les sons. » À côté, « Entrer en silence ».
- C'est le geste d'entrée lui-même qui démarre le son : aucune restriction de navigateur n'est contournée. Le son monte en sept secondes, pendant l'approche.
- **Le silence choisi est retenu**, à l'entrée comme plus tard. À la visite suivante, l'écran dit « En silence, comme la dernière fois » et propose l'inverse.
- Échap entre en silence sans changer ce choix : cette touche ne vaut pas accord, et les navigateurs ne la comptent pas comme un geste.
- Couper le son reste à une touche, `S`, partout, et à un bouton dans la contemplation.

### Le panneau du son

Le bouton du son ouvre une petite carte : l'interrupteur, le morceau et sa provenance, précédent, pause, suivant, volume de la musique et des sons d'interaction. Elle se ferme avec Échap, en cliquant ailleurs, ou quand autre chose s'ouvre. Aucun titre n'apparaît à l'écran quand le morceau change. La contemplation garde son seul bouton.

**La pause vaut pour la visite** : à la suivante, l'écran d'entrée annonce de nouveau la musique. Pour s'en passer durablement, mettre son volume à zéro, ou entrer en silence : ces deux choix sont retenus.

### Réglages

| Réglage | Origine | Pourquoi |
| --- | --- | --- |
| Son | Activé par l'entrée, ou silence si c'est le dernier choix | Annoncé avant, refusable au même endroit |
| Général | 60 | Valeur d'avant RESONANCE, conservée |
| Musique | 80 | Présente, sous la voix d'une conversation |
| Ambiances | 70 | Seules, quand la musique se tait |
| Interactions | 70 | Audibles sans surprendre |

Ces valeurs viennent de mesures ; le fondateur les a approuvées à l'écoute. L'échelle suit une puissance 1,5, pour que chaque pas s'entende à peu près autant.

### Niveaux mesurés

| Fichier | Niveau (LUFS) | Écart de dynamique | Crête |
| --- | --- | --- | --- |
| AETHER, à la lecture | −20,0 | 6,8 LU | −7,2 dB |
| GENESIS, à la lecture | −20,0 | 4,2 LU | −8,2 dB |
| Air de l'horizon | −30,1 | 5,4 LU | −16,4 dB |
| Fond de l'horizon | −29,9 | 4,1 LU | −18,4 dB |
| Sons d'interaction | | | −17 dB |

Aucun clic détecté. **Ces chiffres ne disent rien du niveau réel dans une oreille**, qui dépend de l'appareil et de son volume.

### Formats

| Format | Pour | Poids total |
| --- | --- | --- |
| Opus dans MP4 | Les deux morceaux, tels que fournis | 9,8 Mo |
| Opus dans WebM | Ambiances et interactions, choisi en premier | 3,2 Mo |
| MP3 | Les mêmes, pour les autres navigateurs | 4,3 Mo |

Rien avant le geste d'entrée. Ensuite, 3,3 Mo dans les douze premières secondes avec la musique, contre 8,5 Mo avant RESONANCE 0. Seul Chromium a été essayé.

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
| Les huit autres compositions | Une entrée chacune dans `src/data/music.ts`, et sa fiche |
| Une narration (ODYSSEY) | Un quatrième nom dans `BUSES`, avec son volume |
| Baisser la musique sous la voix | Un gain entre le bus musique et le général, abaissé pendant la lecture |
| Sous-titres et transcriptions | Avec la narration : le moteur ne porte aucun texte |
| AETHER STUDIO | Les rendus WAV de `tools/score`, sans perte, piste par piste si besoin |

## La première musique

« Beyond the Horizon », jouée de la v0.2.4 à la v0.3.0-dev.7, est archivée dans [archive/audio](../archive/audio/README.md). L'application ne la lit plus et ne la télécharge plus.

#### Beyond the Horizon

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

##### La variation en apesanteur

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

## Limites

- L'enchaînement, les niveaux et le panneau n'ont pas encore été écoutés. Essais regroupés avant le déploiement : [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).
- Safari, Firefox et les téléphones non essayés. Safari sur iPhone peut refuser un second lecteur : le morceau suivant commence alors après la fin du premier, sans fondu.
- Deux morceaux seulement : dix minutes, puis on réentend le premier.
- Les cordes sont des sections enregistrées note à note : pas de vrai legato.
