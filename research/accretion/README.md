# Phase C.2 : le disque, avant et après

**Rien ici n'est importé par l'application.** Conclusions : [docs/singularity-ii/ACCRETION_VISUAL.md](../../docs/singularity-ii/ACCRETION_VISUAL.md).

| Fichier | Rôle |
| --- | --- |
| `newtonian.mjs` | Remet l'ancien profil dans le shader d'aujourd'hui. L'empreinte obtenue est celle de la phase A |
| `scenes.mjs` | Les huit configurations et les deux séries |
| `stage.js`, `page.js`, `page.html`, `build.mjs` | `compare.html` : une page autonome, faite du vrai code de rendu |
| `capture.mjs` | Images sans perte, mesures, séquences animées. Écrit `results/` |
| `flux.mjs` | Le flux : calcul complet, table, shader de diagnostic, shader de l'application |
| `plates.py` | Planches |
| `highlights.py` | C.2.1 : hautes lumières des images de `capture.mjs` |
| `local.mjs` | C.2.1 : part du profil, du halo et de la courbe dans les blancs ; stabilité par zone |

```bash
node research/accretion/build.mjs && node research/accretion/capture.mjs SORTIE && node research/accretion/capture.mjs SORTIE motion
```

```bash
node research/accretion/flux.mjs && python research/accretion/plates.py SORTIE PLANCHES
```

Compter un quart d'heure en rendu logiciel. Les 48 images pèsent 290 Mo : elles ne sont pas dans le dépôt, leurs empreintes sont dans `results/`.
