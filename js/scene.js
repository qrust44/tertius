// Pixel pictures on a canvas, always at a whole-number scale so the dither stays clean.
const cache = new Map();
const load = (n) => cache.get(n) || cache.set(n, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `img/${n}.png`; })).get(n);
let now = null;
const wide = () => innerWidth >= 900 && innerWidth > innerHeight;
/** Where a point of the picture (ax, ay) lands on screen (sx, sy as fractions), and how much of the picture has to fit. */
const VIEWS = {
  lamp: () => (wide() ? { ax: 190, ay: 90, sx: .30, sy: .5, h: 180 } : { ax: 178, ay: 70, sx: .5, sy: .5, h: 134 }),
  desk: () => (wide() ? { ax: 160, ay: 0, sx: .5, sy: 0, w: 320, h: 180 } : { ax: 160, ay: 0, sx: .5, sy: 0, w: 290 }),
  title: () => (wide() ? { ax: 160, ay: 152, sx: .5, sy: .80, w: 320 } : { ax: 141, ay: 152, sx: .5, sy: .64, w: 136 }),
  street: () => (wide() ? { ax: 112, ay: 152, sx: .30, sy: .82, h: 180 } : { ax: 112, ay: 152, sx: .5, sy: .90, w: 232 }),
};
export async function show(name, view, label) {
  now = { name, view, label }; const img = await load(name); if (now.name !== name) return; draw(img);
}
function draw(img) {
  const c = document.getElementById('scene'), r = c.getBoundingClientRect(), d = devicePixelRatio || 1, W = c.width = Math.round(r.width * d), H = c.height = Math.round(r.height * d), g = c.getContext('2d'), v = VIEWS[now.view]();
  c.setAttribute('aria-label', now.label);
  const need = Math.max(v.w && v.h ? W / v.w : 0, v.h ? H / v.h : 0), k = Math.max(1, v.h ? Math.ceil(need - .02) : Math.floor(W / v.w) || 1);
  const x = Math.round(W * v.sx - v.ax * k), y = Math.round(H * v.sy - v.ay * k), w = img.width * k, h = img.height * k;
  g.imageSmoothingEnabled = false; g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, W, H);
  // continue the edges past the picture
  if (x > 0) for (let i = x; i > -2 * k; i -= 2 * k) g.drawImage(img, 0, 0, 2, img.height, i - 2 * k, y, 2 * k, h);
  if (x + w < W) for (let i = x + w; i < W; i += 2 * k) g.drawImage(img, img.width - 2, 0, 2, img.height, i, y, 2 * k, h);
  if (y > 0) for (let i = y; i > 0; i -= 8 * k) g.drawImage(img, 0, 0, img.width, 2, x, i - 8 * k, w, 2 * k);
  g.drawImage(img, x, y, w, h);
}
let q; addEventListener('resize', () => { cancelAnimationFrame(q); q = requestAnimationFrame(async () => { if (now) draw(await load(now.name)); }); });
