// What sounds are made of: the building blocks, a voice for everybody, a hundred small noises and the air of every place. Nothing is recorded, everything is counted here; sound.js decides when it plays.
export const R = (a, b) => a + Math.random() * (b - a), hz = (n) => 440 * 2 ** ((n - 69) / 12);
/** C is the context that is being played or painted into, OUT where a sound goes when nobody says otherwise, WIRE the telephone, LATER by how much everything is put off. */
let C = null, OUT = null, WIRE = null, LATER = 0, grain = null;
export function plug(ctx, out, wire, noise) { C = ctx; OUT = out; WIRE = wire; grain = noise; }

/* ---- building blocks ---- */
export function tone(f, o = {}) {
  const { to = f, at = 0, len = .2, vol = .2, type = 'sine', out = OUT, attack = .005, cut = 0 } = o, t = Math.max(C.currentTime + LATER, o.when || 0) + at, a = C.createOscillator(), g = C.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (to !== f) a.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  let n = a; if (cut) { const l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; n = a.connect(l); } n.connect(g).connect(out); a.start(t); a.stop(t + len + .05);
}
export function hiss(o = {}) {
  const { at = 0, len = .2, vol = .3, f = 2000, to = f, q = .8, type = 'bandpass', attack = .01, out = OUT } = o, t = Math.max(C.currentTime + LATER, o.when || 0) + at, s = C.createBufferSource(), l = C.createBiquadFilter(), g = C.createGain();
  s.buffer = grain; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to !== f) l.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(l).connect(g).connect(out); s.start(t, R(0, 3)); s.stop(t + len + .05);
}
/** Whatever is made inside f comes from there: pan -1 left to 1 right, vol how loud, cut how much of a wall is in the way, at in how many seconds. */
export function placed({ pan = 0, vol = 1, cut = 0, at = 0, out = OUT }, f) {
  const g = C.createGain(), p = C.createStereoPanner(), was = OUT, late = LATER; g.gain.value = vol; p.pan.value = Math.max(-1, Math.min(1, pan)); if (cut) { const l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; g.connect(l).connect(p); } else g.connect(p); p.connect(out);
  OUT = g; LATER += at; try { f(); } finally { OUT = was; LATER = late; }
}

/** Something that is hit: a tap with every pitch in it, and then the thing itself rings, each of its tones for as long as the material lets it. STUFF: [how much higher than the lowest tone, how loud, how long in seconds]. */
const STUFF = {
  wood: [[1, 1, .09], [1.58, .7, .07], [2.42, .5, .05], [3.3, .34, .035], [4.7, .2, .025]], plank: [[1, 1, .16], [1.34, .8, .13], [2.1, .55, .09], [2.9, .35, .06], [4.1, .25, .04]],
  iron: [[1, .8, .5], [1.47, .7, .62], [2.09, .6, .44], [2.76, .5, .36], [3.42, .42, .3], [4.87, .3, .2], [6.6, .2, .13]], sheet: [[1, 1, .2], [1.31, .9, .24], [1.83, .8, .18], [2.17, .7, .2], [2.9, .6, .14], [3.7, .5, .12], [5.2, .36, .08], [7.1, .24, .05]],
  glass: [[1, .8, .26], [1.72, .6, .2], [2.61, .45, .13], [3.9, .25, .08]], china: [[1, .9, .11], [2.18, .6, .08], [3.4, .4, .05], [5.1, .2, .03]], coin: [[1, .6, .3], [1.9, .8, .24], [2.83, .5, .16], [4.2, .3, .1]],
};
export function struck(what, f, { at = 0, vol = .2, long = 1, tap = 1, bright = f * 3, off = .03 } = {}) {
  hiss({ at, len: .012 + .01 * tap, attack: .0006, vol: vol * 1.5 * tap, f: Math.min(9000, bright), q: .5 }); for (const [k, v, d] of STUFF[what]) { const g = f * k * R(1 - off, 1 + off); if (g < 12000) tone(g, { at, len: d * long * R(.85, 1.15) * 1.6, attack: .0008, vol: vol * v * .5 }); }
}
/** The same sound driven too hard, the way a loud thing sounds in a small ear. */
let bent = null; const hard = (k, f) => { const g = C.createGain(), w = C.createWaveShaper(), was = OUT; g.gain.value = k; w.curve = bent ||= Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2.2)); g.connect(w).connect(was); OUT = g; try { f(); } finally { OUT = was; } };
/** An engine: [second, turns] along the way. It stumbles a little, and there is air going in. */
const engine = (way, vol, { cut = 1100, die = false } = {}) => {
  const t = C.currentTime + LATER, end = way.at(-1)[0], g = C.createGain(), l = C.createBiquadFilter(), w = C.createWaveShaper(), beat = C.createGain(), n = C.createBufferSource(), nf = C.createBiquadFilter(), ng = C.createGain(); w.curve = bent ||= Float32Array.from({ length: 513 }, (_, i) => Math.tanh((i / 256 - 1) * 2.2));
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.5, end * .3)); g.gain.setValueAtTime(vol, t + end - (die ? .05 : .6)); g.gain.linearRampToValueAtTime(0, t + end); l.type = 'lowpass'; l.frequency.value = cut; l.Q.value = .8; beat.gain.value = .7;
  for (const [k, v, type] of [[1, .5, 'sawtooth'], [2, .34, 'sawtooth'], [3.01, .18, 'square'], [.5, .3, 'triangle']]) { const a = C.createOscillator(), z = C.createGain(); a.type = type; z.gain.value = v; a.frequency.setValueAtTime(way[0][1] * k, t); for (const [x, f] of way.slice(1)) a.frequency.linearRampToValueAtTime(f * k, t + x); a.connect(z).connect(beat); a.start(t); a.stop(t + end + .05); }
  const m = C.createOscillator(), md = C.createGain(); m.type = 'square'; md.gain.value = .3; m.frequency.setValueAtTime(way[0][1] / 2, t); for (const [x, f] of way.slice(1)) m.frequency.linearRampToValueAtTime(f / 2, t + x); m.connect(md).connect(beat.gain); m.start(t); m.stop(t + end + .05);
  n.buffer = grain; n.loop = true; nf.type = 'bandpass'; nf.Q.value = .7; nf.frequency.setValueAtTime(way[0][1] * 9, t); for (const [x, f] of way.slice(1)) nf.frequency.linearRampToValueAtTime(f * 9, t + x); ng.gain.value = .5; n.connect(nf).connect(ng).connect(beat); n.start(t, R(0, 3)); n.stop(t + end + .05); beat.connect(w).connect(l).connect(g).connect(OUT);
};
/** Rubber on a wet road: a few whistles that lie close to each other and never hold still. */
const squeal = (len, vol, f = 940) => { for (const k of [1, 1.06, 1.93, 2.9]) { const n = 6; for (let i = 0; i < n; i++) { const x = f * k * (1 - .16 * i / n) * R(.97, 1.03); hiss({ at: i * len / n * .92, len: len / n * 2.1, attack: len / n * .5, vol: vol * (k > 1.5 ? .5 : 1.4), f: x, to: x * R(.95, 1.03), q: 26 }); } } hiss({ len, attack: .06, vol: vol * .5, f: 2600, to: 1500, q: .6 }); };

/* ---- voices ---- */
/** Nobody says real words, but everybody says the vowels that are written, with a throat of their own.
 *  f: how high, throat: how big it is (small ones sound bright), type and rough: what the voice is made of, air: how much breath is in it, shake: an old or a frightened one, sings: how far it goes up and down (in semitones), tune: what it does over a sentence, pace: seconds for a syllable, clip: how much of that is heard. */
export const VOICE = {
  iris: { f: 232, throat: 1.16, type: 'sawtooth', air: .18, sings: 4.5, tune: 2, pace: .068, clip: .95 }, theo: { f: 138, throat: 1.02, type: 'triangle', air: .06, sings: 1.6, tune: -1, pace: .086, clip: .55 }, magnus: { f: 82, throat: .84, type: 'sawtooth', air: .08, sings: 1, tune: -2.5, pace: .108, clip: 1.05 },
  silas: { f: 108, throat: .92, type: 'sawtooth', air: .42, shake: 22, sings: 3, tune: -4, pace: .1, clip: .95 }, dario: { f: 158, throat: 1.02, type: 'square', air: .1, sings: 7, tune: 3, pace: .058, clip: .8 }, rufus: { f: 74, throat: .82, type: 'square', rough: 31, air: .3, sings: 2, tune: -2, pace: .102, clip: .9 },
  milo: { f: 196, throat: 1.1, type: 'triangle', air: .14, sings: 5, tune: 4, pace: .05, clip: .8 }, abel: { f: 124, throat: .95, type: 'sawtooth', air: .12, sings: 7.5, tune: 1, pace: .084, clip: 1.1 }, nora: { f: 214, throat: 1.12, type: 'square', air: .05, sings: 2, tune: -3, pace: .07, clip: .6 },
  vera: { f: 184, throat: 1.2, type: 'sawtooth', nose: true, air: .04, sings: .4, tune: 0, pace: .08, clip: .75 }, otis: { f: 88, throat: .86, type: 'triangle', rough: 24, air: .24, sings: 6, tune: -1, pace: .122, clip: 1.25 }, ada: { f: 252, throat: 1.18, type: 'triangle', air: .3, shake: 46, sings: 6, tune: 1.5, pace: .088, clip: 1 },
  // people from the cutscenes
  him: { f: 128, throat: .98, type: 'sawtooth', air: .16, sings: 3.5, tune: -1.5, pace: .076, clip: .9 }, her: { f: 206, throat: 1.08, type: 'triangle', air: .28, sings: 3.5, tune: -2, pace: .078, clip: 1 }, woman: { f: 244, throat: 1.14, type: 'square', air: .1, sings: 5, tune: 2.5, pace: .07, clip: .85 }, driver: { f: 268, throat: 1.18, type: 'sawtooth', air: .08, sings: 7, tune: 4, pace: .06, clip: .8 },
  guard: { f: 98, throat: .88, type: 'square', air: .06, sings: .8, tune: -1, pace: .082, clip: .6 }, brolly: { f: 118, throat: 1.04, type: 'triangle', nose: true, air: .08, sings: 3, tune: 1, pace: .074, clip: .8 }, landlord: { f: 104, throat: .9, type: 'sawtooth', nose: true, rough: 38, air: .1, sings: 2.5, tune: -4, pace: .09, clip: .8 }, child: { f: 372, throat: 1.42, type: 'sawtooth', air: .14, sings: 7, tune: 5, pace: .062, clip: .85 }, third: { f: 112, throat: .94, type: 'triangle', air: .85, sings: .8, tune: -1.5, pace: .118, clip: 1.1 },
};
const VOWEL = { a: [790, 1260, 2600], e: [540, 1780, 2500], i: [330, 2200, 3000], o: [500, 1040, 2450], u: [360, 960, 2350] }, PLAIN = { á: 'a', é: 'e', ě: 'e', í: 'i', ý: 'i', y: 'i', ó: 'o', ú: 'u', ů: 'u', ä: 'a', ö: 'o', ü: 'u' };
/** A word taken apart: what it opens with, which vowel follows, whether it is a long one. */
export const syllables = (word) => { const l = [...word.toLowerCase().matchAll(/([^aeiouyáéěíóúůýäöü]*)([aeiouyáéěíóúůýäöü]+)/g)].slice(0, 6).map(([, c, v]) => ({ c: c.replace(/[^\p{L}]/gu, ''), v: PLAIN[v[0]] || v[0], long: v.length > 1 || /[áéíóúůý]/.test(v) })); return l.length ? l : /[\p{L}\d]/u.test(word) ? [{ c: '', v: 'e', long: false }] : []; };
/** One syllable of a voice. */
function syllable(v, y, f, at, len, vol, out) {
  const t = C.currentTime + LATER + at, a = C.createOscillator(), g = C.createGain(), [f1, f2, f3] = VOWEL[y.v].map((x) => x * v.throat), soft = /^[mnlrjwv]/.test(y.c.slice(-1)), last = y.c.slice(-1); a.type = v.type;
  a.frequency.setValueAtTime(f * (soft ? .94 : 1.03), t); a.frequency.exponentialRampToValueAtTime(f, t + len * .35); a.frequency.exponentialRampToValueAtTime(f * (v.tune > 2 ? 1.03 : .95), t + len);
  if (v.shake) { const l = C.createOscillator(), d = C.createGain(); l.frequency.value = R(5, 6.6); d.gain.value = v.shake; l.connect(d).connect(a.detune); l.start(t); l.stop(t + len + .05); }
  const attack = Math.min(len * .4, soft ? .03 : .008); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setTargetAtTime(vol * .72, t + attack, len * .3); g.gain.setTargetAtTime(0, t + len * .72, len * .13);
  let to = out; if (v.rough) { const m = C.createGain(), l = C.createOscillator(), d = C.createGain(); m.gain.value = .62; l.type = 'square'; l.frequency.value = v.rough * R(.9, 1.1); d.gain.value = .38; l.connect(d).connect(m.gain); l.start(t); l.stop(t + len + .05); m.connect(out); to = m; }
  g.connect(to); const rich = { sawtooth: 1.5, square: 1.25, triangle: 2.7 }[v.type];
  for (const [x, q, k] of [[f1, 3.2, .7], [f2, 4, v.nose ? .7 : 1.5], [f3, 5, v.nose ? 1.5 : .8], ...(v.nose ? [[1080, 9, 1.4]] : [])]) { const b = C.createBiquadFilter(), z = C.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(x * (soft ? .8 : .95), t); b.frequency.linearRampToValueAtTime(x, t + len * .4); b.Q.value = q; z.gain.value = k * rich; a.connect(b).connect(z).connect(g); }
  const low = C.createBiquadFilter(), z = C.createGain(); low.type = 'lowpass'; low.frequency.value = 420; z.gain.value = v.type === 'triangle' ? .26 : .16; a.connect(low).connect(z).connect(g); a.start(t); a.stop(t + len + .06);
  if (v.air > .1) { hiss({ at, len: len * 1.05, attack: len * .25, vol: vol * v.air * 1.5, f: f2, q: 1.6, out }); hiss({ at, len, attack: len * .2, vol: vol * v.air * .7, f: f3 * 1.3, q: 1.2, out }); }
  if (/[szcšžčřfxh]/.test(last)) hiss({ at: at - .012, len: .045, vol: vol * .5, f: /[sz]/.test(last) ? 6200 : /[fh]/.test(last) ? 3400 : 4200, q: 1.6, out }); else if (/[tkpdgbqť]/.test(last)) hiss({ at: at - .006, len: .016, vol: vol * .8, f: /[pb]/.test(last) ? 900 : /[kgq]/.test(last) ? 2100 : 3800, q: 1.3, attack: .001, out });
}
/** How long this person needs for this word. */
export const lasts = (who, word) => { const v = VOICE[who] || VOICE.theo, l = syllables(word); return l.reduce((n, y) => n + v.pace * (y.long ? 1.35 : 1), 0) + (l.length ? .018 : 0); };
/** mood: '!', '?', '…' or nothing; done: how much of the sentence is over, 0 to 1. */
export function utter(who, word, { mood = '', done = 0, wire: far = false, vol = 1, quick = 1 } = {}) {
  const v = VOICE[who] || VOICE.theo, l = syllables(word), loud = .2 * vol * (mood === '!' ? 1.3 : mood === '…' ? .7 : 1) * (far ? 1.3 : 1); let at = .012;
  l.forEach((y, i) => { const len = v.pace * (y.long ? 1.35 : 1) * quick, end = mood === '?' ? (done > .6 ? 6 * (done - .6) / .4 : -.6) : mood === '!' ? 3 - done * 2 : v.tune * (done - .4), n = end + (i === 0 && word.length > 3 ? v.sings * .3 : 0) + R(-.5, .5) * v.sings; syllable(v, y, v.f * 2 ** (n / 12), at, len * v.clip, loud * (i ? .86 : 1) * (1 - done * .15), far ? WIRE : OUT); at += len; });
}

/* ---- noises ---- */
const NOISES = {
  voice: (who) => { let at = 0; for (const w of ['Good', 'evening,', 'neighbour.']) { placed({ at }, () => utter(typeof who === 'string' ? who : 'theo', w, { done: at })); at += .3; } },
  // feet, one at a time: foley.js puts them after each other
  step: () => { tone(R(86, 104), { to: 48, len: .08, vol: .26 }); hiss({ len: .035, vol: .2, f: R(900, 1500), q: 1.2 }); hiss({ at: .07, len: .05, vol: .06, f: 2600 }); },
  heel: () => { struck('wood', R(1080, 1250), { vol: .13, bright: 2600 }); tone(150, { to: 80, len: .04, vol: .08 }); hiss({ at: .08, len: .03, vol: .06, f: 1400 }); },
  splash: () => { tone(95, { to: 50, len: .07, vol: .18 }); hiss({ len: .12, vol: .2, f: 1700, to: 3600, q: .7 }); for (let i = 0; i < 3; i++) { const f = R(900, 2200); tone(f, { to: f * 1.5, at: .05 + R(0, .12), len: .03, vol: .025 }); } },
  wood: () => { tread(0, .3); if (R(0, 1) < .3) hiss({ at: .1, len: .16, vol: .07, f: R(420, 640), to: R(500, 760), q: 16 }); },
  boot: () => { struck('plank', R(92, 108), { vol: .5, bright: 700 }); hiss({ len: .06, vol: .22, f: 620, q: .8 }); hiss({ at: .05, len: .07, vol: .09, f: 2100 }); },
  rung: () => { struck('sheet', R(270, 310), { vol: .16, long: .8, bright: 1500 }); tone(110, { to: 70, len: .08, vol: .2 }); hiss({ at: .09, len: .14, vol: .06, f: 520, q: 14 }); },
  ladder: () => { for (const [at, k] of [[0, 1], [.11, .6], [.19, .35]]) struck('sheet', 330 * R(.95, 1.05), { at, vol: .24 * k, bright: 2400 }); hiss({ at: .2, len: .3, vol: .08, f: 480, q: 12 }); },
  rattle: () => { for (let i = 0; i < 5; i++) struck('sheet', R(420, 760), { at: i * .06 + R(0, .04), vol: R(.05, .1), long: .5, bright: 2600 }); },
  cloth: () => { for (let i = 0; i < 3; i++) hiss({ at: i * .11, len: R(.12, .2), attack: .05, vol: R(.06, .12), f: R(900, 2200), to: R(700, 1700), q: .6 }); },
  // cars and other wheels
  skid: () => { squeal(1.25, .3); hiss({ len: 1.2, attack: .08, vol: .12, f: 420 }); },
  motor: () => engine([[0, 34], [.8, 52], [2, 66], [3.4, 60]], .3),
  tyres: () => { hiss({ len: 2.8, attack: 1.2, vol: .28, f: 1100, to: 2800, q: .5 }); hiss({ len: 2.8, attack: 1.3, vol: .2, f: 210, q: .8 }); engine([[0, 40], [2.8, 48]], .09, { cut: 700 }); },
  cardoor: () => { struck('iron', 1450, { vol: .05, long: .25 }); hard(1.3, () => { struck('sheet', 128, { at: .025, vol: .55, long: .7, bright: 900 }); hiss({ at: .025, len: .12, attack: .001, vol: .34, f: 420, q: .6 }); }); struck('sheet', 640, { at: .06, vol: .06, long: .5 }); },
  honk: () => { for (const [at, len] of [[0, .16], [.26, .5]]) for (const f of [392, 494]) tone(f, { at, len, attack: .02, vol: .07, type: 'sawtooth', cut: 1500 }); },
  siren: () => { for (let i = 0; i < 5; i++) { tone(470, { to: 640, at: i * 1.1, len: .6, attack: .08, vol: .045, type: 'triangle' }); tone(640, { to: 470, at: i * 1.1 + .5, len: .62, attack: .08, vol: .045, type: 'triangle' }); } },
  trolley: () => { for (let i = 0; i < 14; i++) hiss({ at: i * .13 + R(0, .04), len: .05, vol: .1, f: R(300, 700), q: 3 }); hiss({ len: 1.9, attack: .5, vol: .08, f: 2700, q: 14 }); },
  tram: () => { for (const at of [0, .24]) { tone(1320, { at, len: .5, vol: .06 }); tone(2630, { at, len: .3, vol: .025 }); } hiss({ at: .3, len: 3.4, attack: 1.4, vol: .15, f: 340, to: 240, q: 1 }); hiss({ at: .8, len: 2, attack: .8, vol: .025, f: 3300, q: 18 }); },
  // a small car that comes closer, brakes and dies; a hub cap that rolls away and lies down; a cooler that lets off steam
  comes: () => engine([[0, 38], [1.6, 58], [3, 74], [3.5, 70]], .34), stalls: () => engine([[0, 62], [.12, 30], [.35, 22], [.7, 11]], .34, { die: true }), idles: () => engine([[0, 25], [4, 26]], .2, { cut: 800 }),
  hubcap: () => { for (let i = 0, at = 0, d = .3; i < 15; i++) { struck('sheet', 560 + i * 14, { at, vol: .16 * (1 - i / 19), long: .6, bright: 3400 }); at += d; d *= .84; } }, cooler: () => hiss({ len: 3.2, attack: .3, vol: .12, f: 5200, to: 3400, q: .7 }),
  // glass, wood, iron
  glass: () => { hiss({ len: .05, attack: .0008, vol: .8, f: 5200, q: .4 }); hiss({ at: .01, len: .3, attack: .002, vol: .3, f: 7000, q: .7 }); tone(210, { to: 90, len: .08, vol: .22 }); for (let i = 0; i < 34; i++) struck('glass', R(1700, 5200), { at: .01 + R(0, 1) ** 2 * 1.1, vol: R(.02, .09) * (1 - i / 60), long: R(.4, 1.1) }); },
  shards: () => { for (let i = 0; i < 16; i++) struck('glass', R(2200, 6200), { at: R(0, 1) ** 1.4 * .9, vol: R(.02, .07), long: R(.3, .8) }); },
  cupboard: () => { hiss({ len: .12, vol: .08, f: 640, to: 840, q: 12 }); struck('plank', 210, { at: .1, vol: .34, bright: 1300 }); struck('china', 2100, { at: .13, vol: .02 }); },
  hinge: () => { for (let i = 0; i < 9; i++) { const f = 520 + 46 * i + R(-20, 20); hiss({ at: i * .07, len: .08, vol: .1, f, q: 22 }); tone(f * 1.5, { at: i * .07, len: .07, vol: .012, type: 'sawtooth', cut: 1900 }); } },
  shut: () => { struck('plank', 104, { vol: .62, long: 1.5, bright: 900 }); hiss({ len: .12, attack: .002, vol: .36, f: 380, q: .6 }); struck('iron', 1900, { at: .055, vol: .06, long: .2 }); hiss({ at: .02, len: .4, attack: .05, vol: .05, f: 260, q: 2 }); },
  lock: () => { for (const [at, f] of [[0, 2300], [.12, 1700], [.3, 900]]) struck('iron', f, { at, vol: .1, long: .16, tap: 1.4 }); },
  keys: () => { for (let i = 0; i < 9; i++) struck('coin', R(2300, 4300), { at: i * .05 + R(0, .04), vol: R(.03, .07), long: .5 }); },
  kick: () => { hard(1.5, () => { struck('plank', 82, { vol: .9, long: 1.7, bright: 800 }); hiss({ len: .14, attack: .001, vol: .7, f: 460, q: .5 }); }); for (let i = 0; i < 9; i++) struck('wood', R(500, 1500), { at: .02 + R(0, .22), vol: R(.05, .16), bright: 3000 }); struck('iron', 700, { at: .05, vol: .06, long: .4 }); },
  punch: () => { hiss({ len: .16, attack: .1, vol: .1, f: 700, to: 1600 }); hard(1.4, () => { tone(150, { to: 52, at: .15, len: .12, attack: .001, vol: .6 }); hiss({ at: .15, len: .05, attack: .001, vol: .5, f: 900, q: .6 }); }); hiss({ at: .17, len: .14, vol: .07, f: 1700 }); },
  fall: () => { hard(1.2, () => { struck('plank', 78, { vol: .6, long: 1.5, bright: 600 }); hiss({ len: .16, attack: .002, vol: .3, f: 360 }); }); struck('plank', 96, { at: .13, vol: .3 }); placed({ at: .1 }, () => NOISES.rattle()); hiss({ at: .22, len: .3, vol: .1, f: 520, q: 9 }); },
  boxdown: () => { struck('plank', 118, { vol: .48, bright: 900 }); hiss({ len: .09, vol: .16, f: 640 }); hiss({ at: .08, len: .16, vol: .06, f: 1500 }); },
  saw: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .3, len: .26, attack: .1, vol: .16, f: i % 2 ? 1500 : 2300, to: i % 2 ? 2100 : 1700, q: 2.4 }); },
  plane: () => { for (const at of [0, .95]) { hiss({ at, len: .7, attack: .2, vol: .2, f: 1700, to: 3300, q: 1.1 }); hiss({ at, len: .6, vol: .08, f: 380 }); } },
  hammer: () => { for (const at of [0, .42, .84]) { struck('iron', 1250, { at, vol: .13, long: .3, tap: 1.6 }); struck('plank', 150, { at, vol: .3 }); } },
  sharpen: () => { for (let i = 0; i < 8; i++) hiss({ at: i * .19, len: .15, attack: .05, vol: .13, f: 2700 + (i % 2) * 700, q: 3 }); },
  broom: () => { hiss({ len: .42, attack: .16, vol: .2, f: 2300, to: 3700, q: .7 }); hiss({ at: .05, len: .3, attack: .1, vol: .08, f: 900 }); },
  scrape: () => { for (let i = 0; i < 4; i++) hiss({ at: i * .16, len: .13, attack: .04, vol: .17, f: 3100 + i * 220, q: 4 }); },
  peel: () => { hiss({ len: .5, attack: .3, vol: .2, f: 1500, to: 5200, q: 1.8 }); for (let i = 0; i < 6; i++) hiss({ at: i * .07, len: .02, vol: .14, f: 3400, q: 2 }); },
  slap: () => { hiss({ len: .05, attack: .0008, vol: .5, f: 1700, q: .5 }); struck('wood', 210, { vol: .28 }); },
  creakrope: () => { for (const at of [0, 1.05]) for (let i = 0; i < 5; i++) hiss({ at: at + i * .06, len: .05, vol: .12, f: 700 - i * 30, q: 20 }); },
  sharp: () => { tone(740, { len: .05, vol: .06, type: 'square', cut: 1800 }); hiss({ len: .02, vol: .2, f: 3000 }); },
  stampdown: () => { struck('plank', 128, { vol: .46, bright: 1100 }); struck('iron', 900, { at: .012, vol: .05, long: .3 }); hiss({ at: .1, len: .05, vol: .06, f: 1900 }); },
  // table and counter
  pour: () => { hiss({ len: 1.7, attack: .2, vol: .1, f: 900, to: 2100, q: 2.6 }); for (let i = 0; i < 14; i++) { const f = 480 + i * 45 + R(-60, 60); tone(f, { to: f * 1.3, at: .1 + i * .11, len: .05, vol: .035 }); } },
  spoon: () => { for (let i = 0; i < 6; i++) struck('china', R(2100, 2500), { at: i * .16 + R(0, .02), vol: .07 * (i % 2 ? .7 : 1), long: 1.6 }); },
  steam: () => { hiss({ len: 1.9, attack: .15, vol: .15, f: 4600, to: 3600, q: .7 }); hiss({ len: 1.8, attack: .4, vol: .05, f: 900, q: 6 }); },
  till: () => { NOISES.drawer(); for (const f of [2093, 2637]) tone(f, { at: .1, len: .6, vol: .05, type: 'triangle' }); },
  coins: () => { for (let i = 0; i < 6; i++) struck('coin', R(2100, 3300), { at: i * .19 + R(0, .05), vol: .11, long: .8 }); },
  count: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .24, len: .1, attack: .03, vol: .14, f: 3300, to: 4900, q: .8 }); },
  plates: () => { for (const at of [0, .09, .15]) struck('china', R(900, 1300), { at, vol: .13, long: 1.7, bright: 4200 }); },
  shopbell: () => { for (let i = 0; i < 5; i++) tone(i % 2 ? 2350 : 2480, { at: i * .07, len: .34, vol: .04 * (1 - i * .12) }); },
  // people who don't say anything
  laugh: () => { const f = R(130, 240), v = VOICE[f > 180 ? 'woman' : 'him']; for (let i = 0; i < 5; i++) syllable(v, { c: 'h', v: 'a' }, f * (1.3 - i * .07), i * .15, .09, .1 * (1 - i * .12), OUT); },
  cough: () => { for (const at of [0, .34]) { hiss({ at, len: .16, vol: .2, f: 720, q: 1.4 }); tone(150, { to: 100, at, len: .1, vol: .08, type: 'sawtooth', cut: 900 }); } },
  sigh: () => { hiss({ len: 1.1, attack: .25, vol: .12, f: 1300, to: 620, q: 1.8 }); },
  breath: () => { hiss({ len: .5, attack: .3, vol: .07, f: 1500, to: 2100, q: 2 }); hiss({ at: .8, len: .7, attack: .2, vol: .06, f: 1100, to: 700, q: 2 }); },
  grunt: () => syllable(VOICE.rufus, { c: 'h', v: 'u' }, 96, 0, .2, .2, OUT),
  gasp: () => { hiss({ len: .28, attack: .2, vol: .16, f: 1200, to: 2600, q: 1.8 }); },
  cheer: () => { for (let i = 0; i < 12; i++) { const w = R(0, 1) < .5 ? VOICE.him : VOICE.woman; placed({ pan: R(-.8, .8), vol: .5, at: R(0, .25) }, () => { syllable(w, { c: '', v: 'e', long: true }, w.f * R(1.3, 1.7), 0, R(.7, 1.2), .1, OUT); }); } hiss({ at: .2, len: 1.8, attack: .4, vol: .12, f: 1900, q: .7 }); },
  handsome: () => { for (let i = 0; i < 9; i++) placed({ pan: R(-.6, .6), at: i * .11 + R(0, .08) }, () => hiss({ len: .03, vol: .16, f: R(1100, 1900), q: 1 })); },
  chatter: () => { const v = VOICE[['him', 'her', 'woman', 'landlord', 'abel', 'nora'][R(0, 6) | 0]], n = 5 + R(0, 7); for (let i = 0, at = 0; i < n; i++) { const len = R(.07, .15); syllable(v, { c: 'tmsl'[R(0, 4) | 0], v: 'aeiou'[R(0, 5) | 0] }, v.f * R(.86, 1.2) * (1 - i * .012), at, len, .07, OUT); at += len + (R(0, 1) < .15 ? .12 : .015); } },
  tv: () => { const v = VOICE.brolly; for (let i = 0, at = 0; i < 11; i++) { syllable(v, { c: 'tsm'[i % 3], v: 'aeiou'[R(0, 5) | 0] }, v.f * R(.9, 1.15), at, .1, .07, OUT); at += R(.11, .19); } hiss({ at: 1.9, len: 1.2, attack: .3, vol: .05, f: 2100, q: .7 }); },
  // outside: animals, water, wind
  gulls: () => { for (const [at, k] of [[0, 1], [.42, .92], [.8, .84]]) { tone(1150 * k, { to: 1620 * k, at, len: .13, attack: .03, vol: .04, type: 'sawtooth', cut: 3000 }); tone(1620 * k, { to: 900 * k, at: at + .12, len: .22, vol: .04, type: 'sawtooth', cut: 2600 }); } },
  lap: () => { hiss({ len: 1.3, attack: .5, vol: .18, f: 420, to: 900, q: 1.2 }); for (let i = 0; i < 5; i++) { const f = R(300, 620); tone(f, { to: f * 1.5, at: .3 + R(0, .8), len: .07, vol: .035 }); } },
  pigeon: () => { for (const at of [0, .42, .84]) tone(330, { to: 290, at, len: .3, attack: .08, vol: .06, type: 'triangle', cut: 700 }); },
  wings: () => { for (let i = 0; i < 9; i++) hiss({ at: i * .075, len: .05, vol: .13 * (1 - i * .09), f: 900 + i * 60, q: 1 }); },
  bird: () => { const f = R(2500, 3300); for (let i = 0; i < 4; i++) tone(f * R(.9, 1.1), { to: f * R(1.1, 1.35), at: i * .13, len: .08, attack: .015, vol: .035 }); },
  crow: () => { for (const at of [0, .5]) { tone(560, { to: 430, at, len: .3, attack: .03, vol: .05, type: 'sawtooth', cut: 1700 }); hiss({ at, len: .28, vol: .06, f: 1300, q: 3 }); } },
  pant: () => { for (let i = 0; i < 7; i++) hiss({ at: i * .21, len: .13, attack: .04, vol: i % 2 ? .08 : .12, f: i % 2 ? 1300 : 1900, q: 1.6 }); },
  chain: () => { for (let i = 0; i < 10; i++) struck('iron', R(1500, 2900), { at: i * .055 + R(0, .04), vol: R(.03, .07), long: .3 }); },
  paws: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .13, len: .02, vol: .13, f: 2700, q: 2 }); },
  flutter: () => { for (let i = 0; i < 12; i++) hiss({ at: i * .06 + R(0, .02), len: .045, vol: .1 + .05 * Math.sin(i), f: R(1700, 3600), q: .7 }); },
  branch: () => { hiss({ len: .5, attack: .2, vol: .14, f: 2900, q: .8 }); for (const at of [.24, .33, .5]) { tone(410, { to: 330, at, len: .05, vol: .14, type: 'triangle' }); hiss({ at, len: .025, vol: .2, f: 2300, q: 2 }); } },
  gutter: () => { for (let i = 0; i < 9; i++) { const f = R(520, 1500); tone(f, { to: f * 1.4, at: R(0, 1.8), len: .05, vol: R(.02, .05) }); } hiss({ len: 2, attack: .4, vol: .05, f: 1300, q: 1.5 }); },
  tinroof: () => { for (let i = 0; i < 10; i++) { tone(R(700, 1300), { at: R(0, 1.4), len: .03, vol: R(.02, .06), type: 'triangle' }); hiss({ at: R(0, 1.4), len: .015, vol: .08, f: 2600, q: 2 }); } },
  // machines and wires
  line: () => { hiss({ len: 2.2, attack: .1, vol: .05, f: 2100, q: .5, out: WIRE }); for (let i = 0; i < 6; i++) hiss({ at: R(0, 2), len: .015, vol: .16, f: 1900, q: 1, out: WIRE }); },
  flicker: () => { for (let i = 0; i < 6; i++) { const at = R(0, .9); hiss({ at, len: .03, vol: .16, f: 3900, q: 3 }); tone(100, { at, len: .09, vol: .06, type: 'sawtooth', cut: 1200 }); } },
  modem: () => { for (const [f, at, len] of [[1200, 0, .3], [2250, .34, .26], [1650, .64, .22]]) tone(f, { at, len, attack: .02, vol: .03 }); hiss({ at: .9, len: 1.4, attack: .05, vol: .07, f: 1900, q: 1.4 }); hiss({ at: 1.3, len: .9, attack: .05, vol: .05, f: 2900, q: 5 }); },
  typing: () => { for (let i = 0, at = 0; i < 9; i++) { hiss({ at, len: .02, vol: R(.1, .2), f: R(1900, 3300), q: 2 }); tone(260, { to: 180, at, len: .02, vol: .05 }); at += R(.07, .2); } },
  disk: () => { for (let i = 0; i < 7; i++) hiss({ at: i * .055 + R(0, .02), len: .02, vol: .08, f: 1250, q: 7 }); },
  shutter: () => { for (let i = 0; i < 16; i++) hiss({ at: i * .055, len: .05, vol: .16, f: R(900, 1900), q: 1.6 }); NOISES.shut(); },
  engaged: () => { for (let i = 0; i < 5; i++) tone(425, { at: i * .5, len: .26, attack: .01, vol: .05, out: WIRE }); },
  rotary: () => { for (let k = 0, at = 0; k < 3; k++) { hiss({ at, len: .35, attack: .1, vol: .1, f: 1400, to: 2100, q: 3 }); at += .4; const n = 3 + R(0, 5) | 0; for (let i = 0; i < n; i++) hiss({ at: at + i * .07, len: .02, vol: .17, f: 1900, q: 4 }); at += n * .07 + .2; } },
  beep: () => { for (const [at, f] of [[0, 880], [.2, 660]]) tone(f, { at, len: .24, attack: .01, vol: .06, type: 'triangle' }); },
  kettle: () => { hiss({ len: 2.4, attack: 1.4, vol: .1, f: 1100, to: 2300, q: 2 }); tone(1900, { to: 2350, at: 1.2, len: 1.3, attack: .7, vol: .02 }); },
  fridge: () => { tone(98, { len: .3, vol: .12, type: 'sawtooth', cut: 260 }); NOISES.rattle(); },
  above: () => { for (let i = 0; i < 6; i++) { tone(70, { to: 42, at: i * .5, len: .12, vol: .2 }); hiss({ at: i * .5, len: .05, vol: .04, f: 260 }); } },
  click: () => { hiss({ len: .03, vol: .25, f: 3200 }); tone(420, { to: 180, len: .035, vol: .05 }); },
  touch: () => hiss({ len: .05, vol: .035, f: 4200, to: 3000 }),
  slide: () => { hiss({ len: .2, attack: .05, vol: .2, f: 1500, to: 3800, q: .7 }); hiss({ at: .17, len: .04, vol: .18, f: 900 }); },
  hangup: () => { hiss({ len: .05, vol: .5, f: 900 }); tone(150, { to: 70, len: .09, vol: .35 }); tone(1500, { at: .03, len: .3, vol: .02, type: 'triangle' }); },
  paper: () => { for (let i = 0; i < 4; i++) hiss({ at: i * .05 + R(0, .03), len: R(.05, .13), vol: R(.12, .28), f: R(2500, 5200), to: R(1800, 4200), q: .6 }); },
  pencil: () => { for (let i = 0; i < 3; i++) hiss({ at: i * .07, len: .06, vol: .16, f: 3800 + i * 500, q: 2.5 }); },
  whirl: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .16, len: .15, attack: .06, vol: .05 + i * .035, f: 700 + i * 90, to: 1500 + i * 160, q: 1.4 }); },
  stamp: () => { tone(120, { to: 38, len: .28, vol: .9 }); hiss({ len: .07, vol: .9, f: 500, q: .5 }); hiss({ at: .3, len: .25, vol: .1, f: 2600, to: 900 }); tone(62, { at: .02, len: .4, vol: .3 }); },
  knock: () => { for (const at of [0, .34, .62]) struck('plank', 176 * R(.97, 1.03), { at, vol: .42, long: .8, bright: 1500 }); },
  coin: () => { for (const [i, n] of [96, 100, 103].entries()) tone(hz(n), { at: i * .07, len: .22, vol: .07, type: 'triangle' }); },
  steps: () => { hiss({ len: .22, vol: .1, f: 380, to: 900, q: 6 }); for (let i = 0; i < 4; i++) { tone(92, { to: 50, at: .16 + i * .24, len: .09, vol: .32 }); hiss({ at: .16 + i * .24, len: .04, vol: .16, f: 900 }); } },
  ring: () => { for (const s of [0, .55]) for (let i = 0; i < 10; i++) tone(i % 2 ? 1180 : 940, { at: s + i * .04, len: .06, vol: .06, type: 'square', cut: 2600 }); },
  pickup: () => { hiss({ len: .05, vol: .5, f: 1500 }); tone(180, { to: 90, len: .06, vol: .3 }); tone(350, { at: .12, len: .5, vol: .04, attack: .02 }); tone(440, { at: .12, len: .5, vol: .04, attack: .02 }); },
  train: () => { hiss({ len: 9, attack: 4, vol: .24, f: 160, to: 110, q: .7 }); for (let i = 0; i < 16; i++) { const v = .13 * Math.sin((i + 1) / 17 * Math.PI); for (const j of [0, .13]) hiss({ at: 1 + i * .5 + j, len: .07, vol: v, f: 420 }); } },
  thunder: () => { hiss({ at: .9, len: 4.5, attack: .35, vol: .9, f: 130, to: 50, type: 'lowpass' }); hiss({ at: 1.5, len: 3, attack: .5, vol: .5, f: 90, type: 'lowpass' }); },
  // what an old house does at night: nothing loud, nothing sudden
  creak: () => { for (let i = 0; i < 7; i++) hiss({ at: i * .09 + R(0, .05), len: .05, vol: .14 + i * .02, f: 300 + i * 34, q: 14 }); },
  sag: () => { tone(98, { to: 82, len: 1.5, attack: .3, vol: .09, type: 'sawtooth', cut: 240 }); tone(49, { len: 1.8, attack: .3, vol: .12 }); },
  horn: () => { for (const [at, len] of [[0, 2.4], [3.4, 3.6]]) { tone(87, { at, len, attack: .7, vol: .07, type: 'triangle', cut: 260 }); tone(92.5, { at, len, attack: .9, vol: .045, type: 'triangle', cut: 220 }); } },
  // the radio: a turn of the dial, and somebody reading the news through a small speaker
  tune: () => { hiss({ len: .5, vol: .14, f: 1200, to: 3400, q: 1.2 }); hiss({ at: .3, len: .35, vol: .1, f: 3000, to: 1700, q: 2 }); tone(620, { to: 1500, at: .1, len: .3, vol: .02 }); },
  news: () => { for (const [i, n] of [79, 76, 72].entries()) tone(hz(n), { at: i * .22, len: .4, vol: .05, type: 'triangle' }); let at = 1; for (let i = 0; i < 34; i++) { const f = R(132, 178); tone(f, { to: f * R(.85, 1.08), at, len: .1, vol: .06, type: 'sawtooth', cut: R(700, 1500) }); at += R(0, 1) < .16 ? .42 : R(.11, .17); } },
  // small things in the films and around the table
  clink: () => struck('glass', 1870, { vol: .12, long: 2, bright: 6000 }),
  drop: () => { tone(900, { to: 1500, len: .06, vol: .07 }); tone(620, { to: 980, at: .05, len: .09, vol: .035 }); },
  crash: () => {
    // the blow, the tin that folds for a third of a second, what rings, what breaks, what falls off
    hard(1.7, () => { hiss({ len: .09, attack: .0006, vol: 1, f: 2400, q: .3 }); hiss({ len: .5, attack: .001, vol: .8, f: 700, to: 240, q: .4 }); tone(118, { to: 38, len: .4, attack: .001, vol: .8 }); struck('sheet', 142, { vol: .8, long: 2.2, bright: 1800 }); for (let i = 0; i < 26; i++) { const at = R(0, 1) ** 1.8 * .42; struck('sheet', R(210, 1100), { at, vol: R(.16, .42) * (1 - at * 1.5), long: R(.3, 1), bright: R(1800, 5200), off: .08 }); } });
    for (let i = 0; i < 5; i++) hiss({ at: .05 + i * .06 + R(0, .03), len: R(.08, .16), vol: .3, f: R(900, 2600), to: R(500, 1500), q: 5 }); struck('iron', 305, { at: .03, vol: .26, long: 1.8 }); struck('iron', 520, { at: .3, vol: .12, long: 1 });
    for (let i = 0; i < 40; i++) struck('glass', R(1700, 6000), { at: .05 + R(0, 1) ** 1.7 * 1.3, vol: R(.03, .12), long: R(.3, .9) }); for (const [at, v] of [[.62, .3], [.8, .18], [.92, .1]]) struck('sheet', R(330, 420), { at, vol: v, bright: 3000 });
  },
  ticking: () => { for (let i = 0; i < 9; i++) { hiss({ at: i * .9, len: .025, vol: .22, f: i % 2 ? 2100 : 2900, q: 5 }); tone(i % 2 ? 410 : 520, { at: i * .9, len: .04, vol: .035 }); } },
  low: () => { tone(41, { len: 6, attack: 2, vol: .3 }); tone(43.5, { len: 6, attack: 2.4, vol: .24 }); hiss({ len: 5, attack: 2.4, vol: .09, f: 260, to: 120, q: 3 }); },
  wind: () => { for (const [at, len, f] of [[0, 3.6, 420], [2.2, 4.4, 560]]) hiss({ at, len, attack: len * .5, vol: .3, f: f * .6, to: f * 1.5, q: 4 }); },
  gust: () => hiss({ len: 3.4, attack: 1.5, vol: .13, f: R(260, 380), to: R(480, 760), q: 4.5 }),
  door: () => { NOISES.creak(); hiss({ at: .8, len: .3, vol: .5, f: 300, q: .7 }); tone(105, { to: 48, at: .8, len: .3, vol: .5 }); },
  up: () => { for (let i = 0; i < 9; i++) tread(i * .78, .16 + i * .03); },
  thirteen: () => { for (let i = 0; i < 13; i++) tread(.5 + i * .75, .13 + i * .025); },
  fourteenth: () => { tread(1.6, .6); hiss({ at: 2.7, len: 1.1, attack: .5, vol: .05, f: 900, q: 3 }); },
  dial: () => { for (const at of [.3, 3.2]) { tone(425, { at, len: 1.1, attack: .03, vol: .06, out: WIRE }); tone(450, { at, len: 1.1, attack: .03, vol: .04, out: WIRE }); } },
  lampout: () => { tone(120, { to: 116, len: .5, vol: .06, type: 'sawtooth', cut: 900 }); for (const at of [0, .16, .31, .52]) hiss({ at, len: .03, vol: .2, f: 4200, q: 3 }); tone(1500, { to: 240, at: .56, len: .4, vol: .035 }); },
  lampon: () => { for (const at of [0, .2, .34]) hiss({ at, len: .03, vol: .18, f: 4200, q: 3 }); tone(100, { at: .5, len: 3, attack: .2, vol: .05, type: 'sawtooth', cut: 500 }); tone(1870, { at: .5, len: .7, vol: .03 }); },
  thud: () => { struck('plank', 112, { vol: .36, bright: 900 }); hiss({ len: .06, vol: .12, f: 700 }); },
  pull: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .035, len: .03, vol: .06 + i * .015, f: 2200 + i * 420, q: 7 }); tone(330, { to: 392, at: .2, len: .35, vol: .05, type: 'triangle' }); },
  wrong: () => { tone(196, { to: 175, len: .16, vol: .08, type: 'triangle', cut: 700 }); hiss({ len: .05, vol: .06, f: 1500 }); },
  drawer: () => { hiss({ len: .38, attack: .1, vol: .16, f: 480, to: 900, q: 1.6 }); NOISES.thud(); },
  chair: () => { hiss({ len: .34, attack: .05, vol: .13, f: 420, to: 560, q: 9 }); },
  // what can be heard around a place
  drip: () => { const f = R(760, 1100); tone(f, { to: f * 1.6, len: .06, vol: .045 }); },
  pipe: () => { tone(R(170, 230), { len: .5, vol: .05, type: 'triangle', cut: 800 }); tone(R(300, 340), { at: .3, len: .35, vol: .025 }); },
  tick2: () => { hiss({ len: .02, vol: .07, f: 2700, q: 5 }); hiss({ at: 1, len: .02, vol: .055, f: 2100, q: 5 }); },
  crackle: () => { for (let i = 0; i < 5; i++) hiss({ at: R(0, .7), len: .014, vol: R(.06, .16), f: R(1300, 4200), q: 2 }); },
  glasses: () => { for (let i = 0; i < 2 + (R(0, 2) | 0); i++) struck('glass', R(1500, 2600), { at: i * R(.09, .16), vol: .045, long: 1.3 }); },
  cups: () => { struck('china', R(1300, 1900), { vol: .06, long: 1.5 }); if (R(0, 1) < .5) struck('china', R(1500, 2300), { at: R(.08, .2), vol: .035 }); },
  crowd: () => { const f = R(95, 220); for (let i = 0; i < 5 + R(0, 5); i++) tone(f * R(.85, 1.15), { at: i * R(.11, .16), len: .09, vol: .016, type: 'sawtooth', cut: 480 }); },
  buzz: () => tone(100, { len: R(1, 2.4), attack: .05, vol: .022, type: 'sawtooth', cut: 700 }),
  echo: () => { const f = R(380, 620); for (let i = 0; i < 4; i++) hiss({ at: i * .24, len: .05, vol: .09 / (i + 1), f, q: 3 }); },
  bark: () => { for (const at of R(0, 1) < .5 ? [0, .24] : [0]) { tone(420, { to: 210, at, len: .1, vol: .03, type: 'sawtooth', cut: 800 }); hiss({ at, len: .08, vol: .03, f: 700 }); } },
  belfry: () => { for (const [k, v] of [[1, .05], [2.4, .02], [3.1, .01]]) tone(196 * k, { len: 3.6, vol: v, attack: .02 }); },
  passing: () => hiss({ len: 3.2, attack: 1.5, vol: .1, f: 300, to: 170, q: .8 }),
  leaves: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .11 + R(0, .06), len: .09, vol: .05, f: R(2800, 5200), q: 1 }); },
  neighbour: () => { for (let i = 0; i < 4; i++) tone(74, { to: 48, at: i * .52, len: .1, vol: .08 }); },
  // the nights: a match, a flame that goes out, a fuse, a cup, somebody small and offended
  match: () => { hiss({ len: .09, vol: .3, f: 2600, to: 5200, q: 1.5 }); hiss({ at: .08, len: .5, attack: .04, vol: .16, f: 1500, to: 700, q: .6 }); },
  puff: () => { hiss({ len: .35, attack: .03, vol: .3, f: 900, to: 260, q: .6 }); hiss({ at: .3, len: .5, vol: .04, f: 4200, q: 2 }); },
  spark: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .045 + R(0, .03), len: .03, vol: R(.12, .3), f: R(2500, 6000), q: 1 }); tone(100, { len: .4, vol: .12, type: 'sawtooth', cut: 500 }); },
  screw: () => { for (let i = 0; i < 4; i++) hiss({ at: i * .13, len: .09, vol: .13, f: 1300 + i * 160, q: 8 }); tone(1250, { at: .55, len: .12, vol: .05, type: 'triangle' }); },
  cup: () => struck('china', 1420, { vol: .11, long: 1.3, bright: 4000 }),
  cat: () => { tone(420, { to: 760, len: .22, attack: .05, vol: .09, type: 'sawtooth', cut: 1700 }); tone(760, { to: 380, at: .2, len: .42, vol: .09, type: 'sawtooth', cut: 1400 }); for (let i = 0; i < 5; i++) hiss({ at: .7 + i * .1, len: .03, vol: .07, f: 700 }); },
  van: () => { hiss({ len: 2, attack: .9, vol: .3, f: 180, to: 300, q: 1.2 }); tone(48, { to: 70, len: 1.8, attack: .7, vol: .16, type: 'sawtooth', cut: 260 }); hiss({ at: 1.5, len: .35, vol: .06, f: 2600, to: 1900, q: 9 }); },
};
const tread = (at, v) => { tone(96, { to: 46, at, len: .12, vol: v }); hiss({ at, len: .05, vol: v * .5, f: 820 }); hiss({ at: at + .13, len: .1, vol: v * .2, f: 340, q: 10 }); };
export { NOISES };

/* ---- the air of a place ---- */
/** A bed is painted once, a little longer than SPAN, and the end is laid over the beginning, so it goes round without a seam. */
export const SPAN = 14, TAIL = 3;
const UP = Float32Array.from({ length: 64 }, (_, i) => Math.sin(i / 63 * Math.PI / 2)), DOWN = UP.map((_, i) => UP[63 - i]);
function whole(node, vol, pan) { const g = C.createGain(), m = C.createGain(), p = C.createStereoPanner(); g.gain.value = 0; g.gain.setValueCurveAtTime(UP, 0, TAIL); g.gain.setValueCurveAtTime(DOWN, SPAN, TAIL - .01); m.gain.value = vol; p.pan.value = pan; node.connect(m).connect(g).connect(p).connect(OUT); return m.gain; }
/** Moving air: noise in a band that wanders. */
const air = (f, vol, { q = .6, type = 'bandpass', wob = .25, pan = 0, slow = 1.6 } = {}) => {
  const s = C.createBufferSource(), l = C.createBiquadFilter(); s.buffer = grain; s.loop = true; l.type = type; l.Q.value = q; l.frequency.value = f; s.connect(l); const g = whole(l, vol, pan); for (let t = 0; t < SPAN + TAIL; t += slow) { l.frequency.setTargetAtTime(f * R(1 - wob, 1 + wob), t, slow * .5); g.setTargetAtTime(vol * R(1 - wob, 1 + wob), t, slow * .5); } s.start(0, R(0, 3));
};
/** A machine that never stops. */
const hum = (f, vol, { type = 'sine', cut = 0, pan = 0 } = {}) => { const a = C.createOscillator(); a.type = type; a.frequency.value = Math.round(f * SPAN) / SPAN; let n = a; if (cut) { const l = C.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; n = a.connect(l); } whole(n, vol, pan); a.start(0); };
const some = (n, f, { wide = .9, vol = [.45, 1], cut = 0, pan = 0 } = {}) => { for (let i = 0; i < n; i++) placed({ at: (i + R(.05, .95)) * SPAN / n, pan: pan + R(-wide, wide), vol: R(...vol), cut }, typeof f === 'string' ? NOISES[f] : f); };
const city = (k = 1) => { air(150, .5 * k, { q: .5, wob: .3, slow: 2.4 }); air(420, .1 * k, { wob: .4, pan: -.5 }); air(520, .09 * k, { wob: .4, pan: .5 }); };
const wet = () => { some(26, 'drip', { vol: [.2, .7] }); some(3, 'gutter', { vol: [.4, .8] }); };
const folk = (n, o) => some(n, 'chatter', { wide: .95, vol: [.3, 1], cut: 1500, ...o });
/** name: [how loud it is, which room it sounds in, what it is made of] */
export const BEDS = {
  street: [.03, 'street', () => { city(); hum(100, .012, { type: 'sawtooth', cut: 800, pan: .3 }); some(2, 'tyres', { vol: [.25, .5], cut: 1400 }); wet(); some(1, 'bark', { cut: 700 }); some(1, 'chatter', { cut: 600, vol: [.3, .5] }); }],
  town: [.034, 'street', () => { city(1.1); some(4, 'tyres', { vol: [.3, .7], cut: 2600 }); folk(5, { cut: 1100, vol: [.2, .6] }); some(5, 'pigeon', { vol: [.2, .5] }); some(14, 'heel', { vol: [.1, .35], cut: 2400 }); some(3, 'bird'); some(1, 'honk', { vol: [.2, .4], cut: 1200 }); }],
  avenue: [.03, 'street', () => { air(130, .5, { wob: .4, slow: 2.8 }); air(560, .2, { q: 3, wob: .5, slow: 1.9, pan: -.6 }); air(760, .13, { q: 5, wob: .5, slow: 2.3, pan: .6 }); some(8, 'drip', { vol: [.2, .6] }); some(2, 'creakrope', { vol: [.3, .6], cut: 1800 }); some(1, 'bark', { cut: 500 }); }],
  storm: [.045, 'street', () => { air(300, .5, { q: 1.6, wob: .6, slow: 1.1, pan: -.4 }); air(640, .36, { q: 4, wob: .6, slow: 1.4, pan: .4 }); air(1500, .12, { q: 2, wob: .5, slow: .9 }); some(7, 'flutter', { vol: [.4, 1] }); some(5, 'creakrope', { vol: [.5, 1] }); some(3, 'rattle', { vol: [.4, .9] }); }],
  lot: [.03, 'street', () => { city(1.2); some(4, 'tyres', { vol: [.3, .8] }); hum(120, .02, { type: 'sawtooth', cut: 900, pan: -.5 }); some(3, 'trolley', { vol: [.2, .5], cut: 1800 }); wet(); some(1, 'honk', { vol: [.2, .3], cut: 900 }); }],
  market: [.042, 'street', () => { city(.8); folk(16, { cut: 2100, vol: [.3, 1] }); some(3, 'boxdown', { vol: [.3, .7] }); some(4, 'flutter', { vol: [.2, .4] }); some(5, 'pigeon', { vol: [.3, .6] }); some(2, 'laugh', { vol: [.4, .8] }); some(10, 'step', { vol: [.15, .4] }); some(2, 'trolley', { vol: [.3, .5] }); }],
  river: [.034, 'street', () => { air(110, .5, { wob: .3 }); air(900, .1, { wob: .4, q: 1.2 }); some(8, 'lap', { vol: [.5, 1] }); some(2, 'gulls', { vol: [.3, .7] }); some(4, 'creakrope', { vol: [.2, .5] }); some(5, 'rattle', { vol: [.1, .25] }); }],
  office: [.015, 'room', () => { air(120, .4, { wob: .2 }); air(900, .025, { q: 2 }); hum(50, .03); some(14, 'tick2', { wide: 0, pan: -.35, vol: [.9, 1] }); some(2, 'pipe', { vol: [.5, 1], cut: 1200 }); some(2, 'tyres', { vol: [.12, .25], cut: 420, pan: -.4, wide: .4 }); some(2, 'creak', { vol: [.2, .5] }); }],
  cafe: [.036, 'room', () => { air(300, .16, {}); hum(98, .03, { type: 'sawtooth', cut: 240, pan: .5 }); folk(13, { cut: 1700 }); some(10, 'cups', { vol: [.5, 1.4] }); some(3, 'plates', { vol: [.4, .9] }); some(2, 'spoon', { vol: [.4, .9] }); some(1, 'steam', { pan: .6, wide: .1, vol: [.4, .6] }); some(2, 'chair', { vol: [.4, .8] }); some(1, 'laugh', { cut: 1800, vol: [.5, .9] }); }],
  closed: [.02, 'room', () => { air(140, .3); hum(98, .09, { type: 'sawtooth', cut: 330, pan: .5 }); hum(196, .02, { pan: .5 }); some(7, 'drip', { pan: .3, wide: .1, vol: [.8, 1.4] }); some(1, 'fridge', { pan: .5, wide: 0 }); some(2, 'tyres', { cut: 500, vol: [.2, .3] }); some(14, 'tick2', { wide: 0, pan: -.5, vol: [.4, .5] }); }],
  kitchen: [.024, 'room', () => { air(200, .2); hum(98, .05, { type: 'sawtooth', cut: 300, pan: -.6 }); some(10, 'drip', { pan: .4, wide: .05, vol: [.9, 1.5] }); some(3, 'cups', { vol: [.5, 1] }); some(2, 'pipe'); some(1, 'above', { cut: 300 }); some(2, 'tv', { cut: 520, vol: [.3, .5], pan: -.7, wide: .1 }); }],
  studio: [.022, 'room', () => { air(620, .13, { q: 1.6, wob: .06 }); hum(118, .035, { type: 'sawtooth', cut: 500 }); hum(3400, .0025); some(4, 'disk', { vol: [.6, 1] }); some(1, 'typing', { vol: [.4, .7] }); some(2, 'tyres', { cut: 420, vol: [.2, .3] }); }],
  ballroom: [.026, 'hall', () => { air(170, .3, { wob: .2 }); air(700, .05); some(6, 'echo', { vol: [.3, .8] }); some(5, 'glasses', { vol: [.6, 1.3] }); some(4, 'step', { vol: [.2, .4] }); some(2, 'chair', { vol: [.4, .7] }); some(3, 'chatter', { cut: 900, vol: [.2, .5] }); }],
  bar: [.045, 'room', () => { air(260, .2); folk(22, { cut: 1500, vol: [.4, 1.1] }); some(8, 'glasses', { vol: [.8, 1.8] }); some(4, 'laugh', { vol: [.5, 1] }); for (let i = 0; i < 28; i++) tone(i % 4 === 2 ? 62 : 49, { to: 41, at: i * .5, len: .2, vol: .12, cut: 160 }); some(2, 'thud', { vol: [.3, .6] }); some(1, 'coins'); }],
  hall: [.024, 'hall', () => { air(130, .4, { wob: .2 }); hum(100, .012, { type: 'triangle' }); some(7, 'heel', { vol: [.25, .7] }); some(3, 'cough', { vol: [.2, .5] }); some(3, 'chatter', { cut: 800, vol: [.2, .4] }); some(2, 'paper', { vol: [.2, .5] }); some(1, 'shut', { vol: [.2, .3], cut: 700 }); }],
  cabin: [.03, 'box', () => { air(200, .3, { wob: .4 }); air(480, .12, { q: 4, wob: .5 }); some(26, 'crackle', { pan: -.3, wide: .1, vol: [.5, 1.2] }); some(3, 'creak', { vol: [.4, .8] }); some(1, 'gulls', { cut: 1300, vol: [.2, .4] }); some(3, 'lap', { cut: 700, vol: [.3, .5] }); }],
  cell: [.024, 'stairs', () => { air(140, .3, { wob: .1 }); hum(100, .06, { type: 'sawtooth', cut: 1500 }); hum(300, .012, { type: 'triangle' }); some(4, 'drip', { vol: [.6, 1.1] }); some(2, 'boot', { vol: [.15, .35], cut: 600 }); some(1, 'lock', { vol: [.3, .5], cut: 1300 }); some(1, 'cough', { cut: 700, vol: [.3, .5] }); some(3, 'flicker', { vol: [.1, .25] }); }],
  yard: [.03, 'street', () => { city(.6); air(2700, .05, { wob: .6, slow: 1.1, pan: -.4 }); some(9, 'leaves', { vol: [.6, 1.4], pan: -.3, wide: .4 }); some(6, 'bird', { vol: [.4, 1] }); some(2, 'crow', { vol: [.2, .4] }); some(3, 'pigeon', { vol: [.3, .7] }); some(2, 'plates', { cut: 1300, vol: [.2, .4], pan: .6, wide: .1 }); }],
  flat: [.02, 'room', () => { air(150, .3); some(4, 'tv', { cut: 480, vol: [.5, .8], pan: .7, wide: .1 }); some(2, 'pipe'); some(2, 'above', { cut: 260, vol: [.5, 1] }); some(3, 'tyres', { cut: 480, vol: [.2, .4], pan: -.5, wide: .3 }); some(14, 'tick2', { wide: 0, pan: .2, vol: [.4, .5] }); }],
  third: [.016, 'room', () => { air(110, .4, { wob: .3 }); air(520, .04, { q: 5, wob: .4 }); some(14, 'tick2', { wide: 0, vol: [1, 1.1] }); some(3, 'creak', { vol: [.3, .6] }); some(2, 'pipe', { cut: 700 }); some(1, 'above', { cut: 200, vol: [.4, .6] }); }],
  vault: [.024, 'hall', () => { air(210, .34, { wob: .08, q: 1.2 }); hum(60, .05); some(4, 'echo', { vol: [.4, .9] }); some(2, 'drawer', { vol: [.2, .5], cut: 1600 }); some(3, 'paper', { vol: [.2, .5] }); some(5, 'heel', { vol: [.15, .35], cut: 1800 }); some(3, 'stampdown', { vol: [.15, .3], cut: 1100 }); }],
  stairs: [.02, 'stairs', () => { air(180, .3, { wob: .4 }); air(620, .07, { q: 6, wob: .5, slow: 2.4 }); some(3, 'creak', { vol: [.5, 1] }); some(2, 'pipe', { vol: [.4, .8] }); some(4, 'drip', { vol: [.4, .8] }); some(1, 'shut', { cut: 380, vol: [.3, .5] }); some(1, 'tv', { cut: 420, vol: [.3, .5] }); }],
  corridor: [.022, 'stairs', () => { air(160, .26); hum(100, .05, { type: 'sawtooth', cut: 1100, pan: .3 }); some(3, 'flicker', { vol: [.15, .3], pan: .3, wide: .1 }); some(3, 'tv', { cut: 460, vol: [.4, .7], pan: -.8, wide: .1 }); some(8, 'drip', { pan: -.2, wide: .1, vol: [.6, 1] }); some(1, 'above', { cut: 260 }); some(1, 'cough', { cut: 500, vol: [.4, .6] }); }],
  booth: [.034, 'box', () => { air(380, .12); hum(425, .012, { pan: .2 }); hum(100, .02, { type: 'sawtooth', cut: 900 }); some(16, 'tinroof', { vol: [.6, 1.3] }); some(5, 'gutter', { vol: [.5, 1] }); some(2, 'tyres', { cut: 900, vol: [.4, .7] }); }],
  lamp: [.028, 'street', () => { city(.7); hum(100, .06, { type: 'sawtooth', cut: 1400, pan: .15 }); hum(200, .016, { type: 'triangle', pan: .15 }); some(4, 'flicker', { pan: .15, wide: 0, vol: [.1, .3] }); some(7, 'flutter', { pan: .2, wide: .1, vol: [.05, .14] }); wet(); some(1, 'chatter', { cut: 500, vol: [.4, .6] }); }],
  pencils: [.014, 'room', () => { air(130, .3); some(14, 'tick2', { wide: 0, pan: -.35, vol: [.9, 1] }); some(3, 'bird', { cut: 1600, vol: [.2, .5], pan: -.6, wide: .2 }); some(1, 'creak', { vol: [.2, .4] }); }],
  workshop: [.028, 'room', () => { air(220, .24); air(1700, .02); some(12, 'crackle', { pan: .7, wide: .05, vol: [.4, .9] }); some(1, 'saw', { cut: 1100, vol: [.2, .3], pan: -.7, wide: .1 }); some(2, 'hammer', { cut: 900, vol: [.12, .25], pan: -.6, wide: .3 }); some(3, 'creak', { vol: [.3, .6] }); some(2, 'tyres', { cut: 500, vol: [.2, .3] }); }],
  cellar: [.024, 'cellar', () => { air(95, .5, { wob: .3 }); air(330, .08, { q: 6, wob: .5, slow: 2.6 }); some(11, 'drip', { vol: [.7, 1.6] }); some(3, 'pipe', { vol: [.6, 1] }); some(2, 'above', { cut: 240, vol: [.6, 1] }); some(2, 'creak', { vol: [.3, .7] }); some(14, 'crackle', { vol: [.12, .3], wide: .1 }); }],
  lobby: [.024, 'hall', () => { air(210, .28, { wob: .1 }); hum(120, .03, { type: 'sawtooth', cut: 700 }); some(2, 'ring', { cut: 900, vol: [.15, .3] }); some(3, 'typing', { vol: [.3, .6], cut: 2200 }); some(5, 'boot', { vol: [.12, .3] }); some(3, 'chatter', { cut: 800, vol: [.2, .4] }); some(2, 'paper', { vol: [.3, .6] }); }],
  // rain by itself: outside on stone and tin, inside on a pane of glass
  rain: [.05, '', () => { air(3400, .3, { q: .4, wob: .08 }); air(900, .2, { q: .5, wob: .1 }); some(46, 'drip', { vol: [.3, 1.1] }); some(8, 'tinroof', { vol: [.5, 1.1] }); some(4, 'gutter', { vol: [.7, 1.4], pan: -.5, wide: .3 }); }],
  pane: [.045, '', () => { air(620, .4, { q: .5, wob: .1 }); air(1900, .06, { wob: .2, pan: -.4 }); some(90, () => { hiss({ len: .018, vol: R(.1, .5), f: R(1300, 3200), q: 3 }); tone(R(500, 900), { len: .025, vol: .05 }); }, { pan: -.35, wide: .5 }); some(3, 'gutter', { vol: [.6, 1], pan: -.6, wide: .1, cut: 1500 }); }],
  winter: [.028, 'street', () => { air(240, .4, { q: 2, wob: .5, slow: 2 }); air(900, .1, { q: 6, wob: .4, slow: 2.6, pan: .5 }); some(3, 'crow', { vol: [.3, .6], cut: 2000 }); some(2, 'leaves'); some(1, 'belfry', { vol: [.5, .7] }); some(2, 'tyres', { cut: 700, vol: [.2, .4] }); }],
};
/** What passes by now and then on top of it, and how many seconds lie between two of each on average. */
export const AROUND = {
  street: [['passing', 15], ['tyres', 19], ['bark', 34], ['belfry', 95], ['gust', 36], ['chatter', 26], ['siren', 110], ['tram', 70]], town: [['tyres', 11], ['passing', 17], ['honk', 52], ['wings', 40], ['chatter', 15], ['tram', 48], ['laugh', 45], ['belfry', 95]], desk: [['pipe', 38], ['neighbour', 60], ['chair', 50], ['tyres', 48], ['above', 70]],
  office: [['pipe', 36], ['passing', 42], ['neighbour', 55], ['above', 64], ['creak', 45], ['tram', 90]], cafe: [['cups', 7], ['crowd', 11], ['chair', 24], ['glasses', 19], ['steam', 26], ['till', 38], ['shopbell', 44], ['laugh', 32], ['spoon', 21]], closed: [['buzz', 14], ['pipe', 26], ['passing', 20], ['fridge', 34]],
  lot: [['tyres', 9], ['buzz', 16], ['bark', 40], ['cardoor', 24], ['motor', 38], ['trolley', 30], ['honk', 55]], market: [['chatter', 5], ['boxdown', 14], ['wings', 19], ['laugh', 22], ['trolley', 24], ['bark', 40]], kitchen: [['pipe', 24], ['cups', 28], ['cupboard', 34], ['kettle', 52], ['neighbour', 60]],
  studio: [['buzz', 14], ['disk', 11], ['typing', 17], ['modem', 58], ['neighbour', 40]], ballroom: [['glasses', 8], ['echo', 15], ['chair', 18], ['heel', 12], ['chatter', 26]], bar: [['crowd', 5], ['glasses', 6], ['thud', 26], ['laugh', 13], ['chatter', 6], ['cough', 31], ['pour', 27]],
  hall: [['echo', 11], ['belfry', 70], ['chair', 26], ['cough', 24], ['heel', 9], ['shut', 40], ['stampdown', 28]], cabin: [['gust', 12], ['creak', 26], ['bark', 40], ['gulls', 34], ['lap', 17]], cell: [['buzz', 7], ['echo', 15], ['passing', 28], ['lock', 36], ['boot', 21], ['cough', 48]],
  yard: [['leaves', 5], ['gust', 13], ['bark', 30], ['bird', 9], ['crow', 38], ['cat', 75], ['branch', 33]], flat: [['pipe', 18], ['neighbour', 26], ['passing', 24], ['tv', 16], ['above', 34]], vault: [['echo', 13], ['paper', 19], ['drawer', 26], ['heel', 16], ['stampdown', 31]],
  third: [['neighbour', 34], ['pipe', 26], ['drip', 20], ['above', 44], ['creak', 30]], stairs: [['creak', 14], ['pipe', 24], ['drip', 18], ['above', 34], ['shut', 47], ['keys', 60]], corridor: [['buzz', 9], ['drip', 12], ['creak', 24], ['tv', 17], ['cough', 50], ['neighbour', 39]],
  avenue: [['gust', 11], ['bark', 28], ['passing', 24], ['creakrope', 14], ['belfry', 90]], storm: [['gust', 4], ['wind', 12], ['rattle', 7], ['flutter', 5], ['shut', 23]], river: [['lap', 5], ['gulls', 14], ['horn', 60], ['gust', 17], ['chain', 26]], booth: [['buzz', 9], ['tyres', 16], ['tinroof', 4]], lamp: [['buzz', 5], ['gust', 12], ['flicker', 11], ['tyres', 28]],
  pencils: [['creak', 20], ['bird', 12]], workshop: [['creak', 18], ['crackle', 5], ['hammer', 44], ['passing', 27]], cellar: [['drip', 6], ['pipe', 17], ['creak', 26], ['above', 38]], lobby: [['ring', 40], ['typing', 12], ['boot', 11], ['chatter', 17], ['stampdown', 23]], winter: [['gust', 8], ['crow', 21], ['leaves', 9]],
};
