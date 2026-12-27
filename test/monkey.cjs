// A monkey in the office: clicks anything, twice, at the wrong moment, presses keys, writes rubbish, reloads, goes back and spoils the save. Nothing may break and nobody may get stuck.
// NIGHT=1 lets them begin in the evening before one of the first two nights. Run: node test/monkey.cjs [first seed] [how many monkeys] [seconds]. A failure prints the seed and the last steps.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : decodeURI(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain', 'cache-control': 'max-age=600' }); fs.createReadStream(f).pipe(r); });
const [FIRST = 1, MANY = 3, SECS = 45] = process.argv.slice(2).map(Number);
(async () => {
  await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), bad = [], sum = { steps: 0, reloads: 0, ends: 0, spoiled: 0, screens: new Set(), cases: new Set() };
  const R = await import('../js/rules.js'), cases = (await import('../js/cases/index.js')).default;
  /** A random game played by the rules up to some moment, so that monkeys start everywhere in the story, every fourth one near its end. */
  const begun = (seed, rnd) => { let s = R.newGame(seed * 7919); const to = process.env.NIGHT ? 1 + seed % 2 : seed % 4 === 1 ? cases.length : rnd(cases.length + 1); for (let i = 0; i < 9000 && s.phase !== 'end' && (s.n < to || (to === cases.length)); i++) { const as = s.phase === 'verdict' ? [...R.verdicts(s, cases[s.n])].map((v) => ({ t: 'verdict', ...v, ...(rnd(2) ? { words: '<b>Who</b> $& $1 & "pays"' } : {}) })) : R.actions(s, cases).filter((a) => a.t !== 'decline' || !rnd(9)); s = R.act(s, as[rnd(as.length)], cases); if (process.env.NIGHT && s.phase === 'after' && s.n === to - 1) break; if (s.phase === 'arrival' && s.n === cases.length - 1 && to === cases.length && seed % 8 !== 1) break; } return s; };
  const one = async (seed) => {
    let h = seed * 2654435761 >>> 0; const rnd = (n) => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h % n; };
    const calm = seed % 3 !== 0, size = [[1280, 720], [760, 700], [1920, 1080], [1024, 768]][seed % 4], x = await b.newContext({ viewport: { width: size[0], height: size[1] }, locale: seed % 2 ? 'cs-CZ' : 'en-GB', reducedMotion: calm ? 'reduce' : 'no-preference', acceptDownloads: true }), p = await x.newPage(), trail = [];
    let dead = false; const fail = (w) => { if (dead) return; dead = true; bad.push(`monkey ${seed}: ${w}\n  ${trail.slice(-14).join(' > ')}`); };
    p.on('pageerror', (e) => fail(String(e.stack || e).slice(0, 400))); p.on('console', (m) => m.type() === 'error' && fail(`console: ${m.text()}`)); p.on('response', (r) => r.status() >= 400 && fail(`missing ${r.url()}`)); p.on('popup', (q) => q.close().catch(() => {}));
    // links to the outside are not for monkeys; nothing leaves this machine
    await x.route((u) => u.hostname !== 'localhost', (r) => r.abort()); await p.addInitScript(() => { addEventListener('click', (e) => { if (e.target.closest?.('a')) e.preventDefault(); }, true); });
    if (seed % 5) { const s = begun(seed, rnd); trail.push(`begins at ${s.n} ${s.phase}`); await p.addInitScript((s) => { if (!localStorage.getItem('tertius.save')) localStorage.setItem('tertius.save', s); }, JSON.stringify(s)); }
    await p.goto(url); const until = Date.now() + SECS * 1000; let still = 0, last = false;
    // half of the monkeys push on through the story, the rest really do anything
    const push = seed % 8 < 4;
    while (!dead && Date.now() < until) {
      sum.steps++; const dice = rnd(100); if (!rnd(calm ? 9 : 3)) await p.waitForTimeout(rnd(calm ? 80 : 700));   // sometimes even a monkey waits for what it has done
      try {
        if (dice < 74) {
          const did = await p.evaluate(({ r, r2, push, twice }) => {
            const open = document.querySelector('dialog[open]'), all = [...(open || document).querySelectorAll('[data-k],[data-hot],[data-item],[data-goal]')].filter((e) => !e.disabled && e.getClientRects().length); if (!all.length) return 'nothing';
            const dull = /^(menu|radio|tune|toggle|lang|leave|home|restart|binder|page|ends|support|copy|send|decline|notebook|paper|around|whatif|things|nightplay|turn|shutBinder|chapter|revisit|rewrite|comehome)/, go = all.some((e) => e.dataset.k === 'continue'), keen = all.filter((e) => !dull.test(e.dataset.k || '') && !(go && e.dataset.k === 'new')), l = push && keen.length && r2 % 12 ? keen : all, e = l[r % l.length], id = e.dataset.k || Object.values(e.dataset)[0]; e.click(); if (twice) e.click(); if (twice > 1) { const o = document.querySelectorAll('[data-k]'); o[r2 % o.length]?.click(); } return id + (twice ? '*' : '');
          }, { r: rnd(1e6), r2: rnd(1e6), push, twice: rnd(8) ? 0 : 1 + rnd(2) }); trail.push(did);
        } else if (dice < 84) { const k = ['Enter', ' ', 'Escape', 'Tab', '1', '2', '3', '4', '9', 'Backspace', 'ArrowDown', 'Enter'][rnd(12)]; trail.push(`[${k}]`); await p.keyboard.press(k); }
        else if (dice < 90) { trail.push('point'); await p.mouse.click(rnd(size[0]), rnd(size[1]), { clickCount: 1 + rnd(3) }); }
        else if (dice < 95) { const junk = ['<img src=x onerror=alert(1)>', '{words}{n}', '\u0000\u202e💥👩‍👩‍👧', 'W'.repeat(3000), '   ', '"\'`&amp;</textarea><script>throw 1</script>', '[[never|x]]', '$& $1 \\'][rnd(8)], n = await p.evaluate((j) => { const e = document.querySelector('textarea') || document.querySelector('#app input'); if (!e) return 0; e.value = e.maxLength > 0 ? j.slice(0, e.maxLength) : j; e.dispatchEvent(new Event('input', { bubbles: true })); return 1; }, junk); if (n) trail.push(`wrote ${junk.slice(0, 12)}`); }
        else if (dice < 97) { trail.push('RELOAD'); sum.reloads++; await p.reload(); }
        else if (dice < 98) { size[0] = 760 + rnd(1200); size[1] = 560 + rnd(600); trail.push(`${size}`); await p.setViewportSize({ width: size[0], height: size[1] }); }
        else if (dice < 99) { trail.push('BACK'); await p.goto(`${url}?${rnd(9)}`); await p.goBack().catch(() => {}); if (!p.url().startsWith(url)) await p.goto(url); }
        else { trail.push('SPOIL'); sum.spoiled++; await p.evaluate((r) => { const k = 'tertius.save', key = Object.keys(localStorage).find((x) => /save|game/.test(x)) || k, v = localStorage.getItem(key) || ''; const how = r % 7; localStorage.setItem(key, how === 0 ? v.slice(0, r % (v.length + 1)) : how === 1 ? 'null' : how === 2 ? '{"v":4}' : how === 3 ? v.replace(/"n":\d+/, '"n":7') : how === 4 ? v.replace(/"phase":"\w+"/, '"phase":"after"') : how === 5 ? v.replace(/"money":-?\d+/, '"money":-99999999') : v.replace(/"events":\[[^\]]*\]/, '"events":["nonsense"]')); for (const x of Object.keys(localStorage)) if (x !== key && r % 5 === 0) localStorage.setItem(x, '{]'); }, rnd(1e6)); await p.reload(); }
        // what must always hold
        const w = await p.evaluate(() => { const a = document.getElementById('app'), d = document.querySelector('dialog[open]'), text = `${a.innerText} ${d?.innerText || ''} ${document.getElementById('bar').innerText}`, own = [...document.querySelectorAll('textarea,.jot,.stray')].map((e) => e.value || e.innerText).join(' ');
          return { name: document.body.className, html: a.innerHTML.length, live: [...(d || document).querySelectorAll('[data-k]')].filter((e) => !e.disabled && e.getClientRects().length).length, odd: own || /\{(words|n)\}|\[\[/.test(text) && /\[\[never|\{words\}\{n\}/.test(text) ? '' : (text.match(/undefined|NaN|\[object|\{\w+\}|\[\[/) || [''])[0], wide: document.documentElement.scrollWidth - innerWidth, evil: document.querySelectorAll('#app img[src=x],dialog script').length, end: !!document.querySelector('.fates'), film: !!document.querySelector('.reel'), title: document.querySelector('h1')?.innerText || '', day: document.querySelector('.tab b')?.innerText || '' }; });
        if (!w.html) fail('empty screen'); if (w.odd) fail(`odd text ${w.odd}`); if (w.wide > 1) fail(`wider than the window by ${w.wide}`); if (w.evil) fail('foreign markup'); if (!w.live && !w.film) { if (++still > 25) fail(`stuck on ${w.name}: ${w.title}`); } else still = 0;
        sum.screens.add(w.name.replace('loading', '').trim()); if (w.day) sum.cases.add(w.day); if (w.end && !last) sum.ends++; last = w.end;
      } catch (e) { if (!/context was destroyed|navigation|Target page/i.test(String(e))) fail(`test: ${String(e).slice(0, 300)}`); await p.waitForLoadState().catch(() => {}); }
    }
    await x.close();
  };
  await Promise.all(Array.from({ length: MANY }, (_, i) => one(FIRST + i))); await b.close(); srv.close();
  console.log(`${bad.length ? 'BROKEN' : 'ok'}: ${sum.steps} steps, ${sum.reloads} reloads, ${sum.spoiled} spoiled saves, ${sum.cases.size} case titles, ${sum.screens.size} kinds of screen, ${sum.ends} ends`); for (const x of bad) console.log(x); process.exit(bad.length ? 1 : 0);
})();
