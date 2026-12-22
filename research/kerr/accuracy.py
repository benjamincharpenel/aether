"""Compares the pixels of gpu/accuracy.mjs with the double precision reference, ray by ray."""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

from trace import camera, run_mino


def one(key):
    a, inc, w, h = key
    th = np.radians(inc)
    x, y = np.meshgrid(((np.arange(w) + 0.5) / w * 2 - 1) * np.tan(np.radians(20)) * w / h, ((np.arange(h) + 0.5) / h * 2 - 1) * np.tan(np.radians(20)))
    f = 1 / np.sqrt(1 + x * x + y * y)
    p = camera(46.0, th, a, (x * f).ravel(), (y * f).ravel(), f.ravel())
    r = run_mino(p, 46.0, th, a, 0.01, 20000)  # already 1e-8 or better
    c, s = np.cos(0.55), np.sin(0.55)  # azimuth of the camera
    e = r['exit']
    return key, r['status'], np.stack([c * e[0] - s * e[1], s * e[0] + c * e[1], e[2]]), r['r'][0]


if __name__ == '__main__':
    np.seterr(all='ignore')
    data = json.loads(Path('results/gpu-rays.json').read_text())
    w, h = data['size']
    keys = sorted({(c['a'], c['inc'], w, h) for c in data['cases']})
    with ProcessPoolExecutor(4) as pool:
        ref = {k[:2]: v for k, *v in pool.map(one, keys)}
    out = dict(renderer=data['renderer'], rays=len(keys) * w * h, steps={})
    for step in sorted({c['h'] for c in data['cases']}, reverse=True):
        gap, first, wrong, stuck = [], [], 0, 0
        for c in (c for c in data['cases'] if c['h'] == step):
            px = np.array(c['pixels'], dtype=float).reshape(-1, 4)
            status, exit_, r = ref[(c['a'], c['inc'])]
            n = np.linalg.norm(px[:, :3], axis=1)
            got = np.where(n > 0.5, 0, 1)
            wrong += int((got != status).sum())
            stuck += int((px[:, 3] == -2).sum())
            ok = (got == 0) & (status == 0)
            gap.append(np.linalg.norm(px[ok, :3] - exit_[:, ok].T, axis=1))
            ok = (px[:, 3] > 0) & (r < 60)
            first.append(np.abs(px[ok, 3] / r[ok] - 1))
        pct = lambda v: [float(np.percentile(np.concatenate(v), q)) for q in (50, 95, 99, 100)]
        out['steps'][str(step)] = dict(wrong=wrong, stuck=stuck, exit=pct(gap), first=pct(first))
    Path('results/gpu-accuracy.json').write_text(json.dumps(out, indent=1))
    print(json.dumps(out))
