"""A new draw, after the shader was written: other spins, distances, inclinations and directions than reference.py.

Same independent route (Kerr-Schild, order 8). Writes results/fresh.bin (not versioned) and results/fresh.json.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'b'))
from reference import COLUMNS, UNTIL, chunk  # noqa: E402

SPINS = (-0.998, -0.97, -0.7, -0.2, 0.2, 0.3, 0.7, 0.97, 0.99, 0.998)
if __name__ == '__main__':
    n, h = 36, 0.05
    jobs = [(a, r, i, 'static', n) for r in (2, 3, 5, 12, 37) for a in SPINS for i in (3, 20, 45, 70, 82, 88, 93, 150)]
    with ProcessPoolExecutor(4) as pool:
        data = np.concatenate(list(pool.map(chunk, [(jobs[i:i + 20], h) for i in range(0, len(jobs), 20)])))
    data.astype('<f8').tofile(here / 'results/fresh.bin')
    (here / 'results/fresh.json').write_text(json.dumps(dict(columns=COLUMNS, per_configuration=n, until=UNTIL, rays=len(data))))
    e = data[:, COLUMNS.index('sky_error')]
    print(len(data), 'rays; fates', np.bincount(data[:, COLUMNS.index('fate')].astype(int)), 'sky', ['%.1e' % np.nanpercentile(e, q) for q in (50, 95, 99, 100)])
