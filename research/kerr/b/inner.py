"""Reference rays where the matrix does not go: observers under 4 M, on both sides of the photon region.

Same independent route as reference.py (Kerr-Schild, order 8, observer built with the metric). Added for the
review of phase B: its counter-examples were there. Writes results/inner.json (not versioned)
and one ray in eight, frozen, in tests/unit/fixtures/kerr-inner.json. Compared by inner.mjs.
"""
import json
from collections import Counter
from pathlib import Path

import numpy as np

from reference import UNTIL, constants, emitter, follow, horizon

np.seterr(all='ignore')
rng = np.random.default_rng(20261224)
rows, start = [], []
for a in (-0.998, -0.9, -0.5, 0.0, 0.5, 0.9, 0.998):
    for degrees in (0, 35, 75, 89):
        th = np.radians(degrees)
        rest = 1 + np.sqrt(1 - (a * np.cos(th)) ** 2)
        places = [('zamo', 1.05 * horizon(a)), ('zamo', 1.3 * horizon(a)), ('zamo', 3.0), ('static', 1.06 * rest), ('static', 2.5), ('static', 3.0), ('static', 3.6), ('static', 4.0)]
        for frame, r in places:
            if frame == 'static' and r < 1.055 * rest:
                continue
            look = rng.normal(size=(3, 24))
            look[2, 16:] = 0  # a third start tangentially
            look /= np.linalg.norm(look, axis=0)
            y, _ = emitter(r, th, a, frame, look)
            # Below the static limit, part of what a ZAMO receives has no positive energy far away: no such ray here.
            sig, dl = r * r + (a * np.cos(th)) ** 2, r * r - 2 * r + a * a
            big = (r * r + a * a) ** 2 - a * a * dl * np.sin(th) ** 2
            energy = np.ones(24) if frame == 'static' else np.sqrt(sig * dl / big) - 2 * a * r / big * np.sin(th) * np.sqrt(big / sig) * look[0]
            lam, eta = constants(r, th, a, frame, look)
            for i in np.flatnonzero(energy > 1e-6):
                rows.append([a, r, th, frame, *look[:, i], lam[i], eta[i]])
                start.append(y[:, i])
start = np.array(start).T
spin = np.array([-q[0] for q in rows])
fine, coarse = follow(start, spin, 0.04), follow(start, spin, 0.07)
# Light that leaves along the horizon needs shorter steps, or Kerr-Schild itself gets its fate wrong.
known = lambda i: fine['fate'][i] == coarse['fate'][i] != 2 and not np.linalg.norm(fine['sky'][:, i] - coarse['sky'][:, i]) > 1e-7
again = np.array([i for i in range(len(rows)) if not known(i)])
closer = [follow(start[:, again], spin[again], h, limit=20000) for h in (0.012, 0.02)]
for old, new in zip((fine, coarse), closer):
    for k in old:
        old[k][..., again] = new[k]
out, left, why = [], 0, Counter()
for i, q in enumerate(rows):
    if q[0] == 0 and q[1] == 3 and q[6] == 0:
        why['on the critical orbit itself'] += 1
        left += 1
        continue
    if not known(i):
        left += 1
        why['fate differs' if fine['fate'][i] != coarse['fate'][i] else 'not followed to its end' if fine['fate'][i] == 2 else 'sky known to worse than 1e-7'] += 1
        continue
    first = [float(fine['r'][0, i]), float(np.angle(np.exp(1j * fine['phi'][0, i])))] if fine['count'][i] and abs(fine['r'][0, i] / coarse['r'][0, i] - 1) < 1e-7 else None
    out.append(dict(spin=q[0], r=q[1], theta=q[2], frame=q[3], look=[float(x) for x in q[4:7]], fate='escaped' if fine['fate'][i] == 0 else 'captured',
                    sky=[float(x) for x in fine['sky'][:, i]] if fine['fate'][i] == 0 else None, first=first))
text = lambda some: '{"until": %g, "rays": [\n%s\n]}\n' % (UNTIL, ',\n'.join(json.dumps(q) for q in some))
here = Path(__file__).resolve().parent
(here / 'results/inner.json').write_text(text(out))
(here.parents[2] / 'tests/unit/fixtures/kerr-inner.json').write_text(text(out[::8]))
print(len(again), 'followed again;', len(rows), 'rays,', len(out), 'kept,', left, 'left out', dict(why), ';', sum(q['fate'] == 'escaped' for q in out), 'escaped')
