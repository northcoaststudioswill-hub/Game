/**
 * Procedural sound: no audio files, everything synthesised with WebAudio.
 *
 *   Heartwell   a two-part tick (bright click + low thump), slowing and faltering as the reserve falls,
 *               panned and attenuated from the listener
 *   ambience    a soft wind bed (filtered noise with a slow swell), louder at night
 *   murmur      band-passed noise, swelling with the number of people talking nearby
 *   footsteps   metal-shod steps on stone, on the player's gait contacts
 *   voices      porcelain citizens speak in small chimes from a pentatonic scale, one timbre each
 *   bells       the plaza bell at dawn and dusk
 *   music box   a small waltz at the tavern in the evenings, once the music box is back
 *
 * The context starts on the first user gesture (browsers require it). A controller button isn't one, so
 * `waiting` tells the HUD to ask for a click or a key until the sound is running.
 */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try { this.muted = localStorage.getItem('lhd-muted') === '1'; } catch (e) { /* */ }
    this.volume = 0.8;
    try { const v = parseFloat(localStorage.getItem('lhd-volume')); if (v >= 0 && v <= 1) this.volume = v; } catch (e) { /* */ }
    this.nextTick = 0;
    this.tickPhase = 0;
    // kept for good: a touch only counts when the finger lifts, and phones suspend the context again after a call
    const start = () => { if (this.ctx?.state !== 'running') this.start(); };
    for (const ev of ['pointerdown', 'pointerup', 'keydown']) addEventListener(ev, start);
  }

  get running() { return this.ctx?.state === 'running'; }
  /** Sound is wanted, but the browser hasn't let it start. */
  get waiting() { return !this.muted && !this.running; }
  /** Nothing is scheduled on a stopped clock: it would all sound at once when the context starts. */
  get _live() { return this.running && !this.muted; }

  start() {
    if (this.ctx) { this.ctx.resume?.()?.catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : this.volume;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18;
    this.master.connect(comp).connect(ctx.destination);
    // shared noise buffer
    const len = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    let b = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b = (b + 0.02 * w) / 1.02; d[i] = w * 0.5 + b * 3; }
    // wind bed
    this.wind = this._loop(); const wf = ctx.createBiquadFilter(); wf.type = 'lowpass'; wf.frequency.value = 380;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
    this.wind.connect(wf).connect(this.windGain).connect(this.master);
    // murmur
    this.mur = this._loop(); const mf = ctx.createBiquadFilter(); mf.type = 'bandpass'; mf.frequency.value = 520; mf.Q.value = 0.8;
    const mf2 = ctx.createBiquadFilter(); mf2.type = 'peaking'; mf2.frequency.value = 900; mf2.gain.value = 6;
    this.murGain = ctx.createGain(); this.murGain.gain.value = 0;
    this.mur.connect(mf).connect(mf2).connect(this.murGain).connect(this.master);
    // rain: high-passed noise
    this.rainSrc = this._loop(); const rf = ctx.createBiquadFilter(); rf.type = 'highpass'; rf.frequency.value = 1400;
    const rf2 = ctx.createBiquadFilter(); rf2.type = 'lowpass'; rf2.frequency.value = 7000;
    this.rainGain = ctx.createGain(); this.rainGain.gain.value = 0;
    this.rainSrc.connect(rf).connect(rf2).connect(this.rainGain).connect(this.master);
    // music bus (panned per frame toward the tavern)
    this.musicGain = ctx.createGain(); this.musicGain.gain.value = 0;
    this.musicPan = ctx.createStereoPanner();
    this.musicGain.connect(this.musicPan).connect(this.master);
    this.nextNote = 0; this.noteIdx = 0;
  }

  /** A music-box waltz in D dorian: 16 bars, melody on every beat, bass on the downbeat. */
  _tune() {
    if (this.tune) return this.tune;
    const scale = [0, 2, 3, 5, 7, 9, 10, 12, 14, 15, 17];
    const chords = [0, 0, 5, 5, 3, 3, 4, 4, 0, 0, 5, 5, 3, 4, 0, 0]; // degree of the bar's root
    let seed = 7, deg = 4;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const notes = [];
    chords.forEach((root, bar) => {
      for (let b = 0; b < 3; b++) {
        if (b === 0) deg = root + (rnd() < 0.5 ? 2 : 4);
        else deg = Math.max(0, Math.min(scale.length - 1, deg + Math.round((rnd() - 0.5) * 3.2)));
        if (bar % 4 === 3 && b === 2) deg = root + 2;
        notes.push({ m: scale[Math.min(scale.length - 1, deg)], bass: b === 0 ? scale[root] - 12 : null, rest: b === 2 && rnd() < 0.15 });
      }
    });
    return (this.tune = notes);
  }
  _playMusic(now) {
    const beat = 0.4;
    if (this.nextNote < now - 0.5) this.nextNote = now + 0.05;
    while (this.nextNote < now + 0.2) {
      const tune = this._tune(), n = tune[this.noteIdx++ % tune.length], t = this.nextNote;
      const f = 293.66 * Math.pow(2, n.m / 12);
      if (!n.rest) {
        this._toneTo(this.musicGain, t, { freq: f * 2, dur: 0.9, gain: 0.12 });
        this._toneTo(this.musicGain, t, { freq: f * 2 * 2.98, dur: 0.25, gain: 0.03 });
      }
      if (n.bass !== null) this._toneTo(this.musicGain, t, { freq: f / Math.pow(2, n.m / 12) * Math.pow(2, n.bass / 12), dur: 1.1, gain: 0.08, type: 'triangle' });
      this.nextNote += beat * (this.noteIdx % 3 === 1 ? 1.08 : 0.96); // a little lilt
    }
  }
  _toneTo(dest, t, { freq, dur, gain, type = 'sine' }) {
    const c = this.ctx, o = c.createOscillator(); o.type = type; o.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.02);
  }

  _loop() { const s = this.ctx.createBufferSource(); s.buffer = this.noise; s.loop = true; s.loopStart = Math.random(); s.start(0, Math.random() * 1.5); return s; }

  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem('lhd-muted', m ? '1' : '0'); } catch (e) { /* */ }
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.1);
  }
  /** 0..1, remembered. 0.8 is what the game was mixed at. */
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
    try { localStorage.setItem('lhd-volume', this.volume.toFixed(2)); } catch (e) { /* */ }
    if (this.master && !this.muted) this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
  }

  _pan(pan) { const p = this.ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); return p; }

  _burst(t, { freq, q = 1, dur, gain, type = 'bandpass', pan = 0 }) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this._pan(pan)).connect(this.master);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  }
  _tone(t, { freq, dur, gain, type = 'sine', pan = 0, attack = 0.004 }) {
    const c = this.ctx, o = c.createOscillator(); o.type = type; o.frequency.value = freq;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this._pan(pan)).connect(this.master);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /** Called every frame. */
  update(dt, { listener, listenerYaw, heart, reserve, night, talkers, paused, music, rain = 0 }) {
    if (!this._live) return;
    const c = this.ctx, now = c.currentTime;
    // Heartwell: the beat interval stretches and skips as the wind runs out
    const dx = heart.x - listener.x, dz = heart.z - listener.z, d = Math.hypot(dx, dz);
    const vol = 0.5 / (1 + d / 5);
    const pan = Math.sin(Math.atan2(dx, dz) - listenerYaw) * -0.8;
    if (!paused && now >= this.nextTick) {
      const interval = 0.62 + (1 - reserve) * 0.5;
      const skip = reserve < 0.25 && Math.random() < 0.12;
      if (!skip) {
        const accent = (this.tickPhase++ % 2) === 0;
        this._burst(now, { freq: accent ? 2900 : 2300, q: 6, dur: 0.05, gain: vol * 0.9, pan });
        this._tone(now, { freq: accent ? 74 : 66, dur: 0.22, gain: vol * 1.2 * (0.4 + 0.6 * reserve), pan });
      }
      this.nextTick = now + interval * (skip ? 1.6 : 1);
    }
    // wind and murmur beds
    this.windGain.gain.setTargetAtTime(0.03 + 0.05 * night + 0.02 * Math.sin(now * 0.13), now, 0.5);
    this.rainGain.gain.setTargetAtTime(paused ? 0 : rain * 0.16, now, 0.8);
    // music: volume and pan from the source position
    const mv = music && !paused ? Math.min(1, 0.6 / (1 + music.pos.distanceTo(listener) / 6)) * music.level : 0;
    this.musicGain.gain.setTargetAtTime(mv, now, 0.6);
    if (music) this.musicPan.pan.setTargetAtTime(Math.max(-1, Math.min(1, Math.sin(Math.atan2(music.pos.x - listener.x, music.pos.z - listener.z) - listenerYaw) * -0.8)), now, 0.3);
    if (mv > 0.002) this._playMusic(now);
    this.murGain.gain.setTargetAtTime(paused ? 0 : Math.min(0.12, talkers * 0.025) * (0.7 + 0.3 * Math.sin(now * 1.7)), now, 0.4);
  }

  step(run, pan = 0) {
    if (!this._live) return;
    const t = this.ctx.currentTime;
    this._burst(t, { freq: 900, q: 0.7, dur: run ? 0.07 : 0.05, gain: run ? 0.22 : 0.14, type: 'lowpass', pan });
    this._tone(t + 0.004, { freq: 1700 + Math.random() * 300, dur: 0.06, gain: run ? 0.05 : 0.03, type: 'triangle', pan });
  }

  /** A few chime syllables in a citizen's own key. */
  voice(seed, n = 3, gain = 0.06) {
    if (!this._live) return;
    const base = 330 * Math.pow(2, ((seed % 9) - 3) / 12);
    let t = this.ctx.currentTime + 0.02;
    for (let i = 0; i < n; i++) {
      const st = PENTA[Math.floor(Math.random() * PENTA.length)];
      const f = base * Math.pow(2, st / 12);
      this._tone(t, { freq: f, dur: 0.16, gain, type: 'sine' });
      this._tone(t, { freq: f * 2.76, dur: 0.07, gain: gain * 0.25, type: 'sine' });
      t += 0.07 + Math.random() * 0.06;
    }
  }

  bell(count = 3) {
    if (!this._live) return;
    for (let k = 0; k < count; k++) {
      const t = this.ctx.currentTime + k * 1.6;
      [1, 2.01, 2.42, 3.0, 4.16, 5.43].forEach((m, i) => this._tone(t, { freq: 196 * m, dur: 4.5 / (1 + i * 0.4), gain: 0.07 / (1 + i * 0.6), attack: 0.002 }));
    }
  }

  /** The interface: small brass and paper noises. move | select | back | open | page | note */
  ui(kind) {
    if (!this._live) return;
    const t = this.ctx.currentTime;
    if (kind === 'move') this._tone(t, { freq: 1750, dur: 0.035, gain: 0.028, type: 'triangle' });
    else if (kind === 'select') { this._burst(t, { freq: 3200, q: 5, dur: 0.03, gain: 0.12 }); this._tone(t, { freq: 988, dur: 0.12, gain: 0.04 }); this._tone(t + 0.045, { freq: 1480, dur: 0.16, gain: 0.03 }); }
    else if (kind === 'back') { this._burst(t, { freq: 2100, q: 5, dur: 0.03, gain: 0.1 }); this._tone(t, { freq: 740, dur: 0.14, gain: 0.035 }); }
    else if (kind === 'open') { this._tone(t, { freq: 660, dur: 0.2, gain: 0.03 }); this._tone(t + 0.05, { freq: 990, dur: 0.24, gain: 0.025 }); }
    else if (kind === 'page') this._burst(t, { freq: 2600, q: 0.6, dur: 0.16, gain: 0.07 });
    else if (kind === 'note') { this._tone(t, { freq: 1318, dur: 0.5, gain: 0.022 }); this._tone(t + 0.09, { freq: 1976, dur: 0.6, gain: 0.016 }); }
  }

  click() { if (this._live) this._tone(this.ctx.currentTime, { freq: 1400, dur: 0.04, gain: 0.05, type: 'triangle' }); }
}
