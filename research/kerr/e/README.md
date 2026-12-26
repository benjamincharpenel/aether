# Phase E : comprendre la rotation

**Rien ici n'est importé par l'application.** Rapport : [docs/singularity-ii/KERR_E.md](../../../docs/singularity-ii/KERR_E.md).

| Fichier | Rôle |
| --- | --- |
| `dragging.mjs` | Vitesses du schéma, face à la métrique inversée en fractions exactes |
| `exposure.mjs` | Exposition du traitement Photographique, avec et sans rotation |
| `cost.mjs` | Coût des ajouts, en rendu logiciel |
| `captures.mjs`, `plates.py` | Captures de l'application, puis planches |
| `film.mjs` | Vidéos, image par image, à la vitesse de l'application |

```bash
npm run build && node research/kerr/e/cost.mjs && node research/kerr/e/dragging.mjs
```

```bash
node research/accretion/build.mjs && node research/kerr/e/exposure.mjs
```
