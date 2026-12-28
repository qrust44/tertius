// Chess by letter, one move a day. Only what a game between two people and a postman needs: legal moves, a modest opponent, no clock, no randomness.
// A position is { b: 64 characters from a8 to h1, w: whether white is to move, e: the square behind a pawn that has just run two squares, or -1 }. Neither side can castle any more, both kings have moved.
const ROWS = 8, inside = (x, y) => x >= 0 && x < 8 && y >= 0 && y < 8, white = (p) => p !== '.' && p === p.toUpperCase(), ours = (p, w) => p !== '.' && white(p) === w;
const LINES = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; LINES.q = LINES.k = [...LINES.b, ...LINES.r]; LINES.n = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
/** The game Silas left on the desk: white is a little ahead, nothing is decided. */
export const START = { b: '....rk..' + 'pp...ppp' + '..n.....' + '...r....' + '........' + '..N.BN..' + 'PP...PPP' + '..R..K..', w: true, e: -1 };
export const valid = (p) => !!p && typeof p.b === 'string' && /^[.pnbrqkPNBRQK]{64}$/.test(p.b) && [...p.b].filter((x) => x === 'K').length === 1 && [...p.b].filter((x) => x === 'k').length === 1 && typeof p.w === 'boolean' && Number.isInteger(p.e) && p.e >= -1 && p.e < 64;
/** Whether a square is attacked by a side. */
function hit(b, sq, by) {
  const X = sq % 8, Y = sq >> 3, at = (x, y) => (inside(x, y) ? b[y * ROWS + x] : '.'), is = (p, k) => ours(p, by) && k.includes(p.toLowerCase());
  for (const [dx, dy] of LINES.n) if (is(at(X + dx, Y + dy), 'n')) return true;
  for (const [dx, dy] of LINES.k) { if (is(at(X + dx, Y + dy), 'k')) return true; for (let n = 1; inside(X + dx * n, Y + dy * n); n++) { const p = at(X + dx * n, Y + dy * n); if (p === '.') continue; if (is(p, dx && dy ? 'bq' : 'rq')) return true; break; } }
  const d = by ? 1 : -1; return is(at(X - 1, Y + d), 'p') || is(at(X + 1, Y + d), 'p');
}
export const check = (p, w = p.w) => hit(p.b, p.b.indexOf(w ? 'K' : 'k'), !w);
/** The position after a move [from, to]. A pawn that gets across becomes a queen. */
export function move(p, [from, to]) {
  const b = [...p.b], x = b[from], pawn = x.toLowerCase() === 'p'; b[to] = pawn && (to < 8 || to > 55) ? (p.w ? 'Q' : 'q') : x; b[from] = '.'; if (pawn && to === p.e) b[to + (p.w ? 8 : -8)] = '.';
  return { b: b.join(''), w: !p.w, e: pawn && Math.abs(to - from) === 16 ? (to + from) / 2 : -1 };
}
/** Every legal move. */
export function moves(p) {
  const out = [], { b, w } = p;
  for (let i = 0; i < 64; i++) {
    if (!ours(b[i], w)) continue; const k = b[i].toLowerCase(), X = i % 8, Y = i >> 3, go = (x, y) => { if (!inside(x, y) || ours(b[y * 8 + x], w)) return false; out.push([i, y * 8 + x]); return b[y * 8 + x] === '.'; };
    if (k === 'p') { const d = w ? -1 : 1; if (inside(X, Y + d) && b[i + d * 8] === '.') { out.push([i, i + d * 8]); if (Y === (w ? 6 : 1) && b[i + d * 16] === '.') out.push([i, i + d * 16]); } for (const s of [-1, 1]) if (inside(X + s, Y + d)) { const q = i + d * 8 + s; if (ours(b[q], !w) || q === p.e) out.push([i, q]); } }
    else for (const [dx, dy] of LINES[k]) { if ('nk'.includes(k)) go(X + dx, Y + dy); else for (let n = 1; go(X + dx * n, Y + dy * n); n++); }
  }
  return out.filter((m) => !check(move(p, m), w));
}
const WORTH = { p: 100, n: 310, b: 325, r: 500, q: 900, k: 0 };
/** Good for whoever is to move, in hundredths of a pawn. */
export function value(p) { let v = 0; for (let i = 0; i < 64; i++) { const x = p.b[i]; if (x === '.') continue; const k = x.toLowerCase(), W = white(x), X = i % 8, y = W ? 7 - (i >> 3) : i >> 3, mid = 3.5 - Math.max(Math.abs(X - 3.5), Math.abs((i >> 3) - 3.5)); v += (W ? 1 : -1) * (WORTH[k] + (k === 'p' ? y * y * 3 : k === 'k' ? mid * 4 : mid * 9)); } return p.w ? v : -v; }
function search(p, depth, a, z) {
  if (depth <= 0) { const v = value(p); if (depth < -2 || v >= z) return v; a = Math.max(a, v); for (const m of moves(p).filter((m) => p.b[m[1]] !== '.')) { a = Math.max(a, -search(move(p, m), depth - 1, -z, -a)); if (a >= z) break; } return a; }
  const all = moves(p); if (!all.length) return check(p) ? -100000 - depth : 0;
  for (const m of all.sort((m, n) => (WORTH[p.b[n[1]].toLowerCase()] || 0) - (WORTH[p.b[m[1]].toLowerCase()] || 0))) { a = Math.max(a, -search(move(p, m), depth - 1, -z, -a)); if (a >= z) break; } return a;
}
/** What the other one writes back. Not a master: looks two moves ahead, always the same answer to the same position. */
export function answer(p, depth = 2) { let best = null, top = -Infinity; for (const m of moves(p)) { const v = -search(move(p, m), depth - 1, -1e9, -top); if (v > top) { top = v; best = m; } } return best; }
/** 'mate' and 'stuck' end the game for whoever is to move. */
export const over = (p) => (moves(p).length ? ([...p.b].filter((x) => x !== '.').length === 2 ? 'stuck' : '') : check(p) ? 'mate' : 'stuck');
export const name = (sq) => 'abcdefgh'[sq % 8] + (8 - (sq >> 3));
