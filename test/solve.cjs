// Does with the mouse (or the keys) what a close-up asks for. Used by the browser tests; knows only what js/search.js says about the picture.
module.exports = async (p, keys = false) => {
  const cv = p.locator('.closeup'); await cv.waitFor(); await p.waitForTimeout(60);
  const T = await p.evaluate(async () => { const m = await import('./js/search.js'), T = m.TASKS[document.querySelector('.closeup').dataset.task]; return { way: T.way, marks: T.marks, goal: T.goal, items: T.items?.map(({ x, y, w, h, off }) => ({ x, y, w, h, off })), from: T.from, per: T.per, up: !!T.up, step: T.step }; });
  const b = await cv.boundingBox(), at = (x, y) => [b.x + x / 240 * b.width, b.y + y / 136 * b.height], gone = async (ms) => { try { await cv.waitFor({ state: 'detached', timeout: ms }); return true; } catch { return false; } };
  if (keys) { await cv.focus(); const go = async (k, n) => { for (let i = 0; i < n; i++) await p.keyboard.press(k); };
    if (T.way === 'lift') for (const _ of T.items) await p.keyboard.press('Space');
    if (T.way === 'turn') await go(T.goal > T.from ? 'ArrowRight' : 'ArrowLeft', Math.round(Math.abs(T.goal - T.from) / T.step));
    let x = 28, y = 28; const to = async (a, c) => { const i = Math.round((a - x) / 8), j = Math.round((c - y) / 8); await go(i > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(i)); await go(j > 0 ? 'ArrowDown' : 'ArrowUp', Math.abs(j)); x = Math.max(0, Math.min(240, x + i * 8)); y = Math.max(0, Math.min(136, y + j * 8)); };
    if (T.way === 'light') for (const m of T.marks) { await to(m[0], m[1]); await p.waitForTimeout(450); }
    if (T.way === 'wipe') { const [gx, gy, gw, gh] = T.goal; for (let q = gy + 4, l = true; q < gy + gh + 8; q += 14, l = !l) { await to(l ? gx : gx + gw, q); await to(l ? gx + gw : gx, q); } }
  } else {
    if (T.way === 'light') for (const m of T.marks) { await p.mouse.move(...at(m[0], m[1]), { steps: 4 }); await p.waitForTimeout(450); }
    if (T.way === 'lift') for (const i of [...T.items].reverse()) { await p.mouse.move(...at(i.x + i.w / 2, i.y + i.h / 2)); await p.mouse.down(); await p.mouse.move(...at(i.x + i.w / 2 + i.off[0], i.y + i.h / 2 + i.off[1]), { steps: 5 }); await p.mouse.up(); }
    if (T.way === 'wipe') { const [gx, gy, gw, gh] = T.goal; await p.mouse.move(...at(gx, gy + 4)); await p.mouse.down(); for (let q = gy + 4, l = true; q < gy + gh + 8; q += 12, l = !l) { await p.mouse.move(...at(l ? gx : gx + gw, q), { steps: 2 }); await p.mouse.move(...at(l ? gx + gw : gx, q), { steps: 8 }); } await p.mouse.up(); }
    if (T.way === 'turn') { let left = (T.goal - T.from) / T.per; while (Math.abs(left) > .4) { const d = Math.max(-90, Math.min(90, left)); await p.mouse.move(...at(120, 68)); await p.mouse.down(); await p.mouse.move(...at(...(T.up ? [120, 68 - Math.max(-60, Math.min(60, d))] : [120 + d, 68])), { steps: 6 }); await p.mouse.up(); left -= T.up ? Math.max(-60, Math.min(60, d)) : d; } }
  }
  if (!await gone(5000)) throw new Error(`the close-up does not end: ${await cv.getAttribute('data-task')}`);
};
