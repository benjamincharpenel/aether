# Écarts avec la charte

Comparaison entre [AETHER_CHARTER.md](../AETHER_CHARTER.md) (v1.1, 22 décembre 2026) et `main` au commit `77e4572`, AURA v0.2.2. Faite par l'assistant de développement, sur le code et les documents. **Ce n'est ni un avis juridique, ni une expertise scientifique, ni une déclaration de conformité.**

**Statut de la charte** : elle se dit elle-même « soumise à la validation du fondateur ». L'amendement sonore de l'article 04 y est donné comme approuvé. Le reste attend la validation définitive.

## Écarts constatés

Aucun n'est corrigé ici. La colonne « Où » est une proposition ; le fondateur décide.

| # | Article | Constat | Où |
| --- | --- | --- | --- |
| 1 | 13, droits | Les avis de licence des bibliothèques (MIT, ISC) ne sont pas dans le build produit, alors que ces licences demandent de les conserver. Aucun fichier ne les rassemble | INTEGRITY |
| 2 | 13, droits | Newsreader, ajoutée avec AURA, est créditée dans le README mais **oubliée dans les crédits de l'application** | INTEGRITY |
| 3 | 13, droits | Le ciel vient d'un catalogue sous CC BY-SA 4.0. La portée du partage à l'identique sur les captures et le rendu n'a pas été examinée | INTEGRITY, avis compétent |
| 4 | 07, Open Knowledge | La section n'existe pas. Les références sont dans l'onglet Modèle et l'Atlas, sans licence, sans date de vérification ni identifiant séparé | INTEGRITY |
| 5 | 07, corrections | Pas d'historique propre aux corrections scientifiques : elles sont dispersées entre `CHANGELOG.md` et `SCIENCE.md` | INTEGRITY |
| 6 | 05 et 07, sources | 10 sources sur 34 n'ont été vérifiées que par des extraits. L'application le signale. Aucune relecture par un spécialiste | INTEGRITY, puis relecture humaine |
| 7 | 08 et 15, préférences | On peut rétablir les paramètres du trou noir, mais **aucune commande ne réinitialise les préférences** enregistrées | INTEGRITY |
| 8 | 15, confidentialité | Ce que l'application enregistre n'est documenté nulle part. Constat dans le code : deux entrées locales (`aether.settings`, `aether.guide`), aucun cookie, aucun compte, aucun service tiers | INTEGRITY |
| 9 | 14, juridique | Aucune mention légale ni information de confidentialité, même provisoire. L'éditeur et l'hébergeur sont à fournir par le fondateur | Avant publication |
| 10 | 16, signalement | Aucun moyen de signaler une erreur | INTEGRITY ou avant publication |
| 11 | 19, publication | Pas de liste de contrôle avant publication | INTEGRITY |
| 12 | 09, accessibilité | Aucun essai avec un lecteur d'écran, aucun audit complet. Aucune conformité n'est revendiquée | Consolidation |
| 13 | 11, performances | Aucune mesure sur une vraie carte graphique ; stabilité sur plusieurs heures non essayée | Consolidation |
| 14 | 12, qualité | Les contrôles existent mais se lancent à la main : pas d'intégration continue | Consolidation |
| 15 | 04, son | L'ambiance actuelle est une synthèse provisoire, jamais écoutée par l'équipe, loin de « véritables compositions mélodiques ». Pas de sons d'interaction | RESONANCE |
| 16 | 04, rythme | La vitesse de contemplation est fixe : ni rythme nominal « 1× », ni réglage. `AUDIO_VISION.md` n'en parle pas encore | À placer par le fondateur |

## Points de la charte déjà tenus

Vérifiés dans le code ou par les tests, sauf mention contraire.

| Article | Ce qui y répond |
| --- | --- |
| 02 | Visite facultative, rejouable, que l'on quitte à tout moment ; ni score ni quiz |
| 03 | Celestial Elegance, validée par le fondateur |
| 04 | Contemplation sans interface ; son coupé par défaut ; ambiance étiquetée artistique ; mouvement réduit respecté |
| 05 | Étiquettes de preuve sur les affirmations, sources obligatoires pour ce qui est observé, constantes et formules testées |
| 06 | Trois niveaux libres, unités expliquées, Atlas |
| 08 | Reprise en main immédiate de la caméra ; l'interface ne s'efface ni pendant une lecture ni pendant un geste |
| 09 | Clavier, focus visible, contraste calculé d'au moins 4,5:1, français et anglais |
| 10 | Modules chargés à la demande, dépendances dans un seul sens, décisions consignées |
| 12 | 197 tests unitaires et 30 scénarios, aucun supprimé |
| 15 | Aucun compte, publicité ni suivi ; `npm audit` sans vulnérabilité connue le 22 décembre 2026 |
| 17 à 19 | `main` modifiée seulement sur accord ; application privée |

## Contradictions

Aucune contradiction relevée entre la charte et les règles de `CLAUDE.md`, `AGENTS.md`, `UX_GUIDELINES.md` ou `SCIENCE.md`. La charte ajoute des obligations ; elle n'en annule aucune.

À noter : la charte v1.1 indique que ses articles sont une nouvelle rédaction, et non une transcription certifiée de la v1.0. L'assistant n'a jamais eu accès à la v1.0 et ne peut pas les comparer.

## Tenir ce document à jour

Une ligne corrigée est déplacée dans « déjà tenus » avec sa version. Un nouvel écart s'ajoute dès qu'il est constaté.
