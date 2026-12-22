# État du projet

Version **0.1.0 GENESIS**, 22 décembre 2026.

## Fonctionne

- Introduction, approche, interface complète en français et en anglais.
- SINGULARITY, premier objet : trou noir de Schwarzschild et disque d'accrétion.
- Six autres modules : annoncés comme non développés, non ouvrables.

## Vérifié

| Contrôle | Résultat |
| --- | --- |
| TypeScript strict, ESLint | Aucune erreur |
| Tests unitaires | 65 sur 65 |
| Build de production | Réussi, environ 400 ko de JavaScript compressé (gzip), dont 190 ko pour three.js |
| Scénarios de bout en bout, Chromium | 9 sur 9 |
| Taille de l'ombre rendue | Moins de 3 % d'écart avec la théorie à 12 et 23 r_s |

## Pas encore vérifié

- **Fréquence d'images sur un vrai GPU.** L'environnement de développement n'a qu'un rendu logiciel (environ 2 images par seconde en 960 × 560, qualité Moyenne), ce qui ne dit rien d'une carte graphique. L'objectif de 60 images par seconde n'est donc **ni atteint ni démenti**. L'application affiche la valeur mesurée dans Paramètres.
- Firefox, Safari, Edge et téléphones réels. Le petit écran n'est testé que par émulation dans Chromium.
- L'ambiance sonore démarre et s'arrête sans erreur, mais n'a pas été écoutée.
- Le plein écran n'est pas couvert par les tests automatiques.
- Aucun essai avec un lecteur d'écran.
- Aucune relecture scientifique externe. Les coefficients de deux formules de couleur restent à confronter aux articles (voir SCIENCE.md, section Ciel).

## Limites connues

- Pas de rotation du trou noir ; voir la liste complète dans [SCIENCE.md](SCIENCE.md).
- Texture du disque un peu floue vue presque par la tranche, choix fait pour éviter le scintillement.
- Très près du trou noir, à qualité Basse, les images secondaires fines peuvent se pixelliser.
- Le mode automatique ajuste la résolution, pas le nombre de pas. Une carte faible peut demander de choisir Basse à la main.
- Le build signale `INEFFECTIVE_DYNAMIC_IMPORT` pour l'accès `#debug` : sans conséquence.

## Prochaine étape conseillée

Mesurer la fréquence d'images sur deux ou trois machines réelles, régler les préréglages, puis commencer la métrique de Kerr. Voir [ROADMAP.md](ROADMAP.md).
