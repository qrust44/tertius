"""From a rendered picture to ink: flat greys, a black line around everything that stands in front of something else, people light and the place behind them dark.
layers() reads what Blender knows (colour, whose dot it is, how far, which way it faces), draw() makes the five greys of it."""
import numpy as np
def shift(a, y, x):
    """The picture moved by (y, x); the edge repeats."""
    h, w = a.shape[:2]; return a[np.clip(np.arange(h) - y, 0, h - 1)][:, np.clip(np.arange(w) - x, 0, w - 1)]
def blur(v, r):
    k = np.exp(-(np.arange(-int(2.5 * r), int(2.5 * r) + 1) / r) ** 2 / 2); k /= k.sum(); m = len(k) // 2
    for ax in (0, 1): p = np.pad(v, [(m, m) if a == ax else (0, 0) for a in (0, 1)], mode='edge'); v = sum(q * np.take(p, range(i, i + v.shape[ax]), ax) for i, q in enumerate(k))
    return v
def lines(who, z, n):
    """Two masks: outlines (something ends in front of something further away; drawn on the further one) and creases (a corner, a fold in the shape)."""
    z = np.clip(z, .05, 400); out = np.zeros(z.shape, bool); cre = np.zeros(z.shape, bool); inn = np.zeros(z.shape, bool)
    for y, x in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        z2, w2, n2 = shift(z, y, x), shift(who, y, x), shift(n, y, x); other = w2 != who; jump = (z - z2) / z2   # > 0: the neighbour is nearer
        slope = np.abs(z - shift(z, -y, -x)) / z; far = jump > .035 + 1.6 * slope
        out |= (other & (far | (jump > .012) & (who < 128))) | (far & (jump > .12)); inn |= other & (jump < -.035)
        if y + x > 0: cre |= (np.einsum('hwc,hwc->hw', n, n2) < .62) & ~far & (np.abs(jump) < .10)
    return out, cre & ~out, inn & ~out
def flat(v, who, near=.10, steps=(1, 1)):
    """Smooths inside one surface and never across its edge."""
    for d in steps:
        s = np.zeros_like(v); k = np.zeros_like(v)
        for y in (-1, 0, 1):
            for x in (-1, 0, 1): q = shift(v, y * d, x * d); g = np.exp(-((q - v) / near) ** 2) * (shift(who, y * d, x * d) == who); s += q * g; k += g
        v = s / k
    return v
def draw(rgb, who, mask, gain=1., back=1., fig=1.):
    """rgb: 0..1, who: 1..127 people (eight parts each), 128.. things; mask: bits 1 outline, 2 crease, 4 inner side of an outline. Gives the level (0..4) and the ramp (0 grey, 1 red, 2 brown). back: how much the place steps back, fig: how much people are lit up against it."""
    a = np.clip(rgb * gain, 0, 1.5); a = np.where(a > .75, .75 + (a - .75) * .33, a); v = np.clip(a.max(-1), 0, 1); red = ((a[..., 0] - a[..., 1]) > .08) & (a[..., 1] < a[..., 0] * .66); brown = red & (a[..., 1] > a[..., 0] * .50); man = who < 128
    v = np.where(man, flat(v, who), flat(v, who, .13, (1, 1, 2, 4, 6, 3, 1))); v = np.clip(v + .55 * (v - blur(v, 9)) + .35 * (v - blur(v, 2.5)), 0, 1)
    for h in np.unique(who[man & ((who - 1) % 8 == 1)]):   # a face under a lamp: the big shadow over the mouth looked like a mask, so little of it stays; eyes and mouth stay whole
        ys, xs = np.where(who == h); a, b = ys.min(), ys.max() + 1; m = max(3, int((b - a) * .45)); face = np.zeros(who.shape, bool); face[a:b + m, max(0, xs.min() - 2):xs.max() + 3] = True; face &= who == h + 3
        if face.sum() < 40: continue
        k = face.astype(float); r = max(1.5, face.sum() ** .5 / 7); low = blur(v * k, r) / np.maximum(.02, blur(k, r)); v = np.where(face, np.clip(v + .85 * np.maximum(0, np.percentile(low[face], 75) - low), 0, 1), v)
    if man.sum() > 60:
        near = blur(man.astype(float), 14); near = np.clip(near / max(.05, near.max()) * 1.6, 0, 1)
        lo, hi = np.percentile(v[man], (6, 94)); u = np.clip((v - lo) / max(.12, hi - lo), 0, 1); who_ = .15 + .85 * u ** .85; who_ = .75 * fig * who_ + (1 - .75 * fig) * v
        amb = float((v * near)[~man].sum() / max(1e-6, near[~man].sum()))   # how light the place right behind them is
        lit = amb > .52; bg = v if lit else v ** (1.06 + .24 * back) * (1 - .24 * back * near); who_ = who_ ** 1.35 * .85 if lit else who_
        v = np.where(man, who_, bg)
    x = v * 4; lv = np.clip(np.floor(x + .5), 0, 4)
    lv[red & ~brown] = np.minimum(3, lv[red & ~brown])   # red stays red
    out, cre, inn = (mask & 1) > 0, (mask & 2) > 0, (mask & 4) > 0; dens = blur((out | cre).astype(float), 5); thin = dens > .30   # where there is a line at every second dot, they only make mud
    L = lv.copy(); L[cre & ~thin & ~man] = np.maximum(0, lv - 1)[cre & ~thin & ~man]; L[out & (~thin | shift_any(man))] = 0
    part = man & shift(man, 1, 0) & shift(man, 0, 1) & ((shift(who, 1, 0) != who) | (shift(who, 0, 1) != who)); L[part] = np.maximum(0, L[part].astype(int) - 2)   # hair and face, collar and coat, one person and the next
    around = blur(np.where(man, 0, lv), 3) / np.maximum(.05, blur((~man).astype(float), 3)); rim = inn & man & (around < 1.2); L[rim] = np.maximum(L[rim], np.minimum(3, lv[rim] + 1)); L[rim & (lv < 2)] = 2 if fig > .5 else 1
    dark = inn & ~man & (lv < 1) & ~thin; L[dark] = 1   # black on black: the nearer thing gets a thin grey edge instead
    return L.astype('uint8'), np.where(brown, 2, np.where(red, 1, 0)).astype('uint8')
def shift_any(m): return shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
def paint(lv, ramp):
    """Levels as plain colours a video can carry; js/film.js turns them into the inks of the game."""
    v = lv / 4.; o = np.repeat(v[..., None], 3, -1); o[ramp == 1] *= (1, 0, 0); o[ramp == 2] *= (1, .55, .1); return (o * 255 + .5).astype('uint8')
