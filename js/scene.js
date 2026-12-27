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

/** next: { kind, sky, rain, label } and for a room { place, who, mood, wax, phone }, for the street { title, day, theo, cafe, gone, boards, cars, focus, tour, sender, ads, marquee, shot, cast }.
 *  shot: { from, to, secs } is one camera move of a cutscene, cast who walks through it, ads extra pictures for the billboards.
 *  office: { things, clips } is what stands in the office because of earlier verdicts, props: [[name, seat]] what people have put on the table, props.fresh if the last one is being put there now.
 *  casts are several of CAST at once, for the last look at the city.
 *  wax is how much of the candle is left (0 to 3), lit how many of the fourteen lamps burn, focus the place in the street the camera goes to. */
export async function show(next) {
  const P = next.place && next.place !== 'office' ? next.place : null;
  const more = next.kind !== 'room' ? [] : [...(next.props?.length ? ['props'] : []), ...(next.office ? ['gifts', 'clips', ...(has(next, 'poor') ? ['office-poor'] : []), ...(has(next, 'threat') ? ['office-broken'] : [])] : [])];
  const files = next.kind === 'room' && P in SET ? [P, 'figure'] : next.kind === 'room' ? [P || 'room-back', P ? `${P}-table` : next.phone ? 'room-call' : 'room-front', 'candle', 'flame', ...(next.who ? [`${next.who}-${next.mood}`] : [])] : next.kind === 'desk' ? [`desk-${next.case}`, 'candle-top', 'flame'] : [...(next.day && next.sky !== 'storm' ? ['city-day', 'rail-day'] : ['city-night', 'rail-night']), `street-${next.theo}-${next.cafe}`, 'cars', 'boards'];
  const want = next, imgs = (await Promise.all([...(last = files), ...more].map(load))).slice(0, files.length); if (last !== files) return;
  const enters = !want.shot && want.kind === 'room' && want.who && (now?.kind !== 'room' || now.who !== want.who), same = now?.kind === want.kind && !!now?.title === !!want.title && now?.place === want.place && now?.shot === want.shot;
  if (enters) { since = 0; on.event('steps'); } if (want.shot && now?.shot !== want.shot) since = calm.matches ? 140 : 0; if (!same) { drops = []; puffs = []; folk = []; traffic = []; pan = null; places(); }
  if (want.kind === 'room' && want.props?.fresh && now?.props?.length !== want.props.length) laid = t;
  now = { ...want, talk: false }; pic = imgs; el.setAttribute('aria-label', now.label); frame(); if (!timer) loop();
}
/** Pictures that will be needed soon. */
export const soon = (names) => { for (const n of names) load(n).catch(() => {}); };
let laid = 0; const has = (o, x) => !!o.office?.things.includes(x);
export const talk = (yes) => { if (now) now.talk = yes; };
/** Where a point of the picture is on the screen, in CSS pixels. */
export const at = (x, y) => { const d = devicePixelRatio || 1; return { x: ((x - cam.x) * cam.k) / d, y: ((y - cam.y) * cam.k) / d }; };

/** One slow camera move, soft at both ends. */
const slow = (q, a, b) => { const u = calm.matches ? 1 : Math.min(1, since / (q.secs * FPS)); return a + (b - a) * u * u * (3 - 2 * u); }, glide = (q) => slow(q, q.from, q.to);
/** The black bars of a cutscene, the same as --bar in the stylesheet. */
const bar = (W, H, d) => Math.max(96 * d, (H - W / 2.39) / 2);
function aim() {
  const r = el.getBoundingClientRect(), d = devicePixelRatio || 1, W = Math.max(1, Math.round(r.width * d)), H = Math.max(1, Math.round(r.height * d)), big = wide();
  if (out.canvas.width !== W || out.canvas.height !== H) { el.width = W; el.height = H; }
  let k, x, y; const low = (n) => Math.max(1, Math.floor(n));
  if (now.kind === 'street') {
    // on the title the road ends right above the button (or the note on a phone), so nothing covers the people
    const sill = now.title && document.querySelector('.note, .go'), floor = sill ? (sill.getBoundingClientRect().top - 12) * d : 0, side = now.title && innerWidth > innerHeight && sill?.matches('.note'), base = side ? H : floor;
    k = Math.max(low(Math.min(W / (big ? 430 : 300), H / 236)), Math.ceil(W / SW)) * (now.shot?.near ? 2 : 1); const w = W / k, h = H / k;
    // the camera drifts on the title, travels to whoever writes and walks through the whole city at the end
    const s = calm.matches ? 0 : t / FPS, to = now.title ? 945 + Math.sin(s / 13) * 70 - w / 2 : now.shot ? glide(now.shot) - w / 2 : now.tour ? (SW - w) * (.5 - .5 * Math.cos(s / 44 + 1.4)) : (now.focus ?? 936) - w * (now.flip ? .72 : now.look || now.mid ? .5 : big ? .27 : .5), goal = w <= SW ? Math.max(0, Math.min(SW - w, to)) : SW / 2 - w / 2;
    if (pan === null || calm.matches || now.shot) pan = goal; else { const m = goal - pan; pan += Math.abs(m) < 1 ? m : Math.sign(m) * Math.min(Math.abs(m), Math.max(1, Math.abs(m) / 7)); }
    x = pan; y = now.shot ? 296 - h + bar(W, H, d) / k + (now.shot.rise ? slow(now.shot, ...now.shot.rise) : 0) : sill ? 298 - base / k : now.look ? 298 - h * .84 : 300 - h;
  } else if (now.kind === 'room') {
    k = big ? Math.max(1, Math.round(H / 176), Math.ceil(W / 400)) * (now.shot?.near ? 2 : 1) : low(Math.min(W / 150, H / 250)); const w = W / k;
    x = big ? Math.max(0, Math.min(400 - w, now.shot?.from ? glide(now.shot) - w / 2 : now.look ? (now.mid ?? 200) - w / 2 : 186 - w * .42)) : 184 - w / 2; y = now.shot?.rise ? slow(now.shot, ...now.shot.rise) : now.shot?.up ?? (big ? 2 : -10);
  } else { k = Math.max(1, Math.ceil(W / 320), low(H / 200)); x = 160 - W / k / 2; y = 0; }
  const was = `${cam.x},${cam.y},${cam.k}`; cam = { k, x: Math.round(x), y: Math.round(y), w: Math.ceil(W / k) + 1, h: Math.ceil(H / k) + 1 };
  if (buf.width !== cam.w || buf.height !== cam.h) { buf.width = cam.w; buf.height = cam.h; }
  return was !== `${cam.x},${cam.y},${cam.k}`;
}
/** A copy that has been through many projectors: grain, a scratch, a hair, light that isn't steady, and the round mark before the last reel ends. */
function print(q) {
  const W = el.width, H = el.height, k = cam.k, dab = (x, y, w, h, c, a) => { out.globalAlpha = a; out.fillStyle = c; out.fillRect(x * k, y * k, w * k, h * k); }; if (q.black) dab(0, 0, W, H, '#000', 1);
  if (!calm.matches) {
    for (let i = cam.w * cam.h / 260; i > 0; i--) dab(rnd(cam.w) | 0, rnd(cam.h) | 0, 1, 1, rnd() < .4 ? G[4] : G[0], .22);
    if (t % 83 < 14) { const x = (Math.floor(t / 83) * 197) % cam.w + (t % 3 === 0); for (let y = 0; y < cam.h; y += 3 + rnd(6) | 0) dab(x, y, 1, 3, G[4], .16); }
    if (rnd() < .05) { const x = rnd(cam.w) | 0, y = rnd(cam.h) | 0; for (let i = 0; i < 5; i++) dab(x + i, y + (i * i >> 2), 1, 1, G[0], .8); }
    if (rnd() < .3) dab(0, 0, W, H, G[0], .07);
    const left = q.secs * FPS - since, b = bar(W, H, devicePixelRatio || 1) / k | 0; if (q.last && !q.black && left > 13 && left < 18) for (const [x, y, w, h] of [[1, 0, 4, 6], [0, 1, 6, 4]]) dab(cam.w - 18 + x, b + 6 + y, w, h, G[4], .9);
    const a = Math.max(q.first || q.card ? 1 - since / 11 : since < 1 ? 1 : 0, q.last || q.card ? 1 - (left - 3) / 11 : 0); if (a > 0) dab(0, 0, W, H, G[0], Math.min(1, a));
  }
  out.globalAlpha = 1;
}
function frame() {
  const moved = aim(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; box(0, 0, cam.w, cam.h, G[0]); g.setTransform(1, 0, 0, 1, -cam.x, -cam.y);
  (now.kind === 'room' && now.place in SET ? set : { street, room, desk }[now.kind])();
  out.imageSmoothingEnabled = false; out.drawImage(buf, 0, 0, cam.w * cam.k, cam.h * cam.k); if (now.shot) print(now.shot); if (moved) on.move();
}
function loop() { timer = setTimeout(() => { if (!document.hidden && !calm.matches && now) { t++; since++; frame(); } else if (now && calm.matches) { since = 140; now.talk = false; } loop(); }, 1000 / FPS); }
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
const drawSmoke = () => { for (const p of puffs) { const s = 1 + p.a / 14 | 0, x = p.x + Math.sin(p.a / 6 + p.life) * 2 + p.a / 9, y = p.y - p.a * .7; for (let i = 0; i < s; i++) for (let j = 0; j < s; j++) if ((i + j + p.a) % 2 === 0) box(x + i * 2, y + j * 2, 1, 1, p.c); } };

/* ---- the street: coordinates of the wide picture; OLD shifts the first houses, which were drawn before the city grew ---- */
const X0 = 720, Y0 = 60, shift = (f) => { g.save(); g.translate(X0, Y0); f(); g.restore(); };
const ROOMS = [[820, 226, 878, 268], [820, 182, 878, 220], [906, 226, 976, 268], [906, 178, 976, 220], [984, 178, 1006, 268], [1034, 232, 1078, 268], [1034, 192, 1078, 226], [494, 196, 544, 268], [554, 196, 604, 268], [650, 174, 692, 214], [122, 226, 208, 268], [226, 233, 270, 268], [296, 230, 318, 266], [348, 226, 376, 266], [1538, 234, 1582, 268], [1616, 224, 1642, 266], [1670, 236, 1758, 268], [1846, 242, 1866, 268], [1892, 152, 1940, 198]];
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
function bus(x, y, f) {
  x = Math.round(x); const m = (a, w) => (f > 0 ? x + a : x + 78 - a - w); box(m(0, 78), y - 28, 78, 25, G[2]); box(m(0, 78), y - 28, 78, 1, G[3]); box(m(0, 78), y - 8, 78, 2, G[1]); for (let i = 0; i < 6; i++) { box(m(4 + i * 11, 9), y - 23, 9, 9, i % 4 === 1 ? G[3] : G[4]); if (i % 2) { box(m(7 + i * 11, 4), y - 19, 4, 5, G[0]); box(m(8 + i * 11, 2), y - 21, 2, 2, G[0]); } }
  box(m(70, 7), y - 23, 7, 14, G[0]); box(m(50, 18), y - 28, 18, 5, G[0]); letters('N 8', m(52, 11), y - 28, G[4]); box(m(77, 1), y - 8, 1, 3, G[4]); box(m(0, 1), y - 9, 1, 3, RED); for (const w of [10, 58]) { box(m(w, 9), y - 7, 9, 7, G[0]); box(m(w + 4, 1), y - 4, 1, 1, G[3]); }
}
/** The Pennywatch patrol. */
function bike(x, y, f) { x = Math.round(x); const w = (t >> 1) % 2; for (const a of [0, 14]) { box(x + a + 1, y - 7, 4, 1, G[3]); box(x + a + 1, y - 1, 4, 1, G[3]); box(x + a, y - 6, 1, 5, G[3]); box(x + a + 5, y - 6, 1, 5, G[3]); } box(x + 3, y - 8, 13, 1, G[3]); box(x + 9, y - 6 + w, 2, 3, G[2]); box(x + 6, y - 18, 7, 9, G[1]); box(x + (f > 0 ? 9 : 5), y - 23, 4, 5, G[4]); box(x + (f > 0 ? 8 : 4), y - 25, 6, 2, G[3]); box(x + (f > 0 ? 12 : 3), y - 15, 5, 1, G[1]); box(x + (f > 0 ? 20 : -2), y - 9, 2, 2, G[4]); box(x + 8, y - 15, 3, 3, G[3]); }
function roll() {
  if (t % 40 === 0 && traffic.length < 2 && rnd() < .5) { const f = rnd() < .5 ? 1 : -1; if (!traffic.some((c) => c.f === f)) traffic.push({ f, x: f > 0 ? cam.x - 50 : cam.x + cam.w + 10, v: 3.5 + rnd(2), c: G[1 + (rnd(3) | 0)], taxi: rnd() < .4, kind: rnd() < .22 ? 'bus' : rnd() < .2 ? 'bike' : '' }); if (traffic.at(-1)?.kind === 'bike') traffic.at(-1).v = 1.4; }
  traffic = traffic.filter((c) => (c.x += c.v * c.f) > cam.x - 80 && c.x < cam.x + cam.w + 80); for (const c of [...traffic].sort((a, b) => a.f - b.f)) ({ bus, bike }[c.kind] || sedan)(c.x, c.f > 0 ? 299 : 290, c.f, c.c, c.taxi);
}
/** Where everybody from the cases lives and what they look like from far away. */
const LOOK = { iris: { coat: G[4], hair: G[0], band: RED }, theo: { coat: G[3], hair: G[0], band: BROWN }, milo: { coat: G[2], hair: G[3] }, dario: { coat: G[1], hair: G[0], skin: G[3], band: G[4] }, rufus: { coat: G[2], hair: G[4], band: G[4] }, abel: { coat: G[1], hair: G[0], hat: true, skin: G[3] }, magnus: { coat: G[0], hair: G[2], band: RED }, nora: { coat: G[1], hair: G[0], skin: G[3], band: BROWN }, vera: { coat: G[1], hair: G[3] }, otis: { coat: G[2], hair: G[3], skin: G[3] } };
/** The third: a long grey coat and a flat cap. His face is never drawn. */
function third(x, y, f = 1, o = {}) {
  x = Math.round(x); y = Math.round(y); const s = o.walk ? [0, 1, 2, 1][(t >> 1) % 4] : 1, b = y - 3 + (o.sit || 0); box(x + 1, y - 4, 2, s === 0 ? 3 : 4, G[1]); box(x + 5, y - 4, 2, s === 2 ? 3 : 4, G[1]); box(x - 1, y, 10, 1, G[0]);
  box(x + 1, b - 13, 6, 13 - (o.sit || 0), G[3]); box(x, b - 12, 8, 7, G[3]); box(x + (f > 0 ? 6 : 0), b - 12, 2, 11 - (o.sit || 0), G[2]); box(x + 1, b - 1 - (o.sit || 0), 6, 1, G[2]);
  box(x + 2, b - 17, 4, 4, G[1]); box(x + 1, b - 19, 6, 2, G[2]); box(x + (f > 0 ? 5 : 0), b - 18, 3, 1, G[2]); if (o.up) { box(x + 1, b - 22, 2, 10, G[3]); box(x + 5, b - 22, 2, 10, G[3]); }
  spot2 = [x + 4, y - 12];
}
let spot2 = null;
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
/** People with somewhere to go. Most of them have an umbrella. */
let folk = [];
function walkers() {
  if (t % 20 === 0 && folk.length < 10 && rnd() < .85) { const f = rnd() < .5 ? 1 : -1; folk.push({ x: f > 0 ? cam.x - 14 : cam.x + cam.w + 4, f, v: .55 + rnd(.6), coat: G[1 + (rnd(3) | 0)], up: rnd() < .72 && now.rain > .3, dog: rnd() < .16 }); }
  folk = folk.filter((p) => (p.x += p.v * p.f) > cam.x - 20 && p.x < cam.x + cam.w + 10);
  for (const p of folk) { man(p.x, 274, { coat: p.coat, hair: G[1], f: p.f, walk: true }); if (p.up) umbrella(p.x | 0, 252); if (p.dog) { const x = (p.x + (p.f > 0 ? 15 : -13)) | 0, w = (t >> 1) % 2; box(x, 269, 7, 3, G[0]); box(x + (p.f > 0 ? 6 : -2), 267, 3, 3, G[0]); box(x + w, 272, 1, 2, G[0]); box(x + 5 - w, 272, 1, 2, G[0]); box(x + (p.f > 0 ? -1 : 7), 267 + w, 1, 2, G[0]); } }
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
  silas: () => { const x = 986 - Math.min(since, 400) * .42, f = -1; man(x, 273, { coat: G[1], hair: G[4], f, walk: true }); box(x - 5, 266, 7, 6, G[3]); box(x - 5, 268, 7, 1, G[0]); box(x - 3, 265, 3, 1, G[0]); },
  vans: () => { for (const d of [0, 74]) van(1470 - since * 2.3 + d, 289, -1, RED, tower); },
  torches: () => { for (const [x, d] of [[868, 0], [880, 5]]) { man(x, 273, { coat: G[0], hair: G[0], f: -1, band: RED, arm: 4 }); const a = Math.sin(t / 9 + d) * 10; for (let i = 0; i < 46; i++) for (let j = -i / 5 | 0; j < i / 5; j++) if ((i + j + t) % 2) box(x - 8 - i, 261 + j + a * i / 46 - i * .5, 1, 1, i < 20 ? G[4] : G[3]); } },
  queue: () => { for (let i = 0; i < 12; i++) { const x = 978 - i * 13; man(x, 273, { coat: G[1 + (i * 7) % 4], hair: G[(i * 3) % 3], f: 1, arm: 0, hat: i % 5 === 2 }); if (now.rain > .3 && i % 3) umbrella(x, 252); } },
  boxes: () => { van(1010, 290, -1, RED, tower); const u = (t / 60) % 2, x = u < 1 ? 1006 - u * 24 : 982 + (u - 1) * 24; man(x, 273, { coat: G[1], hair: G[0], f: u < 1 ? -1 : 1, walk: true, band: RED }); if (u < 1) { box(x - 7, 259, 9, 7, G[3]); box(x - 4, 261, 3, 3, RED); } for (let i = 0; i < 5; i++) { box(966 - (i % 3) * 10, 266 - (i / 3 | 0) * 8, 9, 7, G[3]); box(969 - (i % 3) * 10, 268 - (i / 3 | 0) * 8, 3, 3, RED); } },
  suitcase: () => { man(972, 274, { coat: G[2], hair: G[1], f: -1, sit: 3 }); box(960, 267, 9, 7, G[3]); box(960, 269, 9, 1, G[0]); box(963, 266, 3, 1, G[0]); if (now.rain > .3) umbrella(972, 255); },
  nobody: () => { const w = (t >> 3) % 2; box(978, 269, 6, 4, G[0]); box(983, 266, 4, 4, G[0]); box(983, 265, 1, 1, G[0]); box(986, 265, 1, 1, G[0]); box(977, 266 + w, 1, 4, G[0]); box(985, 267, 1, 1, G[4]); },
  halves: () => { for (let i = 0; i < 4; i++) { man(948 - i * 12, 273, { coat: G[4 - i % 2], hair: G[i % 3], f: 1, arm: i === (t >> 4) % 4 ? 5 : 0 }); man(1012 + i * 12, 273, { coat: G[i % 2], hair: G[1 + i % 2], f: 1 }); } },
  // before Christmas everybody carries something
  crates: () => { for (let i = 0; i < 7; i++) { const x = 520 + i * 31 + since * (.5 + (i % 3) * .08), c = G[1 + (i * 5) % 3]; man(x, 273, { coat: c, hair: G[(i * 2) % 3], f: 1, walk: true, hat: i % 3 === 1 }); if (i % 3 === 0) { box(x + 6, 258, 11, 9, G[3]); box(x + 6, 262, 11, 1, G[0]); } else if (i % 3 === 1) { box(x + 7, 260, 8, 7, G[4]); box(x + 10, 260, 2, 7, i === 4 ? RED : G[2]); } else { box(x - 6, 249, 22, 3, G[3]); box(x - 4, 252, 1, 5, G[3]); box(x + 13, 252, 1, 5, G[3]); } if (now.rain > .3 && i % 3 === 1) umbrella(x, 252); } },
  // Abel with a rope and nobody at the end of it
  leash: () => { const x = 236 - Math.min(since, 260) * .62; man(x, 273, { ...LOOK.abel, f: -1, walk: since < 260 }); for (let i = 0; i < 22; i++) box(x + 7 + i, 262 + Math.min(11, i * .8 + (i > 12 ? 1 : 0)) + (since < 260 && i > 14 ? (t + i) % 2 : 0), 1, 1, G[4]); },
  stickers: () => { const x = 1074 + Math.min(since, 230), doors = [1088, 1140, 1190, 1262, 1290], near = doors.some((d) => Math.abs(d - x) < 5); man(x, 273, { coat: G[1], hair: G[0], f: 1, band: RED, walk: since < 230 && !near, arm: near ? 5 : 0 }); box(x - 2, 262, 4, 4, G[4]); for (const d of doors) if (d < x) { box(d + 6, 250, 7, 7, G[4]); box(d + 7, 251, 5, 5, RED); box(d + 8, 251, 1, 1, G[4]); box(d + 10, 251, 1, 1, G[4]); } },
  stairs: () => { for (const [i, [x, y]] of [[962, 273], [974, 273], [987, 270], [994, 252], [988, 234]].entries()) man(x, y, { coat: G[1 + (i * 3) % 4], hair: G[i % 3], f: i === 3 ? -1 : 1, hat: i === 1, arm: 0 }); if (now.rain > .3) for (const x of [962, 974]) umbrella(x, 252); },
  // one person walks through and has somewhere to be
  lone: () => { const q = now.shot, d = Math.sign(q.to - q.from); const x = q.from + d * (18 + since * 1.1); if (q.look === 'third') { if (x < 846) third(x, 273, d, { walk: true }); else if (x < 856) third(846, 273, d); } else man(x, 273, { ...LOOK[q.look], f: d, walk: true }); },
  sawdust: () => { for (let i = 0; i < 46; i++) { const u = (since * (1.6 + (i % 5) * .3) + i * 71) % 420; box(1100 - u, 268 - Math.abs(Math.sin(u / 23 + i)) * (6 + (i % 7) * 5), 1 + i % 2, 1, G[3 + i % 2]); } },
  papers: () => { for (const [i, d] of [0, 34, 71].entries()) { const x = 1638 + since * .62 + d - 40; if (x < 1634) continue; man(x, 273, { coat: G[1 + i], hair: G[i % 3], f: 1, walk: true, arm: 0 }); box(x + 5, 260, 12, 7, G[3]); box(x + 5, 260, 12, 1, G[4]); box(x + 10, 263, 2, 1, G[0]); if (i !== 1) for (let j = 0; j < 4; j++) box(x + 6 + j * 3, 258 - j % 2, 2, 2, G[4]); } if (since > 40) { const u = since - 40; box(1662 + u * .5 + Math.sin(u / 5) * 4, Math.min(275, 262 + u * .2), 4, 2, G[4]); } },
  // the third, seen from far away and never pointed at
  mend: () => { const x = 878; for (let y = 214; y < 274; y++) { box(x - 2 + (274 - y) * .16, y, 1, 1, G[3]); box(x + 5 + (274 - y) * .16, y, 1, 1, G[3]); if (y % 6 === 0) box(x - 1 + (274 - y) * .16, y, 7, 1, G[2]); } third(x + 2, 250, 1, { up: true }); if ((t >> 1) % 9 === 0) box(892, 218, 1, 1, G[4]); },
  glass: () => { const x = 1000 - since * .85; third(x, 273, -1, { walk: true }); for (let y = -7; y <= 7; y++) for (let i = -6; i <= 6; i++) { const d = i * i * 1.3 + y * y; if (d < 50) box(x - 6 + i, 259 + y, 1, 1, d > 34 ? G[4] : (i + y) % 2 ? G[3] : G[2]); } box(x - 9, 250, 6, 2, G[2]); },
  greet: () => { for (const [x, f, o] of [[398, 1, 0], [414, -1, 3], [456, 1, 6], [472, -1, 9], [500, -1, 12]]) man(x, 273, { coat: G[1 + (x % 3)], hair: G[x % 2], f, arm: ((t >> 2) + o) % 14 < 4 ? 6 : 0, hat: x === 456 }); const x = 372 + since * .95; third(x, 275, 1, { walk: true }); box(x + 6, 260, 11, 9, G[3]); box(x + 6, 263, 11, 1, G[0]); box(x + 6, 266, 11, 1, G[0]); },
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
/** A frosty night: the stars and a moon that stays where it is. */
function heaven(px) { for (let i = 0; i < 90; i++) { const x = px + (i * 331) % 1900, y = (i * 47) % 30; if ((t + i * 17) % 71 > 3) box(x, y, 1, 1, G[i % 5 ? 2 : 4]); } for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) { const d = x * x + y * y; if (d < 34) box(px + 560 + x, 15 + y, 1, 1, G[(x - 2) ** 2 + (y + 1) ** 2 < 3 ? 3 : 4]); else if (d < 66 && (x + y) % 2) box(px + 560 + x, 15 + y, 1, 1, G[1]); } }
/** The fourteen lamps of Third Street. One goes out every night, from both ends towards the one under your window. now.lit says how many still burn. */
const LAMPS = [116, 218, 340, 470, 620, 716, 892, 1008, 1200, 1312, 1434, 1530, 1664, 1768], OUT = [0, 13, 1, 12, 2, 11, 3, 10, 4, 9, 5, 8, 6, 7];
/** Whether lamp i burns right now. In some shots one of them goes out, or the last one comes on. */
function burns(i, order = OUT) {
  if (now.day) return false; const n = now.lit ?? 14, k = 14 - order.indexOf(i), q = now.shot, at = q ? q.secs * FPS * .5 : 0;
  if (q?.act === 'on' && i === 7) return since > at + 9 || (since > at && since % 4 < 2);
  if (q?.off && k === n + 1) return since < at || (since < at + 16 && [1, 0, 0, 1, 1, 0, 1, 0][(since - at) >> 1]); return k <= n;
}
const glows = (x, y) => !now.day && LAMPS.some((l, i) => Math.abs(x - l) < 3 + (y - 216) * .34 && y > 216 && burns(i));
function lamps() {
  if (now.shot?.off || now.shot?.act === 'on') if (since === (now.shot.secs * FPS * .5 | 0) && !calm.matches) on.event(now.shot.off ? 'lampout' : 'lampon');
  LAMPS.forEach((x, i) => {
    if (x < cam.x - 40 || x > cam.x + cam.w + 40) return; const on2 = burns(i); box(x, 220, 1, 53, G[2]); box(x + 1, 220, 1, 53, G[1]); box(x - 1, 262, 4, 11, G[2]); box(x - 2, 273, 6, 1, G[0]); box(x - 2, 219, 6, 1, G[2]); box(x - 3, 210, 8, 1, G[2]); box(x - 1, 207, 4, 3, G[2]); box(x - 2, 211, 6, 8, on2 ? G[4] : G[0]); box(x - 3, 211, 1, 8, G[2]); box(x + 4, 211, 1, 8, G[2]);
    if (!on2) return; for (let y = 200; y < 292; y++) { const w = y < 219 ? Math.sqrt(Math.max(0, 260 - (y - 215) ** 2)) : 4 + (y - 219) * .42; for (let j = -w | 0; j <= w; j++) { const a = y < 219 ? 1 - Math.hypot(j, y - 215) / 17 : (1 - Math.abs(j) / (w + 1)) * (y > 272 ? .8 : .62 - (y - 219) / 190); if (a > .05 && (j + 200) * 7 % 11 / 11 * .5 + ((y * 5) % 7) / 7 * .5 < a * .62) box(x + 1 + j, y, 1, 1, a > .5 ? G[3] : G[2]); } } box(x - 2, 211, 6, 8, G[4]);
  });
}
/** Where no lamp burns, the front of the street sinks into the dark. */
function gloom() {
  g.save(); g.beginPath(); LAMPS.forEach((x, i) => { if (!burns(i)) { const a = i ? (LAMPS[i - 1] + x) >> 1 : 0, b = i < 13 ? (LAMPS[i + 1] + x) >> 1 : SW; g.rect(a, (now.lit ?? 14) < 3 ? 96 : 176, b - a, 124 + 96); } }); g.clip(); g.beginPath(); g.rect(0, 0, SW, SH); for (const [x0, y0, x1, y1] of ROOMS) g.rect(x0, y0, x1 - x0, y1 - y0); g.fillStyle = net(); g.fill('evenodd'); g.restore();
}
/** Only one place stays light. */
function spotlight(x, y) { for (const r of [30, 62]) { g.beginPath(); g.rect(cam.x, cam.y, cam.w, cam.h); g.arc(x, y, r + Math.sin(t / 9), 0, 7); g.fillStyle = net(r > 40); g.fill('evenodd'); } }
/** Close shots look past something that stands nearer: a post, a wire, somebody's shoulder. It moves faster than the street. */
function foreground() {
  const o = cam.x * 1.9; for (let i = 0; i < 9; i++) { const x = cam.x + ((i * 431 + 190 - o) % 3900 + 3900) % 3900 - 60; if (x > cam.x + cam.w + 30 || x < cam.x - 40) continue; if (i % 3 === 1) { for (let y = 0; y < 46; y++) { const w = y < 13 ? 7 * Math.sqrt(1 - ((y - 6.5) / 7) ** 2) : Math.min(17, 5 + (y - 13) * 1.5); box(x - w, cam.y + cam.h - 58 + y + (t >> 4) % 2, w * 2, 1, G[0]); } } else { box(x, cam.y, i % 3 ? 7 : 4, cam.h, G[0]); box(x + (i % 3 ? 7 : 4), cam.y, 1, cam.h, G[1]); } }
}
function street() {
  const [far, near, front, wreck] = pic, W = SW, px = Math.round(cam.x * .8);
  if (cam.y < 0) for (let y = -8; y > cam.y - 8; y -= 8) g.drawImage(far, 0, 0, W, 8, px, y, W, 8);
  g.drawImage(far, px, 0);
  if (now.sky === 'storm') { if (!calm.matches && flash <= 0 && rnd() < 1 / (FPS * 20)) { flash = 7; on.event('thunder'); } if (flash > 0) flash--; if ([6, 5, 2].includes(flash)) for (let y = cam.y; y < 160; y += 2) for (let x = cam.x + (y % 4 ? 1 : 0); x < cam.x + cam.w; x += 3) box(x, y, 1, 1, G[3]); }
  if (now.sky === 'clear' && !now.day) heaven(px);
  // far away: warning lights on the towers, windows going on and off, birds by day
  if (t % 30 < 15) for (const [x, y] of [[287, 82], [430, 30], [671, 51], [693, 39], [1236, 28]]) box(px + x - 1, y, 2, 2, RED);
  if (!now.day) for (let i = 0; i < 40; i++) { const q = (t + i * 53) / 190 | 0; if ((q * 7 + i * 13) % 5 < 2) box(px + 20 + (i * 397) % 1960, 112 + (i * 71) % 44, 1, 2, G[3]); }
  else if (now.sky !== 'storm') for (let i = 0; i < 6; i++) { const x = cam.x + (t * .8 + i * 9 + (i % 2) * 5) % 900 - 100, y = 44 + i * 3 % 11 + Math.sin(t / 30) * 6, w = (t + i) % 4 < 2; box(x, y, 1, 1, G[0]); box(x - 1, y + (w ? -1 : 0), 1, 1, G[0]); box(x + 1, y + (w ? -1 : 0), 1, 1, G[0]); }
  g.drawImage(near, 0, 0);
  // elevated train
  if (--train < -390) train = Math.round(FPS * (26 + rnd(26))); if (train === 0) { ghost = !now.day && !now.title && rnd() < .3; if (!ghost) on.event('train'); }
  if (train < 0) for (let c = 0; c < 6; c++) { const x = 2010 + train * 6 + c * 46; box(x, 146, 44, 13, G[1]); box(x, 146, 44, 1, G[2]); for (let i = 3; i < 40; i += 6) box(x + i, 149, 4, 4, ghost ? G[0] : (i + c) % 5 ? G[4] : G[3]); box(x, 156, 44, 1, c === 0 && !ghost ? RED2 : G[2]); }
  if (now.sky === 'fog') fog(1);
  g.drawImage(front, 0, 0); if (!now.day) gloom(); lamps();
  // the clock of the depot goes, the drying line and the flag move
  city(); box(550, 158, 1, 1, G[0]); for (let i = 0; i < 6; i++) box(550 + Math.sin(t / 80) * i, 158 - Math.cos(t / 80) * i, 1, 1, RED);
  if (now.boards) { for (let y = 226; y < 269; y++) for (let x = 820 + (y % 2); x < 879; x += 2) box(x, y, 1, 1, G[0]); for (const [y, d] of [[232, 1], [244, -1], [256, 1]]) for (let x = 816; x < 882; x++) box(x, y + d * ((x - 849) / 16 | 0), 1, 4, x % 13 ? G[2] : G[3]); }
  if (now.broken) for (const [x, y, w] of [[830, 238, 9], [846, 233, 7], [858, 246, 10]]) { box(x, y, w, 1, G[4]); box(x + 2, y - 4, 1, 9, G[4]); box(x + 5, y - 2, 1, 6, G[3]); }
  // life in the windows
  shift(() => {
    if (now.cafe === 'lit') { if (now.title) { const x = 193 + Math.round((Math.sin(t / 26) + 1) * 6); man(x, 207, { coat: G[2], hair: G[0], f: Math.cos(t / 26) > 0 ? 1 : -1 }); g.drawImage(front, 908, 250, 31, 18, 188, 190, 31, 18); } man(238, 207, { coat: G[2], hair: G[1], f: -1, sit: 2 }); }
    if (now.cast === 'silas' || now.cast === 'locked') { for (let y = 118; y < 160; y++) for (let x = 186 + (y % 2); x < 257; x += 2) box(x, y, 1, 1, G[0]); } else { man(198, 159, { coat: G[1], hair: G[0], f: 1, sit: 2, arm: now.title && calling() ? 2 : 0 }); box(215, 145, 2, 3, RED); box(214, 148, 4, 1, RED2); box(215, 143 + (t >> 1) % 2, 2, 2 - (t >> 1) % 2, G[4]); }
    if (now.theo !== 'dark') { box(143, 142, 8, 7, [G[2], G[3], G[2], G[4], G[3]][(t >> 1) * 7 % 5]); box(144 + (t >> 2) % 5, 144, 2, 3, G[1]); }
    man(341, 207, { coat: G[1], hair: G[0], f: -1, band: RED }); man(328 + Math.round(Math.sin(t / 50) * 4), 207, { coat: G[1], hair: G[2], f: 1, band: RED });
    if (t % 97 < 4 || t % 61 === 0) box(394, 172, 25, 21, G[0]);   // the bar's neon gives out now and then
  });
  if (now.title) for (const who of ['milo', 'dario', 'abel']) { const [x, y, r] = HOME[who]; man(x + Math.round(Math.sin(t / 34 + x) * r), y, { ...LOOK[who], f: Math.cos(t / 34 + x) > 0 ? 1 : -1, walk: r > 0, sit: r ? 0 : 2 }); }
  else neighbours();
  man(1400 + Math.round(Math.sin(t / 60) * 9), 273, { coat: G[1], hair: G[0], f: Math.cos(t / 60) > 0 ? 1 : -1, band: RED, walk: true }); man(1230, 273, { coat: G[2], hair: G[4], f: 1, arm: t % 90 < 14 ? 5 : 0 }); spot2 = null; if (now.watch) third(now.watch, 274, 1); if (now.cast) CAST[now.cast](); for (const k of now.casts || []) CAST[k]();
  // the wet road moves
  if (!calm.matches) for (let y = 274; y < 299; y += 1) { const s = Math.round(Math.sin(t / 5 + y * .9) * (.6 + (y - ROAD) / 22)); if (s) g.drawImage(buf, 0, y - cam.y, cam.w, 1, cam.x + s, y, cam.w, 1); }
  if (!now.cast) walkers(); if (!now.title && !now.look && !now.cast) roll(); if (now.cars) g.drawImage(wreck, 812, 272);
  shift(() => {
    if (now.guards) { for (const x of [150, 160]) man(x, 212, { coat: G[1], hair: G[0], f: -1, band: RED, arm: x === 150 && (t >> 4) % 5 === 0 ? 4 : 0 }); van(14, 238, 1, RED, tower); }
    if (now.title) { argument(); if (calling()) ring(); }
  });
  if (t % 5 === 0) puffs.push({ x: [921, 1032, 584, 1300, 207, 1760][t / 5 % 6 | 0] + rnd(3), y: [144, 294, 130, 292, 166, 293][t / 5 % 6 | 0], a: 0, life: 34, c: G[2] }); puffs = puffs.filter((p) => p.a++ < p.life); drawSmoke();
  if (now.sky === 'fog') fog(2);
  if (!calm.matches && !now.title && now.sky === 'fog' && rnd() < 1 / (FPS * 30)) on.event('horn');
  if (now.rain > .05) fall(cam.w * .8, cam.x, cam.y, cam.w + 20, SH - cam.y, outside, ROAD);
  if (now.shot?.spot && spot2) spotlight(...spot2); if (now.shot?.near) foreground();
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
const man2 = (i, x, y) => g.drawImage(pic[1], i * 96, 0, 96, 128, Math.round(x) - 48, Math.round(y) - 122, 96, 128), once = (n) => since === n && !calm.matches;
const VIEW = [[26, 150, 1.75], [374, 150, 1.75], [77, 134, 1.2], [323, 134, 1.2], [111, 123, .86], [289, 123, .86], [134, 115.5, .62], [266, 115.5, .62], [150, 110, .45], [250, 110, .45], [161.5, 106, .33], [238.5, 106, .33], [170, 103, .25], [230, 103, .25]], OUT2 = [13, 12, 1, 11, 10, 0, 9, 8, 3, 7, 6, 2, 5, 4];
function post(x, y, k, lit) {
  const top = y - 78 * k, w = Math.max(1, Math.round(2 * k)); box(x - w / 2, top, w, 78 * k, lit ? G[2] : G[1]); box(x - 5 * k, top - 9 * k, 10 * k, 9 * k, lit ? G[4] : G[1]); box(x - 6 * k, top - 10 * k, 12 * k, Math.max(1, k), G[2]); if (!lit) return;
  const R2 = 30 * k; for (let b = -R2 | 0; b < R2; b++) for (let a = -R2 | 0; a < R2; a++) { const d = Math.hypot(a, b) / R2; if (d < 1 && ((a * 3 + b * 7 + 700) % 13) / 13 < (1 - d) ** 2 * .75) box(x + a, top - 5 * k + b, 1, 1, d < .4 ? G[3] : G[2]); }
  for (let b = 0; b < 13 * k; b++) { const q = 1 - Math.abs(b / (6.5 * k) - 1), h = 44 * k * Math.sqrt(q); for (let a = -h | 0; a < h; a++) if (((a * 5 + b * 3 + 700) % 11) / 11 < .7 - Math.abs(a) / h * .5) box(x + a, y - 5 * k + b, 1, 1, Math.abs(a) < h * .45 ? G[3] : G[2]); }
  const m = x < 200 ? 1 : -1; for (let i = 0; i < 26 * k; i++) if ((i + (t >> 1)) % 3) box(x + m * i * .9 + Math.sin(i / 2 + t / 4) * 1.5, y + 7 * k + i, Math.max(1, 5 * k * (1 - i / (30 * k))), 1, G[2]);
}
const SET = {
  avenue: (q) => {
    const lit = (i) => { const k = 14 - OUT2.indexOf(i); switch (q.act) { case 'lighting': return since > 14 + ((i >> 1) * 13); case 'candles': case 'none': case 'own': return false; case 'all': return true; case 'some': return k <= 5; case 'iron': return [1, 2, 5, 9, 10].includes(i); case 'wind': return burns(i, OUT2) && !(i === 4 && (t >> 1) % 13 === 0); default: return burns(i, OUT2); } };
    if (q.off && since === (q.secs * FPS * .5 | 0) && !calm.matches) on.event('lampout');
    for (let i = 13; i >= 0; i--) { post(...VIEW[i], lit(i)); if (q.act === 'lighting' && i % 2 === 0 && once(15 + (i >> 1) * 13)) on.event('clink'); }
    if (q.act === 'iron') for (const i of [1, 2, 5, 9]) { const [x, y, k] = VIEW[i]; box(x - 3 * k, y - 50 * k, 7 * k, 8 * k, RED); }
    const flame = (x, y, k) => { box(x - k, y, 2 * k + 1, 2 * k, RED); const r = 7 * k; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const d = Math.hypot(i, j) / r; if (d < 1 && bayer(x + i & 3, y + j & 3) < (1 - d) * .9) box(x + i, y - k + j, 1, 1, d < .35 ? G[4] : d < .65 ? G[3] : G[2]); } box(x - k, y, 2 * k + 1, 2 * k + 1, RED); box(x, y - 2 * k - (t + x >> 1) % 2, Math.max(1, k), 2 * k, G[4]); };
    if (q.act === 'candles') for (let i = 0; i < 34; i++) if (since > 12 + i * 3.4) { const s = i % 2 ? 1 : -1, d = [.95, .8, .68, .58, .5, .43, .37, .32, .27][(i * 5) % 9], r = [-72, -52, -30, -9][(i * 7) % 4]; flame(200 + s * d * 200, 97 + d * r, d > .6 ? 2 : 1); }
    if (q.act === 'own') for (const [x, y, k] of VIEW) { const w = 20 * k, s = x < 200 ? -1 : 1; for (let i = 0; i < 9 * k; i++) for (let j = 0; j < w; j++) if (bayer(j | 0, i | 0) < 1.1 - j / w * .8) box(x + s * j, y - 3 * k + i, 1, 1, G[j < w / 2 ? 3 : 2]); box(x + s * 14 * k, y - 26 * k, 4 * k, 3 * k, G[4]); }
    if (q.act === 'lighting') { const u = Math.min(6.99, since / 17), i = u | 0, Y = 176 - (1 - .72 ** u) * 76; man2(2 + i * 2 + ((t >> 2) % 2), 206 - u, Y); }
    if (q.act === 'wind') for (let i = 0; i < 40; i++) { const p = (since * (3 + i % 4) + i * 53) % 460; box(p - 30, 60 + (i * 29) % 110 + Math.sin(p / 17 + i) * 9, 2, 1, G[2 + i % 2]); }
  },
  stairs: (q) => {
    if (q.act === 'dark') { dusk(); const n = Math.floor((since - 6) / 9); if ((since - 6) % 9 < 5 && n >= 0 && n < 13) { let y = 62, h = 5.2; const a = 12 - n; for (let i = 0; i < a; i++) { y += h; h *= 1.085; } const w = 30 + 102 * (y - 62) / 114; g.fillStyle = net(true); g.fillRect(200 - w, y | 0, w * 2, h | 0); box(200 - 12, y, 24, Math.max(1, h / 2), G[0]); } }
    if (q.act === 'wet') for (let i = 0; i < 30; i++) { const x = 206 + Math.sin(i * 2.1) * (i * .5), y = 154 + (i % 4); box(x, y, 3, 1, G[(i + (t >> 3)) % 7 ? 1 : 4]); }
    if (q.act === 'climb') { const u = Math.min(1, since / (q.secs * FPS * .95)), top = 172 - 100 * u, sway = Math.round(Math.sin(since / 5) * 2); g.fillStyle = net(); g.beginPath(); g.rect(200 - 30, top + 22, 60, 180 - top); g.rect(200 - 8 + sway, top + 6, 17, 16); g.rect(200 - 17 + sway, top + 3, 35, 4); g.rect(200 - 10 + sway, top - 7, 21, 10); g.rect(200 + 30, 150 - 60 * u, 18, 90); g.fill(); g.fillStyle = net(true); g.fill(); }
    if (t % 97 < 3) { g.fillStyle = net(); g.fillRect(180, 14, 40, 50); }
  },
  corridor: (q) => {
    const open = () => { box(84, 16, 69, 122, G[0]); box(84, 16, 1, 122, G[3]); box(152, 16, 1, 122, G[2]); }, slit = () => { box(85, 137, 67, 1, G[4]); for (let i = 0; i < 90; i++) box(84 + (i * 37) % 68, 138 + (i * 7) % 5, 1, 1, G[3]); };
    if (['shut', 'drip'].includes(q.act)) { if (q.act === 'drip') slit(); }
    if (q.act === 'drip') for (const [x, o] of [[166, 0], [201, 11]]) { const p = (t + o) % 26, y = 8 + p * p * .22; if (y < 150) box(x, y, 1, 3, G[4]); else box(x - 2, 150, 5, 1, G[3]); for (let i = 0; i < 24; i++) box(x - 9 + (i * 7) % 20, 150 + i % 3, 2, 1, G[2]); if (p === 25) on.event('drop'); }
    if (q.act === 'papers') for (let i = 0; i < 3; i++) { box(96 + i * 7, 140 - i * 3, 34, 3, G[4]); box(96 + i * 7, 142 - i * 3, 34, 1, G[1]); box(100 + i * 7, 141 - i * 3, 12, 1, G[2]); }
    if (['broken', 'open', 'lit'].includes(q.act)) { open(); if (q.act === 'lit') { for (let y = 17; y < 138; y++) for (let x = 85; x < 152; x++) { const a = 1.15 - Math.hypot(x - 118, y - 60) / 90; if (bayer(x, y) < a) box(x, y, 1, 1, a > .6 ? G[4] : G[3]); } box(98, 106, 40, 3, G[1]); box(101, 109, 2, 28, G[1]); box(133, 109, 2, 28, G[1]); for (const x of [90, 114, 140]) { box(x, 92, 9, 2, G[1]); box(x, 92, 1, 45, G[1]); box(x + 8, 92, 1, 45, G[1]); } box(113, 100, 10, 6, G[4]); box(113, 103, 10, 1, G[2]); } else { box(134, 20, 17, 116, G[1]); box(134, 20, 1, 116, G[3]); for (const [x, y, w] of [[88, 134, 14], [106, 139, 9], [122, 143, 17], [98, 147, 7]]) { box(x, y, w, 2, G[2]); box(x, y, w, 1, G[3]); } } }
    if (q.act === 'broken') { const a = Math.sin(t / 11) * 34; for (let i = 0; i < 46; i++) for (let j = -i * .3 | 0; j < i * .3; j++) if ((i + j + t) % 3 === 0) box(96 + a * i / 46 + j + i * .3, 128 - i * 1.9, 1, 1, G[3]); }
    if (q.act === 'nailed') for (const [y, d] of [[34, 1], [66, -1], [100, 1]]) for (let x = 78; x < 160; x++) { box(x, y + d * ((x - 118) / 11 | 0), 1, 9, G[3]); box(x, y + 9 + d * ((x - 118) / 11 | 0), 1, 1, G[0]); if (x === 82 || x === 154) box(x, y + 4 + d * ((x - 118) / 11 | 0), 2, 2, G[0]); }
  },
  booth: (q) => {
    if (q.act === 'left' || q.act === 'call') { const a = q.act === 'left' ? Math.sin(t / 7) * 5 * Math.max(.2, 1 - since / 110) : 0; if (a) { box(158, 82, 14, 56, G[3]); for (let k = 0; k < 40; k++) box(165 + a * k / 40 + Math.sin(k * .9) * 1.5, 82 + k, 2, 1, G[0]); box(161 + a, 121, 7, 13, G[0]); box(159 + a, 119, 11, 4, G[0]); box(159 + a, 131, 11, 4, G[0]); } }
    if (t % 71 < 3) { g.fillStyle = net(); g.fillRect(150, 22, 100, 128); } for (let i = 0; i < 14; i++) { const p = (t * 1.3 + i * 19) % 124; box(156 + (i * 31) % 90, 24 + p, 1, 2 + i % 3, G[4]); }
  },
  pencils: () => { for (let i = 0; i < 12; i++) { const p = (t * .3 + i * 17) % 90; box(70 + i * 21 + Math.sin(p / 9 + i) * 5, 150 - p, 1, 1, G[3]); } if (now.shot && since > 30 && since < 60) box(96 + 3 * 30 + 4, 30 + (since - 30), 2, 1, G[4]); },
  lamp: (q) => {
    const at = q.act === 'kindle' ? 26 : -1; if (since < at || (since < at + 10 && since % 5 < 2)) return; if (since === at) on.event('clink');
    for (let y = 0; y < 180; y++) for (let x = 90; x < 380; x++) { const d = Math.hypot(x - 234, (y - 56) * 1.1); if (d > 16 && d < 128 && bayer(x, y) < (1 - d / 128) ** 2.2 * .8) box(x, y, 1, 1, d < 40 ? G[4] : d < 74 ? G[3] : G[2]); }
    for (let y = 36; y < 92; y++) { const w = 27 - (y - 36) * .12; for (let x = 236 - w | 0; x < 236 + w - 4; x++) box(x, y, 1, 1, bayer(x, y) < 1.75 - Math.hypot(x - 236, y - 62) / (24 + Math.sin(t / 3)) ? G[4] : G[3]); }
    for (let i = 0; i < 3; i++) { const u = t / 9 + i * 2.1; box(236 + Math.cos(u) * (34 + i * 7), 58 + Math.sin(u * 1.7) * 26, 2, 1, G[i % 2 ? 0 : 1]); }
  },
};
function set() {
  const q = now.shot || {}; g.drawImage(pic[0], 0, 0); SET[now.place](q); if (q.fig) { man2(q.fig.pose, q.fig.x, q.fig.y + (t / 20 | 0) % 2 * (q.fig.pose ? 1 : 0)); if (q.spot) spotlight(q.fig.x, q.fig.y - 20); }
  if (['avenue', 'booth'].includes(now.place) && now.rain > .05) fall(cam.w * .7, cam.x, cam.y, cam.w + 20, cam.h, now.place === 'booth' ? (x) => x < 148 || x > 254 : null);
}
let blink = 0;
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
  const IN = 13, e = calm.matches || now.shot ? 1 : Math.min(1, since / IN), x = 116 + Math.round((1 - e) * (1 - e) * 190), y = e < 1 ? [0, 1, 2, 1][since % 4] : (t / 18 | 0) % 2;
  const col = calm.matches ? 1 : SWAY[(t / 7 | 0) % 6], row = blink ? 3 : now.talk && e === 1 ? [1, 2, 1, 0, 2, 1, 0][(t * 5 + (t >> 2)) % 7] : 0;
  if (sheet) g.drawImage(sheet, col * 140, row * 132, 140, 132, x, y, 140, 132);
  g.drawImage(front, 0, 0); if (cam.x < 0) g.drawImage(front, 0, 130, 40, 50, -40, 130, 40, 50);
  const end = cam.y + cam.h; for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 400, 24, 0, y0, 400, 24);
  if (cam.x < 0) for (let y0 = 180; y0 < end; y0 += 24) g.drawImage(front, 0, 156, 40, 24, -40, y0, 40, 24);
  if (now.office) presents(); if (now.props) putDown();
  // once in a while the light in the room sinks for a moment, the candle doesn't
  if (dull > 0) { dull--; if (dull > 9 || dull < 3 || dull === 6) dusk(); } else if (!calm.matches && !now.dim && rnd() < 1 / (FPS * 100)) { dull = 13; on.event('sag'); }
  candle(stub, fire, now.look ? 306 : 208, 116, 44, 42);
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

/** A dark room: every other pixel out. */
let mesh = [];
/** Every other pixel black; with more, the ones between them too. */
function net(more = false) { return mesh[+more] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 2; const q = c.getContext('2d'); q.fillStyle = G[0]; q.fillRect(+more, 0, 1, 1); if (!more) q.fillRect(1, 1, 1, 1); return g.createPattern(c, 'repeat'); })(); }
function dusk() { g.fillStyle = net(); g.fillRect(cam.x, cam.y, cam.w, cam.h); }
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
