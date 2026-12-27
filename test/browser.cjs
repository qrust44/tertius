// Plays the case in a real browser on a desktop, a small laptop and a phone, in both languages. Run: npm test
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert/strict');
const ROOT = path.join(__dirname, '..'), SHOTS = process.env.SHOTS, TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url === '/' ? 'index.html' : decodeURI(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
(async () => {
  const v = JSON.parse(read('version.json')).version, sw = read('sw.js');
  assert.equal(JSON.parse(read('package.json')).version, v); assert.ok(read('js/ui.js').includes(`'${v}'`) && sw.includes(`tertius-${v}'`), 'versions differ');
  const core = JSON.parse(sw.match(/CORE = (\[.*?\]);/)[1]);
  for (const f of core) assert.ok(f === './' || fs.existsSync(path.join(ROOT, f)), f);
  for (const d of ['css', 'js', 'js/cases', 'img', 'fonts']) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.includes('.') && !f.startsWith('LICENSE')) assert.ok(core.includes(`${d}/${f}`), `${d}/${f} missing in sw.js`);
  await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch();
  const run = async (name, viewport, locale, dpr) => {
    const x = await b.newContext({ viewport, locale, deviceScaleFactor: dpr, hasTouch: name === 'phone' }), p = await x.newPage(), bad = [];
    p.on('pageerror', (e) => bad.push(String(e))); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); p.on('response', (r) => r.status() >= 400 && bad.push(r.url()));
    const k = (id) => p.locator(`[data-k="${id}"]`).first().click(); let n = 0;
    const look = async (id) => {
      await p.waitForTimeout(120);
      const o = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, cut: [...document.querySelectorAll('button,p,h1,h2,h3,dt,dd,blockquote')].filter((e) => e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline' && e.clientWidth).map((e) => e.textContent.slice(0, 40)), small: [...document.querySelectorAll('button')].filter((e) => { const r = e.getBoundingClientRect(); return r.height && r.height < 30; }).map((e) => e.textContent) }));
      assert.ok(o.over <= 0, `${name} ${id}: sideways scroll ${o.over}`); assert.deepEqual(o.cut, [], `${name} ${id}: cut text`); assert.deepEqual(o.small, [], `${name} ${id}: tiny buttons`);
      if (SHOTS) await p.screenshot({ path: path.join(SHOTS, `${name}-${++n}-${id}.png`), fullPage: name === 'phone' });
    };
    await p.goto(url); await p.evaluate(() => document.fonts.ready); assert.equal(await p.getAttribute('html', 'lang'), locale.slice(0, 2)); await look('title');
    assert.deepEqual(await p.locator('.langs button').allTextContents(), ['English', 'Čeština']);
    await k('support'); await look('support'); await k('shut'); await k('new'); await look('arrival'); await k('next'); await k('accept'); await look('file');
    await k('mark:stall'); await k('mark:door'); await k('mark:stall'); await k('mark:lines'); await k('mark:door'); await k('mark:bumper'); await k('buy'); await k('mark:nostop'); await k('mark:stopped'); await k('mark:stall'); await k('mark:van'); await look('linked');
    await p.reload(); await k('continue'); assert.equal(await p.locator('.found li').count(), 4, 'save and load');
    await k('go:hearing'); await look('hearing'); await k('ask:i-door'); await look('caught'); await k('go:file'); await k('go:hearing'); await k('ask:t-stop'); await k('ask:i-van'); await look('hearing-end');
    await k('close'); await look('offer'); await k('offer:tell'); await look('verdict-empty'); assert.ok(await p.locator('[data-k=seal]').isDisabled());
    await k('set:share:80'); await k('set:damage:12500'); await k('set:duty:van'); await k('set:reason:share'); await look('verdict'); await k('seal'); await p.waitForSelector('.letter'); await look('after');
    await k('menu'); await k('lang:en'); await look('menu'); await k('shut'); assert.equal(await p.getAttribute('html', 'lang'), 'en');
    // the same with the keyboard only
    await k('home'); await k('restart'); await k('yes'); await p.keyboard.press('1'); await p.keyboard.press('1'); await p.locator('[data-k="go:hearing"]').waitFor(); await p.keyboard.press('1'); await p.locator('[data-k="ask:i-when"]').focus(); await p.keyboard.press('Enter'); await p.locator('blockquote').waitFor();
    await k('close'); await p.keyboard.press('2'); await p.locator('.verdict').waitFor(); assert.equal(await p.evaluate(() => document.activeElement.tagName), 'H1');
    for (let i = 0; i < 60 && !(await p.locator('.letter').count()); i++) { await p.keyboard.press('Tab'); const id = await p.evaluate(() => document.activeElement?.dataset?.k || ''); if (/^(set:share:50|set:damage:18000|set:duty:pay|set:reason:rule)$/.test(id)) await p.keyboard.press('Space'); if (id === 'seal') { await p.keyboard.press('Enter'); await p.waitForTimeout(800); } }
    assert.ok(await p.locator('.letter').count(), 'keyboard only');
    await k('new'); await k('next'); await k('decline'); await k('yes'); await p.waitForSelector('.letter'); await look('declined');
    assert.deepEqual(bad, [], name); await x.close();
  };
  await Promise.all([run('desktop', { width: 1440, height: 900 }, 'cs-CZ', 1), run('laptop', { width: 1280, height: 720 }, 'en-GB', 1), run('phone', { width: 360, height: 740 }, 'cs-CZ', 2)]);
  await b.close(); srv.close(); console.log('ok: played on desktop, laptop and phone, by mouse, touch size and keyboard');
})().catch((e) => { console.error(e); process.exit(1); });
