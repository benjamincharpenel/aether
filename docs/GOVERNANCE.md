# Gouvernance

La [charte](../AETHER_CHARTER.md) fixe les principes et l'emporte. Ce document dit comment on l'applique au quotidien.

## Qui fait quoi

Voir l'article 17 de la charte. En résumé : le fondateur décide ; les assistants proposent, réalisent, vérifient et rendent compte. **Aucun assistant n'autorise une fusion, une publication, une dépense ou un changement de licence.**

## Vie d'une version

1. **Brief** validé par le fondateur, avec un périmètre et des critères.
2. **Branche dédiée** à partir de l'état indiqué. `main` n'est pas touchée.
3. **Référence** : tous les contrôles passent avant le premier changement.
4. **Travail**, avec les règles de [CLAUDE.md](../CLAUDE.md).
5. **Contrôles** : `npm run check`, `npm run test:e2e`, captures regardées.
6. **Écarts** mis à jour dans [CHARTER_GAPS.md](CHARTER_GAPS.md), puis revue avec la grille de [QUALITY.md](QUALITY.md).
7. **Rapport** factuel : ce qui est fait, ce qui ne l'est pas, ce qui reste à décider.
8. **Validation** explicite du fondateur, puis fusion sur sa demande.

## Ce qui demande toujours son accord

Modifier la charte, l'identité visuelle ou le modèle scientifique de façon sensible ; fusionner dans `main` ; publier ; choisir une licence ; dépenser ; ajouter un service externe, un compte ou une collecte de données ; supprimer une fonction validée.

## Où vit chaque information

| Quoi | Où |
| --- | --- |
| Écarts à la charte | [CHARTER_GAPS.md](CHARTER_GAPS.md) |
| Choix structurants | [DECISIONS.md](DECISIONS.md) |
| Corrections scientifiques | `src/data/corrections.ts`, d'où [SCIENTIFIC_CORRECTIONS.md](SCIENTIFIC_CORRECTIONS.md) |
| État vérifié | [STATUS.md](STATUS.md) |
| Avant publication | [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md) |

Une information n'est écrite qu'une fois ; les autres documents y renvoient.

## Quand une erreur est signalée

1. La reproduire et remonter à la source.
2. Si elle est scientifique et démontrée : la corriger, ajouter une fiche SC, un test si possible, et mettre à jour le statut de la source.
3. Si elle change sensiblement l'image ou le modèle : la soumettre d'abord au fondateur.
4. Ne jamais effacer l'ancienne version de l'histoire.

Le canal public de réception reste à définir.

## Intégration continue

`.github/workflows/quality.yml` lance les mêmes commandes qu'en local, sur les demandes de fusion, sur `main` et à la main. Droits en lecture seule, aucun secret, aucune publication, actions figées sur un commit. **Elle a réussi pour la première fois le 22 décembre 2026**, sur `resonance-v0.2.4` ([CHARTER_GAPS.md](CHARTER_GAPS.md), E-14). Une exécution prend une vingtaine de minutes et en consomme environ cinquante. Le dépôt est privé et GitHub décompte des minutes au-delà d'un quota gratuit : elle ne se déclenche donc pas à chaque envoi sur une branche de travail.
