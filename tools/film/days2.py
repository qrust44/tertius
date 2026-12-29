"""Days 8 to 15."""
from sets import *
from shots import shot
from days1 import P_, third, lot, cafe, clock, set_clock, dying, market, workshop, stall
import days1
def cherry_wind(t, k=1.): return k * (.6 * math.sin(t * 2.1) + .3 * math.sin(t * 5.3) + .4)

# ---- day 8
@shot(8)
def abel_alone():
    """The baker's stall. Abel lifts his hand. Everybody turns away."""
    market(); a = P_('abel', 'jacket', .30, mood='away'); O = [(P_('woman', 'coat', .10, wide=.86), -1.0, 1.9, -pi / 2), (P_('man', 'coat', .06), .2, 2.0, -2.0), (P_('nora', 'coat', .12, wide=.86), 1.2, 1.8, pi)]; look((-.6, -4.6, 1.5), (-.6, 2.2, 1.4), 30)
    def up(t):
        u = span(t, 0, 2.6); h = ease(span(t, 2.6, 3.2)) - ease(span(t, 5.8, 6.8)); a.walk(-4.6 + u * 1.7, 1.2, pi / 2, t * 1.8) if u < 1 else a.pose(-2.9, 1.2, pi / 2, rh=mix((.27, .06, .85), (.44 + .03 * math.sin(t * 9), .16, 1.66), h), re=mix((.45, -.8, -.4), (.9, -.35, -.9), h), nod=.4 * ease(span(t, 6, 7)))
        for i, (o, x, y, w) in enumerate(O): q = ease(span(t, 3.2 + i * .5, 4.0 + i * .5)); o.pose(x, y, mix(w, (.6, .4, .2)[i], q), look=0, lean=.03)
    return up
@shot(8)
def abel_greeted():
    market(); a = P_('abel', 'jacket', .30, mood='smile'); b = P_('dario', 'jacket', .08, mood='smile'); o = P_('woman', 'coat', .10, mood='smile', wide=.86); look((-.6, -4.6, 1.5), (-.8, 2.2, 1.4), 30)
    def up(t):
        u = span(t, 0, 2.6); h = ease(span(t, 2.8, 3.5)); a.walk(-4.6 + u * 1.9, 1.2, pi / 2, t * 1.8) if u < 1 else a.pose(-2.7, 1.2, pi / 2, rh=mix((.27, .06, .85), (.04, .50, 1.12 + .05 * math.sin(t * 9) * (3.6 < t < 5.6)), h)); b.pose(-1.65, 1.2, -pi / 2, rh=mix((.27, .06, .85), (.04, .48, 1.12 + .05 * math.sin(t * 9) * (3.6 < t < 5.6)), h)); o.pose(-.2, 1.9, -pi / 2, rh=mix((.27, .06, .85), (.44 + .05 * math.sin(t * 9), .16, 1.66), h), re=mix((.45, -.8, -.4), (.9, -.35, -.9), h))
    return up
@shot(9)
def clockback():
    """A clock on a post says three. He climbs up and turns it back to two."""
    third_street(lit=(1, 2), left=True); rod((-2.1, .55, 0), (-2.1, .55, 3.0), .06, .05); lamp(-2.1, -2.2, 3.6, 60, .2); g = clock(-2.1, .40, 3.35, .46, (3, 0)); lad = ladder(3.0); lad.location = (-1.75, -.62, 0); lad.rotation_euler = (-.22, 0, 0); p = third(); look((-3.9, -3.6, 2.2), (-2.0, .6, 3.0), 38)
    def up(t):
        u = ease(span(t, 2.4, 6.6)); a = (1 - u) * 2 * pi; set_clock(2 + (1 - u), 0); days1.CLOCK[1].rotation_euler = (0, a, 0); days1.CLOCK[0].rotation_euler = (0, (2 + (1 - u)) * pi / 6, 0)
        hx, hz = .36 * math.sin(a), .36 * math.cos(a); dx = -2.1 + hx + 1.55; q = .0 if t < 1.6 else 1; w = ease(span(t, 1.6, 2.4)) * (1 - ease(span(t, 6.8, 7.8))); p.climb(lad, 5, a=.22, left=None, right=1.15, lh=mix((-.25, .35, 1.1), (-2.1 + hx + 1.75, .60, 3.35 + hz - 1.77), w), look=-.25 * w, nod=-.1)
    return up
@shot(10)
def twice():
    """The same minute twice. The first time he waits under your lamp. The light drops, and the second time nobody is there."""
    s = third_street(lit=(1,), cafe=False); L = s['lamps'][1]; p = third(); look((1.2, -6.0, 1.5), (1.0, 2, 2.0), 28)
    def up(t): k = 1 if t < 4.6 or t > 5.6 else 0; L.power(k); p.hide(t > 5.0); p.pose(1.05, 1.0, 0, nod=-.35 if 1.6 < t < 4.2 else .1, lh=(-.10, .20, 1.05), rh=(.10, .22, 1.02)) if t <= 5 else None
    return up
@shot(8)
def twocourts():
    """Two courts in one street, two judges at two lit windows, one man between them with two papers that say the opposite."""
    ground(-20, 20); facade(-9, -.2, 3.2, 2, 5, shop=1, lit=.1, c=.15); facade(.2, 9, 3.2, 2, 6, shop=1, lit=.1, c=.12); shopwin(-8.65, -.55, 3.2, 'LIBRA', light=90, signc=.9); shopwin(.55, 8.65, 3.2, 'CANDOR', light=90, signc=BROWN, emit=2.5); D = []
    for x in (-3.0, 3.0): box(x, 4.3, .12, 1.5, .6, .8, WOOD(.12)); D.append((P_('man' if x < 0 else 'landlord', 'long', .03, wide=1.1), x))
    lamp(0, -5, 3.4, 170, .5); p = P_('theo', 'jacket', .14, mood='nervous'); a, b = [group([box(0, 0, 0, .24, .004, .32, .9), text(w, 0, -.006, .17, .15, mat(c))]) for w, c in (('YES', .02), ('NO', RED))]; p.hold(a, 'l', (0, .03, -.05), (0, 0, pi)); p.hold(b, 'r', (0, .03, -.05), (0, 0, pi)); look((0, -4.8, 1.55), (0, 3, 1.6), 25)
    def up(t):
        for i, (q, x) in enumerate(D): q.pose(x, 4.9, pi, z=.12, rh=(.2, .45, 1.32 + .12 * abs(math.sin((t + i) * 3))))
        u = ease(span(t, 1.0, 2.2)); p.pose(0, .2, pi, lh=mix((-.27, .06, .85), (-.32, .34, 1.32), u), rh=mix((.27, .06, .85), (.32, .34, 1.32), u), look=.8 * math.sin(max(0, t - 2.4) * 1.5), le=(-.8, -.2, -.6), re=(.8, -.2, -.6))
    return up

# ---- day 9
def court(win, lose):
    ground(-20, 20); facade(-9, -.2, 3.2, 2, 5, shop=1, lit=.1, c=.15); facade(.2, 9, 3.2, 2, 6, shop=1, lit=.1, c=.12); L = win == 'LIBRA'; shopwin(-8.65, -.55, 3.2, 'LIBRA', light=100 if L else 0, signc=.9, emit=1.2 if L else .03); shopwin(.55, 8.65, 3.2, 'CANDOR', light=0 if L else 100, signc=BROWN, emit=.05 if L else 2.5); sgn = -1 if L else 1; P = [P_(w, 'coat', c, wide=q) for w, c, q in (('man', .08, 1), ('woman', .3, .86), ('theo', .14, 1), ('nora', .2, .86), ('landlord', .1, 1.1))]; look((sgn * 1.2, -5.0, 1.55), (sgn * 1.2, 3, 1.65), 25); return lambda t: [p.pose(sgn * (2.2 + i * .85) - 0, 1.6 - .05 * (i % 2), -sgn * pi / 2 * 1.0 if i else 0, look=.3 * math.sin(t + i)) for i, p in enumerate(P)]
@shot(6)
def court_libra(): return court('LIBRA', 'CANDOR')
@shot(6)
def court_candor(): return court('CANDOR', 'LIBRA')
@shot(8)
def lampout9():
    def ex(L):
        a, b = P_('man', 'coat', .08), P_('woman', 'coat', .3, wide=.86)
        def f(t): a.walk(1 + t * 2.0, 1.7, pi / 2, t * 2.8, stride=.42); b.walk(15 - t * 1.9, -9.0, -pi / 2, t * 2.8, stride=.42)
        return f
    return dying(6, ex)
@shot(7)
def stairs_empty():
    """The stairs in the morning. His cup is still there, he is not."""
    s = stairs(40, light=26); y, z = s['step'](3); rod((-.35, y, z), (-.35, y, z + .09), .04, .85, .045, 14); cam = dolly((.25, -2.6, 1.55), (.30, -1.0, 1.75), (-.05, 1.6, 1.25), (-.1, 1.6, 1.25), 7, 30); return cam
def dog(c=.20):
    """A big shaggy mongrel, looking along +y: one smooth body, four legs that swing and a tail."""
    from skimage.measure import marching_cubes
    def cap(p, a, b, r1, r2): a, b = np.array(a, float), np.array(b, float); u = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); return np.linalg.norm(p - a - u[..., None] * (b - a), axis=-1) - (r1 + (r2 - r1) * u)
    def skin(parts, k, lo, hi, s=.014):
        n = [int((b - a) / s) for a, b in zip(lo, hi)]; g = np.stack(np.meshgrid(*[a + s * np.arange(q) for a, q in zip(lo, n)], indexing='ij'), -1); d = 9.
        for q in parts: e = cap(g, *q); h = np.clip(.5 + .5 * (d - e) / k, 0, 1); d = d * (1 - h) + e * h - k * h * (1 - h)
        d = d + .004 * np.sin(g[..., 0] * 90 + 5 * np.sin(g[..., 2] * 40)) * np.sin(g[..., 1] * 70 + 4 * np.sin(g[..., 0] * 50)); v, f, _, _ = marching_cubes(d, 0, spacing=(s,) * 3); return mesh('dog', v + np.array(lo), f, None, mat(c, .85))
    S = lambda *q: [((x * a[0], *a[1:]), (x * b[0], *b[1:]), r1, r2) for a, b, r1, r2 in q for x in (-1, 1)]
    body = skin([((0, .22, .50), (0, -.02, .49), .150, .135), ((0, -.02, .49), (0, -.26, .52), .125, .120), ((0, .24, .54), (0, .40, .70), .105, .080), ((0, .40, .73), (0, .47, .72), .085, .075), ((0, .50, .70), (0, .63, .675), .050, .036), *S(((.075, .20, .46), (.08, .22, .34), .075, .05), ((.075, -.27, .48), (.085, -.27, .36), .090, .06), ((.060, .385, .775), (.095, .36, .71), .030, .022))], .045, (-.24, -.46, .22), (.24, .74, .90))
    b = [body, ball(0, .665, .685, .017, .01), *[ball(q * .037, .515, .748, .011, .01) for q in (-1, 1)]]
    def leg(q, y): o = skin([((0, 0, .02), (0, .015 if y > 0 else -.045, -.17), .052, .030), ((0, .015 if y > 0 else -.045, -.17), (0, 0, -.32), .027, .022), ((0, 0, -.33), (0, .045, -.335), .030, .026)], .03, (-.09, -.14, -.40), (.09, .14, .10)); return group([o], q * .08, y, .37)
    legs = [leg(q, y) for q in (-1, 1) for y in (-.26, .22)]
    tail = group([skin([((0, 0, 0), (0, -.14, -.02), .036, .034), ((0, -.14, -.02), (0, -.29, .08), .036, .015)], .03, (-.08, -.36, -.10), (.08, .08, .16))], 0, -.35, .57); g = group([*b, *legs, tail]); return g, legs, tail
def riverbank():
    river_things(); box(0, 2, -.1, 60, 4.4, .1, mat(.10, .9, noise=.3, scale=3)); box(0, 16, -.35, 80, 24, .1, mat(.02, .04, wet=False)); [box(x, 4.1, 0, .05, .05, .9, .05) for x in range(-14, 15, 2)]; rod((-15, 4.1, .88), (15, 4.1, .88), .02, .05); skyline(34, 13, -60, 60); Lamp(-3.4, 3.2, watts=520); Lamp(6.5, 3.2, watts=520); m = mat(.03, .9); box(9.5, 6, 0, 3, 2, 2.4, m)
@shot(10)
def leash():
    """Two go along the river to the right. One comes back to the left, with a leash."""
    riverbank(); p = P_('abel', 'jacket', .30); d, legs, tail = dog(); L1 = rod((0, 0, 0), (0, 0, 1), .009, mat(RED, .4)); L2 = tube([(0, 0, .0), (.02, .02, -.18), (.03, .0, -.42), (-.02, .02, -.55), (-.04, 0, -.30), (0, 0, -.02)], .010, mat(RED, .4)); p.hold(L2, 'r'); look((0, -4.8, 1.3), (0, 3, 1.35), 30)
    def up(t):
        out = t < 5; L2.hide_render = out; L1.hide_render = d.hide_render = not out; [setattr(c, 'hide_render', not out) for c in d.children_recursive]
        if out:
            x = -4.6 + t * 1.9; p.walk(x, 2.0, pi / 2, t * 2.0, rh=(.24, .30, 1.0)); d.location = (x + 1.35, 1.75, 0); d.rotation_euler = (0, 0, -pi / 2); [setattr(l, 'rotation_euler', (.55 * math.sin(t * 13 + i * pi / 2 * 1.5), 0, 0)) for i, l in enumerate(legs)]; tail.rotation_euler = (0, 0, .5 * math.sin(t * 16)); a, b = Vector((x + .36, 1.76, 1.0)), Vector((x + 1.66, 1.75, .62)); L1.location = (a + b) / 2; L1.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); L1.scale = (1, 1, (b - a).length)
        else: p.walk(4.4 - (t - 5) * 1.0, 2.0, -pi / 2, t * 1.4, nod=.45, stride=.28)
    return up

# ---- day 10
@shot(7)
def otis_came():
    """Otis stands at the gate of the yard. The big dog lies still."""
    riverbank(); p = P_('otis', 'jacket', .22); d, legs, tail = dog(.05); d.scale = (1.12,) * 3; a = P_('abel', 'jacket', .3); look((-.6, -4.4, 1.4), (-.4, 3, 1.25), 32)
    def up(t): u = span(t, 0, 3.4); d.location = (.9, 1.9, 0); d.rotation_euler = (0, 0, pi / 2 - .3); tail.rotation_euler = (0, 0, .1 * math.sin(t * 4)); a.pose(-1.7, 1.9, pi / 2, look=0, nod=.1); p.walk(5 - u * 3.1, 2.0, -pi / 2, t * 1.9) if u < 1 else p.pose(1.9, 2.0, -pi / 2, nod=.45 * ease(span(t, 3.8, 5)), lh=(-.12, .24, 1.02), rh=(.12, .24, 1.02))
    return up
@shot(6)
def otis_away():
    riverbank(); d, legs, tail = dog(.05); d.scale = (1.12,) * 3; d.location = (1.2, 2.2, 0); d.rotation_euler = (0, 0, pi / 2); tube([(-1.35, 1.75, .02), (-1.1, 2.0, .02), (-.75, 1.9, .02), (-.5, 2.1, .02), (-.2, 2.15, .02), (.05, 2.2, .05), (.22, 2.2, .14), (.36, 2.2, .29), (.47, 2.2, .47), (.54, 2.2, .66)], .013, mat(RED, .4)); a = P_('abel', 'jacket', .3, mood='angry'); look((-.6, -4.4, 1.4), (-.4, 3, 1.25), 32); return lambda t: (a.pose(-1.9, 1.6, pi / 2, look=.5 * math.sin(t * .9), nod=.1), setattr(tail, 'rotation_euler', (0, 0, .05 * math.sin(t * 3))))
def paperpile(x, y, n, seed=1): r = random.Random(seed); return [box(x + r.uniform(-.06, .06), y + r.uniform(-.05, .05), .025 + i * .028, .36, .27, .026, r.choice((.62, .75, .5)), rz=r.uniform(-.5, .5)) for i in range(n)]
@shot(8)
def papers3():
    """Newspapers in front of flat 3. The light over the door flickers. One more falls on the pile."""
    s = corridor(50); paperpile(-1.475, 1.62, 6); q = P_('guard', 'coat', .10); f = box(0, 0, 0, .36, .27, .03, .8); g = box(0, 0, 0, .27, .36, .03, .8); q.hold(g, 'r', (0, .10, .0)); cam = dolly((1.0, -2.6, 1.4), (-.4, -1.5, 1.1), (-.9, 2, 1.05), (-1.4, 2, .75), 8, 30)
    def up(t):
        k = 0 if (2.0 < t < 2.12 or 2.3 < t < 2.4 or 6.4 < t < 6.7) else 1; s['l'].data.energy = 50 * k + 1; u = min(1, max(0, t - 2.9) / .42); f.location = (mix(-1.36, -1.45, u), mix(1.22, 1.6, u), mix(1.02, .20, u * u)); f.rotation_euler = (0, .9 * u * (1 - u), .3 + .9 * (1 - u)); f.hide_render = t < 2.9; g.hide_render = t >= 2.9; toss = ease(span(t, 2.55, 2.9)); x = 1.9 - t if t < 2.6 else -.7 - (t - 2.6) * .9; q.walk(x, .75, -pi / 2, t * 1.7, rh=mix((.2, .42, 1.05), (.44, .30, 1.03), toss) if t < 2.9 else mix((.44, .30, 1.03), (.26, .05, .88), ease(span(t, 2.95, 3.5))) if t < 3.5 else None); cam(t)   # he drops it out of his hand as he passes
    return up
@shot(8)
def neglected():
    """Your office without him: dust, blunt pencils, a dead plant, a candle burnt down. A finger draws a line in the dust."""
    s = office(); s['candle'][0].data.energy = 0; r = random.Random(6); d = mat(.52, .95, noise=.25, scale=30); box(0, 1.5, .8, 2.0, .9, .004, d); rod((-.35, 1.30, .815), (-.18, 1.38, .815), .006, mat(RED), n=6); rod((-.12, 1.28, .815), (-.28, 1.22, .815), .006, .1, n=6); rod((.95, 1.6, .80), (.95, 1.6, .94), .07, .2, .09, 16); [tube([(.95, 1.6, .94), (.95 + .1 * math.cos(a), 1.6 + .08 * math.sin(a), 1.10), (.95 + .20 * math.cos(a), 1.6 + .16 * math.sin(a), .92 + .05 * (i % 2))], .008, .12) for i, a in enumerate(np.linspace(0, 6, 7))]; [box(.95 + r.uniform(-.25, .25), 1.42 + r.uniform(-.1, .2), .806, .05, .025, .002, .1, rz=r.random() * 3) for _ in range(8)]; [box(-1.6 + i * .3, 3.2 + r.uniform(-.4, .3), .003, .22, .30, .003, .6, rz=r.random() * 3) for i in range(6)]
    for x in (0,): box(-.45, 1.17, .806, .42, .02, .002, WOOD(.08))
    s['lamp'].data.energy = 40; return dolly((-.95, -.35, 1.32), (.35, .05, 1.25), (-.35, 1.6, .85), (.45, 1.6, .88), 8, 30)
def cell(light=60):
    room(3.4, 3, 2.6, .16, .10, dado=False, holes=[(-.5, .45, 0, 2.05)]); cell_things(); g, leaf = door(-.025, 3, m=mat(.10, .3, metal=1), knob=False); [box(-.025, 2.93, z, .9, .02, .06, .05) for z in (.4, 1.0, 1.7)]; box(-.025, 2.93, 1.45, .28, .03, .10, mat(.6, emit=.5)); box(-1.2, 1.9, .38, .8, 1.8, .06, .30); [box(-1.2, y, 0, .7, .05, .38, .05) for y in (1.2, 2.6)]; return bulb(.4, 1.5, 2.1, light, .5)
@shot(9)
def nohandle():
    """Dario and a door without a handle. He tries it with his palms, looks for the handle and sits down."""
    cell(); p = P_('dario', 'shirt', .30, mood='nervous'); look((1.05, -1.5, 1.5), (-.2, 2.6, 1.05), 25)
    def up(t):
        if t < 5.6: q = .05 * abs(math.sin(t * 7)) if t < 2.6 else 0; w = .22 * math.sin((t - 2.6) * 2.2) if t > 2.6 else 0; p.pose(-.05, 2.45, 0, lean=.10, lh=(-.18 + w, .44 - q, 1.45 - (.35 if t > 2.6 else 0)), rh=(.18 + w, .44 - q, 1.45 - (.35 if t > 2.6 else 0)), nod=.0 if t < 2.6 else .35)
        elif t < 7: u = span(t, 5.6, 7); p.walk(mix(-.05, -.75, u), mix(2.45, 1.8, u), -2.2, t * 1.6)
        else: p.sit(-.95, 1.8, pi / 2, .44, lean=.40, nod=.45, lh=(-.12, .42, .85), rh=(.12, .42, .85))
    return up

# ---- day 11
@shot(6)
def dario_locked():
    cell(34); p = P_('dario', 'shirt', .30, mood='away'); s = [box(1.6, 1.0 + i * .08, 1.3, .01, .015, .22, .8) for i in range(6)]; look((1.05, -1.5, 1.5), (-.3, 2.2, 1.0), 25); return lambda t: p.sit(-.95, 1.8, pi / 2, .44, lean=.42, nod=.5 + .03 * math.sin(t), lh=(-.12, .42, .85), rh=(.12, .42, .85))
@shot(6)
def dario_free():
    ground(-20, 20); facade(-8, 3, 3.2, 2, 61, lit=.1, c=.09); facade(3.2, 12, 3.2, 2, 62, lit=.2); g, leaf = door(.6, 3.0, w=1.1, m=mat(.06, .3), opened=0); lamp(.6, 2.2, 2.6, 70, .1); Lamp(5.2, .6); p = P_('dario', 'jacket', .10, mood='smile'); look((1.6, -5.0, 1.5), (1.8, 2.5, 1.5), 30); return lambda t: p.walk(.9 + t * .95, 1.6, pi / 2, t * 1.8, rh=(.30, .20, 1.75) if 1.2 < t < 2.6 else None, nod=-.12)
@shot(8)
def windy():
    """Wind in the avenue: the wires swing, papers fly, two lamps left."""
    r = random.Random(7); P = []
    def ex(L):
        for i in range(16): P.append((quad([(-.15, -.1, 0), (.15, -.1, .03), (.15, .1, 0), (-.15, .1, .04)], .75), r.uniform(-4, 18), r.uniform(-8, 1.6), r.uniform(.2, 3.4), r.uniform(4, 8)))
        a = P_('man', 'coat', .10); h = rod((0, 0, 0), (0, 0, .12), .15, .06)
        def f(t):
            for i, (o, x, y, z, v) in enumerate(P): o.location = (x - t * v + 14 * math.floor((t * v - x + 6) / 24 + 1 if t * v > x + 6 else 0) * 1.7, y + .6 * math.sin(t * 2 + i), max(.05, z + .7 * math.sin(t * 2.4 + i * 2))); o.rotation_euler = (t * 3 + i, t * 4 + i * 2, t)
            a.walk(2.4 + t * .55, -2.4, pi / 2, t * 1.4, lean=.34, lh=(-.16, .22, 1.35), rh=(.16, .26, 1.5), nod=.2); h.location = (4.2 - t * 1.6, -1.6 + .4 * math.sin(t * 3), .1 + .4 * abs(math.sin(t * 3))); h.rotation_euler = (t * 5, t * 3, 0)
        return f
    return dying(4, ex)
@shot(8)
def wetstep():
    """A wet print of somebody sitting on the third step, and wet footprints that go up to it and not down."""
    s = stairs(30, light=26); w = mat(.01, .02); y, z = s['step'](2); ball(-.30, y, z + .001, .22, w, (1.1, .55, .02)); [ball(-.30 + q * .09, s['step'](i)[0], s['step'](i)[1] + .002, .07, w, (.62, 1.5, .02)) for i, q in ((0, -1), (1, 1))]; [ball(-.25 + q * .10, -.35 - i * .42, .003, .07, w, (.62, 1.7, .02)) for i, q in enumerate((1, -1, 1, -1, 1))]; dr = ball(0, 0, 0, .012, .8); cam = dolly((.5, -2.6, 1.7), (.25, -1.05, 1.45), (-.1, 1, .8), (-.25, .6, .5), 8, 30)
    def up(t): q = (t % 1.6); dr.location = (-.30, y - .15, max(z - .19, z - 4.9 * q * q)); dr.hide_render = q > .4; cam(t)
    return up
@shot(9)
def branch():
    """The cherry tree, the wind, a branch, a window."""
    from sets import yard; g, tips = yard(); B = [rod((-.4, 3.7, 3.4), (.6, 5.0, 3.9), .10, .045, .06, 8), rod((.6, 5.0, 3.9), (1.4, 5.9, 4.35), .06, .045, .03, 8), rod((.6, 5.0, 3.9), (.9, 5.8, 4.7), .04, .045, .02, 8)] + [ball(1.3 + .12 * i, 5.7 + .05 * i, 4.4 + .15 * (i % 3), .11, .13, (1.5, 1.2, .5)) for i in range(4)]; br = group(B, 0, 0, 0); lamp(2.4, 1.0, 5.2, 260, .4); wl = quad([(1.45, 6.02, 4.15), (2.45, 6.02, 4.15), (2.45, 6.02, 5.70), (1.45, 6.02, 5.70)], mat(.8, .5, emit=1.4, name='wn')); [box(x, 5.98, 4.15, .05, .04, 1.55, .05) for x in (1.47, 1.95, 2.43)]; r = random.Random(3); sh = [(quad([(-.08, 0, 0), (.09, 0, .02), (.02, 0, .17)], mat(.9, .1)), r.uniform(1.5, 2.4), r.uniform(4.2, 5.6), r.uniform(-.8, .8), r.uniform(-2.4, -.8)) for _ in range(22)]; crack = [quad([(1.95, 5.97, 4.9), (1.95 + .5 * math.cos(a), 5.97, 4.9 + .62 * math.sin(a)), (1.95 + .4 * math.cos(a + .35), 5.97, 4.9 + .5 * math.sin(a + .35))], .01) for a in np.arange(0, 6.2, .8)]; p = P_('theo', 'shirt', .6, mood='nervous'); p.pose(1.95, 6.6, pi, z=3.25); p.hide(); look((-1.6, -4.4, 1.7), (.6, 5, 3.4), 30)
    def up(t):
        w = cherry_wind(t); g.rotation_euler = (0, .035 * w, 0); u = span(t, 4.0, 4.7) ** 2; br.rotation_euler = (0, .03 * w * (t < 4), 0); br.location = (.35 * u + .02 * w * (t < 4), .5 * u, .25 * u) if t < 4.7 else (.35, .5, .25 - .1 * span(t, 4.7, 5)); hit = t > 4.7; q = max(0, t - 4.7)
        for o, x, z, vx, vy in sh: k = min(q, 1.1); o.hide_render = not hit or z - 4.9 * k * k < .02; o.location = (x + vx * k, 5.9 + vy * k, z - 4.9 * k * k); o.rotation_euler = (q * 9, q * 5, x)
        [setattr(o, 'hide_render', not hit) for o in crack]; cam = bpy.context.scene.camera
    return up

# ---- day 12
@shot(7)
def stump():
    yard(True); r = random.Random(2); [ball(-.6 + r.gauss(0, .9), 3.7 + r.gauss(0, .5), .004, r.uniform(.04, .12), .75, (1, 1, .05)) for _ in range(60)]; [rod((-3.4 + i * .1, 4.4 + (i % 2) * .3, .16 + .28 * (i // 2)), (-1.7 + i * .1, 4.6 + (i % 2) * .3, .16 + .28 * (i // 2)), .15, mat(.08, .9), .13, 14) for i in range(4)]; lamp(1.6, 0, 5, 320, .5); p = P_('abel', 'jacket', .30, mood='away'); look((.6, -2.8, 1.5), (-.5, 5, 1.35), 28); return lambda t: p.pose(.6, 3.7, -pi / 2 - .3, nod=.45, lh=(-.10, .22, 1.02), rh=(.10, .22, 1.02))
@shot(7)
def tree_stands():
    g, tips = yard(); lamp(1.6, 0, 5, 320, .5); quad([(1.45, 6.0, 4.15), (2.45, 6.0, 4.15), (2.45, 6.0, 5.70), (1.45, 6.0, 5.70)], .55); [box(1.95, 5.96, 4.2 + i * .52, 1.2, .04, .3, .3, ry=.05 * (-1) ** i) for i in range(3)]; look((-1.6, -4.4, 1.7), (.6, 5, 3.0), 30); return lambda t: setattr(g, 'rotation_euler', (0, .02 * cherry_wind(t), 0))
@shot(8)
def vans3():
    """Three in the morning. Two vans without lights stop, eight men get out."""
    s = third_street(lit=(1,), cafe=False); A = car(-16, -2.2, 0, .10, False, van=True, stripe=RED, sign=tower_sign); B = car(-23, -2.2, 0, .10, False, van=True, stripe=RED, sign=tower_sign); G = [P_('guard', 'coat', .04, pin=RED) for _ in range(5)]; lamp(-2, -6, 5, 160, .5); look((1.4, -7.4, 2.0), (-.2, 1, 1.6), 27)
    def up(t):
        u = ease(span(t, 0, 3)); A.location.x = -16 + 14.6 * u; B.location.x = -23 + 15.2 * u
        for i, g in enumerate(G): h = span(t, 3.1 + i * .5, 6.5 + i * .5); g.hide(h <= 0); h > 0 and g.walk(-.7 + 7.5 * h, -.95 + 2.4 * max(0, h - .22) ** .6, pi / 2 - .3 * (1 - h), t * 2.4 + i, lean=.12, rh=(.24, .30, 1.05))
    return up
@shot(10)
def wrongdoor():
    """Three men on the landing, a paper with an address, a lamp in the hand. They break the door that says 3."""
    s = corridor(3); G = [P_('guard', 'coat', .05, pin=RED) for _ in range(3)]; tl = lamp(.4, .8, 1.3, 0, .04, 'SPOT', (-1.4, 2.1, 1.3), spot=.85); tl.data.energy = 260; lamp(.2, -1.6, 2.4, 9, .5); pap = box(0, 0, 0, .20, .004, .27, .9); G[1].hold(pap, 'l', (0, .03, -.06)); inn = lamp(-1.5, 3.5, 2.0, 0, .3); look((1.5, -2.6, 1.45), (-.6, 2, 1.15), 28)
    def up(t):
        k = span(t, 4.0, 4.3) if t < 4.6 else (1 - span(t, 4.6, 5.0) if t < 5.2 else span(t, 5.2, 5.45)); op = ease(span(t, 5.42, 5.7)); s['d3'].rotation_euler = (0, 0, 1.45 * op + (.03 if 4.3 < t < 4.4 else 0)); s['d3'].location.z = -.02 * op; inn.data.energy = 14 * op
        a, b, c = G; f = .30; a.pose(-1.45, 1.45, 0, lean=-.10 * k, rf=(.09, .07 + .62 * k, .07 + .75 * math.sin(k * pi / 2)), lh=(-.35, .10, 1.1), rh=(.35, .10, 1.1)) if t < 6.2 else a.walk(-1.45, 1.45 + (t - 6.2) * .8, 0, t * 1.7); b.pose(-.55, 1.15, -.5, lh=(-.12, .36, 1.32), rh=(.1, .3, 1.1), nod=.42 if t < 3 else .05); c.pose(.45, .95, -.75, rh=(.10, .44, 1.28), nod=.05); d = Vector((-1.45, 2.1, 1.25 + .25 * math.sin(t * 1.3))); tl.location = (.10, 1.12, 1.30); tl.rotation_euler = (d - tl.location).to_track_quat('-Z', 'Y').to_euler()
    return up
@shot(8)
def glimpse():
    """What they saw: a made bed, a table, one chair, boxes in a row, a map with circles. Nobody."""
    flat3(5); tl = lamp(0, -1.0, 1.5, 420, .05, 'SPOT', (0, 4, 1.5), spot=.55); lamp(0, -1, 2.3, 7, .5); table(1.4, 2.6, .9, .7); chair(1.4, 2.0); look((.3, -1.7, 1.5), (-.2, 4, 1.35), 26); P = [(-2.2, 3.4, .5), (-2.2, 3.4, .6), (-.4, 4.2, 1.6), (-.4, 4.2, 2.15), (.5, 4.2, 1.7), (1.4, 2.4, .8), (1.4, 2.2, .7)]
    def up(t): i = min(len(P) - 1.001, t / 8 * (len(P) - 1)); j = int(i); d = Vector(mix(P[j], P[j + 1], ease(i - j))); tl.rotation_euler = (d - tl.location).to_track_quat('-Z', 'Y').to_euler()
    return up

# ---- day 13
def ironhold(on=True, n=0):
    ground(-20, 20); facade(-7, 7, 3.2, 3, 81, shop=1, lit=.05 if not on else .5, c=.08); shopwin(-6.65, 6.65, 3.2, None, light=130 if on else 0); box(0, 2.95, 2.75, 13.2, .1, .55, mat(.03)); text('IRONHOLD', .3, 2.88, 3.02, .46, mat(RED if on else .05, emit=6 if on else 0)); tower_sign(-2.1, 2.88, 2.8, k=.44); facade(7.2, 16, 3.2, 2, 82, lit=.1); facade(-16, -7.2, 3.2, 2, 83, lit=.1); Lamp(-5.5, .6, watts=200); iron_things(on); box(0, 4.4, .12, 3.4, .6, .95, mat(.12, .3))
@shot(7)
def iron_dark():
    ironhold(False); g = P_('guard', 'coat', .06, pin=RED); [box(x, 3.02, .55, .07, .05, 2.2, .20) for x in (-3.6, -1.6, .4, 2.2, 4.2)]; [box(x, 2.99, 1.0 + z, .5, .01, .35, .8, ry=r) for x, z, r in ((-1.6, .3, .05), (.4, .5, -.04), (2.2, .25, .08))]; lamp(1, -3, 4, 120, .5); look((.6, -5.4, 1.5), (.2, 3, 1.8), 27); return lambda t: g.pose(1.2, 1.4, pi, look=.7 * math.sin(t * .8), lh=(-.27, .02, .85))
@shot(7)
def iron_lit():
    ironhold(True); P = [P_(w, 'coat', c, wide=q) for w, c, q in (('man', .1, 1), ('woman', .3, .86), ('nora', .15, .86), ('theo', .1, 1), ('landlord', .1, 1.1))]; g = P_('guard', 'coat', .05, pin=RED); look((.6, -5.4, 1.5), (.2, 3, 1.8), 27)
    def up(t): [p.walk(-3.6 + i * 1.05 + t * .10, 1.7, pi / 2, t * .5 + i * .3, stride=.12, nod=.12) for i, p in enumerate(P)]; g.pose(2.7, 1.7, -pi / 2, rh=(.05, .48, 1.15 + .02 * math.sin(t * 5)))
    return up
@shot(8)
def avenuedark():
    """Two lamps left of fourteen. People carry torches; you only see feet and wet stone."""
    def ex(L):
        A = [P_('man', 'coat', .08), P_('woman', 'coat', .3, wide=.86)]; T = [lamp(0, 0, 1, 160, .03, 'SPOT', (1, 0, 0), spot=.8) for _ in A]
        def f(t):
            for i, (a, l) in enumerate(zip(A, T)): x = (1.2 + t * .9, 12.5 - t * .9)[i]; w = (1, -1)[i]; y = (1.6, -9.0)[i]; a.walk(x, y, w * pi / 2, t * 1.7, rh=(.2, .36, 1.05)); l.location = (x + w * .5, y - .2, 1.05); l.rotation_euler = (Vector((x + w * 2.6, y, .0)) - l.location).to_track_quat('-Z', 'Y').to_euler()
        return f
    return dying(2, ex)
@shot(9)
def dangling():
    """The telephone box at night. The receiver hangs down and swings. Nobody is there."""
    ground(-20, 20, kerb=1.4); facade(-12, -4, 4.8, 3, 33, lit=.02); facade(-3.9, 4, 4.8, 3, 34, lit=0); facade(4.1, 12, 4.8, 3, 35, lit=0); l, cord = booth(0, 2.2, 75); h = handset(.05); c = cord((0, 0, 0), (0, 0, -.62), 0); g = group([h, c], .05, 2.48, 1.24); h.location = (0, 0, -.72); cam = dolly((-1.9, -3.4, 1.5), (-.6, -.9, 1.3), (0, 2.2, 1.4), (0, 2.4, 1.0), 9, 34); return lambda t: (setattr(g, 'rotation_euler', (.10 * math.sin(t * 3.4), .55 * math.exp(-t * .16) * math.sin(t * 3.4), 0)), setattr(l.data, 'energy', 75 * (0 if 5.2 < t < 5.35 or 5.6 < t < 5.7 else 1)), cam(t))
def vault(n=9):
    vault_things(); box(0, 2, -.1, 9, 9, .1, mat(.10, .25, noise=.3, scale=2)); g, D = drawers(-3.6, 4, 10, 14, .52, .30, blank=(7, 4)); box(0, 4.4, 3.1, 12, 1, 1, .05); [lamp(x, 1.8, 3.4, 45, .3) for x in (-2, 2)]; return g, D
@shot(9)
def nameless():
    """A thousand drawers, each with a name. Vera walks along them and stops at one without."""
    g, D = vault(); p = P_('vera', 'dress', .10, mood='calm', wide=.86); d = D[7, 4]; y0 = d.location.y; bx = box(.31, 3.6, 1.30, .40, .44, .20, mat(.06)); bx.hide_render = True; cam = dolly((-1.6, -2.6, 1.6), (.2, -.6, 1.55), (-1.0, 4, 1.4), (.25, 4, 1.42), 9, 28)
    def up(t):
        u = span(t, 0, 4.4); k = ease(span(t, 5.4, 6.8)); d.location.y = y0 - .42 * k; bx.hide_render = k < .05; bx.scale.y = max(.01, k); bx.location.y = 3.98 - .22 * k
        if u < 1: p.walk(-3.4 + u * 2.9, 3.1, pi / 2, t * 1.5, look=-.6, lh=(-.10, .48, 1.40))
        else: p.pose(-.45, 3.05, .95, rh=mix((.27, .06, .85), (.22, .54 - .30 * k, 1.42), ease(span(t, 4.6, 5.3))), nod=.1 + .3 * k)
        cam(t)
    return up

# ---- day 14
@shot(8)
def candor_shut():
    """They carry the drawers out of Candor. Papers all over the pavement."""
    ground(-20, 20); facade(-6, 6, 3.2, 3, 91, shop=1, lit=.05, c=.13); shopwin(-5.65, 5.65, 3.2, 'CANDOR', light=30, signc=BROWN, emit=.3); g, D = drawers(-3.4, 5.4, 7, 13, .52, .30); r = random.Random(4); [setattr(D[k], 'hide_render', True) or [setattr(c, 'hide_render', True) for c in D[k].children] for k in D if r.random() < .4]; car(4.8, -1.8, pi, .12, False, van=True); [quad([(x := r.uniform(-4, 4), y := r.uniform(.2, 2.8), .125 if y > 0 else .01), (x + .2, y + .05, .126), (x + .17, y + .3, .127), (x - .03, y + .26, .125)], .8) for _ in range(26)]; P = [P_('guard', 'shirt', .2), P_('man', 'shirt', .3), P_('woman', 'coat', .2, wide=.86)]; B = [box(0, 0, 0, .46, .5, .22, mat(.22, .4)) for _ in P]; [p.hold(b, 'm', (0, .20, -.05)) for p, b in zip(P, B)]; Lamp(-5, .6); look((-.4, -5.4, 1.6), (-.2, 3, 1.55), 27); return lambda t: [p.walk(-4.2 + i * 2.2 + t * .8, 1.5 - .3 * (i % 2), pi / 2, t * 1.6 + i * .4, lh=(-.24, .34, 1.05), rh=(.24, .34, 1.05), lean=-.06) for i, p in enumerate(P)]
@shot(7)
def candor_open():
    g, D = vault(); p = P_('vera', 'dress', .10, mood='calm', wide=.86); d = D[7, 4]; y0 = d.location.y; look((.9, -1.6, 1.6), (.0, 4, 1.4), 28); return lambda t: (setattr(d.location, 'y', y0 - .42 * (1 - ease(span(t, 1.6, 2.8)))), p.pose(-.45, 3.05, .95, rh=(.22, .30 + .26 * ease(span(t, 1.6, 2.8)), 1.42), nod=.2) if t < 3.4 else p.walk(-.45 + (t - 3.4) * .75, 3.0, pi / 2, t * 1.5))
@shot(10)
def lastlamp():
    """Everything in the street is dark but the lamp under your window, and your window."""
    s = third_street(lit=(1,), cafe=False, glow=.03); cam = dolly((-1.4, -4.6, 1.5), (-4.0, -12.0, 3.8), (1.4, 2, 2.2), (.2, 2, 2.8), 10, 30); return cam
@shot(9)
def stickers():
    """A man from the agency puts a small red tower on every door."""
    ground(-30, 30); [facade(-15 + i * 5.2, -10 + i * 5.2, 3.2, 2, 60 + i, lit=.2, c=.12 + .02 * (i % 2)) for i in range(6)]; T = [(-15 + i * 5.2 + 1.1, tower_sign(-15 + i * 5.2 + 1.1, 2.93, 1.35, k=.30)) for i in range(6)]; p = P_('guard', 'coat', .05, pin=RED); Lamp(-1.5, .6, watts=520); lamp(3, -5, 4, 150, .5); look((-1.0, -4.9, 1.5), (-1.0, 3, 1.5), 27); xs = [x for x, _ in T]
    def up(t):
        done = (xs[1], xs[2]) if t < 2.6 else (xs[1], xs[2], xs[3]); [[setattr(c, 'hide_render', x not in xs[:3] and not (x == xs[3] and t > 6.6)) for c in g.children_recursive] for x, g in T]; u = span(t, .4, 5.2); tx = xs[3]
        if u < 1: p.walk(mix(xs[2] + .3, tx, u), 2.0, pi / 2, t * 1.8)
        else: p.pose(tx, 2.25, 0, rh=(.02, .50 if t > 5.8 else .2, 1.50 if t > 5.8 else 1.1), lh=(-.05, .30, 1.1))
    return up
@shot(9)
def queue():
    """Your stairs in the morning. They stand one behind the other up to the door. Nobody sits there any more."""
    s = stairs(60, light=30, opened=.0); P = [('dario', 'jacket', .09, 1), ('iris', 'coat', .42, .86), ('theo', 'jacket', .13, 1), ('nora', 'coat', .15, .86), ('rufus', 'jacket', .2, 1.1), ('abel', 'jacket', .3, 1)]; P = [P_(w, c, k, wide=q) for w, c, k, q in P]; cam = dolly((.5, -3.4, 1.5), (.55, -2.7, 1.9), (0, 2, 1.6), (0, 2.2, 1.9), 9, 27)
    def up(t):
        for i, p in enumerate(P): y, z = s['step'](1 + i * 2); u = math.sin(t * .9 + i * 1.7); p.pose((-.30, .28)[i % 2], y - .02, 0, z=z, look=.7 * u if i % 2 else .3 * u, rf=(.10, .27, .26), nod=.05)
        cam(t)
    return up

# ---- day 15
@shot(9)
def blackout():
    """The last lamp dies, and then your window."""
    s = third_street(lit=(1,), cafe=False, glow=0); L = s['lamps'][1]; lamp(4, -10, 9, 60, 1.); m = kit_mats('w1'); look((-1.4, -7.6, 2.2), (.5, 2, 2.6), 28)
    def up(t): L.power(flick(t, 3.0)); [setattr(next(n for n in q.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'], 'default_value', 1.3 if t < 6.4 else 0) for q in m]
    return up
def kit_mats(pre): return [m for k, m in MATS.items() if isinstance(k, tuple) and len(k) > 5 and k[5] in ('w0', 'w1', 'w2')]
@shot(9)
def searching():
    """Ada goes through the dark avenue with a torch and looks behind every lamp."""
    def ex(L):
        a = P_('ada', 'dress', .55, mood='nervous', wide=.8, size=.80); l = lamp(0, 0, 1, 700, .03, 'SPOT', (1, 0, 0), spot=.75)
        def f(t): x = .8 + t * .75; a.walk(x, -2.6, pi / 2, t * 1.7, rh=(.14, .42, 1.12), look=.7 * math.sin(t * 1.2)); g = .7 * math.sin(t * 1.2); l.location = (x + .5, -2.7, .92); l.rotation_euler = (Vector((x + 6 * math.cos(g), -2.7 - 6 * math.sin(g), .7)) - l.location).to_track_quat('-Z', 'Y').to_euler()
        return f
    return dying(0, ex, 9) if False else _search(ex)
def _search(ex):
    L = avenue(0, glow=.12); lamp(-3, -4, 7, 260, 1.); lamp(12, -4, 9, 400, 2.); f = ex(L); c = dolly((-3.6, -3.4, 1.4), (-1.2, -3.4, 1.45), (12, -3.0, 1.4), (14, -3.2, 1.4), 9, 32); return lambda t: (f(t), c(t))
@shot(9)
def return_silas():
    """The old man who left with a suitcase climbs the stairs again, slowly, without it."""
    s = stairs(60, light=26, opened=.35); w = P_('silas', 'long', .08, mood='away'); look((.35, -2.9, 1.5), (0, 1.7, 1.55), 28)
    def up(t):
        k = t * 1.15 - 1.2; f = k % 1; n = math.floor(k); step = lambda q: (-.27 + q * .27, 0) if q < 0 else ((min(q, 13) + .5) * .27, (min(q, 13) + 1) * .19); (ya, za), (yb, zb), (y0, z0) = step(n), step(n + 1), step(n - 1); py, pz = mix(ya, yb, f) - .05, mix(za, zb, ease(f)); sw = (mix(y0, yb, f) - py, mix(z0, zb, ease(f)) + .12 * math.sin(pi * f) - pz + .07); stt = (ya - py, za - pz + .07); L_, R_ = (sw, stt) if n % 2 else (stt, sw); w.pose(.26, py, 0, z=pz, lean=.22, lf=(-.09, *L_), rf=(.09, *R_), rg=('w', .705, py + .26, max(1.20, 1.20 + .7 * (py + .16))), nod=.25)
    return up
@shot(8)
def ada_desk():
    """Ada at your desk, alone. She puts a round glass on it."""
    s = office(); s['lamp'].data.energy = 50; a = P_('ada', 'dress', .55, mood='nervous', wide=.8, size=.80); g = rod((0, -.02, 0), (0, .02, 0), .20, mat(.75, .1), n=32); a.hold(g, 'm', (0, .16, .08)); lamp(.4, .2, 2.6, 26, .3); look((-.75, .15, 1.32), (.12, 2.7, 1.08), 30); return lambda t: a.pose(.0, 2.55, pi, lg=mix((-.205, .30, 1.0), (-.205, .42, 1.10), ease(span(t, 2.6, 4))), rg=mix((.205, .30, 1.0), (.205, .42, 1.10), ease(span(t, 2.6, 4))), nod=.35 - .45 * ease(span(t, 4.6, 5.6)))
@shot(10)
def threechairs():
    """Flat 3 again, now with the light on: three chairs, three plates, a cake with one candle. Two of the chairs were never used."""
    s = flat3(70); table(.7, 2.35, 1.15, .75); chair(.7, 3.05, pi); chair(-.2, 2.35, -pi / 2); chair(1.6, 2.35, pi / 2); [rod((x, y, .75), (x, y, .762), .11, .85, n=24) for x, y in ((.7, 2.60), (.32, 2.35), (1.08, 2.35))]; rod((.7, 2.3, .755), (.7, 2.3, .85), .13, .7, n=28); candle(.7, 2.3, .85, .09, 2); cam = dolly((-.4, -1.7, 1.6), (.5, -.2, 1.42), (-.1, 4, 1.3), (.6, 2.8, .92), 10, 26); return cam
