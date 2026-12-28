"""The city goes on: what a morning shows to somebody who hasn't noticed anything yet, and the short ending."""
from sets import *
from shots import shot
from days1 import P_, lot, cafe, market, workshop, studio, stall
from days2 import riverbank, vault, cell, cherry_wind
def sheet(w=.21, h=.30, c=.85, lines=5): return group([box(0, 0, -h / 2, w, .004, h, c), *[box(-.01 * (i % 3), -.004, h * .32 - i * h * .15, w * (.7 - .12 * (i % 2)), .002, .012, .12) for i in range(lines)]])
def stepping(p, s, t, x, speed=1.5, first=0, stop=12, **k):
    """Up the stairs, one foot after the other, and stands still on a step."""
    q = min(first + max(0, t) * speed, stop); f = q % 1; n = math.floor(q); at = lambda i: (-.27 + i * .27, 0) if i < 0 else ((min(i, 13) + .5) * .27, (min(i, 13) + 1) * .19)
    (ya, za), (yb, zb), (y0, z0) = at(n), at(n + 1), at(n - 1)
    if q >= stop: ya, za = at(stop); return p.pose(x, ya - .04, 0, z=za, **{**dict(lean=.04), **k})
    py, pz = mix(ya, yb, f) - .05, mix(za, zb, ease(f)); sw = (mix(y0, yb, f) - py, mix(z0, zb, ease(f)) + .12 * math.sin(pi * f) - pz + .07); st = (ya - py, za - pz + .07); L, R = (sw, st) if n % 2 else (st, sw); return p.pose(x, py, 0, z=pz, lf=(-.09, *L), rf=(.09, *R), **{**dict(lean=.14), **k})
@shot(8)
def post():
    """The postman puts letters into the boxes at the foot of your stairs, finds a new name and looks up."""
    s = stairs(60, light=30, opened=0); p = P_('man', 'jacket', .20); bag = group([box(0, 0, -.30, .34, .14, .26, mat(.10, .6), bevel=.03), box(0, -.075, -.16, .34, .01, .12, mat(.16, .6))]); p.hold(bag, 'm', (0, 0, 0)); p.held[bag.name] = (bag, 'l', (.05, .02, .06), (0, 0, .3)); L = [sheet(.22, .13, .9, 2) for _ in range(3)]; g = group(L); [setattr(o, 'location', (i * .02, i * .004, i * .012)) for i, o in enumerate(L)]; p.hold(g, 'r', (0, .05, .05), (0, 0, .2)); look((.55, -2.75, 1.5), (-.15, 1.5, 1.35), 27)
    def up(t):
        k = max(ease((t - a) / .4) - ease((t - a - .7) / .4) for a in (.3, 1.7)); z = ease(span(t, 2.8, 3.5)); w = ease(span(t, 5.6, 6.3)); p.pose(mix(-.18, .02, z), mix(-.55, -.40, z), mix(-pi / 2, 0, z), rh=mix((.16, .30, 1.12), (.04, .56, 1.28), k), lh=(-.24, .12, .92), nod=.24 * (1 - z) - .24 * z + .35 * w, look=.0)
    return up
@shot(9)
def gossip():
    """At the market stall two people talk about yesterday's verdict, the one behind the stall doesn't stop weighing."""
    market(); a, b, c = P_('woman', 'coat', .32, mood='smile', wide=.86), P_('nora', 'coat', .14, wide=.86), P_('abel', 'jacket', .20); bs = basket(.3, 4, .5); a.hold(bs, 'l', (0, -.02, -.30)); look((-1.9, -2.9, 1.5), (-1.7, 2.4, 1.32), 32); ap = [ball(0, 0, 0, .05, mat(RED if i == 1 else .5, .4)) for i in range(3)]
    def up(t):
        k = ease(span(t, 4.0, 4.6)); a.pose(-2.45, 1.75, .95 - .15 * k, nod=.06, lh=(-.25, .16, 1.02)); b.pose(-1.15, 1.72, -.95 + .3 * ease(span(t, 6.0, 6.6)), lean=.03); g = (t * .55) % 1; hand = mix((.22, .42, 1.02), (.02, .46, 1.10), ease(min(1, g * 2)) - ease(max(0, g * 2 - 1))); c.pose(-1.78, 3.72, pi, rh=hand, lh=(-.24, .40, 1.00), nod=.28, lean=.08)
        for i, o in enumerate(ap): o.location = (-1.95 + .13 * i, 3.05, .86)
    return up
@shot(8)
def tvnight():
    """The cafe on a good evening. Everybody looks up at the television, and for a moment nobody drinks."""
    s = cafe(night=True, lampon=False); T = s['tv']; T.location = (-2.75, 2.35, 1.72); [setattr(c, 'hide_render', False) for c in T.children_recursive]; scr = next(o for o in T.children_recursive if o.type == 'MESH' and abs(o.dimensions.y - .012) < .004); scr.data.materials.clear(); scr.data.materials.append(mat(1., emit=3.2)); box(-3.2, 2.35, 1.67, .9, .7, .05, .08); l = lamp(-2.2, 1.9, 1.9, 60, .15); bulb(1.0, 3.1, 2.25, 26, .7)
    P = [(P_('dario', 'shirt', .30, mood='smile'), -.55, 1.95, -pi / 2 - .1), (P_('milo', 'shirt', .34), .55, 2.35, -pi / 2), (P_('rufus', 'shirt', .30, wide=1.1), 1.45, 1.75, -pi / 2 + .1), (P_('otis', 'jacket', .18), 1.75, 3.0, -pi / 2 - .15)]; w = P_('iris', 'apron', .30, mood='smile', wide=.86); w.hold(group([rod((0, 0, 0), (0, 0, .015), .20, mat(.6, .3, metal=.6), n=24), put(mug(), -.06, .02, .065), put(mug(.6), .07, -.03, .065)]), 'm', (0, .10, .04)); [p.hold(mug((.85, .6)[i % 2]), 'r', (0, .05, .01)) for i, (p, *_) in enumerate(P)]; [chair(x + .05, y, a) for _, x, y, a in P]; look((2.2, -2.0, 1.62), (-.35, 2.5, 1.25), 26)
    def up(t):
        l.data.energy = 60 + 16 * math.sin(t * 3.1) + 8 * math.sin(t * 7.3); goal = ease(span(t, 5.0, 5.3)) - .75 * ease(span(t, 6.4, 7.2)); tense = ease(span(t, 2.6, 4.6)) * (1 - goal)
        for i, (p, x, y, a) in enumerate(P): p.sit(x, y, a, .46 + .0 * goal, lean=.06 + .22 * tense - .10 * goal, nod=-.24, look=0, rh=mix(drink(sip(t, .4 + i * .5) if i != 2 else 0, (.17, .38, .84)), (.30, .22, 1.52 + .05 * math.sin(t * 11 + i)), goal if i % 2 == 0 else 0), lh=mix((-.15, .34, .70), (-.30, .20, 1.50), goal if i in (0, 2) else 0))
        w.walk(mix(3.0, 1.55, span(t, .3, 2.4)), 4.0, -pi / 2, t, lh=(-.18, .34, 1.12), rh=(.18, .34, 1.12)) if t < 2.4 else w.pose(1.55, 4.0, -pi / 2 - .1, lh=(-.18, .34, 1.12), rh=(.18, .34, 1.12), nod=-.15, look=0)
    return up
@shot(8)
def halfnow():
    """Iris counts the money for the page onto the table, for the arbiter's safe. Milo doesn't touch it, then he adds his own."""
    s = cafe(tvset=False); round_table(-.6, 1.5, .45); chair(-1.4, 1.5, -pi / 2); chair(.2, 1.5, pi / 2); a, b = P_('iris', 'apron', .3, wide=.86), P_('milo', 'shirt', .30, mood='nervous'); n = [box(0, 0, 0, .20, .10, .008, mat((.95, .70)[i % 2], .8, emit=(.5, .2)[i % 2])) for i in range(5)]; put(mug(), -.35, 1.75, .79); steam(-.35, 1.75, .85); look((-.6, -1.15, 1.42), (-.6, 2, 1.0), 31)
    def up(t):
        u = max(0, t - .6) / .75; i = min(4, int(u)); f = u - i if u < 5 else 1; k = ease(f * 1.6) - ease((f - .62) * 2.6); a.sit(-1.4, 1.5, pi / 2, .46, lean=.16, nod=.30 if t < 4.4 else .02, lh=(-.10, .34, .94), rh=mix((.0, .36, .96), (.02, .66, .84), k if t < 4.4 else 0) if t < 4.4 else mix((.0, .36, .96), (.07, .36, .86), ease(span(t, 4.4, 5.0))))
        for j, o in enumerate(n): v = ease((u - j) * 1.6); o.hide_render = u < j; o.location = (mix(-.98, -.62 + .012 * j, v), 1.44 + .012 * (j % 3), .745 + .006 * j + .16 * (1 - v)); o.rotation_euler = (0, 0, .15 * (j % 3 - 1))
        z = ease(span(t, 6.0, 6.8)); b.sit(.2, 1.5, -pi / 2, .46, nod=.22 - .1 * z, lean=.04 + .12 * z, lh=(-.14, .34, .70), rh=mix((.14, .34, .70), (.04, .66, .82), z))
    return up
@shot(8)
def nopage():
    """The telephone behind the counter. Iris has the receiver between her ear and her shoulder and nothing to say into it."""
    s = cafe(tvset=False, counter=True); h = handset(.05); w = P_('iris', 'apron', .30, mood='nervous', wide=.86); w.hold(h, 'l', (.01, .0, .0), (.25, 0, 0)); g, _ = phone(2.66, 2.02, 1.10, pi / 2 + .5, 1.3, lifted=True); q = P_('man', 'coat', .12); chair(.55, 3.1, pi); note = sheet(.15, .2, .9, 4); note.location = (2.62, 1.45, 1.125); note.rotation_euler = (-pi / 2, 0, .4); look((.75, -.55, 1.5), (2.65, 2.35, 1.28), 31); lamp(1.2, .4, 2.3, 30, .3)
    def up(t):
        u = ease(span(t, 5.6, 6.6)); w.pose(3.05, 1.62, -2.0, **(dict(lg=(-.125, .075, 1.50), le=(-1, .3, -.6)) if t < 5.7 else dict(lh=mix((-.16, .14, 1.46), (-.22, .42, 1.18), u))), tilt=-.10 * (1 - u), nod=.05 + .25 * u, look=.1, rh=(.22, .24, 1.17) if t < 2.8 or t > 5 else (.28, .34, 1.30 + .04 * math.sin(t * 5))); q.pose(1.55, 3.55, 1.9, look=0, lh=(-.06, .24, 1.0), rh=(.06, .25, 1.02))
    return up
@shot(8)
def glue():
    """The workshop: the last boards in a row. Rufus lays his palm on one of them and shakes his head."""
    workshop(); q = P_('rufus', 'apron', .30, mood='away', wide=1.1); n = P_('milo', 'shirt', .34); B = [box(-1.05 + i * .42, 2.62, .90, .36, .72, .05, WOOD((.24, .30, .20)[i % 3])) for i in range(5)]; [box(-1.05 + i * .42, 2.62 + .12 * (i % 2), .951, .20, .30, .002, mat(.05, .06)) for i in range(5)]; cl = [group([box(0, 0, 0, .04, .82, .03, mat(.5, .3, metal=.8)), box(0, -.40, -.03, .05, .04, .12, mat(.5, .3, metal=.8)), box(0, .40, -.03, .05, .04, .12, mat(.5, .3, metal=.8))], x, 2.62, .97) for x in (-.62, .22)]; look((.5, -1.0, 1.55), (-.15, 2.8, 1.15), 28)
    def up(t):
        k = ease(span(t, .6, 1.4)) - ease(span(t, 3.4, 4.2)); q.pose(-.75, 3.32, pi - .05, lean=.10 + .22 * k, rh=mix((.24, .24, 1.00), (.10, .56, 1.04), k), lh=(-.26, .30, 1.04), nod=.34 * (1 - ease(span(t, 4.2, 4.8))) + .05, look=.22 * math.sin(max(0, t - 2.0) * 4.2) * (2.0 < t < 3.6) + .45 * ease(span(t, 4.2, 4.8))); n.pose(.95, 3.30, pi + .55, lh=(-.05, .24, 1.0), rh=(.07, .25, 1.02))
    return up
@shot(8)
def ice():
    """Abel with a cloth on his nose at Iris's table. He laughs, and it hurts."""
    s = cafe(night=True, lampon=True, tvset=True); a = P_('abel', 'jacket', .24, mood='smile'); w = P_('iris', 'apron', .30, wide=.86); cl = group([box(0, 0, -.03, .11, .06, .10, mat(.50, .9), bevel=.02), ball(.02, -.01, .0, .028, mat(RED, .7))]); a.hold(cl, 'r', (0, .02, .03)); round_table(-.35, 1.7, .42); chair(-1.0, 1.75, -pi / 2); bw = rod((-.25, 1.6, .745), (-.25, 1.6, .81), .08, mat(.7, .3), .13, 20); lamp(-.6, -.4, 2.0, 24, .3); look((.0, -1.35, 1.42), (-.35, 2.2, 1.08), 31)
    def up(t):
        k = ease(span(t, 4.6, 4.9)) - ease(span(t, 5.6, 6.0)); j = .03 * math.sin(t * 16) * k; a.sit(-.98, 1.75, pi / 2 - .25, .46, rg=(.01, .185, 1.215 + j * .3), lh=(-.18, .40, .84), nod=-.16 + .20 * k + j, lean=.05 + .06 * k); w.pose(.42, 2.05, -pi / 2 - .35, lean=.12, nod=.22 + .05 * k, lh=(-.10, .26, 1.06), rh=mix((.12, .28, 1.05), (.16, .56, 1.02), ease(span(t, .8, 1.4)) - ease(span(t, 2.4, 3.0))))
    return up
@shot(8)
def waiting():
    """The waiting room of Libra. Marble, a row of chairs, and everybody has a number."""
    room(8, 4.2, 3.2, .42, .30, dado=False, holes=[(2.3, 3.3, 0, 2.2)]); [rod((x, 3.9, 0), (x, 3.9, 3.2), .20, mat(.62, .25, noise=.3, scale=3), .18, 24) for x in (-3.4, -.2, 1.9)]; box(-1.8, 4.12, 2.2, 1.5, .05, .55, mat(.03)); num = text('40', -1.8, 4.07, 2.48, .44, mat(RED, emit=5)); door(2.8, 4.15, w=1.0, h=2.2, m=mat(.09, .3)); [bulb(x, 2.2, 2.7, 70, .5) for x in (-2, 1.2)]; put(pot(1.0, seed=6, r0=.22), 3.5, 3.6); lamp(0, -1.4, 2.6, 50, .4)
    X = [-2.7, -1.75, -.8, .15, 1.1]; W_ = [('landlord', 'jacket', .14, 1.1), ('woman', 'coat', .34, .86), ('man', 'coat', .12, 1), ('nora', 'coat', .22, .86), ('otis', 'jacket', .24, 1)]; P = [P_(w, c, q, wide=k) for w, c, q, k in W_]; [chair(x, 3.05, 0) for x in X]; [p.hold(sheet(.07, .10, .9, 1), 'r', (0, .05, .02)) for p in P]; look((-.8, -1.8, 1.55), (-.8, 3, 1.35), 25)
    def up(t):
        for i, (p, x) in enumerate(zip(P, X)):
            k = ease(span(t, 1.0 + i * .12, 1.7 + i * .12)) - ease(span(t, 2.6 + i * .2, 3.4 + i * .2)); r = ease(span(t, 4.0, 4.9)) if i == 0 else 0
            if r <= 0 or i: p.sit(x, 2.95, pi, .46, nod=.10 + .42 * k + (.5 * ease(span(t, 4.5, 6.5)) if i == 4 else 0), rh=mix((.14, .34, .70), (.06, .34, .96), k), lh=(-.14, .34, .69), lean=.05 + .06 * k)
            elif t < 5.0: p.pose(x, 2.95 - .35 * r, pi, hip=mix(.56, .94, r), lf=(-.13, mix(.46, .02, r), .07), rf=(.13, mix(.46, .02, r), .07), lean=.30 * math.sin(pi * r), rh=(.20, .25, .9))
            else: p.walk(x + (t - 5) * 1.05, 2.35, pi / 2, t)
    return up
@shot(8)
def bone():
    """The market in the afternoon. Abel gets a bone wrapped in paper and doesn't have to say who it is for."""
    market(); a, b = P_('abel', 'jacket', .30, mood='smile'), P_('woman', 'apron', .30, mood='smile', wide=.86); pk = group([box(0, 0, -.06, .26, .11, .12, mat(.82, .9), bevel=.02), rod((-.17, 0, .0), (.17, 0, .02), .022, mat(.95, .5)), *[ball(q * .18, 0, .01 + s_ * .02, .032, mat(.95, .5)) for q in (-1, 1) for s_ in (-1, 1)]]); look((-1.95, -2.4, 1.5), (-1.9, 2.5, 1.28), 33)
    def up(t):
        k = ease(span(t, 1.6, 2.6)); g = ease(span(t, 3.4, 4.4)); b.pose(-1.55, 3.58, pi + .45, lean=.10 * k * (1 - g), rh=mix((.20, .30, 1.02), (.10, .56, 1.16), k * (1 - g)), lh=mix((-.20, .30, 1.02), (-.08, .56, 1.16), k * (1 - g)), nod=.12)
        a.pose(-2.38, 1.95, .48 - 1.7 * ease(span(t, 5.4, 6.2)), rh=mix((.20, .24, .98), mix((.06, .52, 1.10), (.08, .24, 1.06), g), ease(span(t, 2.0, 3.0))), lh=mix((-.22, .10, .90), mix((-.10, .52, 1.10), (-.10, .24, 1.06), g), ease(span(t, 2.0, 3.0))), nod=.05 + .2 * g)
        if t < 3.2: m = b.root.matrix_world @ Vector((0, .58, 1.14)) if k > 0 else Vector((-1.75, 3.05, .96)); pk.location = mix(Vector((-1.75, 3.05, .92)), m, k); pk.rotation_euler = (0, 0, .1)
        else: pk.location = a.root.matrix_world @ Vector(mix((0, .60, 1.12), (-.01, .34, 1.08), g)); pk.rotation_euler = (0, 0, -a.root.matrix_world.to_euler().z * 0 + .1 + 0)
    return up
@shot(8)
def depot():
    """The house of restitution takes Dario in: a blanket, a pillow, and the guard reads from a list."""
    cell(); g, d = P_('guard', 'jacket', .12), P_('dario', 'shirt', .30, mood='nervous'); bl = group([box(0, 0, -.06, .42, .30, .10, mat(.30, .95), bevel=.03), box(0, 0, .04, .38, .26, .08, mat(.80, .95), bevel=.03)]); d.hold(bl, 'm', (0, .16, .02)); g.hold(sheet(.21, .28, .9, 6), 'l', (0, .05, .06), (-.5, 0, .3)); lamp(.6, -.6, 2.1, 22, .3); look((1.05, -1.7, 1.5), (-.1, 2.6, 1.12), 27)
    def up(t):
        k = ease(span(t, 5.2, 6.0)); g.pose(.72, 2.15, -1.35 + .2 * k, lh=(-.08, .36, 1.22), rh=(.22, .20, .95), nod=.30 * (1 - ease(span(t, 4.4, 5.0)))); d.pose(-.35, 1.95, .95 - 1.5 * k, lh=(-.24, .30, 1.06), rh=(.24, .30, 1.06), nod=.08 + .30 * k)
    return up
@shot(8)
def ruler():
    """Under the tree. Theo shows how close the branch comes to his window, Iris folds her arms."""
    from sets import yard; g, tips = yard(); lamp(1.6, 0, 5, 300, .5); lamp(1.0, -.6, 2.4, 40, .3); quad([(1.45, 6.0, 4.15), (2.45, 6.0, 4.15), (2.45, 6.0, 5.70), (1.45, 6.0, 5.70)], mat(.8, emit=1.2)); a, b = P_('theo', 'jacket', .16, mood='angry'), P_('iris', 'apron', .32, mood='away', wide=.86); look((.35, -1.9, 1.35), (.45, 4.4, 1.95), 29)
    def up(t):
        g.rotation_euler = (0, .014 * cherry_wind(t), 0); k = ease(span(t, .5, 1.1)) - ease(span(t, 3.6, 4.2)); a.pose(1.05, 2.5, -.35 - .85 * ease(span(t, 3.6, 4.4)), rh=mix((.24, .12, .92), (.24, .34, 1.82), k), nod=-.32 * k, lean=.05 - .06 * k); b.pose(-.25, 2.45, 1.35, lh=(.12, .24, 1.13), rh=(-.12, .27, 1.17), nod=-.22 * k, tilt=.06, look=.2 * k, le=(-.9, .1, -.5), re=(.9, .1, -.5))
    return up
@shot(8)
def nextdoor():
    """The other door of the landing. Theo in his shirt, his hands up, and two torches in his face."""
    s = corridor(4, open3=1.3); s['g4'].children[0].parent is None; [setattr(o, 'hide_render', True) for o in s['d4'].children_recursive]; s['d4'].hide_render = True; box(1.55, 1.55, .02, .92, .06, 1.95, mat(.13, .4), rx=-1.42, rz=.12); lamp(1.6, 3.5, 1.9, 26, .3); a = P_('theo', 'shirt', .70, mood='caught'); G = [P_('guard', 'coat', .05, pin=RED) for _ in range(2)]; T = [rod((0, 0, 0), (0, .20, 0), .022, .3, .035, 12) for _ in G]; [p.hold(q, 'r', (0, .03, .01)) for p, q in zip(G, T)]; L = [lamp(0, 0, 1.3, 150, .04, 'SPOT', (1.4, 2, 1.3), spot=.55) for _ in G]; lamp(.2, -1.6, 2.4, 14, .5); look((-.35, -2.3, 1.45), (.75, 2, 1.2), 29)
    def up(t):
        k = ease(span(t, 4.6, 5.4)); up_ = ease(span(t, .4, .9)); a.pose(1.45, 2.05, pi + .15 + .25 * math.sin(t * .7), lh=mix((-.27, .06, .85), (-.36, .24, 1.55), up_ * (1 - k)), rh=mix((.27, .06, .85), (.36, .24, 1.55), up_), nod=-.08 + .10 * k, lean=-.05 * up_ + .10 * k)
        for i, (g, l) in enumerate(zip(G, L)):
            x, y, w = ((-.35, 1.25, 1.15), (.35, .55, .62))[i]; g.pose(x, y, w + .5 * ease(span(t, 6, 6.8)) * (i == 0), rh=(.12, .44, 1.28 - .25 * ease(span(t, 5.6, 6.6))), lh=(-.14, .28, 1.05), lean=.08); q = g.root.matrix_world @ Vector((.12, .72, 1.27)); l.location = q; l.rotation_euler = (Vector((1.45 + .08 * math.sin(t * 2 + i), 2.05, 1.35 - .6 * ease(span(t, 5.6, 6.6)))) - q).to_track_quat('-Z', 'Y').to_euler()
    return up
@shot(8)
def again():
    """Candor: a counter, a clerk, a stamp. The same people with the same case."""
    vault(); box(0, 2.35, 0, 4.4, .55, 1.0, mat(.14, .35)); box(0, 2.35, 1.0, 4.6, .65, .05, mat(.42, .25)); v = P_('vera', 'dress', .16, mood='calm', wide=.86); a, b = P_('landlord', 'jacket', .20, mood='nervous', wide=1.1), P_('woman', 'coat', .32, wide=.86); st = group([rod((0, 0, 0), (0, 0, .035), .035, mat(RED, .4)), rod((0, 0, .035), (0, 0, .13), .013, mat(.05, .3)), ball(0, 0, .14, .026, .08)]); v.hold(st, 'r', (0, .02, -.13)); F = group([box(0, 0, i * .05, .30, .23, .042, (.55, .35, .7)[i % 3], rz=.08 * (i % 3 - 1)) for i in range(6)], .72, 2.36, 1.05); pg = box(.06, 2.30, 1.052, .24, .30, .006, .9); [bulb(x, 2.0, 2.35, 40, .7) for x in (-1.0, 1.1)]; lamp(-.6, -.8, 2.2, 30, .3); look((-.55, -1.5, 1.6), (.0, 2.8, 1.25), 28)
    def up(t):
        k = max((1 - abs((t - x) / .35)) if abs(t - x) < .35 else 0 for x in (1.0, 3.4, 6.6)); v.pose(.06, 2.95, pi, rh=mix((.06, .44, 1.32), (.02, .52, 1.20), ease(k)), lh=(-.24, .42, 1.08), nod=.30 - .24 * (ease(span(t, 3.8, 4.3)) - ease(span(t, 5.8, 6.3))), lean=.10 + .05 * k); a.pose(-.85, 1.55, .85, rh=(.10, .40, 1.12), lh=(-.12, .30, 1.05), lean=.08); b.pose(-1.75, 1.05, .75, lh=(-.06, .24, 1.0), rh=(.06, .25, 1.02))
    return up
@shot(8)
def sticker_off():
    """Somebody scrapes the small red tower off a shop door. It comes off, and a second one is under it."""
    ground(-20, 20); facade(-6.2, -.7, 3.2, 2, 61, lit=.2, c=.13); facade(-.5, 5.5, 3.2, 2, 63, lit=.2, c=.15); x0 = -.5 + 1.1; T = tower_sign(x0 + .17, 2.92, 1.32, k=.34); T2 = tower_sign(x0 + .17, 2.94, 1.32, k=.34); Lamp(-1.6, .6, watts=460); lamp(1.5, -1.5, 2.8, 60, .4); a, b = P_('rufus', 'apron', .30, wide=1.1), P_('nora', 'coat', .22, wide=.86); look((-.3, -1.6, 1.5), (.35, 3, 1.28), 31)
    def up(t):
        q = t < 3.6; s_ = .07 * math.sin(t * 8) * (.4 < t < 3.4); a.pose(x0 - .46 - .16 * ease(span(t, 3.9, 4.8)), 2.42, .45 + .35 * ease(span(t, 4.4, 5.0)), rh=('w', x0 + .17 + s_, 2.80, 1.50) if q else (.24, .26, 1.0 - .1 * span(t, 3.6, 4.4)), lh=(-.12, .40, 1.25) if q else None, lean=.10 if q else .02, nod=.05 + .12 * ease(span(t, 4, 5))); b.pose(1.75, 2.15, -1.0, lh=(-.05, .24, 1.0), rh=(.06, .25, 1.02)); f = max(0, t - 3.5); T.rotation_euler = (-min(1.5, f * 3), .4 * min(1, f * 2) + .06 * (2.4 < t < 3.5), 0); T.location = (x0 + .17, 2.92 - .25 * min(1, f), max(.14, 1.32 - 4.9 * f * f))
    return up
# the short ending: nobody knows that anything is missing
@shot(9)
def u_cake():
    """The cafe is closing. A small cake that somebody ordered is still in the window. Iris reads the card, looks at the door and takes it away."""
    s = cafe(night=True, lampon=True, tvset=True); w = P_('iris', 'apron', .30, mood='away', wide=.86); round_table(-.2, 1.75, .42); c = group([rod((0, 0, 0), (0, 0, .012), .15, mat(.75, .3), n=28), rod((0, 0, .012), (0, 0, .10), .105, .92, n=28), rod((0, 0, .10), (0, 0, .112), .108, mat(.7, .5), n=28), ball(0, 0, .13, .024, mat(RED, .2))]); card = group([box(0, 0, 0, .20, .006, .12, .92), text('THANK YOU', 0, -.008, .06, .032, .05)]); card.location = (-.30, 1.50, .745); lamp(-.4, .2, 1.9, 26, .3); look((-.1, -1.0, 1.32), (-.15, 2.3, 1.06), 32)
    def up(t):
        k = ease(span(t, 1.6, 2.4)); r = ease(span(t, 4.6, 5.4)) - ease(span(t, 5.8, 6.4)); g = ease(span(t, 6.4, 7.2)); a = span(t, 0, 1.6)
        if t < 1.6: w.walk(mix(1.3, .15, a), 2.62, -pi / 2 - .3, t)
        elif t < 7.3: w.pose(.15, 2.60, pi + .15 - .0 * r, look=-.9 * r, nod=.36 * (1 - r), lean=.14 * k, rh=mix((.20, .28, 1.02), (.18, .62, .93), g), lh=mix((-.20, .28, 1.02), (-.10, .62, .93), g))
        else: w.walk(.15 + (t - 7.3) * .9, 2.66, pi / 2 + .1, t, rh=(.16, .36, 1.08), lh=(-.16, .36, 1.08), nod=.15)
        c.location = (-.12, 1.82, .745) if t < 7.0 else mix(Vector((-.12, 1.82, .745)), w.root.matrix_world @ Vector((0, .47, 1.03)), ease(span(t, 7.0, 7.5)))
    return up
@shot(9)
def u_ladder():
    """Two workmen carry a ladder out of the yard. Nobody can say whose it was."""
    s = third_street(lit=(0,), cafe=False, glow=.12); a, b = P_('man', 'shirt', .34), P_('milo', 'jacket', .24); l = ladder(3.0, c=.5); l.parent = None; o = P_('woman', 'coat', .30, wide=.86); lamp(-6, -14, 13, 5200, 3, 'AREA', (0, 2, 1), size=7); look((-1.4, -5.6, 1.5), (-1.3, 2, 1.45), 27); h = 1.02
    def up(t):
        go = lambda q: span(q, 0, 2.6) * 2.75 + max(0, q - 5.6) * 1.0; x = -4.6 + go(t); st = 2.6 < t < 5.6; [p.walk(x + d, 1.25, pi / 2, t, rh=(.27, .08, .86), lg=None) if not st else p.pose(x + d, 1.25, pi / 2 - w_ * ease(span(t, 2.8, 3.4)) * (1 - ease(span(t, 4.9, 5.5))), rh=(.27, .08, .86)) for p, d, w_ in ((a, 2.3, .55), (b, 0, .45))]
        ha = (a.root.matrix_world @ Vector((.285, .095, .80)), b.root.matrix_world @ Vector((.285, .095, .80))); u = (ha[0] - ha[1]).normalized(); l.location = ha[1] - u * .35 + Vector((0, 0, -.215)); l.rotation_euler = (Matrix((Vector((0, 0, 1)), u.cross(Vector((0, 0, 1))), u)).transposed()).to_euler(); o.walk(6.5 - t * 1.0, 2.35, -pi / 2, t) if t < 4.6 else o.pose(1.9, 2.35, -pi / 2)
    return up
