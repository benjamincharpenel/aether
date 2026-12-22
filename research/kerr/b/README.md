# Phase B : références, matrice, shader de diagnostic

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/KERR.md](../../../docs/singularity-ii/KERR.md).

| Fichier | Rôle |
| --- | --- |
| `reference.py` | Rayons de référence en Kerr-Schild, ordre 8. Écrit `results/rays.bin` (non versionné) |
| `gold.py` | Les mêmes équations résolues en trente chiffres. Écrit `tests/unit/fixtures/kerr-gold.json`, figé |
| `crosscheck.py` | Les deux références l'une contre l'autre |
| `arbitrate.py` | Rayons au bord de l'ombre, tranchés en trente chiffres |
| `matrix.mjs` | Le TypeScript de l'application et le shader contre les références. Écrit la matrice |
| `diagnostic.glsl` | `observer.ts` et `rays.ts`, en simple précision |
| `observers.mjs` | Statique contre ZAMO |
| `figures.py`, `report.mjs` | Figures, puis `KERR.md` à partir de `KERR.template.md` |

## Refaire

Dans cet ordre, avec un Python qui a numpy, scipy, matplotlib et mpmath :

```bash
cd research/kerr/b && for f in "reference.py 150" arbitrate.py crosscheck.py; do OMP_NUM_THREADS=1 python -W ignore $f; done
```

```bash
node --max-old-space-size=6000 research/kerr/b/matrix.mjs && node research/kerr/b/observers.mjs
```

```bash
python research/kerr/b/figures.py && node research/kerr/b/report.mjs
```

`gold.py` demande une demi-heure environ et n'a pas à être relancé : ses valeurs sont figées. Les tirages ont une graine fixe.
