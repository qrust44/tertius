"""python shoot.py [--try N] [--out DIR] names…   (python with bpy and OpenEXR; see README)
Films every named shot at 6 pictures a second and puts down what Blender knows about every dot: how light it is, whose it is and where a line belongs (DIR/name.npz). develop.py makes the film of it. --try N takes N stills over the shot instead."""
import sys, os, time, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import kit; from kit import bpy
import framing, shots, ink, OpenEXR; from PIL import Image
KIND = dict(shoes=0, hair=1, hat=2, outfit=5)
def marks():
    """A number for everybody and everything: people get eight each (skin, coat, hair…, the last one is what they hold), things one above 127."""
    n = 128
    for o in bpy.data.objects:
        if o.type == 'MESH' and any(m and m == kit.MATS.get('glass') for m in o.data.materials): o.hide_render = True   # a pane is there in one dot and gone in the next, which would draw lines all over the window
        if o.type in ('MESH', 'CURVE', 'FONT'): o.pass_index = 128 + n % 127; n += 1
    for i, p in enumerate(framing.ALL):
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
    who = np.where(who == 0, 255, who).astype('uint8'); o, c, i = ink.lines(who, z, n[..., :3]); return (np.clip(a * gain, 0, 1.5) * 170).astype('uint8'), who, (o * 1 + c * 2 + i * 4).astype('uint8')
def main():
    a = sys.argv[1:]; tries = int(a[a.index('--try') + 1]) if '--try' in a else 0; out = a[a.index('--out') + 1] if '--out' in a else 'img/films'; names = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] not in ('--try', '--out'))] or list(shots.SHOTS); os.makedirs(out, exist_ok=True); tmp = f'/tmp/take-{os.getpid()}.png'
    for n in names:
        try: take(n, out, tries, tmp)
        except Exception: import traceback; traceback.print_exc()
def take(n, out, tries, tmp):
        t0 = time.time(); fn, secs, fps, opt = shots.SHOTS[n]; s = kit.reset(opt.get('spp', 4), opt.get('amb', .004)); s.cycles.seed = 1; s.cycles.use_animated_seed = False; framing.ALL.clear(); act = fn(); suns = []; stand = framing.hold(n, act, secs)
        def up(t): act(t); framing.frame(stand(t), suns)
        N = max(1, int(secs * fps)); s.render.filepath = tmp; pics = []
        ts = [secs * (i + .5) / tries for i in range(tries)] if tries else [i / fps for i in range(N)]
        g = opt.get('gain')
        if g is None:   # exposure: one for the whole shot, measured on three pictures
            P = []
            for t in (secs * .15, secs * .5, secs * .85): up(t); bpy.context.view_layer.update(); s.cycles.samples = 2; s.render.resolution_percentage = 50; bpy.ops.render.render(write_still=True); P.append(np.percentile(np.asarray(Image.open(tmp).convert('RGB'), float).max(-1) / 255, 86))
            s.cycles.samples = opt.get('spp', 4); s.render.resolution_percentage = 100; g = float(np.clip(opt.get('key', .54) / max(1e-3, max(P)), .55, 3.2))
        suns += framing.light(n, g); marks(); v = bpy.context.view_layer; multilayer(s, v); s.render.filepath = tmp[:-4] + '.exr'; R, I, L = [], [], []
        for t in ts: up(t); v.update(); bpy.ops.render.render(write_still=True); a, b, c = layers(s.render.filepath, g); R.append(a); I.append(b); L.append(c)
        np.savez_compressed(f'{out}/{n}.npz', rgb=np.stack(R), who=np.stack(I), line=np.stack(L), fps=fps)
        sys.stderr.write(f'{n} {len(ts)} {time.time() - t0:.0f}s gain {g:.2f}\n'); sys.stderr.flush()
if __name__ == '__main__': main()
