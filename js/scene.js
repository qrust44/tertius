// The moving pictures. Everything is drawn on a small canvas in picture pixels and blown up by a whole number, so the dither stays clean.
// Three kinds of scene: street (title, a look around, the consequences), room (the office and the other places), desk (papers from above).
const G = ['#0b0b0d', '#26262b', '#605e5b', '#a9a294', '#f0e9d8'], RED = '#c2182b', RED2 = '#7a1420', BROWN = '#8f5f3e', FPS = 12, SW = 2000, SH = 300, ROAD = 272;
const PICS = new Map();
const art = {};   // everything that has arrived, by name
const load = (n) => PICS.get(n) || PICS.set(n, new Promise((ok, no) => { const i = new Image(); i.onload = () => { art[n] = i; ok(i); }; i.onerror = no; i.src = `img/${n}.png`; })).get(n);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const el = document.getElementById('scene'), out = el.getContext('2d'), buf = document.createElement('canvas'), g = buf.getContext('2d');
const box = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
const rnd = (n = 1) => Math.random() * n, wide = () => innerWidth >= 900 && innerWidth > innerHeight;
let now = null, pic = {}, t = 10, timer = 0, cam = { k: 1, x: 0, y: 0, w: 1, h: 1 }, drops = [], puffs = [], since = 0, train = 60, flash = 0, last = null, pan = null;
/** app.js listens here: event('train' | 'thunder' | 'steps' | 'van' | 'ring'), and move() whenever the camera has moved. */
export const on = { event: () => {}, move: () => {} };
/** How hard it rains right now, 0 to 1. It eases off and comes back. */
export const rain = () => (now ? now.rain * (.62 + .38 * Math.sin(t / (FPS * 23) + 1)) : 0);

/** next: { kind, sky, rain, label } and for a room { place, who, mood, wax, phone }, for the street { title, day, theo, cafe, gone, boards, cars, focus, tour, sender, ads, marquee }.
 *  ads are extra pictures for the billboards.
 *  office: { things, clips } is what stands in the office because of earlier verdicts, props: [[name, seat]] what people have put on the table, props.fresh if the last one is being put there now.
 *  casts are the parts of CAST that play, for the last look at the city.
 *  wax is how much of the candle is left (0 to 3), lit how many of the fourteen lamps burn, focus the place in the street the camera goes to. */
export async function show(next) {
  const P = next.place && next.place !== 'office' ? next.place : null;
  const more = next.kind !== 'room' ? [] : [...(next.props?.length ? ['props'] : []), ...(next.office ? ['gifts', 'clips', ...(has(next, 'poor') ? ['office-poor'] : []), ...(has(next, 'threat') ? ['office-broken'] : [])] : [])];
  const files = next.kind === 'room' ? [P || 'room-back', P ? `${P}-table` : next.phone ? 'room-call' : 'room-front', 'candle', 'flame', ...(next.who ? [`${next.who}-${next.mood}`] : [])] : next.kind === 'desk' ? [`desk-${next.case}`, 'candle-top', 'flame'] : [...(next.day && next.sky !== 'storm' ? ['city-day', 'rail-day'] : ['city-night', 'rail-night']), `street-${next.theo}-${next.cafe}`, 'cars', 'boards'];
  const want = next, imgs = (await Promise.all([...(last = files), ...more].map(load))).slice(0, files.length); if (last !== files) return;
  const enters = want.kind === 'room' && want.who && (now?.kind !== 'room' || now.who !== want.who), same = now?.kind === want.kind && !!now?.title === !!want.title && now?.place === want.place;
  if (enters) { since = 0; on.event('steps'); } if (!same) { drops = []; puffs = []; folk = []; traffic = []; leaves = []; sheet = null; pan = null; places(); }
  if (want.kind === 'room' && want.props?.fresh && now?.props?.length !== want.props.length) laid = t;
  now = { ...want, talk: false }; pic = imgs; el.setAttribute('aria-label', now.label); frame(); if (!timer) loop();
}
/** Pictures that will be needed soon. */
export const soon = (names) => { for (const n of names) load(n).catch(() => {}); };
let laid = 0; const has = (o, x) => !!o.office?.things.includes(x);
/** While a film runs nothing is drawn here. leave: the camera of the title goes to the lamp under your window, where the first film begins. */
let asleep = false, off = false;
export const rest = (yes) => { asleep = yes; if (!yes) off = false; };
export const leave = () => { off = true; };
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
    const s = calm.matches ? 0 : t / FPS, to = now.title && off ? 1012 - w / 2 : now.title ? 945 + Math.sin(s / 13) * 70 - w / 2 : now.tour ? (SW - w) * (.5 - .5 * Math.cos(s / 44 + 1.4)) : (now.focus ?? 936) - w * (now.flip ? .72 : now.look || now.mid ? .5 : big ? .27 : .5), goal = w <= SW ? Math.max(0, Math.min(SW - w, to)) : SW / 2 - w / 2;
    if (pan === null || calm.matches) pan = goal; else { const m = goal - pan; pan += Math.abs(m) < 1 ? m : Math.sign(m) * Math.min(Math.abs(m), Math.max(1, Math.abs(m) / 7)); }
    x = pan; y = sill ? 298 - base / k : now.look ? 298 - h * .84 : 300 - h;
  } else if (now.kind === 'room') {
    k = big ? Math.max(1, Math.round(H / 176), Math.ceil(W / 400)) : low(Math.min(W / 150, H / 250)); const w = W / k;
    x = big ? Math.max(0, Math.min(400 - w, now.look ? (now.mid ?? 200) - w / 2 : 186 - w * .42)) : 184 - w / 2; y = big ? 2 : -10;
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
function loop() { timer = setTimeout(() => { if (!document.hidden && !calm.matches && now && !asleep) { t++; since++; frame(); } else if (now && calm.matches) { since = 140; now.talk = false; } loop(); }, 1000 / FPS); }
addEventListener('resize', () => { if (now) { drops = []; pan = null; frame(); } });

/* ---- weather ---- */
function fall(n, x0, y0, w, h, inside, ground) {
  const want = Math.round(n * rain());
  while (drops.length < want) drops.push({ x: x0 + rnd(w), y: y0 + rnd(h), v: 7 + rnd(5), l: 3 + rnd(4) | 0, c: rnd() < .25 ? G[3] : G[2] });
  if (drops.length > want) drops.length = want;
  for (const p of drops) {
    p.x -= p.v / 3; p.y += p.v;
    if (p.y > y0 + h || p.x < x0) { p.y = y0 - rnd(20); p.x = x0 + rnd(w + h / 3); }
    if (inside && !inside(p.x, p.y)) continue;
    const c = now.kind === 'street' && glows(p.x, p.y) ? G[4] : p.c; for (let i = 0; i < p.l; i++) box(p.x - i / 3, p.y + i, 1, 1, c);
  }
  if (ground) for (let i = 0; i < want / 9; i++) { const x = x0 + rnd(w), y = ground + 3 + rnd(34); box(x - 1, y, 3, 1, G[2]); box(x, y - 1, 1, 1, G[3]); }
}
/** Fog: one drawn cloth, pulled slowly past the houses twice. */
let cloth = null;
function fog(level) {
  if (!cloth) { cloth = document.createElement('canvas'); cloth.width = 512; cloth.height = 120; const c = cloth.getContext('2d'), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; c.fillStyle = G[2]; for (let y = 0; y < 120; y++) for (let x = 0; x < 512; x++) { const a = x / 512 * Math.PI * 2, v = .25 * Math.sin(y / 120 * Math.PI) * (1.1 + .6 * Math.sin(a * 3 + Math.sin(y / 17)) + .5 * Math.sin(a * 5 + y / 23)); if (v > (B[(y % 4) * 4 + (x % 4)] + .5) / 16) c.fillRect(x, y, 1, 1); } }
  for (const [y, v] of [[ROAD - 104, .35], [ROAD - 46, -.55]].slice(0, level)) { const o = Math.floor(((t * v) % 512 + 512) % 512); for (let x = Math.floor(cam.x / 512) * 512 - o; x < cam.x + cam.w; x += 512) g.drawImage(cloth, x, y); }
}
const BALL = [[0, 0, 2, 2], [-1, 0, 4, 2], [-1, -1, 4, 4], [-2, -1, 6, 4], [-3, -2, 8, 6]];
/** Smoke starts dense, grows, thins out from the middle and drifts with the wind. */
const drawSmoke = () => { for (const p of puffs) { const k = p.a / p.life, [dx, dy, w, h] = BALL[Math.min(4, k * 6 | 0)], x = Math.round(p.x + Math.sin(p.a / 7 + p.life) * 1.6 + p.a * p.a / 130), y = Math.round(p.y - p.a * .75); if (k < .45) { box(x + dx, y + dy, w, h, p.c); box(x + dx, y + dy + h - 1, w - 1, 1, G[G.indexOf(p.c) - 1]); } else for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) if ((i + j) % 2 === 0 && (k < .72 || (i + p.a) % 4 < 2)) box(x + dx + i, y + dy + j, 1, 1, p.c); } };

/* ---- the street: coordinates of the wide picture; OLD shifts the first houses, which were drawn before the city grew ---- */
const X0 = 720, Y0 = 60, shift = (f) => { g.save(); g.translate(X0, Y0); f(); g.restore(); };
const ROOMS = [[820, 226, 878, 268], [820, 182, 878, 220], [906, 226, 976, 268], [906, 178, 976, 220], [984, 178, 1006, 268], [1034, 232, 1078, 268], [1034, 192, 1078, 226], [494, 196, 544, 268], [554, 196, 604, 268], [650, 174, 692, 214], [122, 226, 208, 268], [226, 233, 270, 268], [296, 230, 318, 266], [348, 226, 376, 266], [1538, 234, 1582, 268], [1616, 224, 1642, 266], [1670, 236, 1758, 268], [1846, 242, 1866, 268], [1892, 152, 1940, 198]];
const outside = (x, y) => y < SH && !ROOMS.some((r) => x >= r[0] - 1 && x <= r[2] + 2 && y >= r[1] - 5 && y <= r[3]);
/** A small person. y is the ground, f faces right (1) or left (-1). */
const ground = (y) => now.kind === 'street' && y > (g.getTransform().f === Y0 - cam.y ? 212 : ROAD);
function man(x, y, o = {}) {
  const at = x; x = Math.round(x); y = Math.round(y); const { coat = G[2], hair = G[1], skin = G[4], walk = false, arm = 0, band = null, hat = false, sit = 0, bag = '', long = false, skirt = false, over = false } = o, out = ground(y);
  const f0 = o.f ?? 1, bored = !walk && !arm && !sit && out && !calm.matches && ((t + (x * 37) % 211) / 46 | 0) * 7 % 5 === 0, f = bored ? -f0 : f0, lo = out ? G[2] : G[0], shade = G[Math.max(0, G.indexOf(coat) - 1)] || G[1];
  const p = walk ? (((at * f0) % 12) + 12) % 12 / 12 : 0, foot = (q) => (q < .5 ? [3 - q * 12, 0] : [-3 + (q - .5) * 12, q > .55 && q < .95 ? 1 : 0]), [a, ua] = walk ? foot(p) : [-2, 0], [c, uc] = walk ? foot((p + .5) % 1) : [2, 0], b = y - 7 + sit - (walk && Math.abs(a) < 1.6 ? 1 : 0);
  // a black line all round, so nobody melts into the wall behind
  if (out) { box(x - 1, b - 8, 10, 8, G[0]); box(x, b - 16, 8, 9, G[0]); box(x, b, 8, 2, G[0]); box(x - 2, y, 12, 1, G[0]); }
  const leg = (d, u, col) => { const e = d * f0; box(x + 3 + e / 3, y - 6, 2, 2, col); box(x + 3 + e * .7, y - 4, 2, 3 - u, col); box(x + 3 + e - (f0 < 0 ? 1 : 0), y - 1 - u, 3, 1, out ? G[1] : G[0]); if (out) { box(x + 2 + e * .7, y - 4, 1, 3 - u, G[0]); box(x + 5 + e * .7, y - 4, 1, 3 - u, G[0]); } };
  if (sit) { box(x + 1, y - 6, 2, 6, lo); box(x + 5, y - 6, 2, 6, lo); } else { leg(c, uc, out ? G[1] : G[0]); leg(a, ua, lo); }
  if (skirt) { box(x + 1, b + 1, 6, 2, coat); box(x, b + 2, 8, 1, coat); }
  box(x + 1, b - 8, 6, 9 - sit, coat); box(x, b - 7, 1, 6, coat); box(x + 7, b - 7, 1, 6, coat); box(x + (f > 0 ? 0 : 7), b - 7, 1, 6, shade); if (coat !== G[0]) box(x + (f > 0 ? 5 : 2), b - 7, 1, 7 - sit, shade);
  box(x + 2, b - 13, 4, 5, skin); box(x + 2, b - 9, 4, 1, G[Math.max(1, G.indexOf(skin) - 1)] || skin); box(x + 1, b - 15, 6, 3, hair); box(x + (f > 0 ? 1 : 5), b - 12, 2, long ? 6 : 3, hair); box(x + (f > 0 ? 5 : 2), b - 11, 1, 1, G[0]);
  if (hat) { box(x + 1, b - 16, 6, 2, hair); box(x - 1, b - 14, 10, 1, hair); }
  if (arm) { box(f > 0 ? x + 6 : x - 4, b - 8 - arm, 6, 4, G[0]); box(f > 0 ? x + 7 : x - 4, b - 7 - arm, 5, 2, coat); box(f > 0 ? x + 12 : x - 5, b - 7 - arm, 1, 2, skin); }
  else if (over) { box(x + (f > 0 ? 6 : 0), b - 14, 2, 8, coat); box(x - 1, b - 17, 10, 1, G[4]); box(x, b - 16, 8, 1, G[3]); }
  else if (walk && out) { const e = -a * f0 * .6; box(x + 3 + e * .4, b - 7, 2, 3, shade); box(x + 3 + e, b - 4, 2, 3, shade); box(x + 3 + e * 1.1, b - 1, 2, 1, skin); if (bag === 'case') { box(x + 1 + e, b, 6, 4, G[0]); box(x + 1 + e, b, 6, 1, G[2]); } if (bag === 'sack') { box(x + 2 + e, b, 4, 5, G[4]); box(x + 2 + e, b + 4, 4, 1, G[3]); } }
  if (bag === 'back') { box(x + (f > 0 ? -2 : 7), b - 8, 3, 6, G[0]); box(x + (f > 0 ? -1 : 7), b - 7, 2, 4, G[3]); }
  if (band) box(x + (f > 0 ? 6 : 0), b - 6, 2, 2, band);
}
/** A child, half the size, holds somebody's hand. */
function child(x, y, f, c, o = {}) { const at = x; x = Math.round(x); const p = o.walk ? ((at / 3 | 0) % 4 + 4) % 4 : 1, u = o.walk && p % 2 ? 1 : 0; box(x - 1, y - 14 - u, 7, 13, G[0]); box(x + (p === 0 ? 0 : 1), y - 3, 1, 3, G[2]); box(x + (p === 2 ? 4 : 3), y - 3, 1, 3, G[2]); box(x, y - 8 - u, 5, 5, c); box(x + 1, y - 12 - u, 3, 4, G[4]); box(x, y - 13 - u, 5, 2, o.hair || G[2]); box(x + (f > 0 ? 3 : 1), y - 11 - u, 1, 1, G[0]); if (o.hand) box(f > 0 ? x - 2 : x + 5, y - 8 - u, 2, 1, c); }
/** What stands on a wet road is seen in it once more, upside down and broken by the water. */
function mirror(x, y, w, h, c, k = 1) { if (now.rain < .25) return; for (let i = 0; i < h; i++) if ((i + (t >> 1)) % 3) box(x + Math.sin(t / 4 + i) * k, y + 2 + i, Math.max(1, w - (i >> 3)), 1, i > h * .6 ? G[Math.max(1, G.indexOf(c) - 1)] || c : c); }
/** Light in front of a car, only after dark. */
function beam(x, y, f, n = 46) { if (light()) return; g.fillStyle = G[4]; for (const [k, al] of [[1, .10], [.55, .14]]) { g.globalAlpha = al; for (let i = 0; i < n * k; i++) { const h = 2 + i * .2; g.fillRect(x + i * f, Math.round(y - h * .35), 1, Math.round(h)); } } g.globalAlpha = 1; }
/** Water thrown up by the wheels. */
const spray = (x, y, f) => { if (now.rain > .3) for (let i = 0; i < 7; i++) box(x - f * (2 + rnd(11)), y - rnd(5), 1, 1, G[2 + (i % 2)]); };
const wheel = (x, y, r = 7) => { box(x + 1, y - r, r - 2, r, G[0]); box(x, y - r + 1, r, r - 2, G[0]); const c = x + (r >> 1); box(c - 1, y - (r >> 1) - 2, 3, 3, G[2]); const s = t % 4; box(c + [0, 1, 0, -1][s], y - (r >> 1) - 1 + [-1, 0, 1, 0][s], 1, 1, G[4]); };
function van(x, y, f, c, mark) {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 50 - a - w), roll = t % 2;
  box(m(-1, 50), y - 5, 50, 6, G[0]); box(m(0, 34), y - 24, 34, 20, G[2]); box(m(0, 34), y - 24, 34, 1, G[3]); box(m(34, 14), y - 18, 14, 14, G[2]); box(m(36, 9), y - 16, 9, 6, G[0]); box(m(34, 12), y - 18, 12, 1, G[3]);
  box(m(0, 48), y - 9, 48, 2, c); box(m(47, 2), y - 8, 2, 3, G[4]); box(m(0, 1), y - 8, 1, 3, RED);
  box(m(36, 9), y - 16, 9, 6, G[0]); box(m(39, 3), y - 14, 3, 4, G[3]); box(m(39, 3), y - 15, 3, 1, G[1]); box(m(33, 1), y - 23, 1, 15, G[0]); mark(m(12, 11), y - 21); for (const w of [7, 37]) wheel(m(w, 8), y, 8);
  if (f) { beam(f > 0 ? x + 50 : x - 1, y - 7, f); spray(m(7, 8) + 4, y, f); }
}
const tower = (x, y) => { box(x, y, 11, 11, RED); for (const i of [2, 5, 8]) box(x + i - (i > 5 ? 0 : 0), y + 2, 1, 2, G[4]); box(x + 2, y + 4, 7, 5, G[4]); box(x + 5, y + 6, 1, 3, RED); };
const brolly = (x, y) => { box(x, y, 11, 11, BROWN); box(x + 3, y + 2, 5, 1, G[4]); box(x + 2, y + 3, 7, 2, G[4]); box(x + 1, y + 5, 9, 1, G[4]); box(x + 5, y + 5, 1, 4, G[4]); box(x + 4, y + 8, 1, 1, G[4]); };
const lantern = (x, y) => { box(x, y, 11, 11, G[3]); box(x + 4, y + 1, 3, 1, G[0]); box(x + 3, y + 2, 5, 1, G[0]); box(x + 3, y + 3, 1, 5, G[0]); box(x + 7, y + 3, 1, 5, G[0]); box(x + 5, y + 4, 1, 3, G[0]); box(x + 2, y + 8, 7, 1, G[0]); };
/** Cars going somewhere else. */
let traffic = [];
function sedan(x, y, f, c, taxi) {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 42 - a - w), up = G[Math.min(4, G.indexOf(c) + 1)]; box(m(-1, 44), y - 11, 44, 9, G[0]); box(m(7, 25), y - 18, 25, 8, G[0]);
  box(m(0, 42), y - 10, 42, 7, c); box(m(1, 40), y - 10, 40, 1, up); box(m(9, 20), y - 17, 20, 7, c); box(m(8, 1), y - 14, 1, 4, c); box(m(29, 1), y - 15, 1, 5, c); box(m(30, 1), y - 13, 1, 3, c); box(m(10, 18), y - 17, 18, 1, up);
  box(m(10, 8), y - 15, 8, 5, G[0]); box(m(20, 9), y - 15, 9, 5, G[0]); box(m(22, 3), y - 14, 3, 3, G[3]); box(m(22, 3), y - 15, 3, 1, G[1]); box(m(21, 5), y - 11, 5, 1, G[2]); box(m(11, 2), y - 15, 1, 4, G[2]);
  box(m(19, 1), y - 9, 1, 5, G[0]); box(m(21, 2), y - 8, 2, 1, G[0]); box(m(0, 42), y - 4, 42, 1, G[0]);
  if (taxi) { box(m(16, 8), y - 21, 8, 4, G[0]); box(m(17, 6), y - 20, 6, 3, G[4]); for (let i = 0; i < 40; i += 4) { box(m(i, 2), y - 7, 2, 1, G[0]); box(m(i + 2, 2), y - 6, 2, 1, G[0]); } }
  box(m(40, 2), y - 9, 2, 2, G[4]); box(m(0, 1), y - 9, 1, 2, RED); for (const w of [6, 29]) wheel(m(w, 7), y);
  beam(f > 0 ? x + 42 : x - 1, y - 7, f); mirror(m(40, 2), y, 2, 9, G[4]); mirror(m(0, 1), y, 1, 6, RED2); spray(m(6, 7) + 3, y, f);
}
/** A lorry with whatever a city needs before morning. */
function lorry(x, y, f, c, _, word = 'BREAD') {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 64 - a - w); box(m(-1, 46), y - 31, 46, 28, G[0]); box(m(0, 44), y - 30, 44, 25, G[3]); box(m(0, 44), y - 30, 44, 1, G[4]); box(m(0, 44), y - 9, 44, 4, G[2]); letters(word, m(22 - word.length * 2, word.length * 4), y - 21, G[0]); box(m(4, 36), y - 14, 36, 1, G[2]);
  box(m(44, 20), y - 22, 20, 19, G[0]); box(m(46, 16), y - 21, 16, 16, c); box(m(51, 9), y - 19, 9, 7, G[0]); box(m(54, 3), y - 17, 3, 4, G[3]); box(m(54, 3), y - 18, 3, 1, G[1]); box(m(46, 18), y - 5, 18, 1, G[2]); box(m(62, 2), y - 9, 2, 2, G[4]); box(m(0, 1), y - 8, 1, 2, RED); for (const w of [6, 16, 50]) wheel(m(w, 8), y, 8);
  beam(f > 0 ? x + 64 : x - 1, y - 7, f, 54); mirror(m(62, 2), y, 2, 9, G[4]); mirror(m(0, 1), y, 1, 6, RED2); spray(m(6, 8) + 4, y, f);
}
function bus(x, y, f) {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 78 - a - w); box(m(-1, 80), y - 30, 80, 27, G[0]); box(m(0, 78), y - 28, 78, 25, G[2]); box(m(1, 76), y - 29, 76, 1, G[3]); box(m(0, 78), y - 11, 78, 1, G[3]); box(m(0, 78), y - 8, 78, 2, G[1]); box(m(20, 14), y - 31, 14, 2, G[2]);
  for (let i = 0; i < 5; i++) { box(m(3 + i * 11, 10), y - 24, 10, 11, G[0]); box(m(4 + i * 11, 8), y - 23, 8, 9, i % 4 === 1 ? G[3] : G[4]); if (i !== 2) { const h = (i * 5) % 3; box(m(6 + i * 11, 5), y - 18, 5, 4, G[1]); box(m(7 + i * 11, 3), y - 21 + (h & 1), 3, 3, G[2]); box(m(7 + i * 11, 3), y - 22 + (h & 1), 3, 1, G[0]); } }
  box(m(59, 9), y - 24, 9, 20, G[0]); box(m(60, 3), y - 23, 3, 17, G[3]); box(m(64, 3), y - 23, 3, 17, G[3]); box(m(70, 7), y - 23, 7, 12, G[0]); box(m(72, 3), y - 19, 3, 4, G[3]); box(m(71, 5), y - 21, 5, 1, G[2]); box(m(34, 22), y - 30, 22, 6, G[0]); letters('N 8', m(40, 11), y - 29, G[4]);
  box(m(77, 1), y - 8, 1, 3, G[4]); box(m(0, 1), y - 9, 1, 3, RED); for (const w of [10, 58]) wheel(m(w, 9), y, 9);
  beam(f > 0 ? x + 78 : x - 1, y - 6, f, 54); mirror(m(4, 50), y, 50, 6, G[3], 2); mirror(m(76, 2), y, 2, 9, G[4]); spray(m(10, 9) + 4, y, f);
}
/** The Pennywatch patrol. */
function bike(x, y, f) { x = Math.round(x); const w = (t >> 1) % 2; for (const a of [0, 14]) { box(x + a + 1, y - 7, 4, 1, G[3]); box(x + a + 1, y - 1, 4, 1, G[3]); box(x + a, y - 6, 1, 5, G[3]); box(x + a + 5, y - 6, 1, 5, G[3]); } box(x + 3, y - 8, 13, 1, G[3]); box(x + 9, y - 6 + w, 2, 3, G[2]); box(x + 6, y - 18, 7, 9, G[1]); box(x + (f > 0 ? 9 : 5), y - 23, 4, 5, G[4]); box(x + (f > 0 ? 8 : 4), y - 25, 6, 2, G[3]); box(x + (f > 0 ? 12 : 3), y - 15, 5, 1, G[1]); box(x + (f > 0 ? 20 : -2), y - 9, 2, 2, G[4]); box(x + 8, y - 15, 3, 3, G[3]); }
function roll() {
  if (t % 40 === 0 && traffic.length < 2 && rnd() < .5) { const f = rnd() < .5 ? 1 : -1; if (!traffic.some((c) => c.f === f)) traffic.push({ f, x: f > 0 ? cam.x - 50 : cam.x + cam.w + 10, v: 3.5 + rnd(2), c: G[1 + (rnd(3) | 0)], taxi: rnd() < .4, kind: rnd() < .18 ? 'bus' : rnd() < .2 ? 'lorry' : rnd() < .2 ? 'bike' : '', word: ['BREAD', 'MILK', 'ICE', 'LINEN'][rnd(4) | 0] }); if (traffic.at(-1)?.kind === 'bike') traffic.at(-1).v = 1.4; }
  traffic = traffic.filter((c) => (c.x += c.v * c.f) > cam.x - 80 && c.x < cam.x + cam.w + 80); for (const c of [...traffic].sort((a, b) => a.f - b.f)) ({ bus, bike, lorry }[c.kind] || sedan)(c.x, c.f > 0 ? 299 : 290, c.f, c.c, c.taxi, c.word);
}
/** Where everybody from the cases lives and what they look like from far away. */
const LOOK = { iris: { coat: G[4], hair: G[0], band: RED }, theo: { coat: G[3], hair: G[0], band: BROWN }, milo: { coat: G[2], hair: G[3] }, dario: { coat: G[1], hair: G[0], skin: G[3], band: G[4] }, rufus: { coat: G[2], hair: G[4], band: G[4] }, abel: { coat: G[1], hair: G[0], hat: true, skin: G[3] }, magnus: { coat: G[0], hair: G[2], band: RED }, nora: { coat: G[1], hair: G[0], skin: G[3], band: BROWN }, vera: { coat: G[1], hair: G[3] }, otis: { coat: G[2], hair: G[3], skin: G[3] } };
/** The third: a long grey coat and a flat cap. His face is never drawn. */
function third(x, y, f = 1, o = {}) {
  x = Math.round(x); y = Math.round(y); const s = o.walk ? [0, 1, 2, 1][(t >> 1) % 4] : 1, b = y - 3 + (o.sit || 0); box(x + 1, y - 4, 2, s === 0 ? 3 : 4, G[1]); box(x + 5, y - 4, 2, s === 2 ? 3 : 4, G[1]); box(x - 1, y, 10, 1, G[0]);
  box(x + 1, b - 13, 6, 13 - (o.sit || 0), G[3]); box(x, b - 12, 8, 7, G[3]); box(x + (f > 0 ? 6 : 0), b - 12, 2, 11 - (o.sit || 0), G[2]); box(x + 1, b - 1 - (o.sit || 0), 6, 1, G[2]);
  box(x + 2, b - 17, 4, 4, G[1]); box(x + 1, b - 19, 6, 2, G[2]); box(x + (f > 0 ? 5 : 0), b - 18, 3, 1, G[2]); if (o.up) { box(x + 1, b - 22, 2, 10, G[3]); box(x + 5, b - 22, 2, 10, G[3]); }
}
const HOME = { iris: [913, 267, 6], theo: [834, 219, 9], rufus: [846, 267, 6], dario: [560, 267, 14], milo: [662, 213, 0], abel: [438, 273, 16], magnus: [1440, 273, 5], nora: [752, 273, 9], vera: [1634, 273, 6], otis: [92, 273, 4] };
/** Where somebody is right now, for the name tag above them. */
export const whereabouts = (who) => { if (!HOME[who]) return null; const [x, y, r] = HOME[who]; return { x: x + 4 + (calm.matches ? 0 : Math.round(Math.sin(t / 34 + x) * r)), y: y - 24 }; };
function neighbours() {
  for (const who in HOME) {
    if (now.gone?.includes(who)) continue; const [x, y, r] = HOME[who], u = t / 34 + x, x1 = x + (calm.matches ? 0 : Math.round(Math.sin(u) * r));
    man(x1, y, { ...LOOK[who], f: r ? (Math.cos(u) > 0 ? 1 : -1) : 1, walk: r > 0 && Math.abs(Math.cos(u)) > .35 && !calm.matches, sit: who === 'milo' ? 2 : 0, arm: now.sender === who && (t >> 2) % 6 < 3 ? 5 : 0 });
    if (who === 'abel') { box(x1 + 6, y - 14, 9, 7, G[3]); box(x1 + 6, y - 11, 9, 1, G[1]); }
    if (who === 'iris') { const f = pic[2]; g.drawImage(f, 908, 250, 31, 18, 908, 250, 31, 18); }
  }
}
/** People with somewhere to go: alone, in twos, with a child, with a dog, with shopping. Some stop at a window for a while, and when it rains, whoever has no umbrella hurries. */
let folk = [];
const WINDOWS = [250, 306, 362, 430, 850, 940, 1166, 1290, 1620, 1712];
function walkers() {
  const wet = now.rain > .3; if (t % 18 === 0 && folk.length < (now.title ? 7 : 11) && rnd() < .85) { const f = rnd() < .5 ? 1 : -1, kind = ['', '', '', 'two', 'dog', 'kid', ''][rnd(7) | 0], up = wet && rnd() < .72, run = wet && !up && !kind && rnd() < .7; folk.push({ x: f > 0 ? cam.x - 20 : cam.x + cam.w + 8, y: 273 + (rnd(3) | 0), f, v: run ? 1.7 : kind === 'kid' ? .5 : .55 + rnd(.5), coat: G[2 + (rnd(3) | 0)], coat2: G[2 + (rnd(2) | 0)], hair: G[rnd(3) | 0], up, run, kind, long: rnd() < .4, skirt: rnd() < .25, hat: rnd() < .2, scarf: rnd() < .12, bag: ['', '', 'case', 'sack', 'back'][rnd(5) | 0], stop: rnd() < .5 ? WINDOWS[rnd(WINDOWS.length) | 0] : -1, wait: 0 }); }
  folk = folk.filter((p) => { if (p.wait > 0) p.wait--; else { const o = p.x; p.x += p.v * p.f; if (!p.run && (o - p.stop) * (p.x - p.stop) <= 0) { p.wait = 40 + rnd(60) | 0; p.stop = -1; } } return p.x > cam.x - 34 && p.x < cam.x + cam.w + 24; });
  for (const p of folk.sort((a, b) => a.y - b.y)) { const walk = p.wait <= 0 && !calm.matches, y = p.y, o = { coat: p.coat, hair: p.hair, f: p.f, walk, long: p.long, skirt: p.skirt, hat: p.hat && !p.up, bag: p.kind ? '' : p.bag, over: p.run }; mirror(p.x + 1, y, 6, 7, G[1]);
    if (p.kind === 'two') man(p.x - 11 * p.f, y, { ...o, coat: p.coat2, hair: G[2], long: !p.long, skirt: !p.skirt, hat: false }); if (p.kind === 'kid') child(p.x + (p.f > 0 ? 12 : -9), y, p.f, p.scarf ? RED2 : G[3], { walk, hair: G[1], hand: true });
    man(p.x, y, o); if (p.scarf && p.kind !== 'kid') box(p.x + 1, y - 16, 6, 1, RED2); if (p.up) umbrella(p.x | 0, y - 22, p.kind === 'two' ? -p.f * 5 : 0); if (p.kind === 'dog') dog(p.x + (p.f > 0 ? 17 : -15), y, p.f, walk, p.x + 4); }
}
/** It pulls, stops with its walker and wags. */
function dog(x, y, f, walk, hand) { x = Math.round(x); const w = walk ? (t >> 1) % 2 : 0, n = Math.abs(hand - x); for (let i = 3; i < n; i += 2) box(hand + (x - hand) * i / n, y - 8 + Math.sin(i / n * 3) * 2 + i / n * 2, 1, 1, G[3]); box(x - 1, y - 7, 9, 6, G[0]); box(x, y - 6, 7, 3, G[2]); box(x + (f > 0 ? 5 : -2), y - 9, 4, 4, G[2]); box(x + (f > 0 ? 9 : -3), y - 7, 1, 1, G[0]); box(x + (f > 0 ? 5 : 1), y - 10, 1, 2, G[1]); box(x + w, y - 3, 1, 3, G[2]); box(x + 2 - w, y - 3, 1, 3, G[1]); box(x + 5 - w, y - 3, 1, 3, G[2]); box(x + 4 + w, y - 3, 1, 3, G[1]); box(x + (f > 0 ? -1 : 7), y - 8 + (t >> 1) % 2, 1, 2, G[2]); }
const umbrella = (x, y, d = 0) => { x += d; box(x + 4, y - 7, 1, 1, G[3]); box(x, y - 6, 8, 1, G[0]); box(x - 3, y - 5, 14, 1, G[0]); box(x - 5, y - 4, 18, 4, G[0]); box(x + 1, y - 6, 6, 1, G[3]); box(x - 2, y - 5, 12, 1, G[3]); box(x - 4, y - 4, 16, 2, G[2]); for (const i of [-4, 0, 7, 11]) box(x + i, y - 2, 1, 1, G[2]); box(x + 1, y - 5, 1, 3, G[1]); box(x + 6, y - 5, 1, 3, G[1]); box(x + 7 - d, y - 2, 1, 12, G[3]); if (now.rain > .3) { if (t % 7 < 3) box(x - 4, y + (t % 7) * 4, 1, 2, G[3]); if ((t + 4) % 9 < 3) box(x + 11, y + ((t + 4) % 9) * 4, 1, 2, G[3]); } };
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
/* ---- the bigger city: signs, billboards and everybody who has nothing to do with the cases ---- */
const FONT = { '!': 9346, '.': 2, '0': 31599, '1': 11415, '2': 25255, '3': 25230, '4': 23497, '5': 31118, '6': 14762, '7': 29330, '8': 10922, '9': 10958, A: 11245, B: 27566, C: 14627, D: 27502, E: 31143, F: 31140, G: 14699, H: 23533, I: 29847, J: 4714, K: 23469, L: 18727, M: 24557, N: 27501, O: 11114, P: 27556, Q: 11131, R: 27565, S: 14478, T: 29842, U: 23407, V: 23402, W: 23549, X: 23213, Y: 23186 };
/** Letters three by five, k times as big. */
function letters(w, x, y, c, k = 1) { for (let i = 0; i < w.length; i++) { const b = FONT[w[i]] || 0; for (let n = 0; n < 15; n++) if (b >> (14 - n) & 1) box(x + (i * 4 + n % 3) * k, y + (n / 3 | 0) * k, k, k, c); } }
const HOLD = FPS * 9;
/** Boards with turning slats: eight advertisements take turns and every other time one comes that the city has a reason for. */
function billboard(x, y, start) {
  const ads = now.ads || [], pick = (n) => (ads.length && n % 2 ? ads[(n >> 1) % ads.length] : [0, 1, 2, 3, 4, 5, 6, 7].filter((a) => !(now.noIron && a === 2))[(ads.length ? n >> 1 : n) % (now.noIron ? 7 : 8)]), u = (calm.matches ? 0 : t) + HOLD * (start + (now.turn || 0)), n = u / HOLD | 0, p = u % HOLD, a = pick(n), b = pick(n + 1), m = pic[4], s = now.day && now.sky !== 'storm' ? 86 : 0;
  g.drawImage(m, s, a * 32, 86, 32, x, y, 86, 32); const e = p - (HOLD - 14); if (e > 0) for (let i = 0; i < 11; i++) { const q = Math.min(8, Math.max(0, e - i * .5)) | 0; if (q >= 6) g.drawImage(m, s + i * 8, b * 32, 8, 32, x + i * 8, y, Math.min(8, 86 - i * 8), 32); else if (q) { const w = Math.abs(3 - q) * 2; box(x + i * 8, y, Math.min(8, 86 - i * 8), 32, G[0]); g.drawImage(m, s + i * 8, (q < 3 ? a : b) * 32, 8, 32, x + i * 8 + 4 - w / 2, y, w, 32); } }
  if (!s) for (const l of [14, 41, 68]) box(x + l, y - 5, 6, 1, G[4]);
}
const BIRDS = [0, 7, 15, 26, 31, 44].map((x, i) => ({ x: 1318 + x, i, up: 0 }));
/** Windows where somebody goes to bed or gets up: [x, y, columns, rows, step x, step y, width, height]. */
const PANELS = [[228, 148, 4, 4, 15, 20, 8, 12], [298, 190, 3, 1, 14, 0, 8, 12], [1894, 126, 4, 1, 13, 0, 8, 12], [1894, 208, 4, 1, 13, 0, 8, 12], [1543, 137, 3, 3, 17, 28, 7, 17]];
function city() {
  // the river with a barge, the crane, the sawmill
  g.save(); g.beginPath(); g.rect(0, 236, 109, 34); g.clip(); { const x = (t * .35) % 330 - 90; box(x, 248, 62, 6, G[0]); box(x + 2, 254, 58, 2, G[0]); box(x, 247, 62, 1, G[2]); box(x + 46, 240, 10, 8, G[1]); box(x + 48, 242, 3, 3, G[4]); box(x + 53, 236, 1, 4, G[2]); for (let i = 0; i < 4; i++) box(x + 4 + i * 10, 244, 8, 4, G[1 + i % 2]); for (let i = 0; i < 9; i++) box((i * 29 + t / 3) % 120 - 4, 240 + (i * 7) % 26, 5, 1, G[2]); } g.restore();
  for (let x = 2; x < 108; x += 12) box(x - 1, 258, 1, 12, G[3]); box(0, 258, 109, 1, G[3]);
  { const y = 196 + Math.sin(t / 40) * 14 | 0; box(44, 173, 1, y - 173, G[2]); box(41, y, 7, 5, G[1]); box(41, y, 7, 1, G[3]); }
  for (let i = 0; i < 4; i++) { const a = t / 3 + i * Math.PI / 2; box(170 + Math.cos(a) * 6, 250 + Math.sin(a) * 6, 1, 1, G[0]); } box(143, 250, 52, 2, G[3]); man(152 + Math.round(Math.sin(t / 24) * 5), 267, { coat: G[1], hair: G[0], f: 1, arm: 3 });
  // laundry, pawnbroker, Pennywatch and its cat
  for (const [x, v] of [[233, 6], [247, 9]]) for (let i = 0; i < 3; i++) { const a = t / v + i * 2.1; box(x + Math.cos(a) * 2, 258 + Math.sin(a) * 2, 2, 1, i ? G[3] : G[0]); } man(259, 268, { coat: G[1], hair: G[0], f: -1, sit: 3 });
  man(302, 266, { coat: G[0], hair: G[3], f: Math.sin(t / 70) > 0 ? 1 : -1 }); box(297, 251, 21, 1, G[3]); man(362, 266, { coat: G[2], hair: G[0], f: -1, band: G[4], sit: 1, arm: (t >> 5) % 4 === 0 ? 6 : 0 });
  { const w = (t / 160 | 0) % 3, x = 352 + (w === 1 ? (t % 160) / 5 : w === 2 ? 32 : 0) | 0, l = w === 1 && (t >> 1) % 2; box(x, 199, 6, 3, G[0]); box(x + 5, 197, 3, 3, G[0]); box(x + 5, 196, 1, 1, G[0]); box(x + 7, 196, 1, 1, G[0]); box(x + l, 202, 1, 2, G[0]); box(x + 5 - l, 202, 1, 2, G[0]); box(x - 1, 196 + (t >> 3) % 2, 1, 4, G[0]); if (t % 60 > 3) box(x + 7, 198, 1, 1, G[4]); }
  // Libra, Candor, the cinema, the car park, the radio
  man(1588 - 12, 267, { coat: G[1], hair: G[0], f: -1, sit: 0 }); man(1553, 267, { coat: G[2], hair: G[4], f: 1, sit: 3 }); man(1624, 266, { coat: G[4], hair: G[0], f: 1, arm: (t >> 3) % 7 < 2 ? 4 : 0 }); for (let i = 0; i < 5; i++) if ((t >> 2) % 5 === i) box(1619 + i * 7, 206, 5, 1, G[0]);
  for (let i = 0; i < 17; i++) if ((i + (t >> 2)) % 3 === 0) for (const x of [1668, 1680]) box(x, 136 + i * 4, 1, 2, G[1]); if (t % 131 < 3) box(1672, 140, 6, 46, G[0]);
  { const m = now.marquee || 'RAIN AGAIN'; letters(m, 1715 - m.length * 2, 219, G[0]); for (let i = 0; i < 25; i++) if ((i + (t >> 2)) % 3) box(1665 + i * 4, 231, 2, 1, G[4]); }
  man(1652, 273, { coat: G[3], hair: G[0], f: 1 }); man(1642, 273, { coat: G[1], hair: G[2], f: 1 }); man(1850, 267, { coat: G[1], hair: G[3], f: -1, sit: 1 }); if (now.rain > .3 && !now.day) { umbrella(1642, 252); umbrella(1652, 252); }
  man(1922, 196, { coat: G[2], hair: G[0], f: -1, sit: 2 }); if (t % 50 < 44) { box(1896, 156, 15, 7, RED2); letters('AIR', 1898, 157, G[4]); } if (t % 24 < 12) box(1915, 14, 3, 3, RED);
  for (const [x, y, c, n, dx, dy, w, h] of PANELS) for (let i = 0; i < c * n; i++) if (((t + i * 211 + x) / 260 | 0) * 7 % 5 === i % 5) box(x + (i % c) * dx, y + (i / c | 0) * dy, w, h, G[0]);
  billboard(1107, 135, 0); billboard(1789, 169, 3);
  // pigeons in front of Codex wait until somebody comes
  if (!now.day || now.sky !== 'storm') for (const b of BIRDS) { if (b.up) { b.up = b.up > 70 ? 0 : b.up + 1; const k = Math.min(b.up, 71 - b.up); if (k < 34) { const x = b.x + k * (2 + b.i % 3) * .8, y = 270 - k * (2.2 + b.i * .1), w = t % 2; box(x, y, 2, 1, G[3]); box(x - 1, y - w, 1, 1, G[3]); box(x + 2, y - w, 1, 1, G[3]); } } else { const d = (t + b.i * 9) % 23 < 5 ? 1 : 0; box(b.x, 271, 3, 2, G[2]); box(b.x + 3, 270 + d * 2, 1, 1, G[3]); if (!calm.matches && folk.some((p) => Math.abs(p.x - b.x) < 9)) b.up = 1; } }
}
/** Some trains go without lights and without a sound. */
let ghost = false;
/** Who walks through a cutscene. */
const CAST = {
  queue: () => { for (let i = 0; i < 12; i++) { const x = 978 - i * 13; man(x, 273, { coat: G[1 + (i * 7) % 4], hair: G[(i * 3) % 3], f: 1, arm: 0, hat: i % 5 === 2 }); if (now.rain > .3 && i % 3) umbrella(x, 252); } },
  boxes: () => { van(1010, 290, -1, RED, tower); const u = (t / 60) % 2, x = u < 1 ? 1006 - u * 24 : 982 + (u - 1) * 24; man(x, 273, { coat: G[1], hair: G[0], f: u < 1 ? -1 : 1, walk: true, band: RED }); if (u < 1) { box(x - 7, 259, 9, 7, G[3]); box(x - 4, 261, 3, 3, RED); } for (let i = 0; i < 5; i++) { box(966 - (i % 3) * 10, 266 - (i / 3 | 0) * 8, 9, 7, G[3]); box(969 - (i % 3) * 10, 268 - (i / 3 | 0) * 8, 3, 3, RED); } },
  suitcase: () => { man(972, 274, { coat: G[2], hair: G[1], f: -1, sit: 3 }); box(960, 267, 9, 7, G[3]); box(960, 269, 9, 1, G[0]); box(963, 266, 3, 1, G[0]); if (now.rain > .3) umbrella(972, 255); },
  nobody: () => { const w = (t >> 3) % 2; box(978, 269, 6, 4, G[0]); box(983, 266, 4, 4, G[0]); box(983, 265, 1, 1, G[0]); box(986, 265, 1, 1, G[0]); box(977, 266 + w, 1, 4, G[0]); box(985, 267, 1, 1, G[4]); },
  halves: () => { for (let i = 0; i < 4; i++) { man(948 - i * 12, 273, { coat: G[4 - i % 2], hair: G[i % 3], f: 1, arm: i === (t >> 4) % 4 ? 5 : 0 }); man(1012 + i * 12, 273, { coat: G[i % 2], hair: G[1 + i % 2], f: 1 }); } },
  // before Christmas everybody carries something
  // Abel with a rope and nobody at the end of it
  glass: () => { const x = 1000 - since * .85; third(x, 273, -1, { walk: true }); for (let y = -7; y <= 7; y++) for (let i = -6; i <= 6; i++) { const d = i * i * 1.3 + y * y; if (d < 50) box(x - 6 + i, 259 + y, 1, 1, d > 34 ? G[4] : (i + y) % 2 ? G[3] : G[2]); } box(x - 9, 250, 6, 2, G[2]); },
  waits: () => third(1002, 274, -1),
  // a year later: the agencies
  tax: () => { for (let i = 0; i < 6; i++) man(1474 + i * 15 + (i ? 14 : 0), 273, i ? { coat: G[1 + (i * 5) % 4], hair: G[i % 3], f: -1, arm: i === 1 && (t >> 3) % 3 ? 4 : 0, hat: i === 4 } : { coat: G[1], hair: G[0], f: 1, band: RED }); man(1458, 273, { coat: G[1], hair: G[0], f: 1, band: RED }); box(1484, 265, 12, 8, RED); box(1484, 265, 12, 1, RED2); box(1488, 266, 4, 1, G[0]); const p = t % 36; if (p < 9) { box(1489, 250 + p * 1.7, 2, 2, G[4]); } },
  boycott: () => { for (let y = 214; y < 228; y++) for (let x = 1448 + (y % 2); x < 1522; x += 2) box(x, y, 1, 1, G[0]); box(1452, 231, 12, 40, G[0]); for (let i = 0; i < 11; i++) { const x = 1262 - i * 13 + (i > 5 ? 158 : 0); if (x > 1300 && x < 1316) continue; man(x, 273, { coat: G[1 + (i * 3) % 4], hair: G[i % 3], f: i > 5 ? -1 : 1, walk: false, band: BROWN }); if (i % 2) { umbrella(x, 252); box(x + 3, 248, 3, 2, BROWN); } } const w = Math.round(Math.sin(t / 40) * 8); man(1470 + w, 273, { coat: G[1], hair: G[0], f: Math.cos(t / 40) > 0 ? 1 : -1, band: RED, walk: true }); },
  bell: () => { const p = t % 96; man(1006, 273, { coat: G[1], hair: G[0], f: -1, band: RED, arm: p < 12 ? 7 : 0 }); man(1020, 273, { coat: G[1], hair: G[2], f: -1, band: RED }); if (p >= 12) { box(1000, 262, 6, 8, G[4]); box(1001, 264, 4, 1, G[1]); box(1001, 266, 3, 1, G[1]); } if (p < 12 && p % 4 < 2) for (const [x, y] of [[996, 249], [999, 246], [994, 253]]) box(x, y, 2, 1, RED); if (now.rain > .3) { umbrella(1006, 253); umbrella(1020, 253); } },
  libra: () => { for (let i = 0; i < 9; i++) man(1601 + i * 12, 273, { coat: G[1 + (i * 7) % 4], hair: G[i % 3], f: -1, hat: i % 4 === 2 }); for (let i = 0; i < 12; i++) { const q = (t + i * 7) % 40; box(1545 + (i * 9) % 48 + Math.sin(q / 6 + i) * 2, 232 - q * .5, 1, 1, q < 20 ? G[3] : G[2]); } box(1541, 180, 11, 1, G[0]); tower(1522, 236); },
  paid: () => { const u = Math.min(1, since / 60), x = 1432 - u * 42; man(x + 13, 273, { coat: G[1], hair: G[2], f: -1, band: RED, walk: u < 1 }); man(x, 273, { coat: G[1], hair: G[0], f: -1, band: RED, walk: u < 1, arm: u === 1 ? 5 : 0 }); const h = u < 1 ? 0 : 1; box(x - (h ? 13 : 7), h ? 254 : 263, 9, 6, G[4]); box(x - (h ? 9 : 3), h ? 256 : 265, 2, 2, RED); man(1366, 266, { coat: G[3], hair: G[4], f: 1, arm: h && (t >> 3) % 5 < 2 ? 4 : 0 }); },
  same: () => { van(1302, 289, 0, RED, tower); g.save(); g.translate(2 * 1402, 0); g.scale(-1, 1); van(1364, 289, 0, BROWN, () => {}); g.restore(); brolly(1415, 268); for (const [x, f, b] of [[1364, 1, RED], [1352, 1, RED], [1382, -1, BROWN], [1394, -1, BROWN]]) man(x - 1, 273, { coat: G[1], hair: G[0], f, band: b }); const s = t % 60; if (s < 24) box(1372, 252 + (s % 8 < 4 ? 0 : 1), 1, 1, G[4]); },
  // the street
  tables: () => { for (const [i, x] of [924, 962, 1002, 1042].entries()) { box(x, 262, 16, 2, G[4]); box(x + 7, 264, 2, 9, G[3]); box(x + 4, 273, 8, 1, G[3]); box(x + 7, 240, 2, 22, G[3]); for (let r = 0; r < 5; r++) box(x + 7 - r * 3, 238 + r, 2 + r * 6, 1, (r + i) % 2 ? G[3] : G[4]); box(x + 3, 260, 2, 2, G[3]); box(x + 11, 260, 2, 2, G[3]); man(x - 9, 273, { coat: G[1 + i % 3], hair: G[(i + 1) % 3], f: 1, sit: 3, arm: (t >> 4) % 7 === i ? 5 : 0 }); if (i !== 2) man(x + 17, 273, { coat: G[3 - i % 3], hair: G[i % 2], f: -1, sit: 3, arm: (t >> 4) % 7 === i + 3 ? 5 : 0 }); } const w = Math.sin(t / 30) * 16; man(984 + w, 274, { ...LOOK.iris, f: Math.cos(t / 30) > 0 ? 1 : -1, walk: true }); box(980 + w, 260, 9, 1, G[4]); box(983 + w, 258, 2, 2, G[4]); },
  law: () => { const kid = (x, y, c, f, a) => { box(x, y - 8, 5, 6, c); box(x + 1, y - 12, 3, 4, G[4]); box(x, y - 13, 5, 2, G[f > 0 ? 0 : 1]); box(x + 1, y - 2, 1, 2, G[2]); box(x + 3, y - 2, 1, 2, G[2]); if (a) box(f > 0 ? x + 5 : x - 3, y - 9, 3, 1, c); }; const a = (t >> 3) % 6; box(356, 263, 16, 10, G[2]); box(355, 262, 18, 1, G[3]); box(361, 266, 2, 7, G[1]); kid(361, 262, RED, 1, 0); box(362, 257, 3, 2, G[4]); kid(338, 274, G[3], 1, a < 2); kid(384, 274, G[4], -1, a > 2 && a < 5); kid(328, 274, G[2], 1, 0); kid(395, 274, G[3], -1, a === 5); const y = 274 - Math.abs(Math.sin(t / 5)) * 7; box(348, y - 3, 3, 3, G[4]); box(348, y - 2, 1, 1, G[2]); },
  names: () => { box(511, 238, 24, 26, G[0]); for (const x of [512, 524]) { box(x, 239, 10, 23, G[4]); for (let i = 0; i < 9; i++) box(x + 1, 241 + i * 2, 5 + (i * 3 + x) % 4, 1, i === 4 && x > 520 ? RED : G[2]); } for (const [i, x] of [498, 538, 551].entries()) man(x, 273, { coat: G[1 + i], hair: G[i % 2], f: i ? -1 : 1, arm: i === 1 && (t >> 3) % 6 < 2 ? 8 : 0 }); const p = (t * .7) % 260; if (p < 90) man(590 - p * .5, 274, { coat: G[4], hair: G[1], f: -1, walk: true }); },
  gone: () => { for (const [a, b, c, d] of [[820, 178, 878, 220], [820, 226, 878, 269], [554, 196, 604, 268]]) for (let y = b; y < d; y++) for (let x = a + (y % 2); x < c; x += 2) box(x, y, 1, 1, G[0]); box(836, 236, 26, 14, G[4]); letters('TO LET', 838, 240, G[0]); const u = (t / 70) % 2, x = u < 1 ? 790 + u * 24 : 814 - (u - 1) * 24; man(x, 273, { coat: G[3], hair: G[1], f: u < 1 ? 1 : -1, walk: true }); if (u < 1) box(x + 6, 260, 8, 6, G[2]); box(778, 267, 9, 6, G[2]); box(780, 260, 8, 7, G[3]); box(784, 257, 1, 3, G[4]); },
  quarrel: () => { sedan(1796, 289, 1, G[3]); sedan(1838, 290, -1, G[1]); for (let i = 0; i < 5; i++) box(1836 + (i * 5) % 9, 287 + i % 3, 1, 1, G[4]); const a = (t >> 4) % 2, z = (t >> 2) % 3; for (const [x, f, on, c, hh] of [[1826, 1, a === 0, G[4], G[1]], [1852, -1, a === 1, G[2], G[4]]]) { man(x, 273, { coat: c, hair: hh, f, arm: on ? 3 + z : 0 }); box(f > 0 ? x + 9 : x - 6, on ? 254 - z : 263, 5, 6, G[4]); box(f > 0 ? x + 10 : x - 5, on ? 256 - z : 265, 3, 1, RED); } },
  locked: () => { const u = Math.min(1, since / 60), b = since > 110; man(b ? 978 - (since - 110) * .5 : 940 + u * 38, 273, { coat: G[3], hair: G[0], f: b ? -1 : 1, walk: b || u < 1, arm: !b && u === 1 && (t >> 2) % 2 ? 5 : 0 }); },
};
/** Whether it is a day one can see by; a storm is dark even at noon. */
const light = () => now.day && now.sky !== 'storm';
/** The sky behind the towers: flat bands, clouds in three sizes with a lit and a shaded side, now and then an aeroplane. */
const SKY = new Map();
function clouds(key, seed, size, mid, top, low) {
  if (SKY.has(key)) return SKY.get(key); const c = document.createElement('canvas'), W = 960, H = 120; c.width = W; c.height = H; const q = c.getContext('2d'); let n = seed; const r = () => (n = (n * 16807) % 2147483647) / 2147483647, h = new Float32Array(W), d = new Float32Array(W);
  for (let i = 0; i < 9; i++) { const x0 = i * W / 9 + r() * 60, w = size * (1 + r() * 1.6), base = 30 + r() * 70 | 0; h.fill(0); d.fill(0); for (let b = 0; b < 7; b++) { const cx = (b + .5) / 7 * w, R = (.10 + .14 * r()) * w * (1 - Math.abs(b - 3) / 5); for (let x = Math.ceil(cx - R); x < cx + R; x++) if (x >= 0 && x < W) h[x] = Math.max(h[x], Math.sqrt(R * R - (x - cx) ** 2) * .55); }
    for (let x = 0; x < w; x++) if (h[x] > 0) { const X = (x0 + x) % W | 0, u = Math.round(h[x]), l = 1 + (Math.sin(x / 9) + 1.2) * 1.4 | 0; q.fillStyle = mid; q.fillRect(X, base - u, 1, u + l); q.fillStyle = top; q.fillRect(X, base - u, 1, Math.min(u, 1 + (u > 7 ? 1 : 0))); q.fillStyle = low; q.fillRect(X, base + l - 2, 1, 2); } }
  SKY.set(key, c); return c;
}
function sky(px) {
  const d = light(), y0 = cam.y; box(cam.x, y0, cam.w, cam.h, d ? G[3] : G[0]); const dots = (y, c, n) => { for (let i = 0; i < 3; i++) for (let x = cam.x + (i % 2) * 2; x < cam.x + cam.w; x += n) box(x, y + i * 2, 1, 1, c); };
  if (!d) { box(cam.x, 156, cam.w, 126, G[1]); dots(150, G[1], 4); } if (now.sky === 'clear' && !now.day) heaven(px);
  const v = now.sky === 'storm' ? 1.1 : now.sky === 'clear' ? .16 : .3; if (now.sky === 'clear' && !d) return plane(px);
  if (now.sky === 'fog') { if (d) { box(cam.x, 120, cam.w, 160, G[2]); dots(114, G[2], 4); box(cam.x, 190, cam.w, 90, G[2]); } return; }
  for (const [k, sp, y, size, m, top, low] of d ? [['da', .5, -8, 60, G[3], G[4], G[2]], ['db', 1, 10, 70, G[4], G[4], G[2]]] : [['na', .5, 4, 60, G[0], G[1], G[1]], ['nb', 1, -18, 110, G[0], G[1], G[1]]]) { const c = clouds(k, k.charCodeAt(0) * 97 + k.charCodeAt(1), size, m, top, low), o = ((calm.matches ? 0 : t) * v * sp + px * .3) % 960; for (let yy = y, r = 0; yy > y0 - 130; yy -= 104, r++) { const o2 = (((o - r * 322) % 960) + 960) % 960; for (let x = Math.floor((cam.x + o2) / 960) * 960 - o2; x < cam.x + cam.w; x += 960) g.drawImage(c, Math.round(x), yy); } }
  plane(px);
}
/** Somebody flies over the city and doesn't know it. */
function plane(px) { if (now.sky === 'fog' || now.sky === 'storm' || calm.matches) return; const u = (t * .7 + 300) % 1500, x = px + 1100 - u, y = 30 + u * .012; if (u > 1100) return; if (light()) { box(x, y, 5, 1, G[1]); box(x + 4, y - 1, 1, 1, G[1]); box(x + 1, y + 1, 2, 1, G[1]); for (let i = 8; i < 60; i += 2) box(x + i, y, 1, 1, G[4]); } else { box(x, y, 1, 1, G[3]); if (t % 14 < 2) box(x + 2, y, 2, 1, RED); if ((t + 5) % 14 < 1) box(x + 5, y, 1, 1, G[4]); } }
/** What the wind carries: leaves from the bare trees, a sheet of newspaper. */
let leaves = [], sheet = null;
const TREES = [712, 478, 1228, 1308, 1528, 1663, 1883, 1960, 1988];
function wind() {
  if (calm.matches) return; const hard = now.sky === 'storm' ? 3 : 1;
  if (t % (hard > 1 ? 4 : 11) === 0 && leaves.length < 16) { const near = TREES.filter((x) => x > cam.x - 60 && x < cam.x + cam.w + 60); if (near.length) leaves.push({ x: near[rnd(near.length) | 0] + rnd(16) - 8, y: 236 + rnd(24), v: .5 + rnd(.7), a: rnd(9), c: rnd() < .3 ? BROWN : G[2 + (rnd(2) | 0)] }); }
  leaves = leaves.filter((l) => l.a < 200); for (const l of leaves) { l.a += 1; if (l.y < 275 + (l.v * 12 | 0)) { l.y += .55; l.x += Math.sin(l.a / 5) * 1.2 + .3 * hard; } else if ((l.a / 30 | 0) % 3 === 0 || hard > 1) l.x += 1.1 * hard; box(l.x, l.y, l.a % 8 < 4 ? 2 : 1, l.a % 8 < 4 ? 1 : 2, l.c); }
  if (!sheet && t % 90 === 0 && rnd() < .35 && now.rain < .5) sheet = { x: cam.x - 10, a: 0 }; if (sheet) { const s = sheet; s.a++; const gust = Math.max(0, Math.sin(s.a / 17)); s.x += gust * 3.2 * hard; const y = 277 - Math.abs(Math.sin(s.a / 9)) * 11 * gust, w = 3 + (Math.abs(Math.sin(s.a / 6 * (gust > .1 ? 1 : 0))) * 4 | 0); box(s.x - 1, y - 1, w + 2, 6, G[0]); box(s.x, y, w, 4, G[4]); box(s.x + 1, y + 1, w - 2, 1, G[2]); if (s.x > cam.x + cam.w + 20 || s.a > 900) sheet = null; }
}
/** Rain runs off the roofs and awnings, gathers in a gutter, and goes on dripping for a while after it stops. */
const DRIPS = [[402, 212], [421, 212], [449, 212], [480, 212], [719, 247], [752, 247], [788, 247], [809, 172], [899, 174], [1017, 174], [1027, 187], [1106, 194], [1166, 200], [1201, 239], [1232, 235], [1236, 227], [1304, 227], [1660, 212], [1766, 212], [1452, 197], [1530, 121], [312, 217], [240, 176]];
function drips() { if (now.rain < .1 || calm.matches) return; DRIPS.forEach(([x, y], i) => { if (x < cam.x || x > cam.x + cam.w) return; const n = now.rain > .5 ? 2 : 1; for (let k = 0; k < n; k++) { const a = (t + i * 13 + k * 9) % 19, q = y + a * a * .55; if (q < 272) box(x, q, 1, 2, G[3]); else if (a < 16) { box(x - 1, 272, 1, 1, G[3]); box(x + 1, 271, 1, 1, G[3]); } } }); }
/** Rings where drops fall into puddles. */
const PUDDLES = [[60, 284, 22], [330, 281, 26], [560, 285, 30], [690, 280, 18], [905, 284, 24], [1052, 281, 20], [1226, 285, 28], [1390, 281, 22], [1586, 284, 26], [1816, 282, 24]];
function puddles() { if (now.rain < .1) return; for (const [x, y, w] of PUDDLES) { if (x + w < cam.x || x > cam.x + cam.w) continue; box(x + 2, y, w - 4, 1, G[2]); box(x, y + 1, w, 2, G[1]); box(x + 3, y + 3, w - 7, 1, G[1]); if (!calm.matches) for (let i = 0; i < 3; i++) { const a = (t + i * 5 + x) % 15, q = x + 4 + ((((t + i * 5 + x) / 15 | 0) * 37 + i * 11) % (w - 8)); if (a < 7) { box(q - a / 2, y + 1, 1 + a, 1, a < 3 ? G[4] : G[3]); } } } }
/** A frosty night: the stars and a moon that stays where it is. */
function heaven(px) { for (let i = 0; i < 90; i++) { const x = px + (i * 331) % 1900, y = (i * 47) % 30; if ((t + i * 17) % 71 > 3) box(x, y, 1, 1, G[i % 5 ? 2 : 4]); } for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = x * x + y * y; if (d < 34) box(px + 560 + x, 15 + y, 1, 1, G[(x - 2) ** 2 + (y + 1) ** 2 < 3 ? 3 : 4]); else if (d < 66 && (x + y) % 2) box(px + 560 + x, 15 + y, 1, 1, G[1]); } }
/** The fourteen lamps of Third Street. One goes out every night, from both ends towards the one under your window. now.lit says how many still burn. */
const LAMPS = [116, 218, 340, 470, 620, 716, 892, 1008, 1200, 1312, 1434, 1530, 1664, 1768], OUT = [0, 13, 1, 12, 2, 11, 3, 10, 4, 9, 5, 8, 6, 7];
/** Whether lamp i burns right now. */
const burns = (i) => !now.day && 14 - OUT.indexOf(i) <= (now.lit ?? 14);
const glows = (x, y) => !now.day && LAMPS.some((l, i) => Math.abs(x - l) < 3 + (y - 216) * .34 && y > 216 && burns(i));
function lamps() {
  LAMPS.forEach((x, i) => {
    if (x < cam.x - 40 || x > cam.x + cam.w + 40) return; const on2 = burns(i); box(x, 220, 1, 53, G[2]); box(x + 1, 220, 1, 53, G[1]); box(x - 1, 262, 4, 11, G[2]); box(x - 2, 273, 6, 1, G[0]); box(x - 2, 219, 6, 1, G[2]); box(x - 3, 210, 8, 1, G[2]); box(x - 1, 207, 4, 3, G[2]); box(x - 2, 211, 6, 8, on2 ? G[4] : G[0]); box(x - 3, 211, 1, 8, G[2]); box(x + 4, 211, 1, 8, G[2]);
    if (!on2) return; g.fillStyle = G[4]; for (const [k, al] of [[1, .09], [.6, .10], [.3, .12]]) { g.globalAlpha = al; for (let y = 200; y < 292; y++) { const w = Math.round(k * (y < 219 ? Math.sqrt(Math.max(0, 260 - (y - 215) ** 2)) : 4 + (y - 219) * .42)); if (w > 0) g.fillRect(x + 1 - w, y, w * 2 + 1, 1); } } g.globalAlpha = 1; box(x - 2, 211, 6, 8, G[4]);
  });
}
/** Where no lamp burns, the front of the street sinks into the dark. */
function gloom() {
  g.save(); g.beginPath(); LAMPS.forEach((x, i) => { if (!burns(i)) { const a = i ? (LAMPS[i - 1] + x) >> 1 : 0, b = i < 13 ? (LAMPS[i + 1] + x) >> 1 : SW; g.rect(a, (now.lit ?? 14) < 3 ? 96 : 176, b - a, 124 + 96); } }); g.clip(); g.beginPath(); g.rect(0, 0, SW, SH); for (const [x0, y0, x1, y1] of ROOMS) g.rect(x0, y0, x1 - x0, y1 - y0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#7a7a7a'; g.fill('evenodd'); g.restore();
}
function street() {
  const [far, near, front, wreck] = pic, W = SW, px = Math.round(cam.x * .8);
  sky(px); g.drawImage(far, px, 0);
  if (now.sky === 'storm') { if (!calm.matches && flash <= 0 && rnd() < 1 / (FPS * 20)) { flash = 7; on.event('thunder'); } if (flash > 0) flash--; if ([6, 5, 2].includes(flash)) for (let y = cam.y; y < 160; y += 2) for (let x = cam.x + (y % 4 ? 1 : 0); x < cam.x + cam.w; x += 3) box(x, y, 1, 1, G[3]); }
  // far away: warning lights on the towers, windows going on and off, birds by day
  if (!light() && t % 30 < 15) for (const [x, y] of [[287, 82], [430, 30], [671, 51], [693, 39], [1236, 28]]) box(px + x - 1, y, 2, 2, RED);
  if (!now.day) for (let i = 0; i < 40; i++) { const q = (t + i * 53) / 190 | 0; if ((q * 7 + i * 13) % 5 < 2) box(px + 20 + (i * 397) % 1960, 112 + (i * 71) % 44, 1, 2, G[3]); }
  else if (now.sky !== 'storm') for (let i = 0; i < 6; i++) { const x = cam.x + (t * .8 + i * 9 + (i % 2) * 5) % 900 - 100, y = 44 + i * 3 % 11 + Math.sin(t / 30) * 6, w = (t + i) % 4 < 2; box(x, y, 1, 1, G[0]); box(x - 1, y + (w ? -1 : 0), 1, 1, G[0]); box(x + 1, y + (w ? -1 : 0), 1, 1, G[0]); }
  g.drawImage(near, 0, 0);
  // elevated train
  if (--train < -390) train = Math.round(FPS * (26 + rnd(26))); if (train === 0) { ghost = !now.day && !now.title && rnd() < .3; if (!ghost) on.event('train'); }
  if (train < 0) for (let c = 0; c < 6; c++) { const x = 2010 + train * 6 + c * 46; box(x, 146, 44, 13, G[1]); box(x, 145, 44, 1, G[0]); box(x, 146, 44, 1, G[2]); box(x + 43, 150, 3, 7, G[0]); for (let i = 3; i < 40; i += 6) { box(x + i, 149, 4, 5, ghost ? G[0] : (i + c) % 5 ? G[4] : G[3]); if (!ghost && (i * 7 + c * 5) % 4 === 0) { box(x + i + 1, 150, 2, 2, G[1]); box(x + i, 152, 4, 2, G[1]); } } box(x, 156, 44, 1, c === 0 && !ghost ? RED2 : G[2]); for (const w of [6, 13, 30, 37]) box(x + w + t % 2, 159, 3, 1, G[2]); if (!ghost && c === 2 && t % 23 < 2) for (let i = 0; i < 6; i++) box(x + 20 + rnd(14) - 7, 159 + rnd(7), 1, 1, G[4]); }
  if (now.sky === 'fog') fog(1);
  g.drawImage(front, 0, 0); if (!now.day) gloom(); puddles(); lamps();
  // the clock of the depot goes, the drying line and the flag move
  city(); box(550, 158, 1, 1, G[0]); for (let i = 0; i < 6; i++) box(550 + Math.sin(t / 80) * i, 158 - Math.cos(t / 80) * i, 1, 1, RED);
  if (now.boards) { for (let y = 226; y < 269; y++) for (let x = 820 + (y % 2); x < 879; x += 2) box(x, y, 1, 1, G[0]); for (const [y, d] of [[232, 1], [244, -1], [256, 1]]) for (let x = 816; x < 882; x++) box(x, y + d * ((x - 849) / 16 | 0), 1, 4, x % 13 ? G[2] : G[3]); }
  if (now.broken) for (const [x, y, w] of [[830, 238, 9], [846, 233, 7], [858, 246, 10]]) { box(x, y, w, 1, G[4]); box(x + 2, y - 4, 1, 9, G[4]); box(x + 5, y - 2, 1, 6, G[3]); }
  // life in the windows
  shift(() => {
    if (now.cafe === 'lit') { if (now.title) { const x = 193 + Math.round((Math.sin(t / 26) + 1) * 6); man(x, 207, { coat: G[2], hair: G[0], f: Math.cos(t / 26) > 0 ? 1 : -1 }); g.drawImage(front, 908, 250, 31, 18, 188, 190, 31, 18); } man(238, 207, { coat: G[2], hair: G[1], f: -1, sit: 2 }); }
    man(198, 159, { coat: G[1], hair: G[0], f: 1, sit: 2, arm: now.title && calling() ? 2 : 0 }); box(215, 145, 2, 3, RED); box(214, 148, 4, 1, RED2); box(215, 143 + (t >> 1) % 2, 2, 2 - (t >> 1) % 2, G[4]);
    if (now.theo !== 'dark') { box(143, 142, 8, 7, [G[2], G[3], G[2], G[4], G[3]][(t >> 1) * 7 % 5]); box(144 + (t >> 2) % 5, 144, 2, 3, G[1]); }
    man(341, 207, { coat: G[1], hair: G[0], f: -1, band: RED }); man(328 + Math.round(Math.sin(t / 50) * 4), 207, { coat: G[1], hair: G[2], f: 1, band: RED });
    if (t % 97 < 4 || t % 61 === 0) box(394, 172, 25, 21, G[0]);   // the bar's neon gives out now and then
  });
  if (now.title) for (const who of ['milo', 'dario', 'abel']) { const [x, y, r] = HOME[who]; man(x + Math.round(Math.sin(t / 34 + x) * r), y, { ...LOOK[who], f: Math.cos(t / 34 + x) > 0 ? 1 : -1, walk: r > 0, sit: r ? 0 : 2 }); }
  else neighbours();
  man(1400 + Math.round(Math.sin(t / 60) * 9), 273, { coat: G[1], hair: G[0], f: Math.cos(t / 60) > 0 ? 1 : -1, band: RED, walk: true }); man(1230, 273, { coat: G[2], hair: G[4], f: 1, arm: t % 90 < 14 ? 5 : 0 }); if (now.watch) third(now.watch, 274, 1); for (const k of now.casts || []) CAST[k]();
  // the wet road moves
  if (!calm.matches) for (let y = 274; y < 299; y += 1) { const s = Math.round(Math.sin(t / 5 + y * .9) * (.6 + (y - ROAD) / 22)); if (s) g.drawImage(buf, 0, y - cam.y, cam.w, 1, cam.x + s, y, cam.w, 1); }
  drips(); walkers(); wind(); if (!now.title && !now.look) roll(); if (now.cars) g.drawImage(wreck, 812, 272);
  shift(() => {
    if (now.guards) { for (const x of [150, 160]) man(x, 212, { coat: G[1], hair: G[0], f: -1, band: RED, arm: x === 150 && (t >> 4) % 5 === 0 ? 4 : 0 }); van(14, 238, 1, RED, tower); }
    if (now.title) { argument(); if (calling()) ring(); }
  });
  if (t % 5 === 0) puffs.push({ x: [921, 1032, 584, 1300, 207, 1760][t / 5 % 6 | 0] + rnd(3), y: [144, 294, 130, 292, 166, 293][t / 5 % 6 | 0], a: 0, life: 40, c: G[2] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  if (now.sky === 'fog') fog(2);
  if (!calm.matches && !now.title && now.sky === 'fog' && rnd() < 1 / (FPS * 30)) on.event('horn');
  if (now.rain > .05) fall(cam.w * .8, cam.x, cam.y, cam.w + 20, SH - cam.y, outside, ROAD);
}
/* ---- across the desk ---- */
const PHONE = [279];
const SWAY = [0, 1, 2, 3, 2, 1], PANES = { third: [[343, 21, 21, 50], [366, 21, 21, 50]], studio: [[267, 19, 32, 56], [302, 19, 33, 56]], ballroom: [[25, 27, 12, 60], [92, 27, 12, 60], [160, 52, 12, 36], [228, 52, 12, 36], [296, 27, 12, 38], [364, 27, 12, 38]], cell: [[132, 12, 42, 20]], yard: [[60, 0, 236, 101]], lot: [[14, 12, 119, 78], [138, 12, 118, 78]], office: [[44, 34, 39, 18], [85, 34, 39, 18], [44, 54, 39, 46], [85, 54, 39, 46]], cafe: [[17, 14, 52, 70], [72, 14, 51, 70]], kitchen: [[149, 19, 21, 59], [172, 19, 22, 59]], flat: [[245, 21, 25, 46], [272, 21, 25, 46]], hall: [[48, 38, 18, 53], [68, 38, 17, 53], [214, 38, 18, 53], [234, 38, 17, 53], [312, 38, 18, 53], [332, 38, 17, 53]] };
/** Every place has something of its own that never stops. */
const HUM = {
  lot: () => { for (let i = 0; i < 26; i++) box(345 + rnd(45), 25 + rnd(30), 2, 1, G[1 + (rnd(3) | 0)]); box(345, 25 + (t * 2) % 31, 46, 1, G[4]); if (t % 67 < 4) for (let y = 21; y < 40; y++) for (let x = 160 + (y % 2); x < 196; x += 2) box(x, y, 1, 1, G[0]); if ((t >> 3) % 2) { box(30, 80, 2, 2, RED); box(59, 80, 2, 2, RED); } },
  closed: () => { const p = (t * 3) % 520; if (p < 130) for (let y = 15; y < 92; y += 6) for (let x = Math.max(12, p - 34); x < Math.min(114, p); x++) if ((x + y) % 3) box(x, y, 1, 1, G[4]); const s = Math.sin(t / 19) * 2; for (let i = 0; i < 9; i++) box(296 + s * i / 9, 58 + i, 1, 1, G[0]); if (t % 71 < 4) box(346, 48, 8, 5, G[1]); },
  office: () => { if (t % 83 < 3) box(56, 46, 15, 17, RED2); const a = t / FPS / 60 * Math.PI * 2, h = (c, n, l) => { for (let i = 0; i < l; i++) box(236 + Math.sin(c) * i, 24 - Math.cos(c) * i, 1, 1, n); }; if (now.still) { h(1.13, G[0], 5); h(1.05, G[0], 8); } else { h(4.9, G[0], 5); h(.6, G[0], 6); h(Math.floor(a * 9.55) / 9.55, RED, 6); } },
  cafe: () => { for (let i = 0; i < 12; i++) { const p = (t + i * 5) % 34; if ((i + p) % 3) box(362 + Math.sin(p / 5 + i) * 3 + i % 4, 70 - p, 1, 1, p < 18 ? G[3] : G[2]); } if (t % 40 < 20) box(380, 76, 4, 2, RED2); },
  kitchen: () => { const p = t % 26; if (p < 9) box(107, 84 + p * p / 6, 1, 2, G[4]); else if (p < 12) { box(105, 97, 1, 1, G[4]); box(110, 97, 1, 1, G[4]); } },
  bar: () => { if (t % 97 < 4 || t % 61 === 0) box(14, 6, 36, 15, G[1]); for (let i = 0; i < 14; i++) { const p = (t * .4 + i * 19) % 60; box(120 + Math.sin(p / 9 + i) * (8 + p / 3), 78 - p, 1, 1, G[2]); } },
  // the scales of Codex never come to rest
  hall: () => { const a = Math.sin(t / 22) * 4; for (let i = -21; i < 22; i++) box(149 + i, 30 + a * i / 21, 1, 2, G[4]); box(147, 26, 6, 4, G[4]); for (const s of [-1, 1]) { const x = 149 + s * 20, y = 31 + Math.round(a * s); for (let i = 0; i < 18; i++) { box(x - i * .42, y + i, 1, 1, G[3]); box(x + i * .42, y + i, 1, 1, G[3]); } box(x - 9, y + 18, 19, 1, G[4]); box(x - 7, y + 19, 15, 1, G[3]); box(x - 4, y + 20, 9, 1, G[2]); } },
  studio: () => { if (t % 12 < 6) box(70, 45, 5, 1, G[4]); if (t % 9 < 4 || t % 31 < 12) box(102, 78, 2, 2, RED); const y = 38 + (t * 2) % 40; for (let x = 31; x < 88; x += 2) box(x + y % 2, y, 1, 1, G[2]); if (t % 143 < 3) for (let k = 33; k < 78; k += 2) for (let x = 30; x < 88; x += 2) box(x + (k >> 1) % 2, k, 1, 1, G[0]); },
  ballroom: () => { for (let i = 0; i < 48; i++) if ((i * 7 + (t >> 3)) % 11 === 0) box(i * 8, 14 + 5 * Math.sin(i * 8 / 34 * Math.PI) ** 2, 3, 4, G[1]); for (const [x, y] of [[21, 92], [34, 92], [47, 92], [146, 89], [159, 89], [244, 89], [257, 89], [68, 104], [81, 104], [94, 104]]) if ((t + x) % 5 < 2) box(x + (t + x) % 2, y - 1, 1, 1, G[4]); },
  cabin: () => { for (let i = 0; i < 26; i++) { const x = 122 + (i * 37 + (t >> 2) * (1 + i % 2)) % 278; box(x, 86 + (i * 5) % 12, 4, 1, G[i % 4 ? 1 : 3]); } for (let i = 0; i < 9; i++) if ((t + i * 13) % 40 < 4) box(136 + i * 31, 4 + (i * 17) % 40, 1, 1, G[0]); if ((t >> 3) % 9 === 0) for (let y = 55; y < 80; y += 2) for (let x = 45 + (y >> 1) % 2; x < 74; x += 2) box(x, y, 1, 1, G[3]); },
  // the tube never quite catches, and now and then somebody walks along the corridor and doesn't look in
  cell: () => { if (t % 89 < 5 && t % 2 || t % 89 === 9) box(184, 6, 60, 4, G[2]); const p = (t % 330) - 200; if (p > 0 && p < 46) for (let y = 34; y < 128; y++) for (let x = Math.max(263, 300 - p); x < Math.min(289, 318 - p); x++) if (y > 50 || Math.abs(x - (309 - p)) < 6) box(x, y, 1, 1, G[1]); },
  yard: () => { const w = Math.sin(t / 5) * 2 + Math.sin(t / 13) * 3; for (let y = 0; y < 21; y++) { const s = Math.round(w * y / 20); box(231 + s, 46 + y, 16, 1, G[4]); box(247 + s, 46 + y, 4, 1, y % 2 ? G[1] : G[2]); } for (let i = 0; i < 15; i++) { const p = (t * (2 + i % 3) + i * 41) % 250; box(120 + p, 30 + (i * 13) % 60 + Math.sin(p / 9 + i) * 7 + p * .12, 2, 1, i % 6 ? G[4] : RED); } },
  vault: () => { if (t % 157 < 3) for (let y = 0; y < 112; y += 2) for (let x = 128 + (y >> 1) % 2; x < 252; x += 2) box(x, y, 1, 1, G[0]); const p = t % 260; if (p < 60) { const y = 82 + p * .55; box(76 + Math.sin(p / 6) * 9, y, 7, 1 + (p >> 3) % 2, G[4]); } },
  flat: () => { if (t % 71 < 3 || t % 71 === 6) for (let y = 12; y < 110; y += 2) for (let x = 126 + (y % 4 ? 1 : 0); x < 152; x += 2) box(x, y, 1, 1, G[0]); },
};
/* ---- the sets: pictures that only the films use ---- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;
let blink = 0;
/** What stands around for the evenings (toys.js). */
const STANDING = {
  telescope: () => { for (let i = 0; i < 44; i++) { box(70 - i * .3, 90 + i, 3, 1, G[0]); box(71 - i * .3, 90 + i, 1, 1, G[3]); box(73 + i * .3, 90 + i, 3, 1, G[0]); box(74 + i * .3, 90 + i, 1, 1, G[2]); } for (let i = 0; i < 40; i++) { const y = 92 - i * .55, h = i < 8 ? 5 : i > 32 ? 11 : 8; box(54 + i, y - h / 2 - 1, 1, h + 2, G[0]); box(54 + i, y - h / 2, 1, h, i === 8 || i === 32 ? G[4] : G[2]); box(54 + i, y - h / 2, 1, 2, G[3]); } },
  chess: () => { box(130, 141, 42, 14, G[0]); for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) box(131 + i * 5, 142 + j * 3, 5, 3, (i + j) % 2 ? G[1] : G[3]); for (const [x, y, h, c] of [[133, 142, 6, RED], [148, 142, 8, RED], [163, 143, 5, RED], [138, 150, 5, G[4]], [153, 151, 8, G[4]], [158, 150, 5, G[4]], [167, 152, 6, G[4]]]) { box(x - 1, y - h - 1, 5, h + 2, G[0]); box(x, y - h, 3, h, c); box(x + 1, y - h - 1, 1, 1, c); } },
  tape: () => { box(191, 140, 42, 18, G[0]); box(192, 141, 40, 16, G[2]); box(192, 141, 40, 1, G[4]); box(195, 144, 20, 8, G[0]); for (const x of [199, 208]) { box(x, 146, 4, 4, G[4]); box(x + 1, 147, 2, 2, G[0]); } box(218, 144, 11, 5, G[4]); for (let i = 0; i < 4; i++) box(195 + i * 6, 153, 5, 3, G[3]); box(222, 153, 7, 3, RED); },
};
function room() {
  const [back, front, stub, fire, sheet] = pic, place = now.place || 'office', panes = PANES[place];
  if (cam.y < 0) for (let y = -8; y > cam.y - 8; y -= 8) g.drawImage(back, 0, 0, 400, 8, 0, y, 400, 8);
  g.drawImage(back, 0, 0);
  if (cam.x < 0) g.drawImage(back, 0, 0, 40, 180, -40, 0, 40, 180);
  if (now.office) walls(); if (place === 'office') doorway();
  // windows: lightning and whatever falls on the other side of the glass
  if (panes) {
    if (!calm.matches && now.rain > .5 && place !== 'cell' && now.sky !== 'fog' && flash <= 0 && rnd() < 1 / (FPS * (now.sky === 'storm' ? 16 : 55))) { flash = 7; on.event('thunder'); } if (flash > 0) flash--;
    if ([6, 5, 2].includes(flash)) for (const [a, b, w, h] of panes) for (let y = b; y < b + h; y++) for (let x = a + (y % 2); x < a + w; x += 2) box(x, y, 1, 1, G[4]);
    const L = Math.min(...panes.map((p) => p[0])), T = Math.min(...panes.map((p) => p[1])), W = Math.max(...panes.map((p) => p[0] + p[2])) - L, H = Math.max(...panes.map((p) => p[1] + p[3])) - T;
    fall(W * .55, L, T, W, H, (x, y) => !(x > 84 && y > 53 && has(now, 'threat')) && panes.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h - 2));
  }
  HUM[place]?.();
  // the person: comes in from the door, breathes, looks around, blinks, speaks
  if (blink > 0) blink--; else if (rnd() < 1 / (FPS * 3.4)) blink = 2;
  const IN = 13, e = calm.matches ? 1 : Math.min(1, since / IN), x = 116 + Math.round((1 - e) * (1 - e) * 190), y = e < 1 ? [0, 1, 2, 1][since % 4] : (t / 18 | 0) % 2;
  const col = calm.matches ? 1 : SWAY[(t / 7 | 0) % 6], row = blink ? 3 : now.talk && e === 1 ? [1, 2, 1, 0, 2, 1, 0][(t * 5 + (t >> 2)) % 7] : 0;
  if (sheet) { veil(.62 + .38 * (1 - e)); g.drawImage(sheet, col * 140, row * 132, 140, 132, x, y, 140, 132); }
  g.drawImage(front, 0, 0); if (cam.x < 0) g.drawImage(front, 0, 130, 40, 50, -40, 130, 40, 50);
  const end = cam.y + cam.h; for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 400, 24, 0, y0, 400, 24);
  if (cam.x < 0) for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 40, 24, -40, y0, 40, 24);
  if (now.office) presents(); if (now.props) putDown();
  // once in a while the light in the room sinks for a moment, the candle doesn't
  if (dull > 0) { dull--; if (dull > 9 || dull < 3 || dull === 6) dusk(); } else if (!calm.matches && !now.dim && rnd() < 1 / (FPS * 100)) { dull = 13; on.event('sag'); }
  candle(stub, fire, now.look ? 306 : 208, 116, 44, 42);
  if (now.toys) for (const k of now.toys) STANDING[k]?.();
  if (now.dim) dusk(); if (now.ringing) { const q = (t >> 1) % 14; if (q === 0 && t % 2 === 0) on.event('ring'); if (q < 8) for (const [x, y] of q % 2 ? [[PHONE[0] - 14, 122], [PHONE[0] + 12, 122], [PHONE[0] - 1, 114]] : [[PHONE[0] - 18, 126], [PHONE[0] + 16, 126], [PHONE[0] - 10, 116], [PHONE[0] + 8, 116]]) box(x, y, 3, 2, RED); }
  // dust in the lamplight, steam from the mug, a bulb that is not quite well
  for (let i = 0; i < 9; i++) { const p = (t * .22 + i * 37) % 46, q = now.dim ? 138 - p : 92 + p; box(108 + Math.sin(i * 9 + t / 31) * (6 + p * .5), q, 1, 1, G[i % 3 ? 2 : 3]); }
  if (t % 9 === 0 && !['bar', 'hall', 'ballroom', 'yard'].includes(place) && !now.dim) puffs.push({ x: 143 + rnd(3) + ({ flat: 140, closed: 140, cell: -46, cabin: -32 }[place] || 0), y: 131, a: 0, life: 22, c: G[2] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  if (place === 'office' && (t % 211 < 2 || t % 211 === 5)) box(97, 89, 22, 2, G[2]);
}

/** Earlier verdicts in the office: cuttings on the wall, sold shelves, a taped window, and what people have left on the desk. */
const PINS = [[133, 46], [155, 50], [210, 43], [229, 49], [135, 77], [157, 81], [212, 74], [187, 80], [232, 79], [167, 12], [207, 11], [146, 62], [222, 60], [174, 84]], GIFTS = ['box', 'brick', 'coffee', 'thread', 'plate', 'apples', 'jam'];
const STAND = { apples: [344, 142], box: [318, 137], plate: [27, 145], coffee: [70, 138], threat: [188, 143], thread: [104, 157], jam: [174, 157] };
/** Your own door doesn't close all the way. There is a light on the stairs, and sometimes something stands in it for a while. */
let shade = 0, dull = 0;
function doorway() { box(18, 15, 2, 116, G[now.dim ? 2 : 3]); if (shade > 0) { shade--; box(18, 15, 2, 116, G[0]); } else if (!calm.matches && rnd() < 1 / (FPS * (now.dim ? 9 : 80))) { shade = 30; if (!now.dim) on.event('creak'); } if (now.sticker) { box(21, 60, 8, 9, G[4]); box(22, 61, 6, 7, RED); box(23, 61, 1, 2, G[4]); box(26, 61, 1, 2, G[4]); box(24, 65, 2, 3, G[4]); } }
function walls() { if (has(now, 'poor')) g.drawImage(art['office-poor'], 250, 4); if (has(now, 'threat')) g.drawImage(art['office-broken'], 39, 7); for (let i = 0; i < Math.min(14, now.office.clips); i++) g.drawImage(art.clips, i * 20, 0, 20, 26, ...PINS[i], 20, 26); }
function presents() { for (const k in STAND) if (has(now, k)) { const i = GIFTS.indexOf(k === 'threat' ? 'brick' : k), [x, y] = STAND[k]; g.drawImage(art.gifts, i * 56, 0, 56, 50, x - 28, y - 39, 56, 50); if (k === 'coffee') for (let j = 0; j < 7; j++) box(x - 14 + Math.sin(j / 2 + t / 6) * 2, y - 24 - j * 2 - (t >> 1) % 2, 1, 1, j > 4 ? G[2] : G[3]); } }
/** A thing is held up, then it lands on the table and stays there. */
const PROPS = ['tea', 'bill', 'keys', 'doorlet', 'rule', 'remote', 'money', 'tome', 'lock', 'envelope', 'floppy', 'leg', 'rope', 'shell', 'pad', 'branch', 'jam', 'sticker', 'folder'], SEAT = [[186, 148], [116, 156]];
function putDown() { now.props.forEach(([k, seat], i) => { const [x, y] = SEAT[seat], e = now.props.fresh && i === now.props.length - 1 && !calm.matches ? Math.min(1, Math.max(0, (t - laid - (since < 16 ? 14 : 4)) / 7)) : 1, a = now.props.fresh && !calm.matches && i === now.props.length - 1 && since < 13; if (!a) g.drawImage(art.props, PROPS.indexOf(k) * 56, 0, 56, 40, x - 28 + Math.round((1 - e) * 8 * (seat ? 5 : 1)), y - 30 - Math.round((1 - e * e) * 26), 56, 40); }); }

/** Flat dark over what has been drawn so far: k of its light is left. No dots, they looked like fog. */
function veil(k) { g.globalCompositeOperation = 'multiply'; const v = Math.round(255 * k); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(cam.x, cam.y, cam.w, cam.h); g.globalCompositeOperation = 'source-over'; }
/** A dark room: every other pixel out. */
function dusk() { veil(.42); }
// The candle burns down with the questions. When they run out, so does the wick.
const WICK = { 42: [31, 25, 18, 8], 40: [23, 20, 16, 11] };
let low = 0;
/** For a breath the flame shrinks and the rain stops: two sentences didn't fit together. */
export const breath = () => { if (!calm.matches) low = 20; };
function candle(stub, fire, x, y, w, h) {
  if (low > 0) low--;
  const n = now.wax ?? 3, wy = y + WICK[h][n], wx = x + 16; g.drawImage(stub, n * w, 0, w, h, x, y, w, h);
  if (n || since < 0) { const f = calm.matches ? 0 : [0, 1, 0, 2, 3, 2, 0, 3][(t >> 1) % 8], fw = fire.width / 4; if (!calm.matches) for (let i = 0; i < 26; i++) { const a = i * 2.4 + (t >> 2), r = 9 + (i * 7) % 13; box(wx + Math.cos(a) * r, wy - 5 + Math.sin(a) * r * .8, 1, 1, i % 4 ? G[2] : RED); } const cutoff = low ? Math.round(fire.height * .5 * Math.sin(low / 20 * Math.PI)) : 0; g.drawImage(fire, f * fw, 0, fw, fire.height - cutoff, wx - (fw >> 1), wy - fire.height + 3 + cutoff, fw, fire.height - cutoff); }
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
