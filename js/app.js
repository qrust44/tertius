import cs from './cases/parking.js';
import * as R from './rules.js';
import { T, VERSION } from './ui.js';
import { show } from './scene.js';
import { ADDRESSES, COFFEE, LIBERA } from './support.js';

const $ = (s, e = document) => e.querySelector(s), KEY = 'tertius.save', LANG = 'tertius.lang';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode: play without saving */ } }, del(k) { try { localStorage.removeItem(k); } catch { /* same */ } } };
let lang = ['en', 'cs'].includes(store.get(LANG)) ? store.get(LANG) : ((navigator.languages || [navigator.language])[0] || '').toLowerCase().startsWith('cs') ? 'cs' : 'en';
let s = load(), title = true, pick = null, note = '', draft = {}, lastView = '';

function load() { try { const x = JSON.parse(store.get(KEY)); return R.valid(x, cs) ? x : null; } catch { return null; } }
const t = (k, v = {}) => fill(T[k][lang === 'cs' ? 1 : 0], v);
const c = (o, v) => fill(o[lang], v).replace(/(\d) (?=\d{3})/g, '$1\u00a0');
const fill = (x, v = {}) => x.replace(/\{(\w+)\}/g, (_, k) => (typeof v[k] === 'number' ? num(v[k]) : v[k]));
const num = (n) => n.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB').replace(/\s/g, '\u00a0');
const btn = (k, label, cls = '', attr = '') => `<button type="button" data-k="${k}" class="${cls}" ${attr}>${label}</button>`;
const marks = (x) => x.replace(/\[\[(\w+)\|(.+?)\]\]/g, (_, id, w) => {
  const hit = cs.links.some((l) => s.found.includes(l.id) && (l.a === id || l.b === id));
  return `<span role="button" tabindex="0" data-k="mark:${id}" class="mark${hit ? ' hit' : ''}" aria-pressed="${pick === id}">${w}</span>`;
});
const speaker = (o) => `<p class="who">${c(o.name)}</p>`;
const quote = (o) => `<blockquote>${lang === 'cs' ? '„' : '“'}${c(o.say)}${lang === 'cs' ? '“' : '”'}</blockquote>`;
const NAME = { iris: 'Iris', theo: 'Theo', magnus: 'Magnus' };

let arr = 0;
const SCREENS = {
  title: () => ({ scene: ['street-lit-lit', 'title', t('scTitle')], cls: 'title', html: `
    <h1><img src="img/wordmark.png" alt="Tertius" width="464" height="88"></h1><p class="tag">${t('tagline')}</p>
    <div class="go">${s ? btn('continue', t('cont'), 'main') + btn('restart', t('again')) : btn('new', t('start'), 'main')}
      <span class="langs" role="group" aria-label="${t('lang')}">${btn('lang:en', 'English', '', `lang="en" aria-pressed="${lang === 'en'}"`)}${btn('lang:cs', 'Čeština', '', `lang="cs" aria-pressed="${lang === 'cs'}"`)}</span></div>
    <footer><span>${t('made')} <a href="https://hrot.org"><img src="img/hrot-star.svg" alt="" width="13" height="18"> Hrot</a> ${t('and')}</span>${btn('support', `♥ ${t('support')}`, 'small')}<span>${t('version')} ${VERSION} · ${t('dev')} · <a href="https://github.com/qrust44/tertius">${t('code')}</a></span></footer>` }),

  arrival: () => { const a = cs.arrival[arr], last = arr === cs.arrival.length - 1; return { scene: [`${a.who}-${a.mood}`, 'lamp', t('scLamp', { n: NAME[a.who] })], cls: 'side', html: `
    <h1>${c(cs.title)}</h1>${speaker(a)}${quote(a)}${last ? `<p>${c(cs.terms)}</p>` : ''}
    <div class="choices">${last ? btn('accept', t('accept'), 'main') + btn('decline', t('decline')) : btn('next', t('cont'), 'main')}</div>` }; },

  file: () => ({ scene: ['hands', 'desk', t('scDesk')], cls: 'desk', html: `
    <div class="lead"><h1>${t('file')}</h1><p>${t('fileHelp')}</p><p class="note" role="status">${note}</p></div>
    <div class="papers">${R.documents(s, cs).map((d) => `<article class="paper"><h2>${c(d.title)}</h2>${d.rows.map((r) => `<p>${marks(c(r))}</p>`).join('')}${d.note ? `<p class="margin">${c(d.note)}</p>` : ''}</article>`).join('')}
      ${s.bought ? '' : `<article class="offer-doc"><p>${c(cs.buy)}</p>${btn('buy', t('buy'))}</article>`}<svg class="strings" aria-hidden="true"></svg></div>
    ${s.found.length ? `<ul class="found">${s.found.map((f) => `<li><b>${t('found')}:</b> ${c(cs.links.find((l) => l.id === f).text)}</li>`).join('')}</ul>` : ''}
    <div class="choices row">${btn('go:hearing', t('toHearing'), 'main')}${btn('decline', t('decline'))}</div>` }),

  hearing: () => { const q = cs.questions.find((x) => x.id === s.talk), left = R.questionsLeft(s, cs), who = q ? q.who : 'iris', list = R.questions(s, cs), before = s.asked.filter((x) => x !== s.talk);
    return { scene: [`${who}-${q ? q.mood : 'calm'}`, 'lamp', t('scLamp', { n: NAME[who] })], cls: 'side', html: `
    <h1>${t('hearing')}</h1>${q ? `<p class="who">${t(who === 'iris' ? 'youIris' : 'youTheo')} ${c(q.ask)}</p>${quote(q)}` : `<p class="who">Iris</p><p>${t('listening')}</p>`}
    <p class="note" role="status">${left ? t('left', { n: left }) : t('noneLeft')}</p>
    ${left ? ['iris', 'theo'].map((w) => { const l = list.filter((x) => x.who === w); return l.length ? `<h2>${NAME[w]}</h2><div class="choices">${l.map((x) => btn(`ask:${x.id}`, c(x.ask), x.needs ? 'fresh' : '')).join('')}</div>` : ''; }).join('') : ''}
    ${before.length ? `<details><summary>${t('said')}</summary>${before.map((id) => { const x = cs.questions.find((y) => y.id === id); return `<p><b>${c(x.ask)}</b><br>${NAME[x.who]}: ${c(x.say)}</p>`; }).join('')}</details>` : ''}
    <div class="choices row">${btn('go:file', t('toFile'))}${btn('close', t('end'), left ? '' : 'main')}</div>` }; },

  offer: () => ({ scene: ['magnus-calm', 'lamp', t('scLamp', { n: 'Magnus' })], cls: 'side', html: `
    <h1>${t('offer')}</h1>${speaker(cs.offer)}${quote(cs.offer)}<div class="choices">${cs.offers.map((o) => btn(`offer:${o}`, c(cs.offer.options[o]))).join('')}</div>` }),

  verdict: () => { const d = draft, full = d.share !== undefined && d.damage && d.duty && d.reason, sum = d.share !== undefined && d.damage ? Math.round(d.damage * d.share / 100) : null;
    const opt = (k, v, label) => btn(`set:${k}:${v}`, label, 'opt', `aria-pressed="${String(d[k]) === String(v)}"`), group = (id, name, body, cls = '') => `<fieldset class="${cls}"><legend>${name}</legend><div class="opts">${body}</div></fieldset>`;
    return { scene: ['hands', 'desk', t('scDesk')], cls: 'desk', html: `<article class="paper verdict"><h1>${t('verdict')}</h1>
    ${group('share', t('vShare'), cs.shares.map((x) => opt('share', x, `${x}:${100 - x}`)).join(''), 'five')}
    ${group('damage', t('vDamage'), cs.damages.map((x, i) => opt('damage', x, `${num(x)}, ${t(i ? 'vCut' : 'vFull')}`)).join(''))}
    ${group('duty', t('vDuty'), cs.duties.filter((x) => R.duties(s, cs).includes(x.id)).map((x) => opt('duty', x.id, c(x.text))).join(''))}
    ${group('reason', t('vReason'), cs.reasons.map((x) => opt('reason', x.id, c(x.text))).join(''))}
    <div class="sealing"><p role="status">${sum === null ? '' : `<b>${sum ? t('vSum', { n: sum }) : t('vZero')}</b> `}${full ? '' : t('vMissing')}</p>${btn('seal', `<img src="img/seal.png" alt="" width="90" height="90"><span>${t('seal')}</span>`, 'seal', full ? '' : 'disabled')}</div></article>` }; },

  after: () => { const r = s.result, vars = { final: r.final, award: r.award || 0, rest: cs.damages[0] - r.final }, letter = (e) => `<article class="paper letter"><h3>${typeof cs.events[e].from === 'string' ? cs.events[e].from : c(cs.events[e].from)}</h3><p>${c(cs.events[e].text, vars)}</p></article>`;
    const late = r.events.filter((e) => cs.events[e].late), first = r.events.filter((e) => !cs.events[e].late), base = R.newGame(0, cs).trust;
    const law = r.declined ? `<p>${t('lawNone')}</p>` : `<p class="law">${c(cs.reasons.find((x) => x.id === s.verdict.reason).text)}</p><p>${t('lawP')}</p>`;
    const feel = (k) => { const d = s.trust[k] - base[k]; return t(d > 3 ? 'up' : d < -3 ? 'down' : 'same'); };
    return { scene: [`street-${r.theo}-${r.cafe}`, 'street', t(r.theo === 'guards' ? 'scGuards' : 'scTitle')], cls: 'side tall', html: `
    <h1>${t('after')}</h1>${first.map(letter).join('')}${late.length ? `<h2>${t('week')}</h2>${late.map(letter).join('')}` : ''}
    <h2>${t('law')}</h2>${law}
    <h2>${t('trust')}</h2><dl>${[['aegis', 'Aegis'], ['bastion', 'Bastion'], ['people', t('people')]].map(([k, n]) => `<div><dt>${n}</dt><dd>${feel(k)}</dd></div>`).join('')}</dl>
    <h2>${t('purse')}</h2><dl>${r.income ? `<div><dt>${t('pFee')}</dt><dd>+${num(r.income)}</dd></div>` : ''}${s.bought ? `<div><dt>${t('pRec')}</dt><dd>−${num(cs.recording)}</dd></div>` : ''}<div><dt>${t('pLiving')}</dt><dd>−${num(cs.living)}</dd></div><div><dt>${t('pNow')}</dt><dd>${num(s.money)}</dd></div></dl>
    <div class="choices">${btn('new', t('retry'), 'main')}${btn('home', t('home'))}</div><p class="small">${t('proto')}</p>` }; },
};

function render(fresh) {
  document.documentElement.lang = lang;
  const name = title || !s ? 'title' : s.phase, v = SCREENS[name](), app = $('#app'), focus = document.activeElement?.dataset?.k, changed = fresh || name !== lastView;
  document.body.className = v.cls;
  $('#bar').innerHTML = name === 'title' ? '' : `<span>${t('day')}: ${c(cs.title)}</span><span>${t('money')} <b>${num(s.money)}</b> ${t('marks')}</span>${btn('menu', t('menu'), 'small')}`;
  app.innerHTML = v.html; show(...v.scene).catch(() => {});
  if (changed) { scrollTo(0, 0); app.scrollTop = 0; const h = $('h1', app); h.tabIndex = -1; if (lastView) h.focus({ preventScroll: true }); }
  else if (focus) document.querySelector(`[data-k="${CSS.escape(focus)}"]`)?.focus({ preventScroll: true });
  lastView = name; strings();
}
/** Red thread between the two places of every contradiction found. */
function strings() {
  const g = $('.strings'); if (!g) return; if (innerWidth < 700) { g.innerHTML = ''; return; } const o = g.parentElement.getBoundingClientRect(), at = (id) => { const r = $(`[data-k="mark:${id}"]`)?.getBoundingClientRect(); return r && [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.height / 2]; };
  g.innerHTML = s.found.map((f) => { const l = cs.links.find((x) => x.id === f); let a = at(l.a), b = at(l.b); if (!a || !b) return ''; const dn = b[1] >= a[1] ? 1 : -1; const y1 = a[1] + dn * a[2], y2 = b[1] - dn * b[2] * (Math.abs(b[1] - a[1]) > 40 ? 1 : -1); return `<path d="M${a[0]} ${y1} C${a[0]} ${y1 + dn * 34},${b[0]} ${y2 - (Math.abs(b[1] - a[1]) > 40 ? dn : -dn) * 34},${b[0]} ${y2}"/>`; }).join('');
}
addEventListener('resize', strings);
const save = () => store.set(KEY, JSON.stringify(s));
function play(a, fresh = true) { s = R.act(s, a, cs); save(); render(fresh); }
function start() { s = R.newGame(crypto.getRandomValues(new Uint32Array(1))[0], cs); title = false; arr = 0; pick = null; note = ''; draft = {}; save(); render(true); }

const DO = {
  new: start, continue: () => { title = false; render(true); }, restart: () => ask(t('againAsk'), start), home: () => { title = true; render(true); },
  lang: (l) => { lang = l; store.set(LANG, l); note = ''; render(); if ($('#dialog').open) menu(); }, next: () => { arr++; render(true); }, accept: () => play({ t: 'accept' }), decline: () => ask(t('declineAsk'), () => play({ t: 'decline' })),
  go: (to) => { note = ''; pick = null; play({ t: 'go', to }); }, buy: () => play({ t: 'buy' }, false),
  mark: (id) => {
    if (!pick || pick === id) { pick = pick ? null : id; note = pick ? t('picked') : ''; return render(); }
    const l = R.linkOf(cs, pick, id); pick = null; if (l && s.found.includes(l.id)) { note = `${t('found')}: ${c(l.text)}`; return render(); }
    note = l ? `<b>${t('found')}:</b> ${c(l.text)}` : c(cs.noLink); if (l) play({ t: 'link', a: l.a, b: l.b }, false); else render();
  },
  ask: (q) => { play({ t: 'ask', q }); }, close: () => play({ t: 'close' }), offer: (o) => play({ t: 'offer', o }),
  set: (k, v) => { draft[k] = k === 'share' || k === 'damage' ? +v : v; render(); },
  seal: (_, __, b) => { if (b.dataset.done) return; b.dataset.done = 1; b.classList.add('down'); setTimeout(() => { const v = draft; draft = {}; play({ t: 'verdict', ...v }); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650); },
  menu, support, shut: () => $('#dialog').close(), copy: async (i, _, b) => { try { await navigator.clipboard.writeText(ADDRESSES[i]); b.textContent = t('copied'); } catch { getSelection().selectAllChildren(b.previousElementSibling); } },
};
function dialog(html) { const d = $('#dialog'); d.innerHTML = html; if (!d.open) d.showModal(); }
let yes = null;
function ask(q, f) { yes = f; dialog(`<p>${q}</p><div class="choices row">${btn('yes', t('yes'), 'main')}${btn('shut', t('no'))}</div>`); }
DO.yes = () => { $('#dialog').close(); yes?.(); };
function menu() {
  dialog(`<h2>${t('menu')}</h2><p>${t('lang')}</p><div class="langs">${btn('lang:en', 'English', '', `lang="en" aria-pressed="${lang === 'en'}"`)}${btn('lang:cs', 'Čeština', '', `lang="cs" aria-pressed="${lang === 'cs'}"`)}</div>
  <div class="choices">${btn('restart', t('again'))}${btn('leave', t('home'))}${btn('shut', t('close'), 'main')}</div><p class="small">${t('version')} ${VERSION}</p>`);
}
DO.leave = () => { $('#dialog').close(); DO.home(); };
function support() {
  const coin = (n, p, b) => `<section><h3>${n}</h3><p>${p}</p>${b}</section>`, link = (u, x) => `<a class="btn" href="${u}" target="_blank" rel="noopener">${x}</a>`, addr = (i) => `<code>${ADDRESSES[i]}</code>${btn(`copy:${i}`, t('copy'), 'small')}`;
  dialog(`<h2>${t('support')}</h2><p>${t('sIntro')}</p>${coin('Buy Me a Coffee', t('sCoffee'), link(COFFEE, t('sCoffeeB')))}${coin('Liberapay', t('sLibera'), link(LIBERA, t('sLiberaB')))}${coin('Bitcoin', t('sBtc'), addr(0))}${coin('Lightning (BOLT12)', t('sLn'), addr(1))}${coin('Monero', t('sXmr'), addr(2))}<div class="choices">${btn('shut', t('close'), 'main')}</div>`);
}
document.addEventListener('click', (e) => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; const [k, a, v] = b.dataset.k.split(':'); DO[k](a, v, b); });
document.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.mark')) { e.preventDefault(); e.target.click(); } });
// Number keys pick the choices on screen in order.
document.addEventListener('keydown', (e) => {
  if (!/^[1-9]$/.test(e.key) || e.ctrlKey || e.metaKey || e.altKey || $('#dialog').open) return;
  [...document.querySelectorAll('#app .choices button, #app .go > button')][e.key - 1]?.click();
});
render();
document.fonts?.ready.then(strings);
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
