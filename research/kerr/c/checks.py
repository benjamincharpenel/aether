"""What the model says, against what was published, and the physics of a truncated edge. Nothing from the application.

Closed forms in 30 digits. Writes results/checks.json. Units G = c = M = Mdot = 1.
"""
import json
from pathlib import Path

import mpmath as mp
import sympy as sp

mp.mp.dps = 30
out = {}

# --- The algebra, by formal calculation ---
x, a, q, dl = sp.symbols('x a q dl', positive=True)
root = sp.sqrt(x**3 - 3 * x + 2 * a)
E = (x**3 - 2 * x + a) / (x ** sp.Rational(3, 2) * root)
L = (x**4 - 2 * a * x + a**2) / (x ** sp.Rational(3, 2) * root)
Om = 1 / (x**3 + a)
D = x**3 - 3 * x + 2 * a
N = x**4 - 6 * x**2 + 8 * a * x - 3 * a**2
same = lambda p: sp.simplify(p) == 0
numeric = lambda p: max(abs(complex(p.subs({x: v, a: w}).evalf(30))) for v, w in ((sp.Rational(27, 10), sp.Rational(3, 10)), (sp.Rational(39, 10), sp.Rational(9, 10)), (sp.Rational(11, 2), sp.Rational(1, 20)))) < 1e-25
out['algebra'] = {
    "E' = Omega L'": numeric(sp.diff(E, x) - Om * sp.diff(L, x)),
    "(E - Omega L) L_x = N / (x D)": numeric((E - Om * L) * sp.diff(L, x) - N / (x * D)),
    'N = x D - 3 (x - a)^2': same(sp.expand(N - x * D + 3 * (x - a) ** 2)),
    "-Omega_r / (E - Omega L)^2 / (4 pi r) = 3 / (8 pi x^4 D)": numeric(-sp.diff(Om, x) / (2 * x) / (E - Om * L) ** 2 / (4 * sp.pi * x**2) - 3 / (8 * sp.pi * x**4 * D)),
    'N = (x - q)(x^3 + q x^2 + (q^2 - 6) x + q^3 - 6 q + 8 a) when N(q) = 0': same(sp.expand(N - (x - q) * (x**3 + q * x**2 + (q**2 - 6) * x + q**3 - 6 * q + 8 * a) - N.subs(x, q))),
    "N'(q) = 4 D(q)": same(sp.expand(sp.diff(N, x) - 4 * D)),
}
u, v = sp.symbols('u v')
out['algebra']['3 - Z1 = (p + q)(p - q)^2 when p^3 + q^3 = 2'] = same(sp.expand((u**3 + v**3) - u * v * (u + v) - (u + v) * (u - v) ** 2))


def orbit(r, s):
    y = mp.sqrt(r)
    d = mp.sqrt(y**3 - 3 * y + 2 * s)
    return 1 / (y**3 + s), (y**3 - 2 * y + s) / (y ** mp.mpf(1.5) * d), (y**4 - 2 * s * y + s * s) / (y ** mp.mpf(1.5) * d)


def isco(s):
    s = mp.mpf(s)
    if s == 0:
        return mp.mpf(6)
    c, d = mp.cbrt(1 + s), mp.cbrt(1 - s)
    z1 = 1 + c * d * (c + d)
    z2 = mp.sqrt(3 * s * s + z1 * z1)
    return 3 + z2 - mp.sign(s) * mp.sqrt((3 - z1) * (3 + z1 + 2 * z2))


def released(r, inner, s):
    f = lambda y: (y**4 - 6 * y * y + 8 * s * y - 3 * s * s) / (y * (y**3 - 3 * y + 2 * s))
    lo, hi = mp.sqrt(inner), mp.sqrt(r)
    return mp.quad(f, [lo * (hi / lo) ** (mp.mpf(i) / 6) for i in range(7)])


def flux(r, inner, s, torque=0):
    """`torque` is Omega w at the edge: the extra efficiency Delta epsilon of Agol & Krolik."""
    y, y0 = mp.sqrt(r), mp.sqrt(inner)
    om, e, l = orbit(inner, s)
    return 3 / (8 * mp.pi * y**4 * (y**3 - 3 * y + 2 * s)) * (released(r, inner, s) + torque / om * (e - om * l))


def top(f, inner):
    g = (mp.sqrt(5) - 1) / 2
    lo, hi = mp.mpf(0), mp.log(3)
    for _ in range(50):
        p, q_ = hi - g * (hi - lo), lo + g * (hi - lo)
        lo, hi = (lo, q_) if f(inner * mp.exp(p)) > f(inner * mp.exp(q_)) else (p, hi)
    r = inner * mp.exp((lo + hi) / 2)
    return r, f(r)


def share(inner, s, lo, hi, torque=0):
    g = lambda z: 4 * mp.pi * (inner / z**2) * flux(inner / z**2, inner, s, torque) * orbit(inner / z**2, s)[1] * 2 * inner / z**3
    return mp.quad(g, [mp.sqrt(inner / hi) if hi else mp.mpf(10) ** -12, mp.mpf('0.3'), mp.sqrt(inner / lo)] if not hi or mp.sqrt(inner / hi) < 0.3 else [mp.sqrt(inner / hi), mp.sqrt(inner / lo)])


mp.mp.dps = 18
f = float
r0, f0 = top(lambda r: flux(r, 6, 0), mp.mpf(6))
s = mp.mpf('0.9982')
i1 = isco(s)
r1, f1 = top(lambda r: flux(r, i1, s), i1)
newton = lambda r: 3 / (8 * mp.pi * r**3)
out['published'] = [
    dict(what='Place of the greatest flux, no rotation, GM/c^2', source='Luminet 1979', published=9.55, here=f(r0)),
    dict(what='Greatest flux, no rotation, in 3 Mdot c^6 / (8 pi G^2 M^2)', source='Luminet 1979', published=1.146e-4, here=f(f0 * 8 * mp.pi / 3)),
    dict(what='Greatest flux, no rotation, in Mdot / M^2', source='Thorne 1974, fig. 4', published=1.37e-5, here=f(f0)),
    dict(what='Greatest flux, a = 0.9982, in Mdot / M^2', source='Thorne 1974, fig. 3', published=0.00498, here=f(f1)),
    dict(what='Greatest flux over 3 Mdot M / (8 pi r^3) there, no rotation', source='Thorne 1974, eq. 9', published=0.10, here=f(f0 / newton(r0))),
    dict(what='The same, a = 0.9982', source='Thorne 1974, eq. 9', published=0.16, here=f(f1 / newton(r1))),
    dict(what='Share of the energy sent from inside the ergosphere, a = 0.9982', source='Thorne 1974, p. 512', published=0.14, here=f(share(i1, s, i1, 2) / (1 - orbit(i1, s)[1]))),
    dict(what='1 - E at the last stable orbit, a = 0', source='Thorne 1974, table 1', published=0.0572, here=f(1 - orbit(mp.mpf(6), 0)[1])),
    dict(what='The same, a = 0.9978', source='Thorne 1974, table 1', published=0.318, here=f(1 - orbit(isco('0.9978'), mp.mpf('0.9978'))[1])),
    dict(what='The same, a = 0.9982', source='Thorne 1974, table 1', published=0.324, here=f(1 - orbit(i1, s)[1])),
    dict(what='The same, a = 1 (limit; outside the model)', source='BPT 1972, 2.23 ; Thorne 1974', published=0.423, here=f(1 - 1 / mp.sqrt(3))),
]
# Far away the disk radiates three times what gravity gives locally (Thorne 1974, fig. 5).
r = mp.mpf(10) ** 6
out['published'].append(dict(what='Energy radiated over binding energy released, at 10^6 GM/c^2, no rotation', source='Thorne 1974, fig. 5', published=3, here=f(4 * mp.pi * r * flux(r, mp.mpf(6), 0) * orbit(r, 0)[1] / mp.diff(lambda q_: orbit(q_, 0)[1], r, h=mp.mpf(1)))))

# --- How the relativistic flux joins the Newtonian one: F / F_newton = 1 - K / sqrt(r) + ... ---
K = lambda inner, s: mp.quad(lambda y: 3 * (y - s) ** 2 / (y * (y**3 - 3 * y + 2 * s)), [mp.sqrt(inner), 4 * mp.sqrt(inner), 60 * mp.sqrt(inner), mp.inf])
ratio = lambda r, inner, s: flux(r, inner, s) / (newton(r) * (1 - mp.sqrt(inner / r)))
out['decay'] = [dict(spin=f(s_), inner=f(i_), K=f(K(i_, s_)), rows=[dict(r=f(r_), temperature_gap=f(ratio(r_, i_, s_) ** mp.mpf(-0.25) - 1), law=f(K(i_, s_) / (4 * mp.sqrt(r_)))) for r_ in map(mp.mpf, (60, 200, 2000, 2e4, 2e6))]) for s_, i_ in ((mp.mpf(0), mp.mpf(6)), (mp.mpf(0), mp.mpf(12)), (mp.mpf('0.998'), isco('0.998')), (mp.mpf('-0.998'), isco('-0.998')))]
out['decay_no_rotation_K'] = f(mp.sqrt(3) / 2 * mp.log((mp.sqrt(6) + mp.sqrt(3)) / (mp.sqrt(6) - mp.sqrt(3))))

# --- The truncated edge ---
rows = []
for s_, i_ in ((0, 12), (0, 18), (0.5, 12), (0.9, 6), (0.998, 6), (0.998, 12), (-0.9, 12)):
    s_, i_ = mp.mpf(s_), mp.mpf(i_)
    last = isco(s_)
    om, e, l = orbit(i_, s_)
    # Torque that a disk going on to the last stable orbit exerts at r_in: its profile outside is then that of the whole disk.
    going_on = om * flux(i_, last, s_) * 4 * mp.pi * i_ * (e - om * l) / (-mp.diff(lambda q_: orbit(q_, s_)[0], i_))
    r_t, f_t = top(lambda r_: flux(r_, i_, s_), i_)
    rows.append(dict(spin=f(s_), inner=f(i_), eta=f(1 - e), eta_from_flux=f(share(i_, s_, i_, None)), eta_last=f(1 - orbit(last, s_)[1]),
                     extra_if_torque=f(going_on), torque_profile_equals_whole_disk=f(abs(flux(2 * i_, i_, s_, going_on) / flux(2 * i_, last, s_) - 1)),
                     peak=f(r_t), temperature_at_peak_whole_over_truncated=f((flux(r_t, last, s_) / f_t) ** mp.mpf(0.25)), temperature_far=f((flux(10 * i_, last, s_) / flux(10 * i_, i_, s_)) ** mp.mpf(0.25))))
out['truncated'] = rows
# The torque term against Agol & Krolik 2000, equation 8.
gaps = []
for s_ in (0, 0.5, 0.9, 0.998):
    s_ = mp.mpf(s_)
    last = isco(s_)
    C = lambda r_: 1 - 3 / r_ + 2 * s_ / r_ ** mp.mpf(1.5)
    for k in (1.1, 2, 10):
        r_ = last * mp.mpf(k)
        gaps.append(abs((flux(r_, last, s_, mp.mpf('0.1')) - flux(r_, last, s_)) / (3 / (8 * mp.pi * r_**3) * last ** mp.mpf(1.5) * mp.sqrt(C(last)) * mp.mpf('0.1') / (C(r_) * mp.sqrt(r_))) - 1))
out['torque_term_against_agol_krolik'] = f(max(gaps))
# Inside the last stable orbit the same formula gives a negative flux: refused.
out['too_near'] = [dict(spin=s_, inner=k * f(isco(s_)), flux_just_outside=f(flux(isco(s_) * mp.mpf(k) * mp.mpf('1.01'), isco(s_) * mp.mpf(k), mp.mpf(s_)))) for s_ in (0, 0.9) for k in (0.9, 0.99)]
Path(__file__).with_name('results').joinpath('checks.json').write_text(json.dumps(out, indent=1))
print(json.dumps(out, indent=1))
