"""The nights: short shots before and after what somebody plays there, and the places themselves for stills.py."""
from sets import *
from shots import shot
from days1 import cafe
P_ = Person
def third(**k): return P_('third', 'long', .24, .06, **k)
CREAM = lambda: mat((.82, .80, .74), .22)
def fuse(n='', k=1., lying=False, worn=False):
    """A screw-in porcelain fuse, seen from its round face."""
    c = mat(.42, .5, noise=.4, scale=30) if worn else CREAM(); o = [rod((0, 0, 0), (0, .5, 0), .42, c, .42, 24), rod((0, -.16, 0), (0, 0, 0), .34, c, .42, 24), rod((0, .5, 0), (0, .8, 0), .30, mat(.55, .3, metal=1), .28, 20), rod((0, -.20, 0), (0, -.16, 0), .21, mat(.05, .3), .21, 20)]
    if n: o.append(text(n, 0, -.21, 0, .30, mat(.95, emit=.25)))
    g = group(o); g.scale = (k,) * 3
    if lying: g.rotation_euler = (.0, .3, .5)
    return g
SOCK = [(-.81, 'STAIRS'), (-.27, 'OFFICE'), (.27, 'ADA'), (.81, '')]
def board(k=.42, fuses=()):
    """The fuse board: four sockets on a black plate, three with a label. One unit is k metres."""
    o = [box(0, .06, -.62, 2.35, .08, 1.36, mat(.045, .35), bevel=.03), box(0, .02, .52, 2.35, .06, .05, mat(.35, .3, metal=1))]
    for i, (x, w) in enumerate(SOCK):
        o += [box(x, .0, -.24, .46, .08, .50, CREAM(), bevel=.05), rod((x, -.09, 0), (x, -.02, 0), .20, mat(.30, .35, metal=1), .20, 24), rod((x, -.095, 0), (x, -.088, 0), .165, mat(.008, .6), .165, 24), box(x, .0, -.53, .44, .02, .15, .72 if w else .10)]
        if w: o.append(text(w, x, -.02, -.455, .105, mat(.02)))
        else: o += [box(x - .02, -.012, -.50, .30, .004, .012, .22), box(x + .05, -.012, -.45, .20, .004, .010, .20)]   # a label nobody can read any more
        if i in fuses: f = fuse(['10', '6', '16', ''][i], .40, worn=i == 3); f.location = (x, -.16, 0); o.append(f)
    o += [rod((x, .02, .57), (x, .02, 1.6), .022, .16) for x, _ in SOCK]; g = group(o); g.scale = (k,) * 3; return g
def jar(c=.10, h=.17): return group([rod((0, 0, 0), (0, 0, h), .055, mat(c, .12), .055, 14), rod((0, 0, h), (0, 0, h + .025), .050, .6, .050, 14), box(0, -.056, h * .3, .06, .004, .06, .78)])
def bulbbox(): return group([box(0, 0, 0, .11, .11, .17, mat(.62, .9)), rod((0, -.057, .09), (0, -.054, .09), .035, .2, n=12)])
def cellar(light=0, fuses=(), drawer=0, loose=(), cat_=False):
    """Fourteen metres of cellar under your house: the steps, jars, coal, a bicycle, a bench, the fuse board."""
    s = {}; r = random.Random(8); B = 3.0; w = wallmat(.22, .75, 11, 1.0, .9)
    wall(-7.4, 7.4, 0, 2.5, B, w, [(.55, 1.45, 1.75, 2.2)]); box(0, 1.2, -.1, 15, 4.4, .1, mat(.13, .5, noise=.5, scale=1.4)); box(0, 1.6, 2.5, 15, 3.4, .1, mat(.10, .9))
    for x in (-5.0, -2.05, 2.45, 5.05): box(x, B - .22, 0, .34, .5, 2.5, w)
    [box(x, 1.5, 2.36, .16, 3.2, .16, WOOD(.12)) for x in np.arange(-6.6, 7, 1.65)]; [rod((-7.3, B - .28 - i * .16, 2.18 - i * .13), (7.3, B - .28 - i * .16, 2.18 - i * .13), .045 - i * .014, mat(.24 + i * .1, .4)) for i in range(2)]; [rod((x, B - .28, 2.10), (x, B - .28, 2.26), .062, .32) for x in (-3.6, -.9, 1.9, 3.8, 6.4)]
    # the window: bars, wet glass, a little of the street
    frame(.55, 1.45, 1.75, 2.2, B, m=.08, bars=(3, 0), pane=False); quad([(.4, B + .5, 1.6), (1.6, B + .5, 1.6), (1.6, B + .5, 2.4), (.4, B + .5, 2.4)], mat(.30, emit=.008))
    # the steps on the left
    for i in range(9): box(-6.75, 1.0 + i * .24, 0, 1.25, .26, .26 * (i + 1), mat(.24, .7, noise=.4, scale=3)); 
    rod((-6.05, .95, .85), (-6.05, B - .05, 2.45), .028, .45); [rod((-6.05, 1.0 + i * .62, .26 + i * .6), (-6.05, 1.0 + i * .62, .92 + i * .5), .018, .4) for i in range(3)]
    # Ada's jars
    g = [box(-3.55, B - .30, z, 2.4, .36, .035, WOOD(.24)) for z in (.42, .92, 1.42, 1.90)] + [box(x, B - .30, 0, .05, .36, 2.0, WOOD(.2)) for x in (-4.72, -2.38)]
    for z in (.455, .955, 1.455):
        x = -4.55
        while x < -2.5:
            if not (z > .9 and z < 1 and -3.55 < x < -3.05) and r.random() < .9: put(jar(r.choice((.05, .10, .30, .16)), r.choice((.15, .18, .21))), x, B - .34 + r.uniform(-.05, .05), z, r.uniform(-.5, .5))
            x += r.uniform(.13, .19)
    put(basket(.3, 3, .5), -4.2, B - .75, 0); put(bucket(), -2.75, B - .85, 0); [put(bulbbox(), -4.45 + i * .125, B - .32, 1.935) for i in range(14)]
    # coal behind boards, a shovel, a sack with the cat
    [ball(r.uniform(-1.75, -.35), B - r.uniform(.15, .75), r.uniform(.02, .10) + .5 * math.exp(-((x_ := r.uniform(-.6, .6)) ** 2) * 4) * r.random(), r.uniform(.07, .13), mat(.05, .25), (1, 1, .8)) for _ in range(110)]; [box(-1.05, B - .92, .02 + i * .16, 1.75, .035, .14, WOOD(.26), ry=.012 * (i - 1)) for i in range(3)]
    group([rod((0, 0, 0), (0, 0, 1.15), .017, WOOD(.35)), box(0, 0, -.26, .24, .03, .30, mat(.22, .4, metal=.8), rx=.12)], -1.72, B - 1.0, .30).rotation_euler = (.12, .10, 0); put(sack(.40), -.02, B - .55, 0); put(sack(.30), .30, B - .45, 0, .6)
    # two hooks and the pale shape of a ladder that hangs there no more; somebody counted in chalk
    y = B - .098; pale = mat(.40, .95, noise=.25, scale=6); [box(x, y, .42, .055, .004, 1.72, pale) for x in (1.62, 2.02)]; [box(1.82, y, .58 + i * .26, .40, .004, .035, pale) for i in range(6)]; [rod((x, B - .24, 1.60), (x, B - .08, 1.62), .014, mat(.6, .3, metal=1)) for x in (1.62, 2.02)]
    for i in range(11): u, v = i % 4, i // 4; [box(.66 + u * .19 + k * .030, y, 1.36 - v * .20, .010, .004, .12, .85) for k in range(4)]; box(.705 + u * .19, y, 1.36 - v * .20 + .052, .14, .004, .011, .85, ry=.5)
    put(bike(.12), .92, B - .62, 0, .03, .82); put(boxes(4), 1.95, B - .55, 0, .2, .8)
    # the bench
    box(3.72, B - .45, .80, 2.0, .72, .07, WOOD(.28)); [box(x, B - .45, 0, .09, .62, .80, WOOD(.2)) for x in (2.82, 4.62)]; box(3.72, B - .2, .22, 1.7, .4, .04, WOOD(.2)); q = .30 * drawer; box(4.15, B - .79 - q, .60, .72, .04, .18, WOOD(.34), bevel=.008); ball(4.15, B - .83 - q, .69, .028, mat(.6, .3, metal=1))
    if drawer: [box(4.15 + a * .33, B - .64 - q / 2, .61, .025, .30, .14, WOOD(.30)) for a in (-1, 1)]; box(4.15, B - .64 - q / 2, .61, .66, .30, .02, WOOD(.22)); box(3.98, B - .92, .62, .16, .14, .13, mat(.5, .8))
    for i, at in enumerate(((-3.30, B - .36, 1.03, .13), (4.28, B - .95, .76, .13), (.02, B - .62, .66, .13))):
        if i in loose: f = fuse(['10', '6', '16'][i], at[3]); f.location = at[:3]; f.rotation_euler = (-.25, .2 - .3 * i, .15)
    if cat_: g = put(cat(.05), .02, B - .70, .52, pi + .2); g.scale = (1.35,) * 3
    box(3.25, B - .50, .87, .46, .24, .20, mat(RED, .5), bevel=.015); rod((3.10, B - .5, 1.12), (3.40, B - .5, 1.12), .014, .5)
    box(3.72, B - .10, 1.12, 1.7, .04, .72, WOOD(.17)); [rod((3.02 + i * .20, B - .08, 1.74 - .1 * (i % 2)), (3.02 + i * .20 + (.04 if i % 3 else 0), B - .08, 1.30 + .09 * (i % 3)), .016 + .008 * (i % 2), mat((.5, .3, .62)[i % 3], .35, metal=.6), .010, 8) for i in range(8)]; put(bottle(.26, .05), 4.42, B - .35, .87); put(bucket(.3), 3.2, B - .45, .26); [put(jar(.35, .10), 3.75 + i * .14, B - .28, .87) for i in range(3)]
    # the fuse board and the meter
    b = board(.40, fuses); b.location = (5.98, B - .15, 1.42); put(meter(), 6.88, B - .09, 1.15); s['board'] = b; box(6.0, B - .4, 0, .5, .36, .36, WOOD(.24))
    put(wallclock(2, 10), -5.52, B - .10, 1.75); [rod((x, 1.4, 2.36), (x, 1.4, 1.98), .007, .05) for x in (-3.4, 3.6)]; s['bulbs'] = [ball(x, 1.4, 1.95, .05, mat(1., emit=14) if light else mat(.45, .1)) for x in (-3.4, 3.6)]
    if light: s['l'] = [lamp(x, 1.3, 1.86, light, .06) for x in (-3.4, 3.6)]
    for o in s['bulbs']: o.visible_shadow = False
    litter(-7, 7, .3, 1.9, 60, 5); lamp(1.0, B + .4, 2.1, 5, .2)
    return s
def flame(power=9, h=.15): 
    """A candle in a small dish, as one thing that can be carried."""
    old = set(bpy.data.objects); l, f = candle(0, 0, .012, h, power); rod((0, 0, 0), (0, 0, .012), .075, .55, .085, 18); return group([o for o in bpy.data.objects if o not in old]), l
def shiver(l, w): return lambda t: setattr(l.data, 'energy', w * (1 + .10 * math.sin(t * 9) + .07 * math.sin(t * 23 + 1)))
def windows(s, on):
    for i in range(3):
        for m in bpy.data.materials:
            if m.use_nodes and any(o.active_material == m for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('q')) and next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None) and next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value > .5: s.setdefault('wm', []).append(m)
        break
    def go(k): [setattr(next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'], 'default_value', 1.3 * k) for m in s['wm']]
    return go

# ---- the first night: fuses
@shot(8, spp=6)
def n1_dark():
    s = third_street(lit=(0, 1, 2)); win = windows(s, 1); a = P_('woman', 'coat', .32, wide=.86); u = umbrella(.10); a.hold(u, 'r', (0, 0, .1)); look((1.3, -8.2, 1.7), (1.0, 3, 2.75), 27)
    def up(t):
        k = 1 if t < 3 else 0 if t < 3.25 else .8 if t < 3.5 else 0; win(k); s['lamps'][1].power(k)
        if t < 3.4: a.walk(-3.4 + t * 1.05, -.2, pi / 2, t * 1.8, rh=(.12, .25, 1.35))
        else: a.pose(.17, -.2, .35, look=-.1, nod=-.35, rh=(.12, .25, 1.35))
    return up
@shot(9, spp=6, gain=1.35)
def n1_ada():
    T_, D_ = 13 * .19, 13 * .27; s = stairs(0, light=0, opened=1.25); a = P_('ada', 'dress'); c, l = flame(.5); a.hold(c, 'r', (.04, .14, .02)); sh = shiver(l, .5); lamp(.3, -1.6, 2.3, 34, .3); lamp(-.5, D_ - .7, T_ + 2.2, 1.6, .3); T, D = s['T'], s['D']; look((.05, -1.9, 1.75), (0, D, T + .75), 37)
    def up(t): u = ease(span(t, 0, 1.6)); a.pose(mix(-.05, .02, u), D + mix(1.3, .28, u), pi, z=T, lean=.10 + .06 * u, rh=(.26, .36, 1.22), lh=(-.34, .30, .98) if t < 4.6 else (-.22, .55, 1.0 + .05 * math.sin(t * 6) * (t < 7)), nod=.16, look=.0); sh(t)
    return up
def my_arm(c):
    """Whoever looks down the stairs: only the right sleeve and the hand that carries the candle. A candle doesn't come along by itself."""
    import bmesh, framing; from people import BONES; p = P_('theo', 'shirt', .30); p.hold(c, 'r', (-.01, .085, .015)); c.scale = (.8,) * 3; p.draw(.06, -.74, 0, z=-.45, rh=(.25, .52, 1.20), lh=(-.25, 0, .86)); arm = [i for i, b in enumerate(BONES) if b.endswith('.R') and any(w in b for w in ('arm', 'wrist', 'hand', 'finger', 'metacarpal'))]
    for q, o in p.obs:
        keep = q.w[:, arm].sum(1) > .6; m = bmesh.new(); m.from_mesh(o.data); m.verts.ensure_lookup_table(); bmesh.ops.delete(m, geom=[v for v in m.verts if not keep[v.index]], context='VERTS'); m.to_mesh(o.data); m.free()
    if p.skirt: p.skirt.hide_render = True
    p.root.location += Vector((-.05, .20, -.50)); framing.ALL.remove(p); return p
@shot(8, spp=8)
def n1_down():
    """Down the cellar steps. The candle is ours; the two lights at the bottom are not."""
    n = 9; h, d = .21, .28; w = wallmat(.24, .6, 4, 1.0, .9)
    for i in range(n): box(0, i * d, -(i + 1) * h - .5, 1.5, d, .5, WOOD(.26) if i != 2 else WOOD(.38), ry=.03 if i == 2 else 0); box(0, i * d + d / 2, -(i + 1) * h - .02, 1.5, .03, .022, .5)
    Z = -n * h; box(0, 5, Z - .1, 6, 5.4, .1, mat(.16, .45, noise=.4, scale=2)); [box(q * .86, 1.1, Z - .5, .2, 3.6, 5.5, w) for q in (-1, 1)]; wall(-3, 3, Z, Z + 2.4, 5.6, w); [box(q * 1.9, 3.0, Z, 2.0, .2, 2.4, w) for q in (-1, 1)]; box(0, 2.4, Z + 2.15, 1.6, .16, .16, WOOD(.14)); put(boxes(3), -.55, 5.0, Z, .1); put(sack(.36), .45, 5.0, Z); g = put(cat(.05), .42, 4.72, Z + .02, pi); g.scale = (2.3,) * 3
    rod((.70, -.3, .72), (.70, n * d, .72 + Z), .026, .5); eyes = [o for o in g.children if o.name.startswith('ball')][-2:]; [o.data.materials.clear() or o.data.materials.append(mat(1., emit=5)) for o in eyes]; [setattr(o, 'scale', (1.5,) * 3) for o in eyes]; c, l = flame(5, .11); arm_ = my_arm(c).root; z0 = arm_.location.z; sh = shiver(l, 4); look((0, -.75, 1.15), (0.02, 2.6, -1.0), 30); lamp(-.2, 3.4, Z + 1.9, 13, .3)
    def up(t):
        arm_.location.z = z0 + .007 * math.sin(t * 1.7); sh(t); on = t > 2.4 and not 4.4 < t < 4.6 and not 6.6 < t < 6.8
        for e in eyes: e.hide_render = not on
    return up
@shot(7.5, spp=8)
def n1_hand():
    """By the fuse board: out of the dark comes a hand with the last fuse. Nothing else of anybody."""
    cellar(0, (0, 1, 2)); p = third(); f = group([fuse('', .11, worn=True)]); p.hold(f, 'r', (0, .02, .07), (0, 0, -.5)); c, l = flame(9); c.location = (6.62, 2.2, .98); box(6.62, 2.25, .62, .5, .3, .35, WOOD(.3)); sh = shiver(l, 9); lamp(5.9, .6, 2.0, 7, .3); look((6.0, .9, 1.46), (6.0, 3, 1.38), 32)
    def up(t):
        u = ease(span(t, 1.8, 4.6)); p.pose(mix(4.2, 4.90, u), 2.42, pi / 2, lean=.10, nod=.1, lh=(-.24, .06, .84), rh=(.10, mix(.40, .74, u), mix(1.24, 1.34, u))); sh(t)
        if 1.2 < t < 2.0: l.data.energy *= .45   # a breath of air before anything can be seen
    return up
@shot(6.5, spp=8)
def n1_turn():
    """The candle is turned round. The hem of a long coat and a heel go out of its light, and then there is only the cellar."""
    cellar(0, (0, 1, 2)); p = third(); l = lamp(4.6, 1.0, 1.0, 26, .05); sh = shiver(l, 26); look((5.7, .55, 1.20), (1.5, 1.75, -.22), 30)
    def up(t):
        sh(t); u = span(t, .1, 2.9)
        if t < 2.9: p.walk(2.9 - u * 3.0, 1.62, -pi / 2, t * 1.55, stride=.30)
        else: p.pose(-9, 1.7, 0)
    return up
@shot(8, spp=6)
def n1_light():
    """The light is back and nobody is there. Wet footprints lead to the wall where the ladder used to hang."""
    s = cellar(60, (0, 1, 2, 3)); wet = mat(.62, .25)
    for i in range(7):
        x = 4.3 - i * .38; y = 1.35 + i * .13 + (.10 if i % 2 else -.10); g = group([rod((0, 0, 0), (0, 0, .003), .052, wet, n=16), rod((-.17, 0, 0), (-.17, 0, .003), .062, wet, n=16), box(-.10, 0, 0, .14, .095, .003, wet), rod((.08, 0, 0), (.08, 0, .003), .046, wet, n=16)]); put(g, x, y, .002, -.32, 1.25)
    g = put(cat(.05), .55, 1.25, 0, -1.2, 1.3); look((2.9, -2.6, 1.75), (1.95, 3, .58), 27)
    def up(t): k = flick(t, .8, True); [setattr(l.data, 'energy', 60 * k) for l in s['l']]; [setattr(b, 'hide_render', k < .5) for b in s['bulbs']]
    return up
@shot(9, spp=6)
def n1_lamp():
    """The lamp under the window is lit. A ladder leans on it, and once the light blinks there is none."""
    s = third_street(lit=(0, 2)); win = windows(s, 1); L = s['lamps'][1]; la = ladder(3.1, c=.62); la.location = (1.62, -.42, 0); la.rotation_euler = (-.17, 0, 0); parts = la.children_recursive; look((1.6, -7.4, 1.6), (1.35, 3, 2.35), 27)
    def up(t):
        k = flick(t, 1.3, True) if t < 5 else 0 if t < 5.35 else .7 if t < 5.5 else 0 if t < 5.9 else 1; L.power(k); win(1); [setattr(o, 'hide_render', t > 5.35) for o in parts]
    return up

# ---- the second night: after closing time
GUESTS = dict(rufus=('apron', .30), nora=('coat', .36), abel=('jacket', .24), otis=('jacket', .16), dario=('jacket', .30))
SEATS = [-2.30, -1.22, .10, 1.32, 2.38]
def parlour(order, night=True):
    """The café after closing time, seen from behind the counter: five guests at three tables."""
    s = cafe(night=night, counter=False, tvset=True, wall_tv=False, lampon=False); 
    for o in [o for o in bpy.data.objects if o.parent is None and o.type == 'EMPTY' and o.children and abs(o.location.y - 3.3) < .5 and abs(o.location.x) < 2.4]: [setattr(c, 'hide_render', True) for c in o.children_recursive]; o.hide_render = True
    for o in list(bpy.data.objects):   # what stood on the two old tables
        if o.parent is None and (.70 < o.location.z < .80 or o.name.startswith('tube') and abs(o.location.z - .82) < 1e-4) and o.location.y < 4: o.hide_render = True; [setattr(c, 'hide_render', True) for c in o.children_recursive]
    for x, r in ((-1.76, .50), (.10, .40), (1.85, .50)): round_table(x, 2.05, r, .74, .20); put(candle_glass(), x, 2.22, .74)
    s['l'] = [bulb(x, 2.35, 2.12, 17, .78) for x in (-1.76, .10, 1.85)]; P = {}
    for i, n in enumerate(order): coat, tone = GUESTS[n]; chair(SEATS[i], 2.72, pi); P[n] = P_(n, coat, tone, mood='smile' if n in ('abel', 'nora') else 'calm', wide=.86 if n == 'nora' else 1.)
    s['P'] = P; lamp(-1.8, -1.2, 2.3, 26, .4); lamp(2.2, -1.6, 2.3, 14, .4); look((0, -2.35, 1.62), (0, 2.6, .98), 29); return s
def candle_glass(): return group([rod((0, 0, 0), (0, 0, .09), .036, mat(RED, .2), .042, 14), ball(0, 0, .11, .012, mat(1., emit=20), (1, 1, 2))])
def chatter(s, order, secs):
    """Everybody a little alive, and after secs exactly as at the start."""
    w = 2 * pi / secs
    def up(t):
        for i, n in enumerate(order):
            a = math.sin(w * t + i * 1.7); b = math.sin(2 * w * t + i * 2.3); side = (.35, -.35, 0, .35, -.35)[i]; hand = n in ('abel', 'rufus') and .5 + .5 * a
            s['P'][n].sit(SEATS[i], 2.62, pi - side * .5, .46, lean=.12 + .03 * a, look=side * .5 + .12 * b, nod=.05 + .05 * a, lh=(-.20, .44, .80), rh=(.18, .42, .82 + .22 * hand) if hand else (.20, .44, .80), lf=(-.12, .3, .07), rf=(.12, .3, .07))
    return up
ORDER_A, ORDER_B = ['rufus', 'nora', 'abel', 'otis', 'dario'], ['dario', 'otis', 'rufus', 'nora', 'abel']
@shot(8, spp=10, gain=1.25, loop=True)
def n2_loop_a(): return chatter(parlour(ORDER_A), ORDER_A, 8)
@shot(8, spp=10, gain=1.25, loop=True)
def n2_loop_b(): return chatter(parlour(ORDER_B), ORDER_B, 8)
@shot(8, spp=6)
def n2_sign():
    s = third_street(lit=(0, 1)); w = P_('iris', 'apron', .30, wide=.86); sg = group([box(0, 0, -.13, .56, .025, .26, .85), text('OPEN', 0, -.02, 0, .15, mat(.02)), text('CLOSED', 0, .02, 0, .125, mat(RED), rz=pi), tube([(-.2, 0, .13), (0, 0, .30), (.2, 0, .13)], .008, .1)], -4.45, 2.80, 1.66); sg.scale = (1.35,) * 3; A = P_('rufus', 'apron', .3); C = P_('abel', 'jacket', .24, mood='smile'); A.sit(-6.12, 4.5, pi / 2 - .3, lh=(-.18, .42, .80), rh=(.18, .42, .80)); C.sit(-3.10, 4.5, -pi / 2 + .2, lh=(-.18, .42, .80), rh=(.18, .42, .84)); lamp(-4.6, -.6, 2.6, 22, .3); look((-4.6, -3.0, 1.5), (-4.75, 3, 1.40), 36)
    def up(t):
        u = ease(span(t, .9, 1.8)); sg.rotation_euler.z = pi * u + .12 * math.sin(t * 6) * math.exp(-max(0, t - 1.8) * 1.5) * (t > 1.8); v = ease(span(t, 2.3, 3.0)); k = span(t, 4.8, 5.2) * (1 - span(t, 7.2, 7.8))
        w.pose(-5.15, 2.42, mix(.7, pi - .35, v), lh=(-.26, .3, 1.0), rh=(.10, .44, 1.62) if t < 2.1 else (.32, .40, 1.25 + .14 * k * math.sin(t * 7)) if k else (.22, .1, .86), nod=.02)
    return up
@shot(9, spp=6, gain=1.25)
def n2_apron():
    s = parlour(ORDER_A); f = chatter(s, ORDER_A, 9); w = P_('iris', 'apron', .30, wide=.86, mood='smile'); box(1.0, -.02, 0, 7, .7, 1.02, WOOD(.14)); box(1.0, -.02, 1.02, 7, .82, .05, mat(.12, .95)); [put(cup(), -.9 + i * .22, .05, 1.07) for i in range(4)]
    cl = mesh_cloth(); look((.1, -1.95, 1.62), (-.15, 2, 1.18), 27)
    def up(t):
        f(t); u = span(t, 3.0, 3.9); w.pose(-.75, .62, pi - .2 + .1 * math.sin(t), rh=(mix(-.10, .30, ease(u)), .56, 1.16) if t < 4.1 else (.24, .30, 1.10), lh=(-.26, .34, 1.12), nod=.05, look=.1 * math.sin(t * 1.3))
        q = ease(u); cl.location = (mix(-.98, .55, q), -.24, 1.08); cl.rotation_euler = (0, 0, .25 + .5 * q); cl.scale = (1, 1, .45)
    return up
def mesh_cloth():
    return group([box(0, 0, 0, .40, .28, .05, mat(.72, .95, noise=.2, scale=6), bevel=.02), box(.02, .02, .05, .32, .20, .05, mat(.66, .95), bevel=.02), tube([(.18, 0, .04), (.32, .05, .02), (.40, -.04, .02)], .012, .6), tube([(-.18, 0, .04), (-.32, -.05, .02), (-.42, .04, .02)], .012, .6)])
@shot(11, spp=6)
def n2_book():
    """A table that rocks, a book of debts, and what the book is really good for."""
    s = cafe(night=True, counter=True, lampon=True, tvset=True); [setattr(c, 'hide_render', True) for o in bpy.data.objects if o.parent is None and (.70 < o.location.z < .80 or o.name.startswith('tube') and abs(o.location.z - .82) < 1e-4) and o.location.y < 4 for c in (o, *o.children_recursive)]
    for o in [o for o in bpy.data.objects if o.parent is None and o.type == 'EMPTY' and o.children and abs(o.location.y - 3.3) < .5 and abs(o.location.x) < 1.5]: [setattr(c, 'hide_render', True) for c in o.children_recursive]
    T = group([box(0, 0, .70, 1.0, .62, .045, WOOD(.34)), *[box(a * .43, b * .25, .02 if (a, b) == (1, -1) else 0, .055, .055, .70, WOOD(.26)) for a in (-1, 1) for b in (-1, 1)], put(cup(), -.15, 0, .745), put(cup(), .22, .10, .745)], 0, 2.0); chair(-.95, 2.05, -pi / 2); o = P_('otis', 'jacket', .20, mood='smile'); w = P_('iris', 'apron', .30, wide=.86)
    bk = group([box(0, 0, 0, .20, .27, .05, mat(RED, .6)), box(.004, 0, .008, .19, .26, .034, .8)]); lamp(.4, -.6, 1.5, 24, .3); look((.15, -2.05, 1.18), (.05, 2.2, .82), 29)
    def up(t):
        d = ease(span(t, 4.8, 6.0)); e = ease(span(t, 7.4, 8.4)); k = d * (1 - e); rock = .035 * math.sin(t * 3.4) * (1 - span(t, 6.2, 6.7)); T.rotation_euler = (0, rock, 0); hand = .10 * (t < 3.6) + .0
        o.sit(-.82, 2.02, pi / 2 + .35, .46, lean=.16, look=.2 - .1 * k, nod=.10 + .30 * k, lh=(-.18, .46, .82), rh=(.16, .48, .82 + (.10 * abs(math.sin(t * 3.4)) if t < 3.4 else 0)))
        w.pose(mix(1.05, .86, d), 1.72, -pi / 2 - .35, hip=mix(.94, .42, k), lean=mix(.10, .50, k), nod=.30, lh=(-.10, .34, 1.12) if k < .02 else (-.25, .30, .55), rh=(.06 + .03 * math.sin(t * 9) * (t < 3.2), .36, 1.18) if k < .02 else (.12, .50, mix(1.1, .16, k)), lf=(-.14, .20, .07), rf=(.13, -.24 * k, .07 + .05 * k), kr=(.1, 1, -.6))
        if t < 4.8: bk.location = (.70, 1.60, 1.10); bk.rotation_euler = (.5, 0, 1.0)
        elif t < 6.3: q = d; bk.location = mix((.70, 1.60, 1.10), (.46, 1.72, .012), q); bk.rotation_euler = (.5 * (1 - q), 0, 1.0 - q * .7)
        else: bk.location = (.46, 1.72, .0); bk.rotation_euler = (0, 0, .3)
    return up
@shot(9, spp=6, gain=1.05)
def n2_cup():
    s = cafe(night=True, counter=False, lampon=False, tvset=False); box(0, 1.0, 0, 7, .75, 1.02, WOOD(.14)); box(0, 1.0, 1.02, 7, .86, .05, mat(.09, .95)); [bulb(x, 1.5, 2.1, 27, .8) for x in (-1.2, 1.2)]; w = P_('iris', 'apron', .30, wide=.86, mood='smile'); c = put(cup(), 0, 1.28, 1.07, .3, 1.5); co = [put(group([rod((0, 0, 0), (0, 0, .010), .035, mat(.9, .5, emit=.35), n=18)]), .32 + i * .05, .90 + .03 * i, 1.07 + .010 * i) for i in range(2)]
    [put(cup(), 1.0 + i * .2, 1.15, 1.07) for i in range(4)]; put(news(), -.95, .95, 1.07, .3); lamp(-.5, -.9, 2.0, 30, .3); look((.05, -.95, 1.50), (.0, 1.6, 1.22), 27)
    def up(t):
        u = ease(span(t, .8, 2.2)); y = mix(1.28, .92, u); c.location = (.02, y, 1.07); h = 1 - ease(span(t, 2.4, 3.2)); w.pose(-.05, 1.78, pi, lean=.10 + .16 * u * h, nod=.15 * h, look=.55 * ease(span(t, 5.2, 5.9)) * (1 - ease(span(t, 7.6, 8.4))), rh=(-.02 * h + .30 * (1 - h), mix(.40, .74, u) * h + .42 * (1 - h), 1.14), lh=(-.34, .42, 1.12))
    return up
@shot(10, spp=6)
def n2_coin():
    """Outside, a little later. Somebody in a grey coat stops at the window sill."""
    s = third_street(lit=(1,)); box(-5.6, 2.98, .92, 5.6, .30, .06, .5); p = third(); la = ladder(2.5, c=.5); p.shoulder(la, 'l', L=2.5, back=.55); co = rod((0, 0, 0), (0, 0, .012), .05, mat(1., .2, emit=.5), n=18); w = P_('iris', 'apron', .34, wide=.86); lamp(-4.2, .4, 2.5, 46, .3); look((-4.3, -3.7, 1.5), (-4.75, 3, 1.35), 27)
    def up(t):
        w.pose(-7.0 + .5 * math.sin(t * .5), 5.0, .4 * math.sin(t * .8), lh=(-.2, .4, .9), rh=(.2, .4, .9)); r = span(t, 3.0, 3.9) * (1 - span(t, 5.0, 5.8)); co.hide_render = t < 4.6; co.location = (-4.62, 2.90, .985)
        if t < 2.6: p.walk(-1.9 - t * 1.0, 1.9, -pi / 2, t * 1.75)
        elif t < 6.0: p.pose(-4.5, mix(1.9, 2.2, span(t, 2.6, 3.0)), -pi / 2 + 1.35 * ease(span(t, 2.6, 3.2)) * (1 - ease(span(t, 5.4, 6.0))), rh=(.20, mix(.1, .56, ease(r)), mix(.86, 1.08, ease(r))), nod=.3 * ease(r))
        else: p.walk(-4.5 - (t - 6) * 1.0, 2.0, -pi / 2, t * 1.75)
    return up
