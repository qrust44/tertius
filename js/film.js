// The cutscenes. Every shot is a small grey video from tools/film; here it gets the inks of the game, the dots between two greys and the rain. The picture is calm: a dot only changes when something in the picture really does.
const HEX = [['#0b0b0d', '#26262b', '#605e5b', '#a9a294', '#f0e9d8'], ['#0b0b0d', '#3a0d12', '#7a1420', '#c2182b', '#ec7a62'], ['#0b0b0d', '#2b1b14', '#5b3826', '#8f5f3e', '#d3aa80'],
  ['#0b0b0d', '#1e232a', '#4d5964', '#8f99a1', '#dee2e0'], ['#0b0b0d', '#202622', '#4c5649', '#8f9883', '#e2e4d4'], ['#0b0b0d', '#28241c', '#60553d', '#a4926e', '#e8dec2'], ['#0b0b0d', '#25212b', '#574d5b', '#9c8f9c', '#e7dee1']];   // grey, red, brown and the quiet colours people wear: blue, green, ochre, violet
const INK = HEX.map((l) => l.map((h) => 0xff000000 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)));
const B8 = (() => { const m = [[0, 2], [3, 1]], up = (a) => { const n = a.length; return [...Array(n * 2)].map((_, y) => [...Array(n * 2)].map((__, x) => 4 * a[y % n][x % n] + m[+(y >= n)][+(x >= n)])); }; return up(up(m)).flat().map((v) => v / 64); })();
/** Which of the inks a dot of the film wants. The films carry them as loud colours (CODE in tools/film/ink.py), because a video blurs the quiet ones. */
const kind = (r, g, b, m) => { const lo = Math.min(r, g, b); if (m - lo < 34 || m - lo < m * .34) return 0; if (b === m) return r > g * 1.25 ? 6 : 3; if (g === m && r < g * .8) return 4; return g > r * .78 ? 5 : g > r * .36 ? 2 : 1; };
/** A pattern of dots between two greys, as wide as .72 of the step. A value that sits on a grey stays plain, so people and things keep flat colours. */
const D4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - .46875) * .8), step = (x) => { const n = Math.round(x), d = x - n, a = Math.abs(d); return a < .13 ? n : n + Math.sign(d) * (a - .13) * .5 / .37; };
const FPS = 12, calm = matchMedia('(prefers-reduced-motion: reduce)'), rnd = (n = 1) => Math.random() * n;
const el = document.createElement('canvas'), g = el.getContext('2d'), work = document.createElement('canvas'), w = work.getContext('2d', { willReadFrequently: true });
el.id = 'film'; el.hidden = true; document.getElementById('scene').after(el);

const REELS = new Map();
/** One shot: the video, or its still where videos don't play. Fetched whole, so it also works offline and from the cache. */
const get = (name) => REELS.get(name) || REELS.set(name, (async () => {
  const still = async () => { const i = new Image(); i.src = `img/films/${name}.webp`; await i.decode(); return { pic: i, wide: i.naturalWidth, high: i.naturalHeight }; };
  if (calm.matches) return still();
  try {
    const r = await fetch(`img/films/${name}.webm`); if (!r.ok) throw r.status; const v = document.createElement('video'); v.muted = v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(await r.blob());
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; setTimeout(no, 6000); }); return { pic: v, video: v, wide: v.videoWidth, high: v.videoHeight };
  } catch { return still(); }
})().catch(() => null)).get(name);
export const reelOf = get;
export const soon = (names) => { for (const n of names) if (n) get(n); };
/** Lets go of everything that isn't needed any more. */
const forget = (keep) => { for (const [n, p] of REELS) if (!keep.includes(n) && !kept.includes(n)) { REELS.delete(n); p.then((r) => r?.video && URL.revokeObjectURL(r.video.src)); } };

let kept = [], shot = null, reel = null, since = 0, t = 0, timer = 0, bright = 0, drops = [], held = null;
const bars = () => Math.max(44, Math.round((innerHeight - innerWidth / 2.39) / 2));
/** q: { film, secs, rain, first, last, over }. over: the first shot grows out of the picture that is still standing behind it. */
export async function show(q, next = []) {
  kept = q.keep || []; shot = q; const r = q.live ? { pic: q.live.canvas, wide: q.live.canvas.width, high: q.live.canvas.height } : q.film ? await get(q.film) : null; if (shot !== q) return; forget([q.film, ...next]); soon(next);
  reel = r; since = 0; drops = []; held = null; el.hidden = false; if (r?.video) { r.video.currentTime = 0; r.video.play().catch(() => {}); } frame(); if (!timer) loop();
}
/** From the window into the picture of the shot and back, in the picture's own dots. */
const scaled = () => { const wide = reel?.wide || 480, high = reel?.high || 200, d = devicePixelRatio || 1, k = Math.max(1, Math.round(Math.round(innerWidth * d) / 480)), s = Math.max(el.width / wide, el.height / high); return { k: k / d * s, x: (el.width - wide * s) / 2 * k / d, y: (el.height - high * s) / 2 * k / d + bars() }; };
export const at = (x, y) => { const q = scaled(); return { x: (x - q.x) / q.k, y: (y - q.y) / q.k }; };
export const spot = (x, y) => { const q = scaled(); return { x: q.x + x * q.k, y: q.y + y * q.k }; };
export function stop() { kept = []; shot = reel = null; el.hidden = true; clearTimeout(timer); timer = 0; forget([]); }
/** How light the picture was the last time, for the tests: 0 to 1. */
export const light = () => bright;
let last = 0;
function frame() {
  if (!shot) return; if (shot.live) { const n = performance.now(); shot.live.paint(Math.min(.2, (n - last) / 1000)); last = n; } const d = devicePixelRatio || 1, bar = bars(), W0 = Math.round(innerWidth * d), H0 = Math.round((innerHeight - 2 * bar) * d), k = Math.max(1, Math.round(W0 / 480)), W = Math.ceil(W0 / k), H = Math.ceil(H0 / k);
  if (el.width !== W || el.height !== H) { el.width = work.width = W; el.height = work.height = H; } el.style.cssText = `top:${bar}px;width:${W * k / d}px;height:${H * k / d}px`;
  w.fillStyle = '#000'; w.fillRect(0, 0, W, H); if (reel) { const s = Math.max(W / reel.wide, H / reel.high), a = reel.wide * s, b = reel.high * s; w.drawImage(reel.pic, (W - a) / 2, (H - b) / 2, a, b); }
  const px = w.getImageData(0, 0, W, H), s = px.data, o = new Uint32Array(s.buffer), left = shot.secs * FPS - since, move = !calm.matches;
  const plain = !!shot.live, near = plain ? .03 : .045, grow = shot.over && move ? since / 20 : 2, fade = move ? Math.min(1, shot.over ? 1 : shot.first ? since / 12 : 1, shot.last && !shot.live ? Math.max(0, left / 14) : 1) : 1; let sum = 0; if (held?.length !== W * H) held = new Float32Array(W * H).fill(-9);
  for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const j = i * 4, r = s[j], gr = s[j + 1], th = B8[(y & 7) * 8 + (x & 7)]; if (th >= grow) { o[i] = 0; continue; }
    let v = Math.max(r, gr, s[j + 2]) / 255; if (Math.abs(v - held[i]) < near) v = held[i]; else held[i] = v; const n = Math.max(0, Math.min(4, Math.floor((plain ? v * fade * 4 : step(v * fade * 4) + D4[(y & 3) * 4 + (x & 3)]) + .5))), ramp = kind(r, gr, s[j + 2], Math.max(r, gr, s[j + 2])); sum += n; o[i] = INK[ramp][n];
  }
  bright = sum / (W * H * 4); g.putImageData(px, 0, 0); if (move && grow >= 1) print(W, H, k);
}
const dab = (x, y, a, b, c, al) => { g.globalAlpha = al; g.fillStyle = c; g.fillRect(x | 0, y | 0, a, b); };
/** A little rain in front of the lens, and nothing else. */
function print(W, H) {
  if (!shot.rain) return; const G = HEX[0], many = W * shot.rain * .22 | 0; while (drops.length < many) drops.push([rnd(W * 1.1), rnd(H), .6 + rnd(.8)]);
  for (const p of drops) { p[1] += 20 * p[2]; p[0] -= 3 * p[2]; if (p[1] > H) { p[1] -= H + 20; p[0] = rnd(W * 1.1); } for (let i = 0; i < 6 * p[2]; i++) dab(p[0] - i * .16, p[1] + i, 1, 1, G[2], .4); } g.globalAlpha = 1;
}
function loop() { timer = setTimeout(() => { if (!document.hidden && shot) { if (!calm.matches) { t++; since++; } frame(); } loop(); }, 1000 / (shot?.live ? 20 : calm.matches ? 2 : FPS)); }
addEventListener('resize', () => { drops = []; frame(); });
