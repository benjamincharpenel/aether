"""Formal check of the pole-free form (needs sympy): the two identities it rests on."""
import sympy as sp

w, a, lam, eta = sp.symbols('w a lambda eta', real=True)
r = 1 / w
R = (r**2 + a**2 - a * lam) ** 2 - (r**2 - 2 * r + a**2) * ((lam - a) ** 2 + eta)
W = 1 + (a**2 - lam**2 - eta) * w**2 + 2 * ((lam - a) ** 2 + eta) * w**3 - a**2 * eta * w**4
print('W(w) = w^4 R(1/w):', sp.simplify(sp.expand(w**4 * R - W)) == 0)

# A point on the unit sphere: n'' from theta'' = Theta'/2 and psi' = lambda / sin^2, against the polynomial form.
t = sp.symbols('tau')
th, ps = sp.Function('theta')(t), sp.Function('psi')(t)
n = sp.Matrix([sp.sin(th) * sp.cos(ps), sp.sin(th) * sp.sin(ps), sp.cos(th)])
x = sp.symbols('x')
Theta = eta + a**2 * sp.cos(x) ** 2 - lam**2 * sp.cos(x) ** 2 / sp.sin(x) ** 2
dps = lam / sp.sin(th) ** 2
second = {sp.diff(th, t, 2): (sp.diff(Theta, x) / 2).subs(x, th), sp.diff(ps, t, 2): sp.diff(dps, t)}
acc = sp.diff(n, t, 2).subs(second).subs(sp.diff(ps, t), dps)
v = sp.symbols('v')
acc = acc.subs(sp.diff(th, t), v).subs(v**2, Theta.subs(x, th))
want = a**2 * sp.cos(th) * sp.Matrix([0, 0, 1]) - (eta + lam**2 + 2 * a**2 * sp.cos(th) ** 2) * n
gap = (acc - want).applyfunc(lambda e: sp.simplify(sp.expand(e).subs(v**2, Theta.subs(x, th))))
print("n'' = a^2 u z - (eta + lambda^2 + 2 a^2 u^2) n:", all(sp.simplify(g) == 0 for g in gap))
drag = a * (r**2 + a**2 - a * lam) / (r**2 - 2 * r + a**2) - a
print("chi' = a w (2 - a lambda w) / (1 - 2 w + a^2 w^2):", sp.simplify(drag - a * w * (2 - a * lam * w) / (1 - 2 * w + a**2 * w**2)) == 0)
