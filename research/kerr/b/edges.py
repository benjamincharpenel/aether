"""Edge of the shadow with 240 digits, by a road that shares nothing with shadow.ts.

shadow.ts asks of each ray whether it falls, and halves an interval. Here no ray is judged: the edge IS the
light of the spherical orbits (Perlick & Tsupko 2022, equation 58). For a half-plane of the principal frame
the radius of the orbit is found once, since it does not depend on how far the observer is; its constants
are then carried to the observer with the metric itself. Without rotation, lambda^2 + eta = 27.

Writes results/edges.json, and a part of it to tests/unit/fixtures/kerr-edges.json.
"""
import json
from pathlib import Path

import mpmath as mp

# The metric cancels by twice the smallest height, 1e-80.
mp.mp.dps = 240
here = Path(__file__).parent
SPINS = [0, 0.5, -0.5, 0.9, -0.9, 0.998, -0.998]
THETAS = [0, 0.6, 1.2, 'plane']
ANGLES = [0, 0.9, 2.4, 'pi']
HEIGHTS = [1e-1, 1e-3, 1e-6, 1e-8, 1e-10, 1e-12, 1e-13, 1e-14, 1e-15, 1e-20, 1e-40, 1.1e-80]
RADII = [2.5, 3, 4, 6, 16, 46, 120]


def constants(a, r):
    return (-(r * r * (r - 3) + a * a * (r + 1)) / (a * (r - 1)), r**3 * (4 * a * a - r * (r - 3) ** 2) / (a * a * (r - 1) ** 2))


def orbit(a, s2, angle):
    """lambda, Carter's K and radius of the orbit for the edge, in the half-plane `angle` of the principal frame."""
    c2 = 1 - s2
    if a == 0:
        # p_phi / sin(theta) = -sqrt(27) cos(angle)
        return -mp.sqrt(27 * s2) * mp.cos(angle), mp.mpf(27), mp.mpf(3)
    theta_part = lambda r: (lambda l, e: e + c2 * (a * a - l * l / s2))(*constants(a, r)) 
    lo, hi = sorted(2 * (1 + mp.cos(mp.mpf(2) / 3 * mp.acos(x))) for x in (-a, a))
    if s2 == 0:
        # Only light without angular momentum reaches the axis.
        for _ in range(850):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if mid * mid * (mid - 3) + a * a * (mid + 1) < 0 else (lo, mid)
        return mp.mpf(0), a * a + constants(a, lo)[1], lo
    # Radii reached by light that also crosses this latitude: theta_part >= 0, zero at both ends.
    middle = max((lo + (hi - lo) * k / 400 for k in range(1, 400)), key=theta_part)

    def zero(out, inn):
        for _ in range(400):
            mid = (out + inn) / 2
            out, inn = (mid, inn) if theta_part(mid) < 0 else (out, mid)
        return inn

    ends = [lo, hi] if c2 == 0 else [zero(lo, middle), zero(hi, middle)]

    def cosine(r):
        l, e = constants(a, r)
        across = -(l - a * s2) / mp.sqrt(s2)
        return across / mp.sqrt(across**2 + max(theta_part(r), 0))

    x, y = ends
    if cosine(x) > cosine(y):
        x, y = y, x  # cosine grows from x to y
    target = mp.cos(angle)
    for _ in range(400):
        mid = (x + y) / 2
        x, y = (mid, y) if cosine(mid) < target else (x, mid)
    # At both ends of a half-turn the orbit is the end itself.
    r = x if target == -1 else y if target == 1 else (x + y) / 2
    l, e = constants(a, r)
    return l, (l - a) ** 2 + e, r


def edge(a, s2, above, r, frame, found):
    """Opening and window of sky, for light of energy one far away."""
    lam, K, at = found
    c2 = 1 - s2
    delta = above * (above + 2 * mp.sqrt(1 - a * a))
    sigma = r * r + a * a * c2
    through = r * r + a * a - a * lam
    radial = mp.sqrt(max(through**2 - delta * K, 0))
    # From outside the orbit the light comes from ahead, from inside it comes from behind.
    forward = radial * (1 if r > at else -1) / mp.sqrt(sigma * delta)
    if s2 == 0:
        energy, across = through / mp.sqrt(sigma * delta), mp.sqrt(K / sigma)
        return mp.atan2(across, forward), mp.atan2(across, -forward)
    big = (r * r + a * a) ** 2 - a * a * delta * s2
    omega = 2 * a * r / big
    turn = {'zamo': omega, 'static': mp.mpf(0), 'principal': a / (r * r + a * a)}[frame]
    g_tt, g_tp, g_pp = -(1 - 2 * r / sigma), -2 * a * r * s2 / sigma, big * s2 / sigma
    clock = 1 / mp.sqrt(-(g_tt + 2 * turn * g_tp + turn**2 * g_pp))
    energy = clock * (1 - turn * lam)
    # Everything that is not radial, from the energy itself: p is a null vector.
    across = mp.sqrt(max(energy**2 - forward**2, 0))
    return mp.atan2(across, forward), mp.atan2(across, -forward)


rows = []
for a_ in SPINS:
    a = mp.mpf(a_)
    plus = 1 + mp.sqrt(1 - a * a)
    for t_ in THETAS:
        s2 = mp.mpf(1) if t_ == 'plane' else mp.sin(mp.mpf(t_)) ** 2
        for g_ in ANGLES:
            found = orbit(a, s2, mp.pi if g_ == 'pi' else mp.mpf(g_))
            for kind, values in (('above', HEIGHTS), ('radius', [None] * len(HEIGHTS) + RADII)):
                for i, v in enumerate(values):
                    if kind == 'above':
                        given = float(plus) * v
                        above, r = mp.mpf(given), plus + mp.mpf(given)
                    else:
                        # The same places named by their radius, as a double: the height is what is left of it.
                        given = float(plus) * (1 + HEIGHTS[i]) if v is None else v
                        r = mp.mpf(given)
                        above = r - plus
                        if above <= 0:
                            continue
                    limit = 1 + mp.sqrt(1 - a * a * (1 - s2))
                    for frame in ('zamo', 'static', 'principal'):
                        if frame == 'static' and r < mp.mpf('1.0501') * limit:
                            continue
                        opening, sky = edge(a, s2, above, r, frame, found)
                        rows.append([a_, t_, g_, kind, given, frame, mp.nstr(opening, 18), mp.nstr(sky, 18)])
fields = ['spin', 'theta', 'angle', 'given', 'value', 'frame', 'opening', 'sky']
(here / 'results/edges.json').write_text(json.dumps({'fields': fields, 'rows': rows}))
kept = [r for i, r in enumerate(rows) if i % 5 == 0]
(here.parents[2] / 'tests/unit/fixtures/kerr-edges.json').write_text('{"made":"research/kerr/b/edges.py","fields":' + json.dumps(fields) + ',"rows":[\n' + ',\n'.join(json.dumps(r) for r in kept) + '\n]}\n')
print(len(rows), 'edges,', len(kept), 'kept for the tests')
