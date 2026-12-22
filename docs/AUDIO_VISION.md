# Vision sonore

> **Document d'orientation. Rien de ce qui suit n'est développé.** Prévu pour RESONANCE (v0.2.4), après INTEGRITY.

Ce document détaille l'article 04 de la [charte](../AETHER_CHARTER.md), qui fixe les principes et l'emporte en cas de désaccord.

## L'état actuel

AETHER ne contient qu'une ambiance de synthèse (`AmbientEngine`, dans `src/core/audio`) : un bourdon grave, un souffle filtré et une réverbération calculée. Elle est coupée par défaut, étiquetée artistique, et **n'a jamais été écoutée par l'équipe de développement**. Ce n'est pas une identité sonore. Aucune musique provisoire ne doit la compléter : mieux vaut le silence qu'un son médiocre.

## Le caractère

- Une identité originale, que l'on reconnaîtrait les yeux fermés.
- Des musiques mélodiques, cinématographiques, agréables à écouter longtemps.
- Des instruments crédibles et des textures organiques.
- Aucun son strident, robotique ou agressif.

## Trois familles, trois volumes

| Famille | Rôle | Exigence |
| --- | --- | --- |
| Musique | Porter l'émotion | Mélodie, progression, transitions progressives |
| Ambiance | Donner un lieu | Propre à chaque module |
| Interactions | Confirmer un geste | Courtes, douces, raffinées, jamais indispensables |

Chaque famille a son propre réglage, indépendant des autres. Une quatrième, la **narration**, doit pouvoir s'y ajouter sans tout reprendre (voir ODYSSEY, [FUTURE_CONCEPTS.md](FUTURE_CONCEPTS.md)).

## L'image et la musique

- Les compositions et les animations sont pensées **ensemble, à la vitesse nominale 1×** : c'est là que leur accord artistique et cinématographique se juge.
- Quand le visiteur ralentit ou accélère les animations (caméra de 0,25× à 2×, même version : [FUTURE_CONCEPTS.md](FUTURE_CONCEPTS.md), « Vitesse de la contemplation »), **la musique garde son tempo et sa hauteur d'origine**. Elle n'est ni étirée ni accélérée.
- L'accord ne doit donc pas dépendre d'une synchronisation à l'image près : il doit rester agréable à 0,25× comme à 2×.

## Le respect du visiteur

- **Aucune lecture imposée.** Le son ne démarre que sur un geste explicite.
- **Le silence est un choix, et il est respecté** : il est retenu d'une visite à l'autre.
- Une transition musicale ne coupe pas net et ne surprend pas.
- Aucune information n'existe seulement par le son.

## Art et science ne se confondent pas

- **Ambiance artistique** : composée pour l'émotion. Elle ne représente aucun signal, et l'application le dit.
- **Sonification scientifique** : une donnée réelle convertie en son. Elle cite sa source, sa méthode de conversion et ce qui a été transformé (hauteur, durée, amplitude), et porte une étiquette de preuve comme toute autre affirmation.
- Le son ne se propage pas dans le vide : rien ne doit laisser croire que l'on « entend » un trou noir.

## Droits et traçabilité

Aucune ressource n'entre dans le dépôt sans une fiche complète, et sans vérification de ses droits **avant** l'intégration :

| Champ | Contenu |
| --- | --- |
| Titre et fichier | Nom de l'œuvre, chemin dans le dépôt |
| Auteur | Composition, interprétation, enregistrement |
| Origine | Commande, création interne, banque : lien et date |
| Licence | Texte exact, usages permis, attribution demandée |
| Outils | Instruments, logiciels, banques d'échantillons et leurs propres licences |
| Modifications | Montage, mixage, conversion |
| Vérification | Qui, quand, sur quelle pièce |

## Architecture à prévoir

Pistes pour RESONANCE, à confirmer à ce moment-là :

- un point d'entrée unique, avec un bus par famille et un volume général ;
- une ambiance déclarée par chaque module, comme ses points de vue, sans cas particulier dans l'interface commune ;
- des fichiers chargés à la demande, jamais avant que le son soit demandé ;
- un effacement de la musique sous la voix, pour accueillir la narration plus tard ;
- une mesure du poids et de la mémoire, la machine du fondateur étant modeste.

## Conditions de réussite

Écoute par le fondateur sur casque, enceintes et téléphone ; écoute prolongée d'au moins une demi-heure ; aucune ressource sans fiche ; silence respecté, vérifié par test ; accord avec l'image jugé à 1×, puis contrôlé à 0,25× et 2×.
