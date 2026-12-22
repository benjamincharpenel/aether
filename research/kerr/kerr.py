"""Closed-form relations of the Kerr metric. Units G = c = M = 1: lengths in GM/c^2, NOT in r_s = 2GM/c^2.

Boyer-Lindquist coordinates, signature (-+++). a is the dimensionless spin, -1 < a < 1, positive when
the hole turns the same way as the disk. BPT is Bardeen, Press & Teukolsky 1972 (ApJ 178, 347).
"""
import numpy as np

SPINS = (-0.998, -0.9, -0.5, 0.0, 0.5, 0.9, 0.998)
INCLINATIONS = (0, 30, 60, 75, 85, 89)


def horizon(a):  # BPT 2.6
    return 1 + np.sqrt(1 - a * a)


def static_limit(a, cos_theta):  # BPT 2.7
    return 1 + np.sqrt(1 - (a * cos_theta) ** 2)


def isco(a):  # BPT 2.21; the sign of a carries the direct / retrograde choice
    z1 = 1 + np.cbrt(1 - a * a) * (np.cbrt(1 + a) + np.cbrt(1 - a))
    z2 = np.sqrt(3 * a * a + z1 * z1)
    return 3 + z2 - np.sign(a) * np.sqrt((3 - z1) * (3 + z1 + 2 * z2))


def photon_orbit(a):  # BPT 2.18
    return 2 * (1 + np.cos(2 / 3 * np.arccos(-a)))


def orbit_energy(r, a):  # BPT 2.12
    return (r**1.5 - 2 * r**0.5 + a) / (r**0.75 * np.sqrt(r**1.5 - 3 * r**0.5 + 2 * a))


def orbit_momentum(r, a):  # BPT 2.13
    return (r**2 - 2 * a * r**0.5 + a * a) / (r**0.75 * np.sqrt(r**1.5 - 3 * r**0.5 + 2 * a))


def orbit_omega(r, a):  # BPT 2.16
    return 1 / (r**1.5 + a)


def functions(r, cos_theta, a):
    """Sigma, Delta, A, omega of BPT 2.3 and 2.5."""
    s2 = 1 - cos_theta**2
    sigma = r * r + (a * cos_theta) ** 2
    delta = r * r - 2 * r + a * a
    big_a = (r * r + a * a) ** 2 - a * a * delta * s2
    return sigma, delta, big_a, 2 * a * r / big_a


def critical_constants(r, a):
    """lambda and eta of the spherical photon orbit at r: Perlick & Tsupko 2022, eq. 58 (a != 0)."""
    lam = (-r * r * (r - 3) - a * a * (r + 1)) / (a * (r - 1))
    eta = r**3 * (4 * a * a - r * (r - 3) ** 2) / (a * a * (r - 1) ** 2)
    return lam, eta


def camera_photon(right, up, forward, r, theta, a, frame='zamo'):
    """Photon received from the direction `right, up, forward` (unit, camera facing the centre).

    Returns lambda, eta and p_r / E, p_theta / E of the photon that ARRIVES, i.e. that travels the
    other way. frame: 'zamo' (zero angular momentum) or 'static' (needs r beyond the static limit).
    `right` points along +phi, `up` towards the axis (-theta), `forward` along -r.
    """
    c, s = np.cos(theta), np.sin(theta)
    sigma, delta, big_a, omega = functions(r, c, a)
    # Local components of the momentum, local energy 1.
    n_r, n_th, n_ph = forward, up, -right
    if frame == 'static':
        if np.any(sigma - 2 * r <= 0):
            raise ValueError('no static observer inside the ergosphere')
        # Static observer: seen from the ZAMO it moves at -omega * sqrt(g_phiphi) / alpha.
        beta = -omega * s * big_a / (sigma * np.sqrt(delta))
        g = 1 / np.sqrt(1 - beta**2)
        e0 = g * (1 + beta * n_ph)
        n_ph = g * (n_ph + beta)
    else:
        e0 = np.ones_like(n_r)
    p_phi_over_sin = np.sqrt(big_a / sigma) * n_ph
    lam = s * p_phi_over_sin
    energy = np.sqrt(sigma * delta / big_a) * e0 + omega * lam
    p_th = np.sqrt(sigma) * n_th / energy
    p_r = np.sqrt(sigma / delta) * n_r / energy
    lam = lam / energy
    v_ph = p_phi_over_sin / energy
    eta = p_th**2 + c * c * (v_ph**2 - a * a)  # BPT 2.8 with mu = 0, regular on the axis
    return dict(lam=lam, eta=eta, p_r=p_r, p_th=p_th, v_ph=v_ph, energy=energy)
