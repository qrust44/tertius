"""The last film and the year after."""
from sets import *
from shots import shot
from days1 import P_, row, third, lot, cafe, clock, set_clock, market, stall, table
from days2 import ironhold, court, dog, paperpile, drawers
def evening(**k): return third_street(**{**dict(lit=(0, 1, 2)), **k})
def kid(p, x, w, t, mine, h):
    q = ease(span(t, 4.6, 5.6)); k = row(min(t, 4.4), mine, h); k['nod'] += .35 * q; return p.pose(x, .75, w, z=.12, **k)
@shot(12)
def candles():
    """The avenue without a lamp. One window after another gets a candle."""
    L = avenue(0, glow=0); lamp(2, -3.7, 9, 40, 2.); r = random.Random(9); C = []; W = []
    for o in bpy.data.objects:
        if o.type == 'MESH' and len(o.data.polygons) == 1 and o.name.startswith('q'):
            m = o.data.materials[0] if o.data.materials else None; z = [o.matrix_world @ v.co for v in o.data.vertices]; h_ = max(q.z for q in z) - min(q.z for q in z); c_ = sum((q for q in z), Vector()) / len(z); 1.0 < h_ < 2.4 and c_.z > 3 and W.append(c_)
    W = [w for w in W if 1 < w.x < 44]; r.shuffle(W); W = sorted(W[:70], key=lambda w: w.x * .5 + r.uniform(0, 16))
    for i, w in enumerate(W):
        s = -1 if w.y > -3 else 1; b = ball(w.x, w.y + s * .10, w.z - .52, .05, mat((1, .85, .6), emit=30), (1, 1, 2)); e = quad([(w.x - .45, w.y + s * .02, w.z - .72), (w.x + .45, w.y + s * .02, w.z - .72), (w.x + .45, w.y + s * .02, w.z + .72), (w.x - .45, w.y + s * .02, w.z + .72)], mat(.6, emit=.5)); l = lamp(w.x, w.y + s * .5, w.z - .4, 26, .1) if i < 34 else None; C.append((b, e, l))
    cam = dolly((-5, -3.6, 1.7), (-2.5, -3.6, 3.0), (14, -3.6, 2.6), (14, -3.6, 3.6), 12, 32)
    def up(t):
        for i, (b, e, l) in enumerate(C):
            on = t > .8 + 8.6 * (i / len(C)) ** .6; b.hide_render = e.hide_render = not on
            if l: l.hide_render = not on
        cam(t)
    return up
@shot(8)
def wreath():
    """The morning after: his cap on the step, candles all around it."""
    s = stairs(30, light=8, opened=0); y, z = s['step'](2); rod((-.05, y, z), (-.05, y, z + .07), .13, .30, .11, 20); ball(-.05, y - .10, z + .02, .10, .28, (1, .8, .15)); r = random.Random(5); [candle((-.5 + i * .17) % 1.1 - .55, s['step'](j)[0] + r.uniform(-.05, .05), s['step'](j)[1], r.uniform(.05, .14), 1.6) for j in (0, 1, 2, 3, 4) for i in range(4) if not (j == 2 and i in (2, 3))]; return dolly((.4, -2.6, 1.6), (.1, -1.3, 1.25), (0, 1.5, 1.0), (-.05, .7, .65), 8, 30)
@shot(10, 8)
def oneyear():
    """A year in ten seconds: snow, sun, leaves, rain, over the same corner."""
    s = third_street(lit=()); sun = lamp(-10, -14, 14, 1, .5, 'AREA', (0, 2, 2), size=6); r = random.Random(1); F = [(ball(0, 0, 0, .035, .95), r.uniform(-9, 7), r.uniform(-3, 2.4), r.random()) for _ in range(130)]; snow = [box(0, 1.6, .121, 60, 3.0, .03, .95), box(0, -3.7, -.015, 60, 7, .02, .8), box(0, 2.7, 3.35, 40, .5, .1, .95)]; leaf = [quad([(-.08, -.05, 0), (.08, -.05, 0), (.08, .05, .02), (-.08, .05, 0)], .5) for _ in range(40)]; lp = [(r.uniform(-8, 6), r.uniform(-1.5, 2.6)) for _ in leaf]; P = [P_('man', 'coat', .1), P_('woman', 'coat', .3, wide=.86)]; look((-1.2, -8.4, 2.4), (-.8, 2, 2.4), 27)
    def up(t):
        q = t / 10 * 4; season = int(min(3, q)); d = .5 - .5 * math.cos(t * 2 * pi * 1.1); sun.data.energy = 200 + 5200 * d * (.6, 1, 1.2, .7)[season]; sun.location.x = -14 + 28 * ((t * 1.1) % 1); [x.power(1 if d < .3 else 0) for x in s['lamps']]
        for i, (o, x, y, z) in enumerate(F): o.hide_render = season != 0; o.location = (x + .3 * math.sin(t + i), y, (z * 6 - t * 2.2) % 6)
        [setattr(o, 'hide_render', season != 0) for o in snow]
        for o, (x, y) in zip(leaf, lp): o.hide_render = season != 2; o.location = (x + ((t * 1.7) % 3), y, .13 if y > 0 else .02); o.rotation_euler = (0, 0, x * 3 + t)
        for i, p in enumerate(P): p.walk(((-9, 8)[i] + (1, -1)[i] * ((t * 2.6 + i * 2) % 17)), 1.2 + .5 * i, (1, -1)[i] * pi / 2, t * 4)
    return up
# lamps, a year later
def lamps_after(n, seed=4, ex=None, glow=.3):
    L = avenue(n, seed, glow); f = ex(L) if ex else None; c = dolly((-7, -3.4, 1.6), (-4.5, -3.5, 2.0), (14, -3.6, 2.2), (14, -3.7, 2.4), 8, 34); return lambda t: (f and f(t), c(t))
@shot(8)
def lamps_street():
    def ex(L):
        P = [P_('rufus', 'jacket', .2, wide=1.1), P_('iris', 'coat', .42, wide=.86), P_('theo', 'jacket', .12)]; l = ladder(3.2, c=.5); l.location = (3.9, -.35, 0); l.rotation_euler = (-.2, 0, 0); return lambda t: (P[0].climb(l, 6, rh=('w', 4.0, .36, 3.72 + .05 * math.sin(t * 6)), lean=.16, nod=-.1), P[1].pose(3.72, -.92, .1, lg=('w', 3.69, -.35 + 1.05 * .2027, 1.05), rg=('w', 4.11, -.35 + 1.25 * .2027, 1.25), nod=-.4), P[2].pose(4.7, -.9, -.4, nod=-.4))
    return lamps_after(14, ex=ex)
@shot(8)
def lamps_few(): return lamps_after(5)
@shot(8)
def lamps_iron():
    def ex(L):
        [tower_sign(1.5 + 6.2 * i + 2.4 + 0, .50, 2.0, k=.6) for i in range(4)]; [tower_sign(1.5 + 6.2 * i, -8.0, 2.0, rz=-pi / 2 * 0, k=.6) for i in range(4)]; g = [P_('guard', 'coat', .05, pin=RED) for _ in range(2)]; return lambda t: [p.walk(2 + t * .9 + i * .3, -.8 - i * .8, pi / 2, t * 1.7) for i, p in enumerate(g)]
    return lamps_after([0, 1, 4, 5, 8, 9, 12, 13], ex=ex)
@shot(8)
def lamps_own():
    def ex(L): [(bulb(x, y, 2.4, 40, .2)) for x, y in ((-1.8, 2.7), (5, 2.7), (12, 2.7), (3, -10.1), (17, -10.1))]; lamp(6, -14, 12, 1500, 2.5, 'AREA', (12, 0, 0), size=8); p = P_('woman', 'coat', .34, wide=.86); return lambda t: p.walk(1.4 + t * .85, -3.3, pi / 2, t * 1.6)
    return lamps_after(0, ex=ex)
@shot(8)
def lamps_none():
    def ex(L): lamp(6, -14, 12, 900, 2.5, 'AREA', (12, 0, 0), size=8); p = P_('man', 'coat', .1); l = lamp(0, 0, 1, 200, .03, 'SPOT', (1, 0, 0), spot=.7); return lambda t: (p.walk(1 + t * .8, -2.6, pi / 2, t * 1.6, rh=(.2, .36, 1.05)), setattr(l, 'location', (1.5 + t * .8, -2.8, 1.05)), setattr(l, 'rotation_euler', (Vector((4 + t * .8, -2.8, 0)) - Vector((1.5 + t * .8, -2.8, 1.05))).to_track_quat('-Z', 'Y').to_euler()))
    return lamps_after(0, ex=ex, glow=.08)
@shot(8)
def lamps_you():
    """You with the ladder on your shoulder, from behind, and every lamp shines. Rolled up sleeves, no hat."""
    def ex(L):
        p = P_('man', 'shirt', .75); p.shoulder(ladder(2.6, c=.5), 'r', L=2.6, back=.58); return lambda t: p.walk(3.2 + t * 1.15, -.9, pi / 2, t * 2)
    return lamps_after(14, ex=ex)
# flat 3, a year later
@shot(7)
def flat_waits():
    """Somebody lifts the mat, there is a key, and puts it back."""
    s = corridor(60); p = P_('ada', 'dress', .5, mood='away', wide=.8, size=.85); M = mat(.95, .2, emit=.25); k = group([rod((0, 0, 0), (.13, 0, 0), .011, M), box(.11, 0, -.045, .022, .012, .045, M), box(.075, 0, -.035, .018, .012, .035, M), tube([(-.03 + .034 * math.cos(a), 0, .034 * math.sin(a)) for a in np.linspace(0, 6.2832, 15)], .010, M)], -.92, 1.52, .05); look((.2, -1.7, 1.25), (-1.0, 1.6, .55), 27)
    def up(t):
        u = ease(span(t, 1.0, 2.4)) - ease(span(t, 4.8, 6.0)); z = .05 + .42 * u; k.location = (-.92 - .16 * u, 1.46 - .12 * u, z); k.rotation_euler = (0, 0, .3 * u); p.pose(-1.62, 1.20, .62, hip=.52, lean=.42, lh=(-.18, .40, .34), rg=('w', -.97 - .16 * u, 1.45 - .12 * u, z + .045), nod=.42, kl=(-.3, 1, .2), kr=(.3, 1, .2))
    return up
@shot(7)
def flat_let():
    """New people carry boxes into flat 3, and his cap lies on the rubbish."""
    s = corridor(70, open3=1.3); lamp(-1.6, 3.4, 2.0, 60, .2); P = [P_('milo', 'shirt', .3), P_('woman', 'shirt', .45, mood='smile', wide=.86)]; B = [box(0, 0, 0, .5, .4, .36, .35) for _ in P]; [p.hold(b, 'm', (0, .2, -.08)) for p, b in zip(P, B)]; [box(-2.5, 1.7, i * .3, .5, .42, .29, .3) for i in range(2)]; rod((.0, 1.75, .0), (.0, 1.75, .55), .22, .10, .26, 18); rod((.0, 1.72, .55), (.02, 1.70, .62), .15, .35, .13, 18); look((1.2, -2.5, 1.45), (-.7, 2, 1.1), 28); return lambda t: (P[0].walk(1.8 - t * .42, 1.0, -pi / 2, t * 1.4, lh=(-.24, .36, 1.05), rh=(.24, .36, 1.05)), P[1].walk(-1.45, 1.5 + t * .2, 0, t, lh=(-.24, .36, 1.05), rh=(.24, .36, 1.05)))
@shot(7)
def flat_nailed():
    s = corridor(36); [box(-1.475, 2.02, z, 1.5, .05, .17, .34, ry=r) for z, r in ((.45, .10), (1.0, -.12), (1.55, .06))]; paperpile(-1.475, 1.62, 3); p = P_('man', 'coat', .10); look((1.0, -2.6, 1.4), (-.8, 2, 1.1), 28); return lambda t: p.walk(3.0 - t * .95, .9, -pi / 2, t * 1.7, nod=.15)
# the street, a year later
@shot(8)
def y_tables():
    """Long tables in the middle of Third Street, lamps, everybody there."""
    s = evening(); [table(-5.4 + i * 1.8, .9, 1.75, .8, m=WOOD(.35)) for i in range(5)]; W_ = ['iris', 'dario', 'nora', 'milo', 'rufus', 'theo', 'abel']; P = [P_(w, 'jacket', .1 + .07 * (i % 4), mood='smile', wide=.86 if w in ('iris', 'nora') else 1) for i, w in enumerate(W_)]; [chair(-5.6 + i * 1.35, 1.65, pi) for i in range(7)]; [rod((-5.6 + i * .9, .9, .75), (-5.6 + i * .9, .9, .87), .035, .8, .04, 10) for i in range(9)]; [candle(-5 + i * 2.2, .85, .75, .12, 3) for i in range(4)]; look((-2.0, -5.4, 1.75), (-1.8, 2, 1.45), 26); [p.hold(mug((.85, .5)[i % 2]), 'r', (0, .05, .01)) for i, p in enumerate(P)]; toast = lambda t: ease(span(t, 4.6, 5.3)) - ease(span(t, 6.4, 7.0)); return lambda t: [p.sit(-5.6 + i * 1.35, 1.55, pi, .46, rh=mix(drink(sip(t, i * 1.1 - 2.2, i * 1.1 + 2.0) * (1 - toast(t)), (.17, .42, .88)), (.16, .46, 1.24), toast(t)), lh=(-.18, .40, .84), side=.10 * (ease(span(t, 2.2, 2.9))) * (i > 3)) for i, p in enumerate(P)]
@shot(8)
def y_talk():
    """Two of them sit on your doorstep and settle it between themselves. The third one, who wanted to go up, sits down with them."""
    s = evening(); box(-.1, 2.35, .12, 1.7, .5, .18, .35); a, b, c = P_('theo', 'jacket', .16), P_('iris', 'coat', .42, wide=.86), P_('rufus', 'shirt', .35, wide=1.1); sit = dict(hip=.42, lf=(-.11, .46, 0), rf=(.11, .46, 0)); look((-.3, -2.8, 1.35), (-.05, 2.2, 1.2), 32)
    def up(t):
        on = ease(span(math.sin(t * 1.05 + .4), -.25, .25)); a.pose(-.62, 2.25, pi - .5, z=.12, rh=mix((.14, .32, .60), (.30, .46, .80 + .07 * math.sin(t * 5)), on), lh=(-.14, .3, .62), look=.5, **sit); b.pose(.10, 2.25, pi + .4, z=.12, lh=mix((-.28, .44, .78 + .07 * math.sin(t * 4.4)), (-.14, .32, .60), on), rh=(.14, .3, .62), look=-.5, **sit); u = span(t, .3, 3.4)
        if t < 3.6: c.walk(mix(3.6, .95, u), 1.6, -pi / 2, t * 1.8)
        else: v = ease(span(t, 3.6, 5)); c.pose(mix(.95, .82, v), mix(1.6, 2.2, v), mix(-pi / 2, -pi + .5, v), z=.12 * v, hip=mix(.93, .42, v), lh=(-.14, .3, .62 + .3 * (1 - v)), rh=(.14, .3, .62 + .3 * (1 - v)), look=.5, lf=(-.11, .46 * v, 0), rf=(.11, .46 * v, 0))
    return up
@shot(8)
def y_law():
    """Children play the arbiter: a box for a desk, two who quarrel, one who lifts a finger."""
    s = evening(); box(-.6, 1.2, .12, .9, .5, .5, .4); c = [P_('milo', 'shirt', .5, size=.66), P_('ada', 'dress', .5, size=.66, wide=.8), P_('nora', 'dress', .2, size=.62, wide=.8)]; candle(-.4, 1.15, .62, .1, 3); look((-.6, -3.6, 1.1), (-.6, 2, 1.0), 30); return lambda t: (c[0].pose(-.6, 1.75, pi, z=.12, rh=mix((.20, .30, 1.02), (.18, .26, 1.62), ease(span(t, 3.2, 3.8)) - ease(span(t, 5.8, 6.5)))), kid(c[1], -1.6, .9, t, [(.3, 1.6), (2.7, 3.4)], 1), kid(c[2], .4, -.9, t, [(1.7, 2.7)], -1))
@shot(8)
def y_names():
    """A wall with a list of names. Somebody looks for theirs."""
    s = evening(left=True); wall(3.95, 10.9, 0, 3.3, 2.9, mat(.10, .9)) if False else None; box(-.1, 1.98, .5, 2.6, .06, 1.9, .05); [box(-1.0 + i * .62, 1.94, .62 + 0, .52, .01, 1.62, .8) for i in range(4)]; [box(-1.0 + i * .62, 1.93, .75 + k * .115, .36 - .07 * ((i * 7 + k * 3) % 4), .006, .035, RED if (i, k) == (2, 8) else .1) for i in range(4) for k in range(12)]; P = [P_('woman', 'coat', .3, wide=.86), P_('dario', 'jacket', .1), P_('man', 'coat', .08)]; lamp(-.2, -.8, 3.0, 110, .3); look((-.9, -3.0, 1.5), (-.2, 2, 1.4), 28); return lambda t: (P[0].pose(-.75, 1.35, .1, rh=(.12, .45, 1.55 - .06 * t), nod=.05), P[1].pose(.75, 1.2, -.3), P[2].walk(-3.6 + t * .32, .7, pi / 2, t * .9))
@shot(8)
def y_gone():
    """The workshop, the cafe: boards over the windows. One dog, one paper in the wind."""
    s = third_street(lit=(1,), cafe=False, glow=.03, shut='shop'); [box(x, 3.0, .7 + i * .5, 2.6, .05, .26, .35, ry=(-1) ** i * .04) for x in (-12.4, -7.0, -4.2) for i in range(4)]; lamp(-6, -6, 5, 260, 1.); d, legs, tail = dog(); look((-5.6, -5.8, 1.5), (-5.8, 2, 1.7), 27); return lambda t: (setattr(d, 'location', (-9.4 + t * .9, 1.2, .12)), setattr(d, 'rotation_euler', (0, 0, -pi / 2)), [setattr(l, 'rotation_euler', (.5 * math.sin(t * 9 + i * 2.3), 0, 0)) for i, l in enumerate(legs)])
@shot(8)
def y_quarrel():
    lot(middle=True); car(-3.2, 1.2, 0, .3); car(1.3, 1.0, pi - .1, .1); m, w = P_('landlord', 'jacket', .10, mood='angry', wide=1.1), P_('nora', 'coat', .42, mood='angry', wide=.86); look((-.6, -6.2, 1.6), (-.6, 1.5, 1.2), 28); return lambda t: (m.pose(-1.55, -.6, pi / 2, **row(t, [(.9, 2.2), (5.6, 7)], 1, 1.3)), w.pose(-.35, -.6, -pi / 2, **row(t, [(2.4, 3.4), (3.9, 5.6)], -1, 1.2)))
# who holds the power, a year later
@shot(8)
def y_tax():
    """Door to door: a hand holds out money, another one takes it."""
    s = evening(cafe=False); g, q = P_('guard', 'coat', .05, pin=RED), P_('guard', 'coat', .05, pin=RED); p = P_('iris', 'apron', .35, mood='away', wide=.86); tower_sign(.32, 2.93, 1.3, k=.3); m = box(0, 0, 0, .16, .08, .02, .85); p.hold(m, 'r', (0, .05, 0)); look((-1.0, -2.6, 1.5), (-.3, 2.4, 1.35), 30); return lambda t: (p.pose(-.1, 2.45, pi + .35, z=.12, rh=mix((.25, .1, .9), (.10, .50, 1.12), ease(span(t, 1.5, 2.6))), nod=.35), g.pose(.62, 1.75, -.85, lh=(-.02, .46, 1.10), rh=(.27, .05, .85), nod=.1), q.pose(-1.05, 1.75, .85, rh=(.02, .46, 1.10), lh=(-.27, .05, .85), nod=.1))
@shot(8)
def y_boycott():
    ironhold(False); [box(x, 3.03, .55, .07, .05, 2.2, .20) for x in (-4.7, -2.3, .3, 2.7, 4.6)]; [box(x, 2.99, .8, 2.4, .03, 1.2, .3) for x in (-3.6, -1, 1.6)]; P = [P_(w, 'coat', c, wide=q) for w, c, q in (('man', .1, 1), ('woman', .3, .86), ('theo', .15, 1))]; lamp(1, -4, 4, 150, .5); look((.2, -5.4, 1.5), (.0, 3, 1.8), 27); return lambda t: [p.walk((-5 + t * 1.0, 5 - t * .9, -7.5 + t * 1.05)[i], 1.4 - .3 * i, (1, -1, 1)[i] * pi / 2, t * 1.8) for i, p in enumerate(P)]
@shot(8)
def y_bell():
    """The agency rings at a door like anybody else, cap in hand, and waits."""
    s = evening(); g = P_('guard', 'coat', .08, pin=RED); c = rod((0, 0, 0), (0, 0, .08), .12, .05); g.hold(c, 'l'); look((-2.6, -2.8, 1.5), (-.1, 2.6, 1.4), 32); return lambda t: g.pose(-.35, 2.15, .1, z=0, rh=(.12, .5, 1.42) if .8 < t < 1.8 else None, lh=(-.10, .26, 1.0), nod=.2 * math.sin(t * .7), look=.4 * math.sin(t * .6))
@shot(8)
def y_libra(): return court('LIBRA', 'CANDOR')
@shot(8)
def y_paid():
    """Two men put an envelope on your desk."""
    s = office(); a, b = P_('guard', 'coat', .05, pin=RED), P_('man', 'coat', .08, pin=BROWN); e = box(0, 0, 0, .30, .20, .03, .85); lamp(0, .3, 2.7, 18, .3); look((.4, 3.6, 1.62), (-.2, -.4, 1.05), 26); room_front(); return lambda t: (a.pose(-.55, .45, -.05, rh=mix((.10, .3, 1.1), (.15, .56, .92), ease(span(t, 1.5, 2.8))), lean=.18 * ease(span(t, 1.5, 2.8))), b.pose(.55, .35, .05, lh=(-.1, .24, 1.1), rh=(.1, .24, 1.12)), setattr(e, 'location', mix((-.45, .85, 1.12), (-.35, 1.15, .81), ease(span(t, 1.5, 2.8)))))
def room_front(): wall(-3.2, 3.2, 0, 2.9, -2.2, mat(.26, .85)); shelf(-1.6, -1.9, 1.6, 2.2, seed=12); shelf(1.8, -1.9, 1.6, 2.2, seed=13); lamp(0, -1, 2.6, 10, .4)
@shot(8)
def y_same():
    """Two vans opposite each other with their lights off. In between an old woman carries her shopping."""
    s = third_street(lit=(1,), cafe=False); car(-4.4, -1.6, 0, .2, False, van=True, stripe=RED, sign=tower_sign); car(5.2, -1.6, pi, .2, False, van=True, stripe=BROWN, sign=brolly_sign); p = P_('woman', 'coat', .35, wide=.86); g, h = P_('guard', 'coat', .05, pin=(*RED, 1)), P_('man', 'coat', .06, pin=BROWN); lamp(0, -7, 5, 240, .8); look((.3, -7.0, 1.7), (.3, 1.5, 1.6), 26); return lambda t: (p.walk(-1.6 + t * .42, -2.4 , pi / 2, t * 1.0, stride=.2, lean=.2, nod=.1), g.pose(-2.2, .7, pi / 2, lh=(-.1, .24, 1.1), rh=(.1, .24, 1.12)), h.pose(3.0, .7, -pi / 2, lh=(-.1, .24, 1.1), rh=(.1, .24, 1.12)))
# you, a year later: only your window and your door
@shot(8)
def a_sought():
    s = evening(); P = [P_(w, 'coat', c, wide=q) for w, c, q in (('man', .1, 1), ('woman', .35, .86), ('theo', .15, 1), ('nora', .1, .86), ('landlord', .12, 1.1), ('rufus', .25, 1.1))]; look((1.0, -5.6, 1.6), (1.3, 2, 1.9), 27); return lambda t: [p.pose(-.1 + i * .82, 1.95 - .25 * min(i, 2), -pi / 2 if i else 0, look=.4 * math.sin(t + i * 2)) for i, p in enumerate(P)]
@shot(8)
def a_house():
    s = evening(); v = car(3.4, -1.7, pi, .5, False, van=True); [box(.9 + (i % 3) * .6, 1.7 + .5 * (i // 3 % 2), .12 + .42 * (i // 3 % 2) * 0, .52, .45, .42, .4) for i in range(5)]; P = [P_('man', 'shirt', .3), P_('milo', 'shirt', .2)]; B = [box(0, 0, 0, .5, .4, .4, .42) for _ in P]; [p.hold(b, 'm', (0, .2, -.08)) for p, b in zip(P, B)]; look((.6, -5.4, 1.6), (.8, 2, 1.8), 27); return lambda t: [p.walk(2.6 - i * 1.2 - t * .28, 1.3, -pi / 2, t * 1.4 + i * .5, lh=(-.24, .36, 1.05), rh=(.24, .36, 1.05)) for i, p in enumerate(P)]
@shot(8)
def a_broke():
    s = third_street(lit=(1,), you=False, cafe=True); c = suitcase(); c.location = (-.95, 1.8, .52); sg = box(1.0, 2.96, 1.0, .5, .02, .34, .9); text('TO LET', 1.0, 2.94, 1.17, .13, .03); look((.5, -4.6, 1.5), (.2, 2, 1.45), 28); return lambda t: None
@shot(8)
def a_empty():
    s = third_street(lit=(1,)); P = [P_('man', 'coat', .1), P_('woman', 'coat', .3, wide=.86)]; look((.8, -6.0, 1.6), (.6, 2, 2.3), 27); return lambda t: [p.walk((-4.4 + t * 1.0, 6 - t * .95)[i], 1.0 + .4 * i, (1, -1)[i] * pi / 2, t * 1.8) for i, p in enumerate(P)]
@shot(8)
def a_divided():
    s = evening(); P = [P_(w, 'coat', c, wide=q) for w, c, q in (('man', .06, 1), ('landlord', .08, 1.1), ('theo', .1, 1), ('woman', .4, .86), ('nora', .35, .86), ('abel', .35, 1))]; look((-.1, -4.4, 1.6), (-.1, 2.5, 1.6), 27); return lambda t: [p.pose((-1.3 - .75 * i) if i < 3 else (1.1 + .75 * (i - 3)), 1.5 - .3 * (i % 3), pi / 2 if i < 3 else -pi / 2, **(row(t, [[(1, 2.8), (5.6, 6.6)], [(2.9, 3.6)], [(6.4, 7.4)], [(2.2, 3.0)], [(3.8, 5.4)], [(5.2, 6.2)]][i], (1, -1)[i % 2]) if i in (0, 4) or i % 2 else dict(lh=(-.10, .22, 1.08), rh=(.10, .24, 1.12), look=.3 * math.sin(t * .9 + i)))) for i, p in enumerate(P)]
@shot(9)
def a_away():
    s = third_street(lit=(1,), you=False, cafe=True); p = P_('theo', 'jacket', .16, mood='nervous'); box(-.1, 2.94, 1.30, .3, .01, .22, .9); look((-1.6, -3.2, 1.5), (-.1, 2.6, 1.6), 30); return lambda t: p.pose(-.1, 2.2, 0, rh=(.18, .5, 1.05 + .03 * math.sin(t * 14) * (1 < t < 2.4 or 3.4 < t < 4.4)), nod=0 if t < 5 else -.5, look=0)
@shot(8)
def a_lamp():
    """Your office in the evening: the case is closed, the ladder goes out."""
    s = office(); lamp(.7, -.6, 1.9, 30, .2); p = P_('man', 'shirt', .75); p.shoulder(ladder(2.6, c=.5), 'l', L=2.6, back=.55, pitch=.16); look((-.6, -1.2, 1.55), (.75, 3.2, 1.3), 36)
    def up(t): u = span(t, 1, 7); x, y = mix(.5, 1.75, u), mix(1.7, 3.55, u); p.walk(x, y, -.55, t * 1.7 * (1 < t < 7)); s['lamp'].data.energy *= .96 if t > 6.4 else 1
    return up
@shot(8)
def a_open():
    """In the morning the door is open. A chair stands there for whoever comes alone. Silas pours the coffee."""
    s = office(); s['lamp'].data.energy = 9; s['candle'][0].data.energy = .8; lamp(1.6, 1.0, 2.1, 12, .3); c = desk_chair(.3, 2.9, pi); a = P_('ada', 'coat', .4, wide=.8, size=.88); b = P_('silas', 'jacket', .2, wide=1.1); q = rod((0, 0, 0), (0, 0, .11), .05, .9); b.hold(q, 'r', (0, .06, -.02)); look((-.7, -1.5, 1.6), (.45, 3, 1.15), 35)
    return lambda t: (a.pose(.3, 2.86, pi, hip=.52, lh=(-.10, .32, .72), rh=(.10, .32, .72), lf=(-.11, .42, 0), rf=(.11, .42, 0), look=.3), b.walk(mix(2.3, 1.12, span(t, .3, 3.3)), 2.75, -pi / 2, span(t, .3, 3.3) * 2, stride=.2, rh=(.10, .44, 1.0)) if t < 3.3 else b.pose(1.12, 2.75, -pi / 2, rh=mix((.10, .44, 1.0), (.06, .52, .92), ease(span(t, 3.4, 4.4))), nod=.2))
# the last night
@shot(8)
def l_clock():
    s = office(lampon=False); lamp(1.2, -.6, 2.4, 6, .3); clock(.62, 4.12, 1.72, .30, (2, 9)); lamp(.3, 3.2, 2.4, 14, .1, 'SPOT', (.62, 4.1, 1.7), spot=.7); cam = dolly((.1, .8, 1.6), (.5, 2.5, 1.68), (.6, 4, 1.65), (.62, 4, 1.71), 8, 34); return lambda t: (set_clock(2, 9 + (1 if t > 4 else 0)), cam(t))
@shot(10)
def l_on():
    """The lamp under your window, dark for a year. It lights itself."""
    s = third_street(lit=(), cafe=False, glow=.03); L = s['lamps'][1]; lad = ladder(3.5); lad.location = (1.7, -.35, 0); lad.rotation_euler = (-.2, 0, 0); lamp(4, -10, 9, 50, 1.); cam = dolly((-.6, -6.8, 1.6), (.4, -4.6, 1.7), (1.4, 2, 2.4), (1.6, 1, 2.6), 10, 30); return lambda t: (L.power(flick(t, 4.2, True)), cam(t))
@shot(8)
def l_ladder():
    s = third_street(lit=(1,), cafe=False, glow=.03); lad = ladder(3.5); lad.location = (1.7, -.35, 0); lad.rotation_euler = (-.2, 0, 0); g = rod((1.45, -.35, 0), (1.45, -.35, .02), .0, .1); return dolly((3.2, -2.6, 3.4), (2.9, -3.6, 1.3), (1.7, .3, 3.2), (1.6, .3, 1.6), 8, 32)
@shot(12)
def l_stairs():
    """Your stairs at night, seen from your door. The lights go out and wet prints appear, one after another."""
    s = stairs(8, light=22, opened=0); w = mat(.8, .3, emit=.32); F = [group([ball(0, .05, 0, .085, w, (.72, 1.15, .06)), ball(0, -.115, 0, .055, w, (.85, .85, .08))], (-.15, .15)[i % 2], s['step'](i)[0], s['step'](i)[1] + .012, 0) for i in range(13)]; F = [o for g in F for o in g.children_recursive]; [setattr(o, 'visible_shadow', False) for o in F]; look((.25, -1.9, 2.35), (0, 1.55, 1.05), 27)
    def up(t): s['land'].data.energy = 22 * (0 if 2.0 < t < 2.3 or 6.1 < t < 6.5 or t > 11 else 1); [setattr(o, 'hide_render', t < 1.2 + i // 2 * .74) for i, o in enumerate(F)]
    return up
def frost(b):
    """Frosted glass: light from the stairs, and something softer and darker in it that may be only the banister."""
    nt = b.id_data; N = nt.nodes.new; g = N('ShaderNodeNewGeometry'); mp = N('ShaderNodeMapping'); mp.vector_type = 'TEXTURE'; mp.inputs['Location'].default_value = (1.93, 4.47, .95);
    no = N('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 5; no.inputs['Detail'].default_value = 3; le = N('ShaderNodeVectorMath'); le.operation = 'LENGTH'; ad = N('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .22; r = N('ShaderNodeValToRGB'); e = r.color_ramp.elements
    e[0].position = .35; e[0].color = (.012, .012, .012, 1); e[1].position = 1.0; e[1].color = (.075, .075, .075, 1); r.color_ramp.interpolation = 'EASE'; mp.inputs['Scale'].default_value = (.34, 1, .95); L = nt.links.new
    L(g.outputs['Position'], mp.inputs[0]); L(mp.outputs[0], le.inputs[0]); L(g.outputs['Position'], no.inputs['Vector']); L(no.outputs[0], ad.inputs[0]); L(le.outputs['Value'], ad.inputs[2]); L(ad.outputs[0], r.inputs[0]); L(r.outputs[0], b.inputs['Emission Color'])
@shot(8)
def l_door():
    """Your door from inside. A shadow behind the frosted glass, or only the light from the stairs."""
    s = office(lampon=True, desk=False); s['lamp'].data.energy = 0; s['candle'][0].data.energy = 0; [setattr(o, 'hide_render', True) for o in (s['phone'], *s['phone'].children_recursive, s['bulb'], s['candle'][1])]; l = lamp(1.85, 5.6, 1.7, 90, .1); lamp(.2, 1.2, 2.4, 9, .4); box(1.85, 6.4, 0, 2, .1, 2.6, mat(.9, .9)); gl = quad([(1.55, 4.47, 1.1), (2.15, 4.47, 1.1), (2.15, 4.47, 1.8), (1.55, 4.47, 1.8)], mat(.8, emit=.5, name='pane')); cam = dolly((.2, .2, 1.5), (1.25, 2.3, 1.45), (1.6, 4.5, 1.35), (1.85, 4.5, 1.35), 8, 32); b = next(n for n in MATS[next(k for k in MATS if isinstance(k, tuple) and len(k) > 5 and k[5] == 'pane')].node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); frost(b); lamp(1.0, 3.0, 2.3, 16, .3)
    return lambda t: (setattr(b.inputs['Emission Strength'], 'default_value', 1. if t < 5 or t > 5.4 else .2), cam(t))
