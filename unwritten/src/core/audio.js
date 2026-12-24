// Sound, made on the spot: no audio files. Everything is filtered noise and a few sine partials,
// shaped by envelopes, so it costs a few kilobytes and stays in the build's material palette:
// wind over strata, grit underfoot, struck stone, and the amber memory as a slow chord.
//
// Browsers (iOS above all) only allow sound after a user gesture, so the context is created and
// resumed from the first touch, click or key. Until then every call is a cheap no-op.

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
/** Gain after the volume slider, before the compressor: measured with tools/mix.mjs to bring the output up
 *  to a level a phone speaker carries (the compressor holds the peaks). */
export const MAKEUP = 1.8;

export class Sound {
  constructor() {
    this.ctx = null; this.volume = 0.8; this.ready = false;
    this.listener = { x: 0, y: 0, z: 0, yaw: 0 };
    this.speed = 0; this._waterT = 0; this.waterNear = 0;
    const unlock = () => this.unlock();
    for (const e of ['pointerdown', 'touchend', 'keydown', 'mousedown']) addEventListener(e, unlock, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend(); else this.ctx.resume();
    });
  }

  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = this.ctx = new AC();
    // iOS: a one-sample buffer played inside the gesture wakes the output
    const b = ctx.createBuffer(1, 1, ctx.sampleRate), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -14; this.comp.knee.value = 10; this.comp.ratio.value = 4; this.comp.attack.value = 0.004; this.comp.release.value = 0.2;
    this.master = ctx.createGain(); this.master.gain.value = this.volume * MAKEUP;
    this.master.connect(this.comp); this.comp.connect(ctx.destination);
    // two seconds of white noise, shared by every voice (each starts at a random offset)
    const n = ctx.sampleRate * 2, nb = this.noise = ctx.createBuffer(1, n, ctx.sampleRate), d = nb.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // a darker noise for wind and water (integrated, so the hiss is gone)
    const bb = this.brown = ctx.createBuffer(1, n, ctx.sampleRate), e = bb.getChannelData(0);
    let last = 0; for (let i = 0; i < n; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; e[i] = last * 3.5; }
    this._ambience();
    this.ready = true;
  }

  setVolume(v) { this.volume = v; if (this.master) this.master.gain.setTargetAtTime(v * MAKEUP, this.ctx.currentTime, 0.05); }

  // ------------------------------------------------------------------ building blocks
  /** A voice's output: distance falloff and stereo placement relative to the listener. */
  _out(pos, gain) {
    const ctx = this.ctx, g = ctx.createGain();
    let level = gain, pan = 0;
    if (pos) {
      const L = this.listener, dx = pos.x - L.x, dz = pos.z - L.z, dy = (pos.y ?? L.y) - L.y, d = Math.hypot(dx, dy, dz);
      level *= 1 / (1 + Math.max(0, d - 2) / 5);
      if (d > 0.3) pan = clamp((dx * Math.cos(L.yaw) - dz * Math.sin(L.yaw)) / d, -1, 1) * -0.75;
    }
    if (level < 0.002) return null;
    g.gain.value = level;
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(this.master); }
    else g.connect(this.master);
    return g;
  }

  /** Filtered noise with an attack/decay envelope. */
  _noise(out, { t = 0, dur = 0.1, type = 'bandpass', freq = 1000, q = 1, gain = 1, attack = 0.003, sweep = 0, brown = false, rate = 1 }) {
    const ctx = this.ctx, t0 = ctx.currentTime + t;
    const src = ctx.createBufferSource(); src.buffer = brown ? this.brown : this.noise; src.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    if (sweep) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * sweep), t0 + dur);
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, t0 + attack + dur);
    src.connect(f); f.connect(g); g.connect(out);
    src.start(t0, Math.random() * 1.8); src.stop(t0 + attack + dur + 0.05);
  }

  /** A decaying sine partial (optionally gliding). */
  _tone(out, { t = 0, freq = 440, dur = 0.3, gain = 0.3, attack = 0.004, glide = 0, type = 'sine' }) {
    const ctx = this.ctx, t0 = ctx.currentTime + t;
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t0 + attack + dur);
    const g = ctx.createGain(); g.gain.value = 0;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0006, t0 + attack + dur);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + attack + dur + 0.05);
  }

  // ------------------------------------------------------------------ ambience
  _ambience() {
    const ctx = this.ctx;
    const loop = (buf, type, freq, q) => {
      const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); g.gain.value = 0;
      s.connect(f); f.connect(g); g.connect(this.master); s.start(0, Math.random() * 1.9);
      return { f, g };
    };
    this.wind = loop(this.brown, 'lowpass', 420, 0.6);          // the body of the wind
    this.whistle = loop(this.noise, 'bandpass', 900, 9);        // air finding an edge of rock
    this.water = loop(this.brown, 'bandpass', 700, 0.9);        // the stream
    this.waterHi = loop(this.noise, 'bandpass', 2600, 1.4);     // its fine chatter
    this.updraft = loop(this.brown, 'bandpass', 240, 0.7);      // the air coming up the escarpment's face, at the lip
    this.dropK = 0; this.dropHeat = 0;
    this.grit = loop(this.noise, 'bandpass', 4200, 1.3);         // out on the Way, sand driven against him in a gust
    this.ambT = 0;
  }

  /** Called every frame. `listener`: camera position and yaw; `player`: speed and height; `water`: 0..1 nearness. */
  update(dt, cam, camYaw, speed) {
    if (!this.ready) return;
    const L = this.listener; L.x = cam.x; L.y = cam.y; L.z = cam.z; L.yaw = camYaw; this.speed = speed;
    const t = this.ctx.currentTime, a = (this.ambT += dt);
    // gusts: two slow beats, a little more wind in the ears when running
    let gust = 0.5 + 0.3 * Math.sin(a * 0.23) + 0.2 * Math.sin(a * 0.61 + 1.3);
    // out on Kolu's Way the gust you hear is the one you see in the sand (setGust, from gameplay/way.js)
    if (this.gustW > 0) gust = gust * (1 - this.gustW) + Math.min(1.2, 0.25 + this.gustExt * 1.1) * this.gustW;
    const high = clamp((cam.y - 2) / 14, 0, 1);
    this.wind.g.gain.setTargetAtTime((0.08 + 0.065 * gust + 0.05 * high) * (1 + 0.04 * speed), t, 0.3);
    this.wind.f.frequency.setTargetAtTime(300 + 260 * gust + 30 * speed, t, 0.4);
    this.whistle.g.gain.setTargetAtTime(0.006 + 0.018 * Math.max(0, gust - 0.55) * (0.5 + high), t, 0.5);
    this.whistle.f.frequency.setTargetAtTime(760 + 340 * Math.sin(a * 0.17), t, 0.6);
    // at the lip, a deep soft roar of air coming up the face out of the low country, breathing slowly; stronger
    // in the heat of the day, when the kites ride it highest, and swelling with the gusts
    // out on the open Way the strongest gusts carry sand: a fine dry hiss of it against him, in bursts
    if (this.grit) {
      const gw = this.gustW || 0, ge = Math.max(0, (this.gustExt || 0) - 0.5) * 2;
      this.grit.g.gain.setTargetAtTime(gw * ge * ge * 0.035 * (0.75 + 0.25 * Math.sin(a * 5.3) * Math.sin(a * 2.1 + 1)), t, 0.25);
      this.grit.f.frequency.setTargetAtTime(3600 + 1400 * ge, t, 0.4);
    }
    if (this.updraft) {
      const k = this.dropK || 0, h = this.dropHeat || 0, br = 0.8 + 0.2 * Math.sin(a * 0.31) * Math.sin(a * 0.13 + 2);
      this.updraft.g.gain.setTargetAtTime(k * (0.035 + 0.05 * h + 0.03 * Math.max(0, gust - 0.5)) * br, t, 0.8);
      this.updraft.f.frequency.setTargetAtTime(190 + 90 * h + 60 * gust, t, 0.8);
    }
    const w = this.waterNear, lap = 0.75 + 0.25 * Math.sin(a * 1.7) * Math.sin(a * 0.53);
    this.water.g.gain.setTargetAtTime(0.7 * w * lap, t, 0.2);
    this.waterHi.g.gain.setTargetAtTime(0.06 * w * (0.6 + 0.4 * Math.sin(a * 3.1 + Math.sin(a * 1.3))), t, 0.15);
  }

  // ------------------------------------------------------------------ events
  step(pos, surface, speed) {
    if (!this.ready) return;
    const k = clamp(0.35 + speed / 8, 0.35, 1.15), o = this._out(pos, 2.6 * k); if (!o) return;
    const r = 0.9 + Math.random() * 0.2;
    if (surface === 'sand') {
      this._noise(o, { dur: 0.09, type: 'lowpass', freq: 1300 * r, q: 0.7, gain: 0.45, attack: 0.008 });
      this._noise(o, { t: 0.012, dur: 0.05, type: 'highpass', freq: 3200 * r, q: 0.5, gain: 0.05 });
    } else if (surface === 'glass') {
      // Row 18's fused glass: a dry grit underfoot with a small, thin ring and a crumb of crackle.
      this._noise(o, { dur: 0.07, type: 'lowpass', freq: 1500 * r, q: 0.7, gain: 0.3, attack: 0.006 });
      this._noise(o, { t: 0.008, dur: 0.06, type: 'bandpass', freq: 5200 * r, q: 2.2, gain: 0.07, attack: 0.002 });
      this._tone(o, { t: 0.01, freq: 2900 * r, dur: 0.22, gain: 0.018, attack: 0.002 });
      if (Math.random() < 0.4) this._tone(o, { t: 0.03, freq: 4100 * r, dur: 0.14, gain: 0.011, attack: 0.002 });
    } else if (surface === 'wet') {
      this._noise(o, { dur: 0.13, type: 'bandpass', freq: 1300 * r, q: 1.2, gain: 0.32, attack: 0.01, sweep: 0.55 });
      this._noise(o, { t: 0.03, dur: 0.18, type: 'highpass', freq: 2800 * r, q: 0.7, gain: 0.08, attack: 0.02 });
    } else {
      this._noise(o, { dur: 0.035, type: 'bandpass', freq: 2300 * r, q: 1.6, gain: 0.30, attack: 0.002 });
      this._tone(o, { freq: 140 * r, dur: 0.05, gain: 0.18, glide: 0.6 });
      this._noise(o, { t: 0.01, dur: 0.05, type: 'highpass', freq: 4500, q: 0.6, gain: 0.04 });
    }
  }

  land(pos, impact, surface) {
    if (!this.ready) return;
    const k = clamp(impact / 12, 0.25, 1.4), o = this._out(pos, k); if (!o) return;
    this._tone(o, { freq: 85, dur: 0.16 + 0.08 * k, gain: 0.5, glide: 0.5 });
    this._noise(o, { dur: 0.14, type: 'lowpass', freq: 600 + 300 * k, q: 0.6, gain: 0.45, attack: 0.004, brown: true });
    this._noise(o, { t: 0.01, dur: surface === 'stone' ? 0.05 : 0.16, type: 'bandpass', freq: surface === 'stone' ? 2400 : 1200, q: 0.9, gain: 0.18 });
  }

  whoosh(pos, strength = 1, up = false) {
    if (!this.ready) return;
    const o = this._out(pos, 1.1 * strength); if (!o) return;
    this._noise(o, { dur: 0.2, type: 'bandpass', freq: up ? 500 : 1400, q: 1.8, gain: 0.45, attack: 0.05, sweep: up ? 2.4 : 0.45 });
  }

  /** A blow landing on stone: the thud, the crack, and the stone's own ring (brighter while reinforced). */
  strike(pos, power, reinforced) {
    if (!this.ready) return;
    const o = this._out(pos, 0.8 + 0.25 * power); if (!o) return;
    this._tone(o, { freq: 95, dur: 0.22, gain: 0.55, glide: 0.45 });
    this._noise(o, { dur: 0.09, type: 'bandpass', freq: 1700, q: 0.8, gain: 0.5, attack: 0.002 });
    this._noise(o, { dur: 0.25, type: 'lowpass', freq: 500, q: 0.5, gain: 0.35, brown: true });
    for (const [f, g, d] of [[612, 0.07, 0.5], [1453, 0.04, 0.35], [2311, 0.025, 0.22]]) this._tone(o, { freq: f * (0.97 + Math.random() * 0.06), dur: d, gain: g });
    if (reinforced) for (const [f, g] of [[220, 0.08], [330, 0.06], [440, 0.05]]) this._tone(o, { freq: f, dur: 1.1, gain: g, attack: 0.01 });
  }

  /** A slab hitting the ground or another slab. */
  clack(pos, v) {
    if (!this.ready) return;
    const k = clamp(v / 6, 0.15, 1), o = this._out(pos, 2.0 * k); if (!o) return;
    const r = 0.8 + Math.random() * 0.4;
    this._noise(o, { dur: 0.04, type: 'bandpass', freq: 2000 * r, q: 2.2, gain: 0.4, attack: 0.001 });
    this._tone(o, { freq: 520 * r, dur: 0.09, gain: 0.12 });
    this._tone(o, { freq: 1270 * r, dur: 0.05, gain: 0.06 });
  }

  /** A slab laying itself back down: a soft rising note, one step of a pentatonic per layer. */
  settle(pos, index) {
    if (!this.ready) return;
    const o = this._out(pos, 0.6); if (!o) return;
    const scale = [0, 2, 4, 7, 9, 12, 14], f = 196 * Math.pow(2, scale[index % scale.length] / 12);
    this._tone(o, { freq: f, dur: 1.4, gain: 0.10, attack: 0.02 });
    this._tone(o, { freq: f * 2.003, dur: 0.7, gain: 0.03, attack: 0.02 });
    this._noise(o, { dur: 0.05, type: 'bandpass', freq: 1500, q: 1.5, gain: 0.12 });
  }

  /** A kiln-kite over the drop: wind through the hole pierced in its clay, a hollow falling note, twice. */
  kiteCall(pos, pitch = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 0.5); if (!o) return;
    const f = (1180 + Math.random() * 160) * pitch;
    for (const [t, m, d] of [[0, 1, 0.5], [0.62, 0.94, 0.75]]) {
      this._tone(o, { t, freq: f * m, dur: d, gain: 0.045, attack: 0.06, glide: 0.8 });
      this._tone(o, { t, freq: f * m * 2.01, dur: d * 0.5, gain: 0.006, attack: 0.06, glide: 0.8 });
      this._noise(o, { t, dur: d * 0.9, type: 'bandpass', freq: f * m, q: 9, gain: 0.05, attack: 0.08 });
    }
  }

  /** The gust as the world shows it (0..1+), and how much it should rule the wind you hear (0..1). */
  setGust(g, weight) { this.gustExt = g; this.gustW = weight; }
  /** How near the lip he is (0..1) and how strongly the warm air is coming up the face (0..1). */
  setDrop(k, heat) { this.dropK = k; this.dropHeat = heat; }

  /** A spall springing up: the knap of a chip let go, and the thin glassy flutter of its mica. */
  spallFlick(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.3); if (!o) return;
    this._noise(o, { dur: 0.01, type: 'bandpass', freq: 3200 + Math.random() * 600, q: 2.5, gain: 0.16, attack: 0.0005 });
    this._tone(o, { freq: 2600 + Math.random() * 300, dur: 0.06, gain: 0.02, attack: 0.001 });
    const n = 6 + Math.floor(Math.random() * 4), f = 7600 + Math.random() * 1200;
    for (let i = 0; i < n; i++) this._tone(o, { t: 0.02 + i * 0.024, freq: f * (1 + 0.04 * Math.sin(i * 1.7)), dur: 0.01, gain: 0.012 * (1 - i / (n + 2)), attack: 0.001 });
  }

  /** A cinder going by close: the faint dry crackle of a flake of ash with a little heat still in it. */
  /** A ball of dead brush knocking against his legs: a dry rattle of twigs, lower and fuller than a cinder's. */
  brushKnock(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.5); if (!o) return;
    const n = 6 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) this._noise(o, { t: i * (0.012 + Math.random() * 0.03), dur: 0.008 + Math.random() * 0.01, type: 'bandpass', freq: 1600 + Math.random() * 2400, q: 1.6, gain: 0.05 + Math.random() * 0.05, attack: 0.001 });
    this._noise(o, { dur: 0.12, type: 'lowpass', freq: 700, q: 0.7, gain: 0.04, attack: 0.004, brown: true });
  }

  /** Sand pouring off a stair tread's nose: a thin dry hiss for as long as it runs, and a few grains ticking below. */
  sandPour(pos, dur = 1.2) {
    if (!this.ready) return;
    const o = this._out(pos, 0.22); if (!o) return;
    this._noise(o, { dur, type: 'bandpass', freq: 4200 + Math.random() * 1500, q: 0.9, gain: 0.03, attack: 0.25, sweep: 0.8 });
    this._noise(o, { dur: dur * 0.8, type: 'bandpass', freq: 1800, q: 1.2, gain: 0.012, attack: 0.3 });
    const n = 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) this._noise(o, { t: 0.15 + Math.random() * dur, dur: 0.003, type: 'highpass', freq: 5000 + Math.random() * 2500, q: 1, gain: 0.012 + Math.random() * 0.012, attack: 0.0005 });
  }

  cinderCrackle(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.15); if (!o) return;
    const n = 3 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++) this._noise(o, { t: i * (0.03 + Math.random() * 0.07), dur: 0.004, type: 'highpass', freq: 3500 + Math.random() * 3000, q: 1, gain: 0.025 + Math.random() * 0.025, attack: 0.0005 });
  }

  /** A tally taking its place round him and standing: a small hollow clay tock, a step higher each time. */
  tallyCount(pos, n = 1, muffled = false) {
    if (!this.ready) return;
    const o = this._out(pos, 0.3); if (!o) return;
    const f = 520 * Math.pow(2, Math.min(9, n - 1) * 2 / 12);
    // from under the sand: the body of the tock only, softer, with no click on it
    if (muffled) { this._tone(o, { freq: f * 0.8, dur: 0.12, gain: 0.035, attack: 0.006 }); return; }
    this._tone(o, { freq: f, dur: 0.09, gain: 0.05, attack: 0.002 });
    this._tone(o, { freq: f * 2.76, dur: 0.03, gain: 0.012, attack: 0.001 });
    this._noise(o, { dur: 0.006, type: 'bandpass', freq: f * 3, q: 3, gain: 0.04, attack: 0.0005 });
  }

  /** A spall coming down a chip again: the small flat click of a stone flake landing, and a softer skip after. */
  spallLand(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.2); if (!o) return;
    const f = 4200 + Math.random() * 900;
    this._noise(o, { dur: 0.006, type: 'bandpass', freq: f, q: 3, gain: 0.07, attack: 0.0005 });
    this._noise(o, { t: 0.09 + Math.random() * 0.03, dur: 0.005, type: 'bandpass', freq: f * 1.1, q: 3, gain: 0.03, attack: 0.0005 });
  }

  /** A shim tapping itself home: two small dry knocks of stone on stone, the second softer. */
  shimTap(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.25); if (!o) return;
    const f = 1900 + Math.random() * 500;
    for (let i = 0; i < 2; i++) {
      const t = i * 0.065, g = i ? 0.55 : 1;
      this._noise(o, { t, dur: 0.008, type: 'bandpass', freq: f, q: 4, gain: 0.09 * g, attack: 0.0005 });
      this._tone(o, { t, freq: f * 0.62, dur: 0.035, gain: 0.012 * g, attack: 0.001 });
    }
  }

  /** Pipes going through the gate at dusk: the wind in each one's bore, a hollow rushing hoot that falls as it passes. */
  pipeRush(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.4); if (!o) return;
    const n = 4 + Math.floor(Math.random() * 3);
    for (let b = 0; b < n; b++) {
      const t = b * (0.16 + Math.random() * 0.2), f = 620 + Math.random() * 520, d = 0.55 + Math.random() * 0.3;
      this._noise(o, { t, dur: d, type: 'bandpass', freq: f, q: 14, gain: 0.07, attack: d * 0.4, sweep: 0.72 });
      this._tone(o, { t: t + d * 0.15, freq: f, dur: d * 0.7, gain: 0.012, attack: d * 0.3, glide: 0.72 });
    }
  }

  /** A flying pipe caught by a gust: the wind across its open bore, one long low breathy hoot that swells and
   *  falls away, a little lower than the party's. */
  pipeHoot(pos, k = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 0.3); if (!o) return;
    const f = 300 + Math.random() * 90, d = 1.1 + Math.random() * 0.5;
    this._noise(o, { dur: d, type: 'bandpass', freq: f * 2, q: 16, gain: 0.05 * k, attack: d * 0.45, sweep: 1.12 });
    this._tone(o, { t: d * 0.1, freq: f, dur: d * 0.8, gain: 0.014 * k, attack: d * 0.4, glide: 1.08 });
    this._noise(o, { dur: d * 0.9, type: 'bandpass', freq: 1800, q: 0.8, gain: 0.012 * k, attack: d * 0.3 });
  }

  /** The pipes lying end to end in the old bed, sounded together by a gust: one low, soft, breathy note along
   *  the whole line, swelling and going. */
  pipeLine(pos, k = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 0.35); if (!o) return;
    const f = 96 + Math.random() * 18, d = 2.2 + Math.random() * 0.9;
    this._noise(o, { dur: d, type: 'bandpass', freq: f * 2, q: 22, gain: 0.07 * k, attack: d * 0.4, sweep: 1.04 });
    this._tone(o, { t: d * 0.12, freq: f, dur: d * 0.8, gain: 0.02 * k, attack: d * 0.38 });
    this._tone(o, { t: d * 0.15, freq: f * 3.02, dur: d * 0.6, gain: 0.004 * k, attack: d * 0.3 });
    this._noise(o, { dur: d * 0.8, type: 'bandpass', freq: 900, q: 0.9, gain: 0.01 * k, attack: d * 0.35 });
  }

  /** A resting pipe knocked with a foot: a dull hollow clay knock, a breath through its bore, a small roll on grit. */
  pipeKnock(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.35); if (!o) return;
    const f = 210 + Math.random() * 60;
    this._noise(o, { dur: 0.02, type: 'bandpass', freq: f * 5, q: 2, gain: 0.08, attack: 0.001 });
    this._tone(o, { freq: f, dur: 0.35, gain: 0.05, attack: 0.002 });
    this._tone(o, { freq: f * 2.3, dur: 0.12, gain: 0.015, attack: 0.002 });
    this._noise(o, { t: 0.02, dur: 0.4, type: 'bandpass', freq: 640 + Math.random() * 200, q: 10, gain: 0.03, attack: 0.08, sweep: 0.8 });
    this._noise(o, { t: 0.03, dur: 0.45, type: 'bandpass', freq: 2600, q: 1, gain: 0.02, attack: 0.02 });
  }

  /** Spalls in the heat of the day: chips ticking against each other in the scrub, quickening, holding, stopping. */
  spallTick(pos, dur = 3) {
    if (!this.ready) return;
    const o = this._out(pos, 0.22); if (!o) return;
    const ring = 2100 + Math.random() * 500;
    for (let t = 0; t < dur;) {
      const u = t / dur, rate = 6 + 22 * Math.sin(Math.min(1, u * 1.6) * Math.PI * 0.5) * (u < 0.8 ? 1 : (1 - u) * 5);
      this._noise(o, { t, dur: 0.008, type: 'bandpass', freq: 3600 + Math.random() * 900, q: 3, gain: 0.07, attack: 0.0005 });
      if (Math.random() < 0.3) this._tone(o, { t, freq: ring * (0.98 + Math.random() * 0.04), dur: 0.05, gain: 0.006, attack: 0.001 });
      t += (0.6 + Math.random() * 0.8) / Math.max(4, rate);
    }
  }

  /** Row 18's glass giving up the day's heat: one small, sharp, glassy ping (now and then two, close together). */
  glassTick(pos, twice = false) {
    if (!this.ready) return;
    const o = this._out(pos, 0.3); if (!o) return;
    for (let i = 0, n = twice ? 2 : 1; i < n; i++) {
      const t = i * (0.05 + Math.random() * 0.08), f = 2900 + Math.random() * 1500;
      this._noise(o, { t, dur: 0.006, type: 'highpass', freq: 5200, q: 0.7, gain: 0.09 - i * 0.03, attack: 0.0004 });
      this._tone(o, { t, freq: f, dur: 0.09, gain: 0.018, attack: 0.0008 });
      this._tone(o, { t, freq: f * 2.71, dur: 0.04, gain: 0.007, attack: 0.0008 });
    }
  }

  /** Wind across the broken edges of Row 18's glass: a few thin, breathy tones that swell and fade. */
  glassSing(pos, strength = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 0.25 * strength); if (!o) return;
    const base = 1700 + Math.random() * 500;
    for (const [m, g] of [[1, 0.035], [1.5, 0.02], [2.24, 0.012]]) this._tone(o, { t: Math.random() * 0.3, freq: base * m * (0.99 + Math.random() * 0.02), dur: 1.4 + Math.random() * 0.8, gain: g, attack: 0.45 });
    this._noise(o, { dur: 1.2, type: 'bandpass', freq: base * 1.2, q: 6, gain: 0.05, attack: 0.5 });
  }

  /** A shim going: dressed stone sliding fast over grit, and the small click as it stops in its new place. */
  shimSlide(pos, dur = 0.6) {
    if (!this.ready) return;
    const o = this._out(pos, 0.35); if (!o) return;
    this._noise(o, { dur, type: 'bandpass', freq: 1100 + Math.random() * 400, q: 1.2, gain: 0.07, attack: 0.02 });
    this._noise(o, { dur: dur * 0.8, type: 'highpass', freq: 4200, q: 0.7, gain: 0.025, attack: 0.03 });
    this._noise(o, { t: dur, dur: 0.012, type: 'bandpass', freq: 2400, q: 3, gain: 0.12, attack: 0.0005 });
    this._tone(o, { t: dur, freq: 1650 + Math.random() * 200, dur: 0.08, gain: 0.015, attack: 0.001 });
  }

  /** A hanging tube of fired clay, knocked by the wind: soft, hollow, a little out of tune. */
  windChime(pos, index, soft = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 0.35 * soft); if (!o) return;
    const scale = [0, 3, 5, 7, 10], f = 523.3 * Math.pow(2, scale[index % scale.length] / 12) * (0.995 + Math.random() * 0.01);
    this._noise(o, { dur: 0.015, type: 'bandpass', freq: f * 4, q: 2, gain: 0.05, attack: 0.001 });
    this._tone(o, { freq: f, dur: 1.8, gain: 0.05, attack: 0.004 });
    this._tone(o, { freq: f * 2.76, dur: 0.6, gain: 0.012, attack: 0.004 });
  }

  /** A sherd of a listening jar, touched or struck: a thin, high ceramic ring with nothing behind it. */
  sherd(pos, struck = false) {
    if (!this.ready) return;
    const o = this._out(pos, struck ? 0.9 : 0.5); if (!o) return;
    const f = 1318.5 * (0.97 + Math.random() * 0.06);
    this._noise(o, { dur: 0.02, type: 'bandpass', freq: f * 3, q: 3, gain: struck ? 0.3 : 0.12, attack: 0.001 });
    this._tone(o, { freq: f, dur: struck ? 2.6 : 1.1, gain: struck ? 0.10 : 0.05 });
    this._tone(o, { freq: f * 2.76, dur: struck ? 0.9 : 0.4, gain: 0.025 });
    this._tone(o, { freq: f * 0.5 * 1.003, dur: struck ? 2.0 : 0.6, gain: struck ? 0.03 : 0.012, attack: 0.05 });
  }

  /** Taking the memory in: a slow amber chord that swells and lingers. */
  memory(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.9); if (!o) return;
    [[110, 0.10], [164.8, 0.08], [220, 0.08], [277.2, 0.06], [329.6, 0.05], [440, 0.035], [659.3, 0.02]].forEach(([f, g], i) => {
      this._tone(o, { t: i * 0.06, freq: f, dur: 3.6, gain: g, attack: 0.5 + i * 0.05 });
      this._tone(o, { t: i * 0.06, freq: f * 1.004, dur: 3.2, gain: g * 0.5, attack: 0.6 });
    });
    this._noise(o, { dur: 1.6, type: 'bandpass', freq: 3800, q: 3, gain: 0.05, attack: 0.4, sweep: 0.5 });
  }

  /** Changing form: 'out' light climbs and he unravels, 'in' the wave gathers, 'formed' the body is back. */
  shift(pos, phase) {
    if (!this.ready) return;
    const o = this._out(pos, 0.9); if (!o) return;
    if (phase === 'out') {
      this._tone(o, { freq: 196, dur: 0.95, gain: 0.10, attack: 0.25, glide: 3.0 });
      this._tone(o, { freq: 294, dur: 0.95, gain: 0.06, attack: 0.3, glide: 3.0 });
      this._noise(o, { dur: 0.9, type: 'bandpass', freq: 900, q: 4, gain: 0.10, attack: 0.3, sweep: 5 });
      [392, 587, 784, 1175].forEach((f, i) => this._tone(o, { t: 0.55 + i * 0.07, freq: f, dur: 1.1, gain: 0.035, attack: 0.01 }));
    } else if (phase === 'in') {
      this._tone(o, { freq: 880, dur: 0.4, gain: 0.05, attack: 0.02, glide: 0.4 });
      this._noise(o, { dur: 0.35, type: 'bandpass', freq: 3000, q: 3, gain: 0.06, attack: 0.05, sweep: 0.25 });
    } else {
      this._tone(o, { freq: 98, dur: 0.5, gain: 0.30, glide: 0.6 });
      this._noise(o, { dur: 0.2, type: 'lowpass', freq: 500, q: 0.6, gain: 0.25, brown: true });
      for (const [f, g] of [[196, 0.07], [294, 0.05], [392, 0.04]]) this._tone(o, { freq: f, dur: 1.4, gain: g, attack: 0.02 });
    }
  }

  /** The wave's own sound while it lasts: a low resonant hum that brightens with speed. */
  hum(level, speed) {
    if (!this.ready) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (!this._hum) {
      if (level < 0.01) return;
      const g = ctx.createGain(); g.gain.value = 0; g.connect(this.master);
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = 3; f.connect(g);
      const oscs = [[110, 'sine', 0.6], [165.2, 'sine', 0.35], [220.4, 'triangle', 0.18]].map(([fr, type, a]) => {
        const o = ctx.createOscillator(); o.type = type; o.frequency.value = fr; const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(f); o.start(); return o;
      });
      const lfo = ctx.createOscillator(); lfo.frequency.value = 5.2; const lg = ctx.createGain(); lg.gain.value = 3; lfo.connect(lg); oscs.forEach((o) => lg.connect(o.frequency)); lfo.start();
      const n = ctx.createBufferSource(); n.buffer = this.noise; n.loop = true; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 2400; nf.Q.value = 2; const ng = ctx.createGain(); ng.gain.value = 0.05;
      n.connect(nf); nf.connect(ng); ng.connect(g); n.start();
      this._hum = { g, f, oscs, nf, nodes: [...oscs, lfo, n] };
    }
    const H = this._hum;
    H.g.gain.setTargetAtTime(0.12 * level, t, 0.12);
    H.f.frequency.setTargetAtTime(500 + 130 * speed, t, 0.2);
    H.nf.frequency.setTargetAtTime(1800 + 180 * speed, t, 0.2);
    H.oscs.forEach((o, i) => o.frequency.setTargetAtTime([110, 165.2, 220.4][i] * (1 + 0.012 * speed), t, 0.3));
    if (level < 0.005) { H.offT = (H.offT || 0) + 1; if (H.offT > 120) { H.nodes.forEach((x) => x.stop()); H.g.disconnect(); this._hum = null; } } else H.offT = 0;
  }

  /** A part of the ray arm clicking into place: small, metallic-glass, rising with each band. */
  tick(pos, i) {
    if (!this.ready) return;
    const o = this._out(pos, 0.7); if (!o) return;
    const f = 880 * Math.pow(2, (i * 2) / 12);
    this._noise(o, { dur: 0.018, type: 'highpass', freq: 3500, q: 0.7, gain: 0.25, attack: 0.001 });
    this._tone(o, { freq: f, dur: 0.16, gain: 0.05 });
    this._tone(o, { freq: f * 2.76, dur: 0.07, gain: 0.02 });
  }

  /** The arm assembling / folding away. */
  armUp(pos, on) {
    if (!this.ready) return;
    const o = this._out(pos, 0.8); if (!o) return;
    this._tone(o, { freq: on ? 220 : 660, dur: 0.6, gain: 0.06, attack: 0.05, glide: on ? 3 : 0.33 });
    this._noise(o, { dur: 0.5, type: 'bandpass', freq: on ? 700 : 2500, q: 5, gain: 0.06, attack: 0.1, sweep: on ? 4 : 0.28 });
  }

  /** A shot: a short charge whine, then the release, and the beam's tail. */
  /** The charge: light gathering in his chest and running down the arm (precedes fire). */
  charge(pos, dur = 0.55) {
    if (!this.ready) return;
    const o = this._out(pos, 0.9); if (!o) return;
    this._tone(o, { freq: 90, dur: dur, gain: 0.10, attack: dur * 0.6, glide: 2.2 });
    this._tone(o, { freq: 330, dur: dur * 0.95, gain: 0.035, attack: dur * 0.8, glide: 3.4, type: 'triangle' });
    this._tone(o, { t: dur * 0.5, freq: 880, dur: dur * 0.5, gain: 0.03, attack: dur * 0.45, glide: 2.4 });
    for (let i = 0; i < 5; i++) this._noise(o, { t: dur * (0.45 + i * 0.1), dur: 0.03, type: 'bandpass', freq: 2400 + i * 500, q: 4, gain: 0.05 });
  }

  /** The arm letting its heat go (soft: a shot asked of it before it has). */
  vent(pos, k = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 0.8 * k); if (!o) return;
    this._noise(o, { dur: 0.25 + 0.9 * k, type: 'highpass', freq: 2600, q: 0.6, gain: 0.12, attack: 0.02, sweep: 0.5 });
    this._tone(o, { freq: 240, dur: 0.16, gain: 0.05, glide: 0.6, type: 'triangle' });
  }

  fire(pos, lead = 0.11, k = 0) {
    if (!this.ready) return;
    const o = this._out(pos, 1.0); if (!o) return;
    if (lead > 0) this._tone(o, { freq: 520, dur: 0.10, gain: 0.05, attack: 0.02, glide: 2.6, type: 'sawtooth' });
    this._tone(o, { t: lead, freq: 1500, dur: 0.30, gain: 0.16, glide: 0.18 });
    this._tone(o, { t: lead, freq: 2250, dur: 0.16, gain: 0.06, glide: 0.3 });
    this._noise(o, { t: lead, dur: 0.28, type: 'bandpass', freq: 4200, q: 1.2, gain: 0.22, attack: 0.002, sweep: 0.2 });
    this._tone(o, { t: lead, freq: 70 - 18 * k, dur: 0.18 + 0.3 * k, gain: 0.35 + 0.15 * k, glide: 0.6 });
    if (k > 0.3) { this._noise(o, { t: lead, dur: 0.7, type: 'lowpass', freq: 700, q: 0.7, gain: 0.2 * k, attack: 0.004, brown: true }); this._tone(o, { t: lead, freq: 990, dur: 0.6, gain: 0.05 * k, glide: 0.5 }); }
  }

  /** Pencil on paper: a Draft drawing itself up (1) or rearing back (2). */
  scratch(pos, kind = 1) {
    if (!this.ready) return;
    const o = this._out(pos, 1.0 + 0.2 * kind); if (!o) return;
    if (kind === 4) {      // a single soft stroke: a footfall
      this._noise(o, { dur: 0.06 + Math.random() * 0.04, type: 'bandpass', freq: 2600 + Math.random() * 1800, q: 2.5, gain: 0.07, attack: 0.008, sweep: 0.7 });
      return;
    }
    if (kind === 5) {      // the eraser, rubbing, then one decided line
      for (let i = 0; i < 4; i++) this._noise(o, { t: i * 0.08, dur: 0.07, type: 'lowpass', freq: 900, q: 0.8, gain: 0.16, attack: 0.01, brown: true });
      this._noise(o, { t: 0.4, dur: 0.22, type: 'bandpass', freq: 3600, q: 2, gain: 0.16, attack: 0.02, sweep: 1.4 });
      return;
    }
    if (kind === 3) {      // a fling: three quick dry flicks
      for (let i = 0; i < 3; i++) this._noise(o, { t: i * 0.06, dur: 0.07, type: 'bandpass', freq: 4200 + i * 700, q: 2, gain: 0.22, attack: 0.004, sweep: 0.4 });
      return;
    }
    const n = kind === 1 ? 9 : 5;
    for (let i = 0; i < n; i++) this._noise(o, { t: i * (kind === 1 ? 0.19 : 0.1), dur: 0.1 + Math.random() * 0.08, type: 'bandpass', freq: 3200 + Math.random() * 2600, q: 2.4, gain: 0.2, attack: 0.01, sweep: 0.6 + Math.random() * 1.2 });
    this._tone(o, { dur: kind === 1 ? 1.8 : 0.6, freq: kind === 1 ? 60 : 110, gain: 0.07, attack: 0.3, glide: kind === 1 ? 1.5 : 2.2 });
  }

  /** A ray or a blow inking a Draft: wet ink and a dry crack of paper. */
  ink(pos, ray) {
    if (!this.ready) return;
    const o = this._out(pos, 1.0); if (!o) return;
    this._noise(o, { dur: 0.16, type: 'bandpass', freq: ray ? 2200 : 1400, q: 1.1, gain: 0.4, attack: 0.002, sweep: 0.5 });
    this._tone(o, { freq: ray ? 180 : 130, dur: 0.18, gain: 0.3, glide: 0.5 });
    this._noise(o, { t: 0.02, dur: 0.05, type: 'highpass', freq: 5000, q: 0.7, gain: 0.2 });
  }

  /** A Draft coming apart: paper tearing, then a slow dry fall of hatch-dust. */
  unmake(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 1.2); if (!o) return;
    this._noise(o, { dur: 0.35, type: 'highpass', freq: 3000, q: 0.6, gain: 0.35, attack: 0.01, sweep: 0.5 });
    this._tone(o, { freq: 220, dur: 0.9, gain: 0.12, glide: 0.35 });
    for (let i = 0; i < 6; i++) this._noise(o, { t: 0.25 + i * 0.13, dur: 0.12, type: 'bandpass', freq: 2500 - i * 250, q: 2, gain: 0.1 });
  }

  /** Being smudged: a soft heavy blow and the pull of something being rubbed out. */
  smudge(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 1.3); if (!o) return;
    this._tone(o, { freq: 70, dur: 0.3, gain: 0.55, glide: 0.5 });
    this._noise(o, { dur: 0.4, type: 'lowpass', freq: 900, q: 0.5, gain: 0.5, attack: 0.004, brown: true });
    this._noise(o, { t: 0.05, dur: 0.5, type: 'bandpass', freq: 1800, q: 1.6, gain: 0.18, attack: 0.1, sweep: 0.3 });
  }

  /** The arm forgetting again. */
  fade(pos) {
    if (!this.ready) return;
    const o = this._out(pos, 0.6); if (!o) return;
    this._tone(o, { freq: 330, dur: 1.6, gain: 0.06, attack: 0.05, glide: 0.66 });
    this._tone(o, { freq: 220, dur: 2.0, gain: 0.07, attack: 0.08, glide: 0.75 });
  }
}
