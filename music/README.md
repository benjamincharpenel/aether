# Les compositions d'AETHER

Les fichiers fournis par le fondateur, tels quels : ni convertis, ni recompressés, ni coupés.

> **Décision du fondateur, 24 décembre 2026** : il déclare avoir créé ces morceaux, et les garde dans le dépôt, en le sachant public. Les conditions de Suno n'ont pas été vérifiées par le projet (E-26). Pour les retirer un jour, il faut nettoyer **tout l'historique** : les supprimer dans un nouveau commit ne suffit pas, et une copie déjà faite par quelqu'un ne se rattrape pas.

```bash
npm run music
```

Cette commande dit si chaque fichier est présent et conforme.

## Qui les contient

| Commande | Musique | Peut être diffusé |
| --- | --- | --- |
| `npm run dev` | Oui | Non |
| `npm run build` | **Seulement les morceaux autorisés : aucun aujourd'hui** | Oui |
| `npm run build:private`, puis `npm run preview:private` | Oui, dans `dist-private` | **Non** |

`npm run build` reconnaît aussi un morceau interdit à son contenu, sous n'importe quel nom, et s'arrête. Sans musique, l'ambiance prend sa place et le panneau du son le dit.

## Ajouter un morceau

1. Déposer le fichier ici.
2. `npm run music -- NOM.m4a` mesure le fichier et écrit l'entrée à copier dans `src/data/music.ts`. Demande ffmpeg.
3. Choisir `overlap`, de 6 à 10 secondes, d'après sa fin : la commande montre les derniers niveaux. Lire « Transitions » dans `docs/AUDIO.md`.
4. Placer son identifiant dans `ORDER`, et écrire sa fiche dans `src/data/assets.ts`.

Rien d'autre à modifier : deux lecteurs suffisent, quel que soit le nombre de morceaux.

## Autoriser un morceau

Dans `src/data/music.ts`, quand les droits ont été **lus et confirmés** : `plan`, `rights: 'confirmed'`, et `distribution`, avec la date et l'auteur de l'autorisation. Les deux derniers sont nécessaires. Mettre à jour le test qui constate l'inverse, avec la preuve dans le compte rendu.
