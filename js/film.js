// The cutscenes. Every shot is a small grey video from tools/film; here it gets the five greys of the game, the rain, the grain and the scratches.
const HEX = [['#0b0b0d', '#26262b', '#605e5b', '#a9a294', '#f0e9d8'], ['#0b0b0d', '#3a0d12', '#7a1420', '#c2182b', '#ec7a62'], ['#0b0b0d', '#2b1b14', '#5b3826', '#8f5f3e', '#d3aa80']];
const INK = HEX.map((l) => l.map((h) => 0xff000000 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)));
const B8 = (() => { const m = [[0, 2], [3, 1]], up = (a) => { const n = a.length; return [...Array(n * 2)].map((_, y) => [...Array(n * 2)].map((__, x) => 4 * a[y % n][x % n] + m[+(y >= n)][+(x >= n)])); }; return up(up(m)).flat().map((v) => v / 64); })();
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
export const soon = (names) => { for (const n of names) if (n) get(n); };
/** Lets go of everything that isn't needed any more. */
const forget = (keep) => { for (const [n, p] of REELS) if (!keep.includes(n)) { REELS.delete(n); p.then((r) => r?.video && URL.revokeObjectURL(r.video.src)); } };

let shot = null, reel = null, since = 0, t = 0, timer = 0, bright = 0, drops = [];
const bars = () => Math.max(44, Math.round((innerHeight - innerWidth / 2.39) / 2));
/** q: { film, secs, rain, first, last, over }. over: the first shot grows out of the picture that is still standing behind it. */
export async function show(q, next = []) {
  shot = q; const r = q.film ? await get(q.film) : null; if (shot !== q) return; forget([q.film, ...next]); soon(next);
  reel = r; since = 0; drops = []; el.hidden = false; if (r?.video) { r.video.currentTime = 0; r.video.play().catch(() => {}); } frame(); if (!timer) loop();
}
export function stop() { shot = reel = null; el.hidden = true; clearTimeout(timer); timer = 0; forget([]); }
/** How light the picture was the last time, for the tests: 0 to 1. */
export const light = () => bright;
function frame() {
  if (!shot) return; const d = devicePixelRatio || 1, bar = bars(), W0 = Math.round(innerWidth * d), H0 = Math.round((innerHeight - 2 * bar) * d), k = Math.max(1, Math.round(W0 / 400)), W = Math.ceil(W0 / k), H = Math.ceil(H0 / k);
  if (el.width !== W || el.height !== H) { el.width = work.width = W; el.height = work.height = H; } el.style.cssText = `top:${bar}px;width:${W * k / d}px;height:${H * k / d}px`;
  w.fillStyle = '#000'; w.fillRect(0, 0, W, H); if (reel) { const s = Math.max(W / reel.wide, H / reel.high), a = reel.wide * s, b = reel.high * s; w.drawImage(reel.pic, (W - a) / 2, (H - b) / 2, a, b); }
  const px = w.getImageData(0, 0, W, H), s = px.data, o = new Uint32Array(s.buffer), left = shot.secs * FPS - since, move = !calm.matches;
  const grow = shot.over && move ? since / 20 : 2, fade = move ? Math.min(1, shot.over ? 1 : shot.first ? since / 12 : 1, shot.last ? Math.max(0, left / 14) : 1) : 1, shake = move && rnd() < .3 ? .95 : 1; let sum = 0;
  for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
    const j = i * 4, r = s[j], gr = s[j + 1], th = B8[(y & 7) * 8 + (x & 7)]; if (th >= grow) { o[i] = 0; continue; }
    const v = Math.max(r, gr, s[j + 2]) / 255 * fade * shake, n = Math.max(0, Math.min(4, Math.floor(v * 4 + .5 + (th - .5) * .34))), ramp = r - gr > 34 && gr < r * .66 ? (gr > r * .36 ? 2 : 1) : 0; sum += n; o[i] = INK[ramp][n];
  }
  bright = sum / (W * H * 4); g.putImageData(px, 0, 0); if (move && grow >= 1) print(W, H, k);
}
const dab = (x, y, a, b, c, al) => { g.globalAlpha = al; g.fillStyle = c; g.fillRect(x | 0, y | 0, a, b); };
/** Rain in front of the lens, and a copy that has been through many projectors: grain, a scratch, a hair, the round mark before the reel ends. */
function print(W, H) {
  const G = HEX[0]; if (shot.rain) { const many = W * shot.rain * .5 | 0; while (drops.length < many) drops.push([rnd(W * 1.1), rnd(H), .6 + rnd(.8)]); for (const p of drops) { p[1] += 26 * p[2]; p[0] -= 4 * p[2]; if (p[1] > H) { p[1] -= H + 20; p[0] = rnd(W * 1.1); } for (let i = 0; i < 9 * p[2]; i++) dab(p[0] - i * .16, p[1] + i, 1, 1, p[2] > 1.1 ? G[3] : G[2], p[2] > 1.1 ? .55 : .4); } }
  for (let i = W * H / 900; i > 0; i--) dab(rnd(W), rnd(H), 1, 1, rnd() < .4 ? G[4] : G[0], .16);
  if (t % 83 < 12) { const x = (Math.floor(t / 83) * 197) % W + (t % 3 === 0); for (let y = 0; y < H; y += 3 + rnd(6)) dab(x, y, 1, 3, G[4], .12); }
  if (rnd() < .05) { const x = rnd(W), y = rnd(H); for (let i = 0; i < 7; i++) dab(x + i, y + (i * i >> 3), 1, 1, G[0], .8); }
  const left = shot.secs * FPS - since; if (shot.last && left > 18 && left < 23) for (const [x, y, a, b] of [[2, 0, 6, 10], [0, 2, 10, 6]]) dab(W - 28 + x, 12 + y, a, b, G[4], .9); g.globalAlpha = 1;
}
function loop() { timer = setTimeout(() => { if (!document.hidden && shot) { if (!calm.matches) { t++; since++; } frame(); } loop(); }, 1000 / (calm.matches ? 2 : FPS)); }
addEventListener('resize', () => { drops = []; frame(); });
