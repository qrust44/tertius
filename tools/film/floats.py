"""python floats.py [--at N] [--leaps] [names…]   (python with bpy) : finds what hangs in the air. At N moments of every shot it looks which things touch each other, and prints those the camera sees that touch neither the ground, nor a wall, nor anything that stands on them. What somebody holds has to touch them. Some things are meant to fly (rain, papers in the wind, a jump); everything else is a mistake.
--leaps: instead of that it goes through the shot by tenths of a second and prints what appears, disappears or jumps in the middle of the picture without a cut."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import kit; from kit import bpy; import framing, shots, life, people
from mathutils.bvhtree import BVHTree; from bpy_extras.object_utils import world_to_camera_view as see
NEAR = .035
def world(o, deps):
    e = o.evaluated_get(deps); me = e.to_mesh()
    if me is None or not len(me.vertices): return None
    v = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', v); m = np.array(e.matrix_world); v = v.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3]; f = [tuple(p.vertices) for p in me.polygons]; e.to_mesh_clear(); return v, f
def scan(n, moments):
    fn, secs, fps, opt = shots.SHOTS[n]; people.NOW[0] = None; s = kit.reset(4, .004); framing.ALL.clear(); act = fn(); stand = framing.hold(n, act, secs, opt.get('cut', 0)); life.start(n, secs); found = {}
    for k in range(moments):
        t = secs * (k + .5) / moments; act(t); [q(t) for q in kit.TICKS]; framing.frame(stand(t), []); bpy.context.view_layer.update(); deps = bpy.context.evaluated_depsgraph_get(); owner = {}
        for i, p in enumerate(framing.ALL):
            for o in p.root.children_recursive: owner[o.name] = i
        L = []
        for o in bpy.data.objects:
            if o.type not in ('MESH', 'CURVE', 'FONT') or o.hide_render or 'mul' in o: continue
            g = world(o, deps)
            if g is None: continue
            v, f = g; body = o.name in owner and any(o == x[1] for x in framing.ALL[owner[o.name]].obs) if o.name in owner and hasattr(framing.ALL[owner[o.name]], 'obs') else False; L.append(dict(o=o, v=v, f=f, a=v.min(0), b=v.max(0), body=body, own=owner.get(o.name), tree=None))
        N = len(L); up = list(range(N)); A = np.array([x['a'] for x in L]) - NEAR; B = np.array([x['b'] for x in L]) + NEAR
        def root(i):
            while up[i] != i: up[i] = up[up[i]]; i = up[i]
            return i
        def tree(x):
            if x['tree'] is None: x['tree'] = BVHTree.FromPolygons(x['v'].tolist(), x['f'] or [(0, 0, 0)])
            return x['tree']
        def touch(x, y):
            if x['f'] and y['f'] and tree(x).overlap(tree(y)): return True
            for p, q in ((x, y), (y, x)):
                if not q['f']: continue
                v = p['v']; v = v[((v > q['a'] - NEAR) & (v < q['b'] + NEAR)).all(1)]
                if len(v) > 400: v = v[::len(v) // 400]
                for c in v.tolist():
                    if tree(q).find_nearest(c, NEAR)[0] is not None: return True
                if len(v) and (p['a'] > q['a']).all() and (p['b'] < q['b']).all(): return True   # inside it
            return False
        first = {}
        for i, x in enumerate(L):   # a person is one thing; what they hold isn't a part of them
            if x['body']:
                if x['own'] in first: up[root(i)] = root(first[x['own']])
                else: first[x['own']] = i
        size = (B - A).max(1); big = [i for i in range(N) if size[i] > 4.5]
        for i in big: up[root(i)] = root(big[0])
        for i in range(N):
            near = np.where(((A[i + 1:] <= B[i]) & (B[i + 1:] >= A[i])).all(1))[0] + i + 1
            for j in near:
                if root(i) != root(int(j)) and touch(L[i], L[int(j)]): up[root(i)] = root(int(j))
        home = root(big[0]) if big else -1; groups = {}
        for i in range(N):
            if root(i) != home: groups.setdefault(root(i), []).append(i)
        rest = [L[i] for i in range(N) if root(i) == home and L[i]['f']]
        for g in groups.values():
            a, b = (np.array([L[i][q] for i in g]) for q in 'ab'); a, b = a.min(0), b.max(0); c = see(s, s.camera, kit.Vector(((a + b) / 2).tolist()))
            if not (-.05 < c.x < 1.05 and -.05 < c.y < 1.05 and 0 < c.z < 18): continue
            px = float((b - a).max()) * s.camera.data.lens / 36 * 480 / c.z
            if px < 2.5 or a[2] < .03: continue
            gap = 9.
            for y in rest:
                if (y['a'] - gap > b).any() or (y['b'] + gap < a).any(): continue
                for i in g:
                    for c_ in L[i]['v'][::max(1, len(L[i]['v']) // 60)].tolist(): h = tree(y).find_nearest(c_, gap); gap = min(gap, h[3]) if h[0] is not None else gap
                    if L[i]['f'] and y['v'].shape[0] < 3000:
                        for c_ in y['v'][::max(1, len(y['v']) // 60)].tolist(): h = tree(L[i]).find_nearest(c_, gap); gap = min(gap, h[3]) if h[0] is not None else gap
            wide = gap * s.camera.data.lens / 36 * 480 / c.z
            if wide < 1.5: continue
            who = next((framing.ALL[L[i]['own']].who for i in g if L[i]['own'] is not None), ''); key = (who, L[g[0]]['o'].name.split('.')[0], tuple(np.round((b - a), 2)))
            found.setdefault(key, []).append(f'gap {gap*100:.0f}cm {wide:.1f}px {t:.1f}s ({(a[0]+b[0])/2:.2f} {(a[1]+b[1])/2:.2f} {a[2]:.2f}) {px:.0f}px at {c.x*480:.0f},{200-c.y*200:.0f}')
    for (who, name, dim), at in sorted(found.items(), key=lambda x: -max(x[0][2])): print(f'{n:14} {who or "-":8} {name:8} {"x".join(map(str, dim)):18} {len(at)}x {at[0]}', flush=True)
    if not found: print(f'{n:14} ok', flush=True)
def leaps(n):
    fn, secs, fps, opt = shots.SHOTS[n]; people.NOW[0] = None; s = kit.reset(4, .004); framing.ALL.clear(); act = fn(); stand = framing.hold(n, act, secs, opt.get('cut', 0)); life.start(n, secs); own = {o.name: p.who for p in framing.ALL for o in (p.root, *p.root.children_recursive)}; old = None; out = {}
    for k in range(int(secs * 10)):
        t = k / 10; life.S['t'] = t; people.NOW[0] = t; act(t); [q(t) for q in kit.TICKS]; framing.frame(stand(t), []); bpy.context.view_layer.update(); cam = s.camera; m = np.array(cam.matrix_world); now = {}
        for o in bpy.data.objects:
            if o.type not in ('MESH', 'CURVE'): continue
            b = [o.matrix_world @ kit.Vector(x) for x in o.bound_box]; c = sum(b, kit.Vector()) / 8; v = see(s, cam, c); now[o.name] = np.array(c), not o.hide_render, 0 < v.x < 1 and 0 < v.y < 1 and 0 < v.z < 22, (b[6] - b[0]).length / max(.1, v.z) * cam.data.lens / 36 * 480
        if old and np.abs(old[1] - m).max() < .05:
            for q, (c, on, inn, px) in now.items():
                if q not in old[0] or px < 4: continue
                c0, on0, in0, _ = old[0][q]; far = np.linalg.norm(c - c0); what = 'appears' if on > on0 else 'is gone' if on < on0 else 'jumps' if on and far > .55 else ''
                if what and (inn or in0): out.setdefault((what, own.get(q, q.split('.')[0])), []).append((t, px, far))
        old = now, m
    for (what, who), a in sorted(out.items(), key=lambda x: x[1]): print(f'{n:14} {what:8} {who:10} {len(a)}x from {a[0][0]:.1f}s, {max(x[1] for x in a):.0f}px' + (f', {max(x[2] for x in a):.1f} m' if what == 'jumps' else ''), flush=True)
    if not out: print(f'{n:14} ok', flush=True)
if __name__ == '__main__':
    a = sys.argv[1:]; m = int(a[a.index('--at') + 1]) if '--at' in a else 3; names = [x for i, x in enumerate(a) if x not in ('--at', '--leaps') and (not i or a[i - 1] != '--at')] or list(shots.SHOTS)
    for n in names: leaps(n) if '--leaps' in a else scan(n, m)
