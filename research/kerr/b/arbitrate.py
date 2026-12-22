"""Rays on which the application and the Kerr-Schild reference disagree, settled in 30 digits.

Only the sign of the lowest value of the radial potential matters. Reads results/rays.bin, writes
results/arbitrate.json.
"""
import json
from pathlib import Path

import mpmath as mp
import numpy as np

mp.mp.dps = 30
here = Path(__file__).parent / 'results'
meta = json.loads((here / 'rays.json').read_text())
C = {c: i for i, c in enumerate(meta['columns'])}
x = np.fromfile(here / 'rays.bin').reshape(-1, len(C))


def lowest(row):
    """Constants from the metric itself, then the potential at the roots of its derivative."""
    a, r, th = (mp.mpf(repr(float(row[C[k]]))) for k in ('spin', 'r_obs', 'theta'))
    k_p, k_th, k_r = -mp.mpf(float(row[C['right']])), mp.mpf(float(row[C['up']])), mp.mpf(float(row[C['forward']]))
    size = mp.sqrt(k_p**2 + k_th**2 + k_r**2)
    k_p, k_th, k_r = k_p / size, k_th / size, k_r / size
    c, s = mp.cos(th), mp.sin(th)
    sig = r * r + a * a * c * c
    g_tt, g_tp = -(1 - 2 * r / sig), -2 * a * r * s * s / sig
    g_pp = (r * r + a * a + 2 * a * a * r * s * s / sig) * s * s
    if row[C['frame']] == 0 or s == 0:
        E = mp.sqrt(-g_tt)
        across = (g_tp / E / s + k_p * mp.sqrt(g_pp - g_tp**2 / g_tt) / s) / E if s != 0 else mp.sqrt(sig) * k_p / E
    else:
        lapse, w = mp.sqrt(g_tp**2 / g_pp - g_tt), -g_tp / g_pp
        L = k_p * mp.sqrt(g_pp)
        E = lapse + w * L
        across = L / s / E
    lam = across * s
    eta = (mp.sqrt(sig) * k_th / E) ** 2 + c * c * (across**2 - a * a)
    A, B, D = a * a - lam**2 - eta, 2 * ((lam - a) ** 2 + eta), -a * a * eta
    W = lambda w: 1 + w * w * (A + w * (B + D * w))
    lo, hi = (1 / r, 1 / (1 + mp.sqrt(1 - a * a))) if k_r > 0 else (mp.mpf(0), 1 / r)
    # W' / w = 2 A + 3 B w + 4 D w^2, solved without cancellation.
    disc = 9 * B * B - 32 * A * D
    q = -(3 * B + (1 if B >= 0 else -1) * mp.sqrt(disc)) / 2 if disc >= 0 else None
    points = [lo, hi] + ([] if q is None else [2 * A / q] + ([q / (4 * D)] if D != 0 else []))
    return min(W(p) for p in points if lo <= p <= hi), k_r > 0


# Every ray close enough to the edge for the two to disagree, not only those that do.
near = np.flatnonzero(x[:, C['closest_to_critical']] < 1e-3)
rows, wrong_ks = [], 0
for i in near:
    low, inward = lowest(x[i])
    truth = 1 if (low > 0) == inward else 0
    ks = int(x[i, C['fate']])
    if truth != ks:
        wrong_ks += 1
        rows.append(dict(ray=int(i), spin=x[i, 0], r_obs=x[i, 1], inclination=float(np.degrees(x[i, 2])), lowest_potential=float(low), truth=['escaped', 'captured'][truth], kerr_schild=['escaped', 'captured'][ks], reference_uncertainty=None if np.isnan(x[i, C['sky_error']]) else float(x[i, C['sky_error']])))
(here / 'arbitrate.json').write_text(json.dumps(dict(examined=len(near), wrong_reference=rows), indent=1))
print(len(near), 'rayons à moins de 1e-3 du bord ; référence Kerr-Schild en défaut sur', wrong_ks)
for r in rows:
    print(r)
