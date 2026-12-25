# AETHER

*An immersive journey through existence.*

Application web d'exploration scientifique de l'Univers, en 3D et en temps réel.
> « L'émerveillement précède la connaissance. »

Dernière version validée : **RESONANCE v0.2.4**. En développement : **SINGULARITY II, v0.3.0-dev**. Le numéro exact s'affiche dans l'application, en bas à gauche. Elle comprend un premier module, **SINGULARITY** : un trou noir, immobile ou en rotation, et son disque d'accrétion. Chaque pixel suit un rayon de lumière dans la métrique de Kerr.

Chaque valeur, unité et symbole s'explique d'un geste, à trois niveaux : Découverte, Passionné, Expert. L'**Atlas** réunit 77 articles consultables sans quitter la scène.

## Démarrer

Il faut Node.js 22.12 ou plus récent, et un navigateur avec WebGL 2.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173. Aucune clé, aucun compte, aucun serveur : après l'installation, l'application fonctionne hors ligne.

Version de production, à déposer sur n'importe quel hébergement statique (`dist/`) :

```bash
npm run build
npm run preview
```

## Vérifier

```bash
npm run check
npm run test:e2e
```

`check` enchaîne types, ESLint, tests unitaires et build. `test:e2e` pilote le build dans Chromium ; s'il manque : `npx playwright install chromium`.

## Commandes de l'application

| Touche | Action |
| --- | --- |
| Souris, flèches | Tourner autour de l'objet |
| Molette, `+` `-` | Se rapprocher, s'éloigner |
| `R` | Revenir à la vue initiale |
| `C` | Contempler |
| `G` | Explorer : lieux et points de vue |
| `E` | Expérimenter |
| `O` | Orbite caméra automatique |
| `Espace` | Suspendre le temps |
| `I` | Comprendre |
| `A` | Atlas |
| `L` | Annotations |
| `Z` | Voir sans rotation, puis revenir |
| `H` | Masquer l'interface |
| `F` | Plein écran |
| `S` | Son |
| `?` | Aide et tous les raccourcis |
| `Échap` | Passer l'introduction, fermer |

Une unité ou un mot souligné de points s'explique au survol, au clic, au toucher ou avec `Entrée`.

Si l'image est lente : Paramètres, puis qualité Basse. La fréquence d'images mesurée y est affichée.

## Documentation

- [Vision](docs/VISION.md) · [Feuille de route](docs/ROADMAP.md) · [État](docs/STATUS.md) · [Journal](docs/CHANGELOG.md)
- [Guide de l'expérience](docs/UX_GUIDELINES.md) · [Audit de l'interface](docs/UX_AUDIT.md)
- [Architecture](docs/ARCHITECTURE.md) · [Décisions](docs/DECISIONS.md) · [Design system](docs/DESIGN_SYSTEM.md)
- [Science : modèle, approximations, sources](docs/SCIENCE.md) · [Pédagogie](docs/EDUCATION.md) · [Unités](docs/UNITS.md)
- [Charte fondatrice](AETHER_CHARTER.md) · [Écarts avec la charte](docs/CHARTER_GAPS.md)
- [Sources](docs/SOURCES.md) · [Modèles](docs/MODELS.md) · [Corrections scientifiques](docs/SCIENTIFIC_CORRECTIONS.md) · [Profil du disque, 0.3.0](docs/DISK_PROFILE.md) · [Ressources](docs/ASSETS.md) · [Licences](docs/LICENSES.md)
- [Son](docs/AUDIO.md) · [Principes sonores](docs/AUDIO_VISION.md) · [Protocole d'écoute](docs/LISTENING.md) · [Prévisualiser dans Codespaces](docs/CODESPACES.md) · [Les morceaux](music/README.md) · [Refaire la musique](tools/score/README.md)
- [Gouvernance](docs/GOVERNANCE.md) · [Qualité](docs/QUALITY.md) · [Avant de publier](docs/RELEASE_CHECKLIST.md)
- [Confidentialité](docs/PRIVACY.md) · [Sécurité](docs/SECURITY.md) · [Accessibilité](docs/ACCESSIBILITY.md) · [Performances](docs/PERFORMANCE.md) · [Base juridique](docs/LEGAL.md)
- [Règles de développement](CLAUDE.md)

## Licences

`public/assets/stars.txt` dérive de [HYG Database v4.1](https://codeberg.org/astronexus/hyg) (David Nash) et reste sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Les autres ressources et leurs textes de licence sont dans [THIRD_PARTY_NOTICES](THIRD_PARTY_NOTICES). La licence du code reste à choisir par le fondateur : tous droits réservés.
