// What is heard and when: the air of every place, the rain, the noises of the films, everybody's voice and the music. Everything is made on the spot from js/synth.js, there are no recordings.
// Browsers allow sound only after the first click or key, so nothing plays before it.
import { R, hz, tone, hiss, placed, plug, utter, lasts, NOISES, BEDS, AROUND, SPAN, TAIL } from './synth.js';
let ac = null, master, music, speaker, sound, air, wire, fx, send, rainGain, rainAir = {}, noise, want = { rain: 0, inside: false }, next = 0;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
export const off = { music: store.get('tertius.music') === 'off', sound: store.get('tertius.sound') === 'off' };

export function wake() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createDynamicsCompressor(); master.threshold.value = -15; master.knee.value = 14; master.ratio.value = 7; master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .35 + b * 2.4; }
  const gain = (v, to = master) => { const g = ac.createGain(); g.gain.value = v; g.connect(to); return g; };
  music = gain(loud()); speaker = ac.createBiquadFilter(); speaker.type = 'highpass'; speaker.frequency.value = 130; { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 3400; speaker.connect(l).connect(music); }
  sound = gain(off.sound ? 0 : 1); air = gain(AIR, sound); rainGain = gain(0, sound); fx = gain(1, sound); send = gain(0, sound); send.disconnect(); fx.connect(send); wire = ac.createBiquadFilter(); wire.type = 'bandpass'; wire.frequency.value = 1500; wire.Q.value = .9; wire.connect(fx);
  plug(ac, fx, wire, noise); next = ac.currentTime + .6; setInterval(tick, 200); setInterval(murmur, 250); weather(want.rain, want.inside); breathe(.2);
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
export function toggle(k) { off[k] = !off[k]; store.set(`tertius.${k}`, off[k] ? 'off' : 'on'); wake(); if (ac) (k === 'music' ? music : sound).gain.setTargetAtTime(k === 'music' ? loud() : off.sound ? 0 : 1, ac.currentTime, .15); }

/** While somebody speaks, the music, the rain and the room step back, otherwise nobody would hear the voice. In the films the music is quieter, there the place itself is what one should hear. */
let ducked = false; const AIR = .62;
const loud = () => (off.music ? 0 : ducked ? .13 : ['film', 'film2', 'night'].includes(want2) ? .3 : .46), pours = () => want.rain * (want.inside ? .5 : .8) * (ducked ? .55 : 1);
export function duck(on) { if (ducked === !!on) return; ducked = !!on; if (!ac) return; const slow = on ? .07 : .5; music.gain.setTargetAtTime(loud(), ac.currentTime, slow); rainGain.gain.setTargetAtTime(pours(), ac.currentTime, slow); air.gain.setTargetAtTime(on ? AIR * .6 : AIR, ac.currentTime, slow); }

/* ---- places ---- */
/** How a room answers: [seconds it rings, how much of it, how dull]. */
const ROOMS = { room: [.45, .16, 3600], box: [.16, .32, 2600], hall: [2.7, .42, 4200], stairs: [1.6, .4, 3000], cellar: [1.2, .34, 1700], street: [1.1, .15, 2200] }, answers = {};
function ring(name) {
  const [secs, , dull] = ROOMS[name], n = Math.ceil(ac.sampleRate * secs), b = ac.createBuffer(2, n, ac.sampleRate), k = Math.exp(-2 * Math.PI * dull / ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { y = k * y + (1 - k) * (Math.random() * 2 - 1); d[i] = y * (1 - i / n) ** 2 * 10 ** (-2 * i / n); }
    if (name === 'street') for (const [at, v] of [[.09, 6], [.21, 4], [.38, 2]]) d[Math.min(n - 1, (at + c * .013) * ac.sampleRate | 0)] += v * .1; }
  const v = ac.createConvolver(), g = ac.createGain(); v.buffer = b; g.gain.value = 0; send.connect(v).connect(g).connect(sound); return g;
}
/** The bed of a place, painted once off to the side. The last few are kept. */
const beds = new Map();
const bed = (name) => { if (beds.has(name)) { const p = beds.get(name); beds.delete(name); beds.set(name, p); return p; } const p = paint(name).catch(() => null); beds.set(name, p); if (beds.size > 8) beds.delete([...beds.keys()].find((k) => !['rain', 'pane', place].includes(k))); return p; };
async function paint(name) {
  const OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, rate = 32000, o = new OC(2, (SPAN + TAIL) * rate, rate); { const l = o.createBiquadFilter(); l.type = 'lowshelf'; l.frequency.value = 260; l.gain.value = -9; l.connect(o.destination); plug(o, l, l, noise); } try { BEDS[name][2](); } finally { plug(ac, fx, wire, noise); }
  // how loud it is counts from about 400 Hz up: the speakers of a notebook don't play the rest, but headphones do, so that has a limit as well
  const all = await o.startRendering(), n = SPAN * rate, b = ac.createBuffer(2, n, rate); let sum = 0, high = 0;
  for (let c = 0; c < 2; c++) { const s = all.getChannelData(c), d = b.getChannelData(c); d.set(s.subarray(0, n)); for (let i = n; i < s.length; i++) d[i - n] += s[i]; let low = 0; for (let i = 0; i < n; i++) { low += .0755 * (d[i] - low); sum += d[i] * d[i]; high += (d[i] - low) ** 2; } }
  const rms = (x) => Math.sqrt(x / (2 * n)) || 1; return { b, k: Math.min(BEDS[name][0] * .75 / rms(high), BEDS[name][0] * 1.7 / rms(sum)) };
}
function loop(q, to) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q.b; s.loop = true; g.gain.value = 0; s.connect(g).connect(to); s.start(ac.currentTime, R(0, SPAN)); return { s, g, k: q.k }; }

/** level 0 to 1; inside the rain is behind glass. */
export function weather(level, inside) {
  const same = want.rain === level && want.inside === inside; want = { rain: level, inside }; if (!ac || (same && rainAir.on)) return; rainGain.gain.setTargetAtTime(pours(), ac.currentTime, .7); if (!level) return; rainAir.on = true;
  for (const n of ['rain', 'pane']) bed(n).then((q) => { if (!q) return; const x = rainAir[n] ||= loop(q, rainGain); x.g.gain.setTargetAtTime((n === 'pane') === want.inside ? x.k : 0, ac.currentTime, .4); });
}
let place = 'street', due = {}, now = null;
/** The place somebody is in: its bed, its echo and what passes by. quick: a cut in a film doesn't fade. */
export function around(p, quick = false) { if (p === place || !AROUND[p]) return; place = p; due = {}; if (ac) breathe(quick ? .12 : .7); }
/** Get the air of the next places ready. */
export const foresee = (all) => { if (ac && !off.sound) for (const p of all) bed(p === 'desk' ? 'office' : p); };
function breathe(slow) {
  const name = place === 'desk' ? 'office' : place, room = BEDS[name][1]; for (const r of Object.keys(ROOMS)) if (answers[r] || r === room) (answers[r] ||= ring(r)).gain.setTargetAtTime(r === room ? ROOMS[r][1] : 0, ac.currentTime, .1);
  send.gain.value = 1; if (now?.name === name) return; const old = now, mine = now = { name }; bed(name).then((q) => { if (now !== mine) return old?.x && fade(old.x, slow); if (old?.x) fade(old.x, slow); if (!q) return; mine.x = loop(q, air); mine.x.g.gain.setTargetAtTime(q.k, ac.currentTime, slow); });
}
const fade = (x, slow) => { if (x.over) return; x.over = true; x.g.gain.setTargetAtTime(0, ac.currentTime, slow); x.s.stop(ac.currentTime + slow * 8); };
function murmur() { if (!ac || off.sound || ac.state !== 'running') return; for (const [n, s] of AROUND[place]) { due[n] ??= ac.currentTime + R(.15, 1.2) * s; if (ac.currentTime >= due[n]) { due[n] = ac.currentTime + R(.5, 1.6) * s; placed({ pan: R(-.85, .85), vol: R(.45, 1), cut: R(0, 1) < .4 ? R(900, 2400) : 0 }, NOISES[n]); } } }

/* ---- noises, voices, films ---- */
NOISES.hush = () => { for (const g of [rainGain, air]) { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .09); } tone(55, { len: 2.4, attack: .5, vol: .16 }); setTimeout(() => { rainGain.gain.setTargetAtTime(pours(), ac.currentTime, .6); air.gain.setTargetAtTime(ducked ? AIR * .6 : AIR, ac.currentTime, .6); }, 1500); };
export const noises = () => Object.keys(NOISES);
const ready = () => ac && !off.sound && ac.state === 'running';
export function sfx(name, arg) { if (ready()) NOISES[name]?.(arg); }
/** One word in somebody's voice. Gives back how long it takes, also when nothing can be heard, so that the text keeps the same pace. */
export function say(who, word, o) { if (ready()) utter(who, word, o); return lasts(who, word); }
/** What is heard in one shot of a film: [second, noise, pan, how loud]. A new shot cuts off the one before; nothing is left over from it. */
let track = null;
export function foley(hits = []) {
  if (track) { const g = track; track = null; g.gain.setTargetAtTime(0, ac.currentTime, .06); setTimeout(() => g.disconnect(), 700); } if (!ac || off.sound || !hits.length) return;
  track = ac.createGain(); track.connect(fx); for (const [at, name, pan = 0, vol = 1, cut = 0] of hits) if (NOISES[name]) placed({ at, pan, vol, cut, out: track }, NOISES[name]);
}

/* ---- music: sixteen short pieces, all in the same few keys. Every screen has a mood; a piece plays through, then there is only rain for a while, then another one. ---- */
/** bpm, beats in a bar, chords (bass first), top (notes to improvise with), lead and back (instruments), feel (how the bar is played), bars (how long the piece is). */
const SONGS = {
  lamp: { bpm: 54, chords: [[38, 53, 57, 60, 64], [34, 50, 53, 57, 60], [31, 53, 58, 62, 65], [33, 49, 55, 58, 64], [38, 53, 57, 60, 65], [41, 52, 55, 57, 60], [34, 50, 53, 57, 64], [33, 50, 52, 55, 61]], top: [69, 72, 74, 76, 77, 81], lead: 'keys', feel: 'slow', bars: 16 },
  river: { bpm: 44, chords: [[38, 57, 62, 65], [36, 55, 60, 64], [34, 53, 58, 62], [33, 52, 57, 61]], top: [74, 77, 81, 86], lead: 'bell', back: 'pad', feel: 'float', bars: 12 },
  waltz: { bpm: 84, len: 3, chords: [[33, 52, 57, 60], [40, 52, 56, 62], [33, 52, 57, 60], [38, 53, 57, 62], [41, 53, 57, 60], [36, 52, 55, 60], [40, 50, 56, 59], [33, 52, 57, 60]], top: [69, 71, 72, 76, 77, 81], lead: 'vibes', feel: 'waltz', bars: 24 },
  papers: { bpm: 72, chords: [[33, 55, 60, 64], [31, 55, 59, 62], [29, 55, 57, 60], [28, 52, 56, 59]], top: [64, 67, 69, 72, 74], lead: 'pluck', feel: 'tick', bars: 20 },
  ink: { bpm: 60, chords: [[36, 55, 59, 64], [33, 55, 60, 64], [41, 57, 60, 64], [38, 57, 60, 65], [43, 53, 59, 62], [36, 55, 59, 62]], top: [71, 72, 74, 76, 79], lead: 'keys', back: 'pad', feel: 'slow', bars: 12 },
  kettle: { bpm: 66, chords: [[41, 57, 60, 64], [38, 57, 60, 65], [43, 58, 62, 65], [36, 58, 64, 67]], top: [72, 74, 77, 79, 81], lead: 'keys', feel: 'roll', bars: 16 },
  corner: { bpm: 104, chords: [[38, 53, 60, 64], [43, 53, 59, 64], [36, 52, 59, 62], [33, 55, 61, 64]], top: [69, 72, 74, 75, 77, 79, 81], lead: 'vibes', feel: 'swing', bars: 32 },
  smoke: { bpm: 76, chords: [[34, 53, 56, 62], [39, 55, 61, 65], [34, 53, 56, 62], [41, 57, 63, 67]], top: [70, 73, 75, 76, 77, 80], lead: 'keys', feel: 'swing', bars: 24 },
  marble: { bpm: 50, chords: [[38, 50, 57, 62, 65], [36, 52, 55, 60, 67], [34, 50, 58, 62, 65], [33, 52, 57, 61, 64]], top: [74, 76, 77, 81], lead: 'organ', back: 'organ', feel: 'float', bars: 12 },
  wire: { bpm: 63, chords: [[26, 53, 57], [26, 53, 58], [26, 52, 57], [25, 53, 56]], top: [77, 80, 81, 86], lead: 'bell', back: 'pad', feel: 'pulse', bars: 16 },
  nerve: { bpm: 66, chords: [[26, 50, 51], [26, 50, 56], [25, 49, 50], [26, 51, 57], [27, 50, 51], [24, 48, 54]], top: [74, 75, 80, 81, 86], lead: 'far', feel: 'nerve', bars: 40 },   // it doesn't get anywhere and it doesn't stop
  // two that never quite come home: a music box with one tooth bent, and something under the floor
  hollow: { bpm: 52, len: 3, chords: [[38, 62, 65, 69], [38, 61, 65, 69], [34, 62, 65, 70], [33, 61, 64, 68], [38, 62, 65, 69], [31, 58, 62, 67], [33, 61, 64, 70], [33, 61, 64, 69]], top: [74, 75, 77, 81, 86, 87], lead: 'box', feel: 'waltz', bars: 24 },
  under: { bpm: 40, chords: [[26, 50, 57], [26, 51, 57], [26, 50, 56], [25, 49, 56]], top: [69, 70, 74, 75], lead: 'far', back: 'pad', feel: 'float', bars: 10 },
  morning: { bpm: 58, chords: [[41, 57, 60, 64, 67], [36, 55, 60, 64], [38, 57, 60, 65], [34, 53, 57, 62], [41, 57, 60, 65], [43, 58, 62, 65], [36, 53, 58, 62], [36, 52, 58, 60]], top: [72, 74, 76, 77, 79, 81, 84], lead: 'keys', feel: 'roll', bars: 16 },
  stairs: { bpm: 48, chords: [[34, 53, 57, 62], [36, 55, 60, 64], [33, 52, 57, 60], [38, 53, 57, 60], [31, 50, 58, 62], [36, 52, 58, 60], [41, 53, 57, 60], [41, 53, 57, 60]], top: [69, 72, 74, 77, 81], lead: 'keys', back: 'pad', feel: 'slow', bars: 24 },
};
/** The radio in the office: what plays there is up to whoever sits there. [frequency, name, pieces]. The last one belongs to nobody. */
export const STATIONS = { corner: ['88.4', 'Corner', ['corner', 'smoke']], city: ['92.1', 'City Radio', ['lamp', 'papers', 'waltz', 'ink', 'hollow']], parlour: ['97.6', 'Parlour', ['kettle', 'waltz', 'morning']], marble: ['101.3', 'Marble', ['marble', 'stairs', 'river']], nobody: ['107.9', '', ['nerve']], off: ['', '', []] };
export let station = Object.hasOwn(STATIONS, store.get('tertius.radio') || '') ? store.get('tertius.radio') : 'city';
const MOODS = { title: ['lamp', 'river'], film: ['river', 'hollow'], film2: ['hollow', 'under'], night: ['under', 'nerve'], last: ['nerve'], third: ['nerve', 'under'], radio: null, booth: ['lamp', 'ink', 'hollow'], studio: ['papers', 'waltz', 'hollow'], home: ['kettle', 'waltz'], bar: ['corner', 'smoke'], hall: ['marble'], tense: ['wire', 'under'], street: ['morning', 'river'], end: ['stairs'] };
let want2 = 'title', song = null, bars = 0, step = 0, heard = '', tape = null;
/** Which kind of music belongs to this screen. The one that plays fades out within a bar and the next one waits a moment. */
export function mood(m) {
  if (m === want2) return; want2 = m; if (ac) music.gain.setTargetAtTime(loud(), ac.currentTime, .6); if (!ac || !song || pieces().includes(song)) return;
  tape.gain.setTargetAtTime(0, ac.currentTime, .7); song = null; next = ac.currentTime + 2.6;
}
export const playing = () => song;
const pieces = () => (want2 === 'radio' ? STATIONS[station][2] : MOODS[want2]);
export function tune(id) {
  station = id; store.set('tertius.radio', id); if (off.music && id !== 'off') toggle('music'); sfx('tune'); if (!ac || want2 !== 'radio') return;
  if (song) tape.gain.setTargetAtTime(0, ac.currentTime, .06); song = null; next = ac.currentTime + .7;
}
const INSTRUMENTS = {
  keys: (n, when, vol, len) => { tone(hz(n), { when, len, vol, out: tape, attack: .012, cut: 1300 }); tone(hz(n) * 2.004, { when, len: len * .45, vol: vol * .22, out: tape, attack: .006 }); tone(hz(n) * .998, { when, len, vol: vol * .4, type: 'triangle', out: tape, attack: .03, cut: 700 }); },
  vibes: (n, when, vol, len) => { tone(hz(n), { when, len: len * 1.3, vol: vol * 1.1, out: tape, attack: .004 }); tone(hz(n) * 4, { when, len: len * .3, vol: vol * .18, out: tape, attack: .002 }); tone(hz(n) * 1.003, { when, len: len * 1.2, vol: vol * .4, out: tape, attack: .02 }); },
  box: (n, when, vol, len) => { const bent = n % 12 === 9 ? .982 : 1.002; tone(hz(n + 12) * bent, { when, len: Math.min(1.6, len * 1.4), vol: vol * .7, out: tape, attack: .002 }); tone(hz(n + 12) * 3.01, { when, len: .18, vol: vol * .16, out: tape, attack: .001 }); },
  far: (n, when, vol, len) => { for (const d of [.994, 1.006]) tone(hz(n) * d, { when, len: len * 1.8, vol: vol * .5, out: tape, attack: len * .5 }); },
  bell: (n, when, vol, len) => { tone(hz(n), { when, len: len * 2, vol: vol * .7, out: tape, attack: .01 }); tone(hz(n) * 2.76, { when, len: len * .7, vol: vol * .12, out: tape, attack: .004 }); },
  pluck: (n, when, vol, len) => { tone(hz(n), { when, len: Math.min(len, .7), vol: vol * 1.2, type: 'triangle', out: tape, attack: .004, cut: 1500 }); tone(hz(n) * 2, { when, len: .12, vol: vol * .3, out: tape, attack: .002 }); },
  organ: (n, when, vol, len) => { for (const [k, v] of [[1, .6], [2, .28], [3, .1], [.5, .3]]) tone(hz(n) * k, { when, len: len * 1.15, vol: vol * v, out: tape, attack: .35, cut: 1600 }); },
  pad: (n, when, vol, len) => { for (const d of [.997, 1.004]) tone(hz(n) * d, { when, len: len * 1.5, vol: vol * .34, type: 'sawtooth', out: tape, attack: len * .35, cut: 420 }); },
};
const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** One bar of a song from time w. */
function measure(o, c, w, beat, n) {
  const len = o.len || 4, L = beat * len, lead = INSTRUMENTS[o.lead], back = INSTRUMENTS[o.back || o.lead], bass = (f, at, l, vol = .3) => tone(hz(f), { when: w, at, len: l, vol, out: tape, attack: .025, cut: 320 }), brush = (at, vol, f = 5200, l = .06) => hiss({ when: w, at, len: l, vol, f, out: tape }), up = c.slice(1);
  // two notes that rub against each other, a pulse that trips, something thin that slides and never lands, and quick knocking that comes closer
  if (o.feel === 'nerve') {
    for (const d of [1, 1.018]) tone(hz(c[0]) * d, { when: w, len: L * 1.35, attack: L * .4, vol: .26, out: tape }); tone(hz(c[0] + 12), { when: w, len: L * 1.2, attack: L * .5, vol: .07, type: 'sawtooth', cut: 260, out: tape });
    up.forEach((x, i) => INSTRUMENTS.far(x + 12, w + i * .4, .05 + .02 * (n % 4), L)); const late = n % 5 === 3 ? .16 : 0;
    for (const [b, v] of [[0, .3], [.36, .2], [2 + late, .26], [2.36 + late, .16]]) tone(58, { to: 40, when: w, at: b * beat, len: .16, vol: v, out: tape });
    if (n % 2) { const f = hz(pick(o.top)); tone(f, { to: f * pick([.94, 1.06, 1.03]), when: w, at: beat * R(0, 1.5), len: beat * 3, attack: beat * 1.4, vol: .028, out: tape }); }
    const k = n % 8; if (k > 3) for (let i = 0; i < (k - 2) * 3; i++) hiss({ when: w, at: i * L / ((k - 2) * 3), len: .02, vol: .02 + k * .008, f: 1900, q: 8, out: tape });
    if (n % 8 === 7) hiss({ when: w, len: L, attack: L * .92, vol: .11, f: 500, to: 2600, q: 2, out: tape }); return;
  }
  if (o.back) up.forEach((x, i) => back(x, w + .02 * i, .07, L));
  if (o.feel === 'slow') { bass(c[0], 0, beat * 3.4); if (!o.back) up.forEach((x, i) => lead(x, w + .03 * i + R(0, .02), .085, L)); if (!o.back && Math.random() < .6) up.slice(1).forEach((x, i) => lead(x, w + beat * 2.5 + .02 * i, .04, beat * 1.8)); }
  if (o.feel === 'float') bass(c[0], 0, L * 1.1, .2);
  if (o.feel === 'waltz') { bass(c[0], 0, beat * 1.6); for (const b of [1, 2]) up.forEach((x, i) => lead(x, w + b * beat + .012 * i, .038, beat * .9)); }
  if (o.feel === 'tick') { bass(c[0], 0, beat * 1.8); bass(c[0] + 7, beat * 2.5, beat, .16); for (let i = 0; i < 8; i++) if (i % 8 === 0 || Math.random() < .72) lead(up[[0, 2, 1, 2, 0, 2, 1, 2][i] % up.length], w + i * beat / 2, .06, beat * .6); for (let i = 0; i < len; i++) brush(i * beat, .035, 6200, .02); }
  if (o.feel === 'roll') { bass(c[0], 0, beat * 3.2); up.forEach((x, i) => lead(x, w + beat * .5 * (i + 1), .07, L)); if (Math.random() < .5) lead(up[1], w + beat * 3, .045, beat * 2); }
  if (o.feel === 'swing') { [c[0], c[0] + 7, c[0] + 12, c[0] + (n % 2 ? 11 : 10)].forEach((f, i) => bass(f, i * beat, beat * .9, .26)); for (let i = 0; i < 4; i++) { brush(i * beat, .06, 5200, .12); if (i % 2) brush((i + .66) * beat, .04); } for (const b of pick([[1.66], [.66, 2.66], [0, 1.66], [2.66]])) up.forEach((x, i) => INSTRUMENTS.keys(x, w + b * beat + .006 * i, .034, beat * .7)); }
  if (o.feel === 'pulse') { for (let i = 0; i < len * 2; i++) bass(c[0] + 12, i * beat / 2, beat * .4, i % 2 ? .09 : .17); }
  const some = { float: .75, pulse: .35, tick: .3, swing: .9 }[o.feel] ?? .7;
  if (n > 1 && n % 8 !== 7 && Math.random() < some) {      // a phrase that moves by steps, not by leaps
    let at = beat * pick([0, .5, 1, 1.5]), k = Math.floor(R(0, o.top.length)); const swing = o.feel === 'swing', slow = o.feel === 'float' || o.feel === 'pulse';
    for (let i = Math.floor(R(1, slow ? 3 : swing ? 6 : 5)); i > 0 && at < L; i--) { lead(o.top[k], w + at, R(.045, .08), beat * (slow ? 2.4 : 1.4)); k = Math.max(0, Math.min(o.top.length - 1, k + pick([-2, -1, -1, 1, 1, 2]))); at += beat * (slow ? pick([1, 1.5, 2]) : swing ? pick([.66, .34, 1]) : pick([.5, 1, 1])); }
  }
  for (let i = 0; i < 4; i++) hiss({ when: w, at: R(0, L), len: .012, vol: R(.02, .06), f: R(1500, 5000), out: tape });
}
function tick() {
  if (!ac || ac.state !== 'running' || off.music) { if (ac) next = Math.max(next, ac.currentTime + .3); return; }
  while (next < ac.currentTime + .8) {
    if (!song && !pieces().length) { next = ac.currentTime + 1; return; }
    if (!song) { const all = pieces(), rest = all.filter((x) => x !== heard); song = heard = pick(rest.length ? rest : all); bars = SONGS[song].bars; step = 0; tape = ac.createGain(); tape.gain.value = 1; tape.connect(want2 === 'radio' ? speaker : music); }
    const o = SONGS[song], beat = 60 / o.bpm; measure(o, o.chords[step % o.chords.length], next, beat, step); next += beat * (o.len || 4); step++;
    if (step >= bars) { next += R(7, 14); song = null; }      // and then only the rain
  }
}
