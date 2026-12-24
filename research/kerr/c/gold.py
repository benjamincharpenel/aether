"""Reference values of the relativistic thin disk, made without any code or formula of the application.

Everything starts from the metric. The orbits come from its derivatives (Omega solves g_tt' + 2 Omega g_tp' + Omega^2
g_pp' = 0), E and L from the four-velocity; nothing is taken from Bardeen, Press & Teukolsky nor from equation 15n.

route 1   Page & Thorne 1974, equation 12, integrated in 30 digits with numerical derivatives (mpmath)
route 2   the two conservation laws themselves, equations 32a and 33, stepped outwards as a differential equation
          from a torque of zero at the inner edge (order 8, double precision); equation 32b is then a check

Units G = c = M = Mdot = 1. Writes tests/unit/fixtures/accretion-gold.json (frozen) and results/gold.json.
"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import mpmath as mp
import numpy as np
from scipy.integrate import solve_ivp

mp.mp.dps = 34
SPINS = (-0.998, -0.9, -0.5, -1e-3, -1e-6, 0.0, 1e-6, 1e-3, 0.5, 0.9, 0.998)
STEPS = (1e-8, 1e-5, 1e-3, 1e-2, 0.1, 0.5, 1.0, 3.0, 10.0, 100.0, 1e3, 1e5)


def orbit(r, a):
    """Omega, E, L from the metric in the plane."""
    gtt, gtp, gpp = lambda q: -(1 - 2 / q), lambda q: -2 * a / q, lambda q: q * q + a * a + 2 * a * a / q
    dtt, dtp, dpp = -2 / r**2, 2 * a / r**2, 2 * r - 2 * a * a / r**2
    om = (-dtp + mp.sqrt(dtp**2 - dtt * dpp)) / dpp
    ut = 1 / mp.sqrt(-(gtt(r) + 2 * om * gtp(r) + om**2 * gpp(r)))
    return om, -ut * (gtt(r) + om * gtp(r)), ut * (gtp(r) + om * gpp(r))


def last_stable(a):
    """Where the energy is least: dE/dr = 0."""
    light = 2 * (1 + mp.cos(mp.mpf(2) / 3 * mp.acos(-a)))  # no circular orbit below: only a bracket
    with mp.workdps(50):  # plain halving: slow, and never lost
        lo, hi = light * mp.mpf('1.02'), mp.mpf('9.5')
        for _ in range(115):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if mp.diff(lambda q: orbit(q, a)[1], mid) < 0 else (lo, mid)
        return (lo + hi) / 2


def job(args):
    a, name, last = args
    A = mp.mpf(a)
    inner = last if name == 'last' else mp.mpf(float(last) * name) if name < 3 else mp.mpf(name)
    if inner < last:
        return None
    rows, total, before = [], mp.mpf(0), inner
    inside = lambda r: (orbit(r, A)[1] - orbit(r, A)[0] * orbit(r, A)[2]) * mp.diff(lambda q: orbit(q, A)[2], r)
    for k in STEPS:
        r = inner * (1 + mp.mpf(k))
        r = mp.mpf(float(r))  # the very number the application will be given
        # In s, r = before + (r - before) s^2: harmless next to the edge.
        span = [before, r] if r / before < 4 else [before * (r / before) ** (mp.mpf(i) / 6) for i in range(7)]
        total += mp.quad(inside, span)
        before = r
        om, E, L = orbit(r, A)
        f = -mp.diff(lambda q: orbit(q, A)[0], r) / (E - om * L) ** 2 * total
        rows.append([float(r), float(f / (4 * mp.pi * r))])
    # Route 2, in double precision.
    fa = float(a)

    def orb(r):
        dtt, dtp, dpp = -2 / r**2, 2 * fa / r**2, 2 * r - 2 * fa * fa / r**2
        om = (-dtp + np.sqrt(dtp**2 - dtt * dpp)) / dpp
        gtt, gtp, gpp = -(1 - 2 / r), -2 * fa / r, r * r + fa * fa + 2 * fa * fa / r
        ut = 1 / np.sqrt(-(gtt + 2 * om * gtp + om**2 * gpp))
        return om, -ut * (gtt + om * gtp), ut * (gtp + om * gpp)

    def slope(i, r, h=2e-3):
        h *= r
        g = lambda q: orb(q)[i]
        return (45 * (g(r + h) - g(r - h)) - 9 * (g(r + 2 * h) - g(r - 2 * h)) + g(r + 3 * h) - g(r - 3 * h)) / (60 * h)

    def law(s, y):  # s = ln r; y = L - w and E - Omega w
        r = np.exp(s)
        om, E, L = orb(r)
        w = L - y[0]
        f = -slope(0, r) * w / (E - om * L)
        return [r * f * L, r * f * E]

    ri = float(inner)
    om, E, L = orb(ri)
    radii = [r for r, _ in rows if r / ri > 1.05 and r / ri < 2000]
    done = solve_ivp(law, [np.log(ri), np.log(radii[-1]) + 1e-12], [L, E], method='DOP853', rtol=1e-12, atol=1e-13, t_eval=np.log(radii))
    second, closure = [], 0
    for r, y0, y1 in zip(radii, *done.y):
        om, E, L = orb(r)
        w = L - y0
        second.append([r, float(-slope(0, r) * w / (E - om * L) / (4 * np.pi * r))])
        closure = max(closure, abs((E - om * w) - y1))
    return dict(spin=a, inner=float(inner), lastStable=float(last), atLastStable=name == 'last', efficiency=float(1 - orbit(inner, A)[1]), flux=rows, second=second, energyClosure=closure)


if __name__ == '__main__':
    with ProcessPoolExecutor(4) as pool:
        lasts = dict(zip(SPINS, pool.map(last_stable, map(mp.mpf, SPINS))))
    jobs = [(a, k, lasts[a]) for a in SPINS for k in ('last', 1.000001, 1.001, 1.5, 6.0, 12.0, 18.0)]
    with ProcessPoolExecutor(4) as pool:
        out = [q for q in pool.map(job, jobs, chunksize=1) if q]
    gaps = [abs(f2 / dict(map(tuple, q['flux']))[r] - 1) for q in out for r, f2 in q['second']]
    closure = max(q['energyClosure'] for q in out)
    text = lambda some: '{"disks": [\n' + ',\n'.join(json.dumps(q) for q in some) + '\n]}\n'
    here = Path(__file__).resolve().parent
    (here.parents[2] / 'tests/unit/fixtures/accretion-gold.json').write_text(text([{k: v for k, v in q.items() if k not in ('second', 'energyClosure')} for q in out]))
    report = dict(disks=len(out), values=sum(len(q['flux']) for q in out), compared=len(gaps), routes_median=float(np.median(gaps)), routes_p99=float(np.percentile(gaps, 99)), routes_worst=float(np.max(gaps)), energy_law_worst=closure)
    (here / 'results/gold.json').write_text(json.dumps(report, indent=1))
    print(json.dumps(report))
