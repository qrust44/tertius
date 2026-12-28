// Walks every reachable state of every case and every verdict in it, then plays thousands of whole games. Run: npm test
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import cases from '../js/cases/index.js';
import * as story from '../js/story.js';
import * as paper from '../js/paper.js';
import * as visits from '../js/visits.js';
import { TASKS } from '../js/search.js';
import * as nights from '../js/nights.js';
import people from '../js/people.js';
import * as R from '../js/rules.js';

// Texts: both languages everywhere, marks and blanks in sync.
let texts = 0;
const pair = (o, path) => { assert.ok(o.en?.trim() && o.cs?.trim(), `missing language at ${path}`); texts++; const m = (s) => [...s.matchAll(/\[\[(\w+)\|/g)].map((x) => x[1]).join(), v = (s) => [...s.matchAll(/\{\w+\}/g)].map((x) => x[0]).sort().join(); assert.equal(m(o.en), m(o.cs), path); assert.equal(v(o.en), v(o.cs), path); };
const walk = (o, path) => { if (!o || typeof o !== 'object') return; if ('en' in o || 'cs' in o) return pair(o, path); for (const k in o) walk(o[k], `${path}.${k}`); };
cases.forEach((c) => walk(c, c.id)); walk(story, 'story'); walk(paper, 'paper'); walk(visits, 'visits'); walk(people, 'people'); walk(nights.NIGHTS, 'nights'); walk(nights.ROUNDS, 'rounds'); walk(nights.CUPS, 'cups');

const ONLY = process.argv[2], SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const total = { states: 0, ends: 0 };
const CONTEXT = { tables: [{}, { rufusBroke: true }], kitchen: [{}, { theoParts: true, theoPaid: true }], television: [{ coatDario: true }, { coatMilo: true }, { coatCafe: true }], nose: [{}, { rufusBroke: true }, { rufusFixed: true }], courts: [{ darioListed: true, raid: true }, {}], candor: [{ bound: true, courtCandor: true }, { courtsOpen: true, abelAlone: true }], tax: [{ racket: true, bound: true }, { boycott: true, archiveOpen: true, irisWeb: true, otisCame: true }], dog: [{ abelPaid: true }], jaw: [{}, { darioListed: true, courtLibra: true }], tree: [{ theoPaid: true, irisShut: true }], door: [{ treeCut: true, courtLibra: true, abelPaid: true }, { courtCandor: true, courtsOpen: true }, { courtNew: true }], third: [{ ada12a: true, ada14b: true, habit_none: true, listens: true, pressed: true, silent: true }, { ada12c: true, habit_rule: true, treeStays: true }] };
{ // the nights: the rules and the texts know the same evenings, a visit changes nothing but its own flag, and in the café everybody who orders sits there and wants something that is on the tray
  assert.deepEqual(Object.keys(nights.NIGHTS).map(Number), R.NIGHTS); for (const x of Object.values(nights.NIGHTS)) { assert.ok(x.steps[0].film && x.steps.at(-1).keep, 'a night begins with a film and leaves something'); }
  for (const r of nights.ROUNDS) { assert.equal(new Set(r.seats).size, 5); assert.equal(new Set(r.orders.map((o) => o.who)).size, r.orders.length); for (const o of r.orders) assert.ok(r.seats.includes(o.who) && nights.CUPS[o.wants], o.who); }
  let s = R.newGame(3), k = 0; while (s.phase !== 'after') { const as = s.phase === 'verdict' ? [...R.verdicts(s, cases[0])].map((v) => ({ t: 'verdict', ...v })) : R.actions(s, cases).filter((a) => a.t !== 'decline'); s = R.act(s, as[Math.floor(R.roll(3, `n${k++}`) * as.length)], cases); }
  const n = R.act(s, { t: 'night' }, cases); assert.ok(R.valid(n, cases) && n.flags.night1 && !R.actions(n, cases).some((a) => a.t === 'night')); const a = R.act(s, { t: 'next' }, cases), b = R.act(n, { t: 'next' }, cases); delete b.flags.night1; assert.equal(b.money - a.money, R.NIGHT, 'work in the evening is paid'); b.money = a.money; assert.deepEqual(a, b, 'a night changes nothing else in the story');
}
const RULES = /^(ada1[24][abc]|habit_|silent$|@\d+$|listens$|joins$|pressed$|wrote$)/;   // raised by the rules, not by a verdict
// Memory: every flag somebody asks about is raised by an earlier case, and every line that waits for one is heard in some game (heard is filled below).
const source = cases.map((c) => `${c.settle}${c.refuse}`), shots = new Set(), waits = new Map(), heard = new Set();
for (const [n, c] of cases.entries()) for (const x of [...c.arrival, ...c.questions, ...c.questions.flatMap((q) => q.more || []), ...c.documents, ...c.documents.flatMap((d) => d.rows)]) if (x.when) { waits.set(x, `${c.id}: ${[x.when].flat()}`); for (const w of [x.when].flat()) { const f = w.replace('!', ''); assert.ok(RULES.test(f) || R.NIGHTS.some((d) => f === `night${d}` && d < c.day) || source.slice(0, n).some((s) => s.includes(`'${f}'`)), `${c.id}: nobody raises ${f} before`); } }
{ // what is said in the cutscenes: a known speaker, both languages, and enough time to read it before the next line or the end of the shot
  const { LINES, TINTS, NAMED } = await import('../js/lines.js'), all = [...Object.values(story.FILMS).flat(), ...Object.values(story.LAST).flat(2), ...Object.values(nights.NIGHTS).flatMap((x) => x.steps.flatMap((y) => y.film || []))].filter((q) => q?.film), secs = new Map(all.map((q) => [q.film, q.secs]));
  for (const [film, l] of Object.entries(LINES)) { assert.ok(secs.has(film), `lines without a film: ${film}`); const said = l.filter((x) => x.who);
    for (const x of l) { const w = x.place || x.say; assert.ok(w.en && w.cs, `${film}: both languages`); if (x.who) assert.ok(TINTS[x.who], `${film}: ${x.who}`); }
    said.forEach((x, i) => { const till = said[i + 1]?.at ?? secs.get(film), need = Math.max(1.3, Math.max(x.say.en.length, x.say.cs.length) / 21); assert.ok(till - x.at >= need, `${film}: ${x.say.en} has ${(till - x.at).toFixed(1)} s, needs ${need.toFixed(1)}`); }); }
  for (const w of NAMED) assert.ok(TINTS[w]);
}
// every shot has a place that can be heard and at least two noises of its own, all of them within its length
{ const { FOLEY } = await import('../js/foley.js'), { NOISES, BEDS, AROUND } = await import('../js/synth.js'); for (const p of Object.keys(AROUND)) assert.ok(BEDS[p] || p === 'desk', `no air in ${p}`); for (const l of Object.values(AROUND)) for (const [n] of l) assert.ok(NOISES[n], `noise ${n}`);
  for (const q of [...Object.values(story.FILMS).flat(), ...Object.values(story.LAST).flat(2)]) { const [at, hits] = FOLEY[q.film] || []; assert.ok(AROUND[at], `${q.film} makes no sound`); assert.ok(hits.length > 1, `${q.film} is silent`); for (const [s, n, pan = 0] of hits) assert.ok(NOISES[n] && s >= 0 && s < q.secs && Math.abs(pan) <= 1, `${q.film}: ${n} at ${s}`); } }
for (const [d, l] of Object.entries(story.FILMS)) if (+d) for (const q of l) if (q.when) for (const w of [q.when].flat()) assert.ok(/^!?@\d+$/.test(w) || source.slice(0, d - 1).some((s) => s.includes(`'${w.replace('!', '')}'`)), `film ${d}: nobody raises ${w}`);
assert.deepEqual(cases.map((c) => c.day), Array.from({ length: 15 }, (_, i) => i + 1)); assert.deepEqual(Object.keys(story.DAYS).map(Number), cases.map((c) => c.day));
for (const [n, cs] of cases.entries()) {
  if (ONLY && ONLY !== cs.id) continue;
  const all = new Set(cs.documents.flatMap((d) => d.rows.flatMap((r) => [...r.en.matchAll(/\[\[(\w+)\|/g)].map((m) => m[1]))));
  for (const l of cs.links) { assert.ok(all.has(l.a) && all.has(l.b), `${cs.id}: link ${l.id} has no place`); assert.ok(l.against === null || cs.wants[l.against], l.id); }
  for (const m of all) assert.ok(cs.links.some((l) => l.a === m || l.b === m), `${cs.id}: place ${m} leads nowhere`);
  const ids = new Set([...cs.questions, ...cs.links, ...cs.documents, ...cs.questions.flatMap((q) => q.more || [])].map((x) => x.id)), used = [...cs.reasons.flatMap((r) => r.proof), ...cs.questions.flatMap((q) => q.needs || []), ...cs.parts.flatMap((p) => [p.needs || [], ...p.options.map((o) => o.needs || [])].flat())];
  for (const p of used) assert.ok(ids.has(p), `${cs.id}: unknown ${p}`);
  for (const d of cs.documents) assert.ok(!d.by || cs.wants[d.by], `${cs.id}: ${d.id}`);
  assert.ok(cs.echo === undefined || cases.findIndex((c) => c.id === cs.echo) < n);
  const opens = new Set(used.filter((x) => /^(heard|talk|ask)-/.test(x))); for (const q of cs.questions) for (const r of q.more || []) assert.ok(/^(heard|talk|ask)-/.test(r.id) && r.id.endsWith(`-${cs.id}`) && people[r.who], r.id);
  const chosen = new Set(), pairs = new Set(), events = new Set(), sound = new Map(), seen = new Set(), LETTERS = { ...story.COMMON, ...cs.events };
  const done = (s) => {
    total.ends++; assert.equal(s.phase, 'after'); assert.ok(Number.isFinite(s.money)); for (const t of Object.values(s.trust)) assert.ok(t >= 0 && t <= 100);
    assert.ok(s.result.events.length); for (const e of s.result.events) { assert.ok(LETTERS[e], `${cs.id}: no text for ${e}`); events.add(e); for (const [, v] of LETTERS[e].text.en.matchAll(/\{(\w+)\}/g)) assert.ok(v in s.result.vars, `${cs.id}: ${e} needs {${v}}`); }
  };
  const small = (id) => cs.documents.find((d) => d.id === id).small, spots = cs.documents.filter((d) => d.at); assert.ok(spots.length >= 4 && spots.length <= 7, `${cs.id}: ${spots.length} traces`); assert.equal(new Set(cs.documents.map((d) => d.id)).size, cs.documents.length, `${cs.id}: two papers of one name`); for (const a of spots) for (const b of spots) if (a !== b) assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) >= 18, `${cs.id}: ${a.id} on ${b.id}`);
  for (const k of Object.keys(TASKS).filter((k) => k.startsWith(`${cs.id}.`))) { assert.ok(spots.some((d) => `${cs.id}.${d.id}` === k), `${k}: a close look at nothing`); assert.ok(TASKS[k].tip.en && TASKS[k].tip.cs, k); }
  const stack = (CONTEXT[cs.id] || [{}]).map((flags) => ({ ...R.newGame(1), n, money: 5000, flags }));
  while (stack.length) {
    const s = stack.pop(), k = JSON.stringify([s.phase, [...s.found].sort(), [...s.asked].sort(), [...s.bought].sort(), s.said.filter((x) => opens.has(x)).sort(), R.replies(s, cs).some((x) => opens.has(x.id)) && s.talk, s.offer, s.flags, s.money]); if (seen.has(k)) continue; seen.add(k);
    if (s.phase === 'verdict') {
      let i = seen.size % 7; for (const v of R.verdicts(s, cs)) { i++; if (seen.size > 400 && i % 7) continue;   // later states: a seventh of the verdicts, always a different one
        const seed = SEEDS[(i + seen.size) % 12], _ = Object.entries(v).forEach(([k, x]) => { chosen.add(`${k}:${x}`); if (R.reasoning({ ...s, verdict: v }, cs).fits) pairs.add(`${k}:${x}`); }), trust = i % 2 ? s.trust : { sureguard: 60, ironhold: 35, pennywatch: 40, people: cs.third ? 30 : 70 }, e = R.act({ ...s, seed, trust }, { t: 'verdict', ...v }, cases); done(e);
        if (e.result.why.points === 3) { const id = JSON.stringify(v); (sound.get(id) || sound.set(id, new Set()).get(id)).add(e.result.events.join()); } } continue; }
    if (s.phase === 'arrival') for (const seed of SEEDS) done(R.act({ ...s, seed }, { t: 'decline' }, cases));
    const as = R.actions(s, cases); assert.ok(as.length, `stuck in ${k}`); { let all = s; for (const a of as) if (a.t === 'look' && small(a.d)) all = R.act(all, a, cases); if (all !== s) stack.push(all); }   // the small things decide nothing: none of them, or all at once
    for (const a of as) if (!(a.t === 'look' && small(a.d)) && a.t !== 'decline' && a.t !== 'phone' && (a.t !== 'reply' || opens.has(a.r))) stack.push(R.act(s, a, cases));
  }
  for (const e in cs.events) assert.ok(events.has(e), `${cs.id}: event never happens: ${e}`);
  for (const p of cs.parts) { assert.ok(p.options.length >= 2, `${cs.id}: ${p.id} is no choice`); for (const o of p.options) assert.ok(chosen.has(`${p.id}:${o.id}`) && pairs.has(`${p.id}:${o.id}`), `${cs.id}: nobody can choose ${p.id} ${o.id} with a reason that fits`); }
  for (const r of cs.reasons) assert.ok(pairs.has(`reason:${r.id}`), `${cs.id}: the reason ${r.id} never fits`);
  assert.ok(new Set([...sound.keys()].map((x) => JSON.parse(x)[cs.parts[0].id])).size >= 2, `${cs.id}: at least two well reasoned outcomes`);
  assert.ok(cs.third || [...sound.values()].some((x) => x.size > 1), `${cs.id}: the same sound verdict can turn out differently`);
  total.states += seen.size;
}
// Whole games: random players, every one of them gets to an ending, and every ending can be reached.
const as_only = (l, t) => l.length === 2 && l.every((x) => x.t === t);
const ends = {}, commons = new Set(), fates = new Set(), parts = { you: {}, street: {}, power: {} }, whole = new Set(), things = new Set(), printed = new Set(), aired = new Set(), said = new Set(), came = new Map(); const length = [0]; let guests = 0, looked = 0, otherwise = 0, turned = 0, broke = 0; const opened = [], shut = [], rang = new Set();
if (!ONLY || ONLY === 'games') for (let g = 0; g < 3600; g++) {
  let s = R.newGame(g * 7919), r = 0; const rnd = (n) => Math.floor(R.roll(g, `p${r++}`) * n), style = g % 6, idle = g % 5 === 4, eye = [.2, .5, .9, .7, 0][g % 5];   // idle: takes the shortest way through every day; eye: how often somebody notices the newspaper
  for (let step = 0; s.phase !== 'end'; step++) {
    assert.ok(step < 900, 'endless'); const cs = cases[s.n]; let a;
    if (s.phase === 'arrival') { const l = story.FILMS[cs.day].filter((q) => R.on(s, q)), secs = l.reduce((a, q) => a + q.secs, 0); assert.ok(secs >= 30 && (s.n === 0 || secs < length[0]), `the film of day ${cs.day} takes ${secs} s`); if (!s.n) length[0] = secs; l.forEach((q) => shots.add(q)); }
    if (s.phase === 'arrival' && !R.comeback(s, cases)) { const l = story.DAYS[cs.day].call.filter((x) => R.on(s, x)); assert.ok(l.length === 0 ? cs.third : l.length >= 2 && l.length <= 6, `day ${cs.day}: ${l.length} lines on the phone`); l.forEach((x) => rang.add(x)); assert.ok(l.every((x) => !x.dead === !l[0]?.dead)); if (l.length) assert.equal(l.at(-1).ask.en, ['It’s morning.', 'Hang up and go down'].find((x) => x === l.at(-1).ask.en) || 'Hang up'); assert.equal(l.some((x) => x.alt), !l[0]?.dead && cs.day in R.CALLS, `day ${cs.day}: what can be asked on the phone`); if (!s.said.length) assert.equal(R.actions(s, cases).some((x) => x.t === 'phone'), R.trail(s) >= (R.CALLS[cs.day] ?? Infinity)); const q = story.ROUTINE[cs.day]; if (q && R.on(s, q)) rang.add(q); if (rnd(1000) < eye * 1000) s.seen[`paper-${cs.day}`] = s.n; }
    if (s.phase === 'arrival') { const who = cs.arrival.filter((x) => R.on(s, x)); assert.ok(who.length >= 3 && who.length <= 7, `${cs.id}: ${who.length} lines`); for (const x of waits.keys()) if (R.on(s, x)) heard.add(x); R.office(s).things.forEach((x) => things.add(x)); assert.ok(R.questions(s, cs).length >= cs.seats.length - 1, `${cs.id}: nothing to ask`); }
    if (s.phase === 'verdict') { const l = paper.AIR[cs.id].find(([f]) => !f || R.on(s, { when: f })); assert.ok(l, cs.id); aired.add(l); const vs = [...R.verdicts(s, cs)], pick = () => vs[rnd(vs.length)]; let best = pick(); if (style < 4) for (let i = 0; i < 30; i++) { const v = pick(); if (R.reasoning({ ...s, verdict: v }, cs).points > R.reasoning({ ...s, verdict: best }, cs).points) best = v; } a = { t: 'verdict', ...best, ...(g % 3 && !s.n ? { words: 'case 0' } : {}) }; }
    else if (idle) { const as = R.actions(s, cases), pick = ['accept', 'close', 'offer', 'explain', 'next', 'back'].map((t) => as.filter((x) => x.t === t)).find((l) => l.length); a = pick[rnd(pick.length)]; }
    else { let as = R.actions(s, cases); if (!(style === 5 && s.phase === 'arrival' && rnd(2))) as = as.filter((x) => x.t !== 'decline'); if (style === 3) as = as.filter((x) => x.t !== 'offer' || x.o === 'later'); if (style === 2) as = as.filter((x) => x.t !== 'offer' || x.o === 'tell'); const more = as.filter((x) => x.t === 'reply' || x.t === 'phone'), kind = ['heard', 'talk', 'ask'][g % 3], links = as.filter((x) => ['link', 'look', 'ask'].includes(x.t)); a = more.length && rnd(5) ? more.find((x) => x.r?.startsWith(kind)) || more[rnd(more.length)] : style < 4 && links.length && rnd(4) ? links[rnd(links.length)] : as[rnd(as.length)]; }
    if (s.phase === 'arrival' && rnd(2)) s.notes = { ...s.notes, [cs.id]: `line of ${cs.id}\nab` };
    const b = R.comeback(s, cases), v = R.visitor(s, cases); if (b) { assert.ok(as_only(R.actions(s, cases), 'back')); assert.ok(b.i < s.n && s.log[b.i].verdict && cs.day >= 7 && cs.day <= 11); const id = `${cases[b.i].id}${b.k}`; came.set(id, (came.get(id) || new Set()).add(b.real)); }
    if (v !== null) { assert.ok(v.day === cs.day && (v.i === null ? visits.TALKS[v.day] : visits.TRIFLES[v.i] && visits.ADDS[v.day])); guests++; if (v.i !== null && R.on(s, visits.ADDS[v.day])) rang.add(visits.ADDS[v.day]); a = { t: 'guest', o: rnd(3) }; }
    s = R.act(s, a, cases); if (g % 4 === 0) assert.ok(R.valid(JSON.parse(JSON.stringify(s)), cases), `game ${g}: a save that would not load, ${s.phase} ${s.n}`); if (s.phase === 'explain') turned++; if (s.result) s.result.events.forEach((e) => story.COMMON[e] && commons.add(e));
  }
  assert.equal(s.guests.filter((x) => x.i !== null).length, 3, 'Ada comes in every game'); assert.equal(new Set(s.guests.map((x) => x.i)).size, s.guests.length > 3 ? 4 : 3); assert.ok(s.n < cases.length || s.guests.length === 5, 'who gets to the last day has been asked by Ada'); const late = s.n === cases.length; assert.equal(late, R.trail(s) >= R.OPENS); (late ? opened : shut).push(R.trail(s)); if (late) assert.ok(s.flags.silent, 'whoever gets to the last day has heard the dead line'); if (late) for (const l of [story.LAST.lamps, story.LAST.flat]) assert.equal(l.filter((q) => R.on(s, q)).length, 1); if (late) for (const q of [...story.LAST.lamps, ...story.LAST.flat]) if (R.on(s, q)) shots.add(q); if (s.log.every((l) => l.verdict && !l.overturned)) assert.ok(s.back, 'somebody comes back');
  assert.equal(!!s.flags.wrote, late && !!s.log[0].verdict?.words); { const n = (k) => s.log.reduce((a, l) => a + l.at.said.filter((x) => x.startsWith(k)).length, 0); for (const [k, f, m] of [['heard-', 'listens', 5], ['talk-', 'joins', 5], ['phone-', 'pressed', 3]]) assert.equal(!!s.flags[f], n(k) >= m, `${f}: ${n(k)}`); }
  const f = R.fate(s); for (const k in f) parts[k][f[k]] = (parts[k][f[k]] || 0) + 1; whole.add(Object.values(f).join());
  assert.equal(s.log.length, s.n); for (const l of s.log) { assert.ok(l.events.length); assert.equal(!l.verdict, l.declined); } const e = R.ending(s); ends[e] = (ends[e] || 0) + 1; if (s.money < 0) broke++;
  for (const l of s.log) { const h = paper.HEADS[l.case].find(([e]) => l.events.includes(e)); assert.ok(h, `no headline: ${l.case} ${l.events}`); printed.add(h); }
  // looking back: the same verdict again has to lead to the very same end, a different one to some end
  if (g % 4 === 0) { const i = rnd(s.log.length), old = s.log[i], same = (x) => JSON.stringify({ ...x, seen: 0, flags: Object.fromEntries(Object.entries(x.flags).sort()) }), redo = (v) => { let b = R.act(R.rewind(s, i), old.declined ? { t: 'decline' } : { t: 'verdict', ...v }, cases); if (b.phase === 'explain') b = R.act(b, { t: 'explain', how: old.at.how || 'silent' }, cases); return R.onwards(b, s.log, cases); }, before = same(s);
    { const e = redo(old.verdict); if (process.env.DIFF) e.log.forEach((l, j) => { for (const k in l) if (JSON.stringify(l[k]) !== JSON.stringify(s.log[j][k])) console.log(j, k, JSON.stringify(l[k]), JSON.stringify(s.log[j][k])); }); }
    assert.equal(same(redo(old.verdict)), before, `game ${g}, case ${i}: the same verdict, another end`); if (!old.declined) { const b = R.rewind(s, i), vs = [...R.verdicts(b, cases[i])], e = redo(vs[rnd(vs.length)]); assert.equal(e.phase, 'end'); assert.equal(e.log.length, s.log.length); if (same(e) !== before) otherwise++; } assert.equal(same(s), before); looked++; }
  for (const group of story.FATES) { const l = group.find(([f]) => R.on(s, { when: f })); if (l) fates.add(l[0]); }
}
if (!ONLY || ONLY === 'games') { for (const e in story.ENDINGS) assert.ok(ends[e] > 10, `ending ${e} is out of reach: ${JSON.stringify(ends)}`); for (const e in story.COMMON) assert.ok(commons.has(e), `${e} never happens`); for (const f of story.FATES.flat()) assert.ok(fates.has(f[0]), `fate ${f[0]} never happens`); assert.ok(turned > 600);
  for (const [k, l] of Object.entries(paper.HEADS)) for (const h of l) assert.ok(printed.has(h), `never printed: ${k} ${h[0]}`);
  for (const [k, l] of Object.entries(paper.AIR)) for (const x of l) assert.ok(aired.has(x), `never on the air: ${k} ${x[0]}`);
  assert.ok(guests > 3600 * 3.4 && guests < 18000); assert.ok(opened.length > 700 && shut.length > 700, `${opened.length} games with the last day, ${shut.length} without`); assert.equal(Math.min(...shut), 0, 'somebody who does nothing finds nothing'); for (const d in story.DAYS) for (const x of story.DAYS[d].call) assert.ok(rang.has(x), `never said on the phone: ${d} ${x.say.en}`); for (const x of [...Object.values(story.ROUTINE), ...Object.values(visits.ADDS)]) assert.ok(rang.has(x), `never read: ${x.en}`); for (const [k, l] of Object.entries(visits.BACK)) l.forEach((_, i) => assert.equal(came.get(`${k}${i}`)?.size, 2, `${k}${i} never comes back both ways`)); assert.equal(visits.TRIFLES.length, R.TRIFLES); for (const x of visits.TRIFLES) assert.equal(x.options.length, R.ANSWERS);
  assert.ok(looked > 800 && otherwise > looked * .5, `${otherwise} of ${looked}`);
  for (const [x, name] of waits) assert.ok(name.includes('habit_none') || heard.has(x), `never heard: ${name}`);
  for (const [k, all] of [['street', story.STREETS], ['power', story.POWERS]]) for (const e in all) { assert.ok(parts[k][e] > 12, `${k} ${e}: ${JSON.stringify(parts[k])}`); assert.ok(story.FILMS[e]  ); }
  for (const l of [...Object.entries(story.FILMS).filter(([d]) => +d).map(([, l]) => l), story.LAST.lamps, story.LAST.flat]) for (const q of l) assert.ok(shots.has(q), `never shown: ${q.when} ${q.film}`);
  for (const x of Object.keys(story.MORNING)) assert.ok(things.has(x), `${x} never stands in the office`); assert.ok(whole.size > 60, `only ${whole.size} different endings`); }
{ const keys = [...readFileSync(new URL('../js/ui.js', import.meta.url), 'utf8').matchAll(/(?:^|[ ,{])'?([\w-]+)'?: \['/gm)].map((m) => m[1]); assert.deepEqual(keys.filter((k, i) => keys.indexOf(k) !== i), [], 'the same word twice in ui.js'); }
for (let n = 0; n < cases.length; n++) { const x = R.stray(n); assert.equal(x !== null, [2, 4, 6, 14].includes(n)); if (x !== null) assert.ok(visits.STRAY[x]); } for (const l of Object.values(paper.HEADS)) for (const h of l) assert.ok(existsSync(new URL(`../img/press/${h[3]}.png`, import.meta.url)), `no photograph ${h[3]}`);
assert.equal(R.words('  a\n b '), 'a b.'); assert.equal(R.words('Why?'), 'Why?'); assert.equal(R.words(null), ''); assert.ok(R.words('ř'.repeat(300)).length <= R.WORDS + 1); assert.deepEqual(Object.keys(paper.SMALL).map(Number), cases.map((c) => c.day));
{ const src = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), map = src.slice(src.indexOf('mood(name ==='), src.indexOf("'end' ? 'end' : 'street')")), moods = readFileSync(new URL('../js/sound.js', import.meta.url), 'utf8').match(/const MOODS = \{(.*)\};/)[1];
  const used = [...map.matchAll(/(?:\? |: |\()'(\w+)'/g)].map((m) => m[1]); assert.ok(used.length > 12); for (const m of used) assert.ok(new RegExp(`\\b${m}: `).test(moods), `no music for the mood ${m}`); }
// Broken saves: whatever is missing or replaced, either the game says no or every rule can still work with it.
if (!ONLY || ONLY === 'saves') { let refused = 0, tried = 0; for (let g = 0; g < 40; g++) {
  let s = R.newGame(g * 31), r = 0; const rnd = (n) => Math.floor(R.roll(g, `b${r++}`) * n), stop = 5 + rnd(150);
  for (let i = 0; i < stop && s.phase !== 'end'; i++) { const as = s.phase === 'verdict' ? [...R.verdicts(s, cases[s.n])].map((v) => ({ t: 'verdict', ...v })) : R.actions(s, cases).filter((x) => x.t !== 'decline'); s = R.act(s, as[rnd(as.length)], cases); }
  const paths = []; const dig = (o, p) => { for (const k in o) { paths.push([...p, k]); if (o[k] && typeof o[k] === 'object') dig(o[k], [...p, k]); } }; dig(s, []);
  for (let i = 0; i < 250; i++) { const x = JSON.parse(JSON.stringify(s)), p = paths[rnd(paths.length)]; let o = x; for (const k of p.slice(0, -1)) o = o[k]; const k = p.at(-1), junk = [undefined, null, 0, -1, 99, 1e9, '', 'x', '<b>', [], {}, true, [null], { en: 'x' }][rnd(14)]; if (junk === undefined) { if (Array.isArray(o)) o.splice(+k, 1); else delete o[k]; } else o[k] = junk;
    tried++; const save = JSON.parse(JSON.stringify(x)); let ok; assert.doesNotThrow(() => { ok = R.valid(save, cases); }, `valid itself falls over ${p}`); if (!ok) { refused++; continue; }
    const y = { seen: {}, notes: {}, back: null, ...save }; assert.doesNotThrow(() => { R.office(y); R.fate(y); for (let n = 0; n < 15; n++) R.stray(n); if (y.phase !== 'end') for (const a of R.actions(y, cases)) R.act(y, a, cases); y.log.forEach((l, j) => l.at && R.rewind(y, j)); }, `game ${g}: ${p.join('.')} = ${JSON.stringify(junk)}`); } }
  assert.ok(refused > tried * .3, `${refused} of ${tried}`); for (const x of [null, 0, '', [], {}, 'x', { v: 5 }]) assert.equal(R.valid(x, cases), false); }
assert.throws(() => R.act(R.newGame(1), { t: 'verdict', coat: 'milo', other: 'leave', reason: 'proof' }, cases));
console.log(`ok: ${texts} texts in both languages, ${cases.length} cases, ${total.states} states, ${total.ends} verdicts, endings ${JSON.stringify(ends)}, in debt ${broke}, ${whole.size} whole endings, ${JSON.stringify(parts)}`);
// today's newspaper lies somewhere on every day, on the street only where one looks around the street
{ const S = await import('../js/story.js'), C = (await import('../js/cases/index.js')).default; for (let d = 1; d <= 15; d++) { const q = S.DAILY[d]; assert.ok(q && q.at.length === 2 && q.f >= 0 && q.f < 4, `paper of day ${d}`); assert.equal(!!q.look, C.find((x) => x.day === d).site === 'street', `paper of day ${d}`); } }
