# Audit de l'interface, v0.2.0

Méthode : parcours de l'application en se mettant à la place de quelqu'un qui ne connaît ni AETHER, ni l'astronomie, ni les logiciels 3D ; captures à 1280, 1024 et 390 px ; relevé automatique des libellés, tailles de cibles et de l'ordre du clavier ; lecture du code. **Ce n'est pas un test utilisateur** : personne d'extérieur n'a participé.

| # | Constat | Gravité | Correction en v0.2.1 |
| --- | --- | --- | --- |
| 1 | Les curseurs d'expérimentation sont dans un onglet d'un panneau nommé « Lecture scientifique » : rien ne laisse deviner qu'ils existent | Forte | « Expérimenter » est une des quatre intentions, à un clic |
| 2 | 10 commandes sur 15 sont des icônes sans mot (sur grand écran, hors mesures) ; l'infobulle du navigateur est lente et absente au toucher | Forte | Mots sous les commandes principales, infobulles rapides avec la touche |
| 3 | Aucune prise en main : rien ne dit que l'on peut tourner et zoomer | Forte | Visite facultative de moins d'une minute |
| 4 | « 23,0 r_s », « × 0,9780 » dès l'arrivée : le premier contact est un tableau de mesures | Forte | Mesures derrière un mot au niveau Découverte, ouvertes aux autres niveaux, choix enregistré |
| 5 | Contempler demande quatre gestes dispersés : masquer, rotation, plein écran, son | Forte | Mode Contempler |
| 6 | Atlas accessible par trois chemins, dont une icône de livre muette ; absent de la barre sur mobile | Moyenne | L'Atlas est une section du panneau, à la même place partout |
| 7 | « Lecture scientifique », écrit verticalement au bord, sonne comme un cours | Moyenne | Remplacé par « Comprendre » |
| 8 | Raccourcis au bas des Paramètres, recopiés à la main | Moyenne | Panneau d'aide (`?`), tiré de la table qui sert au clavier |
| 9 | Règle de distance graduée en r_s | Moyenne | « Près » et « Loin » pour les débutants |
| 10 | Les phénomènes ne sont listés que par leur nom savant | Moyenne | Une question simple sous chacun au niveau Découverte |
| 11 | La touche `R` anime la caméra même avec le mouvement réduit | Moyenne (défaut) | Corrigé |
| 12 | Fermer le panneau perd le focus du clavier | Moyenne (défaut) | Le focus entre dans le panneau et revient au bouton |
| 13 | Barre du haut trop dense sur téléphone, hors de portée du pouce | Moyenne | Intentions en bas de l'écran |
| 14 | Cibles tactiles de 40 px | Faible | 44 px, sauf la langue et les commandes à deux lignes (46 px de haut) |
| 15 | Les points de vue choisis ne servent que depuis une explication | Faible | Sept vues nommées dans Explorer |
| 16 | « Rétablir » actif même quand rien n'a changé | Faible | Inactif dans ce cas |
| 17 | Distance en r_s pendant l'approche | Faible | Réservée aux niveaux Passionné et Expert |

## Souris, clavier, toucher

| Action | Souris | Clavier | Toucher |
| --- | --- | --- | --- |
| Tourner | Glisser | Flèches | Un doigt |
| Zoomer | Molette, + et − | `+` `−` | Pincer, + et − |
| Expliquer | Survol, clic | `Tab`, `Entrée` | Appui |
| Retrouver les commandes en contemplation | Bouger | N'importe quelle touche | Appui |
| Quitter la contemplation | Quitter | `Échap`, `C`, `H` | Quitter |

## Laissé en l'état

- Six modules sur sept sont affichés comme indisponibles : c'est honnête et cela donne l'horizon du projet.
- Deux rangées en tête de panneau (niveau, sections) : elles répondent à deux questions différentes, et les regrouper cacherait l'une des deux.
- Le bouton + est à gauche, du côté « Près » de la règle, contrairement à l'habitude des cartes. Le changer inverserait la règle.
