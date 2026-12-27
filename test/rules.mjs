// Walks every reachable state of the case and every verdict in it. Run: npm test
import assert from 'node:assert/strict';
import cs from '../js/cases/parking.js';
import * as R from '../js/rules.js';

// Texts: both languages everywhere, marks in sync.
let texts = 0;
(function walk(o, path) {
  if (!o || typeof o !== 'object') return;
  if ('en' in o || 'cs' in o) {
    assert.ok(o.en?.trim() && o.cs?.trim(), `missing language at ${path}`); texts++;
    const m = (s) => [...s.matchAll(/\[\[(\w+)\|/g)].map((x) => x[1]).join(), v = (s) => [...s.matchAll(/\{\w+\}/g)].map((x) => x[0]).sort().join();
    assert.equal(m(o.en), m(o.cs), path); assert.equal(v(o.en), v(o.cs), path);
    return;
  }
  for (const k in o) walk(o[k], `${path}.${k}`);
})(cs, 'case');
for (const d of cs.documents) assert.deepEqual([...JSON.stringify(d.rows.map((r) => r.en)).matchAll(/\[\[(\w+)\|/g)].map((x) => x[1]), d.marks);
for (const q of cs.questions) assert.ok(!q.needs || cs.links.some((l) => l.id === q.needs));

const key = (s) => JSON.stringify({ ...s, found: [...s.found].sort(), asked: [...s.asked].sort(), talk: 0, seed: 0 });
const seen = new Set(), events = new Set(), finals = new Set(), byVerdict = new Map();
let ends = 0, defensible = new Set();
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const done = (s) => {
  ends++; assert.equal(s.phase, 'after'); assert.ok(R.valid(JSON.parse(JSON.stringify(s)), cs));
  assert.equal(R.actions(s, cs).length, 0);
  assert.ok(Number.isFinite(s.money) && s.money >= 0, 'money'); for (const t of Object.values(s.trust)) assert.ok(t >= 0 && t <= 100);
  for (const e of s.result.events) { assert.ok(cs.events[e], `no text for ${e}`); events.add(e); }
  assert.ok(s.result.final >= 0 && s.result.final <= cs.damages[0]);
};
const stack = [R.newGame(1, cs)];
while (stack.length) {
  const s = stack.pop(), k = key(s);
  if (seen.has(k)) continue; seen.add(k);
  if (s.phase === 'after') { done(s); continue; }
  if (s.phase === 'verdict') {
    let n = 0;
    for (const v of R.verdicts(s, cs)) {
      n++;
      const seed = SEEDS[(n + seen.size) % SEEDS.length], e = R.act({ ...s, seed }, { t: 'verdict', ...v }, cs); done(e);
      if (e.result.why.points === 3) { defensible.add(v.share); const id = JSON.stringify(v); if (!byVerdict.has(id)) byVerdict.set(id, new Set()); byVerdict.get(id).add(e.result.events.includes('ironhold-force')); }
      finals.add(e.result.final);
    }
    assert.ok(n >= 80); continue;
  }
  if (s.phase === 'arrival') for (const seed of SEEDS) done(R.act({ ...s, seed }, { t: 'decline' }, cs));
  const as = R.actions(s, cs); assert.ok(as.length, `stuck in ${k}`);
  for (const a of as) stack.push(R.act(s, a, cs));
}
for (const e in cs.events) assert.ok(events.has(e), `event never happens: ${e}`);
assert.ok(defensible.size >= 2, 'at least two well reasoned outcomes');
assert.ok([...byVerdict.values()].some((x) => x.size === 2), 'the same sound verdict can hold and can fail');
assert.throws(() => R.act(R.newGame(1, cs), { t: 'verdict', share: 80, damage: 18000, duty: 'pay', reason: 'share' }, cs));
console.log(`ok: ${texts} texts in both languages, ${seen.size} states, ${ends} endings, shares with full reasoning: ${[...defensible].sort((a, b) => b - a).join(', ')}`);
