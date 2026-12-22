"""Three independent ways to follow a photon backwards from the camera, vectorised over rays.

mino     separated equations in Mino time, second order, written without poles (own derivation, below)
schild   Hamilton's equations in Cartesian Kerr-Schild coordinates
elliptic Gralla & Lupsasca 2020 (arXiv:1910.12881): see elliptic.py

THE POLE-FREE MINO FORM. With w = 1/r, u = cos theta and dtau = dlambda / Sigma, BPT 2.9-2.10 give
    (w')^2 = W(w) = 1 + (a^2 - lam^2 - eta) w^2 + 2 [(lam - a)^2 + eta] w^3 - a^2 eta w^4
    (theta')^2 + lam^2 / sin^2 theta = eta + lam^2 + a^2 u^2
The second line is the energy of a point moving on the unit sphere in the potential -a^2 u^2 / 2. So the
unit vector n = (sin theta cos psi, sin theta sin psi, cos theta), psi' = lam / sin^2 theta, obeys
    n'' = a^2 u z - (eta + lam^2 + 2 a^2 u^2) n,        w'' = W'(w) / 2.
Both right-hand sides are polynomials: no pole on the axis, no sign to flip at turning points. What is
left of phi is dragging alone:  phi = psi + chi,  chi' = a (2 w - a lam w^2) / (1 - 2 w + a^2 w^2).
Infinity is w = 0, reached after a finite tau: no far-field approximation is needed.
"""
import numpy as np
from kerr import horizon


# --- Pole-free Mino form ---------------------------------------------------------------------------
# state: w, w', nx, ny, nz, nx', ny', nz', chi

def mino_start(photon, r, theta, phi=0.0, dtype=np.float64):
    c, s = np.cos(theta), np.sin(theta)
    n = [np.full_like(photon['lam'], v) for v in (s * np.cos(phi), s * np.sin(phi), c)]
    e_th = (c * np.cos(phi), c * np.sin(phi), -s)
    e_ph = (-np.sin(phi), np.cos(phi), 0.0)
    # Backwards in time: every first derivative changes sign.
    dn = [-(photon['p_th'] * e_th[i] + photon['v_ph'] * e_ph[i]) for i in range(3)]
    dw = photon['dw0']
    return np.stack([np.full_like(photon['lam'], 1 / r), dw, *n, *dn, np.zeros_like(photon['lam'])]).astype(dtype)


def mino_rhs(y, a, lam, eta):
    w, dw, nx, ny, nz, dx, dy, dz, _ = y
    a2 = a * a
    c2 = a2 - lam * lam - eta
    c3 = (lam - a) ** 2 + eta
    acc_w = w * (c2 + w * (3 * c3 - 2 * a2 * eta * w))
    pull = eta + lam * lam + 2 * a2 * nz * nz
    drag = -a * w * (2 - a * lam * w) / (1 - 2 * w + a2 * w * w)
    return np.stack([dw, acc_w, dx, dy, dz, -pull * nx, -pull * ny, a2 * nz - pull * nz, drag])


def hermite_root(u0, u1, d0, d1):
    """Zero of the cubic through both ends of a step: a chord, then two Newton steps."""
    f = u0 / (u0 - u1)
    for _ in range(2):
        g = 1 - f
        v = u0 * g * g * (1 + 2 * f) + u1 * f * f * (3 - 2 * f) + f * g * (d0 * g - d1 * f)
        dv = 6 * f * g * (u1 - u0) + d0 * g * (1 - 3 * f) + d1 * f * (3 * f - 2)
        f = np.clip(f - v / dv, 0, 1)
    return f


def hermite(y0, y1, size, f):
    """State inside a step: cubic for w and n, linear for the rest."""
    at = y0 + f * (y1 - y0)
    g = 1 - f
    for i, d in ((0, 1), (2, 5), (3, 6), (4, 7)):
        at[i] = y0[i] * g * g * (1 + 2 * f) + y1[i] * f * f * (3 - 2 * f) + f * g * size * (y0[d] * g - y1[d] * f)
    return at


# --- Kerr-Schild -----------------------------------------------------------------------------------
# Time-reversed photon in a hole of spin -a, so that rays falling in stay regular at the horizon.
# state: x, y, z, px, py, pz, with p_t = -1

def schild_radius(x, y, z, a):
    b = x * x + y * y + z * z - a * a
    return np.sqrt(0.5 * (b + np.sqrt(b * b + 4 * a * a * z * z)))


def schild_start(photon, r, theta, a, phi=0.0):
    ar, lam = -a, -photon['lam']
    delta = r * r - 2 * r + a * a
    p_r, p_th = -photon['p_r'], -photon['p_th']
    pr_ks = p_r + 2 * r / delta - ar * lam / delta  # p_t = -1
    phi = phi + ar * tortoise_phi(r, a)
    c, s = np.cos(theta), np.sin(theta)
    x = s * (r * np.cos(phi) - ar * np.sin(phi))
    y = s * (r * np.sin(phi) + ar * np.cos(phi))
    z = r * c
    # Inverse Jacobian of (x, y, z)(r, theta, phi).
    jac = np.array([
        [s * np.cos(phi), c * (r * np.cos(phi) - ar * np.sin(phi)), -y],
        [s * np.sin(phi), c * (r * np.sin(phi) + ar * np.cos(phi)), x],
        [c, -r * s, 0.0],
    ])
    p = np.linalg.solve(jac.T, np.stack([pr_ks, p_th, lam]))
    one = np.ones_like(lam)
    return np.stack([x * one, y * one, z * one, *p])


def tortoise_phi(r, a):
    """Integral of dr / Delta, zero at infinity."""
    if abs(a) == 1:
        return -1 / (r - 1)
    d = np.sqrt(1 - a * a)
    return np.log((r - 1 - d) / (r - 1 + d)) / (2 * d)


def schild_rhs(y, ar):
    x, yy, z, px, py, pz = y
    a2 = ar * ar
    r = schild_radius(x, yy, z, ar)
    r2 = r * r
    q = r2 * r2 + a2 * z * z
    f = 2 * r2 * r / q
    k = 1 / (r2 + a2)
    lx, ly, lz = (r * x + ar * yy) * k, (r * yy - ar * x) * k, z / r
    m = 1 + lx * px + ly * py + lz * pz  # l^mu p_mu with l^t = -1, p_t = -1
    # dr/dx^i
    rx, ry, rz = x * r2 * r / q, yy * r2 * r / q, z * r * (r2 + a2) / q
    # gradients of f and of m at constant p
    dfr = 6 * r2 / q - 2 * r2 * r * 4 * r2 * r / (q * q)
    dfz = -2 * r2 * r * 2 * a2 * z / (q * q)
    dmr = (x * px + yy * py) * k - 2 * r * (lx * px + ly * py) * k - z * pz / r2
    dmx, dmy, dmz = (r * px - ar * py) * k, (ar * px + r * py) * k, pz / r
    h = 0.5 * m * m
    g = f * m
    return np.stack([
        px - g * lx, py - g * ly, pz - g * lz,
        h * dfr * rx + g * (dmr * rx + dmx),
        h * dfr * ry + g * (dmr * ry + dmy),
        h * (dfr * rz + dfz) + g * (dmr * rz + dmz),
    ])


def schild_hamiltonian(y, ar):
    x, yy, z, px, py, pz = y
    r = schild_radius(x, yy, z, ar)
    k = 1 / (r * r + ar * ar)
    m = 1 + (r * x + ar * yy) * k * px + (r * yy - ar * x) * k * py + z / r * pz
    return 0.5 * (-1 + px * px + py * py + pz * pz - 2 * r**3 / (r**4 + (ar * z) ** 2) * m * m)


# --- Runge-Kutta 4 with located events ---------------------------------------------------------------

def rk4(rhs, y, h):
    k1 = rhs(y)
    k2 = rhs(y + 0.5 * h * k1)
    k3 = rhs(y + 0.5 * h * k2)
    k4 = rhs(y + h * k3)
    return y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4)


def locate(step, y0, y1, value, iterations=60):
    """Fraction s of the step at which value(y) changes sign (bisection), and the state there."""
    lo, hi = np.zeros(y0.shape[1]), np.ones(y0.shape[1])
    v0 = value(y0)
    for _ in range(iterations):
        mid = 0.5 * (lo + hi)
        inside = np.sign(value(step(y0, mid))) == np.sign(v0)
        lo, hi = np.where(inside, mid, lo), np.where(inside, hi, mid)
    return step(y0, 0.5 * (lo + hi))


def run_mino(photon, r_obs, theta, a, h, max_steps, r_end=np.inf, crossings=3, precise=True, dtype=np.float64):
    """h is the step in tau * sqrt(lam^2 + eta + a^2 + 1), roughly an angle. Returns exit and crossings."""
    lam, eta = photon['lam'].astype(dtype), photon['eta'].astype(dtype)
    a = dtype(a)
    y = mino_start(photon, r_obs, theta, dtype=dtype)
    scale = (h / np.sqrt(np.maximum(lam**2 + eta, 0) + a * a + 1)).astype(dtype)
    w_end = dtype(0 if np.isinf(r_end) else 1 / r_end)
    w_in = dtype(1 / (1 + 1e-6) / horizon(float(a)))
    n = lam.size
    out = dict(status=np.full(n, 2), exit=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), steps=np.zeros(n, int))
    count = np.zeros(n, int)
    idx = np.arange(n)
    for i in range(max_steps):
        if idx.size == 0:
            break
        L, H, S = lam[idx], eta[idx], scale[idx]
        step = lambda state, f, L=L, H=H, S=S: rk4(lambda q: mino_rhs(q, a, L, H), state, (f * S).astype(dtype))
        new = step(y, np.ones(idx.size, dtype))
        # Equator.
        hit = (y[4] * new[4] < 0) & (new[0] < w_in) & (new[0] > w_end) & (count[idx] < crossings)
        if hit.any():
            sub = lambda state, f: rk4(lambda q: mino_rhs(q, a, L[hit], H[hit]), state, (f * S[hit]).astype(dtype))
            if precise:
                at = locate(sub, y[:, hit], new[:, hit], lambda q: q[4])
            else:  # what a shader does: a chord
                f = hermite_root(y[4, hit], new[4, hit], y[7, hit] * S[hit], new[7, hit] * S[hit])
                at = hermite(y[:, hit], new[:, hit], S[hit], f)
            j = idx[hit]
            out['r'][count[j], j] = 1 / at[0]
            out['phi'][count[j], j] = np.arctan2(at[3], at[2]) + at[8]
            count[j] += 1
        fell = (new[0] >= w_in) | ~np.isfinite(new[0])
        gone = (new[0] <= w_end) & (new[1] < 0) & ~fell
        if gone.any():
            sub = lambda state, f: rk4(lambda q: mino_rhs(q, a, L[gone], H[gone]), state, (f * S[gone]).astype(dtype))
            if precise:
                at = locate(sub, y[:, gone], new[:, gone], lambda q: q[0] - w_end)
            else:
                f = (y[0, gone] - w_end) / (y[0, gone] - new[0, gone])
                at = sub(y[:, gone], f)
            j = idx[gone]
            c, s = np.cos(at[8]), np.sin(at[8])
            v = np.stack([c * at[2] - s * at[3], s * at[2] + c * at[3], at[4]])
            out['exit'][:, j] = v / np.linalg.norm(v, axis=0)
            out['status'][j] = 0
        out['status'][idx[fell]] = 1
        out['steps'][idx] = i + 1
        keep = ~(fell | gone)
        y, idx = new[:, keep], idx[keep]
    return out


def run_schild(photon, r_obs, theta, a, h, max_steps, r_end, crossings=3, dtype=np.float64):
    """h is the step as a fraction of r. Reference only: double precision, tiny steps."""
    y = schild_start(photon, r_obs, theta, a).astype(dtype)
    ar, h = dtype(-a), dtype(h)
    n = y.shape[1]
    out = dict(status=np.full(n, 2), exit=np.full((3, n), np.nan), r=np.full((crossings, n), np.nan), phi=np.full((crossings, n), np.nan), drift=np.zeros(n), steps=np.zeros(n, int))
    count = np.zeros(n, int)
    idx = np.arange(n)
    r_in = horizon(a) * (1 + 1e-6)

    def angles(at):
        r = schild_radius(at[0], at[1], at[2], ar)
        phi = np.arctan2(at[1], at[0]) - np.arctan2(ar, r) - ar * tortoise_phi(r, a)
        return r, phi, at[2] / r

    for i in range(max_steps):
        if idx.size == 0:
            break
        out['steps'][idx] = i + 1
        size = h * schild_radius(y[0], y[1], y[2], ar)
        step = lambda state, f, size=size: rk4(lambda q: schild_rhs(q, ar), state, dtype(f) * size)
        new = step(y, 1.0)
        r = schild_radius(new[0], new[1], new[2], ar)
        hit = (y[2] * new[2] < 0) & (r > r_in) & (r < r_end) & (count[idx] < crossings)
        if hit.any():
            sub = lambda state, f: rk4(lambda q: schild_rhs(q, ar), state, f.astype(dtype) * size[hit])
            j = idx[hit]
            out['r'][count[j], j], out['phi'][count[j], j], _ = angles(locate(sub, y[:, hit], new[:, hit], lambda q: q[2]))
            count[j] += 1
        fell = r <= r_in
        gone = r >= r_end
        if gone.any():
            sub = lambda state, f: rk4(lambda q: schild_rhs(q, ar), state, f.astype(dtype) * size[gone])
            at = locate(sub, y[:, gone], new[:, gone], lambda q: schild_radius(q[0], q[1], q[2], ar) - r_end)
            _, phi, u = angles(at)
            s = np.sqrt(1 - u * u)
            out['exit'][:, idx[gone]] = np.stack([s * np.cos(phi), s * np.sin(phi), u])
            out['status'][idx[gone]] = 0
            out['drift'][idx[gone]] = np.abs(schild_hamiltonian(at, ar))
        out['status'][idx[fell]] = 1
        keep = ~(fell | gone)
        y, idx = new[:, keep], idx[keep]
    return out


def camera(r_obs, theta, a, right, up, forward, frame='zamo'):
    from kerr import camera_photon, functions
    p = camera_photon(right, up, forward, r_obs, theta, a, frame)
    _, delta, _, _ = functions(r_obs, np.cos(theta), a)
    p['dw0'] = delta * p['p_r'] / r_obs**2  # -(w') of the arriving photon: w' = -w^2 Delta p_r
    return p
