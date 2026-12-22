# Écarts avec la charte

Comparaison entre [AETHER_CHARTER.md](../AETHER_CHARTER.md) (v1.1, 22 décembre 2026) et `main` au commit `77e4572`, AURA v0.2.2. Faite par l'assistant de développement, sur le code et les documents. **Ce n'est ni un avis juridique, ni une expertise scientifique, ni une déclaration de conformité.**

**Statut de la charte** : v1.1 validée par le fondateur le 22 décembre 2026, amendement sonore de l'article 04 compris.

## Écarts constatés

Aucun n'est corrigé ici. La colonne « Où » est une proposition ; le fondateur décide.

| # | Article | Constat | Où |
| --- | --- | --- | --- |
| 1 | 13, droits | Les avis de licence des bibliothèques (MIT, ISC) ne sont pas dans le build produit, alors que ces licences demandent de les conserver. Aucun fichier ne les rassemble | INTEGRITY |
| 2 | 13, droits | Newsreader, ajoutée avec AURA, est créditée dans le README mais **oubliée dans les crédits de l'application** | INTEGRITY |
| 3 | 13, droits | Le ciel vient d'un catalogue sous CC BY-SA 4.0. La portée du partage à l'identique sur les captures et le rendu n'a pas été examinée | INTEGRITY, avis compétent |
| 4 | 07, Open Knowledge | La section n'existe pas. Les références sont dans l'onglet Modèle et l'Atlas, sans licence, sans date de vérification ni identifiant séparé | INTEGRITY |
| 5 | 07, corrections | Pas d'historique propre aux corrections scientifiques : elles sont dispersées entre `CHANGELOG.md` et `SCIENCE.md` | INTEGRITY |
| 6 | 05 et 07, sources | 10 sources sur 34 n'ont été vérifiées que par des extraits. L'application le signale. Les coefficients de Wyman et al. (couleurs) n'ont pas pu être relus dans l'article. Aucune relecture par un spécialiste | INTEGRITY, puis relecture humaine |
| 7 | 08 et 15, préférences | On peut rétablir les paramètres du trou noir, mais **aucune commande ne réinitialise les préférences** enregistrées | INTEGRITY |
| 8 | 15, confidentialité | Ce que l'application enregistre n'est documenté nulle part. Constat dans le code : deux entrées locales (`aether.settings`, `aether.guide`), aucun cookie, aucun compte, aucun service tiers | INTEGRITY |
| 9 | 14, juridique | Aucune mention légale ni information de confidentialité, même provisoire. L'éditeur et l'hébergeur sont à fournir par le fondateur | Avant publication |
| 10 | 16, signalement | Aucun moyen de signaler une erreur | INTEGRITY ou avant publication |
| 11 | 19, publication | Pas de liste de contrôle avant publication | INTEGRITY |
| 12 | 09, accessibilité | Aucun essai avec un lecteur d'écran, aucun audit complet. Aucune conformité n'est revendiquée | Consolidation |
| 13 | 11, performances | Aucune mesure sur une vraie carte graphique ; stabilité sur plusieurs heures non essayée | Consolidation |
| 14 | 12, qualité | Les contrôles existent mais se lancent à la main : pas d'intégration continue | Consolidation |
| 15 | 04, son | L'ambiance actuelle est une synthèse provisoire, jamais écoutée par l'équipe, loin de « véritables compositions mélodiques ». Pas de sons d'interaction | RESONANCE |
| 16 | 04, rythme | La vitesse de contemplation est fixe. Le réglage demandé est décrit dans [FUTURE_CONCEPTS.md](FUTURE_CONCEPTS.md), non développé | Version à choisir par le fondateur |

## Les vingt articles

« Aucun écart relevé » veut dire : rien trouvé dans le code, les tests ou les documents. Ce n'est pas une certification.

| Article | État | Appui ou écart |
| --- | --- | --- |
| 01 Vision | Aucun écart relevé | Quatre intentions dans la navigation ; aucun élément commercial |
| 02 Liberté d'exploration | Aucun écart relevé | Visite facultative, rejouable, que l'on quitte à tout moment ; ni score ni quiz |
| 03 Identité visuelle | Aucun écart relevé | Celestial Elegance, validée par le fondateur |
| 04 Immersion | **Écarts 15, 16** | Tenus : contemplation sans interface, son coupé par défaut, ambiance étiquetée artistique, mouvement réduit |
| 05 Rigueur scientifique | **Écart 6** | Tenus : étiquettes de preuve, source obligatoire pour ce qui est observé, constantes et formules testées |
| 06 Pédagogie | Aucun écart relevé | Trois niveaux libres, unités expliquées, Atlas. La clarté pour un débutant n'a pas été essayée avec de vraies personnes |
| 07 Transparence | **Écarts 4, 5, 6** | Tenus : références affichées avec leur degré de vérification |
| 08 Ergonomie | **Écart 7** | Tenus : reprise en main immédiate de la caméra, interface présente pendant une lecture ou un geste |
| 09 Accessibilité | **Écart 12** | Tenus : clavier, focus visible, contraste calculé d'au moins 4,5:1, français et anglais |
| 10 Architecture | Aucun écart relevé | Modules chargés à la demande, dépendances dans un seul sens, décisions consignées |
| 11 Performances | **Écart 13** | Tenus : préréglages de qualité, verre dépoli en option, mesures données avec leurs conditions |
| 12 Qualité | **Écart 14** | Tenus : 197 tests unitaires et 30 scénarios, aucun supprimé |
| 13 Propriété intellectuelle | **Écarts 1, 2, 3** | Tenus : provenance des images et des polices écrite dans [ART_DIRECTION.md](ART_DIRECTION.md) |
| 14 Conformité juridique | **Écart 9** | Rien d'inventé : l'éditeur et l'hébergeur ne sont pas renseignés |
| 15 Confidentialité | **Écarts 7, 8** | Tenus : aucun compte, publicité ni suivi ; `npm audit` sans vulnérabilité connue le 22 décembre 2026 |
| 16 Intégrité | **Écart 10** | Tenus : contrôles non faits listés dans [STATUS.md](STATUS.md), modules absents dits absents |
| 17 Gouvernance | Aucun écart relevé | Validations du fondateur consignées |
| 18 Discipline | Aucun écart relevé | Branche dédiée, `main` modifiée seulement sur accord |
| 19 Publication | **Écart 11** | Tenu : application privée |
| 20 Autorité de la charte | Aucun écart relevé | Texte à la racine, renvois dans `CLAUDE.md` et `AGENTS.md` |

Huit articles sans écart relevé, douze avec au moins un.

## Contradictions

Aucune contradiction relevée entre la charte et les règles de `CLAUDE.md`, `AGENTS.md`, `UX_GUIDELINES.md` ou `SCIENCE.md`. La charte ajoute des obligations ; elle n'en annule aucune.

À noter : la charte v1.1 indique que ses articles sont une nouvelle rédaction, et non une transcription certifiée de la v1.0. L'assistant n'a jamais eu accès à la v1.0 et ne peut pas les comparer.

## Tenir ce document à jour

Un écart corrigé quitte la première table, et l'article concerné mentionne la version qui l'a réglé. Un nouvel écart s'ajoute dès qu'il est constaté.
