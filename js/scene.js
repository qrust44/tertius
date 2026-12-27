// The moving pictures. Everything is drawn on a small canvas in picture pixels and blown up by a whole number, so the dither stays clean.
// Three scenes: street (title and the morning after), room (somebody across the desk), desk (hands from above).
const G = ['#0b0b0d', '#26262b', '#605e5b', '#a9a294', '#f0e9d8'], RED = '#c2182b', RED2 = '#7a1420', BROWN = '#8f5f3e', FPS = 12;
const PICS = new Map();
const load = (n) => PICS.get(n) || PICS.set(n, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.png`; })).get(n);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = document.getElementById('scene'), out = el.getContext('2d'), buf = document.createElement('canvas'), g = buf.getContext('2d');
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const rnd = (n = 1) => Math.random() * n, wide = () => innerWidth >= 900 && innerWidth > innerHeight;
let now = null, pic = {}, t = 0, timer = 0, cam = { k: 1, x: 0, y: 0, w: 1, h: 1 }, drops = [], puffs = [], since = 0, train = 60, flash = 0, wet = 1, last = null;
/** app.js listens here: 'train', 'thunder', 'steps', 'van'. */
export const on = { event: () => {} };
/** How hard it rains right now, 0 to 1. It eases off and comes back. */
export const rain = () => (now ? now.rain * (.62 + .38 * Math.sin(t / (FPS * 23) + 1)) : 0);

/** next: { kind, who, mood, theo, cafe, day, title, rain, wax, label }. wax is how much of the candle is left, 0 to 3. */
export async function show(next) {
  const files = next.kind === 'room' ? ['room-back', next.who ? 'room-front' : 'room-call', 'candle', 'flame', ...(next.who ? [`${next.who}-${next.mood}`] : [])] : next.kind === 'desk' ? ['desk', 'candle-top', 'flame'] : [next.day ? 'city-day' : 'city-night', `street-${next.theo}-${next.cafe}`];
  const want = next, imgs = await Promise.all((last = files).map(load)); if (last !== files) return;
  const enters = want.kind === 'room' && want.who && (now?.kind !== 'room' || now.who !== want.who), same = now?.kind === want.kind && !!now?.title === !!want.title;
  if (enters) { since = 0; on.event('steps'); } if (!same) { drops = []; puffs = []; folk = []; places(); }
  now = { ...want, talk: false }; pic = imgs; el.setAttribute('aria-label', now.label); frame(); if (!timer) loop();
}
export const talk = (yes) => { if (now) now.talk = yes; };
/** Where a point of the picture is on the screen, in CSS pixels. */
export const at = (x, y) => { const d = devicePixelRatio || 1; return { x: ((x - cam.x) * cam.k) / d, y: ((y - cam.y) * cam.k) / d }; };

function aim() {
  const r = el.getBoundingClientRect(), d = devicePixelRatio || 1, W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d)), big = wide();
  if (out.canvas.width !== W || out.canvas.height !== H) { el.width = W; el.height = H; }
  let k, x, y; const low = (n) => Math.max(1, Math.floor(n));
  if (now.kind === 'street') {
    // on the title the road ends right above the button (or the note on a phone), so nothing covers the people
    const sill = now.title && document.querySelector('.note, .go'), floor = sill ? (sill.getBoundingClientRect().top - 12) * d : 0, side = now.title && innerWidth > innerHeight && sill?.matches('.note'), base = side ? H : floor;
    k = big ? low(Math.min(W / 320, H / 190)) : low(Math.min(W / 172, H / 260)); if (sill && !big) k = Math.max(1, Math.min(Math.round(W / 230), Math.round(base / 200))); if (now.title) k = Math.max(k, Math.ceil(W / 480)); const w = W / k, h = H / k;
    x = big ? (now.title ? 206 - w / 2 : 176 - w * .32) : (now.title ? 184 : 190) - w / 2; y = sill ? 238 - base / k : 212 - h * (big ? .80 : .52);
    if (w <= 480) x = Math.max(0, Math.min(480 - w, x)); else x = 240 - w / 2;
  } else if (now.kind === 'room') {
    k = big ? Math.max(1, Math.round(H / 176), Math.ceil(W / 400)) : low(Math.min(W / 150, H / 250)); const w = W / k;
    x = big ? Math.max(0, Math.min(400 - w, 186 - w * .42)) : 184 - w / 2; y = big ? 2 : -10;
  } else { k = Math.max(1, Math.ceil(W / 320), low(H / 200)); x = 160 - W / k / 2; y = 0; }
  cam = { k, x: Math.round(x), y: Math.round(y), w: Math.ceil(W / k) + 1, h: Math.ceil(H / k) + 1 };
  if (buf.width !== cam.w || buf.height !== cam.h) { buf.width = cam.w; buf.height = cam.h; }
}
function frame() {
  aim(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; box(0, 0, cam.w, cam.h, G[0]); g.setTransform(1, 0, 0, 1, -cam.x, -cam.y);
  ({ street, room, desk })[now.kind]();
  out.imageSmoothingEnabled = false; out.drawImage(buf, 0, 0, cam.w * cam.k, cam.h * cam.k);
}
function loop() { timer = setTimeout(() => { if (!document.hidden && !calm.matches && now) { t++; since++; frame(); } else if (now && calm.matches) { since = 99; now.talk = false; } loop(); }, 1000 / FPS); }
addEventListener('resize', () => { if (now) { drops = []; frame(); } });

/* ---- weather ---- */
function fall(n, x0, y0, w, h, inside, ground) {
  const want = Math.round(n * rain());
  while (drops.length < want) drops.push({ x: x0 + rnd(w), y: y0 + rnd(h), v: 7 + rnd(5), l: 3 + rnd(4) | 0, c: rnd() < .25 ? G[3] : G[2] });
  if (drops.length > want) drops.length = want;
  for (const p of drops) {
    p.x -= p.v / 3; p.y += p.v;
    if (p.y > y0 + h || p.x < x0) { p.y = y0 - rnd(20); p.x = x0 + rnd(w + h / 3); }
    if (inside && !inside(p.x, p.y)) continue;
    for (let i = 0; i < p.l; i++) box(p.x - i / 3, p.y + i, 1, 1, p.c);
  }
  if (ground) for (let i = 0; i < want / 9; i++) { const x = x0 + rnd(w), y = ground + 3 + rnd(34); box(x - 1, y, 3, 1, G[2]); box(x, y - 1, 1, 1, G[3]); }
}
function smoke(x, y, every, c, life = 34) {
  if (t % every === 0) puffs.push({ x: x + rnd(3), y, a: 0, life, c });
  puffs = puffs.filter((p) => p.a++ < p.life);
}
const drawSmoke = () => { for (const p of puffs) { const s = 1 + p.a / 14 | 0, x = p.x + Math.sin(p.a / 6 + p.life) * 2 + p.a / 9, y = p.y - p.a * .7; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if ((i + j + p.a) % 2 === 0) box(x + i * 2, y + j * 2, 1, 1, p.c); } };

/* ---- the street ---- */
const ROOMS = [[100, 166, 158, 208], [100, 122, 158, 160], [186, 166, 256, 208], [186, 118, 256, 160], [264, 118, 286, 208], [314, 172, 358, 208], [314, 132, 358, 166]];
const outside = (x, y) => y < 240 && !ROOMS.some((r) => x >= r[0] - 1 && x <= r[2] + 2 && y >= r[1] - 5 && y <= r[3]);
/** A small person. y is the ground, f faces right (1) or left (-1). */
function man(x, y, o = {}) {
  x = Math.round(x); y = Math.round(y); const { coat = G[2], hair = G[1], skin = G[4], f = 1, walk = false, arm = 0, band = null, hat = false, sit = 0 } = o, s = walk ? [0, 1, 2, 1][(t >> 1) % 4] : 1, b = y - 7 + sit;
  const leg = y > 212 ? G[2] : G[0]; box(x + 1, y - 6, 2, 6 - (s === 0 ? 1 : 0), leg); box(x + 5 - (s === 2 ? 1 : 0), y - 6, 2, 6 - (s === 2 ? 1 : 0), leg); if (y > 212) box(x - 1, y, 10, 1, G[0]);
  box(x + 1, b - 8, 6, 9 - sit, coat); box(x, b - 7, 1, 6, coat); box(x + 7, b - 7, 1, 6, coat);
  box(x + 2, b - 13, 4, 5, skin); box(x + 1, b - 15, 6, 3, hair); box(x + (f > 0 ? 1 : 5), b - 12, 2, 3, hair); box(x + (f > 0 ? 5 : 2), b - 11, 1, 1, G[0]);
  if (band) box(x + (f > 0 ? 6 : 0), b - 6, 2, 2, band); if (hat) box(x, b - 13, 8, 1, hair);
  if (arm) { box(f > 0 ? x + 7 : x - 4, b - 7 - arm, 5, 2, coat); box(f > 0 ? x + 12 : x - 5, b - 7 - arm, 1, 2, skin); }
}
function van(x, y, f, c, mark) {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 50 - a - w), roll = t % 2;
  box(m(-1, 50), y - 5, 50, 6, G[0]); box(m(0, 34), y - 24, 34, 20, G[2]); box(m(0, 34), y - 24, 34, 1, G[3]); box(m(34, 14), y - 18, 14, 14, G[2]); box(m(36, 9), y - 16, 9, 6, G[0]); box(m(34, 12), y - 18, 12, 1, G[3]);
  box(m(0, 48), y - 9, 48, 2, c); box(m(47, 2), y - 8, 2, 3, G[4]); box(m(0, 1), y - 8, 1, 3, RED);
  mark(m(12, 11), y - 21); for (const w of [7, 37]) { box(m(w, 8), y - 6, 8, 6, G[0]); box(m(w + 3, 2), y - 4 + roll % 1, 2, 2, G[3]); }
  if (f) for (let i = 0; i < 22; i += 2) box(m(50 + i, 1), y - 6 + (i % 4 ? 1 : 0), 1, 2 + (i >> 3), i < 9 ? G[3] : G[2]);
}
const tower = (x, y) => { box(x, y, 11, 11, RED); for (const i of [2, 5, 8]) box(x + i - (i > 5 ? 0 : 0), y + 2, 1, 2, G[4]); box(x + 2, y + 4, 7, 5, G[4]); box(x + 5, y + 6, 1, 3, RED); };
const brolly = (x, y) => { box(x, y, 11, 11, BROWN); box(x + 3, y + 2, 5, 1, G[4]); box(x + 2, y + 3, 7, 2, G[4]); box(x + 1, y + 5, 9, 1, G[4]); box(x + 5, y + 5, 1, 4, G[4]); box(x + 4, y + 8, 1, 1, G[4]); };
/** People with somewhere to go. Most of them have an umbrella. */
let folk = [];
function walkers() {
  if (t % 34 === 0 && folk.length < (now.title ? 4 : 3) && rnd() < .6) { const f = rnd() < .5 ? 1 : -1; folk.push({ x: f > 0 ? cam.x - 14 : cam.x + cam.w + 4, f, v: .55 + rnd(.6), coat: G[1 + (rnd(3) | 0)], up: rnd() < .72 && now.rain > .3 }); }
  folk = folk.filter((p) => (p.x += p.v * p.f) > cam.x - 20 && p.x < cam.x + cam.w + 10);
  for (const p of folk) { man(p.x, 214, { coat: p.coat, hair: G[1], f: p.f, walk: true }); if (p.up) umbrella(p.x | 0, 192); }
}
const umbrella = (x, y) => { box(x + 1, y - 6, 6, 1, G[3]); box(x - 1, y - 5, 10, 1, G[3]); box(x - 3, y - 4, 14, 2, G[2]); box(x + 7, y - 2, 1, 14, G[2]); };
// The title screen tells the case without a word: a crash, an argument, two agencies arrive, somebody goes for the phone. Then again.
const ACT = { red: 11, brown: 17, call: 27, leave: 41, end: 50 };
let act = 0, spot = {};
const places = () => { act = 0; spot = { red: -90, brown: 560, g1: 60, g2: 300 }; };
const go = (k, to, v) => { const d = to - spot[k]; spot[k] += Math.abs(d) < v ? d : Math.sign(d) * v; return Math.abs(d) > .5; };
function argument() {
  const s = act++ / FPS, hot = (n) => ((s / 2.4 | 0) % 2 === n && s < ACT.call ? (t >> 2) % 3 * 2 : 0); if (act === ACT.red * FPS || act === ACT.brown * FPS) on.event('van'); if (act === ACT.call * FPS + 30) on.event('ring'); if (s > ACT.end) places();
  man(100, 233, { coat: G[3], hair: G[1], f: 1, arm: hot(1), band: BROWN }); man(182, 233, { coat: G[4], hair: G[2], skin: G[4], f: -1, arm: hot(0), band: RED });
  if (s > ACT.red) { const away = s > ACT.leave, m = go('red', away ? -110 : 34, away ? 4 : 6); van(spot.red, 238, 1, RED, tower); if (!m && !away) { const w = go('g1', 84, 1.5); man(spot.g1, 236, { coat: G[2], hair: G[1], f: 1, walk: w, band: RED, arm: !w && s > 21 && s < ACT.call ? hot(0) : 0 }); } }
  if (s > ACT.brown) { const away = s > ACT.leave + 1, m = go('brown', away ? 580 : 248, away ? 4 : 7); van(spot.brown, 238, -1, BROWN, brolly); if (!m && !away) { const w = go('g2', 206, 2); man(spot.g2, 236, { coat: G[2], hair: G[1], f: -1, walk: w, band: BROWN, arm: s > ACT.call ? 6 : 0 }); } }
}
const calling = () => { const s = act / FPS; return s > ACT.call + 2 && s < ACT.leave; };
function ring() { const s = (t >> 1) % 12; if (s < 7) for (const [x, y] of s % 2 ? [[224, 143], [234, 143], [229, 140]] : [[222, 145], [236, 145], [225, 139], [233, 139]]) box(x, y, 2, 1, RED); }
function street() {
  const [city, front] = pic, W = 480, H = 240, over = cam.x < 0 || cam.x + cam.w > W;
  if (cam.y < 0) for (let y = -8; y > cam.y - 8; y -= 8) g.drawImage(city, 0, 0, W, 8, 0, y, W, 8);
  if (over) for (let x = -W; x < W * 2; x += W * 2) g.drawImage(city, x, 0);
  g.drawImage(city, 0, 0);
  if (!now.day && t % 30 < 15) box(265, 11, 2, 2, RED);
  // elevated train
  if (--train < -150) train = Math.round(FPS * (38 + rnd(30))); if (train === 0) on.event('train');
  if (train < 0) for (let c = 0; c < 5; c++) { const x = 500 + train * 5 + c * 46; box(x, 86, 44, 13, G[1]); box(x, 86, 44, 1, G[2]); for (let i = 3; i < 40; i += 6) box(x + i, 89, 4, 4, (i + c) % 5 ? G[4] : G[3]); box(x, 96, 44, 1, c === 0 ? RED2 : G[2]); }
  g.drawImage(front, 0, 0); if (over) { g.drawImage(front, 0, 0, 90, H, -90, 0, 90, H); g.drawImage(front, 390, 0, 90, H, 480, 0, 90, H); }
  // life in the windows
  if (now.cafe === 'lit') { const x = 193 + Math.round((Math.sin(t / 26) + 1) * 6); man(x, 207, { coat: G[4], hair: G[0], f: Math.cos(t / 26) > 0 ? 1 : -1 }); g.drawImage(front, 188, 190, 31, 18, 188, 190, 31, 18); g.drawImage(front, 193, 181, 10, 9, 193, 181, 10, 9); man(238, 207, { coat: G[2], hair: G[1], f: -1, sit: 2 }); }
  man(198, 159, { coat: G[1], hair: G[0], f: 1, sit: 2, arm: now.title && calling() ? 2 : 0 }); box(215, 145, 2, 3, RED); box(214, 148, 4, 1, RED2); box(215, 143 + (t >> 1) % 2, 2, 2 - (t >> 1) % 2, G[4]);
  if (now.theo === 'lit' && !now.title) { const x = 112 + Math.round((Math.sin(t / 40) + 1) * 11); man(x, 159, { coat: G[3], hair: G[0], f: Math.cos(t / 40) > 0 ? 1 : -1, walk: Math.abs(Math.cos(t / 40)) > .3, band: BROWN }); }
  if (now.theo !== 'dark') { box(143, 142, 8, 7, [G[2], G[3], G[2], G[4], G[3]][(t >> 1) * 7 % 5]); box(144 + (t >> 2) % 5, 144, 2, 3, G[1]); }
  man(341, 207, { coat: G[1], hair: G[0], f: -1, band: RED }); man(328 + Math.round(Math.sin(t / 50) * 4), 207, { coat: G[1], hair: G[2], f: 1, band: RED });
  if (t % 97 < 4 || t % 61 === 0) box(394, 172, 25, 21, G[0]);   // the bar's neon gives out now and then
  // the wet road moves
  if (!calm.matches) for (let y = 214; y < 239; y += 1) { const s = Math.round(Math.sin(t / 5 + y * .9) * (.6 + (y - 212) / 22)); if (s) g.drawImage(buf, 0, y - cam.y, cam.w, 1, cam.x + s, y, cam.w, 1); }
  walkers(); g.drawImage(front, 92, 212, 90, 23, 92, 212, 90, 23);   // the two cars stand still in it
  if (now.guards) { for (const x of [150, 160]) man(x, 212, { coat: G[1], hair: G[0], f: -1, band: RED, arm: x === 150 && (t >> 4) % 5 === 0 ? 4 : 0 }); van(14, 238, 1, RED, tower); }
  if (now.title) { argument(); if (calling()) ring(); }
  if (t % 5 === 0 || puffs.length) smoke(t % 2 ? 201 : 312, t % 2 ? 84 : 234, 5, G[2]); drawSmoke();
  if (now.rain > .05) fall(cam.w * .8, cam.x, cam.y, cam.w + 20, 240 - cam.y, outside, 212);
}
/* ---- across the desk ---- */
const SWAY = [0, 1, 2, 3, 2, 1], WINDOW = [44, 12, 80, 88];
let blink = 0;
function room() {
  const [back, front, stub, fire, sheet] = pic;
  if (cam.y < 0) for (let y = -8; y > cam.y - 8; y -= 8) g.drawImage(back, 0, 0, 400, 8, 0, y, 400, 8);
  g.drawImage(back, 0, 0);
  if (cam.x < 0) g.drawImage(back, 0, 0, 40, 180, -40, 0, 40, 180);
  // window: lightning, a red sign, rain on the other side of the glass
  g.save(); g.beginPath(); g.rect(...WINDOW); g.clip();
  if (!calm.matches && now.rain > .5 && flash <= 0 && rnd() < 1 / (FPS * 55)) { flash = 7; on.event('thunder'); } if (flash > 0) flash--;
  if ([6, 5, 2].includes(flash)) for (let y = 34; y < 100; y++) for (let x = 44 + (y % 2); x < 124; x += 2) box(x, y, 1, 1, G[4]);
  if (t % 83 < 3) box(56, 46, 15, 17, RED2);
  fall(46, 44, 32, 80, 68, (x, y) => y < 100 && y > 32 && !(x >= 83 && x < 85) && !(y >= 52 && y < 54));
  g.restore();
  // clock
  const a = t / FPS / 60 * Math.PI * 2, h = (c, n, l) => { for (let i = 0; i < l; i++) box(236 + Math.sin(c) * i, 24 - Math.cos(c) * i, 1, 1, n); }; h(4.9, G[0], 5); h(.6, G[0], 6); h(Math.floor(a * 9.55) / 9.55, RED, 6);
  // the person: comes in from the door, breathes, looks around, blinks, speaks
  if (blink > 0) blink--; else if (rnd() < 1 / (FPS * 3.4)) blink = 2;
  const IN = 13, e = calm.matches ? 1 : Math.min(1, since / IN), x = 116 + Math.round((1 - e) * (1 - e) * 190), y = e < 1 ? [0, 1, 2, 1][since % 4] : (t / 18 | 0) % 2;
  const col = calm.matches ? 1 : SWAY[(t / 7 | 0) % 6], row = blink ? 3 : now.talk && e === 1 ? [1, 2, 1, 0, 2, 1, 0][(t * 5 + (t >> 2)) % 7] : 0;
  if (sheet) g.drawImage(sheet, col * 140, row * 132, 140, 132, x, y, 140, 132);
  g.drawImage(front, 0, 0); if (cam.x < 0) g.drawImage(front, 0, 130, 40, 50, -40, 130, 40, 50);
  const end = cam.y + cam.h; for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 400, 24, 0, y0, 400, 24);
  if (cam.x < 0) for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 40, 24, -40, y0, 40, 24);
  candle(stub, fire, 208, 116, 44, 42);
  // dust in the lamplight, steam from the mug, a bulb that is not quite well
  for (let i = 0; i < 9; i++) { const p = (t * .22 + i * 37) % 46, q = 92 + p; box(108 + Math.sin(i * 9 + t / 31) * (6 + p * .5), q, 1, 1, G[i % 3 ? 2 : 3]); }
  if (t % 9 === 0) puffs.push({ x: 143 + rnd(3), y: 131, a: 0, life: 22, c: G[2] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  if (t % 211 < 2 || t % 211 === 5) box(97, 89, 22, 2, G[2]);
}

// The candle burns down with the questions. When they run out, so does the wick.
const WICK = { 42: [31, 25, 18, 8], 40: [23, 20, 16, 11] };
function candle(stub, fire, x, y, w, h) {
  const n = now.wax ?? 3, wy = y + WICK[h][n], wx = x + 16; g.drawImage(stub, n * w, 0, w, h, x, y, w, h);
  if (n || since < 0) { const f = calm.matches ? 0 : [0, 1, 0, 2, 3, 2, 0, 3][(t >> 1) % 8], fw = fire.width / 4; if (!calm.matches) for (let i = 0; i < 26; i++) { const a = i * 2.4 + (t >> 2), r = 9 + (i * 7) % 13; box(wx + Math.cos(a) * r, wy - 5 + Math.sin(a) * r * .8, 1, 1, i % 4 ? G[2] : RED); } g.drawImage(fire, f * fw, 0, fw, fire.height, wx - (fw >> 1), wy - fire.height + 3, fw, fire.height); }
  else for (let i = 0; i < 16; i++) box(wx + Math.sin(i / 3 + t / 7) * (1 + i / 6), wy - i * 1.7 - (t % 2), 1, 1, i > 9 ? G[1] : G[2]);
}

/* ---- the desk from above ---- */
function desk() {
  const [img, stub, fire] = pic, end = cam.y + cam.h;
  g.drawImage(img, 0, 0); for (let y = 180; y < end; y += 46) g.drawImage(img, 0, 134, 320, 46, 0, y, 320, 46);
  if (cam.x < 0) { g.drawImage(img, 0, 0, 14, 180, -14, 0, 14, 180); g.drawImage(img, 306, 0, 14, 180, 320, 0, 14, 180); }
  if (t % 9 === 0) puffs.push({ x: 109 + rnd(4), y: 12, a: 0, life: 20, c: G[3] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  candle(stub, fire, 269, 40, 40, 40);
  // a moth goes round the lamp, its shadow is bigger than the moth
  const u = t / 13, x = 164 + Math.cos(u) * 58 + Math.sin(u * 2.7) * 16, y = 96 + Math.sin(u * 1.3) * 26, w = t % 2; box(x + 5, y + 7, 4, 2, G[0]); box(x - w, y, 3 + 2 * w, 1, G[3]); box(x + 1, y - 1, 1, 3, G[4]);
}
