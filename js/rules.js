// The rules of Tertius. No DOM, no Date, no Math.random: state in, new state out.
// State is plain JSON, so saving is JSON.stringify and a test can walk every path.

export const SAVE_VERSION = 2;
const START = { money: 2000, trust: { sureguard: 50, ironhold: 50, people: 50 } };
const clamp = (n) => Math.max(0, Math.min(100, n));
const copy = (o) => JSON.parse(JSON.stringify(o));

/** Deterministic roll 0..1 for a named moment, so a reload never changes what happens. */
export function roll(seed, name) {
  let h = 2166136261 ^ seed;
  for (const c of name) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

export function newGame(seed, cs) {
  return { v: SAVE_VERSION, case: cs.id, seed: seed >>> 0, phase: 'arrival', ...copy(START), found: [], bought: false, asked: [], talk: null, offer: null, verdict: null, result: null };
}

/** Questions that can be asked now: the plain ones, and those a found contradiction has opened. */
export const questions = (s, cs) => cs.questions.filter((q) => (!q.needs || s.found.includes(q.needs)) && !s.asked.includes(q.id));
export const questionsLeft = (s, cs) => cs.maxQuestions - s.asked.length;
export const documents = (s, cs) => cs.documents.filter((d) => !d.paid || s.bought);
export const linkOf = (cs, a, b) => cs.links.find((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));

/** Every legal action except the many combinations of a verdict. */
export function actions(s, cs) {
  const out = [];
  if (s.phase === 'arrival') out.push({ t: 'accept' }, { t: 'decline' });
  if (s.phase === 'file' || s.phase === 'hearing') {
    out.push({ t: 'go', to: s.phase === 'file' ? 'hearing' : 'file' }, { t: 'close' }, { t: 'decline' });
    if (!s.bought && s.money >= cs.recording) out.push({ t: 'buy' });
  }
  if (s.phase === 'file') {
    const marks = documents(s, cs).flatMap((d) => d.marks);
    for (const l of cs.links) if (!s.found.includes(l.id) && marks.includes(l.a) && marks.includes(l.b)) out.push({ t: 'link', a: l.a, b: l.b });
  }
  if (s.phase === 'hearing' && questionsLeft(s, cs) > 0) for (const q of questions(s, cs)) out.push({ t: 'ask', q: q.id });
  if (s.phase === 'offer') for (const o of cs.offers) out.push({ t: 'offer', o });
  return out;
}
export function* verdicts(s, cs) {
  for (const share of cs.shares) for (const damage of cs.damages) for (const duty of duties(s, cs)) for (const reason of cs.reasons) yield { share, damage, duty, reason: reason.id };
}
export const duties = (s, cs) => cs.duties.filter((d) => !d.needs || s.found.includes(d.needs)).map((d) => d.id);

export function act(state, a, cs) {
  const s = copy(state);
  const legal = a.t === 'verdict'
    ? s.phase === 'verdict' && cs.shares.includes(a.share) && cs.damages.includes(a.damage) && duties(s, cs).includes(a.duty) && cs.reasons.some((r) => r.id === a.reason)
    : actions(s, cs).some((x) => JSON.stringify(x) === JSON.stringify(a));
  if (!legal) throw new Error(`Illegal action ${JSON.stringify(a)} in ${s.phase}`);
  switch (a.t) {
    case 'accept': s.phase = 'file'; break;
    case 'decline': decline(s, cs); break;
    case 'go': s.phase = a.to; break;
    case 'buy': s.bought = true; s.money -= cs.recording; break;
    case 'link': s.found.push(linkOf(cs, a.a, a.b).id); break;
    case 'ask': s.asked.push(a.q); s.talk = a.q; break;
    case 'close': s.phase = 'offer'; break;
    case 'offer': s.offer = a.o; s.phase = 'verdict'; break;
    case 'verdict': s.verdict = { share: a.share, damage: a.damage, duty: a.duty, reason: a.reason }; settle(s, cs); break;
  }
  return s;
}

const move = (s, who, by) => { s.trust[who] = clamp(s.trust[who] + by); };

function decline(s, cs) {
  s.money -= cs.living;
  const ironhold = roll(s.seed, 'declined') < 0.5;
  move(s, 'people', -8); move(s, 'sureguard', -3); move(s, 'ironhold', -3);
  s.result = { declined: true, events: [ironhold ? 'declined-force' : 'declined-libra'], theo: ironhold ? 'guards' : 'dark', cafe: 'lit', income: 0, final: 0 };
  s.phase = 'after';
}

/** How well a reason carries the verdict. Not a score of justice: only of how hard the ruling is to knock down. */
export function reasoning(s, cs) {
  const r = cs.reasons.find((x) => x.id === s.verdict.reason);
  const fits = r.fits.includes(s.verdict.share);
  const proved = r.proof.some((p) => s.asked.includes(p) || s.found.includes(p) || (p === 'recording' && s.bought));
  const cut = s.verdict.damage !== cs.damages[0];
  const bill = cut ? s.found.includes('door') : !s.found.includes('door');
  return { fits, proved, bill, points: (fits ? 1 : 0) + (proved ? 1 : 0) + (bill ? 1 : 0) };
}

function settle(s, cs) {
  const v = s.verdict, full = cs.damages[0], ev = [];
  const award = Math.round((v.damage * v.share) / 100);
  const why = reasoning(s, cs);
  let final = award, theo = 'lit', cafe = 'lit', income = cs.fee;

  // 1. Whoever dislikes a badly reasoned ruling takes it to Codex, the third court.
  const pleased = award >= full * 0.8;
  const appellant = why.points <= 1 ? (award > full / 2 ? 'sureguard' : 'ironhold') : null;
  let overturned = false;
  if (appellant) {
    overturned = why.points === 0 || roll(s.seed, 'codex') < 0.6;
    ev.push(appellant === 'sureguard' ? 'appeal-sureguard' : 'appeal-ironhold', overturned ? 'codex-overturns' : 'codex-upholds');
    if (overturned) { final = Math.round(cs.damages[1] / 2); move(s, 'people', -10); } else move(s, 'people', 4);
  }

  // 2. Sureguard pays what stands. Sometimes it pays and quietly drops the arbiter.
  if (final > 0) {
    ev.push(v.duty === 'parts' ? 'theo-parts' : 'theo-pays');
    if (final === full) { theo = 'dark'; if (roll(s.seed, 'sureguard-list') < 0.5) { ev.push('sureguard-drops'); move(s, 'sureguard', -14); } else move(s, 'sureguard', -6); }
  } else ev.push('theo-free');
  if (!overturned) move(s, 'sureguard', award <= full / 2 ? 7 : -2);

  // 3. Ironhold accepts, grumbles, or collects the rest itself. A sound ruling lowers the odds of force. It never removes them.
  if (final >= full * 0.8) { ev.push('ironhold-content'); move(s, 'ironhold', 8); }
  else {
    const odds = 0.7 - 0.12 * why.points + (v.duty === 'van' ? 0.12 : 0) - (overturned || appellant ? 0.1 : 0);
    if (roll(s.seed, 'force') < odds) {
      const stand = roll(s.seed, 'stand') < 0.5;
      ev.push('ironhold-force', stand ? 'force-stands' : 'force-paid');
      theo = 'guards'; move(s, 'ironhold', -8); move(s, 'people', stand ? -2 : -8);
    } else { ev.push('ironhold-accepts'); move(s, 'ironhold', -4); move(s, 'people', 6); }
  }
  if (final <= cs.damages[1] / 4) { cafe = 'dark'; ev.push('iris-closes'); }
  if (v.duty === 'van') { ev.push('van-ignored'); move(s, 'people', 5); move(s, 'ironhold', -5); }

  // 4. What was said to Ironhold's man behind closed doors.
  if (s.offer === 'later' && pleased) { ev.push('contract'); income += cs.advance; move(s, 'ironhold', 6); }
  if (s.offer === 'later' && roll(s.seed, 'leak') < (pleased ? 0.7 : 0.35)) { ev.push('leak'); move(s, 'sureguard', -12); move(s, 'people', -12); }
  if (s.offer === 'tell') { ev.push('told'); move(s, 'people', 8); move(s, 'sureguard', 4); move(s, 'ironhold', -6); }
  if (s.offer === 'no') move(s, 'ironhold', -2);

  // 5. Some of what really happened comes out later. Some never does.
  ev.push(s.bought ? 'truth-paint' : 'truth-recording');
  s.money += income - cs.living;
  s.result = { declined: false, events: ev, award, final, overturned, theo, cafe, income, why };
  s.phase = 'after';
}

export function valid(s, cs) {
  return !!s && s.v === SAVE_VERSION && s.case === cs.id && ['arrival', 'file', 'hearing', 'offer', 'verdict', 'after'].includes(s.phase)
    && Array.isArray(s.found) && Array.isArray(s.asked) && s.trust && Number.isFinite(s.money) && (s.phase !== 'after' || !!s.result);
}
