"""python3 heads.py RAW… : where the head of everybody who speaks is while they do, for the bubbles -> js/heads.js. RAW: folders with what shoot.py has put down, the first one that has the film counts."""
import sys, os, json, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import develop
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
def head(W, k):
    """The head of the person k in a picture: left, top, right, bottom, or nothing."""
    b = 8 * (k % 15 + 1) - 7; m = (W == b + 1) | (W == b + 2)
    if m.sum() < 6: m = (W >= b) & (W < b + 6)
    if m.sum() < 6: return None
    ys, xs = np.where(m); top = np.percentile(ys, 1); near = ys < top + 34; x0, x1 = np.percentile(xs[near], (2, 98)); w = max(5, x1 - x0); return [int(x0), int(top), int(x1), int(min(199, top + 1.5 * w))]
def track(raw, film, cast, lines):
    d = np.load(raw); W = d['who']; fps = int(d['fps']); out = []
    for l, k in zip(lines, cast['say']):
        if k is None: out.append(None); continue
        at = [head(W[min(len(W) - 1, int((l['at'] + .25 + i * .5) * fps))], k) for i in range(8) if l['at'] + i * .5 < len(W) / fps]
        if not any(at): out.append(None); continue
        mid = W[min(len(W) - 1, int((l['at'] + 1) * fps))]; c = develop.tints(film).get(k); out.append(dict(**(dict(c=develop.NAMES[c]) if c else {}), at=at, by=[h for j in range(len(cast['who'])) if j != k and cast['who'][j] != '-' and (h := head(mid, j))]))
    return out
if __name__ == '__main__':
    L = json.loads(subprocess.run(['node', '-e', "import('./js/lines.js').then(m=>console.log(JSON.stringify(m.LINES)))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout); C = json.load(open(f'{HERE}/cast.json')); out = {}
    old = json.loads(subprocess.run(['node', '-e', "import('./js/heads.js').then(m=>console.log(JSON.stringify(m.HEADS)),()=>console.log('{}'))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    for n, l in L.items():
        l = [x for x in l if 'who' in x]; raw = next((f'{r}/{n}.npz' for r in sys.argv[1:] if os.path.exists(f'{r}/{n}.npz')), None)
        if l and raw and n in C: out[n] = track(raw, n, C[n], l)
        elif l and n in old: out[n] = old[n]   # not shot this time
    open(f'{ROOT}/js/heads.js', 'w').write('// Written by tools/film/heads.py: for every line of lines.js the colour of the coat of whoever says it (c), where their head is, every half second (at), and the other heads that must not be covered (by). A point is a dot of the 480 x 200 picture.\nexport const HEADS = {\n' + ',\n'.join(f'  {k}: {json.dumps(v, separators=(",", ":"))}' for k, v in out.items()) + '\n};\n')
