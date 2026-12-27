// Plays the whole game in a real browser, in both languages. Run: npm test, or one part: node test/browser.cjs [sound|phone|keys|desktop|small|laptop|wide|long|narrow|last]
// SHOTS=dir saves pictures of every screen.
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '..'), SHOTS = process.env.SHOTS, TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : decodeURI(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), ONLY = process.argv[2], END = 14, SWAP = process.env.SWAP;   // SWAP=1 plays every part in the other language
(async () => {
  const v = JSON.parse(read('version.json')).version, sw = read('sw.js');
  assert.equal(JSON.parse(read('package.json')).version, v); assert.ok(read('js/ui.js').includes(`'${v}'`) && sw.includes(`tertius-${v}'`), 'versions differ');
  const core = JSON.parse(sw.match(/CORE = (\[.*?\]);/)[1]);
  for (const f of core) assert.ok(f === './' || fs.existsSync(path.join(ROOT, f)), f);
  for (const d of ['css', 'js', 'js/cases', 'img', 'fonts']) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.includes('.') && !f.startsWith('LICENSE')) assert.ok(core.includes(`${d}/${f}`), `${d}/${f} missing in sw.js`);
  await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const PARTS = {
    // every noise, the rain and the music really come out, and none of them is painfully loud; then the still picture and the offline copy
    sound: async () => {
      const p = await (await b.newContext()).newPage(); await p.addInitScript(() => { const c = DynamicsCompressorNode.prototype.connect; DynamicsCompressorNode.prototype.connect = function (to) { const a = this.context.createAnalyser(); a.fftSize = 32768; c.call(this, a); window.ear = a; return c.call(this, to); }; localStorage.setItem('tertius.music', 'off'); });
      await p.goto(url); await p.mouse.click(5, 300); const names = ['voice', 'click', 'slide', 'hangup', 'paper', 'pencil', 'stamp', 'coin', 'steps', 'ring', 'pickup', 'train', 'thunder', 'van', 'creak', 'sag', 'horn', 'hush'];
      const loud = (f, ms) => p.evaluate(async ([f, ms]) => { const m = await import('/js/sound.js'); if (f === 'rain') m.weather(1, false); else { m.weather(0, true); if (f === 'music') m.toggle('music'); else m.sfx(f, 'iris'); } await new Promise((r) => setTimeout(r, ms)); const d = new Float32Array(window.ear.fftSize); window.ear.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }, [f, ms]);
      await p.evaluate(() => { for (let i = 0; i < 9999; i++) clearInterval(i); });
      const l = {}; await loud('none', 4000); for (const n of names) { l[n] = await loud(n, ['train', 'thunder', 'van'].includes(n) ? 1900 : 420); await p.waitForTimeout(n === 'train' ? 5000 : n === 'thunder' ? 3500 : 700); } l.rain = await loud('rain', 2500);
      // music: every mood starts a piece of its own that can be heard
      const m = await (await b.newContext()).newPage(), songs = new Set(); await m.addInitScript(() => { const c = DynamicsCompressorNode.prototype.connect; DynamicsCompressorNode.prototype.connect = function (to) { const a = this.context.createAnalyser(); a.fftSize = 32768; c.call(this, a); window.ear = a; return c.call(this, to); }; localStorage.setItem('tertius.sound', 'off'); });
      await m.goto(url); await m.mouse.click(5, 300); for (const x of ['title', 'night', 'desk', 'bar', 'tense', 'hall', 'street', 'home', 'end']) { const [song, max] = await m.evaluate(async (x) => { const s = await import('/js/sound.js'); s.mood(x); await new Promise((r) => setTimeout(r, 4600)); const d = new Float32Array(window.ear.fftSize); window.ear.getFloatTimeDomainData(d); return [s.playing(), Math.max(...d.map(Math.abs))]; }, x); assert.ok(song, `mood ${x} is silent`); songs.add(song); assert.ok(max > .006 && max < .9, `music ${song}: ${max}`); } assert.ok(songs.size >= 6, `only ${[...songs]}`);
      for (const n of [...names, 'rain']) assert.ok(l[n] > .008 && l[n] < 1, `sound ${n}: ${l[n]}`);
      const q = await (await b.newContext({ reducedMotion: 'reduce' })).newPage(); await q.goto(url); await q.waitForTimeout(1200); const shot = () => q.evaluate(() => document.getElementById('scene').toDataURL()); const one = await shot(); await q.waitForTimeout(500); assert.equal(await shot(), one, 'reduced motion: the picture stands still');
      const o = await b.newContext(), w = await o.newPage(); await w.goto(url); await w.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await w.waitForTimeout(800); await o.setOffline(true); await w.reload(); await w.locator('[data-k=new]').click(); await w.locator('[data-k=skipfilm]').click(); await w.locator('[data-k=begin]').click(); await w.locator('[data-k=say]').waitFor();
    },
    // a phone gets a note, not the game
    phone: async () => {
      const x = await b.newContext({ ...devices['Pixel 5'], locale: 'cs-CZ' }), p = await x.newPage(), bad = []; p.on('pageerror', (e) => bad.push(String(e))); await p.goto(url); await p.locator('.note').waitFor(); await p.waitForTimeout(900);
      assert.equal(await p.locator('[data-k=new]').count(), 0); assert.ok(await p.locator('[data-k=send]').isVisible()); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'phone-1-note.png') });
      await p.locator('[data-k="lang:en"]').tap(); assert.match(await p.locator('.note').textContent(), /computer/); assert.deepEqual(bad, []);
    },
    // the first case with the keyboard only: Enter goes on, numbers and Tab choose
    keys: async () => {
      const p = await (await b.newContext({ viewport: { width: 1280, height: 800 }, locale: 'en-GB' })).newPage(), bad = []; p.on('pageerror', (e) => bad.push(String(e))); const key = (x) => p.keyboard.press(x), has = (q) => p.locator(q).count();
      await p.goto(url); await p.locator('[data-k=new]').focus(); await key('Enter'); await p.locator('.reel').waitFor(); for (let i = 0; i < 40 && !(await has('.leaf')); i++) { await key('Enter'); await p.waitForTimeout(120); } await p.locator('.leaf').waitFor(); await key('Enter'); await p.locator('[data-k=say]').waitFor();
      for (let i = 0; i < 80 && !(await has('[data-k=accept]')); i++) { await key('Enter'); await p.waitForTimeout(130); } await key('1'); await p.locator('.spot').first().waitFor(); for (const x of ['1', '2', '3']) await key(x); assert.equal(await has('.spot.seen'), 3); await key('Enter');
      for (const id of ['button', 'never']) { await p.locator(`[data-k="mark:${id}"]`).focus(); await key('Enter'); } assert.equal(await has('.found li'), 1); await p.locator('[data-k="go:hearing"]').focus(); await key('Enter'); await p.locator('[data-k^="ask:"]').first().waitFor(); await key('1'); for (const x of ['then', 'heard']) { await p.locator(`[data-k=${x}]`).waitFor(); await key('1'); }
      await p.locator('[data-k=close]').waitFor(); await p.waitForTimeout(300); await p.locator('[data-k=close]').focus(); await key('Enter'); await p.locator('.verdict').waitFor(); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1');
      for (let i = 0; i < 40 && !(await has('.letter')); i++) { await key('Tab'); const id = await p.evaluate(() => document.activeElement?.dataset?.k || ''); if (/^set:(coat:milo|loss:none|reason:proof)$/.test(id)) await key('Space'); if (id === 'seal') { await key('Enter'); await p.waitForTimeout(800); } }
      assert.ok(await has('.letter')); for (let i = 0; i < 30 && !(await has('.ledger')); i++) { await key('Enter'); await p.waitForTimeout(90); } await key('Enter'); await p.locator('.folder').waitFor(); assert.deepEqual(bad, []);
    },
    // the whole story, split so that the parts can run side by side
    desktop: () => play('desktop', { width: 1440, height: 900 }, 'cs-CZ', 0, 1, true), small: () => play('small', { width: 760, height: 700 }, 'cs-CZ', 1, 3), laptop: () => play('laptop', { width: 1280, height: 720 }, 'en-GB', 2, 5), wide: () => play('wide', { width: 1920, height: 1080 }, 'cs-CZ', 5, 8),
    long: () => play('long', { width: 1280, height: 720 }, 'cs-CZ', 8, 11), narrow: () => play('narrow', { width: 760, height: 700 }, 'en-GB', 10, 12), last: () => play('last', { width: 1280, height: 720 }, 'cs-CZ', 11, END),
  };
  /** Plays cases from..to-1 (END = to the end) with the mouse, looking at every screen on the way. slow also waits for all the movement. */
  async function play(name, viewport, locale, from, to, slow) {
    if (SWAP) locale = locale === 'en-GB' ? 'cs-CZ' : 'en-GB';
    const x = await b.newContext({ viewport, locale, hasTouch: false, reducedMotion: slow ? 'no-preference' : 'reduce' }), p = await x.newPage(), bad = [];
    p.on('pageerror', (e) => bad.push(String(e))); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); p.on('response', (r) => r.status() >= 400 && bad.push(r.url()));
    const k = async (id) => { await p.locator(`[data-k="${id}"]`).first().click({ timeout: 8000 }); await p.waitForFunction(() => !document.querySelector('.sent')); }, has = (q) => p.locator(q).count(); let n = 0;
    const all = async () => { if (!slow) return p.waitForTimeout(60); await p.waitForTimeout(1050); await p.waitForFunction(() => !document.querySelector('#app .w:not(.on)'), null, { timeout: 30000 }); };
    const look = async (id) => {
      await p.waitForFunction(() => !document.body.matches('.loading')); await p.waitForTimeout(slow ? 300 : 90);
      const o = await p.evaluate(() => { const box = (e) => e.getBoundingClientRect(), hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 3 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 3, says = document.querySelector('.says'), wide = innerWidth >= 900;
        return { over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('button,p,h1,h2,h3,dt,dd,blockquote')].filter((e) => !e.matches('.vh') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.clientWidth).map((e) => e.textContent.slice(0, 40)), small: [...document.querySelectorAll('button')].filter((e) => { const r = box(e); return r.height && r.height < 28; }).map((e) => e.textContent),
          cover: document.querySelector('.looking .tip') ? [...document.querySelectorAll('.spot i, .trace')].filter((e) => hit(box(document.querySelector('.looking .tip')), box(e))).map((e) => e.parentElement.textContent) : says && wide ? [...document.querySelectorAll('.table > *, #bar > *')].filter((e) => hit(box(says), box(e))).map((e) => `${e.className} ${e.textContent.slice(0, 30)}`) : [], faint: [...document.querySelectorAll('.bubble,.letter,.tip')].filter((e) => getComputedStyle(e).opacity !== '1' || (getComputedStyle(e).borderImageSource !== 'none' && !getComputedStyle(e).borderImageSlice.includes('fill'))).length, raw: /\[object|undefined|NaN|\{\w+\}|\[\[/.exec(document.body.innerText)?.[0] }; });
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}-${++n}-${id}.png`) });
      assert.ok(o.over <= 0, `${name} ${id}: sideways scroll ${o.over}`); assert.deepEqual(o.cut, [], `${name} ${id}: cut text`); assert.deepEqual(o.small, [], `${name} ${id}: tiny buttons`); assert.deepEqual(o.cover, [], `${name} ${id}: the bubble covers something`); assert.equal(o.faint, 0, `${name} ${id}: see-through paper`); assert.equal(o.raw, undefined, `${name} ${id}: raw text ${o.raw}`);
    };
    const pixels = () => p.evaluate(() => { const c = document.getElementById('scene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let red = 0, brown = 0, n = 0, h = 0; for (let i = 0; i < d.length; i += 28) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]]; n++; h = (h * 31 + r + g + b) | 0; if (r - g > 60 && g < 125) (r - g > 90 || g < 40 ? red++ : brown++); } return { red: red / n, brown: brown / n, h }; });
    // the picture moves, grey rules, red comes a long way behind, brown after that
    const alive = async (id) => { const a = await pixels(); assert.ok(a.red < .05 && a.brown < .012, `${name} ${id}: too much colour ${JSON.stringify(a)}`); if (!slow) return; await p.waitForTimeout(400); assert.notEqual(a.h, (await pixels()).h, `${name} ${id}: nothing moves`); };
    await p.goto(url); await p.evaluate(() => document.fonts.ready); assert.equal(await p.getAttribute('html', 'lang'), locale.slice(0, 2)); await p.waitForTimeout(700); await look('title'); await alive('title');
    if (slow) {
      for (const q of ['.phone', 'footer button', '.title h1']) { const off = await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.left + r.width / 2 - document.documentElement.clientWidth / 2; }, q); assert.ok(Math.abs(off) < 14, `${name}: ${q} is ${off} px off the middle`); }
      assert.deepEqual(await p.locator('.langs button').allTextContents(), ['EN', 'CS']); await k('support'); await look('support'); await k('shut'); await k('ends'); assert.equal(await p.locator('.shelf li').count(), 17); assert.equal(await p.locator('.shelf b').count(), 0); await look('ends-none'); await k('shut'); await k('toggle:music'); assert.equal(await p.getAttribute('[data-k="toggle:music"]', 'aria-pressed'), 'false'); await k('toggle:music');
    }
    if (from) { await p.evaluate(async (n) => { const c = (await import('/js/cases/index.js')).default, R = await import('/js/rules.js'), s = R.newGame(n * 31); s.money = 6000; s.n = n; s.flags = n > 3 ? { rufusBroke: true, darioListed: true } : { coatDario: true }; s.log = c.slice(0, n).map((x) => ({ case: x.id, declined: false, p: x.reasons[0].p, reason: x.reasons[0].id, overturned: false })); localStorage.setItem('tertius.save', JSON.stringify(s)); }, from); await p.reload(); await k('continue'); } else await k('new');
    for (let i = from; i < to; i++) {
      const id = (s) => `${i}-${s}`;
      for (let j = 0; await has('[data-k=film]'); j++) { await all(); await look(id(`film${j}`)); await alive(`film${j}`); await k('film'); }
      if (await has('[data-k=begin]')) { if (i) { await k('binder'); assert.equal(await has('.pages button'), i); await look(id('binder')); await k('page:0'); await look(id('binder0')); await k('shutBinder'); } await look(id('day')); await alive('day'); await k('begin'); for (let j = 0; await has('[data-k=say]'); j++) { await all(); await look(id(`call${j}`)); if (!j) await alive('call'); await k('say'); } }
      await look(id('cover')); await k('meet'); for (let j = 0; await has('[data-k=next]'); j++) { await all(); await look(id(`arrival${j}`)); if (!j) await alive('arrival'); await k('next'); }
      await all(); await look(id('terms')); if (!i) { await k('decline'); await k('shut'); await p.waitForTimeout(300); } await k('accept');
      if (await has('.spot')) { await look(id('look')); await alive('look'); for (const q of await p.locator('.spot').evaluateAll((e) => e.map((x) => x.dataset.k))) await k(q); await look(id('looked')); await k('open'); }
      await look(id('file')); await alive('file'); for (;;) { const q = p.locator('[data-k^="buy:"]:not([disabled])'); if (!i || !await q.count()) break; await q.first().click(); }
      const links = await p.evaluate(async (n) => (await import('/js/cases/index.js')).default[n].links.map((l) => [l.a, l.b]), i); let found = 0; for (const [a, c] of links) if (await has(`[data-k="mark:${a}"]`) && await has(`[data-k="mark:${c}"]`)) { await k(`mark:${a}`); await k(`mark:${c}`); found++; }
      assert.equal(await has('.found li'), found); assert.ok(found, 'no contradiction'); await look(id('linked')); if (i === from) { await p.reload(); await k('continue'); assert.equal(await has('.found li'), found, 'save and load'); }
      await k('go:hearing'); await all(); await look(id('hearing'));
      for (let q = 0; q < 12; q++) { const a = p.locator('[data-k^="ask:"]'); if (await a.count()) { await a.last().click(); await p.waitForFunction(() => !document.querySelector('.sent')); await all(); await look(id(`answer${q}`)); await k('then'); await all(); assert.ok(await p.locator('.react').isVisible(), 'who reacts to whom'); await look(id(`butts${q}`)); await k('heard'); } if (await has('[data-k=turn]')) await k('turn'); else break; }
      await all(); await look(id('asked')); await k('close'); if (await has('[data-k^="offer:"]')) { await all(); await look(id('offer')); await k('offer:tell'); }
      assert.ok(await p.locator('[data-k=seal]').isDisabled()); for (const f of await p.locator('.verdict fieldset').all()) await f.locator('.opt').nth(i % 2).click(); await look(id('verdict')); await k('seal'); await p.waitForTimeout(slow ? 800 : 60);
      if (await has('[data-k="explain:explain"]')) { await look(id('explain')); await k('explain:explain'); }
      for (let j = 0; await has('[data-k=letter]'); j++) { await all(); if (slow) await p.waitForTimeout(900); await look(id(`letter${j}`)); await alive('letter'); await k('letter'); } await look(id('ledger')); await k('onward');
    }
    if (to === END) { assert.ok(await has('[data-k=film]'), 'a cutscene before the ending'); for (let j = 0; await has('[data-k=film]'); j++) { await p.waitForTimeout(300); await all(); await look(`film-end${j}`); await alive(`film-end${j}`); await k('film'); assert.ok(j < 5); } await look('end'); await alive('end'); assert.ok(await has('.fates li')); assert.equal(await has('.laws li'), END); assert.equal(await has('.fate .emblem'), 3); await k('binder'); assert.equal(await has('.pages button'), END); await look('binder-end'); await k('shutBinder'); await k('home'); await k('ends'); assert.equal(await p.locator('.shelf b').count(), 3); await look('ends-some'); await k('shut'); await k('continue'); }
    if (await has('[data-k=skipfilm]')) await k('skipfilm');
    await k('menu'); await k(`lang:${locale.startsWith('cs') ? 'en' : 'cs'}`); await look('menu'); await k('shut'); assert.equal(await p.getAttribute('html', 'lang'), locale.startsWith('cs') ? 'en' : 'cs');
    if (to !== END && await has('[data-k=meet]')) { await k('meet'); while (await has('[data-k=next]')) await k('next'); await k('decline'); await k('yes'); await p.waitForSelector('.letter'); await look('declined'); }
    assert.deepEqual(bad, [], name); await x.close();
  }
  assert.ok(!ONLY || PARTS[ONLY], `parts: ${Object.keys(PARTS)}`); for (const part of ONLY ? [ONLY] : Object.keys(PARTS)) await PARTS[part]();
  await b.close(); srv.close(); console.log(`ok: ${ONLY || 'everything'}`);
})().catch((e) => { console.error(e); process.exit(1); });
