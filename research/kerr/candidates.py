"""The other candidate integrators, and the count of operations of each right-hand side.

hamilton  Hamilton's equations in Boyer-Lindquist coordinates, as James et al. 2015, eq. A.15
geodesic  second-order geodesic equation in Boyer-Lindquist coordinates (Christoffel symbols), t and
          phi from the constants, as Chan et al. 2013 (GRay)
binet     the present shader: Schwarzschild, r_s = 1, pseudo-Cartesian, with its bounding sphere
"""
import numpy as np
from kerr import horizon, photon_orbit
from trace import mino_rhs, rk4, schild_rhs


def hamilton_rhs(y, a, lam):
    r, th, _, pr, pth = y
    s, c = np.sin(th), np.cos(th)
    s2, c2, a2 = s * s, c * c, a * a
    i_sig = 1 / (r * r + a2 * c2)
    delta = r * r - 2 * r + a2
    i_del = 1 / delta
    big_p = r * r + a2 - a * lam
    k = (lam - a) ** 2
    # 2 Sigma H = Delta pr^2 + pth^2 + (a s - lam / s)^2 - P^2 / Delta, and H = 0 along the ray
    dr = -(((r - 1) * 2) * pr * pr - 4 * r * big_p * i_del + big_p * big_p * 2 * (r - 1) * i_del * i_del)
    dth = -(2 * s * c * (a2 - lam * lam / (s2 * s2)))
    dphi = (a * big_p * i_del - a + lam / s2) * i_sig
    del k
    return np.stack([delta * pr * i_sig, pth * i_sig, dphi, 0.5 * dr * i_sig, 0.5 * dth * i_sig])


def geodesic_rhs(y, a, lam):
    r, th, _, vr, vth = y
    s, c = np.sin(th), np.cos(th)
    s2, a2, r2 = s * s, a * a, r * r
    sig = r2 + a2 * c * c
    i_s = 1 / sig
    delta = r2 - 2 * r + a2
    i_d = 1 / delta
    big_p = r2 + a2 - a * lam
    vt = (a * (lam - a * s2) + (r2 + a2) * big_p * i_d) * i_s
    vp = (lam / s2 - a + a * big_p * i_d) * i_s
    i3 = i_s * i_s * i_s
    q = r2 - a2 * c * c
    # Gamma^r and Gamma^theta of the Kerr metric.
    ar = -(delta * q * i3 * vt * vt - 2 * delta * a * s2 * q * i3 * vt * vp + (r * i_s + (1 - r) * i_d) * vr * vr
           - 2 * a2 * s * c * i_s * vr * vth - r * delta * i_s * vth * vth
           + delta * s2 * i3 * (-r * sig * sig + a2 * s2 * q) * vp * vp)
    g = (r2 + a2) * sig * sig + 2 * a2 * r * s2 * (2 * sig + a2 * s2)
    ath = -(-2 * a2 * r * s * c * i3 * vt * vt + 4 * a * r * (r2 + a2) * s * c * i3 * vt * vp
            + a2 * s * c * i_s * i_d * vr * vr + 2 * r * i_s * vr * vth - a2 * s * c * i_s * vth * vth - s * c * g * i3 * vp * vp)
    return np.stack([vr, vth, vp, ar, ath])


def run_bl(kind, photon, r_obs, theta, a, h, max_steps, r_end, dtype=np.float64, crossings=3, margin=1e-2, early=True):
    """early: stop a ray that goes in below the innermost photon orbit, as every shader here does."""
    lam = photon['lam'].astype(dtype)
    a = dtype(a)
    one = np.ones_like(lam)
    c = np.cos(theta)
    sig, delta = r_obs**2 + (float(a) * c) ** 2, r_obs**2 - 2 * r_obs + float(a) ** 2
    if kind == 'hamilton':
        rhs, v1, v2 = hamilton_rhs, photon['p_r'], photon['p_th']
    else:
        rhs, v1, v2 = geodesic_rhs, photon['p_r'] * delta / sig, photon['p_th'] / sig
    y = np.stack([r_obs * one, max(theta, 1e-4) * one, 0 * one, v1.astype(dtype), v2.astype(dtype)]).astype(dtype)
    n = lam.size
    out = dict(status=np.full(n, 2), exit=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), steps=np.zeros(n, int))
    count, idx, r_in = np.zeros(n, int), np.arange(n), horizon(float(a)) * (1 + margin)
    for i in range(max_steps):
        if idx.size == 0:
            break
        L = lam[idx]
        size = (-h * y[0]).astype(dtype)
        new = rk4(lambda q: rhs(q, a, L), y, size)
        u0, u1 = np.cos(y[1]), np.cos(new[1])
        hit = (u0 * u1 < 0) & (new[0] > r_in) & (new[0] < r_end) & (count[idx] < crossings)
        if hit.any():
            f = u0[hit] / (u0[hit] - u1[hit])
            j = idx[hit]
            out['r'][count[j], j] = y[0, hit] + f * (new[0, hit] - y[0, hit])
            out['phi'][count[j], j] = y[2, hit] + f * (new[2, hit] - y[2, hit])
            count[j] += 1
        fell = (new[0] <= r_in) | ~np.isfinite(new[0])
        if early:
            fell |= (new[0] < photon_orbit(abs(float(a)))) & (new[0] < y[0])
        gone = (new[0] >= r_end) & ~fell
        if gone.any():
            f = (r_end - y[0, gone]) / (new[0, gone] - y[0, gone])
            at = rk4(lambda q: rhs(q, a, L[gone]), y[:, gone], (f * size[gone]).astype(dtype))
            out['exit'][:, idx[gone]] = np.stack([np.sin(at[1]) * np.cos(at[2]), np.sin(at[1]) * np.sin(at[2]), np.cos(at[1])])
            out['status'][idx[gone]] = 0
        out['status'][idx[fell]] = 1
        out['steps'][idx] = i + 1
        keep = ~(fell | gone)
        y, idx = new[:, keep], idx[keep]
    return out


# --- Counting operations -----------------------------------------------------------------------------

class Count:
    tally = {}

    def _n(self, kind):
        Count.tally[kind] = Count.tally.get(kind, 0) + 1
        return Count()

    __add__ = __radd__ = __sub__ = __rsub__ = lambda s, o: s._n('add')
    __neg__ = lambda s: Count()
    __mul__ = __rmul__ = lambda s, o: s._n('mul')
    __truediv__ = __rtruediv__ = lambda s, o: s._n('div')
    __pow__ = lambda s, o: s._n('mul')
    sqrt = lambda s: s._n('sqrt')
    sin = cos = lambda s: s._n('trig')


def binet_rhs(y, k):
    x, yy, z, vx, vy, vz = y
    r2 = x * x + yy * yy + z * z
    q = k / (r2 * r2 * np.sqrt(r2))
    return np.stack([vx, vy, vz, q * x, q * yy, q * z])


def operations():
    rows = {}
    cases = {
        'binet (production)': (binet_rhs, 6, 1),
        'geodesic BL': (geodesic_rhs, 5, 2),
        'hamilton BL': (hamilton_rhs, 5, 2),
        'hamilton Kerr-Schild': (schild_rhs, 6, 1),
        'mino, pole-free': (mino_rhs, 9, 3),
    }
    for name, (rhs, size, extra) in cases.items():
        Count.tally = {}
        rhs(np.array([Count() for _ in range(size)], dtype=object), *[Count() for _ in range(extra)])
        rows[name] = dict(state=size, **{k: Count.tally.get(k, 0) for k in ('add', 'mul', 'div', 'sqrt', 'trig')})
    return rows


if __name__ == '__main__':
    for name, row in operations().items():
        print(name, row)
