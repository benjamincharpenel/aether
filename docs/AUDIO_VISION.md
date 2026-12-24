# Vision sonore

> **Les principes.** Ce qui est réalisé depuis RESONANCE (v0.2.4) est décrit dans [AUDIO.md](AUDIO.md).

Ce document détaille l'article 04 de la [charte](../AETHER_CHARTER.md), qui fixe les principes et l'emporte en cas de désaccord.

## Le caractère

- Une identité originale, que l'on reconnaîtrait les yeux fermés.
- Des musiques mélodiques, cinématographiques, agréables à écouter longtemps.
- Des instruments crédibles et des textures organiques.
- Aucun son strident, robotique ou agressif.

> **Depuis le 24 décembre 2026**, la musique est générée avec Suno, sur décision du fondateur. Rôles et conditions dans [ROADMAP.md](ROADMAP.md). Elle n'est jamais présentée comme composée ou enregistrée par des musiciens.

## Trois familles, trois volumes

| Famille | Rôle | Exigence |
| --- | --- | --- |
| Musique | Porter l'émotion | Mélodie, progression, transitions progressives |
| Ambiance | Donner un lieu | Propre à chaque module |
| Interactions | Confirmer un geste | Courtes, douces, raffinées, jamais indispensables |

Chaque famille a son propre réglage, indépendant des autres. Une quatrième, la **narration**, pourra s'y ajouter ([AUDIO.md](AUDIO.md), « Pour la suite »).

## L'image et la musique

- Les compositions et les animations sont pensées **ensemble, à la vitesse nominale 1×** : c'est là que leur accord artistique et cinématographique se juge.
- Quand le visiteur ralentit ou accélère les animations (caméra de 0,25× à 2×), **la musique garde son tempo et sa hauteur d'origine**. Elle n'est ni étirée ni accélérée.
- L'accord ne doit donc pas dépendre d'une synchronisation à l'image près : il doit rester agréable à 0,25× comme à 2×.

## Le respect du visiteur

- **Aucune lecture imposée.** Le son commence avec le geste d'entrée, annoncé avant lui, et l'on peut entrer en silence au même endroit.
- **Le silence est un choix, et il est respecté** : il est retenu d'une visite à l'autre.
- Une transition musicale ne coupe pas net et ne surprend pas.
- Aucune information n'existe seulement par le son.

## Art et science ne se confondent pas

- **Ambiance artistique** : composée pour l'émotion. Elle ne représente aucun signal, et l'application le dit.
- **Sonification scientifique** : une donnée réelle convertie en son. Elle cite sa source, sa méthode de conversion et ce qui a été transformé (hauteur, durée, amplitude), et porte une étiquette de preuve comme toute autre affirmation.
- Le son ne se propage pas dans le vide : rien ne doit laisser croire que l'on « entend » un trou noir.

## Droits et traçabilité

Aucune ressource n'est **diffusée** sans une fiche complète et sans vérification de ses droits. Tant qu'elle ne l'est pas, elle reste hors de toute version diffusée, et `npm run build` la refuse :

| Champ | Contenu |
| --- | --- |
| Titre et fichier | Nom de l'œuvre, chemin dans le dépôt |
| Auteur | Composition, interprétation, enregistrement |
| Origine | Commande, création interne, banque : lien et date |
| Licence | Texte exact, usages permis, attribution demandée |
| Outils | Instruments, logiciels, banques d'échantillons et leurs propres licences |
| Modifications | Montage, mixage, conversion |
| Vérification | Qui, quand, sur quelle pièce |

## Conditions de réussite

**Validation artistique donnée par le fondateur le 22 décembre 2026.** Protocole : [LISTENING.md](LISTENING.md). Écoute par le fondateur sur casque, enceintes et téléphone ; écoute prolongée d'au moins une demi-heure ; aucune ressource sans fiche ; silence respecté, vérifié par test ; accord avec l'image jugé à 1×, puis contrôlé à 0,25× et 2×.
