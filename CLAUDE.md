# AETHER — règles permanentes de développement

> **« L'émerveillement précède la connaissance. »**
>
> Contempler, explorer, comprendre, expérimenter. AETHER ne donne jamais l'impression de suivre un cours de physique : l'apprentissage est une conséquence de la curiosité, et l'interface s'efface au profit de l'expérience. **Chaque fonctionnalité respecte cette philosophie.**

Application web scientifique et immersive. « An immersive journey through existence. »
Version courante : voir `docs/STATUS.md`. Vision : `docs/VISION.md`. Lire aussi `docs/ARCHITECTURE.md` avant de toucher à la structure et `docs/SCIENCE.md` avant de toucher à un chiffre.

## Charte fondatrice

La référence suprême du projet est [AETHER_CHARTER.md](AETHER_CHARTER.md), à la racine. **La lire avant toute intervention.** Version 1.1, validée par le fondateur le 22 décembre 2026.

- **Ne jamais la modifier**, même pour une coquille ou son propre statut, sans approbation explicite du fondateur. Toute modification approuvée s'inscrit dans son historique.
- Elle l'emporte sur les roadmaps, les préférences techniques et les consignes de ce fichier. En cas de conflit, le signaler au fondateur avant toute décision structurante.
- Les écarts connus sont dans [docs/CHARTER_GAPS.md](docs/CHARTER_GAPS.md) : le tenir à jour à chaque version, et ne jamais affirmer une conformité non vérifiée.

## Commandes

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement, port 5173 |
| `npm run check` | Types, ESLint, tests unitaires, build : doit passer avant tout commit |
| `npm run test:e2e` | Scénarios Playwright sur le build (`npm run build` d'abord). `-- shadow` filtre par nom ; `E2E_FRAME_MS=1000` imite une machine lente |
| `npm run data:stars` | Régénère `public/assets/stars.txt` |
| `npm run docs` | Réécrit `SOURCES`, `MODELS`, `SCIENTIFIC_CORRECTIONS` et `ASSETS` depuis les registres |
| `npm run notices` | Met à jour les avis de licence après un changement de dépendance, puis **lire la différence** |
| `npm run measure` | Mesure les performances sur la machine utilisée, voir `docs/PERFORMANCE.md` |
| `npm run build:private` | Build avec la musique non autorisée, dans `dist-private`. **Ne jamais le publier.** Les scénarios `music:` en ont besoin |
| `npm run music` | État des morceaux ; avec un nom de fichier, le mesure et écrit son entrée. Voir `music/README.md` |
| `npm run release -- dev "PHASE"` | Donne son numéro à la livraison, juste avant son commit. Voir « Version » dans `docs/ARCHITECTURE.md` |
| `npm run capture:destinations` | Refait les images d'Explorer depuis le build, si les vues d'un module changent |

## Science : non négociable

1. **Ne jamais inventer** une source, une mesure ou une référence. Une source s'ajoute dans `src/data/sources.ts`. Son champ `check` dit ce qui a vraiment été fait : `verified` seulement si le document a été ouvert et si ce que l'on en tire y a été retrouvé. Une donnée inconnue reste inconnue.
2. Chaque affirmation affichée porte une étiquette : `observed`, `calculated`, `hypothesis`, `artistic`, `approximation`. Une affirmation `observed` a au moins une source ; toute autre a une source ou un fondement, `basis` (vérifié par test).
3. Une approximation n'est jamais présentée comme exacte. Un choix visuel est annoncé comme tel dans l'onglet Modèle.
4. Les réglages restent séparés : paramètres physiques, effets relativistes, réglages visuels.
5. L'intégrateur du shader (`src/shaders/blackhole.frag.glsl`) a un double testable (`src/modules/singularity/physics/geodesic.ts`). **Modifier l'un impose de modifier l'autre.** De même `kerr-rays.glsl` et `physics/kerr/rays.ts` avec `shadow.ts`, pour le moteur principal : refaire alors la validation de `research/kerr/d`. L'intégrateur de `blackhole.frag.glsl` est celui du moteur de secours et de référence, sans rotation : ses 19 vues ne changent pas.
   Une mesure affichée part de la rotation **dessinée** (`engine.ts`), jamais de celle du curseur. Un verdict du shader se lit en nombres (`uShow` = rapport), jamais dans une couleur.
6. Tout changement de modèle met à jour `docs/SCIENCE.md` et l'onglet Modèle, en français et en anglais.
7. Une correction scientifique ajoute une fiche dans `src/data/corrections.ts`. Un modèle nouveau ou modifié met à jour `src/knowledge/models.ts` : sa `nature` n'est pas une étiquette, et chaque équation s'y écrit en texte et en TeX. Une ressource tierce entre avec sa fiche dans `src/data/assets.ts`, droits vérifiés avant. Une correction qui change sensiblement l'image ou le modèle se soumet d'abord au fondateur.

## Pédagogie

Lire `docs/EDUCATION.md` avant d'écrire un texte et `docs/UNITS.md` avant d'afficher un nombre.

- Aucune unité, conversion ou définition dans un composant : tout vient de `src/knowledge`. Une valeur affichée est un `Measure`, rendu par `Quantity` ou `MeasureRow`.
- Les explications s'écrivent dans l'Atlas, aux trois niveaux et dans les deux langues, jamais dans un module.
- Le niveau Découverte n'impose aucune formule et définit chaque terme technique par un lien.
- Ne comparer que des aspects identiques. Une figure dit si elle est à l'échelle.
- Ouvrir une explication ou changer de niveau ne touche jamais à la scène 3D.

## Code

- TypeScript strict, `strictTypeChecked`. Pas de `any`. Une règle ESLint n'est désactivée qu'avec sa raison sur la même ligne.
- Les dépendances vont dans un seul sens : `core`, `data` ← `knowledge`, `i18n` ← `stores`, `hooks` ← `scenes`, `components` ← `modules` ← `App`. `core` n'importe aucun des autres dossiers ; seules exceptions, dans `registry.ts`, l'import différé des modules et des types.
- Un module n'est connu du reste que par son `ModuleBundle` (`src/core/modules/registry.ts`), chargé à la demande. Ne pas ajouter de cas particulier pour un module dans l'interface commune.
- Ce qui change à chaque image vit hors de React (`rig`, `view`, `postSettings`). Pas de `setState` par image.
- Toute ressource GPU est créée par `useDisposable`, ou libérée par la classe qui la crée. three.js réalloue sans prévenir une ressource dessinée après son `dispose()`.
- Tout texte visible existe en français et en anglais. Les espaces insécables françaises sont ajoutées par `frenchSpacing`.
- Une seule police, Poppins, en deux graisses. Une valeur qui change utilise `--figures`. Un signe absent s'ajoute à `scripts/build-figures-font.py`, jamais par une autre famille.
- Couleurs, tailles, rayons, ombres et durées viennent de `src/styles/tokens.css`. Aucune couleur dans une autre feuille, aucun `backdrop-filter` hors du jeton `--glass` (vérifié par test).
- Commentaires en anglais, courts, sur le pourquoi.

## Interface

Lire `docs/UX_GUIDELINES.md`, `docs/ART_DIRECTION.md` et `docs/DESIGN_SYSTEM.md` avant de toucher à l'interface : leurs règles sont obligatoires.

- Quatre intentions (Explorer, Comprendre, Expérimenter, Contempler) et quatre sections de panneau, les mêmes pour tous les modules. Pas de menu imbriqué.
- Toute navigation passe par `src/stores/navigation.ts`, tout raccourci par `src/hooks/shortcuts.ts` : l'aide est écrite à partir de cette table.
- Une icône ne va jamais seule. Un chiffre n'est jamais une porte d'entrée pour un débutant.
- Rien n'est obligatoire : visite et conseils se passent, se coupent et ne se répètent pas.
- La main de l'utilisateur gagne toujours sur la caméra automatique.

- La scène 3D est l'essentiel ; l'interface s'efface. Voir `docs/DESIGN_SYSTEM.md`.
- Tout est utilisable au clavier, avec un focus visible. `prefers-reduced-motion` est respecté.
- Lire `docs/AUDIO.md` avant de toucher au son. Tout passe par `SoundEngine` ; rien ne se charge ni ne s'entend avant un geste explicite ; aucun son provisoire, aucune ressource sans fiche. Un assistant n'entend pas : il mesure, et le fondateur juge.
- ODYSSEY et les autres concepts de `docs/FUTURE_CONCEPTS.md` ne se développent pas sans demande du fondateur.
- **Aucune fonctionnalité factice** : un module absent est affiché comme indisponible, et dessiné, jamais montré par une fausse capture.

## Performance

- Ne jamais annoncer un chiffre qui n'a pas été mesuré, ni sans préciser le matériel.
- Les essais sur les machines du fondateur se font juste avant le déploiement (`docs/RELEASE_CHECKLIST.md`). Ne pas en demander avant, et ne rien bloquer dans l'attente.
- Un effet coûteux dépend du préréglage de qualité (`src/core/quality.ts`).

## Avant de conclure un travail

**Chaque livraison a sa version** : `npm run release`, une fois, avec le nom de sa phase. Ne jamais écrire le numéro ailleurs que dans `package.json`.

`npm run check`, puis `npm run test:e2e` si le rendu ou l'interface change. Mettre à jour `docs/STATUS.md`, `docs/CHANGELOG.md`, `docs/CHARTER_GAPS.md`, et `docs/DECISIONS.md` pour un choix structurant.
