// The evening paper as a picture to keep. Drawn on a canvas in the browser, nothing is sent anywhere.
const W = 1200, M = 64, INK = '#141416', SOFT = '#4c4843', READ = 'Newsreader', TYPE = '"Courier Prime"';
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** p: { title, left, right, arts: [{ photo, head, text }], strip: [{ head, text }] }. The first article is the big one. */
export async function print(p) {
  const pics = await Promise.all(p.arts.map((a) => load(`img/press/${a.photo}.png`))), news = await load('img/news.png');
  await Promise.all([`700 90px ${READ}`, `600 40px ${READ}`, `400 26px ${READ}`, `700 18px ${TYPE}`, `400 20px ${TYPE}`].map((f) => document.fonts.load(f, 'Aěř')));
  const c = document.createElement('canvas'); c.width = W; c.height = 1800; let g = c.getContext('2d', { willReadFrequently: true });
  /** Writes text into a column and returns where it ended. */
  const write = (text, x, y, w, font, size, lead, color = INK) => { g.font = font.replace('$', `${size}px`); g.fillStyle = color; let line = '';
    const words = text.split(' ').flatMap((o) => { const out = []; let q = ''; for (const ch of o) { if (g.measureText(q + ch).width > w) { out.push(q); q = ''; } q += ch; } return [...out, q]; });   // even one endless word stays in its column
    for (const o of words) { const next = line ? `${line} ${o}` : o; if (line && g.measureText(next).width > w) { y += lead; g.fillText(line, x, y); line = o; } else line = next; } y += lead; g.fillText(line, x, y); return y; };
  const rule = (y, h = 2, x = M, w = W - 2 * M) => { g.fillStyle = INK; g.fillRect(x, y, w, h); };
  const draw = () => {
    g.imageSmoothingEnabled = false; const px = news.width - 16; for (let y = 0; y < c.height; y += px * 4) for (let x = 0; x < W; x += px * 4) g.drawImage(news, 8, 8, px, px, x, y, px * 4, px * 4);
    g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = INK; g.font = `700 92px ${READ}`; g.fillText(p.title, W / 2, 118); g.font = `400 21px ${TYPE}`; g.textAlign = 'left'; g.fillText(p.left, M, 118); g.textAlign = 'right'; g.fillText(p.right, W - M, 118); g.textAlign = 'left'; rule(152, 5); rule(161, 2);
    const two = p.arts.length > 1, gap = 44, wide = W - 2 * M, w1 = two ? Math.round((wide - gap) * .6) : wide; let low = 0;
    p.arts.forEach((a, i) => { const x = M + (i ? w1 + gap : 0), w = i ? wide - gap - w1 : w1, top = 186, pic = pics[i], h = Math.round(w * pic.height / pic.width);
      g.drawImage(pic, x, top, w, h); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, top, w, h);
      let y = write(a.head, x, top + h + 14, w, `600 $ ${READ}`, i ? 36 : 50, i ? 40 : 54); y = write(a.text, x, y + 10, w, `400 $ ${READ}`, 27, 35); low = Math.max(low, y); });
    if (two) rule(186, low - 180, M + w1 + gap / 2, 2);
    let y = low + 34; rule(y, 5); rule(y + 9, 2); y += 22; const u = wide / p.strip.length; let end = y;
    p.strip.forEach((s, i) => { const x = M + i * u, pad = i ? 18 : 0; let q = write(s.head, x + pad, y, u - 18 - pad, `700 $ ${TYPE}`, 18, 24, SOFT); q = write(s.text, x + pad, q + 4, u - 18 - pad, `400 $ ${READ}`, 23, 29); end = Math.max(end, q); });
    p.strip.forEach((s, i) => { if (i) rule(y + 6, end - y, M + i * u, 1); });
    g.font = `400 18px ${TYPE}`; g.fillStyle = SOFT; g.textAlign = 'center'; g.fillText('tertius.hrot.org', W / 2, end + 62); return end + 92;
  };
  const h = Math.ceil(draw()); if (h !== c.height) { c.height = h; g = c.getContext('2d', { willReadFrequently: true }); draw(); }   // first for the length, then for real
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
