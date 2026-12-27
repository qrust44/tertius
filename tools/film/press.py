"""python press.py [names…]   (python with bpy)
The photographs of the evening paper: whole people standing where it happened, facing the camera or in profile, no expression. Written to img/press/ in the greys of the print."""
import sys, os, math, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import kit, shots
from days1 import *; from days1 import third
from days2 import *
from sets import *
from PIL import Image, ImageFilter
_look = look
W, H = 312, 130   # the dots of the print, big enough to be seen
AIM = {}; PEOPLE = []
def look(cam, at, lens): AIM.update(cam=cam, at=at); _look(cam, (at[0], at[1], at[2] - .24), lens - 2)
def close(s):
    """Whoever is in the picture fills it from hat to shoes, with the place still around them."""
    if not PEOPLE: return
    c = s.camera; xs = np.array(PEOPLE); m = xs.mean(0); d = math.hypot(m[0] - AIM['cam'][0], m[1] - AIM['cam'][1]); h = max(2.2, (np.ptp(xs[:, 0]) + 1.5) / 2.39); lens = 36 * d / (h * 2.39)
    if lens > c.data.lens: side = np.sign(AIM['at'][0] - m[0]) or 1; _look(AIM['cam'], (m[0] + side * h * .28 * (len(xs) < 3), m[1], .90 + kit.people.floor(*m)), lens)
P = {}
def photo(f): P[f.__name__] = f; return f
WEAR = {'dario': ('jacket', .14, 1), 'milo': ('jacket', .34, 1), 'theo': ('jacket', .16, 1), 'iris': ('shirt', .30, .86), 'rufus': ('apron', .34, 1.1), 'nora': ('dress', .14, .86), 'abel': ('jacket', .34, 1), 'otis': ('jacket', .24, 1), 'magnus': ('jacket', .07, 1.05), 'vera': ('dress', .14, .86), 'silas': ('long', .12, 1), 'ada': ('dress', .55, .8), 'guard': ('jacket', .04, 1), 'man': ('jacket', .20, 1), 'woman': ('coat', .36, .86)}
STAND = {   # how each of them stands: weight on one leg, hands where people have them
    'hang': dict(lh=(-.25, .07, .84), rh=(.25, .04, .84)),
    'pocket': dict(lh=(-.205, .085, .93), rh=(.25, .05, .84), le=(-.9, -.6, -.2)),
    'pockets': dict(lh=(-.205, .085, .93), rh=(.205, .085, .93), le=(-.9, -.6, -.2), re=(.9, -.6, -.2)),
    'front': dict(lh=(-.03, .20, .93), rh=(.05, .22, .95), le=(-.9, -.4, -.2), re=(.9, -.4, -.2)),
    'hip': dict(lh=(-.25, .06, .84), rh=(.20, .10, 1.06), re=(1, -.35, 0)),
    'cross': dict(lh=(.10, .20, 1.13), rh=(-.10, .23, 1.10), le=(-1, -.1, -.7), re=(1, -.1, -.7)),
    'cup': dict(lh=(-.205, .085, .93), rh=(.12, .30, 1.13), le=(-.9, -.6, -.2), re=(.8, -.3, -.8)),
    'neck': dict(lh=(-.21, .08, .93), rh=(.10, .02, 1.50), le=(-.9, -.6, -.2), re=(1, .1, -.3)),
    'carry': dict(lh=(-.22, .30, 1.04), rh=(.22, .30, 1.04)),
    'back': dict(lh=(-.06, -.17, .95), rh=(.06, -.18, .97), le=(-1, -.5, 0), re=(1, -.5, 0))}
HOW = {'dario': 'pocket', 'milo': 'pockets', 'theo': 'front', 'iris': 'front', 'rufus': 'hip', 'nora': 'hang', 'abel': 'pocket', 'otis': 'pockets', 'magnus': 'back', 'vera': 'front', 'silas': 'pocket', 'ada': 'front', 'guard': 'back', 'man': 'hang', 'woman': 'front'}
def who(n, x, y, yaw=pi, look=0, how=None, back=False, w=1., **k):
    """Somebody caught in the middle of something. yaw pi looks into the camera, plus or minus half of it is a profile. w: how much of the weight is on one leg; back: only passes behind."""
    c, tone, wide = WEAR[n]; m = 1 if sum(map(ord, n)) % 2 else -1; p = P_(n, c, tone, mood='calm', wide=wide, size=.92 if n == 'ada' else 1.)
    f, g = (-.13, .13), (.02, -.03); lf, rf = ((-.09, -.03, .07), (.17, .13, .07)) if m > 0 else ((-.17, .13, .07), (.09, -.03, .07))
    q = dict(STAND[how or HOW[n]], side=-.045 * m * w, bend=.040 * m * w, twist=.11 * m, tilt=.05 * m, lf=lf, rf=rf); q.update(k); PEOPLE.append((x, y)) if not back else None; p.at = (x, y, yaw + .16 * m, look - .10 * m, q); p.pose(x, y, yaw + .16 * m, look=look - .10 * m, **q); return p
def gives(p, thing, hand='r', off=(0, 0, 0), rot=(0, 0, 0)):
    x, y, yaw, look, q = p.at; p.hold(thing, hand, off, rot); p.pose(x, y, yaw, look=look, **q); return p
def passer(n, x, y, d=1, ph=.3): c, tone, wide = WEAR[n]; p = P_(n, c, tone, mood='calm', wide=wide); p.walk(x, y, d * pi / 2, ph); return p
def coffee(): return group([put(cup(), 0, .05, -.03)])
def folder(c=.6): return group([box(0, .02, -.17, .03, .24, .32, c)])
def flash(x=.6, y=-1.6, z=2.2, w=70): lamp(x, y, z, w, .3)
def in_cafe(*a, coat=False, tvset=True, broken=False):
    cafe(tvset=tvset, broken=broken); flash(); look((-.3, -2.0, 1.45), (-.2, 3.0, 1.25), 27)
    if coat: rack(1.0, 3.5); hung_coat(1.0, 3.36)
    for n, x, yaw in a: who(n, x, 2.3, yaw)
@photo
def cafe_dario(): in_cafe(coat=True); who('dario', .25, 2.75, pi + .5, how='pocket', rh=(.34, .16, 1.06), look=.3)
@photo
def cafe_milo(): in_cafe(coat=True); gives(who('milo', -.55, 2.3, pi - .3, how='cup'), coffee())
@photo
def cafe_rack(): in_cafe(coat=True)
@photo
def cafe_iris(): in_cafe(); gives(who('iris', 1.55, 1.75, pi + .5, how='cup', lh=(-.36, .10, 1.04), le=(-1, -.3, 0)), coffee()); passer('man', -1.6, 6.9)
@photo
def cafe_bracket(): in_cafe(tvset=False); who('iris', -2.2, 2.0, pi / 2 + .5, how='hip', nod=-.30)
@photo
def cafe_chair():
    cafe(tvset=False); flash(); chair(-.3, 1.7, pi + .3); rod((-1.2, 2.9, .74), (-1.2, 2.9, .84), .05, .9); look((.3, -1.6, 1.4), (-.3, 2.4, .95), 30)
@photo
def cafe_window():
    in_cafe(broken=True); who('iris', .55, 3.0, pi / 2 - .5 + pi, how='cross', look=.2); m = mat(.42, .8); [box(-.85, 4.5, .55 + i * .37, 3.6, .04, .34, m) for i in range(5)]
def street(*a, cam=((0, -6.4, 1.6), (0, 1.5, 1.55)), lens=28, **k):
    third_street(lit=(0, 1, 2), amb=.02, **k); lamp(1, -6, 4.5, 420, .8); look(*cam, lens)
    for n, x, yaw in a: who(n, x, 1.55, yaw)
@photo
def street_guards(): street(); who('guard', -1.7, 2.5, pi - .3, how='front'); who('guard', 1.25, 1.5, pi + .6, how='hang', look=-.4)
@photo
def street_dario(): street(); who('dario', -1.55, 2.62, pi - .25, how='pockets', lean=-.10, side=0, bend=0, w=0, rf=(.10, .22, .07), lf=(-.10, .10, .07), look=.35)
@photo
def street_plain(): street(); passer('man', 2.6, 1.6, -1); passer('woman', -2.7, 1.9, 1, .8)
@photo
def street_people(): street(); who('nora', -2.7, 1.7, pi / 2 + .5, how='front'); who('abel', -1.6, 1.6, -pi / 2 - .4, how='pocket'); gives(who('iris', .55, 1.8, pi - .5, how='cup'), coffee()); who('rufus', 1.55, 1.5, pi + .5, how='cross'); who('theo', 2.75, 2.0, -pi / 2 - .3, how='pockets')
@photo
def street_shut(): street(cafe=False, cam=((-2.4, -5.4, 1.6), (-2.6, 1.5, 1.5))); who('man', -3.5, 2.2, .5, how='hip', look=-.3); who('woman', -2.3, 1.7, -pi / 2 - .4, how='front')
@photo
def lot_cars(): lot(); lamp(0, -6, 5, 700, .8); car(-2.3, 1.2, 0, .55, False); car(2.3, 1.1, pi + .06, .10, False); look((0, -6.6, 1.6), (0, 1.5, 1.0), 28)
@photo
def lot_theo(): lot(); lamp(0, -6, 5, 700, .8); car(2.6, 2.2, pi + .06, .12, False); who('theo', .35, 1.0, pi / 2 + .75, how='pocket', rh=(.10, .42, 1.02), lean=.12, nod=.25); look((0, -5.2, 1.5), (.3, 1.5, 1.05), 30)
def kitch():
    room(6.4, 4, 2.8, .34, .14, holes=[(1.9, 2.8, 1.0, 2.2)]); frame(1.9, 2.8, 1.0, 2.2, 4.); lamp(3, 6, 3.4, 300, .2); m = mat(.52, .4); box(-.7, 3.7, 0, 4.6, .6, .9, mat(.10, .5)); box(-.7, 3.62, .9, 4.7, .74, .05, .75); box(-.7, 3.85, 1.55, 4.6, .3, .8, mat(.05, .6)); r = random.Random(3)
    for i in range(7):
        for z, y, k in ((1.57, 3.68, .12), (.08, 3.37, .62)): g = group([box(.31, -.012, 0, .60, .025, .76, m), ball(.52, -.05, k, .02, .1)], -2.95 + i * .65, y, z); g.rotation_euler = (0, r.uniform(-.03, .03), -r.choice((.05, .15, .3, .7, 1.0)))
    bulb(-.6, 1.9, 2.4, 90, .6); flash(w=26); look((.2, -1.6, 1.55), (-.5, 3.5, 1.3), 26)
@photo
def kitchen_doors(): kitch()
@photo
def kitchen_rufus(): kitch(); who('rufus', -.55, 2.75, .55 + pi, how='hip', lh=(-.34, -.16, 1.05), le=(-1, -.8, 0))
@photo
def workshop_rufus(): workshop(light=130); flash(w=18); who('rufus', -.55, 3.25, pi - .1, lean=.16, lh=(-.30, .36, .93), rh=(.26, .34, .93), look=.15); look((.3, -1.5, 1.5), (-.2, 3, 1.15), 27)
@photo
def workshop_gone(): workshop(True, 60); flash(1.2, -1.2, 2.3, 170); who('rufus', -1.4, 2.6, pi - .4, how='pockets', nod=.12); look((-.3, -1.7, 1.5), (0, 3, 1.15), 27)
@photo
def workshop_glass():
    workshop(True, 60); flash(); who('rufus', -1.2, 2.3, pi / 2 + .4, how='hip', nod=.40); r = random.Random(5); [quad([(x := r.uniform(-1.6, 2.2), y := r.uniform(.9, 3.6), .01), (x + r.uniform(.08, .26), y + .03, .012), (x + .05, y + r.uniform(.08, .26), .01)], mat(.95, .05)) for _ in range(70)]; look((.4, -1.6, 1.5), (.2, 3, .95), 27)
@photo
def studio_milo(): studio(); flash(); gives(who('milo', -.35, 2.35, pi - .3, how='cup', lean=-.06), coffee()); look((.2, -1.9, 1.5), (0, 2.6, 1.15), 27)
@photo
def tables_twenty(): ballroom(20); flash(w=130); look((.6, -1.4, 2.2), (.2, 5, 1.0), 24)
@photo
def tables_fifty(): ballroom(50); flash(w=130); gives(who('nora', -.35, 1.75, pi + .45, how='hang', lh=(-.12, .24, 1.08), rh=(.36, .10, .84)), folder(.75), 'l', (0, .02, .10), (0, 0, 1.3)); look((.6, -1.8, 2.0), (.1, 5, .95), 25)
@photo
def tables_rufus(): ballroom(20); flash(w=130); who('rufus', -.5, 1.5, pi - .5, how='cross', look=-.2); look((.6, -1.8, 1.8), (.1, 5, 1.05), 25)
def at_market(*a):
    market(); lamp(.5, -4, 4, 320, .6); look((-.6, -4.2, 1.5), (-.6, 2.2, 1.35), 29)
    for n, x, yaw in a: who(n, x, .9, yaw)
@photo
def market_abel(): at_market(); who('abel', -.75, 2.05, pi + .35, how='pocket', rh=(.36, .10, .90), look=.2); passer('woman', 2.1, 1.7, -1)
@photo
def market_rufus(): at_market(); c = crate(); gives(who('rufus', -.9, 1.0, pi - .45, how='carry', lean=-.09, look=.2), c, 'm', (0, .16, -.10)); who('otis', 1.3, 2.05, pi, how='cross', back=True)
@photo
def market_otis(): at_market(); who('otis', -.95, 1.5, pi / 2 + .55, how='pockets'); who('abel', .15, 1.6, -pi / 2 - .5, how='hip', look=.1); passer('nora', 2.6, 1.9, 1)
@photo
def market_plain(): at_market(); passer('woman', -2.6, 1.6, 1); passer('man', 1.0, 1.3, -1, .9)
def river(*a):
    riverbank(); lamp(0, -5, 4, 420, .6); look((-.4, -4.4, 1.45), (-.2, 3, 1.3), 30)
    for n, x, yaw in a: who(n, x, 1.6, yaw)
@photo
def river_otis(): river(); who('otis', -.45, 3.55, pi + .35, how='hang', lh=(-.36, -.14, 1.0), le=(-1, -.8, 0), rh=(.205, .085, .93), re=(.9, -.6, -.2), lean=-.05, look=.35)
@photo
def river_plain(): river()
@photo
def court_doors(): court('LIBRA', 'CANDOR')(4.0); lamp(0, -6, 4, 300, .6)
@photo
def cell_door(): cell(60); flash(); look((1.05, -1.5, 1.5), (-.2, 2.6, 1.05), 25)
@photo
def cell_dario(): cell(60); flash(); p = P_('dario', 'jacket', .14, mood='calm'); p.sit(-.92, 1.75, pi / 2 + .55, .50, lean=.30, nod=-.05, look=-.25, lh=(-.10, .46, .60), rh=(.12, .44, .62)); PEOPLE.append((-.55, 1.75)); look((1.05, -1.5, 1.5), (-.1, 2.6, 1.05), 25)
def garden(n=None, cut=False):
    yard(cut); lamp(.4, -3, 4.6, 420, .5); look((.5, -3.6, 1.5), (-.2, 5, 1.55), 27)
    if n: who(n, .15, 3.75, pi + .35, how='hang', rh=(.42, .02, 1.28), re=(.8, -.2, -.6), look=.2)
@photo
def yard_iris(): garden('iris')
@photo
def yard_tree(): garden()
@photo
def yard_stump(): garden(cut=True)
@photo
def flat_theo():
    s = stairs(70, light=40, opened=1.2); flash(.3, -3, 2, 90); who('theo', .28, .0, pi + .3, how='pocket', rh=(.34, .06, 1.10), look=.1); look((.35, -3.2, 1.45), (0, 1.6, 1.35), 27)
def iron(*a):
    ironhold(True); lamp(0, -6, 4, 300, .6); look((.4, -5.0, 1.5), (.2, 3, 1.75), 27)
    for n, x, yaw in a: who(n, x, 1.3, yaw)
@photo
def iron_magnus(): iron(); gives(who('magnus', -.2, 1.3, pi + .35, how='pocket', rh=(.20, .16, 1.0)), folder(.55), 'r'); who('guard', 1.7, 2.45, pi, how='back', back=True); passer('woman', -2.9, 1.9, 1)
@photo
def iron_plain(): iron(); who('guard', 1.5, 2.3, pi - .3, how='back', back=True); passer('man', -1.6, 1.7, 1)
@photo
def vault_vera(): vault(); flash(); gives(who('vera', -.35, 3.0, pi + .5, how='hang', lh=(-.08, .22, 1.08), rh=(.24, .10, 1.0)), folder(.6), 'l', (0, 0, .10), (0, 0, 1.4)); look((.7, -1.7, 1.5), (0, 4, 1.35), 28)
@photo
def vault_queue(): vault(); flash(); who('vera', 1.0, 2.6, -pi / 2); [who(n, x, 2.5, pi / 2) for n, x in (('man', -.2), ('woman', -1.0), ('theo', -1.8))]; look((.3, -1.9, 1.5), (-.3, 4, 1.3), 26)
@photo
def office_chairs(): office(); flash(w=36); [chair(x, 1.0, 0) for x in (-1.1, 0, 1.1)]; look((.2, -2.8, 1.6), (0, 2, 1.1), 26)
@photo
def office_silas(): office(); flash(w=26); who('silas', -.75, .72, pi + .4, how='pocket', lh=(-.32, -.12, .88), le=(-1, -.7, 0), lean=-.05, rh=(.205, .085, .93), re=(.9, -.6, -.2), look=.2); look((.2, -2.4, 1.5), (-.1, 2, 1.15), 27)
@photo
def stairs_ada(): s = stairs(70, light=40); flash(.3, -3, 2, 90); who('ada', .30, .02, pi + .30, how='front', lh=(-.21, .07, .84), rh=(.36, .12, 1.04), re=(1, -.6, -.2), look=.1); look((.35, -3.6, 1.35), (0, 1.6, 1.02), 20)
@photo
def lamps_row(): avenue(14, glow=.3); look((-6, -3.3, 1.6), (14, -3.3, 2.3), 32)

def face(s, a):
    """The exposure at which nobody's face burns out."""
    from bpy_extras.object_utils import world_to_camera_view as see; from mathutils import Vector; g = 9
    for x, y in PEOPLE:
        q = see(s, s.camera, Vector((x, y, 1.62))); X, Y = int(q.x * a.shape[1]), int((1 - q.y) * a.shape[0]); r = max(3, int(.10 / 2.05 * a.shape[0])); b = a[max(0, Y - r):Y + r, max(0, X - r):X + r].max(-1)
        if b.size: g = min(g, .60 / max(1e-3, np.percentile(b, 88)))
    return float(g)

def tone(a):
    """The greys of the print: nothing quite black, nothing quite white, and the dots of a coarse screen."""
    im = Image.fromarray(a).convert('L').resize((W, 131), Image.BOX).crop((0, 0, W, H)); v = np.asarray(im, float) / 255; f = np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)), float) / 255; v = np.clip(v + .38 * (v - f), 0, 1); v = .10 + .90 * np.clip(v, 0, 1) ** .85
    b = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - .47; b = np.tile(b, (33, 78))[:H]; C = np.array([(20, 20, 22), (66, 62, 58), (112, 106, 98), (158, 150, 138), (198, 189, 172), (226, 217, 198)]); n = len(C) - 1; k = np.clip(np.round(v * n + b * .42), 0, n).astype(int)
    return Image.fromarray(C[k].astype('uint8')).quantize(8)
if __name__ == '__main__':
    os.makedirs('img/press', exist_ok=True); bpy = kit.bpy; tmp = f'/tmp/press-{os.getpid()}.png'; exec(open(os.path.join(os.path.dirname(__file__), 'shoot.py')).read().split('def main')[0].split('import shots; ')[1].split('\n', 1)[1])
    for n in sys.argv[1:] or P:
        try:
            s = kit.reset(24, .03); PEOPLE.clear(); P[n](); close(s); kit.bpy.context.view_layer.update(); s.render.filepath = tmp; s.cycles.samples = 24; bpy.ops.render.render(write_still=True); a = np.asarray(Image.open(tmp).convert('RGB'), float) / 255; g = float(np.clip(.55 / max(1e-3, np.percentile(a.max(-1), 86)), .5, 4)); g = min(g, face(s, a)); tone(grade(a, g)).save(f'img/press/{n}.png', optimize=True); print(n, round(g, 2), flush=True)
        except Exception: import traceback; traceback.print_exc()
