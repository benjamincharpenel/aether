"""Tables and half-resolution tracing: what interpolation costs. Also the steps of the present shader.

Writes results/tables.json.
"""
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

from candidates import binet_rhs, operations
from trace import camera, rk4, run_mino

W, H = 320, 200
TAN = np.tan(np.radians(20))
PIXEL = np.radians(40) / 1080  # one pixel of a 1080-line picture, radians on the sky


def screen(w, h, a, inc, r_obs):
    x, y = np.meshgrid(((np.arange(w) + 0.5) / w * 2 - 1) * TAN * W / H, ((np.arange(h) + 0.5) / h * 2 - 1) * TAN)
    f = 1 / np.sqrt(1 + x * x + y * y)
    th = np.radians(inc)
    q = run_mino(camera(r_obs, th, a, (x * f).ravel(), (y * f).ravel(), f.ravel()), r_obs, th, a, 0.05, 700)
    e = q['exit'].reshape(3, h, w)
    return np.where(q['status'].reshape(h, w) == 0, e, np.nan)


def upsample(e, k):
    """Bilinear from a grid k times coarser, cell centres."""
    h, w = e.shape[1:]
    gy, gx = (np.arange(h * k) + 0.5) / k - 0.5, (np.arange(w * k) + 0.5) / k - 0.5
    y0, x0 = np.clip(np.floor(gy).astype(int), 0, h - 2), np.clip(np.floor(gx).astype(int), 0, w - 2)
    fy, fx = (gy - y0)[:, None], (gx - x0)[None]
    v = (e[:, y0][:, :, x0] * (1 - fy) + e[:, y0 + 1][:, :, x0] * fy) * (1 - fx) + (e[:, y0][:, :, x0 + 1] * (1 - fy) + e[:, y0 + 1][:, :, x0 + 1] * fy) * fx
    return v / np.linalg.norm(v, axis=0)


def one(job):
    a, inc, r_obs = job
    full = screen(W, H, a, inc, r_obs)
    rows = []
    for k in (2, 4, 8):
        gap = np.linalg.norm(upsample(screen(W // k, H // k, a, inc, r_obs), k) - full, axis=0)
        sky = np.isfinite(full[0])
        lost = sky & ~np.isfinite(gap)
        g = gap[np.isfinite(gap)]
        rows.append(dict(coarser=k, median_px=float(np.median(g) / PIXEL), p95_px=float(np.percentile(g, 95) / PIXEL),
                         over_one_pixel=float(((g > PIXEL).sum() + lost.sum()) / sky.sum())))
    return dict(a=a, inclination=inc, r_obs=r_obs, rows=rows)


def present_steps(r_obs=23.0, h=0.11, bound=20.0, limit=150):
    """Steps per pixel of the present shader (lengths in r_s), with its bounding sphere, disk ignored."""
    x, y = np.meshgrid(((np.arange(96) + 0.5) / 48 - 1) * TAN * 1.6, ((np.arange(60) + 0.5) / 30 - 1) * TAN)
    f = (1 / np.sqrt(1 + x * x + y * y)).ravel()
    s = np.hypot(x, y).ravel() * f
    b = r_obs * s / np.sqrt(1 - 1 / r_obs)
    steps = np.zeros(b.size, int)
    inside = b < bound / np.sqrt(1 - 1 / bound)
    speed = np.sqrt(1 + b * b / bound**3)
    sin = np.minimum(b / (bound * speed), 1)
    o = np.zeros(b.size)
    y6 = np.stack([-bound * np.sqrt(1 - sin**2), bound * sin, o, speed, o, o])
    idx = np.flatnonzero(inside)
    q = y6[:, idx]
    for i in range(limit):
        if idx.size == 0:
            break
        r = np.hypot(q[0], q[1])
        going_in = q[0] * q[3] + q[1] * q[4] < 0
        keep = ~((r < 1.5) & going_in) & ~((r > bound) & ~going_in) & (r > 1)
        q, idx, r = q[:, keep], idx[keep], r[keep]
        k = -1.5 * b[idx] ** 2
        q = rk4(lambda s: binet_rhs(s, k), q, h * r)
        steps[idx] = i + 1
    return steps


if __name__ == '__main__':
    np.seterr(all='ignore')
    with ProcessPoolExecutor(4) as pool:
        half = list(pool.map(one, [(0.9, 60, 46.0), (0.9, 82, 16.0), (0.998, 85, 46.0), (0.0, 60, 46.0)]))
    ops = operations()
    cost = lambda n: sum(ops[n][k] for k in ('add', 'mul', 'div', 'sqrt', 'trig'))
    old = present_steps()
    x, y = np.meshgrid(((np.arange(96) + 0.5) / 48 - 1) * TAN * 1.6, ((np.arange(60) + 0.5) / 30 - 1) * TAN)
    f = 1 / np.sqrt(1 + x * x + y * y)
    new = {}
    for h in (0.2, 0.1, 0.05):
        q = run_mino(camera(46.0, np.radians(82), 0.9, (x * f).ravel(), (y * f).ravel(), f.ravel()), 46.0, np.radians(82), 0.9, h, 256)
        new[str(h)] = dict(mean=float(q['steps'].mean()), max=int(q['steps'].max()))
    update = lambda n: 2 * 4 * ops[n]['state'] + 4 * ops[n]['state']  # additions and products of RK4 itself
    out = dict(half_resolution=half,
               present=dict(mean=float(old.mean()), max=int(old.max()), jumped=float((old == 0).mean()), operations_per_step=4 * cost('binet (production)') + update('binet (production)')),
               mino=dict(steps=new, operations_per_step=4 * cost('mino, pole-free') + update('mino, pole-free')),
               schild=dict(operations_per_step=4 * cost('hamilton Kerr-Schild') + update('hamilton Kerr-Schild')),
               memory_MB=dict(sky_map_5D=16 * 32 * 32 * 128 * 128 * 8 / 1e6, constants_3D=32 * 256 * 256 * 8 / 1e6, per_view_half_1080p=960 * 540 * 8 / 1e6))
    Path('results/tables.json').write_text(json.dumps(out, indent=1))
    print(json.dumps(out))
