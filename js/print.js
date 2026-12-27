// The evening paper as a picture to keep. Drawn on a canvas in the browser, nothing is sent anywhere.
const W = 1200, M = 64, INK = '#141416', SOFT = '#4c4843', READ = 'Newsreader', TYPE = '"Courier Prime"';
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

/** p: { title, left, right, arts: [{ place, who, head, text }], strip: [{ head, text, small }] }. The first article is the big one. */
export async function print(p) {
  const pics = await Promise.all(p.arts.map(async (a) => [await load(`img/${a.place}.png`), await load(`img/${a.who}-away.png`)])), news = await load('img/news.png');
  await Promise.all([`700 90px ${READ}`, `600 40px ${READ}`, `400 26px ${READ}`, `italic 500 30px ${READ}`, `700 18px ${TYPE}`, `400 20px ${TYPE}`].map((f) => document.fonts.load(f, 'Aěř')));
  const c = document.createElement('canvas'); c.width = W; c.height = 1600; let g = c.getContext('2d', { willReadFrequently: true });
  /** Writes text into a column and returns where it ended. */
  const write = (text, x, y, w, font, size, lead, color = INK) => { g.font = font.replace('$', `${size}px`); g.fillStyle = color; let line = '';
    const words = text.split(' ').flatMap((o) => { const out = []; let q = ''; for (const ch of o) { if (g.measureText(q + ch).width > w) { out.push(q); q = ''; } q += ch; } return [...out, q]; });   // even one endless word stays in its column
    for (const o of words) { const next = line ? `${line} ${o}` : o; if (line && g.measureText(next).width > w) { y += lead; g.fillText(line, x, y); line = o; } else line = next; } y += lead; g.fillText(line, x, y); return y; };
  const rule = (y, h = 2, x = M, w = W - 2 * M) => { g.fillStyle = INK; g.fillRect(x, y, w, h); };
  const draw = () => {
    g.imageSmoothingEnabled = false; const px = news.width - 16; for (let y = 0; y < c.height; y += px * 4) for (let x = 0; x < W; x += px * 4) g.drawImage(news, 8, 8, px, px, x, y, px * 4, px * 4);
    g.textBaseline = 'alphabetic'; g.textAlign = 'center'; g.fillStyle = INK; g.font = `700 92px ${READ}`; g.fillText(p.title, W / 2, 118); g.font = `400 21px ${TYPE}`; g.textAlign = 'left'; g.fillText(p.left, M, 118); g.textAlign = 'right'; g.fillText(p.right, W - M, 118); g.textAlign = 'left'; rule(152, 5); rule(161, 2);
    const two = p.arts.length > 1, gap = 44, wide = W - 2 * M, w1 = two ? Math.round((wide - gap) * .6) : wide; let low = 0;
    p.arts.forEach((a, i) => { const x = M + (i ? w1 + gap : 0), w = i ? wide - gap - w1 : w1, top = 186, h = 264, [place, who] = pics[i];
      g.save(); g.beginPath(); g.rect(x, top, w, h); g.clip(); const k = Math.max(3, Math.ceil(w / place.width)); g.drawImage(place, x + (w - place.width * k) / 2, top - (place.height * k - h) * .3, place.width * k, place.height * k); g.drawImage(who, 0, 0, 140, 132, i ? x + w - 290 : x - 10, top - 62, 420 * .84, 396 * .84); g.restore();
      const d = g.getImageData(x, top, w, h); for (let j = 0; j < d.data.length; j += 4) { const v = Math.min(255, Math.max(0, ((d.data[j] * .3 + d.data[j + 1] * .59 + d.data[j + 2] * .11) - 118) * 1.12 + 142)); d.data[j] = d.data[j + 1] = d.data[j + 2] = v; } g.putImageData(d, x, top); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, top, w, h);
      let y = write(a.head, x, top + h + 14, w, `600 $ ${READ}`, i ? 36 : 50, i ? 40 : 54); y = write(a.text, x, y + 10, w, `400 $ ${READ}`, 27, 35); low = Math.max(low, y); });
    if (two) rule(186, low - 180, M + w1 + gap / 2, 2);
    let y = low + 34; rule(y, 5); rule(y + 9, 2); y += 22; const first = p.strip[0].small, cols = p.strip.length, u = wide / (cols + (first ? .7 : 0)); let x = M, end = y;
    p.strip.forEach((s, i) => { const w = u * (first && !i ? 1.7 : 1), pad = i ? 18 : 0; let q = write(s.head, x + pad, y, w - 18 - pad, `700 $ ${TYPE}`, 18, 24, SOFT); q = write(s.text, x + pad, q + 4, w - 18 - pad, i || !first ? `400 $ ${READ}` : `italic 500 $ ${READ}`, i || !first ? 23 : 29, i || !first ? 29 : 34); if (s.small) q = write(s.small, x + pad, q + 4, w - 18 - pad, `400 $ ${TYPE}`, 17, 22, SOFT); x += w; end = Math.max(end, q); });
    x = M; p.strip.forEach((s, i) => { if (i) rule(y + 6, end - y, x, 1); x += u * (first && !i ? 1.7 : 1); });
    g.font = `400 18px ${TYPE}`; g.fillStyle = SOFT; g.textAlign = 'center'; g.fillText('tertius.hrot.org', W / 2, end + 62); return end + 92;
  };
  const h = Math.ceil(draw()); if (h !== c.height) { c.height = h; g = c.getContext('2d', { willReadFrequently: true }); draw(); }   // first for the length, then for real
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
