// All sound is made here on the spot, there are no recordings: rain, a slow night piano and the noises of an office.
// Browsers allow sound only after the first click or key, so nothing plays before it.
let ac = null, master, music, fx, rainGain, rainTone, noise, want = { rain: 0, inside: false }, next = 0, bar = 0;
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } } };
export const off = { music: store.get('tertius.music') === 'off', sound: store.get('tertius.sound') === 'off' };
const R = (a, b) => a + Math.random() * (b - a), hz = (n) => 440 * 2 ** ((n - 69) / 12);

export function wake() {
  if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ac = new AC(); master = ac.createDynamicsCompressor(); master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate); const d = noise.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = .97 * b + .03 * w; d[i] = w * .35 + b * 2.4; }
  const gain = (v) => { const g = ac.createGain(); g.gain.value = v; g.connect(master); return g; };
  music = gain(off.music ? 0 : .5); fx = gain(off.sound ? 0 : 1);
  const s = ac.createBufferSource(); s.buffer = noise; s.loop = true; rainTone = ac.createBiquadFilter(); rainTone.type = 'lowpass'; rainTone.frequency.value = 900; rainGain = ac.createGain(); rainGain.gain.value = 0; s.connect(rainTone).connect(rainGain).connect(fx); s.start();
  next = ac.currentTime + .6; setInterval(tick, 200); weather(want.rain, want.inside);
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
export function toggle(k) { off[k] = !off[k]; store.set(`tertius.${k}`, off[k] ? 'off' : 'on'); wake(); if (ac) (k === 'music' ? music : fx).gain.setTargetAtTime(off[k] ? 0 : k === 'music' ? .5 : 1, ac.currentTime, .15); }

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
  s.buffer = noise; l.type = type; l.Q.value = q; l.frequency.setValueAtTime(f, t); if (to !== f) l.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(l).connect(g).connect(out); s.start(t, R(0, 3)); s.stop(t + len + .05);
}

/* ---- noises ---- */
const VOICE = { iris: 235, theo: 150, magnus: 98, silas: 112, dario: 132, rufus: 88, milo: 178, abel: 120 };
const NOISES = {
  voice: (who) => { const f = (VOICE[who] || 150) * R(.9, 1.14); tone(f, { to: f * R(.86, 1.06), len: .085, vol: .11, type: 'triangle', cut: 900 }); },
  click: () => { hiss({ len: .03, vol: .25, f: 3200 }); tone(420, { to: 180, len: .035, vol: .05 }); },
  touch: () => hiss({ len: .05, vol: .035, f: 4200, to: 3000 }),
  slide: () => { hiss({ len: .2, attack: .05, vol: .2, f: 1500, to: 3800, q: .7 }); hiss({ at: .17, len: .04, vol: .18, f: 900 }); },
  hangup: () => { hiss({ len: .05, vol: .5, f: 900 }); tone(150, { to: 70, len: .09, vol: .35 }); tone(1500, { at: .03, len: .3, vol: .02, type: 'triangle' }); },
  paper: () => { for (let i = 0; i < 4; i++) hiss({ at: i * .05 + R(0, .03), len: R(.05, .13), vol: R(.12, .28), f: R(2500, 5200), to: R(1800, 4200), q: .6 }); },
  pencil: () => { for (let i = 0; i < 3; i++) hiss({ at: i * .07, len: .06, vol: .16, f: 3800 + i * 500, q: 2.5 }); },
  stamp: () => { tone(120, { to: 38, len: .28, vol: .9 }); hiss({ len: .07, vol: .9, f: 500, q: .5 }); hiss({ at: .3, len: .25, vol: .1, f: 2600, to: 900 }); tone(62, { at: .02, len: .4, vol: .3 }); },
  coin: () => { for (const [i, n] of [96, 100, 103].entries()) tone(hz(n), { at: i * .07, len: .22, vol: .07, type: 'triangle' }); },
  steps: () => { hiss({ len: .22, vol: .1, f: 380, to: 900, q: 6 }); for (let i = 0; i < 4; i++) { tone(92, { to: 50, at: .16 + i * .24, len: .09, vol: .32 }); hiss({ at: .16 + i * .24, len: .04, vol: .16, f: 900 }); } },
  ring: () => { for (const s of [0, .55]) for (let i = 0; i < 10; i++) tone(i % 2 ? 1180 : 940, { at: s + i * .04, len: .06, vol: .06, type: 'square', cut: 2600 }); },
  pickup: () => { hiss({ len: .05, vol: .5, f: 1500 }); tone(180, { to: 90, len: .06, vol: .3 }); tone(350, { at: .12, len: .5, vol: .04, attack: .02 }); tone(440, { at: .12, len: .5, vol: .04, attack: .02 }); },
  train: () => { hiss({ len: 9, attack: 4, vol: .32, f: 160, to: 110, q: .7 }); for (let i = 0; i < 16; i++) { const v = .13 * Math.sin((i + 1) / 17 * Math.PI); for (const j of [0, .13]) hiss({ at: 1 + i * .5 + j, len: .07, vol: v, f: 420 }); } },
  thunder: () => { hiss({ at: .9, len: 4.5, attack: .35, vol: .9, f: 130, to: 50, type: 'lowpass' }); hiss({ at: 1.5, len: 3, attack: .5, vol: .5, f: 90, type: 'lowpass' }); },
  van: () => { hiss({ len: 2, attack: .9, vol: .3, f: 180, to: 300, q: 1.2 }); tone(48, { to: 70, len: 1.8, attack: .7, vol: .16, type: 'sawtooth', cut: 260 }); hiss({ at: 1.5, len: .35, vol: .06, f: 2600, to: 1900, q: 9 }); },
};
export function sfx(name, arg) { if (!ac || off.sound || ac.state !== 'running') return; NOISES[name]?.(arg); }

/* ---- music: four slow chords in D minor, a tired electric piano, a bass and now and then a few notes on top ---- */
const CHORDS = [[38, 53, 57, 60, 64], [34, 50, 53, 57, 60], [31, 53, 58, 62, 65], [33, 49, 55, 58, 64], [38, 53, 57, 60, 65], [41, 52, 55, 57, 60], [34, 50, 53, 57, 64], [33, 50, 52, 55, 61]], TOP = [69, 72, 74, 76, 77, 81];
function key(n, when, vol, len) { tone(hz(n), { when, len, vol, out: music, attack: .012, cut: 1300 }); tone(hz(n) * 2.004, { when, len: len * .45, vol: vol * .22, out: music, attack: .006 }); tone(hz(n) * .998, { when, len, vol: vol * .4, type: 'triangle', out: music, attack: .03, cut: 700 }); }
function tick() {
  if (!ac || ac.state !== 'running' || off.music) { if (ac) next = Math.max(next, ac.currentTime + .3); return; }
  while (next < ac.currentTime + .8) {
    const c = CHORDS[bar % CHORDS.length], beat = 60 / 54; tone(hz(c[0]), { when: next, len: beat * 3.4, vol: .3, out: music, attack: .03, cut: 300 });
    c.slice(1).forEach((n, i) => key(n, next + .03 * i + R(0, .02), .085, beat * 4)); if (Math.random() < .6) c.slice(2).forEach((n, i) => key(n, next + beat * 2.5 + .02 * i, .04, beat * 1.8));
    if (bar % 8 > 1) { let at = beat * (Math.random() < .5 ? 1 : 1.5); for (let i = Math.floor(R(0, 4)); i > 0; i--) { key(TOP[Math.floor(R(0, TOP.length))], next + at, R(.04, .075), beat * 1.6); at += beat * (Math.random() < .4 ? .5 : 1); } }
    for (let i = 0; i < 5; i++) hiss({ when: next, at: R(0, beat * 4), len: .012, vol: R(.02, .07), f: R(1500, 5000), out: music });
    next += beat * 4; bar++;
  }
}
