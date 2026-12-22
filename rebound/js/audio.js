// All sound is synthesised: sfx, Moxie's voice, NPC babble and an adaptive
// skate-punk / funk-breaks soundtrack whose layers react to combos.
import { clamp } from './util.js';

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

export class Audio {
  constructor() {
    this.ctx = null; this.enabled = true; this.musicVol = 0.5; this.sfxVol = 0.8;
    this.loops = {}; this.intensity = 0; this.track = null; this.step = 0; this.nextT = 0;
    this.songs = new Set(Array.isArray(SONGS_BUILT) ? SONGS_BUILT : []); this.songEls = {}; this.song = null; this._lastTick = 0;
    if (!Array.isArray(SONGS_BUILT)) { try { fetch('music/list.json').then((r) => (r.ok ? r.json() : [])).then((l) => { this.songs = new Set(l || []); const t = this.track; this.track = null; if (t) this.playTrack(t); }).catch(() => {}); } catch (_) { /* no fetch */ } }
  }
  init() {
    if (this.ctx) { this.ctx.resume?.(); for (const k in this.songEls) { const e = this.songEls[k]; if (e.want && e.el.paused) e.el.play()?.catch?.(() => {}); } return; }
    try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) { this.enabled = false; return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.8;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(c.destination);
    this.sfx = c.createGain(); this.sfx.gain.value = this.sfxVol; this.sfx.connect(this.master);
    this.music = c.createGain(); this.music.gain.value = this.musicVol * 0.55; this.music.connect(this.master);
    // music buses
    this.bus = {};
    for (const n of ['drums', 'bass', 'gtr', 'lead']) { const g = c.createGain(); g.gain.value = n === 'gtr' ? 0 : 1; g.connect(this.music); this.bus[n] = g; }
    // distortion for guitars
    this.dist = c.createWaveShaper(); const k = 30, curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
    this.dist.curve = curve;
    const gl = c.createBiquadFilter(); gl.type = 'lowpass'; gl.frequency.value = 2600;
    this.dist.connect(gl); gl.connect(this.bus.gtr);
    // noise buffer
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = nb.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = nb;
    // continuous loops: rolling wheels, grind scrape
    this.loops.roll = this._noiseLoop('bandpass', 700, 0.8);
    this.loops.grind = this._noiseLoop('bandpass', 2400, 6);
    this.loops.wind = this._noiseLoop('lowpass', 500, 0.5);
    this.loops.rollHeavy = this._noiseLoop('lowpass', 160, 1);
    this.loops.hover = this._toneLoop(90);
  }
  _noiseLoop(type, freq, q) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.value = 0;
    s.connect(f); f.connect(g); g.connect(this.sfx); s.start();
    return { g, f };
  }
  // a hum: two detuned saws through a soft lowpass; setLoop's freq moves the pitch (both oscillators)
  _toneLoop(freq) {
    const c = this.ctx, g = c.createGain(); g.gain.value = 0;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = 2;
    const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = o2.type = 'sawtooth'; o1.frequency.value = freq; o2.frequency.value = freq; o2.detune.value = 14;
    o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(this.sfx); o1.start(); o2.start();
    const f = { frequency: { setTargetAtTime: (v, t, k) => { o1.frequency.setTargetAtTime(v, t, k); o2.frequency.setTargetAtTime(v, t, k); } } };
    return { g, f };
  }
  setLoop(name, vol, freq) {
    if (!this.ctx) return;
    const l = this.loops[name]; if (!l) return;
    l.g.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.05);
    if (freq) l.f.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.05);
  }
  setVolumes(m, s) { this.musicVol = m; this.sfxVol = s; if (this.ctx) { this.music.gain.value = m * 0.55 * (this.mood ? 0.2 : 1); if (this.filmBus) this.filmBus.gain.value = this.mood ? m * 0.6 : 0; this.sfx.gain.value = s; } }

  // ---------- primitive voices ----------
  tone(f0, f1, dur, type = 'sine', vol = 0.3, delay = 0, dest) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfx); o.start(t); o.stop(t + dur + 0.05);
  }
  noise(dur, freq, vol = 0.3, type = 'bandpass', delay = 0, q = 1, dest, t0) {
    if (!this.ctx) return;
    const c = this.ctx, t = t0 ?? c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.playbackRate.value = 0.5 + Math.random();
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfx); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  // ---------- sfx ----------
  jump() { this.tone(300, 620, 0.12, 'triangle', 0.18); }
  doubleJump() { this.tone(500, 1100, 0.14, 'triangle', 0.16); this.noise(0.12, 3000, 0.06, 'highpass'); }
  ollie() { this.noise(0.05, 1800, 0.35, 'bandpass', 0, 2); this.tone(140, 60, 0.08, 'sine', 0.25); }
  land(h = 1) { this.noise(0.08, 400, clamp(0.12 * h, 0.05, 0.4), 'lowpass'); this.tone(110, 50, 0.1, 'sine', clamp(0.15 * h, 0.05, 0.35)); }
  flip() { this.noise(0.15, 900, 0.12, 'bandpass', 0, 3); }
  footstep() { this.noise(0.04, 600 + Math.random() * 300, 0.05, 'bandpass', 0, 2); }
  bounce(form, v = 6) {
    if (form === 'heavy') { this.tone(90, 40, 0.3, 'sine', 0.4); this.noise(0.2, 200, 0.3, 'lowpass'); return; }
    const base = form === 'rubber' ? 180 : 260;
    this.tone(base, base * 2.6, 0.22, 'sine', clamp(v * 0.03, 0.08, 0.3));
    this.tone(base * 1.5, base * 3.4, 0.18, 'triangle', 0.06, 0.02);
  }
  // Sticky: a wet splat when the goo grabs something, a stretchy twang for the swing rope
  flutter() { const t = performance.now(); if (t - (this._flut || 0) < 1500) return; this._flut = t; for (let i = 0; i < 7; i++) this.noise(0.05, 1300 + Math.random() * 900, 0.05, 'bandpass', i * 0.045 + Math.random() * 0.02, 1.5); }
  squelch(v = 1) { this.noise(0.12, 700 * v, 0.22, 'lowpass', 0, 2); this.tone(160 * v, 70 * v, 0.14, 'sine', 0.16); }
  shatter() { for (let i = 0; i < 6; i++) this.tone(2200 + Math.random() * 2400, 1400 + Math.random() * 800, 0.18, 'triangle', 0.06, i * 0.025); this.noise(0.4, 5000, 0.25, 'highpass'); }
  beam(on) { this.tone(on ? 330 : 660, on ? 660 : 330, 0.3, 'sine', 0.12); this.tone(on ? 495 : 990, on ? 990 : 495, 0.25, 'triangle', 0.06, 0.05); }
  stretch() { this.tone(140, 260, 0.25, 'triangle', 0.1); this.noise(0.15, 900, 0.08, 'bandpass', 0.02, 4); }
  smash() { this.noise(0.5, 300, 0.6, 'lowpass'); this.noise(0.3, 2400, 0.25, 'bandpass', 0.02, 1); this.tone(80, 30, 0.4, 'sine', 0.5); }
  clank() { this.tone(900, 700, 0.15, 'square', 0.08); this.tone(1340, 1200, 0.2, 'triangle', 0.1); this.noise(0.1, 4000, 0.15, 'highpass'); }
  hurt() { this.tone(420, 120, 0.3, 'sawtooth', 0.15); }
  bail() { this.noise(0.4, 500, 0.4, 'lowpass'); this.tone(300, 80, 0.4, 'sawtooth', 0.12); this.tone(200, 90, 0.35, 'square', 0.06, 0.08); }
  collect(i = 0) { const n = 76 + (i % 5) * 2; this.tone(NOTE(n), NOTE(n), 0.12, 'triangle', 0.14); this.tone(NOTE(n + 7), NOTE(n + 7), 0.18, 'triangle', 0.1, 0.06); }
  bigCollect() { [72, 76, 79, 84, 88].forEach((n, i) => this.tone(NOTE(n), NOTE(n), 0.25, 'triangle', 0.15, i * 0.07)); }
  bank(score) { const k = clamp(Math.log10(Math.max(10, score)) - 1, 0, 4); [60, 64, 67, 72].forEach((n, i) => this.tone(NOTE(n + k * 2), NOTE(n + k * 2), 0.2, 'square', 0.06, i * 0.05)); }
  trick() { this.tone(NOTE(84), NOTE(88), 0.06, 'square', 0.04); }
  ui() { this.tone(NOTE(79), NOTE(79), 0.05, 'square', 0.05); }
  uiBack() { this.tone(NOTE(67), NOTE(62), 0.08, 'square', 0.05); }
  uiMove() { this.tone(NOTE(84), NOTE(84), 0.025, "triangle", 0.035); }
  pad() { this.tone(200, 900, 0.3, 'sine', 0.25); this.noise(0.2, 1500, 0.1); }
  gate() { this.noise(1.2, 300, 0.25, 'bandpass', 0, 4); this.tone(60, 70, 1.0, 'sawtooth', 0.05); }
  plate(on) { this.tone(on ? 300 : 200, on ? 450 : 150, 0.12, 'square', 0.08); }
  chirp(p = 1) { this.tone(700 * p, 1100 * p, 0.08, 'sine', 0.1); this.tone(1100 * p, 800 * p, 0.08, 'sine', 0.08, 0.08); }
  transform(form) {
    const map = { board: [600, 900], rubber: [300, 1400], heavy: [500, 90], sticky: [220, 520], crystal: [1500, 2600], ball: [800, 600] };
    const [a, b] = map[form] || map.ball;
    this.tone(a, b, 0.22, 'sine', 0.2); this.tone(a * 1.5, b * 1.5, 0.18, 'triangle', 0.08, 0.04);
    this.noise(0.18, 3000, 0.08, 'highpass');
  }
  babble(seed = 1, n = 8, pitch = 1) {
    for (let i = 0; i < n; i++) {
      const f = (180 + ((seed * (i + 3) * 37) % 140)) * pitch;
      this.tone(f, f * (0.8 + ((i * 13) % 5) / 10), 0.07, 'square', 0.035, i * 0.075);
    }
  }

  // ---------- music ----------
  // A track with a recorded song (MUSIC.md, music/*.mp3) plays the song; the rest use the synth below.
  playTrack(name) {
    if (!this.ctx || this.track === name) return;
    this.track = name; this.step = 0; this.nextT = this.ctx.currentTime + 0.1;
    this._song(SONG_FOR[name]);
  }
  _song(id) {
    if (!this.songs.has(id)) id = null;
    for (const k in this.songEls) { const e = this.songEls[k]; e.want = k === id ? 1 : 0; }
    if (!id) { this.song = null; return; }
    let e = this.songEls[id];
    if (!e) {
      const el = new window.Audio(`music/${id}.mp3`); el.loop = true; el.preload = 'auto'; el.volume = 0;
      e = this.songEls[id] = { el, vol: 0, want: 1 };
    }
    this.song = id;
    if (e.el.paused) { if (e.vol < 0.01 && !SONG_KEEP[id]) e.el.currentTime = 0; e.el.play()?.catch?.(() => { e.blocked = true; }); }
  }
  // fades between songs, follows the Music volume and ducks under voice lines
  _songsTick(dt) {
    const duck = (this.songDuck ?? 1) * (this.mood ? 0.3 : 1);
    for (const k in this.songEls) {
      const e = this.songEls[k];
      e.vol += Math.max(-dt / 1.2, Math.min(dt / 0.8, e.want - e.vol));
      e.el.volume = Math.max(0, Math.min(1, e.vol * this.musicVol * 0.9 * duck));
      if (e.want === 0 && e.vol <= 0.001 && !e.el.paused) e.el.pause();
      if (e.want === 1 && e.blocked && this.ctx?.state === 'running') { e.blocked = false; e.el.play()?.catch?.(() => { e.blocked = true; }); }
    }
  }
  // Music under a scene: the tune in the street drops right back and a few soft chords take over, by mood (MOODS below).
  // film(null) hands the street back. Nothing here is needed for the scene to work: no sound, no problem.
  film(mood) {
    mood = MOODS[mood] ? mood : null; if (this.mood === mood) return; this.mood = mood; const c = this.ctx; if (!c) return; const t = c.currentTime;
    if (!this.filmBus) { this.filmBus = c.createGain(); this.filmBus.gain.value = 0; this.filmBus.connect(this.master); }
    this.music.gain.cancelScheduledValues(t); this.music.gain.setTargetAtTime(this.musicVol * 0.55 * (mood ? 0.2 : 1), t, mood ? 0.25 : 0.7);
    this.filmBus.gain.cancelScheduledValues(t); this.filmBus.gain.setTargetAtTime(mood ? this.musicVol * 0.6 : 0, t, mood ? 0.15 : 0.5); if (mood) { this.filmN = 0; this.filmT = t + 0.12; }
  }
  _filmTick() {
    const M = MOODS[this.mood], c = this.ctx; if (!M) return; const e = 30 / M.bpm; if (this.filmT < c.currentTime - 1) this.filmT = c.currentTime + 0.05; // (the tab slept)
    while (this.filmT < c.currentTime + 0.2) {
      const n = this.filmN++, i = n % 8, ch = M.prog[Math.floor(n / 8) % M.prog.length], t = this.filmT; this.filmT += e;
      if (i === 0) { for (const m of ch) this._pad(t, NOTE(m), e * 8, M); this._pad(t, NOTE(ch[0] - 12), e * 8, { ...M, pad: 'sine', vol: M.vol * 1.7, cut: 400 }); }
      const a = M.arp[n % M.arp.length]; if (a !== '.') { const q = +a, m = ch[q % ch.length] + 12 * (1 + Math.floor(q / ch.length)); this._pluck(t, NOTE(m), M); }
      if (M.hit?.[i] === 'x') this._thump(t, M.hitF || 70);
    }
  }
  _pad(t, f, dur, M) {
    const c = this.ctx, lp = c.createBiquadFilter(), g = c.createGain(), up = Math.min(M.up || 0.5, dur * 0.4); lp.type = 'lowpass'; lp.frequency.setValueAtTime(M.cut * 0.6, t); lp.frequency.linearRampToValueAtTime(M.cut, t + dur * 0.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(M.vol, t + up); g.gain.setValueAtTime(M.vol, t + dur - 0.05); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.5); lp.connect(g); g.connect(this.filmBus);
    for (const d of [-5, 5]) { const o = c.createOscillator(); o.type = M.pad; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(t); o.stop(t + dur + 0.55); }
  }
  _pluck(t, f, M) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = M.pl; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(M.plv, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + (M.ring || 0.9)); o.connect(g); g.connect(this.filmBus); o.start(t); o.stop(t + (M.ring || 0.9) + 0.05); }
  _thump(t, f) { const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + 0.25); g.gain.setValueAtTime(0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.6); o.connect(g); g.connect(this.filmBus); o.start(t); o.stop(t + 0.65); }
  duckSongs(on) { this.songDuck = on ? 0.35 : 1; }
  setIntensity(x) { this.intensity = clamp(x, 0, 1); }
  tick() {
    if (this.ctx && this.mood) this._filmTick();
    if (!this.ctx || !this.track) return;
    const now = performance.now() / 1000, dt = Math.min(0.1, now - (this._lastTick || now)); this._lastTick = now;
    this._songsTick(dt);
    if (this.song) return; // a recorded song is playing: the synth rests
    const c = this.ctx;
    const T = TRACKS[this.track] || TRACKS[SYNTH_FALLBACK[this.track]] || TRACKS.city;
    const spb = 60 / T.bpm / 4; // 16th notes
    const gtrTarget = T.gtrAlways ? 0.5 : this.intensity * 0.55;
    this.bus.gtr.gain.setTargetAtTime(gtrTarget, c.currentTime, 0.3);
    this.bus.lead.gain.setTargetAtTime(0.35 + this.intensity * 0.5, c.currentTime, 0.3);
    while (this.nextT < c.currentTime + 0.15) {
      this._step(T, this.step, this.nextT, spb);
      this.step++;
      const swing = T.swing && this.step % 2 ? spb * T.swing : 0;
      this.nextT += spb + (T.swing ? (this.step % 2 ? swing : -spb * T.swing) : 0);
    }
  }
  _step(T, s, t, spb) {
    const c = this.ctx, bar = Math.floor(s / 16) % T.prog.length, i = s % 16;
    const root = T.key + T.prog[bar];
    const d = T.drums;
    if (d.k[i] === 'x') this._kick(t);
    if (d.s[i] === 'x') this._snare(t, 0.35); else if (d.s[i] === 'o') this._snare(t, 0.08);
    if (d.h[i] === 'x') this.noise(0.04, 8000, 0.06, 'highpass', 0, 1, this.bus.drums, t); else if (d.h[i] === 'o') this.noise(0.18, 7000, 0.06, 'highpass', 0, 1, this.bus.drums, t);
    const b = T.bass[i];
    if (b !== '.') this._bass(t, NOTE(root - 24 + (b === 'x' ? 0 : +b)), spb * (T.bassLen || 1.6));
    if (T.gtr[i] === 'x') this._chord(t, root, spb * 3.6);
    const ln = T.lead[(s % (T.lead.length))];
    if (ln !== null && ln !== undefined && (s >> 4) % 2 === 1) this._lead(t, NOTE(root + 12 + ln), spb * 1.8, T.leadType);
  }
  _kick(t) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    o.connect(g); g.connect(this.bus.drums); o.start(t); o.stop(t + 0.25);
  }
  _snare(t, v) {
    this.noise(0.15, 1800, v, 'bandpass', 0, 0.8, this.bus.drums, t);
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle';
    o.frequency.setValueAtTime(220, t); g.gain.setValueAtTime(v * 0.6, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g); g.connect(this.bus.drums); o.start(t); o.stop(t + 0.1);
  }
  _bass(t, f, dur) {
    const c = this.ctx, o = c.createOscillator(), fl = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; fl.type = 'lowpass'; fl.frequency.setValueAtTime(900, t); fl.frequency.exponentialRampToValueAtTime(200, t + dur); fl.Q.value = 6;
    g.gain.setValueAtTime(0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(fl); fl.connect(g); g.connect(this.bus.bass); o.start(t); o.stop(t + dur + 0.02);
  }
  _chord(t, root, dur) {
    const c = this.ctx;
    for (const iv of [0, 7, 12]) for (const det of [-6, 6]) {
      const o = c.createOscillator(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = NOTE(root - 12 + iv); o.detune.value = det;
      g.gain.setValueAtTime(0.06, t); g.gain.setTargetAtTime(0.0001, t + dur * 0.7, 0.05);
      o.connect(g); g.connect(this.dist); o.start(t); o.stop(t + dur + 0.2);
    }
  }
  _lead(t, f, dur, type = 'square') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f;
    const v = c.createOscillator(), vg = c.createGain(); v.frequency.value = 6; vg.gain.value = 4; v.connect(vg); vg.connect(o.detune);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.bus.lead); o.start(t); v.start(t); o.stop(t + dur + 0.05); v.stop(t + dur + 0.05);
  }
}

// Under the scenes. prog: a chord a bar (MIDI notes, lowest first). arp: which note of it is picked on each eighth
// ('.' rests; numbers past the chord go up an octave). hit: a low drum on those eighths.
const MOODS = {
  warm: { bpm: 84, prog: [[53, 57, 60, 64], [50, 57, 60, 65], [46, 53, 57, 62], [48, 55, 58, 64]], arp: '0.2.1.3.4.2.3.1.', pad: 'triangle', pl: 'triangle', cut: 900, vol: 0.045, plv: 0.07 },
  wonder: { bpm: 76, prog: [[50, 57, 61, 66], [52, 56, 62, 66], [47, 54, 61, 66], [45, 52, 61, 64]], arp: '02345432', pad: 'triangle', pl: 'sine', cut: 1500, vol: 0.04, plv: 0.07, ring: 1.6, up: 0.9 },
  sly: { bpm: 108, prog: [[45, 52, 57, 60], [45, 53, 57, 62], [44, 52, 56, 62], [45, 52, 57, 60]], arp: '0..2.1.30..2..4.', pad: 'triangle', pl: 'triangle', cut: 500, vol: 0.03, plv: 0.09, ring: 0.22, hit: '....x...', hitF: 95 },
  menace: { bpm: 58, prog: [[33, 40, 45], [33, 40, 46], [32, 39, 45], [33, 40, 48]], arp: '.....3..', pad: 'sawtooth', pl: 'sine', cut: 260, vol: 0.09, plv: 0.05, ring: 2, up: 1.2, hit: 'x..x....', hitF: 52 },
  tender: { bpm: 60, prog: [[55, 59, 62, 66], [52, 59, 62, 67], [48, 55, 59, 64], [50, 57, 60, 66]], arp: '0.2.3.2.4.3.2...', pad: 'sine', pl: 'triangle', cut: 800, vol: 0.05, plv: 0.06, ring: 1.8, up: 1.0 },
  furnace: { bpm: 132, prog: [[43, 50, 55, 59], [48, 52, 55, 60], [50, 54, 57, 62], [43, 50, 55, 59]], arp: '0.4.3.4.', pad: 'sawtooth', pl: 'triangle', cut: 900, vol: 0.045, plv: 0.07, ring: 0.5, up: 0.05, hit: 'x.x.x.x.', hitF: 62 }, /* four hundred people humming */
  triumph: { bpm: 126, prog: [[48, 55, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67], [48, 55, 60, 64], [45, 52, 60, 64], [53, 57, 60, 65], [55, 59, 62, 67], [55, 60, 62, 67]], arp: '0.123.45', pad: 'sawtooth', pl: 'square', cut: 1300, vol: 0.035, plv: 0.028, ring: 0.35, up: 0.06, hit: 'x...x.x.', hitF: 75 },
};
// patterns: 16 steps. bass digits are semitone offsets from root.
// recorded songs: which track plays which file (music/<id>.mp3). build.py writes the list of files that exist
// into the single-file build; the unbuilt page reads music/list.json. Tracks without a file use the synth.
const SONGS_BUILT = /*@MUSIC_FILES*/null;
const SONG_FOR = {
  menu: '01-it-bounces-back', city: '02-scrap-city', night: '03-neon-nights', park: '04-the-playground',
  challenge: '05-on-the-clock', crown: '06-who-wears-the-crown', boss: '07-lights-out', gilt: '08-everything-shines',
  gilded: '09-gilded', credits: '10-keep-skating',
};
const SONG_KEEP = { '02-scrap-city': true, '03-neon-nights': true }; // free-roam loops pick up where they left off
const SYNTH_FALLBACK = { crown: 'challenge' };
const TRACKS = {
  night: { // half-lit streets: a slow roller with a lonely lead
    bpm: 92, key: 49, swing: 0.14, prog: [0, 0, 8, 5, 0, 3, 8, 7], bassLen: 2.4,
    drums: { k: 'x.....x.....x...', s: '....x.......x..o', h: 'x.x.xox.x.x.x.x.' },
    bass: 'x.....x..x..7...', gtr: 'x...............', lead: [12, null, null, 10, null, null, 7, null, null, 5, null, 7, null, null, null, null], leadType: 'triangle',
  },
  gilt: { // Mister Gilt: a sly tango on tiptoe
    bpm: 112, key: 45, prog: [0, 0, 7, 0, 5, 0, 7, 0], bassLen: 1.0,
    drums: { k: 'x.....x.x...x...', s: '......o.......oo', h: '....x.......x...' },
    bass: 'x..x..7.x...7...', gtr: '................', lead: [12, 11, 12, null, 8, null, 7, null, 5, 4, 5, null, 3, null, null, null], leadType: 'triangle',
  },
  gilded: { // lift music for a stolen street
    bpm: 104, key: 53, swing: 0.1, prog: [0, 9, 2, 7], bassLen: 1.6,
    drums: { k: 'x.......x.......', s: '...o..o...o..o..', h: 'x.x.x.x.x.x.x.x.' },
    bass: 'x...7...x...7...', gtr: '................', lead: [16, null, 14, null, 12, null, null, 9, 11, null, 12, null, 7, null, null, null], leadType: 'sine',
  },
  boss: { // the furnace hall: iron on iron
    bpm: 148, key: 40, prog: [0, 0, 1, 0, 0, 3, 1, 6], gtrAlways: true, bassLen: 1.2,
    drums: { k: 'x..x..x.x..x..x.', s: '....x.......x.x.', h: 'x...x...x...x...' },
    bass: 'x.xx.xx.x.xx.1..', gtr: 'x..x..x.....x...', lead: [12, null, 13, 12, null, 10, null, 7, null, 6, 7, null, null, null, 3, null], leadType: 'sawtooth',
  },
  works: { // hammers and a work song
    bpm: 116, key: 43, swing: 0.1, prog: [0, 0, 5, 0, 3, 5, 0, 0], bassLen: 1.8,
    drums: { k: 'x...x...x...x...', s: '....x..x....x...', h: '..x...x...x...xo' },
    bass: 'x...x.3.5...3.x.', gtr: 'x.......x.......', lead: [7, null, null, 7, 10, null, 7, null, 5, null, 3, null, 0, null, null, null], leadType: 'square',
  },
  reveal: { // Nana's lullaby
    bpm: 66, key: 55, prog: [0, 9, 5, 7, 0, 4, 5, 0], bassLen: 5,
    drums: { k: '................', s: '................', h: '................' },
    bass: 'x.......7.......', gtr: '................', lead: [12, null, 16, null, 19, null, 16, null, 14, null, 12, null, 7, null, null, null], leadType: 'sine',
  },
  credits: { // the sun's up. Everybody
    bpm: 160, key: 55, prog: [0, 7, 9, 5, 0, 7, 5, 5], gtrAlways: true, bassLen: 1.5,
    drums: { k: 'x...x.x...x.x...', s: '....x.......x..o', h: 'x.x.x.x.x.x.x.xo' },
    bass: 'x.x.x.x.x.x.7.x.', gtr: 'x..x..x..x..x...', lead: [12, null, 12, 14, 16, null, 14, 12, 19, null, 16, null, 14, null, 12, null], leadType: 'square',
  },
  city: { // skate punk with a funky bass
    bpm: 168, key: 52, prog: [0, 0, 5, 3, 0, 0, 7, 5],
    drums: { k: 'x...x.x...x.x...', s: '....x.......x...', h: 'x.x.x.x.x.x.x.x.' },
    bass: 'x.x.x.x.x.x.7.5.', gtr: 'x.....x...x.....', lead: [0, null, 3, null, 5, 7, null, 5, 3, null, 0, null, -2, null, 0, null], leadType: 'square',
  },
  park: { // breakbeat funk for the playground
    bpm: 96, key: 50, swing: 0.12, prog: [0, 0, 5, 7], bassLen: 1.2,
    drums: { k: 'x.....x...x..x..', s: '....x..o.o..x..o', h: 'x.xox.x.x.xox.x.' },
    bass: 'x..x..x.3.x..5.7', gtr: '....x.......x...', lead: [12, null, 10, 7, null, 5, 7, null, 3, null, 5, null, 0, null, null, null], leadType: 'triangle',
  },
  pier: { // surf rock: driving toms, a twangy triangle lead, major chords
    bpm: 152, key: 55, prog: [0, 0, 5, 5, 7, 7, 5, 0],
    drums: { k: 'x.....x.x.......', s: '....x.......x.oo', h: 'x.x.x.x.x.x.x.x.' },
    bass: 'x.x.4.x.7.x.4.x.', gtr: 'x..x..x.....x...', lead: [12, null, 11, 12, 9, null, 7, null, 9, null, 12, null, 14, 12, null, null], leadType: 'triangle',
  },
  desert: { // half-time desert twang: slow kick, open hats, a minor riff
    bpm: 110, key: 45, swing: 0.08, prog: [0, 0, 3, 5, 0, 0, 7, 3], bassLen: 2.2,
    drums: { k: 'x.......x..x....', s: '........x.......', h: 'o...x...o...x.x.' },
    bass: 'x...x.3.x...5.3.', gtr: 'x.......x.......', lead: [7, null, null, 5, 3, null, 0, null, 3, null, 5, null, 7, null, 10, null], leadType: 'sawtooth',
  },
  yard: { // freight shuffle: a train-beat snare on every eighth, a walking bass, a bluesy sawtooth lead
    bpm: 132, key: 47, swing: 0.16, prog: [0, 0, 5, 0, 7, 5, 0, 7], bassLen: 1.1,
    drums: { k: 'x.......x.x.....', s: '..x.x.x.x.x.x.xx', h: 'x.x.x.x.x.x.x.x.' },
    bass: 'x.4.7.9.x.9.7.4.', gtr: 'x.....x.....x...', lead: [3, null, 5, null, 7, null, 10, 7, null, null, 5, 3, null, 0, null, null], leadType: 'sawtooth',
  },
  menu: {
    bpm: 84, key: 48, prog: [0, 8, 5, 7], swing: 0.1, bassLen: 2.5,
    drums: { k: 'x.......x.x.....', s: '....x.......x...', h: 'x.x.x.x.x.x.x.xo' },
    bass: 'x.......x...5...', gtr: '................', lead: [7, null, null, 5, null, null, 3, null, 2, null, null, 0, null, null, null, null], leadType: 'triangle',
  },
  challenge: {
    bpm: 180, key: 53, prog: [0, 3, 5, 3], gtrAlways: true,
    drums: { k: 'x.x.x.x.x.x.x.x.', s: '....x..x....x.x.', h: 'xxxxxxxxxxxxxxxx' },
    bass: 'xxxxxxxx5555x3xx', gtr: 'x.x.x.x.x.x.x.x.', lead: [0, 3, 5, 7, 10, 7, 5, 3, 0, 3, 5, 7, 12, 10, 7, 5], leadType: 'sawtooth',
  },
};
