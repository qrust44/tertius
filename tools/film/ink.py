"""From a rendered picture to ink: flat greys, a black line around everything that stands in front of something else, people light and the place behind them dark.
layers() reads what Blender knows (colour, whose dot it is, how far, which way it faces), draw() makes the five greys of it."""
import numpy as np
from scipy.ndimage import gaussian_filter
def shift(a, y, x):
    """The picture moved by (y, x); the edge repeats."""
    h, w = a.shape[:2]; return a[np.clip(np.arange(h) - y, 0, h - 1)][:, np.clip(np.arange(w) - x, 0, w - 1)]
def blur(v, r): return gaussian_filter(v, r, mode='nearest', truncate=2.5)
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
def wash(v, who, man, r=7):
    """The light on a wall or a floor as one long even slope: small wobbles go, whatever is painted or lies on it stays. Never across the edge of a thing."""
    out = v.copy(); ids, n = np.unique(who[~man], return_counts=True)
    for h in ids[n > 260]:
        m = who == h; ys, xs = np.where(m); a, b, c, d = max(0, ys.min() - 1), ys.max() + 2, max(0, xs.min() - 1), xs.max() + 2; q, k = v[a:b, c:d], m[a:b, c:d].astype(float); w = k
        for _ in range(3): low = blur(q * w, r) / np.maximum(.02, blur(w, r)); w = k * np.exp(-((q - low) / .11) ** 2)   # what stands out doesn't pull the wall with it
        off = np.clip((np.abs(q - low) - .07) / .06, 0, 1); out[a:b, c:d] = np.where(k > 0, low + (q - low) * off, out[a:b, c:d])
    return out
def draw(rgb, who, mask, glow=None, gain=1., back=1., fig=1., air=1., veil=False, crowd=False, lit=None, tint={}):
    """rgb: 0..1, who: 1..127 people (eight parts each), 128.. things; mask: bits 1 outline, 2 crease, 4 inner side of an outline. Gives the level (0..4) and the ramp (0 grey, 1 red, 2 brown, 3 blue, 4 green, 5 ochre, 6 violet). back: how much the place steps back, fig: how much people are lit up against it, veil: faces and hands stay in the dark, crowd: somebody comes into this shot sooner or later, lit: the place behind people is a light one (measured, if not said), tint: ramps for the clothes of some of the people. The place comes out as even slopes (js/film.js puts the dots in), people in flat steps."""
    # brown is the red that has more green than blue; a red thing that shines has as much of both
    a = np.clip(rgb * gain, 0, 1.5); a = np.where(a > .75, .75 + (a - .75) * .33, a); v = np.clip(a.max(-1), 0, 1); red = ((a[..., 0] - a[..., 1]) > .08) & (a[..., 1] < a[..., 0] * .66); brown = red & (a[..., 1] > a[..., 0] * .36) & (a[..., 1] - a[..., 2] > .12 * a[..., 0]); man = who < 128
    v = np.where(man, flat(v, who), flat(v, who, .13, (1, 1, 2, 4, 6, 3, 1))); v = np.clip(v + .55 * (v - blur(v, 9)) + .35 * (v - blur(v, 2.5)), 0, 1)
    for h in np.unique(who[man & ((who - 1) % 8 == 1)]):   # a face under a lamp: the big shadow over the mouth looked like a mask, so little of it stays; eyes and mouth stay whole
        ys, xs = np.where(who == h); a, b = ys.min(), ys.max() + 1; m = max(3, int((b - a) * .45)); face = np.zeros(who.shape, bool); face[a:b + m, max(0, xs.min() - 2):xs.max() + 3] = True; face &= who == h + 3
        if face.sum() < 40: continue
        k = face.astype(float); r = max(1.5, face.sum() ** .5 / 7); low = blur(v * k, r) / np.maximum(.02, blur(k, r)); v = np.where(face, np.clip(v + .85 * np.maximum(0, np.percentile(low[face], 75) - low), 0, 1), v)
    if man.sum() > 60:
        near = blur(man.astype(float), 14); near = np.clip(near / max(.05, near.max()) * 1.6, 0, 1)
        lo, hi = np.percentile(v[man], (6, 94)); u = np.clip((v - lo) / max(.12, hi - lo), 0, 1); who_ = .15 + .85 * u ** .85; who_ = .75 * fig * who_ + (1 - .75 * fig) * v
        amb = float((v * near)[~man].sum() / max(1e-6, near[~man].sum()))   # how light the place right behind them is
        lit = amb > .52 if lit is None else lit; bg = v if lit else v ** (1.06 + .24 * back) * (1 - .24 * back * near); who_ = who_ ** 1.35 * .85 if lit else who_
        v = np.where(man, who_, bg)
    elif crowd and not lit: v = v ** (1.06 + .24 * back)   # nobody is there yet or any more, but the room must not get lighter for it
    raw = rgb.max(-1) * gain   # what the lamp burnt out is still in here
    for h in np.unique(who[man & ((who - 1) % 8 == 4)]):   # a face that came out as one white patch gets its shadows back: eyes, nose, the side away from the lamp
        face = head(who, h); n = face.sum()
        if n < 40: continue
        w = np.clip(((v[face] > .86).mean() - .62) / .25, 0, 1)
        if w <= 0: continue
        q = flat(raw, who, .06)[face]; lo, hi = np.percentile(q, (6, 62)); v[face] = np.minimum(v[face], 1 - w * .40 * np.clip((hi - q) / max(.05 * hi, hi - lo), 0, 1.15))
    if glow is not None: g_ = glow / 255. * air; v = np.where(man | (v > .84), v, np.minimum(.86, v + .30 * g_))   # light standing in the air
    v = np.where(man, v, wash(v, who, man)); x = v * 4; lv = np.where(man, np.clip(np.floor(x + .5), 0, 4), np.clip(x, 0, 4))
    lv[red & ~brown] = np.minimum(3, lv[red & ~brown])   # red stays red
    out, cre, inn = (mask & 1) > 0, (mask & 2) > 0, (mask & 4) > 0; dens = blur((out | cre).astype(float), 5); thin = dens > .30   # where there is a line at every second dot, they only make mud
    L = lv.copy(); L[cre & ~thin & ~man] = np.maximum(0, lv - 1)[cre & ~thin & ~man]; L[out & (~thin | shift_any(man))] = 0
    part = man & shift(man, 1, 0) & shift(man, 0, 1) & ((shift(who, 1, 0) != who) | (shift(who, 0, 1) != who)); L[part] = np.maximum(0, np.round(L[part]) - 2)   # hair and face, collar and coat, one person and the next
    around = blur(np.where(man, 0, lv), 3) / np.maximum(.05, blur((~man).astype(float), 3)); rim = inn & man & (around < 1.2); L[rim] = np.maximum(L[rim], np.minimum(3, lv[rim] + 1)); L[rim & (lv < 2)] = 2 if fig > .5 else 1
    dark = inn & ~man & (lv < 1) & ~thin; L[dark] = 1   # black on black: the nearer thing gets a thin grey edge instead
    if veil: L[man & ((who - 1) % 8 == 4)] = np.minimum(1, L[man & ((who - 1) % 8 == 4)])
    ramp = np.where(brown, 2, np.where(red, 1, 0))
    for k, c in tint.items():
        cloth = (who == 8 * (k % 15 + 1) - 2) & ~red   # outfit and skirt
        ramp[cloth] = c
    return L.astype('float32'), ramp.astype('uint8')
def head(who, skin):
    """Only the face out of all the skin of one person (the hands are the same part)."""
    m = who == skin; hair = who == skin - 3; ys, xs = np.where(hair if hair.sum() > 8 else m); a = ys.min(); f = np.zeros(who.shape, bool)
    if hair.sum() > 8: b = ys.max() + 1; f[a:b + max(3, int((b - a) * .45)), max(0, xs.min() - 2):xs.max() + 3] = True
    else:   # a bald head: from its top down, as high as it is wide and a bit
        x = int(np.median(xs[ys <= a + 2])); b = a + 6
        for _ in range(5): r = np.where(m[a:b, max(0, x - 40):x + 40].any(0))[0]; b = a + int(1.35 * min(60, len(r))) + 1
        f[a:b, max(0, x - len(r)):x + len(r)] = True
    return f & m
def shift_any(m): return shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
def paint(lv, ramp):
    """Levels as plain colours a video can carry; js/film.js turns them into the inks of the game."""
    v = lv / 4.; o = np.repeat(v[..., None], 3, -1)
    for i, c in enumerate(CODE): o[ramp == i + 1] *= c
    return (o * 255 + .5).astype('uint8')
CODE = ((1, 0, 0), (1, .55, .1), (.1, .45, 1), (.1, 1, .3), (1, .95, .05), (.7, .15, 1))   # red, brown, blue, green, ochre, violet
INK = ((11, 11, 13), (38, 38, 43), (96, 94, 91), (169, 162, 148), (240, 233, 216)), ((11, 11, 13), (58, 13, 18), (122, 20, 32), (194, 24, 43), (236, 122, 98)), ((11, 11, 13), (43, 27, 20), (91, 56, 38), (143, 95, 62), (211, 170, 128)), ((11, 11, 13), (30, 35, 42), (77, 89, 100), (143, 153, 161), (222, 226, 224)), ((11, 11, 13), (32, 38, 34), (76, 86, 73), (143, 152, 131), (226, 228, 212)), ((11, 11, 13), (40, 36, 28), (96, 85, 61), (164, 146, 110), (232, 222, 194)), ((11, 11, 13), (37, 33, 43), (87, 77, 91), (156, 143, 156), (231, 222, 225))   # the same as in js/film.js
def still(lv, ramp):
    """The picture in the colours of the game, for the places that show it without js/film.js."""
    p = np.array(INK, float); a = np.clip(lv, 0, 4); i = np.minimum(3, np.floor(a)).astype(int); u = (a - i)[..., None]; return (p[ramp, i] * (1 - u) + p[ramp, i + 1] * u + .5).astype('uint8')
