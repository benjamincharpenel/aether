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
| `shade.mjs` | Exécute le shader de diagnostic sur une liste de rayons |
| `observers.mjs` | Statique contre ZAMO |
| `inner.py`, `inner.mjs` | Phase B.1 : rayons de référence sous 4 GM/c², puis le TypeScript contre eux |
| `boundaries.mjs` | Phase B.1 : départs sur les surfaces d'arrêt, shader contre TypeScript ; passages au-delà du troisième |
| `halfplanes.py` | Phase B.1 : chaque demi-plan rencontre-t-il le bord de l'ombre une seule fois ? |
| `rounding.mjs`, `rounding.py` | Arrondi réel des grandeurs comparées par `verdict`. Refait en C.2.1, jusqu'à l'horizon, face à 120 chiffres |
| `edges.py` | Phase C.2.1 : bord de l'ombre par les orbites sphériques, 240 chiffres. Écrit `tests/unit/fixtures/kerr-edges.json` |
| `near-horizon.mjs` | E-22 : `shadowEdge` contre `edges.py`. L'état d'avant est gardé dans `results/near-horizon-before.json` |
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

Phase B.1 :

```bash
cd research/kerr/b && python -W ignore inner.py && python -W ignore halfplanes.py
```

```bash
node research/kerr/b/inner.mjs && node research/kerr/b/boundaries.mjs && node research/kerr/b/rounding.mjs && python research/kerr/b/rounding.py
```

Phase C.2.1, E-22 :

```bash
python research/kerr/b/edges.py && node research/kerr/b/near-horizon.mjs
```

`gold.py` demande une demi-heure environ et n'a pas à être relancé : ses valeurs sont figées. Les tirages ont une graine fixe.
