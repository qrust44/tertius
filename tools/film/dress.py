"""Dirt and life: brick and streaked plaster, bins, bags, posters, bicycles, pigeons, and what lies about in every room.
Every prop stands at the origin on z=0 and shows its front to -y; put() moves it where it belongs."""
from kit import *
pi = math.pi
INKS = (.05, .10, .16, .26)

# ---- walls and floors that have been there for a while
def _nodes(name, rough=.88):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = rough
    g = nt.nodes.new('ShaderNodeNewGeometry'); s = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['Position'], s.inputs[0]); a = nt.nodes.new('ShaderNodeMath'); a.operation = 'ADD'; nt.links.new(s.outputs[0], a.inputs[0]); nt.links.new(s.outputs[1], a.inputs[1])
    def vec(kx, kz, off=0):
        c = nt.nodes.new('ShaderNodeCombineXYZ')
        for i, (o, k) in enumerate(((a.outputs[0], kx), (s.outputs[2], kz))): q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = k; q.inputs[2].default_value = off; nt.links.new(o, q.inputs[0]); nt.links.new(q.outputs[0], c.inputs[i])
        return c.outputs[0]
    def noise(v, detail=4): n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = detail; nt.links.new(v, n.inputs['Vector']); return n.outputs[0]
    def ramp(o, a0, a1, b0, b1): r = nt.nodes.new('ShaderNodeMapRange'); [setattr(r.inputs[i + 1], 'default_value', v) for i, v in enumerate((a0, a1, b0, b1))]; nt.links.new(o, r.inputs[0]); return r.outputs[0]
    def mul(x, y): q = nt.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; nt.links.new(x, q.inputs[0]); nt.links.new(y, q.inputs[1]); return q.outputs[0]
    def grey(o): nt.links.new(o, b.inputs['Base Color'])
    return m, nt, s, vec, noise, ramp, mul, grey
def wallmat(c=.13, brick=.4, seed=0, base=1.5, low=.45):
    """Plaster with streaks and a dark foot; where it has fallen off there is brick. brick: 0 none, 1 all of it."""
    key = ('wall', c, brick, seed)
    if key in MATS: return MATS[key]
    m, nt, s, vec, noise, ramp, mul, grey = _nodes('wall'); off = seed * 7.3
    br = nt.nodes.new('ShaderNodeTexBrick'); br.offset = .5; br.inputs['Scale'].default_value = 1; br.inputs['Brick Width'].default_value = .27; br.inputs['Row Height'].default_value = .095; br.inputs['Mortar Size'].default_value = .013; br.inputs['Mortar Smooth'].default_value = .1
    for n, k in (('Color1', 1.0), ('Color2', .62), ('Mortar', .30)): br.inputs[n].default_value = (c * k,) * 3 + (1,)
    nt.links.new(vec(1, 1), br.inputs['Vector']); bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(br.outputs['Color'], bw.inputs[0]); pl = nt.nodes.new('ShaderNodeValue'); pl.outputs[0].default_value = c * 1.25
    cut = 1.2 - brick * 1.1; mask = ramp(noise(vec(.9, 1.1, off), 6), .30 + .40 * cut, .325 + .40 * cut, 0, 1); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'FLOAT'; nt.links.new(mask, mx.inputs[0]); nt.links.new(pl.outputs[0], mx.inputs[2]); nt.links.new(bw.outputs[0], mx.inputs[3])
    v = mul(mx.outputs[0], ramp(noise(vec(4.5, .35, off), 5), .34, .62, .64, 1.14)); v = mul(v, ramp(s.outputs[2], 0, base, low, 1)); v = mul(v, ramp(noise(vec(1.3, 1.3, off + 3), 3), .3, .7, .78, 1.15)); grey(v); MATS[key] = m; return m
def tiles(a=.30, b=.11, size=.42, rough=.35):
    """A floor of two colours, worn."""
    key = ('tiles', a, b, size)
    if key in MATS: return MATS[key]
    m, nt, s, vec, noise, ramp, mul, grey = _nodes('tiles', rough); g = nt.nodes.new('ShaderNodeNewGeometry'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (.01, .01, .5); nt.links.new(g.outputs['Position'], mp.inputs[0]); ch = nt.nodes.new('ShaderNodeTexChecker'); ch.inputs['Scale'].default_value = 1 / size; ch.inputs['Color1'].default_value = (a, a, a, 1); ch.inputs['Color2'].default_value = (b, b, b, 1); nt.links.new(mp.outputs[0], ch.inputs[0]); bw = nt.nodes.new('ShaderNodeRGBToBW'); nt.links.new(ch.outputs[0], bw.inputs[0]); n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.6; n.inputs['Detail'].default_value = 5; nt.links.new(g.outputs['Position'], n.inputs['Vector']); grey(mul(bw.outputs[0], ramp(n.outputs[0], .35, .65, .60, 1.12))); MATS[key] = m; return m
def paint(o, m): o.data.materials.clear(); o.data.materials.append(m); return o
def paper(c=.30, stripe=.80, seed=0):
    """Wallpaper with broad stripes, yellowed under the ceiling and dirty at the skirting."""
    key = ('paper', c, stripe, seed)
    if key in MATS: return MATS[key]
    m, nt, s, vec, noise, ramp, mul, grey = _nodes('paper'); w = nt.nodes.new('ShaderNodeMath'); w.operation = 'PINGPONG'; w.inputs[1].default_value = .14; sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(vec(1, 1), sp.inputs[0]); nt.links.new(sp.outputs[0], w.inputs[0])
    v = ramp(w.outputs[0], .068, .072, c * stripe, c); v = mul(v, ramp(noise(vec(2.2, .5, seed * 5.1), 5), .32, .64, .66, 1.12)); v = mul(v, ramp(s.outputs[2], 1.9, 2.9, 1, .68)); grey(v); MATS[key] = m; return m

# ---- things
def put(g, x, y, z=0, rz=0, k=1): g.location = (x, y, z); g.rotation_euler = (0, 0, rz); g.scale = (k,) * 3; return g
def bin_(full=True, c=.22):
    m = mat(c, .4, metal=.6, noise=.3, scale=5); o = [rod((0, 0, 0), (0, 0, .74), .23, m, .27, 20), *[rod((0, 0, z), (0, 0, z + .02), .262 + .01 * i, c * 1.5, n=20) for i, z in enumerate((.2, .45))]]
    if full: o += [ball(-.05, 0, .80, .20, mat(.035, .25), (1, 1, .7)), box(.12, -.05, .74, .16, .03, .24, .55, rz=.4, ry=.3)]; l = rod((.30, -.16, .02), (.46, -.24, .52), .28, mat(.13, .6), n=20); l.scale.z = .06; l.rotation_euler = (1.25, .2, .5); l.location = (.33, -.24, .27); o.append(l)
    else: o += [rod((0, 0, .74), (0, 0, .80), .285, m, .20, 20), ball(0, 0, .82, .035, c)]
    return group(o)
def bags(n=3, seed=1):
    r = random.Random(seed); m = mat(.030, .22); o = []
    for i in range(n): x = (i - (n - 1) / 2) * .40; k = r.uniform(.8, 1.1); o += [ball(x, r.uniform(-.1, .1), .20 * k, .25 * k, m, (1, .85, .82)), ball(x + .02, 0, .44 * k, .055, m, (1, 1, 1.7))]
    return group(o)
def boxes(seed=1, c=.36):
    r = random.Random(seed); o = []; z = 0
    for i, (w, h) in enumerate(((.55, .36), (.46, .30), (.34, .22))): o += [box(r.uniform(-.05, .05), 0, z, w, .40, h, mat(c - .05 * i, .9, noise=.2), rz=r.uniform(-.2, .2)), box(0, -.21, z + h * .45, .10, .012, h * .5, c * 1.7)]; z += h
    return group(o)
def bike(c=.09):
    m = mat(c, .3, metal=.5); o = []
    for x in (-.52, .52): t = np.linspace(0, 2 * pi, 25); o += [tube([(x + .33 * math.cos(a), 0, .34 + .33 * math.sin(a)) for a in t], .016, mat(.02, .6)), *[rod((x, 0, .34), (x + .32 * math.cos(a), 0, .34 + .32 * math.sin(a)), .004, .5, n=4) for a in t[:-1:3]]]
    P = dict(b=(-.05, 0, .30), s=(-.20, 0, .80), h=(.36, 0, .84), r=(-.52, 0, .34), f=(.52, 0, .34)); o += [rod(P[a], P[b], .017, m, n=8) for a, b in ('bs', 'bh', 'sh', 'br', 'sr', 'hf')] + [rod((-.20, 0, .80), (-.24, 0, .94), .012, .5), box(-.25, 0, .93, .25, .12, .05, .04), rod((.36, 0, .84), (.33, 0, 1.0), .012, .5), rod((.33, -.24, 1.02), (.33, .24, 1.02), .013, .5), rod((-.05, -.06, .30), (-.05, .06, .30), .08, .4, n=14)]
    g = group(o); g.rotation_euler = (-.16, 0, 0); return group([g])
def bench(c=.17): return group([box(0, i * .12 - .12, .44, 1.5, .10, .04, WOOD(c)) for i in range(4)] + [box(0, .28 + i * .03, .60 + i * .16, 1.5, .03, .11, WOOD(c)) for i in range(2)] + [box(s * .6, .06, 0, .06, .46, .44, .05) for s in (-1, 1)] + [box(s * .6, .32, .4, .05, .05, .48, .05) for s in (-1, 1)])
def mailbox(c=.18): return group([box(0, 0, 0, .10, .10, .75, .05), box(0, 0, .75, .44, .34, .50, mat(c, .35), bevel=.05), box(0, -.18, 1.12, .28, .02, .03, .02), box(0, -.18, .88, .22, .012, .12, .75)])
def hydrant(): m = mat(.30, .4); return group([rod((0, 0, 0), (0, 0, .06), .15, m), rod((0, 0, .06), (0, 0, .52), .095, m), ball(0, 0, .54, .105, m), rod((-.17, 0, .38), (.17, 0, .38), .05, m), rod((0, -.16, .32), (0, 0, .32), .055, m), rod((0, 0, .62), (0, 0, .68), .03, m)])
def board(w='', c=.05):
    a = group([box(0, 0, 0, .56, .03, .92, WOOD(.24)), box(0, -.02, .10, .48, .012, .74, c), *[box(random.Random(i * 7 + len(w)).uniform(-.05, .02), -.03, .62 - i * .13, .34 - .06 * (i % 3), .004, .03, .8) for i in range(4)], *([text(w, 0, -.035, .74, .13, .9)] if w else [])]); a.rotation_euler = (-.20, 0, 0); b = box(0, .40, 0, .56, .03, .90, WOOD(.2), rx=.22); return group([a, b])
def pot(h=.7, c=.24, seed=1, r0=.17):
    r = random.Random(seed); o = [rod((0, 0, 0), (0, 0, .30), r0 * .75, mat(c, .8), r0, 16)]
    for i in range(13): a = i * 2.4; q = r.uniform(.12, .34); z = .30 + h * r.uniform(.4, 1); o += [quad([(0, 0, .28), (.5 * q * math.cos(a) - .03, .5 * q * math.sin(a), .28 + (z - .28) * .7), (q * math.cos(a), q * math.sin(a), z), (.5 * q * math.cos(a) + .035, .5 * q * math.sin(a) + .02, .28 + (z - .28) * .7)], mat(.13 if i % 3 else .22, .6))]
    return group(o)
def pigeon(c=.30, peck=0):
    b = [ball(0, 0, .13, .075, mat(c, .6), (.85, 1.6, .9)), ball(0, .12 if not peck else .16, .24 if not peck else .10, .038, mat(c * .6, .5)), rod((0, .06, .16), (0, .12 if not peck else .15, .23 if not peck else .11), .038, mat(c * .8, .5), .03), box(0, -.16, .13, .07, .13, .015, mat(c * .5)), box(0, .165 if not peck else .20, .232 if not peck else .085, .012, .03, .012, .5), *[rod((q * .025, 0, 0), (q * .025, 0, .08), .006, .4, n=4) for q in (-1, 1)]]; return group([group(b)])
def cat(c=.03):
    m = mat(c, .6); t = [(0, -.18, .04), (.10, -.24, .03), (.20, -.16, .03), (.22, -.04, .03)]; return group([ball(0, -.02, .15, .115, m, (.8, 1.0, 1.35)), ball(0, .09, .36, .068, m), rod((0, .02, .22), (0, .08, .34), .075, m, .05), *[rod((q * .035, .085, .41), (q * .045, .085, .465), .022, m, .003, 6) for q in (-1, 1)], *[rod((q * .045, .10, 0), (q * .04, .07, .20), .022, m, n=8) for q in (-1, 1)], tube(t, .02, m), *[ball(q * .025, .15, .37, .008, mat(.9, emit=.6)) for q in (-1, 1)]])
def pallet(): return group([box(0, 0, z, 1.0, .8, .03, WOOD(.24)) for z in (.0, .11)] + [box(x, 0, .03, .09, .8, .08, WOOD(.2)) for x in (-.45, 0, .45)])
def basket(c=.3, seed=0, fruit=.45): r = random.Random(seed); return group([rod((0, 0, 0), (0, 0, .20), .19, WOOD(c), .25, 16), *[ball(r.uniform(-.15, .15), r.uniform(-.14, .14), .20 + r.uniform(0, .05), .055, mat(fruit, .4)) for _ in range(13)]])
def sack(c=.34): m = mat(c, .95, noise=.2, scale=8); return group([ball(0, 0, .26, .25, m, (1, .8, 1.08)), rod((0, 0, .48), (.02, 0, .60), .07, m, .12, 10)])
def bucket(c=.35): return group([rod((0, 0, 0), (0, 0, .28), .11, mat(c, .3, metal=.7), .15, 18), rod((0, 0, .24), (0, 0, .25), .135, .03), tube([(-.15, 0, .27), (-.12, -.10, .17), (.12, -.10, .17), (.15, 0, .27)], .006, .5)])
def radiator(w=.9): return group([box(-w / 2 + (i + .5) * w / 9, 0, .12, w / 9 * .72, .10, .58, mat(.42, .4), bevel=.015) for i in range(9)] + [rod((-w / 2, 0, .2), (w / 2, 0, .2), .02, .4), rod((w / 2 + .05, 0, 0), (w / 2 + .05, 0, .2), .018, .4)])
def cup(z=0, c=.8): return group([rod((0, 0, 0), (0, 0, .012), .075, c, n=16), rod((0, 0, .012), (0, 0, .075), .032, c, .042, 14), rod((0, 0, .062), (0, 0, .066), .036, .02, n=14), tube([(.04, 0, .06), (.065, 0, .05), (.04, 0, .025)], .006, c)])
def bottle(h=.28, c=.06): return group([rod((0, 0, 0), (0, 0, h * .62), .035, mat(c, .12), n=12), rod((0, 0, h * .62), (0, 0, h * .78), .035, mat(c, .12), .013, 12), rod((0, 0, h * .78), (0, 0, h), .013, mat(c, .12), n=8), box(0, -.034, h * .22, .045, .006, .07, .7)])
def news(rz=0): return group([box(0, 0, 0, .32, .24, .008, mat(.62, .9), rz=rz), box(-.05, .06, .009, .20, .03, .001, .08, rz=rz), *[box(.0, .01 - i * .03, .009, .26, .008, .001, .30, rz=rz) for i in range(4)]])

# ---- things that hang on a wall: the wall is the plane y=0, they stand out to -y
def poster(w=.5, h=.72, seed=0, torn=True):
    """A bill with a picture and lines, nobody has to read it. Older ones are torn."""
    r = random.Random(seed); c = r.choice((.34, .46, .58)); k = [(-w / 2, 0), (w / 2, r.uniform(0, .05)), (w / 2, h * (r.uniform(.62, .8) if torn and seed % 2 else 1)), (w * .12, h * (r.uniform(.72, .9) if torn and seed % 2 else 1)), (-w / 2, h)]
    o = [quad([(x, -.008, z) for x, z in k], mat(c, .95, noise=.25, scale=4))]; q = seed % 4
    if q == 0: o += [ball(0, -.012, h * .56, w * .27, mat(.06), (1, .04, 1)), box(0, -.014, h * .16, w * .7, .004, .05, .06)]
    elif q == 1: o += [box(0, -.014, h * .30, w * .74, .004, h * .26, .10), box(0, -.014, h * .10, w * .5, .004, .04, .10)]
    elif q == 2: o += [box(0, -.014, h * (.80 - i * .13), w * (.76 - .12 * (i % 2)), .004, .045, .10) for i in range(5)]
    else: o += [quad([(-w * .3, -.014, h * .30), (w * .3, -.014, h * .30), (0, -.014, h * .78)], mat(.08)), box(0, -.014, h * .10, w * .66, .004, .06, .08)]
    return group(o)
def tag(seed=0, k=1., c=.42):
    """Somebody's scribble with a spray can."""
    r = random.Random(seed); p = []; x = 0
    for i in range(9): p += [(x + r.uniform(-.06, .10), -.012, r.uniform(0, .10)), (x + .10 + r.uniform(-.05, .08), -.012, r.uniform(.25, .42))]; x += .13
    c1 = tube([(a * k, b, z * k) for a, b, z in p], .013 * k, mat(c, .8)); return group([c1, tube([(0, -.012, -.06 * k), (x * .6 * k, -.012, -.10 * k), (x * k, -.012, -.04 * k)], .010 * k, mat(c, .8))])
def aircon(drip=True): return group([box(0, -.18, 0, .72, .36, .44, mat(.40, .6), bevel=.01), *[box(0, -.365, .06 + i * .055, .60, .01, .02, .08) for i in range(6)], *[box(q * .28, -.12, -.22, .03, .24, .22, .08, rx=.5) for q in (-1, 1)], *([quad([(-.12, -.004, -.05), (.10, -.004, -.05), (.05, -.004, -1.3), (-.02, -.004, -1.5)], mat(.035, .95))] if drip else [])])
def meter(): return group([box(0, -.06, 0, .34, .12, .46, mat(.26, .5)), rod((0, -.13, .30), (0, -.115, .30), .09, .75, n=16), rod((-.10, -.05, -1.4), (-.10, -.05, 0), .018, .12), rod((.10, -.05, .46), (.10, -.05, 1.5), .018, .12)])
def dish(): return group([rod((0, -.30, .10), (0, -.36, .14), .06, mat(.5, .5), .30, 18), rod((0, 0, 0), (0, -.30, .10), .015, .1)])
def vent(): return group([box(0, -.01, 0, .34, .02, .22, .06), *[box(0, -.025, .03 + i * .045, .30, .012, .018, .30) for i in range(4)]])
def streak(w=.16, h=1.2, seed=0):
    """What the rain has left under a sill."""
    r = random.Random(seed); return group([quad([(a, -.003, 0), (a + b, -.003, 0), (a + b * .6, -.003, -h * r.uniform(.5, 1)), (a + b * .3, -.003, -h * r.uniform(.6, 1))], mat(.05, .97)) for a, b in ((0, w), (w * 1.3, w * .5), (-w * .9, w * .4))])
def laundry(x0, x1, z, y, seed=0):
    r = random.Random(seed); f = lambda u: z - .22 * math.sin(pi * u); o = [tube([(x0 + (x1 - x0) * u, y, f(u)) for u in np.linspace(0, 1, 14)], .008, .5)]; u = .10
    while u < .88: w = r.uniform(.3, .6) / (x1 - x0); h = r.uniform(.45, .85); a, b = x0 + (x1 - x0) * u, x0 + (x1 - x0) * (u + w); o.append(quad([(a, y - .01, f(u)), (b, y - .01, f(u + w)), (b - .02, y + r.uniform(-.1, .05), f(u + w) - h), (a + .02, y + r.uniform(-.1, .05), f(u) - h)], mat(r.choice((.20, .45, .65)), .95))); u += w + r.uniform(.02, .07)
    return o
def notices(seed=0): r = random.Random(seed); return group([box(0, -.01, 0, .72, .02, .50, WOOD(.20)), *[box(-.24 + (i % 3) * .24, -.026, .06 + (i // 3) * .22, .15, .006, .16, r.choice((.5, .7, .85)), ry=r.uniform(-.12, .12)) for i in range(6)]])
def wallclock(h=10, mi=9): return group([rod((0, -.05, 0), (0, 0, 0), .19, .06, n=24), rod((0, -.058, 0), (0, -.05, 0), .165, .85, n=24), *[group([box(0, -.066, 0, .016, .006, l, .03)], 0, 0, 0) for l in ()], *[rod((0, -.066, 0), (l * math.sin(a), -.066, l * math.cos(a)), .008, .03, n=6) for a, l in ((2 * pi * (h + mi / 60) / 12, .09), (2 * pi * mi / 60, .14))]])

# ---- the street
def litter(x0, x1, y0, y1, n=30, seed=0, z=0, avoid=()):
    """Papers, leaves, a can, a bottle. Most of it lies where the wind leaves it."""
    r = random.Random(seed + 77)
    for i in range(n):
        x, y = r.uniform(x0, x1), r.choice((r.uniform(y0, y1), r.uniform(y0, y0 + (y1 - y0) * .2), r.uniform(y0 + (y1 - y0) * .85, y1))); q = r.random(); a = r.uniform(0, 6.3)
        if q < .34: s = r.uniform(.07, .15); quad([(x + s * math.cos(a + b) * e, y + s * math.sin(a + b) * e, z + .006 + .03 * r.random()) for b, e in ((0, 1), (1.2, .9), (3.1, 1), (4.4, .8))], mat(r.choice((.35, .55, .72)), .95))
        elif q < .82: s = r.uniform(.03, .06); quad([(x + s * math.cos(a + b), y + s * math.sin(a + b), z + .006 + .02 * r.random()) for b in (0, 1.4, 3.1, 4.6)], mat(r.choice((.03, .10, .20)), .95))
        elif q < .90: rod((x, y, z + .035), (x + .11 * math.cos(a), y + .11 * math.sin(a), z + .035), .033, mat(.5, .3, metal=.6), n=10)
        elif q < .95: rod((x, y, z + .035), (x + .2 * math.cos(a), y + .2 * math.sin(a), z + .035), .035, mat(.05, .1), n=10); rod((x + .2 * math.cos(a), y + .2 * math.sin(a), z + .035), (x + .28 * math.cos(a), y + .28 * math.sin(a), z + .035), .025, mat(.05, .1), .012, 8)
        else: rod((x, y, z + .004), (x + .05, y + .02, z + .004), .006, .7, n=5)
def road(x0, x1, kerb, seed=0):
    r = random.Random(seed + 5); x = x0 + r.uniform(1, 5)
    while x < x1:
        q = r.random()
        if q < .5: rod((x, kerb - 1.3, -.019), (x, kerb - 1.3, -.012), .34, mat(.09, .35, metal=.6), n=24); [box(x, kerb - 1.52 + i * .11, -.012, .44 - .1 * abs(i - 2), .03, .004, .02) for i in range(5)]
        elif q < .8: box(x, kerb - .20, -.018, .55, .22, .006, .02); [box(x - .22 + i * .09, kerb - .20, -.012, .02, .2, .006, .16) for i in range(6)]
        else: p = [(x + r.uniform(.3, .9) * math.cos(a), kerb - 1.6 + r.uniform(.25, .6) * math.sin(a), -.017) for a in np.linspace(0, 6.28, 9)[:8]]; quad(p, mat(.025, .8))
        x += r.uniform(4, 8)
    for i in range(int((x1 - x0) / 3.5)):   # cracks in the paving
        a, b = r.uniform(x0, x1), kerb + r.uniform(.4, 1.8); pts = [(a, b, .1225)]
        for _ in range(5): a += r.uniform(-.25, .3); b += r.uniform(.05, .28); pts.append((a, min(b, kerb + 3), .1225))
        tube(pts, .007, mat(.02, .95))
WIDTH = {'bin': .8, 'bin2': .7, 'bags': 1.2, 'boxes': .7, 'bike': 1.6, 'bench': 1.7, 'mailbox': .6, 'pot': .6, 'pallet': 1.1, 'sacks': .8}
def thing(k, seed):
    return {'bin': lambda: bin_(True), 'bin2': lambda: bin_(False, .30), 'bags': lambda: bags(2 + seed % 2, seed), 'boxes': lambda: boxes(seed), 'bike': bike, 'bench': bench, 'mailbox': mailbox, 'pot': lambda: pot(.8, seed=seed), 'pallet': pallet, 'sacks': lambda: group([sack(), put(sack(.28), .38, .05, 0, .5, .85)])}[k]()
def along(x0, x1, y, seed=0, z=.12, few=False):
    """A stretch of wall between x0 and x1 with nothing in it: bills, a scribble, a meter, and what people put down in front of it."""
    r = random.Random(seed * 13 + 1); x = x0 + r.uniform(.05, .5); kinds = ['bin', 'bags', 'boxes', 'bike', 'mailbox', 'pot', 'bin2', 'bench', 'sacks', 'bin']; r.shuffle(kinds)
    for k in kinds[:3 if few else 8]:
        w = WIDTH[k]
        if x + w > x1: continue
        put(thing(k, r.randint(0, 99)), x + w / 2, y - (.52 if k == 'bench' else .42), z, r.uniform(-.12, .12)); x += w + r.uniform(.15, 1.3)
    x = x0 + .3
    while x < x1 - .3:
        q = r.random(); s = r.randint(0, 99)
        if q < .55: put(poster(r.uniform(.4, .6), r.uniform(.6, .85), s), x, y, r.uniform(1.15, 1.45), 0); x += r.uniform(.55, .7)
        elif q < .72 and x + 1.2 < x1: put(tag(s, .9, r.choice((.03, .45))), x, y, r.uniform(1.0, 1.5)); x += 1.4
        elif q < .82: put(meter(), x, y, 1.5); x += .8
        elif q < .90: put(vent(), x, y, .45); x += .6
        else: x += r.uniform(.5, 1.2)
def front(x0, x1, y, hs, shop, base, h, seed, free=None):
    """Everything that has gathered on one house. hs: its windows as (x0, x1, z0, z1)."""
    r = random.Random(seed * 31 + 7)
    for i, (a, b, z, zz) in enumerate(hs):
        q = r.random()
        if q < .40: put(streak(.14, r.uniform(.4, .62) if shop else r.uniform(.6, 1.3), i + seed), a + r.uniform(.0, b - a), y - .152, z - .1)
        if q > .86: put(aircon(not shop), (a + b) / 2, y - .15, z - .62)
        elif q > .70: [ball(a + .12 + k * (b - a - .24) / 5, y - .26, z + .13 + .05 * (k % 2), .075, mat(.11 if k % 3 else .4, .9)) for k in range(6)]; box((a + b) / 2, y - .26, z, b - a, .15, .11, mat(.20, .9))
        elif .62 < q < .66: put(dish(), b + .3, y - .15, z + .4)
    tube([(x0, y - .20, base + .12), ((x0 + x1) / 2, y - .24, base + .02), (x1, y - .20, base + .10)], .012, .03)
    if shop:
        for a in (x0 + .17, x1 - .17): put(poster(.26, .40, r.randint(0, 99)), a, y - .152, 1.25)
        if r.random() < .8: put(pot(.8, seed=seed), x0 + .28, y - .42, .12)
        if x1 - x0 > 5 and r.random() < .7: put(thing(r.choice(('boxes', 'bin2', 'sacks')), seed), x1 - .55, y - .42, .12)
    else: a, b = free or (x0 + 2.05, x1 - .35); along(a, b, y - .152, seed, few=b - a < 3)
def pigeons(x, y, n=4, seed=0, z=.12): r = random.Random(seed + 3); return [put(pigeon(r.choice((.07, .12, .20)), r.random() < .5), x + r.uniform(-.7, .7), y + r.uniform(-.35, .35), z, r.uniform(0, 6.3)) for _ in range(n)]

# ---- the rooms
def cafe_things(back=4.6, counter=True, night=False, warm=True):
    for x, y, s in ((-1.7, 3.1, 0), (.35, 3.5, 1)):
        put(cup(), x - .12, y - .1, .74); warm and steam(x - .12, y - .1, .82); put(group([rod((0, 0, 0), (0, 0, .13), .032, mat(.7, .2), n=10), ball(0, 0, .14, .032, .5)]), x + .10, y + .10, .74); box(x + .02, y + .18, .74, .11, .06, .10, .30)
        if s: put(cup(), x + .18, y - .12, .74)
        else: put(news(), x + .16, y - .14, .745, .5)
    put(wallclock(), 1.2, back - .10, 2.05); put(poster(.40, .55, 4, False), 1.2, back - .10, 1.15); put(notices(3), 3.0, back - .10, 1.35); put(radiator(1.4), -.85, back - .20); put(pot(.95, seed=4, r0=.2), -3.05, 4.05); rod((-2.6, back - .12, 1.32), (.9, back - .12, 1.32), .012, .55)
    [quad([(-2.55 + i * .43, back - .13, 1.31), (-2.55 + i * .43 + .40, back - .13, 1.31), (-2.55 + i * .43 + .40, back - .15 - .03 * (i % 2), 1.0 + .03 * (i % 2)), (-2.55 + i * .43, back - .15, 1.0)], mat(.55, .95)) for i in range(8) if not night]
    for y, z, s in ((1.0, 1.35, 2), (2.95, 1.42, 6), (3.75, 1.30, 0)): g = put(poster(.46, .60, s, False), -3.40, y, z, pi / 2)
    if counter:
        box(2.92, 2.55, 1.10, .46, .62, .46, mat(.35, .2, metal=.8), bevel=.03); [rod((2.74, 2.40 + i * .28, 1.30), (2.64, 2.40 + i * .28, 1.26), .018, .05) for i in range(2)]; [put(cup(), 2.92, 2.38 + i * .16, 1.565) for i in range(3)]; box(2.86, .72, 1.10, .42, .40, .26, mat(.12, .4), bevel=.03); box(2.80, .86, 1.36, .20, .16, .14, .5)
        [put(bottle(.28 + .04 * (i % 3), (.04, .12, .3)[i % 3]), 3.28, .80 + i * .17, z) for z in (1.23, 1.83) for i in range(11)]
        for y in (.9, 1.7, 2.5): rod((2.28, y, 0), (2.28, y, .02), .20, .06, n=18); rod((2.28, y, .02), (2.28, y, .66), .025, mat(.5, .3, metal=1)); rod((2.28, y, .66), (2.28, y, .72), .17, mat(.08, .4), n=18)
def office_things(back=4.6):
    box(.1, .7, .001, 2.9, 1.9, .012, mat(.10, .95)); box(.1, .7, .012, 2.6, 1.6, .003, mat(.20, .95)); box(.1, .7, .014, 2.2, 1.2, .003, mat(.09, .95))
    rod((-1.45, 1.15, 0), (-1.45, 1.15, .30), .12, .10, .16, 14); [ball(-1.45 + a, 1.15 + b, .31 + c, .055, .7) for a, b, c in ((-.05, 0, 0), (.05, .04, .01), (0, -.05, .04))]; ball(-1.10, .92, .05, .05, .7)
    for i in range(3): put(boxes(i + 3, .30), -2.70 + i * .02, 3.75 - i * .62, 0, .1 * i)
    [box(-1.05 + .01 * (i % 3), 3.95, i * .055, .30, .40, .05, (.16, .4, .10, .55, .22)[i % 5], rz=.08 * (i % 4 - 1)) for i in range(11)]; put(radiator(1.3), -1.45, back - .22, 0); put(poster(.42, .55, 2, False), -2.76, back - .10, 1.95)
    put(group([rod((0, 0, 0), (0, 0, 1.75), .022, .07), *[rod((0, 0, 1.62), (.16 * math.cos(a), .16 * math.sin(a), 1.72), .012, .07) for a in np.linspace(0, 6.28, 6)[:5]], *[rod((0, 0, .08), (.24 * math.cos(a), .24 * math.sin(a), .015), .017, .07) for a in (0, 2.1, 4.2)], ball(.12, -.06, 1.76, .13, mat(.05, .8), (1, 1, .42)), rod((.12, -.06, 1.72), (.12, -.06, 1.73), .19, mat(.05, .8), n=18)]), 2.65, 4.15)
    put(cup(), -.52, 1.22, .80); put(news(), .30, 1.20, .80, -.3)
def workshop_things(empty=False):
    r = random.Random(4); put(wallclock(7, 20), 2.9, 4.88, 2.2)
    if empty:   # paler where the tools and the bench used to be
        [box(.6 + i * .32, 4.90, 1.5 + .1 * (i % 2), .10, .012, .5, .34) for i in range(6)]; litter(-3.2, 3.2, .9, 4.7, 24, 8, .002); tube([(1.0, 4.85, 1.2), (.9, 4.6, .5), (.6, 4.2, .02), (.1, 4.3, .02), (-.2, 4.0, .02)], .014, .03); put(boxes(6), -3.0, 4.3); put(bucket(), 1.9, 4.4); return
    for i in range(60): a, x, y = r.uniform(0, 6), r.gauss(-.1, .9), r.gauss(2.0, .6); quad([(x, y, .01), (x + .09 * math.cos(a), y + .09 * math.sin(a), .03), (x + .12 * math.cos(a + .5), y + .12 * math.sin(a + .5), .012)], mat(.62, .9))
    for a in (-1, 1): [rod((2.35 + a * .4, 2.8 + b * .22, 0), (2.35 + a * .4, 2.8, .66), .022, WOOD(.26)) for b in (-1, 1)]
    box(2.35, 2.8, .66, 1.1, .08, .07, WOOD(.26)); box(2.35, 2.8, .73, 1.5, .28, .035, WOOD(.42), rz=.06)
    put(bucket(), 1.35, 2.3); [box(-3.2 + .10 * i, 4.55, 0, .06, .24, 1.2 + .22 * (i % 4), WOOD(.24 + .06 * (i % 3)), rx=-.10) for i in range(6)]; box(.30, 2.72, .88, .40, .20, .05, WOOD(.38)); rod((-.35, 2.55, .90), (-.05, 2.68, .90), .016, .5); box(-.03, 2.69, .88, .05, .12, .05, mat(.4, .3, metal=1)); put(cup(), .85, 2.85, .88); put(poster(.44, .6, 2, False), -3.10, 4.90, 1.5); [box(-.3 + i * .42, 4.78, 2.52, .10, .22, .04, .1) for i in range(8)]; box(1.2, 4.75, 2.56, 3.4, .26, .035, WOOD(.24)); [box(-.2 + i * .36, 4.74, 2.60, .24, .18, .10 + .07 * (i % 3), (.35, .18, .5)[i % 3]) for i in range(8)]
def studio_things():
    for x, z, s in ((-1.75, 1.45, 1), (-1.15, 1.62, 4), (-.45, 1.40, 3)): put(poster(.44, .60, s, False), x, 3.70, z)
    tube([(-1.0, 3.5, .74), (-.7, 3.6, .3), (-.2, 3.5, .02), (.3, 3.3, .02), (.6, 3.55, .02), (.65, 3.7, .3)], .012, .03); tube([(-1.2, 3.5, .74), (-1.4, 3.6, .2), (-.9, 3.4, .02), (-.3, 3.6, .02)], .010, .03)
    put(boxes(2), 2.35, 1.6, 0, .3); [put(cup(), x, y, 0) for x, y in ((.25, 3.25), (-.05, 2.45))]; put(bottle(.3), .35, 3.05); litter(-2.2, 2.3, 1.0, 3.5, 12, 5, .003); [box(-2.2 + .01 * (i % 3), 2.95, i * .05, .30, .36, .045, (.2, .5, .1, .35)[i % 4], rz=.1 * (i % 3)) for i in range(9)]; ball(1.9, 2.75, .55, .30, mat(.24, .95), (1.4, .8, .35)); put(pot(.5, seed=9, r0=.12), .55, 3.55, .0)
def hall_things():
    for a in (-5, -2.6, 1.2, 3.6):
        for q in (-.12, 1.52): [box(a + q + s * .09, 10.86 - .03 * (s % 2), .9, .08, .06, 2.95, mat(.17, .95)) for s in (-1, 0, 1)]
        box(a + .7, 10.84, 3.72, 2.0, .10, .28, mat(.15, .95))
    [group([chair(0, 0)], -5.9, 3.0 + i * 1.3, 0, -pi / 2) for i in range(5)]; [put(poster(.7, .95, s, False), x, 10.88, 1.7) for x, s in ((-.7, 8), (.3, 4))]; litter(-5, 5, 1.6, 10, 26, 3, .003); put(boxes(4), 5.6, 8.0); put(pot(1.2, seed=2, r0=.26), -5.9, 10.3); put(pot(1.2, seed=5, r0=.26), 5.9, 10.3); put(bucket(), 4.6, 2.2)
def cell_things():
    [box(-1.62 + (i % 5) * .05 + (i // 5) * .34, 2.905, 1.42, .010, .006, .16, .55, ry=.04 * (i % 3 - 1)) for i in range(17) if i % 5 != 4]; [box(-1.54 + j * .34, 2.900, 1.49, .24, .006, .010, .55, ry=.35) for j in range(3)]
    box(-1.2, 1.35, .44, .72, .62, .07, mat(.20, .95), bevel=.02); box(-1.2, 1.40, .51, .68, .5, .04, mat(.30, .95), bevel=.02); put(bucket(.22), 1.35, 2.6); rod((1.45, 2.85, 0), (1.45, 2.85, 2.6), .035, .12); rod((-1.6, 2.86, 2.35), (1.45, 2.86, 2.35), .03, .12); put(cup(c=.4), -.62, 2.35, 0); put(streak(.3, 1.2, 3), .9, 2.905, 2.2); put(streak(.2, .8, 5), -1.4, 2.905, 2.3)
def vault_things():
    g = group([box(0, 0, z, .95, .50, .03, mat(.30, .4, metal=.5)) for z in (.18, .52, .86)] + [box(a * .46, b * .23, .06, .03, .03, .95, .12) for a in (-1, 1) for b in (-1, 1)] + [rod((a * .42, b * .2, .06), (a * .42, b * .2 + .03, .06), .06, .02, n=12) for a in (-1, 1) for b in (-1, 1)] + [box(-.38 + i * .09, 0, z, .07, .34, .24 + .02 * (i % 3), (.12, .4, .22, .6, .16)[(i + int(z * 10)) % 5]) for z in (.21, .55, .89) for i in range(8 if z < .8 else 5)]); put(g, 1.75, 3.05, 0, .12)
    lad = ladder(2.9, c=.30); lad.location = (-2.55, 3.15, 0); lad.rotation_euler = (-.24, 0, 0); rod((-3.6, 3.86, 2.75), (3.8, 3.86, 2.75), .018, mat(.5, .3, metal=1)); [box(x, 1.9, -.001, .03, 9, .004, .03) for x in np.arange(-4.2, 4.3, .7)]; [box(0, y, -.001, 9, .03, .004, .03) for y in np.arange(-2, 4, .7)]; litter(-2.6, 2.6, 1.8, 3.8, 9, 2, .003); put(group([rod((0, 0, .40), (0, 0, .46), .18, WOOD(.2), n=18), *[rod((.13 * math.cos(a), .13 * math.sin(a), .42), (.19 * math.cos(a), .19 * math.sin(a), 0), .015, .1) for a in (.5, 2.1, 3.7, 5.2)]]), 2.75, 2.7)
def iron_things(on=True):
    k = 6.34; [put(poster(.62, .80, s, False), x, k, 1.5) for x, s in ((-5.4, 8), (-4.5, 2), (4.6, 6), (5.5, 4))]; tower_sign(0, k, 1.55, k=.85); [put(pot(1.1, seed=s, r0=.22), x, 5.5, .12) for x, s in ((-3.0, 1), (3.0, 7))]; [put(chair(0, 0, 0), x, 5.45, .12, pi) for x in (-5.6, -5.0, -4.4, 4.4, 5.0, 5.6)]
    [group([rod((x, 3.8, .12), (x, 3.8, 1.0), .018, .5), ball(x, 3.8, 1.02, .035, .7)]) for x in (-2.9, -1.7, 1.7, 2.9)]; [tube([(x + 1.2 * u, 3.8, .92 - .22 * math.sin(pi * u)) for u in np.linspace(0, 1, 10)], .016, mat(RED, .6)) for x in (-2.9, 1.7)]; [box(-1.2 + i * .05, 4.35, 1.07 + .0 * i, .30, .22, .10, .5, rz=.1) for i in range(1)]; box(.9, 4.4, 1.07, .34, .20, .26, .06)
def river_things():
    r = random.Random(6)
    for i in range(90): x = r.uniform(-9, 9); y = r.choice((3.98, 4.0, 4.18)) + r.uniform(-.08, .08); h = r.uniform(.10, .34); quad([(x, y, 0), (x + .02, y, 0), (x + r.uniform(-.09, .11), y, h)], mat(r.choice((.06, .12, .18)), .9))
    put(bench(), 2.6, 3.55); t = np.linspace(0, 2 * pi, 25); tube([(-1.75 + .27 * math.cos(a), 4.02, .55 + .27 * math.sin(a)) for a in t], .055, .75); [box(-1.75 + .27 * math.cos(a), 3.96, .52 + .27 * math.sin(a), .10, .03, .10, mat(RED, .5)) for a in (.8, 2.4, 3.9, 5.5)]
    litter(-7, 7, .4, 4.0, 40, 4, .002); [box(x, 2.2, .001, .02, 4.2, .003, .03) for x in np.arange(-9, 9.1, 1.5)]; box(0, 1.9, .001, 24, .02, .003, .03); rod((-4.6, 3.7, 0), (-4.6, 3.7, .42), .13, .06, .11, 14); rod((-4.6, 3.7, .42), (-4.6, 3.7, .50), .17, .06, n=14); tube([(-4.6 + .16 * math.cos(a), 3.7 + .16 * math.sin(a), .16 + .012 * a) for a in np.linspace(0, 12, 40)], .022, .45); put(bin_(True), 4.1, 3.6); pigeons(.9, 2.9, 4, 2, 0)
    box(-7, 8.6, -.25, 5.0, 1.5, .7, mat(.05, .7)); box(-7.8, 8.6, .45, 1.9, 1.1, .8, mat(.10, .7)); box(-7.8, 8.03, .75, 1.2, .02, .32, mat(.7, emit=1.2)); rod((-6, 8.6, .4), (-6, 8.6, 3.0), .03, .08); [box(-9 + i * 3.1, 11.0, -.24, 1.6, .05, .01, mat(.4, emit=.35)) for i in range(7)]
def lot_things():
    y = 7.30; [put(tag(s, 1.5, c), x, y, z) for x, z, s, c in ((-4.3, 1.1, 3, .45), (.6, 1.3, 8, .05), (3.0, .9, 5, .42))]; [put(poster(.6, .85, s), x, y, 1.1) for x, s in ((-1.6, 1), (-.9, 4), (6.4, 3), (7.1, 6))]; r = random.Random(2)
    for i in range(110): x = r.uniform(-10, 10); h = r.uniform(.12, .45); quad([(x, 7.2, 0), (x + .03, 7.2, 0), (x + r.uniform(-.12, .14), 7.1, h)], mat(r.choice((.06, .12, .18)), .9))
    put(bags(3, 4), -7.9, 6.7); put(bin_(True), -6.9, 6.7); put(pallet(), 2.9, 6.8, .4, 0).rotation_euler = (1.25, 0, .1); [rod((-3.0, 6.7, .005 + i * .2), (-3.0, 6.7, .185 + i * .2), .33, mat(.02, .8), n=22) for i in range(3)]; litter(-9, 9, -2, 7, 70, 6, .004); [quad([(x + a * .6 * math.cos(q), yy + a * .4 * math.sin(q), .003) for q, a in zip(np.linspace(0, 6.28, 9)[:8], (1, .8, 1.1, .9, 1, .7, 1.1, .9))], mat(.015, .15)) for x, yy in ((-3.4, 2.2), (.4, 3.4), (4.4, 1.5))]
def market_things():
    r = random.Random(8)
    for x in (-5.2, -1.8, 1.6, 5): [put(basket(.3, i + int(x * 3) % 7, (.45, .2, .6)[i % 3]), x - .75 + i * .5, 2.75 + .05 * (i % 2), .12) for i in range(3)]; put(sack(), x + .80, 3.05, .12); [box(x - .8 + i * .55, 2.565, .80, .12, .01, .10, .85, rx=-.2) for i in range(3)]; [ball(x - .1 + r.uniform(-.15, .15), 2.8 + r.uniform(-.12, .12), .84 + r.uniform(0, .05), .05, mat(r.choice((.3, .5)), .4)) for _ in range(14)]
    tube([(-9 + i * .9, 2.2, 2.62 - .10 * math.sin(pi * (i % 4) / 4)) for i in range(21)], .010, .03); [setattr(ball(-9 + i * .9, 2.2, 2.55 - .10 * math.sin(pi * (i % 4) / 4), .045, mat(1., emit=5)), 'visible_shadow', False) for i in range(21) if i != 9]; put(pallet(), 3.35, 2.6, .12, .1); [setattr(put(crate(.9), 3.35, 2.6, .26 + i * .30, .1 * i), 'name', 'c') for i in range(3)]; litter(-8, 8, .3, 2.4, 50, 11, .122); pigeons(-3.5, .8, 5, 6)
def stairs_things():
    m = mat(.10, .55); L = 3.6; [quad([(s * .765, -4.6, 0), (s * .765, .1, 0), (s * .765, 3.6, 2.47), (s * .765, 3.6, 3.60), (s * .765, .1, 1.15), (s * .765, -4.6, 1.15)][::s], m) for s in (-1, 1)]; [quad([(s * .762, -4.6, 1.15), (s * .762, .1, 1.15), (s * .762, 3.6, 3.60), (s * .762, 3.6, 3.65), (s * .762, .1, 1.20), (s * .762, -4.6, 1.20)][::s], .5) for s in (-1, 1)]
    for i in range(4): box(-.70, -.55 - i * .30, 1.34, .12, .26, .36, mat(.34, .4, metal=.4)); box(-.635, -.55 - i * .30, 1.58, .012, .18, .025, .02); box(-.635, -.55 - i * .30, 1.42, .012, .12, .06, .8)
    g = put(notices(5), .755, -.75, 1.35, -pi / 2); put(poster(.40, .55, 1), .755, .35, 1.75, -pi / 2); rod((.70, -4.6, 2.35), (.70, .4, 2.35), .03, .12); rod((.70, -1.9, 0), (.70, -1.9, 2.35), .022, .12); box(0, -.55, .002, .95, .55, .018, mat(.05, .95)); litter(-.6, .6, -2.4, -.2, 6, 3, .004)
    r = random.Random(3); [quad([(s * .758, y, z), (s * .758, y + .10, z + .03), (s * .758, y + .22, z + .16), (s * .758, y + .06, z + .20)][::s], mat(.13, .95)) for s in (-1, 1) for y, z in ((r.uniform(-1.8, 1.5), r.uniform(1.4, 2.5)) for _ in range(5))]
def landing_things():
    put(meter(), 0, 2.10, 1.55); put(poster(.40, .52, 2, False), .55, 2.10, 1.35); box(-.62, 2.10, 1.18, .08, .02, .12, .6); rod((-3.65, 2.02, 2.45), (3.65, 2.02, 2.45), .03, .12); rod((2.75, 2.02, 0), (2.75, 2.02, 2.45), .025, .12); [box(2.25 + i * .13, 1.85, 0, .09, .25, .08, mat(.04, .4), bevel=.03) for i in range(2)]; put(bags(1, 2), 3.15, 1.75, 0, 0, .8); put(streak(.3, 1.0, 4), -2.5, 2.10, 2.5); put(streak(.2, .7, 7), 2.4, 2.10, 2.4); litter(-3, 3, .3, 2.0, 8, 4, .003)
def yard_things():
    r = random.Random(9)
    for i in range(240): x, y = r.uniform(-8, 8), r.uniform(1.6, 6.0); h = r.uniform(.05, .20); quad([(x, y, 0), (x + .02, y, 0), (x + r.uniform(-.06, .07), y, h)], mat(r.choice((.07, .13, .2)), .9))
    litter(-6, 6, 1, 6, 50, 13, .003); laundry(-6.5, -2.2, 3.1, 6.6, 3); [rod((x, 6.6, 0), (x, 6.6, 3.2), .035, .12) for x in (-6.5, -2.2)]; put(bin_(True), 1.9, 5.6); put(bags(2, 3), 2.9, 5.7); [box(-7 + i * .16, 6.9, 0, .13, .03, 1.25 + .05 * (i % 3), WOOD(.18 + .04 * (i % 2)), ry=.02 * (i % 3 - 1)) for i in range(26)]; put(group([rod((0, 0, 0), (0, 0, .78), .27, WOOD(.17), n=20), rod((0, 0, .70), (0, 0, .71), .24, .02, n=20), *[rod((0, 0, z), (0, 0, z + .04), .28, .05, n=20) for z in (.14, .56)]]), .75, 5.8); put(cat(), 2.45, 4.2, 0, 2.6); put(bucket(), -1.6, 3.7)
