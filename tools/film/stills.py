"""python stills.py cellar K N | board | things | meta   (python with bpy) -> OUT (default /tmp/tertius-stills), then `join` puts them together into img/nights.
The places one plays in at night. The cellar is rendered once for every place where the candle can be; the game mixes the four nearest pictures, so the shadows really move."""
import sys, os, json, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from PIL import Image, ImageFilter
OUT = os.environ.get('OUT', '/tmp/tertius-stills'); os.makedirs(OUT, exist_ok=True); DST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../img/nights')
XS = [-6.6 + 1.2 * i for i in range(12)]; ZS = [.45, 1.2, 1.95]; CY = .85; WIDE = (960, 200)
STATES = dict(a={}, b=dict(drawer=1, loose=(0, 1, 2)), c=dict(drawer=1, cat_=True))
CROPS = dict(jar=(-3.30, 2.64, 1.03, 26, 26), drawer=(4.15, 2.10, .68, 84, 46), cat=(.06, 2.35, .62, 80, 84))
def grade(a, gain, lift=.05):
    v = np.clip(a.max(-1) * gain, 0, 1.6); v = np.where(v > .7, .7 + (v - .7) * .33, v); im = Image.fromarray((np.clip(v, 0, 1) * 255).astype('uint8')); f = lambda r: np.asarray(im.filter(ImageFilter.GaussianBlur(r)), float) / 255; v = np.clip(v, 0, 1)
    w = np.clip(v + lift * np.sqrt(v) + .60 * (v - f(1.6)) + .18 * (v - f(14)), 0, 1) ** .80; hue = a * gain; z = ((hue[..., 0] - hue[..., 1]) > .06) & (hue[..., 1] < hue[..., 0] * .5); o = np.repeat(w[..., None], 3, -1); r = np.clip(w * 1.2, 0, 1); o[z] = np.stack([r, r * 0, r * 0], -1)[z]; return (np.clip(o, 0, 1) * 255).astype('uint8')
def scene(spp=12):
    import kit; from kit import bpy; import framing, shots, nights; return kit, bpy, nights
def wide(kit, bpy, spp):
    s = kit.reset(spp, .0015); s.render.resolution_x, s.render.resolution_y = WIDE; s.cycles.seed = 1; return s
def aim(kit): kit.look((0, -11, 1.45), (0, 3, 1.22), 31.6)
def where(bpy, p):
    from bpy_extras.object_utils import world_to_camera_view as w; from mathutils import Vector; s = bpy.context.scene; bpy.context.view_layer.update(); q = w(s, s.camera, Vector(p)); return [round(q.x * s.render.resolution_x, 1), round((1 - q.y) * s.render.resolution_y, 1)]
def shoot(bpy, f, gain=None):
    s = bpy.context.scene; s.render.filepath = f'{OUT}/_{os.getpid()}.png'; bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); a = np.asarray(Image.open(s.render.filepath).convert('RGB'), float) / 255; g = grade(a, gain) if gain else (a * 255).astype('uint8'); f and Image.fromarray(g).save(f); return g
GAIN = 2.0; POWER = 34
def cellar(k, n):
    kit, bpy, N = scene(); jobs = [(st, i, j) for st in STATES for j in range(3) for i in range(12)][k::n]; last = None; l = None
    for st, i, j in jobs:
        f = f'{OUT}/{st}-{j}-{i}.png'
        if os.path.exists(f): continue
        if st != last: s = wide(kit, bpy, 12); N.cellar(**STATES[st]); aim(kit); l = kit.lamp(0, 0, 0, POWER, .04); last = st
        l.location = (XS[i], CY, ZS[j] + .06); shoot(bpy, f, GAIN)
def board():
    kit, bpy, N = scene()
    for nm, fs, light in (('none', (), 0), ('three', (0, 1, 2), 0), ('all', (0, 1, 2, 3), 0), ('lit', (0, 1, 2, 3), 60)):
        s = kit.reset(16, .003); s.cycles.seed = 1; N.cellar(light, fs); kit.look((6.0, .75, 1.46), (6.0, 3, 1.36), 40); c, l = N.flame(5); c.location = (6.62, 2.2, .98); N.box(6.62, 2.25, .62, .5, .3, .35, N.WOOD(.3)); kit.lamp(5.2, .8, 2.1, 5, .3); shoot(bpy, f'{OUT}/board-{nm}.png', 1.5)
    return
def things():
    """Cups and fuses for the hand, on nothing."""
    kit, bpy, N = scene(); from math import pi; M = kit.mat; R = kit.rod; B = kit.ball
    def saucer(): return [R((0, 0, 0), (0, 0, .015), .30, .8, .42, 28)]
    def black(): return saucer() + [R((0, 0, .02), (0, 0, .30), .17, .85, .25, 26), R((0, 0, .285), (0, 0, .304), .22, M(.01, .15), .222, 26), kit.tube([(.23, 0, .24), (.36, 0, .22), (.35, 0, .12), (.21, 0, .10)], .025, .85)]
    def milk(): return saucer() + [R((0, 0, .02), (0, 0, .22), .15, .05, .165, 24), R((0, 0, .22), (0, 0, .50), .165, .34, .185, 24), R((0, 0, .50), (0, 0, .66), .185, .95, .195, 24), R((0, 0, .66), (0, 0, .69), .20, .7, .20, 24)]
    def tea(): return saucer() + [R((0, 0, .02), (0, 0, .30), .16, M(.16, .15), .24, 26), R((0, 0, .30), (0, 0, .34), .245, .75, .25, 26), R((0, 0, .30), (0, 0, .345), .21, M(.10, .1), .21, 26), kit.tube([(.05, 0, .36), (.24, -.08, .36), (.28, -.20, .12)], .010, .9), kit.box(.29, -.24, -.02, .16, .02, .17, M(kit.RED, emit=.6), rz=.3)]
    def cocoa(): return [R((0, 0, 0), (0, 0, .44), .27, M(kit.RED, .4, emit=.10), .28, 26), R((0, 0, .15), (0, 0, .22), .282, .9, .284, 26), kit.tube([(.27, 0, .36), (.44, 0, .33), (.43, 0, .13), (.27, 0, .10)], .035, M(kit.RED, .4)), B(0, 0, .44, .25, .95, (1, 1, .45)), B(.03, 0, .55, .15, .98, (1, 1, .7)), B(.02, -.02, .66, .07, .98)]
    def water(): return [R((0, 0, 0), (0, 0, .04), .17, .75, .17, 24), R((0, 0, .04), (0, 0, .42), .17, M(.24, .05), .195, 24), R((0, 0, .42), (0, 0, .44), .195, .55, .195, 24), R((0, 0, .44), (0, 0, .64), .195, M(.06, .05), .21, 24), R((0, 0, .64), (0, 0, .66), .212, .9, .212, 24), kit.box(-.11, -.18, .10, .035, .02, .46, .9)]
    F = lambda n, w=False: (lambda: [N.fuse(n, .62, worn=w)])
    L = dict(black=black, milk=milk, tea=tea, cocoa=cocoa, water=water, f10=F('10'), f6=F('6'), f16=F('16'), f0=F('', True))
    for n, f in L.items():
        s = kit.reset(32, .25); s.render.resolution_x = s.render.resolution_y = 56; s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; f(); kit.lamp(-1.6, -2.2, 2.4, 95, .3); kit.lamp(2.0, 1.0, 1.6, 60, .2)
        if n[0] == 'f': kit.look((1.15, -2.6, .55), (0, .10, 0), 105)
        else: kit.look((0, -2.3, 1.45), (.02, 0, .28), 92)
        s.render.filepath = f'{OUT}/thing-{n}.png'; bpy.ops.render.render(write_still=True)
def meta():
    kit, bpy, N = scene(); m = {}; s = wide(kit, bpy, 1); N.cellar(); aim(kit); P = lambda *p: where(bpy, p)
    m['cols'] = [P(x, CY, 1)[0] for x in XS]; m['rows'] = [P(0, CY, z)[1] for z in ZS]; m['crops'] = {}
    for k, (x, y, z, w, h) in CROPS.items(): a = P(x, y, z); m['crops'][k] = [int(a[0] - w / 2), int(a[1] - h / 2), w, h]
    m['at'] = {k: P(*p) for k, p in dict(fuse0=(-3.30, 2.62, 1.03), fuse1=(4.28, 2.05, .76), fuse2=(.02, 2.38, .66), drawer=(4.15, 2.17, .69), cat=(.02, 2.3, .85), jars=(-3.9, 2.6, 1.55), bulbs=(-3.6, 2.6, 2.02), clock=(-5.52, 3, 1.75), coal=(-1.1, 2.4, .35), chalk=(.95, 3, 1.25), ladder=(1.82, 3, 1.2), bike=(1.05, 2.4, .5), tools=(3.6, 2.9, 1.5), red=(3.25, 2.5, .97), window=(1.0, 3, 1.97), board=(5.98, 2.9, 1.42), steps=(-6.7, 1.5, .8)).items()}
    s = kit.reset(1); N.cellar(); kit.look((6.0, .75, 1.46), (6.0, 3, 1.36), 40); m['sockets'] = [P(5.98 + x * .40, 2.88, 1.42) for x, _ in N.SOCK]
    s = kit.reset(1); kit.look((0, -2.35, 1.62), (0, 2.6, .98), 29); m['heads'] = [P(x, 2.62, 1.42) for x in N.SEATS]; m['cups'] = [P(x + d, 1.80, .76) for x, d in zip(N.SEATS, (.30, -.24, .16, .26, -.28))]
    json.dump(m, open(f'{OUT}/meta.json', 'w')); print(json.dumps(m))
def maps():
    """What belongs to what in the pictures above: from this come the outlines."""
    import shoot; kit, bpy, N = scene(); f = f'{OUT}/_maps.exr'
    def one(name):
        s = bpy.context.scene; v = bpy.context.view_layer; s.cycles.samples = 1; shoot.marks(); shoot.multilayer(s, v); s.render.filepath = f; v.update(); bpy.ops.render.render(write_still=True); _, who, line = shoot.layers(f, 1.); big = {o.pass_index for o in bpy.data.objects if o.type == 'MESH' and (max(o.dimensions) > 2.6 or min(o.location.z + o.dimensions.z, 9) < .02)}; np.savez_compressed(f'{OUT}/map-{name}.npz', who=who, line=line, wall=np.isin(who, list(big)))
    for st in STATES: s = wide(kit, bpy, 1); N.cellar(**STATES[st]); aim(kit); kit.lamp(0, 0, 1.5, 60, .3); one(st)
    for nm, fs in (('none', ()), ('three', (0, 1, 2)), ('all', (0, 1, 2, 3))): s = kit.reset(1, .3); N.cellar(0, fs); kit.look((6.0, .75, 1.46), (6.0, 3, 1.36), 40); one('board-' + nm)
def surface(png, m):
    """One lit picture made calm: smooth surfaces, things lighter than the wall they stand at. Red keeps its hue."""
    import ink; a = np.asarray(Image.open(png).convert('RGB'), float) / 255; v = a.max(-1); red = a[..., 0] - a[..., 1] > .12; w = ink.flat(ink.flat(v, m['who'], .16, (1, 1, 2, 4, 3, 1)), m['who'], .3, (1, 1)); w = np.clip(w + .45 * (w - ink.blur(w, 9)), 0, 1); big = ink.flat(w, m['who'], .45, (2, 4, 7, 4, 2, 1)); w = np.clip(np.where(m['wall'], big * .82, w ** .88 * 1.26), 0, 1); w[red] = np.minimum(w[red], .78); o = np.repeat(w[..., None], 3, -1); o[red] *= (1, 0, 0); return (np.clip(o, 0, 1) * 255).astype('uint8')
def strokes(m):
    """The lines as a picture to be laid over it: red channel black lines, green channel the thin light edge that shows a thing even in the dark."""
    import ink; l = m['line']; out, cre, inn = l & 1 > 0, l & 2 > 0, l & 4 > 0; d = ink.blur((out | cre).astype(float), 5) > .34; o = np.zeros((*l.shape, 3), 'uint8'); o[(out | cre) & ~d | out & ~m['wall'], 0] = 255; o[inn & ~d & ~m['wall'], 1] = 255; return o
HEX = [['0b0b0d', '26262b', '605e5b', 'a9a294', 'f0e9d8'], ['0b0b0d', '3a0d12', '7a1420', 'c2182b', 'ec7a62']]
def join():
    os.makedirs(DST, exist_ok=True); m = json.load(open(f'{OUT}/meta.json')); C = np.array([[[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in r] for r in HEX], 'uint8')
    mp = {k: np.load(f'{OUT}/map-{k}.npz') for k in ('a', 'b', 'c', 'board-none', 'board-three', 'board-all')}; mp = {k: {q: v[q] for q in v.files} for k, v in mp.items()}
    P = {(st, j, i): surface(f'{OUT}/{st}-{j}-{i}.png', mp[st]) for st in STATES for j in range(3) for i in range(12)}; Image.fromarray(np.concatenate([P['a', j, i] for j in range(3) for i in range(12)])).save(f'{DST}/cellar.webp', quality=66, method=6); y = 0; rows = []; W = max(c[2] for c in m['crops'].values()) * 2
    m['wide'] = W // 2
    for k, (x, y0, w, h) in m['crops'].items():   # left: with the fuse, right: after it has been taken (the cat: still sitting)
        m['crops'][k] = [x, y0, w, h, y]
        for j in range(3):
            for i in range(12): r = np.zeros((h, W, 3), 'uint8'); r[:, :w] = P['b', j, i][y0:y0 + h, x:x + w]; r[:, W // 2:W // 2 + w] = P['c', j, i][y0:y0 + h, x:x + w]; rows.append(r)
        y += h * 36
    Image.fromarray(np.concatenate(rows)).save(f'{DST}/pieces.webp', quality=76, method=6)
    Image.fromarray(np.concatenate([strokes(mp[k]) for k in 'abc'])).quantize(4).save(f'{DST}/lines.png', optimize=True)
    B = []
    for n in ('none', 'three', 'all', 'lit'): q = mp['board-' + ('all' if n == 'lit' else n)]; a = surface(f'{OUT}/board-{n}.png', q); l = strokes(q); a[l[..., 1] > 0] = np.maximum(a[l[..., 1] > 0], 70); a[l[..., 0] > 0] = 0; B.append(a)
    Image.fromarray(np.concatenate(B)).save(f'{DST}/board.webp', quality=90, method=6)
    T = ['black', 'milk', 'tea', 'cocoa', 'water', 'f10', 'f6', 'f16', 'f0']; o = np.zeros((56, 56 * len(T), 4), 'uint8')
    for i, n in enumerate(T):
        a = np.asarray(Image.open(f'{OUT}/thing-{n}.png').convert('RGBA'), float); v = np.clip(a[..., :3].max(-1) / 255 * (1.6 if i < 5 else 1.15), 0, 1); f = np.asarray(Image.fromarray((v * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.4)), float) / 255; q = np.clip(np.floor(np.clip(v + .5 * (v - f), 0, 1) * 4 + .5), 0, 4).astype(int); red = (a[..., 0] - a[..., 1] > 40) & (a[..., 1] < a[..., 0] * .6); c = C[red.astype(int), q]; al = a[..., 3] > 110
        e = np.zeros_like(al); e[1:-1, 1:-1] = al[:-2, 1:-1] | al[2:, 1:-1] | al[1:-1, :-2] | al[1:-1, 2:]; o[:, i * 56:i * 56 + 56, :3] = np.where(al[..., None], c, (11, 11, 13)); o[:, i * 56:i * 56 + 56, 3] = np.where(al | e, 255, 0)
    Image.fromarray(o).save(f'{DST}/things.png', optimize=True); s = 'export default ' + json.dumps(m) + ';\n'; open(os.path.join(DST, '../../js/places.js'), 'w').write('// Where things are in the pictures of the nights. Written by tools/film/stills.py.\n' + s)
    for f in os.listdir(DST): print(f, os.path.getsize(f'{DST}/{f}') // 1024, 'KB')
def test():
    kit, bpy, N = scene(); o = []
    for st, i, j in (('a', 2, 1), ('c', 5, 0), ('b', 9, 1), ('b', 11, 2)): wide(kit, bpy, 12); N.cellar(**STATES[st]); aim(kit); l = kit.lamp(XS[i], CY, ZS[j] + .06, POWER, .04); o.append(shoot(bpy, None, GAIN))
    Image.fromarray(np.concatenate(o)).save(f'{OUT}/test.png')
if __name__ == '__main__': a = sys.argv[1:]; dict(cellar=lambda: cellar(int(a[1]), int(a[2])), board=board, things=things, meta=meta, maps=maps, join=join, test=lambda: test())[a[0]]()
