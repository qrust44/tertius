"""python cast.py [names…]   (python with bpy) : who is in every shot and who of them says which line -> cast.json. Has to run again when a shot or a line changes; develop.py needs it for the colours, heads.py for the bubbles."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit; from kit import bpy; import framing, shots, life, people
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cast.json')
HAND = dict(empty_chair={1: 3})   # line: person, where nobody in the picture has the right name
def cast(n):
    fn, secs, fps, opt = shots.SHOTS[n]; people.NOW[0] = None; s = kit.reset(4, .004); framing.ALL.clear(); act = fn(); framing.hold(n, act, secs, opt.get('cut', 0)); life.start(n, secs); say = []
    for i, w in enumerate(life.S['words']): act(w['at']); bpy.context.view_layer.update(); life.cast(framing.ALL, s.camera); say.append(HAND.get(n, {}).get(i, framing.ALL.index(w['man']) if w['man'] else None))
    return dict(who=[p.who if not hasattr(p, 'extra') else '-' for p in framing.ALL], say=say)
if __name__ == '__main__':
    a = sys.argv[1:]; out = a[a.index('--to') + 1] if '--to' in a else FILE; names = [x for i, x in enumerate(a) if x != '--to' and (not i or a[i - 1] != '--to')] or list(shots.SHOTS); d = json.load(open(out)) if os.path.exists(out) else {}
    for n in names: d[n] = cast(n)
    open(out, 'w').write('{\n' + ',\n'.join(f'{json.dumps(k)}: {json.dumps(d[k])}' for k in sorted(d)) + '\n}\n')
