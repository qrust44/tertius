// The rules of Tertius. No DOM, no Date, no Math.random: state in, new state out.
// State is plain JSON, so saving is JSON.stringify and a test can walk every path.
// `cases` is the ordered list from js/cases/index.js; state.n says which of them lies on the desk.

export const SAVE_VERSION = 5;
export const WHO = ['sureguard', 'ironhold', 'pennywatch', 'people'];
/** What looking brings in, so that there is something to buy evidence with. Both sides leave a deposit that they tell the truth: whoever is caught in a contradiction loses a part of it. Whoever has looked at everything at the place itself is paid for the walk, and work in the evening is paid as well. The last case has only one side and nobody pays for it. */
export const CAUGHT = 150, WALK = 100, NIGHT = 300;
export const LIVING = 900;   // rent and food, paid at the end of every day
/** Whose client comes back. */
const SIDE = { theo: 'sureguard', iris: 'ironhold', rufus: 'pennywatch', nora: 'sureguard' };
const PHASES = ['arrival', 'file', 'hearing', 'offer', 'verdict', 'explain', 'after', 'end'];
const clamp = (n) => Math.max(0, Math.min(100, n));
const copy = (o) => JSON.parse(JSON.stringify(o));
export const dawn = () => fresh();
const fresh = () => ({ phase: 'arrival', found: [], bought: [], asked: [], talk: null, offer: null, verdict: null, result: null, said: [] });

/** Deterministic roll 0..1 for a named moment, so a reload never changes what happens. */
export function roll(seed, name) {
  let h = 2166136261 ^ seed;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
export const newGame = (seed) => ({ v: SAVE_VERSION, seed: seed >>> 0, n: 0, money: 2000, trust: Object.fromEntries(WHO.map((w) => [w, 50])), flags: {}, log: [], world: { theo: 'lit', cafe: 'lit' }, seen: {}, notes: {}, guests: [], back: null, ...fresh() });

/** The trail: how much somebody has noticed about the one nobody asks about. Counted from finished days only, so that nothing changes in the middle of a day.
 *  One for every question about him, every answer Silas was pressed for, every trace of his that was looked at, every newspaper that was found and every question to Ada about him, two for every night that wasn't slept through. */
export const SIGNS = { coat: 'nail', kitchen: 'wall', television: 'lamp', tables: 'under', jaw: 'leaflet', tree: 'trunk' };
export const OPENS = 18, SILENT = 15;   // from here on there is a fifteenth day; from here on Silas doesn't pick up on the fourteenth
export function trail(s) {
  const past = s.log.length; let n = 0;
  for (const l of s.log) n += (l.at?.said || []).filter((x) => /^(heard|phone)-/.test(x)).length + ((l.at?.bought || []).includes(SIGNS[l.case]) ? 1 : 0);
  for (let d = 1; d <= past; d++) { if (s.seen?.[`paper-${d}`] !== undefined) n++; if (s.flags[`night${d}`]) n += 2; }
  for (const k of ['toy-ladder', 'toy-tape', 'toy-drawer']) if (s.seen?.[k] < past) n++;
  return n + (s.guests || []).filter((g) => g.i === null && g.o === 2 && g.day <= past).length;
}
/** Texts, questions and papers can depend on what was decided before: when: 'flag', '!flag' or a list where everything has to hold. '@5' holds from a trail of five on, '!@5' below it. */
export const on = (s, x) => !x.when || [x.when].flat().every((w) => { const no = w[0] === '!', f = no ? w.slice(1) : w; return no !== (f[0] === '@' ? trail(s) >= +f.slice(1) : !!s.flags[f]); });
export const documents = (s, cs) => cs.documents.filter((d) => on(s, d) && ((!d.paid && !d.at) || s.bought.includes(d.id))).map((d) => ({ ...d, rows: d.rows.filter((r) => on(s, r)) }));
export const marks = (s, cs) => documents(s, cs).flatMap((d) => d.rows.flatMap((r) => [...r.en.matchAll(/\[\[(\w+)\|/g)].map((m) => m[1])));
export const forSale = (s, cs) => cs.documents.filter((d) => on(s, d) && d.paid && !s.bought.includes(d.id));
/** Traces lying at the place itself: free, but somebody has to look. */
export const traces = (s, cs) => cs.documents.filter((d) => on(s, d) && d.at);
/** What has been earned by looking so far in this case: { caught, walk }. */
export function dug(s, cs) { const all = traces(s, cs); return { caught: cs.third ? 0 : CAUGHT * s.found.filter((id) => cs.links.find((l) => l.id === id)?.against).length, walk: !cs.third && all.length && all.every((d) => s.bought.includes(d.id)) ? WALK : 0 }; }
const gain = (s, cs) => { const d = dug(s, cs); return d.caught + d.walk; };
/** What opens further questions and options: a contradiction that was found, or something that was said. */
const keys = (s) => [...s.found, ...(s.said || [])];
export const questions = (s, cs) => cs.questions.filter((q) => on(s, q) && (!q.needs || keys(s).includes(q.needs)) && !s.asked.includes(q.id));
/** How one can go on after the answer that has just been given. One of them, then the others are gone. */
export const replies = (s, cs) => { const q = s.phase === 'hearing' && cs.questions.find((x) => x.id === s.talk), l = q?.more || []; return l.some((r) => (s.said || []).includes(r.id)) ? [] : l.filter((r) => on(s, r)); };
/** Three things add up over the whole game: how often somebody asked about the one nobody asks about (heard), made two people speak to each other (talk) and didn't let Silas slip away on the phone (phone). */
const ADDS = { heard: ['listens', 5], talk: ['joins', 5], phone: ['pressed', 3] };
function tell(s, id) { (s.said ||= []).push(id); const kind = id.split('-')[0], x = ADDS[kind]; if (!x) return; s.flags[`n_${kind}`] = (s.flags[`n_${kind}`] || 0) + 1; if (s.flags[`n_${kind}`] >= x[1]) s.flags[x[0]] = true; }
/** The days on which one can ask Silas once more, and from what trail on: the answer is an ordinary one. */
export const CALLS = { 4: 3, 6: 5, 7: 6, 9: 0, 10: 8, 11: 9, 12: 0 };
export const questionsLeft = (s, cs) => cs.maxQuestions - s.asked.length;
export const linkOf = (cs, a, b) => cs.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
/** A part of a verdict, or one option of it, may make sense only after another choice: if(v) looks at the parts above it. needs names what has to be found first; of a list one is enough. */
const known = (found, p) => !p.needs || [p.needs].flat().some((x) => found.includes(x));
const shown = (found, p, v) => (!p.if || p.if(v)) && known(found, p);
export const asked = (s, cs, v) => cs.parts.filter((p) => shown(keys(s), p, v));
export const options = (s, part, v = {}) => part.options.filter((o) => on(s, o) && (!o.needs || keys(s).includes(o.needs)) && (!o.if || o.if(v)));
/** The same choices without those that no longer apply: a changed mind higher up takes the lower ones with it. */
export function tidy(s, cs, v) {
  const out = {}; for (const p of cs.parts) if (shown(keys(s), p, out) && options(s, p, out).some((o) => o.id === v[p.id])) out[p.id] = v[p.id];
  for (const k of ['reason', 'words']) if (v[k] !== undefined) out[k] = v[k]; return out;
}

/** An earlier verdict in a similar case that people will hold the arbiter to. */
export const echo = (s, cs) => { const e = cs.echo && s.log.find((l) => l.case === cs.echo && l.p && !l.revised); return e && cs.reasons.some((r) => r.p === e.p) ? e : null; };
/** Whether today's reason really goes against the earlier one: the old reason would have carried this verdict as well and another one was given. A verdict of a different kind needs a different reason and nobody wonders. That somebody lied or proved nothing belongs to one case only, so it is never held against the arbiter. Twice in a game is enough. */
const OWN = ['honest', 'proof'];
export function clash(s, cs, v) {
  const e = echo(s, cs), p = principle(cs, v); if (!e || e.overturned || e.p === p || OWN.includes(e.p) || OWN.includes(p) || s.log.filter((l) => l.at.how).length > 1) return null;
  return cs.reasons.find((r) => r.p === e.p).fits(v) ? e : null;
}

/** What the player adds to the first verdict of all, if anything. Nobody mentions it until the last case (`wrote`). One line, no longer than fits on a wall, always with a full stop. */
export const WORDS = 90;
export const words = (x) => { const w = typeof x === 'string' ? [...x.replace(/[\p{C}\s]+/gu, ' ').trim()].slice(0, WORDS).join('').trim() : ''; return !w || /[.!?…]["“”'’‘)]?$/.test(w) ? w : `${w}.`; };
/** Ada from upstairs comes on the same three evenings in every game with a trifle, always other ones. On two more she comes only to somebody who has noticed something, with what she wanted to ask from the beginning. { day, i } or null; i is the trifle, or null. */
export const NIGHTS = [1, 2];   // the evenings on which something can be done instead of sleeping (js/nights.js)
export const TRIFLES = 5, ANSWERS = 3, EVENINGS = [2, 5, 9, 12, 14], ASKS = { 12: 11, 14: OPENS };
export function visitor(s, cases) {
  const day = cases[s.n]?.day, k = EVENINGS.indexOf(day); if (s.phase !== 'after' || k < 0 || s.guests.some((g) => g.day === day) || trail(s) < (ASKS[day] || 0)) return null;
  const order = Array.from({ length: TRIFLES }, (_, i) => i).sort((a, b) => roll(s.seed, `trifle${a}`) - roll(s.seed, `trifle${b}`)); return { day, i: k < 3 ? order[k] : null };
}

/** Once in a game, on the first morning from a certain day on when it is possible, one of the sides comes back with a new paper: { i, k, real } or null. cases[i].back[k] is the visit. */
export function comeback(s, cases) {
  if (s.back || s.phase !== 'arrival' || cases[s.n].day < 7 + Math.floor(roll(s.seed, 'back') * 3) || cases[s.n].day > 11) return null;
  const all = s.log.flatMap((l, i) => (l.verdict && !l.overturned && cases[i].back ? [[i, cases[i].back.findIndex((b) => b.lost(l.verdict) && on(s, b))]] : [])).filter(([, k]) => k >= 0);
  if (!all.length) return null; const [i, k] = all[Math.floor(roll(s.seed, 'whose') * all.length)]; return { i, k, real: roll(s.seed, 'paper') < .5 };
}

/** Which line in another hand stands on the notebook page of case n: the number of the text, or null. */
export const NOTES = 1200;
export const stray = (n) => ({ 2: 0, 4: 1, 6: 2, 14: 3 })[n] ?? null;

/** Every legal action except the many combinations of a verdict. */
export function actions(s, cases) {
  const cs = cases[s.n], out = [];
  if (comeback(s, cases)) return [{ t: 'back', how: 'change' }, { t: 'back', how: 'keep' }];
  if (s.phase === 'arrival') { out.push({ t: 'accept' }, { t: 'decline' }); if (trail(s) >= (CALLS[cs.day] ?? Infinity) && !(s.said || []).length) out.push({ t: 'phone' }); }
  if (s.phase === 'file' || s.phase === 'hearing') {
    out.push({ t: 'go', to: s.phase === 'file' ? 'hearing' : 'file' }, { t: 'close' }, { t: 'decline' });
    for (const d of forSale(s, cs)) if (s.money >= d.paid) out.push({ t: 'buy', d: d.id });
  }
  if (s.phase === 'file') for (const d of traces(s, cs)) if (!s.bought.includes(d.id)) out.push({ t: 'look', d: d.id });
  if (s.phase === 'file') { const m = marks(s, cs); for (const l of cs.links) if (!s.found.includes(l.id) && m.includes(l.a) && m.includes(l.b)) out.push({ t: 'link', a: l.a, b: l.b }); }
  if (s.phase === 'hearing' && questionsLeft(s, cs) > 0) for (const q of questions(s, cs)) out.push({ t: 'ask', q: q.id });
  for (const r of replies(s, cs)) out.push({ t: 'reply', r: r.id });
  if (s.phase === 'offer') for (const o of Object.keys(cs.offer.options)) out.push({ t: 'offer', o });
  if (s.phase === 'explain') out.push(...['explain', 'mistake', 'silent'].map((how) => ({ t: 'explain', how })));
  if (visitor(s, cases) !== null) for (let o = 0; o < ANSWERS; o++) out.push({ t: 'guest', o });
  if (s.phase === 'after' && NIGHTS.includes(cs.day) && !s.flags[`night${cs.day}`]) out.push({ t: 'night' });
  if (s.phase === 'after') out.push({ t: 'next' });
  return out;
}
export function* verdicts(s, cs) {
  const go = function* (i, v) {
    if (i === cs.parts.length) { for (const r of cs.reasons) yield { ...v, reason: r.id }; return; }
    const p = cs.parts[i]; if (!shown(keys(s), p, v)) yield* go(i + 1, v); else for (const o of options(s, p, v)) yield* go(i + 1, { ...v, [p.id]: o.id });
  };
  yield* go(0, {});
}
/** Every part that is asked has an answer, no other part has one, and there is a reason. */
const whole = (cs, v, found, opts) => cs.parts.every((p) => (shown(found, p, v) ? opts(p).some((o) => o.id === v[p.id]) : v[p.id] === undefined)) && cs.reasons.some((r) => r.id === v.reason);
const legalVerdict = (s, cs, v) => whole(cs, v, keys(s), (p) => options(s, p, v));

export function act(state, a, cases) {
  const s = copy(state), cs = cases[s.n], { t: _, ...v } = a;
  const legal = a.t === 'verdict' ? s.phase === 'verdict' && legalVerdict(s, cs, v) : actions(s, cases).some((x) => JSON.stringify(x) === JSON.stringify(a));
  if (!legal) throw new Error(`Illegal action ${JSON.stringify(a)} in ${s.phase}`);
  const had = gain(s, cs);
  switch (a.t) {
    case 'guest': s.guests.push({ ...visitor(s, cases), o: a.o }); break;
    // both answers cost something: the fee and the weight of the old reason, or the trust of those who saw the paper
    case 'back': { const b = comeback(s, cases), l = s.log[b.i], q = cases[b.i].back[b.k], who = q.who; for (const f of [...(q.forgets || []), ...(a.how === 'change' ? q.undoes || [] : [])]) s.flags[f] = false; s.back = { ...b, at: s.n, who, how: a.how }; const move = (w, by) => { s.trust[w] = clamp(s.trust[w] + by); };
      if (a.how === 'change') { l.revised = true; s.money -= cases[b.i].fee; } else { move('people', -7); if (SIDE[who]) move(SIDE[who], -6); } break; }
    case 'accept': s.phase = 'file'; break;
    case 'decline': finish(s, cases, 'refuse'); break;
    case 'go': s.phase = a.to; break;
    case 'buy': s.bought.push(a.d); s.money -= cs.documents.find((d) => d.id === a.d).paid; break;
    case 'look': s.bought.push(a.d); s.money += gain(s, cs) - had; break;
    case 'link': s.found.push(linkOf(cs, a.a, a.b).id); s.money += gain(s, cs) - had; break;
    case 'ask': s.asked.push(a.q); s.talk = a.q; break;
    case 'reply': tell(s, a.r); break;
    case 'phone': tell(s, `phone-${cs.day}`); break;
    case 'close': s.phase = cs.offer ? 'offer' : 'verdict'; break;
    case 'offer': s.offer = a.o; s.phase = 'verdict'; break;
    case 'verdict': { v.words = words(v.words); if (!v.words) delete v.words; s.verdict = v; if (clash(s, cs, v)) s.phase = 'explain'; else finish(s, cases, 'settle'); break; }
    case 'explain': finish(s, cases, 'settle', a.how); break;
    case 'night': s.flags[`night${cs.day}`] = true; s.money += NIGHT; break;   // changes no verdict, only what one can ask later and what one can afford
    case 'next': { const g = s.guests.find((x) => x.day === cs.day); if (g && g.i === null) s.flags[`ada${g.day}${'abc'[g.o]}`] = true;   // what Ada was told on her last two evenings comes back in the last case
      s.n++; Object.assign(s, fresh()); s.world = { theo: s.flags.theoOut ? 'dark' : 'lit', cafe: 'lit' };
      if (s.n === cases.length - 2) s.flags.silent = trail(s) >= SILENT;
      if (!more(s, cases)) s.phase = 'end'; else if (s.n === cases.length - 1) summon(s); break; }
  }
  return s;
}
/** Whether another day begins after s.n days. The last one is there only for those who have found enough; s.last: played again the way it was (onwards). */
const more = (s, cases) => s.n < cases.length - 1 || (s.n === cases.length - 1 && (s.last ?? trail(s) >= OPENS));
/** What Ada brings along to the last hearing from the verdicts so far. */
function summon(s) { const h = habit(s); for (const f of Object.keys(s.flags)) if (f.startsWith('habit')) delete s.flags[f]; s.flags[`habit_${h ? h.p : 'none'}`] = true; s.flags.wrote = !!s.log[0].verdict?.words; }
/** A game that ended a day early, and the missing traces were found later on a visit to one of the days: its last day, or null. */
export function belated(state, cases) { if (state?.phase !== 'end' || state.n !== cases.length - 1 || trail(state) < OPENS) return null; const s = { ...copy(state), ...fresh() }; summon(s); return s; }
const principle = (cs, v) => cs.reasons.find((r) => r.id === v.reason).p;

/** How well a reason carries the verdict. Not a score of justice: only of how hard the ruling is to knock down. */
export function reasoning(s, cs) {
  const r = cs.reasons.find((x) => x.id === s.verdict.reason), has = (id) => s.asked.includes(id) || s.found.includes(id) || s.bought.includes(id);
  const fits = r.fits(s.verdict), proved = r.proof.some(has), sound = cs.sound(s.verdict, has);
  return { fits, proved, sound, points: +fits + +proved + +sound };
}

/** What a case may use when it works out its consequences (settle, refuse). */
function kit(s, cs, res) {
  const has = (id) => s.asked.includes(id) || s.found.includes(id) || s.bought.includes(id) || s.offer === id || (s.said || []).includes(id);
  const k = {
    v: s.verdict, offer: s.offer, flags: s.flags, trust: s.trust, has, why: s.verdict ? reasoning(s, cs) : null,
    // flip: a case whose late truth this player has already read goes the other way in the next game (see TRUTHS in app.js)
    roll: (name) => { const r = roll(s.seed, `${cs.id}:${name}`); return name === 'truth' && s.flip?.includes(cs.id) ? 1 - r : r; },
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
  const cs = cases[s.n], before = { money: s.money, trust: { ...s.trust } }, at = copy({ money: s.money, trust: s.trust, flags: s.flags, world: s.world, found: s.found, asked: s.asked, bought: s.bought, offer: s.offer, said: s.said || [], how: explained || null, back: s.back?.at === s.n ? s.back.how : null }), res = { events: [], income: 0, living: 0, vars: {}, overturned: false, declined: how === 'refuse' }, k = kit(s, cs, res);
  if (explained) {
    const e = echo(s, cs), good = k.why.points >= 2, more = s.log.some((l) => l.at.how === explained); res.vars.old = e.case;
    // the same way out a second time is worth less, and somebody else writes about it
    if (explained === 'explain') { k.ev(!good ? 'turned-weak' : more ? 'turned-explained-again' : 'turned-explained'); k.move('people', good ? (more ? -3 : -1) : -5); }
    else if (explained === 'mistake') { k.ev(more ? 'turned-mistake-again' : 'turned-mistake'); k.move('people', more ? -6 : 2); for (const a of ['ironhold', 'sureguard', 'pennywatch']) k.move(a, more ? -5 : -3); }
    else { k.ev(more ? 'turned-again' : 'turned'); k.move('people', more ? -9 : -6); }
  }
  cs[how](k); const late = res.events.filter((e) => cs.events[e]?.late); res.events = [...res.events.filter((e) => !late.includes(e)), ...late];
  res.living = LIVING;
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
  if (f.joins && s.trust.people >= 40) return 'talk';
  if ((habit(s)?.times || 0) >= 5 && s.trust.people >= 45) return 'law';
  return s.trust.people >= 62 ? 'tables' : 'quarrel';
}
function powerEnd(s) { const f = s.flags; return f.racket ? 'tax' : f.boycott ? 'boycott' : f.pact ? 'same' : f.ruleSigned ? 'bell' : f.courtLibra ? 'libra' : f.ironPaid ? 'paid' : 'same'; }

/** How the arbiter ends up. None of them is marked as winning. */
export function ending(s) {
  if (s.log.filter((l) => l.declined).length >= 7) return 'away';
  if (s.trust.people < 32) return 'empty';
  if (s.flags.bound && s.trust.ironhold >= 45) return 'house';
  if (s.flags.lampsYou) return 'lamp';
  if (s.flags.doorOpen) return 'open';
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
  const next = (x) => { const d = cases[x.n].day; return act(NIGHTS.includes(d) && log[x.n + 1]?.at.flags[`night${d}`] ? act(x, { t: 'night' }, cases) : x, { t: 'next' }, cases); };   // the same evenings as before
  let s = next({ ...state, last: log.length === cases.length });
  while (s.phase !== 'end') {
    const l = log[s.n], cs = cases[s.n];
    if (comeback(s, cases)) { if (l.at.back) s = act(s, { t: 'back', how: l.at.back }, cases); else s.back = { at: s.n }; }
    const due = gain({ ...s, found: l.at.found, bought: l.at.bought }, cs);   // what was found that day paid for some of it
    for (const id of l.at.bought) { const d = cs.documents.find((x) => x.id === id); if (on(s, d) && (!d.paid || d.paid <= s.money + due)) { s.bought.push(id); s.money -= d.paid || 0; } }
    const said = l.at.said || []; if (said.includes(`phone-${cs.day}`)) tell(s, `phone-${cs.day}`);
    const m = marks(s, cs); s.found = l.at.found.filter((id) => { const x = cs.links.find((y) => y.id === id); return m.includes(x.a) && m.includes(x.b); }); s.money += gain(s, cs);
    if (l.declined) s = act(s, { t: 'decline' }, cases);
    else {
      s.asked = l.at.asked.filter((id) => { const q = cs.questions.find((x) => x.id === id); if (!on(s, q) || (q.needs && !keys(s).includes(q.needs))) return false; const r = q.more?.find((x) => said.includes(x.id) && on(s, x)); if (r) tell(s, r.id); return true; });
      s.offer = l.at.offer; s.phase = 'verdict';
      const v = {}; for (const p of cs.parts) { if (!shown(keys(s), p, v)) continue; const o = options(s, p, v); v[p.id] = o.some((x) => x.id === l.verdict[p.id]) ? l.verdict[p.id] : o[0].id; }
      v.reason = l.verdict.reason; if (l.verdict.words) v.words = l.verdict.words;
      s = act(s, { t: 'verdict', ...v }, cases); if (s.phase === 'explain') s = act(s, { t: 'explain', how: l.at.how || 'explain' }, cases);
    }
    s = next(s);
  }
  delete s.last; return s;
}
const obj = (x) => !!x && typeof x === 'object' && !Array.isArray(x), list = (x, ok) => Array.isArray(x) && x.every(ok), num = Number.isFinite;
const trusty = (x) => obj(x) && WHO.every((w) => num(x[w]));
/** Whether a stored game can be played on. A save may be old, cut short or edited by hand: anything that the screens would trip over is refused here. */
export function valid(s, cases) {
  if (!obj(s) || s.v !== SAVE_VERSION || !Number.isInteger(s.seed) || !PHASES.includes(s.phase) || !Number.isInteger(s.n) || s.n < 0 || (s.phase === 'end' ? ![cases.length - 1, cases.length].includes(s.n) : !cases[s.n])) return false;
  const cs = cases[s.n], ids = (l) => (x) => l.some((y) => y.id === x), told = (c, x) => list(x || [], (id) => id === `phone-${c.day}` || c.questions.some((q) => q.more?.some((r) => r.id === id))), verdict = (c, v, x) => obj(v) && list(x?.found, ids(c.links)) && told(c, x.said) && whole(c, v, keys(x), (p) => p.options) && (v.words === undefined || words(v.words) === v.words);
  const letters = (c, l) => list(l, (e) => typeof e === 'string') && l.length > 0 && l.filter((e) => c.events[e]).length > 0, vars = (x) => obj(x) && Object.values(x).every((y) => num(y) || typeof y === 'string');
  const desk = (c, x) => list(x.found, ids(c.links)) && list(x.asked, ids(c.questions)) && list(x.bought, ids(c.documents)) && told(c, x.said) && (x.offer === null || !!c.offer?.options[x.offer]), city = (x) => num(x.money) && trusty(x.trust) && obj(x.flags) && obj(x.world);
  const past = (l, i) => obj(l) && !!cases[i] && l.case === cases[i].id && (l.declined ? l.verdict === null : verdict(cases[i], l.verdict, l.at) && l.p === principle(cases[i], l.verdict)) && letters(cases[i], l.events) && vars(l.vars) && obj(l.at) && city(l.at) && desk(cases[i], l.at);
  return city(s) && list(s.log, (l) => past(l, s.log.indexOf(l))) && s.log.length === s.n + (s.phase === 'after' ? 1 : 0)
    && (!cs || (desk(cs, s) && (s.talk === null || ids(cs.questions)(s.talk)))) && (s.phase !== 'offer' || !!cs.offer) && (s.phase === 'explain' ? verdict(cs, s.verdict, s) && !!echo(s, cs) : s.phase === 'after' && !s.log.at(-1).declined ? verdict(cs, s.verdict, s) : s.verdict === null)
    && (s.phase !== 'after' || (obj(s.result) && letters(cs, s.result.events) && vars(s.result.vars) && num(s.result.income) && num(s.result.living) && obj(s.result.before) && num(s.result.before.money) && trusty(s.result.before.trust)))
    && (s.seen === undefined || obj(s.seen)) && (s.flip === undefined || list(s.flip, (x) => cases.some((c) => c.id === x))) && (s.notes === undefined || (obj(s.notes) && Object.values(s.notes).every((x) => typeof x === 'string')))
    && list(s.guests, (g) => obj(g) && EVENINGS.includes(g.day) && (g.day < 12 ? Number.isInteger(g.i) && g.i >= 0 && g.i < TRIFLES : g.i === null) && Number.isInteger(g.o) && g.o >= 0 && g.o < ANSWERS)
    && (!s.back || (obj(s.back) && Number.isInteger(s.back.at) && (!s.back.how || (['change', 'keep'].includes(s.back.how) && s.back.at < cases.length && !!s.log[s.back.i] && cases[s.back.i].back?.[s.back.k]?.who === s.back.who))));
}
