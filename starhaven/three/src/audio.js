'use strict';
// Starhaven (3D): sound, all synthesized. Short effects, a wind that never quite stops Below, and the low star's
// one held note, louder the nearer she is.
(function (S) {
  const A = S.audio = { on: true };
  let ac = null, master = null, wind = null, hum = null;
  A.setOn = function (on) { A.on = on; if (master) master.gain.value = on ? 0.7 : 0; };
  A.unlock = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ac.createGain(); master.gain.value = 0.7; master.connect(ac.destination);
    // the wind: brown noise through a slowly wandering band-pass
    const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0); let last = 0;
    for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
    wind = ac.createGain(); wind.gain.value = 0.0; src.connect(bp); bp.connect(wind); wind.connect(master); src.start(); A.windF = bp.frequency;
    // the low star's note
    const o = ac.createOscillator(), o2 = ac.createOscillator(); o.type = 'sine'; o2.type = 'sine'; o.frequency.value = 392; o2.frequency.value = 588.5;
    hum = ac.createGain(); hum.gain.value = 0; o.connect(hum); o2.connect(hum); hum.connect(master); o.start(); o2.start();
  };
  A.ambience = function (windAmt, humAmt, t) {
    if (!ac) return; const now = ac.currentTime;
    wind.gain.setTargetAtTime(windAmt * 0.16, now, 0.5); hum.gain.setTargetAtTime(humAmt * 0.05, now, 0.3);
    A.windF.setTargetAtTime(380 + Math.sin(t * 0.21) * 160 + Math.sin(t * 0.07) * 90, now, 0.8);
  };
  // a harp: plucked notes from a pentatonic scale, soft and bright, with a faint octave above
  const PENTA = [392, 440, 523.25, 587.33, 659.25, 784, 880, 1046.5];
  A.harp = function (i, vol) { const f = PENTA[((i % 8) + 8) % 8]; tone(f, 1.6, 'triangle', 0.03 * (vol == null ? 1 : vol)); tone(f * 2, 0.9, 'sine', 0.008 * (vol == null ? 1 : vol)); };
  A.discord = function () { [392, 415.3, 554.4].forEach((f, i) => tone(f, 1.2, 'sawtooth', 0.025, -40, i * 0.03)); };
  function tone(f, dur, type, vol, slide, delay) {
    if (!ac || !A.on) return; const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'triangle'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function hiss(dur, vol, f0, f1, delay) {
    if (!ac || !A.on) return; const t = ac.currentTime + (delay || 0), n = ac.sampleRate * dur, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(); s.buffer = b; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = 1.2;
    const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  A.sfx = function (n) {
    switch (n) {
      case 'step': hiss(0.07, 0.05, 1800, 900); break;            // boots in snow
      case 'swing': hiss(0.14, 0.09, 2400, 5200); break;
      case 'hit': tone(180, 0.12, 'square', 0.07, -90); hiss(0.08, 0.08, 900); break;
      case 'hurt': tone(240, 0.25, 'sawtooth', 0.06, -150); break;
      case 'roll': hiss(0.22, 0.06, 700, 300); break;
      case 'draw': tone(300, 0.4, 'triangle', 0.03, 120); break;
      case 'loose': hiss(0.12, 0.1, 3000, 1200); tone(520, 0.08, 'triangle', 0.04, -200); break;
      case 'talk': tone(660, 0.05, 'triangle', 0.03); break;
      case 'ui': tone(880, 0.06, 'triangle', 0.04); break;
      case 'chime': [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.9, 'sine', 0.05, 0, i * 0.09)); break;
      case 'word': [392, 588, 784].forEach((f, i) => tone(f, 1.8, 'sine', 0.05, 0, i * 0.25)); break;
      case 'growl': tone(90, 0.5, 'sawtooth', 0.05, -30); hiss(0.4, 0.03, 300); break;
      case 'yelp': tone(700, 0.18, 'square', 0.05, 400); break;
      case 'snare': tone(420, 0.1, 'triangle', 0.05, 200); break;
      case 'caw': tone(520, 0.18, 'sawtooth', 0.02, -260); tone(480, 0.16, 'sawtooth', 0.018, -240, 0.22); break;   // a crow, far off
      case 'chirp': tone(2600, 0.06, 'sine', 0.018, 600); tone(3000, 0.05, 'sine', 0.015, 400, 0.09); break;
      case 'crack': tone(1400, 0.06, 'square', 0.04, -900); hiss(0.18, 0.07, 4200, 1500); tone(900, 0.05, 'square', 0.03, -600, 0.09); break;   // ice giving
      case 'thud': tone(70, 0.6, 'sine', 0.12, -40); hiss(0.5, 0.09, 400, 120); break;
      case 'howl': tone(300, 1.6, 'sawtooth', 0.04, 260); tone(302, 1.6, 'sine', 0.05, 250, 0.05); break;
      case 'stair': for (let i = 0; i < 12; i++) tone(262 * Math.pow(2, i / 12), 0.5, 'sine', 0.035, 0, i * 0.18); break;
    }
  };
})(window.SH);
