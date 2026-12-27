// The rules of Tertius. No DOM, no Date, no Math.random: state in, new state out.
// State is plain JSON, so saving is JSON.stringify and a test can walk every path.
// `cases` is the ordered list from js/cases/index.js; state.n says which of them lies on the desk.

export const SAVE_VERSION = 4;
export const WHO = ['sureguard', 'ironhold', 'pennywatch', 'people'];
export const LIVING = 2100;   // rent and food, paid at the end of a day
/** Whose client comes back. */
const SIDE = { theo: 'sureguard', iris: 'ironhold', rufus: 'pennywatch', nora: 'sureguard' };
const PHASES = ['arrival', 'file', 'hearing', 'offer', 'verdict', 'explain', 'after', 'end'];
const clamp = (n) => Math.max(0, Math.min(100, n));
const copy = (o) => JSON.parse(JSON.stringify(o));
const fresh = () => ({ phase: 'arrival', found: [], bought: [], asked: [], talk: null, offer: null, verdict: null, result: null });

/** Deterministic roll 0..1 for a named moment, so a reload never changes what happens. */
export function roll(seed, name) {
  let h = 2166136261 ^ seed;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const newGame = (seed) => ({ v: SAVE_VERSION, seed: seed >>> 0, n: 0, money: 2000, trust: Object.fromEntries(WHO.map((w) => [w, 50])), flags: {}, log: [], world: { theo: 'lit', cafe: 'lit' }, seen: {}, notes: {}, guest: null, back: null, ...fresh() });

/** Texts, questions and papers can depend on what was decided before: when: 'flag', '!flag' or a list where everything has to hold. */
export const on = (s, x) => !x.when || [x.when].flat().every((w) => (w[0] === '!' ? !s.flags[w.slice(1)] : !!s.flags[w]));
export const documents = (s, cs) => cs.documents.filter((d) => on(s, d) && ((!d.paid && !d.at) || s.bought.includes(d.id))).map((d) => ({ ...d, rows: d.rows.filter((r) => on(s, r)) }));
export const marks = (s, cs) => documents(s, cs).flatMap((d) => d.rows.flatMap((r) => [...r.en.matchAll(/\[\[(\w+)\|/g)].map((m) => m[1])));
export const forSale = (s, cs) => cs.documents.filter((d) => on(s, d) && d.paid && !s.bought.includes(d.id));
/** Traces lying at the place itself: free, but somebody has to look. */
export const traces = (s, cs) => cs.documents.filter((d) => on(s, d) && d.at);
export const questions = (s, cs) => cs.questions.filter((q) => on(s, q) && (!q.needs || s.found.includes(q.needs)) && !s.asked.includes(q.id));
export const questionsLeft = (s, cs) => cs.maxQuestions - s.asked.length;
export const linkOf = (cs, a, b) => cs.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
export const options = (s, part) => part.options.filter((o) => on(s, o) && (!o.needs || s.found.includes(o.needs)));
export const lastOfDay = (s, cases) => !cases[s.n + 1] || cases[s.n + 1].day !== cases[s.n].day;
export const doneToday = (s, cases) => cases.slice(0, s.n).filter((c) => c.day === cases[s.n]?.day).length;

/** An earlier verdict in a similar case that people will hold the arbiter to. */
export const echo = (s, cs) => { const e = cs.echo && s.log.find((l) => l.case === cs.echo && l.p && !l.revised); return e && cs.reasons.some((r) => r.p === e.p) ? e : null; };

/** A sentence of the player's own: one line, no longer than fits on a wall, always with a full stop. */
export const WORDS = 90;
export const words = (x) => { const w = typeof x === 'string' ? [...x.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, WORDS).join('').trim() : ''; return !w || /[.!?…]["“”'’‘)]?$/.test(w) ? w : `${w}.`; };
/** The newest sentence of their own, for whoever comes in the morning; after the very first verdict already in the next case. */
export const quoted = (s, cases) => (s.n === 1 || (s.n && cases[s.n]?.day !== cases[s.n - 1].day) ? [...s.log].reverse().find((l) => l.verdict?.words)?.verdict.words : '') || '';

/** Ada from upstairs: the evening she comes on and what she comes with, or null when it is not now. */
export const TRIFLES = 5, ANSWERS = 3;
export const visitor = (s, cases) => (s.phase === 'after' && !s.guest && lastOfDay(s, cases) && cases[s.n].day === 2 + Math.floor(roll(s.seed, 'ada') * 4) ? Math.floor(roll(s.seed, 'trifle') * TRIFLES) : null);

/** Once in a game, on the first morning from a certain day on when it is possible, one of the sides comes back with a new paper: { i, k, real } or null. cases[i].back[k] is the visit. */
export function comeback(s, cases) {
  if (s.back || s.phase !== 'arrival' || !s.n || cases[s.n].day === cases[s.n - 1].day || cases[s.n].day < 4 + Math.floor(roll(s.seed, 'back') * 3)) return null;
  const all = s.log.flatMap((l, i) => (l.verdict && !l.overturned && cases[i].back ? [[i, cases[i].back.findIndex((b) => b.lost(l.verdict) && on(s, b))]] : [])).filter(([, k]) => k >= 0);
  if (!all.length) return null; const [i, k] = all[Math.floor(roll(s.seed, 'whose') * all.length)]; return { i, k, real: roll(s.seed, 'paper') < .5 };
}

/** What stands on the notebook page of case n in another hand: now and then the same few words, now and then a line of the player's own from before. */
export const NOTES = 1200;
export function stray(s, n) {
  const count = { 2: 0, 7: 1, 12: 2 }[n]; if (count !== undefined) return { count }; if (n !== 5 && n !== 10) return null;
  const log = s.log.slice(0, 5), lines = log.flatMap((l) => (s.notes?.[l.case] || '').split('\n').map((x) => x.trim()).filter((x) => x.length > 3)), l = [...log].reverse().find((x) => x.verdict), times = n === 5 ? 1 : 2;
  return lines.length ? { text: lines[Math.floor(roll(s.seed, 'line') * lines.length)], times } : l?.verdict.words ? { text: l.verdict.words, times } : l ? { reason: l.case, times } : { count: 0 };
}

/** Every legal action except the many combinations of a verdict. */
export function actions(s, cases) {
  const cs = cases[s.n], out = [];
  if (comeback(s, cases)) return [{ t: 'back', how: 'change' }, { t: 'back', how: 'keep' }];
  if (s.phase === 'arrival') out.push({ t: 'accept' }, { t: 'decline' });
  if (s.phase === 'file' || s.phase === 'hearing') {
    out.push({ t: 'go', to: s.phase === 'file' ? 'hearing' : 'file' }, { t: 'close' }, { t: 'decline' });
    for (const d of forSale(s, cs)) if (s.money >= d.paid) out.push({ t: 'buy', d: d.id });
  }
  if (s.phase === 'file') for (const d of traces(s, cs)) if (!s.bought.includes(d.id)) out.push({ t: 'look', d: d.id });
  if (s.phase === 'file') { const m = marks(s, cs); for (const l of cs.links) if (!s.found.includes(l.id) && m.includes(l.a) && m.includes(l.b)) out.push({ t: 'link', a: l.a, b: l.b }); }
  if (s.phase === 'hearing' && questionsLeft(s, cs) > 0) for (const q of questions(s, cs)) out.push({ t: 'ask', q: q.id });
  if (s.phase === 'offer') for (const o of Object.keys(cs.offer.options)) out.push({ t: 'offer', o });
  if (s.phase === 'explain') out.push({ t: 'explain', how: 'explain' }, { t: 'explain', how: 'silent' });
  if (visitor(s, cases) !== null) for (let o = 0; o < ANSWERS; o++) out.push({ t: 'guest', o });
  if (s.phase === 'after') out.push({ t: 'next' });
  return out;
}
export function* verdicts(s, cs) {
  const parts = [...cs.parts.map((p) => [p.id, options(s, p).map((o) => o.id)]), ['reason', cs.reasons.map((r) => r.id)]];
  const go = function* (i, v) { if (i === parts.length) { yield v; return; } for (const o of parts[i][1]) yield* go(i + 1, { ...v, [parts[i][0]]: o }); };
  yield* go(0, {});
}
const legalVerdict = (s, cs, v) => cs.parts.every((p) => options(s, p).some((o) => o.id === v[p.id])) && cs.reasons.some((r) => r.id === v.reason);

export function act(state, a, cases) {
  const s = copy(state), cs = cases[s.n], { t: _, ...v } = a;
  const legal = a.t === 'verdict' ? s.phase === 'verdict' && legalVerdict(s, cs, v) : actions(s, cases).some((x) => JSON.stringify(x) === JSON.stringify(a));
  if (!legal) throw new Error(`Illegal action ${JSON.stringify(a)} in ${s.phase}`);
  switch (a.t) {
    case 'guest': s.guest = { i: visitor(s, cases), o: a.o }; break;
    // both answers cost something: the fee and the weight of the old reason, or the trust of those who saw the paper
    case 'back': { const b = comeback(s, cases), l = s.log[b.i], q = cases[b.i].back[b.k], who = q.who; for (const f of [...(q.forgets || []), ...(a.how === 'change' ? q.undoes || [] : [])]) s.flags[f] = false; s.back = { ...b, at: s.n, who, how: a.how }; const move = (w, by) => { s.trust[w] = clamp(s.trust[w] + by); };
      if (a.how === 'change') { l.revised = true; s.money -= cases[b.i].fee; } else { move('people', -7); if (SIDE[who]) move(SIDE[who], -6); } break; }
    case 'accept': s.phase = 'file'; break;
    case 'decline': finish(s, cases, 'refuse'); break;
    case 'go': s.phase = a.to; break;
    case 'buy': s.bought.push(a.d); s.money -= cs.documents.find((d) => d.id === a.d).paid; break;
    case 'look': s.bought.push(a.d); break;
    case 'link': s.found.push(linkOf(cs, a.a, a.b).id); break;
    case 'ask': s.asked.push(a.q); s.talk = a.q; break;
    case 'close': s.phase = cs.offer ? 'offer' : 'verdict'; break;
    case 'offer': s.offer = a.o; s.phase = 'verdict'; break;
    case 'verdict': { v.words = words(v.words); if (!v.words) delete v.words; s.verdict = v; const e = echo(s, cs); if (e && e.p !== principle(cs, v)) s.phase = 'explain'; else finish(s, cases, 'settle'); break; }
    case 'explain': finish(s, cases, 'settle', a.how); break;
    case 'next': s.n++; Object.assign(s, fresh()); if (!cases[s.n]) s.phase = 'end'; else if (cases[s.n].day !== cs.day) s.world = { theo: s.flags.theoOut ? 'dark' : 'lit', cafe: 'lit' }; break;
  }
  return s;
}
const principle = (cs, v) => cs.reasons.find((r) => r.id === v.reason).p;

/** How well a reason carries the verdict. Not a score of justice: only of how hard the ruling is to knock down. */
export function reasoning(s, cs) {
  const r = cs.reasons.find((x) => x.id === s.verdict.reason), has = (id) => s.asked.includes(id) || s.found.includes(id) || s.bought.includes(id);
  const fits = r.fits(s.verdict), proved = r.proof.some(has), sound = cs.sound(s.verdict, has);
  return { fits, proved, sound, points: +fits + +proved + +sound };
}

/** What a case may use when it works out its consequences (settle, refuse). */
function kit(s, cs, res) {
  const has = (id) => s.asked.includes(id) || s.found.includes(id) || s.bought.includes(id) || s.offer === id;
  const k = {
    v: s.verdict, offer: s.offer, flags: s.flags, trust: s.trust, has, why: s.verdict ? reasoning(s, cs) : null,
    roll: (name) => roll(s.seed, `${cs.id}:${name}`),
    move: (who, by) => { s.trust[who] = clamp(s.trust[who] + by); },
    ev: (...ids) => res.events.push(...ids),
    flag: (f, x = true) => { s.flags[f] = x; },
    world: (what, how) => { s.world[what] = how; },
    earn: (n) => { res.income += n; },
    vars: (o) => Object.assign(res.vars, o),
    /** Whoever dislikes a badly reasoned ruling takes it to Codex, the third court. */
    appeal: (by) => { if (k.why.points > 1) return false; const over = k.why.points === 0 || k.roll('codex') < .6; k.ev(`appeal-${by}`, over ? 'codex-overturns' : 'codex-upholds'); k.move('people', over ? -10 : 4); res.overturned = over; return over; },
  };
  return k;
}
function finish(s, cases, how, explained) {
  const cs = cases[s.n], before = { money: s.money, trust: { ...s.trust } }, at = copy({ money: s.money, trust: s.trust, flags: s.flags, world: s.world, found: s.found, asked: s.asked, bought: s.bought, offer: s.offer, how: explained || null, back: s.back?.at === s.n ? s.back.how : null }), res = { events: [], income: 0, living: 0, vars: {}, overturned: false, declined: how === 'refuse' }, k = kit(s, cs, res);
  if (explained) {
    const e = echo(s, cs), good = explained === 'explain' && k.why.points >= 2; res.vars.old = e.case;
    k.ev(good ? 'turned-explained' : explained === 'explain' ? 'turned-weak' : 'turned'); k.move('people', good ? -1 : explained === 'explain' ? -5 : -9);
  }
  cs[how](k); const late = res.events.filter((e) => cs.events[e]?.late); res.events = [...res.events.filter((e) => !late.includes(e)), ...late];
  if (lastOfDay(s, cases)) res.living = LIVING;
  s.money += res.income - res.living; res.before = before; res.why = k.why; s.result = res; s.phase = 'after';
  s.log.push({ case: cs.id, declined: res.declined, p: s.verdict ? principle(cs, s.verdict) : null, reason: s.verdict?.reason || null, overturned: res.overturned,
    verdict: s.verdict, events: res.events, vars: res.vars, at });   // verdict, events and vars are for the binder in the office, at for looking back (rewind)
}

/** What stands in the office because of earlier verdicts. clips is the number of cuttings on the wall. */
export function office(s) {
  const f = s.flags, things = { box: f.bound, threat: f.threat, plate: f.rufusFixed || f.rufusFree, apples: f.abelPaid, coffee: f.irisThanks, thread: f.coatDario, jam: f.treeStays, poor: s.money < 1200 && s.n > 0 };
  return { things: Object.keys(things).filter((k) => things[k]), clips: s.log.length };
}
/** The reason that was used most often, or undefined. */
export const habit = (s) => { const ps = s.log.filter((l) => l.p && !l.overturned && !l.revised).map((l) => l.p), n = (p) => ps.filter((x) => x === p).length, p = [...new Set(ps)].sort((a, b) => n(b) - n(a))[0]; return p && { p, times: n(p) }; };

/** An ending has three parts that do not know about each other: the arbiter, the street and the agencies. */
export const fate = (s) => ({ you: ending(s), street: streetEnd(s), power: powerEnd(s) });
function streetEnd(s) {
  const f = s.flags;
  if ([f.rufusBroke, f.theoOut, f.abelAlone].filter(Boolean).length >= 2) return 'gone';
  if (f.darioListed) return 'names';
  if ((habit(s)?.times || 0) >= 5 && s.trust.people >= 45) return 'law';
  return s.trust.people >= 62 ? 'tables' : 'quarrel';
}
function powerEnd(s) { const f = s.flags; return f.racket ? 'tax' : f.boycott ? 'boycott' : f.pact ? 'same' : f.ruleSigned ? 'bell' : f.courtLibra ? 'libra' : f.ironPaid ? 'paid' : 'same'; }

/** How the arbiter ends up. None of them is marked as winning. */
export function ending(s) {
  if (s.log.filter((l) => l.declined).length >= 6) return 'away';
  if (s.trust.people < 32) return 'empty';
  if (s.flags.bound && s.trust.ironhold >= 45) return 'house';
  if (s.money < 0) return 'broke';
  if (s.trust.people >= 76) return 'sought';
  return 'divided';
}
/** Looking back: the same city at the moment before verdict i. A case that was turned down opens with its file. */
export function rewind(s, i) {
  const { how: _, back: __, ...at } = copy(s.log[i].at), later = s.back && s.back.at > i, log = copy(s.log.slice(0, i)); if (later) for (const l of log) delete l.revised;
  return { ...copy(s), back: later ? null : s.back || null, ...fresh(), ...at, n: i, log, phase: s.log[i].declined ? 'file' : 'verdict' };
}
/** Plays the rest of the story the way it was played before (log), so that only what follows from the changed verdict is different. */
export function onwards(state, log, cases) {
  let s = act(state, { t: 'next' }, cases);
  while (s.phase !== 'end') {
    const l = log[s.n], cs = cases[s.n];
    if (comeback(s, cases)) { if (l.at.back) s = act(s, { t: 'back', how: l.at.back }, cases); else s.back = { at: s.n }; }
    for (const id of l.at.bought) { const d = cs.documents.find((x) => x.id === id); if (on(s, d) && (!d.paid || d.paid <= s.money)) { s.bought.push(id); s.money -= d.paid || 0; } }
    if (l.declined) s = act(s, { t: 'decline' }, cases);
    else {
      const m = marks(s, cs); s.found = l.at.found.filter((id) => { const x = cs.links.find((y) => y.id === id); return m.includes(x.a) && m.includes(x.b); });
      s.asked = l.at.asked.filter((id) => { const q = cs.questions.find((x) => x.id === id); return on(s, q) && (!q.needs || s.found.includes(q.needs)); });
      s.offer = l.at.offer; s.phase = 'verdict';
      const v = { ...l.verdict }; for (const p of cs.parts) { const o = options(s, p); if (!o.some((x) => x.id === v[p.id])) v[p.id] = o[0].id; }
      s = act(s, { t: 'verdict', ...v }, cases); if (s.phase === 'explain') s = act(s, { t: 'explain', how: l.at.how || 'explain' }, cases);
    }
    s = act(s, { t: 'next' }, cases);
  }
  return s;
}
const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x), list = (x, ok) => Array.isArray(x) && x.every(ok), num = Number.isFinite;
const trusty = (x) => obj(x) && WHO.every((w) => num(x[w]));
/** Whether a stored game can be played on. A save may be old, cut short or edited by hand: anything that the screens would trip over is refused here. */
export function valid(s, cases) {
  if (!obj(s) || s.v !== SAVE_VERSION || !Number.isInteger(s.seed) || !PHASES.includes(s.phase) || !Number.isInteger(s.n) || s.n < 0 || (s.phase === 'end' ? s.n !== cases.length : !cases[s.n])) return false;
  const cs = cases[s.n], ids = (l) => (x) => l.some((y) => y.id === x), verdict = (c, v) => obj(v) && c.parts.every((p) => ids(p.options)(v[p.id])) && ids(c.reasons)(v.reason) && (v.words === undefined || words(v.words) === v.words);
  const letters = (c, l) => list(l, (e) => typeof e === 'string') && l.length > 0 && l.filter((e) => c.events[e]).length > 0, vars = (x) => obj(x) && Object.values(x).every((y) => num(y) || typeof y === 'string');
  const desk = (c, x) => list(x.found, ids(c.links)) && list(x.asked, ids(c.questions)) && list(x.bought, ids(c.documents)) && (x.offer === null || !!c.offer?.options[x.offer]), city = (x) => num(x.money) && trusty(x.trust) && obj(x.flags) && obj(x.world);
  const past = (l, i) => obj(l) && !!cases[i] && l.case === cases[i].id && (l.declined ? l.verdict === null : verdict(cases[i], l.verdict) && l.p === principle(cases[i], l.verdict)) && letters(cases[i], l.events) && vars(l.vars) && (l.at === undefined || (obj(l.at) && city(l.at) && desk(cases[i], l.at)));   // before 1.0.1 there was no at
  return city(s) && list(s.log, (l) => past(l, s.log.indexOf(l))) && s.log.length === s.n + (s.phase === 'after' ? 1 : 0)
    && (!cs || (desk(cs, s) && (s.talk === null || ids(cs.questions)(s.talk)))) && (s.phase !== 'offer' || !!cs.offer) && (s.phase === 'explain' ? verdict(cs, s.verdict) && !!echo(s, cs) : s.phase === 'after' && !s.log.at(-1).declined ? verdict(cs, s.verdict) : s.verdict === null)
    && (s.phase !== 'after' || (obj(s.result) && letters(cs, s.result.events) && vars(s.result.vars) && num(s.result.income) && num(s.result.living) && obj(s.result.before) && num(s.result.before.money) && trusty(s.result.before.trust)))
    && (s.seen === undefined || obj(s.seen)) && (s.notes === undefined || (obj(s.notes) && Object.values(s.notes).every((x) => typeof x === 'string')))
    && (!s.guest || (obj(s.guest) && Number.isInteger(s.guest.i) && s.guest.i >= 0 && s.guest.i < TRIFLES && Number.isInteger(s.guest.o) && s.guest.o >= 0 && s.guest.o < ANSWERS))
    && (!s.back || (obj(s.back) && Number.isInteger(s.back.at) && (!s.back.how || (['change', 'keep'].includes(s.back.how) && s.back.at < cases.length && !!s.log[s.back.i] && cases[s.back.i].back?.[s.back.k]?.who === s.back.who))));
}
