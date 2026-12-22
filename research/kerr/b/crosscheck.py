"""The two references against each other, without the application: thirty digits against Kerr-Schild.

Follows the rays of tests/unit/fixtures/kerr-gold.json with reference.py. Writes results/crosscheck.json.
"""
import json
from pathlib import Path

import numpy as np

from reference import emitter, follow, horizon

np.seterr(all='ignore')
rays = json.loads((Path(__file__).resolve().parents[3] / 'tests/unit/fixtures/kerr-gold.json').read_text())['rays']
start = np.concatenate([emitter(2.0 * q['distanceRs'], np.radians(q['inclinationDeg']), q['spin'], 'static', np.array(q['look'])[:, None])[0] for q in rays], 1)
spin = np.array([q['spin'] for q in rays])
found, coarse = follow(start, -spin, 0.04), follow(start, -spin, 0.06)
radius, azimuth, unsure, fates = [], [], 0, 0
for i, q in enumerate(rays):
    fates += ['escaped', 'captured'][found['fate'][i]] != q['fate']
    for k, (r, phi) in enumerate(q['crossings']):
        if not 1.02 * horizon(q['spin']) < r < 900:
            continue
        gap = lambda f: (abs(f['r'][k, i] / r - 1), abs(np.angle(np.exp(1j * (f['phi'][k, i] - phi)))))
        mine = np.hypot(found['r'][k, i] / coarse['r'][k, i] - 1, np.angle(np.exp(1j * (found['phi'][k, i] - coarse['phi'][k, i]))))
        if not mine < 1e-7:  # Kerr-Schild itself does not know
            unsure += 1
            continue
        a, b = gap(found)
        radius.append(a)
        azimuth.append(b)
pct = lambda v: [float(np.percentile(v, q)) for q in (50, 95, 99, 100)]
out = dict(rays=len(rays), other_fate=int(fates), crossings=len(radius), left_out_kerr_schild_unsure=unsure, radius=pct(radius), azimuth=pct(azimuth))
(Path(__file__).parent / 'results/crosscheck.json').write_text(json.dumps(out, indent=1))
print(out)
