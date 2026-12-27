"""python shoot.py [--try N] [--out DIR] names…   (python with bpy; see README)
Films every named shot at 6 pictures a second and makes a grey webm of it, graded for the five greys of the game. --try N renders N stills over the shot instead."""
import sys, os, time, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import kit; from kit import bpy
import framing, shots; from PIL import Image, ImageFilter
def grade(a, gain=1.):
    """Local contrast and a hard curve, so that five greys are enough. Red and brown keep their hue."""
    a = np.clip(a * gain, 0, 1.6); a = np.where(a > .7, .7 + (a - .7) * .33, a); v = a.max(-1); im = Image.fromarray((np.clip(v, 0, 1) * 255).astype('uint8')); f = lambda r: np.asarray(im.filter(ImageFilter.GaussianBlur(r)), float) / 255
    v = np.clip(v, 0, 1); lift = .16 * np.clip(1 - f(26) / .5, 0, 1); v2 = v + lift * np.sqrt(v)   # a dark half of the picture is lifted, so that no shadow swallows anybody
    w = v2 + .60 * (v - f(2.2)) + .22 * (v - f(14)); w = np.clip(w, 0, 1) ** .74; w = w + .075 * np.sin((w - .5) * 2 * np.pi); w = np.clip(w * 1.10 - .02, 0, 1); hue = a / (v[..., None] + 1e-6)
    z = ((a[..., 0] - a[..., 1]) > .10) & (a[..., 1] < a[..., 0] * .66); b = z & (a[..., 1] > a[..., 0] * .50); o = np.repeat(w[..., None], 3, -1); r = np.clip(w * 1.2, 0, 1); o[z] = np.stack([r, r * 0, r * 0], -1)[z]; o[b] = np.stack([r, r * .55, r * .1], -1)[b]; return (np.clip(o, 0, 1) * 255).astype('uint8')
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
        suns += framing.light(n, g); last = None
        ff = None if tries else subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{kit.W}x{kit.H}', '-r', str(fps), '-i', '-', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '24', '-b:v', '0', '-g', '48', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', f'{out}/{n}.webm'], stdin=subprocess.PIPE)
        for i, t in enumerate(ts):
            up(t); bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); im = grade(np.asarray(Image.open(tmp).convert('RGB'), float) / 255, g)
            if tries: Image.fromarray(im).save(f'{out}/{n}-{i}.png')
            else: last = im if last is None else np.where((np.abs(im.astype(int) - last).max(-1) < 22)[..., None], last, im).astype('uint8'); ff.stdin.write(last.tobytes())   # what didn't really change stays exactly as it was
        if ff: ff.stdin.close(); ff.wait(); Image.fromarray(last).save(f'{out}/{n}.webp', quality=82, method=6)
        sys.stderr.write(f'{n} {len(ts)} {time.time() - t0:.0f}s gain {g:.2f}\n'); sys.stderr.flush()
main()
