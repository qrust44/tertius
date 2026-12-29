"""The prop room of the films: walls with holes, furniture, the street with its lamps, cars, light. Blender (bpy) only, nothing is downloaded."""
import bpy, math, random, numpy as np
from mathutils import Matrix, Vector, Euler
import people; from people import Person, mesh, RED
BROWN = (.30, .12, .045); W, H = 480, 200; BARE = [False]   # W, H: the game shows about 420 dots across
MATS = {}
CONES = []   # light that stands in the air: (top, bottom, radius at the top, radius at the bottom, how strong right now)
TICKS = []   # what moves by itself in every shot: functions of the second
def reset(spp=20, amb=.004, sky=(1, 1, 1)):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); people.PAVE.clear(); CONES.clear(); TICKS.clear(); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .06; c.use_denoising = True; c.denoising_quality = 'FAST'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 2; c.transparent_max_bounces = 12; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 3
    s.render.use_persistent_data = True; s.render.resolution_x = W; s.render.resolution_y = H; s.view_settings.view_transform = 'Standard'; s.render.film_transparent = False; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.compression = 10
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); b.inputs[0].default_value = (*sky, 1); b.inputs[1].default_value = amb
    d = bpy.data.cameras.new('cam'); o = bpy.data.objects.new('cam', d); s.collection.objects.link(o); s.camera = o; d.sensor_width = 36; return s
def col(c): return (c, c, c) if isinstance(c, (int, float)) else tuple(c)
def mat(c=.3, rough=.7, emit=0, metal=0, wet=0, name=None, noise=0, scale=8., grain=(1, 1, 1)):
    key = (col(c), rough, emit, metal, wet, name, noise, scale, grain)
    if key in MATS: return MATS[key]
    m = bpy.data.materials.new('m'); m.use_nodes = True; nt = m.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*col(c), 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*col(c), 1); b.inputs['Emission Strength'].default_value = emit
    if noise or wet:
        co = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = grain; nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = scale; nz.inputs['Detail'].default_value = 5; nt.links.new(co.outputs['Object'], mp.inputs[0]); nt.links.new(mp.outputs[0], nz.inputs['Vector'])
        if noise:
            r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - noise; r.inputs[4].default_value = 1 + noise; mx = nt.nodes.new('ShaderNodeVectorMath'); mx.operation = 'SCALE'; mx.inputs[0].default_value = col(c); nt.links.new(nz.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], mx.inputs['Scale']); nt.links.new(mx.outputs[0], b.inputs['Base Color'])
        if wet:   # puddles are mirrors, the rest is rough
            r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = .42; r.inputs[2].default_value = .58; r.inputs[3].default_value = .06; r.inputs[4].default_value = rough; nt.links.new(nz.outputs[0], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs['Roughness'])
            bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; n2 = nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 40; nt.links.new(co.outputs['Object'], n2.inputs['Vector']); nt.links.new(n2.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal'])
    MATS[key] = m; return m
def M(m): return m if isinstance(m, bpy.types.Material) else mat(m)
def link(name, me, m=None):
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if m is not None: me.materials.append(M(m))
    return o
def box(x, y, z, sx, sy, sz, m=.3, rz=0, rx=0, ry=0, bevel=0):
    """Centre of the base at (x, y, z)."""
    v = np.array([(a, b, c) for a in (-.5, .5) for b in (-.5, .5) for c in (0, 1)], float) * (sx, sy, sz); f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me = bpy.data.meshes.new('box'); me.from_pydata(v.tolist(), [], f); o = link('box', me, m); o.location = (x, y, z); o.rotation_euler = (rx, ry, rz)
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2
    return o
def rod(a, b, r, m=.3, r2=None, n=14):
    a, b = Vector(a), Vector(b); d = b - a; r2 = r if r2 is None else r2; k = d.length; t = np.arange(n) * 2 * math.pi / n; v = [(r * math.cos(q), r * math.sin(q), -k / 2) for q in t] + [(r2 * math.cos(q), r2 * math.sin(q), k / 2) for q in t]
    me = bpy.data.meshes.new('rod'); me.from_pydata(v, [], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))]); o = link('rod', me, m); o.location = (a + b) / 2; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler() if k > 1e-6 else (0, 0, 0)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4 and n > 6
    return o
BALL = {}
def ball(x, y, z, r, m=.3, s=(1, 1, 1)):
    a, b = 18, 10; v = [(math.sin(math.pi * j / b) * math.cos(2 * math.pi * i / a) * r, math.sin(math.pi * j / b) * math.sin(2 * math.pi * i / a) * r, math.cos(math.pi * j / b) * r) for j in range(b + 1) for i in range(a)]; me = bpy.data.meshes.new('ball'); me.from_pydata(v, [], [(j * a + i, (j + 1) * a + i, (j + 1) * a + (i + 1) % a, j * a + (i + 1) % a) for j in range(b) for i in range(a)]); [setattr(p, 'use_smooth', True) for p in me.polygons]; o = link('ball', me, m); o.location = (x, y, z); o.scale = s; return o
def tube(pts, r, m=.1):
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    return link('tube', c, m)
def text(w, x, y, z, size, m=.8, rz=0, rx=math.pi / 2, depth=.01, align='CENTER'):
    c = bpy.data.curves.new('t', 'FONT'); c.body = w; c.size = size; c.extrude = depth; c.align_x = align; c.align_y = 'CENTER'; o = link('text', c, m); o.location = (x, y, z); o.rotation_euler = (rx, 0, rz); return o
def lamp(x, y, z, power, r=.1, kind='POINT', aim=None, size=1., spot=1.2, c=1.):
    d = bpy.data.lights.new('l', kind); d.energy = power; d.color = col(c)
    if kind == 'AREA': d.size = size
    else: d.shadow_soft_size = r
    if kind == 'SPOT': d.spot_size = spot; d.spot_blend = .5
    o = bpy.data.objects.new('l', d); bpy.context.scene.collection.objects.link(o); o.location = (x, y, z)
    if aim: o.rotation_euler = (Vector(aim) - Vector((x, y, z))).to_track_quat('-Z', 'Y').to_euler()
    return o
def beam(a, b, r1, r2, k=.10):
    """Light that can be seen in the wet air: a cone that glows most along its axis."""
    o = rod(a, b, r1, .1, r2, 40); m = bpy.data.materials.new('beam'); m.use_nodes = True; n = m.node_tree; [n.nodes.remove(x) for x in list(n.nodes) if x.type == 'BSDF_PRINCIPLED']; out = next(x for x in n.nodes if x.type == 'OUTPUT_MATERIAL'); tr = n.nodes.new('ShaderNodeBsdfTransparent'); em = n.nodes.new('ShaderNodeEmission'); ad = n.nodes.new('ShaderNodeAddShader'); lw = n.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; iv = n.nodes.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; pw = n.nodes.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; co = n.nodes.new('ShaderNodeTexCoord'); sp = n.nodes.new('ShaderNodeSeparateXYZ'); inv = n.nodes.new('ShaderNodeMapRange'); inv.inputs[1].default_value = 0; inv.inputs[2].default_value = 1; inv.inputs[3].default_value = k; inv.inputs[4].default_value = 0; mu = n.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'
    n.links.new(lw.outputs['Facing'], iv.inputs[1]); n.links.new(iv.outputs[0], pw.inputs[0]); n.links.new(co.outputs['Generated'], sp.inputs[0]); n.links.new(sp.outputs[2], inv.inputs[0]); n.links.new(pw.outputs[0], mu.inputs[0]); n.links.new(inv.outputs[0], mu.inputs[1]); n.links.new(mu.outputs[0], em.inputs[1]); n.links.new(tr.outputs[0], ad.inputs[0]); n.links.new(em.outputs[0], ad.inputs[1]); n.links.new(ad.outputs[0], out.inputs[0])
    o.data.materials.clear(); o.data.materials.append(m); o.visible_shadow = False; o.visible_diffuse = False; o.visible_glossy = False; o['mul'] = 0; return o, inv.inputs[3]
def glass(x0, x1, z0, z1, y, k=.06):
    """A pane one can see through; it only catches a little light."""
    m = MATS.get('glass')
    if not m:
        m = bpy.data.materials.new('glass'); m.use_nodes = True; n = m.node_tree; b = next(x for x in n.nodes if x.type == 'BSDF_PRINCIPLED'); out = next(x for x in n.nodes if x.type == 'OUTPUT_MATERIAL'); tr = n.nodes.new('ShaderNodeBsdfTransparent'); gl = n.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .04; mx = n.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = k; n.links.new(tr.outputs[0], mx.inputs[1]); n.links.new(gl.outputs[0], mx.inputs[2]); n.links.new(mx.outputs[0], out.inputs[0]); n.nodes.remove(b); MATS['glass'] = m
    return quad([(x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1)], m)
def quad(p, m=.3): me = bpy.data.meshes.new('q'); me.from_pydata([tuple(map(float, a)) for a in p], [], [tuple(range(len(p)))]); return link('q', me, m)
def wall(x0, x1, z0, z1, y, m=.3, holes=(), t=.18):
    """A wall in the plane y with holes (x0, x1, z0, z1)."""
    xs = sorted({x0, x1, *[h[0] for h in holes], *[h[1] for h in holes]}); out = []
    for a, b in zip(xs, xs[1:]):
        z = z0; mid = (a + b) / 2
        for h in sorted((h for h in holes if h[0] < mid < h[1]), key=lambda h: h[2]):
            if h[2] > z + 1e-4: out.append(box(mid, y, z, b - a, t, h[2] - z, m))
            z = h[3]
        if z < z1 - 1e-4: out.append(box(mid, y, z, b - a, t, z1 - z, m))
    return out
def group(obs, x=0, y=0, z=0, rz=0):
    e = bpy.data.objects.new('g', None); bpy.context.scene.collection.objects.link(e)
    for o in obs: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (0, 0, rz); return e
def made(f, *a, **k):
    """Everything f builds, as one thing that can be moved."""
    old = set(bpy.data.objects); r = f(*a, **k); new = [o for o in bpy.data.objects if o not in old and o.parent is None]; g = group(new); g['r'] = 0; return g
def look(cam, at, lens=35, roll=0, fstop=None, focus=None):
    o = bpy.context.scene.camera; o.location = cam; q = (Vector(at) - Vector(cam)).to_track_quat('-Z', 'Y'); e = q.to_matrix().to_4x4() @ Matrix.Rotation(roll, 4, 'Z'); o.rotation_euler = e.to_euler(); o.data.lens = lens
    if fstop: o.data.dof.use_dof = True; o.data.dof.aperture_fstop = fstop; o.data.dof.focus_distance = focus or (Vector(at) - Vector(cam)).length
ease = lambda u: (lambda u: u * u * (3 - 2 * u))(max(0., min(1., u)))
span = lambda t, a, b: max(0., min(1., (t - a) / (b - a)))      # 0..1 while t runs from a to b
mix = lambda a, b, u: tuple(p + (q - p) * u for p, q in zip(a, b)) if hasattr(a, '__len__') else a + (b - a) * u
def dolly(a, b, at0, at1, secs, l0=35, l1=None, **k): return lambda t: look(mix(a, b, ease(t / secs)), mix(at0, at1, ease(t / secs)), mix(l0, l1 or l0, ease(t / secs)), **k)

# ---- furniture
WOOD = lambda c=.16: mat(c, .5, noise=.35, scale=3, grain=(1, 12, 1))
def table(x, y, w=1.2, d=.7, h=.75, m=None, rz=0):
    m = m or WOOD(.22); return group([box(0, 0, h - .04, w, d, .04, m), *[box(sx * (w / 2 - .05), sy * (d / 2 - .05), 0, .05, .05, h - .04, m) for sx in (-1, 1) for sy in (-1, 1)]], x, y, 0, rz)
def round_table(x, y, r=.38, h=.74, m=.5): return group([rod((0, 0, h - .03), (0, 0, h), r, m, n=32), rod((0, 0, 0), (0, 0, h), .03, .1), rod((0, 0, 0), (0, 0, .03), r * .6, .1, n=24)], x, y)
def chair(x, y, rz=0, m=None, fallen=False):
    m = m or WOOD(.14); g = group([box(0, 0, .43, .42, .42, .04, m), *[box(sx * .18, sy * .18, 0, .04, .04, .43, m) for sx in (-1, 1) for sy in (-1, 1)], *[box(sx * .18, -.19, .45, .04, .03, .48, m) for sx in (-1, 1)], box(0, -.19, .78, .40, .03, .13, m), box(0, -.19, .60, .40, .025, .05, m)], x, y, 0, rz)
    if fallen: g.rotation_euler = (math.pi / 2, 0, rz); g.location.z = .21
    return g
def shelf(x, y, w=1.6, h=2.1, d=.3, rows=5, books=True, seed=1, rz=0, m=None):
    r = random.Random(seed); m = m or WOOD(.12); o = [box(-w / 2, 0, 0, .04, d, h, m), box(w / 2, 0, 0, .04, d, h, m), box(0, d / 2, 0, w, .02, h, m), *[box(0, 0, i * h / rows, w, d, .03, m) for i in range(rows + 1)]]
    if books:
        for i in range(rows):
            a = -w / 2 + .04
            while a < w / 2 - .08:
                t = r.uniform(.025, .06); hh = r.uniform(.6, .85) * h / rows * .9
                if r.random() < .9: o.append(box(a + t / 2, r.uniform(-.03, .02), i * h / rows + .03, t * .92, d * .7, hh, r.choice((.06, .12, .2, .35, .55))))
                a += t
    return group(o, x, y, 0, rz)
def door(x, y, w=.95, h=2.08, rz=0, m=None, num=None, opened=0, knob=True, frame=True):
    m = m or mat(.16, .45); leaf = [box(w / 2, 0, 0, w, .05, h, m), *[box(w / 2, -.03, a, w * .66, .02, b, mat(.10, .5)) for a, b in ((.18, .72), (1.05, .86))]]
    if knob: leaf += [ball(w - .08, -.06, 1.02, .035, mat(.8, .25, metal=1))]
    if num: leaf += [box(w / 2, -.035, 1.60, .22, .015, .17, .75), text(num, w / 2, -.05, 1.685, .15, .03)]
    g = group(leaf, -w / 2, 0, 0, opened); fr = [box(s * (w / 2 + .05), 0, 0, .1, .14, h + .1, .24) for s in (-1, 1)] + [box(0, 0, h, w + .2, .14, .1, .24)] if frame else []
    return group([g, *fr], x, y, 0, rz), g
def bulb(x, y, z, power=60, drop=.6, shade=True):
    tube([(x, y, z + drop), (x, y, z)], .008, .05); b = ball(x, y, z, .045, mat(1., emit=14)); b.visible_shadow = False
    if shade: s = rod((x, y, z - .02), (x, y, z + .16), .24, mat(.2, .5), .06, 28); s.data.polygons  # a tin shade
    l = lamp(x, y, z - .10, power, .05)
    if shade: CONES.append(((x, y, z - .02), (x, y, max(.05, z - 1.45)), .20, .95, lambda: min(1, l.data.energy / 18) * (not l.hide_render)))
    return l, b
def steam(x, y, z, h=.22, k=1., p=None):
    """Two thin threads over something hot."""
    m = mat(1., emit=.34, name='steam'); o = [tube([(0, 0, i * h / 9) for i in range(10)], .0065 * k, m) for _ in range(2)]
    for i, q in enumerate(o): q.location = (x + (i - .5) * .024 * k, y, z); q.visible_shadow = q.visible_diffuse = False; q.parent = p
    def go(t):
        for i, q in enumerate(o):
            for j, a in enumerate(q.data.splines[0].points): u = j / 9; a.co = (.030 * k * u * math.sin(u * 5 - t * 2.1 + i * 2.4), 0, u * h * (.8 + .2 * math.sin(t * .9 + i * 2)), 1); a.radius = 1.25 - u
    TICKS.append(go); return o
def candle(x, y, z, h=.12, power=3, red=True):
    rod((x, y, z), (x, y, z + h), .022, mat(RED if red else (.8, .75, .6), .4), n=12); f = ball(x, y, z + h + .03, .012, mat(1., emit=30), (1, 1, 2.4)); f.visible_shadow = False; l = lamp(x, y, z + h + .06, power, .03); return l, f
def phone(x, y, z, rz=0, k=1.6, lifted=False):
    r = mat(RED, .25); o = [box(0, 0, 0, .20 * k, .17 * k, .05 * k, r, bevel=.012), box(0, .01 * k, .05 * k, .14 * k, .11 * k, .035 * k, r, bevel=.012), rod((0, -.045 * k, .055 * k), (0, -.065 * k, .068 * k), .045 * k, .75, n=20)]; hs = [rod((-.10 * k, .02 * k, .115 * k), (.10 * k, .02 * k, .115 * k), .014 * k, r), *[ball(s * .10 * k, .02 * k, .10 * k, .030 * k, r, (1, 1, .8)) for s in (-1, 1)]]; h = group(hs); [setattr(q, 'hide_render', lifted) for q in hs]; return group([*o, h], x, y, z, rz), h
def picture(x, y, z, w, h, c=.4, rz=0): return group([box(0, 0, 0, w, .03, h, .08), box(0, -.02, .04, w - .08, .02, h - .08, c)], x, y, z, rz)
def room(w=6, d=4.5, h=2.8, paper=.30, floor=.13, holes=(), side=(), dado=True):
    """Open towards the camera: the back wall stands at y = d, the side walls at +-w/2."""
    p = dress.paper(paper, .82, int(w * 10)) if dado else dress.wallmat(paper, .22, int(w * 10), .9); wall(-w / 2, w / 2, 0, h, d, p, holes); fl = box(0, d / 2, -.05, w + .3, d + .3, .05, mat(floor, .38, noise=.45, scale=1.6, grain=(9, .8, 1)))
    for s in (-1, 1):
        old = set(bpy.data.objects); wall(-d / 2 - .2, d / 2, 0, h, 0, p, [h2[1:] for h2 in side if h2[0] == s]); group([o for o in bpy.data.objects if o not in old], s * w / 2, d / 2, 0, -math.pi / 2 if s > 0 else math.pi / 2)
    if dado:
        hs = sorted([(a, b) for a, b, c, _ in holes if c < 1]); xs = [-w / 2] + [q for ab in hs for q in ab] + [w / 2]
        for a, b in zip(xs[::2], xs[1::2]): box((a + b) / 2, d - .11, 0, b - a, .03, .95, mat(paper * .55, .5)); box((a + b) / 2, d - .13, .95, b - a, .05, .04, mat(.10, .4))
    box(0, d / 2, h, w + .3, d + .3, .05, mat(.35, .9)); return fl
def frame(x0, x1, z0, z1, y, m=.10, bars=(1, 1), pane=True):
    m = M(m); t = .06; [box((x0 + x1) / 2, y, z, x1 - x0 + t, .10, t, m) for z in (z0 - t / 2, z1 - t / 2)]; [box(x, y, z0, t, .10, z1 - z0, m) for x in (x0, x1)]
    for i in range(1, bars[0] + 1): box(x0 + (x1 - x0) * i / (bars[0] + 1), y, z0, t * .7, .06, z1 - z0, m)
    for i in range(1, bars[1] + 1): box((x0 + x1) / 2, y, z0 + (z1 - z0) * i / (bars[1] + 1), x1 - x0, .06, t * .7, m)
    if pane: glass(x0, x1, z0, z1, y + .01)
def tv(x, y, z, rz=0, on=False, k=1.):
    scr = mat(1., emit=3.2) if on else mat(.02, .12); return group([box(0, 0, 0, .74 * k, .44 * k, .58 * k, mat(.045, .4), bevel=.02), box(-.06 * k, -.225 * k, .07 * k, .54 * k, .012, .44 * k, scr), *[ball(.30 * k, -.23 * k, (.42 - i * .1) * k, .022 * k, .6) for i in range(3)], tube([(0, 0, .58 * k), (-.2 * k, 0, .9 * k)], .006, .5), tube([(0, 0, .58 * k), (.2 * k, 0, .9 * k)], .006, .5)], x, y, z, rz)
def car(x, y, rz=0, c=.35, lights=True, taxi=False, van=False, stripe=None, sign=None, dent=False):
    """Looks along +x."""
    p = mat(c, .22); dark = mat(.012, .08); L, w = (4.7, 1.85) if van else (4.3, 1.7); parts = []
    def prof(pts, wid, m, bev=.06):
        n = len(pts); v = [(a, s * wid / 2, b) for s in (-1, 1) for a, b in pts]; f = [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]; me = bpy.data.meshes.new('car'); me.from_pydata(v, [], f); me.validate(); o = link('car', me, m); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3; parts.append(o)
    if van: prof([(-2.3, .32), (2.35, .32), (2.35, .95), (1.75, 1.15), (1.25, 2.05), (-2.3, 2.1)], w, p); prof([(1.30, 1.22), (1.82, 1.16), (1.33, 1.95), (.55, 1.95), (.55, 1.22)], w + .02, dark, .01); prof([(1.80, 1.16), (1.86, 1.16), (1.36, 1.98), (1.29, 1.98)], w - .2, dark, .005)
    else: prof([(-2.15, .32), (2.15, .32), (2.18, .70), (1.95, .82), (.95, .90), (-1.45, .92), (-2.12, .88)], w, p); prof([(-1.45, .90), (1.0, .88), (.42, 1.38), (-.95, 1.40)], w - .22, dark, .05); prof([(-1.0, 1.36), (.46, 1.34), (.40, 1.42), (-.92, 1.44)], w - .20, p, .03); [parts.append(box(a, s * (w / 2 - .10), .88, .07, .05, .5, p, ry=r)) for s in (-1, 1) for a, r in ((-.22, 0), (.88, -.86), (-1.36, .82))]
    for a in ((-1.45, 1.5) if van else (-1.35, 1.35)):
        for s in (-1, 1): parts += [rod((a, s * (w / 2 - .20), .33), (a, s * (w / 2 + .01), .33), .33, .015, n=24), rod((a, s * (w / 2), .33), (a, s * (w / 2 + .025), .33), .18, mat(.5, .3, metal=1), n=18)]
    fx = 2.36 if van else 2.17; bx = -2.31 if van else -2.14
    for s in (-1, 1): parts += [rod((fx - .06, s * .62, .64), (fx + .02, s * .62, .64), .11, mat(1., emit=12) if lights else mat(.10, .2), n=18), box(bx, s * .68, .62, .04, .22, .13, mat(RED, .3, emit=2.5 if lights else 0))]
    for q in (fx + .03, bx - .02): parts.append(box(q, 0, .38, .08, w * .96, .13, mat(.6, .25, metal=1), rz=.12 if dent and q > 0 else 0))
    if stripe is not None: parts += [box(-.4, s * (w / 2 + .006), .95 if van else .55, 3.6, .012, .20 if van else .12, mat(stripe, .4)) for s in (-1, 1)]
    if sign and van: parts += [sign(-.9, s * (w / 2 + .02), 1.22, 0 if s < 0 else math.pi) for s in (-1, 1)]
    if taxi: parts.append(box(-.2, 0, 1.43, .2, .5, .16, mat(1., emit=2)))
    if lights: parts += [lamp(fx + .15, s * .62, .64, 260, .06, 'SPOT', (fx + 6, s * .8, 0), spot=1.0) for s in (-1, 1)]
    return group(parts, x, y, 0, rz)
def tower_sign(x, y, z, rz=0, k=.6):
    r = mat(RED, .5, emit=.12); w = .9; return group([box(0, 0, 0, k, .012, k, r), *[box(s * k * .27, -.012, k * .56, k * .15, .012, k * .28, w) for s in (-1, 0, 1)], box(0, -.012, k * .16, k * .5, .012, k * .44, w), box(0, -.02, k * .16, k * .14, .012, k * .22, r)], x, y, z, rz)
def brolly_sign(x, y, z, rz=0, k=.6):
    w = .9; pts = [(math.cos(a) * k * .38, -.012, k * .42 + math.sin(a) * k * .36) for a in np.linspace(0, math.pi, 14)]; return group([box(0, 0, 0, k, .012, k, mat(BROWN, .5, emit=.12)), quad(pts, w), box(0, -.012, k * .12, k * .04, .012, k * .32, w), box(k * .06, -.012, k * .12, k * .14, .012, k * .04, w)], x, y, z, rz)
def umbrella(c=.06, r=.55): return group([rod((0, 0, .55), (0, 0, .78), r, mat(c, .4), .02, 10), rod((0, 0, -.05), (0, 0, .82), .01, .4)])
def fall(p, v, q, a=0., turns=(2, 0)):
    """Something small thrown from p with the speed v, q seconds later: (where, how it is turned). It falls, jumps once, slides a little and stays lying flat on the ground. turns: how often it turns over on the way, whole turns only."""
    G = 9.8; q = max(0, q); t1 = (v[2] + math.sqrt(v[2] ** 2 + 2 * G * p[2])) / G; up_ = .28 * (G * t1 - v[2]); t2 = 2 * up_ / G; far = min(q, t1) + .45 * min(max(0, q - t1), t2) + .16 * (1 - math.exp(-6 * max(0, q - t1 - t2))) * .45
    z = p[2] + v[2] * q - G / 2 * q * q if q < t1 else up_ * (q - t1) - G / 2 * (q - t1) ** 2 if q < t1 + t2 else 0; k = min(1, q / (t1 + t2))
    return (p[0] + v[0] * far, p[1] + v[1] * far, max(0, z) + .003), (math.tau * turns[0] * k, math.tau * turns[1] * k, a + 5 * v[0] * (far if q < t1 + t2 else far))
def car_door(g, c, side=-1):
    """The front door of a car(): opens with rotation_euler.z = side * -1.1. Without it nobody gets out of a car, they just stand next to it."""
    y = side * .862; m = mat(c, .22); hole = box(.28, side * .853, .37, .96, .006, .50, mat(.012, .3)); d = group([box(-.5, 0, .35, 1.0, .035, .54, m), box(-.98, 0, .88, .035, .03, .44, m), box(-.52, 0, 1.30, .95, .03, .03, m), rod((-.04, 0, .88), (-.46, 0, 1.32), .017, m), box(-.86, side * .025, .76, .14, .02, .025, mat(.6, .25, metal=1))], .78, y); d.parent = hole.parent = g; return d
def suitcase(k=1.): return group([box(0, 0, -.40 * k, .16 * k, .56 * k, .38 * k, mat(.10, .45), bevel=.02), *[box(0, a * k, -.40 * k, .165 * k, .03, .385 * k, .3) for a in (-.17, .17)], tube([(0, -.07, -.02), (0, -.06, .02), (0, .06, .02), (0, .07, -.02)], .011, .05)])
def crate(k=1.): return group([box(0, 0, 0, .52 * k, .36 * k, .02, .3)] + [box(0, s * .17 * k, .03 + i * .10 * k, .52 * k, .015, .075 * k, .34) for i in range(3) for s in (-1, 1)] + [box(s * .25 * k, 0, .03 + i * .10 * k, .015, .36 * k, .075 * k, .3) for i in range(3) for s in (-1, 1)] + [ball((i % 4 - 1.5) * .11 * k, (i // 4 - 1) * .10 * k, .27 * k, .062 * k, mat(RED if i % 5 == 2 else .4, .4)) for i in range(12)])
def ladder(L=3.2, w=.42, c=.42): return group([box(s * w / 2, 0, 0, .05, .035, L, mat(c, .6)) for s in (-1, 1)] + [rod((-w / 2, 0, .3 + i * .3), (w / 2, 0, .3 + i * .3), .016, c) for i in range(int((L - .3) / .3) + 1)])

# ---- the street
class Lamp:
    """A lamp of Third Street: post, lantern, light, the glow in the air. power(0..1) at any time."""
    def __init__(self, x, y, h=3.6, watts=420, side=1, air=True):
        m = mat(.05, .5); rod((x, y, 0), (x, y, .8), .09, m, .07); rod((x, y, .8), (x, y, h - .1), .045, m); rod((x, y, h - .12), (x, y, h - .04), .14, m, .17, 6)
        self.glass = rod((x, y, h - .04), (x, y, h + .36), .13, .1, .19, 6); self.glass.visible_shadow = False; self.gm = bpy.data.materials.new('lg'); self.gm.use_nodes = True; b = next(q for q in self.gm.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.12, .12, .12, 1); b.inputs['Roughness'].default_value = .15; b.inputs['Emission Color'].default_value = (1, 1, 1, 1); self.em = b.inputs['Emission Strength']; self.glass.data.materials.clear(); self.glass.data.materials.append(self.gm)
        for i in range(6): a = i * math.pi / 3; rod((x + .13 * math.cos(a), y + .13 * math.sin(a), h - .04), (x + .19 * math.cos(a), y + .19 * math.sin(a), h + .36), .010, m)
        rod((x, y, h + .36), (x, y, h + .56), .23, m, .03, 6); ball(x, y, h + .60, .035, m); self.w = watts; self.l = lamp(x, y, h + .12, watts, .12); self.air = beam((x, y, .02), (x, y, h + .1), 1.9, .12, .05) if air else None
        if self.air: n = self.air[1]; n.default_value = 0; mr = n.node; mr.inputs[3].default_value = 0; self.k = mr.inputs[4]
        CONES.append(((x, y, h + .05), (x, y, .02), .16, 1.35, lambda: self.on)); CONES.append(((x, y, h + .16), None, .0, .62, lambda: self.on)); self.power(1)
    def power(self, k):
        self.on = k
        self.em.default_value = 9 * k; self.l.data.energy = self.w * k
        if self.air: self.k.default_value = .075 * k
        return self
def flick(t, at, on=False):
    """A bulb that dies (or catches) at a given second."""
    u = t - at; seq = [1, 0, .7, 0, 1, .2, 0, .5, 0]; i = int(u * 9); return (0 if on else 1) if u < 0 else ((1 if on else 0) if i >= len(seq) else (1 - seq[i] if on else seq[i]))
def ground(x0=-40, x1=40, kerb=0, wet=True, far=-7.4):
    """Road along x. The pavement in front of the houses begins at y = kerb and the houses at kerb + 3."""
    people.PAVE.append((kerb, far)); box((x0 + x1) / 2, (kerb + far) / 2, -.12, x1 - x0, kerb - far, .10, mat(.045, .55, wet=wet, scale=.55, name='road')); box((x0 + x1) / 2, kerb + 1.6, -.1, x1 - x0, 3.2, .22, mat(.11, .5, wet=wet, scale=.9, name='pave', noise=.2)); box((x0 + x1) / 2, kerb + .06, -.1, x1 - x0, .14, .235, mat(.24, .6)); box((x0 + x1) / 2, far - 1.6, -.1, x1 - x0, 3.2, .22, mat(.11, .5, wet=wet, scale=.9, name='pave', noise=.2)); [box(x, kerb + 1.6, .118, .02, 3.1, .004, .04) for x in np.arange(x0, x1, 1.6)]
    dress.road(x0, x1, kerb, int(kerb * 10)); dress.litter(max(x0, -18), min(x1, 30), kerb + .15, kerb + 2.9, 70, int(kerb * 10), .122); dress.litter(max(x0, -18), min(x1, 30), kerb - .9, kerb - .05, 34, 9, -.018)
def facade(x0, x1, y, floors=3, seed=1, c=.13, shop=None, fh=3.1, base=3.4, lit=.3, face=-1, win=(1.0, 1.55), gap=1.9, skip=(), rooms=(), free=None, foot=.12):
    """One house. Its front looks towards -y (face=-1) or +y. shop: a function that fills the ground floor, or None for a plain one with a door."""
    r = random.Random(seed); old = set(bpy.data.objects); w = x1 - x0; n = max(1, int(w / gap)); st = w / n; h = base + floors * fh; m = dress.wallmat(c, r.choice((.15, .35, .6, 1)), seed); r = random.Random(seed); hs = []
    for f in range(floors):
        for i in range(n):
            a = x0 + st * (i + .5); z = base + f * fh + .75; hs.append((a - win[0] / 2, a + win[0] / 2, z, z + win[1]))
    if shop: hs.append((x0 + .35, x1 - .35, .55 if shop != 'open' else .1, base - .65))
    wall(x0, x1, 0, h, y, m, hs, .3); box((x0 + x1) / 2, y - .12, h - .25, w + .1, .55, .3, mat(c * 1.5, .7)); box((x0 + x1) / 2, y - .10, base - .28, w, .42, .22, mat(c * 1.6, .7))
    for k, (a, b, z, zz) in enumerate(hs[:floors * n]):
        box((a + b) / 2, y - .2, z - .10, b - a + .25, .2, .10, mat(c * 1.9, .7)); box((a + b) / 2, y - .17, zz, b - a + .2, .12, .14, mat(c * 1.5, .7)); box((a + b) / 2, y - .02, z, .05, .05, zz - z, .05); box((a + b) / 2, y - .02, z + (zz - z) * .55, b - a, .05, .05, .05)
        if k in skip: continue
        on = r.random() < lit; e = r.choice((.35, .55, .8)); quad([(a, y + .05, z), (b, y + .05, z), (b, y + .05, zz), (a, y + .05, zz)], mat(e, .5, emit=e * 1.5) if on else mat(.015, .08))
        if on:
            q = r.random(); dk = mat(.06, .9)
            if q < .5: [box(a + (b - a) * s, y - .0, z, (b - a) * .22, .02, zz - z, mat(.22, .9, emit=.10)) for s in (.10, .90)]
            elif q < .75: box((a + b) / 2, y, z + (zz - z) * .55, b - a, .02, (zz - z) * .45, mat(.35, .9, emit=.2))
            if q > .6: ball((a + b) / 2 + .15, y + .01, z + .62, .12, dk, (1, .2, 1.2)); box((a + b) / 2 + .15, y + .01, z, .38, .03, .5, dk)
    if not shop and not free: door(x0 + 1.1, y - .17, m=mat(.05, .4)); box(x0 + 1.1, y - .5, 0, 1.4, .7, .12, .2)
    dress.front(x0, x1, y, hs[:floors * n], shop, base, h, seed, free)
    rod((x1 - .12, y - .24, 0), (x1 - .12, y - .24, h), .05, .05)
    g = [o for o in bpy.data.objects if o not in old and o.parent is None]
    for o in g: o.location.z = foot if abs(o.location.z - .12) < 1e-4 else o.location.z   # what stands in front of the house stands on the ground there
    if face > 0: e = group(g); e.matrix_world = Matrix.Translation((x0 + x1, 2 * y, 0)) @ Matrix.Rotation(math.pi, 4, 'Z')
    return h
def skyline(y=60, seed=3, x0=-70, x1=70):
    r = random.Random(seed); x = x0
    while x < x1:
        w = r.uniform(5, 12); h = r.uniform(12, 34); box(x + w / 2, y + r.uniform(0, 12), 0, w, 6, h, mat(.02, 1)); [box(x + r.uniform(.6, w - .6), y - 3.1, r.uniform(4, h - 1.5), .5, .1, .8, mat(.7, emit=r.choice((.3, .6, 1.)))) for _ in range(int(h * w / 26))]; x += w * r.uniform(.8, 1.1)
def shopwin(x0, x1, y, name=None, signc=.75, z=2.75, emit=1.2, back=3.2, paper=.35, light=70):
    """A lit shop behind the glass of a facade(shop=...): floor, back wall, a lamp."""
    box((x0 + x1) / 2, y + back / 2, 0, x1 - x0, back, .12, .14); box((x0 + x1) / 2, y + back, 0, x1 - x0, .1, 3, mat(paper, .9)); [box(a, y + back / 2, 0, .1, back, 3, mat(paper * .8, .9)) for a in (x0, x1)]; box((x0 + x1) / 2, y + back / 2, 2.95, x1 - x0, back, .05, .4)
    if name: box((x0 + x1) / 2, y - .22, z, x1 - x0 - .3, .10, .52, mat(.03, .5)); text(name, (x0 + x1) / 2, y - .29, z + .26, .42, mat(signc, emit=emit))
    return lamp((x0 + x1) / 2, y + 1.3, 2.6, light, .3) if light else None

import dress
