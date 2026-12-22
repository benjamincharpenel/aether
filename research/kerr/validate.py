"""Physical checks of the Kerr tracer against results it does not contain. Writes results/validate.json."""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

import kerr as K
from elliptic import crossings
from trace import camera, mino_rhs, mino_start, rk4, run_mino, run_schild


def noter(out):
    def note(name, **values):
        out[name] = {k: (float(v) if isinstance(v, (np.floating, float, int, np.integer)) else v) for k, v in values.items()}
        print(name, out[name], flush=True)
    return note


def ray(x, y):
    f = 1 / np.sqrt(1 + x * x + y * y)
    return x * f, y * f, f


# 1. Published values, Bardeen et al. 1972 after 2.7, 2.18 and 2.21.
def check_1():
    out = {}
    note = noter(out)
    note('limits', horizon_0=K.horizon(0), horizon_1=K.horizon(1), photon_0=K.photon_orbit(0), photon_prograde_1=K.photon_orbit(1.0),
         photon_retrograde_1=K.photon_orbit(-1.0), isco_0=K.isco(0.0), isco_prograde_1=K.isco(1.0), isco_retrograde_1=K.isco(-1.0), efficiency_1=1 - 1 / np.sqrt(3))
    note('isco is the minimum of the orbital energy', worst=max(abs(K.orbit_energy(K.isco(a) * (1 + 1e-4), a) - K.orbit_energy(K.isco(a) * (1 - 1e-4), a)) for a in K.SPINS))
    return out


# 2. Edge of the shadow found by bisection on traced rays, against the spherical photon orbits (Perlick & Tsupko 58).
def check_2():
    out = {}
    note = noter(out)
    worst = 0
    for a in (-0.9, 0.5, 0.998):
        for inc in (30, 60, 89):
            th = np.radians(inc)
            ang = np.linspace(0, 2 * np.pi, 24, endpoint=False)
            cx = 2 * a * np.sin(th) / 46
            lo, hi = np.zeros(24), np.full(24, 9 / 46)
            for _ in range(26):
                mid = 0.5 * (lo + hi)
                p = camera(46.0, th, a, *ray(cx + mid * np.cos(ang), mid * np.sin(ang)))
                fell = run_mino(p, 46.0, th, a, 0.05, 500)['status'] != 0
                lo, hi = np.where(fell, mid, lo), np.where(fell, hi, mid)
            # Distance, in the (lambda, eta) plane, to the exact curve sampled finely.
            rr = np.linspace(K.photon_orbit(abs(a)), K.photon_orbit(-abs(a)), 20001)
            lam, eta = K.critical_constants(rr, a)
            for i in range(24):
                b, own = np.sqrt(np.maximum(eta + lam**2, 0)), np.sqrt(max(p['eta'][i] + p['lam'][i] ** 2, 0))
            worst = max(worst, np.min(np.hypot(lam - p['lam'][i], b - own)[eta > -1e-3]))
    note('shadow edge, worst gap in impact parameter (GM/c^2)', gap=worst, cases=9 * 24)
    return out


# 3. Schwarzschild: exact deflection by quadrature (as tests/unit/geodesic.test.ts), camera very far.
def check_3():
    out = {}
    note = noter(out)
    gaps = []
    for r0 in (3.2, 3.5, 4.0, 6.0, 20.0):
        b = r0 / np.sqrt(1 - 2 / r0)
        t = (np.arange(200000) + 0.5) / 200000
        w = 1 - t * t
        exact = 4 * np.mean(1 / np.sqrt(1 + w - 2 / r0 * (1 + w + w * w))) - np.pi
        far = 1e7
        p = dict(lam=np.array([b]), eta=np.array([0.0]), p_r=None, p_th=np.array([0.0]), v_ph=np.array([b]))
        p['dw0'] = np.array([np.sqrt(1 - (b / far) ** 2 * (1 - 2 / far))])
        q = run_mino(p, far, np.pi / 2, 0.0, 0.02, 20000)
        e = q['exit'][:, 0]
        swept = np.arctan2(-e[1], e[0]) % (2 * np.pi)
        turn = (np.pi + exact - b / far) % (2 * np.pi)
        gaps.append(abs((swept - turn + np.pi) % (2 * np.pi) - np.pi))
    note('spin 0: deflection against the exact quadrature (rad)', worst=max(gaps))
    return out


# 4. Continuity to spin 0, and symmetries.
def check_4():
    out = {}
    note = noter(out)
    rng = np.random.default_rng(5)
    x, y = rng.uniform(-10, 10, (2, 400)) / 46
    th = np.radians(70)
    r0 = run_mino(camera(46.0, th, 0.0, *ray(x, y)), 46.0, th, 0.0, 0.02, 5000)
    r1 = run_mino(camera(46.0, th, 1e-6, *ray(x, y)), 46.0, th, 1e-6, 0.02, 5000)
    gap = np.linalg.norm(r0['exit'] - r1['exit'], axis=0)
    note('spin 1e-6 against spin 0', exit_median=np.nanmedian(gap), exit_max=np.nanmax(gap), same_fate=bool((r0['status'] == r1['status']).all()))
    m1 = run_mino(camera(46.0, th, 0.9, *ray(x, y)), 46.0, th, 0.9, 0.02, 5000)
    m2 = run_mino(camera(46.0, th, -0.9, *ray(-x, y)), 46.0, th, -0.9, 0.02, 5000)
    note('mirror: spin -a is the image of spin +a', exit_max=np.nanmax(np.abs(m1['exit'] * np.array([[1], [-1], [1]]) - m2['exit'])))
    e1 = run_mino(camera(46.0, np.pi / 2, 0.9, *ray(x, y)), 46.0, np.pi / 2, 0.9, 0.02, 5000)
    e2 = run_mino(camera(46.0, np.pi / 2, 0.9, *ray(x, -y)), 46.0, np.pi / 2, 0.9, 0.02, 5000)
    note('from the equator, top and bottom are alike', exit_max=np.nanmax(np.abs(e1['exit'] * np.array([[1], [1], [-1]]) - e2['exit'])))
    return out


# 5. Order of convergence, and drift of the invariants along the ray, in both precisions.
def check_5():
    out = {}
    note = noter(out)
    x, y = np.random.default_rng(6).uniform(-10, 10, (2, 400)) / 46
    a, th = 0.9, np.radians(60)
    p = camera(46.0, th, a, *ray(x, y))
    ref = run_mino(p, 46.0, th, a, 0.01, 20000)
    conv = []
    for h in (0.4, 0.2, 0.1, 0.05, 0.025):
        q = run_mino(p, 46.0, th, a, h, 5000)
        conv.append(float(np.nanmedian(np.linalg.norm(q['exit'] - ref['exit'], axis=0))))
    note('convergence, median exit error (rad)', steps=[0.4, 0.2, 0.1, 0.05, 0.025], errors=conv, order=[float(np.log2(conv[i] / conv[i + 1])) for i in range(4)])
    for dtype in (np.float64, np.float32):
        s = mino_start(p, 46.0, th, dtype=dtype)
        lam, eta = p['lam'].astype(dtype), p['eta'].astype(dtype)
        A, size = dtype(a), (0.1 / np.sqrt(np.maximum(lam**2 + eta, 0) + a * a + 1)).astype(dtype)
        drift_w = drift_n = drift_l = 0
        alive = np.ones(lam.size, bool)
        for _ in range(200):
            s = rk4(lambda q: mino_rhs(q, A, lam, eta), s, size)
            alive &= (s[0] > 0) & (s[0] < 1 / K.horizon(a))
            d = s.astype(float)
            W = 1 + (a * a - lam**2 - eta) * d[0] ** 2 + 2 * ((lam - a) ** 2 + eta) * d[0] ** 3 - a * a * eta * d[0] ** 4
            drift_w = max(drift_w, np.max(np.abs(d[1] ** 2 - W)[alive], initial=0))
            drift_n = max(drift_n, np.max(np.abs(np.linalg.norm(d[2:5], axis=0) - 1)[alive], initial=0))
            drift_l = max(drift_l, np.max(np.abs(d[2] * d[6] - d[3] * d[5] + lam)[alive], initial=0))
        note(f'invariants along the ray, step 0.1, {dtype.__name__}', null_condition=drift_w, unit_vector=drift_n, angular_momentum=drift_l)
    return out


# 6. Frequency ratio at spin 0: the general expression against the two factors of the present shader.
def check_6():
    out = {}
    note = noter(out)
    r, lam = np.meshgrid(np.linspace(6.1, 40, 50), np.linspace(-5, 5, 41))
    ut = (1 + 0 * r) / np.sqrt(1 - 3 / r)
    new = np.sqrt(1 - 2 / 46) ** -1 / (ut * (1 - r**-1.5 * lam))
    rs = r / 2
    old = np.sqrt(1 - 1 / rs) / np.sqrt(1 - 1 / 23) * np.sqrt(1 - 0.5 / (rs - 1)) / (1 - np.sqrt(0.5 / rs**3) * lam / 2)
    note('frequency ratio at spin 0, new against present', worst=np.max(np.abs(new / old - 1)))
    u = 1 / np.sqrt(r)
    worst = 0
    for a in K.SPINS:
        q = np.linspace(K.isco(a), 60, 400)
        ut = (1 + a * q**-1.5) / np.sqrt(1 - 3 / q + 2 * a * q**-1.5)
        worst = max(worst, np.max(np.abs(ut * (1 - K.orbit_omega(q, a) * K.orbit_momentum(q, a) / K.orbit_energy(q, a)) * K.orbit_energy(q, a) - 1)))
    note('u.u = -1 on every circular orbit', worst=worst)
    return out


# 7. Observers: static against zero angular momentum, how much the sky moves.
def check_7():
    out = {}
    note = noter(out)
    rows = []
    for a in (0.5, 0.998):
        for r in (4.0, 10.0, 46.0):
            sigma, delta, big_a, om = K.functions(r, 0.0, a)
            rows.append(dict(a=a, r=r, speed=float(om * big_a / (sigma * np.sqrt(delta))), degrees=float(np.degrees(np.arcsin(om * big_a / (sigma * np.sqrt(delta)))))))
    note('speed of a static observer seen by the ZAMO, at the equator', rows=rows)
    return out


# 7b. A static observer measures the same energy in every direction: 1 / sqrt(1 - 2 r / Sigma).
def check_7b():
    out = {}
    note = noter(out)
    rng = np.random.default_rng(3)
    d = rng.normal(size=(3, 2000))
    d /= np.linalg.norm(d, axis=0)
    worst = 0
    for a in K.SPINS:
        for r in (2.2, 4.0, 46.0):
            for inc in (1e-3, 40, 90):
                th = np.radians(inc)
                p = K.camera_photon(*d, r, th, a, frame='static')
                sigma = K.functions(r, np.cos(th), a)[0]
                worst = max(worst, np.max(np.abs(1 / p['energy'] * np.sqrt(1 - 2 * r / sigma) - 1)))
    note('static observer: same energy whatever the direction', worst=worst)
    refused = 0
    for r, a in ((1.9, 0.9), (1.5, 0.998)):
        try:
            K.camera_photon(*d, r, np.pi / 2, a, frame='static')
        except ValueError:
            refused += 1
    note('static observer refused inside the ergosphere', cases=2, refused=refused)
    # Why Boyer-Lindquist gives rays the wrong fate: precision, step, axis or horizon?
    from candidates import run_bl
    rows = []
    for early in (False, True):
        for name, dtype, h in (('single 0.1', np.float32, 0.1), ('double 0.1', np.float64, 0.1), ('double 0.02', np.float64, 0.02)):
            wrong = axis = 0
            for inc in (0.001, 30, 60, 89):
                x, y = np.random.default_rng(inc.__hash__() % 1000).uniform(-8, 8, (2, 600)) / 46
                th, a = np.radians(inc), 0.9
                p = camera(46.0, th, a, *ray(x, y))
                ref = run_mino(p, 46.0, th, a, 0.02, 4000, r_end=1000.0)
                q = run_bl('hamilton', p, 46.0, th, a, h, 3000, 1000.0, dtype=dtype, early=early)
                bad = q['status'] != ref['status']
                wrong += int(bad.sum())
                axis += int((bad & (p['lam'] ** 2 < 0.05 * (p['eta'] + p['lam'] ** 2))).sum())
            rows.append(dict(stopped_at_photon_orbit=early, run=name, wrong=wrong, near_axis=axis))
            print(rows[-1], flush=True)
    note('Boyer-Lindquist: rays given the wrong fate', of=2400, rows=rows)
    return out


# 8. A cheap substitute: the Schwarzschild shadow moved by 2 a sin(i). How wrong is it?
def check_8():
    out = {}
    note = noter(out)
    rows = []
    for a in (0.1, 0.3, 0.5, 0.9, 0.998):
        rr = np.linspace(K.photon_orbit(a), K.photon_orbit(-a), 40001)
        lam, eta = K.critical_constants(rr, a)
        ok = eta >= 0
        al, be = -lam[ok], np.sqrt(eta[ok])
        gap = np.hypot(al - 2 * a * -1 * -1, be) - np.sqrt(27)
        rows.append(dict(a=a, worst=float(np.max(np.abs(gap))), percent=float(np.max(np.abs(gap)) / np.sqrt(27) * 100)))
    note('shadow moved instead of computed, worst gap at the equator', rows=rows)
    return out


# 9. Where the elliptic formula and the tracer do not list the same crossings.
def check_9():
    out = {}
    note = noter(out)
    rng, kinds = np.random.default_rng(9), {}
    for a in (0.5, 0.998, -0.9):
        for inc in (0.001, 30, 60, 85):
            th = np.radians(inc)
            x, y = rng.uniform(-8, 8, (2, 500)) / 46
            p = camera(46.0, th, a, *ray(x, y))
            q = run_mino(p, 46.0, th, a, 0.02, 5000)
            r, _ = crossings(p['lam'], p['eta'], a, 46.0, th, np.sign(p['p_th']))
            bad = (np.isfinite(r) != np.isfinite(q['r'])).any(0)
            for i in np.flatnonzero(bad):
                kind = 'eta < 0' if p['eta'][i] < 0 else 'crossing within 1 % of the horizon' if np.nanmin(np.concatenate([r[:, i], q['r'][:, i]])) < 1.01 * K.horizon(a) else 'almost radial' if p['eta'][i] + p['lam'][i] ** 2 < 0.5 else 'crossing beyond 1000' if np.nanmax(np.concatenate([r[:, i], q['r'][:, i], [0]])) > 1000 else 'other'
                if kind == 'other':
                    print(a, inc, p['lam'][i], p['eta'][i], r[:, i], q['r'][:, i], q['status'][i])
            kinds[kind] = kinds.get(kind, 0) + 1
    note('disagreements with the elliptic formula', **kinds, rays=6000)
    return out


if __name__ == '__main__':
    np.seterr(all='ignore')
    checks = [check_1, check_2, check_3, check_4, check_5, check_6, check_7, check_7b, check_8, check_9]
    with ProcessPoolExecutor(4) as pool:
        found = [job.result() for job in [pool.submit(c) for c in checks]]
    Path('results/validate.json').write_text(json.dumps({k: v for f in found for k, v in f.items()}, indent=1))
