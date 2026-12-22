"""Third, independent way: closed forms of Gralla & Lupsasca 2020 (arXiv:1910.12881), here GL.

Gives, for rays traced back from a far camera, cos(theta) at infinity and the radii of the equatorial
crossings, without stepping. `dtype` selects the precision, to see what single precision does to it.
Ordinary motion (eta > 0) only: eta < 0 never meets the equator.
"""
import numpy as np


def agm_k(m):
    """Complete elliptic integral K, parameter m < 1."""
    a, b = np.ones_like(m), np.sqrt(1 - m)
    for _ in range(6):
        a, b = 0.5 * (a + b), np.sqrt(a * b)
    return np.pi / 2 / a


def ellip_f(phi, m):
    """Incomplete integral of the first kind through Carlson's R_F, any phi."""
    one = m.dtype.type(1)
    turns = np.round(phi / np.pi)
    p = phi - turns * m.dtype.type(np.pi)
    s, c = np.sin(p), np.cos(p)
    x, y, z = c * c, one - m * s * s, np.ones_like(m)
    for _ in range(7):
        lam = np.sqrt(x * y) + np.sqrt(y * z) + np.sqrt(z * x)
        x, y, z = (x + lam) / 4, (y + lam) / 4, (z + lam) / 4
    mean = (x + y + z) / 3
    ex, ey = 1 - x / mean, 1 - y / mean
    ez = -ex - ey
    e2, e3 = ex * ey - ez * ez, ex * ey * ez
    rf = (one - e2 / 10 + e3 / 14 + e2 * e2 / 24 - 3 * e2 * e3 / 44) / np.sqrt(mean)
    return s * rf + 2 * turns * agm_k(m)


def jacobi(u, m):
    """sn and cn by the descending Landen transformation, 0 <= m <= 1."""
    levels = 7
    a, c = [np.ones_like(m)], [np.sqrt(m)]
    b = np.sqrt(1 - m)
    for _ in range(levels):
        a_next, c_next = 0.5 * (a[-1] + b), 0.5 * (a[-1] - b)
        b = np.sqrt(a[-1] * b)
        a.append(a_next)
        c.append(c_next)
    phi = m.dtype.type(2**levels) * a[-1] * u
    for i in range(levels, 0, -1):
        phi = 0.5 * (phi + np.arcsin(np.clip(c[i] / a[i] * np.sin(phi), -1, 1)))
    return np.sin(phi), np.cos(phi)


def quartic(a, lam, eta):
    """Roots of the radial potential, GL 87-95 (resolvent cubic in trigonometric or real form)."""
    A = a * a - eta - lam * lam
    B = 2 * (eta + (lam - a) ** 2)
    C = -a * a * eta
    P = -A * A / 12 - C
    Q = -A / 3 * ((A / 6) ** 2 - C) - B * B / 8
    disc = (P / 3) ** 3 + (Q / 2) ** 2
    xi = np.where(
        disc >= 0,
        np.cbrt(-Q / 2 + np.sqrt(np.maximum(disc, 0))) + np.cbrt(-Q / 2 - np.sqrt(np.maximum(disc, 0))),
        2 * np.sqrt(np.maximum(-P / 3, 0)) * np.cos(np.arccos(np.clip(-Q / 2 / np.sqrt(np.maximum(-P / 3, 1e-30) ** 3), -1, 1)) / 3),
    )
    z = np.sqrt((xi - A / 3) / 2)
    outer = -A / 2 - z * z - B / (4 * z)  # (r3, r4)
    inner = -A / 2 - z * z + B / (4 * z)  # (r1, r2), always real when eta > 0
    return z, outer, inner


def crossings(lam, eta, a, r_obs, theta_obs, sign_theta, count=3, dtype=np.float64):
    """Radii of the first equatorial crossings, NaN once the ray has escaped or fallen.

    sign_theta: sign of p_theta of the photon that arrives. Also returns cos(theta) at infinity.
    """
    lam, eta = np.asarray(lam, dtype), np.asarray(eta, dtype)
    a = dtype(a)
    dth = (1 - (eta + lam * lam) / (a * a)) / 2  # GL 19
    root = np.sqrt(dth * dth + eta / (a * a))
    # u+ written to avoid the cancellation when dth is very negative.
    up = np.where(dth < 0, eta / (a * a) / (root - dth), dth + root)
    um = dth - root
    m = up / um  # negative
    rate = np.sqrt(-um * a * a)
    # Arguments of negative parameter are brought back to 0 < m < 1 (imaginary-modulus transformation).
    mm = -m / (1 - m)
    k_full = agm_k(mm) / np.sqrt(1 - m)
    s0 = np.clip(dtype(np.cos(theta_obs)) / np.sqrt(up), dtype(-1), dtype(1))
    phase = np.arcsin(s0)
    # F(phi | m) for m < 0
    f0 = ellip_f(np.arctan2(np.sqrt(1 - m) * np.sin(phase), np.cos(phase)), mm) / np.sqrt(1 - m)
    # Backwards, u' = +p_theta sin(theta): phase increases when the arriving p_theta > 0.
    way = np.where(sign_theta > 0, 1, -1).astype(dtype)

    z, outer, inner = quartic(a, lam, eta)
    r1, r2 = -z - np.sqrt(np.maximum(inner, 0)), -z + np.sqrt(np.maximum(inner, 0))
    real = outer >= 0
    so = np.sqrt(np.abs(outer))
    r3, r4 = z - so, z + so
    w = dtype(1 / r_obs)

    # Four real roots, GL B35-B46.
    r31, r41, r42, r32 = r3 - r1, r4 - r1, r4 - r2, r3 - r2
    k2 = np.clip(r32 * r41 / (r31 * r42), 0, 1)
    half = np.sqrt(np.maximum(r31 * r42, 0)) / 2
    x2 = lambda q: np.sqrt(np.clip(q * r31 / r41, 0, 1))
    at_obs, at_inf = x2((1 - r4 * w) / (1 - r3 * w)), x2(np.ones_like(lam))
    f_obs, f_inf = ellip_f(np.arcsin(at_obs), k2), ellip_f(np.arcsin(at_inf), k2)
    # Two real roots, GL B55-B75.
    A3, B3 = np.hypot(z - r2, so), np.hypot(z - r1, so)
    k3 = np.clip(((A3 + B3) ** 2 - (r2 - r1) ** 2) / (4 * A3 * B3), 0, 1)
    cos_of = lambda q: np.clip(q, -1, 1)
    g_obs = ellip_f(np.arccos(cos_of((A3 * (1 - r1 * w) - B3 * (1 - r2 * w)) / (A3 * (1 - r1 * w) + B3 * (1 - r2 * w)))), k3)
    g_inf = ellip_f(np.arccos(cos_of((A3 - B3) / (A3 + B3))), k3)
    rate3 = np.sqrt(A3 * B3)

    hole = dtype(1) + np.sqrt(1 - a * a)
    bounce = real & (r4 > hole)
    safe_half = np.where(half > 0, half, 1)
    total = np.where(bounce, (f_obs + f_inf) / safe_half, np.nan)
    # Mino time to the horizon, for the rays that fall: with four real roots, or with two.
    w_h = 1 / hole
    f_hole = ellip_f(np.arcsin(x2(np.maximum(1 - r4 * w_h, 0) / (1 - r3 * w_h))), k2)
    g_hole = ellip_f(np.arccos(cos_of((A3 * (1 - r1 * w_h) - B3 * (1 - r2 * w_h)) / (A3 * (1 - r1 * w_h) + B3 * (1 - r2 * w_h)))), k3)
    life = np.where(bounce, total, np.where(real, (f_obs - f_hole) / safe_half, np.abs(g_obs - g_hole) / rate3))

    radii = np.full((count, lam.size), np.nan)
    for n in range(count):
        tau = (2 * n * k_full + _first(way, f0, k_full)) / rate
        sn2, _ = jacobi(f_obs - half * tau, k2)
        s2 = sn2 * sn2
        turned = (r4 * r31 - r3 * r41 * s2) / (r31 - r41 * s2)
        _, cn = jacobi(np.abs(g_obs - rate3 * tau), k3)
        falling = ((B3 * r2 - A3 * r1) + (B3 * r2 + A3 * r1) * cn) / ((B3 - A3) + (B3 + A3) * cn)
        radii[n] = np.where(tau < life, np.where(real, turned, falling), np.nan)
    assert falling.dtype == dtype and turned.dtype == dtype, 'precision was promoted'
    # cos(theta) at infinity
    ang = way * rate * np.nan_to_num(total) + f0
    q = ang * np.sqrt(1 - m)
    sn, cn = jacobi(q, mm)
    dn = np.sqrt(1 - mm * sn * sn)
    u_inf = np.where(bounce, np.sqrt(up) * (sn / dn) / np.sqrt(1 - m), np.nan)
    return radii, u_inf


def _first(way, f0, k_full):
    """Mino phase from the camera to the first zero of sn, travelling in the direction `way`."""
    ahead = -way * f0
    return np.where(ahead > 0, ahead, ahead + 2 * k_full)
