// Procedural audio: every sound is synthesised with WebAudio (no files, no paid services).
// sfx(name, pos) · engine(on) · engineLevel(speed01, gas) · mood music that follows time of day and place.
const WX_SNOW = { snow: 1, flurries: 1 }; // snowfall is near-silent
const NOTES = [0, 2, 4, 7, 9, 12, 14, 16]; // major pentatonic-ish
// Music moods: town (bright, plucky), wild (open, slow, birds), home (warm), night (sparse), deep (caves), danger (minor pulse).
const MOODS = {
  town: { tempo: 0.36, root: 392, scale: NOTES, prog: [0, 5, 3, 4], wave: 'triangle', density: 0.85, len: 2.4, attack: 0.02, vol: 1 },
  wild: { tempo: 0.52, root: 330, scale: [0, 2, 4, 7, 9, 12, 14, 19], prog: [0, 3, 5, 3], wave: 'sine', density: 0.6, len: 4, attack: 0.08, vol: 1.1 },
  home: { tempo: 0.55, root: 349, scale: NOTES, prog: [0, 3, 4, 3], wave: 'triangle', density: 0.75, len: 3, attack: 0.04, vol: 0.9 },
  night: { tempo: 0.75, root: 293, scale: NOTES, prog: [0, 5, 3, 4], wave: 'triangle', density: 0.7, len: 3, attack: 0.05, vol: 0.85 },
  deep: { tempo: 1.1, root: 196, scale: [0, 3, 5, 7, 10, 12, 15], prog: [0, 2, 4, 2], wave: 'sine', density: 0.5, len: 3, attack: 0.1, vol: 1 },
  // car radio stations
  radio_folk: { tempo: 0.3, root: 440, scale: NOTES, prog: [0, 3, 4, 0], wave: 'square', density: 0.9, len: 1.6, attack: 0.005, vol: 0.55 },
  radio_jazz: { tempo: 0.42, root: 311, scale: [0, 3, 5, 7, 10, 12, 14, 17], prog: [1, 4, 0, 5], wave: 'triangle', density: 0.7, len: 2.2, attack: 0.03, vol: 1 },
  radio_lofi: { tempo: 0.6, root: 262, scale: [0, 2, 4, 7, 11, 12, 14], prog: [0, 5, 3, 4], wave: 'sine', density: 0.65, len: 3.4, attack: 0.06, vol: 1.2 },
  danger: { tempo: 0.22, root: 220, scale: [0, 3, 5, 6, 7, 10, 12], prog: [0, 0, 4, 3], wave: 'sawtooth', density: 0.55, len: 1.2, attack: 0.005, vol: 0.55 },
};
// What important sounds say when captions are on.
const SOUND_CAPTIONS = { clockbell: '🔔 a bell rings', reminder: '🔔 a reminder chimes', welcome: '🎶 a welcoming tune', fanfare: '🎺 a fanfare', discover: '✨ a discovery chime', bang: '🎆 fireworks', cheer: '👏 cheering', whistle: '🎵 a whistle', rumble: '⛈️ thunder rumbles', splash: '💦 a splash', door: '🚪 a door opens', flutter: '🐦 wings flutter', makeup: '🎶 a happy little tune', gasp: '😮 a gasp' };
export class Audio {
  constructor() {
    this.ctx = null; this.enabled = true; this.listeners = []; this.vol = { master: 0.7, music: 0.22 };
    const unlock = () => this.init();
    for (const ev of ['pointerdown', 'keydown', 'touchstart']) addEventListener(ev, unlock, { once: false, passive: true });
    this.musicT = 0; this.mood = 'town'; this.wantMood = 'town'; this.moodHold = 0;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const c = this.ctx = new AC();
    this.master = c.createGain(); this.master.gain.value = this.vol.master; this.master.connect(c.destination);
    this.sfxBus = c.createGain(); this.sfxBus.gain.value = 0.8; this.sfxBus.connect(this.master);
    this.musicBus = c.createGain(); this.musicBus.gain.value = this.vol.music; this.musicBus.connect(this.master);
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
  /** Settings: sound 0..1 (0.8 is the default mix), music 0..1 (0.6 is the default). Kept until the context starts. */
  setVolume(v) { this.vol.master = 0.875 * v; if (this.master) this.master.gain.value = this.vol.master; }
  setMusic(v) { this.vol.music = 0.22 * (v / 0.6); if (this.musicBus) this.musicBus.gain.value = this.vol.music; }
  tone(freq, dur, { type = 'sine', vol = 0.3, attack = 0.005, slide = 0, bus, delay = 0 } = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus); o.start(t); o.stop(t + dur + 0.05);
  }
  burst(dur, { vol = 0.3, freq = 1200, q = 1, type = 'bandpass', slide = 0, delay = 0, bus } = {}) {
    const c = this.ctx; if (!c) return; const t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noise; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q; if (slide) f.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || this.sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  /** pos: optional world position; attenuated by distance to the nearest player. */
  sfx(name, pos) {
    if (!this.ctx || !this.enabled) return;
    let k = 1;
    if (pos && this.game) { let d = Infinity; for (const p of this.game.players) if (p) d = Math.min(d, Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z)); if (d > 45) return; k = 1 - d / 50; }
    const v = (x) => x * k;
    const cap = SOUND_CAPTIONS[name], G = this.game;
    if (cap && G && G.state && G.state.settings.captions && G.started) { const now = performance.now(); if (!this.capAt || now - (this.capAt[name] || 0) > 4000) { (this.capAt || (this.capAt = {}))[name] = now; G.caption(null, `[${cap}${pos ? '' : ''}]`); } }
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
      case 'flutter': for (let i = 0; i < 6; i++) this.burst(0.05, { vol: v(0.1), freq: 2200 + Math.random() * 900, q: 1.8, delay: i * 0.045 + Math.random() * 0.02 }); break;
      case 'clockbell': [[1, 0.16, 2.4], [2.0, 0.07, 1.6], [2.76, 0.05, 1.2], [5.4, 0.025, 0.7]].forEach(([m, a, d]) => this.tone(196 * m, d, { type: 'sine', vol: v(a), attack: 0.005 })); break;
      case 'reminder': this.tone(784, 0.35, { type: 'sine', vol: v(0.1) }); this.tone(1047, 0.5, { type: 'sine', vol: v(0.09), delay: 0.16 }); break;
      case 'welcome': [0, 4, 7, 11, 12].forEach((s, i) => this.tone(440 * 2 ** (s / 12), 0.7, { type: 'triangle', vol: v(0.1), delay: i * 0.09 })); break;
      case 'makeup': [0, 5, 9].forEach((s, i) => this.tone(587 * 2 ** (s / 12), 0.5, { type: 'sine', vol: v(0.08), delay: i * 0.12 })); break;
      case 'boing': this.tone(180, 0.32, { type: 'sine', vol: v(0.22), slide: 3.2 }); this.tone(360, 0.2, { type: 'triangle', vol: v(0.06), slide: 2.4, delay: 0.02 }); break;
      case 'kick': this.burst(0.07, { vol: v(0.22), freq: 600, q: 0.8 }); this.tone(110, 0.1, { type: 'sine', vol: v(0.2), slide: 0.6 }); break;
      case 'goal': [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.22, { type: 'triangle', vol: v(0.1), delay: i * 0.09 })); break;
      case 'ring': this.tone(880, 0.16, { type: 'sine', vol: v(0.12) }); this.tone(1320, 0.22, { type: 'sine', vol: v(0.1), delay: 0.07 }); break;
      case 'sizzle': this.burst(0.6, { vol: v(0.08), freq: 5200, q: 0.6 }); break;
      case 'fuse': this.burst(0.7, { vol: v(0.07), freq: 3800, q: 2.5, slide: 1.3 }); break;
      case 'rocket': this.tone(700, 1.0, { type: 'sine', vol: v(0.05), slide: 2.2, attack: 0.05 }); this.burst(0.5, { vol: v(0.08), freq: 1800, q: 0.7 }); break;
      case 'bang': this.burst(0.55, { vol: v(0.3), freq: 160, q: 0.5, slide: 0.5 }); for (let i = 0; i < 7; i++) this.burst(0.04, { vol: v(0.05), freq: 3000 + Math.random() * 2000, q: 2, delay: 0.25 + i * 0.07 + Math.random() * 0.05 }); break;
      case 'build': this.burst(0.08, { vol: v(0.16), freq: 900, q: 1 }); this.tone(392, 0.12, { type: 'triangle', vol: v(0.08) }); this.tone(587, 0.16, { type: 'triangle', vol: v(0.08), delay: 0.07 }); break;
      case 'pickup': this.tone(587, 0.1, { type: 'triangle', vol: v(0.08) }); this.tone(392, 0.14, { type: 'triangle', vol: v(0.07), delay: 0.06 }); break;
      case 'plip': this.burst(0.18, { vol: v(0.12), freq: 1400, slide: 0.4, q: 1.2 }); this.tone(520, 0.08, { type: 'sine', vol: v(0.05), slide: 1.8 }); break;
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
  /** A vehicle horn: two-tone toot for cars, a deep parp for the van, a bright beep-beep for the scooter. */
  horn(type, pos, soft) {
    if (!this.ctx || !this.enabled) return;
    let k = 1; if (pos && this.game) { let d = Infinity; for (const p of this.game.players) if (p) d = Math.min(d, Math.hypot(p.pos.x - pos.x, p.pos.z - pos.z)); if (d > 60) return; k = 1 - d / 65; }
    const vol = (soft ? 0.05 : 0.09) * k;
    if (type === 'scooter') { for (const dl of [0, 0.16]) { this.tone(880, 0.12, { type: 'square', vol, delay: dl }); this.tone(1108, 0.12, { type: 'square', vol: vol * 0.6, delay: dl }); } }
    else if (type === 'van') { this.tone(196, 0.5, { type: 'sawtooth', vol: vol * 0.8, attack: 0.02 }); this.tone(247, 0.5, { type: 'square', vol: vol * 0.5, attack: 0.02 }); }
    else { this.tone(392, 0.3, { type: 'square', vol: vol * 0.7, attack: 0.01 }); this.tone(494, 0.3, { type: 'square', vol: vol * 0.55, attack: 0.01 }); }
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
    const st = game.state, p0 = game.players.find(Boolean), loc = p0 ? p0.loc : 'world';
    // mood: danger beats everything; otherwise where player 1 is and the hour. Changes need to hold for a moment.
    const want = this.pickMood(game, p0, loc, st);
    const now = performance.now() / 1000;
    if (want !== this.wantMood) { this.wantMood = want; this.moodAt = now + (want === 'danger' || String(want).startsWith('radio') || String(this.mood).startsWith('radio') ? 0.3 : 2.5); }
    if (now >= (this.moodAt || 0) && this.mood !== this.wantMood) { this.mood = this.wantMood; this.step = 0; }
    const mood = this.mood;
    this.ambF.frequency.value = mood === 'deep' ? 160 : 420;
    const rain = game.weather ? game.weather.now.rain * (game.weather.today && WX_SNOW[game.weather.today.kind] ? 0.12 : 1) : 0, indoors = loc !== 'world';
    this.rainG.gain.setTargetAtTime(rain * (indoors ? (mood === 'deep' ? 0 : 0.25) : 1) * 0.16, this.ctx.currentTime, 0.4);
    if (rain > 0.8 && !indoors && Math.random() < dt * 0.025) { this.burst(2.6, { vol: 0.22, freq: 90, q: 0.7, type: 'lowpass', slide: 0.6 }); this.burst(1.2, { vol: 0.1, freq: 240, q: 0.5, type: 'lowpass', delay: 0.15 }); }
    this.musicT -= dt; if (this.musicT > 0) return;
    const M = MOODS[mood] || MOODS.town, tempo = M.tempo;
    this.musicT = tempo;
    this.step = (this.step || 0) + 1;
    const scale = M.scale, root = M.root, bus = this.musicBus;
    const chord = M.prog[Math.floor(this.step / 8) % M.prog.length];
    const n = scale[(chord + (this.step * 3) % 5) % scale.length];
    if (Math.random() < M.density) this.tone(root * 2 ** (n / 12), tempo * M.len, { type: M.wave, vol: 0.11 * M.vol, attack: M.attack, bus });
    if (this.step % 8 === 0) this.tone(root / 2 * 2 ** (scale[chord % scale.length] / 12), tempo * 8, { type: 'sine', vol: 0.14 * M.vol, attack: 0.3, bus });
    // per-mood colour
    if (mood === 'town' && this.step % 2 === 0 && Math.random() < 0.6) this.tone(root * 2 * 2 ** (scale[(this.step * 2 + chord) % scale.length] / 12), tempo * 0.8, { type: 'square', vol: 0.025, attack: 0.005, bus }); // light pluck
    if (mood === 'town' && this.step % 4 === 2) this.burst(0.05, { vol: 0.035, freq: 5200, q: 2, bus }); // soft shaker
    if (mood === 'wild' && Math.random() < 0.06) { const f = 1800 + Math.random() * 900; this.tone(f, 0.12, { vol: 0.03, slide: 1.25 }); this.tone(f * 1.1, 0.1, { vol: 0.025, slide: 0.85, delay: 0.14 }); } // a bird, somewhere
    if (mood === 'danger' && this.step % 2 === 0) this.tone(root / 2, tempo * 0.9, { type: 'square', vol: 0.05, attack: 0.005, slide: 0.92, bus }); // pulse
    if (mood === 'danger' && this.step % 8 === 4) this.burst(0.18, { vol: 0.08, freq: 110, type: 'lowpass', bus }); // drum
    // radio colour: a folk stomp, brushed jazz with a walking bass, lo-fi with vinyl crackle
    if (mood === 'radio_folk') { if (this.step % 2 === 0) this.burst(0.06, { vol: 0.05, freq: 160, type: 'lowpass', bus }); if (this.step % 4 === 2) this.burst(0.05, { vol: 0.04, freq: 4800, q: 2, bus }); }
    if (mood === 'radio_jazz') { if (this.step % 2 === 1) this.burst(0.14, { vol: 0.025, freq: 6000, q: 0.7, bus }); this.tone(root / 4 * 2 ** (scale[(chord + this.step) % scale.length] / 12), tempo * 0.9, { type: 'triangle', vol: 0.07, attack: 0.01, bus }); }
    if (mood === 'radio_lofi') { if (this.step % 4 === 0) this.tone(70, 0.25, { type: 'sine', vol: 0.12, slide: 0.6, bus }); if (this.step % 4 === 2) this.burst(0.1, { vol: 0.03, freq: 2400, q: 0.8, bus }); if (Math.random() < 0.5) this.burst(0.02, { vol: 0.012, freq: 7000, q: 3, bus }); }
    if (mood === 'night' && Math.random() < 0.04) this.tone(3400 + Math.random() * 600, 0.05, { vol: 0.012 }); // crickets
  }
  pickMood(game, p0, loc, st) {
    for (const p of game.players) {
      if (!p) continue;
      if (p.rec && p.rec.health <= 1 && p.mode !== 'ko') return 'danger';
      if (game.wildlife && game.wildlife.list.some((c) => c.sp.hostile && !c.calmed && c.visible && c.loc === p.loc && c.pos.distanceTo(p.pos) < 14)) return 'danger';
      if (p.loc === 'dungeon' && game.dungeon && game.dungeon.sentinels.some((s) => (game.dungeon.D.sentinels[s.i] || 0) > 0 && s.pos.distanceTo(p.pos) < 14)) return 'danger';
    }
    const radio = game.roadLife && game.roadLife.station(); if (radio) return radio;
    if (loc === 'dungeon' || loc === 'grotto') return 'deep';
    if (loc !== 'world') return 'home';
    if (st.hour < 6 || st.hour > 20.5) return 'night';
    const x = p0 ? p0.pos.x : 0, z = p0 ? p0.pos.z : 0;
    if (Math.hypot(x - 124, z - 44) < 45) return 'home';
    if (Math.hypot(x - 6, z - 10) < 85) return 'town';
    return 'wild';
  }
}
