import cs from './cases/parking.js';
import intro from './intro.js';
import * as R from './rules.js';
import { T, VERSION } from './ui.js';
import * as scene from './scene.js';
import { sfx, wake, weather, toggle, off } from './sound.js';
import { ADDRESSES, COFFEE, LIBERA } from './support.js';

const $ = (s, e = document) => e.querySelector(s), KEY = 'tertius.save', LANG = 'tertius.lang';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: play without saving */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* same */ } } };
let lang = ['en', 'cs'].includes(store.get(LANG)) ? store.get(LANG) : ((navigator.languages || [navigator.language])[0] || '').toLowerCase().startsWith('cs') ? 'cs' : 'en';
let s = load(), title = true, pick = null, note = '', draft = {}, lastView = '';
let arr = 0, seat = 'iris', butt = false, mail = 0, call = -1, just = '', busy = false;   // where we are inside a scene; not saved

function load() { try { const x = JSON.parse(store.get(KEY)); return R.valid(x, cs) ? x : null; } catch { return null; } }
const t = (k, v = {}) => fill(T[k][lang === 'cs' ? 1 : 0], v);
const SIGN = { Ironhold: '<svg viewBox="0 0 9 9" aria-hidden="true"><path d="M1 1h1v2h2V1h1v2h2V1h1v7H6V6H3v2H1z"/></svg>', Sureguard: '<svg viewBox="0 0 9 9" aria-hidden="true"><path d="M4 0h1v1h2v1h1v1h1v2H5v3H4v1H3V8h1V5H0V3h1V2h1V1h2z"/></svg>' };
/** An agency is never just a word in a sentence: it gets its colour and sign. */
const signs = (x) => x.replace(/(Ironhold|Sureguard)(em|u|a)?(’s)?/g, (w, a) => `<span class="ag ${a}">${SIGN[a]}${w}</span>`);
const c = (o, v) => signs(fill(typeof o === 'string' ? o : o[lang], v).replace(/(\d) (?=\d{3})/g, '$1\u00a0'));
const fill = (x, v = {}) => x.replace(/\{(\w+)\}/g, (_, k) => (typeof v[k] === 'number' ? num(v[k]) : v[k]));
const num = (n) => n.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB').replace(/\s/g, '\u00a0');
const btn = (k, label, cls = '', attr = '') => `<button type="button" data-k="${k}" class="${cls}" ${attr}>${label}</button>`;
const marks = (x) => x.replace(/\[\[(\w+)\|(.+?)\]\]/g, (_, id, w) => {
  const hit = cs.links.some((l) => s.found.includes(l.id) && (l.a === id || l.b === id));
  return `<span role="button" tabindex="0" data-k="mark:${id}" class="mark${hit ? ' hit' : ''}" aria-pressed="${pick === id}">${w}</span>`;
});
const WHO = cs.people, quote = (x) => (lang === 'cs' ? `„${x}“` : `“${x}”`);
/** A person across the desk: they speak in a bubble, your lines lie on the desk in front of you. */
const facing = (o) => ({ cls: 'talk', scene: { kind: 'room', who: o.who, mood: o.mood, rain: .85, wax: s.phase === 'arrival' ? 3 : Math.min(3, R.questionsLeft(s, cs)), label: t('scLamp', { n: WHO[o.who].name }) }, voice: o.voice === undefined ? o.who : o.voice, html: `<h1 class="vh">${o.title}</h1>
  <section class="bubble"><p class="who"><b>${WHO[o.who].name}</b>${o.role ? `, ${c(WHO[o.who].role)}` : ''} ${c(WHO[o.who].agency)}</p>${o.you ? `<p class="you">${t('you')} ${o.you}</p>` : ''}<blockquote class="line">${quote(o.say)}</blockquote>${o.aside ? `<p class="aside">${o.aside}</p>` : ''}</section>
  <div class="table">${o.table}</div>` });
const slips = (body, cls = '') => `<div class="choices slips ${cls}">${body}</div>`;
const NOTE = '<path d="M4 1h7v8H8V7h1V3H6v7H3V8h1z"/>', HORN = '<path d="M1 4h2V3h1V2h1V1h1v10H5v-1H4V9H3V8H1zM8 4h1v4H8zM10 2h1v8h-1z"/>', SLASH = '<path class="cut" d="M0 11h1v-1h1V9h1V8h1V7h1V6h1V5h1V4h1V3h1V2h1V1h1V0h1v1h-1v1h-1v1H9v1H8v1H7v1H6v1H5v1H4v1H3v1H2v1H1v1H0z"/>';
/** Note and loudspeaker for the corner; the words stay for screen readers and as a hint under the mouse. */
const icons = () => [['music', NOTE, off.music ? 'off' : 'on'], ['sound', HORN, off.sound ? 'off2' : 'on2']].map(([k, d, w]) => btn(`toggle:${k}`, `<svg viewBox="0 0 12 12" aria-hidden="true">${d}${off[k] ? SLASH : ''}</svg>`, 'icon', `aria-pressed="${!off[k]}" aria-label="${t(k)}" title="${t(k)}: ${t(w)}"`)).join('');
const langs = () => `<span class="langs" role="group" aria-label="${t('lang')}">${btn('lang:en', 'EN', 'small', `lang="en" aria-label="English" title="English" aria-pressed="${lang === 'en'}"`)}${btn('lang:cs', 'CS', 'small', `lang="cs" aria-label="Čeština" title="Čeština" aria-pressed="${lang === 'cs'}"`)}</span>`;
const hears = () => btn('toggle:music', `${t('music')}: ${t(off.music ? 'off' : 'on')}`, 'small', `aria-pressed="${!off.music}"`) + btn('toggle:sound', `${t('sound')}: ${t(off.sound ? 'off2' : 'on2')}`, 'small', `aria-pressed="${!off.sound}"`);
const phone = (k, label) => `<button type="button" data-k="${k}" class="phone"><i aria-hidden="true"></i><span>${label}</span></button>`;

const foot = () => `<footer><span>${t('made')} <a href="https://hrot.org"><img src="img/hrot-star.svg" alt="" width="13" height="18"> Hrot</a> ${t('and')}</span>${btn('support', `♥ ${t('support')}`, 'small')}<span>${t('version')} ${VERSION} · ${t('dev')} · <a href="https://github.com/qrust44/tertius">${t('code')}</a></span></footer>`;

/** What makes one paper different from another. */
const EXTRA = { photo: () => '<img class="shot" src="img/photo.png" alt="" width="444" height="222">', statement: () => '<svg class="sign" viewBox="0 0 120 30" aria-hidden="true"><path d="M4 20C10 4 16 2 15 12S8 28 14 24 24 8 27 12 22 24 28 21 34 12 38 14 36 23 42 20 48 13 52 15 52 22 60 19 78 10 114 15"/></svg>' };

const SCREENS = {
  call: () => { const l = intro.lines[call], end = call === intro.lines.length - 1; return { cls: 'talk calling', scene: { kind: 'room', rain: .85, wax: 3, label: t('scEmpty') }, voice: 'silas', html: `<h1 class="vh">${t('phoneCall')}</h1>
    <section class="bubble wire"><p class="who"><b>${intro.name}</b>, ${c(intro.role)}</p><blockquote class="line">${quote(c(l.say))}</blockquote></section>
    <div class="table">${slips(btn('say', c(l.ask), 'main'))}${end ? '' : `<div class="choices row">${btn('skip', t('skip'), 'small')}</div>`}</div>` }; },

  title: () => ({ cls: 'title', scene: { kind: 'street', title: true, theo: 'lit', cafe: 'lit', rain: 1, label: t('scTitle') }, html: `
    <div class="top"><span class="hears">${icons()}</span>${langs()}</div>
    <h1><img src="img/wordmark.png" alt="Tertius" width="621" height="198"><i aria-hidden="true"></i></h1>
    <div class="go">${s ? phone('continue', t('resume')) + btn('restart', t('again')) : phone('new', t('start'))}</div>
    ${foot()}` }),

  arrival: () => { const a = cs.arrival[arr], end = arr === cs.arrival.length - 1; return facing({ ...a, title: c(cs.title), role: arr < 2, say: c(a.say), aside: end ? c(cs.terms) : '', table: slips(end ? btn('accept', t('accept'), 'main') + btn('decline', t('decline')) : btn('next', t('cont'), 'main')) }); },

  file: () => ({ scene: { kind: 'desk', rain: .7, wax: Math.min(3, R.questionsLeft(s, cs)), label: t('scDesk') }, cls: 'desk', html: `
    <div class="lead"><h1>${t('file')}</h1><p>${t('fileHelp')}</p><p class="note" role="status">${note}</p></div>
    <div class="papers">${R.documents(s, cs).map((d) => `<article class="paper doc-${d.id}"><h2>${c(d.title)}</h2>${d.id === 'photo' ? EXTRA.photo() : ''}${d.rows.map((r) => `<p>${marks(c(r))}</p>`).join('')}${d.note ? `<p class="margin">${c(d.note)}</p>` : ''}${d.id === 'statement' ? EXTRA.statement() : ''}</article>`).join('')}
      ${s.bought ? '' : `<article class="offer-doc"><p>${c(cs.buy)}</p>${btn('buy', t('buy'))}</article>`}<svg class="strings" aria-hidden="true"></svg></div>
    ${s.found.length ? `<ul class="found">${s.found.map((f) => `<li><b>${t('found')}:</b> ${c(cs.links.find((l) => l.id === f).text)}</li>`).join('')}</ul>` : ''}
    <div class="choices row">${btn('go:hearing', t('toHearing'), 'main')}${btn('decline', t('decline'))}</div>` }),

  hearing: () => {
    const q = cs.questions.find((x) => x.id === s.talk), left = R.questionsLeft(s, cs), list = R.questions(s, cs), other = seat === 'iris' ? 'theo' : 'iris', here = q && q.who === seat;
    if (q && butt) return facing({ ...q.then, title: t('hearing'), say: c(q.then.say), table: slips(btn('heard', t('cont'), 'main')) });
    const before = s.asked.length ? `<details><summary>${t('said')}</summary><div>${s.asked.map((id) => { const x = cs.questions.find((y) => y.id === id); return `<p><b>${c(x.ask)}</b><br>${WHO[x.who].name}: ${c(x.say)}<br>${WHO[x.then.who].name}: ${c(x.then.say)}</p>`; }).join('')}</div></details>` : '';
    const nav = `<div class="choices row">${left ? btn('turn', t(other === 'iris' ? 'turnIris' : 'turnTheo')) : ''}${btn('go:file', t('toFile'))}${btn('close', t('end'), left ? '' : 'main')}${before}</div>`;
    if (here && fresh) return facing({ ...q, title: t('hearing'), you: c(q.ask), say: c(q.say), table: slips(btn('then', t('cont'), 'main')) });
    return facing({ who: seat, mood: here ? q.mood : 'calm', title: t('hearing'), voice: fresh ? seat : null, say: left ? t(seat === 'iris' ? 'listenIris' : 'listenTheo') : '…', aside: left ? t('left', { n: left }) : t('noneLeft'),
      table: `${left ? slips(list.filter((x) => x.who === seat).map((x) => btn(`ask:${x.id}`, c(x.ask), x.needs ? 'fresh' : '')).join(''), 'many') : ''}${nav}` });
  },

  offer: () => facing({ ...cs.offer, title: t('offer'), role: true, say: c(cs.offer.say), aside: c(cs.offer.aside), table: slips(cs.offers.map((o) => btn(`offer:${o}`, c(cs.offer.options[o]))).join('')) }),

  verdict: () => { const d = draft, full = d.share !== undefined && d.damage && d.duty && d.reason, sum = d.share !== undefined && d.damage ? Math.round(d.damage * d.share / 100) : null;
    const opt = (k, v, label) => btn(`set:${k}:${v}`, label, 'opt', `aria-pressed="${String(d[k]) === String(v)}"`), group = (id, name, body, cls = '') => `<fieldset class="${cls}"><legend>${name}</legend><div class="opts">${body}</div></fieldset>`;
    return { scene: { kind: 'desk', rain: .7, wax: Math.min(3, R.questionsLeft(s, cs)), label: t('scDesk') }, cls: 'desk', html: `<article class="paper verdict"><h1>${t('verdict')}</h1>
    ${group('share', t('vShare'), cs.shares.map((x) => opt('share', x, `${x}:${100 - x}`)).join(''), 'five')}
    ${group('damage', t('vDamage'), cs.damages.map((x, i) => opt('damage', x, `${num(x)}, ${t(i ? 'vCut' : 'vFull')}`)).join(''))}
    ${group('duty', t('vDuty'), cs.duties.filter((x) => R.duties(s, cs).includes(x.id)).map((x) => opt('duty', x.id, c(x.text))).join(''))}
    ${group('reason', t('vReason'), cs.reasons.map((x) => opt('reason', x.id, c(x.text))).join(''))}
    <div class="sealing"><p role="status">${sum === null ? '' : `<b>${sum ? t('vSum', { n: sum }) : t('vZero')}</b> `}${full ? '' : t('vMissing')}</p>${btn('seal', `<img src="img/seal.png" alt="" width="90" height="90"><span>${t('seal')}</span>`, 'seal', full ? '' : 'disabled')}</div></article>` }; },

  after: () => { const r = s.result, vars = { final: r.final, award: r.award || 0, rest: cs.damages[0] - r.final }, e = cs.events[r.events[mail]], end = mail >= r.events.length, late = end || e.late;
    const bad = r.theo !== 'lit' || r.cafe !== 'lit', view = { cls: 'mail', scene: { kind: 'street', day: true, theo: r.theo === 'dark' ? 'dark' : 'lit', guards: r.theo === 'guards' && !late, cafe: r.cafe, rain: late ? 0 : bad ? .9 : .25, label: t(r.theo === 'guards' ? 'scGuards' : 'scAfter') } };
    if (!end) return { ...view, voice: null, html: `<h1 class="vh">${t('after')}</h1><article class="paper letter"><p class="when">${t(late ? 'week' : 'after')}</p><h2>${c(e.from)}</h2><p class="line">${c(e.text, vars)}</p>${btn('letter', t(mail === r.events.length - 1 ? 'sum' : 'nextLetter'), 'main')}</article>` };
    const base = R.newGame(0, cs).trust, feel = (k) => { const d = s.trust[k] - base[k]; return t(d > 3 ? 'up' : d < -3 ? 'down' : 'same'); }, row = (n, v) => `<div><dt>${n}</dt><dd>${v}</dd></div>`;
    return { ...view, html: `<article class="paper letter ledger"><h1>${t('law')}</h1>${r.declined ? `<p>${t('lawNone')}</p>` : `<p class="law">${c(cs.reasons.find((x) => x.id === s.verdict.reason).text)}</p><p>${t('lawP')}</p>`}
    <h2>${t('trust')}</h2><dl>${row(c('Sureguard'), feel('sureguard'))}${row(c('Ironhold'), feel('ironhold'))}${row(t('people'), feel('people'))}</dl>
    <h2>${t('purse')}</h2><dl>${r.income ? row(t('pFee'), `+${num(r.income)}`) : ''}${s.bought ? row(t('pRec'), `−${num(cs.recording)}`) : ''}${row(t('pLiving'), `−${num(cs.living)}`)}${row(t('pNow'), num(s.money))}</dl>
    <div class="choices row">${btn('retry', t('retry'), 'main')}${btn('home', t('home'))}</div><p class="small">${t('proto')}</p></article>` }; },
};

/** Words come out one after another while the mouth moves. The whole text is in the page from the start, so nothing jumps and readers get it at once. */
let speaking = 0;
function speak(node, who, done) {
  hush(); const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), texts = []; while (walk.nextNode()) texts.push(walk.currentNode);
  for (const x of texts) { const f = document.createDocumentFragment(); for (const w of x.data.split(/(?<=\s)/)) { const e = document.createElement('span'); e.className = 'w'; e.textContent = w; f.append(e); } x.replaceWith(f); }
  const words = [...node.querySelectorAll('.w')]; if (still.matches) { words.forEach((w) => w.classList.add('on')); return done?.(); }
  let i = 0; if (who) scene.talk(true);
  speaking = setInterval(() => {
    if (i >= words.length) { hush(); return done?.(); }
    const w = words[i++]; w.classList.add('on'); if (who) sfx('voice', who); if (/[.!?…,]\S?\s*$/.test(w.textContent) && i < words.length && who) { scene.talk(false); setTimeout(() => speaking && scene.talk(true), 190); }
  }, who ? 105 : 38);
}
function hush(all) { if (!speaking) return false; clearInterval(speaking); speaking = 0; scene.talk(false); if (all) document.querySelectorAll('#app .w').forEach((w) => w.classList.add('on')); return true; }
const still = matchMedia('(prefers-reduced-motion: reduce)');

/** Keeps bubbles at the mouths they belong to. */
function follow() {
  const b = $('.bubble');
  if (b?.matches('.wire') && innerWidth >= 900 && innerWidth > innerHeight) { const q = scene.at(284, 112), w = Math.min(600, innerWidth - 48), x = Math.max(24, Math.min(innerWidth - w - 24, q.x - w * .62)); b.style.width = `${w}px`; b.style.left = `${x}px`; b.style.top = `${Math.max(64, q.y - b.offsetHeight - 16)}px`; b.style.setProperty('--tail', `${q.x - x}px`); }
  else if (b) { const side = innerWidth >= 900 && innerWidth > innerHeight, q = side ? scene.at(247, 80) : scene.at(184, 128); document.body.style.setProperty('--desk', `${q.y}px`);
    if (side) { const h = b.offsetHeight; b.style.left = `${q.x}px`; b.style.width = `${Math.min(560, innerWidth - q.x - 24)}px`; b.style.top = `${Math.max(64, q.y - Math.min(b.offsetHeight - 30, h * .62))}px`; b.style.setProperty('--tail', `${q.y - Math.max(64, q.y - Math.min(b.offsetHeight - 30, h * .62))}px`); } else b.removeAttribute('style'); }
}
addEventListener('resize', follow);
scene.on.event = (n) => { if (n === 'steps' || lastView !== 'file') sfx(n); };
setInterval(() => weather(scene.rain(), document.body.className !== 'title' && document.body.className !== 'mail'), 1500);

let fresh = false, sitter = '', waiting = 0;
/** Tertius is made for a computer: something to point with and something to hover. Phones get a note instead of a squeezed game. */
const pc = matchMedia('(any-hover: hover) and (any-pointer: fine)').matches;
function note4phones() {
  document.documentElement.lang = lang; document.body.className = 'title phoneless';
  $('#app').innerHTML = `<div class="top">${langs()}</div><h1><img src="img/wordmark.png" alt="Tertius" width="621" height="198"><i aria-hidden="true"></i></h1><div class="note"><img src="img/seal.png" alt="" width="60" height="60"><p><b>${t('pcOnly')}</b></p><p>${t('pcWhy')}</p><p class="url">tertius.hrot.org</p>${btn('send', t('send'), 'main')}</div>${foot()}`;
  scene.show({ kind: 'street', title: true, theo: 'lit', cafe: 'lit', rain: 1, label: t('scTitle') }).catch(() => {});
}
function render(isNew) {
  if (!pc) return note4phones();
  document.documentElement.lang = lang; fresh = !!isNew; hush();
  const name = title || !s ? 'title' : call >= 0 && s.phase === 'arrival' ? 'call' : s.phase, v = SCREENS[name](), app = $('#app'), focus = document.activeElement?.dataset?.k, changed = isNew || name !== lastView, top = app.scrollTop;
  document.body.className = v.cls;
  $('#bar').innerHTML = name === 'title' ? '' : `<span>${t('day')}: ${c(cs.title)}</span><span>${t('money')} <b>${num(s.money)}</b> ${t('marks')}</span>${btn('menu', t('menu'), 'small')}`;
  app.innerHTML = v.html; const enter = v.scene.kind === 'room' && !!v.scene.who && v.scene.who !== sitter; sitter = v.scene.who; app.className = `${changed ? 'new' : ''} ${enter ? 'enter' : ''}`; clearTimeout(waiting);
  scene.show(v.scene).then(() => { follow(); weather(scene.rain(), v.cls !== 'title' && v.cls !== 'mail'); }).catch(() => {});
  if (changed) { scrollTo(0, 0); app.scrollTop = 0; const h = $('h1', app); h.tabIndex = -1; if (lastView) h.focus({ preventScroll: true }); }
  else { app.scrollTop = top; if (focus) document.querySelector(`[data-k="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true }); }
  const words = $('.line', app); if (words && changed && v.voice !== undefined) { const go = () => speak(words, v.voice); if (enter && !still.matches) { words.style.visibility = 'hidden'; waiting = setTimeout(() => { words.style.visibility = ''; go(); }, 1000); } else go(); } follow();
  lastView = name; strings(); just = '';
}
/** Red thread between the two places of every contradiction found. */
function strings() {
  const g = $('.strings'); if (!g) return; if (innerWidth < 700) { g.innerHTML = ''; return; } const o = g.parentElement.getBoundingClientRect(), at = (id) => { const r = $(`[data-k="mark:${id}"]`)?.getClientRects()[0]; return r && [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.height / 2]; };
  g.innerHTML = s.found.map((f) => { const l = cs.links.find((x) => x.id === f); let a = at(l.a), b = at(l.b); if (!a || !b) return ''; const dn = b[1] >= a[1] ? 1 : -1; const y1 = a[1] + dn * a[2], y2 = b[1] - dn * b[2] * (Math.abs(b[1] - a[1]) > 40 ? 1 : -1); return `<path pathLength="1" class="${f === just ? 'pull' : ''}" d="M${a[0]} ${y1} C${a[0]} ${y1 + dn * 34},${b[0]} ${y2 - (Math.abs(b[1] - a[1]) > 40 ? dn : -dn) * 34},${b[0]} ${y2}"/>`; }).join('');
}
addEventListener('resize', strings);
const save = () => store.set(KEY, JSON.stringify(s));
function play(a, fresh = true) { s = R.act(s, a, cs); save(); render(fresh); }
function start(ring = true) { s = R.newGame(crypto.getRandomValues(new Uint32Array(1))[0], cs); title = false; call = ring === false ? -1 : 0; arr = 0; seat = 'iris'; butt = false; mail = 0; pick = null; note = ''; draft = {}; save(); render(true); }

const DO = {
  new: () => start(), retry: () => start(false), say: () => { if (++call >= intro.lines.length) { call = -1; sfx('hangup'); } render(true); }, skip: () => { call = -1; sfx('hangup'); render(true); }, continue: () => { title = false; mail = 0; butt = false; render(true); }, restart: () => ask(t('againAsk'), start), home: () => { title = true; render(true); },
  lang: (l) => { lang = l; store.set(LANG, l); note = ''; render(); if ($('#dialog').open) menu(); }, next: () => { arr++; render(true); }, accept: () => play({ t: 'accept' }), decline: () => ask(t('declineAsk'), () => { mail = 0; play({ t: 'decline' }); }),
  turn: () => { seat = seat === 'iris' ? 'theo' : 'iris'; render(true); }, then: () => { butt = true; render(true); }, heard: () => { butt = false; s.talk = null; save(); render(true); }, letter: () => { mail++; sfx('paper'); render(true); },
  send: async () => { const url = 'https://tertius.hrot.org'; try { if (navigator.share) await navigator.share({ title: 'Tertius', url }); else { await navigator.clipboard.writeText(url); document.querySelector('[data-k=send]').textContent = t('copied'); } } catch { /* closed without sending */ } },
  toggle: (k) => { toggle(k); sfx('click'); if ($('#dialog').open) menu(); else { const b = document.querySelectorAll('.hears'); b.forEach((x) => { x.innerHTML = icons(); }); document.querySelector(`[data-k="toggle:${k}"]`)?.focus(); } },
  go: (to) => { sfx('paper'); butt = false; s.talk = null; note = ''; pick = null; play({ t: 'go', to }); }, buy: () => { sfx('coin'); setTimeout(sfx, 260, 'paper'); play({ t: 'buy' }, false); },
  mark: (id) => { sfx('pencil');
    if (!pick || pick === id) { pick = pick ? null : id; note = pick ? t('picked') : ''; return render(); }
    const l = R.linkOf(cs, pick, id); pick = null; if (l && s.found.includes(l.id)) { note = `${t('found')}: ${c(l.text)}`; return render(); }
    if (l) just = l.id; note = l ? `<b>${t('found')}:</b> ${c(l.text)}` : c(cs.noLink); if (l) play({ t: 'link', a: l.a, b: l.b }, false); else render();
  },
  ask: (q) => { butt = false; play({ t: 'ask', q }); }, close: () => { butt = false; play({ t: 'close' }); }, offer: (o) => { sfx('paper'); play({ t: 'offer', o }); },
  set: (k, v) => { sfx('pencil'); draft[k] = k === 'share' || k === 'damage' ? +v : v; render(); },
  seal: (_, __, b) => { if (b.dataset.done) return; b.dataset.done = 1; b.classList.add('down'); setTimeout(sfx, 230, 'stamp'); setTimeout(() => { const v = draft; draft = {}; play({ t: 'verdict', ...v }); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650); },
  menu, support, shut: () => $('#dialog').close(), copy: async (i, _, b) => { try { await navigator.clipboard.writeText(ADDRESSES[i]); b.textContent = t('copied'); } catch { getSelection().selectAllChildren(b.previousElementSibling); } },
};
function dialog(html) { const d = $('#dialog'); d.innerHTML = html; if (!d.open) d.showModal(); }
let yes = null;
function ask(q, f) { yes = f; dialog(`<p>${q}</p><div class="choices row">${btn('yes', t('yes'), 'main')}${btn('shut', t('no'))}</div>`); }
DO.yes = () => { $('#dialog').close(); yes?.(); };
function menu() {
  dialog(`<h2>${t('menu')}</h2><p>${t('lang')}</p><div class="langs">${btn('lang:en', 'English', '', `lang="en" aria-pressed="${lang === 'en'}"`)}${btn('lang:cs', 'Čeština', '', `lang="cs" aria-pressed="${lang === 'cs'}"`)}</div><p>${t('sound')}</p><div class="hears">${hears()}</div>
  <div class="choices">${btn('restart', t('again'))}${btn('leave', t('home'))}${btn('shut', t('close'), 'main')}</div><p class="small">${t('version')} ${VERSION}</p>`);
}
DO.leave = () => { $('#dialog').close(); DO.home(); };
function support() {
  const coin = (n, p, b) => `<section><h3>${n}</h3><p>${p}</p>${b}</section>`, link = (u, x) => `<a class="btn" href="${u}" target="_blank" rel="noopener">${x}</a>`, addr = (i) => `<code>${ADDRESSES[i]}</code>${btn(`copy:${i}`, t('copy'), 'small')}`;
  dialog(`<h2>${t('support')}</h2><p>${t('sIntro')}</p>${coin('Buy Me a Coffee', t('sCoffee'), link(COFFEE, t('sCoffeeB')))}${coin('Liberapay', t('sLibera'), link(LIBERA, t('sLiberaB')))}${coin('Bitcoin', t('sBtc'), addr(0))}${coin('Lightning (BOLT12)', t('sLn'), addr(1))}${coin('Monero', t('sXmr'), addr(2))}<div class="choices">${btn('shut', t('close'), 'main')}</div>`);
}
for (const n of ['pointerdown', 'keydown']) document.addEventListener(n, wake, { capture: true });
document.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) { if (!e.target.closest('a,summary,details,dialog')) hush(true); return; } const [k, a, v] = b.dataset.k.split(':'), slip = b.closest('.slips'), rings = b.matches('.phone'); if (busy) return;
  // a slip slides across the desk, the receiver comes off the hook, and only then things happen
  if (slip || rings) sfx(rings ? 'pickup' : 'slide'); else if (b.matches('button') && !b.matches('.opt,.seal,.icon')) sfx('click');
  if ((slip || rings) && !still.matches) { busy = true; b.classList.add('sent'); slip?.classList.add('gone'); setTimeout(() => { busy = false; b.classList.remove('sent'); slip?.classList.remove('gone'); DO[k](a, v, b); }, rings ? 420 : 230); } else DO[k](a, v, b); });
// a paper whispers under the hand
document.addEventListener('pointerover', (e) => { const b = e.target.closest?.('.slips button,.phone,.mark'); if (b && !b.contains(e.relatedTarget)) sfx('touch'); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.mark')) { e.preventDefault(); e.target.click(); } });
// Enter or space: finish the sentence, then go on.
document.addEventListener('keydown', (e) => { if ((e.key !== 'Enter' && e.key !== ' ') || $('#dialog').open || title || e.target.closest?.('button,a,summary,.mark')) return; if (hush(true)) return e.preventDefault(); const m = document.querySelectorAll('#app .slips button, #app .letter > button'); if (m.length === 1) { e.preventDefault(); m[0].click(); } });
// Number keys pick the choices on screen in order.
document.addEventListener('keydown', (e) => {
  if (!/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || $('#dialog').open) return;
  [...document.querySelectorAll('#app .choices button, #app .go > button, #app .letter > button')][e.key - 1]?.click();
});
render();
document.fonts?.ready.then(() => { strings(); follow(); });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
