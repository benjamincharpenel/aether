# Accessibilité

Objectif de référence : WCAG 2.2, niveau AA. **Aucune conformité n'est revendiquée.** Un outil automatique ne voit qu'une partie des problèmes, et aucun essai avec un lecteur d'écran ni avec des personnes concernées n'a été fait.

## Contrôles faits

| Point | Méthode | Résultat |
| --- | --- | --- |
| Règles automatiques A et AA, 2.0 à 2.2 | axe-core, quatorze états de l'application, à chaque passage des tests | Aucun défaut restant |
| Contraste du texte | Calcul, avec un disque blanc derrière la surface | Au moins 4,5:1 |
| Contraste d'Open Knowledge | Pixel le plus clair sous le texte, relevé sur quatre vues du disque (de face, de près, du dessus, au ras) | Texte 14,5:1, texte secondaire 7,2:1, bord des champs 3,5:1 au moins |
| Clavier | Scénarios : ouverture, retour, Échap, focus rendu | Fonctionne ; pas de piège |
| Dialogues | Focus retenu dedans, rendu à la fermeture, titre annoncé | Fonctionne |
| Navigation dans Open Knowledge et l'Atlas | Le focus va au titre de la page ouverte | Fonctionne |
| Résultats de recherche et de filtre | Nombre annoncé (`role="status"`) | Fonctionne |
| Cibles tactiles | Mesure sur petit écran | 40 px au moins pour les commandes principales, 24 px visés ailleurs |
| Petits écrans, zoom | Huit tailles dès 320 px de large | Rien ne sort de l'écran |
| Mouvement réduit | Scénarios | Ni approche, ni dérive, ni glissement |
| Couleur seule | Relecture : étiquettes, statuts, états actifs | Toujours un mot ou une forme |
| Formules | KaTeX produit du MathML, dans l'Atlas et dans les fiches de modèles ; écriture en clair en attendant | Présent, non écouté |
| Langue des passages | Titres anglais des sources marqués `lang="en"` | Présent |

## Défauts trouvés et corrigés

**Nom lu et mot affiché différents** (critère 2.5.3) : « Pause », « Reprendre », « Repères » et le choix de langue n'avaient pas leur mot visible dans le nom lu. Une commande vocale ne les trouvait pas. Le défaut existait depuis FLOW.

**Focus perdu en fermant Open Knowledge** (critère 2.4.3) : à la première ouverture depuis une référence, le focus repartait au début de la page. La version précédente de ce document affirmait à tort que tout fonctionnait. Il revient maintenant à la référence, et le bouton Retour redonne le focus à la carte ouverte. Testé au clavier.

Les nouveaux écrans ont suivi les mêmes règles dès l'écriture : champs avec un contour visible et un libellé, listes et zones de texte dans le parcours au clavier des dialogues.

## Limites connues

- La scène 3D n'a pas d'équivalent textuel complet. Les panneaux en décrivent les phénomènes, mais personne n'a vérifié que cela suffit sans voir.
- Les repères posés sur la scène suivent l'image : leur ordre au clavier peut surprendre.
- Les valeurs qui changent en continu ne sont pas annoncées, pour ne pas noyer un lecteur d'écran.
- Le soulignement pointillé des termes est discret.

## Protocole d'essai, à réaliser

**En attente : demande des personnes et des appareils.**

1. **Lecteurs d'écran** : NVDA avec Firefox, VoiceOver avec Safari sur Mac et iPhone, TalkBack avec Chrome sur Android.
2. **Parcours** : passer l'introduction ; ouvrir Comprendre et lire un phénomène ; changer de niveau ; chercher « horizon » dans l'Atlas ; ouvrir une source depuis une affirmation et revenir ; changer un paramètre ; entrer et sortir de la contemplation ; réinitialiser les préférences.
3. **À noter** : ce qui est annoncé, ce qui manque, où l'on se perd, les formules, la durée.
4. **Autres situations** : zoom à 200 et 400 %, clavier seul, commande vocale, espacement de texte augmenté, contraste élevé.
5. **Personnes** : au moins cinq, dont des personnes aveugles, malvoyantes et à mobilité réduite. Leur retour prime sur ce document.
