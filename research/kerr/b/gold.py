"""The strictest reference: separated equations solved by closed forms and quadratures, 30 digits.

No step, no coordinates to integrate. The radius comes from the inverse of the elliptic integral, found
by root search on a quadrature; the height over the plane from Gralla & Lupsasca 2020, eq. 38; the
azimuth from quadratures of BPT 2.9c along both. Goes to infinity, unlike reference.py.
Writes tests/unit/fixtures/kerr-gold.json, frozen: tests compare with it, nothing rewrites it.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import mpmath as mp
import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from reference import DISTANCES_RS, INCLINATIONS, SPINS, constants, looks  # noqa: E402

mp.mp.dps = 30


def solve(a, r_obs, theta, look):
    """Fate, sky at infinity, crossings (r, phi) of one ray received by the static observer."""
    a, r_obs, look = mp.mpf(repr(a)), mp.mpf(r_obs), [mp.mpf(repr(float(x))) for x in look]
    size = mp.sqrt(sum(x * x for x in look))
    right, up, forward = (x / size for x in look)
    c, s = mp.cos(theta), mp.sin(theta)
    axis = s == 0
    if abs(c) < mp.mpf(10) ** -12:
        c = mp.mpf(0)
    # Static observer straight from the metric: u = d_t / sqrt(-g_tt), then orthonormal vectors.
    sig, dl = r_obs**2 + a * a * c * c, r_obs**2 - 2 * r_obs + a * a
    k_p, k_r, k_th = -right, forward, up  # the photon that arrives: local energy 1, opposite to the look
    lapse = mp.sqrt(1 - 2 * r_obs / sig)
    if axis:  # g_t_phi vanishes; lambda does too, but not lambda / sin(theta)
        E, lam = lapse, mp.mpf(0)
        across = mp.sqrt(sig) * k_p / E
    else:
        g_tt, g_tp = -(1 - 2 * r_obs / sig), -2 * a * r_obs * s * s / sig
        g_pp = (r_obs**2 + a * a + 2 * a * a * r_obs * s * s / sig) * s * s
        # e_phi = (d_phi - (g_tp / g_tt) d_t) / sqrt(g_pp - g_tp^2 / g_tt), orthogonal to d_t
        norm = mp.sqrt(g_pp - g_tp**2 / g_tt)
        E = lapse
        lam = (g_tp / lapse + k_p * (g_pp - g_tp**2 / g_tt) / norm) / E
        across = lam / s
    p_th = mp.sqrt(sig) * k_th / E
    p_r = mp.sqrt(sig / dl) * k_r / E
    eta = p_th**2 + c * c * (across**2 - a * a)
    # Radial motion in w = 1/r.
    coef = [-a * a * eta, 2 * ((lam - a) ** 2 + eta), a * a - lam**2 - eta, 0, 1]
    W = lambda w: 1 + w * w * (coef[2] + w * (coef[1] + w * coef[0]))
    roots = mp.polyroots(coef if coef[0] != 0 else coef[1:], maxsteps=400, extraprec=200)
    real = sorted(mp.re(x) for x in roots if abs(mp.im(x)) < mp.mpf(10) ** -18 and mp.re(x) > 0)
    w0, wh = 1 / r_obs, 1 / (1 + mp.sqrt(1 - a * a))
    inward = p_r > 0
    turn = next((x for x in real if x > w0), None) if inward else None
    if inward and (turn is None or turn >= wh):
        fate, path = 'captured', [(w0, wh * (1 - mp.mpf(10) ** -3), 1)]
        # Same stop as the application: 1.001 times the horizon.
        path = [(w0, wh / mp.mpf('1.001'), 1)]
    elif inward:
        fate, path = 'escaped', [(w0, turn, 1), (turn, mp.mpf(0), -1)]
    else:
        back = next((x for x in reversed(real) if x < w0), None)
        if back is not None:
            fate, path = 'captured', [(w0, back, -1), (back, wh / mp.mpf('1.001'), 1)]
        else:
            fate, path = 'escaped', [(w0, mp.mpf(0), -1)]

    every = [mp.mpc(x) for x in roots]

    def breaks(lo, hi, to_x, skip=None):
        """Cuts that close in on every root near the way: a quadrature sees only what its points see."""
        cuts = {lo, hi}
        for root in every:
            if skip is not None and abs(root - skip) < mp.mpf(10) ** -15:
                continue
            centre, width = to_x(root)
            if width == 0 or not lo - 40 * width < centre < hi + 40 * width:
                continue
            for k in range(-6, 14):
                for sign in (-1, 0, 1):
                    q = centre + sign * width * mp.mpf(2) ** k
                    if lo < q < hi:
                        cuts.add(q)
        cuts = sorted(cuts)
        return [cuts[0]] + [q for p, q in zip(cuts, cuts[1:]) if q - p > (hi - lo) * mp.mpf(10) ** -12 or q == hi]

    def integral(f, lo, hi):
        """Integral of f(w) dw / sqrt(W), with the square root at a turning point removed."""
        ends = [e for e in (lo, hi) if turn_point(e)]
        lo, hi = min(lo, hi), max(lo, hi)
        if lo == hi:
            return mp.mpf(0)
        if not ends:
            return mp.quad(lambda w: f(w) / mp.sqrt(W(w)), breaks(lo, hi, lambda q: (mp.re(q), abs(mp.im(q)) or min(abs(mp.re(q) - lo), abs(mp.re(q) - hi)))))
        e = ends[0]
        q = polynomial_quotient(e)
        far = lo if e == hi else hi
        sign = 1 if far > e else -1
        # Seen from x = sqrt(|w - e|), another root at distance d is a scale sqrt(d).
        return mp.quad(lambda x: 2 * f(e + sign * x * x) / mp.sqrt(sign * q(e + sign * x * x)), breaks(mp.mpf(0), mp.sqrt(abs(far - e)), lambda z: (mp.mpf(0), mp.sqrt(abs(z - e))), e))

    turn_point = lambda e: any(abs(e - x) < mp.mpf(10) ** -15 for x in real)

    def polynomial_quotient(e):
        """W(w) / (w - e), exactly, by synthetic division."""
        out, carry = [], mp.mpf(0)
        for k in coef:
            carry = carry * e + k
            out.append(carry)
        return lambda w: mp.polyval(out[:-1], w)

    one = lambda w: mp.mpf(1)
    legs = [abs(integral(one, p, q)) for p, q, _ in path]
    total = sum(legs)

    def radius(tau):
        for (p, q, _), leg in zip(path, legs):
            if tau <= leg:
                return mp.findroot(lambda w: abs(integral(one, p, w)) - tau, (p + (q - p) * tau / leg * mp.mpf('0.9'), p + (q - p) * min(1, tau / leg * mp.mpf('1.1'))), solver='anderson', tol=mp.mpf(10) ** -24)
            tau -= leg
        raise ValueError

    def drag(tau):
        """a (2 w - a lam w^2) / (1 - 2 w + a^2 w^2) integrated from the camera."""
        f = lambda w: a * (2 * w - a * lam * w * w) / (1 - 2 * w + a * a * w * w)
        left, out = tau, mp.mpf(0)
        for (p, q, _), leg in zip(path, legs):
            if left <= leg:
                return out + abs_sign(integral(f, p, radius(tau)))
            out += abs_sign(integral(f, p, q))
            left -= leg
        return out

    abs_sign = lambda x: x  # integrals above run from the lower to the upper bound: always along the ray

    # Polar motion, GL 19 and 38.
    if a != 0:
        dth = (1 - (eta + lam**2) / a**2) / 2
        up2, um2 = dth + mp.sqrt(dth**2 + eta / a**2), dth - mp.sqrt(dth**2 + eta / a**2)
        rate, m = mp.sqrt(-um2) * abs(a), up2 / um2
    else:
        up2, rate, m = eta / (eta + lam**2), mp.sqrt(eta + lam**2), mp.mpf(0)
    way = -1 if axis else 1 if p_th > 0 else -1  # backwards, cos(theta) grows when the arriving photon goes down
    f0 = mp.re(mp.ellipf(mp.asin(max(-1, min(1, c / mp.sqrt(up2)))), m))
    u = lambda tau: mp.sqrt(up2) * mp.re(mp.ellipfun('sn', f0 + way * rate * tau, m=m))
    half = 2 * mp.re(mp.ellipk(m)) / rate
    first = -way * f0 / rate
    if first <= mp.mpf(10) ** -15:
        first += half

    def azimuth(tau):
        if axis:  # a meridian: the azimuth jumps by pi at each pole
            return mp.atan2(-across, -p_th) + mp.pi * int(tau / half) - drag(tau)
        # The azimuth turns quickly next to a pole: cuts close in on each closest approach.
        cuts, turn_at, width = set(mp.linspace(0, tau, 2 + int(6 * tau / half))), first - half / 2, mp.sqrt(max(1 - up2, mp.mpf(10) ** -40)) / rate
        while turn_at < tau + half:
            cuts |= {q for k in range(-3, 40) for sign in (-1, 0, 1) if 0 < (q := turn_at + sign * width * mp.mpf(2) ** k) < tau and width * mp.mpf(2) ** k < half}
            turn_at += half
        spin_part = mp.quad(lambda x: lam / (1 - u(x) ** 2), sorted(cuts))
        return -(spin_part + drag(tau))  # backwards in time

    crossings, tau = [], first
    while tau < total and len(crossings) < 4:
        crossings.append([float(1 / radius(tau)), float(mp.atan2(mp.sin(azimuth(tau)), mp.cos(azimuth(tau))))])
        tau += half
    sky = None
    if fate == 'escaped':
        ue, ph = u(total), azimuth(total)
        q = mp.sqrt(1 - ue * ue)
        sky = [float(q * mp.cos(ph)), float(q * mp.sin(ph)), float(ue)]
    return dict(fate=fate, sky=sky, crossings=crossings, **{'lambda': float(lam), 'eta': float(eta)})


def one(job):
    a, r_rs, inc, seed = job
    rng = np.random.default_rng(seed)
    theta = mp.radians(inc)
    found = []
    look, band = looks(2.0 * r_rs, max(float(theta), 1e-9), a, rng, 30)
    for b in (1, 2):  # one ray in the field, one near the edge of the shadow
        for k in np.flatnonzero(band == b):
            _, eta = constants(2.0 * r_rs, max(float(theta), 1e-9), a, 'static', look[:, [k]])
            if eta[0] > 1e-3:
                try:
                    r = solve(a, 2 * r_rs, theta, look[:, k])
                except Exception as error:  # a search that fails is reported, not hidden
                    if k == np.flatnonzero(band == b)[-1]:
                        print('no ray for', a, r_rs, inc, b, repr(error)[:80])
                    continue
                found.append(dict(spin=a, distanceRs=r_rs, inclinationDeg=inc, look=[float(x) for x in look[:, k]], **r))
                break
    return found


if __name__ == '__main__':
    jobs = [(a, r, i, 1000 + n) for n, (r, a, i) in enumerate((r, a, i) for r in DISTANCES_RS for a in SPINS for i in INCLINATIONS)]
    if len(sys.argv) > 1:
        jobs = jobs[1 :: int(sys.argv[1])]
    with ProcessPoolExecutor(4) as pool:
        rays = [q for part in pool.map(one, jobs, chunksize=4) for q in part]
    out = Path(__file__).resolve().parents[3] / 'tests/unit/fixtures/kerr-gold.json'
    if len(sys.argv) > 1:
        out = Path('/tmp/claude-0/s/994213272047/scratchpad/b/gold-sample.json')
    out.parent.mkdir(exist_ok=True)
    out.write_text(json.dumps(dict(made='research/kerr/b/gold.py, 30 digits', rays=rays)))
    print(len(rays), 'rays,', sum(r['fate'] == 'captured' for r in rays), 'captured,', sum(len(r['crossings']) for r in rays), 'crossings')
