"""People for the films and the press photographs: real bodies with faces, hands and clothes, on bones that can be posed.
The bodies, clothes and hair come from MakeHuman (CC0, public domain) in the npm package ara3d-data; put its folder `assets` where HUMANS points (see README). Only the finished pictures are part of the game.
Everything is metres. A person stands at (x, y), looks along `yaw` (0 = away from the usual camera, +y) and gets hands and feet as points in their own frame: x to their right, y forward, z up."""
import bpy, gzip, json, math, os, struct, numpy as np
import life
from mathutils import Matrix, Vector
from PIL import Image
HERE = os.environ.get('HUMANS', '/tmp/tertius-humans/assets'); TEX = os.environ.get('HUMANTEX', '/tmp/tertius-humantex'); os.makedirs(TEX, exist_ok=True)
RED = (.50, .008, .016)

def pack(f):
    b = gzip.decompress(open(f'{HERE}/{f}.pack', 'rb').read()); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8 + n]); T = {'Uint32Array': '<u4', 'Uint8Array': 'u1', 'Float32Array': '<f4', 'Uint16Array': '<u2'}
    return h['meta'], {a['name']: np.frombuffer(b, T[a['type']], a['length'], 8 + n + a['offset']) for a in h['arrays']}
_m, _a = pack('base'); BASE = _a['positions'].reshape(-1, 3).astype(float); NV = len(BASE); BODY = 13380
BONES = [b['name'] for b in _m['bones']]; IX = {n: i for i, n in enumerate(BONES)}; PAR = [IX.get(b['parent'], -1) for b in _m['bones']]; HEADJ = [_m['joints'][b['head']] for b in _m['bones']]; TAILJ = [_m['joints'][b['tail']] for b in _m['bones']]
ORDER = []
while len(ORDER) < len(PAR): ORDER += [i for i in range(len(PAR)) if i not in ORDER and (PAR[i] < 0 or PAR[i] in ORDER)]
WEI = np.zeros((NV, len(BONES)), 'f4'); _r = np.repeat(np.arange(NV), np.diff(_a['wOff'].astype(int))); np.add.at(WEI, (_r, _a['wBone']), _a['wVal']); WEI /= WEI.sum(1, keepdims=True) + 1e-9
FACES = _a['faceVerts'].reshape(-1, 4).astype(int); FUV = _a['faceUVs'].reshape(-1, 4).astype(int); UV = _a['uvs'].reshape(-1, 2); CAT = json.load(open(f'{HERE}/catalog.json'))
_t = {}
def target(name):
    if not _t: m, a = pack('targets'); _t.update(m=m['targets'], **a)
    o, n, s = _t['m'][name]; q = slice(o, o + n); dec = lambda lo, hi: (np.cumsum(_t[lo][q].astype(int) | _t[hi][q].astype(int) << 8) & 0xffff).astype('<u2').view('<i2') * s; return np.cumsum(_t['idx'][q].astype(int)) & 0xffff, np.stack([dec('xlo', 'xhi'), dec('ylo', 'yhi'), dec('zlo', 'zhi')], -1)

# g: how much a woman, age: 0 young, 1 old, fat and mus from -1 to 1, tall in metres, d: what makes the face theirs, wear: the outfit under whatever the scene puts over it
SUIT, SUIT2, FSUIT, WORK, OVER = 'toigo_male_double-breasted_suit', 'male_elegantsuit01', 'toigo_female_double-breasted_suit', 'male_casualsuit05', 'male_worksuit01'
CH = {
    'iris': dict(g=1, age=.12, hair='toigo_curled_under_bob', mane=.10, skin=.52, tall=1.67, d={'nose/nose-scale-vert-decr': .3, 'head/head-oval': .5, 'cheek/cheek-bones-incr': .5}),
    'theo': dict(g=0, age=.30, hair='short02', mane=.05, skin=.50, tall=1.77, glasses=1, d={'head/head-rectangular': .5, 'nose/nose-hump-incr': .4, 'chin/chin-height-incr': .3}),
    'dario': dict(wear={'jacket': WORK}, g=0, age=.10, race='african', hair='short04', mane=.015, skin=.16, tall=1.80, mus=.2, d={'head/head-oval': .4}),
    'rufus': dict(wear={'apron': OVER}, g=0, age=.55, fat=.55, mus=.5, beard=.10, skin=.46, tall=1.80, d={'head/head-square': .7, 'nose/nose-scale-horiz-incr': .5, 'neck/neck-scale-horiz-incr': .4}),
    'milo': dict(wear={'jacket': WORK, 'shirt': 'male_casualsuit03'}, g=0, age=.0, fat=-.4, mus=-.3, hair='culturalibre_hair_05', mane=.09, skin=.55, tall=1.74, d={'head/head-triangular': .5, 'nose/nose-scale-horiz-decr': .4, 'ears/ear-wing-incr': .5}),
    'silas': dict(g=0, age=.85, fat=-.5, hair='short01', mane=.34, skin=.40, tall=1.78, hat=.10, stub=.55, d={'head/head-rectangular': .7, 'nose/nose-hump-incr': .8, 'cheek/cheek-volume-decr': .8}),
    'magnus': dict(g=0, age=.45, fat=.25, mus=.5, hair='short04', mane=.10, skin=.52, tall=1.86, d={'head/head-square': .8, 'chin/chin-width-incr': .6, 'nose/nose-scale-vert-incr': .3}),
    'abel': dict(wear={'jacket': WORK}, g=0, age=.40, race='asian', fat=-.2, mus=.2, hair='culturalibre_hair_02', mane=.03, skin=.32, tall=1.72, stub=.6, d={'head/head-diamond': .5}),
    'vera': dict(wear={'dress': 'toigo_female_suit'}, g=1, age=.65, hair='rehmanpolanski_hair_bun_brown', mane=.30, skin=.48, tall=1.68, glasses=1, d={'head/head-oval': .6, 'nose/nose-hump-incr': .5}),
    'nora': dict(g=1, age=.20, race='african', hair='afro01', mane=.02, skin=.24, tall=1.70, d={'head/head-oval': .5, 'cheek/cheek-bones-incr': .5}),
    'ada': dict(g=1, age=1., fat=.2, hair='toigo_blunt_bob', mane=.60, skin=.50, tall=1.72, d={'head/head-round': .4, 'nose/nose-point-down': .4}),
    'otis': dict(wear={'jacket': WORK}, g=0, age=.80, fat=.35, hair='short01', mane=.36, beard=.42, skin=.34, tall=1.76, d={'nose/nose-scale-horiz-incr': .8, 'head/head-rectangular': .5}),
    'third': dict(g=0, age=.60, fat=-.35, hair='short01', mane=.10, skin=.22, tall=1.80, hat=.09, d={'head/head-rectangular': .6, 'cheek/cheek-volume-decr': .6}),
    'guard': dict(g=0, age=.25, fat=.1, mus=.8, hair='short04', mane=.04, skin=.44, tall=1.88, d={'head/head-square': .7}),
    'man': dict(wear={'jacket': WORK}, g=0, age=.35, hair='short02', mane=.09, skin=.46, tall=1.76, d={}),
    'woman': dict(g=1, age=.30, hair='toigo_inverted_bob', mane=.08, skin=.48, tall=1.67, d={}),
    'landlord': dict(g=0, age=.65, fat=.9, hair='short04', mane=.20, skin=.48, tall=1.74, glasses=1, d={'head/head-round': .8, 'neck/neck-double-incr': 1}),
}
CH['old'] = CH['silas']
MOOD = {'calm': {}, 'smile': {'mouth-corner-puller': .9, 'eyebrows-up': .2}, 'angry': {'eyebrows-down': 1, 'mouth-compression': .7, 'eye-slit': .3}, 'nervous': {'eyebrows-inner-up': .9, 'mouth-depression': .4, 'mouth-retraction': .3}, 'away': {'eyebrows-inner-up': .2}, 'caught': {'eyebrows-up': .8, 'mouth-open': .2}}
def shape(who, mood):
    C = CH[who]; v = BASE.copy()
    def add(name, w):
        if abs(w) < 1e-3: return
        i, d = target(name); np.add.at(v, i, d * w)
    race = C.get('race', 'caucasian'); sexes = [('female', C['g']), ('male', 1 - C['g'])]; ages = [('young', 1 - C['age']), ('old', C['age'])]; f, m = C.get('fat', 0), C.get('mus', 0)
    fw = [('averageweight', 1 - abs(f)), ('maxweight' if f > 0 else 'minweight', abs(f))]; mw = [('averagemuscle', 1 - abs(m)), ('maxmuscle' if m > 0 else 'minmuscle', abs(m))]
    for s, a in sexes:
        for y, b in ages:
            add(f'macrodetails/{race}-{s}-{y}', a * b)
            for x, c in mw:
                for w, e in fw: add(f'macrodetails/universal-{s}-{y}-{x}-{w}', a * b * c * e)
    d = dict(C['d']); a_ = C['age']; add('head/head-age-incr', a_ * .8); [add(f'eyes/{q}-eye-bag-incr', a_ * .7) for q in 'lr']
    if C['g'] < .5: d.update({k: d.get(k, 0) + w for k, w in (('chin/chin-width-incr', .25), ('eyebrows/eyebrows-trans-down', .3), ('neck/neck-scale-horiz-incr', .15))})
    both = lambda n: [n] if n in _t['m'] else [f'{n.split("/")[0]}/{q}-{n.split("/")[1]}' for q in 'lr']
    for n, w in d.items(): [add(x, w) for x in both(n)]
    for n, w in MOOD[mood].items():
        p = f'expression/units/{race}/'; k = [p + n] if p + n in _t['m'] else [p + n.replace('-', f'-{s}-', 1) for s in ('left', 'right')]; [add(x, w) for x in k]
    lo = v[:BODY, 1].min(); v[:, 1] -= lo; v *= C['tall'] / v[:BODY, 1].max(); return np.stack([-v[:, 0], v[:, 2], v[:, 1]], -1)       # to the person's frame

def grey(name, alpha=False):
    """A texture as light and dark alone."""
    f = f'{TEX}/{name.rsplit(".", 1)[0]}.png'
    if not os.path.exists(f):
        im = Image.open(f'{HERE}/textures/{name}'); a =  np.asarray(im.convert('RGBA').resize((min(im.width, 1024),) * 2, Image.BOX)).copy(); a[..., :3] = a[..., :3].max(-1, keepdims=True) if 'hair' in name else np.asarray(Image.fromarray(a).convert('L'))[..., None]
        if 'skin' in name: a[..., :3] = (255 * np.clip((a[..., :3] / 255. / np.median(a[..., 0]) * 255) ** 1.7 * .5, 0, 1)).astype('uint8')
        Image.fromarray(a).save(f)
    return f
_LUM = {}
def lum(f): return _LUM.setdefault(f, np.asarray(Image.open(f).convert('L'), float) / 255)
def band(c):
    """An armband shines a little by itself, otherwise its colour drowns in the light on the sleeve."""
    n = f'band {tuple(round(x, 3) for x in c)}'; m = bpy.data.materials.get(n)
    if m: return m
    m = bpy.data.materials.new(n); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = (*((1, .27, .07, 1) if c[1] > .05 else (1, .02, .03, 1)),); b.inputs['Emission Strength'].default_value = .15; b.inputs['Specular IOR Level'].default_value = 0; return m
def material(f=None, rough=.75, alpha=False, normal=None, key=None):
    """The picture of the thing times the colour in the corners of the mesh."""
    n = f'human {f} {rough} {alpha}'; m = bpy.data.materials.get(n[-60:])
    if m: return m
    m = bpy.data.materials.new(n[-60:]); m.use_nodes = True; t = m.node_tree; b = next(x for x in t.nodes if x.type == 'BSDF_PRINCIPLED'); a = t.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .25
    if f:
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f, check_existing=True); i.image.colorspace_settings.name = 'Non-Color'; x = t.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; t.links.new(i.outputs[0], x.inputs[0]); t.links.new(a.outputs[0], x.inputs[1]); t.links.new(x.outputs[0], b.inputs['Base Color'])
        if alpha: t.links.new(i.outputs[1], b.inputs['Alpha'])
    else: t.links.new(a.outputs[0], b.inputs['Base Color'])
    if normal:
        i = t.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{HERE}/textures/{normal}', check_existing=True); i.image.colorspace_settings.name = 'Non-Color'; q = t.nodes.new('ShaderNodeNormalMap'); t.links.new(i.outputs[0], q.inputs['Color']); t.links.new(q.outputs[0], b.inputs['Normal'])
    return m
def mesh(name, v, f, col=None, material=None, uv=None):
    """f: corners of every face, -1 fills a triangle in a list of quads."""
    me = bpy.data.meshes.new(name); me.vertices.add(len(v)); me.vertices.foreach_set('co', np.asarray(v, 'f4').ravel()); f = np.asarray(f, 'i4'); k = f >= 0; n = k.sum(1)
    me.loops.add(int(n.sum())); me.loops.foreach_set('vertex_index', f[k]); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', (np.cumsum(n) - n).astype('i4')); me.update(calc_edges=True)
    if uv is not None: l = me.uv_layers.new(name='UV'); l.data.foreach_set('uv', np.asarray(uv, 'f4').ravel())
    if col is not None:
        col = np.asarray(col, 'f4'); c = np.ones((len(v), 4), 'f4'); c[:, :3] = col[:, None] if col.ndim == 1 else col; a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', c.ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(f), bool)); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if material: me.materials.append(material)
    return o
def vnormals(v, f):
    f = np.where(f < 0, f[:, [0]], f); n = np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]]); o = np.zeros_like(v); [np.add.at(o, f[:, k], n) for k in range(4)]; return o / (np.linalg.norm(o, axis=1, keepdims=True) + 1e-12)

class Part:
    """A piece of clothing or hair laid on a body: where its corners are at rest, which bones pull them, and its picture."""
    def __init__(s, B, kind, pid):
        meta, a = pack(f'proxies/{kind}_{pid}'); ref = a['refs'].reshape(-1, 3).astype(int); w = a['weights'].reshape(-1, 3).astype(float); off = a['offsets'].reshape(-1, 3).astype(float); k = [abs(B[q[0], ax] - B[q[1], ax]) / q[2] if q else .1 for q, ax in zip(meta['scale'], (0, 2, 1))] if meta.get('scale') else [.1] * 3
        off = np.stack([-off[:, 0] * k[0], off[:, 2] * k[2], off[:, 1] * k[1]], -1); s.v = (B[ref] * w[..., None]).sum(1) + off; W = np.clip(w, 0, None); W /= W.sum(1, keepdims=True) + 1e-9; s.w = (WEI[ref] * W[..., None]).sum(1); z = a['faceSizes'].astype(int); s.f = np.full((len(z), 4), -1); s.t = np.zeros((len(z), 4), int); st = np.cumsum(z) - z
        stride = 4 if len(a['faceVerts']) == 4 * len(z) else 0
        for j in range(4): q = z > j; i = (np.arange(len(z)) * 4 if stride else st) + j; s.f[q, j] = a['faceVerts'][i[q]]; s.t[q, j] = a['faceUVs'][i[q]]
        s.uv = a['uvs'].reshape(-1, 2).copy(); s.hide = a['deleteVerts'].astype(int); s.m = meta.get('material') or {}; s.kind = kind; s.col = np.ones(len(s.v))
    def loops(s): return s.uv[s.t[s.f >= 0]]
    def light(s, f):
        """How light the picture is under every corner."""
        im = lum(f); h, w = im.shape; t = np.zeros(len(s.v), int); t[s.f[s.f >= 0]] = s.t[s.f >= 0]; q = s.uv[t] % 1; return im[np.clip(((1 - q[:, 1]) * h).astype(int), 0, h - 1), np.clip((q[:, 0] * w).astype(int), 0, w - 1)]

def pieces(f, n):
    """Which corners hang together: a jacket and the trousers under it are two pieces."""
    p = np.arange(n); f = np.where(f < 0, f[:, [0]], f)
    while True:
        m = p[f].min(1); q = p.copy(); [np.minimum.at(q, f[:, k], m) for k in range(4)]; q = q[q]
        if (q == p).all(): return p
        p = q
def frame(d, hint):
    x = d / (np.linalg.norm(d) + 1e-9); z = hint - x * (hint @ x); z = z / (np.linalg.norm(z) + 1e-9); return np.stack([x, np.cross(z, x), z], 1)
def rot(ax, a):
    ax = np.asarray(ax, float); ax = ax / (np.linalg.norm(ax) + 1e-12); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + math.sin(a) * K + (1 - math.cos(a)) * K @ K
def part(R, k):
    """k of the way from no turn to R."""
    c = np.clip((np.trace(R) - 1) / 2, -1, 1); a = math.acos(c); ax = np.array([R[2, 1] - R[1, 2], R[0, 2] - R[2, 0], R[1, 0] - R[0, 1]]); return np.eye(3) if a < 1e-5 else rot(ax, a * k)
def limb(a, b, l1, l2, hint):
    """Elbow or knee: two bones of l1 and l2 between a and b, bent towards hint."""
    d = b - a; L = np.linalg.norm(d); M = (l1 + l2) * .9985
    if L > M: b = a + d / L * M; d = b - a; L = M
    if L < abs(l1 - l2) * 1.05 + .06: L0 = abs(l1 - l2) * 1.05 + .06; b = a + d / (L + 1e-9) * L0; d = b - a; L = L0
    u = d / L; x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); s = hint - u * (hint @ u); s /= np.linalg.norm(s) + 1e-9; return a + u * x + s * h, b
X = np.array([1., 0, 0]); Y = np.array([0, 1., 0]); Z = np.array([0, 0, 1.])

WEAR = {'long': (SUIT, FSUIT), 'coat': (SUIT, FSUIT), 'jacket': (SUIT2, FSUIT), 'dress': ('male_casualsuit03', 'female_elegantsuit01'), 'apron': ('male_casualsuit01', 'female_elegantsuit01'), 'shirt': ('male_casualsuit01', 'female_elegantsuit01')}
PAVE = []   # (kerb, far) of the street in the shot, filled by kit.ground
def floor(x, y):
    """How high the ground is there. The pavement is .12 above the road."""
    return max([.12 * np.clip((y - k) / .12, 0, 1) if y > (k + f) / 2 else .12 * np.clip((f - y) / .12, 0, 1) for k, f in PAVE], default=0)
NOW = [None]   # the second of the shot, or None for a still picture (then nobody breathes)
class Person:
    """coat: long, coat, jacket, dress, apron, shirt. tone: how light the coat is (or a colour)."""
    def __init__(self, who, coat='coat', tone=.12, legs=.05, mood='calm', size=1., pin=None, bag=None, wide=1., wear=None):
        if who == 'ada': tone = .30   # a dark cardigan, or from far away she is only a pale shape
        C = CH[who]; self.who, self.coat, self.tone, self.legs, self.size, self.pin, self.mood = who, coat, tone, legs, size, pin, mood; self.hidden = False; self.held = {}; self.C = C
        B = shape(who, mood); self.B = B; self.J = np.array([B[j].mean(0) for j in HEADJ]); self.T = np.array([B[j].mean(0) for j in TAILJ]); J = lambda n: self.J[IX[n]]; self.hip0 = (J('upperleg01.L')[2] + J('upperleg01.R')[2]) / 2
        t = np.array(tone if isinstance(tone, tuple) else (tone,) * 3); f = C['g'] > .5; self.root = bpy.data.objects.new('root', None); bpy.context.scene.collection.objects.link(self.root); self.obs = []; hidden = np.zeros(NV, bool); under = coat in ('coat', 'long')
        out = Part(B, 'outfit', wear or C.get('wear', {}).get(coat) or WEAR[coat][f]); pc = pieces(out.f, len(out.v)); used = np.zeros(len(out.v), bool); used[out.f[out.f >= 0]] = True; out.leg = np.zeros(len(out.v), bool); low = self.hip0 - .25
        for q in np.unique(pc[used]):
            k = pc == q; z = out.v[k, 2]
            if z.min() < low: out.leg |= k if z.max() < self.hip0 + .24 else k & bool(0)
        g = grey(out.m['diffuse']); l = out.light(g); c = np.ones((len(out.v), 3)); leg = out.leg; c[leg] = legs / max(.04, np.median(l[leg])) if leg.any() else 1; c[~leg] = t / max(.04, np.median(l[~leg])); out.col = c
        if coat == 'dress' and f and leg.any(): c[leg] = t * .4 / max(.04, np.median(l[leg]))
        if under: n = vnormals(out.v, out.f); out.v = out.v + n * .010 * (~leg)[:, None]
        hidden[out.hide] = True; shoe = Part(B, 'shoes', 'shoes02' if f else 'shoes04'); hidden[shoe.hide] = True; sg = grey(shoe.m['diffuse']); shoe.col = np.full(len(shoe.v), .05 / max(.03, np.median(shoe.light(sg)))); self.sole = min(0, shoe.v[:, 2].min())
        self.add(out, material(g, .85, normal=out.m.get('normal'))); self.add(shoe, material(sg, .35))
        if C.get('hair'):
            h = Part(B, 'hair', C['hair']); q = grey(h.m['diffuse']); a = lum(q); h.col = np.full(len(h.v), C['mane'] / max(.05, np.percentile(h.light(q), 60)))
            if C.get('hat'): k = h.v[:, 2] < J('eye.L')[2] + .038; q_ = k[np.where(h.f < 0, h.f[:, [0]], h.f)].all(1); h.f, h.t = h.f[q_], h.t[q_]
            self.add(h, material(q, .55, True))
        if C.get('hat'):
            h = Part(B, 'hat', 'fedora01'); q = grey(h.m['diffuse']); h.col = np.full(len(h.v), C['hat'] / max(.05, np.median(h.light(q)))); self.add(h, material(q, .9))
        for kind, pid, c in (('eyes', 'low-poly', .85), ('eyebrows', 'eyebrow001' if f else 'eyebrow009', C.get('mane', .1) * .5)):
            e = Part(B, kind, pid); q = grey(e.m.get('diffuse') or ('eyes_brown.png' if kind == 'eyes' else f'eyebrows_{pid}.png')); e.col = np.full(len(e.v), c / (1 if kind == 'eyes' else max(.1, np.median(e.light(q))))); self.add(e, material(q, .25 if kind == 'eyes' else .8, True))
        # skin
        age = 'old' if C['age'] > .6 else 'middleage' if C['age'] > .25 else 'young'; q = grey(f"skin_{age}_{C.get('race', 'caucasian')}_{'female' if f else 'male'}.jpg"); s = Part.__new__(Part); keep = (FACES < BODY).all(1) & ~hidden[FACES].all(1); s.v = B[:BODY]; s.w = WEI[:BODY]; s.f = FACES[keep]; s.t = FUV[keep]; s.uv = UV; s.kind = 'skin'; r = s.light(q); head = WEI[:BODY, [IX['head'], IX['jaw']]].sum(1) > .3
        s.col = np.full(BODY, C['skin'] / max(.05, np.median(r[(r > .05) & (s.v[:, 2] > B[:BODY, 2].max() - .25)]))); eye = (J('eye.L') + J('eye.R')) / 2; chin = B[:BODY, 2][(np.abs(B[:BODY, 0]) < .02) & (B[:BODY, 1] > eye[1] - .03) & head].min(); u = (s.v[:, 2] - chin) / (eye[2] - chin); face = s.v[:, 1] > J('head')[1] + .0; mouth = (np.abs(s.v[:, 0]) < .030) & (np.abs(u - .40) < .075); ax = np.abs(s.v[:, 0]); jaw = np.minimum(np.minimum(.20 + .52 * np.clip((ax - .030) / .035, 0, 1) - u, u + .22), (s.v[:, 1] - J('head')[1] - .015) * 6); jaw = np.maximum(jaw, np.minimum(.10 - np.abs(u - .55) * 1.2, (.034 - ax) * 6)) * head; jaw = np.where(mouth, 0, np.clip(jaw * 9, 0, 1))
        if f: lg = s.w[:, [i for i, n in enumerate(BONES) if n.startswith(('upperleg', 'lowerleg', 'foot'))]].sum(1) > .5; s.col[lg] *= .16
        if C.get('stub'): s.col *= 1 - (1 - C['stub']) * jaw
        self.add(s, material(q, .55))
        if C.get('beard'):   # a layer of hair over the jaw
            n = vnormals(B, FACES[(FACES < BODY).all(1)])[:BODY]; b = Part.__new__(Part); k = np.random.RandomState(3).rand(BODY); b.v = s.v + n * (jaw * (.003 + .014 * np.clip((.45 - u) * 2, 0, 1) + .003 * k) - .001)[:, None]; b.w = s.w; ff = FACES[(FACES < BODY).all(1)]; b.f = ff[(jaw[ff] > .1).any(1)]; b.t = b.f; b.uv = np.zeros((BODY, 2)); b.kind = 'beard'; b.col = C['beard'] * (.7 + .6 * k); self.add(b, material(None, .95))
        if C.get('glasses'):
            V, F, n = [], [], 20
            for sx in (-1, 1):
                c = J('eye.L' if sx < 0 else 'eye.R') + (0, .034, -.004); c[0] = sx * max(abs(c[0]), .031)
                for i in range(n):
                    a = i / n * 2 * math.pi; e = np.array([math.cos(a) * .0245, 0, math.sin(a) * .0195]); o = len(V); V += [c + e, c + e * 1.13, c + e * 1.13 + (0, .004, 0), c + e + (0, .004, 0)]; F += [[(sx + 1) // 2 * n * 4 + ((i + d) % n) * 4 + j for d, j in ((0, j0), (0, (j0 + 1) % 4), (1, (j0 + 1) % 4), (1, j0))] for j0 in range(4)]
            for a, b in (((-.008, c[1], c[2]), (.008, c[1], c[2])), *(((sx * .057, c[1], c[2] + .006), (sx * .073, c[1] - .095, c[2] + .006)) for sx in (-1, 1))): o = len(V); a, b = np.array(a), np.array(b); h = np.array([0, 0, .0022]); w = np.array([0, .003, 0]) if abs(a[1] - b[1]) < .01 else np.array([.002, 0, 0]); V += [a - h - w, a + h - w, a + h + w, a - h + w, b - h - w, b + h - w, b + h + w, b - h + w]; F += [[o + j, o + (j + 1) % 4, o + 4 + (j + 1) % 4, o + 4 + j] for j in range(4)]
            b = Part.__new__(Part); b.v = np.array(V); b.w = np.zeros((len(V), len(BONES)), 'f4'); b.w[:, IX['head']] = 1; b.f = np.array(F); b.t = b.f; b.uv = np.zeros((len(V), 2)); b.kind = 'glasses'; b.col = np.full(len(V), .015); self.add(b, material(None, .3))
        self.out = out; self.skirt = None; top = ~out.leg; W = out.v[top & (out.w[:, [i for i, n in enumerate(BONES) if n.startswith(('upperarm', 'lowerarm', 'wrist', 'finger', 'metac'))]].sum(1) < .05)]; pel = J('upperleg01.L')[2]
        def girth(z): q = W[(np.abs(W[:, 2] - z) < .03) & (np.abs(W[:, 0]) < .30)]; return (np.abs(q[:, 0]).max(), q[:, 1].max(), q[:, 1].min()) if len(q) else (.17, .12, -.12)
        self.wz = pel + (.17 if under else .15); self.g1, self.g2 = girth(self.wz), girth(pel + .02); self.prof = [girth(self.wz + (pel + .02 - self.wz) * u) for u in np.linspace(0, 1, 6)]; self.g2 = tuple((max if i < 2 else min)(q[i] for q in self.prof) for i in range(3)); self.prof = [tuple((max if i < 2 else min)(q[i], self.g1[i] + (self.g2[i] - self.g1[i]) * u) for i in range(3)) for q, u in zip(self.prof, np.linspace(0, 1, 6))]
        if under or coat in ('dress', 'apron') and not (f and coat == 'dress') and not C.get('wear', {}).get(coat): self.cut(t, under)
        if pin is not None:
            A = 'R' if len(pin) > 3 else 'L'; pin = pin[:3]   # a fourth number puts the band on the right arm
            b = Part.__new__(Part); a = J('upperarm02.' + A); d = J('lowerarm01.' + A) - a; d /= np.linalg.norm(d); a = a + d * .03; q = out.w[:, [IX['upperarm01.' + A], IX['upperarm02.' + A]]].sum(1) > .4; r = np.linalg.norm(np.cross(out.v[q] - a, d), axis=1).max() if q.any() else .07; F0 = frame(d, Y); n = 24; V = [a + d * z + (F0[:, 1] * math.cos(i / n * 6.2832) + F0[:, 2] * math.sin(i / n * 6.2832)) * (r + .004) for z in (-.045, .045) for i in range(n)]
            b.v = np.array(V); b.w = np.zeros((2 * n, len(BONES)), 'f4'); b.w[:, IX['upperarm02.' + A]] = 1; b.f = np.array([[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]); b.t = b.f; b.uv = np.zeros((2 * n, 2)); b.kind = 'pin'; b.col = np.tile(np.array(pin, float), (2 * n, 1)); self.add(b, band(pin))
        self.head = self.obs[-1][1]; self.body = self.obs[0][1]; self.pose(0, 0)
    def add(self, p, m): o = mesh(p.kind, p.v, p.f, p.col, m, p.loops()); o.parent = self.root; k = np.argsort(-p.w, 1)[:, :5]; w = np.take_along_axis(p.w, k, 1); p.k, p.kw = k, w / (w.sum(1, keepdims=True) + 1e-9); self.obs.append((p, o))
    def cut(self, t, under):
        """The lower half of a coat, a skirt or an apron: rings around both legs, drawn anew for every pose."""
        n, m = 128, 26; self.sn, self.sm = n, m; th = np.linspace(0, 2 * math.pi, n) if self.coat != 'apron' else np.linspace(math.pi / 2 - 1.25, math.pi / 2 + 1.25, n); self.th = th; F = [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(m - 1) for i in range(n - 1)]; c = np.tile(t * .74 if self.coat != 'apron' else np.full(3, .62), (n * m, 1)); u = np.repeat(np.linspace(0, 1, m), n); c *= (1 - .10 * u + .10 * np.sin(np.tile(th, m) * 11) * u)[:, None]
        if self.coat != 'apron': k = np.abs(np.tile(th, m) - (math.pi / 2 + .5)) < .03; c[k] *= .3 if under else 1; c[u > .97] *= .6
        self.skirt = mesh('skirt', np.zeros((n * m, 3)), F, c, material(None, .9)); self.skirt.parent = self.root
        if self.coat == 'apron':
            o = self.out; nn = vnormals(o.v, o.f); z = self.J[IX['spine01']][2]; q = (nn[:, 1] > .25) & (np.abs(o.v[:, 0]) < .115 + .05 * np.clip((self.wz + .1 - o.v[:, 2]) * 5, 0, 1)) & (o.v[:, 2] > self.wz - .06) & (o.v[:, 2] < z - .03); b = Part.__new__(Part); b.v = o.v + nn * .012; b.w = o.w; ff = o.f; b.f = ff[q[np.where(ff < 0, ff[:, [0]], ff)].all(1)]; b.t = np.where(b.f < 0, 0, b.f); b.uv = np.zeros((len(o.v), 2)); b.kind = 'bib'; b.col = np.full(len(o.v), .62); self.add(b, material(None, .9))
    def own(self, q, x, y, yaw, z=0, hand=False):
        """('w', x, y, z), a point in the world, as the person sees it."""
        if q is None or q[0] != 'w': return q
        c, s = math.cos(yaw), math.sin(yaw); a, b, e = q[1] - x, q[2] - y, q[3] - z; return ((a * c - b * s) / self.size, (a * s + b * c) / self.size, e / self.size - (self.hip0 - self.sole - .955) * hand)
    def lids(self):
        """How far the corners of the face move when the eyes shut."""
        if not hasattr(self, 'lid'):
            race = self.C.get('race', 'caucasian'); v = np.zeros((NV, 3)); [np.add.at(v, i, d) for i, d in (target(f'expression/units/{race}/eye-{q}-closure') for q in ('left', 'right'))]; raw = BASE[:BODY, 1]; v *= self.B[:BODY, 2].max() / (raw.max() - raw.min()); self.lid = np.stack([-v[:, 0], v[:, 2], v[:, 1]], -1)[:BODY]
        return self.lid
    def hide(self, yes=True):
        self.hidden = bool(yes)
        for o in (*[x[1] for x in self.obs], self.skirt, *[x[0] for x in self.held.values()]):
            if o: o.hide_render = self.hidden
    def hold(self, ob, hand='r', off=(0, 0, 0), rot=(0, 0, 0)):
        """Something in the hand: follows it."""
        ob.parent = self.root; self.held[ob.name] = (ob, hand, off, rot); return ob
    def shoulder(self, ob, hand='r', w=.42, L=2.8, back=.55, pitch=.10):
        """A ladder (w wide, L long) on the shoulder, back: how much of it is behind."""
        q = dict(L=L, back=back); ob.parent = self.root; self.held[ob.name] = (ob, 's' + hand, w, (pitch, q), q); return ob
    def climb(self, lad, rung, a=.2, w=.42, left=1.25, right=None, up=1, **k):
        """Stands on a rung of a ladder that leans away from us (lad: where its feet are) and holds the rails: left, right: how high above the feet, None leaves the hand to the shot."""
        bx, by = lad.location.x, lad.location.y; at = lambda zl, s=0: ('w', bx + s, by + zl * math.sin(a), zl * math.cos(a)); q = at(.3 + .3 * rung); z = q[3] + .018; y = q[2] - .26; foot = lambda i, s: (lambda p: ('w', p[1], p[2] - .09, p[3] + .018 + .07))(at(.3 + .3 * (rung + i), s)); rail = lambda h, s: at((z + h) / math.cos(a), s * w / 2)
        if left: k['lg'] = rail(left, -1)
        if right: k['rg'] = rail(right, 1)
        return self.pose(bx, y, 0, z=z, lf=foot(0, -.10), rf=foot(up, .10), **{**dict(hip=.92, lean=.10), **k})
    def pose(self, x, y, yaw=0, **k):
        if NOW[0] is None: k.pop('heavy', 0); return self.draw(x, y, yaw, **k)
        return life.live(self, x, y, yaw, k)
    def draw(self, x, y, yaw=0, z=0, hip=.94, lean=0, side=0, bend=0, look=0, nod=0, tilt=0, lh=None, rh=None, lf=None, rf=None, le=None, re=None, kl=None, kr=None, twist=0, grip=None, lg=None, rg=None, talk=0, breath=0, blink=0, toe=None, glance=0):
        """hip: height of the hips (sitting ~.5), lean: forward lean of the back, look/nod/tilt: head; lh/rh hands, lf/rf feet, all in the own frame."""
        up_ = floor(x, y) - z
        if up_ > 0:   # on the pavement: stand on it, or, sitting on a chair, put the feet on it
            if hip > .7: z += up_
            else: lf, rf = [(q[0], q[1], q[2] + up_) for q in (lf or (-.11, .02, .07), rf or (.11, .02, .07))]
        lh, rh, lf, rf, lg, rg = [self.own(q, x, y, yaw, z, i < 2) for i, q in enumerate((lh, rh, lf, rf, lg, rg))]
        r = lambda *a: np.array(a, float); J0 = self.J; nb = len(BONES); R = np.tile(np.eye(3), (nb, 1, 1)); P = J0.copy(); I = lambda n: IX[n]; dz = self.hip0 - self.sole - .955; k = np.clip((hip - .5) / .44, 0, 1); hip = hip + dz * k; up = 1 + dz   # hands are given for a body with hips at .94
        shift = lambda q: r(q[0], q[1], q[2] + dz * k)
        rh_, lh_ = rh, lh; lf = r(-.11, .02, .07) if lf is None else r(*lf); rf = r(.11, .02, .07) if rf is None else r(*rf); done = np.zeros(nb, bool)
        # back
        side_ = math.asin(np.clip(bend / .5, -.9, .9)); full = rot(Z, twist) @ rot(X, -lean) @ rot(Y, side_); pel = rot(X, -lean * .35) @ rot(Y, side_ * .3); head = rot(Z, -look) @ rot(X, -nod - lean * .35) @ rot(Y, tilt); rel = {'spine05': .15, 'spine04': .35, 'spine03': .6, 'spine02': .85, 'spine01': 1.}; d = pel.T @ full
        fixed = {'root': pel, **{n: pel @ part(d, q) for n, q in rel.items()}}; nk = full.T @ head; fixed.update({'neck01': full @ part(nk, .25), 'neck02': full @ part(nk, .45), 'neck03': full @ part(nk, .7), 'head': head})
        fixed['jaw'] = head @ rot(X, -.24 * talk)
        for s in 'LR': fixed[f'eye.{s}'] = head @ rot(Z, (.42 if self.mood == 'away' else 0) - glance)
        root = I('root'); hj = (J0[I('upperleg01.L')] + J0[I('upperleg01.R')]) / 2; P[root] = r(side, 0, hip) + pel @ (J0[root] - hj)
        def go(i):
            if done[i]: return
            p = PAR[i]
            if p >= 0: go(p); P[i] = P[p] + R[p] @ (J0[i] - J0[p]); R[i] = R[p]
            if BONES[i] in fixed: R[i] = fixed[BONES[i]]
            done[i] = True
        for n in ('spine01', 'head', 'pelvis.L', 'pelvis.R', 'clavicle.L', 'clavicle.R'): go(I(n))
        self.wrist = {}
        for s, sg, hnd, el in (('L', -1, lh_, le), ('R', 1, rh_, re)):
            gr = lg if s == 'L' else rg; sh_ = next((h for h in self.held.values() if h[1] == 's' + s.lower()), None); hnd = gr or hnd; rest = hnd is None; hnd = r(sg * .235, .05, .83) if rest else r(*hnd); hnd = hnd + r(0, 0, hip - .94) if rest else shift(hnd); c = I(f'clavicle.{s}'); lift = np.clip((hnd[2] - P[c][2]) * .8 + .04, -.13, .45) + breath * .035; R[c] = rot(Y, -sg * lift) @ R[I('spine01')]; done[c] = True
            a, e, w = I(f'upperarm01.{s}'), I(f'lowerarm01.{s}'), I(f'wrist.{s}'); go(I(f'shoulder01.{s}')); go(a); S = P[a]; l1 = np.linalg.norm(J0[e] - J0[a]); l2 = np.linalg.norm(J0[w] - J0[e]); hint = r(*el) if el else r(sg * .45, -.8, -.4); hint = R[I('spine01')] @ hint if rest else hint
            if sh_:   # a ladder lies flat on the shoulder: one rail next to the neck, the hand holds the outer one from below
                d = r(0, 1, sh_[3][0]); d /= np.linalg.norm(d); U = S + r(-sg * .055, -.01, .098); n_ = r(sg, 0, -.10); n_ -= d * (n_ @ d); n_ /= np.linalg.norm(n_); G = U + d * .30 + n_ * sh_[2] - r(0, 0, .012); sh_[4].update(U=U, d=d, n=n_); gr = G; hint = r(sg * .55, -.1, -1)
            E, Wp = limb(S, hnd if gr is None else r(*gr), l1, l2, hint)
            if gr is not None:
                for _ in range(3): fd = r(*gr) - E; fd /= np.linalg.norm(fd) + 1e-9; E, Wp = limb(S, r(*gr) - fd * .085, l1, l2, hint)   # the palm is at the point, not the wrist
            h0 = r(0, -1, -.25); R1 = frame(E - S, E - (S + Wp) / 2 + hint * .03) @ frame(J0[e] - J0[a], h0).T; P[a] = S; R[a] = R1; sb = R[I('spine01')]; R[I(f'shoulder01.{s}')] = part(R1 @ sb.T, .28) @ sb; R[I(f'upperarm02.{s}')] = R1; done[I(f'upperarm02.{s}')] = True; P[I(f'upperarm02.{s}')] = S + R1 @ (J0[I(f'upperarm02.{s}')] - J0[a]); R2 = frame(Wp - E, E - (S + Wp) / 2 + hint * .03) @ frame(J0[w] - J0[e], h0).T
            # the palm turns to the body
            mc = [I(f'metacarpal{j}.{s}') for j in (1, 4)]; fd = J0[I(f'finger3-1.{s}')] - J0[w]; pn = np.cross(fd, J0[mc[1]] - J0[mc[0]]) * sg; pn /= np.linalg.norm(pn); fa = (Wp - E) / np.linalg.norm(Wp - E); want = r(-sg * .9, -.35, 0) if grip is None else r(*grip); cur = R2 @ pn; q = lambda v: (v - fa * (v @ fa)); a0, b0 = q(cur), q(want); an = math.atan2(np.cross(a0, b0) @ fa, a0 @ b0)
            R[e] = rot(fa, an * .25) @ R2; P[e] = E; m2 = I(f'lowerarm02.{s}'); P[m2] = E + R2 @ (J0[m2] - J0[e]); R[m2] = rot(fa, an * .7) @ R2; al = rot(fa, an) @ R2; fdir = al @ fd; fix = np.cross(fdir / np.linalg.norm(fdir), fa); R[w] = rot(fix, math.asin(min(1, np.linalg.norm(fix))) * .8) @ al if np.linalg.norm(fix) > 1e-4 else al; P[w] = Wp; done[[e, m2, w]] = True
            busy = gr is not None or any(h[1] == s.lower() for h in self.held.values()); two = any(h[1] == 'm' for h in self.held.values()); curl = .95 if busy else .30 if two else .32; pw = R[w] @ pn
            for j in range(2, 6):
                go(I(f'metacarpal{j - 1}.{s}'))
                for g in (1, 2, 3):
                    i = I(f'finger{j}-{g}.{s}'); p = PAR[i]; P[i] = P[p] + R[p] @ (J0[i] - J0[p]); fd1 = R[p] @ (self.T[i] - J0[i]); ax = np.cross(fd1, pw); R[i] = rot(ax, curl * (1 + .08 * (j - 3)) * (.7 if g == 1 else 1)) @ R[p]; done[i] = True
            for g in (1, 2, 3): i = I(f'finger1-{g}.{s}'); p = PAR[i]; P[i] = P[p] + R[p] @ (J0[i] - J0[p]); fd1 = R[p] @ (self.T[i] - J0[i]); R[i] = rot(np.cross(fd1, pw), (.45 if busy else .22) * (g > 0)) @ R[p]; done[i] = True
            self.wrist[s.lower()] = (Wp, fa)
        self.knee = {}
        for s, sg, ft, kn in (('L', -1, lf, kl), ('R', 1, rf, kr)):
            a, kk, f = I(f'upperleg01.{s}'), I(f'lowerleg01.{s}'), I(f'foot.{s}'); go(a); S = P[a]; l1 = np.linalg.norm(J0[kk] - J0[a]); l2 = np.linalg.norm(J0[f] - J0[kk]); an = ft + r(0, 0, J0[f][2] - self.sole - .07); K, A = limb(S, an, l1, l2, r(*kn) if kn else r(sg * .1, 1, .1)); h0 = r(0, 1, 0); hv = K - (S + A) / 2 + r(sg * .1, 1, .1) * .02 if not kn else K - (S + A) / 2 + r(*kn) * .02
            R1 = frame(K - S, hv) @ frame(J0[kk] - J0[a], h0).T; R2 = frame(A - K, hv) @ frame(J0[f] - J0[kk], h0).T; u2 = I(f'upperleg02.{s}'); R[a] = R[u2] = R1; P[u2] = S + R1 @ (J0[u2] - J0[a]); m2 = I(f'lowerleg02.{s}'); R[kk] = R[m2] = R2; P[kk] = K; P[m2] = K + R2 @ (J0[m2] - J0[kk]); sh = (A - K) / np.linalg.norm(A - K)
            R[f] = R2 if sh[2] > -.35 else rot(Z, -sg * .12) @ rot(X, -toe[sg > 0]) if toe else rot(Z, -sg * .10) @ rot(X, -np.clip((ft[2] - .085) * 5, 0, .9) * (ft[1] < side + .1)); P[f] = A; done[[u2, kk, m2, f]] = True; self.knee[s] = (S, K, A)
        for i in range(nb): go(i)
        O = P - np.einsum('bij,bj->bi', R, J0); key = (R.round(5).tobytes(), P.round(5).tobytes(), blink > .5); still = key == getattr(self, 'key', None); self.key = key   # who doesn't move needn't be drawn anew
        for p, o in self.obs if not still else (): v = np.einsum('nkij,nj->nki', R[p.k], p.v + self.lids() if blink > .5 and p.kind == 'skin' else p.v) + O[p.k]; o.data.vertices.foreach_set('co', (v * p.kw[..., None]).sum(1).astype('f4').ravel()); o.data.update(); o.hide_render = self.hidden
        if self.skirt and not still: self.skirt.data.vertices.foreach_set('co', self.rings(R, P, O).astype('f4').ravel()); self.skirt.data.update(); self.skirt.hide_render = self.hidden
        if still:
            for o in (*[q[1] for q in self.obs], *([self.skirt] if self.skirt else [])): o.hide_render = self.hidden
        self.root.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(-yaw, 4, 'Z') @ Matrix.Scale(self.size, 4)
        for ob, hand, off, ro, *_ in self.held.values():
            if hand in ('sl', 'sr'): q = ro[1]; d, n_, U = (Vector(q[a]) for a in 'dnU'); m = Matrix((n_, n_.cross(d) * -1, d)).transposed(); L = q['L']; o_ = U + n_ * off / 2 - d * (L * q['back']); ob.matrix_local = Matrix.Translation(o_) @ m.to_4x4(); continue
            if hand == 'm': h = (self.wrist['l'][0] + self.wrist['r'][0]) / 2
            else: h, d = self.wrist[hand]; h = h + d * .07
            ob.matrix_local = Matrix.Translation(h + r(*off)) @ Matrix.Rotation(ro[2], 4, 'Z') @ Matrix.Rotation(ro[1], 4, 'Y') @ Matrix.Rotation(ro[0], 4, 'X')
        return self
    def rings(self, R, P, O):
        c = self.coat; n, m, th = self.sn, self.sm, self.th; rt = IX['root']; hj = (self.J[IX['upperleg01.L']] + self.J[IX['upperleg01.R']]) / 2; H = R[rt] @ hj + O[rt]; Wc = R[rt] @ np.array([0, (self.g1[1] + self.g1[2]) / 2, self.wz]) + O[rt]; cy = (self.g2[1] + self.g2[2]) / 2
        leng = getattr(self, 'leng', 0) or {'long': .72, 'coat': .47, 'dress': .52, 'apron': .44}[c]; ex, ey = {'long': (.016, .016), 'coat': (.014, .014), 'dress': (.012, .012), 'apron': (.022, .020)}[c]; a1 = self.g1[0] + ex, (self.g1[1] - self.g1[2]) / 2 + ey; a2 = self.g2[0] + ex, (self.g2[1] - self.g2[2]) / 2 + ey; flare = {'long': .035, 'coat': .02, 'dress': .02, 'apron': .02}[c]; paths = []
        for s in 'LR':
            S, K, A = self.knee[s]; l1, l2 = np.linalg.norm(K - S), np.linalg.norm(A - K); paths.append((S, K, A, l1, l2))
        top = np.linalg.norm(Wc - H); tot = top + leng; V = np.zeros((m, n, 3)); ct, st = np.cos(th), np.sin(th)
        def at(q, s):
            S, K, A, l1, l2 = q; e = .12; w = np.clip((s - l1 + e) / (2 * e), 0, 1); w = w * w * (3 - 2 * w); return (S + (K - S) * s / l1) * (1 - w) + (K + (A - K) * (s - l1) / l2) * w, ((K - S) / l1) * (1 - w) + ((A - K) / l2) * w
        for j in range(m):
            s = j / (m - 1) * tot; x_ = R[rt] @ X
            if s < top: u = s / top; ce = Wc + (H + R[rt] @ np.array([0, cy, 0]) - Wc) * u; pl = pr = ce; F = R[rt] @ Y; g_ = [np.interp(u, np.linspace(0, 1, 6), [q[i] for q in self.prof]) for i in range(3)]; ax, ay = g_[0] + .004 + (ex - .004) * u, (g_[1] - g_[2]) / 2 + .004 + (ey - .004) * u; ce = R[rt] @ np.array([0, (g_[1] + g_[2]) / 2, self.wz + (hj[2] - self.wz) * u]) + O[rt]; pl = pr = ce
            else:
                q = s - top; (pl, tl), (pr, tr) = at(paths[0], q), at(paths[1], q); mid = (paths[0][0] + paths[1][0]) / 2; b = min(1, q / .15); t = tl + tr; F = np.cross(x_, t); F /= np.linalg.norm(F) + 1e-9; back = F * cy * max(0, 1 - q / .5); ls, rs = pl + back, pr + back; pl, pr = [mid0 * (1 - b) + w * b for mid0, w in (((ls + rs) / 2, ls), ((ls + rs) / 2, rs))]; w0 = (1 - b); half = abs(self.J[IX['upperleg01.L']][0]); ax = a2[0] * w0 + (a2[0] - half + flare * q / leng) * b; ay = a2[1] * (1 - q / leng * .22) + flare * q / leng
            u = s / tot; fold = 1 + (.075 * np.sin(th * 7 + 1.3) + .04 * np.sin(th * 13)) * u * u * (c != 'apron'); D = ct[:, None] * x_ + st[:, None] * F; g = D @ (pr - pl); w = 1 / (1 + np.exp(-np.clip(g / (.02 + np.linalg.norm(pr - pl) * .10), -30, 30))); flap = .012 * np.clip((1.0 - np.abs(th - math.pi / 2 - .5)) * 3, 0, 1) * (np.abs(th - math.pi / 2 - .5) < .5) * (c in ('coat', 'long')) * u ** .3
            V[j] = pl * (1 - w[:, None]) + pr * w[:, None] + ct[:, None] * x_ * (ax * fold + flap)[:, None] + st[:, None] * F * (ay * fold + flap)[:, None]
        if c != 'apron': V[:, -1] = V[:, 0]
        if self.root and V[..., 2].min() < .02: V[..., 2] = np.maximum(V[..., 2], .02)
        return V.reshape(-1, 3)
    def walk(self, x, y, yaw, phase, stride=.36, lh=None, rh=None, **k):
        """phase in steps: 1 is one step. Arms swing unless they carry something."""
        if NOW[0] is not None: k.pop('hip', 0); return self.pose(x, y, yaw, step=phase, **({'lh': lh} if lh else {}), **({'rh': rh} if rh else {}), **k)
        a = phase * math.pi; s, c = math.sin(a), math.cos(a)
        foot = lambda s, c: (stride * s, .07 + .11 * max(0, c)); (ly, lz), (ry, rz) = foot(s, c), foot(-s, -c)
        return self.pose(x, y, yaw, hip=k.pop('hip', .925) + .018 * abs(c), lean=k.pop('lean', .06), lf=(-.08, ly, lz), rf=(.08, ry, rz), lh=lh or (-.25, -.24 * s + .05, .86), rh=rh or (.25, .24 * s + .05, .86), **k)
    def sit(self, x, y, yaw=0, seat=.46, **k):
        k.setdefault('lh', (-.15, .36, seat + .16)); k.setdefault('rh', (.15, .36, seat + .16)); k.setdefault('lf', (-.13, .46, .07)); k.setdefault('rf', (.13, .46, .07)); return self.pose(x, y, yaw, hip=seat + .10, **k)
