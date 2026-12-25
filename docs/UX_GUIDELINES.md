# Guide de l'expérience

> **« L'émerveillement précède la connaissance. »**

Ces règles s'appliquent à chaque développement. Une fonctionnalité qui les enfreint n'est pas finie.

## Philosophie

AETHER repose sur quatre piliers, dans cet ordre :

1. **Contempler** : la scène se suffit à elle-même.
2. **Explorer** : on y circule sans mode d'emploi.
3. **Comprendre** : la réponse est là quand la question vient, jamais avant.
4. **Expérimenter** : on touche, on change, on voit.

AETHER ne donne jamais l'impression de suivre un cours de physique. L'apprentissage est une conséquence de la curiosité. L'interface s'efface au profit de l'expérience.

En pratique, avant d'ajouter quoi que ce soit : *est-ce que cela donne envie de regarder, ou est-ce que cela demande de lire ?*

## Navigation

- **Quatre intentions, en toutes lettres** : Explorer, Comprendre, Expérimenter, Contempler. En haut sur grand écran, sous le pouce sur petit écran. Elles ne changent pas d'un module à l'autre.
- **Un seul niveau.** Un panneau, quatre sections toujours visibles sur une ligne (Observer, Expérimenter, Modèle, Atlas). Pas de menu dans un menu.
- **Le même bouton ouvre et ferme.** La même touche aussi.
- **Échap défait une seule chose à la fois**, la dernière ouverte, et finit toujours sur la scène : explication, menu, contemplation, interface masquée, recherche, panneau, visite, conseil.
- **La scène reste active** pendant que l'on se sert des panneaux. Seuls Explorer, Aide et Paramètres couvrent l'écran, parce que l'on y choisit puis l'on repart.
- Toute navigation passe par `src/stores/navigation.ts`. Un bouton ne modifie jamais l'état lui-même.

## Hiérarchie des commandes

| Rang | Quoi | Comment |
| --- | --- | --- |
| 1 | La scène | Glisser, zoomer. Toujours disponible, rien ne l'intercepte |
| 2 | Les quatre intentions | Des mots, visibles en permanence |
| 3 | Les gestes courants (orbite caméra, pause, repères, distance, recentrer) | Icône **et** mot |
| 4 | Le confort (langue, son, plein écran, aide, paramètres) | Icône connue, infobulle avec la touche |
| 5 | L'avancé (mesures, réglages fins, raccourcis) | À une étape, jamais imposé |

- Une icône ne va jamais seule : un mot dessous si c'est une commande principale, une infobulle sinon.
- Au niveau Découverte, **la question est le titre**, le terme technique vient dessous.
- Un nombre n'est pas une porte d'entrée. Au niveau Découverte, les mesures attendent qu'on les demande.
- On n'affiche pas deux chemins identiques côte à côte.

## Catalogue (Explorer)

- Trois parties, dans cet ordre : la destination ouverte, ses points de vue, les voyages à venir.
- **Une image est une capture du moteur, ou ce n'est pas une image.** Un module absent est dessiné, jamais simulé, avec les mots « Pas encore développé ».
- Un point de vue s'atteint d'une touche et d'un clic.

## Version

- Une ligne discrète dit quelle version est ouverte, dès l'écran de lancement. Survol, focus ou clic : le détail, et une copie en un geste.
- Elle s'efface avec l'interface, et n'existe plus sur une version stable. Le détail reste dans Paramètres.

## Open Knowledge

- L'Atlas explique, Open Knowledge dit d'où l'on tient ce que l'on affirme. Les deux ne se recopient pas.
- Un accès discret, jamais une étape : touche `K`, onglet Modèle, Atlas, crédits, ou une référence touchée.
- Une fiche dit ce qui a été vérifié **et ce qui ne l'a pas été**. « Inconnu » s'écrit.
- Fermer ramène exactement où l'on était. Retour ramène à la carte ouverte, avec le focus.
- Retour est un bouton à part, avec son mot, jamais une icône dans le champ de recherche. Échap efface d'abord la recherche, puis ferme.

## Rotation du trou noir

- **« Rotation du trou noir »** dans les paramètres, **« Orbite caméra »** dans la barre : deux gestes, deux noms, jamais « Rotation » seul. En anglais, *Black hole spin* et *Camera orbit*.
- Jamais « spin » en français hors du niveau Expert. Un nom avant un nombre : « Rapide, dans le sens du disque », puis +0,9.
- Six rotations remarquables à une flèche de distance, sans six boutons. Le retour à zéro est toujours au même endroit.
- **Ce n'est pas un trou noir qui accélère** : la phrase est sous le curseur, aux trois niveaux.
- Une valeur devenue impossible ne disparaît pas en silence : on dit ce qui était demandé, ce qui est appliqué, et que le choix reviendra.
- Un réglage que la machine ne peut pas suivre est retiré et expliqué, jamais laissé sans effet.
- **Comparer ne se paie d'aucun réglage** : un bouton, maintenu ou touché, et `Z`. Ce qui est montré à la place de ce qui est choisi s'annonce sur la scène, avec le chemin du retour, même panneau fermé.
- **Une expérience prête la scène, elle ne la prend pas** : un geste pour l'avoir, un geste pour tout retrouver, et Échap.
- Sur téléphone, cette annonce tient en une pastille, à côté de la version : le trou noir passe d'abord.
- Un schéma s'appelle schéma, vit dans le panneau, et disparaît avec lui.
- Le traitement de la lumière est un réglage d'image : même place dans Paramètres et dans Réglages visuels, un seul choix.

## Son et vitesse

- **Jamais de son sans geste.** L'entrée active le son, l'écran le dit avant, et « Entrer en silence » est juste à côté. Pas de fenêtre. La touche `S` coupe et remet ; le bouton ouvre un petit panneau, dont l'interrupteur est la première commande.
- Le dernier choix fait foi : qui a choisi le silence entre en silence.
- Un son accompagne un geste qui ouvre, choisit ou change de mode. Survoler, déplacer, régler ou taper reste silencieux. Aucune information n'existe seulement par le son.
- Un interrupteur, un volume, puis trois pour qui veut. Pas de table de mixage, pas de visualiseur, pas de pochette.
- **Le morceau joué se lit dans le panneau, et nulle part ailleurs.** Aucun message quand il change. La contemplation garde un seul bouton.
- La vitesse de contemplation se règle là où l'on contemple. Sa valeur est un bouton qui ramène à 1×. Quand le confort limite la caméra, une phrase le dit.

## Interface au repos

- Après 12 secondes sans geste, les barres passent à 30 % d'opacité. Le délai se règle dans les paramètres (12, 30, 60 secondes) ou se coupe (« Jamais »). Elles restent utilisables et reviennent au premier geste, quel qu'il soit.
- Jamais pendant une lecture, la visite ou un conseil, panneau ouvert, bouton de souris tenu, pointeur posé sur une commande, focus du clavier visible, ni si le système demande plus de contraste. Des mesures affichées restent pleinement lisibles.

## Prise en main (visite)

- **Proposée, jamais imposée.** Après que la scène a été vue. Deux issues d'égale importance : la suivre, ou explorer librement.
- **Moins d'une minute.** Une étape, une phrase, un geste. Le total des textes est limité par un test.
- **Le geste valide.** On ne demande pas de confirmer ce que l'on vient de voir. Une étape peut aussi être passée, reprise ou quittée.
- **Elle parle de l'application, pas de la science** (vérifié par test).
- Elle désigne l'élément par un contour discret, sans assombrir ni bloquer le reste. La carte ne couvre pas le sujet.
- Les mots suivent l'appareil : souris, doigt, clavier.
- Ni quiz, ni score, ni progression obligatoire. Proposée une fois, rejouable depuis l'aide et les paramètres.

## Aide contextuelle

- Un conseil par situation, **une seule fois dans la vie du visiteur**, d'une ligne, qui s'en va seul.
- Jamais deux à la fois, jamais pendant la visite, jamais par-dessus une lecture.
- Un bon conseil donne envie d'essayer (« Coupez la courbure de la lumière, et regardez l'arche disparaître ») ; il n'énumère pas.
- Tout se coupe d'un interrupteur.
- L'aide (`?`) liste les raccourcis depuis la table que le clavier exécute (`src/hooks/shortcuts.ts`) : ce qui est écrit est ce qui marche.

## Contemplation

- L'interface s'efface en douceur ; les repères et les explications disparaissent.
- **Caméra automatique facultative.** Une courbe continue à travers des vues choisies à l'œil, sans arrêt ni à-coup, à moins de 3 degrés par seconde. Elle rejoint la caméra là où elle est.
- **La main gagne toujours**, à l'instant, sans quitter le mode. Le voyage ne reprend que si on le demande.
- Les commandes reviennent au moindre mouvement, repartent après trois secondes, et contiennent toujours « Quitter ». Le curseur disparaît avec elles.
- **On en sort par tous les chemins** : Échap, `C`, `H`, « Quitter », ou n'importe quelle autre intention. En plein écran, Échap quitte les deux.
- La sortie est expliquée la première fois, pas les suivantes.
- L'écran reste allumé si le navigateur le permet. Aucune ressource graphique n'est créée (vérifié par test).
- Avec le mouvement réduit : la caméra ne bouge pas d'elle-même. Le voyage, s'il est demandé, devient une suite de vues fixes séparées par un fondu.

## Animations

- Elles disent d'où vient une chose et où elle va. Rien d'autre.
- 140 à 420 ms pour l'interface, sans rebond. Les mouvements longs appartiennent à la caméra.
- Aucun délai avant d'obéir. Exceptions voulues : l'offre de visite attend une seconde que la scène soit vue, et une étape réussie reste affichée 1,3 s pour que l'on voie l'effet de son geste.

## Accessibilité

- Tout se fait au clavier, avec un focus visible. Le focus entre dans ce que l'on ouvre et revient d'où il vient.
- Cibles tactiles de 44 px, 40 px au minimum. Textes au contraste AA (4,5:1, vérifié avec un disque blanc derrière la surface).
- Un texte posé sur la scène a une ombre ou un fond : le disque peut être blanc derrière.
- Rien ne repose sur la couleur, le survol ou le son seuls.
- Le mouvement réduit, du système ou des paramètres, est respecté partout.

## Ce qu'un nouveau module doit fournir

1. **Quatre vues au moins** (`vistas`), choisies à l'œil et nommées simplement : elles servent à Explorer et à Contempler. Leurs images (`pictures`) sont prises par `scripts/capture-destinations.mjs`.
2. Les trois sections du panneau (`Panel`), dans le même ordre et avec le même sens.
3. Une question de curiosité pour chaque sujet, au niveau Découverte.
4. Un conseil d'expérience (`experimentTip`) qui donne envie d'essayer.
5. Ses repères activables (`labels`) et effaçables (`clearMarks`).
6. Ses raccourcis (`shortcuts`), nommés dans les deux langues et sans conflit.
7. Un passage de la prise en main de bout en bout, sans texte à changer.

## Limite de ce guide

Il s'appuie sur un audit fait par les développeurs en adoptant le regard d'un débutant, et sur des tests automatiques. **Aucun visiteur réel n'a encore essayé AETHER dans un cadre organisé.** Leurs retours priment sur ces règles.
