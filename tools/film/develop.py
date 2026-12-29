"""python3 develop.py RAW OUT names… [--stills | --posters] : what shoot.py has put down becomes films in five greys, one red and the quiet colours of the people (needs numpy, Pillow, ffmpeg)."""
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import ink; from PIL import Image
CAST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast.json')
TINT = dict(iris=5, theo=3, dario=4, milo=6, rufus=4, abel=3, nora=6, otis=5, vera=3, ada=6, landlord=5)   # everybody keeps their colour, in every film; the others stay grey
DRESS = {n: {0: 3, 1: 5} for n in ('crash', 'standoff', 'nofight', 'settled')} | {n: {1: 3, 2: 5} for n in ('hearing', 'judge')}   # the two of the first case: their colours go with them from the crash to the money
NAMES = ('', 'iron', 'brown', 'blue', 'green', 'ochre', 'violet')
def tints(n): who = json.load(open(CAST)).get(n, {}).get('who', []); return DRESS.get(n) or {i: TINT[w] for i, w in enumerate(who) if w in TINT}
def scenes(R, W, G, look):
    """For every picture: does anybody come into this shot (between two cuts), and is the place behind them a light one. Decided once for the whole shot, or the room would blink with everybody who walks in."""
    out = []; a = 0; N = len(R); cuts = [i for i in range(1, N) if (W[i] != W[i - 1]).mean() > .45] + [N]
    for b in cuts:
        amb = []
        for i in range(a, b, max(1, (b - a) // 12)):
            man = W[i] < 128
            if man.sum() > 60: v = ink.flat(np.clip(R[i].max(-1) / 170., 0, 1), W[i]); near = ink.blur(man.astype(float), 14); near = np.clip(near / max(.05, near.max()) * 1.6, 0, 1); amb.append((v * near)[~man].sum() / max(1e-6, near[~man].sum()))
        out += [dict(crowd=bool(amb), lit=bool(amb and np.median(amb) > .52))] * (b - a); a = b
    return out
def develop(raw, out, n, stills=False, poster=False):
    d = np.load(f'{raw}/{n}.npz'); R, W, L = d['rgb'], d['who'], d['line']; G = d['glow'] if 'glow' in d else None; h, w = R.shape[1:3]; ff = None; seen = None; last = None; look = LOOK.get(n, {}); stage = scenes(R, W, G, look); tint = tints(n)
    for i in range(len(R)):
        a = R[i].astype(int); seen = a if seen is None else np.where(((np.abs(a - seen).max(-1) < 14) & (W[i] == W[i - 1]))[..., None], seen, a)   # what didn't really change stays exactly as it was
        if poster and i < len(R) - 1: continue
        pic = ink.draw(seen / 170., W[i], L[i], None if G is None else G[i], **{**stage[i], **look}, tint=tint); im = ink.paint(*pic)
        if stills: Image.fromarray(ink.still(*pic)).save(f'{out}/{n}-{i}.png'); continue
        if poster: Image.fromarray(ink.still(*pic)).save(f'{out}/{n}.webp', quality=88, method=6); continue
        if ff is None: ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(int(d['fps'])), '-i', '-', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '20', '-b:v', '0', '-g', '48', '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', f'{out}/{n}.webm'], stdin=subprocess.PIPE)
        ff.stdin.write(im.tobytes()); last = pic
    if ff: ff.stdin.close(); ff.wait(); Image.fromarray(ink.still(*last)).save(f'{out}/{n}.webp', quality=88, method=6)
LOOK = dict(lamplighter=dict(veil=True), disc=dict(veil=True), theft=dict(veil=True, fig=.30), n1_turn=dict(fig=.1), punch=dict(fig=1.3), court_libra=dict(fig=1.3), court_candor=dict(fig=1.3), y_libra=dict(fig=1.3), a_open=dict(fig=.85))   # name: dict(back=…) for shots that want something else
if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; os.makedirs(a[1], exist_ok=True)
    for n in a[2:] or sorted(f[:-4] for f in os.listdir(a[0]) if f.endswith('.npz')): develop(a[0], a[1], n, '--stills' in sys.argv, '--posters' in sys.argv)
