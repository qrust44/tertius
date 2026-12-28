// The nights: what somebody can do in the evening instead of going to sleep. No verdicts, nothing that has to be known for the cases: a small game of its own, a few shots around it and one thing to keep.
// NIGHTS is data. A game paints on a canvas of 480 × 200, film.js turns it into the same dots as the films; people speak through `say`, nobody explains anything.
import M from './places.js';
const t = (en, cs) => ({ en, cs });
const f = (film, secs, o = {}) => ({ film, secs, night: true, ...o }), W = { rain: .8 };
/** steps: film (shots like in story.js), game, keep (a thing that stays: pic in img/nights/things.png or paper). Nobody has to: there is always an invitation first. */
export const NIGHTS = {
  1: { name: t('Fuses', 'Pojistky'), face: 'n1_down', call: t('The light has gone out in the whole house. Ada is calling from the stairs.', 'V celém domě zhaslo. Ada volá ze schodů.'), go: t('Take the candle', 'Vzít svíčku'), morning: t('Light in the whole house. A jar of plums stands outside your door.', 'V celém domě se svítí. Za dveřmi stojí sklenice švestek.'),
    steps: [
      { film: [f('n1_dark', 8, { ...W, sfx: 'lampout', late: 3 }), f('n1_ada', 9, { sfx: 'creak' }), f('n1_down', 8, { sfx: 'creak', late: 3.6 })] },
      { game: 'cellar' }, { game: 'board' }, { film: [f('n1_hand', 7.5, { sfx: 'creak', late: 1.4 }), f('n1_turn', 6.5, { sfx: 'steps', late: .3 })] }, { game: 'last' },
      { film: [f('n1_light', 8), f('n1_lamp', 9, { ...W, sfx: 'lampon', late: 1.2 })] },
      { keep: 'fuse', pic: 'f0', name: t('A burnt fuse', 'Vyhořelá pojistka'), text: t('The old one, from the fourth socket. On its label somebody has written in pencil: lamp under the window. The house has put 300 nokts together for your trouble.', 'Ta stará, ze čtvrté zdířky. Na štítku je tužkou napsáno: lampa pod oknem. Dům se ti za tu práci složil na 300 noktů.') }] },
  2: { name: t('After closing time', 'Po zavíračce'), face: 'n2_apron', call: t('Ten at night. The café is closed, but there is still light in it. Iris is waving at you.', 'Deset večer. Kavárna má zavřeno, ale ještě se v ní svítí. Iris na tebe mává.'), go: t('Go over', 'Zajít tam'), morning: t('Your sleeves still smell of coffee.', 'Rukávy ještě voní po kávě.'),
    steps: [
      { film: [f('n2_sign', 8, { ...W, sfx: 'clink', late: 1 }), f('n2_apron', 9, { sfx: 'cups' })] }, { game: 'cafe' },
      { film: [f('n2_book', 11, { sfx: 'cups' }), f('n2_cup', 9, { sfx: 'clink', late: 1.6 }), f('n2_coin', 10, { ...W, sfx: 'coin', late: 4.6 })] },
      { keep: 'slip', paper: t('1 coffee / for whoever comes last / PAID', '1 káva / pro toho, kdo přijde poslední / ZAPLACENO'), name: t('A slip from the café', 'Lístek z kavárny'), text: t('It lay under the cup. The same hand has written one for every evening. Next to it Iris has counted out 300 nokts for your help.', 'Ležel pod hrnkem. Stejná ruka takový píše na každý večer. Vedle ti Iris za pomoc odpočítala 300 noktů.') }] },
};
const pic = (src) => { const i = new Image(); i.src = `img/nights/${src}`; return i; }, ready = (i) => i.complete && i.naturalWidth > 0, PICS = {}, get = (n) => PICS[n] ||= pic(n);
export const soon = (d) => { for (const n of d === 1 ? ['cellar.webp', 'pieces.webp', 'lines.png', 'board.webp', 'things.png'] : ['things.png']) get(n); };
const THINGS = ['black', 'milk', 'tea', 'cocoa', 'water', 'f10', 'f6', 'f16', 'f0'], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);
export const thing = (n, cls = '') => `<i class="thing ${cls}" style="background-position:calc(var(--t)*${-56 * THINGS.indexOf(n)}px) 0" aria-hidden="true"></i>`;
const cv = globalThis.document?.createElement('canvas'), g = cv?.getContext('2d'); if (cv) { cv.width = 480; cv.height = 200; }   // the tests read this file without a browser

/** The lines around things in the cellar: black ones where there is light, thin pale ones that show a shape even in the dark. Drawn anew only when something has been taken or opened. */
const INKED = { key: '' };
function inked(img, now) {
  const key = JSON.stringify(now); if (INKED.key === key) return INKED; if (!INKED.src) { const c = document.createElement('canvas'); c.width = 960; c.height = 600; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(img, 0, 0); INKED.src = q.getImageData(0, 0, 960, 600).data; for (const k of ['black', 'pale']) { INKED[k] = document.createElement('canvas'); INKED[k].width = 960; INKED[k].height = 200; } }
  const state = new Uint8Array(960 * 200); for (const [k, st] of now) { const [X, Y, w, h] = M.crops[k]; for (let y = Y; y < Y + h; y++) state.fill(st, y * 960 + X, y * 960 + X + w); }
  for (const [k, ch, v] of [['black', 0, 0], ['pale', 1, 255]]) { const q = INKED[k].getContext('2d'), d = q.createImageData(960, 200); for (let i = 0; i < state.length; i++) if (INKED.src[(state[i] * 192000 + i) * 4 + ch] > 127) { d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; } q.putImageData(d, 0, 0); }
  INKED.key = key; return INKED;
}
/** Ada stands at the top of the stairs and hears everything. */
const ADA = {
  start: t('The spare ones must be down there somewhere! Three of them!', 'Náhradní tam někde musí být! Tři!'), draught: t('There’s a draught! Cover the flame with your hand!', 'Táhne tam! Schovejte plamen za ruku!'), out: t('It’s gone dark! You’ve got matches, haven’t you?', 'Ono vám to zhaslo! Sirky snad máte?'),
  got: [t('One? Two more!', 'Jedna? Ještě dvě!'), t('Two! And the last one!', 'Dvě! A ještě poslední!'), t('Three! Now to the board, all the way on the right!', 'Tři! Teď k rozvaděči, úplně vpravo!')], early: t('Have you got all three? Not yet, have you?', 'Už máte všechny tři? Ještě ne, že?'),
  jars: t('Mind my plums! They’re for Christmas!', 'Pozor na moje švestky! Jsou na Vánoce!'), bulbs: t('Bulbs? What bulbs? I’ve never bought any bulbs.', 'Žárovky? Jaké žárovky? Já žádné nekupovala.'), clock: t('Ten past two? It has been showing that for years.', 'Dvě hodiny deset? To ukazují už roky.'), coal: t('Nobody has burned coal in this house since I moved in.', 'Uhlím se tu netopí, co tu bydlím.'),
  chalk: t('Lines on the wall? Silas counted everything. But he never went down there.', 'Čárky na zdi? Silas počítal všechno. Jenže dolů nikdy nechodil.'), ladder: t('A ladder? There’s no ladder in this house.', 'Žebřík? V tomhle domě žádný žebřík není.'), bike: t('That’s Silas’s bicycle. He rode it once. Downhill.', 'To je Silasovo kolo. Jel na něm jednou. Z kopce.'),
  tools: t('Oiled? Well, not by me.', 'Naolejované? Já to nebyla.'), red: t('Is the red box locked? Then leave it locked.', 'Červená bedna je zamčená? Tak ji nechte zamčenou.'), window: t('Shut that window! It won’t shut? No, it never would.', 'Zavřete to okno! Nejde? To nikdy nešlo.'), steps: t('You’re not giving up, are you? My fridge is thawing!', 'Snad to nevzdáváte? Teče mi lednička!'),
  cat: t('Was that a cat? We haven’t got a cat.', 'To byla kočka? My žádnou nemáme.'), hint: [t('Have you looked among my jars?', 'Díval se už někdo mezi moje sklenice?'), t('There’s a bench down there. With a drawer!', 'Je tam ponk. Se šuplíkem!'), t('Something is sitting on the sack, I can hear it from here!', 'Na tom pytli něco sedí, slyším to až sem!')],
};
const NAMES = { fuse0: t('the shelf with the jars', 'police se sklenicemi'), drawer: t('the drawer', 'šuplík'), cat: t('the sack', 'pytel'), jars: t('jars', 'sklenice'), bulbs: t('boxes at the top', 'krabičky nahoře'), clock: t('a clock', 'hodiny'), coal: t('coal', 'uhlí'), chalk: t('lines on the wall', 'čárky na zdi'), ladder: t('two hooks', 'dva háky'), bike: t('a bicycle', 'kolo'), tools: t('tools', 'nářadí'), red: t('a red box', 'červená bedna'), window: t('the window', 'okno'), steps: t('the steps', 'schody'), board: t('the fuse board', 'rozvaděč') };
const REACH = { jars: 30, coal: 30, bike: 24, board: 34, window: 22, tools: 26, steps: 40, cat: 24, drawer: 26, ladder: 20, chalk: 20, clock: 14, bulbs: 22, red: 14, fuse0: 13 };

/** x: { say(who, words, x), hush(), sfx, done(), still, at(clientX, clientY) -> the picture, spot(x, y) -> the window, c(words), t(key) } */
function cellar(x) {
  let now = 0, cam = 0, cx = 120, cy = 104, tx = 200, ty = 104, lit = true, cover = false, held = 0, wind = -1, next = 13, taught = false, strikes = 0, flash = 0, cat = true, gone = -1, open = false, got = [], since = 0, hinted = 0, hot = null, told = {}, over = false, root = null, keys = {}, label = null, moved = 0, dark = 0;
  const A = M.at, spots = () => ({ fuse0: got.includes(0) ? null : A.fuse0, drawer: A.drawer, cat: got.includes(2) ? null : A.cat, jars: A.jars, bulbs: A.bulbs, clock: A.clock, coal: A.coal, chalk: A.chalk, ladder: A.ladder, bike: A.bike, tools: A.tools, red: A.red, window: A.window, steps: [22, 120], board: A.board });
  const ada = (k) => { told[k] = 1; x.say('ada', typeof k === 'string' ? ADA[k] : k, 0); }, take = (i) => { got.push(i); since = now; hinted = 0; x.sfx('clink'); ada(ADA.got[got.length - 1]); draw(); };
  const act = (id) => {
    if (over) return; if (!lit) return strike(); if (id === 'fuse0') return take(0);
    if (id === 'drawer') { if (!open) { open = true; return x.sfx('drawer'); } return got.includes(1) ? x.sfx('drawer') : take(1); }
    if (id === 'cat') { if (cat) { cat = false; gone = now; x.sfx('cat'); return ada('cat'); } return take(2); }
    if (id === 'board') { if (got.length < 3) return ada('early'); over = true; x.sfx('steps'); return setTimeout(x.done, 700); }
    x.sfx(id === 'bike' ? 'clink' : id === 'window' ? 'gust' : id === 'jars' ? 'glasses' : id === 'steps' ? 'creak' : 'touch'); ada(id);
  };
  const strike = () => { strikes++; x.sfx('match'); flash = now + .25; if (strikes > 1) { strikes = 0; lit = true; wind = -1; next = now + rnd(15, 24); } };
  const near = (px, py) => { let best = null, d0 = 1; for (const [id, p] of Object.entries(spots())) if (p) { const d = Math.hypot(p[0] - px, p[1] - py) / REACH[id]; if (d < d0) { d0 = d; best = id; } } return best; };
  const time = (dt) => {
    now += dt; if (!lit && !over && got.length && !moved && now - dark > 2.6) { moved = 1; x.sfx(open ? 'creak' : 'drawer'); if (!open) open = true; } const sp = 130 * dt; if (keys.ArrowLeft) tx -= sp; if (keys.ArrowRight) tx += sp; if (keys.ArrowUp) ty -= sp; if (keys.ArrowDown) ty += sp; tx = clamp(tx, 12, 948); ty = clamp(ty, 34, 178);
    const k = 1 - Math.exp(-dt * (cover ? 3 : 7)); cx += (tx - cx) * k; cy += (ty - cy) * k; const want = clamp(cx - 240 + clamp((cx - cam - 240) * .5, -60, 60), 0, 480), go = Math.abs(cx - cam - 240) > 90 ? 1 : 0; cam += (want - cam) * (1 - Math.exp(-dt * 2.4)) * go;
    if (over || !lit) return;
    if (wind < 0 && now > next) { wind = 0; x.sfx('gust'); if (!taught) ada('draught'); }
    if (wind >= 0) { const was = wind; wind += dt; const at = taught ? 1.7 : 4.2; if (was < at && wind >= at && !cover) { lit = false; wind = -1; strikes = 0; dark = now; x.sfx('puff'); setTimeout(() => !over && ada('out'), 700); taught = true; } else if (wind > at + 1) { wind = -1; taught = true; next = now + rnd(15, 26); } }
    if (now - since > 32 + hinted * 6 && got.length < 3) { hinted++; since = now; ada(ADA.hint[[0, 1, 2].find((i) => !got.includes(i))]); }
  };
  const dot = (px, py, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(px), Math.round(py), w, h); };
  function paint(dt) {
    time(dt); const all = get('cellar.webp'), some = get('pieces.webp'), lines = get('lines.png'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 480, 200); if (!ready(all) || !ready(some) || !ready(lines)) return;
    const blow = wind >= 0 ? Math.min(1, wind * 1.4) : 0, flick = x.still ? 0 : .035 * Math.sin(now * 9) + .03 * Math.sin(now * 23), L = lit ? clamp((cover ? .55 : 1) + flick - (cover ? 0 : blow * (.22 + .16 * Math.sin(now * 31))), .1, 1) : flash > now ? .3 : .02, c0 = Math.round(cam);
    const n = M.cols.length, i = clamp(M.cols.findIndex((v) => v > cx) - 1, 0, n - 2), u = clamp((cx - M.cols[i]) / (M.cols[i + 1] - M.cols[i]), 0, 1), j = cy > M.rows[1] ? 0 : 1, v = clamp((M.rows[j] - cy) / (M.rows[j] - M.rows[j + 1]), 0, 1);
    const mix = [[j, i, (1 - u) * (1 - v)], [j, i + 1, u * (1 - v)], [j + 1, i, (1 - u) * v], [j + 1, i + 1, u * v]];
    g.globalCompositeOperation = 'lighter'; for (const [r, q, w] of mix) if (w * L > .004) { g.globalAlpha = w * L; g.drawImage(all, c0, (r * n + q) * 200, 480, 200, 0, 0, 480, 200); }
    const patch = (k, s) => { const [X, Y, w, h, y0] = M.crops[k]; if (X + w < c0 || X > c0 + 480) return; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(X - c0, Y, w, h); g.globalCompositeOperation = 'lighter'; for (const [r, q, a] of mix) if (a * L > .004) { g.globalAlpha = a * L; g.drawImage(some, s * M.wide, y0 + (r * n + q) * h, w, h, X - c0, Y, w, h); } };
if (!got.includes(0)) patch('jar', 0); if (open) patch('drawer', got.includes(1) ? 1 : 0); if (cat) patch('cat', 1); else if (!got.includes(2)) patch('cat', 0);
    const say = []; if (!got.includes(0)) say.push(['jar', 1]); if (open) say.push(['drawer', got.includes(1) ? 2 : 1]); if (cat) say.push(['cat', 2]); else if (!got.includes(2)) say.push(['cat', 1]);
    const ink = inked(lines, say); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.drawImage(ink.black, -c0, 0); g.globalCompositeOperation = 'lighten'; g.globalAlpha = lit ? .30 : .16; g.drawImage(ink.pale, -c0, 0);
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; const wx = A.window[0] - c0; if (!lit) for (let q = 0; q < 4; q++) dot(wx - 25 + q * 13, A.window[1] - 11, 10, 22, '#5a5a5a');
    // two lights in the dark: they stay, or go away along the floor
    if (cat && !lit) { const blink = now % 4 < .25; if (!blink) for (const q of [-4, 3]) dot(A.cat[0] - c0 + q, A.cat[1] - 24, 2, 2, '#fff'); }
    if (gone >= 0 && now - gone < 2.2) { const a = (now - gone) / 2.2, X = A.cat[0] + 30 + a * 170 - c0, Y = 172 - 14 * Math.abs(Math.sin(a * 16)); dot(X - 9, Y - 6, 15, 7, '#050505'); dot(X + 5, Y - 11, 7, 7, '#050505'); for (const q of [6, 10]) dot(X + q, Y - 8, 1, 1, '#fff'); }
    // what the light falls on and what can be touched gets four corners
    hot = lit && !over ? near(cx, cy - 4) : null; if (hot) { const [X, Y] = spots()[hot], w = hot === 'fuse0' ? 9 : Math.min(20, REACH[hot] * .75); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { dot(X - c0 + a * w - (a > 0 ? 5 : 0), Y + b * w, 6, 2, '#c00000'); dot(X - c0 + a * w - (a > 0 ? 1 : 0), Y + b * w - (b > 0 ? 4 : 0), 2, 6, '#c00000'); } }
    if (label) { label.hidden = !hot; if (hot) { const [X, Y] = spots()[hot], q = x.spot(X - c0, Math.min(188, Y + (hot === 'fuse0' ? 9 : Math.min(20, REACH[hot] * .75)) + 5)); label.textContent = x.c(NAMES[hot]); label.style.transform = `translate(${q.x}px,${q.y}px) translateX(-50%)`; } }
    // the candle itself
    const X = Math.round(cx - c0), Y = Math.round(cy); dot(X - 8, Y + 21, 17, 2, '#a9a294'); dot(X - 5, Y + 23, 11, 1, '#605e5b'); dot(X - 3, Y + 6, 6, 15, '#7a1420'); dot(X - 3, Y + 6, 2, 15, '#c2182b'); dot(X - 3, Y + 5, 6, 1, '#ec7a62'); dot(X, Y + 3, 1, 2, '#000');
    if (lit) { const lean = Math.round((cover ? 0 : blow * 5) + (x.still ? 0 : Math.sin(now * 11) * .7)), h = cover ? 5 : 8 - Math.round(blow * 3); for (let q = 0; q < h; q++) dot(X - (q > h - 3 ? 0 : 1) + Math.round(lean * q / h), Y + 3 - q, q > h - 3 ? 1 : 3, 1, '#fff'); if (cover) { dot(X + 5, Y - 6, 3, 17, '#c9c1b0'); dot(X + 8, Y - 4, 4, 17, '#a9a294'); for (let q = 0; q < 4; q++) dot(X + 4, Y - 5 + q * 4, 5, 1, '#605e5b'); } }
    else if (now % 1 < .8) dot(X + Math.round(Math.sin(now * 3) * 2), Y - 4 - Math.round(now * 9 % 9), 1, 3, '#605e5b');
    if (root) root.dataset.lit = lit ? 1 : 0;
  }
  function draw() { if (!root) return; root.querySelector('.tray').innerHTML = [5, 6, 7].map((k, i) => `<li>${got.includes(i) ? thing(THINGS[k]) : '<i class="thing none" aria-hidden="true"></i>'}</li>`).join(''); }
  return { paint, state: () => ({ lit, cover, got: got.length, cat, open, cx, cy, cam, hot, wind }), act,
    mount(e) {
      root = e; e.innerHTML = `<div class="stage"></div><span class="spotname" aria-hidden="true" hidden></span><ul class="tray few" aria-label="${x.t('nBag')}"></ul><p class="help">${x.t('nCellar')}</p><div class="hots">${Object.keys(NAMES).map((id) => `<button type="button" data-hot="${id}">${x.c(NAMES[id])}</button>`).join('')}</div>`; draw(); const st = e.querySelector('.stage'); label = e.querySelector('.spotname'); let down = 0;
      const to = (ev) => { const p = x.at(ev.clientX, ev.clientY); tx = p.x + cam; ty = p.y; };
      st.addEventListener('pointermove', to); st.addEventListener('pointerdown', (ev) => { to(ev); down = now; held = setTimeout(() => { cover = lit; }, 160); });
      const up = () => { if (!down) return; clearTimeout(held); const quick = !cover; cover = false; down = 0; if (!quick) return; if (!lit) return strike(); const id = near(tx, ty) || hot; if (id) act(id); }; st.addEventListener('pointerup', up); st.addEventListener('pointerleave', () => { clearTimeout(held); cover = false; down = 0; });
      for (const b of e.querySelectorAll('[data-hot]')) { b.addEventListener('focus', () => { const p = spots()[b.dataset.hot]; if (p) { tx = p[0] - (b.dataset.hot === 'cat' ? 38 : 0); ty = p[1] + 4; } }); b.addEventListener('click', () => { if (spots()[b.dataset.hot]) act(b.dataset.hot); }); }
    },
    key(k, on) { if (k.startsWith('Arrow')) { keys[k] = on; return true; } if (k === ' ') { if (on && !lit && !keys[k]) strike(); keys[k] = on; cover = on && lit; return true; } if (k === 'Enter' && on && !document.activeElement?.dataset.hot) { if (!lit) strike(); else if (hot) act(hot); return true; } return false; } };
}

/** Something lies in the tray, is picked up and goes where it belongs: fuses into sockets, cups to people. */
function carry(x, o) {
  let inHand = null, root = null, ghost = null;
  const drop = () => { inHand = null; ghost?.remove(); ghost = null; for (const b of root.querySelectorAll('[data-item]')) b.setAttribute('aria-pressed', 'false'); root.classList.remove('carrying'); };
  const place = () => { for (const b of root?.querySelectorAll('[data-goal]') || []) { const p = o.goals()[+b.dataset.goal]; if (!p) { b.hidden = true; continue; } const a = x.spot(p[0] - p[2] / 2, p[1] - p[3] / 2), z = x.spot(p[0] + p[2] / 2, p[1] + p[3] / 2); b.hidden = false; b.style.cssText = `left:${a.x}px;top:${a.y}px;width:${z.x - a.x}px;height:${z.y - a.y}px`; } };
  const follow = (ev) => { if (ghost) ghost.style.transform = `translate(${ev.clientX}px,${ev.clientY}px)`; };
  const give = (i) => { if (!o.ready()) return; const it = inHand; if (it === null) return o.empty?.(i); drop(); o.put(it, i); };
  return { drop, place, tray(list) { root.querySelector('.tray').innerHTML = list.map(([id, name]) => `<li><button type="button" data-item="${id}" aria-pressed="false" aria-label="${x.c(name)}">${thing(id)}<span>${x.c(name)}</span></button></li>`).join(''); },
    mount(e, names) {
      root = e; ghost = null; inHand = null; e.innerHTML = `<div class="stage"></div>${names.map((n, i) => `<button type="button" class="goal" data-goal="${i}" aria-label="${x.c(n)}"></button>`).join('')}<ul class="tray"></ul><p class="help">${o.help()}</p>`; let from = null;
      const pick = (b, ev) => { if (!o.ready()) return; const same = inHand === b.dataset.item; drop(); if (same) return; inHand = b.dataset.item; b.setAttribute('aria-pressed', 'true'); root.classList.add('carrying'); x.sfx('cup'); if (ev?.clientX) { ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.innerHTML = thing(inHand); root.append(ghost); follow(ev); } };
      e.addEventListener('pointermove', follow); e.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-item]'); from = b ? [ev.clientX, ev.clientY, b] : null; if (b) { ev.preventDefault(); b.focus({ preventScroll: true }); pick(b, ev); } });
      e.addEventListener('pointerup', (ev) => { if (!from) return; const far = Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) > 24; from = null; if (!far) return; const q = document.elementsFromPoint(ev.clientX, ev.clientY).find((n) => n.matches('[data-goal]')); if (q) give(+q.dataset.goal); else drop(); });
      e.addEventListener('click', (ev) => { const b = ev.target.closest('[data-item],[data-goal]'); if (!b) return void (o.hurry?.()); if (b.dataset.goal) give(+b.dataset.goal); else if (!ev.detail) pick(b, null); }); place();
    } };
}

const FUSES = { f10: t('10', '10'), f6: t('6', '6'), f16: t('16', '16'), f0: t('the fuse without a number', 'pojistka bez čísla') }, SOCKETS = [t('stairs', 'schody'), t('office', 'kancelář'), t('Ada', 'Ada'), t('a label nobody can read', 'štítek, který už nejde přečíst')], RIGHT = ['f10', 'f6', 'f16', 'f0'];
const BOARD = { hint: [t('Mine is the strongest! I’ve got a cooker!', 'Moje je ta nejsilnější! Mám sporák!'), t('And the office takes the weakest. Silas only ever had the one lamp.', 'A kancelář má tu nejslabší. Silas měl vždycky jen jednu lampu.')],
  wrong: [t('Something cracked on the stairs!', 'Na schodech něco prasklo!'), t('That was in your office!', 'To bylo u vás v kanceláři!'), t('That was my cooker!', 'To byl můj sporák!')], fourth: t('The last one? Nobody knows what that one is for.', 'Ta poslední? K čemu je, to nikdo neví.'), still: t('It’s still dark up here! Weren’t there four of them?', 'Tady je pořád tma! Nebyly ty pojistky čtyři?') };
function board(x, last) {
  let put = last ? [0, 1, 2] : [], now = 0, spark = -9, on = false, over = false, talk = []; const later = (s, f) => talk.push(setTimeout(f, s * 1000));
  const h = carry(x, { ready: () => !over, help: () => x.t('nBoard'), goals: () => M.sockets.map((p) => [p[0], p[1], 50, 62]), empty: (i) => { if (i === 3 && !last) x.say('ada', BOARD.fourth, 0); },
    put(id, i) {
      if (put.includes(i)) return; if (RIGHT[i] !== id) { if (i === 3) return x.say('ada', BOARD.fourth, 0); spark = now; x.sfx('spark'); talk.forEach(clearTimeout); return x.say('ada', BOARD.wrong[i], 0); }
      put.push(i); x.sfx('screw'); fill(); if (last) { over = true; later(.8, () => { on = true; x.sfx('lampon'); }); later(2.2, x.done); } else if (put.length === 3) { over = true; talk.forEach(clearTimeout); later(1, () => x.say('ada', BOARD.still, 0)); later(5.4, x.done); }
    } });
  const fill = () => h.tray((last ? ['f0'] : ['f16', 'f10', 'f6']).filter((id) => !put.includes(RIGHT.indexOf(id))).map((id) => [id, FUSES[id]]));
  return { stop: () => talk.forEach(clearTimeout), state: () => ({ put, over }), resize: () => { h.place(); for (const e of document.querySelectorAll('[data-plate]')) { const [X] = M.sockets[+e.dataset.plate], a = x.spot(X - 24, 126), z = x.spot(X + 24, 143); e.style.cssText = `left:${a.x}px;top:${a.y}px;width:${z.x - a.x}px;height:${z.y - a.y}px;font-size:${(z.y - a.y) * .56}px`; } },
    paint(dt) { now += dt; const b = get('board.webp'); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 480, 200); if (!ready(b)) return; if (on) return void g.drawImage(b, 0, 600, 480, 200, 0, 0, 480, 200);
      g.globalAlpha = now - spark < .5 ? (now * 12 % 2 < 1 ? .25 : .7) : x.still ? 1 : 1 - .05 * (1 + Math.sin(now * 9) * .6 + Math.sin(now * 23) * .4); g.drawImage(b, 0, 0, 480, 200, 0, 0, 480, 200); for (const i of put) { const [X, Y] = M.sockets[i]; g.drawImage(b, X - 27, (i === 3 ? 400 : 200) + Y - 32, 54, 62, X - 27, Y - 32, 54, 62); } },
    mount(e) { h.mount(e, SOCKETS); for (const i of [0, 1, 2]) e.insertAdjacentHTML('beforeend', `<span class="plate" data-plate="${i}" aria-hidden="true">${x.c(SOCKETS[i])}</span>`); fill(); this.resize(); if (!last && !put.length) { later(.6, () => x.say('ada', BOARD.hint[0], 0)); later(5.6, () => x.say('ada', BOARD.hint[1], 0)); } } };
}

/** The café. Who sits where changes; what they want has to be remembered. */
export const CUPS = { black: t('black coffee', 'černá káva'), milk: t('coffee with milk', 'káva s mlékem'), tea: t('tea', 'čaj'), cocoa: t('cocoa', 'kakao'), water: t('water', 'voda') };
const o = (who, wants, en, cs) => ({ who, wants, say: t(en, cs) });
export const ROUNDS = [
  { seats: ['rufus', 'nora', 'abel', 'otis', 'dario'], loop: 'n2_loop_a', orders: [o('rufus', 'black', 'Black coffee. No sugar, no nonsense.', 'Černou kávu. Bez cukru a bez řečí.'), o('nora', 'tea', 'Tea, please. I’ve been on my feet since five.', 'Čaj, prosím. Jsem na nohou od pěti.'), o('abel', 'cocoa', 'Cocoa! With the white stuff on top!', 'Kakao! S tím bílým nahoře!')] },
  { seats: ['rufus', 'nora', 'abel', 'otis', 'dario'], loop: 'n2_loop_a', orders: [o('dario', 'milk', 'Coffee with milk. I’m going to the night shift.', 'Kávu s mlékem. Jdu na noční.'), o('otis', 'water', 'Water. It’s not for me. The dog is waiting outside.', 'Vodu. Není pro mě. Venku čeká pes.'), o('rufus', 'black', 'The same again.', 'Ještě jednou to samé.'), o('abel', 'tea', 'I’ll have what the lady had.', 'Já si dám to, co měla ta paní.'), o('nora', 'cocoa', 'And I’ll have what he had. With the white stuff.', 'A já to, co měl on. S tím bílým.')] },
  { seats: ['dario', 'otis', 'rufus', 'nora', 'abel'], loop: 'n2_loop_b', dark: true, orders: [o('otis', 'water', 'He’s drunk it. One more.', 'Už to vypil. Ještě jednu.'), o('nora', 'tea', 'What I had the first time. Cream isn’t for me.', 'To, co jsem měla poprvé. Šlehačka není pro mě.'), o('rufus', 'black', 'Guess.', 'Hádejte.'), o('abel', 'cocoa', 'I’m going back to the first one, too!', 'Já se taky vracím k tomu prvnímu!'), o('dario', 'milk', 'Same as before. The tram leaves in ten minutes.', 'To samé. Za deset minut mi jede tramvaj.')] },
];
const THANKS = { rufus: t('Good. Hot.', 'Dobrá. Horká.'), nora: t('You’re an angel.', 'Vy jste poklad.'), abel: t('That’s the one!', 'To je ono!'), otis: t('He says thank you.', 'Vzkazuje, že děkuje.'), dario: t('You’ve saved my night.', 'Zachraňujete mi noc.') };
const NOPE = { rufus: t('Do I look like that?', 'Vypadám na to?'), nora: t('That must be for somebody else.', 'To bude pro někoho jiného.'), abel: t('Looks good. But it isn’t mine.', 'Vypadá to dobře. Ale moje to není.'), otis: t('The dog won’t drink that.', 'Tohle pes pít nebude.'), dario: t('No, not this.', 'Ne, tohle ne.') };
const IRIS = { again: t('Listening pays, you know.', 'Poslouchat se vyplácí.'), dark: t('Not again. And who told you to change seats?', 'Už zase. A kdo vám dovolil si přesednout?'), end: [t('Not a single mistake. Do you want a job?', 'Ani jedna chyba. Nechcete tu práci?'), t('Nobody has complained. Almost.', 'Nikdo si nestěžoval. Skoro.'), t('Well, nobody has died of thirst.', 'No, žízní nikdo neumřel.')] };
function cafe(x) {
  let r = 0, served = [], wrong = 0, now = 0, phase = 'listen', dim = 1, dark = 0, q = [], wait = null, root = null, over = false, turn = 0; const R = () => ROUNDS[r], seat = (who) => R().seats.indexOf(who), side = (i) => M.heads[i], clear = () => { clearTimeout(wait); wait = null; };
  const speak = (who, words) => { const p = side(seat(who)); return x.say(who, words, p); };
  const hear = () => { clear(); const n = q.shift(); if (!n) { phase = 'serve'; x.hush(); return state(); } phase = 'listen'; state(); const len = speak(n.who, n.say); wait = setTimeout(hear, len); };
  const ask = () => { q = R().orders.filter((n) => !served.includes(n.who)); hear(); };
  const round = () => { served = []; ask(); };
  const h = carry(x, { ready: () => phase === 'serve' && !over, help: () => x.t('nCafe'), goals: () => M.heads.map((p) => [p[0], p[1] + 32, 74, 108]), hurry: () => { if (phase === 'listen' && wait && q !== null && dark < now) hear(); },
    put(id, i) { const who = R().seats[i], n = R().orders.find((y) => y.who === who); if (!n || served.includes(who)) return void speak(who, t('Nothing more for me, thank you.', 'Já už nic, děkuju.'));
      if (n.wants !== id) { wrong++; x.sfx('wrong'); return void speak(who, NOPE[who]); } served.push(who); x.sfx('clink'); const len = speak(who, THANKS[who]);
      if (served.length === R().orders.length) { phase = 'pause'; state(); wait = setTimeout(() => { if (r === ROUNDS.length - 1) { over = true; const z = x.say('iris', IRIS.end[wrong ? wrong < 5 ? 1 : 2 : 0], 0); wait = setTimeout(x.done, z); return; } if (ROUNDS[r + 1].dark) { dark = now + 2; x.hush(); x.sfx('lampout'); wait = setTimeout(() => { r++; served = []; wait = setTimeout(() => { const z = x.say('iris', IRIS.dark, 0); wait = setTimeout(round, z); }, 900); }, 1200); } else { r++; round(); } }, len); } } });
  const state = () => { if (!root) return; root.classList.toggle('listening', phase !== 'serve'); const b = root.querySelector('.repeat'); if (b) b.disabled = phase !== 'serve'; };
  const film = {}, video = (n) => film[n] ||= x.reel(n).then((v) => { film[n] = v; if (v?.video) { v.video.loop = true; v.video.play().catch(() => {}); } }) && null;
  for (const y of ROUNDS) video(y.loop);
  return { stop: clear, resize: h.place, state: () => ({ r, phase, served: served.length, wrong, over, need: R().orders.filter((n) => !served.includes(n.who)).map((n) => [n.wants, seat(n.who)]) }),
    paint(dt) { now += dt; const v = film[R().loop]; dim += ((dark > now ? .06 : 1) - dim) * Math.min(1, dt * 9); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 480, 200); if (!v?.pic) return; if (v.video?.paused && !document.hidden) v.video.play().catch(() => {}); g.globalAlpha = dim; g.drawImage(v.pic, 0, 0, 480, 200);
      const T = get('things.png'); if (ready(T)) { g.imageSmoothingEnabled = false; for (const w of served) { const n = R().orders.find((y) => y.who === w), [X, Y] = M.cups[seat(w)]; g.drawImage(T, THINGS.indexOf(n.wants) * 56, 0, 56, 56, Math.round(X) - 14, Math.round(Y) - 24, 28, 28); } g.imageSmoothingEnabled = true; } g.globalAlpha = 1; },
    mount(e) { root = e; h.mount(e, R().seats.map((_, i) => t(`guest ${i + 1}`, `host ${i + 1}`))); h.tray(Object.entries(CUPS)); const b = document.createElement('button'); b.type = 'button'; b.className = 'small repeat'; b.textContent = x.t('nRepeat'); b.addEventListener('click', (ev) => { ev.stopPropagation(); h.drop(); if (phase === 'serve') ask(); }); e.append(b); state(); if (!turn++) wait = setTimeout(round, 500); } };
}
/** One game: { canvas, mount, paint, stop, key }. It lives until done() or stop(), whatever language it is shown in. */
export function play(kind, x) { const p = { cellar: () => cellar(x), board: () => board(x, false), last: () => board(x, true), cafe: () => cafe(x) }[kind](); return { canvas: cv, ...p }; }
