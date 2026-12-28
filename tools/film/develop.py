"""python3 develop.py RAW OUT names… : what shoot.py has put down becomes films in five greys and one red (needs numpy, Pillow, ffmpeg)."""
import sys, os, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import ink; from PIL import Image
def develop(raw, out, n, stills=False):
    d = np.load(f'{raw}/{n}.npz'); R, W, L = d['rgb'], d['who'], d['line']; G = d['glow'] if 'glow' in d else None; h, w = R.shape[1:3]; ff = None; seen = None; last = None
    for i in range(len(R)):
        a = R[i].astype(int); seen = a if seen is None else np.where(((np.abs(a - seen).max(-1) < 14) & (W[i] == W[i - 1]))[..., None], seen, a)   # what didn't really change stays exactly as it was
        im = ink.paint(*ink.draw(seen / 170., W[i], L[i], None if G is None else G[i], **LOOK.get(n, {})))
        if stills: Image.fromarray(im).save(f'{out}/{n}-{i}.png'); continue
        if ff is None: ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(int(d['fps'])), '-i', '-', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '20', '-b:v', '0', '-g', '48', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', f'{out}/{n}.webm'], stdin=subprocess.PIPE)
        ff.stdin.write(im.tobytes()); last = im
    if ff: ff.stdin.close(); ff.wait(); Image.fromarray(last).save(f'{out}/{n}.webp', quality=88, method=6)
LOOK = dict(disc=dict(veil=True), theft=dict(veil=True), n1_turn=dict(fig=.1), punch=dict(fig=1.3), court_libra=dict(fig=1.3), court_candor=dict(fig=1.3), y_libra=dict(fig=1.3), a_open=dict(fig=.85))   # name: dict(back=…) for shots that want something else
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; os.makedirs(a[1], exist_ok=True)
    for n in a[2:] or sorted(f[:-4] for f in os.listdir(a[0]) if f.endswith('.npz')): develop(a[0], a[1], n, '--stills' in sys.argv)
