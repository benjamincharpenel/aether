"""Relativistic thin disk (Page & Thorne 1974) and a fresh computation of gap E-17.

Units G = c = M = Mdot = 1. F is the energy leaving ONE face, per unit area and proper time, in the
frame of the gas. PT is Page & Thorne 1974 (ApJ 191, 499). Writes results/disk.json.
"""
import json
from pathlib import Path

import numpy as np
from numpy.polynomial.legendre import leggauss

from elliptic import quartic
from kerr import horizon, isco, orbit_energy, orbit_momentum, orbit_omega, photon_orbit

GX, GW = leggauss(48)


def gauss(f, lo, hi, pieces=8):
    """Gauss-Legendre in s, x = lo + (hi - lo) s^2: harmless at the lower end."""
    e = np.linspace(0, 1, pieces + 1)
    s = (0.5 * (e[1:] + e[:-1])[:, None] + 0.5 * np.diff(e)[:, None] * GX).ravel()
    w = (0.5 * np.diff(e)[:, None] * GW).ravel()
    return float(np.sum(f(lo + (hi - lo) * s * s) * 2 * s * w) * (hi - lo))


def slope(f, r, a, h=1e-3):
    """dF/dr, sixth-order central difference."""
    k = h * r
    return (45 * (f(r + k, a) - f(r - k, a)) - 9 * (f(r + 2 * k, a) - f(r - 2 * k, a)) + f(r + 3 * k, a) - f(r - 3 * k, a)) / (60 * k)


def flux_integral(r, a, r_in):
    """PT 11b and 12, integrated numerically, no torque at r_in."""
    inner = lambda x: (orbit_energy(x, a) - orbit_omega(x, a) * orbit_momentum(x, a)) * slope(orbit_momentum, x, a)
    e, om, l = orbit_energy(r, a), orbit_omega(r, a), orbit_momentum(r, a)
    return -slope(orbit_omega, r, a) / (e - om * l) ** 2 * gauss(inner, r_in, r) / (4 * np.pi * r)


def flux(r, a, r_in):
    """PT 15n: the same integral in closed form. Its lower limit is r_in, the last stable orbit in the paper."""
    x, x0 = np.sqrt(r), np.sqrt(r_in)
    x1, x2, x3 = 2 * np.cos((np.arccos(a) - np.pi) / 3), 2 * np.cos((np.arccos(a) + np.pi) / 3), -2 * np.cos(np.arccos(a) / 3)
    term = lambda p, q, s: 3 * (p - a) ** 2 / (p * (p - q) * (p - s)) * np.log((x - p) / (x0 - p)) if abs(p) > 1e-12 else 0
    f = x - x0 - 1.5 * a * np.log(x / x0) - term(x1, x2, x3) - term(x2, x1, x3) - term(x3, x1, x2)
    return 3 / (8 * np.pi) / (r * r * (x**3 - 3 * x + 2 * a)) * f


def newton(r, r_in):  # Shakura & Sunyaev 1973, 2.6
    return 3 / (8 * np.pi * r**3) * (1 - np.sqrt(r_in / r))


def peak(f, r_in):
    lo, hi = np.log(r_in * 1.0001), np.log(r_in * 12)
    g = (np.sqrt(5) - 1) / 2
    for _ in range(90):
        p, q = hi - g * (hi - lo), lo + g * (hi - lo)
        if f(np.exp(p)) > f(np.exp(q)):
            hi = q
        else:
            lo = p
    r = float(np.exp(0.5 * (lo + hi)))
    return r, float(f(r))


def power(a, r_in, f=flux):
    """Energy at infinity radiated by both faces, per unit of rest mass accreted (PT 29)."""
    # r = r_in / s^2 maps the disk to 0 < s < 1.
    g = lambda s: 4 * np.pi * (r_in / s**2) * f(r_in / s**2, a, r_in) * orbit_energy(r_in / s**2, a) * 2 * r_in / s**3
    e = np.linspace(0, 1, 13)
    s = (0.5 * (e[1:] + e[:-1])[:, None] + 0.5 * np.diff(e)[:, None] * GX).ravel()
    w = (0.5 * np.diff(e)[:, None] * GW).ravel()
    return float(np.sum(g(s) * w))


def captured(r, a, n=160):
    """Share of the energy at infinity sent into the hole by a point of the disk that shines evenly.

    Decided by the turning points of the radial potential, no tracing. Rays that meet the disk again
    are followed as if it were transparent, as in Thorne 1974.
    """
    mu2 = (np.arange(n) + 0.5) / n  # cos^2 to the normal: equal weights for a flat emitter
    ph = 2 * np.pi * (np.arange(2 * n) + 0.5) / (2 * n)
    mu, ph = np.meshgrid(np.sqrt(mu2), ph)
    s = np.sqrt(1 - mu * mu)
    n_r, n_ph = s * np.cos(ph), s * np.sin(ph)
    delta = r * r - 2 * r + a * a
    big_a = (r * r + a * a) ** 2 - a * a * delta
    om = 2 * a * r / big_a
    alpha, varpi = np.sqrt(r * r * delta / big_a), np.sqrt(big_a) / r
    v = (orbit_omega(r, a) - om) * varpi / alpha
    g = 1 / np.sqrt(1 - v * v)
    e0, p_ph = g * (1 + v * n_ph), g * (n_ph + v)
    energy = alpha * e0 + om * varpi * p_ph
    lam, eta = varpi * p_ph / energy, (r * mu / energy) ** 2
    z, outer, _ = quartic(a, lam, eta)
    r3, r4 = z - np.sqrt(np.maximum(outer, 0)), z + np.sqrt(np.maximum(outer, 0))
    falls = np.where((outer > 0) & (r4 > horizon(a)), r < 0.5 * (r3 + r4), n_r < 0)
    return float(np.sum(energy * falls) / np.sum(energy))


def efficiency_with_capture(a, n=36):
    r_in = isco(a)
    x, w = leggauss(n)
    s, w = 0.5 * (x + 1), 0.5 * w
    r = r_in / s**2
    weight = 4 * np.pi * r * flux(r, a, r_in) * orbit_energy(r, a) * 2 * r_in / s**3 * w
    lost = np.array([captured(q, a) for q in r])
    return float(weight.sum()), float((weight * (1 - lost)).sum())


def lut(a, r_in, size=512):
    """T / T_max against r_in / r, for the shader of the experiment."""
    x = (np.arange(size) + 0.5) / size
    f = np.maximum(flux(r_in / x, a, r_in), 0)
    return (np.where(np.isfinite(f), f, 0) / peak(lambda q: flux(q, a, r_in), r_in)[1]) ** 0.25


def main():
    out = {}
    # Two ways to the same flux.
    worst = 0
    for a in (-0.998, -0.9, -0.5, 1e-9, 0.5, 0.9, 0.998):
        for k in (1.02, 1.3, 2, 5, 30):
            r = isco(a) * k
            worst = max(worst, abs(flux_integral(r, a, isco(a)) / flux(r, a, isco(a)) - 1))
    out['closed form vs integral, worst relative gap'] = worst
    r0, f0 = peak(lambda r: flux(r, 0.0, 6.0), 6.0)
    out['schwarzschild peak'] = dict(r=r0, flux_over_3_8pi=f0 * 8 * np.pi / 3)
    r1, f1 = peak(lambda r: flux(r, 0.9982, isco(0.9982)), isco(0.9982))
    out['a=0.9982 peak'] = dict(r=r1, flux=f1, thorne1974=0.00498)

    rows = []
    fixed = 1 - np.sqrt(8 / 9)
    for r_in in (3, 3.5, 4, 5, 6, 9):  # in r_s, as the control of AETHER
        m = 2 * r_in
        rn, fn = peak(lambda r: newton(r, m), m)
        rp, fp = peak(lambda r: flux(r, 0.0, m), m)
        eta, eta_n = 1 - orbit_energy(m, 0.0), 1 / (2 * m)
        rows.append(dict(r_in=r_in, peak_newton=rn / 2, peak_pt=rp / 2, eta=eta, eta_from_flux=power(0.0, m), eta_newton=eta_n,
                         same_mdot=(fn / fp) ** 0.25, same_power=(fn / eta_n / (fp / eta)) ** 0.25, shown_today=(fn / fixed / (fp / eta)) ** 0.25))
    out['E-17'] = rows
    out['same radius, r_in = 3 r_s'] = {str(r): (newton(2 * r, 6.0) / flux(2 * r, 0.0, 6.0)) ** 0.25 for r in (3.2, 4, 5, 10, 30, 100)}

    spins = []
    ref = peak(lambda r: flux(r, 0.0, 6.0), 6.0)[1]
    for a in (-0.998, -0.9, -0.5, 0.0, 0.5, 0.7, 0.9, 0.95, 0.9978, 0.998, 0.9982):
        m = isco(a)
        rp, fp = peak(lambda r: flux(r, a, m), m)
        eta, net = efficiency_with_capture(a)
        spins.append(dict(a=a, horizon=horizon(a), photon=photon_orbit(a), isco=m, efficiency=1 - orbit_energy(m, a), efficiency_from_flux=power(a, m),
                          with_capture=net, peak=rp, temperature_same_mdot=(fp / ref) ** 0.25, temperature_same_power=(fp / eta / (ref / (1 - np.sqrt(8 / 9)))) ** 0.25))
    out['spins'] = spins
    # Truncated disks around a rotating hole: is energy conserved with no torque at r_in?
    out['truncated'] = [dict(a=a, r_in=k * isco(a), eta=1 - orbit_energy(k * isco(a), a), eta_from_flux=power(a, k * isco(a))) for a in (0.5, 0.9, 0.998) for k in (1.5, 3)]
    Path('results/disk.json').write_text(json.dumps(out, indent=1))
    Path('results/disk-luts.json').write_text(json.dumps({str(a): [round(float(v), 6) for v in lut(a, isco(a))] for a in (-0.998, -0.9, -0.5, 0.0, 0.5, 0.9, 0.998)}))
    print(json.dumps(out, indent=1))


if __name__ == '__main__':
    np.seterr(all='ignore')
    main()
