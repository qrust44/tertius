"""How close the camera is in every shot, and a light that falls on people only, so that nobody melts into the wall behind them.
CLOSE: name: (zoom, x, y) or (zoom, x, y, x at the end[, y at the end]). x and y say which point of the picture as it was built comes to the middle, in widths of the picture, from its middle."""
import math
from kit import bpy, Vector
import people, life
CLOSE = dict(
    lamplighter=(1.1, 0, 0), nofight=(1.15, 0, 0), hearing=(1.1, 0, 0), evidence=(1.1, 0, 0), settled=(1.15, 0, 0), key=(1.1, 0, 0), lampsrow=(1.5, -.05, -.04), crash=(1.05, 0, 0), standoff=(1.25, 0, -.03), judge=(1.1, 0, 0), leaving=(1.15, .02, -.03, -.08), coat_dario=(1.5, -.02, -.02), coat_milo=(1.5, -.02, -.02), coat_cafe=(1.35, .06, 0), lampout2=(1.2, 0, -.02),
    sitting=(1.2, 0, -.02), cafe_shut=(1.5, .10, -.05, .20), mending=(1.15, -.03, .05), dripping=(1.15, .02, 0), crooked=(1.35, -.02, -.03, .06), workshop_empty=(1.25, .02, -.02), workshop_plane=(1.4, -.03, 0), theft=(1.1, 0, 0), disc=(1.6, .24, -.07, -.26), morning_after=(1.5, -.08, -.02),
    calling=(1.35, 0, -.02), milo_night=(1.5, -.08, -.02), studio_dark=(1.25, .02, 0, .14), web_works=(1.1, 0, 0), lampout6=(1.2, 0, -.02), rent=(1.1, 0, 0), tables_half=(1.25, -.14, -.02, .10), tables_full=(1.25, -.03, -.03), tables_street=(1.5, .17, -.07),
    greetings=(1.15, .02, -.03), stepover=(1.5, -.02, -.04), punch=(2.5, 0, -.045), abel_alone=(1.5, -.10, -.04), abel_greeted=(1.6, -.14, -.04), clockback=(1.1, .04, 0), twice=(1.4, .02, -.05), court_libra=(1.35, -.16, -.03), court_candor=(1.35, .16, -.03), lampout9=(1.2, 0, -.02),
    leash=(1.3, -.02, -.07, .02), otis_came=(1.35, .06, -.07), otis_away=(1.5, -.02, -.07), papers3=(1.1, 0, -.035), nohandle=(1.4, .02, -.03), dario_locked=(1.5, -.02, -.05), dario_free=(1.3, .06, -.05, .16), windy=(1.5, -.08, -.04), branch=(1.25, .04, .02), stump=(1.6, .08, -.07), tree_stands=(1.2, 0, 0),
    vans3=(1.3, .06, -.04), wrongdoor=(1.35, 0, 0), iron_dark=(1.5, .10, -.03), iron_lit=(1.4, -.04, -.05), avenuedark=(1.35, -.22, -.04), dangling=(1.3, 0, 0), nameless=(1.6, -.18, -.04, -.02), candor_shut=(1.45, -.12, -.03, .10), candor_open=(1.6, -.06, -.04, .20), stickers=(1.6, -.16, -.03, .24),
    queue=(1.15, 0, 0), searching=(1.5, -.08, -.05), return_silas=(1.12, .02, .01, .02, .06), ada_desk=(1.25, 0, 0), threechairs=(1.1, .04, 0), lamps_street=(1.5, -.16, -.01), lamps_iron=(1.5, -.10, -.05), lamps_you=(1.6, -.16, -.05), lamps_few=(1.15, 0, 0), lamps_own=(1.15, 0, 0), lamps_none=(1.2, -.08, -.03),
    flat_waits=(1.08, -.08, .06), flat_let=(1.3, 0, -.02), flat_nailed=(1.3, 0, 0), y_tables=(1.35, .04, -.06), y_talk=(1.4, .02, -.05), y_law=(1.45, -.06, -.04), y_names=(1.35, .02, -.02), y_gone=(1.2, 0, -.04), y_quarrel=(1.5, 0, -.04), y_tax=(1.45, .02, -.02), y_boycott=(1.35, 0, -.05), y_bell=(1.5, -.04, -.01),
    y_libra=(1.35, -.16, -.03), y_paid=(1.3, 0, -.01), y_same=(1.4, -.02, -.05), a_sought=(1.5, .06, -.06), a_house=(1.4, .02, -.06), a_broke=(1.5, .04, -.05), a_empty=(1.4, 0, -.07), a_divided=(1.3, 0, -.05), a_away=(1.5, 0, -.04), a_lamp=(1.1, 0, 0), a_open=(1.25, .04, -.01), u_ladder=(1.45, .04, -.05, .10))
# how much of the people's own light a shot gets: shapes against a window need none, the one in the long coat only an edge
GLOW = dict(n1_ada=.12, n1_hand=.35, n1_turn=.12, n1_dark=.6, n2_loop_a=.55, n2_loop_b=.55, n2_apron=.4, n2_book=.4, n2_cup=.4, n2_coin=.35, n2_sign=.25, a_lamp=.4, a_open=.4, y_tax=.6, searching=.3, ada_desk=.25, flat_waits=.3, workshop_plane=.5, y_talk=.55, y_quarrel=.6, greetings=.7, standoff=.8, studio_dark=.6, nohandle=.6, otis_came=.7, otis_away=.7, stump=.7, iron_dark=.6, punch=.45, court_libra=.4, court_candor=.4, y_libra=.4, iron_lit=.25, twocourts=.5, tables_full=.6, tables_half=.6, wrongdoor=.6, twice=.45, lampsrow=.6, theft=.45, windy=.5, calling=.5, lamps_none=.5, glimpse=0)
ALL = []
_init = people.Person.__init__
def _new(self, who, coat='coat', tone=.12, *a, **k):
    if not isinstance(tone, tuple): tone = min(max(tone, .14), .42)
    _init(self, who, coat, tone, *a, **k); self.soul = life.Soul(self, len(ALL)); ALL.append(self)
people.Person.__init__ = _new
def _sun(name, col, energy, angle):
    l = bpy.data.lights.new(name, 'SUN'); l.energy = energy; l.angle = angle; o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.light_linking.receiver_collection = col[0]; o.light_linking.blocker_collection = col[1]; return o
def light(name, gain):
    """Three suns that only people see. No wall can stand in their way."""
    for m in bpy.data.materials:   # armbands keep their colour whatever the exposure is
        if m.name.startswith('band'): next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = min(1, (.68 / gain) ** 2.2)
    k = GLOW.get(name, 1.) / gain; obs = {o for p in ALL if not hasattr(p, 'extra') for o in p.root.children_recursive if o.type == 'MESH'}
    if not obs or not k: return []
    rec, blo = bpy.data.collections.new('seen'), bpy.data.collections.new('none'); [rec.objects.link(o) for o in obs]; e = bpy.data.objects.new('nobody', bpy.data.meshes.new('nobody')); blo.objects.link(e)
    return [(_sun('edge-l', (rec, blo), 4.2 * k, .1), (-.95, .55, -.75)), (_sun('edge-r', (rec, blo), 2.6 * k, .1), (.95, .6, -.7)), (_sun('front', (rec, blo), .75 * k, .4), (.45, -.8, -.5))]
def hold(name, act, secs, cut=0):
    """The camera never moves: every dot of the picture would jump with it. A shot that was built with a long move becomes two still ones with a cut between them, a short move becomes one. Gives a function: second -> where the camera stands."""
    cam = bpy.context.scene.camera; c = CLOSE.get(name, (1, 0, 0))
    def at(u):
        act(u * secs); q = u * u * (3 - 2 * u); z, x, y = c[:3]; x += ((c[3] if len(c) > 3 else x) - x) * q; y += ((c[4] if len(c) > 4 else y) - y) * q
        return cam.location.copy(), cam.rotation_euler.copy(), cam.data.lens, z, x, y
    if isinstance(cut, tuple):   # more cuts than one
        e = (0, *cut, secs); P = [at((a + b) / 2 / secs) for a, b in zip(e, e[1:])]; return lambda t: P[sum(t >= c for c in cut)]
    if cut: x, y = at(cut / secs * .5), at((1 + cut / secs) / 2); return lambda t: x if t < cut else y   # the shot says itself where it is cut
    a, m, b = at(.22), at(.5), at(.78); f = lambda s: s[1].to_matrix() @ Vector((0, 0, -1)); w = lambda s: 36 / (s[2] * s[3])   # w: how wide the picture is a metre away
    turn = f(a).angle(f(b)) / w(m); shift = abs(a[4] - b[4]) * m[3] + abs(a[5] - b[5]) * m[3]; go = (a[0] - b[0]).length / 4 / w(m); size = max(w(a) / w(b), w(b) / w(a))
    far = turn + shift + go; two = far > .22 or size > 1.3
    return (lambda t: a if t < secs / 2 else b) if two else (lambda t: m)
def frame(stand, suns):
    """After the shot has moved: the camera back where it stands, and the suns where the camera sees them from."""
    cam = bpy.context.scene.camera; cam.location, cam.rotation_euler, lens, z, x, y = stand; cam.data.lens = lens * z; cam.data.shift_x = x * z; cam.data.shift_y = y * z; m = cam.rotation_euler.to_matrix()
    f = m @ Vector((0, 0, -1)); yaw = math.atan2(f.x, f.y); s, k = math.sin(-yaw), math.cos(-yaw)
    for o, d in suns:   # d: where the light travels, x to the right, y away from the camera; an edge comes from behind
        v = (d[0], -d[1], d[2]); o.rotation_euler = Vector((v[0] * k - v[1] * s, v[0] * s + v[1] * k, v[2])).to_track_quat('-Z', 'Y').to_euler()
