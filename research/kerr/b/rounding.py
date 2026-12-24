"""How wrong the numbers compared by `verdict` really are: double precision against 120 digits.

The bound in shadow.ts is 32 units u = 2^-53 of (|dw| + h + (w + w*) sqrt(S)), times the loss counted by
observer.ts: a height deduced from a radius, and an energy at infinity that nearly vanishes. Reads the output of
rounding.mjs, writes results/rounding.json.
"""
import json
from pathlib import Path

import mpmath as mp

mp.mp.dps = 120
here = Path(__file__).parent / 'results'
rows = json.loads((here / 'rounding-input.json').read_text())
U = mp.mpf(2) ** -53
errors, wrong_side = [], 0
for row in rows:
    a, by_height, given, th, frame, right, up, fwd, w, dw, at, S, loss = map(mp.mpf, row)
    c, s = mp.cos(th), mp.sin(th)
    if abs(c) < mp.mpf(10) ** -12:
        c, s = mp.mpf(0), mp.mpf(1)
    size = mp.sqrt(right**2 + up**2 + fwd**2)
    kp, kt, kr = -right / size, up / size, fwd / size
    plus = 1 + mp.sqrt(1 - a * a)
    r = plus + given if by_height else given
    sig, dl = r * r + a * a * c * c, r * r - 2 * r + a * a
    g_tt, g_tp = -(1 - 2 * r / sig), -2 * a * r * s * s / sig
    g_pp = (r * r + a * a + 2 * a * a * r * s * s / sig) * s * s
    if frame == 0:  # along d_t
        E = mp.sqrt(-g_tt)
        lam = (g_tp / E + kp * mp.sqrt(g_pp - g_tp**2 / g_tt)) / E
    else:
        L = kp * mp.sqrt(g_pp)
        E = mp.sqrt(g_tp**2 / g_pp - g_tt) - g_tp / g_pp * L
        lam = L / E
    eta = sig * (kt / E) ** 2 + c * c * ((lam / s) ** 2 - a * a)
    x_dw = mp.sqrt(sig * dl) * kr / E / r**2
    A, k, q = a * a - lam**2 - eta, (lam - a) ** 2 + eta, a * a * eta
    slope = mp.sqrt(9 * k * k + 8 * q * A)
    x_at = -2 * A / (3 * k + slope)
    d = 1 / r - x_at
    x_S = x_at * slope + d * (2 * k - q * (4 * x_at + d))
    h, x_h = abs(w - at) * mp.sqrt(max(S, 0)), abs(d) * mp.sqrt(max(x_S, 0))
    scale = abs(x_dw) + x_h + (1 / r + x_at) * mp.sqrt(max(x_S, 0))
    errors.append((float((abs(abs(dw) - abs(x_dw)) + abs(h - x_h)) / scale / U / loss), float(r / plus - 1), float(a)))
errors.sort(reverse=True)
v = [e[0] for e in errors][::-1]
pct = lambda p: v[min(len(v) - 1, int(p * len(v)))]
out = dict(rays=len(v), unit='2^-53, times the loss counted by observer.ts', bound=32, median=pct(0.5), p99=pct(0.99), p999=pct(0.999), worst=v[-1], worst_cases=[dict(error=e, height_over_horizon=q, spin=a) for e, q, a in errors[:5]])
(here / 'rounding.json').write_text(json.dumps(out, indent=1))
print(json.dumps(out))
