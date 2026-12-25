# Confidentialité

Ce que fait l'application, vérifié dans le code et pendant l'exécution. Le texte destiné au public est dans [LEGAL.md](LEGAL.md).

## Ce qui est enregistré

Dans le stockage local du navigateur (`localStorage`), et nulle part ailleurs :

| Entrée | Contenu | But | Durée |
| --- | --- | --- | --- |
| `aether.settings` | Langue, niveau d'explication, qualité, traitement de la lumière, animations, volumes, choix du silence, vitesse de contemplation, surfaces en verre, effacement, voyage automatique, affichage des mesures | Retrouver ses réglages | Jusqu'à effacement par le visiteur ou par son navigateur |
| `aether.guide` | Prise en main faite ou passée, conseils déjà vus, conseils actifs | Ne pas répéter | Idem |

Aucune donnée d'identité, aucun historique, aucune position. Les paramètres du trou noir et les articles lus ne sont pas gardés.

## Ce qui n'existe pas

Ni cookie, ni stockage de session, ni base locale, ni cache applicatif, ni compte, ni mesure d'audience, ni publicité, ni télémétrie, ni service tiers. Des tests le vérifient : recherche dans le code, et relevé des requêtes, des cookies et des stockages pendant une visite.

## Le réseau

La page ne charge que ses propres fichiers, dont le catalogue d'étoiles et, seulement si l'on entre avec le son, les fichiers audio. Les liens vers les sources s'ouvrent à la demande, dans un nouvel onglet, sans indiquer d'où l'on vient (`noreferrer`).

## Le signalement d'une erreur

Il se rédige dans la page. Rien n'est envoyé : le visiteur le copie ou l'enregistre lui-même.

## Effacer

Paramètres, « Réinitialiser les préférences ». Les deux entrées d'AETHER disparaissent, et elles seules : une autre application de la même adresse n'est pas touchée.

## Ce qui dépend de l'hébergeur

L'hébergeur voit au moins l'adresse IP et la page demandée, et peut poser ses propres cookies. L'aperçu privé actuel est servi par une plateforme tierce, avec ses propres règles. À documenter quand l'hébergement sera choisi.
