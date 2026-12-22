# Laboratoire de Kerr

Scripts de recherche de la phase A de SINGULARITY II. **Rien ici n'est importé par l'application ni par son build.** Conclusions : [docs/singularity-ii](../../docs/singularity-ii/OVERVIEW.md).

Unités : G = c = M = 1. Un rayon de Schwarzschild vaut 2.

| Fichier | Rôle | Résultat |
| --- | --- | --- |
| `kerr.py` | Formules fermées : horizon, orbites, observateurs | |
| `trace.py` | Deux intégrateurs indépendants : Mino sans pôle, Kerr-Schild | |
| `elliptic.py` | Troisième voie : Gralla et Lupsasca 2020 | |
| `candidates.py` | Méthodes en Boyer-Lindquist, compte des opérations | |
| `compare.py` | 42 configurations, toutes les méthodes | `results/compare.json`, `.txt` |
| `validate.py` | Contrôles physiques et numériques | `results/validate.json`, `.txt` |
| `disk.py` | Page et Thorne, E-17, rendements | `results/disk.json`, `disk-luts.json` |
| `symbolic.py` | Preuve formelle de la forme sans pôle (demande sympy) | `results/symbolic.txt` |
| `tables.py` | Interpolation, mémoire, nombre de pas | `results/tables.json` |
| `gpu/accuracy.mjs`, `accuracy.py` | Shader contre double précision | `results/gpu-accuracy.json` |
| `gpu/pictures.mjs`, `pictures.py` | Images du prototype | `figures/prototype.png` |
| `gpu/build-bench.mjs`, `gpu/bench.html` | Page de mesure pour une vraie carte | |
| `figures.py` | Figures des documents | `figures/` |

## Refaire

```bash
python3 -m venv /tmp/kerr && /tmp/kerr/bin/pip install numpy matplotlib
```

```bash
cd research/kerr && for f in disk validate compare tables; do /tmp/kerr/bin/python -W ignore $f.py; done
```

```bash
node research/kerr/gpu/accuracy.mjs && (cd research/kerr && /tmp/kerr/bin/python accuracy.py)
```

```bash
node research/kerr/gpu/pictures.mjs && (cd research/kerr && /tmp/kerr/bin/python pictures.py && /tmp/kerr/bin/python figures.py)
```

Versions utilisées : Python 3.13, numpy 2.5, matplotlib 3.11. Les tirages au sort ont une graine fixe. `disk.py` d'abord : les images lisent sa table.

`compare.py` accepte un nombre de rayons par configuration : `compare.py 24` suffit pour un contrôle rapide.
