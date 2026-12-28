// Ten people play the whole game, each in a way of their own, by clicking what is on the screen. Run: node test/ways.cjs way [seconds]. When the time is up, the game is put aside (WAYS=dir, or the temporary folder) and the next run goes on with it.
const solve = require('./solve.cjs'), { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..'), TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', svg: 'image/svg+xml', woff2: 'font/woff2', webm: 'video/webm', webp: 'image/webp', json: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, q.url.split('?')[0] === '/' ? 'index.html' : decodeURI(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); fs.createReadStream(f).pipe(r); });
const WAYS = {
  hurry: { skip: true }, finder: { papers: true, look: true, link: true, ask: true, heard: true, films: true, last: true }, refuser: { refuse: () => true }, keys: { keys: true, ask: true, look: true }, tongues: { tongues: true, ask: true, link: true }, reloads: { reloads: true, look: true, ask: true, papers: true },
  back: { visits: true, papers: true }, sizes: { sizes: true, look: true, link: true, papers: true }, greedy: { buy: true, look: true, link: true, take: true, last: true }, twice: { twice: true, ask: true, papers: true, refuse: (d) => d % 4 === 2 },
};
const [way = 'hurry', SECS = 100] = process.argv.slice(2), W = WAYS[way], bag = path.join(process.env.WAYS || os.tmpdir(), `tertius-${way}.json`);
(async () => {
  if (!W) throw Error(`ways: ${Object.keys(WAYS)}`); await new Promise((r) => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), x = await b.newContext({ viewport: { width: 1280, height: 720 }, locale: ['keys', 'back', 'hurry', 'greedy'].includes(way) ? 'cs-CZ' : 'en-GB', reducedMotion: 'reduce' }), p = await x.newPage(), bad = [], trail = [], links = (await import('../js/cases/index.js')).default.map((c) => c.links);
  p.on('pageerror', (e) => bad.push(String(e.stack || e).slice(0, 300))); p.on('console', (m) => m.type() === 'error' && bad.push(m.text())); p.on('response', (r) => r.status() >= 400 && bad.push(r.url()));
  await p.goto(url); if (fs.existsSync(bag)) { await p.evaluate((o) => Object.entries(o).forEach(([k, v]) => localStorage.setItem(k, v)), JSON.parse(fs.readFileSync(bag, 'utf8'))); await p.reload(); }
  const until = Date.now() + SECS * 1000; let steps = 0, over = false, visited = {}, stuck = 0, before = '', shut = 0, away = 0, at = 0, slept = 0;
  while (Date.now() < until && !bad.length && !over) {
    const v = await p.evaluate(() => { const d = document.querySelector('dialog[open]'), s = JSON.parse(localStorage.getItem('tertius.save') || 'null'), a = document.getElementById('app'), text = `${a.innerText} ${d?.innerText || ''} ${document.getElementById('bar').innerText}`;
      return { keys: [...(d || document).querySelectorAll('[data-k]')].filter((e) => !e.disabled && e.getClientRects().length).map((e) => ({ k: e.dataset.k, on: e.getAttribute('aria-pressed') === 'true', daily: e.matches('.daily') })), dialog: !!d, body: document.body.className, n: s?.n, phase: s?.phase, picked: [...document.querySelectorAll('.verdict fieldset')].map((f) => !!f.querySelector('[aria-pressed=true]')), odd: (text.match(/undefined|NaN|\[object|\{\w+\}|\[\[/) || [''])[0], wide: document.documentElement.scrollWidth - innerWidth, h1: document.querySelector('h1')?.textContent, busy: !!document.querySelector('.sent') || document.body.matches('.loading') }; });
    if (v.busy) { await p.waitForTimeout(30); continue; }
    if (v.odd) bad.push(`odd text ${v.odd}`); if (v.wide > 1) bad.push(`wider than the window by ${v.wide}`);
    if (await p.locator('.closeup').count()) { try { await solve(p, !!W.keys); } catch (e) { bad.push(String(e).slice(0, 200)); } continue; }
    const has = (k) => v.keys.find((e) => e.k === k), any = (re) => v.keys.filter((e) => re.test(e.k)), day = (v.n ?? 0) + 1; let go = null;
    const pick = (l) => l.length ? (W.last ? l.at(-1) : l[0]).k : null;
    if (v.phase === 'end' && has('whatif') && !v.dialog) { over = true; break; }
    if (has('comehome')) go = 'comehome'; else if (v.dialog) go = has('yes') && !/menu/.test(before) ? 'yes' : W.tongues && before === 'menu' && any(/^lang:/).length ? any(/^lang:/).find((e) => !e.on)?.k || 'shut' : W.visits && has('revisit:' + (day - 1)) ? 'revisit:' + (day - 1) : W.visits && has('chapter:' + (day - 1)) && !visited[day] ? 'chapter:' + (day - 1) : 'shut';
    else if (has('new') || has('continue')) go = has('continue') ? 'continue' : 'new';
    else if (W.tongues && steps % 7 === 3 && has('menu')) go = 'menu';
    else if (W.visits && day > 1 && !visited[day] && has('begin') && has('menu')) go = 'menu';
    else if (away && --away < 1 && has('menu')) { away = 1; go = 'menu'; }
    else if (W.papers && v.keys.some((e) => e.daily)) go = 'daily';
    else if (has('skipfilm') && W.skip) go = 'skipfilm'; else if (has('film')) go = 'film';
    else if (v.phase === 'arrival' && has('accept')) go = W.refuse?.(day) ? 'decline' : 'accept';
    else if (any(/^set:/).length) { const f = await p.evaluate((last) => { const f = [...document.querySelectorAll('.verdict fieldset')].find((f) => !f.querySelector('[aria-pressed=true]')), o = f && [...f.querySelectorAll('.opt')]; return o ? (last ? o.at(-1) : o[0]).dataset.k : null; }, W.last || W.take); go = f || 'seal'; }
    else if (W.look && any(/^look:/).some((e) => !trail.includes(`${v.n}${e.k}`))) go = any(/^look:/).find((e) => !trail.includes(`${v.n}${e.k}`)).k;
    else if (W.buy && any(/^buy:/).length) go = any(/^buy:/)[0].k;
    else if (W.link && any(/^mark:/).length && links[v.n].some((l) => has(`mark:${l.a}`) && has(`mark:${l.b}`) && !trail.includes(`${v.n}mark:${l.a}+${l.b}`))) { const l = links[v.n].find((l) => has(`mark:${l.a}`) && has(`mark:${l.b}`) && !trail.includes(`${v.n}mark:${l.a}+${l.b}`)); trail.push(`${v.n}mark:${l.a}+${l.b}`); await p.locator(`[data-k="mark:${l.a}"]`).first().click(); await p.locator(`[data-k="mark:${l.b}"]`).first().click(); steps++; continue; }
    else if (W.heard && has('phone') && !slept) go = 'phone';
    else if (any(/^(heard|reply:)/).length && W.ask) go = (W.heard && any(/heard/)[0]?.k) || pick(any(/^(heard|reply:)/));
    else if (W.ask && any(/^ask:/).length) go = (W.heard && any(/^ask:/)[steps % any(/^ask:/).length].k) || pick(any(/^ask:/));
    else if (has('toyend')) go = 'toyend';
    else if (W.look && any(/^toy:/).some((e) => !trail.includes(`${v.n}${e.k}`))) go = any(/^toy:/).find((e) => !trail.includes(`${v.n}${e.k}`)).k;   // whoever looks around tries what stands in the office as well
    else for (const k of ['tobed', 'begin', 'more', 'say', 'meet', 'next', 'open', 'then', 'go:hearing', 'close', W.take ? 'offer:later' : 'offer:no', 'explain:explain', 'letter', 'evening', 'onward', 'back:change', 'done', 'nightend', 'wake', 'turn']) if (has(k)) { go = k; break; }
    go ||= pick(any(/^offer:/)) || pick(any(/^guest:/)) || pick(any(/^explain:/)) || pick(v.keys.filter((e) => !/^(menu|radio|notebook|binder|paper|around|go:file|home|skip|tune|toggle|decline)/.test(e.k)));
    if (!go) { if (++stuck > 40) bad.push(`stuck on ${v.body} ${v.h1}: ${v.keys.map((e) => e.k)}`); await p.waitForTimeout(60); continue; }
    if (go === `${before}` && ++at > 60) bad.push(`goes round in circles at ${go} on ${v.body} (${v.keys.map((e) => e.k)})`); else if (go !== before) at = 0; if (trail.slice(-160).length === 160 && trail.slice(-160).every((e) => e.startsWith(`${v.n}`)) && !W.tongues && !W.visits) bad.push(`160 steps in one day on ${v.body}`); stuck = 0; before = go; if (go.startsWith('revisit:')) { visited[day] = 1; away = 16; } if (go === 'comehome') away = 0; trail.push(`${v.n}${go}`); steps++;
    try { const e = p.locator(`${v.dialog ? 'dialog ' : ''}[data-k="${go}"]`).first(); if (go === 'daily' || go === 'film') await e.dispatchEvent('click'); else if (W.keys) { await e.focus(); await p.keyboard.press('Enter'); } else if (W.twice) await e.click({ clickCount: 2, timeout: 4000 }); else await e.click({ timeout: 4000 }); shut = 0; } catch (e) { if (!/detached|not attached|Timeout/.test(String(e))) bad.push(String(e).slice(0, 200)); else if (++shut > 6) bad.push(`cannot click ${go}: ${String(e).slice(0, 500)}`); }
    if (W.reloads && steps % 11 === 0 && (v.phase !== 'end' || slept++ < 2)) await p.reload();   // the last film is longer than eleven pictures
    if (W.sizes && steps % 4 === 0) await p.setViewportSize({ width: 760 + (steps * 137) % 1100, height: 560 + (steps * 71) % 500 });
  }
  const s = await p.evaluate(async () => { const R = await import('/js/rules.js'), s = JSON.parse(localStorage.getItem('tertius.save')); return { n: s.n, phase: s.phase, trail: R.trail(s), declined: s.log.filter((l) => l.declined).length, papers: Object.keys(s.seen).filter((k) => /^paper-/.test(k)).length, fate: s.phase === 'end' ? R.fate(s) : null, all: { ...localStorage } }; });
  const { all, ...rest } = s; if (process.env.TRAIL) console.log(trail.slice(-25).join(' ')); if (over || bad.length) fs.rmSync(bag, { force: true }); else fs.writeFileSync(bag, JSON.stringify(all));
  console.log(`${bad.length ? 'BROKEN' : over ? 'ok, to the end' : 'put aside'}: ${way}, ${steps} steps, ${JSON.stringify(rest)}`); for (const m of bad) console.log(m, '\n  ', trail.slice(-12).join(' > ')); if (over && !bad.length && (s.trail >= 18) !== (s.n === 15)) { console.log('the last day opened for the wrong person'); process.exit(1); }
  await b.close(); srv.close(); process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
