"""Where the films take place. Every set is built towards the camera, which stands at negative y (or at negative x in the avenue)."""
from kit import *
from dress import *
pi = math.pi
def mug(c=.85, k=1.): return group([rod((0, 0, -.05 * k), (0, 0, .05 * k), .036 * k, mat(c, .4), .042 * k, 14), rod((0, 0, .040 * k), (0, 0, .044 * k), .037 * k, .03, n=14), tube([(.04 * k, 0, .03 * k), (.068 * k, 0, .01 * k), (.04 * k, 0, -.025 * k)], .007 * k, c)])
def sip(t, *at): return max([ease((t - a) / .7) * (1 - ease((t - a - 1.5) / .7)) for a in at], default=0)
def drink(u, table=(.17, .42, .86), mouth=(.07, .25, 1.13)): return mix(table, mouth, u)
def passers(y, x0=-7, x1=8, secs=12, n=2, seed=0):
    """People who only go by, on the other side of a window."""
    r = random.Random(seed); L = []
    for i in range(n):
        who = r.choice(('man', 'woman')); p = Person(who, 'coat', r.uniform(.14, .34), wide=.86 if who == 'woman' else 1.); p.extra = True; s = -1 if i % 2 else 1; L.append((p, s, r.uniform(1.0, 1.35), r.uniform(-1.5, 3.) + 5.5 * i, y + .5 * i))
        if r.random() < .4: p.hold(umbrella(.05), 'r', (0, 0, .1)); p.brolly = True
        dim = mat(.045, 1.); [(setattr(q, 'link', 'OBJECT'), setattr(q, 'material', dim)) for o in p.root.children_recursive for q in getattr(o, 'material_slots', ())]   # only shapes: the story is on this side of the glass
    def go(t):
        for p, s, v, late, yy in L: q = (x0 if s > 0 else x1) + s * v * (t + late); p.hide(not x0 - 1 < q < x1 + 1); p.walk(q, yy, s * pi / 2, t, **({'rh': (.12, .25, 1.35)} if hasattr(p, 'brolly') else {}))
    TICKS.append(go)
def third_street(lit=(1,), cafe=True, you=True, wet=True, amb=.004, day=False, left=True, right=True, shut=False, glow=.35, seed=0):
    """workshop | cafe | your house (door at x=0, window above it) | Theo's house. Lamps: 0 at -6.4, 1 at 1.7 (under your window), 2 at 9.4."""
    s = {}; ground(-34, 34, wet=wet)
    if left: facade(-16, -9.2, 3.2, 2, 15, shop=1, lit=glow); s['shop'] = shopwin(-15.65, -9.55, 3.2, 'RUFUS & SON' if False else 'WORKSHOP', light=0 if shut == 'shop' else 50); box(-12.6, 5.4, .12, 2.2, .8, .85, WOOD(.2))
    facade(-9, -2.2, 3.2, 2, 22 + seed, shop=1, lit=glow, c=.16); s['cafe'] = shopwin(-8.65, -2.55, 3.2, 'CAFE', light=80 if cafe else 0, emit=1.2 if cafe else .03)
    for x in (-7.6, -5.6, -3.6): round_table(x, 4.5); chair(x - .5, 4.5, -pi / 2); chair(x + .5, 4.5, pi / 2)
    facade(-2, 4, 3.2, 3, 41, lit=0, c=.12, skip=(0, 1, 2), free=(1.95, 3.75)); s['door'] = door(-.1, 3.0, m=mat(.05, .35)); box(-.1, 2.55, 0, 1.5, .8, .13, .22); box(1.0, 3.02, 1.35, .42, .03, .28, mat(.7, .3, metal=1)); text('ARBITER', 1.0, 3.0, 1.49, .085, .02)
    s['win'] = []
    for i, x in enumerate((-1.0, 1.0, 3.0)):
        m = mat(.8, .5, emit=1.3 if you else 0, name=f'w{i}'); quad([(x - .5, 3.24, 4.15), (x + .5, 3.24, 4.15), (x + .5, 3.24, 5.7), (x - .5, 3.24, 5.7)], m if you else mat(.02, .1)); [box(x, 3.2, 4.3 + k * .14, 1., .02, .05, .10) for k in range(10)] if i else None
    if right: facade(4.2, 10.8, 3.2, 3, 7, lit=glow, c=.15); facade(11, 18, 3.2, 2, 9, shop=1, lit=glow); shopwin(11.35, 17.65, 3.2, 'BAR', light=40, signc=RED, emit=4)
    s['lamps'] = [Lamp(x, .55).power(1 if i in lit else 0) for i, x in enumerate((-6.4, 1.7, 9.4))]; skyline(48, 3)
    return s
def avenue(n=14, seed=4, glow=.22, shops=True, side=True):
    """Along the street, camera at x < 0 looking to +x. Lamp i: pairs from near to far. n: how many burn, or a list."""
    ground(-12, 74, kerb=0, far=-7.4); r = random.Random(seed)
    for f, y in ((-1, 3.2), (1, -10.6)):
        x = -12
        while x < 70: w = r.choice((6, 7, 8, 9)); h = r.choice((2, 3, 3, 4)); facade(x, x + w - .15, y, h, r.randint(0, 999), c=r.uniform(.09, .17), lit=glow, face=f); x += w
    box(78, -3.7, 0, 2, 40, 22, mat(.02, 1)); [box(76.9, -3.7 + r.uniform(-12, 12), r.uniform(3, 20), .1, .8, 1., mat(.7, emit=.7)) for _ in range(20)]
    xs = [1.5 + 6.2 * i for i in range(7)]; L = []
    order = [13, 12, 1, 11, 10, 0, 9, 8, 3, 7, 6, 2, 5, 4]; on = set(n) if hasattr(n, '__len__') else set(order[len(order) - n:]) if n else set()
    for i in range(14): L.append(Lamp(xs[i // 2] + (i % 2) * 2.4, .55 if i % 2 else -7.95, watts=360, air=i < 8).power(1 if i in on else 0))
    for a in (10, 27, 44): tube([(a, 3, 8.6), (a, -3.7, 8.0), (a, -10.4, 8.6)], .012, .03)
    return L
def office(night=True, lampon=True, tidy=True, desk=True, back=4.6):
    """Your office: window with blinds on the left, shelves, the door with frosted glass on the right, the desk in front."""
    room(6.4, back, 2.9, .26, .10, holes=[(-2.3, -.6, .85, 2.35), (1.35, 2.35, 0, 2.1)]); s = {}
    frame(-2.3, -.6, .85, 2.35, back, bars=(1, 0)); [box(-1.45, back - .13, .92 + i * .095, 1.72, .045, .008, .32, rx=.5) for i in range(15)]
    s['door'], s['leaf'] = door(1.85, back - .02, m=WOOD(.12)); box(1.85, back - .08, 1.08, .56, .02, .72, mat(.55, .6, emit=.10)); text('ARBITER', 1.85, back - .10, 1.5, .10, .05)
    shelf(.38, back - .28, 1.5, 2.2, seed=5); shelf(2.95, 2.6, 1.8, 2.2, seed=8, rz=-pi / 2); picture(-2.75, back - .12, 1.4, .4, .5, .5)
    skyline(26, 6, -30, 30); lamp(-3.4, back + 3.2, 3.8, 700, .15)
    office_things(back) if desk and tidy else None
    if desk: box(0, 1.5, .74, 2.1, .95, .06, WOOD(.20), bevel=.01); [box(a, 1.5, 0, .5, .85, .74, WOOD(.13)) for a in (-.75, .75)]; box(0, 1.08, .3, 1., .03, .44, WOOD(.12)); box(-.15, 1.45, .80, .6, .42, .012, mat(.05, .6)); [box(-.2 + .03 * i, 1.45, .812 + i * .006, .21, .30, .004, .75, rz=.1 * i) for i in range(3)]
    s['phone'], s['hs'] = phone(.62, 1.5, .80, .35); s['candle'] = candle(.28, 1.75, .80, .16, 4 if lampon else 0)
    rod((-.8, 1.72, .80), (-.8, 1.72, .83), .09, .1); rod((-.8, 1.72, .8), (-.8, 1.72, 1.15), .012, .4); rod((-.8, 1.66, 1.12), (-.8, 1.66, 1.26), .17, mat(.05, .3), .07); s['lamp'] = lamp(-.8, 1.62, 1.12, 26 if lampon else 0, .05); s['bulb'] = ball(-.8, 1.64, 1.13, .035, mat(1., emit=12 if lampon else .01)); s['bulb'].visible_shadow = False
    return s
def desk_chair(x=0, y=2.45, rz=pi): return group([box(0, 0, .44, .52, .50, .07, mat(.05, .35)), box(0, -.24, .52, .50, .07, .62, mat(.05, .35)), rod((0, 0, .06), (0, 0, .44), .035, .3), *[rod((0, 0, .08), (.28 * math.cos(a), .28 * math.sin(a), .04), .02, .2) for a in np.linspace(0, 2 * pi, 6)[:5]], *[box(q * .28, 0, .66, .05, .34, .03, .1) for q in (-1, 1)], *[box(q * .27, .02, .46, .025, .04, .21, .1) for q in (-1, 1)]], x, y, 0, rz)
def stairs(top=60, night=False, light=22, opened=.35, plate=True):
    """Thirteen steps up to your door. The first step is at y=0, z rises .19 a step, depth .27."""
    n = 13; h, d = .19, .27; w = wallmat(.24, .05, 2, .1, 1)
    for i in range(n): box(0, i * d + d / 2 + (n - i) * d / 2 - d / 2, i * h, 1.5, (n - i) * d, h, mat(.15, .5, noise=.4, scale=4, grain=(1, 6, 1))); box(0, i * d + .01, (i + 1) * h - .02, 1.52, .04, .024, .42)
    T = n * h; D = n * d; box(0, D + .8, T - .1, 1.9, 1.7, .1, .14); [box(s * .86, 0, -1, .2, 13, 7, w) for s in (-1, 1)]; stairs_things(); [box(s * .74, 2, -1, .03, 9, 1.0 + 0, .1) for s in ()]
    wall(-.9, .9, T, T + 2.6, D + 1.6, w, [(-.45, .45, T, T + 2.05)]); g, leaf = door(0, D + 1.55, .9, 2.05, m=mat(.10, .35), opened=opened, knob=True); g.location.z = T
    if plate: box(.0, D + 1.50, T + 1.35, .36, .02, .20, mat(.75, .3, metal=1)); 
    for s in (-1, 1): rod((s * .68, 0, .95), (s * .68, D, .95 + T), .025, .5); [rod((s * .68, i * d, .95 + i * h), (s * .75, i * d, .9 + i * h), .012, .4) for i in range(1, n, 4)]
    box(0, 2, T + 2.6, 2, 9, .1, .2); box(0, -2.2, -.1, 1.9, 4.4, .1, mat(.10, .35, noise=.3, scale=3)); s = {'leaf': leaf, 'step': lambda i: (i * d + d * .5, (i + 1) * h)}
    s['in'] = lamp(.1, D + 2.6, T + 1.7, top, .2); quad([(-1.5, D + 3.6, T), (1.5, D + 3.6, T), (1.5, D + 3.6, T + 2.5), (-1.5, D + 3.6, T + 2.5)], mat(.6, .9)); s['land'], s['b'] = bulb(0, D * .55, T + 1.9, light, .7) if light else (None, None); lamp(.35, -2.9, 2.5, 34, .3); s['T'] = T; s['D'] = D; return s
def corridor(light=60, gap=True, open3=0, glow3=0):
    """The landing in Theo's house: doors 3 and 4 in the wall opposite the camera."""
    room(7.4, 2.2, 2.75, .24, .10, holes=[(-1.95, -1.0, 0, 2.08), (1.0, 1.95, 0, 2.08)]); s = {}; m = mat(.13, .4)
    s['g3'], s['d3'] = door(-1.475, 2.15, num='3', m=m, opened=open3); s['g4'], s['d4'] = door(1.475, 2.15, num='4', m=m)
    [box(x, 1.75, .003, .8, .45, .02, mat(.07, 1)) for x in (-1.475, 1.475)]; s['l'], s['b'] = bulb(0, .9, 2.25, light, .5); box(-3.3, 1.8, 0, .3, .3, .35, mat(.2, .6)); [rod((-3.3, 1.8, .35), (-3.3 + .35 * math.cos(a), 1.8 + .25 * math.sin(a), 1.15 + .15 * math.sin(3 * a)), .012, mat(.10, .5), .05) for a in np.linspace(0, 6, 9)]
    landing_things(); box(-1.475, 2.9 + 1.2, 0, 3.6, 3.6, .01, .1); return s
def flat3(light=60):
    """The room of the third: a bed that is made, a shelf with fourteen boxes, a map of the lamps, a table."""
    room(6, 4.4, 2.75, .22, .10, holes=[(1.2, 2.4, .9, 2.2)]); frame(1.2, 2.4, .9, 2.2, 4.4); s = {}
    box(-2.25, 3.4, .28, 1.0, 1.9, .14, WOOD(.12)); box(-2.25, 3.4, .42, .96, 1.86, .16, .55, bevel=.05); box(-2.25, 3.1, .56, 1.0, 1.3, .05, .22, bevel=.02); box(-2.25, 4.05, .58, .6, .36, .12, .8, bevel=.05); [box(a, b, 0, .06, .06, .3, .1) for a in (-2.7, -1.8) for b in (2.5, 4.3)]
    box(-.45, 4.18, 1.45, 2.1, .24, .04, WOOD(.25)); [box(-1.38 + i * .143, 4.16, 1.49, .11, .11, .17, mat(.62 if i % 2 else .5, .8)) for i in range(13)]; box(.52, 4.16, 1.49, .11, .11, .17, mat(.95, .7, emit=.10))
    q = 4.24; box(-.35, q, 1.85, 1.7, .02, .62, .72); box(-.35, q - .02, 2.12, 1.6, .005, .012, .15); box(-.35, q - .02, 2.22, 1.6, .005, .012, .15)
    for i in range(14): x = -1.05 + i * .108; z = 2.02 if i % 2 else 2.34; [box(x + a * .022, q - .02, z + b * .022, .012, .006, .012, .05) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1), (.7, .7), (-.7, .7), (.7, -.7), (-.7, -.7))]
    s['l'], s['b'] = bulb(.6, 2.2, 2.0, light, .75); box(-2.86, 1.6, 1.5, .02, .3, .02, .3); return s
def booth(x=0, y=0, light=60, off=False):
    """The telephone box, glass on three sides."""
    m = mat(.06, .4); w = .5; [box(x + a * w, y + b * w, 0, .07, .07, 2.3, m) for a in (-1, 1) for b in (-1, 1)]; box(x, y, 2.3, 1.12, 1.12, .24, m); text('TELEPHONE', x, y - .57, 2.42, .15, mat(.9, emit=1.5)); box(x, y, 0, 1.1, 1.1, .06, .12)
    for a in (-1, 1): [box(x + a * w, y, z, .04, 1., .04, m) for z in (.35, 1.0, 1.65)]; g = glass(-.48, .48, .06, 2.3, 0); g.location = (x + a * w, y, 0); g.rotation_euler = (0, 0, pi / 2)
    [box(x, y + w, z, 1., .04, .04, m) for z in (.35, 1.65)]; box(x, y + w - .06, 1.0, .36, .16, .62, mat(.04, .3, metal=1)); rod((x - .02, y + w - .15, 1.42), (x - .02, y + w - .17, 1.42), .09, .7); l = lamp(x, y, 2.22, light, .25); q = box(x, y, 2.28, .8, .8, .02, mat(1., emit=6 if light else .01)); q.visible_shadow = False
    def cord(a, b, sag=.25, m=mat(.03, .4)): return tube([tuple(Vector(a).lerp(Vector(b), u) + Vector((0, 0, -sag * math.sin(pi * u)))) for u in np.linspace(0, 1, 16)], .012, m)
    return l, cord
def handset(m=.03): m = mat(m, .3); return group([rod((0, 0, -.10), (0, 0, .10), .018, m), ball(0, .025, .10, .036, m), ball(0, .025, -.10, .036, m)])
def bar_set():
    room(8, 5, 3, .17, .07, dado=True); box(1.3, 3.5, 0, 4.6, .6, 1.08, WOOD(.12)); box(1.3, 3.45, 1.08, 4.8, .75, .06, mat(.10, .15)); shelf(1.3, 4.7, 4.4, 2.5, .25, 4, books=False, m=WOOD(.10)); r = random.Random(2)
    for i in range(3):
        for k in range(26): rod((-.8 + k * .165, 4.66, .65 + i * .625), (-.8 + k * .165, 4.66, .85 + i * .625), .035, mat(r.choice((.08, .2, .5)), .1), .022, 8)
    text('BAR', -2.4, 4.85, 2.1, .7, mat(RED, emit=7)); lamp(-2.4, 4.3, 2.1, 25, .3, c=(1, .25, .25)); [bulb(x, 3.3, 2.1, 26, .9) for x in (.1, 1.7, 3.2)]; [group([rod((0, 0, 0), (0, 0, .72), .03, .3), rod((0, 0, .70), (0, 0, .76), .17, mat(RED, .4)), rod((0, 0, 0), (0, 0, .03), .18, .2)], x, 2.85) for x in (-.4, .6, 1.6, 2.6)]
def yard(cut=False, sway=0):
    """Behind the cafe: a cherry tree against the wall of Theo's house."""
    box(0, 4, -.1, 22, 16, .1, mat(.10, .6, wet=True, scale=.8)); yard_things(); facade(-9, .4, 7.4, 3, 71, lit=.25, c=.14, foot=0); facade(1.0, 9, 6.2, 3, 72, lit=0, c=.17, skip=(0,), foot=0); old = set(bpy.data.objects); r = random.Random(5)
    if cut: rod((-.6, 4, 0), (-.6, 4, .42), .34, mat(.10, .9), .30, 20); rod((-.6, 4, .42), (-.6, 4, .425), .29, .6, n=20); return None, None
    def grow(p, d, L, rad, n):
        q = p + d * L; rod(p, q, rad, mat(.045, .9), rad * .72, 8); out = []
        if n == 0: return [q]
        for _ in range(3 if n > 1 else 2): e = (d + Vector((r.uniform(-.8, .8), r.uniform(-.55, .55), r.uniform(-.1, .5)))).normalized(); out += grow(q, e, L * r.uniform(.62, .8), rad * .62, n - 1)
        return out
    tips = grow(Vector((0, 0, 0)), Vector((.05, 0, 1)), 1.35, .17, 4)
    for tone in (.10, .20, .34):   # the last leaves of the autumn hang under the twigs in bunches
        V, F = [], []
        for p in tips:
            for _ in range(5):
                c = p + Vector((r.gauss(0, .13), r.gauss(0, .11), r.gauss(-.05, .09))); u = Vector((r.uniform(-1, 1), r.uniform(-.5, .5), r.uniform(-1.4, -.2))).normalized() * r.uniform(.05, .085); w = u.cross(Vector((r.uniform(-.4, .4), 1, r.uniform(-.4, .4)))).normalized() * u.length * .42; k = len(V); V += [tuple(c - u), tuple(c + w), tuple(c + u), tuple(c - w)]; F.append((k, k + 1, k + 2, k + 3))
        me = bpy.data.meshes.new('leaves'); me.from_pydata(V, [], F); link('leaves', me, mat(tone, .9))
    g = group([o for o in bpy.data.objects if o not in old and o.parent is None], -.6, 4, 0); return g, tips
def drawers(x, y, rows=9, cols=8, w=.5, h=.27, rz=0, blank=None, m=None):
    """A wall of filing drawers with labels."""
    m = m or mat(.20, .4); o = [box(cols * w / 2, .3, 0, cols * w + .1, .6, rows * h + .15, .08)]; d = {}
    for i in range(cols):
        for j in range(rows):
            g = group([box(0, 0, 0, w - .03, .03, h - .03, m), box(0, -.02, h * .42, .17, .01, .075, .8 if (i, j) != blank else .06), rod((-.05, -.045, h * .26), (.05, -.045, h * .26), .009, mat(.7, .2, metal=1), n=6)], (i + .5) * w, -.01, .06 + j * h); d[i, j] = g; o.append(g)
    return group(o, x, y, 0, rz), d
