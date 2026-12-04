// Procedural audio: every sound is synthesised with WebAudio (no files, no paid services).
// sfx(name, pos) · engine(on) · engineLevel(speed01, gas) · mood music that follows time of day and place.
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16]; // major pentatonic-ish
export class Audio {
  constructor() {
    this.ctx = null; this.enabled = true; this.listeners = [];
    const unlock = () => this.init();
    for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, unlock, { once: false, passive: true });
    this.musicT = 0; this.mood = 'day';
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = 0.7; this.master.connect(c.destination);
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.8; this.sfxBus.connect(this.master);
    this.musicBus = c.createGain(); this.musicBus.gain.value = 0.22; this.musicBus.connect(this.master);
    // soft reverb-ish delay for music
    const d = c.createDelay(1); d.delayTime.value = 0.32; const fb = c.createGain(); fb.gain.value = 0.35; const lp = c.createBiquadFilter(); lp.frequency.value = 1800;
    this.musicBus.connect(d); d.connect(lp); lp.connect(fb); fb.connect(d); lp.connect(this.master);
    // engine: two detuned saws through a lowpass
    this.eng = { g: c.createGain(), f: c.createBiquadFilter(), o1: c.createOscillator(), o2: c.createOscillator() };
    this.eng.o1.type = 'sawtooth'; this.eng.o2.type = 'square'; this.eng.f.type = 'lowpass'; this.eng.f.frequency.value = 500; this.eng.g.gain.value = 0;
    this.eng.o1.connect(this.eng.f); this.eng.o2.connect(this.eng.f); this.eng.f.connect(this.eng.g); this.eng.g.connect(this.sfxBus);
    this.eng.o1.start(); this.eng.o2.start();
    // noise buffer
    const n = c.createBuffer(1, c.sampleRate, c.sampleRate), dd = n.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1; this.noise = n;
    // ambient wind/sea bed
    this.amb = c.createGain(); this.amb.gain.value = 0.04; const src = c.createBufferSource(); src.buffer = n; src.loop = true; const af = c.createBiquadFilter(); af.type = 'lowpass'; af.frequency.value = 400; src.connect(af); af.connect(this.amb); this.amb.connect(this.master); src.start(); this.ambF = af;
    // rain bed: two filtered noise layers (hiss + patter)
    this.rainG = c.createGain(); this.rainG.gain.value = 0; this.rainG.connect(this.master);
    for (const [type, f, q, v] of [['highpass', 2400, 0.4, 0.6], ['bandpass', 900, 0.8, 0.5]]) { const s2 = c.createBufferSource(); s2.buffer = n; s2.loop = true; s2.playbackRate.value = type === 'highpass' ? 1 : 0.73; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const gg = c.createGain(); gg.gain.value = v; s2.connect(fl); fl.connect(gg); gg.connect(this.rainG); s2.start(); }
  }
  setVolume(v) { if (this.master) this.master.gain.value = v; }
  tone(freq, dur, { type = 'sine', vol = 0.3, attack = 0.005, slide = 0, bus, delay = 0 } = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  burst(dur, { vol = 0.3, freq = 1200, q = 1, type = 'bandpass', slide = 0, delay = 0 } = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q; if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  /** pos: optional world position; attenuated by distance to the nearest player. */
  sfx(name, pos) {
    if (!this.ctx || !this.enabled) return;
    let k = 1;
    if (pos && this.game) { let d = Infinity; for (const p of this.game.players) if (p) d = Math.min(d, Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z)); if (d > 45) return; k = 1 - d / 50; }
    const v = (x) => x * k;
    switch (name) {
      case 'jump': this.tone(300, 0.15, { type: 'triangle', vol: v(0.12), slide: 1.8 }); break;
      case 'land': this.burst(0.12, { vol: v(0.2), freq: 300, type: 'lowpass' }); break;
      case 'click': this.tone(880, 0.06, { type: 'triangle', vol: v(0.12) }); break;
      case 'tick': this.tone(1200, 0.04, { type: 'square', vol: v(0.05) }); break;
      case 'coin': this.tone(988, 0.1, { type: 'triangle', vol: v(0.15) }); this.tone(1319, 0.22, { type: 'triangle', vol: v(0.15), delay: 0.07 }); break;
      case 'chime': [0, 4, 7].forEach((s, i) => this.tone(660 * 2 ** (s / 12), 0.6, { vol: v(0.12), delay: i * 0.06 })); break;
      case 'discover': [0, 4, 7, 12].forEach((s, i) => this.tone(523 * 2 ** (s / 12), 0.9, { type: 'triangle', vol: v(0.14), delay: i * 0.1 })); break;
      case 'fanfare': [0, 4, 7, 12, 7, 12].forEach((s, i) => this.tone(392 * 2 ** (s / 12), i === 5 ? 1.2 : 0.25, { type: 'square', vol: 0.06, delay: i * 0.12 })); [0, 7, 12].forEach((s) => this.tone(196 * 2 ** (s / 12), 1.6, { type: 'triangle', vol: 0.08, delay: 0.6 })); break;
      case 'door': this.burst(0.25, { vol: v(0.2), freq: 500, slide: 0.5 }); this.tone(140, 0.2, { type: 'triangle', vol: v(0.1) }); break;
      case 'splash': this.burst(0.5, { vol: v(0.35), freq: 1600, slide: 0.3, q: 0.5 }); break;
      case 'whoosh': this.burst(0.5, { vol: v(0.2), freq: 400, slide: 4, q: 2 }); break;
      case 'hurt': this.tone(220, 0.25, { type: 'square', vol: v(0.12), slide: 0.5 }); break;
      case 'cheer': this.tone(660, 0.15, { type: 'triangle', vol: v(0.1), slide: 1.5 }); this.tone(880, 0.2, { type: 'triangle', vol: v(0.1), slide: 1.3, delay: 0.1 }); break;
      case 'gasp': this.tone(500, 0.18, { type: 'sine', vol: v(0.08), slide: 1.6 }); break;
      case 'bump': this.burst(0.15, { vol: v(0.3), freq: 150, type: 'lowpass' }); break;
      case 'thunk': this.tone(90, 0.2, { type: 'sine', vol: v(0.3), slide: 0.6 }); this.burst(0.1, { vol: v(0.15), freq: 400 }); break;
      case 'whistle': this.tone(1400, 0.15, { vol: v(0.15), slide: 1.3 }); this.tone(1800, 0.25, { vol: v(0.15), slide: 0.8, delay: 0.16 }); break;
      case 'creature': this.tone(500 + Math.random() * 400, 0.25, { type: 'sine', vol: v(0.12), slide: 1.4 }); this.tone(700 + Math.random() * 300, 0.2, { vol: v(0.1), slide: 0.8, delay: 0.12 }); break;
      case 'shutter': this.burst(0.05, { vol: v(0.3), freq: 3000 }); this.burst(0.06, { vol: v(0.25), freq: 2000, delay: 0.08 }); break;
      case 'swing': this.burst(0.18, { vol: v(0.15), freq: 800, slide: 2.5, q: 3 }); break;
      case 'bonk': this.tone(180, 0.18, { type: 'square', vol: v(0.15), slide: 0.7 }); break;
      case 'clank': this.tone(1500, 0.12, { type: 'square', vol: v(0.08), slide: 0.9 }); this.burst(0.08, { vol: v(0.15), freq: 2500 }); break;
      case 'ping': this.tone(1760, 0.5, { vol: v(0.15) }); this.tone(1760, 0.5, { vol: v(0.06), delay: 0.25 }); break;
      case 'pulse': this.tone(220, 0.9, { type: 'sine', vol: v(0.25), slide: 2 }); this.tone(330, 0.9, { type: 'triangle', vol: v(0.08), slide: 2 }); break;
      case 'rumble': this.burst(1.6, { vol: 0.35, freq: 80, type: 'lowpass', q: 1 }); break;
      case 'scrape': this.burst(0.5, { vol: v(0.2), freq: 300, q: 3 }); break;
      default: this.tone(600, 0.08, { vol: v(0.05) });
    }
  }
  engine(on) { this.engineOn = on; if (!this.ctx) return; this.eng.g.gain.setTargetAtTime(on ? 0.05 : 0, this.ctx.currentTime, 0.2); }
  engineLevel(x, gas) {
    if (!this.ctx || !this.engineOn) return; const t = this.ctx.currentTime;
    const f = 48 + x * 90 + (gas ? 10 : 0);
    this.eng.o1.frequency.setTargetAtTime(f, t, 0.08); this.eng.o2.frequency.setTargetAtTime(f * 0.501, t, 0.08); this.eng.f.frequency.setTargetAtTime(380 + x * 900 + (gas ? 300 : 0), t, 0.1);
    this.eng.g.gain.setTargetAtTime(0.035 + x * 0.03, t, 0.1);
  }
  /** Gentle generative music: a pentatonic arpeggio whose key/tempo follow the hour and location. */
  update(dt, game) {
    this.game = game; if (!this.ctx) return;
    const anyDriving = game.players.some((p) => p && p.mode === 'vehicle' && p.vehicle && p.vehicle.seat === 0 && !p.vehicle.veh.isMount);
    if (!anyDriving && this.engineOn) this.engine(false);
    const st = game.state, loc = game.players[0] ? game.players[0].loc : 'world';
    const mood = loc === 'dungeon' || loc === 'grotto' ? 'deep' : loc !== 'world' ? 'home' : (st.hour < 6 || st.hour > 20) ? 'night' : 'day';
    this.mood = mood;
    this.ambF.frequency.value = mood === 'deep' ? 160 : 420;
    const rain = game.weather ? game.weather.now.rain : 0, indoors = loc !== 'world';
    this.rainG.gain.setTargetAtTime(rain * (indoors ? (mood === 'deep' ? 0 : 0.25) : 1) * 0.16, this.ctx.currentTime, 0.4);
    if (rain > 0.8 && !indoors && Math.random() < dt * 0.025) { this.burst(2.6, { vol: 0.22, freq: 90, q: 0.7, type: 'lowpass', slide: 0.6 }); this.burst(1.2, { vol: 0.1, freq: 240, q: 0.5, type: 'lowpass', delay: 0.15 }); }
    this.musicT -= dt; if (this.musicT > 0) return;
    const tempo = { day: 0.42, home: 0.55, night: 0.75, deep: 1.1 }[mood];
    this.musicT = tempo;
    this.step = (this.step || 0) + 1;
    const root = { day: 392, home: 349, night: 293, deep: 196 }[mood];
    const chord = [0, 5, 3, 4][Math.floor(this.step / 8) % 4];
    const n = NOTES[(chord + (this.step * 3) % 5) % NOTES.length];
    if (Math.random() < (mood === 'deep' ? 0.5 : 0.8)) this.tone(root * 2 ** (n / 12), tempo * 3, { type: mood === 'deep' ? 'sine' : 'triangle', vol: 0.11, attack: 0.02, bus: this.musicBus });
    if (this.step % 8 === 0) this.tone(root / 2 * 2 ** (NOTES[chord] / 12), tempo * 8, { type: 'sine', vol: 0.14, attack: 0.3, bus: this.musicBus });
  }
}
