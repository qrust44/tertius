"""Days 1 to 7."""
import people
from sets import *
import life
from shots import shot
P_ = Person
def row(t, mine, s=1, k=1.):
    """How somebody quarrels: in their own turns (mine: from, to) the hand comes up from the hip and beats out the words, close to the body; in between it goes back and the head says no. s: which hand."""
    u = max(ease(span(t, a, a + .35)) - ease(span(t, b - .1, b + .5)) for a, b in mine); w = max([span(t, a, b) for a, b in mine if a <= t <= b] + [0]); beat = abs(math.sin(t * 5.2)) ** 2 * u * (w < .85); wait = 1 - u
    hand, other = mix((s * .25, .10, 1.00), (s * .17, .30 + .11 * beat, 1.17 + .10 * beat), u), mix((-s * .25, .10, 1.00), (-s * .24, .14, .93), u)
    return {('rh' if s > 0 else 'lh'): hand, ('lh' if s > 0 else 'rh'): other, 'lean': (.01 + .09 * u + .02 * beat) * k, 'nod': .05 * u + .05 * beat - .03 * wait, 'look': .10 * math.sin(t * 6.3) * wait * (math.sin(t * 1.1) > .2)}
def third(**k): return P_('third', 'long', .24, .06, **k)
def pair_cars(red=True):
    a = car(-1.2, -2.6, .0, .55); b = car(3.6, -2.9, pi - .10, .08); return a, b
def lot(day=False, middle=False):
    """The car park at night: lines, two lamps, a booth, a wall. middle: a free place at x=0, for a camera that looks from there (a line seen from its end looks like a post)."""
    s = 1.5 * middle; box(0, 4, -.1, 46, 26, .1, mat(.055, .5, wet=True, scale=.6)); [box(-12 + s + i * 3, 3.6, .002, .10, 4.6, .004, .55) for i in range(9 - middle)]; wall(-20, 20, 0, 2.6, 7.4, wallmat(.15, .5, 3, 1.0)); skyline(24, 9, -40, 40); lot_things(); [Lamp(x, 6.6, 4.6, 900) for x in (-6, 5.2)]; car(-10.4 + s, 4.0, pi / 2, .12, False); car(10.4 - s, 4, pi / 2, .2, False); lamp(-3, -7, 5.5, 520, .6); lamp(7, -6, 5, 260, .6)

# ---- day 1: how this city works, and somebody who lights it
@shot(9)
def lamplighter():
    """Seen from the side, so that both arms can be read against the wall: one holds the rail, the other screws the bulb in."""
    s = third_street(lit=(0, 2), right=True, you=True); L = s['lamps'][1]; lad = ladder(3.5); lad.location = (1.7, -.35, 0); lad.rotation_euler = (-.20, 0, 0); p = third(); look((5.3, -3.3, 2.5), (1.75, .15, 3.15), 34)
    def up(t):
        L.power(flick(t, 3.6, True)); on = ease(span(t, 4.4, 5.4)); r = .035 * math.sin(t * 6) * (t < 3.2)
        p.climb(lad, 6, up=0, left=1.18, rh=mix((.24 + r, .47, 1.78 + r * .5), (.27, .30, 1.20), on), lean=.05, nod=-.22 + .20 * on, look=-.30 * (1 - on) - .15 * on)
    return up
@shot(10, 12)
def lampsrow():
    L = avenue(0, glow=.3); p = third(); l = ladder(2.8, c=.5); p.shoulder(l, 'r', L=2.8, back=.60); cam = dolly((-7, -3.2, 1.5), (-5.6, -3.4, 1.8), (14, -3.2, 2.2), (14, -3.6, 2.4), 10, 34)
    def up(t):
        for i, x in enumerate(L): x.power(flick(t, .5 + (i // 2) * .95 + (i % 2) * .3, True))
        p.walk(-3.6 + t * 1.15, -2.6, pi / 2, t * 1.9); cam(t)
    return up
def the_two(**k):
    """The same two people from the crash to the money."""
    m, w = P_('man', 'jacket', .20, .07, **k), P_('woman', 'coat', .36, .07, wide=.86, **k); m.says = 'him'; return m, w
def gets_out(p, q, seat, out, yaw):
    """q 0..1: from the seat of a car, bent under the roof, to standing next to it."""
    u = ease(q); h = mix(.44, .935, ease(span(q, .30, 1))); p.pose(mix(seat[0], out[0], u), mix(seat[1], out[1], u), yaw, hip=h, lh=(-.23, mix(.30, .05, u), h - .06), rh=(.23, mix(.30, .05, u), h - .06), lean=.52 * (1 - ease(span(q, .35, 1))), nod=.2 * (1 - u))
@shot(13, cut=(3.4, 5.9))
def crash():
    """One free place between the parked cars. She comes from the left with her lights on, he comes from the right without any, both far too fast. Then they get out."""
    lot(middle=True); [car(x, 4.6, pi / 2 * s, c, False) for x, c, s in ((-6.1, .3, 1), (-3.05, .16, -1), (3.05, .4, 1), (6.1, .22, -1))]; a = car(-30, .9, 0, .5); b = car(30, .9, pi, .07, False); a2 = car(-2.24, .9, .05, .5, True, dent=True); b2 = car(2.24, .9, pi + .06, .07, False, dent=True); m, w = the_two(mood='angry')
    bits = [box(0, 0, 0, r_, .07, .03, .85) for r_ in (.05, .08, .12, .06, .10, .07, .14, .06, .05, .09, .07, .11, .06, .08)]; r = random.Random(1); v = [(r.uniform(-3.6, 3.6), r.uniform(-3.2, .1), r.uniform(1.0, 3.2)) for _ in bits]; da, db = car_door(a2, .5), car_door(b2, .07, 1); hide = lambda g, h: [setattr(o, 'hide_render', h) for o in (g, *g.children_recursive)]; T = 4.4
    def up(t):
        q = t - T; hide(a, q > 0); hide(b, q > 0); hide(a2, q <= 0); hide(b2, q <= 0)
        look(*(((-1.0, -11.5, 4.4), (-1, 2.2, .7), 24) if t < 3.4 else ((0, -8.2, 1.35), (0, 1.5, .95), 27) if t < 5.9 else ((0, -7.0, 1.6), (0, 1.5, 1.05), 28)))
        go = lambda t, v, t0: v * t + 2.6 * max(0, t - t0) ** 2   # looking for a place, then they see the free one
        if t < 3.4: a.location.x = -14 + go(t, 1.2, 2.3); b.location.x = 15 - go(t, 1.3, 2.3)
        elif q <= 0: a.location.x = -2.24 + 8.4 * q; b.location.x = 2.24 - 9.4 * q; a.rotation_euler.y = b.rotation_euler.y = .035 * ease(span(q, -.35, -.05))
        else: k = math.exp(-q * 4.5); a2.location.x = -2.24 - .55 * (1 - k); b2.location.x = 2.24 + .42 * (1 - k); a2.rotation_euler.y = .10 * k * math.cos(q * 16); b2.rotation_euler.y = .10 * k * math.cos(q * 15); a2.location.z = b2.location.z = .05 * k * abs(math.sin(q * 16))
        for i, (o, d) in enumerate(zip(bits, v)): o.hide_render = q <= 0; o.location, o.rotation_euler = fall((.12 * (i % 3 - 1), .3, .6), d, q, i, ((1, 2, 1)[i % 3], i % 2))
        for z, dr, s, x, t0 in ((m, db, 1, 1.25, 6.5), (w, da, -1, -1.25, 6.8)):   # he gets out on the right, she on the left: the door, then they themselves
            dr.rotation_euler.z = -s * 1.12 * ease(span(t, t0 - .5, t0 + .1)); z.hide(t < t0)
            if t < t0: z.pose(s * 2.62, .75, pi, hip=.44, lean=.52); continue
            if t < t0 + .9: gets_out(z, span(t, t0, t0 + .9), (s * 2.62, .75), (s * 2.45, -.52), pi); continue
            h = span(t, t0 + .9, t0 + 1.9)
            if h < 1: z.walk(mix(s * 2.45, x, h), mix(-.52, -.7, h), pi + s * pi / 2 * ease(span(h, 0, .5)), t * 2)
            else: z.pose(x, -.7, pi + s * (pi / 2 - .25), **row(t, [(8.6, 9.9)] if s > 0 else [(10.6, 12.4)], -s))
    return up
@shot(8)
def standoff():
    lot(middle=True); car(-3.4, 2.6, .12, .5, False); car(3.4, 2.6, pi - .1, .07, False); A = car(-14, -.3, 0, .30, True, van=True, stripe=RED, sign=tower_sign); B = car(14, -.3, pi, .30, True, van=True, stripe=BROWN, sign=brolly_sign); m, w = the_two(mood='angry'); G = [P_("guard", "coat", .05, pin=(*RED, 1)), P_("guard", "coat", .05, pin=(*RED, 1)), P_('man', 'coat', .08, pin=BROWN), P_('man', 'coat', .08, pin=BROWN)]; G[2].says = 'brolly'; look((0, -8.4, 1.7), (0, 1, 1.15), 27)
    def up(t):
        u = ease(t / 2.0); A.location.x = -14 + 7.7 * u; B.location.x = 14 - 7.7 * ease((t - .4) / 2.0); turn = ease(span(t, 3.0, 3.7)); m.pose(.62 + .10 * turn, -1.1, -pi / 2 - .45 * ease(span(t, 5.4, 6.2)), **row(t, [(.1, 1.0), (2.0, 2.8)], 1)); w.pose(-.62 - .10 * turn, -1.1, pi / 2 + .45 * turn, **row(t, [(1.0, 2.1), (4.6, 5.3)], -1))
        for i, g in enumerate(G):
            s = -1 if i < 2 else 1; h = span(t, 2.3 + (i % 2) * .4, 4.6 + (i % 2) * .4); x0, x1 = s * 4.3, s * (1.9 + .8 * (i % 2)); g.hide(h <= 0)
            if 0 < h < 1: g.walk(mix(x0, x1, h), -1.3 - .35 * (i % 2), -s * pi / 2, t * 1.9)
            else: g.pose(x1 if h else x0, -1.3 - .35 * (i % 2), -s * pi / 2, lh=(-.08, .24, 1.10), rh=(.08, .24, 1.12))
    return up
@shot(10)
def nofight():
    """The two agencies nose to nose, their customers behind them. One of them has a card in his pocket."""
    lot(middle=True); car(-6.3, 1.6, 0, .30, True, van=True, stripe=RED, sign=tower_sign); car(6.3, 1.6, pi, .30, True, van=True, stripe=BROWN, sign=brolly_sign); m, w = the_two(mood='nervous'); g, b = P_('guard', 'coat', .05, pin=(*RED, 1)), P_('man', 'coat', .08, pin=BROWN); b.says = 'brolly'; card = box(0, 0, 0, .012, .19, .12, mat(.95, .5, emit=.5)); b.hold(card, 'r', (.02, .06, .06)); look((0, -4.6, 1.55), (0, 1, 1.42), 31)
    def up(t):
        u = ease(span(t, 5.4, 6.3)); near = ease(span(t, .1, 1.1)); ease_ = ease(span(t, 7.2, 8.2)); card.hide_render = t < 5.3
        g.pose(-.62 + .10 * near - .10 * ease_, -.5, pi / 2, lean=.07 * near - .07 * ease_, nod=.14 * ease_, lh=mix((-.20, .20, .98), (-.24, .06, .86), ease_), rh=mix((.20, .20, .98), (.24, .06, .86), ease_))
        b.pose(.66 - .10 * near + .06 * ease_, -.5, -pi / 2, lean=.05 * near - .05 * ease_, rh=mix((.20, .16, 1.0), (.12, .44, 1.34), u), lh=(-.24, .06, .86))
        w.pose(-1.75, .45, pi / 2 - .1, look=.2, lh=(-.10, .25, 1.12), rh=(.10, .25, 1.10)); m.pose(1.8, .45, -pi / 2 + .1, look=-.2)
    return up
@shot(12, gain=1.35, cut=(3.2, 6.0, 8.4))
def hearing():
    """Both sides, one after the other, seen from behind the desk: first her, then him; Silas writes it down."""
    s = office(); s['chair'] = desk_chair(0, 2.6, pi); si = P_('silas', 'jacket', .12); m, w = the_two(mood='angry'); lamp(0, .9, 2.6, 40, .3); lamp(-1.6, 2.6, 2.3, 26, .3); pen = rod((0, 0, -.05), (0, 0, .12), .008, .9); si.hold(pen, 'r', (0, .01, .02), (.5, 0, 0)); box(-1.3, -1.2, 0, .9, .35, 2.1, WOOD(.12)); picture(1.3, -1.35, 1.35, .6, .75, .5, pi); wall(-3.2, 3.2, 0, 2.9, -1.4, mat(.20, .8)); [box(-1.3, -1.0, .3 + i * .42, .82, .08, .34, .22 + .05 * (i % 2)) for i in range(4)]; [(box(x, -1.29, z, w_, .03, h_, .06), box(x, -1.27, z + .04, w_ - .08, .03, h_ - .08, c_)) for x, z, w_, h_, c_ in ((1.75, 1.35, .62, .46, .5), (.95, 1.5, .34, .44, .34), (2.45, 1.45, .4, .52, .28), (-.35, 1.5, .4, .3, .42))]
    def up(t):
        look(*(((-.75, 2.75, 1.60), (.60, .1, 1.40), 36) if t < 3.2 else ((.75, 2.75, 1.60), (-.70, .1, 1.36), 36) if t < 6.0 else ((-.75, 2.75, 1.60), (.60, .1, 1.40), 36) if t < 8.4 else ((.25, -1.15, 1.62), (0, 2.2, 1.12), 27)))
        si.sit(0, 2.42, pi, .48, lh=(-.24, .52, .86), rh=(.16 + .05 * math.sin(t * 5) * (t < 8.6), .56, .88) if t < 8.6 else mix((.16, .56, .88), (.20, .46, 1.22), ease(span(t, 8.7, 9.3)) * (1 - .6 * ease(span(t, 11, 11.7)))), nod=.18 if t < 8.6 else -.05, look=.3 * math.sin(t * .9))
        m.pose(.72, .12, -.22, **row(t, [(.5, 2.8), (6.2, 8.0)], 1)); w.pose(-.80, .12, .22, **row(t, [(3.3, 5.7)], -1))
    return up
@shot(11, cut=4.6)
def evidence():
    """The same night, the same car park. Silas looks at the dark car, reaches in through the window and turns the switch: the lights come on. So they work. Nobody had put them on."""
    lot(); car(-7.4, 4.6, pi / 2, .3, False); on, off_ = car(0, 1.2, .06, .10, True, dent=True), car(0, 1.2, .06, .10, False, dent=True); p = P_('silas', 'long', .22); torch = group([rod((0, 0, -.09), (0, 0, .07), .022, .25), rod((0, 0, .07), (0, 0, .10), .032, mat(1., emit=9))]); p.hold(torch, 'r', (0, .02, .02), (-1.5, 0, 0)); tl = lamp(-3, -.6, 1.1, 60, .05); shine = [0]; [CONES.append(((2.2, 1.2 + s_ * .62, .66), (6.2, 1.0 + s_ * .8, .02), .12, 1.0, lambda: shine[0])) for s_ in (-1, 1)]; [CONES.append(((2.24, 1.2 + s_ * .62, .66), None, .0, .60, lambda: shine[0])) for s_ in (-1, 1)]
    hide = lambda g, h: [setattr(o, 'hide_render', h) for o in (g, *g.children_recursive)]; pool = lamp(2.4, 1.1, 1.0, 0, .2, 'SPOT', (7.0, .4, 0), spot=1.5)
    def up(t):
        look(*(((-.4, -6.6, 1.5), (-.3, 1, 1.0), 29) if t < 4.6 else ((5.0, -4.9, 1.35), (1.9, .9, .85), 27))); lit = t > 6.6; hide(on, not lit); hide(off_, lit); pool.data.energy = 2600 * lit; shine[0] = float(lit)
        if t < 3.4: x = mix(3.6, -.10, span(t, 0, 3.2)); p.walk(x, -.15, -pi / 2, t, rh=(.22, .42, 1.08), look=.35); tl.location = (x - .5, .1, .95); tl.data.energy = 46
        else: r = ease(span(t, 5.6, 6.3)) * (1 - ease(span(t, 7.0, 7.7))); p.pose(-.12, -.12 + .12 * r, .25 * ease(span(t, 3.4, 4.2)), lean=.34 - .24 * ease(span(t, 7.4, 8.2)), nod=.10, rh=(.24, .30, 1.18), lh=mix((-.22, .16, .98), (.02, .66, 1.12), r), look=.75 * ease(span(t, 7.6, 8.3))); tl.location = (.1, .35, 1.15); tl.data.energy = 30
    return up
@shot(13, gain=1.35, cut=(4.6, 7.2))
def judge():
    """The verdict: who pays how much and why. He asks what everybody asks."""
    s = office(); desk_chair(0, 2.6, pi); si = P_('silas', 'jacket', .12); m, w = the_two(); lamp(0, .2, 2.7, 26, .3); lamp(-1.6, 2.6, 2.3, 26, .3); st = group([rod((0, 0, -.06), (0, 0, .0), .03, .5), ball(0, 0, .03, .03, mat(RED, .4))]); si.hold(st, 'r', (0, .02, -.02)); wall(-3.2, 3.2, 0, 2.9, -1.4, mat(.20, .8)); [(box(x, -1.29, z, w_, .03, h_, .06), box(x, -1.27, z + .04, w_ - .08, .03, h_ - .08, c_)) for x, z, w_, h_, c_ in ((1.75, 1.35, .62, .46, .5), (.95, 1.5, .34, .44, .34), (2.45, 1.45, .4, .52, .28))]; picture(1.3, -1.35, 1.35, .6, .75, .5, pi)
    def up(t):
        look(*(((.2, -1.25, 1.62), (0, 2, 1.10), 26) if t < 4.6 else ((-.75, 2.75, 1.60), (.82, .2, 1.40), 36) if t < 7.2 else ((.2, -1.25, 1.62), (0, 2, 1.10), 26)))
        k = ease(span(t, .7, 1.3)) - ease(span(t, 3.4, 4.0)); d = ease(span(t, 11.2, 11.5)) - ease(span(t, 11.5, 11.65)); q = .30 * ease(span(t, 2.1, 2.5)); h = ease(span(t, 9.6, 10.6)); si.sit(0, 2.42, pi, .48, lh=(-.24, .55, .86), rh=(.22, .50 + .10 * k, .88 + .24 * k + .20 * d), nod=-.05 + .15 * d, look=.30 * k - 2 * q * k)
        m.pose(.95, .25, -.40, **(row(t, [(4.8, 6.4)], 1) if t < 7.2 else dict(lean=.04 * h, nod=.35 * h))); w.pose(-1.0, .25, .42, nod=.30 * h, lean=.04 * h)
    return up
@shot(10)
def settled():
    """In front of the arbiter's door in the morning: he counts the money into her hand, the two agencies have nothing left to do and go home."""
    s = third_street(lit=(), cafe=True, day=False, glow=.45); [lamp(x, -6, 5, 620, 1.2) for x in (-5, 1, 7)]; m, w = the_two(); g, b = P_('guard', 'coat', .05, pin=(*RED, 1)), P_('man', 'coat', .08, pin=BROWN); b.says = 'brolly'; note = [box(0, 0, 0, .16, .07, .008, mat(.92, .7)) for _ in range(3)]; look((.9, -5.0, 1.5), (.55, 1.4, 1.22), 30)
    def up(t):
        i = min(2, int(max(0, t - .5) / 1.05)); u = ease(span(t, .5 + i * 1.05, 1.15 + i * 1.05)) if t < 3.65 else 1; bye = ease(span(t, 6.2, 7.0)); give = (.10, .50, 1.13); hand = mix((.10, .24, 1.08), give, u) if t < 3.9 else mix(give, (.24, .05, .86), ease(span(t, 3.9, 4.6)))
        m.pose(1.12, 1.55, -pi / 2, nod=.22 * (t < 4), rh=hand, lh=(-.12, .24, 1.08) if t < 4.4 else None) if t < 7 else m.walk(1.12 + (t - 7) * .95, 1.55 - .1 * (t - 7), pi / 2, t); w.pose(.12, 1.55, pi / 2, nod=.18 * (t < 4), rh=mix((.08, .42, 1.10), (.12, .22, 1.20), ease(span(t, 4.2, 5.0))), lh=(-.05, .40, 1.06) if t < 4.4 else None)
        for j, o in enumerate(note): z = ease(span(t, .5 + j * 1.05, 1.15 + j * 1.05)); o.location = mix((.86, 1.63, 1.22), (.58, 1.63, 1.25 + j * .012), z) if t < 4.2 else mix((.58, 1.63, 1.25), (.36, 1.66, 1.34), ease(span(t, 4.2, 5.0))); o.hide_render = t < .5 + j * 1.05 or t > 5.0; o.rotation_euler = (0, .1 * j, .2 * j)
        for z, s_, x, t0 in ((g, -1, -1.75, 5.0), (b, 1, 3.2, 5.5)): z.pose(x, 2.0, -s_ * pi / 2 + s_ * .5, lh=(-.10, .24, 1.12), rh=(.10, .25, 1.10)) if t < t0 else z.walk(x + s_ * (t - t0) * .95, 2.0 - .12 * (t - t0), s_ * pi / 2, t)
    return up
@shot(10, cut=5.6)
def key():
    """A year later the same office at night: Silas in his coat puts a key next to the telephone, looks at both once more and puts the lamp out."""
    s = office(); desk_chair(-.3, 2.75, pi + .5); p = P_('silas', 'long', .24); lamp(.9, .4, 2.3, 20, .3); k = group([rod((0, 0, 0), (.075, 0, 0), .006, mat(.9, .2, metal=1, emit=.4)), ball(-.016, 0, 0, .020, mat(.9, .2, metal=1, emit=.4), (1, 1, .3)), box(.066, .010, -.004, .012, .02, .006, mat(.9, .2, metal=1, emit=.4))]); k.location = (.36, 1.32, .815); k.rotation_euler = (0, 0, .5); e0 = s['lamp'].data.energy
    def up(t):
        look(*(((-.5, -1.6, 1.6), (.35, 2.4, 1.18), 28) if t < 5.6 else ((-.2, .15, 1.45), (.32, 1.62, .86), 40))); off_ = t > 8.4; s['lamp'].data.energy = 0 if off_ else e0; s['bulb'].hide_render = off_
        u = ease(span(t, 1.6, 2.6)) * (1 - ease(span(t, 3.2, 4.0))); k.hide_render = t < 2.7
        p.pose(.42, 2.30, pi, lean=.30 * u, nod=.22 - .1 * u, rh=mix((.24, .06, .86), (.02, .72, .92), u), look=.35 * ease(span(t, 4.0, 4.6))) if t < 5.6 else p.pose(-.35, 2.45, pi, lean=.12, nod=.2, rh=mix((.24, .06, .86), (.36, .62, 1.10), ease(span(t, 7.4, 8.2))))
    return up
@shot(10)
def leaving():
    s = third_street(lit=(0, 1, 2), cafe=False); p = P_('silas', 'long', .07); p.hold(suitcase(), 'l'); q = third(); br = group([rod((0, 0, -1.0), (0, 0, .45), .014, .5), box(0, 0, -1.12, .34, .07, .16, .55)]); q.hold(br, 'm', (0, .02, 0), (.42, 0, 0)); cam = dolly((-1.6, -6.4, 1.5), (-2.8, -6.6, 1.6), (-.4, 2, 1.8), (-1.4, 2, 1.7), 10, 30)
    def up(t):
        if t < 1.0: p.pose(-.1, 2.35, pi, z=.12, look=.3)
        else: q_ = t - 1.0; p.walk(-.1 - .82 * max(0, q_ - .5) - .20 * min(q_, .5), mix(2.35, 1.35, ease(q_ / 1.6)), mix(pi, 1.5 * pi, ease(q_ / 1.1)), q_ * 1.6, lh=(-.26, .02, .84))
        a = .14 * math.sin(t * 4.2); q.pose(1.15, 1.75, -pi / 2 + .2 - (.5 if t > 5 else 0), lean=.18, lh=(-.10, .34 + a, 1.02), rh=(.12, .36 + a, 1.26), nod=.30); cam(t)
    return up
@shot(8, 12)
def ringing():
    s = office(); lamp(.7, -.6, 1.9, 30, .2); desk_chair(-.2, 2.6, pi + .4); cam = dolly((1.5, -1.3, 1.5), (.95, .55, 1.12), (.0, 1.9, 1.05), (.60, 1.55, .92), 8, 32, 42); r = s['hs']; z0 = r.location.copy()
    def up(t): on = (t % 2.2) < 1.3; r.rotation_euler = (0, .10 * math.sin(t * 60) if on else 0, 0); r.location = z0 + Vector((0, 0, .008 * abs(math.sin(t * 47)) if on else 0)); s['candle'][0].data.energy = 4 + .8 * math.sin(t * 9) + .5 * math.sin(t * 23); cam(t)
    return up

# ---- day 2
def cafe(night=False, tvset=True, lampon=True, counter=True, back=4.6, rack=None, broken=False, wall_tv=True, out=2, warm=True):
    paint(room(7, back, 2.9, .30, .12, holes=[(-2.6, .9, .55, 2.35), (1.5, 2.45, 0, 2.1)]), tiles()); cafe_things(back, counter, night, warm and not broken); frame(-2.6, .9, .55, 2.35, back, bars=(0, 0), pane=not broken); door_ = door(1.975, back, m=mat(.08, .3))
    for x, y in ((-1.7, 3.1), (.35, 3.5)): round_table(x, y); chair(x - .5, y, -pi / 2); chair(x + .5, y + .05, pi / 2)
    if counter: box(2.95, 1.7, 0, .75, 2.6, 1.05, WOOD(.12)); box(2.9, 1.7, 1.05, .9, 2.7, .05, mat(.45, .3)); [rod((2.8, .9 + i * .16, 1.10), (2.8, .9 + i * .16, 1.2), .04, .8, .045, 12) for i in range(5)]; shelf(3.32, 1.7, 2.4, 2.4, .2, 4, books=False, rz=-pi / 2)
    ground(-20, 20, kerb=back + 1.6); facade(-14, -4.1, back + 10, 3, 5, lit=.2); facade(-4, 6, back + 10, 3, 6, lit=.2); facade(6.1, 16, back + 10, 3, 12, lit=.2); box(0, back + 7.3, -.1, 40, 5.4, .22, mat(.11, .5, wet=True, scale=.9)); s = {'street': Lamp(-1.9, back + 2.2, watts=900 if night else 420)}
    s['leaf'] = door_[1]
    if wall_tv: box(-3.40, 1.9, 1.70, .20, .8, .05, .08); s['tv'] = tv(-3.12, 1.9, 1.75, rz=pi / 2 + .30, on=not night) if tvset else None
    if not night and wall_tv and life.S['seed']: passers(back + 2.3, n=out, seed=life.S['seed'])
    if lampon: s['l'] = [bulb(x, y, 2.15, 60, .75) for x, y in ((-1.7, 3.0), (.35, 3.3), (1.8, 1.2))]
    return s
def rack(x, y): return group([rod((0, 0, 0), (0, 0, 1.85), .025, .08), *[rod((0, 0, 1.7), (.22 * math.cos(a), .22 * math.sin(a), 1.8), .013, .08) for a in np.linspace(0, 6.28, 7)[:6]], *[rod((0, 0, .1), (.3 * math.cos(a), .3 * math.sin(a), .02), .02, .08) for a in (0, 2.1, 4.2)]], x, y)
def hung_coat(x, y, z=1.72, c=.34):
    m = mat(c, .9, noise=.15, scale=5); return group([rod((0, 0, -.02), (0, 0, -.42), .10, m, .19), rod((0, 0, -.40), (0, 0, -1.18), .19, m, .25), *[rod((q * .13, 0, -.12), (q * .24, -.02, -.72), .055, m, .05) for q in (-1, 1)], rod((0, -.13, -.30), (0, -.15, -.30), .016, mat(RED, emit=.6)), rod((0, -.20, -.42), (0, -.22, -.42), .014, .1), rod((0, -.215, -.56), (0, -.235, -.56), .014, .1)], x, y, z)
def coat_goes(who, other):
    """The coat hangs on the rack. Somebody takes it down and leaves with it, the other one watches."""
    s = cafe(out=1); rack(1.05, 3.9); c = hung_coat(1.05, 3.70, c=.5); a = P_(who, 'shirt', .34, mood='smile'); b = P_(other, 'shirt', .30, mood='away'); b.hold(mug(), 'r', (0, .05, .01)); look((-.4, -1.5, 1.5), (.3, 3.2, 1.2), 26); m = mat(.5, .9, noise=.15, scale=5)
    f = group([rod((-.02, -.02, .07), (0, 0, -.62), .10, m, .17), rod((.05, .02, .06), (.07, .02, -.46), .09, m, .13), rod((-.03, -.12, -.2), (-.03, -.14, -.2), .016, mat(RED, emit=.6))]); a.hold(f, 'l', (.05, -.12, .02)); f.scale = (.75, .62, 1)
    def up(t):
        have = t > 3.35; [setattr(o, 'hide_render', have) for o in c.children_recursive]; [setattr(o, 'hide_render', not have) for o in f.children_recursive]; fold = ease(span(t, 3.35, 4.3)); f.scale = (mix(1.45, .75, fold), mix(1.30, .62, fold), mix(1.85, 1, fold))   # the long coat is folded over the arm
        go, take, off, out = span(t, .7, 2.3), ease(span(t, 2.4, 3.1)), ease(span(t, 3.3, 4.2)), span(t, 4.4, 6.4); x, y, yaw = mix(1.95, 1.72, go), mix(2.1, 3.55, go), mix(-.25, -1.25, ease(span(t, 1.8, 2.6)))
        h = mix((-.26, .10, .90), (-.16, .60, 1.56), take); h = mix(h, (-.17, .30, 1.10), off)
        if out > 0: x, y, yaw = mix(1.72, 2.02, out), mix(3.55, 4.22, out), mix(-1.25, .12, ease(span(t, 4.2, 5.0)))
        if 0 < go < 1 or 0 < out < 1: a.walk(x, y, yaw, t * 1.7, **({'lh': h} if out else {}))
        else: a.pose(x, y, yaw, lh=h if take else None, rh=mix((.25, .05, .86), (.16, .46, 1.08), ease(span(t, 6.5, 7.2))) if out else None, look=.5 * (1 - go) - .9 * ease(span(t, 7.2, 7.9)) if not 0 < take < 1 or out else 0)
        q = ease(span(t, 3.0, 3.35)); c.location = (1.05 + .10 * q, 3.70 - .03 * q, 1.72 + .05 * q)
        b.sit(-1.2, 3.1, -pi / 2 - .5, .46, lh=(-.14, .40, .84), rh=drink(sip(t, -.4, 7.6), (.16, .40, .86)), look=1.0 + .35 * ease(span(t, 2, 4)) - .9 * ease(span(t, 7.4, 8.2)), nod=.1 + .2 * ease(span(t, 7.4, 8.2)))
    return up
@shot(9)
def coat_dario(): return coat_goes('dario', 'milo')
@shot(9)
def coat_milo(): return coat_goes('milo', 'dario')
@shot(7)
def coat_cafe():
    s = cafe(out=1); rack(.9, 2.6); hung_coat(.9, 2.42); w = P_('iris', 'apron', .30, wide=.86); look((-.9, -1.2, 1.5), (.7, 3, 1.2), 28)
    def up(t):
        k = flick(t, 3.2); [setattr(l.data, 'energy', 60 * k) for l, _ in s['l']]; u = span(t, 3.8, 7); w.pose(2.25, 4.2, .1, rh=(.25, .3, 1.2)) if t < 3.8 else w.walk(2.0 , 4.2 + u * 1.6, 0, t * 1.7)
    return up
def dying(n, extra=None, secs=8, cam=None, **k):
    """The avenue on a night when one more lamp goes out."""
    L = avenue(n + 1, **k); order = [13, 12, 1, 11, 10, 0, 9, 8, 3, 7, 6, 2, 5, 4]; i = order[14 - n - 1]; x = extra(L) if extra else None; c = cam or dolly((-7, -3.4, 1.55), (-6, -3.5, 1.7), (14, -3.6, 2.2), (14, -3.7, 2.2), secs, 34)
    def up(t): L[i].power(flick(t, secs * .45)); x and x(t); c(t)
    return up
@shot(8)
def lampout2():
    def ex(L):
        a = P_('man', 'coat', .10); b = P_('woman', 'coat', .3, wide=.86); u1 = umbrella(); b.hold(u1, 'r', (0, 0, .1))
        def f(t): a.walk(2 + t * 1.1, 1.6, pi / 2, t * 1.8); b.walk(17 - t * 1.05, -9.0, -pi / 2, t * 1.8, rh=(.12, .25, 1.35))
        return f
    return dying(13, ex)
@shot(9)
def sitting():
    """In the morning somebody sits on your stairs and moves over so that you can pass. We are the ones going up."""
    s = stairs(40, light=26); p = third(); y, z = s['step'](3); cam = dolly((.25, -2.6, 1.55), (.42, -1.5, 1.6), (-.05, 1.6, 1.25), (-.05, 2, 1.5), 9, 30)
    def up(t): u = ease(span(t, 4.2, 5.8)); p.sit(mix(.02, -.38, u), y + .10, pi + .15, .02, z=z, lf=(-.13, .52, -.36), rf=(.13, .52, -.36), lh=(-.05, .42, .32), rh=(.06, .42, .32), lean=.38, nod=.55 - .1 * u, kl=(-.1, .5, 1), kr=(.1, .5, 1)); cam(t)
    return up
@shot(12, cut=5)
def bump():
    """Eight in the morning: the whole car park first, one car looks for a place and another one drives in. Then from above: one puddle, one bang, and both of them get out to look."""
    lot(); [car(x, 5.2, pi / 2 * s, c, False) for x, c, s in ((-7.2, .18, 1), (-3.8, .34, -1), (4.6, .28, 1))]; a = car(-5.4, 3.2, 0, .55); b = car(1.55, -5.5, pi / 2, .08); m, w = P_('theo', 'jacket', .10, mood='angry'), P_('iris', 'coat', .42, mood='angry', wide=.86); db, da = car_door(b, .08), car_door(a, .55)
    def up(t):
        db.rotation_euler.z = 1.12 * ease(span(t, 8.2, 8.8)); da.rotation_euler.z = 1.12 * ease(span(t, 8.4, 9.0)); m.hide(t < 8.8); w.hide(t < 9)
        if t < 5: look((10.5, -9.2, 3.0), (-1.2, 1.8, .8), 26); a.location.x = -14 + 1.55 * t; b.location.y = -13.5 + 1.5 * max(0, t - .6); a.rotation_euler.z = 0; b.rotation_euler.z = pi / 2; return
        look((-1.2, -6.2, 7.8), (.2, .4, .2), 30); q = t - 4.4; u = ease(span(q, -.6, 3.0)); hit = span(q, 3.0, 3.25); a.location.x = -5.4 + 5.0 * u - .16 * hit; b.location.y = -5.5 + 6.0 * u ** 1.4 - .10 * hit; a.rotation_euler.z = -.12 * hit; b.rotation_euler.z = pi / 2 - .16 * hit
        for p, t0, S, O, yaw, E, ye, kw in ((m, 8.8, (1.65, .45), (2.75, .15), pi / 2, (3.0, -.75), -1.1, dict(nod=.25, lean=.10, lh=(-.24, .40, 1.12 + .10 * math.sin(t * 6)))), (w, 9.0, (-.5, 3.1), (-.55, 1.95), pi, (-.9, 1.0), 1.0, dict(nod=.3, lean=.08, rh=(.22, .50, 1.22 + .1 * math.sin(t * 7))))):
            if t < t0: p.pose(*S, yaw, hip=.44, lean=.52)
            elif t < t0 + .9: gets_out(p, span(t, t0, t0 + .9), S, O, yaw)
            elif t < t0 + 1.8: h = span(t, t0 + .9, t0 + 1.8); p.walk(mix(O[0], E[0], h), mix(O[1], E[1], h), mix(yaw, ye, ease(h)), t * 2)
            else: p.pose(*E, ye, **kw)
    return up

# ---- day 3
@shot(7)
def cafe_shut():
    s = third_street(lit=(0, 1), cafe=False); w = P_('iris', 'coat', .35, mood='away', wide=.86); w.hold(suitcase(.8), 'r'); [box(-5.6 + d, 3.0, 1.42 + d * .16, 6.3, .05, .18, .5, ry=-.15) for d in (0,)]; box(-5.6, 2.94, 1.42, 6.3, .05, .18, .5, ry=.15); look((-5.0, -4.8, 1.5), (-5.0, 3, 1.6), 28); return lambda t: w.pose(-4.4, 2.0, .25, look=-.2, nod=.0) if t < 3.5 else w.walk(-4.4 + (t - 3.5) * .75, 1.8, pi / 2, t * 1.6)
@shot(7)
def bay_empty():
    lot(); bump_ = box(.4, .3, .02, 1.7, .10, .14, mat(.6, .3, metal=1), rz=.5); [box(random.Random(i).uniform(-1.2, 1.4), random.Random(i + 50).uniform(-.8, .9), .01, .09, .05, .02, .85, rz=i) for i in range(16)]; b = car(-5, 2.0, pi, .5); cam = dolly((.9, -4.2, 1.0), (.7, -3.0, .6), (.2, 1.5, .4), (.3, .8, .25), 7, 32); return lambda t: (setattr(b.location, 'x', -5 - t * 1.6), cam(t))
@shot(9)
def mending():
    """He mends the lamp in front of the cafe. Inside they drink coffee and nobody looks up."""
    s = third_street(lit=(1,)); L = s['lamps'][0]; lad = ladder(3.5); lad.location = (-6.4, -.35, 0); lad.rotation_euler = (-.2, 0, 0); p = third(); a, b = P_('man', 'jacket', .1), P_('woman', 'dress', .4, wide=.86); look((-3.6, -5.6, 1.5), (-5.6, 1.8, 2.2), 28)
    def up(t):
        k = flick(t, 5.6, True); L.power(k); r = .08 * math.sin(t * 6) * (t < 5.4); p.climb(lad, 6, left=None if t < 6.4 else 1.25, lh=('w', -6.54 + r, .38, 3.62) if t < 6.4 else None, rh=('w', -6.26, .38, 3.78 - r) if t < 6.4 else ('w', -6.18, .05, 3.0), lean=.16 if t < 6.4 else .04, nod=-.05); g = .06 * math.sin(t * 2.4); a.sit(-6.1, 4.5, pi / 2, .46, rh=(.12, .34, 1.02 + g)); b.sit(-5.1, 4.55, -pi / 2, .46, rh=(.14, .36, .98 - g))
    return up
@shot(9)
def dripping():
    """Water under door 3, light under door 3. Theo knocks and nobody opens."""
    s = corridor(30); lamp(-1.475, 2.75, .25, 60, .1); box(-1.475, 2.9, 0, 1.6, 1.2, .01, .8); p = P_('theo', 'shirt', .55, mood='angry'); r = random.Random(3); [ball(-1.5 + r.uniform(-.8, 1.1), 1.35 + r.uniform(-.6, .6), .004, r.uniform(.12, .3), mat(.02, .02), (1, 1, .01)) for _ in range(12)]; look((-.55, -2.7, 1.3), (-1.0, 2, 1.0), 30)
    def up(t):
        kn = (.8 < t < 2.4 or 4.6 < t < 6.2); q = .07 * abs(math.sin(t * 9)) if kn else 0; p.pose(-.75, 1.42, -.55, rh=(.05, .50 - q, 1.46) if t < 6.4 else (.27, .06, .85), lh=None, lean=.05 if kn else .14 * (2.6 < t < 4.4), look=0 if t < 6.6 else 1.7 * ease(span(t, 6.6, 7.6)))
    return up
@shot(8)
def crooked():
    """Fourteen cupboard doors. When one is pushed shut, another one opens."""
    room(6.4, 4, 2.8, .34, .14, holes=[(1.9, 2.8, 1.0, 2.2)]); frame(1.9, 2.8, 1.0, 2.2, 4.); lamp(3, 6, 3.4, 300, .2); m = mat(.52, .4); box(-.7, 3.7, 0, 4.6, .6, .9, mat(.10, .5)); box(-.7, 3.62, .9, 4.7, .74, .05, .75); box(-.7, 3.85, 1.55, 4.6, .3, .8, mat(.05, .6)); D = []
    for i in range(7): D.append(group([box(.31, -.012, 0, .60, .025, .76, m), ball(.52, -.05, .12, .02, .1)], -2.95 + i * .65, 3.68, 1.57)); D.append(group([box(.31, -.012, 0, .60, .025, .76, m), ball(.52, -.05, .62, .02, .1)], -2.95 + i * .65, 3.37, .08))
    bulb(-.6, 2.2, 2.2, 90, .6); p = P_('theo', 'shirt', .75, mood='nervous'); look((.2, -1.6, 1.55), (-.6, 3.5, 1.3), 26); base = [.5, .3, .1, .2, .7, .5, .05, .1, .9, .25, .12, .4, .3, .2]
    def up(t):
        k = ease(span(t, 1.8, 2.8)); j = ease(span(t, 2.8, 3.3)); k2 = ease(span(t, 4.8, 5.8)); j2 = ease(span(t, 5.8, 6.2)); a = list(base); a[4] = .9 * (1 - k); a[8] = .1 + 1.2 * j * (1 - k2); a[2] = .1 + 1.3 * j2; a[6] = .05 + .8 * j2
        for g, x in zip(D, a): g.rotation_euler = (0, 0, -x)
        if t < 3.2: p.pose(-.9, 2.75, -.1, rh=(.1, .62 , 1.7) if t > .8 else None, lh=None)
        elif t < 6.2: p.pose(mix(-.9, .25, ease(span(t, 3.2, 4.4))), 2.75, .1, rh=(.15, .60, 1.7) if t > 4.4 else None)
        else: p.pose(.25, 2.6, pi - .3, lh=(-.34, .28, 1.05), rh=(.34, .28, 1.05), le=(-.8, -.2, -.5), re=(.8, -.2, -.5), tilt=.18)
    return up

# ---- day 4
def workshop(empty=False, light=80):
    room(7, 5, 3, .20, .11, holes=[(-2.8, -.4, .9, 2.3)]); workshop_things(empty); frame(-2.8, -.4, .9, 2.3, 5, bars=(2, 1)); lamp(-3, 7.5, 3.6, 420, .2)
    if not empty: box(-.1, 2.6, .78, 2.6, .8, .10, WOOD(.30)); [box(x, 2.6, 0, .14, .7, .78, WOOD(.2)) for x in (-1.2, 1.0)]; [box(2.4 + i * .1, 4.6, 0, .05, .3, 2.2 + .1 * (i % 3), WOOD(.28), rx=-.08) for i in range(8)]; [picture(.6 + i * .32, 4.86, 1.5 + .1 * (i % 2), .10, .5, .4) for i in range(6)]
    return [bulb(-.1, 2.4, 2.3, light, .7)]
@shot(8)
def workshop_empty():
    """The saw is being carried out. He stands with his hands empty."""
    workshop(True, 60); lamp(-1, -1.4, 2.7, 60, .4); a, b = P_('guard', 'shirt', .2), P_('man', 'shirt', .3); q = P_('rufus', 'shirt', .35, mood='away', wide=1.1); k = group([box(0, 0, 0, 1.5, .7, .30, mat(.10, .35, metal=1)), rod((-.2, 0, .12), (-.2, .02, .12), .0, .1), box(.2, 0, .3, .5, .5, .35, mat(.2, .3, metal=1))]); door(2.4, 4.9, opened=-1.7, m=mat(.1)); look((-.6, -1.9, 1.5), (.5, 3, 1.1), 27); box(-1.4, 2.4, .001, 1.6, .9, .004, .22)
    def up(t):
        x = -.2 + t * .28; k.location = (x, 2.9, .72); a.walk(x + 1.1, 2.9, -pi / 2, t * 1.4, lh=(-.24, .32, .86), rh=(.24, .32, .86)); b.walk(x - 1.1, 2.9, pi / 2, t * 1.4 + .5, lh=(-.24, .32, .86), rh=(.24, .32, .86)); q.pose(-2.1, 2.0, pi / 2 - .2, nod=.25, look=-.1)
    return up
@shot(7)
def workshop_plane():
    workshop(); q = P_('rufus', 'apron', .3, mood='calm', wide=1.1); pl = box(0, 0, 0, .34, .09, .10, WOOD(.35)); curls = [ball(-.6 + i * .16, 2.40 - (i % 3) * .06, .88 + .02 * (i % 2), .03, .8, (1.4, .6, 1)) for i in range(9)]; look((1.0, -.9, 1.55), (-.1, 2.8, 1.15), 28)
    def up(t): u = .5 - .5 * math.cos(t * 2.6); pl.location = (-.75 + .8 * u, 2.45, .88); q.pose(-.82 + .58 * u, 2.98, pi - .35, lean=.26 + .08 * u, nod=.30, lg=('w', pl.location.x + .13, 2.45, .99), rg=('w', pl.location.x - .13, 2.45, 1.00))
    return up
@shot(8)
def pencils():
    """Before dawn a sleeve and a hand put a sharpened pencil next to the others."""
    s = office(); s['lamp'].data.energy = 60; lamp(-.9, .9, 1.7, 9, .25); m = [RED if i == 4 else c for i, c in enumerate((.9, .7, .95, .75, .5, .85))]; ps = [group([rod((0, 0, 0), (0, .20, 0), .0075, c, n=6), rod((0, .2, 0), (0, .225, 0), .006, .8, .001, 6)], -.42 + i * .034, 1.30, .82) for i, c in enumerate(m)]; p = third(); look((-.02, .66, 1.24), (-.20, 1.50, .86), 34)
    def up(t):
        for i, g in enumerate(ps):
            at = .9 + i * 1.15; u = ease(span(t, at - .7, at)); g.location.z = .82 + .16 * (1 - u); g.location.x = -.42 + i * .034 + .28 * (1 - u); g.location.y = 1.30 + .12 * (1 - u); g.hide_render = t < at - .7; [setattr(c, 'hide_render', t < at - .7) for c in g.children]
        i = min(5, max(0, int((t - .2) / 1.15))); u = ease(span(t, .2 + i * 1.15, .9 + i * 1.15)); gx = -.42 + i * .034 + .28 * (1 - u); gy = 1.30 + .12 * (1 - u) + .06; back = ease(span(t, 7, 8)); p.pose(-.10 + .1 * back, 2.02, pi, hip=.93, lean=.46, rg=('w', gx + .01 + .1 * back, gy - .02 + .3 * back, .865 + .16 * (1 - u) + .05 * back), lh=(-.34, .34, .88), nod=.4, grip=(-.25, 0, -1))
    return up
@shot(10)
def disc():
    """At night he carries a round glass past the cafe. From inside it could be anything."""
    s = third_street(lit=(0, 1, 2), cafe=False); p = third(); g = group([rod((0, -.02, 0), (0, .02, 0), .36, mat(.75, .1), n=36), rod((0, -.028, 0), (0, .028, 0), .30, mat(.25, .05), n=36)]); p.hold(g, 'm', (0, .16, .05), (0, 0, 0)); c = P_('woman', 'coat', .12, wide=.86); look((-4.0, -5.4, 1.45), (-3.6, 2, 1.55), 28)
    def up(t): p.walk(1.8 - t * .92, 1.2, -pi / 2, t * 1.5, lh=(-.24, .40, 1.10), rh=(.24, .40, 1.10), lean=-.04); c.walk(-9 + t * .35, 1.9, pi / 2, t * .9)
    return up
@shot(19, cut=(5.4, 9.6, 15.8), key=.50)
def theft():
    """The cafe at night. Somebody in a short grey coat walks past, stops, looks in through the glass, lets himself in, listens, unplugs the television, works it off its shelf and carries it out. Nothing is broken and nobody could see a face."""
    s = cafe(night=True, lampon=False, warm=False); s['street'].power(.05); T = s['tv']; T2 = tv(0, 0, 0); p = P_('man', 'coat', .20, .05, wear=people.WORK); p.leng = .27; p.hold(T2, 'm', (0, .13, -.30), (0, 0, pi)); shade = mat(.035, .9); [(setattr(q, 'link', 'OBJECT'), setattr(q, 'material', shade)) for part, o in p.obs if part.kind == 'skin' for q in o.material_slots]; leaf = s['leaf']
    lamp(.4, -1.9, 2.6, 46, .5); lamp(-.6, -.6, 2.5, 22, .4); lamp(2.6, 7.2, 3.2, 260, .4); plugged = tube([(-3.36, 1.62, 1.85), (-3.37, 1.50, 1.5), (-3.38, 1.46, .9), (-3.38, 1.45, .35)], .014, .02); loose = tube([(-3.36, 1.62, 1.72), (-3.3, 1.58, 1.2), (-3.2, 1.62, .7), (-3.12, 1.70, .06), (-2.95, 1.85, .03)], .014, .02)
    def way(t, P):   # (second, x, y): from one to the next, gently
        for (a, x0, y0), (b, x1, y1) in zip(P, P[1:]):
            if t < b: u = span(t, a, b); return mix(x0, x1, u), mix(y0, y1, u), math.atan2(x1 - x0, y1 - y0) if abs(x1 - x0) + abs(y1 - y0) > .01 else None
        return *P[-1][1:], None
    def up(t):
        look(*(((-1.5, -1.0, 1.5), (.45, 4.3, 1.25), 27) if t < 5.4 else ((.35, -.2, 1.5), (1.55, 4.0, 1.12), 27) if t < 9.6 else ((1.0, -1.25, 1.5), (-2.05, 2.0, 1.28), 25) if t < 15.8 else ((.35, -.2, 1.5), (1.55, 4.0, 1.12), 27)))
        a = -1.32 * ease(span(t, 5.5, 6.7)) + .10 * ease(span(t, 7.4, 9.0)) + .5 * ease(span(t, 17.9, 19.2)); leaf.rotation_euler.z = a; knob = ('w', 1.5 + .84 * math.cos(a), 4.68 + .84 * math.sin(a), 1.06); got = t >= 13.9; out_ = t >= 12.35
        [setattr(o, 'hide_render', got) for o in T.children_recursive]; [setattr(o, 'hide_render', not got) for o in T2.children_recursive]; plugged.hide_render = out_; loose.hide_render = not out_; rock = math.sin((t - 13.0) * 9) * .045 * (13.0 < t < 13.9); T.rotation_euler.z = pi / 2 + .30 + rock
        if t < 5.4:   # past the window, a step back to the glass, both hands around the eyes, then on to the door
            if t < 1.7: x, y, w = way(t, [(-.3, -3.4, 5.75), (1.7, -1.05, 5.7)]); p.walk(x, y, w, t, look=.75 * ease(span(t, .7, 1.5)))
            elif t < 3.7: e = ease(span(t, 2.1, 2.7)) * (1 - ease(span(t, 3.3, 3.7))); p.pose(-.95, 5.7 - .55 * ease(span(t, 1.7, 2.3)), pi if t < 3.5 else pi / 2 + .5, lean=.20 * e, nod=.10 * e, look=.35 * math.sin((t - 2.6) * 3.2) * e, lh=mix((-.24, .06, .86), (-.24, .44, 1.22), e) if e > .02 else None, rh=mix((.24, .06, .86), (.08, .23, 1.60), e) if e > .02 else None)
            else: x, y, w = way(t, [(3.6, -.95, 5.2), (4.9, 1.65, 5.42), (5.0, 1.85, 5.3)]); p.walk(x, y, w or pi, t) if t < 4.95 else p.pose(1.98, 5.28, pi, lh=mix((-.24, .06, .86), (-.30, .44, 1.04), ease(span(t, 4.95, 5.3))), nod=.2, look=-.5 * ease(span(t, 4.9, 5.3)))
        elif t < 9.6:   # the door before him, one step, a look back, a look round, on tiptoe to the left
            if t < 6.1: p.pose(2.08, 5.22, pi, lh=knob, nod=.12, lean=.05)
            elif t < 7.2: x, y, w = way(t, [(6.0, 2.08, 5.22), (7.2, 2.06, 3.72)]); p.walk(x, y, pi, t, **({'lh': knob} if t < 6.75 else {}))
            elif t < 8.5: p.pose(2.06, 3.72, pi + .1, look=.95 * ease(span(t, 7.2, 7.55)) * (1 - ease(span(t, 7.75, 8.1))) - .55 * ease(span(t, 7.8, 8.2)), hip=.925, lean=.06, rh=(.20, .26, 1.00), lh=(-.22, .22, .98))
            else: x, y, w = way(t, [(8.4, 2.06, 3.72), (9.9, .55, 2.35)]); p.walk(x, y, w, t, hip=.915, lean=.09)
        elif t < 15.4:
            if t < 10.9: x, y, w = way(t, [(9.4, -.4, 2.35), (10.9, -2.22, 1.94)]); p.walk(x, y, w, t, nod=-.10)
            else:   # looks up at it, a hand behind it for the plug, both hands under it, left, right, and it comes with its whole weight
                plug = ease(span(t, 11.3, 11.9)) * (1 - ease(span(t, 12.4, 12.8))); pull = ease(span(t, 12.1, 12.35)); up_ = ease(span(t, 12.4, 13.0)); dn = ease(span(t, 13.9, 14.55)); sag = math.sin(pi * span(t, 13.9, 14.9)); hitch = math.sin(pi * span(t, 14.9, 15.3))
                h = mix((.25, .10, .88), (.33, .50, 2.02), up_); h = mix(h, (.31, .34, 1.12 + .05 * hitch), dn); g = mix((-.24, .08, .86), (-.30, .56 - .14 * pull, 1.84 - .22 * pull), plug); x = -2.32 + .10 * dn + .20 * ease(span(t, 14.0, 14.6))
                p.pose(x, 1.9 + rock * .8, -pi / 2 + .25 * ease(span(t, 15.0, 15.4)), hip=.94 + .02 * up_ * (1 - dn) - .10 * sag + .02 * hitch, lh=((-h[0], h[1] + rock, h[2] + rock * .6) if up_ > .02 else g), rh=(h[0], h[1] - rock, h[2] - rock * .6) if up_ > .02 else (.25, .06, .87), side=rock * .5, nod=-.26 * (1 - dn) * ease(span(t, 10.9, 11.3)) + .16 * sag, lean=.05 * up_ - .16 * sag, look=.25 * plug, heavy=dn)
        elif t < 15.8: x, y, w = way(t, [(15.35, -2.02, 1.9), (16.4, -1.0, 2.3)]); p.walk(x, y, w, t, lh=(-.31, .34, 1.12), rh=(.31, .34, 1.12), heavy=1)
        else:   # out the way he came: he stops in the doorway, turns the thing sideways and is gone
            x, y, w = way(t, [(15.4, .35, 2.2), (17.2, 1.98, 3.65), (17.5, 2.05, 3.8), (18.6, 2.12, 5.5), (19.5, 3.4, 6.0)]); p.walk(x, y, w, t, lh=(-.31, .34, 1.12), rh=(.31, .34, 1.12), heavy=1, look=.6 * ease(span(t, 16.8, 17.1)) * (1 - ease(span(t, 17.4, 17.7))))
    return up
@shot(7)
def morning_after():
    """Iris in the morning: an empty bracket, a cable, a pale place on the wall. The door and the window are whole."""
    s = cafe(tvset=False, lampon=False, out=0, warm=False); lamp(-1, 7.4, 4, 900, .5); lamp(1, -1.4, 2.5, 110, .6); tube([(-3.36, 1.9, 1.72), (-3.3, 1.9, 1.2), (-3.2, 1.95, .7), (-3.25, 2.0, .5)], .014, .02); [tube([(-3.38, y, 1.42), (-3.05, y, 1.70), (-3.38, y, 1.70)], .022, mat(.35, .4, emit=.02)) for y in (1.62, 2.18)]; box(-3.41, 1.9, 1.76, .01, .80, .60, .5); [rod((-3.39, y, z), (-3.36, y, z), .02, .03) for y in (1.66, 2.14) for z in (1.95, 2.3)]; w = P_('iris', 'coat', .42, mood='nervous', wide=.86); look((2.4, -1.3, 1.5), (-1.2, 3.0, 1.35), 25)
    def up(t): u = ease(span(t, 2.4, 3.4)); w.pose(-.9, 2.6, -pi / 2 - .5, look=-.2, nod=-.12 * u, lh=mix((-.27, .06, .85), (-.16, .10, 1.62), u), rh=mix((.27, .06, .85), (.16, .10, 1.62), u))
    return up

# ---- day 5
@shot(7)
def empty_chair():
    """Two sit, the third chair is empty, the coffee in front of it steams and stops."""
    s = cafe(tvset=False); round_table(-.6, 1.5, .45); chair(-.6, 2.2, pi); a, b = P_('iris', 'apron', .3, wide=.86), P_('man', 'jacket', .10); chair(-1.4, 1.5, -pi / 2); chair(.2, 1.5, pi / 2); [rod((x, y, .75), (x, y, .83), .04, .9, .045, 14) for x, y in ((-.6, 1.72),)]; cam = dolly((-.6, -1.5, 1.5), (-.6, -.7, 1.35), (-.6, 2, .95), (-.6, 2.1, .95), 7, 30); ma, mb = mug(), mug(.7); a.hold(ma, 'r', (0, .05, .01)); b.hold(mb, 'r', (0, .05, .01)); steam(-.6, 1.72, .85, .26, 1.2); door_ = lambda t: ease(span(t, 2.0, 2.5)) - ease(span(t, 3.4, 3.9)); return lambda t: (a.sit(-1.4, 1.5, pi / 2, .46, look=-.75 * door_(t), nod=.10, lean=.10 + .06 * ease(span(t, 4.6, 5.4)), rh=drink(sip(t, -.6, 5.0)), lh=mix((-.16, .44, .82), (-.10, .46, .84 + .02 * abs(math.sin(t * 9))), ease(span(t, 3.6, 4.0)))), b.sit(.2, 1.5, -pi / 2, .46, nod=.10 + .10 * ease(span(t, 5.6, 6.2)), lean=.06 - .10 * ease(span(t, 3.6, 4.4)), rh=drink(sip(t, 1.4)), lh=(-.15, .42, .82)), cam(t))
@shot(9)
def calling():
    """Night, rain, a telephone box. He dials and says nothing."""
    ground(-20, 20, kerb=1.4); facade(-12, -4, 4.8, 3, 33, lit=.1); facade(-3.9, 4, 4.8, 3, 34, lit=.05); facade(4.1, 12, 4.8, 3, 35, lit=.1); l, cord = booth(0, 2.2, 75); p = third(); h = handset(); p.hold(h, 'l', (.02, .02, .03), (.3, 0, 0)); cord((.05, 2.62, 1.2), (-.12, 2.35, 1.55)); cam = dolly((-1.9, -3.6, 1.6), (-1.1, -1.7, 1.6), (0, 2.2, 1.5), (0, 2.2, 1.58), 9, 32)
    def up(t):
        d = t < 4.2; q = .03 * math.sin(t * 9) if d else 0; p.pose(.0, 2.12, .25, lh=(-.13, .13, 1.52), rh=(.10 + q, .42, 1.38 - q) if d else mix((.1, .42, 1.38), (.16, .40, 1.72), ease(span(t, 4.4, 5.6))), nod=.12 + .22 * ease(span(t, 5, 7)), le=(-.9, -.1, -.6)); cam(t)
    return up
@shot(8)
def nightring():
    """The same minute in your office: 2:10, dark, the red telephone."""
    s = office(lampon=False); lamp(1.2, -.6, 2.4, 7, .3); ck = rod((-.95, 4.42, 2.1), (-.95, 4.36, 2.1), .0, .1); c = clock(.62, 4.12, 1.62, .27, (2, 10)); r = s['hs']; z0 = r.location.copy(); lamp(.3, 3.4, 2.3, 9, .1, 'SPOT', (.62, 4.1, 1.6), spot=.7); lamp(.5, .6, 1.7, 9, .1, 'SPOT', (.62, 1.5, .8), spot=.8); cam = dolly((-.45, -.75, 1.35), (.0, .1, 1.28), (.55, 2.4, 1.2), (.58, 2.4, 1.18), 8, 34)
    def up(t): on = (t % 2.2) < 1.3; r.rotation_euler = (0, .10 * math.sin(t * 50) if on else 0, 0); r.location = z0 + Vector((0, 0, .008 * abs(math.sin(t * 47)) if on else 0)); cam(t)
    return up
def clock(x, y, z, r, at, rz=0, seconds=False):
    h, m = at; o = [rod((0, .03, 0), (0, -.01, 0), r, mat(.05, .4), n=40), rod((0, 0, 0), (0, -.02, 0), r * .90, mat(.85, .6, emit=.25), n=40)]
    for i in range(12): a = i * pi / 6; o.append(box(r * .75 * math.sin(a), -.025, r * .75 * math.cos(a) - r * .07, r * .045, .005, r * .14, .03, ry=0))
    H = group([box(0, -.032, -r * .08, r * .10, .006, r * .55, .02)]); M_ = group([box(0, -.040, -r * .10, r * .065, .006, r * .82, .02)]); H.rotation_euler = (0, (h % 12 + m / 60) * pi / 6, 0); M_.rotation_euler = (0, m * pi / 30, 0); g = group([*o, H, M_, ball(0, -.045, 0, r * .06, mat(RED))], x, y, z, rz); g['x'] = 0; CLOCK.clear(); CLOCK.extend([H, M_]); return g
CLOCK = []
def set_clock(h, m): CLOCK[0].rotation_euler = (0, (h % 12 + m / 60) * pi / 6, 0); CLOCK[1].rotation_euler = (0, m * pi / 30, 0)
def studio(screen=True, boxes=False):
    room(5.4, 3.8, 2.7, .20, .10, holes=[(.7, 2.0, .9, 2.2)]); studio_things(); frame(.7, 2.0, .9, 2.2, 3.8); skyline(24, 12, -20, 24); lamp(2.4, 7, 3.4, 260, .2); table(-1.0, 3.2, 1.9, .8); shelf(-2.45, 1.8, 1.4, 1.9, seed=3, rz=pi / 2); box(1.7, 2.9, 0, 1.6, .9, .35, .12); box(1.7, 2.9, .35, 1.6, .9, .14, .4, bevel=.04); m = mat(.75, emit=2.6) if screen else mat(.02, .1); box(-1.05, 3.35, .76, .52, .5, .46, mat(.55, .5), bevel=.02); box(-1.05, 3.09, .82, .42, .01, .32, m); box(-1.05, 2.98, .755, .5, .18, .03, .6); box(-.4, 3.3, .75, .2, .45, .42, mat(.5, .5))
    for i, (x, y) in enumerate(((-1.7, 3.0), (-1.55, 3.3), (-1.8, 3.35), (-.1, 3.0))): rod((x, y, .75), (x, y, .84), .035, .85, .04, 12)
    return lamp(-1.05, 2.9, 1.0, 16 if screen else 0, .2)
@shot(8)
def milo_night():
    """Two nights without sleep in front of one screen."""
    l = studio(); chair(-1.05, 2.35); p = P_('milo', 'shirt', .28, mood='nervous'); [quad([(x, y, .005), (x + .2, y + .04, .005), (x + .17, y + .3, .006), (x - .03, y + .26, .005)], .8) for x, y in ((-.2, 1.7), (.3, 2.2), (-1.9, 1.5), (.0, 1.2))]; look((1.0, -.6, 1.5), (-.9, 2.9, 1.0), 28)
    def up(t): l.data.energy = 16 + 3 * math.sin(t * 11); k = .02 * math.sin(t * 22); d = ease(span(t, 3.4, 5.2)) - ease(span(t, 5.6, 5.9)); p.sit(-1.05, 2.42, 0, .46, lh=(-.13, .46, .82 + max(0, k)), rh=(.13, .46, .82 + max(0, -k)), lean=.12 + .22 * d, nod=.05 + .75 * d)
    return up

# ---- day 6
@shot(7)
def studio_dark():
    l = studio(False); lamp(1.5, .2, 2.4, 22, .4); p = P_('milo', 'coat', .22, mood='away'); b = group([box(0, 0, 0, .5, .5, .46, mat(.55, .5), bevel=.02), box(0, .26, .06, .4, .01, .3, .03)]); p.hold(b, 'm', (0, .22, -.20)); door(.0, .3) if False else None; look((-.2, -1.3, 1.5), (-.3, 2.6, 1.05), 27); return lambda t: p.walk(-1.0 + t * .30, 2.2 - t * .10, pi * .62, t * 1.4, lh=(-.24, .36, 1.05), rh=(.24, .36, 1.05), nod=.18)
@shot(10, cut=4.7)
def web_works():
    """The page works: Milo and Iris look at the cake on the screen, then she brings the same one to the table to somebody who has ordered it."""
    s = cafe(tvset=False, out=1); m_ = P_('milo', 'shirt', .28, mood='smile'); w = P_('iris', 'apron', .30, mood='smile', wide=.86); g = P_('woman', 'coat', .30, mood='smile', wide=.86); red = mat(RED, emit=1)
    desk = group([box(.75, 2.45, .70, 1.35, .75, .05, WOOD(.22)), *[box(.75 + a * .6, 2.45 + b * .3, 0, .05, .05, .70, WOOD(.15)) for a in (-1, 1) for b in (-1, 1)], box(.82, 2.14, .755, .44, .16, .03, .5, rz=.3), box(.565, 2.62, .755, .50, .45, .46, mat(.55, .5), bevel=.02, rz=-.18), put(mug(), 1.25, 2.30, .79)])
    scr = group([box(0, 0, 0, .40, .01, .32, mat(.8, emit=1.6)), rod((0, -.006, .03), (0, -.007, .03), .001, .1), *[box(0, -.008, .05 + i * .06, .24 - i * .055, .005, .055, mat(.12, emit=.02)) for i in range(3)], ball(0, -.012, .245, .02, red)]); scr.location = (.52, 2.38, .82); scr.rotation_euler = (0, 0, -.18)
    seat = chair(1.05, 1.60, 0); t1 = round_table(-.2, 1.75, .42); c1 = chair(-.95, 1.8, -pi / 2); cup = put(mug(), -.42, 1.62, .79)
    cake = group([rod((0, 0, 0), (0, 0, .012), .19, mat(.75, .3), n=28), *[rod((0, 0, .012 + i * .07), (0, 0, .078 + i * .07), .15 - i * .035, .92 if i % 2 else .74, n=28) for i in range(3)], ball(0, 0, .245, .027, mat(RED, .2))]); lamp(.3, 1.2, 1.9, 30, .3); lamp(-.4, .2, 1.9, 26, .3)
    A = [o for x in (desk, scr) for o in (x, *x.children_recursive)]; kids = lambda x: list(getattr(x, 'children_recursive', [])) if hasattr(x, 'children_recursive') else [o for y in (x if isinstance(x, (list, tuple)) else []) for o in (y, *y.children_recursive)]
    def up(t):
        one = t < 4.7; look(*(((-.62, .55, 1.78), (.80, 2.35, 1.10), 26) if one else ((-.1, -1.25, 1.42), (-.15, 2.3, 1.12), 29)))
        for o in (*A, *kids(seat)): o.hide_render = not one
        for o in (*kids(t1), *kids(c1), *kids(cup), *kids(cake)): o.hide_render = one
        m_.hide(not one); g.hide(one)
        if one:
            k = ease(span(t, 2.4, 3.1)); m_.sit(1.05, 1.60, -.35, .46, lean=.20 - .12 * k, look=.75 * k, nod=.12 - .1 * k, lh=(-.10, .52, .80 + .012 * abs(math.sin(t * 13)) * (t < 1.9)), rh=(.12, .52, .80 + .012 * abs(math.sin(t * 11)) * (t < 1.9)))
            c = ease(span(t, .5, 1.4)); w.pose(1.66 - .06 * c, 2.52, -pi / 2 - .35, lean=.10 + .24 * c - .08 * ease(span(t, 3.2, 4.0)), look=-.25 + .1 * k, nod=.10 + .12 * c - .16 * k, lh=mix((-.24, .10, .92), (-.16, .42, .84), c), rh=mix((.24, .06, .86), (.12, .18, 1.04), ease(span(t, 2.6, 3.3))))
        else:
            q = t - 4.7; a = span(q, 0, 1.7); down = ease(span(q, 1.75, 2.45)); free = ease(span(q, 2.55, 3.1)); H = (.17, .38, 1.10); L = lambda sg: mix(mix((sg * .17, .38, 1.10), ('w', -.05 + sg * -.17, 1.86, .80)[1:] and (sg * .17, .56, .82), down), (sg * .20, .22, 1.02), free)
            wx, wy, ww = (mix(1.75, .10, a), mix(3.05, 2.50, a), -pi / 2 - .35 * a) if a < 1 else (.0, 2.42, pi + .12)
            if a < 1: w.walk(wx, wy, ww, t, lh=(-.17, .38, 1.10), rh=(.17, .38, 1.10), nod=.06)
            else: w.pose(wx, wy, ww, lean=.22 * down * (1 - free) + .03, nod=.26 * (1 - free) + .10, look=.45 * free, lh=L(-1), rh=L(1))
            cake.location = mix(w.root.matrix_world @ Vector((0, .47, 1.08)), Vector((-.10, 1.86, .745)), down)
            joy = ease(span(q, 2.2, 2.9)); g.sit(-.95, 1.8, pi / 2 - .15, .46, lean=.02 + .16 * joy, look=-.55 * (1 - joy) - .55 * ease(span(q, 3.5, 4.0)), nod=-.10 * (1 - joy) + .16 * joy - .2 * ease(span(q, 3.5, 4.0)), lh=mix((-.14, .36, .70), (-.09, .30, 1.02), joy), rh=mix((.14, .36, .70), (.05, .31, 1.04), joy))
    return up
@shot(8)
def lampout6():
    def ex(L):
        a, b = P_('man', 'coat', .08), P_('landlord', 'jacket', .12)
        def f(t): a.walk(3 + t * 1.2, -9.0, pi / 2, t * 1.9); b.walk(13 - t * 1.0, 1.7, -pi / 2, t * 1.7)
        return f
    return dying(9, ex)
@shot(10)
def rent():
    """The landing. The landlord waits at door 3. The one in the long coat has his back to us, puts a few coins into the landlord's palm and gets a folded paper back."""
    s = corridor(70); q = P_('landlord', 'jacket', .10, mood='angry', wide=1.18); p = third(); lamp(-.4, -.4, 2.3, 30, .3); lamp(-2.6, .3, 2.0, 22, .3); look((-.45, -2.0, 1.56), (-1.02, 1.3, 1.24), 28)
    note = lambda: group([box(0, 0, -.09, .15, .004, .20, .92), box(0, -.004, -.10, .15, .002, .004, .4), *[box(-.01, -.005, .03 - i * .03, .10, .002, .010, .15) for i in range(2)], box(.03, -.005, -.14, .05, .002, .035, mat(RED))])
    n1, n2 = note(), note(); q.hold(n1, 'l', (0, .05, .05), (.5, 0, 0)); p.hold(n2, 'r', (0, .05, .05), (.6, 0, 0)); coins = [rod((-.02 + .016 * i, .012 * (i % 2), .008 * i), (-.02 + .016 * i, .012 * (i % 2), .008 * i + .006), .020, mat(.85, .2, metal=1), n=12) for i in range(4)]; c = group(coins); palm = ('w', -1.10, 1.12, 1.10)
    def up(t):
        px, py, pw = -1.52, .72, .80; qx, qy, qw = -.70, 1.52, pi + .80; P = lambda v: p.own(v, px, py, pw, 0, True); Q = lambda v: q.own(v, qx, qy, qw, 0, True)
        dig, give, back = ease(span(t, .3, .9)), ease(span(t, 1.1, 1.8)), ease(span(t, 2.3, 3.0)); hr = mix(mix((.24, .05, .85), (.24, .12, .96), dig), P(('w', -1.12, 1.10, 1.19)), give); hr = mix(hr, (.24, .06, .86), back)
        take, low, sh = ease(span(t, 7.0, 7.6)), ease(span(t, 7.8, 8.6)), math.sin((t - 4.4) * 5) * .16 * (4.4 < t < 5.0); hr = mix(mix(hr, P(('w', -1.14, 1.08, 1.14)), take), (.14, .32, 1.12), low)
        p.pose(px, py, pw, rh=hr, nod=.16 + .10 * give * (1 - back) + .26 * low, look=sh)
        out, shut_, pock, draw, hand, off = ease(span(t, .5, 1.3)), ease(span(t, 2.5, 3.0)), ease(span(t, 4.9, 5.5)), ease(span(t, 5.6, 6.0)), ease(span(t, 6.2, 6.9)), ease(span(t, 7.7, 8.4))
        r = mix(mix((.24, .08, .88), Q(palm), out), (.16, .32, 1.12), shut_); r = mix(r, (.24, .08, .90), pock); l = mix(mix((-.24, .06, .86), (.06, .17, 1.26), pock), (-.10, .28, 1.24), draw); l = mix(mix(l, Q(('w', -1.08, 1.14, 1.13)), hand), (-.24, .06, .86), off)
        if t < 8.7: q.pose(qx, qy, qw, lh=l, rh=r, nod=.10 + .34 * ease(span(t, 1.6, 2.2)) * (1 - ease(span(t, 2.9, 3.4))) + .12 * pock * (1 - hand), lean=.04 * hand * (1 - off))
        else: q.walk(mix(qx, 1.6, span(t, 8.7, 10.6)), mix(qy, 1.2, ease(span(t, 8.7, 9.4))), pi / 2 + .1, t)
        for o, y in ((n1, 5.75 <= t < 7.6), (n2, t >= 7.6)): [setattr(k, 'hide_render', not y) for k in o.children_recursive]
        [setattr(o, 'hide_render', not .8 < t < 5.2) for o in coins]; hand_ = p.root.matrix_world @ (Vector(hr) * p.size) if t < 1.85 else q.root.matrix_world @ (Vector(r) * q.size); c.location = hand_ + Vector((0, 0, .02 if t < 1.85 else .035)) + Vector((.0, -.03, p.hip0 - p.sole - .955 if t < 1.85 else q.hip0 - q.sole - .955)) if t < 5.2 else c.location
    return up
def ballroom(n=50, light=1):
    room(13, 11, 4.6, .32, .20, holes=[(-5, -3.6, 1.2, 3.6), (-2.6, -1.2, 1.2, 3.6), (1.2, 2.6, 1.2, 3.6), (3.6, 5, 1.2, 3.6)]); hall_things(); [frame(a, a + 1.4, 1.2, 3.6, 11, bars=(1, 2)) for a in (-5, -2.6, 1.2, 3.6)]; m = mat(.5, .35); k = 0
    for j in range(5):
        for i in range(8):
            if k < n * 40 / 50: x, y = -5.2 + i * 1.5, 2.6 + j * 1.7; box(x, y, .70, .95, .7, .05, WOOD(.35)); [box(x + a * .4, y + b * .27, 0, .06, .06, .7, WOOD(.2)) for a in (-1, 1) for b in (-1, 1)]
            k += 1
    for x in (-3, 3): rod((x, 5.5, 3.9), (x, 5.5, 4.6), .015, .1); [ball(x + .5 * math.cos(a), 5.5 + .5 * math.sin(a), 3.7, .05, mat(1., emit=10 * light)) for a in np.linspace(0, 6.28, 9)[:8]]; rod((x, 5.5, 3.6), (x, 5.5, 3.66), .55, .4, n=28); lamp(x, 5.5, 3.3, 420 * light, .5)
@shot(8)
def tables_half():
    """A ballroom for fifty tables, twenty of them stand there. She counts them again."""
    ballroom(20); p = P_('nora', 'dress', .10, mood='nervous', wide=.86); b = group([box(0, 0, 0, .22, .02, .3, .85)]); p.hold(b, 'l', (0, .06, -.05), (.7, 0, 0)); look((.6, -1.4, 2.2), (.2, 5, 1.0), 24); return lambda t: p.walk(-2.2 + t * .5, 1.5, pi / 2, t * 1.3, lh=(-.10, .34, 1.16), rh=(.18 , .45, 1.20 + .05 * math.sin(t * 6)), look=-.7) if t < 6 else p.pose(.8, 1.5, .3, lh=(-.10, .34, 1.16), rh=(.12, .10, 1.60), look=.2, tilt=.12)

# ---- day 7
@shot(6)
def tables_full():
    ballroom(50); P = [P_('nora', 'dress', .10, mood='smile', wide=.86), P_('rufus', 'shirt', .35, mood='smile', wide=1.1)]; look((.6, -1.4, 2.3), (.2, 5, .9), 24); return lambda t: (P[0].pose(-.5, 1.4, .7, rh=(.1, .46, 1.12 + .03 * math.sin(t * 9))), P[1].pose(.4, 1.5, -.7, rh=(.1, .46, 1.12 + .03 * math.sin(t * 9))))
@shot(6)
def tables_street():
    """Oak tables on the pavement in front of the workshop, and nobody to take them."""
    s = third_street(lit=(0, 1), right=False); [table(-14.6 + i * 1.5, 1.7, 1.2, .75, m=WOOD(.35)) for i in range(5)]; g = [table(-14.2 + i * 1.5, 1.7, 1.1, .7, m=WOOD(.30)) for i in range(4)]
    for x in g: x.rotation_euler = (pi, 0, 0); x.location.z = 1.53
    lamp(-10, -5, 4, 260, .6); p = P_('rufus', 'shirt', .35, mood='away', wide=1.1); look((-10.6, -5.6, 1.6), (-10.9, 2, 1.6), 28); return lambda t: p.sit(-7.7, 1.7, pi - .2, .30, lh=(-.05, .36, .62), rh=(.06, .36, .62), lean=.35, nod=.35)
def stall(x, y, c=.5, rz=0): return group([box(0, 0, .75, 2.2, .9, .05, WOOD(.25)), *[rod((a, b, 0), (a, b, 2.3), .025, .2) for a in (-1.05, 1.05) for b in (-.4, .4)], *[quad([(-1.25 + i * .5, -.75, 2.05), (-.75 + i * .5, -.75, 2.05), (-.75 + i * .5, .5, 2.5), (-1.25 + i * .5, .5, 2.5)], c if i % 2 else .85) for i in range(5)], *[crate(.8) for _ in range(0)]], x, y, 0, rz)
def market():
    ground(-24, 24); facade(-16, -8, 6.2, 2, 51, lit=.05); facade(-7.9, 0, 6.2, 3, 52, lit=.1); facade(.1, 8, 6.2, 2, 53, lit=0); facade(8.1, 16, 6.2, 3, 54, lit=.1); box(0, 4.6, -.1, 40, 3.2, .22, mat(.11, .5, wet=True, scale=.9))
    for x, c in ((-5.2, .3), (-1.8, RED), (1.6, .3), (5, .2)): stall(x, 3.0, c); l = bulb(x, 2.7, 2.0, 36, .3); g = [crate(.9), crate(.9)]; [setattr(q, 'location', (x - .5 + i * 1.0, 2.9, .80)) for i, q in enumerate(g)]
    market_things(); lamp(-2, -5, 4.5, 330, .8); lamp(4, -5, 4.5, 200, .8)
@shot(10)
def greetings():
    """Five in the morning. Everybody says hello to everybody. Nobody to the one who carries the crates."""
    market(); p = third(); c1 = crate(1.); p.hold(c1, 'm', (0, .20, -.02)); c2 = crate(1.); p.hold(c2, 'm', (0, .20, .32)); A = [P_('abel', 'jacket', .14, mood='smile'), P_('woman', 'coat', .3, mood='smile', wide=.86), P_('man', 'coat', .08, mood='smile'), P_('nora', 'coat', .10, mood='smile', wide=.86)]; X = [(-3.3, 1.7, pi / 2), (-2.1, 1.75, -pi / 2), (1.5, 1.6, pi / 2), (2.7, 1.7, -pi / 2)]; look((-.3, -5.0, 1.5), (-.2, 2.2, 1.35), 27)
    def up(t):
        p.walk(-6 + t * 1.15, .55, pi / 2, t * 1.9, lh=(-.25, .34, 1.05), rh=(.25, .34, 1.05), lean=-.05)
        for i, (a, (x, y, w)) in enumerate(zip(A, X)): s = t - (.6 + (i // 2) * 3.6 + (i % 2) * .8); h = ease(s / .5) - ease((s - 2.0) / .5); a.pose(x, y, w, rh=mix((.27, .06, .85), (.44 + .05 * math.sin(t * 11), .16, 1.66), h), re=mix((.45, -.8, -.4), (.9, -.35, -.9), h), nod=.1 * h)
    return up
@shot(9)
def stepover():
    """People climb your stairs and step over him. He takes off his cap to each of them."""
    s = stairs(50, light=26); p = third(); y, z = s['step'](2); W_ = [P_('man', 'coat', .08), P_('woman', 'coat', .32, wide=.86)]; look((.10, -3.7, 1.5), (0, 1.6, 1.40), 30)
    def up(t):
        g = ease(span(t, 1.3, 1.8)) - ease(span(t, 3.0, 3.6)) + ease(span(t, 4.8, 5.3)) - ease(span(t, 6.3, 6.9)); p.sit(-.42, y + .10, pi - .1, .02, z=z, lf=(-.11, .52, -.32), rf=(.11, .52, -.32), lh=(-.05, .42, .30), rh=(.06, .42, .30), lean=.42, nod=.58 - .08 * g, look=-.45 * g, kl=(-.1, .5, 1), kr=(.1, .5, 1))
        for i, w in enumerate(W_):
            st = (t - i * 3.4) * 1.55 - 1.6; k = max(-7, st); w.hide(k < -6.3 or k > 14); f = k % 1; n = math.floor(k); step = lambda q: (-.27 + q * .55, 0) if q < 0 else ((min(q, 13) + .5) * .27, (min(q, 13) + 1) * .19); (ya, za), (yb, zb) = step(n), step(n + 1); (y0, z0) = step(n - 1); py, pz = mix(ya, yb, f) - .05, mix(za, zb, ease(f)); sw = (mix(y0, yb, f) - py, mix(z0, zb, ease(f)) + .12 * math.sin(pi * f) - pz + .07); stt = (ya - py, za - pz + .07); L_, R_ = (sw, stt) if n % 2 else (stt, sw); w.pose(mix(.30, .62, ease((-k - 1.2) / 4)), py, 0, z=pz, lean=.12, lf=(-.09, *L_), rf=(.09, *R_), rh=(.32, .25, 1.0))
    return up
@shot(8)
def punch():
    """Through the window of the bar: two shapes, one sentence, one blow."""
    third_street(lit=(1,), left=True) if False else None; ground(-20, 20); facade(-5.4, 5.4, 3.2, 2, 9, shop=1, lit=.3, c=.10); box(0, 6.6, 0, 10, .1, 3, mat(.75, .9)); box(0, 5, 2.95, 10, 3.6, .05, .3); box(0, 5, .0, 10, 3.6, .1, .1); [lamp(x, 6.0, 2.6, 150, .3) for x in (-3, 0, 3)]; box(0, 2.98, 2.76, 10, .10, .5, mat(.03)); text('BAR', 0, 2.9, 3.02, .5, mat(RED, emit=6)); a, b = P_('rufus', 'jacket', .03, .02, wide=1.15), P_('abel', 'jacket', .03, .02); O = [P_('man', 'jacket', .03, .02), P_('woman', 'coat', .03, .02, wide=.86)]; st = chair(-1.9, 4.6); box(0, 5.9, .1, 7.2, .5, 1.05, WOOD(.12)); box(0, 5.88, 1.15, 7.4, .62, .05, mat(.45, .3)); [box(0, 6.42, z, 6.4, .22, .04, WOOD(.2)) for z in (1.72, 2.16)]; r_ = random.Random(4); [put(bottle(r_.uniform(.22, .32), r_.choice((.04, .12, .5))), -3.0 + i * .30 + r_.uniform(-.05, .05), 6.40, 1.76 + .44 * (i % 2)) for i in range(21)]; [put(mug(), x, 5.8, 1.25) for x in (-2.2, .15, 1.9)]; [bulb(x, 5.0, 2.55, 30, .4) for x in (-1.6, 1.8)]; look((.2, -4.4, 1.6), (0, 4, 1.65), 30); Lamp(-4.6, .6, watts=200)
    def up(t):
        h = span(t, 3.2, 3.45); back = ease(span(t, 3.4, 4.3)); w = .1 * math.sin(t * 6) * (t < 3); a.pose(-.62 + .22 * h, 4.4, pi / 2, lean=.10 + .20 * h, rh=mix((.18, .30, 1.25 + w), (-.02, .62, 1.52), h) if t < 3.9 else (.27, .1, .85), lh=(-.2, .25, 1.15), z=.1); b.pose(.42 + .42 * back, 4.4, -pi / 2, z=.1, lean=-.03 - .20 * back + .34 * ease(span(t, 4.3, 5.4)), hip=.94 - .05 * back, rh=mix((.25, .3, 1.1 - w), (.05, .14, 1.60), ease(span(t, 4.3, 5))), lh=mix((-.3, .1 - .1 * back, 1.1), (-.03, .20, 1.45), ease(span(t, 4.0, 4.8))), nod=-.22 * back + .6 * ease(span(t, 4.3, 5.4)))
        for i, o in enumerate(O): o.pose(-2.9 + i * 5.6, 4.7, (pi / 2, -pi / 2)[i], z=.1, lean=-.08 * back, lh=mix((-.27, .06, .85), (-.1, .3, 1.5), back))
    return up
