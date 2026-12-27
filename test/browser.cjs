// Plays the case in a real browser on a desktop, a small laptop and a phone, in both languages. Run: npm test
const { chromium, devices } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '..'), SHOTS = process.env.SHOTS, TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : decodeURI(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const ONLY = process.argv[2];   // node test/browser.cjs [sound|desktop|laptop|small|phone]: one part only
(async () => {
  const v = JSON.parse(read('version.json')).version, sw = read('sw.js');
  assert.equal(JSON.parse(read('package.json')).version, v); assert.ok(read('js/ui.js').includes(`'${v}'`) && sw.includes(`tertius-${v}'`), 'versions differ');
  const core = JSON.parse(sw.match(/CORE = (\[.*?\]);/)[1]);
  for (const f of core) assert.ok(f === './' || fs.existsSync(path.join(ROOT, f)), f);
  for (const d of ['css', 'js', 'js/cases', 'img', 'fonts']) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.includes('.') && !f.startsWith('LICENSE')) assert.ok(core.includes(`${d}/${f}`), `${d}/${f} missing in sw.js`);
  await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  // sound: every noise, the rain and the music really come out, and none of them is painfully loud
  const listen = async () => {
    const p = await (await b.newContext()).newPage(); await p.addInitScript(() => { const c = DynamicsCompressorNode.prototype.connect; DynamicsCompressorNode.prototype.connect = function (to) { const a = this.context.createAnalyser(); a.fftSize = 32768; c.call(this, a); window.ear = a; return c.call(this, to); }; localStorage.setItem('tertius.music', 'off'); });
    await p.goto(url); await p.mouse.click(5, 300); const names = ['voice', 'click', 'slide', 'hangup', 'paper', 'pencil', 'stamp', 'coin', 'steps', 'ring', 'pickup', 'train', 'thunder', 'van'];
    const loud = (f, ms) => p.evaluate(async ([f, ms]) => { const m = await import('/js/sound.js'); if (f === 'rain') m.weather(1, false); else { m.weather(0, true); if (f === 'music') m.toggle('music'); else m.sfx(f, 'iris'); } await new Promise((r) => setTimeout(r, ms)); const d = new Float32Array(window.ear.fftSize); window.ear.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }, [f, ms]);
    await p.evaluate(() => { for (let i = 0; i < 9999; i++) clearInterval(i); });
    const v = {}; await loud('none', 4000); v.silence = await loud('none', 200); for (const n of names) { v[n] = await loud(n, ['train', 'thunder', 'van'].includes(n) ? 1900 : 420); await p.waitForTimeout(n === 'train' ? 5000 : n === 'thunder' ? 3500 : 700); } v.rain = await loud('rain', 2500);
    if (SHOTS) console.log(JSON.stringify(v, (k, x) => (typeof x === 'number' ? +x.toFixed(3) : x))); for (const n of [...names, 'rain']) assert.ok(v[n] > .008 && v[n] < 1, `sound ${n}: ${v[n]}`);
    const q = await (await b.newContext({ reducedMotion: 'reduce' })).newPage(); await q.goto(url); await q.waitForTimeout(1200); const shot = () => q.evaluate(() => document.getElementById('scene').toDataURL()); const one = await shot(); await q.waitForTimeout(500); assert.equal(await shot(), one, 'reduced motion: the picture stands still');
    // offline after the first visit
    const o = await b.newContext(), w = await o.newPage(); await w.goto(url); await w.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await w.waitForTimeout(800); await o.setOffline(true); await w.reload(); await w.locator('[data-k=new]').click(); await w.locator('[data-k=say]').waitFor();
  };
  // a phone gets a note, not the game
  const phone = async () => {
    const x = await b.newContext({ ...devices['Pixel 5'], locale: 'cs-CZ' }), p = await x.newPage(), bad = []; p.on('pageerror', (e) => bad.push(String(e))); await p.goto(url); await p.locator('.note').waitFor(); await p.waitForTimeout(900);
    assert.equal(await p.locator('[data-k=new]').count(), 0); assert.ok(await p.locator('[data-k=send]').isVisible()); assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (SHOTS) await p.screenshot({ path: path.join(SHOTS, 'phone-1-note.png') });
    await p.locator('[data-k="lang:en"]').tap(); assert.match(await p.locator('.note').textContent(), /computer/); assert.deepEqual(bad, []);
  };
  const run = async (name, viewport, locale, dpr) => {
    if (ONLY && ONLY !== name) return;
    const x = await b.newContext({ viewport, locale, deviceScaleFactor: dpr, hasTouch: false }), p = await x.newPage(), bad = [];
    p.on('pageerror', (e) => bad.push(String(e))); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); p.on('response', (r) => r.status() >= 400 && bad.push(r.url()));
    const k = async (id) => { await p.locator(`[data-k="${id}"]`).first().click(); await p.waitForFunction(() => !document.querySelector('.sent')); }; let n = 0;
    const look = async (id) => {
      await p.waitForTimeout(260);
      const o = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('button,p,h1,h2,h3,dt,dd,blockquote')].filter((e) => !e.matches('.vh') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.clientWidth).map((e) => e.textContent.slice(0, 40)), small: [...document.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 30; }).map((e) => e.textContent) }));
      assert.ok(o.over <= 0, `${name} ${id}: sideways scroll ${o.over}`); assert.deepEqual(o.cut, [], `${name} ${id}: cut text`); assert.deepEqual(o.small, [], `${name} ${id}: tiny buttons`);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}-${++n}-${id}.png`) });
    };
    const pixels = () => p.evaluate(() => { const c = document.getElementById('scene'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let red = 0, brown = 0, n = 0, h = 0; for (let i = 0; i < d.length; i += 28) { const [r, g, b] = [d[i], d[i + 1], d[i + 2]]; n++; h = (h * 31 + r + g + b) | 0; if (r - g > 60 && g < 125) (r - g > 90 || g < 40 ? red++ : brown++); } return { red: red / n, brown: brown / n, h }; });
    // the picture moves, grey rules, red comes a long way behind, brown after that
    const alive = async (id) => { const a = await pixels(); await p.waitForTimeout(400); const c = await pixels(); assert.notEqual(a.h, c.h, `${name} ${id}: nothing moves`); assert.ok(c.red < .05 && c.brown < .012, `${name} ${id}: too much colour ${JSON.stringify(c)}`); };
    const all = () => p.waitForFunction(() => !document.querySelector('#app .w:not(.on)'));
    await p.goto(url); await p.evaluate(() => document.fonts.ready); assert.equal(await p.getAttribute('html', 'lang'), locale.slice(0, 2)); await p.waitForTimeout(1500); await look('title'); await alive('title');
    for (const q of ['.phone', 'footer button', '.title h1']) { const off = await p.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return r.left + r.width / 2 - document.documentElement.clientWidth / 2; }, q); assert.ok(Math.abs(off) < 14, `${name}: ${q} is ${off} px off the middle`); }
    assert.deepEqual(await p.locator('.langs button').allTextContents(), ['EN', 'CS']);
    if (name === 'desktop') { await p.waitForTimeout(31000); await look('title-end'); }
    await k('support'); await look('support'); await k('shut'); await k('toggle:music'); assert.equal(await p.getAttribute('[data-k="toggle:music"]', 'aria-pressed'), 'false'); await k('toggle:music');
    await k('new'); await p.locator('[data-k=say]').waitFor(); await all(); await look('call'); await alive('call'); for (let i = 0; i < 6; i++) await k('say'); await p.locator('[data-k=next]').waitFor(); await p.waitForTimeout(1600); await look('arrival'); await alive('arrival'); for (let i = 0; i < 4; i++) await k('next'); await all(); await look('terms'); await k('decline'); await k('shut'); await p.waitForTimeout(300); assert.equal(await p.locator('[data-k=accept]').evaluate((e) => getComputedStyle(e).opacity), '1', 'slips come back after No'); await k('accept'); await p.waitForTimeout(700); await look('file'); await alive('file');
    await k('mark:stall'); await k('mark:door'); await k('mark:stall'); await k('mark:lines'); await k('mark:door'); await k('mark:bumper'); await k('buy'); await k('mark:nostop'); await k('mark:stopped'); await k('mark:stall'); await k('mark:van'); await look('linked');
    await p.reload(); await k('continue'); assert.equal(await p.locator('.found li').count(), 4, 'save and load');
    await k('go:hearing'); await all(); await look('hearing'); await k('ask:i-door'); await p.waitForTimeout(2200); await look('caught'); await k('then'); await p.waitForTimeout(1800); await look('butts-in'); await k('heard'); await k('go:file'); await k('go:hearing'); await k('turn'); await look('theo'); await k('ask:t-stop'); await k('then'); await k('heard'); await k('turn'); await k('ask:i-van'); await k('then'); await k('heard'); await all(); await look('hearing-end');
    await k('close'); await all(); await look('offer'); await k('offer:tell'); await look('verdict-empty'); assert.ok(await p.locator('[data-k=seal]').isDisabled());
    await k('set:share:80'); await k('set:damage:12500'); await k('set:duty:van'); await k('set:reason:share'); await look('verdict'); await k('seal'); await p.waitForSelector('.letter'); await all(); await look('letter'); await alive('letter');
    const post = async () => { for (let i = 0; i < 12 && await p.locator('[data-k=letter]').count(); i++) await k('letter'); await p.waitForSelector('.ledger'); };
    await post(); await look('ledger'); await k('menu'); await k('lang:en'); await look('menu'); await k('shut'); assert.equal(await p.getAttribute('html', 'lang'), 'en');
    // the same with the keyboard only
    const key = (x) => p.keyboard.press(x);
    await k('home'); await k('restart'); await k('yes'); await p.locator('[data-k=skip]').waitFor(); await k('skip'); for (let i = 0; i < 40 && await p.locator('[data-k=next]').count(); i++) { await key('Enter'); await p.waitForTimeout(120); } await key('1'); await p.locator('[data-k="go:hearing"]').waitFor(); await key('1'); await p.locator('[data-k="ask:i-when"]').focus(); await key('Enter'); for (const x of ['then', 'heard']) { await p.locator(`[data-k=${x}]`).waitFor(); await key('1'); }
    await k('close'); await key('2'); await p.locator('.verdict').waitFor(); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1');
    for (let i = 0; i < 60 && !(await p.locator('.letter').count()); i++) { await key('Tab'); const id = await p.evaluate(() => document.activeElement?.dataset?.k || ''); if (/^(set:share:50|set:damage:18000|set:duty:pay|set:reason:rule)$/.test(id)) await key('Space'); if (id === 'seal') { await key('Enter'); await p.waitForTimeout(800); } }
    assert.ok(await p.locator('.letter').count(), 'keyboard only'); for (let i = 0; i < 30 && !(await p.locator('.ledger').count()); i++) await key('Enter');
    await k('retry'); for (let i = 0; i < 4; i++) await k('next'); await k('decline'); await k('yes'); await p.waitForSelector('.letter'); await post(); await look('declined');
    assert.deepEqual(bad, [], name); await x.close();
  };
  await Promise.all([ONLY && ONLY !== 'sound' ? 0 : listen(), run('desktop', { width: 1440, height: 900 }, 'cs-CZ', 1), run('laptop', { width: 1280, height: 720 }, 'en-GB', 1), run('small', { width: 760, height: 700 }, 'cs-CZ', 1), ONLY && ONLY !== 'phone' ? 0 : phone()]);
  await b.close(); srv.close(); console.log('ok: played on computer screens of three sizes, by mouse and keyboard');
})().catch((e) => { console.error(e); process.exit(1); });
