"""Reference rays of phase B, made without any code of the application.

Two routes, neither of which uses Mino time stepping nor the pole-free form:

schild   Hamilton's equations in Cartesian Kerr-Schild coordinates, eighth-order Runge-Kutta. The
         observer is built by orthonormalising vectors with the Kerr-Schild metric, not from the
         formulas of the application. The photon is followed as light SENT along the line of sight in
         the time-reversed hole (spin -a), which is the same curve.
gold     closed forms and quadratures in 30 digits (mpmath): see gold.py.

Writes results/rays.json (description) and results/rays.bin (float64), read by matrix.mjs and by the
diagnostic shader, and a small frozen sample in tests/unit/fixtures/kerr-rays.json.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from scipy.integrate._ivp import dop853_coefficients as D

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from kerr import INCLINATIONS, SPINS, horizon  # noqa: E402
from trace import schild_radius, schild_rhs, tortoise_phi  # noqa: E402

DISTANCES_RS = (2, 8, 23, 60)
UNTIL = 1000.0
MAX_CROSSINGS = 4
COLUMNS = ['spin', 'r_obs', 'theta', 'frame', 'band', 'right', 'up', 'forward', 'lambda', 'eta', 'fate', 'sky_x', 'sky_y', 'sky_z', 'sky_error',
           *[f'{k}{i}' for i in range(MAX_CROSSINGS) for k in ('r', 'phi', 'cross_error')], 'crossings', 'closest_to_critical']
A = D.A[:12, :12]
B = D.B


def step(y, ar, size):
    k = np.empty((12, *y.shape))
    for i in range(12):
        k[i] = schild_rhs(y + size * np.tensordot(A[i, :i], k[:i], axes=1), ar) if i else schild_rhs(y, ar)
    return y + size * np.tensordot(B, k, axes=1)


def metric(x, ar):
    r = schild_radius(x[0], x[1], x[2], ar)
    q = 1 / (r * r + ar * ar)
    l = np.array([1, (r * x[0] + ar * x[1]) * q, (r * x[1] - ar * x[0]) * q, x[2] / r])
    f = 2 * r**3 / (r**4 + (ar * x[2]) ** 2)
    return np.diag([-1.0, 1, 1, 1]) + f * np.outer(l, l)


def emitter(r, theta, a, frame, look):
    """Position and covariant momentum of light sent along `look` by the observer, spin -a."""
    ar = -a
    delta = r * r - 2 * r + ar * ar
    s, c = np.sin(theta), np.cos(theta)
    c = 0.0 if abs(c) < 1e-12 else c  # a camera in the plane does not cross it where it stands
    ph = ar * tortoise_phi(r, a)  # so that the Boyer-Lindquist azimuth of the camera is zero
    x = np.array([s * (r * np.cos(ph) - ar * np.sin(ph)), s * (r * np.sin(ph) + ar * np.cos(ph)), r * c])
    g = metric(x, ar)
    dot = lambda u, v: u @ g @ v
    # Boyer-Lindquist coordinate vectors, carried to Kerr-Schild components (t, x, y, z).
    turn = np.array([0, -x[1], x[0], 0.0])
    d_r = np.array([2 * r / delta, s * np.cos(ph), s * np.sin(ph), c]) + ar / delta * turn
    d_th = np.array([0, c * (r * np.cos(ph) - ar * np.sin(ph)), c * (r * np.sin(ph) + ar * np.cos(ph)), -r * s])
    # On the axis the azimuthal direction is taken in the limit: the direction of +phi at azimuth zero.
    d_ph = turn / s if s > 1e-9 else np.array([0, -(r * np.sin(ph) + ar * np.cos(ph)), r * np.cos(ph) - ar * np.sin(ph), 0.0])
    d_t = np.array([1.0, 0, 0, 0])
    if frame == 'static':
        e_t = d_t / np.sqrt(-dot(d_t, d_t))
    else:  # orthogonal to d_r, d_theta, d_phi
        v = d_t - d_ph * dot(d_t, d_ph) / dot(d_ph, d_ph)
        e_t = v / np.sqrt(-dot(v, v))
    e_r, e_th = d_r / np.sqrt(dot(d_r, d_r)), d_th / np.sqrt(dot(d_th, d_th))
    v = d_ph + e_t * dot(d_ph, e_t)
    e_ph = v / np.sqrt(dot(v, v))
    frame_error = np.abs(np.array([[dot(u, v) for v in (e_t, e_r, e_th, e_ph)] for u in (e_t, e_r, e_th, e_ph)]) - np.diag([-1, 1, 1, 1])).max()
    assert frame_error < 1e-10, frame_error
    k = e_t[:, None] + e_ph[:, None] * look[0] - e_th[:, None] * look[1] - e_r[:, None] * look[2]
    p = g @ k
    p = p / -p[0]
    return np.concatenate([np.repeat(x[:, None], look.shape[1], 1), p[1:]]), ar


def tortoise(r, a):
    d = np.sqrt(1 - a * a)
    return np.log((r - 1 - d) / (r - 1 + d)) / (2 * d)


def follow(y, spin, h, crossings=MAX_CROSSINGS, limit=6000):
    """All rays together, each with its own spin."""
    n = y.shape[1]
    out = dict(fate=np.full(n, 2), sky=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), count=np.zeros(n, int))
    idx = np.arange(n)
    ar = spin
    r_in = horizon(ar) * (1 + 1e-3)

    def angles(at, ar):
        r = schild_radius(at[0], at[1], at[2], ar)
        return r, np.arctan2(at[1], at[0]) - np.arctan2(ar, r) - ar * tortoise(r, ar), at[2] / r

    def find(y0, y1, size, ar, value):
        """Fraction of the step where value vanishes: secant kept inside a bracket (Illinois)."""
        lo, hi = np.zeros(size.size), np.ones(size.size)
        vl, vh = value(y0), value(y1)
        for _ in range(15):
            f = np.where(vh != vl, (lo * vh - hi * vl) / np.where(vh != vl, vh - vl, 1), 0.5 * (lo + hi))
            at = step(y0, ar, f * size)
            v = value(at)
            same = np.sign(v) == np.sign(vh)
            vl, vh = np.where(same, vl * 0.5, v), np.where(same, v, vh * 0.5)
            hi, lo = np.where(same, f, hi), np.where(same, lo, f)
        return f, at

    r0 = schild_radius(y[0], y[1], y[2], ar)
    for _ in range(limit):
        if idx.size == 0:
            break
        size = h * r0
        new = step(y, ar, size)
        r1 = schild_radius(new[0], new[1], new[2], ar)
        fell, gone = r1 <= r_in, r1 >= UNTIL
        done = fell | gone
        end = np.ones(idx.size)
        if done.any():
            bound, spins = np.where(fell, r_in, UNTIL)[done], ar[done]
            f, at = find(y[:, done], new[:, done], size[done], spins, lambda q: schild_radius(q[0], q[1], q[2], spins) - bound)
            end[done] = f
            _, phi, u = angles(at, spins)
            s = np.sqrt(np.maximum(1 - u * u, 0))
            j, esc = idx[done], gone[done]
            out['fate'][j] = np.where(esc, 0, 1)
            out['sky'][:, j[esc]] = np.stack([s * np.cos(phi), s * np.sin(phi), u])[:, esc]
        hit = y[2] * new[2] < 0
        if hit.any():
            f, at = find(y[:, hit], new[:, hit], size[hit], ar[hit], lambda q: q[2])
            r, phi, _ = angles(at, ar[hit])
            ok = (f <= end[hit]) & (out['count'][idx[hit]] < crossings)
            j = idx[hit][ok]
            c = out['count'][j]
            out['r'][c, j], out['phi'][c, j] = r[ok], phi[ok]
            out['count'][j] += 1
        keep = ~done
        y, idx, ar, r_in, r0 = new[:, keep], idx[keep], ar[keep], r_in[keep], r1[keep]
    return out


def lowest(lo, hi, lam, eta, a):
    W = lambda w: 1 + w * w * (a * a - lam**2 - eta + w * (2 * ((lam - a) ** 2 + eta) - a * a * eta * w))
    grid = np.linspace(0, 1, 801)[:, None]
    return np.min(W(lo + (hi - lo) * grid), axis=0)


def constants(r, theta, a, frame, look):
    y, ar = emitter(r, theta, a, frame, look)
    lam = -(y[0] * y[4] - y[1] * y[3])  # back to the photon that arrives, spin a
    # Carter constant from p_theta, Kerr-Schild azimuth and time shifts do not touch it.
    s, c = np.sin(theta), np.cos(theta)
    ph = ar * tortoise_phi(r, a)
    X, Y = r * np.cos(ph) - ar * np.sin(ph), r * np.sin(ph) + ar * np.cos(ph)
    p_th = y[3] * c * X + y[4] * c * Y - y[5] * r * s
    turn = -(y[3] * -Y + y[4] * X)  # lambda / sin(theta)
    return lam, p_th**2 + c * c * (turn**2 - a * a)


def looks(r, theta, a, rng, n):
    """Directions: over the whole sky, in the field of the application, and against the edge of the shadow."""
    sky = rng.normal(size=(3, n // 3))
    sky /= np.linalg.norm(sky, axis=0)
    x, y = rng.uniform(-0.58, 0.58, n // 3), rng.uniform(-0.364, 0.364, n // 3)
    f = 1 / np.sqrt(1 + x * x + y * y)
    m = n - 2 * (n // 3)
    ang = rng.uniform(0, 2 * np.pi, m)
    lo, hi = np.zeros(m), np.full(m, np.pi)
    at = lambda o: np.stack([np.sin(o) * np.cos(ang), np.sin(o) * np.sin(ang), np.cos(o)])
    for _ in range(45):
        mid = 0.5 * (lo + hi)
        lam, eta = constants(r, theta, a, 'static', at(mid))
        inward = at(mid)[2] > 0
        falls = np.where(inward, lowest(1 / r, 1 / horizon(a), lam, eta, a) > 0, lowest(0, 1 / r, lam, eta, a) <= 0)
        lo, hi = np.where(falls, mid, lo), np.where(falls, hi, mid)
    offset = 10 ** rng.uniform(-5, -1, m) * rng.choice([-1, 1], m)
    return np.concatenate([sky, np.stack([x * f, y * f, f]), at(lo * (1 + offset))], axis=1), np.repeat([0, 1, 2], [n // 3, n // 3, m])


def prepare(job):
    a, r_rs, inc, frame, n = job
    r, theta = 2.0 * r_rs, np.radians(inc)
    rng = np.random.default_rng(int(1e6 * abs(a)) + 7919 * r_rs + inc + int(a < 0))
    look, band = looks(r, theta, a, rng, n)
    start, _ = emitter(r, theta, a, frame, look)
    lam, eta = constants(r, theta, a, frame, look)
    margin = np.where(look[2] > 0, np.abs(lowest(1 / r, 1 / horizon(a), lam, eta, a)), np.abs(lowest(0, 1 / r, lam, eta, a)))
    one = np.ones(n)
    return start, np.stack([a * one, r * one, theta * one, (0 if frame == 'static' else 1) * one, band, *look, lam, eta]), margin


def chunk(job):
    jobs, h = job
    np.seterr(all='ignore')
    ready = [prepare(j) for j in jobs]
    start = np.concatenate([q[0] for q in ready], 1)
    head = np.concatenate([q[1] for q in ready], 1)
    fine, coarse = follow(start, -head[0], h), follow(start, -head[0], 1.6 * h)
    rows = np.full((start.shape[1], len(COLUMNS)), np.nan)
    rows[:, :10] = head.T
    rows[:, 10], rows[:, 11:14] = fine['fate'], fine['sky'].T
    rows[:, 14] = np.linalg.norm(fine['sky'] - coarse['sky'], axis=0)
    for i in range(MAX_CROSSINGS):
        gap = np.hypot(fine['r'][i] / coarse['r'][i] - 1, np.angle(np.exp(1j * (fine['phi'][i] - coarse['phi'][i]))))
        rows[:, 15 + 3 * i:18 + 3 * i] = np.stack([fine['r'][i], np.angle(np.exp(1j * fine['phi'][i])), gap], 1)
    rows[:, -2], rows[:, -1] = fine['count'], np.concatenate([q[2] for q in ready])
    return rows


if __name__ == '__main__':
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 200
    h = 0.05
    jobs = [(a, r, i, 'static', n) for r in DISTANCES_RS for a in SPINS for i in INCLINATIONS]
    extra = [(a, r, i, 'static', n) for r in DISTANCES_RS for a, i in ((0.9, 90), (-0.9, 90), (0.998, 90), (1e-6, 60), (-1e-6, 60), (1e-3, 60), (-1e-3, 60), (0.9, 120), (0.9, 179))]
    zamo = [(a, r, i, 'zamo', n) for r in DISTANCES_RS for a in (-0.998, 0.5, 0.998) for i in (0, 60, 89)]
    with ProcessPoolExecutor(4) as pool:
        every = jobs + extra + zamo
        parts = list(pool.map(chunk, [(every[i:i + 15], h) for i in range(0, len(every), 15)]))
    data = np.concatenate(parts)
    here = Path(__file__).parent
    data.astype('<f8').tofile(here / 'results/rays.bin')
    (here / 'results/rays.json').write_text(json.dumps(dict(columns=COLUMNS, per_configuration=n, main=len(jobs), limits=len(extra), zamo=len(zamo), until=UNTIL, step=h)))
    e = data[:, COLUMNS.index('sky_error')]
    c = np.concatenate([data[:, COLUMNS.index(f'cross_error{i}')] for i in range(MAX_CROSSINGS)])
    pct = lambda v: ['%.1e' % np.nanpercentile(v, q) for q in (50, 95, 99, 100)]
    print(len(data), 'rays; fates', np.bincount(data[:, COLUMNS.index('fate')].astype(int)), 'sky', pct(e), 'crossings', pct(c))
