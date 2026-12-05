// OOPS IN ADVANCE: engine. Screen, input, sound, and the paper cut-out drawing helpers.
'use strict';
const VW = 480, VH = 270, TS = 16, INK = '#2a1d28';
const FT = "'Luckiest Guy','Arial Black',Impact,sans-serif";
const FB = "'Patrick Hand','Trebuchet MS',sans-serif";
const cv = document.getElementById('c'), cx = cv.getContext('2d');
let SC = 1, T = 0, BF = 0;

// ---------- screen ----------
function fit() {
  const W = innerWidth, H = innerHeight, port = H > W * 1.05;
  document.body.classList.toggle('port', port);
  let w = port ? W : Math.min(W, H * 16 / 9), h = w * 9 / 16;
  const dpr = Math.min(devicePixelRatio || 1, 2.5);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  SC = cv.width / VW;
}
addEventListener('resize', fit); fit();

// ---------- input ----------
const held = {}, hit = {};
let TAP = null, TOUCH = false;
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowDown: 'down', KeyS: 'down',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'jump', KeyX: 'throw', KeyJ: 'throw', KeyC: 'btn', KeyK: 'btn',
  Enter: 'start', Escape: 'start', KeyP: 'start', KeyM: 'mute', Digit1: 'n1', Digit2: 'n2', Digit3: 'n3' };
function press(k) { if (!held[k]) hit[k] = true; held[k] = true; audioInit(); }
function release(k) { held[k] = false; }
addEventListener('keydown', e => { const k = KEYS[e.code]; if (k) { e.preventDefault(); if (!e.repeat) press(k); } });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) { e.preventDefault(); release(k); } });
addEventListener('blur', () => { for (const k in held) held[k] = false; });

function useTouch() { if (!TOUCH) { TOUCH = true; document.body.classList.add('touch'); } }
if (matchMedia('(pointer:coarse)').matches) useTouch();
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') useTouch(); }, true);

document.querySelectorAll('[data-k]').forEach(b => {
  const k = b.dataset.k;
  b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('on'); press(k); });
  const up = () => { b.classList.remove('on'); release(k); };
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
});
// the d-pad: one element, left or right by where the thumb is, so sliding across it works
const dpad = document.getElementById('dpad');
if (dpad) {
  const setDir = e => {
    const r = dpad.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2);
    const L = dx < -8, R = dx > 8;
    if (L) press('left'); else release('left');
    if (R) press('right'); else release('right');
    dpad.dataset.dir = L ? 'l' : R ? 'r' : '';
  };
  dpad.addEventListener('pointerdown', e => { e.preventDefault(); try { dpad.setPointerCapture(e.pointerId); } catch (_) {} setDir(e); });
  dpad.addEventListener('pointermove', e => { if (dpad.hasPointerCapture && dpad.hasPointerCapture(e.pointerId)) setDir(e); });
  const off = () => { release('left'); release('right'); dpad.dataset.dir = ''; };
  dpad.addEventListener('pointerup', off); dpad.addEventListener('pointercancel', off); dpad.addEventListener('lostpointercapture', off);
}
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit();
  const r = cv.getBoundingClientRect();
  TAP = { x: (e.clientX - r.left) / r.width * VW, y: (e.clientY - r.top) / r.height * VH };
  hit.tap = true;
});

let padPrev = {};
function pollPad() {
  const ps = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const g of ps) {
    if (!g) continue;
    const ax = g.axes[0] || 0, b = i => !!(g.buttons[i] && g.buttons[i].pressed);
    const m = { left: ax < -0.4 || b(14), right: ax > 0.4 || b(15), jump: b(0), throw: b(2), btn: b(1) || b(3), start: b(9) };
    for (const k in m) { if (m[k] && !padPrev[k]) press(k); if (!m[k] && padPrev[k]) release(k); }
    padPrev = m; return;
  }
}
function clearHits() { for (const k in hit) hit[k] = false; TAP = null; }

// ---------- sound (all synthesized) ----------
let AC = null, OUT, MUS, SFX, NB = null, muted = false;
try { muted = localStorage.getItem('oia-mute') === '1'; } catch (_) {}
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    OUT = AC.createGain(); OUT.gain.value = muted ? 0 : 0.9; OUT.connect(AC.destination);
    MUS = AC.createGain(); MUS.gain.value = 0.3; MUS.connect(OUT);
    SFX = AC.createGain(); SFX.gain.value = 0.85; SFX.connect(OUT);
    const n = AC.sampleRate; NB = AC.createBuffer(1, n, n);
    const d = NB.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  } catch (_) { AC = null; }
}
function setMute(m) { muted = m; if (OUT) OUT.gain.value = m ? 0 : 0.9; try { localStorage.setItem('oia-mute', m ? '1' : '0'); } catch (_) {} }
function tone(f, d, o = {}) {
  if (!AC) return;
  const t = AC.currentTime + Math.max(0, o.at || 0), os = AC.createOscillator(), g = AC.createGain();
  os.type = o.type || 'square'; os.frequency.setValueAtTime(f, t);
  if (o.to) os.frequency.exponentialRampToValueAtTime(o.to, t + d);
  const v = o.vol == null ? 0.15 : o.vol;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.006));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  os.connect(g); g.connect(o.dest || SFX); os.start(t); os.stop(t + d + 0.03);
}
function hiss(d, o = {}) {
  if (!AC) return;
  const t = AC.currentTime + Math.max(0, o.at || 0), s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; fl.type = o.ft || 'lowpass'; fl.frequency.setValueAtTime(o.f || 2000, t);
  if (o.fto) fl.frequency.exponentialRampToValueAtTime(o.fto, t + d);
  fl.Q.value = o.q || 1;
  const v = o.vol == null ? 0.2 : o.vol;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.att || 0.006));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(fl); fl.connect(g); g.connect(o.dest || SFX); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.03);
}
function laugh() { // a synthesized studio audience
  if (!AC) return;
  const t = AC.currentTime, s = AC.createBufferSource(), bp = AC.createBiquadFilter(), am = AC.createGain();
  const lfo = AC.createOscillator(), lg = AC.createGain(), env = AC.createGain();
  s.buffer = NB; bp.type = 'bandpass'; bp.frequency.value = 950; bp.Q.value = 0.7;
  am.gain.value = 0.5; lfo.frequency.value = 6.5; lg.gain.value = 0.5; lfo.connect(lg); lg.connect(am.gain);
  env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(0.4, t + 0.12); env.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
  s.connect(bp); bp.connect(am); am.connect(env); env.connect(SFX);
  s.start(t); s.stop(t + 1.6); lfo.start(t); lfo.stop(t + 1.6);
}
function boo() {
  if (!AC) return;
  const t = AC.currentTime, lp = AC.createBiquadFilter(), g = AC.createGain();
  lp.type = 'lowpass'; lp.frequency.value = 650;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
  lp.connect(g); g.connect(SFX);
  for (let i = 0; i < 6; i++) {
    const o = AC.createOscillator(), f = 115 + Math.random() * 60;
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.78, t + 1.4);
    o.connect(lp); o.start(t); o.stop(t + 1.45);
  }
  hiss(1.1, { f: 450, vol: 0.06 });
}
const sfx = {
  jump() { tone(330, 0.13, { to: 640, vol: 0.07 }); },
  beefjump() { tone(170, 0.14, { to: 290, vol: 0.1, type: 'triangle' }); },
  stomp() { tone(170, 0.12, { to: 60, type: 'triangle', vol: 0.28 }); hiss(0.08, { f: 1300, vol: 0.14 }); },
  pate() { tone(880, 0.05, { vol: 0.05 }); tone(1320, 0.08, { vol: 0.05, at: 0.045 }); },
  power() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.1, { vol: 0.08, at: i * 0.06 })); },
  oneup() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.12, { vol: 0.09, at: i * 0.08, type: 'triangle' })); },
  die() { tone(440, 0.5, { to: 110, vol: 0.11, type: 'sawtooth' }); },
  bark() { [0, 0.16].forEach(a => { tone(430, 0.08, { to: 230, vol: 0.14, at: a }); hiss(0.07, { f: 1500, vol: 0.1, at: a }); }); },
  boom() { hiss(0.6, { f: 1800, fto: 80, vol: 0.4 }); tone(90, 0.4, { to: 30, type: 'sine', vol: 0.35 }); },
  bzzt() { tone(110, 0.22, { type: 'sawtooth', vol: 0.07 }); tone(116, 0.22, { type: 'sawtooth', vol: 0.05 }); },
  throw() { tone(520, 0.1, { to: 260, vol: 0.06, type: 'triangle' }); },
  splat() { hiss(0.15, { f: 700, vol: 0.15 }); },
  rim() { hiss(0.06, { f: 3000, ft: 'highpass', vol: 0.25 }); tone(1800, 0.03, { vol: 0.08, at: 0.12 }); hiss(0.12, { f: 4500, ft: 'highpass', vol: 0.2, at: 0.14 }); },
  gas() { hiss(0.25, { f: 260, vol: 0.12 }); },
  stamp() { tone(120, 0.1, { type: 'triangle', vol: 0.3 }); hiss(0.05, { f: 900, vol: 0.12 }); },
  hurt() { tone(300, 0.2, { to: 150, vol: 0.1 }); },
  blip() { tone(1100, 0.025, { vol: 0.025 }); },
  select() { tone(660, 0.05, { vol: 0.06 }); },
  bleep() { tone(1000, 0.22, { type: 'sine', vol: 0.12 }); },
  win() { [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.18, { vol: 0.09, at: i * 0.12, type: 'triangle' })); },
  boing() { tone(220, 0.25, { to: 880, vol: 0.1, type: 'triangle' }); tone(330, 0.2, { to: 990, vol: 0.05, type: 'sine', at: 0.03 }); },
  swim() { hiss(0.12, { f: 600, fto: 300, vol: 0.08 }); },
  ring() { [523, 1046, 1568].forEach((f, i) => tone(f, 1.1, { type: 'sine', vol: 0.09 - i * 0.02, att: 0.003 })); },
  pipe() { [146.8, 220, 293.7, 349.2].forEach((f, i) => tone(f, 0.7, { type: 'sawtooth', vol: 0.035, at: i * 0.03, att: 0.08 })); },
  toot() { tone(880 + Math.random() * 300, 0.12, { type: 'square', vol: 0.04 }); },
  glitch() { for (let i = 0; i < 4; i++) tone(200 + Math.random() * 1600, 0.04, { type: 'square', vol: 0.04, at: i * 0.04 }); },
  honk() { tone(392, 0.28, { type: 'sawtooth', vol: 0.08 }); tone(494, 0.28, { type: 'sawtooth', vol: 0.06 }); },
  wrong() { tone(233, 0.25, { vol: 0.07, type: 'sawtooth' }); tone(220, 0.25, { vol: 0.07, type: 'sawtooth', at: 0.25 }); tone(207, 0.5, { vol: 0.07, type: 'sawtooth', at: 0.5 }); },
};

// music: a small step sequencer at the theme song's 110 bpm, and a faster boss cut
const mf = m => 440 * Math.pow(2, (m - 69) / 12);
const _ = null;
const SONGS = {
  play: { bpm: 110,
    bass: [45,_,45,57,_,45,55,_, 43,_,43,55,_,43,52,53, 41,_,41,53,_,41,52,_, 40,_,40,52,_,47,48,50],
    lead: [_,_,72,_,76,_,_,74, _,_,72,_,71,_,_,_, _,_,69,_,72,_,_,76, _,_,74,_,72,_,71,_],
    kick: [1,0,0,0,0,0,1,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,1,0,0],
    snare:[0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,1] },
  boss: { bpm: 136,
    bass: [40,40,52,40,_,40,51,40, 40,40,52,40,_,43,44,46, 38,38,50,38,_,38,49,38, 39,39,51,39,_,46,47,47],
    lead: [76,_,_,76,_,75,_,_, 76,_,79,_,76,_,74,_, 74,_,_,74,_,73,_,_, 74,_,77,_,74,_,71,_],
    kick: [1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,1,0],
    snare:[0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,0, 0,0,1,0,0,1,1,1] },
  title: { bpm: 96,
    bass: [45,_,_,_,52,_,_,_, 43,_,_,_,50,_,_,_, 41,_,_,_,48,_,_,_, 40,_,_,_,47,_,52,_],
    lead: [_,_,_,_,_,_,_,_, _,_,_,_,_,_,_,_, _,_,_,_,_,_,_,_, _,_,_,_,_,_,_,_],
    kick: [1,0,0,0,0,0,0,0, 1,0,0,0,0,0,0,0, 1,0,0,0,0,0,0,0, 1,0,0,0,0,0,0,0],
    snare:[0,0,0,0,0,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,0,0,0,0, 0,0,0,0,1,0,0,0] },
  gas: { bpm: 92, // Vern's night shift: a slow lounge shuffle
    bass: [43,_,_,50,_,_,43,_, 48,_,_,55,_,_,48,_, 41,_,_,48,_,_,41,_, 42,_,_,49,_,50,_,_],
    lead: [_,_,67,_,_,70,_,_, 72,_,_,_,70,_,67,_, _,_,65,_,_,68,_,_, 70,_,_,_,69,_,_,_],
    kick: [1,0,0,0,0,0,1,0, 1,0,0,0,0,0,0,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,0,0,0],
    snare:[0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,1, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0] },
  sewer: { bpm: 104, // Drain Daddies: down in the pipes, minor
    bass: [38,_,38,_,45,_,38,_, 41,_,41,_,48,_,41,_, 36,_,36,_,43,_,36,_, 37,_,37,_,44,_,45,_],
    lead: [62,_,_,65,_,_,69,_, _,_,68,_,_,_,_,_, 60,_,_,64,_,_,67,_, _,_,65,_,64,_,_,_],
    kick: [1,0,0,1,0,0,1,0, 0,0,1,0,0,0,0,0, 1,0,0,1,0,0,1,0, 0,0,1,0,0,1,0,0],
    snare:[0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,1,0] },
  hall: { bpm: 120, // election day: a brass-band march for a man who always comes back
    bass: [48,_,55,_,48,_,55,_, 53,_,60,_,53,_,60,_, 55,_,62,_,55,_,62,_, 48,_,55,_,43,_,47,_],
    lead: [72,_,72,74,76,_,72,_, 77,_,76,_,74,_,_,_, 74,_,74,76,77,_,74,_, 76,_,74,_,72,_,_,_],
    kick: [1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,1,0],
    snare:[0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,0, 0,0,1,1,0,1,1,1] },
  organ: { bpm: 150, // the Reedkin's own: a calliope waltz gone wrong
    bass: [38,_,_,45,_,_,38,_,_,45,_,_, 37,_,_,45,_,_,37,_,_,44,_,_, 36,_,_,43,_,_,35,_],
    lead: [74,77,81,_,79,77,76,_,77,_,74,_, 73,76,79,_,77,76,74,_,73,_,69,_, 72,74,76,_,77,_,79,_],
    kick: [1,0,0,0,0,0,1,0,0,0,0,0, 1,0,0,0,0,0,1,0,0,0,0,0, 1,0,0,0,0,0,1,0],
    snare:[0,0,0,1,0,1,0,0,0,1,0,1, 0,0,0,1,0,1,0,0,0,1,0,1, 0,0,0,1,0,1,1,1] },
  dome: { bpm: 126, // the Dome: up the temporary scaffolding, a bright climbing tune
    bass: [50,_,57,_,50,_,57,_, 48,_,55,_,48,_,55,_, 46,_,53,_,46,_,53,_, 45,_,52,_,45,_,49,_],
    lead: [74,_,76,_,78,_,81,_, _,_,79,_,76,_,_,_, 74,_,76,_,77,_,81,_, 79,_,_,77,76,_,73,_],
    kick: [1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,1,0],
    snare:[0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,0, 0,0,1,0,0,1,0,1] },
  pipes: { bpm: 98, // down the pipes: the Keynote's hum underneath everything
    bass: [41,_,_,_,41,_,48,_, 40,_,_,_,40,_,47,_, 38,_,_,_,38,_,45,_, 36,_,_,_,43,_,44,_],
    lead: [65,_,_,68,_,_,72,_, _,_,71,_,_,_,_,_, 62,_,_,65,_,_,69,_, _,_,68,_,67,_,_,_],
    kick: [1,0,0,0,0,0,1,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,1,0,0],
    snare:[0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,1,1] },
  data: { bpm: 140, // 3 A.M. in the Data Center: fans, blinking lights, one big red button
    bass: [45,45,_,45,57,_,45,_, 45,45,_,45,55,_,43,_, 41,41,_,41,53,_,41,_, 40,40,_,40,52,_,44,_],
    lead: [81,_,79,_,76,_,_,_, 81,_,79,_,74,_,_,_, 77,_,76,_,72,_,_,_, 76,_,74,_,71,_,68,_],
    kick: [1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,0,0, 1,0,0,0,1,0,1,1],
    snare:[0,0,1,0,0,0,1,0, 0,0,1,0,0,0,1,1, 0,0,1,0,0,0,1,0, 0,0,1,0,1,1,1,1] },
  credits: { bpm: 110,
    bass: [45,_,45,57,_,45,55,_, 43,_,43,55,_,43,52,53, 41,_,41,53,_,41,52,_, 40,_,40,52,_,47,48,50],
    lead: [76,_,_,74,_,72,_,_, 71,_,72,_,74,_,_,_, 72,_,_,71,_,69,_,_, 68,_,69,_,71,_,_,_],
    kick: [1,0,0,0,0,0,1,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,0,1,0, 1,0,0,0,0,1,0,0],
    snare:[0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,0, 0,0,0,0,1,0,0,1] },
};
// the Reedkin eat sound: the closer one is, the quieter the music gets
let muffle = 0;
function setMuffle(k) { muffle += (k - muffle) * 0.08; if (MUS) MUS.gain.value = 0.3 * (1 - 0.8 * muffle); }
let song = null, songName = '', mstep = 0, nextT = 0;
function playSong(name) { if (songName === name) return; songName = name; song = SONGS[name] || null; mstep = 0; if (AC) nextT = AC.currentTime + 0.05; }
function musTick() {
  if (!AC || !song) return;
  const sp = 60 / song.bpm / 4;
  if (nextT < AC.currentTime) nextT = AC.currentTime + 0.03;
  while (nextT < AC.currentTime + 0.12) {
    const i = mstep % song.bass.length, at = nextT - AC.currentTime;
    const b = song.bass[i]; if (b) tone(mf(b), sp * 0.9, { type: 'triangle', vol: 0.28, dest: MUS, at });
    const l = song.lead[i]; if (l) tone(mf(l), sp * 1.6, { type: 'square', vol: 0.05, dest: MUS, at });
    if (song.kick[i]) tone(120, 0.12, { to: 45, type: 'sine', vol: 0.35, dest: MUS, at });
    if (song.snare[i]) hiss(0.1, { f: 2500, ft: 'bandpass', vol: 0.18, dest: MUS, at });
    if (i % 2 === 0) hiss(0.03, { f: 7000, ft: 'highpass', vol: 0.05, dest: MUS, at });
    nextT += sp; mstep++;
  }
}
setInterval(musTick, 30);

// ---------- helpers ----------
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
function hsh(n) { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
const wob = (s, a = 0.6) => (hsh(s + BF * 17.3) - 0.5) * 2 * a; // stop-motion boil, eight times a second

// paper cut-out: a drop shadow, the fill, an ink edge
function paper(path, fill, o = {}) {
  const sh = o.sh == null ? 1.6 : o.sh;
  if (sh) { cx.save(); cx.translate(sh, sh); path(); cx.fillStyle = o.shc || 'rgba(42,22,36,.3)'; cx.fill(); cx.restore(); }
  path(); cx.fillStyle = fill; cx.fill();
  if (o.line !== 0) { cx.lineWidth = o.line || 1; cx.strokeStyle = o.ink || INK; cx.lineJoin = 'round'; cx.stroke(); }
}
function rrp(x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r);
  cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath();
}
const RR = (x, y, w, h, r) => () => { cx.beginPath(); rrp(x, y, w, h, r); };
const CI = (x, y, r) => () => { cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); };
const EL = (x, y, rx, ry, rot = 0) => () => { cx.beginPath(); cx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); };
const PL = (p, s = 0, a = 0) => () => {
  cx.beginPath();
  for (let i = 0; i < p.length; i += 2) {
    const x = p[i] + (a ? wob(s + i, a) : 0), y = p[i + 1] + (a ? wob(s + i + 0.5, a) : 0);
    i ? cx.lineTo(x, y) : cx.moveTo(x, y);
  }
  cx.closePath();
};
function text(s, x, y, o = {}) {
  cx.font = `${o.size || 12}px ${o.f || FB}`; cx.textAlign = o.al || 'left'; cx.textBaseline = o.bl || 'alphabetic';
  if (o.out) { cx.lineWidth = o.out; cx.strokeStyle = o.oc || INK; cx.lineJoin = 'round'; cx.strokeText(s, x, y); }
  cx.fillStyle = o.c || INK; cx.fillText(s, x, y);
}
function wrap(s, w, size, f = FB) {
  cx.font = `${size}px ${f}`;
  const out = []; let cur = '';
  for (const wd of s.split(' ')) { const t = cur ? cur + ' ' + wd : wd; if (cx.measureText(t).width > w && cur) { out.push(cur); cur = wd; } else cur = t; }
  if (cur) out.push(cur); return out;
}

// paper grain over everything
const GRAIN = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 96;
  const g = c.getContext('2d');
  for (let i = 0; i < 900; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.5)' : 'rgba(60,30,40,.5)'; g.fillRect(Math.random() * 96, Math.random() * 96, 1, 1); }
  return cx.createPattern(c, 'repeat');
})();
