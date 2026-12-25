# Avant de publier

Liste permanente. **La réussite d'une version n'autorise pas sa publication** : seule la décision du fondateur le fait.

Réussi : preuve disponible. Échoué. Non réalisé : personne ne l'a fait. Bloqué : dépend de quelqu'un ou de quelque chose. Non applicable : avec la raison.

| # | Contrôle | État au 22 décembre 2026 | Preuve ou manque |
| --- | --- | --- | --- |
| 1 | Validation du fondateur pour cette version | Réussi | RESONANCE v0.2.4 validée le 22 décembre 2026. N'autorise pas la publication |
| 2 | Autorisation explicite de publier | Bloqué | AETHER reste privé |
| 3 | Respect de la charte | Non réalisé | Écarts ouverts : [CHARTER_GAPS.md](CHARTER_GAPS.md) |
| 4 | Sources vérifiées | Réussi, avec deux réserves | 39 sur 41 ouvertes ; Hawking 1975 et la page de l'UAI n'ont pas été consultées, seulement citées d'après d'autres |
| 5 | Relecture scientifique externe | Non réalisé | Aucun spécialiste |
| 6 | Température du disque | Réussi sur la branche 0.3.0 | E-17 fermé, images validées le 24 décembre 2026. À fusionner |
| 7 | Avis de licence livrés | Réussi | Contrôlé à chaque build |
| 8 | Droits sur les captures (CC BY-SA) et sur les contenus produits avec une IA | Bloqué | Avis juridique : [LICENSES.md](LICENSES.md) |
| 9 | Disponibilité du nom | Non réalisé | Recherche officielle d'antériorités, obligatoire avant le lancement : [LEGAL.md](LEGAL.md) |
| 10 | Pages juridiques complètes et intégrées à l'application | Bloqué | Textes provisoires, **non intégrés** ; neuf informations à fournir |
| 11 | Relecture juridique | Non réalisé | |
| 12 | Confidentialité documentée | Réussi pour l'application | L'hébergeur reste à décrire |
| 13 | Réinitialisation des préférences | Réussi | Testée en français et en anglais |
| 14 | Vulnérabilités connues | Réussi | `npm audit` : 0. À refaire le jour même |
| 15 | En-têtes de sécurité sur l'hébergement | Bloqué | Hébergement non choisi ; testés en local |
| 16 | Accessibilité automatique | Réussi | axe-core, quatorze états |
| 17 | Lecteurs d'écran | Non réalisé | Protocole prêt : [ACCESSIBILITY.md](ACCESSIBILITY.md) |
| 18 | Chromium | Réussi | Scénarios automatiques |
| 19 | Firefox, Safari, Edge | Reporté | Section suivante |
| 20 | Téléphones réels | Reporté | Section suivante. Émulation seulement à ce jour |
| 21 | Performances sur de vraies cartes graphiques | Reporté | Section suivante |
| 22 | Stabilité sur plusieurs heures | Non réalisé | Endurance courte seulement |
| 23 | Essais avec de vraies personnes | Non réalisé | |
| 24 | Musique, ambiances et interactions écoutées | Non réalisé | Morceaux approuvés seuls, ambiances et interactions validées le 22 décembre 2026. Leur enchaînement dans l'application n'a pas été écouté : M8 bis |
| 24 ter | Droits des compositions Suno, formule et autorisation de diffusion | Bloqué | Fondateur et ChatGPT : E-26. D'ici là, `npm run build` les exclut |
| 24 quater | Visibilité du dépôt GitHub décidée | Bloqué | Fondateur : E-25 |
| 24 bis | Musique sans ressemblance avec une œuvre existante | Non réalisé | Oreille d'un musicien : E-20 |
| 25 | Adresse pour les signalements | Bloqué | À choisir par le fondateur |
| 26 | Documentation à jour | Réussi | Quatre documents écrits depuis les registres |
| 27 | Intégration continue réussie | Réussi | 49 scénarios sur 49, 22 décembre 2026 : E-14. À refaire sur la version publiée |
| 28 | Déploiement répété sur une adresse d'essai | Bloqué | Hébergement non choisi |
| 29 | Retour arrière | Non réalisé | Prévoir : garder la version précédente en ligne, prête à être rétablie |
| 30 | Accès `#debug` retiré ou assumé | Non réalisé | Décision du fondateur |

| 31 | Version affichée : numéro, commit et nature exacts | Réussi en développement | Panneau de version. À relire sur la version publiée, sans la mention de développement |

## Essais sur les machines du fondateur, juste avant le déploiement

**Décision du fondateur, 24 décembre 2026** : tous les essais matériels personnels sont regroupés ici, à la fin. Aucun n'est demandé avant, et aucun ne retient une phase de développement. **Ils restent des conditions de publication.** D'ici là, toute durée vient d'un rendu logiciel et ne dit rien d'une carte.

Pour chaque essai : noter la version avec « Copier ces informations », la machine, le navigateur, la définition et la qualité.

| # | Essai | Où | Réussi si |
| --- | --- | --- | --- |
| M1 | **Fluidité** : `npm run measure`, quatre qualités, trois vues, verre dépoli | RTX 4070 Ti Super, 3440 × 1440 | **60 images par seconde** : médiane sous 16,7 ms. `renderer` nomme bien la carte |
| M2 | **Banc de Kerr** : `research/kerr/gpu/bench.html`, deux fois | RTX | Moins de 16 ms à 3440 × 1440, de près |
| M2 bis | **Moteur de Kerr, moteur principal depuis D.3** : précision, compilation et durée d'une image à 0, 0,9 et 0,998. Mêmes contrôles que `research/kerr/d`, sur la vraie carte | RTX | Aucun rayon mal classé à plus de 10⁻³ du bord ; aucun magenta ni rouge avec `aether.kerr(0.9, { doubt: true })` ; anneau stable en mouvement |
| M3 | **Stabilité** : `npm run measure -- --quality high --soak 30` | RTX | Aucune perte de contexte, mémoire stable |
| M4 | **Pilotes** : Chrome, Edge, Firefox ; Direct3D et OpenGL si possible | RTX | Le shader compile, aucune erreur en console |
| M5 | **Disque, avant et après** : `AETHER-comparaison-disque.html`, plein écran, « Mesurer les durées » | RTX | Mêmes images que celles validées le 24 décembre 2026 |
| M6 | **Scintillement** : caméra en mouvement rapide, filaments, anneau, bord interne | RTX | Rien de gênant à l'œil |
| M7 | **Mac** : Safari et Chrome, trackpad, son | Mac du fondateur | Parcours complet sans défaut |
| M8 | **Téléphones** : iPhone et Android si possible, dix minutes | Appareils réels | Lisible, tactile, son, chaleur acceptable |
| M8 bis | **Écoute** : AETHER, GENESIS et leurs deux transitions, au casque, sur enceintes et sur téléphone ; niveau face aux sons d'interaction ; lecture sur Safari et Firefox | Tous | Aucun trou, aucun choc, volume à ne pas retoucher. Protocole : [LISTENING.md](LISTENING.md) |
| M9 | **Lecture** : Poppins, chiffres, exposants, symboles, version affichée | Chaque écran | Rien de coupé, rien de flou, chiffres stables |
| M10 | **Coup d'œil final** du fondateur | Écran habituel | Son accord |

Protocoles détaillés, sans autre liste : [PERFORMANCE.md](PERFORMANCE.md), [singularity-ii/PERFORMANCE.md](singularity-ii/PERFORMANCE.md), [LISTENING.md](LISTENING.md).

**Conclusion : AETHER n'est pas prêt à être publié.**
