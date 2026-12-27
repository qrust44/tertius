// Walks every reachable state of every case and every verdict in it, then plays thousands of whole games. Run: npm test
import assert from 'node:assert/strict';
import cases from '../js/cases/index.js';
import * as story from '../js/story.js';
import people from '../js/people.js';
import * as R from '../js/rules.js';

// Texts: both languages everywhere, marks and blanks in sync.
let texts = 0;
const pair = (o, path) => { assert.ok(o.en?.trim() && o.cs?.trim(), `missing language at ${path}`); texts++; const m = (s) => [...s.matchAll(/\[\[(\w+)\|/g)].map((x) => x[1]).join(), v = (s) => [...s.matchAll(/\{\w+\}/g)].map((x) => x[0]).sort().join(); assert.equal(m(o.en), m(o.cs), path); assert.equal(v(o.en), v(o.cs), path); };
const walk = (o, path) => { if (!o || typeof o !== 'object') return; if ('en' in o || 'cs' in o) return pair(o, path); for (const k in o) walk(o[k], `${path}.${k}`); };
cases.forEach((c) => walk(c, c.id)); walk(story, 'story'); walk(people, 'people');

const ONLY = process.argv[2], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const total = { states: 0, ends: 0 };
const CONTEXT = { television: [{ coatDario: true }, { coatMilo: true }, { coatCafe: true }], nose: [{}, { rufusBroke: true }], courts: [{ darioListed: true }, {}] };
for (const [n, cs] of cases.entries()) {
  if (ONLY && ONLY !== cs.id) continue;
  const all = new Set(cs.documents.flatMap((d) => d.rows.flatMap((r) => [...r.en.matchAll(/\[\[(\w+)\|/g)].map((m) => m[1]))));
  for (const l of cs.links) { assert.ok(all.has(l.a) && all.has(l.b), `${cs.id}: link ${l.id} has no place`); assert.ok(l.against === null || cs.wants[l.against], l.id); }
  for (const m of all) assert.ok(cs.links.some((l) => l.a === m || l.b === m), `${cs.id}: place ${m} leads nowhere`);
  const ids = new Set([...cs.questions, ...cs.links, ...cs.documents].map((x) => x.id)), used = [...cs.reasons.flatMap((r) => r.proof), ...cs.questions.flatMap((q) => q.needs || [])];
  for (const p of used) assert.ok(ids.has(p), `${cs.id}: unknown ${p}`);
  for (const d of cs.documents) assert.ok(!d.by || cs.wants[d.by], `${cs.id}: ${d.id}`);
  assert.ok(cs.echo === undefined || cases.findIndex((c) => c.id === cs.echo) < n);
  const events = new Set(), sound = new Map(), seen = new Set(), LETTERS = { ...story.COMMON, ...cs.events };
  const done = (s) => {
    total.ends++; assert.equal(s.phase, 'after'); assert.ok(R.valid(JSON.parse(JSON.stringify(s)), cases)); assert.ok(Number.isFinite(s.money)); for (const t of Object.values(s.trust)) assert.ok(t >= 0 && t <= 100);
    assert.ok(s.result.events.length); for (const e of s.result.events) { assert.ok(LETTERS[e], `${cs.id}: no text for ${e}`); events.add(e); for (const [, v] of LETTERS[e].text.en.matchAll(/\{(\w+)\}/g)) assert.ok(v in s.result.vars, `${cs.id}: ${e} needs {${v}}`); }
  };
  const stack = (CONTEXT[cs.id] || [{}]).map((flags) => ({ ...R.newGame(1), n, money: 5000, flags }));
  while (stack.length) {
    const s = stack.pop(), k = JSON.stringify([s.phase, [...s.found].sort(), [...s.asked].sort(), [...s.bought].sort(), s.offer, s.flags, s.money]); if (seen.has(k)) continue; seen.add(k);
    if (s.phase === 'verdict') {
      let i = seen.size % 7; for (const v of R.verdicts(s, cs)) { i++; if (seen.size > 400 && i % 7) continue;   // later states: a seventh of the verdicts, always a different one
        const seed = SEEDS[(i + seen.size) % 12], trust = i % 2 ? s.trust : { sureguard: 60, ironhold: 35, pennywatch: 40, people: 70 }, e = R.act({ ...s, seed, trust }, { t: 'verdict', ...v }, cases); done(e);
        if (e.result.why.points === 3) { const id = JSON.stringify(v); (sound.get(id) || sound.set(id, new Set()).get(id)).add(e.result.events.join()); } } continue; }
    if (s.phase === 'arrival') for (const seed of SEEDS) done(R.act({ ...s, seed }, { t: 'decline' }, cases));
    const as = R.actions(s, cases); assert.ok(as.length, `stuck in ${k}`); for (const a of as) if (a.t !== 'decline') stack.push(R.act(s, a, cases));
  }
  for (const e in cs.events) assert.ok(events.has(e), `${cs.id}: event never happens: ${e}`);
  assert.ok(new Set([...sound.keys()].map((x) => JSON.parse(x)[cs.parts[0].id])).size >= 2, `${cs.id}: at least two well reasoned outcomes`);
  assert.ok([...sound.values()].some((x) => x.size > 1), `${cs.id}: the same sound verdict can turn out differently`);
  total.states += seen.size;
}
// Whole games: random players, every one of them gets to an ending, and every ending can be reached.
const ends = {}, commons = new Set(), fates = new Set(); let turned = 0, broke = 0;
if (!ONLY) for (let g = 0; g < 6000; g++) {
  let s = R.newGame(g * 7919), r = 0; const rnd = (n) => Math.floor(R.roll(g, `p${r++}`) * n), style = g % 6;
  for (let step = 0; s.phase !== 'end'; step++) {
    assert.ok(step < 400, 'endless'); const cs = cases[s.n]; let a;
    if (s.phase === 'verdict') { const vs = [...R.verdicts(s, cs)], pick = () => vs[rnd(vs.length)]; let best = pick(); if (style < 4) for (let i = 0; i < 30; i++) { const v = pick(); if (R.reasoning({ ...s, verdict: v }, cs).points > R.reasoning({ ...s, verdict: best }, cs).points) best = v; } a = { t: 'verdict', ...best }; }
    else { let as = R.actions(s, cases); if (!(style === 5 && s.phase === 'arrival' && rnd(2))) as = as.filter((x) => x.t !== 'decline'); if (style === 3) as = as.filter((x) => x.t !== 'offer' || x.o === 'later'); if (style === 2) as = as.filter((x) => x.t !== 'offer' || x.o === 'tell'); const links = as.filter((x) => ['link', 'look', 'ask'].includes(x.t)); a = style < 4 && links.length && rnd(4) ? links[rnd(links.length)] : as[rnd(as.length)]; }
    s = R.act(s, a, cases); assert.ok(R.valid(JSON.parse(JSON.stringify(s)), cases)); if (s.phase === 'explain') turned++; if (s.result) s.result.events.forEach((e) => story.COMMON[e] && commons.add(e));
  }
  assert.equal(s.log.length, cases.length); const e = R.ending(s); ends[e] = (ends[e] || 0) + 1; if (s.money < 0) broke++;
  for (const group of story.FATES) { const l = group.find(([f]) => R.on(s, { when: f })); if (l) fates.add(l[0]); }
}
if (!ONLY) { for (const e in story.ENDINGS) assert.ok(ends[e] > 20, `ending ${e} is out of reach: ${JSON.stringify(ends)}`); for (const e in story.COMMON) assert.ok(commons.has(e), `${e} never happens`); for (const f of story.FATES.flat()) assert.ok(fates.has(f[0]), `fate ${f[0]} never happens`); assert.ok(turned > 1000); }
assert.throws(() => R.act(R.newGame(1), { t: 'verdict', coat: 'milo', loss: 'none', reason: 'proof' }, cases));
console.log(`ok: ${texts} texts in both languages, ${cases.length} cases, ${total.states} states, ${total.ends} verdicts, endings ${JSON.stringify(ends)}, in debt ${broke}`);
