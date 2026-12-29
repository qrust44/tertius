"""What people do without being told: breathe, shift their weight, blink, look around, turn to whoever speaks, talk with their hands, and walk so that a foot that stands on the ground stays there.
A shot only says where somebody is and what they do. live() puts the rest on top of it. Everything depends on the second of the shot and on who it is, so a shot comes out the same every time."""
import json, math, os, random, subprocess
from mathutils import Matrix
pi = math.pi; TAU = 2 * pi
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
S = dict(words=[], amount=1., stiff=1., loop=0, draw=True, last=0., seed=0)
QUIET = {'third'}   # nobody ever sees his face, so he doesn't look around
MEN = dict(him=0, brolly=0, guard=0, man=0, her=1, driver=1, woman=1)
AMOUNT = dict(wreath=0, stepover=.5, nohandle=.6, wrongdoor=.5, theft=.8, n1_hand=.3, pencils=.3, punch=.7, y_tables=1.2, coat_cafe=.8, queue=1.2)
STIFF = dict(theft=1.4, workshop_plane=3, clockback=3, pencils=4, n1_hand=2, n2_book=2, n2_cup=2, n2_apron=2, l_door=3, wrongdoor=2, y_paid=2, disc=2)
def start(name, secs, loop=0):
    """Before a shot: who says what in it and when (js/lines.js)."""
    global LINES
    if 'LINES' not in globals(): LINES = json.loads(subprocess.run(['node', '-e', "import('./js/lines.js').then(m=>console.log(JSON.stringify(m.LINES)))"], cwd=ROOT, capture_output=True, text=True).stdout or '{}')
    S.update(words=[dict(at=l['at'], end=min(secs - .3, l['at'] + .5 + .052 * len(l['say']['en'])), who=l['who'], x=l.get('x', 0), man=None) for l in LINES.get(name, []) if 'who' in l], amount=AMOUNT.get(name, 1.), stiff=STIFF.get(name, 1.), loop=loop, last=0., seed=sum(map(ord, name)))
def cast(people, cam):
    """Which of the people in the picture says each line: the one with that name (or the one the shot has named so: p.says), or a man or a woman on the right side of the picture."""
    from people import CH
    inv = cam.matrix_world.inverted()
    people = [p for p in people if not hasattr(p, 'extra')]
    for w in S['words']:
        c = [p for p in people if getattr(p, 'says', p.who) == w['who']] or [p for p in people if p.who != 'third' and w['who'] in MEN and (CH[p.who]['g'] > .5) == bool(MEN[w['who']])] or ([p for p in people if p.who != 'third'] if w['who'] in ('child', 'landlord') else [])
        if c: q = lambda p: (lambda v: v.x / max(.1, -v.z))(inv @ p.root.matrix_world.translation); w['man'] = min(c, key=lambda p: (p.hidden, abs(q(p) - .3 * w['x'])))
def ease(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)
def wave(f, ph=0.):
    """A sine that fits into a loop, if the shot is one."""
    P = S['loop']; f = max(1, round(f * P)) / P if P else f; return math.sin(TAU * f * S['t'] + ph)
def moments(r, every, long):
    """Seconds at which something small happens, and how far into it we are: 0..1, or None."""
    P = S['loop'] or 60; t = S['t'] % P if S['loop'] else S['t'] + 5; at = r.uniform(.3, every); n = 0
    while at < P - long:
        if at <= t < at + long: return (t - at) / long, n
        at += r.uniform(.6, 1.4) * every + long; n += 1
    return None, 0
def look_at(p, x, y, yaw, o): d = o.root.matrix_world.translation; b = math.atan2(d.x - x, d.y - y) - yaw; return (b + pi) % TAU - pi
class Soul:
    def __init__(s, p, i): s.i = i; s.r = random.Random(p.who + str(i)); s.ph = [s.r.uniform(0, TAU) for _ in range(8)]; s.T = s.r.uniform(6.5, 10); s.rest = s.r.choice((0, 0, 1, 2)); s.t = None; s.v = {}; s.phase = s.r.random() * 2; s.go = 0.; s.pace = 0.; s.foot = None
def spring(s, k, to, w, z, dt):
    """Nothing in a body starts or stops at once."""
    w *= S['stiff']
    if k not in s.v or dt is None: s.v[k] = [to, 0.]; return to
    a = s.v[k]; n = max(1, int(w * dt / .35) + 1); h = dt / n
    for _ in range(n): a[1] += (w * w * (to - a[0]) - 2 * z * w * a[1]) * h; a[0] += a[1] * h
    return a[0]
def mix(a, b, u): return tuple(p + (q - p) * u for p, q in zip(a, b))
def glide(p, x, y, yaw, k):
    """Where the body really is: it needs a moment to get going and to stop, it cuts corners and it turns after its own head. Only for people on their feet who don't stand on something."""
    s = p.soul; t = S['t']; dt = None if s.t is None or not 0 <= t - s.t <= .3 else t - s.t; q = s.v.get('px'); s.lead = s.push = 0.
    if 'lf' in k or 'rf' in k or k.get('hip', .94) <= .8 or k.get('z') : [s.v.pop(n, None) for n in ('px', 'py', 'pw')]; return x, y, yaw
    if q is None or dt is None or math.hypot(q[0] - x, s.v['py'][0] - y) > .7: [s.v.pop(n, None) for n in ('px', 'py', 'pw')]; dt = None
    old = (s.v['px'][1], s.v['py'][1]) if 'px' in s.v else (0., 0.)
    if 'pw' in s.v: yaw = s.v['pw'][0] + (yaw - s.v['pw'][0] + pi) % TAU - pi
    a, b, c = spring(s, 'px', x, 8.5, 1., dt), spring(s, 'py', y, 8.5, 1., dt), spring(s, 'pw', yaw, 8., .95, dt)
    if dt: ax, ay = (s.v['px'][1] - old[0]) / dt, (s.v['py'][1] - old[1]) / dt; s.push = max(-.09, min(.09, .030 * (ax * math.sin(c) + ay * math.cos(c))))
    s.lead = max(-.7, min(.7, (yaw - c) * .9)); return a, b, c
def live(p, x, y, yaw, k):
    x, y, yaw = glide(p, x, y, yaw, k); heavy = k.pop('heavy', 0)
    for n in ('lh', 'rh', 'lf', 'rf'):
        if n in k:
            if k[n] is None: del k[n]
            else: k[n] = p.own(k[n], x, y, yaw, k.get('z', 0), n[1] == 'h')
    s = p.soul; t = S['t']; A = S['amount']; quiet = p.who in QUIET; dt = None if s.t is None or not 0 <= t - s.t <= .3 else t - s.t
    walk = k.pop('step', None); hip = k.get('hip', .94); size = p.size
    if dt is not None and math.hypot(x - s.x, y - s.y) > .45: dt = None   # somebody who is suddenly elsewhere
    if dt is None: s.x, s.y, s.yaw, s.pace, s.vyaw, s.d, s.z = x, y, yaw, 0., 0., 0., k.get('z', 0); s.v = {}; s.foot = None
    if dt == 0: dt = 1e-4
    dx, dy = x - s.x, y - s.y; d = math.hypot(dx, dy) / size; turn = (yaw - s.yaw + pi) % TAU - pi; own = 'lf' in k or 'rf' in k; stand = hip > .8
    if dt: v = d / dt; s.pace += (v - s.pace) * min(1, dt * (9 if v < s.pace else 14)); s.vyaw += (abs(turn) / dt - s.vyaw) * min(1, dt * 8)
    fw = dx * math.sin(yaw) + dy * math.cos(yaw); s.d += ((1 if fw >= 0 else -1) - s.d) * (1 if s.d == 0 else .3) if d > 1e-5 else 0
    s.x, s.y, s.yaw, s.t = x, y, yaw, t; going = stand and not own and s.pace > .12; s.go += ((1. if going else 0.) - s.go) * (1 if dt is None else min(1, dt * 10)); g = s.go; V = s.pace
    W = dict(lean=0., side=0., bend=0., twist=0., look=0., nod=0., tilt=0.); arms = [k.get('lh'), k.get('rh')]; R = [(-.235, .05, .83), (.235, .05, .83)]
    # ---- walking
    L = .40 + .25 * V; s.phase += d / L * (1 if s.d >= 0 else -1); ph = s.phase; feet = []
    for i, sg in ((0, -1), (1, 1)):
        u = (ph + i) % 2
        if u < 1.2: fy, fz, toe = L * (.6 - u), .07, (-.28 * (1 - u / .16) if u < .16 else .55 * ease((u - .85) / .35)); fz += .055 * ease((u - .85) / .35)
        else: w = (u - 1.2) / .8; fy = L * (-.6 + 1.2 * ease(w)); fz = .07 + .055 * (1 - ease(w * 2)) + (.05 + .035 * min(1.5, V)) * math.sin(pi * w); toe = .55 * (1 - ease(w * 1.6)) - .28 * ease((w - .6) / .4)
        base = (sg * (.115 + .01 * s.r_(i)), .03 + .05 * s.r_(2) * sg, .07); feet.append((mix(base, (sg * .075, fy, fz), g), toe * g))
    c = math.cos(pi * ph); W['side'] = -.022 * math.sin(pi * ph) * g; W['bend'] = .014 * math.sin(pi * ph) * g; W['twist'] = (.10 + .05 * min(1.4, V)) * c * g; W['lean'] = (.02 + .035 * V) * g * ('lean' not in k)
    if stand and not own and 'hip' not in k: k['hip'] = .94 - g * (.030 - .020 * (.5 - .5 * math.cos(TAU * ph))) - .004 * (1 - g)
    swing = .10 + .13 * min(1.6, V); c2 = math.cos(pi * (ph - .10))
    for i, sg in ((0, -1), (1, 1)): f = -sg * -c2 * swing; R[i] = (sg * (.235 + .012 * s.r_(3 + i)), .05 + f * g, .83 + (.055 * max(0, f / max(.05, swing)) + .01) * g)
    W['lean'] += s.push; W['look'] += s.lead
    if heavy: W['lean'] -= .13 * heavy; W['side'] *= 1 + .8 * heavy; W['bend'] += .05 * heavy * math.sin(pi * ph) * g; W['twist'] *= .4; k['hip'] = k.get('hip', .94) - .035 * heavy; feet = [((f[0] + (.03 * heavy) * (2 * i - 1), f[1] * (1 - .12 * heavy), f[2]), a) for i, (f, a) in enumerate(feet)]
    # ---- standing and sitting
    q = 1 - g; sh = math.tanh(2.4 * wave(1 / s.T, s.ph[0])) * A; k_ = 1 if stand else .45
    if not own: W['side'] += .034 * sh * q * k_; W['bend'] -= .020 * sh * q * k_
    W['twist'] += .055 * A * wave(1 / (s.T * 1.31), s.ph[1]) * q; W['lean'] += (.008 * wave(.27, s.ph[2]) + .016 * A * wave(1 / (s.T * .83), s.ph[3])) * (q if stand else 1.3); W['tilt'] += .045 * A * wave(1 / (s.T * .71), s.ph[4]); W['nod'] += .03 * A * wave(1 / (s.T * .57), s.ph[5])
    if stand and not own and s.vyaw > .25 and g < .5:   # nobody turns on the spot like on a plate
        s.phase += (dt or 0) * 2.6; e = min(1, s.vyaw / 1.2) * (1 - g); feet = [((f[0], f[1], f[2] + .05 * e * max(0, math.sin(pi * s.phase + i * pi))), a) for i, (f, a) in enumerate(feet)]
    # ---- who speaks, who listens, and where the eyes go when nobody does
    said = 0.; glance = 0.; hear = None
    for w in S['words']:
        e = ease((t - w['at'] + .15) / .3) * (1 - ease((t - w['end']) / .35))
        if w['man'] is p: said = max(said, e)
        elif w['man'] and not quiet: h = ease((t - w['at'] - .25) / .45) * (1 - ease((t - w['end'] - .9) / .8)); hear = max(hear or (0, None), (h, w), key=lambda a: a[0])
    if not quiet:
        r = random.Random(p.who + str(s.i) + 'eyes'); u, n = moments(r, 2.4, 1.7)
        if u is not None: a = random.Random(f'{p.who}{s.i}{n}'); e = ease(u * 5) * (1 - ease((u - .72) / .28)) * (1 - said * .7); glance = a.choice((-1, 1)) * a.uniform(.22, .62) * e * A * (.45 if 'look' in k else 1) * (.6 if g > .5 else 1); W['nod'] += a.uniform(-.08, .16) * e * A
        if hear and hear[0] > 0: b = look_at(p, x, y, yaw, hear[1]['man']); h = hear[0] * (.35 if 'look' in k else .9) * (abs(b) < 2.3); glance = glance * (1 - h) + max(-.95, min(.95, b)) * h * .8; e = t - hear[1]['end'] - .2; W['nod'] += .10 * math.sin(pi * e / .55) if 0 < e < .55 and s.i % 2 else 0
        W['look'] += glance; W['twist'] -= glance * .16
    beat = said * (.5 + .5 * math.sin(TAU * 1.35 * t + s.ph[6])); W['nod'] += said * (.05 * math.sin(TAU * 1.7 * t + s.ph[7]) - .03); W['lean'] += .035 * said; W['tilt'] += said * .05 * math.sin(TAU * .6 * t + s.ph[1])
    held = {h[1] for h in p.held.values()}; both = 'm' in held; free = [arms[0] is None and 'l' not in held and 'sl' not in held and not both, arms[1] is None and 'r' not in held and 'sr' not in held and not both]; out = []
    for i, sg in ((0, -1), (1, 1)):
        a = arms[i]
        if a is None:
            a = R[i]
            if free[i] and q > .02 and stand and not quiet and p.coat != 'apron':
                if s.rest == 1 and i == s.i % 2: a = mix(a, (sg * .245, .10, .92), q)   # a hand in the pocket
                elif s.rest == 2: a = mix(a, (sg * .055, .235, .93 + .012 * i), q)      # hands folded in front
        else: a = (a[0] + .010 * A * wave(.31, s.ph[2 + i]), a[1] + .008 * A * wave(.43, s.ph[4 + i]), a[2] + .010 * A * wave(.27, s.ph[2]) - .010 * math.cos(TAU * ph) * g)
        if said and not both:
            if free[i] and (i == (s.i + 1) % 2 or not free[1 - i]): a = mix(a, (sg * (.25 + .05 * math.sin(TAU * .7 * t + s.ph[3])), .36 + .05 * beat, 1.06 + .13 * beat), said * .92)
            elif free[i]: a = mix(a, (sg * .22, .22, .96 + .04 * beat), said * .5)
            elif not ('l' if i == 0 else 'r') in held: a = (a[0] + sg * .03 * beat, a[1] + .02 * beat, a[2] + .05 * beat)
        out.append(a)
    if stand and not quiet and not said and A > .4:   # now and then a hand goes to the collar, the nose or the neck
        r = random.Random(p.who + str(s.i) + 'hand'); u, n = moments(r, 5.5, 2.2)
        if u is not None:
            i = n + s.i & 1
            if free[i] and g < .6: a = random.Random(f'{p.who}{s.i}{n}h'); to = a.choice(((.07, .17, 1.36), (.03, .20, 1.50), (.10, .24, 1.22))); out[i] = mix(out[i], (to[0] * (2 * i - 1), to[1], to[2] + .012 * math.sin(TAU * 1.6 * t)), ease(u * 3.2) * (1 - ease((u - .68) / .3)))
    # ---- everything through a spring, except what holds on to something
    K = dict(k); w_ = dict(lean=8, side=6, bend=6, twist=8, look=13, nod=12, tilt=8)
    for n in W: K[n] = spring(s, n, k.get(n, 0) + W[n], w_[n], .8, dt)
    for i, n in enumerate(('lh', 'rh')): K[n] = tuple(spring(s, f'{n}{j}', out[i][j], 15, .72, dt) for j in range(3))
    if stand and not own: K['lf'], K['rf'] = feet[0][0], feet[1][0]; K['toe'] = (feet[0][1], feet[1][1])
    r = random.Random(p.who + str(s.i) + 'blink'); u, n = moments(r, 2.6, .17); K['blink'] = 1. if u is not None else 0.; K['talk'] = said * (.35 + .65 * abs(math.sin(TAU * 2.3 * t + s.ph[0]))); K['breath'] = .5 + .5 * wave(.27, s.ph[2]); K['glance'] = max(-.5, min(.5, k.get('look', 0) + W['look'] - K['look']))
    if S['draw']: p.draw(x, y, yaw, **K)
    else: p.root.matrix_world = Matrix.Translation((x, y, k.get('z', 0))) @ Matrix.Rotation(-yaw, 4, 'Z') @ Matrix.Scale(p.size, 4)
    return p
Soul.r_ = lambda s, i: (s.ph[i] / pi - 1)
