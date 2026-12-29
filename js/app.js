import cases from './cases/index.js';
import WHO from './people.js';
import { CALLER, DAYS, TIPS, COMMON, ENDINGS, STREETS, POWERS, MORNING, ROUTINE, FATES, PLACES, SENDERS, FILMS, LAST, LAMPS, FLATS, UNSEEN, THEEND, ADS, MARQUEE, WATCH, SEEN, DAILY, TOWN } from './story.js';
import { HEADS, SMALL, AIR } from './paper.js';
import { TRIFLES, ADDS, TALKS, RETURNED, STRAY } from './visits.js';
import * as R from './rules.js';
import { T, VERSION } from './ui.js';
import * as scene from './scene.js';
import * as movie from './film.js';
import { LINES, TINTS, NAMED } from './lines.js';
import { HEADS as MOUTHS } from './heads.js';
import { TASKS, search } from './search.js';
import { NIGHTS, play as perform, soon as fetchNight, thing } from './nights.js';
import { TOYS, WORDS, open as openToy } from './toys.js';
import { FOLEY } from './foley.js';
import { lasts } from './synth.js';
import { sfx, say, foley, foresee, duck, wake, weather, around, toggle, mood, off, tune, station, STATIONS } from './sound.js';
import { ADDRESSES, COFFEE, LIBERA } from './support.js';

const $ = (s, e = document) => e.querySelector(s), KEY = 'tertius.save', LANG = 'tertius.lang', ENDS = 'tertius.ends', TRUTHS = 'tertius.truths';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: play without saving */ } } };
let lang = ['en', 'cs'].includes(store.get(LANG)) ? store.get(LANG) : ((navigator.languages || [navigator.language])[0] || '').toLowerCase().startsWith('cs') ? 'cs' : 'en';
let s = load(), title = true, pick = null, note = '', draft = {}, lastView = '';
let stage = 'day', arr = 0, seat = '', butt = false, mail = 0, call = 0, again = false, looking = false, trace = '', near = '', spied = new Set(), talkAt = 0, just = '', busy = false, binder = false, page = 0, reading = 0, what = null, trip = null, dark = null, toy = null;   // where we are inside a scene; not saved
let cs = cases[Math.min(s?.n ?? 0, cases.length - 1)], day = DAYS[cs.day];

function load() { try { const x = JSON.parse(store.get(KEY)); return R.valid(x, cases) ? { seen: {}, notes: {}, back: null, ...x } : null; } catch { return null; } }
const t = (k, v = {}) => fill(T[k][lang === 'cs' ? 1 : 0], v);
const SIGN = { Ironhold: 'M1 1h1v2h2V1h1v2h2V1h1v7H6V6H3v2H1z', Sureguard: 'M4 0h1v1h2v1h1v1h1v2H5v3H4v1H3V8h1V5H0V3h1V2h1V1h2z', Pennywatch: 'M3 0h3v1h1v1h1v5H7v1h1v1H1V8h1V7H1V2h1V1h1zM3 2v5h3V2zM4 3h1v3H4z' };
const sign = (a) => `<svg viewBox="0 0 9 9" aria-hidden="true"><path fill-rule="evenodd" d="${SIGN[a]}"/></svg>`;
/** An agency is never just a word in a sentence: it gets its colour and sign. */
const signs = (x) => x.replace(/(Ironhold|Sureguard|Pennywatch)(em|u|a|e|i)?(’s)?/g, (w, a) => `<span class="ag ${a}">${sign(a)}${w}</span>`);
/** {words} is the one sentence the player added to the first verdict. Typed by hand, so always through esc(). */
const mine = () => esc(s?.log[0]?.verdict?.words || '').replace(/[[{]/g, (m) => `&#${m.charCodeAt()};`);
const c = (o, v) => signs(fill(typeof o === 'string' ? o : o[lang], { words: mine(), ...v }).replace(/(\d) (?=\d{3})/g, '$1\u00a0'));
const plain = (o) => (typeof o === 'string' ? o : o[lang]);
const fill = (x, v = {}) => x.replace(/\{(\w+)\}/g, (_, k) => (typeof v[k] === 'number' ? num(v[k]) : v[k]));
const num = (n) => n.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB').replace(/\s/g, '\u00a0');
const btn = (k, label, cls = '', attr = '') => `<button type="button" data-k="${k}" class="${cls}" ${attr}>${label}</button>`;
const marks = (x) => x.replace(/\[\[(\w+)\|(.+?)\]\]/g, (_, id, w) => {
  const hit = cs.links.some((l) => s.found.includes(l.id) && (l.a === id || l.b === id));
  return `<span role="button" tabindex="0" data-k="mark:${id}" class="mark${hit ? ' hit' : ''}" aria-pressed="${pick === id}">${w}</span>`;
});
const esc = (x) => x.replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[m]);
const quote = (x) => (lang === 'cs' ? `„${x}“` : `“${x}”`);
/** Whose side somebody is on, always the same chip next to the name. */
const chip = (who) => (WHO[who].agency ? signs(WHO[who].agency) : `<span class="ag none">${t('noAgency')}</span>`);
const photo = (who, size = 1, mood = 'calm') => `<span class="photo p${size}" style="background-image:url(img/${who}-${mood}.png)" aria-hidden="true"></span>`;
/** Who the case is between and what they want. In the file a click on somebody goes straight to them. */
const parties = (go) => [...new Set([...cs.seats, cs.absent].filter(Boolean))].map((w) => { const p = person(w, w === cs.absent ? `<em>${t('absent')}</em>` : cs.absent && w === cs.seats[1] ? `<em>${t('witness')}</em>` : `<em>${t('wants')}: ${plain(cs.wants[w])}</em>`); return go && cs.seats.includes(w) ? btn(`visit:${w}`, p, 'visit', `title="${t('question', { n: WHO[w].name })}"`) : p; }).join('');
const clashes = (go) => `<ul>${s.found.map((f) => { const l = cs.links.find((x) => x.id === f), text = `<p>${c(l.text)}${l.against ? `<br><span class="fine">${t('againstWho')}: <b>${WHO[l.against].name}</b> ${chip(l.against)}${cs.third ? '' : ` · +${R.CAUGHT} ${t('marks')}`}</span>` : ''}</p>`; return `<li>${l.against ? photo(l.against) : ''}${text}${go ? btn(`show:${f}`, t('showIn'), 'small') : ''}</li>`; }).join('')}</ul>`;
const person = (who, more = '') => `<span class="person">${photo(who)}<span><b>${WHO[who].name}</b> ${chip(who)}${more}</span></span>`;
/** Money is something in the hand: notes and coins, shown only when it moves. */
const COIN = '<path d="M2 0h4v1h1v1h1v4H7v1H6v1H2V7H1V6H0V2h1V1h1z" fill="#605e5b"/><path d="M2 1h4v1h1v4H6v1H2V6H1V2h1z" fill="#d9d0bb"/><path d="M4 2h2v1H5v2h1v1H4V5H3V3h1z" fill="#26262b"/>';   // a nokt: a round coin with a crescent on it
const cash = (n) => { const o = []; let left = Math.max(0, n), x = 0, x0 = 1; for (const [v, cls] of [[1000, 'n'], [500, 'h'], [100, 'c']]) while (left >= v && o.length < 14) { left -= v; o.push(cls === 'c' ? `<g transform="translate(${x} 5)">${COIN}</g>` : `<g transform="translate(${x} ${cls === 'n' ? 0 : 2})"><path d="M0 0h22v12H0z" fill="#26262b"/><path d="M1 1h20v10H1z" fill="${cls === 'n' ? '#d9d0bb' : '#a9a294'}"/><path d="M10 3h3v1h-1v4h1v1h-3V8H9V4h1zM3 3h2v2H3zM17 7h2v2h-2z" fill="#605e5b"/></g>`); x += cls === 'c' ? 6 : 8; if (o.length) x0 = x + (cls === 'c' ? 3 : 14); } return `<svg class="cash" viewBox="0 0 ${x0} 14" width="${x0 * 3}" height="42" aria-hidden="true">${o.join('')}</svg>`; };
function note4coat() { document.querySelector('.toast')?.remove(); $('.onair')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); e.innerHTML = `<i class="folded" aria-hidden="true"></i><span><b>${t('press')}</b><br>${t('blankFront')}</span>`; document.body.append(e); setTimeout(() => e.remove(), 6000); }
function toast(from, to) { document.querySelector('.toast')?.remove(); const e = document.createElement('div'); e.className = 'toast'; e.setAttribute('role', 'status'); $('.onair')?.remove(); e.innerHTML = `${cash(to)}<span><s>${num(from)}</s> <b>${num(to)}</b> ${t('marks')}</span>`; document.body.append(e); const n = $('.desk .note')?.getBoundingClientRect(); if (n?.height) e.style.top = `${Math.round(n.bottom) + 10}px`;   // never over the line that says what was found
  setTimeout(() => e.remove(), 3200); }
/** Notes left by Silas: each one lies there through the case in which it was first needed. */
/** Money that came in for looking around: a coin and the purse, a moment after what was found. */
const earned = (had, late = 300) => { if (s.money <= had) return; const now = s.money; setTimeout(() => { sfx('coin'); toast(had, now); }, still.matches ? 0 : late); };
const tip = (k) => { if (!s) return ''; s.seen[k] ??= s.n; return s.seen[k] === s.n ? hint(t('tip'), c(TIPS[k])) : ''; };
const hint = (name, text) => `<aside class="tip"><b>${name}</b><p>${text}</p></aside>`;

const RAIN = { rain: .85, fog: .2, clear: 0, storm: 1 };
/** How many of the fourteen lamps still burn. One goes out every night. */
const lit = () => (s?.phase !== 'end' ? 15 - cs.day : s.flags.lampsStreet || s.flags.lampsYou ? 14 : s.flags.lampsFew || s.flags.lampsIron ? 5 : 0), GREY = ['mend', 'glass', 'greet', 'waits'];
const sky = () => ({ sky: day.sky, rain: RAIN[day.sky] });
const wax = () => (s.phase === 'arrival' ? 3 : Math.max(0, Math.min(3, R.questionsLeft(s, cs)))), desk = () => ({ kind: 'desk', case: cs.id, ...sky(), wax: wax(), label: t('scDesk') });
/** What the two have put on the table so far: [name, seat]. */
const laid = (lines = cs.arrival.filter((a) => R.on(s, a))) => { const put = lines.filter((a) => a.puts), o = put.map((a) => [a.puts, Math.max(0, cs.seats.indexOf(a.who))]); o.fresh = !!lines.at(-1)?.puts && s.phase === 'arrival'; return o; };
const room = (o) => ({ kind: 'room', place: cs.place, sticker: cs.id === 'tax', ...(cs.place === 'office' ? { office: { things: R.office(s).things.filter((x) => x === 'poor'), clips: s.n } } : {}), ...sky(), wax: wax(), ...o });
/** The city remembers: who left, whose windows are dark, what is boarded up. */
const street = (o) => { const f = s?.flags || {}; return { ads: [...new Set([...ADS.filter(([k]) => f[k]).map(([, n]) => n), ...({ 4: [13], 8: [10], 12: [15] }[cs.day] || [])])], noIron: !!f.boycott, turn: (s?.n || 0) * 3 + 1, marquee: MARQUEE[cs.day], kind: 'street', day: true, theo: s?.world.theo === 'dark' || f.theoOut ? 'dark' : 'lit', cafe: s?.world.cafe || 'lit', guards: s?.world.theo === 'guards', gone: [f.theoOut && 'theo', f.rufusBroke && 'rufus', f.abelAlone && 'abel'].filter(Boolean), boards: f.rufusBroke, lit: lit(), watch: o.day === false && !o.look && s?.phase !== 'end' && !GREY.includes(o.cast) && o.shot?.look !== 'third' && s && (SEEN.includes(cs.day) || R.trail(s) >= cs.day) ? WATCH[cs.day] : 0, broken: f.hammer, cars: false, ...sky(), label: t('scAfter'), ...o }; };
/** A person across the table: they speak in a bubble, your lines lie on the table in front of you. */
const facing = (o) => { const p = WHO[o.who], q = o.react && WHO[o.react.who]; return { cls: 'talk', scene: room({ who: o.who, mood: o.mood, props: o.props || laid(), label: t('scWith', { n: p.name }) }), voice: o.voice === undefined ? o.who : o.voice, html: `<h1 class="vh">${o.title}</h1>
  <div class="says"><section class="bubble side-${p.agency || 'none'}"><p class="who"><b>${p.name}</b>${o.role ? `, ${c(p.role)}` : ''} ${chip(o.who)}</p>${o.react ? `<div class="react">${photo(o.react.who)}<p><b>${t('butts', { n: p.name })}</b><br>${q.name}: <i>${quote(o.react.say)}</i></p></div>` : ''}${o.you ? `<p class="you"><b>${t('you')}</b> ${o.you}</p>` : ''}<blockquote class="line">${quote(o.say)}</blockquote>${o.aside ? `<p class="aside">${o.aside}</p>` : ''}</section>${o.tip || ''}</div>
  <div class="table">${o.table}</div>` }; };
const night = () => ({ kind: 'room', look: true, dim: true, office: R.office(s), sky: 'rain', rain: .6, wax: 0, label: t('scNight') });
const slips = (body, cls = '') => `<div class="choices slips ${cls}">${body}</div>`;
const NOTE = '<path d="M4 1h7v8H8V7h1V3H6v7H3V8h1z"/>', HORN = '<path d="M1 4h2V3h1V2h1V1h1v10H5v-1H4V9H3V8H1zM8 4h1v4H8zM10 2h1v8h-1z"/>', SLASH = '<path class="cut" d="M0 11h1v-1h1V9h1V8h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0h1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0z"/>';
/** Note and loudspeaker for the corner; the words stay for screen readers and as a hint under the mouse. */
const icons = () => [['music', NOTE, off.music ? 'off' : 'on'], ['sound', HORN, off.sound ? 'off2' : 'on2']].map(([k, d, w]) => btn(`toggle:${k}`, `<svg viewBox="0 0 12 12" aria-hidden="true">${d}${off[k] ? SLASH : ''}</svg>`, 'icon', `aria-pressed="${!off[k]}" aria-label="${t(k)}" title="${t(k)}: ${t(w)}"`)).join('');
const langs = () => `<span class="langs" role="group" aria-label="${t('lang')}">${btn('lang:en', 'EN', 'small', `lang="en" aria-label="EN, English" title="English" aria-pressed="${lang === 'en'}"`)}${btn('lang:cs', 'CS', 'small', `lang="cs" aria-label="CS, Čeština" title="Čeština" aria-pressed="${lang === 'cs'}"`)}</span>`;
const hears = () => btn('toggle:music', `${t('music')}: ${t(off.music ? 'off' : 'on')}`, 'small', `aria-pressed="${!off.music}"`) + btn('toggle:sound', `${t('sound')}: ${t(off.sound ? 'off2' : 'on2')}`, 'small', `aria-pressed="${!off.sound}"`);
const phone = (k, label) => `<button type="button" data-k="${k}" class="phone"><i aria-hidden="true"></i><span>${label}</span></button>`;

const foot = () => `<footer><span>${t('made')} <a href="https://hrot.org"><img src="img/hrot-star.svg" alt="" width="13" height="18"> Hrot</a> ${t('and')}</span>${btn('support', `♥ ${t('support')}`, 'small')}<span>${t('version')} ${VERSION} · <a href="https://github.com/qrust44/tertius">${t('code')}</a></span></footer>`;

/** What makes one paper different from another. */
const EXTRA = { photo: () => '<img class="shot" src="img/photo.png" alt="" width="444" height="222">', statement: () => '<svg class="sign" viewBox="0 0 120 30" aria-hidden="true"><path d="M4 20C10 4 16 2 15 12S8 28 14 24 24 8 27 12 22 24 28 21 34 12 38 14 36 23 42 20 48 13 52 15 52 22 60 19 78 10 114 15"/></svg>' };


const row = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`;
const trust = (k, name) => { const v = s.trust[k], d = v - s.result.before.trust[k], n = Math.round(v / 10); return row(name, `<span class="pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span><span class="move ${d > 1 ? 'up' : d < -1 ? 'down' : ''}">${t(d > 1 ? 'up' : d < -1 ? 'down' : 'same')}</span>`); };
const reasonOf = (l) => cases.find((x) => x.id === l.case).reasons.find((r) => r.id === l.reason);
const FACES = ['iris', 'milo', 'rufus', 'abel', 'dario', 'theo'];
const name4 = (who) => (lang === 'cs' ? WHO[who].acc : WHO[who].name);

/** Cutscenes run once: the one of today, or the last one. */
let shot = 0;
/** The evening somebody is just living through: d the day, i the step of NIGHTS[d] (-1: the invitation), live the game, menu: played from the menu. */
const reelId = () => (dark ? `night${dark.d}-${dark.i}` : s.phase === 'end' ? 'end' : cs.day);
let cut = { key: '' };
/** What is said in a shot, and where it is. In the last film the shots from before come back without a word. */
const words = (q) => (q.quiet || !LINES[q.film]) ? [] : LINES[q.film];
/** h: what heads.js knows about it: the colour of the coat of whoever says it, if they aren't grey. */
const line = (l, h) => l.place ? `<p class="place">${c(l.place)}</p>` : `<p class="line ${h?.c || TINTS[l.who]} x${l.x}">${NAMED.includes(l.who) ? `<b>${WHO[l.who]?.name || CALLER.name}</b>` : ''}<span>${c(l.say)}</span></p>`;
/** The shots of a cutscene. An ending is put together: the pictures from before, a year in between, the agencies, the street, you, his lamps and his flat. */
function reel() {
  const key = `${s.seed}-${s.n}-${reelId()}`; if (cut.key === key) return cut.list; const f = R.fate(s);
  const list = dark ? NIGHTS[dark.d].steps[dark.i].film : s.phase === 'end' ? (s.n < cases.length ? [...LAST.short, FILMS[f.power], FILMS[f.street], FILMS[f.you], ...LAST.dark, THEEND] : [...LAST.before, FILMS[f.power], FILMS[f.street], FILMS[f.you], ...[...LAST.lamps, ...LAST.flat].filter((q) => R.on(s, q)), ...LAST.after, THEEND]) : FILMS[cs.day].filter((q) => R.on(s, q));
  cut = { key, list: list.map((q, i) => ({ ...q, first: !i, last: i === list.length - 1, over: !i && !dark && cs.day === 1 && s.phase !== 'end' })) }; return cut.list;
}
/** The newest thing in the office, one line on the leaf of the calendar. */
const news = () => { if (s.flags[`night${cs.day - 1}`] && NIGHTS[cs.day - 1]) return NIGHTS[cs.day - 1].morning; const there = R.office(s).things, k = Object.keys(MORNING).find((x) => there.includes(x) && [undefined, cs.day].includes(s.seen[`am-${x}`])); if (k) s.seen[`am-${k}`] = cs.day; return MORNING[k] || (ROUTINE[cs.day] && R.on(s, ROUTINE[cs.day]) ? ROUTINE[cs.day] : null); };
/** A year later it rains less and the days are lighter. */
const YEAR = { sky: 'rain', rain: .45, ads: [], marquee: 'THE LAST WORD' };

/** Who stands in front of your house at the end, for the look at the city behind the last letter. */
const YOU = { lamp: 'glass', open: 'waits', sought: 'queue', house: 'boxes', broke: 'suitcase', empty: 'nobody', divided: 'halves', away: 'locked' };
/** The parts of an ending in the order of their pictures in img/ends.png. */
const PARTS = [['you', ENDINGS, ['sought', 'house', 'broke', 'empty', 'divided', 'away', 'lamp', 'open']], ['street', STREETS, ['tables', 'law', 'names', 'gone', 'quarrel', 'talk']], ['power', POWERS, ['tax', 'boycott', 'bell', 'libra', 'paid', 'same']]];
const ORDER = ['sought', 'house', 'broke', 'empty', 'divided', 'away', 'tables', 'law', 'names', 'gone', 'quarrel', 'tax', 'boycott', 'bell', 'libra', 'paid', 'same', 'lamp', 'open', 'talk'], had = () => { try { const x = JSON.parse(store.get(ENDS)); return Array.isArray(x) ? x : []; } catch { return []; } };
const emblem = (id, seen = true) => `<i class="emblem" style="background-position:calc(var(--e)*${-52 * ORDER.indexOf(id)}px) calc(var(--e)*${seen ? 0 : -42}px)" aria-hidden="true"></i>`;
const letterOf = (l, id) => { const from = cases.find((x) => x.id === l.case), e = { ...COMMON, ...from.events }[id], old = cases.find((y) => y.id === l.vars?.old)?.title; return e && { e, text: c(e.text, { ...l.vars, old: old && plain(old) }) }; };
const ruling = (x, v) => c(x.summary(v)).replace(/\d{4,}/g, (n) => num(+n));
const coming = () => cs.arrival.filter((a) => R.on(s, a));
const fatesOf = (x) => FATES.map((g, i) => [g.find(([f]) => R.on(x, { when: f })), FACES[i]]).filter(([f]) => f);
const headline = (l) => HEADS[l.case].find(([e]) => l.events.includes(e));
/** A photograph in the paper: a still from tools/film/press.py, already in the greys of the print. */
const shotOf = (a) => `<figure class="press-photo" aria-hidden="true"><img src="img/press/${a.photo}.png" alt="" width="468" height="195"></figure>`;
/** Somebody who comes to the office without a case: the same table, whatever place today's case has. */
const visit = (o) => { const v = facing({ props: [], ...o }); v.scene = { ...v.scene, place: 'office', sticker: false, office: { things: [], clips: s.log.length } }; return v; };
/** Everything the evening paper of a day says, for the desk and for the picture somebody can keep. */
function edition(d) {
  const today = s.log.filter((l) => l.events && cases.find((x) => x.id === l.case).day === d), [w, ad, odd] = SMALL[d], came = s.back?.how && cases[s.back.at].day === d;
  return { arts: [...today].reverse().map((l) => { const x = cases.find((y) => y.id === l.case), h = headline(l); return { photo: h[3], head: h[1], text: h[2] }; }), w, ad, odd: came ? RETURNED[s.back.how] : odd, blank: SMALL[d][3], day: d };
}
/** The papers somebody has picked up. Whoever doesn't notice today's one has no paper in the evening. */
const found = (d) => s?.seen[`paper-${d}`] !== undefined, foundAll = () => Object.keys(DAYS).map(Number).filter((d) => (found(d) || (done() && gathered().includes(d))) && s.log.some((l) => l.events && cases.find((x) => x.id === l.case).day === d) && cases.findLastIndex((y) => y.day === d) < s.log.length);
/** Today's paper lies somewhere in the place of the case. Nothing points at it. */
const daily = (name) => { const q = DAILY[cs.day]; if (what || !q || found(cs.day) || !(q.look ? name === 'look' : ['arrival', 'hearing', 'offer'].includes(name))) return ''; return `<button type="button" class="daily" data-k="daily" data-at="${q.at}" style="--f:${q.f}" aria-label="${t('press')}"></button>`; };
/** Papers picked up in any game, also on a visit to an earlier day. */
const PAPERS = 'tertius.papers', stored = (k, ok) => { try { const x = JSON.parse(store.get(k)); return Array.isArray(x) ? x.filter(ok) : []; } catch { return []; } };
const gathered = () => [...new Set([...stored(PAPERS, (d) => DAYS[d]), ...Object.keys(s?.seen || {}).filter((k) => /^paper-\d+$/.test(k)).map((k) => +k.slice(6))])];
const papers = () => dialog(`<h2>${t('papers')}</h2><ul class="shelf dailies">${Object.keys(DAYS).map((d) => (foundAll().includes(+d) ? `<li>${btn(`reread:${d}`, `<i aria-hidden="true"></i><span>${c(DAYS[d].when)}</span>`, 'quiet')}</li>` : gathered().includes(+d) ? `<li><i aria-hidden="true"></i><span class="fine">${c(DAYS[d].when)}</span></li>` : `<li><i class="none" aria-hidden="true"></i><span class="vh">${t('notYet')}</span></li>`)).join('')}</ul>`, 'broad');
/** The last day whose paper has been found and read, 0 if none. */
const lastPaper = () => { if (!s || what) return 0; const d = foundAll(); return d.at(-1) || 0; };
/** The page of the notebook that belongs to case n, in the other hand. */
const otherHand = (n) => (R.stray(n) === null ? '' : `<p class="stray">${c(STRAY[R.stray(n)])}</p>`);
/** Nights somebody has lived through, in any game. */
const NIGHTLY = 'tertius.nights', nightsHad = () => stored(NIGHTLY, (d) => NIGHTS[d]);
const relic = (k) => (k.pic ? `<span class="relic">${thing(k.pic, 'big')}</span>` : `<span class="relic ticket">${c(k.paper).split(' / ').map((x) => `<span>${x}</span>`).join('')}</span>`);
const things = () => dialog(`<h2>${t('things')}</h2>${nightsHad().sort((a, b) => a - b).map((d) => { const k = NIGHTS[d].steps.find((x) => x.keep); return `<section class="kept">${relic(k)}<div><h3>${c(k.name)}</h3><p>${c(k.text)}</p></div></section>`; }).join('')}<p class="fine">${t('thingsP')}</p>`);
const LOGO = '<h1><img src="img/wordmark.png" alt="Tertius" width="621" height="198"><i aria-hidden="true"></i></h1>';
const SCREENS = {
  title: () => ({ cls: 'title', scene: { kind: 'street', title: true, sky: 'rain', theo: 'lit', cafe: 'lit', cars: true, rain: 1, lit: 14, watch: had().length ? 1062 : 0, label: t('scTitle') }, html: `
    <div class="top"><span class="hears">${icons()}</span>${langs()}</div>
    ${LOGO}
    <div class="go">${s ? phone('continue', t(s.phase === 'end' ? 'resumeEnd' : 'resume')) + btn('restart', t('again')) : phone('new', t('start'))}${btn('menu', t('menu'), 'left')}</div>
    ${foot()}` }),

  // a few pictures before a day begins and before the last letter
  film: () => { const q = reel()[shot]; return { cls: `film${q.logo ? ' logo' : ''}`, voice: null, movie: q, scene: null, html: `<h1 class="vh">${dark ? c(NIGHTS[dark.d].name) : s.phase === 'end' ? 'Tertius' : c(day.name)}</h1><div class="reel">${q.logo ? LOGO : ''}${q.door ? `<div class="knob">${btn('film', t('openDoor'), 'main next')}</div>` : `<button type="button" class="frame next" data-k="film" aria-label="${t('cont')}"></button>`}<div class="spoken" role="status">${still.matches ? words(q).map(line).join('') : ''}</div><button type="button" class="cut" data-k="skipfilm">${t('skipFilm')}</button></div>` }; },

  // what can be done in the evening instead of sleeping: an invitation, a game, and one thing that stays
  rest: () => { const all = Object.entries(TOYS).filter(([, x]) => x.since <= cs.day); return { cls: 'resting', scene: { ...night(), toys: all.map(([k]) => k) }, html: `<h1 class="vh">${t('restName')}</h1>
    ${all.map(([k, x]) => `<button type="button" class="spot lit ${x.since === cs.day ? 'fresh' : 'seen'}" data-k="toy:${k}" data-at="${x.at}"><i aria-hidden="true"></i><span>${c(x.name)}</span></button>`).join('')}
    <div class="overhead">${tip('rest')}</div><div class="under"><div class="choices row">${btn('tobed', t('nSleep'), 'main next')}</div></div>` }; },
  toy: () => ({ cls: 'resting toying', scene: { ...night(), toys: [] }, html: `<section class="toybox"><header><h1>${c(TOYS[toy.name].name)}</h1><p>${c(TOYS[toy.name].help)}</p>${btn('toyend', '', 'x', `aria-label="${t('toyEnd')}" title="${t('toyEnd')}"`)}</header>
    <div class="toyplay"></div><div class="toysay"><p class="toyline" role="status"></p><span class="toycount"></span><div class="toycard" hidden></div><div class="toykeys"></div></div></section>` }),
  dusk: () => { const n = NIGHTS[dark.d]; return { cls: 'dawn', scene: street({ day: false, focus: 941, mid: true, sky: 'rain', rain: .8 }), html: `<article class="leaf dusk"><p class="month">${c(DAYS[dark.d].when)}</p><h1><small>${t('night')}</small>${c(n.name)}</h1><p class="name">${c(n.call)}</p><div class="choices row">${btn('nightgo', c(n.go), 'main next')}${btn('nightend', t('nSleep'))}</div></article>` }; },
  night: () => { const n = NIGHTS[dark.d]; return { cls: 'film night', scene: null, html: `<h1 class="vh">${c(n.name)}</h1><div class="reel game"><div class="play"></div><div class="spoken" role="status"></div><div class="nightbar"><span class="hears">${icons()}</span>${btn('nightend', t(dark.menu ? 'backMenu' : 'nSleep'), 'small')}${btn('menu', t('menu'), 'small')}</div></div>` }; },
  gift: () => { const k = NIGHTS[dark.d].steps[dark.i]; return { cls: 'dawn', scene: street({ day: false, focus: 941, mid: true, sky: 'rain', rain: .8 }), html: `<article class="paper gift">${relic(k)}<h1>${c(k.name)}</h1><p>${c(k.text)}</p><div class="choices row">${btn('nightend', t('nPut'), 'main next')}</div></article>` }; },

  day: () => ({ cls: 'dawn', scene: street({ day: false, focus: 941, mid: true }), html: `<article class="leaf"><p class="month">${c(day.when)}</p><h1><small>${t('day', { n: '' })}</small>${cs.day}</h1><p class="name">${c(day.name)}</p>${news() ? `<p class="found-am">${c(news())}</p>` : ''}<div class="choices row">${btn('begin', t('begin'), 'main next')}${s.log.length ? btn('binder', t('binder')) : ''}</div></article>` }),

  call: () => { const spoken = day.call.filter((x) => R.on(s, x)), dead = !!spoken[call].dead, l = again ? { ...spoken[call], say: spoken[call].alt.say } : spoken[call], can = l.alt && !again && R.actions(s, cases).some((a) => a.t === 'phone'), end = call === spoken.length - 1; return { cls: `talk calling ${dead ? 'deadline' : ''}`, scene: { kind: 'room', phone: true, office: R.office(s), ...sky(), wax: 3, label: t('scEmpty') }, voice: dead ? null : 'silas', html: `<h1 class="vh">${t('phoneCall')}</h1>
    <div class="says wired"><section class="bubble wire">${dead ? '' : `<div class="head">${photo('silas')}<p class="who"><b>${CALLER.name}</b>, ${c(CALLER.role)}</p></div>`}<blockquote class="line">${dead ? c(l.say) : quote(c(l.say))}</blockquote></section></div>
    <div class="table">${slips(btn('say', c(l.ask), 'main next') + (can ? btn('phone', c(l.alt.ask)) : ''))}${end && !s.log.length ? '' : `<div class="choices row">${end ? '' : btn('skip', t('skip'), 'small')}${s.log.length ? btn('binder', t('binder'), 'small') : ''}</div>`}</div>` }; },

  cover: () => { const side = (who, k = '') => `<div class="party">${who === cs.absent ? '<span class="photo p2 empty" aria-hidden="true"></span>' : photo(who, 2)}<p><b>${WHO[who].name}</b> ${chip(who)}</p><p class="fine">${c(WHO[who].role)}</p>${k ? `<p class="fine"><b>${k}</b></p>` : `<p><b>${t('wants')}:</b> ${c(cs.wants[who])}</p>`}</div>`;
    return { cls: 'desk cover', scene: desk(), html: `<article class="folder"><p class="tab">${t('caseNo')} ${s.n + 1}</p><h1>${c(cs.title)}</h1><p class="about">${c(cs.about)}</p><div class="versus">${side(cs.seats[0])}<span class="vs">${cs.third ? '<span class="photo p2 empty" aria-hidden="true"></span>' : t('against')}</span>${side(cs.absent || cs.seats[1])}</div>${cs.absent ? `<p>${t('witness')}: ${WHO[cs.seats[1]].name} ${chip(cs.seats[1])} · ${WHO[cs.absent].name} ${t('absent')}</p>` : ''}<dl>${row(t('where'), c(PLACES[cs.place]))}${row(t('fee'), `${num(cs.fee)} ${t('marks')}`)}</dl><div class="choices row">${btn('meet', t('open'), 'main next')}</div></article>` }; },

  arrival: () => { const lines = coming(), a = lines[arr], end = arr === lines.length - 1; return facing({ ...a, title: c(cs.title), props: laid(lines.slice(0, arr + 1)), role: lines.findIndex((x) => x.who === a.who) === arr, say: c(a.say, a.v), tip: end ? hint(t('how'), c(cs.terms)) : '', table: slips(end ? btn('accept', t('accept'), 'main') + btn('decline', t('decline')) : btn('next', t('cont'), 'main next')) }); },

  look: () => { const all = R.traces(s, cs), done = all.filter((d) => s.bought.includes(d.id)), d = all.find((x) => x.id === trace);
    return { cls: 'looking', scene: cs.site === 'street' ? street({ day: false, look: true, focus: cs.focus || 936, cars: false }) : room({ look: true, mid: (Math.min(...all.map((d) => d.at[0])) + Math.max(...all.map((d) => d.at[0]))) / 2, label: t('scPlace') }), html: `<h1 class="vh">${t('look')}</h1>
    <div class="lamplight" aria-hidden="true"></div>${near ? `<section class="closer" aria-label="${c(all.find((x) => x.id === near).spot)}"><p class="ask4">${c(TASKS[`${cs.id}.${near}`].tip)}</p><div class="hole"></div>${btn('leaveit', t('leaveIt'), 'small')}</section>` : ''}
    ${near ? '' : all.map((x) => `<button type="button" class="spot ${done.includes(x) ? 'seen' : ''} ${spied.has(x.id) || done.includes(x) ? 'lit' : ''}" data-k="look:${x.id}" data-at="${x.at}"><i aria-hidden="true"></i><span>${c(x.spot)}</span></button>`).join('')}
    <div class="under ${cs.site === 'street' ? 'beside' : ''}" ${near ? 'hidden' : ''}>${d ? `<article class="paper trace"><h2>${c(d.title)}</h2>${d.rows.map((r) => `<p>${c(r).replace(/\[\[\w+\|(.+?)\]\]/g, '<b>$1</b>')}</p>`).join('')}</article>` : tip('look')}<div class="choices row"><span class="count">${done.length === all.length && R.dug(s, cs).walk ? t('lookPaid', { n: R.WALK }) : t('lookHelp', { n: done.length, m: all.length })}</span>${btn('open', t('openFile'), done.length === all.length ? 'main next' : '')}</div></div>` }; },

  file: () => { const sale = R.forSale(s, cs), paid = sale.length && tip('buy'); return { scene: desk(), cls: `desk ${s.n ? '' : 'teach'}`, html: `
    <header class="sides"><h1>${t('file')}: ${c(cs.title)}</h1>${parties(true)}</header>
    ${tip(cs.third ? (s.found.length ? 'joined' : 'third') : s.found.length ? 'linked' : pick ? 'picked' : 'file') || `<p class="lead">${t(cs.third ? 'joinHelp' : 'fileHelp')}</p>`}<p class="note" role="status">${note}</p>
    <div class="papers">${R.documents(s, cs).filter((d) => !d.small).map((d) => `<article class="paper doc-${d.id} by-${d.by && WHO[d.by].agency || 'none'}">${d.by ? `<p class="by">${t('from')} <b>${WHO[d.by].name}</b> ${chip(d.by)}</p>` : `<p class="by">${t('neutral')}</p>`}<h2>${c(d.title)}</h2>${d.id === 'photo' ? EXTRA.photo() : ''}${d.rows.map((r) => `<p>${marks(c(r))}</p>`).join('')}${d.note ? `<p class="margin">${c(d.note)}</p>` : ''}${d.id === 'statement' ? EXTRA.statement() : ''}</article>`).join('')}
      ${R.documents(s, cs).some((d) => d.small) ? `<article class="paper place by-none"><p class="by">${t('neutral')}</p><h2>${t('fromPlace')}</h2>${R.documents(s, cs).filter((d) => d.small).map((d) => `<p><b>${c(d.title)}:</b> ${d.rows.map((r) => c(r)).join(' ')}</p>`).join('')}</article>` : ''}
      ${sale.map((d) => `<article class="offer-doc"><p class="by">${t('forSale')}</p><p>${c(d.sale)}</p>${cash(d.paid)}${btn(`buy:${d.id}`, t('buy', { n: d.paid }), '', s.money < d.paid ? 'disabled' : '')}${s.money < d.paid ? `<p class="fine">${t('poor')}</p>` : ''}</article>`).join('')}<svg class="strings" aria-hidden="true"></svg></div>${paid || ''}
    ${s.found.length ? `<section class="found"><h2>${t(cs.third ? 'joinedN' : 'foundN', { n: s.found.length })}</h2>${clashes(true)}</section>` : ''}
    <div class="choices row stick">${btn('go:hearing', t('toHearing'), 'main')}${R.traces(s, cs).length ? btn('around', t('lookAgain')) : ''}${btn('decline', t('decline'))}</div>` }; },

  hearing: () => {
    const q = cs.questions.find((x) => x.id === s.talk), left = R.questionsLeft(s, cs), list = R.questions(s, cs); if (!cs.seats.includes(seat)) seat = cs.seats[0];
    const other = cs.seats.find((x) => x !== seat), here = q && q.who === seat;
    const more = R.replies(s, cs), after = butt && q?.more?.find((x) => s.said?.includes(x.id));
    if (after) return facing({ ...after, title: t('hearing'), you: c(after.ask), say: c(after.say), table: slips(btn('heard', t('cont'), 'main next')) });
    if (q && butt) return !more.length ? facing({ ...q.then, title: t('hearing'), say: c(q.then.say), react: { who: q.who, say: plain(q.say) }, table: slips(btn('heard', t('cont'), 'main next')) }) : facing({ ...q.then, title: t('hearing'), say: c(q.then.say), react: { who: q.who, say: plain(q.say) }, table: slips(more.map((x) => btn(`reply:${x.id}`, c(x.ask), 'fresh')).join('') + btn('heard', t('enough'), 'quiet-slip next'), 'many') });
    const before = s.asked.length ? `<details><summary>${t('said')}</summary><div>${s.asked.map((id) => { const x = cs.questions.find((y) => y.id === id); return `<p><b>${t('askWho', { n: WHO[x.who].name })}</b> ${c(x.ask)}<br><b>${WHO[x.who].name}:</b> ${c(x.say)}<br><i>${t('butts', { n: WHO[x.then.who].name })}: ${c(x.then.say)}</i></p>`; }).join('')}</div></details>` : '';
    const mine = list.filter((x) => x.who === seat), nav = `<div class="choices row">${left ? btn('turn', t('turn', { n: name4(other) })) : ''}${btn('go:file', t('toFile'))}${btn('close', t('end'), left ? '' : 'main')}${before}</div>`;
    if (here && fresh) return facing({ ...q, title: t('hearing'), you: c(q.ask), say: c(q.say), table: slips(btn('then', t('cont'), 'main next')) });
    return facing({ who: seat, mood: here ? q.mood : 'calm', title: t('hearing'), voice: fresh ? seat : null, say: left ? t(seat === cs.seats[0] ? 'listen' : 'listen2') : '…', aside: left ? '' : t('noneLeft'), tip: left ? tip('hearing') : '',
      table: `${left ? `<p class="asking"><b>${t('askWho', { n: WHO[seat].name })}</b> ${chip(seat)} <span>${t('left', { n: left })}</span></p>${mine.length ? slips(mine.map((x) => btn(`ask:${x.id}`, c(x.ask), x.needs || x.when ? 'fresh' : '')).join(''), 'many') : `<p class="asking">${t('nothing')}</p>`}` : ''}${nav}` });
  },

  offer: () => facing({ ...cs.offer, title: t('offer'), role: true, say: c(cs.offer.say), aside: '', tip: hint(t('offer'), c(cs.offer.aside)), table: slips(Object.keys(cs.offer.options).map((o) => btn(`offer:${o}`, c(cs.offer.options[o]))).join('')) }),

  verdict: () => { const d = draft, open = R.asked(s, cs, d), parts = open.every((p) => d[p.id] !== undefined), full = parts && d.reason, r = cs.reasons.find((x) => x.id === d.reason);
    const w = full && R.reasoning({ ...s, verdict: d }, cs), opt = (k, v, label) => btn(`set:${k}:${v}`, label, 'opt', `aria-pressed="${String(d[k]) === String(v)}"`), group = (nm, body, cls = '') => `<fieldset class="${cls || ''}"><legend>${nm}</legend><div class="opts">${body}</div></fieldset>`;
    return { scene: desk(), cls: 'desk judge', html: `${what ? hint(t('ten'), what.was.log[what.i].declined ? t('ifNone') : `${t('ifWas')} ${ruling(cs, what.was.log[what.i].verdict)} <i>${quote(c(reasonOf(what.was.log[what.i]).text))}</i>`) : tip('verdict')}<article class="paper verdict"><h1>${t('verdict')}: ${c(cs.title)}</h1>
    ${open.map((p) => group(c(p.name), R.options(s, p, d).map((o) => opt(p.id, o.id, c(o.text))).join(''), p.cls)).join('')}
    ${group(t('vReason'), cs.reasons.map((x) => opt('reason', x.id, c(x.text))).join(''))}
    ${s.n ? '' : `<label class="words"><b>${t('wordsAsk')}</b><input type="text" maxlength="${R.WORDS}" value="${esc(d.words || '')}" autocomplete="off" spellcheck="false"></label>`}
    <div class="sealing"><p role="status">${parts ? `<b>${ruling(cs, d)}</b> ` : ''}${full ? t(w.fits ? (w.proved ? 'backed' : 'unbacked') : 'unfit') : t('vMissing')}</p>${btn('seal', `<img src="img/seal.png" alt="" width="90" height="90"><span>${t('seal')}</span>`, 'seal', full ? '' : 'disabled')}</div></article>` }; },

  explain: () => { const e = R.echo(s, cs), old = cases.find((x) => x.id === e.case); return { scene: desk(), cls: 'desk judge', html: `<article class="paper verdict"><h1>${t('explainH')}</h1><p>${t('echo', { n: c(old.title) })}</p><p class="law">${c(reasonOf(e).text)}</p><p>${t('now')}</p><p class="law">${c(cs.reasons.find((x) => x.id === s.verdict.reason).text)}</p><div class="choices row">${btn('explain:explain', t('explain'), 'main')}${btn('explain:mistake', t('mistake'))}${btn('explain:silent', t('silent'))}</div></article>` }; },

  after: () => { const r = s.result, id = r.events[mail], e = { ...COMMON, ...cs.events }[id];
    if (e) { const from = typeof e.from === 'string' ? e.from : e.from.en, [x, who] = SENDERS[from] || SENDERS['Street News'], flip = x > 1100, ag = SIGN[from] ? from : null, kind = from === 'Street News' ? 'news' : ag || ['Codex', 'Libra'].includes(from) ? 'office' : from === 'No signature' ? 'typed' : 'hand', text = letterOf({ case: cs.id, vars: r.vars }, id).text;
      return { cls: `mail ${flip ? 'flip' : ''}`, voice: null, scene: street({ focus: x, flip, sender: who, late: e.late }), tags: [...new Set([who, ...cs.seats])].filter(Boolean), html: `<h1 class="vh">${t('after')}</h1><article class="letter ${kind} ${ag || ''}">${kind === 'hand' ? '<i class="post" aria-hidden="true"></i>' : ''}<p class="when">${t(e.late ? 'week' : 'after')}</p><header>${who && !ag ? photo(who, 2, 'calm') : ag ? `<span class="crest">${sign(ag)}</span>` : ''}<h2>${ag ? ag : plain(e.from)}${who && !ag ? ` ${chip(who)}` : ''}</h2></header><p class="line">${text}</p><div class="foot">${btn('letter', t(mail < r.events.length - 1 ? 'nextLetter' : what ? 'ifSum' : 'sum'), 'main next')}<span>${mail + 1}/${r.events.length}</span></div></article>${mail ? '' : tip('after')}` }; }
    const got = R.dug(s, cs), spent = s.bought.map((b) => cs.documents.find((d) => d.id === b)?.paid || 0).reduce((a, b) => a + b, 0);
    return { cls: 'mail', scene: street({ focus: 941 }), tags: cs.seats, html: `<article class="letter ledger"><p class="when">${c(cs.title)}</p><h1>${t('law')}</h1>${r.declined ? `<p>${t('lawNone')}</p>` : `<p class="law">${c(cs.reasons.find((x) => x.id === s.verdict.reason).text)}</p><p class="fine">${t('lawP')}</p>`}
    <h2>${t('trust')}</h2><dl>${trust('people', t('people'))}${trust('ironhold', signs('Ironhold'))}${trust('sureguard', signs('Sureguard'))}${cs.day > 3 ? trust('pennywatch', signs('Pennywatch')) : ''}</dl>
    <h2>${t('purse')}</h2><div class="have">${cash(s.money)}<span><b>${num(s.money)}</b> ${t('marks')}</span></div><dl>${r.income ? row(t('pFee'), `+${num(r.income)}`) : ''}${got.caught ? row(t('pCaught'), `+${num(got.caught)}`) : ''}${got.walk ? row(t('pWalk'), `+${num(got.walk)}`) : ''}${spent ? row(t('pBuy'), `−${num(spent)}`) : ''}${r.living ? row(t('pLiving'), `−${num(r.living)}`) : ''}</dl>
    <div class="foot">${found(cs.day) ? btn('evening', t('toPaper'), 'main next') : btn('onward', t(cases[s.n + 1] ? 'endDay' : 'toEnd'), 'main next')}</div></article>` }; },

  // the evening paper: the last thing of every day. It knows only what the street knows.
  press: () => { const d = reading || cs.day, { arts, w, ad, odd, blank } = edition(d), art = (a, i) => `<article class="col${i ? '' : ' lead1'}"><h2>${c(a.head)}</h2><div class="story">${shotOf(a)}<p>${c(a.text)}</p></div></article>`;
    return { cls: 'press', voice: null, scene: desk(), html: `<div class="sheet d${d}"><header><span>${c(DAYS[d].when)}</span><h1>${t('press')}</h1><span>${t('edition')}</span></header><div class="cols">${arts.map(art).join('')}${blank ? `<article class="col blank"><h2>${c(blank)}</h2></article>` : ''}</div>
    <div class="strip"><section><h3>${t('weather')}</h3><p>${c(w)}</p></section><section><h3>${t('ads')}</h3><p>${c(ad)}</p></section><section><h3>${t('brief')}</h3><p>${c(odd)}</p></section></div></div>
    <div class="choices row">${reading ? btn('putback', t('finish'), 'main next') : btn('onward', t(cases[s.n + 1] ? 'endDay' : 'finish'), 'main next')}</div>` }; },

  // Ada from upstairs: a trifle, one sentence, a word about the neighbour, good night. On the last two evenings only what she really wants to know
  guest: () => { const g = s.guests.find((y) => y.day === cs.day), v = g || R.visitor(s, cases), plainly = v.i === null, x = plainly ? TALKS[v.day] : TRIFLES[v.i], ask = talkAt >= x.say.length - 1;
    const adds = g && !plainly && R.on(s, ADDS[g.day]); if (g && !plainly && talkAt === 0) return visit({ who: 'ada', mood: 'smile', title: t('visit'), you: c(x.options[g.o].text), say: c(x.options[g.o].reply), table: slips(btn(adds ? 'more' : 'onward', t('good'), 'main next')) });
    if (g && !plainly) return visit({ who: 'ada', mood: 'away', title: t('visit'), say: c(ADDS[g.day]), table: slips(btn('onward', t('good'), 'main next')) }); if (g) return visit({ who: 'ada', mood: g.o === 1 ? 'away' : 'calm', title: t('visit'), you: c(x.options[g.o].text), say: c(x.options[g.o].reply), table: slips(btn('onward', t('good'), 'main next')) });
    return visit({ who: 'ada', mood: plainly ? (talkAt ? 'nervous' : 'away') : talkAt ? 'calm' : 'smile', role: !talkAt, title: t('visit'), say: c(x.say[talkAt]), table: slips(ask ? x.options.map((o, i) => btn(`guest:${i}`, c(o.text))).join('') : btn('more', t('cont'), 'main next'), ask ? 'many' : '') }); },

  // a side comes back with a new paper: first what they say, then the paper next to the old verdict, then what they say to the answer
  back: () => { const b = s.back || R.comeback(s, cases), l = s.log[b.i], x = cases[b.i], q = x.back[b.k], about = `${t('backAbout')}: ${plain(x.title)}`;
    if (s.back) return visit({ who: q.who, mood: s.back.how === 'change' ? 'smile' : 'away', title: t('back'), you: t(s.back.how), say: c(q[s.back.how === 'change' ? 'changed' : 'kept']), table: slips(btn('done', t('next'), 'main next')) });
    if (!talkAt) return visit({ who: q.who, mood: q.mood, role: true, title: t('back'), say: c(q.say), aside: about, table: slips(btn('more', t('show'), 'main next')) });
    return { scene: desk(), cls: 'desk judge', html: `${hint(t('back'), t('backTip', { n: x.fee }))}<article class="paper trace new"><p class="by">${t('from')} <b>${WHO[q.who].name}</b> ${chip(q.who)}</p><h2>${c(q.title)}</h2>${q.rows.map((r) => `<p>${c(r)}</p>`).join('')}</article><article class="paper verdict"><h1>${t('verdict')}: ${c(x.title)}</h1><p>${t('backSaid')} <b>${ruling(x, l.verdict)}</b></p><p class="law">${c(reasonOf(l).text)}</p><div class="choices row">${btn('back:change', t('change'))}${btn('back:keep', t('keep'))}</div></article>` }; },

  // ten past two: one verdict written differently, and what would have followed from it
  whatif: () => ({ cls: 'mail archive', voice: null, scene: night(), html: `<div class="binder"><article class="leafs"><p class="when">${t('ten')}</p><h1>${t('sleepless')}</h1><p class="fine">${t('sleepless2')}</p><ul class="again">${s.log.map((l, i) => [l, i]).filter(([l]) => l.at).map(([l, i]) => { const x = cases.find((y) => y.id === l.case); return `<li>${btn(`retry:${i}`, `<b>${c(x.title)}</b><span>${l.declined ? t('lawNone') : ruling(x, l.verdict)}</span>`)}</li>`; }).join('')}</ul><div class="foot">${btn('wake', t('ifBack'), 'main')}</div></article></div>` }),
  compare: () => { const { was, then, i } = what, a = R.fate(was), b = R.fate(then), x = cases[i], old = was.log[i], neu = then.log[i], of = (l) => (l.declined ? t('lawNone') : `${ruling(x, l.verdict)} <i>${quote(c(reasonOf(l).text))}</i>`);
    const people = fatesOf(then).map(([f, who]) => [f, who, fatesOf(was).find(([, w]) => w === who)?.[0]]).filter(([f, , g]) => f !== g), names = { you: ENDINGS, street: STREETS, power: POWERS };
    const later = then.log.slice(i + 1).map((l, j) => { const had = was.log[i + 1 + j], seen = had.events.map((e) => letterOf(had, e)?.text); return [cases[i + 1 + j], l.events.map((e) => letterOf(l, e)).filter((e) => e && !seen.includes(e.text))]; }).filter(([, l]) => l.length);
    const ends = Object.keys(a).map((k) => `<div class="fate swap">${a[k] === b[k] ? '' : `${emblem(a[k])}<span class="to" aria-hidden="true"></span>`}${emblem(b[k])}<div><h3>${c(names[k][b[k]].name)}</h3>${a[k] === b[k] ? `<p class="fine">${t('ifSame')}</p>` : `<p>${c(names[k][b[k]].text)}</p>`}</div></div>`).join('');
    return { cls: 'mail archive', voice: null, scene: night(), html: `<div class="binder"><article class="leafs"><p class="when">${t('whatIf')}</p><h1>${c(x.title)}</h1><p><b>${t('ifWas')}</b> ${of(old)}</p><p><b>${t('ifNow')}</b> ${of(neu)}</p><h2>${t('ifEnds')}</h2>${ends}
    ${people.length ? `<h2>${t('ifPeople')}</h2><ul class="fates">${people.map(([f, who, g]) => `<li>${photo(who)}<p>${c(f[1])}${g ? `<br><s class="fine">${c(g[1])}</s>` : ''}</p></li>`).join('')}</ul>` : ''}
    ${later.length ? `<h2>${t('ifLater')}</h2>${later.map(([y, l]) => l.map(({ e, text }) => `<div class="slip"><b>${c(y.title)} · ${c(e.from)}</b><p>${text}</p></div>`).join('')).join('')}` : ''}
    ${people.length || later.length || Object.keys(a).some((k) => a[k] !== b[k]) ? '' : `<p>${t('ifCalm')}</p>`}${was.money === then.money ? '' : `<p>${t('ifPurse', { a: was.money, b: then.money })}</p>`}<p class="fine">${t('ifP')}</p>
    <div class="foot">${btn('whatif', t('another'), 'main')}${btn('wake', t('ifBack'))}</div></article></div>` }; },

  // the binder: every case is a page with the verdict and the letters that came because of it
  archive: () => { const l = s.log[page], x = cases.find((y) => y.id === l.case), d = DAYS[x.day];
    return { cls: 'mail archive', voice: null, scene: { kind: 'room', look: true, office: R.office(s), ...sky(), wax: 3, label: t('scBinder') }, html: `<div class="binder"><nav class="pages" aria-label="${t('binder')}">${s.log.map((_, i) => btn(`page:${i}`, i + 1, '', `aria-pressed="${i === page}" title="${c(cases.find((y) => y.id === s.log[i].case).title).replace(/<[^>]+>/g, '')}"`)).join('')}</nav><article class="leafs"><p class="when">${c(d.when)} · ${t('day', { n: x.day })}</p><h1>${c(x.title)}</h1><p class="pair">${[...new Set([...x.seats, x.absent].filter(Boolean))].map((w) => `${photo(w)}<span><b>${WHO[w].name}</b><br>${chip(w)}</span>`).join('')}</p>
    ${l.declined ? `<p>${t('lawNone')}</p>` : `${l.verdict ? `<p>${ruling(x, l.verdict)}</p>` : ''}<p class="law">${c(reasonOf(l).text)}</p>${l.overturned ? `<p><b>${t('cancelled')}</b></p>` : ''}${l.revised ? `<p><b>${t('revised')}</b></p>` : ''}`}${s.notes[l.case]?.trim() ? `<div class="slip"><b>${t('noteFrom')}</b><p class="jot">${esc(s.notes[l.case].trim())}</p></div>` : ''}
    ${(l.events || []).map((id) => letterOf(l, id)).filter(Boolean).map(({ e, text }) => `<div class="slip"><b>${c(e.from)}</b>${e.late ? ` <small>${t('week')}</small>` : ''}<p>${text}</p></div>`).join('')}
    <div class="foot">${what || !(mornings()[x.day] || l.at) ? '' : btn(`chapter:${x.day}`, t('thisDay'), 'small')}${btn('shutBinder', '', 'x', `aria-label="${t('close')}" title="${t('close')}"`)}</div></article></div>` }; },

  end: () => { const f = R.fate(s), e = ENDINGS[f.you], ps = s.log.filter((l) => l.p).map((l) => l.p), top = [...new Set(ps)].sort((a, b) => ps.filter((x) => x === b).length - ps.filter((x) => x === a).length)[0], best = top && s.log.find((l) => l.p === top), fates = fatesOf(s);
    return { cls: 'mail finale', scene: street({ tour: true, cars: false, ...YEAR, rain: f.street === 'tables' ? 0 : YEAR.rain, casts: [f.power, f.street === 'talk' ? 'tables' : f.street, YOU[f.you]], noIron: f.power === 'boycott' }), tags: Object.keys(WHO).filter((w) => !['ada', 'silas'].includes(w)), html: `<article class="letter ledger"><p class="when">Tertius</p><div class="fate">${emblem(f.you)}<div><h1>${c(e.name)}</h1></div></div><p class="line">${c(e.text)}</p>
    ${[['street', STREETS], ['power', POWERS]].map(([k, all]) => `<div class="fate">${emblem(f[k])}<div><h2>${c(all[f[k]].name)}</h2><p>${c(all[f[k]].text)}</p></div></div>`).join('')}
    <h2>${t('endFate')}</h2><ul class="fates">${fates.map(([f, who]) => `<li>${photo(who)}<p>${c(f[1])}</p></li>`).join('')}${s.back?.how ? `<li>${photo(s.back.who)}<p>${c(cases[s.back.i].back[s.back.k][s.back.real ? 'real' : 'fake'])}</p></li>` : ''}${s.guests.filter((g) => g.i !== null).slice(0, 1).map((g) => `<li>${photo('ada')}<p>${c(TRIFLES[g.i].options[g.o].late)}</p></li>`).join('')}<li><span class="photo p1 empty" aria-hidden="true"></span><p>${s.n < cases.length ? c(UNSEEN) : [LAMPS, FLATS].map((l) => c(l.find(([f]) => R.on(s, { when: f }))[1])).join(' ')}</p></li></ul>
    <h2>${t('endLaw')}</h2><ol class="laws">${s.log.map((l, i) => `<li>${btn(`law:${i}`, c(cases.find((x) => x.id === l.case).title), 'quiet', `title="${t('binder')}"`)} ${l.declined ? t('lawNone') : c(reasonOf(l).text)}${l.overturned ? ` <em>(${t('cancelled')})</em>` : ''}${l.revised ? ` <em>(${t('revised')})</em>` : ''}</li>`).join('')}</ol>${best ? `<p>${t('endMost')}</p><p class="law">${c(reasonOf(best).text)}</p>` : ''}<p class="fine">${t('endP')}</p>
    <div class="foot">${btn('restart', t('playAgain'), 'main')}${s.log.some((l) => l.at) ? btn('whatif', t('whatIf')) : ''}${btn('binder', t('binder'))}${btn('home', t('home'))}</div></article>` }; },
};

/** Words come out one after another while the mouth moves. The whole text is in the page from the start, so nothing jumps and readers get it at once. */
let speaking = 0;
function speak(node, who, done, most = 99) {
  hush(); const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
  for (const x of texts) { const f = document.createDocumentFragment(); for (const w of x.data.split(/(?<=\s)/)) { const e = document.createElement('span'); e.className = 'w'; e.textContent = w; f.append(e); } x.replaceWith(f); }
  const words = [...node.querySelectorAll('.w')]; if (still.matches) { words.forEach((w) => w.classList.add('on')); return done?.(); }
  // what kind of sentence every word stands in and how far into it, because that is what a voice does with it
  const plan = []; for (let i = 0; i < words.length;) { let j = i; while (j < words.length - 1 && !STOPS.test(words[j].textContent)) j++; const end = words[j].textContent.match(STOPS)?.[1].slice(-1) || '', mood = end === '.' ? '' : end; for (let k = i; k <= j; k++) plan.push({ mood, done: j > i ? (k - i) / (j - i) : 1, stop: k < j ? /[,;:–—]\S?\s*$/.test(words[k].textContent) ? 130 : 0 : mood === '…' ? 520 : 300 }); i = j + 1; }
  let i = 0; const far = !!node.closest('.wire'), slow = who ? 90 + 900 * lasts(who, 'a') : 0, all = words.reduce((n, w, k) => n + 1000 * lasts(who, w.textContent) + 16 + (k < words.length - 1 && plan[k].stop ? plan[k].stop - 150 + slow : 0), 0), quick = Math.min(1, most * 1000 / all);
  if (who) { scene.talk(true); duck(true); if (far) sfx('line'); }
  // every syllable is said in that person's own voice and the letters come with it; a comma is a breath, a full stop a longer one, three dots the longest
  const go = () => {
    if (i >= words.length) { hush(); return done?.(); }
    const q = plan[i], w = words[i++], x = w.textContent, stop = who && i < words.length && q.stop ? (q.stop - 150 + slow) * quick : 0; let ms = 30;
    if (who) { scene.talk(true); ms = say(who, x, { mood: q.mood, done: q.done, wire: far, quick }) * 1000 * quick; if (stop) scene.talk(false); }
    w.style.setProperty('--d', `${Math.max(60, ms)}ms`); w.style.setProperty('--n', Math.max(1, x.trim().length)); if (q.mood === '!') { w.classList.add('loud'); if (q.done === 0 || q.done === 1) jolt(node); } else if (q.mood === '…') w.classList.add('faint'); w.classList.add('on');
    speaking = setTimeout(go, ms + (who ? 16 * quick : 0) + stop);
  };
  speaking = setTimeout(go, 0);
}
const STOPS = /([.!?…]+)["”“’»)]*\s*$/, jolt = (node) => { const b = node.closest('.bubble,.line'); if (b) { b.classList.remove('jolt'); void b.offsetWidth; b.classList.add('jolt'); } };
function hush(all) { if (!speaking) return false; clearTimeout(speaking); speaking = 0; scene.talk(false); duck(false); if (all) document.querySelectorAll('#app .w').forEach((w) => w.classList.add('on')); return true; }
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** Keeps bubbles at the mouths, name tags above the heads and clues where they lie. */
function follow() {
  const b = $('.says'), side = innerWidth >= 900 && innerWidth > innerHeight;
  if (b?.matches('.wired') && side) { const q = scene.at(284, 112), w = Math.min(600, innerWidth - 48), x = Math.max(24, Math.min(innerWidth - w - 24, q.x - w * .62)); b.style.width = `${w}px`; b.style.left = `${x}px`; b.style.top = `${Math.max(64, q.y - b.offsetHeight - 16)}px`; b.style.setProperty('--tail', `${q.x - x}px`); }
  else if (b) { const q = side ? scene.at(247, 80) : scene.at(184, 128); document.body.style.setProperty('--desk', `${q.y}px`);
    if (side) { const h = $('.bubble').offsetHeight; b.style.left = `${q.x}px`; b.style.width = `${Math.min(580, innerWidth - q.x - 24)}px`; const room = ($('.table')?.offsetTop ?? innerHeight) - 14, top = Math.max(64, Math.min(q.y - Math.min(h - 30, h * .62), room - b.offsetHeight)); b.style.top = `${top}px`; b.style.setProperty('--tail', `${Math.max(12, Math.min(h - 18, q.y - top))}px`); } else b.removeAttribute('style'); }
  for (const e of document.querySelectorAll('.daily')) { const [x, y] = e.dataset.at.split(',').map(Number), q = scene.at(x, y), k = scene.at(x + 1, y).x - q.x; e.style.setProperty('--z', k); e.style.left = `${Math.max(13 * k + 8, Math.min(innerWidth - 13 * k - 8, q.x))}px`; e.style.top = `${q.y}px`; }
  for (const e of document.querySelectorAll('.spot')) { const [x, y] = e.dataset.at.split(',').map(Number), q = scene.at(x, y), w = e.lastElementChild.offsetWidth / 2 + 8, X = Math.max(24, Math.min(innerWidth - 24, q.x)); e.style.left = `${X}px`; e.style.top = `${Math.max(124, q.y)}px`; e.style.setProperty('--in', `${Math.max(0, w - X) - Math.max(0, X + w - innerWidth)}px`); }
  tagging();
}
function tagging() { for (const e of document.querySelectorAll('.tagname')) { const p = scene.whereabouts(e.dataset.who), q = scene.at(p.x, p.y); e.style.transform = `translate(${Math.round(q.x)}px,${Math.round(q.y)}px) translate(-50%,-100%)`; e.hidden = q.x < 30 || q.x > innerWidth - 30; } }
scene.on.move = follow; setInterval(tagging, 90);
addEventListener('resize', follow);
/** Looking around: the place is dim and the lamp is in the hand. What the light finds stays marked; after a while without a find the nearest thing glints by itself. */
let hands = null, lamp4 = [0, 0], since = 0;
const handsOff = () => { hands?.stop(); hands = null; };
function shine(x, y) { lamp4 = [x, y]; const l = $('.lamplight'); if (!l) return; l.style.setProperty('--x', `${x}px`); l.style.setProperty('--y', `${y}px`);
  for (const e of document.querySelectorAll('.spot:not(.lit)')) { const r = e.getBoundingClientRect(); if (Math.hypot(r.left + r.width / 2 - x, r.top + 20 - y) < innerWidth * .075 + 20) { e.classList.add('lit'); e.classList.remove('hint'); spied.add(e.dataset.k.slice(5)); since = Date.now(); sfx('touch'); } }
  let best = null, d0 = innerWidth * .06 + 24; for (const e of document.querySelectorAll('.spot')) { const r = e.getBoundingClientRect(), d = Math.hypot(r.left + 18 - x, r.top + 18 - y); if (d < d0) { d0 = d; best = e; } } for (const e of document.querySelectorAll('.spot')) e.classList.toggle('close', e === best); }
function lantern() {
  handsOff(); since = Date.now(); if (!lamp4[0]) lamp4 = [innerWidth / 2, innerHeight * .4]; const l = $('.lamplight'); l.style.setProperty('--x', `${lamp4[0]}px`); l.style.setProperty('--y', `${lamp4[1]}px`);
  const h = $('.hole'); if (!h) return requestAnimationFrame(() => { if ($('.lamplight') && !near) shine(...lamp4); }); const id = near, fit = () => Math.max(1, Math.min(innerWidth / 240 * .9, (innerHeight - 250) / 136, 5) | 0);
  hands = search(`${cs.id}.${id}`, { c, sfx, still: still.matches, done: () => { hands = null; if (near === id && lastView === 'look') DO.look(id); } }); hands.canvas.style.width = `${240 * fit()}px`; h.append(hands.canvas); hands.canvas.focus({ preventScroll: true });
}
addEventListener('pointermove', (e) => { if (lastView !== 'look' || near) return; shine(e.clientX, e.clientY);
  const p = $('.trace'), r = p?.getBoundingClientRect(); if (r) p.classList.toggle('thin', e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom && [...document.querySelectorAll('.spot:not(.seen)')].some((x) => { const q = x.getBoundingClientRect(); return q.right > r.left && q.left < r.right && q.bottom > r.top && q.top < r.bottom; })); });
addEventListener('focusin', (e) => { if (e.target.matches?.('.spot')) { const r = e.target.getBoundingClientRect(); shine(r.left + r.width / 2, r.top + 20); } });
setInterval(() => { if (lastView !== 'look' || near || Date.now() - since < 14000) return; const far = [...document.querySelectorAll('.spot:not(.lit)')].map((e) => { const r = e.getBoundingClientRect(); return [Math.hypot(r.left - lamp4[0], r.top - lamp4[1]), e]; }).sort((a, b) => a[0] - b[0])[0]; if (far) far[1].classList.add('hint'); }, 1000);
scene.on.event = (n) => { if (n === 'steps' || !document.body.matches('.desk')) sfx(n); };
const inside = () => !document.body.matches('.title,.mail:not(.archive),.dawn') && !document.body.matches('.film'); setInterval(() => { if (lastView !== 'film') weather(scene.rain(), inside()); }, 1500);

let fresh = false, sitter = '', waiting = 0, reeling = 0;
/** Tertius is made for a computer: something to point with and something to hover. Phones get a note instead of a squeezed game. */
const pc = matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
function note4phones() {
  document.documentElement.lang = lang; document.body.className = 'title phoneless';
  $('#app').innerHTML = `<div class="top">${langs()}</div><h1><img src="img/wordmark.png" alt="Tertius" width="621" height="198"><i aria-hidden="true"></i></h1><div class="note"><img src="img/seal.png" alt="" width="60" height="60"><p><b>${t('pcOnly')}</b></p><p>${t('pcWhy')}</p><p class="url">tertius.hrot.org</p>${btn('send', t('send'), 'main')}</div>${foot()}`;
  scene.show({ kind: 'street', title: true, sky: 'rain', cars: true, theo: 'lit', cafe: 'lit', rain: 1, label: t('scTitle') }).catch(() => {});
}
function render(isNew) {
  if (!pc) return note4phones();
  cs = cases[Math.min(s?.n ?? 0, cases.length - 1)]; day = DAYS[cs.day];
  document.documentElement.lang = lang; fresh = !!isNew; hush();
  if (!s?.log.length) binder = false; const name = title || !s ? 'title' : dark ? duskName() : reading ? 'press' : binder ? 'archive' : s.phase === 'arrival' && (stage === 'back' || (['cover', 'arrival'].includes(stage) && R.comeback(s, cases))) ? 'back' : s.phase === 'after' && stage === 'guest' ? 'guest' : s.phase === 'after' && stage === 'rest' ? (toy ? 'toy' : 'rest') : s.phase === 'arrival' || (s.phase === 'end' && stage === 'film') ? stage : s.phase === 'file' && looking ? 'look' : s.phase === 'end' && stage === 'whatif' ? 'whatif' : s.phase === 'after' && what && mail >= s.result.events.length ? 'compare' : s.phase === 'after' && mail > s.result.events.length ? 'press' : s.phase, v = SCREENS[name](), app = $('#app'), focus = document.activeElement?.dataset?.k, changed = isNew || name !== lastView, top = app.scrollTop, wtop = scrollY;
  if (name === 'end') { store.set(ENDS, JSON.stringify([...new Set([...had(), ...Object.values(R.fate(s))])])); keepTruths(); }
  document.body.className = v.cls; 
  if (name !== 'toy') { toy?.live?.stop(); toy = null; }
  $('#bar').innerHTML = name === 'title' || name === 'film' || name === 'night' ? '' : `${['archive', 'day', 'end', 'film', 'press', 'whatif', 'compare', 'guest', 'back', 'dusk', 'gift', 'rest', 'toy'].includes(name) ? '' : `${btn('days', `<i>${c(day.when)}</i><b>${what ? '2:10' : t('day', { n: cs.day })}</b>`, 'cal', `title="${t('toDays')}"`)}${name === 'call' ? '' : btn('sheet', `<i>${t('caseNo')} ${s.n + 1}</i><b>${c(cs.title)}</b>`, 'tab', `title="${t('toCase')}"`)}`}${purse(name)}${set(name, v) ? dial() : ''}${writes(name) ? book() : ''}${btn('menu', t('menu'), 'small')}`;
  app.innerHTML = v.html + daily(name) + (v.tags || []).filter((w) => !v.scene?.gone?.includes(w) && scene.whereabouts(w)).map((w) => `<span class="tagname" data-who="${w}" aria-hidden="true">${WHO[w].name}${WHO[w].agency ? sign(WHO[w].agency) : ''}</span>`).join('');
  if (name === 'film') return roll(v, changed); if (name === 'night') return stagelight(changed); movie.stop(); scene.rest(false);
  const enter = v.scene.kind === 'room' && !!v.scene.who && v.scene.who !== sitter; sitter = v.scene.who; app.className = `${changed ? 'new' : ''} ${enter ? 'enter' : ''}`; clearTimeout(waiting); clearTimeout(reeling); mood(name === 'title' ? 'title' : name === 'whatif' || name === 'compare' ? 'night' : ['day', 'dusk', 'gift'].includes(name) ? 'radio' : name === 'call' || name === 'archive' ? 'radio' : v.scene.kind === 'room' ? (name === 'offer' ? 'tense' : name === 'guest' || name === 'back' ? 'studio' : { bar: 'bar', hall: 'hall', flat: 'tense', lot: 'booth', closed: 'tense', studio: 'studio', ballroom: 'bar', cabin: 'film', cell: 'tense', yard: 'home', vault: 'hall', office: 'tense', third: 'third' }[cs.place] || 'home') : v.scene.kind === 'desk' ? 'radio' : name === 'end' ? 'end' : 'street');
  if (name === 'call' || name === 'cover') scene.soon([`desk-${cs.id}`, ...(cs.place === 'office' ? [] : [cs.place, `${cs.place}-table`]), 'props', ...[...cs.arrival, ...cs.questions, ...cs.questions.map((q) => q.then)].filter(Boolean).map((x) => `${x.who}-${x.mood}`)]);
  const turn = ++shown; document.body.classList.add('loading');   // nothing is put next to a face before the face is there
  scene.show(v.scene).then(() => { if (turn === shown) document.body.classList.remove('loading'); follow(); weather(scene.rain(), inside()); }).catch((e) => { document.body.classList.remove('loading'); if (e instanceof Error) throw e; });   // a missing picture is no tragedy, a mistake is
  if (changed) { scrollTo(0, 0); app.scrollTop = 0; const h = $('h1', app); h.tabIndex = -1; if (lastView) h.focus({ preventScroll: true }); }
  else { app.scrollTop = top; scrollTo(0, wtop); if (focus) document.querySelector(`[data-k="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true }); }
  if (name === 'toy') playToy();
  const words = $('.line', app); if (words && changed && v.voice !== undefined) { const go = () => speak(words, v.voice); if (enter && !still.matches) { words.style.visibility = 'hidden'; waiting = setTimeout(() => { words.style.visibility = ''; go(); }, 1000); } else go(); } follow();
  if (name === 'look') lantern(); else handsOff(); foley(); around(v.scene.kind === 'desk' ? 'desk' : v.scene.kind === 'street' ? (v.scene.day ? 'town' : 'street') : v.scene.place || 'office');
  if (name === 'press' && changed && !still.matches) { sfx('whirl'); setTimeout(() => lastView === 'press' && sfx('stamp'), 1050); }
  if (name === 'press') $('.toast')?.remove(); if (changed) document.querySelector('.toast:has(.folded)')?.remove();
  lastView = name; if (name !== 'file') $('.onair')?.remove(); else if (changed) { clearTimeout(airing); airing = setTimeout(air, 6000); } strings(); just = ''; taut.disconnect(); if ($('.papers')) taut.observe($('.papers'));
}
/** A cutscene runs by itself; a click only cuts to the next shot. The first one of all grows out of the city on the title. */
let lines = [];
/** Lines come one after another, each with the voice of the one who speaks. The next one takes the place of the one before. */
function talkies(q) {
  lines.forEach(clearTimeout); lines = []; if (still.matches) return; const box = $('.spoken');
  const all = words(q); for (const l of all) lines.push(setTimeout(() => {
    if (!box.isConnected) return; box.querySelector(l.place ? '.place' : '.line')?.remove(); const h = l.place ? null : MOUTHS[q.film]?.[all.filter((x) => !x.place).indexOf(l)]; box.insertAdjacentHTML('beforeend', line(l, h)); const p = box.lastElementChild; if (h) bubble(box, p, h);
    if (l.place) lines.push(setTimeout(() => p.remove(), 4200)); else speak(p.querySelector('span'), l.who, null, (all.find((x) => !x.place && x.at > l.at)?.at ?? q.secs) - l.at - .5);
  }, l.at * 1000));
}
/** Puts what somebody says into a bubble at their head: over it if there is room, or else beside it, wherever it covers nobody. It goes along with them when they walk. */
function bubble(box, e, h) {
  const first = h.at.find(Boolean); e.classList.add('bubble'); const top = box.getBoundingClientRect().top, high = box.clientHeight, w = e.offsetWidth, d = e.offsetHeight, wide = innerWidth, gap = 20, px = (r) => { const a = movie.spot(r[0], r[1]), b = movie.spot(r[2], r[3]); return { l: a.x, t: a.y - top, r: b.x, b: b.y - top }; }, put = (r, side) => {
    const x = (r.l + r.r) / 2, y = (r.t + r.b) / 2, keep = (v, a, b) => Math.max(a, Math.min(b, v)); return side === 'up' ? { l: keep(x - w / 2, 12, wide - w - 12), t: r.t - d - gap } : side === 'down' ? { l: keep(x - w / 2, 12, wide - w - 12), t: Math.min(high - d - 10, r.b + (r.b - r.t) * 1.6) } : { l: side === 'left' ? r.l - w - gap : r.r + gap, t: keep(y - d * .45, 8, high - d - 8) }; };
  const sign = box.querySelector('.place')?.getBoundingClientRect(), bad = (q, r) => { const over = (o) => Math.max(0, Math.min(q.l + w, o.r) - Math.max(q.l, o.l)) * Math.max(0, Math.min(q.t + d, o.b) - Math.max(q.t, o.t)) / Math.max(1, (o.r - o.l) * (o.b - o.t)); return over(r) * 6 + (sign ? over({ l: sign.left - 8, r: sign.right + 8, t: sign.top - top - 8, b: sign.bottom - top + 8 }) * 3 : 0) + h.by.reduce((n, o) => n + over(px(o)) * 3, 0) + Math.max(0, 6 - q.t) / 20 + Math.max(0, 6 - q.l) / 20 + Math.max(0, q.l + w + 6 - wide) / 20; };
  const r0 = px(first), side = [['up', 0], ['right', .25], ['left', .25], ['down', .8]].map(([k, n]) => [k, n + bad(put(r0, k), r0)]).sort((a, b) => a[1] - b[1])[0][0]; e.dataset.side = side;
  const go = (r) => { const q = put(r, side), x = (r.l + r.r) / 2 - q.l, y = (r.t + r.b) / 2 - q.t; e.style.transform = `translate(${Math.round(q.l)}px,${Math.round(q.t)}px)`; e.style.setProperty('--at', `${Math.round(side === 'up' || side === 'down' ? Math.max(22, Math.min(w - 22, x)) : Math.max(20, Math.min(d - 20, y)))}px`); };
  go(r0); void e.offsetWidth; const q = put(r0, side); if (sign && q.l < sign.right + 12 && q.l + w > sign.left - 12 && q.t < sign.bottom - top + 12) Object.assign(box.querySelector('.place').style, { top: 'auto', bottom: '14px' });   // the sign gives way
  h.at.forEach((r, i) => { if (i && r) lines.push(setTimeout(() => { if (!e.isConnected) return; e.classList.add('goes'); go(px(r)); }, i * 500)); });
}
function roll(v, changed) {
  const q = v.movie, list = reel(); lastView = 'film'; sitter = ''; $('.onair')?.remove(); $('#app').className = ''; mood(s.phase === 'end' ? 'last' : q.night ? 'night' : cs.day > 8 ? 'film2' : 'film'); if (!changed) return;
  for (const x of [waiting, reeling]) clearTimeout(x); shown++; document.body.classList.remove('loading');
  movie.show(q, list.slice(shot + 1, shot + 3).map((x) => x.film)); scene.rest(!q.over); talkies(q); const heard = (x) => FOLEY[x.film] || ['street', []], [where, hits] = heard(q); around(where, true); foley(hits); foresee(list.slice(shot + 1, shot + 3).map((x) => heard(x)[0])); weather(q.rain || 0, !q.rain);
  if (!still.matches && !q.door) after(q); $('#app .next')?.focus({ preventScroll: true });
}
const duskName = () => { const k = NIGHTS[dark.d].steps[dark.i]; return !k ? 'dusk' : k.film ? 'film' : k.game ? 'night' : 'gift'; };
/** The game of a night: it lives in dark.live, so that another language or the menu doesn't begin it again. */
function stagelight(changed) {
  sitter = ''; $('.onair')?.remove(); $('#app').className = ''; for (const x of [waiting, reeling]) clearTimeout(x); shown++; document.body.classList.remove('loading'); mood('night'); scene.rest(true); around(dark.d === 1 ? 'cellar' : 'cafe'); foley(); weather(dark.d === 1 ? .35 : .5, true);
  const me = dark; if (!me.live) { me.live = perform(NIGHTS[me.d].steps[me.i].game, { c, t, sfx, still: still.matches, at: movie.at, spot: movie.spot, reel: movie.reelOf, say: (who, words, p) => murmured(me, who, words, p), hush: () => $('.spoken')?.replaceChildren(), done: () => dark === me && nightOn() });
    if (!me.long) setTimeout(() => { if (dark !== me) return; me.long = true; if (lastView === 'night') render(); }, 240000); }
  const p = me.live, slow = { canvas: p.canvas, paint: (dt) => p.paint($('#dialog').open ? 0 : dt) };
  p.mount($('.play')); movie.show({ live: slow, secs: 1e9, first: changed, keep: ['n2_loop_a', 'n2_loop_b'] }).then(() => p.resize?.()); lastView = 'night'; if (changed) { const h = $('#app h1'); h.tabIndex = -1; h.focus({ preventScroll: true }); }
}
/** Somebody says something during a game: over their head, or from the stairs. Gives back how long it stays. */
function murmured(me, who, words, p) {
  if (dark !== me) return 0; const box = $('.spoken'), long = 1500 + plain(words).length * 62; if (!box) return long; box.innerHTML = line({ who, say: words, x: p ? 0 : -1 }); const e = box.firstElementChild;
  if (p) { const q = movie.spot(p[0], p[1] - 16), w = e.offsetWidth / 2 + 12, y = parseFloat(getComputedStyle(box).top); e.classList.add('over'); e.style.left = `${Math.max(w, Math.min(innerWidth - w, q.x))}px`; e.style.top = `${Math.max(e.offsetHeight + 6, q.y - y)}px`; }
  speak(e.querySelector('span'), who); clearTimeout(me.quiet); me.quiet = setTimeout(() => e.isConnected && e.remove(), long + 300); return long;
}
/** A thing in the office is in the hands: the canvas and what it says are kept, the rest of the screen may be drawn again. */
function playToy() {
  const me = toy; if (me.live && me.lang === lang) me.live.mount($('.toyplay')); else {
    me.live?.stop(); me.lang = lang; const mem = s.toys?.[me.name]; me.said = {};
    me.live = openToy(me.name, { c, day: cs.day, mem: mem && typeof mem === 'object' && !Array.isArray(mem) ? JSON.parse(JSON.stringify(mem)) : {}, sfx, still: still.matches, voice: (x) => { const w = x.split(' ').slice(0, 9); let at = 0; for (const y of w) { setTimeout(() => toy === me && say('silas', y, { far: true }), at); at += 1000 * lasts('silas', y) + 60; } },
      keep: (m, trace) => { s.toys = { ...s.toys, [me.name]: m }; if (trace) s.seen[trace] ??= s.n; save(); }, say: (kind, text, by = '') => { if (toy !== me) return; me.said[kind] = [text, by]; toySays(kind, text, by); } }); me.live.mount($('.toyplay')); }
  for (const k in me.said) toySays(k, ...me.said[k]); toyKeys();
}
function toySays(kind, text, by) {
  if (kind === 'line') { const e = $('.toyline'); if (e) e.textContent = text; } if (kind === 'count' && $('.toycount')) $('.toycount').textContent = text; const card = $('.toycard'); if (!card) return;
  if (kind === 'card') { card.hidden = false; card.innerHTML = `${esc(text).replace(/\n/g, '<br>')}${by ? `<b>${esc(by)}</b>` : ''}`; }
  if (kind === 'file' && !card.querySelector('textarea')) { card.hidden = false; card.className = 'toycard filed'; card.innerHTML = `${text.map((x, i) => (i ? `<p>${x}</p>` : `<h2>${x}</h2>`)).join('')}<label>${t('toyLine')}<textarea rows="2" maxlength="${R.WORDS}">${esc(typeof by === 'string' ? by : '')}</textarea></label>${btn('toyfile', c(WORDS.done), 'small')}`; }
}
const toyKeys = () => { const b = $('.toykeys'), l = toy?.live?.buttons?.(); if (b && l) b.innerHTML = l.map(([k, w]) => btn(`toykey:${k}`, c(WORDS[w]), 'small')).join(''); };
function duskTo(d, menu = false) { dark?.live?.stop?.(); fetchNight(d); const at = s?.seen[`step-${d}`]; dark = { d, menu, i: menu ? 0 : NIGHTS[d].steps[at] ? at : -1 }; shot = 0; if (dark.i === -1) sfx('steps'); render(true); }
function nightOn() { dark.live?.stop?.(); dark = { d: dark.d, menu: dark.menu, i: dark.i + 1 }; shot = 0; if (!dark.menu) { s.seen[`step-${dark.d}`] = dark.i; save(); } const k = NIGHTS[dark.d].steps[dark.i]; if (k.keep) { store.set(NIGHTLY, JSON.stringify([...new Set([...nightsHad(), dark.d])])); if (!dark.menu) { const had = s.money; s = R.act(s, { t: 'night' }, cases); earned(had, 700); } save(); sfx('paper'); } render(true); }
const after = (q) => { reeling = setTimeout(() => { if (document.hidden || $('#dialog').open) return after(q); if (lastView === 'film' && reel()[shot] === q) DO.film(); }, q.secs * 1000); };
let shown = 0, airing = 0;
/** The radio stands in the office, so it is there whenever the desk is. */
const set = (name, v) => v.scene.kind === 'desk' || name === 'call' || name === 'archive';
/** Money shows by itself only where something can be bought. Elsewhere it is in the menu. */
const purse = (name) => (['file', 'hearing'].includes(name) ? `<span class="purse" title="${t('purse')}">${t('have')}: <b>${num(s.money)}</b> ${t('marks')}</span>` : '');
const dial = () => `<button type="button" data-k="radio" class="set" aria-label="${t('radio')}" title="${t('radio')}${station === 'off' ? '' : `: ${STATIONS[station][1] || STATIONS[station][0]}`}"><i class="${station === 'off' || off.music ? '' : 'on'}" aria-hidden="true"></i></button>`;
/** The notebook is at hand wherever there is a case to think about. The ribbon hangs out once something stands on today's page. */
const writes = (name) => !what && ['cover', 'arrival', 'look', 'file', 'hearing', 'offer', 'verdict', 'explain'].includes(name);
const book = () => `<button type="button" data-k="notebook" class="book" aria-label="${t('notebook')}" title="${t('notebook')}"><i class="${s.notes[cs.id]?.trim() ? 'on' : ''}" aria-hidden="true"></i></button>`;
function notebook() {
  const old = cases.slice(0, s.n).map((x, i) => [x, s.notes[x.id]?.trim(), otherHand(i)]).filter(([, a, b]) => a || b).reverse();
  dialog(`<div class="pages2"><h2>${t('notebook')}: ${c(cs.title)}</h2>${otherHand(s.n)}<textarea rows="6" maxlength="${R.NOTES}" spellcheck="false" aria-label="${t('noteFor')}" placeholder="${t('noteFor')}">${esc(s.notes[cs.id] || '')}</textarea><p class="fine">${t('noteHelp')}</p>${old.length ? `<h3>${t('noteOld')}</h3>${old.map(([x, a, b]) => `<section><b>${c(x.title)}</b>${b}${a ? `<p class="jot">${esc(a)}</p>` : ''}</section>`).join('')}` : ''}</div>`, 'notes');
  const x = $('#dialog textarea'); x.focus(); x.setSelectionRange(x.value.length, x.value.length);
}
/** The last newspaper as a picture. Only a small line in the menu knows about it. */
async function keepPaper(_, __, b) {
  const d = lastPaper(); if (!d || b.dataset.done) return; b.dataset.done = 1; const { arts, w, ad, odd } = edition(d), flat = (x) => plain(x);
  try {
    const blob = await (await import('./print.js')).print({ title: t('press'), left: plain(DAYS[d].when), right: t('edition'), arts: arts.map((a) => ({ ...a, head: flat(a.head), text: flat(a.text) })),
      strip: [{ head: t('weather'), text: flat(w) }, { head: t('ads'), text: flat(ad) }, { head: t('brief'), text: flat(odd) }] });
    const a = document.createElement('a'), url = URL.createObjectURL(blob); a.href = url; a.download = `${lang === 'cs' ? 'poulicni-noviny' : 'street-news'}-${d}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 20000); sfx('paper');
  } finally { delete b.dataset.done; }
}
const bulletin = () => (AIR[cs.id].find(([f]) => !f || R.on(s, { when: f })))[1];
/** City Radio reads one piece of news in each case, while the file lies open. */
function air() {
  if (lastView !== 'file' || title || what || station !== 'city' || off.music || s.seen[`air-${cs.id}`] !== undefined) return; if ($('#dialog').open || document.hidden || $('.toast')) { airing = setTimeout(air, 3000); return; }
  s.seen[`air-${cs.id}`] = s.n; save(); sfx('news'); const e = document.createElement('aside'); e.className = 'onair'; e.setAttribute('role', 'status'); e.innerHTML = `<b>${STATIONS.city[1]} · ${STATIONS.city[0]}</b><p>${c(bulletin())}</p>`; document.body.append(e); setTimeout(() => e.remove(), 12000);
}
function radio() {
  const heard = Object.keys(s.seen).filter((k) => k.startsWith('air-')).map((k) => k.slice(4)).at(-1), last = heard === cs.id ? bulletin() : null;
  dialog(`<h2>${t('radio')}</h2><i class="big ${station === 'off' || off.music ? '' : 'on'}" aria-hidden="true"></i><div class="stations">${Object.entries(STATIONS).filter(([id]) => id !== 'off').map(([id, [f, n]]) => btn(`tune:${id}`, `<b>${f}</b><span>${n ? `${n}<small>${t(`st-${id}`)}</small>` : ''}</span>`, '', `aria-pressed="${station === id && !off.music}"`)).join('')}</div>
  <p class="small">${station === 'nobody' ? '' : last && station === 'city' ? `${t('lastNews')}: ${c(last)}` : t('radioHelp')}</p><div class="choices row">${btn('tune:off', t('radioOff'), '', `aria-pressed="${station === 'off'}"`)}</div>`, 'tuner');
}
/** Red thread between the two places of every contradiction found. */
function strings() {
  const g = $('.strings'); if (!g) return; if (innerWidth < 700) { g.innerHTML = ''; return; } const o = g.parentElement.getBoundingClientRect(), at = (id) => { const r = $(`[data-k="mark:${id}"]`)?.getClientRects()[0]; return r && [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.height / 2]; };
  g.innerHTML = s.found.map((f) => { const l = cs.links.find((x) => x.id === f); let a = at(l.a), b = at(l.b); if (!a || !b) return ''; const dn = b[1] >= a[1] ? 1 : -1; const y1 = a[1] + dn * a[2], y2 = b[1] - dn * b[2] * (Math.abs(b[1] - a[1]) > 40 ? 1 : -1); return `<path pathLength="1" class="${f === just ? 'pull' : ''}" d="M${a[0]} ${y1} C${a[0]} ${y1 + dn * 34},${b[0]} ${y2 - (Math.abs(b[1] - a[1]) > 40 ? dn : -dn) * 34},${b[0]} ${y2}"/>`; }).join('');
}
addEventListener('resize', strings);
/** A scrollbar or a late font moves the papers, the thread has to follow. */
const taut = new ResizeObserver(strings);
// The first save also asks the browser to keep the game's data instead of clearing it when space runs low.
let kept = false;
const save = () => { if (!kept) { kept = true; navigator.storage?.persist?.().catch(() => {}); } return what || trip || store.set(KEY, JSON.stringify(s)); };
/** Every day as it began, kept apart from the game itself, so that somebody can go back to it. A game from before this version has its days put together from its own log. */
const MORNINGS = 'tertius.days';
const mornings = () => { try { const x = JSON.parse(store.get(MORNINGS)); return x && typeof x === 'object' && !Array.isArray(x) ? x : {}; } catch { return {}; } };
function morning(d) {
  const kept = mornings()[d]; if (kept && R.valid(kept, cases) && kept.phase === 'arrival' && cases[kept.n]?.day === d) return { seen: {}, notes: {}, back: null, ...kept };
  const w = trip ? trip.was : s, i = cases.findIndex((x) => x.day === d); if (!w?.log[i]?.at) return null;
  const r = R.rewind(w, i); for (const id of r.bought) r.money += cases[i].documents.find((x) => x.id === id)?.paid || 0;
  for (const k of Object.keys(NIGHTS)) if (k >= d) delete r.flags[`night${k}`];
  const seen = Object.fromEntries(Object.entries(w.seen).filter(([, v]) => v < i)); return { ...r, ...R.dawn(), seen, phase: 'arrival' };
}
const keepMorning = () => { if (what || trip || s.phase !== 'arrival' || s.seen[`film-${cs.day}`] !== undefined) return; store.set(MORNINGS, JSON.stringify({ ...mornings(), [cs.day]: s })); };
const tomorrow = () => { s = R.act(s, { t: 'next' }, cases); deal(); save(); render(true); };
function play(a, isNew = true) { s = R.act(s, a, cases); save(); render(isNew); }
/** A new case on the desk; on the first one of a day the calendar and the phone come before it. */
function deal() { dark?.live?.stop?.(); dark = null; const c0 = cases[s.n]; cs = c0 || cases.at(-1); shot = 0; stage = s.seen[`film-${reelId()}`] === undefined ? 'film' : 'day'; arr = 0; call = 0; seat = ''; butt = false; mail = 0; pick = null; note = ''; draft = {}; looking = false; trace = near = ''; spied.clear(); talkAt = 0; if (c0) keepMorning(); }
function start() { binder = false; what = trip = null; s = { seen: {}, ...R.newGame(crypto.getRandomValues(new Uint32Array(1))[0]) }; const fl = nextFlip(); if (fl.length) s.flip = fl; deal(); save(); const go = () => { document.body.classList.remove('leaving'); busy = title = false; render(true); }; if (!title || still.matches) return go(); movie.soon(reel().slice(0, 2).map((q) => q.film)); busy = true; document.body.classList.add('leaving'); scene.leave(); setTimeout(go, 2600); }

const DO = {
  new: () => { start(); }, restart: () => ask(t('againAsk'), start), continue: () => { title = false; mail = 0; butt = false; if (['arrival', 'end'].includes(s.phase)) deal(); render(true); }, nightgo: () => { sfx('match'); nightOn(); }, nightend: () => { const { menu: m, d } = dark; dark.live?.stop?.(); dark = null; if (m) { title = m === 'title'; stage = title ? '' : stage; render(true); return menu(); } s.seen[`slept-${d}`] = s.n; tomorrow(); }, things,
  toy: (k) => { if (!TOYS[k] || TOYS[k].since > cs.day) return; sfx({ telescope: 'chair', chess: 'touch', arcade: 'steps', tape: 'drawer', drawer: 'drawer' }[k]); toy = { name: k }; render(true); }, toyend: () => { toy?.live?.stop(); toy = null; sfx('touch'); render(true); $('[data-k^="toy:"]')?.focus?.({ preventScroll: true }); },
  toykey: (k) => { toy?.live?.press(k); toyKeys(); $(`[data-k="toykey:${k}"]`)?.focus({ preventScroll: true }); }, toyfile: () => { const w = R.words($('.toycard textarea').value); s.toys = { ...s.toys, drawer: { open: true, ...(w ? { words: w } : {}) } }; save(); DO.toyend(); sfx('drawer'); },
  tobed: () => { s.seen[`rest-${cs.day}`] = s.n; save(); stage = ''; DO.onward(); },
  nightplay: (d) => { $('#dialog').close(); const from = title ? 'title' : 'game'; title = false; duskTo(+d, dark?.menu || from); },
  home: () => { dark?.live?.stop?.(); dark = null; reading = 0; if (what) s = what.was; if (trip) s = trip.was; what = trip = null; stage = ''; title = true; binder = false; render(true); },
  film: () => { if (++shot >= reel().length) DO.skipfilm(); else render(true); }, skipfilm: () => { if (dark) return nightOn(); s.seen[`film-${reelId()}`] = s.n; shot = 0; stage = 'day'; save(); sfx('paper'); render(true); },
  begin: () => { sfx('paper'); call = 0; again = false; stage = day.call.length ? 'call' : 'cover'; setTimeout(sfx, 260, day.call.some((x) => x.dead && R.on(s, x)) ? 'dial' : day.call.length ? 'pickup' : 'knock'); render(true); }, say: () => { const spoken = day.call.filter((x) => R.on(s, x)); if (spoken[call]?.dead && !call) sfx('pickup'); again = false; if (++call >= spoken.length) { stage = 'cover'; sfx('hangup'); } render(true); }, skip: () => { stage = 'cover'; sfx('hangup'); render(true); }, meet: () => { sfx('paper'); stage = 'arrival'; arr = 0; render(true); },
  lang: (l) => { lang = l; store.set(LANG, l); note = ''; render(); if ($('#dialog').open) menu(); }, next: () => { arr++; render(true); }, accept: () => { looking = R.traces(s, cs).length > 0; trace = near = ''; spied.clear(); play({ t: 'accept' }); }, decline: () => ask(t('declineAsk'), () => { if (!R.actions(s, cases).some((a) => a.t === 'decline')) return render(true); mail = 0; play({ t: 'decline' }); }),
  leaveit: () => { near = ''; render(); }, look: (d) => { const T = `${cs.id}.${d}`; if (TASKS[T] && !s.bought.includes(d) && near !== d) { near = d; trace = ''; sfx('touch'); return render(); } near = ''; trace = d; spied.add(d); sfx(s.bought.includes(d) ? 'touch' : 'pencil'); if (s.bought.includes(d)) render(); else { const had = s.money; play({ t: 'look', d }, false); earned(had); } }, open: () => { looking = false; near = ''; sfx('paper'); render(true); }, around: () => { looking = true; trace = near = ''; render(true); },
  turn: () => { sfx('chair'); seat = cs.seats.find((x) => x !== seat); s.talk = null; render(true); }, then: () => { butt = true; render(true); }, heard: () => { butt = false; s.talk = null; save(); render(true); }, letter: () => { mail++; sfx('paper'); if (what && mail === s.result.events.length) what.then = R.onwards(s, what.was.log, cases); render(true); if (!what && mail === s.result.events.length && s.result.income) sfx('coin'); },
  evening: () => DO.letter(), whatif: () => { if (what) s = what.was; what = null; stage = 'whatif'; sfx('creak'); render(true); }, wake: () => { if (what) s = what.was; what = null; stage = ''; sfx('paper'); render(true); },
  retry: (i) => { const was = s; s = R.rewind(was, +i); deal(); stage = ''; what = { was, i: +i }; looking = s.phase === 'file' && R.traces(s, cs).length > 0; sfx('paper'); render(true); }, radio, tune: (id) => { tune(id); $('.set')?.replaceWith(document.createRange().createContextualFragment(dial())); radio(); document.querySelector(`[data-k="tune:${id}"]`)?.focus(); },
  more: () => { talkAt++; sfx(s.phase === 'arrival' ? 'paper' : 'slide'); render(true); }, guest: (o) => { talkAt = 0; play({ t: 'guest', o: +o }); }, back: (how) => { sfx('stamp'); const had = s.money; stage = 'back'; play({ t: 'back', how }); if (s.money !== had) toast(had, s.money); }, done: () => { stage = 'cover'; talkAt = 0; sfx('steps'); render(true); },
  notebook, paper: keepPaper, papers, reread: (d) => { $('#dialog').close(); reading = +d; render(true); }, putback: () => { reading = 0; sfx('paper'); render(true); },
  daily: (_, __, b) => { if (b.dataset.done) return; b.dataset.done = 1; s.seen[`paper-${cs.day}`] = s.n; store.set(PAPERS, JSON.stringify(gathered())); if (trip) { trip.was.seen[`paper-${cs.day}`] ??= s.n; store.set(KEY, JSON.stringify(trip.was)); } save(); sfx('paper'); b.classList.add('taken'); note4coat(); setTimeout(() => b.remove(), still.matches ? 0 : 420); },
  chapter: (d) => chapter(d), revisit: (d) => { const m = morning(+d); if (!m) return; if (what) s = what.was; what = null; trip = { was: trip ? trip.was : s }; begin(m, +d); },
  rewrite: (d) => ask(t('rewriteAsk', { n: d }), () => { const m = morning(+d); if (!m) return; if (trip) s = trip.was; what = trip = null; begin(m, +d); save(); }),
  comehome: () => { $('#dialog').close(); DO.home(); },
  onward: () => { if (R.visitor(s, cases)) { stage = 'guest'; talkAt = 0; sfx('knock'); return render(true); } sfx('click'); if (trip) { DO.home(); return menu(); } if (!what && cs.day < 14 && s.seen[`rest-${cs.day}`] === undefined) { stage = 'rest'; toy = null; return render(true); } if (NIGHTS[cs.day] && !what && s.seen[`slept-${cs.day}`] === undefined && !s.flags[`night${cs.day}`]) return duskTo(cs.day); tomorrow(); },
  send: async () => { const url = 'https://tertius.hrot.org'; try { if (navigator.share) await navigator.share({ title: 'Tertius', url }); else { await navigator.clipboard.writeText(url); document.querySelector('[data-k=send]').textContent = t('copied'); } } catch { /* closed without sending */ } },
  toggle: (k) => { toggle(k); sfx('click'); if ($('#dialog').open) menu(); else { const b = document.querySelectorAll('.hears'); b.forEach((x) => { x.innerHTML = icons(); }); document.querySelector(`[data-k="toggle:${k}"]`)?.focus(); } },
  go: (to) => { sfx('paper'); butt = false; s.talk = null; note = ''; pick = null; play({ t: 'go', to }); }, buy: (d) => { sfx('coin'); setTimeout(sfx, 260, 'paper'); const had = s.money; play({ t: 'buy', d }, false); toast(had, s.money); },
  mark: (id) => { sfx('pencil');
    if (!pick || pick === id) { pick = pick ? null : id; note = pick ? t('picked') : ''; return render(); }
    const l = R.linkOf(cs, pick, id); pick = null; note = l ? `<b>${t(cs.third ? 'joined' : 'found')}:</b> ${c(l.text)}` : t(cs.third ? 'noJoin' : 'noLink'); if (!l || s.found.includes(l.id)) { sfx('wrong'); return render(); }
    just = l.id; sfx('hush'); setTimeout(sfx, 500, 'pull'); scene.breath(); const had = s.money; play({ t: 'link', a: l.a, b: l.b }, false); earned(had, 1100);
  },
  reply: (id) => { play({ t: 'reply', r: id }); }, phone: () => { again = true; s = R.act(s, { t: 'phone' }, cases); save(); render(true); },
  ask: (q) => { butt = false; play({ t: 'ask', q }); }, close: () => { butt = false; s.talk = null; play({ t: 'close' }); }, offer: (o) => { sfx('paper'); play({ t: 'offer', o }); }, explain: (how) => { mail = 0; sfx('paper'); play({ t: 'explain', how }); },
  set: (k, v) => { sfx('pencil'); draft[k] = k === 'reason' ? v : cs.parts.find((p) => p.id === k).options.find((o) => String(o.id) === v).id; draft = R.tidy(s, cs, draft); render(); },
  seal: (_, __, b) => { if (b.dataset.done) return; b.dataset.done = 1; busy = true; b.classList.add('down'); setTimeout(sfx, 230, 'stamp'); setTimeout(() => { busy = false; const v = R.tidy(s, cs, draft); v.words = draft.words || ''; draft = {}; mail = 0; play({ t: 'verdict', ...v }); }, still.matches ? 0 : 650); },
  ends, binder: () => { $('#dialog').close(); binder = true; page = s.log.length - 1; sfx('drawer'); render(true); }, page: (i) => { page = +i; sfx('paper'); render(true); document.querySelector(`[data-k="page:${i}"]`)?.focus({ preventScroll: true }); }, shutBinder: () => { binder = false; sfx('drawer'); render(true); },
  menu, support, shut: () => $('#dialog').close(), copy: async (i, _, b) => { try { await navigator.clipboard.writeText(ADDRESSES[i]); b.textContent = t('copied'); } catch { getSelection().selectAllChildren(b.previousElementSibling); } },
};
function dialog(html, cls = '', x = true) { const d = $('#dialog'); d.className = cls; d.innerHTML = (x ? btn('shut', '', 'x', `aria-label="${t('close')}" title="${t('close')}"`) : '') + html; if (!d.open) d.showModal(); }
let yes = null;
function ask(q, f) { yes = f; dialog(`<p>${q}</p><div class="choices row">${btn('yes', t('yes'), 'main')}${btn('shut', t('no'))}</div>`, '', false); }
DO.yes = () => { const f = yes; yes = null; $('#dialog').close(); f?.(); };   // once, however often it is pressed
/** The picture of every day in the menu: a shot from its own film. */
const FACE = ['judge', 'sitting', 'mending', 'disc', 'calling', 'rent', 'greetings', 'clockback', 'stairs_empty', 'papers3', 'branch', 'wrongdoor', 'nameless', 'stickers', 'threechairs'];
const done = () => had().length > 0, still4 = (d) => `<img src="img/films/${FACE[d - 1]}.webp" alt="" width="480" height="200" loading="lazy">`;
/** One menu for everything: the days, money, sound, language. What can be collected is not mentioned before the story has been finished once. */
function menu() {
  const w = trip ? trip.was : what ? what.was : s, now = w && w.phase !== 'end' ? cases[w.n].day : 0, got = gathered(), all = done(), kept = mornings();
  const days = Object.keys(DAYS).map(Number).map((d) => { const open = w && (kept[d] || d === now || w.log[d - 1]?.at || (d === cases.length && R.belated(w, cases))); return `<li>${open ? btn(`chapter:${d}`, `${still4(d)}<span>${t('day', { n: d })}${all ? `<i class="sheetlet${got.includes(d) ? '' : ' none'}" title="${t(got.includes(d) ? 'hasPaper' : 'noPaper')}"><span class="vh">${t(got.includes(d) ? 'hasPaper' : 'noPaper')}</span></i>` : ''}</span>`, `quiet tile${d === now ? ' now' : ''}`) : `<span class="tile shut"><i aria-hidden="true"></i><span>${t('day', { n: d })}</span></span>`}</li>`; }).join('');
  dialog(`<h2>${t('menu')}</h2>${w ? `<div class="have">${cash(w.money)}<span><b>${num(w.money)}</b> ${t('marks')}</span></div>` : ''}
  <h3>${t('chapters')}</h3><ol class="days">${days}</ol>${w ? `<div class="choices row">${btn('town', t('town'))}</div>` : ''}
  ${all ? `<h3>${t('collection')}</h3><div class="choices row">${btn('papers', `${t('papers')} <b>${got.length}/${Object.keys(DAYS).length}</b>`)}${btn('ends', `${t('ends')} <b>${had().length}/${ORDER.length}</b>`)}${btn('others', `${t('others')} <b>${truthsHad()}/${truthsAll()}</b>`)}${nightsHad().length ? btn('things', t('things')) : ''}</div>` : ''}
  <div class="sets"><div><h3>${t('sound')}</h3><div class="hears">${hears()}</div></div><div><h3>${t('lang')}</h3><div class="langs">${btn('lang:en', 'English', 'small', `lang="en" aria-pressed="${lang === 'en'}"`)}${btn('lang:cs', 'Čeština', 'small', `lang="cs" aria-pressed="${lang === 'cs'}"`)}</div></div></div>
  <div class="choices row foot">${trip ? btn('comehome', t('tripEnd'), 'main') : ''}${s?.log.length && !title && !binder && !what && !trip ? btn('binder', t('binder')) : ''}${w && !trip ? btn('restart', t('again')) : ''}${title ? '' : btn('leave', t('home'))}<span class="small">${t('version')} ${VERSION}${!title && all && lastPaper() ? ` · ${btn('paper', t('lastPaper'), 'quiet')}` : ''}</span></div>`, 'broad menu');
}
/** The calendar leads to the days, the label of the file to what the case is about: both can be looked up from anywhere without losing one's place. */
DO.days = () => { menu(); const n = $('#dialog .tile.now') || $('#dialog .days button'); n?.focus(); n?.scrollIntoView({ block: 'center' }); };
DO.sheet = () => { const w = cs.wants && s.phase !== 'after'; sfx('paper'); dialog(`<p class="when">${c(DAYS[cs.day].when)} · ${t('caseNo')} ${s.n + 1}</p><h2>${c(cs.title)}</h2><p>${c(cs.about)}</p><div class="who4">${parties(s.phase === 'file' && !looking)}</div>${s.found.length ? `<h3>${t(cs.third ? 'joinedN' : 'foundN', { n: s.found.length })}</h3><div class="found">${clashes()}</div>` : ''}<div class="choices row">${w && s.phase === 'hearing' ? btn('gofile', t('toFile'), 'main') : ''}${btn('notebook', t('notebook'))}${s.log.length ? btn('binder', t('binder')) : ''}</div>`, 'one gist'); };
DO.gofile = () => { $('#dialog').close(); DO.go('file'); };
DO.visit = (w) => { $('#dialog').close(); seat = w; DO.go('hearing'); };
/** Where in the papers a contradiction is: they come into view and the thread pulls tight again. */
DO.show = (f) => { const l = cs.links.find((x) => x.id === f), e = document.querySelector(`[data-k="mark:${l.a}"]`); if (!e) return; e.scrollIntoView({ block: 'center', behavior: still.matches ? 'auto' : 'smooth' }); just = f; strings(); just = ''; sfx('pull'); e.focus({ preventScroll: true }); };
DO.law = (i) => { DO.binder(); DO.page(i); };
/** One day from the menu: play it again beside the story, or let the story go on from there. */
function chapter(d) {
  d = +d; const w = trip ? trip.was : what ? what.was : s, x = cases.find((y) => y.day === d), late = d === cases.length && R.belated(w, cases), now = w.phase !== 'end' && cases[w.n].day === d, all = done(), got = gathered().includes(d);
  dialog(`<p class="when">${c(DAYS[d].when)} · ${t('day', { n: d })}</p><h2>${c(x.title)}</h2>${still4(d)}${all ? `<p class="fine">${t(got ? 'hasPaper' : 'noPaper')}</p>` : ''}
  ${late ? `<div class="choices">${btn('late', t('goOn'), 'main')}</div>` : now && !trip && !what ? `<div class="choices">${btn('resume4', t('goOn'), 'main')}</div>` : `<div class="choices">${btn(`revisit:${d}`, t('revisit'), 'main')}</div><p class="fine">${t('revisitP')}</p><div class="choices">${btn(`rewrite:${d}`, t('rewrite'))}</div><p class="fine">${t('rewriteP', { n: d })}</p>`}${NIGHTS[d] && (nightsHad().includes(d) || w.log[d - 1]) && !(now && !trip && !what) ? `<div class="choices">${btn(`nightplay:${d}`, `${t('nPlay')}: ${c(NIGHTS[d].name)}`)}</div>` : ''}<div class="choices">${btn('menu', t('backMenu'), 'quiet')}</div>`, 'one');
}
function begin(m, d) { $('#dialog').close(); m = JSON.parse(JSON.stringify(m)); delete m.seen[`film-${d}`]; delete m.seen[`slept-${d}`]; delete m.seen[`step-${d}`]; if (gathered().includes(d)) m.seen[`paper-${d}`] = m.n; else delete m.seen[`paper-${d}`]; s = m; title = binder = false; reading = 0; deal(); sfx('paper'); render(true); }
/** What was missing has been found after the end: the game goes on with one more day. */
DO.late = () => { const m = R.belated(trip ? trip.was : what ? what.was : s, cases); if (!m) return; $('#dialog').close(); dark?.live?.stop?.(); s = m; trip = what = dark = null; title = binder = false; reading = 0; delete s.seen['film-end']; deal(); save(); sfx('paper'); render(true); };
DO.resume4 = () => { $('#dialog').close(); if (title) DO.continue(); };
/** The other ending of a case: what turns out later (events marked late). Each case has more than one, which one comes
 *  depends on the verdict and a roll. They are kept across games; a case whose truth is not all known yet goes the other way next time. */
const truths = () => { try { const x = JSON.parse(store.get(TRUTHS) || '{}'); return { seen: x && typeof x.seen === 'object' && x.seen ? x.seen : {}, flip: Array.isArray(x?.flip) ? x.flip : [] }; } catch { return { seen: {}, flip: [] }; } };
const lates = (x) => Object.keys(x.events).filter((e) => x.events[e].late);
function keepTruths() { const T = truths(); for (const l of s.log) { const x = cases.find((y) => y.id === l.case), got = x ? l.events.filter((e) => x.events[e]?.late) : []; if (got.length) T.seen[l.case] = [...new Set([...(T.seen[l.case] || []), ...got])]; } T.flip = s.flip || []; store.set(TRUTHS, JSON.stringify(T)); }
const nextFlip = () => { const T = truths(); return cases.filter((x) => { const all = lates(x), got = T.seen[x.id] || []; return got.length && all.some((e) => !got.includes(e)) && !T.flip.includes(x.id); }).map((x) => x.id); };
const truthsHad = () => { const T = truths(); return cases.reduce((a, x) => a + lates(x).filter((e) => T.seen[x.id]?.includes(e)).length, 0); }, truthsAll = () => cases.reduce((a, x) => a + lates(x).length, 0);
function others() { const T = truths(); dialog(`<h2>${t('others')}</h2><p>${t('othersHelp')}</p>${cases.filter((x) => lates(x).length).map((x) => `<section class="truths"><h3>${c(x.title)} <span class="fine">${t('day', { n: x.day })}</span></h3><ul>${lates(x).map((e) => (T.seen[x.id]?.includes(e) ? `<li><b>${c(x.events[e].from)}</b> ${c(x.events[e].text)}</li>` : `<li class="none">${t('notYet')}</li>`)).join('')}</ul></section>`).join('')}`, 'broad'); }
DO.others = others;
/** The town map: the street in order, under each building the places of the cases. What has not happened yet is a blank lot. */
function town() {
  const w = trip ? trip.was : what ? what.was : s; if (!w) return; const now = w.phase !== 'end' ? cases[w.n].day : 0, kept = mornings();
  const open = (d) => kept[d] || d === now || w.log[d - 1]?.at || (d === cases.length && R.belated(w, cases)), at = (p) => cases.find((x) => x.place === p);
  dialog(`<h2>${t('town')}</h2><p>${t('townHelp')}</p><ol class="town">${TOWN.map(([k, name, L]) => `<li class="b-${k}"><h3>${c(name)}</h3><ul>${L.map(at).filter((x) => x && (x.day < cases.length || open(x.day))).map((x) => `<li>${open(x.day) ? btn(`chapter:${x.day}`, `<b>${c(PLACES[x.place] || x.title)}</b><span>${t('day', { n: x.day })} · ${c(x.title)}</span>`, x.day === now ? 'now' : '') : `<span class="lot" title="${t('notYet')}"><span class="vh">${t('notYet')}</span></span>`}</li>`).join('')}</ul></li>`).join('')}</ol>`, 'broad');
}
DO.town = town;
/** Endings somebody has already had. The others are only outlines: no numbers, and none of them is the good one. */
function ends() { const got = had(); dialog(`<h2>${t('ends')}</h2><p>${t('endsHelp')}</p>${PARTS.map(([k, all, ids]) => `<section><h3>${t(`ends-${k}`)}</h3><ul class="shelf">${ids.map((id) => `<li>${emblem(id, got.includes(id))}${got.includes(id) ? `<b>${c(all[id].name)}</b>` : `<span class="vh">${t('notYet')}</span>`}</li>`).join('')}</ul></section>`).join('')}`, 'broad'); }
DO.leave = () => { $('#dialog').close(); DO.home(); };
function support() {
  const coin = (n, p, b) => `<section><h3>${n}</h3><p>${p}</p>${b}</section>`, link = (u, x) => `<a class="btn" href="${u}" target="_blank" rel="noopener">${x}</a>`, addr = (i) => `<code>${ADDRESSES[i]}</code>${btn(`copy:${i}`, t('copy'), 'small')}`;
  dialog(`<h2>${t('support')}</h2><p>${t('sIntro')}</p>${coin('Buy Me a Coffee', t('sCoffee'), link(COFFEE, t('sCoffeeB')))}${coin('Liberapay', t('sLibera'), link(LIBERA, t('sLiberaB')))}${coin('Bitcoin', t('sBtc'), addr(0))}${coin('Lightning (BOLT12)', t('sLn'), addr(1))}${coin('Monero', t('sXmr'), addr(2))}`);
}
for (const n of ['pointerdown', 'keydown']) document.addEventListener(n, wake, { capture: true });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) { if (!e.target.closest('a,summary,details,dialog,label')) hush(true); return; } const [k, a, v] = b.dataset.k.split(':'), slip = b.closest('.slips'), rings = b.matches('.phone'); if (busy) return;
  // a slip slides across the desk, the receiver comes off the hook, and only then things happen
  if (slip || rings) sfx(rings ? 'pickup' : 'slide'); else if (b.matches('button') && !b.matches('.opt,.seal,.quiet,.icon,.spot,.daily,.frame,.cut')) sfx('click');
  if ((slip || rings) && !still.matches) { busy = true; b.classList.add('sent'); slip?.classList.add('gone'); setTimeout(() => { busy = false; b.classList.remove('sent'); slip?.classList.remove('gone'); DO[k](a, v, b); }, rings ? 420 : 230); } else DO[k](a, v, b); });
document.addEventListener('input', (e) => { if (e.target.closest('.words')) draft.words = e.target.value; if (e.target.closest('.notes')) { s.notes[cs.id] = e.target.value; save(); $('.book i')?.classList.toggle('on', !!e.target.value.trim() || R.stray(s.n) !== null); } });
// a paper whispers under the hand
document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('.slips button,.phone,.mark,.spot,.daily'); if (b && !b.contains(e.relatedTarget)) sfx('touch'); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.mark')) { e.preventDefault(); e.target.click(); } });
// In a night game the arrows move the candle, space covers it.
for (const n of ['keydown', 'keyup']) document.addEventListener(n, (e) => { if (lastView !== 'night' || !dark?.live?.key || $('#dialog').open || e.ctrlKey || e.metaKey || (e.target.closest?.('button') && !(e.target.dataset.hot && e.key === ' '))) return; if (dark.live.key(e.key, n === 'keydown')) e.preventDefault(); });
addEventListener('resize', () => setTimeout(() => dark?.live?.resize?.(), 60));
// Enter or space: finish the sentence, then go on.
document.addEventListener('keydown', (e) => { if ((e.key !== 'Enter' && e.key !== ' ') || $('#dialog').open || title || e.target.closest?.('button,a,summary,input,.mark')) return; if (hush(true)) return e.preventDefault(); const m = $('#app .next'); if (m) { e.preventDefault(); m.click(); } });
// Number keys pick the choices on screen in order.
document.addEventListener('keydown', (e) => {
  if (!/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || $('#dialog').open || e.target.matches?.('input')) return;
  [...document.querySelectorAll('#app .spot, #app .choices button, #app .go > button, #app .foot button')][e.key - 1]?.click();
});
if (['arrival', 'end'].includes(s?.phase)) deal();
render();
document.fonts?.ready.then(() => { strings(); follow(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') { navigator.serviceWorker.register('sw.js'); navigator.serviceWorker.ready.then((r) => setTimeout(() => r.active?.postMessage('films'), 4000)); }
