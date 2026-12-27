// The moving pictures. Everything is drawn on a small canvas in picture pixels and blown up by a whole number, so the dither stays clean.
// Three kinds of scene: street (title, a look around, the consequences), room (the office and the other places), desk (papers from above).
const G = ['#0b0b0d', '#26262b', '#605e5b', '#a9a294', '#f0e9d8'], RED = '#c2182b', RED2 = '#7a1420', BROWN = '#8f5f3e', FPS = 12, SW = 1120, SH = 300, ROAD = 272;
const PICS = new Map();
const load = (n) => PICS.get(n) || PICS.set(n, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.png`; })).get(n);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = document.getElementById('scene'), out = el.getContext('2d'), buf = document.createElement('canvas'), g = buf.getContext('2d');
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const rnd = (n = 1) => Math.random() * n, wide = () => innerWidth >= 900 && innerWidth > innerHeight;
let now = null, pic = {}, t = 0, timer = 0, cam = { k: 1, x: 0, y: 0, w: 1, h: 1 }, drops = [], puffs = [], since = 0, train = 60, flash = 0, last = null, pan = null;
/** app.js listens here: event('train' | 'thunder' | 'steps' | 'van' | 'ring'), and move() whenever the camera has moved. */
export const on = { event: () => {}, move: () => {} };
/** How hard it rains right now, 0 to 1. It eases off and comes back. */
export const rain = () => (now ? now.rain * (now.sky === 'snow' ? .12 : .62 + .38 * Math.sin(t / (FPS * 23) + 1)) : 0);

/** next: { kind, sky, rain, label } and for a room { place, who, mood, wax, old, phone }, for the street { title, day, theo, cafe, gone, boards, cars, focus, tour, sender }.
 *  wax is how much of the candle is left (0 to 3), old how many burnt-out ones lie on the desk, focus the place in the street the camera goes to. */
export async function show(next) {
  const P = next.place && next.place !== 'office' ? next.place : null;
  const files = next.kind === 'room' ? [P || 'room-back', P ? `${P}-table` : next.phone ? 'room-call' : 'room-front', 'candle', 'flame', ...(next.who ? [`${next.who}-${next.mood}`] : [])] : next.kind === 'desk' ? ['desk', 'candle-top', 'flame'] : [next.day && next.sky !== 'storm' ? 'city-day' : 'city-night', `street-${next.theo}-${next.cafe}`, 'cars', ...(next.sky === 'snow' ? ['snow'] : [])];
  const want = next, imgs = await Promise.all((last = files).map(load)); if (last !== files) return;
  const enters = want.kind === 'room' && want.who && (now?.kind !== 'room' || now.who !== want.who), same = now?.kind === want.kind && !!now?.title === !!want.title && now?.place === want.place;
  if (enters) { since = 0; on.event('steps'); } if (!same) { drops = []; puffs = []; folk = []; traffic = []; pan = null; places(); }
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
    k = Math.max(low(Math.min(W / (big ? 430 : 300), H / 236)), Math.ceil(W / SW)); const w = W / k, h = H / k;
    // the camera drifts on the title, travels to whoever writes and walks through the whole city at the end
    const s = calm.matches ? 0 : t / FPS, to = now.title ? 545 + Math.sin(s / 13) * 62 - w / 2 : now.tour ? (SW - w) * (.5 - .5 * Math.cos(s / 26 + .9)) : (now.focus ?? 536) - w * (now.flip ? .72 : now.look || now.mid ? .5 : big ? .27 : .5), goal = w <= SW ? Math.max(0, Math.min(SW - w, to)) : SW / 2 - w / 2;
    if (pan === null || calm.matches) pan = goal; else { const m = goal - pan; pan += Math.abs(m) < 1 ? m : Math.sign(m) * Math.min(Math.abs(m), Math.max(1, Math.abs(m) / 7)); }
    x = pan; y = sill ? 298 - base / k : now.look ? 298 - h * .84 : 300 - h;
  } else if (now.kind === 'room') {
    k = big ? Math.max(1, Math.round(H / 176), Math.ceil(W / 400)) : low(Math.min(W / 150, H / 250)); const w = W / k;
    x = big ? Math.max(0, Math.min(400 - w, now.look ? 200 - w / 2 : 186 - w * .42)) : 184 - w / 2; y = big ? 2 : -10;
  } else { k = Math.max(1, Math.ceil(W / 320), low(H / 200)); x = 160 - W / k / 2; y = 0; }
  const was = `${cam.x},${cam.y},${cam.k}`; cam = { k, x: Math.round(x), y: Math.round(y), w: Math.ceil(W / k) + 1, h: Math.ceil(H / k) + 1 };
  if (buf.width !== cam.w || buf.height !== cam.h) { buf.width = cam.w; buf.height = cam.h; }
  return was !== `${cam.x},${cam.y},${cam.k}`;
}
function frame() {
  const moved = aim(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; box(0, 0, cam.w, cam.h, G[0]); g.setTransform(1, 0, 0, 1, -cam.x, -cam.y);
  ({ street, room, desk })[now.kind]();
  out.imageSmoothingEnabled = false; out.drawImage(buf, 0, 0, cam.w * cam.k, cam.h * cam.k); if (moved) on.move();
}
function loop() { timer = setTimeout(() => { if (!document.hidden && !calm.matches && now) { t++; since++; frame(); } else if (now && calm.matches) { since = 99; now.talk = false; } loop(); }, 1000 / FPS); }
addEventListener('resize', () => { if (now) { drops = []; pan = null; frame(); } });

/* ---- weather ---- */
function fall(n, x0, y0, w, h, inside, ground) {
  const want = Math.round(n * rain());
  while (drops.length < want) drops.push({ x: x0 + rnd(w), y: y0 + rnd(h), v: 7 + rnd(5), l: 3 + rnd(4) | 0, c: rnd() < .25 ? G[3] : G[2] });
  if (drops.length > want) drops.length = want;
  if (now.sky === 'snow') return flakes(x0, y0, w, h, inside);
  for (const p of drops) {
    p.x -= p.v / 3; p.y += p.v;
    if (p.y > y0 + h || p.x < x0) { p.y = y0 - rnd(20); p.x = x0 + rnd(w + h / 3); }
    if (inside && !inside(p.x, p.y)) continue;
    for (let i = 0; i < p.l; i++) box(p.x - i / 3, p.y + i, 1, 1, p.c);
  }
  if (ground) for (let i = 0; i < want / 9; i++) { const x = x0 + rnd(w), y = ground + 3 + rnd(34); box(x - 1, y, 3, 1, G[2]); box(x, y - 1, 1, 1, G[3]); }
}
/** Snow has time: every flake sways its own way. */
function flakes(x0, y0, w, h, inside) {
  const n = Math.round(w * h / 420); while (drops.length < n) drops.push({ x: x0 + rnd(w), y: y0 + rnd(h), v: .5 + rnd(1.1), l: rnd(9) }); drops.length = n;
  for (const p of drops) { p.y += p.v; if (p.y > y0 + h) { p.y = y0 - rnd(6); p.x = x0 + rnd(w); } const x = p.x + Math.sin(t / 14 + p.l) * 4; if (!inside || inside(x, p.y)) box(x, p.y, p.v > 1.3 ? 2 : 1, p.v > 1.3 ? 2 : 1, p.v > .9 ? G[4] : G[3]); }
}
/** Fog: one drawn cloth, pulled slowly past the houses twice. */
let cloth = null;
function fog(level) {
  if (!cloth) { cloth = document.createElement('canvas'); cloth.width = 512; cloth.height = 120; const c = cloth.getContext('2d'), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; c.fillStyle = G[2]; for (let y = 0; y < 120; y++) for (let x = 0; x < 512; x++) { const a = x / 512 * Math.PI * 2, v = .25 * Math.sin(y / 120 * Math.PI) * (1.1 + .6 * Math.sin(a * 3 + Math.sin(y / 17)) + .5 * Math.sin(a * 5 + y / 23)); if (v > (B[(y % 4) * 4 + (x % 4)] + .5) / 16) c.fillRect(x, y, 1, 1); } }
  for (const [y, v] of [[ROAD - 104, .35], [ROAD - 46, -.55]].slice(0, level)) { const o = Math.floor(((t * v) % 512 + 512) % 512); for (let x = Math.floor(cam.x / 512) * 512 - o; x < cam.x + cam.w; x += 512) g.drawImage(cloth, x, y); }
}
const drawSmoke = () => { for (const p of puffs) { const s = 1 + p.a / 14 | 0, x = p.x + Math.sin(p.a / 6 + p.life) * 2 + p.a / 9, y = p.y - p.a * .7; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if ((i + j + p.a) % 2 === 0) box(x + i * 2, y + j * 2, 1, 1, p.c); } };

/* ---- the street: coordinates of the wide picture; OLD shifts the first houses, which were drawn before the city grew ---- */
const X0 = 320, Y0 = 60, shift = (f) => { g.save(); g.translate(X0, Y0); f(); g.restore(); };
const ROOMS = [[420, 226, 478, 268], [420, 182, 478, 220], [506, 226, 576, 268], [506, 178, 576, 220], [584, 178, 606, 268], [634, 232, 678, 268], [634, 192, 678, 226], [94, 196, 144, 268], [154, 196, 204, 268], [250, 174, 292, 214]];
const outside = (x, y) => y < SH && !ROOMS.some((r) => x >= r[0] - 1 && x <= r[2] + 2 && y >= r[1] - 5 && y <= r[3]);
/** A small person. y is the ground, f faces right (1) or left (-1). */
const ground = (y) => now.kind === 'street' && y > (g.getTransform().f === Y0 - cam.y ? 212 : ROAD);
function man(x, y, o = {}) {
  x = Math.round(x); y = Math.round(y); const { coat = G[2], hair = G[1], skin = G[4], f = 1, walk = false, arm = 0, band = null, hat = false, sit = 0 } = o, s = walk ? [0, 1, 2, 1][(t >> 1) % 4] : 1, b = y - 7 + sit;
  const leg = ground(y) ? G[2] : G[0]; box(x + 1, y - 6, 2, 6 - (s === 0 ? 1 : 0), leg); box(x + 5 - (s === 2 ? 1 : 0), y - 6, 2, 6 - (s === 2 ? 1 : 0), leg); if (ground(y)) box(x - 1, y, 10, 1, G[0]);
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
const lantern = (x, y) => { box(x, y, 11, 11, G[3]); box(x + 4, y + 1, 3, 1, G[0]); box(x + 3, y + 2, 5, 1, G[0]); box(x + 3, y + 3, 1, 5, G[0]); box(x + 7, y + 3, 1, 5, G[0]); box(x + 5, y + 4, 1, 3, G[0]); box(x + 2, y + 8, 7, 1, G[0]); };
/** Cars going somewhere else. */
let traffic = [];
function sedan(x, y, f, c, taxi) {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 42 - a - w); box(m(0, 42), y - 10, 42, 7, c); box(m(9, 20), y - 16, 20, 6, c); box(m(11, 7), y - 15, 7, 5, G[0]); box(m(20, 7), y - 15, 7, 5, G[0]); box(m(9, 20), y - 17, 20, 1, G[3]); box(m(0, 42), y - 7, 42, 1, G[0]);
  if (taxi) { box(m(17, 6), y - 20, 6, 3, G[4]); for (let i = 0; i < 40; i += 4) box(m(i, 2), y - 9, 2, 2, G[0]); }
  box(m(41, 1), y - 9, 1, 2, G[4]); box(m(0, 1), y - 9, 1, 2, RED); for (const w of [6, 29]) { box(m(w, 7), y - 5, 7, 5, G[0]); box(m(w + 3, 1), y - 3, 1, 1, G[3]); }
  for (let i = 0; i < 18; i += 2) box(m(43 + i, 1), y - 8 + (i % 4 ? 1 : 0), 1, 2 + (i >> 3), i < 8 ? G[3] : G[2]);
}
function roll() {
  if (t % 40 === 0 && traffic.length < 2 && rnd() < .5) { const f = rnd() < .5 ? 1 : -1; if (!traffic.some((c) => c.f === f)) traffic.push({ f, x: f > 0 ? cam.x - 50 : cam.x + cam.w + 10, v: 3.5 + rnd(2), c: G[1 + (rnd(3) | 0)], taxi: rnd() < .4 }); }
  traffic = traffic.filter((c) => (c.x += c.v * c.f) > cam.x - 80 && c.x < cam.x + cam.w + 80); for (const c of [...traffic].sort((a, b) => a.f - b.f)) sedan(c.x, c.f > 0 ? 299 : 290, c.f, c.c, c.taxi);
}
/** Where everybody from the cases lives and what they look like from far away. */
const LOOK = { iris: { coat: G[4], hair: G[0], band: RED }, theo: { coat: G[3], hair: G[0], band: BROWN }, milo: { coat: G[2], hair: G[3] }, dario: { coat: G[1], hair: G[0], skin: G[3], band: G[4] }, rufus: { coat: G[2], hair: G[4], band: G[4] }, abel: { coat: G[1], hair: G[0], hat: true, skin: G[3] }, magnus: { coat: G[0], hair: G[2], band: RED } };
const HOME = { iris: [513, 267, 6], theo: [434, 219, 9], rufus: [446, 267, 6], dario: [160, 267, 14], milo: [262, 213, 0], abel: [38, 273, 16], magnus: [1040, 273, 5] };
/** Where somebody is right now, for the name tag above them. */
export const whereabouts = (who) => { const [x, y, r] = HOME[who]; return { x: x + 4 + (calm.matches ? 0 : Math.round(Math.sin(t / 34 + x) * r)), y: y - 24 }; };
function neighbours() {
  for (const who in HOME) {
    if (now.gone?.includes(who)) continue; const [x, y, r] = HOME[who], u = t / 34 + x, x1 = x + (calm.matches ? 0 : Math.round(Math.sin(u) * r));
    man(x1, y, { ...LOOK[who], f: r ? (Math.cos(u) > 0 ? 1 : -1) : 1, walk: r > 0 && Math.abs(Math.cos(u)) > .35 && !calm.matches, sit: who === 'milo' ? 2 : 0, arm: now.sender === who && (t >> 2) % 6 < 3 ? 5 : 0 });
    if (who === 'abel') { box(x1 + 6, y - 14, 9, 7, G[3]); box(x1 + 6, y - 11, 9, 1, G[1]); }
    if (who === 'iris') { const f = pic[1]; g.drawImage(f, 508, 250, 31, 18, 508, 250, 31, 18); }
  }
}
/** People with somewhere to go. Most of them have an umbrella. */
let folk = [];
function walkers() {
  if (t % 26 === 0 && folk.length < 7 && rnd() < .8) { const f = rnd() < .5 ? 1 : -1; folk.push({ x: f > 0 ? cam.x - 14 : cam.x + cam.w + 4, f, v: .55 + rnd(.6), coat: G[1 + (rnd(3) | 0)], up: rnd() < .72 && now.rain > .3 }); }
  folk = folk.filter((p) => (p.x += p.v * p.f) > cam.x - 20 && p.x < cam.x + cam.w + 10);
  for (const p of folk) { man(p.x, 274, { coat: p.coat, hair: G[1], f: p.f, walk: true }); if (p.up) umbrella(p.x | 0, 252); }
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
  const [city, front, wreck, white] = pic, W = SW;
  if (cam.y < 0) for (let y = -8; y > cam.y - 8; y -= 8) g.drawImage(city, 0, 0, W, 8, 0, y, W, 8);
  g.drawImage(city, 0, 0);
  if (now.sky === 'storm') { if (!calm.matches && flash <= 0 && rnd() < 1 / (FPS * 20)) { flash = 7; on.event('thunder'); } if (flash > 0) flash--; if ([6, 5, 2].includes(flash)) for (let y = cam.y; y < 160; y += 2) for (let x = cam.x + (y % 4 ? 1 : 0); x < cam.x + cam.w; x += 3) box(x, y, 1, 1, G[3]); }
  // far away: warning lights on the towers, windows going on and off, birds by day
  if (t % 30 < 15) for (const [x, y] of [[520, 37], [959, 16], [370, 20], [700, 72]]) box(x, y, 2, 2, RED2);
  if (!now.day) for (let i = 0; i < 26; i++) { const q = (t + i * 53) / 190 | 0; if ((q * 7 + i * 13) % 5 < 2) box(20 + (i * 397) % 1080, 70 + (i * 71) % 80, 1, 2, G[3]); }
  else if (now.sky !== 'storm') for (let i = 0; i < 6; i++) { const x = (t * .8 + i * 9 + (i % 2) * 5) % 1500 - 100, y = 44 + i * 3 % 11 + Math.sin(t / 30) * 6, w = (t + i) % 4 < 2; box(x, y, 1, 1, G[0]); box(x - 1, y + (w ? -1 : 0), 1, 1, G[0]); box(x + 1, y + (w ? -1 : 0), 1, 1, G[0]); }
  // elevated train
  if (--train < -260) train = Math.round(FPS * (26 + rnd(26))); if (train === 0) on.event('train');
  if (train < 0) for (let c = 0; c < 6; c++) { const x = 1130 + train * 6 + c * 46; box(x, 146, 44, 13, G[1]); box(x, 146, 44, 1, G[2]); for (let i = 3; i < 40; i += 6) box(x + i, 149, 4, 4, (i + c) % 5 ? G[4] : G[3]); box(x, 156, 44, 1, c === 0 ? RED2 : G[2]); }
  if (now.sky === 'fog') fog(1);
  g.drawImage(front, 0, 0); if (white) g.drawImage(white, 0, 0);
  // the clock of the depot goes, the drying line and the flag move
  box(150, 158, 1, 1, G[0]); for (let i = 0; i < 6; i++) box(150 + Math.sin(t / 80) * i, 158 - Math.cos(t / 80) * i, 1, 1, RED);
  if (now.boards) { for (let y = 226; y < 269; y++) for (let x = 420 + (y % 2); x < 479; x += 2) box(x, y, 1, 1, G[0]); for (const [y, d] of [[232, 1], [244, -1], [256, 1]]) for (let x = 416; x < 482; x++) box(x, y + d * ((x - 449) / 16 | 0), 1, 4, x % 13 ? G[2] : G[3]); }
  if (now.broken) for (const [x, y, w] of [[430, 238, 9], [446, 233, 7], [458, 246, 10]]) { box(x, y, w, 1, G[4]); box(x + 2, y - 4, 1, 9, G[4]); box(x + 5, y - 2, 1, 6, G[3]); }
  // life in the windows
  shift(() => {
    if (now.cafe === 'lit') { if (now.title) { const x = 193 + Math.round((Math.sin(t / 26) + 1) * 6); man(x, 207, { coat: G[2], hair: G[0], f: Math.cos(t / 26) > 0 ? 1 : -1 }); g.drawImage(front, 508, 250, 31, 18, 188, 190, 31, 18); } man(238, 207, { coat: G[2], hair: G[1], f: -1, sit: 2 }); }
    man(198, 159, { coat: G[1], hair: G[0], f: 1, sit: 2, arm: now.title && calling() ? 2 : 0 }); box(215, 145, 2, 3, RED); box(214, 148, 4, 1, RED2); box(215, 143 + (t >> 1) % 2, 2, 2 - (t >> 1) % 2, G[4]);
    if (now.theo !== 'dark') { box(143, 142, 8, 7, [G[2], G[3], G[2], G[4], G[3]][(t >> 1) * 7 % 5]); box(144 + (t >> 2) % 5, 144, 2, 3, G[1]); }
    man(341, 207, { coat: G[1], hair: G[0], f: -1, band: RED }); man(328 + Math.round(Math.sin(t / 50) * 4), 207, { coat: G[1], hair: G[2], f: 1, band: RED });
    if (t % 97 < 4 || t % 61 === 0) box(394, 172, 25, 21, G[0]);   // the bar's neon gives out now and then
  });
  if (now.title) for (const who of ['milo', 'dario', 'abel']) { const [x, y, r] = HOME[who]; man(x + Math.round(Math.sin(t / 34 + x) * r), y, { ...LOOK[who], f: Math.cos(t / 34 + x) > 0 ? 1 : -1, walk: r > 0, sit: r ? 0 : 2 }); }
  else neighbours();
  man(1000 + Math.round(Math.sin(t / 60) * 9), 273, { coat: G[1], hair: G[0], f: Math.cos(t / 60) > 0 ? 1 : -1, band: RED, walk: true }); man(830, 273, { coat: G[2], hair: G[4], f: 1, arm: t % 90 < 14 ? 5 : 0 });
  // the wet road moves
  if (!calm.matches && !white) for (let y = 274; y < 299; y += 1) { const s = Math.round(Math.sin(t / 5 + y * .9) * (.6 + (y - ROAD) / 22)); if (s) g.drawImage(buf, 0, y - cam.y, cam.w, 1, cam.x + s, y, cam.w, 1); }
  walkers(); if (!now.title && !now.look) roll(); if (now.cars) g.drawImage(wreck, 412, 272);
  shift(() => {
    if (now.guards) { for (const x of [150, 160]) man(x, 212, { coat: G[1], hair: G[0], f: -1, band: RED, arm: x === 150 && (t >> 4) % 5 === 0 ? 4 : 0 }); van(14, 238, 1, RED, tower); }
    if (now.title) { argument(); if (calling()) ring(); }
  });
  if (t % 5 === 0) puffs.push({ x: [521, 632, 184, 900][t / 5 % 4 | 0] + rnd(3), y: [144, 294, 130, 292][t / 5 % 4 | 0], a: 0, life: 34, c: G[2] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  if (now.sky === 'fog') fog(2);
  if (now.rain > .05) fall(cam.w * .8, cam.x, cam.y, cam.w + 20, SH - cam.y, outside, ROAD);
}
/* ---- across the desk ---- */
const SWAY = [0, 1, 2, 3, 2, 1], PANES = { office: [[44, 34, 39, 18], [85, 34, 39, 18], [44, 54, 39, 46], [85, 54, 39, 46]], cafe: [[17, 14, 52, 70], [72, 14, 51, 70]], kitchen: [[149, 19, 21, 59], [172, 19, 22, 59]], flat: [[245, 21, 25, 46], [272, 21, 25, 46]], hall: [[48, 38, 18, 53], [68, 38, 17, 53], [214, 38, 18, 53], [234, 38, 17, 53], [312, 38, 18, 53], [332, 38, 17, 53]] };
/** Every place has something of its own that never stops. */
const HUM = {
  office: () => { if (t % 83 < 3) box(56, 46, 15, 17, RED2); const a = t / FPS / 60 * Math.PI * 2, h = (c, n, l) => { for (let i = 0; i < l; i++) box(236 + Math.sin(c) * i, 24 - Math.cos(c) * i, 1, 1, n); }; h(4.9, G[0], 5); h(.6, G[0], 6); h(Math.floor(a * 9.55) / 9.55, RED, 6); },
  cafe: () => { for (let i = 0; i < 12; i++) { const p = (t + i * 5) % 34; if ((i + p) % 3) box(362 + Math.sin(p / 5 + i) * 3 + i % 4, 70 - p, 1, 1, p < 18 ? G[3] : G[2]); } if (t % 40 < 20) box(380, 76, 4, 2, RED2); },
  kitchen: () => { const p = t % 26; if (p < 9) box(107, 84 + p * p / 6, 1, 2, G[4]); else if (p < 12) { box(105, 97, 1, 1, G[4]); box(110, 97, 1, 1, G[4]); } },
  bar: () => { if (t % 97 < 4 || t % 61 === 0) box(14, 6, 36, 15, G[1]); for (let i = 0; i < 14; i++) { const p = (t * .4 + i * 19) % 60; box(120 + Math.sin(p / 9 + i) * (8 + p / 3), 78 - p, 1, 1, G[2]); } },
  hall: () => { const a = Math.round(Math.sin(t / 22) * 1.6); for (const [x, s] of [[125, a], [173, -a]]) if (s) box(x - 9, 47 + (x > 150 ? 6 : 0) + s, 19, 1, G[4]); },
  flat: () => { if (t % 71 < 3 || t % 71 === 6) for (let y = 12; y < 110; y += 2) for (let x = 126 + (y % 4 ? 1 : 0); x < 152; x += 2) box(x, y, 1, 1, G[0]); },
};
let blink = 0;
function room() {
  const [back, front, stub, fire, sheet] = pic, place = now.place || 'office', panes = PANES[place];
  if (cam.y < 0) for (let y = -8; y > cam.y - 8; y -= 8) g.drawImage(back, 0, 0, 400, 8, 0, y, 400, 8);
  g.drawImage(back, 0, 0);
  if (cam.x < 0) g.drawImage(back, 0, 0, 40, 180, -40, 0, 40, 180);
  // windows: lightning and whatever falls on the other side of the glass
  if (panes) {
    if (!calm.matches && now.rain > .5 && now.sky !== 'snow' && now.sky !== 'fog' && flash <= 0 && rnd() < 1 / (FPS * (now.sky === 'storm' ? 16 : 55))) { flash = 7; on.event('thunder'); } if (flash > 0) flash--;
    if ([6, 5, 2].includes(flash)) for (const [a, b, w, h] of panes) for (let y = b; y < b + h; y++) for (let x = a + (y % 2); x < a + w; x += 2) box(x, y, 1, 1, G[4]);
    const L = Math.min(...panes.map((p) => p[0])), T = Math.min(...panes.map((p) => p[1])), W = Math.max(...panes.map((p) => p[0] + p[2])) - L, H = Math.max(...panes.map((p) => p[1] + p[3])) - T;
    fall(W * .55, L, T, W, H, (x, y) => panes.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h - 2));
  }
  HUM[place]();
  // the person: comes in from the door, breathes, looks around, blinks, speaks
  if (blink > 0) blink--; else if (rnd() < 1 / (FPS * 3.4)) blink = 2;
  const IN = 13, e = calm.matches ? 1 : Math.min(1, since / IN), x = 116 + Math.round((1 - e) * (1 - e) * 190), y = e < 1 ? [0, 1, 2, 1][since % 4] : (t / 18 | 0) % 2;
  const col = calm.matches ? 1 : SWAY[(t / 7 | 0) % 6], row = blink ? 3 : now.talk && e === 1 ? [1, 2, 1, 0, 2, 1, 0][(t * 5 + (t >> 2)) % 7] : 0;
  if (sheet) g.drawImage(sheet, col * 140, row * 132, 140, 132, x, y, 140, 132);
  g.drawImage(front, 0, 0); if (cam.x < 0) g.drawImage(front, 0, 130, 40, 50, -40, 130, 40, 50);
  const end = cam.y + cam.h; for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 400, 24, 0, y0, 400, 24);
  if (cam.x < 0) for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 40, 24, -40, y0, 40, 24);
  if (place === 'office') for (let i = 0; i < (now.old || 0); i++) g.drawImage(stub, 0, 0, 44, 42, [172, 318][i % 2], 124, 44, 42);
  candle(stub, fire, now.look ? 306 : 208, 116, 44, 42);
  // dust in the lamplight, steam from the mug, a bulb that is not quite well
  for (let i = 0; i < 9; i++) { const p = (t * .22 + i * 37) % 46, q = 92 + p; box(108 + Math.sin(i * 9 + t / 31) * (6 + p * .5), q, 1, 1, G[i % 3 ? 2 : 3]); }
  if (t % 9 === 0 && place !== 'bar' && place !== 'hall') puffs.push({ x: 143 + rnd(3) + (place === 'flat' ? 140 : 0), y: 131, a: 0, life: 22, c: G[2] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  if (place === 'office' && (t % 211 < 2 || t % 211 === 5)) box(97, 89, 22, 2, G[2]);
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
  for (let i = 0; i < (now.old || 0); i++) g.drawImage(stub, 0, 0, 40, 40, [16, 40][i % 2], [84, 118][i % 2], 40, 40);
  if (t % 9 === 0) puffs.push({ x: 109 + rnd(4), y: 12, a: 0, life: 20, c: G[3] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  candle(stub, fire, 269, 40, 40, 40);
  // a moth goes round the lamp, its shadow is bigger than the moth
  const u = t / 13, x = 164 + Math.cos(u) * 58 + Math.sin(u * 2.7) * 16, y = 96 + Math.sin(u * 1.3) * 26, w = t % 2; box(x + 5, y + 7, 4, 2, G[0]); box(x - w, y, 3 + 2 * w, 1, G[3]); box(x + 1, y - 1, 1, 3, G[4]);
}
