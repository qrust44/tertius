// All sound is made here on the spot, there are no recordings: rain, sixteen quiet pieces of music, the noises of an office and of every place, and a voice for everybody.
// Browsers allow sound only after the first click or key, so nothing plays before it.
let ac = null, master, music, speaker, wire, fx, rainGain, rainTone, noise, want = { rain: 0, inside: false }, next = 0;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
export const off = { music: store.get('tertius.music') === 'off', sound: store.get('tertius.sound') === 'off' };
const R = (a, b) => a + Math.random() * (b - a), hz = (n) => 440 * 2 ** ((n - 69) / 12);

export function wake() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .35 + b * 2.4; }
  const gain = (v) => { const g = ac.createGain(); g.gain.value = v; g.connect(master); return g; };
  music = gain(off.music ? 0 : ducked ? .14 : .5); speaker = ac.createBiquadFilter(); speaker.type = 'highpass'; speaker.frequency.value = 130; { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 3400; speaker.connect(l).connect(music); } fx = gain(off.sound ? 0 : 1); wire = ac.createBiquadFilter(); wire.type = 'bandpass'; wire.frequency.value = 1500; wire.Q.value = .9; wire.connect(fx);
  const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; rainTone = ac.createBiquadFilter(); rainTone.type = 'lowpass'; rainTone.frequency.value = 900; rainGain = ac.createGain(); rainGain.gain.value = 0; s.connect(rainTone).connect(rainGain).connect(fx); s.start();
  next = ac.currentTime + .6; setInterval(tick, 200); setInterval(murmur, 250); weather(want.rain, want.inside);
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
export function toggle(k) { off[k] = !off[k]; store.set(`tertius.${k}`, off[k] ? 'off' : 'on'); wake(); if (ac) (k === 'music' ? music : fx).gain.setTargetAtTime(off[k] ? 0 : k === 'music' ? .5 : 1, ac.currentTime, .15); }

/** While somebody speaks, the music and the rain step back, otherwise nobody would hear the voice. */
let ducked = false;
export function duck(on) { if (ducked === !!on) return; ducked = !!on; if (!ac) return; music.gain.setTargetAtTime(off.music ? 0 : on ? .14 : .5, ac.currentTime, on ? .06 : .5); rainGain.gain.setTargetAtTime(want.rain * (want.inside ? .13 : .2) * (on ? .5 : 1), ac.currentTime, on ? .08 : .6); }

/** level 0 to 1; inside the office the rain is behind glass. */
export function weather(level, inside) { want = { rain: level, inside }; if (!ac) return; rainGain.gain.setTargetAtTime(level * (inside ? .13 : .2), ac.currentTime, .9); rainTone.frequency.setTargetAtTime(inside ? 650 : 3200, ac.currentTime, .6); }

/* ---- building blocks ---- */
function tone(f, o = {}) {
  const { to = f, at = 0, len = .2, vol = .2, type = 'sine', out = fx, attack = .005, cut = 0 } = o, t = Math.max(ac.currentTime, o.when || 0) + at, a = ac.createOscillator(), g = ac.createGain(); a.type = type; a.frequency.setValueAtTime(f, t); if (to !== f) a.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + len);
  let n = a; if (cut) { const l = ac.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = cut; n = a.connect(l); } n.connect(g).connect(out); a.start(t); a.stop(t + len + .05);
}
function hiss(o = {}) {
  const { at = 0, len = .2, vol = .3, f = 2000, to = f, q = .8, type = 'bandpass', attack = .01, out = fx } = o, t = Math.max(ac.currentTime, o.when || 0) + at, s = ac.createBufferSource(), l = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; s.loop = true; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to !== f) l.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(l).connect(g).connect(out); s.start(t, R(0, 3)); s.stop(t + len + .05);
}

/* ---- noises ---- */
/** Everybody speaks in blips of their own: pitch, waveform, how dull it sounds, how much it jumps up and down, how long a blip is. */
const VOICE = { iris: [262, 'square', 1500, .16, .055], theo: [168, 'triangle', 1500, .10, .06], magnus: [92, 'sawtooth', 620, .04, .085], silas: [118, 'sawtooth', 820, .09, .08], dario: [146, 'square', 900, .20, .05], rufus: [82, 'square', 520, .07, .09], milo: [205, 'square', 1900, .24, .045], abel: [128, 'triangle', 800, .08, .08], nora: [226, 'triangle', 2200, .06, .055], vera: [196, 'sawtooth', 1100, .03, .06], otis: [98, 'sawtooth', 560, .16, .10], ada: [298, 'triangle', 1700, .13, .07],
  // people from the cutscenes
  him: [138, 'triangle', 900, .12, .06], her: [232, 'square', 1500, .10, .055], woman: [246, 'triangle', 1800, .12, .06], driver: [270, 'square', 1500, .16, .055], guard: [104, 'sawtooth', 700, .05, .065], brolly: [122, 'square', 760, .06, .065], landlord: [96, 'sawtooth', 640, .10, .08], child: [392, 'triangle', 2600, .22, .05], third: [156, 'triangle', 560, .05, .10] };
const NOISES = {
  voice: (o) => {
    const { who, n = 1, up = false, wire: far = false } = typeof o === 'string' ? { who: o } : o, [base, type, cut, jump, len] = VOICE[who] || VOICE.theo, out = far ? wire : fx, loud = ({ triangle: .3, square: .14, sawtooth: .2 })[type] * (far ? 1.9 : 1);
    for (let i = 0; i < n; i++) { const f = base * (1 + R(-jump, jump)) * (up ? 1.12 + i * .07 : 1); tone(f, { to: f * (up ? 1.08 : R(.9, 1.03)), at: i * .062, len, vol: loud, type, cut: cut + 700, out, attack: .003 }); tone(f * 2.52, { at: i * .062, len: len * .5, vol: loud * .22, out, attack: .002 });
      const m = f * Math.round(1100 / f); tone(m, { to: m * (up ? 1.06 : .94), at: i * .062, len: len * .8, vol: loud * (far ? .1 : .3), type: 'triangle', out, attack: .003 }); }   // the last one is what small speakers in a notebook can play: they don't reach the deep voices
  },
  click: () => { hiss({ len: .03, vol: .25, f: 3200 }); tone(420, { to: 180, len: .035, vol: .05 }); },
  touch: () => hiss({ len: .05, vol: .035, f: 4200, to: 3000 }),
  slide: () => { hiss({ len: .2, attack: .05, vol: .2, f: 1500, to: 3800, q: .7 }); hiss({ at: .17, len: .04, vol: .18, f: 900 }); },
  hangup: () => { hiss({ len: .05, vol: .5, f: 900 }); tone(150, { to: 70, len: .09, vol: .35 }); tone(1500, { at: .03, len: .3, vol: .02, type: 'triangle' }); },
  paper: () => { for (let i = 0; i < 4; i++) hiss({ at: i * .05 + R(0, .03), len: R(.05, .13), vol: R(.12, .28), f: R(2500, 5200), to: R(1800, 4200), q: .6 }); },
  pencil: () => { for (let i = 0; i < 3; i++) hiss({ at: i * .07, len: .06, vol: .16, f: 3800 + i * 500, q: 2.5 }); },
  whirl: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .16, len: .15, attack: .06, vol: .05 + i * .035, f: 700 + i * 90, to: 1500 + i * 160, q: 1.4 }); },
  stamp: () => { tone(120, { to: 38, len: .28, vol: .9 }); hiss({ len: .07, vol: .9, f: 500, q: .5 }); hiss({ at: .3, len: .25, vol: .1, f: 2600, to: 900 }); tone(62, { at: .02, len: .4, vol: .3 }); },
  knock: () => { for (const at of [0, .34, .62]) { tone(190, { to: 88, at, len: .08, vol: .3 }); hiss({ at, len: .035, vol: .16, f: 620, q: 1.4 }); } },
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
  clink: () => { tone(1870, { len: .5, vol: .05 }); tone(2790, { len: .32, vol: .028 }); hiss({ len: .02, vol: .12, f: 5200 }); },
  drop: () => { tone(900, { to: 1500, len: .06, vol: .07 }); tone(620, { to: 980, at: .05, len: .09, vol: .035 }); },
  crash: () => { hiss({ len: .5, vol: .7, f: 900, q: .5 }); tone(140, { to: 55, len: .35, vol: .5 }); for (let i = 0; i < 9; i++) tone(R(1400, 4600), { at: .08 + R(0, .5), len: R(.05, .2), vol: .035, type: 'triangle' }); hiss({ at: .75, len: .6, vol: .1, f: 2600, to: 900, q: 3 }); },
  ticking: () => { for (let i = 0; i < 9; i++) { hiss({ at: i * .9, len: .025, vol: .22, f: i % 2 ? 2100 : 2900, q: 5 }); tone(i % 2 ? 410 : 520, { at: i * .9, len: .04, vol: .035 }); } },
  low: () => { tone(41, { len: 6, attack: 2, vol: .3 }); tone(43.5, { len: 6, attack: 2.4, vol: .24 }); hiss({ len: 5, attack: 2.4, vol: .09, f: 260, to: 120, q: 3 }); },
  wind: () => { for (const [at, len, f] of [[0, 3.6, 420], [2.2, 4.4, 560]]) hiss({ at, len, attack: len * .5, vol: .3, f: f * .6, to: f * 1.5, q: 4 }); },
  gust: () => hiss({ len: 3.4, attack: 1.5, vol: .13, f: R(260, 380), to: R(480, 760), q: 4.5 }),
  door: () => { NOISES.creak(); hiss({ at: .8, len: .3, vol: .5, f: 300, q: .7 }); tone(105, { to: 48, at: .8, len: .3, vol: .5 }); },
  up: () => { for (let i = 0; i < 9; i++) tread(i * .78, .16 + i * .03); },
  thirteen: () => { for (let i = 0; i < 13; i++) tread(.5 + i * .75, .13 + i * .025); },
  fourteenth: () => { tread(1.6, .6); hiss({ at: 2.7, len: 1.1, attack: .5, vol: .05, f: 900, q: 3 }); },
  dial: () => { for (const at of [.3, 3.2]) { tone(425, { at, len: 1.1, attack: .03, vol: .06, out: wire }); tone(450, { at, len: 1.1, attack: .03, vol: .04, out: wire }); } },
  lampout: () => { tone(120, { to: 116, len: .5, vol: .06, type: 'sawtooth', cut: 900 }); for (const at of [0, .16, .31, .52]) hiss({ at, len: .03, vol: .2, f: 4200, q: 3 }); tone(1500, { to: 240, at: .56, len: .4, vol: .035 }); },
  lampon: () => { for (const at of [0, .2, .34]) hiss({ at, len: .03, vol: .18, f: 4200, q: 3 }); tone(100, { at: .5, len: 3, attack: .2, vol: .05, type: 'sawtooth', cut: 500 }); tone(1870, { at: .5, len: .7, vol: .03 }); },
  thud: () => { tone(150, { to: 66, len: .12, vol: .3 }); hiss({ len: .06, vol: .18, f: 700 }); },
  pull: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .035, len: .03, vol: .06 + i * .015, f: 2200 + i * 420, q: 7 }); tone(330, { to: 392, at: .2, len: .35, vol: .05, type: 'triangle' }); },
  wrong: () => { tone(196, { to: 175, len: .16, vol: .08, type: 'triangle', cut: 700 }); hiss({ len: .05, vol: .06, f: 1500 }); },
  drawer: () => { hiss({ len: .38, attack: .1, vol: .16, f: 480, to: 900, q: 1.6 }); NOISES.thud(); },
  chair: () => { hiss({ len: .34, attack: .05, vol: .13, f: 420, to: 560, q: 9 }); },
  // what can be heard around a place
  drip: () => { const f = R(760, 1100); tone(f, { to: f * 1.6, len: .06, vol: .045 }); },
  pipe: () => { tone(R(170, 230), { len: .5, vol: .05, type: 'triangle', cut: 800 }); tone(R(300, 340), { at: .3, len: .35, vol: .025 }); },
  tick2: () => { hiss({ len: .02, vol: .07, f: 2700, q: 5 }); hiss({ at: 1, len: .02, vol: .055, f: 2100, q: 5 }); },
  crackle: () => { for (let i = 0; i < 5; i++) hiss({ at: R(0, .7), len: .014, vol: R(.06, .16), f: R(1300, 4200), q: 2 }); },
  glasses: () => { for (let i = 0; i < 2 + (R(0, 2) | 0); i++) tone(R(1700, 3200), { at: i * R(.09, .16), len: .2, vol: .017 }); },
  cups: () => { hiss({ len: .03, vol: .06, f: 3600, q: 3 }); tone(R(1300, 1700), { at: .02, len: .14, vol: .022, type: 'triangle' }); },
  crowd: () => { const f = R(95, 220); for (let i = 0; i < 5 + R(0, 5); i++) tone(f * R(.85, 1.15), { at: i * R(.11, .16), len: .09, vol: .016, type: 'sawtooth', cut: 480 }); },
  buzz: () => tone(100, { len: R(1, 2.4), attack: .05, vol: .022, type: 'sawtooth', cut: 700 }),
  echo: () => { const f = R(380, 620); for (let i = 0; i < 4; i++) hiss({ at: i * .24, len: .05, vol: .09 / (i + 1), f, q: 3 }); },
  bark: () => { for (const at of R(0, 1) < .5 ? [0, .24] : [0]) { tone(420, { to: 210, at, len: .1, vol: .03, type: 'sawtooth', cut: 800 }); hiss({ at, len: .08, vol: .03, f: 700 }); } },
  belfry: () => { for (const [k, v] of [[1, .05], [2.4, .02], [3.1, .01]]) tone(196 * k, { len: 3.6, vol: v, attack: .02 }); },
  passing: () => hiss({ len: 3.2, attack: 1.5, vol: .1, f: 300, to: 170, q: .8 }),
  leaves: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .11 + R(0, .06), len: .09, vol: .05, f: R(2800, 5200), q: 1 }); },
  neighbour: () => { for (let i = 0; i < 4; i++) tone(74, { to: 48, at: i * .52, len: .1, vol: .08 }); },
  hush: () => { rainGain.gain.cancelScheduledValues(ac.currentTime); rainGain.gain.setTargetAtTime(0, ac.currentTime, .09); tone(55, { len: 2.4, attack: .5, vol: .16 }); setTimeout(() => weather(want.rain, want.inside), 1500); },
  // the nights: a match, a flame that goes out, a fuse, a cup, somebody small and offended
  match: () => { hiss({ len: .09, vol: .3, f: 2600, to: 5200, q: 1.5 }); hiss({ at: .08, len: .5, attack: .04, vol: .16, f: 1500, to: 700, q: .6 }); },
  puff: () => { hiss({ len: .35, attack: .03, vol: .3, f: 900, to: 260, q: .6 }); hiss({ at: .3, len: .5, vol: .04, f: 4200, q: 2 }); },
  spark: () => { for (let i = 0; i < 6; i++) hiss({ at: i * .045 + R(0, .03), len: .03, vol: R(.12, .3), f: R(2500, 6000), q: 1 }); tone(100, { len: .4, vol: .12, type: 'sawtooth', cut: 500 }); },
  screw: () => { for (let i = 0; i < 4; i++) hiss({ at: i * .13, len: .09, vol: .13, f: 1300 + i * 160, q: 8 }); tone(1250, { at: .55, len: .12, vol: .05, type: 'triangle' }); },
  cup: () => { tone(1420, { len: .12, vol: .04, type: 'triangle' }); tone(2350, { len: .07, vol: .02 }); hiss({ len: .03, vol: .06, f: 3000 }); },
  cat: () => { tone(420, { to: 760, len: .22, attack: .05, vol: .09, type: 'sawtooth', cut: 1700 }); tone(760, { to: 380, at: .2, len: .42, vol: .09, type: 'sawtooth', cut: 1400 }); for (let i = 0; i < 5; i++) hiss({ at: .7 + i * .1, len: .03, vol: .07, f: 700 }); },
  van: () => { hiss({ len: 2, attack: .9, vol: .3, f: 180, to: 300, q: 1.2 }); tone(48, { to: 70, len: 1.8, attack: .7, vol: .16, type: 'sawtooth', cut: 260 }); hiss({ at: 1.5, len: .35, vol: .06, f: 2600, to: 1900, q: 9 }); },
};
const tread = (at, v) => { tone(96, { to: 46, at, len: .12, vol: v }); hiss({ at, len: .05, vol: v * .5, f: 820 }); hiss({ at: at + .13, len: .1, vol: v * .2, f: 340, q: 10 }); };
/** What can be heard at a place besides the rain, and how many seconds pass between two of each on average. */
const AROUND = { street: [['passing', 16], ['bark', 34], ['belfry', 95], ['gust', 40]], desk: [['tick2', 2], ['pipe', 38], ['neighbour', 60], ['chair', 50]], office: [['tick2', 2], ['pipe', 36], ['passing', 42], ['neighbour', 55]], cafe: [['cups', 7], ['crowd', 11], ['chair', 24], ['glasses', 19]], closed: [['buzz', 9], ['pipe', 26], ['passing', 20]], lot: [['passing', 9], ['buzz', 14], ['bark', 40]], kitchen: [['drip', 3], ['pipe', 24], ['cups', 28]], studio: [['buzz', 5], ['tick2', 4], ['neighbour', 40]], ballroom: [['glasses', 6], ['echo', 15], ['chair', 18]], bar: [['crowd', 4], ['glasses', 5], ['thud', 26]], hall: [['echo', 8], ['belfry', 70], ['chair', 26]], cabin: [['crackle', 1.6], ['gust', 12], ['creak', 30], ['bark', 44]], cell: [['buzz', 4], ['echo', 12], ['passing', 24]], yard: [['leaves', 3], ['gust', 9], ['bark', 30]], flat: [['pipe', 18], ['neighbour', 22], ['passing', 24]], vault: [['echo', 11], ['paper', 19], ['drawer', 34]], third: [['tick2', 2], ['neighbour', 34], ['pipe', 26], ['drip', 20]], stairs: [['creak', 14], ['pipe', 20], ['drip', 18]], corridor: [['buzz', 7], ['drip', 9], ['creak', 22]], avenue: [['gust', 11], ['bark', 26], ['passing', 24]], booth: [['buzz', 4], ['passing', 18]], lamp: [['buzz', 3], ['gust', 9]], pencils: [['tick2', 2], ['creak', 20]] };
let place = 'street', due = {};
export function around(p) { if (p === place || !AROUND[p]) return; place = p; due = {}; }
function murmur() { if (!ac || off.sound || ac.state !== 'running') return; for (const [n, s] of AROUND[place]) { due[n] ??= ac.currentTime + (s < 3 ? s : R(.3, 1.3) * s); if (ac.currentTime >= due[n]) { due[n] = ac.currentTime + (s < 3 ? s : R(.5, 1.6) * s); NOISES[n](); } } }
export const noises = () => Object.keys(NOISES);
export function sfx(name, arg) { if (!ac || off.sound || ac.state !== 'running') return; NOISES[name]?.(arg); }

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
  if (m === want2) return; want2 = m; if (!ac || !song || pieces().includes(song)) return;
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
