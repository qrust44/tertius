"""python shoot.py [--try N] [--out DIR] names…   (python with bpy and OpenEXR; see README)
Films every named shot at 10 pictures a second and puts down what Blender knows about every dot: how light it is, whose it is and where a line belongs (DIR/name.npz). develop.py makes the film of it. --try N takes N stills over the shot instead."""
import sys, os, time, math, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import kit; from kit import bpy
import framing, shots, ink, life, people, OpenEXR; from PIL import Image
KIND = dict(shoes=0, hair=1, hat=2, outfit=5)
def marks():
    """A number for everybody and everything: people get eight each (skin, coat, hair…, the last one is what they hold), things one above 127."""
    n = 128
    for o in bpy.data.objects:
        if o.type == 'MESH' and any(m and m == kit.MATS.get('glass') for m in o.data.materials): o.hide_render = True   # a pane is there in one dot and gone in the next, which would draw lines all over the window
        if o.type in ('MESH', 'CURVE', 'FONT'): o.pass_index = 128 + n % 127; n += 1
    for i, p in enumerate(framing.ALL):
        if hasattr(p, 'extra'):   # somebody behind the window: one dark shape, like a thing
            for o in p.root.children_recursive: o.pass_index = 250 - i % 8
            continue
        mine = [x[1] for x in p.obs]
        for o in p.root.children_recursive:
            if o.type in ('MESH', 'CURVE', 'FONT'): o.pass_index = 8 * (i % 15 + 1) - 8 + 1 + (KIND.get(p.obs[mine.index(o)][0].kind, 4) if o in mine else 5 if o == p.skirt else 6)
def multilayer(s, v): v.use_pass_z = v.use_pass_normal = v.use_pass_object_index = True; f = s.render.image_settings; f.media_type = 'MULTI_LAYER_IMAGE'; f.file_format = 'OPEN_EXR_MULTILAYER'
def layers(path, gain):
    f = {}
    for p in OpenEXR.File(path).parts:
        for k, v in p.channels.items(): f[(p.name() or '') + '.' + k] = v.pixels
    def get(word, letters):
        k = [x for x in f if word in x and 'Noisy' not in x and 'Denois' not in x]
        return f[k[0]] if f[k[0]].ndim == 3 or len(letters) == 1 else np.stack([f[next(x for x in k if x.endswith('.' + c))] for c in letters], -1)
    a = get('Combined', 'RGB'); n = get('Normal', 'XYZ')
    a = np.clip(a[..., :3], 0, 50); a = np.where(a < .0031308, a * 12.92, 1.055 * np.maximum(a, 1e-6) ** (1 / 2.4) - .055); who = np.round(get('Index', 'X')).astype(int).squeeze(); z = get('Depth', 'Z').squeeze()
    who = np.where(who == 0, 255, who).astype('uint8'); o, c, i = ink.lines(who, z, n[..., :3]); return (np.clip(a * gain, 0, 1.5) * 170).astype('uint8'), who, (o * 1 + c * 2 + i * 4).astype('uint8'), glow(bpy.context.scene.camera, z)
def glow(cam, z):
    """Where the light of the lamps stands in the air, 0..255: a cone under the shade and a halo around the glass, behind everything that is nearer."""
    from bpy_extras.object_utils import world_to_camera_view as see; from PIL import ImageDraw; s = bpy.context.scene; H, W = z.shape; out = np.zeros((H, W), 'f4'); yy, xx = np.mgrid[0:H, 0:W]
    def px(p): v = see(s, cam, kit.Vector(p)); return v.x * W, (1 - v.y) * H, v.z
    for a, b, r0, r1, on in kit.CONES:
        k = float(on());
        if k < .05: continue
        ax, ay, az = px(a)
        if az < .4 or az > 34: continue
        if b is None:
            r = r1 * cam.data.lens / 36 * W / az; d = np.hypot(xx - ax, yy - ay) / max(1, r); g = np.clip(1.25 * (1 - d), 0, 1); near = az - r1 * .5
        else:
            P = []
            for c, r in ((a, r0), (b, r1)):
                for i in range(20): q = px((c[0] + r * math.cos(i * .31416), c[1] + r * math.sin(i * .31416), c[2])); P.append(q)
            if min(q[2] for q in P) < .3: continue
            pts = sorted({(round(q[0], 1), round(q[1], 1)) for q in P}); hull = []
            for seq in (pts, pts[::-1]):   # the outline of both circles
                part = []
                for p in seq:
                    while len(part) > 1 and (part[-1][0] - part[-2][0]) * (p[1] - part[-2][1]) - (part[-1][1] - part[-2][1]) * (p[0] - part[-2][0]) <= 0: part.pop()
                    part.append(p)
                hull += part[:-1]
            if len(hull) < 3: continue
            im = Image.new('L', (W, H)); ImageDraw.Draw(im).polygon(hull, fill=255); by = px(b)[1]; g = (np.asarray(im) > 0) * np.clip(1 - .72 * (yy - ay) / max(4, by - ay), .2, 1); near = az - r1 * .8
        out = np.maximum(out, g * k * (z > near) * min(1, 1.35 - az / 34))
    return (out * 255).astype('uint8')
def main():
    a = sys.argv[1:]; tries = int(a[a.index('--try') + 1]) if '--try' in a else 0; out = a[a.index('--out') + 1] if '--out' in a else 'img/films'; names = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] not in ('--try', '--out'))] or list(shots.SHOTS); os.makedirs(out, exist_ok=True); tmp = f'/tmp/take-{os.getpid()}.png'
    for n in names:
        try: take(n, out, tries, tmp)
        except Exception: import traceback; traceback.print_exc()
def take(n, out, tries, tmp):
        t0 = time.time(); fn, secs, fps, opt = shots.SHOTS[n]; people.NOW[0] = None; s = kit.reset(opt.get('spp', 4), opt.get('amb', .004)); s.cycles.seed = 1; s.cycles.use_animated_seed = False; framing.ALL.clear(); life.S['seed'] = sum(map(ord, n)); act = fn(); suns = []; stand = framing.hold(n, act, secs, opt.get('cut', 0))
        def up(t): act(t); [f(t) for f in kit.TICKS]; framing.frame(stand(t), suns)
        N = max(1, int(secs * fps)); s.render.filepath = tmp; pics = []
        ts = [secs * (i + .5) / tries for i in range(tries)] if tries else [i / fps for i in range(N)]
        g = opt.get('gain')
        if g is None:   # exposure: one for the whole shot, measured on three pictures
            P = []
            for t in (secs * .15, secs * .5, secs * .85): up(t); bpy.context.view_layer.update(); s.cycles.samples = 2; s.render.resolution_percentage = 50; bpy.ops.render.render(write_still=True); P.append(np.percentile(np.asarray(Image.open(tmp).convert('RGB'), float).max(-1) / 255, 86))
            s.cycles.samples = opt.get('spp', 4); s.render.resolution_percentage = 100; g = float(np.clip(opt.get('key', .54) / max(1e-3, max(P)), .55, 3.2))
        suns += framing.light(n, g); marks(); v = bpy.context.view_layer; multilayer(s, v); s.render.filepath = tmp[:-4] + '.exr'; R, I, L, G = [], [], [], []
        S = life.S; life.start(n, secs, secs if opt.get('loop') else 0); act(secs / 2); v.update(); life.cast(framing.ALL, s.camera)
        def alive(a, b, draw):   # the film is lived through at 24 steps a second; only some of them are taken
            k = max(1, round((b - a) * 24))
            for i in range(1, k + 1): t = a + (b - a) * i / k; S['t'] = t; people.NOW[0] = t; S['draw'] = draw and i == k; up(t) if S['draw'] else (act(t), [f(t) for f in kit.TICKS])
        old = -.7
        try: S['t'] = old; people.NOW[0] = old; S['draw'] = False; act(old)
        except Exception: old = 0.
        for t in ts: alive(old, t, True) if t > old else None; old = t; v.update(); bpy.ops.render.render(write_still=True); a, b, c, d = layers(s.render.filepath, g); R.append(a); I.append(b); L.append(c); G.append(d)
        np.savez_compressed(f'{out}/{n}.npz', rgb=np.stack(R), who=np.stack(I), line=np.stack(L), glow=np.stack(G), fps=fps)
        sys.stderr.write(f'{n} {len(ts)} {time.time() - t0:.0f}s gain {g:.2f}\n'); sys.stderr.flush()
if __name__ == '__main__': main()
