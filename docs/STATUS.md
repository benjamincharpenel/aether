# État du projet

Version **0.2.1 FLOW**, 22 décembre 2026.

## Fonctionne

- Introduction, approche, interface complète en français et en anglais.
- SINGULARITY, premier objet : trou noir de Schwarzschild et disque d'accrétion.
- Navigation par quatre intentions, prise en main, contemplation, aide et conseils. Voir [UX_GUIDELINES.md](UX_GUIDELINES.md) et [UX_AUDIT.md](UX_AUDIT.md).
- Système pédagogique : trois niveaux, infobulles, comparaisons, formules, Atlas de 75 articles. Voir [EDUCATION.md](EDUCATION.md).
- Six autres modules : annoncés comme non développés, non ouvrables.

## Vérifié

| Contrôle | Résultat |
| --- | --- |
| TypeScript strict, ESLint | Aucune erreur |
| Tests unitaires | 182 sur 182 |
| Build de production | Réussi, environ 470 ko de JavaScript compressé (gzip), dont 190 ko pour three.js et 54 ko pour l'Atlas. 77 ko de plus pour KaTeX, à la première formule |
| Scénarios de bout en bout, Chromium | 24 sur 24 |
| Rendu 3D comparé à la v0.1, trois points de vue | Écart moyen de 1,0 à 1,3 sur 255, égal à celui du grain d'image entre deux captures de la v0.1. Shaders inchangés |
| Niveau, infobulles, Atlas | Aucune ressource GPU créée |
| Taille de l'ombre rendue | Moins de 3 % d'écart avec la théorie à 12 et 23 r_s |

## Pas encore vérifié

- **Fréquence d'images sur un vrai GPU.** L'environnement de développement n'a qu'un rendu logiciel (environ 2 images par seconde en 960 × 560, qualité Moyenne), ce qui ne dit rien d'une carte graphique. L'objectif de 60 images par seconde n'est donc **ni atteint ni démenti**. L'application affiche la valeur mesurée dans Paramètres.
- Firefox, Safari, Edge et téléphones réels. Le petit écran n'est testé que par émulation dans Chromium.
- L'ambiance sonore démarre et s'arrête sans erreur, mais n'a pas été écoutée.
- Le plein écran n'est pas couvert par les tests automatiques.
- Aucun essai avec un lecteur d'écran.
- **Aucun essai avec de vrais débutants** : la clarté du niveau Découverte, la durée de la visite et l'évidence de la navigation sont des intentions, pas des résultats.
- La contemplation n'a pas été laissée des heures sur un vrai écran secondaire. Sa courbe est testée par le calcul sur trois boucles.
- Le maintien de l'écran allumé dépend du navigateur et n'est pas testé.
- Aucune relecture scientifique externe. Aucun document cité n'a pu être ouvert : les références et les chiffres ont été confirmés par des extraits de recherche. Les coefficients de deux formules de couleur restent à confronter aux articles (voir SCIENCE.md, section Ciel).

## Limites connues

- Les comparaisons de durée et de distance supposent un espace plat, sauf mention contraire.
- Les longues formules chiffrées défilent horizontalement dans le panneau.
- Pas de rotation du trou noir ; voir la liste complète dans [SCIENCE.md](SCIENCE.md).
- Texture du disque un peu floue vue presque par la tranche, choix fait pour éviter le scintillement.
- Très près du trou noir, à qualité Basse, les images secondaires fines peuvent se pixelliser.
- Le mode automatique ajuste la résolution, pas le nombre de pas. Une carte faible peut demander de choisir Basse à la main.
- Le build signale `INEFFECTIVE_DYNAMIC_IMPORT` pour l'accès `#debug` : sans conséquence.

## Prochaine étape conseillée

Faire essayer le niveau Découverte à quelques personnes, mesurer la fréquence d'images sur des machines réelles, puis commencer la métrique de Kerr. Voir [ROADMAP.md](ROADMAP.md).
