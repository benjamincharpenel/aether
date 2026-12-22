"""Compares the methods on 42 configurations (7 spins x 6 inclinations). Writes results/compare.json.

Rays: camera at 46 GM/c^2 (23 r_s, the opening view of AETHER), half of them within 8 GM/c^2 of the
centre, half within 24. Exit directions are compared on the sphere r = 1000 GM/c^2.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

from candidates import operations, run_bl
from elliptic import crossings
from kerr import INCLINATIONS, SPINS
from trace import camera, run_mino, run_schild

R_OBS, R_END, N = 46.0, 1000.0, int(sys.argv[1]) if len(sys.argv) > 1 else 240
STEPS = {'mino': (0.4, 0.2, 0.1, 0.05), 'hamilton': (0.1, 0.05, 0.025), 'geodesic': (0.1, 0.05, 0.025), 'schild': (0.2, 0.1, 0.05)}


def rays(seed):
    rng = np.random.default_rng(seed)
    span = np.where(np.arange(N) % 2, 8, 24) / R_OBS
    x, y = rng.uniform(-1, 1, (2, N)) * span
    f = 1 / np.sqrt(1 + x * x + y * y)
    return x * f, y * f, f


def errors(q, ref):
    ok = (q['status'] == 0) & (ref['status'] == 0)
    gap = np.linalg.norm(q['exit'][:, ok] - ref['exit'][:, ok], axis=0)
    dr = np.abs(q['r'][0] / ref['r'][0] - 1)
    dr2 = np.abs(q['r'][1] / ref['r'][1] - 1)
    near = ref['r'][0] < 60
    return dict(exit=gap.tolist(), first=dr[near & np.isfinite(dr)].tolist(), second=dr2[np.isfinite(dr2) & (ref['r'][1] < 60)].tolist(),
                wrong=int((q['status'] != ref['status']).sum()), steps=q['steps'].tolist() if 'steps' in q else [])


def one(job):
    a, inc = job
    th = np.radians(max(inc, 1e-3))
    p = camera(R_OBS, th, a, *rays(int(1000 * abs(a)) + inc))
    ref = run_mino(p, R_OBS, th, a, 0.005, 40000, r_end=R_END)
    out = {'reference': {'captured': int((ref['status'] == 1).sum())}}
    ks = run_schild(p, R_OBS, th, a, 0.004, 40000, R_END)
    out['mino vs schild'] = {**errors(ks, ref), 'drift': float(ks['drift'].max())}
    if a:
        r, _ = crossings(p['lam'], p['eta'], a, R_OBS, th, np.sign(p['p_th']))
        both = np.isfinite(r) & np.isfinite(ref['r'])
        out['mino vs elliptic'] = dict(first=(np.abs(r / ref['r'] - 1)[both]).tolist(), wrong=int((np.isfinite(r) != np.isfinite(ref['r'])).any(0).sum()))
        r, _ = crossings(p['lam'], p['eta'], a, R_OBS, th, np.sign(p['p_th']), dtype=np.float32)
        near = np.isfinite(r) & (ref['r'] < 60)
        out['elliptic f32'] = dict(first=(np.abs(r / ref['r'] - 1)[0][near[0]]).tolist(), second=(np.abs(r / ref['r'] - 1)[1][near[1]]).tolist(),
                                   wrong=int((np.isfinite(r) != np.isfinite(ref['r'])).any(0).sum()))
    f32 = np.float32
    for h in STEPS['mino']:
        out[f'mino f32 h={h}'] = errors(run_mino(p, R_OBS, th, a, h, 400, r_end=R_END, precise=False, dtype=f32), ref)
    out['mino f64 h=0.1'] = errors(run_mino(p, R_OBS, th, a, 0.1, 400, r_end=R_END, precise=False), ref)
    for kind in ('hamilton', 'geodesic'):
        for h in STEPS[kind]:
            out[f'{kind} f32 h={h}'] = errors(run_bl(kind, p, R_OBS, th, a, h, 1000, R_END, dtype=f32), ref)
    for h in STEPS['schild']:
        out[f'schild f32 h={h}'] = errors(run_schild(p, R_OBS, th, a, h, 1000, R_END, dtype=f32), ref)
    return job, out


def summary(rows):
    names = list(dict.fromkeys(k for _, r in rows for k in r if k != 'reference'))
    table = {}
    for name in names:
        parts = [r[name] for _, r in rows if name in r]
        line = {'wrong': sum(p.get('wrong', 0) for p in parts)}
        for key in ('exit', 'first', 'second', 'steps'):
            v = np.array([x for p in parts for x in p.get(key, [])])
            if v.size:
                line[key] = [float(np.percentile(v, q)) for q in (50, 95, 99, 100)]
        table[name] = line
    return table


if __name__ == '__main__':
    np.seterr(all='ignore')
    with ProcessPoolExecutor(4) as pool:
        rows = list(pool.map(one, [(a, i) for a in SPINS for i in INCLINATIONS]))
    table = summary(rows)
    by_spin = {str(a): summary([r for r in rows if r[0][0] == a]) for a in SPINS}
    total = N * len(rows)
    Path('results/compare.json').write_text(json.dumps(dict(rays=total, table=table, by_spin=by_spin, operations=operations()), indent=1))
    print('rayons', total, 'capturés', sum(r['reference']['captured'] for _, r in rows))
    for name, line in table.items():
        print(f'{name:22s} erreurs de classement {line["wrong"]:4d} ', *(f'{k} ' + ' '.join(f'{x:.1e}' for x in line[k]) for k in ('exit', 'first', 'second', 'steps') if k in line))
