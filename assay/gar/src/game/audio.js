// Sound and music, made in the browser: oscillators and filtered noise, no recordings.
// The music is built on the old game's "shift song" (D F A G | F E D), the tune Tier Six hums on the line,
// and follows the old game's own notes for the places it scored: the valley's battles are "war drums,
// horns, and the shift song as a march"; the Ford is "low, modal, hand drums, the shift song in the
// cellos". The other pieces (the Spire, Cinderwell, the Pairing, the camp, the fire) are ours, in the same
// key and from the same tune. Every arrangement here is ours.
import { REC, AMB } from './sfxlist.js';
const mtof = (n) => 440 * Math.pow(2, (n - 69) / 12);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

// the shift song, by sixteenth: D F A G | F E D (canon motif)
const MOTIF = [[0, 62], [4, 65], [8, 69], [12, 67], [16, 65], [20, 64], [24, 62]];
const motifAt = (s, off = 0) => { for (const [k, n] of MOTIF) if (k === s) return n + off; return null; };

// the mix, set by measuring (sound/mix-check.mjs): each group's level, what is left of it under a voice, the voices' own level
const LEVEL = { mus: 0.85, sfx: 1, ambG: 0.6 }, UNDER = { mus: 0.42, sfx: 0.62, ambG: 0.3 }, VOX = 0.75;
// a track that came out louder than the fight's, turned down to sit under it
const TRIM = { spire: 0.66, hum: 0.66, memory: 0.78 };
const ROOM = { hum: 0.2, furnace: 0.3, room: 0.16, square: 0.24, forge: 0.18, river: 0.03, wind: 0.03, fire: 0.03 };
export const Audio = {
  ctx: null, on: store.get('gar.sound') !== '0', vol: +(store.get('gar.vol') || 0.8),
  duckEnd: 0, still: 1, track: null, tname: null, step: 0, next: 0, amb: null, ambName: null,
  graph(c) {
    // two paths, so a loud hit never pushes a voice down: the world (music, effects, the place) through one compressor, the
    // voices through a gentler one of their own; they meet at the volume, and a limiter keeps the sum clean
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(c.destination);
    this.out = c.createGain(); this.out.gain.value = 0; this.out.connect(lim);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -22; comp.knee.value = 10; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22; comp.connect(this.out);
    this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(comp);
    const hp = c.createBiquadFilter(), vc = c.createDynamicsCompressor(); hp.type = 'highpass'; hp.frequency.value = 90; hp.Q.value = 0.6;
    vc.threshold.value = -20; vc.knee.value = 12; vc.ratio.value = 3; vc.attack.value = 0.006; vc.release.value = 0.16;
    const vo = c.createGain(); vo.gain.value = VOX; this.vox = c.createGain(); this.vox.connect(hp); hp.connect(vc); vc.connect(vo); vo.connect(this.out);
    // the room a voice is said in: a second of dark echo made here, sent to by how hard the place is (ROOM)
    const n = Math.round(c.sampleRate * 1.3), ir = c.createBuffer(1, n, c.sampleRate), e = ir.getChannelData(0); let y = 0;
    for (let i = 0; i < n; i++) { const u = i / n; y += ((Math.random() * 2 - 1) - y) * (0.5 - 0.38 * u); e[i] = i < c.sampleRate * 0.012 ? 0 : y * Math.exp(-6 * u); }
    const cv = c.createConvolver(), rl = c.createGain(); cv.buffer = ir; rl.gain.value = 1; this.echo = c.createGain(); this.echo.connect(cv); cv.connect(rl); rl.connect(this.out);
    this.mus = c.createGain(); this.sfx = c.createGain(); this.ambG = c.createGain();
    this.mus.gain.value = this.lv('mus'); this.sfx.gain.value = LEVEL.sfx; this.ambG.gain.value = LEVEL.ambG;
    for (const g of [this.mus, this.sfx, this.ambG]) g.connect(this.master);
    // a little room on the music: two short feedback delays, dark
    const d1 = c.createDelay(), fb = c.createGain(), lp = c.createBiquadFilter(), wet = c.createGain();
    d1.delayTime.value = 0.23; fb.gain.value = 0.32; lp.type = 'lowpass'; lp.frequency.value = 1800; wet.gain.value = 0.28;
    this.mus.connect(d1); d1.connect(lp); lp.connect(fb); fb.connect(d1); lp.connect(wet); wet.connect(this.master);
    const nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.nb = nb; this.apply();
  },
  // the first press, click or tap starts the sound (browsers will not before one)
  unlock() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !document.hidden) this.ctx.resume().catch(() => {}); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = this.ctx = new C(); this.graph(c); this.next = c.currentTime + 0.1;
      if (c.state !== 'running') c.resume().catch(() => {});
      const o = c.createOscillator(), z = c.createGain(); z.gain.value = 0.0001; o.connect(z); z.connect(c.destination); o.start(); o.stop(c.currentTime + 0.03);
      if (this.ambName) { const a = this.ambName; this.ambName = null; this.ambient(a, this.dark); } this.preload();
    } catch { this.ctx = null; }
  },
  get running() { return !!this.ctx && this.ctx.state === 'running'; },
  apply() { if (this.out) this.out.gain.setTargetAtTime(this.on ? this.vol * 1.375 : 0, this.ctx.currentTime, 0.05); },
  // someone is speaking for d seconds: the music steps back, the place and the blows a little less. It holds a moment after
  // the last word, so it does not swell up and down between two lines; d = 0 gives it all back
  duck(d) {
    if (!this.ctx || !this.mus) return; const t = this.ctx.currentTime;
    if (!d && !(t < this.duckEnd)) return; this.duckEnd = d ? t + d + 0.6 : 0;
    for (const k in LEVEL) { const g = this[k].gain, l = this.lv(k); g.cancelScheduledValues(t); if (d) g.setTargetAtTime(l * UNDER[k], t, 0.09); g.setTargetAtTime(l, d ? t + d + 0.6 : t + 0.25, 0.5); }
  },
  // where a group sits now: its level, its track's trim, and how still the scene has gone
  lv(k) { return LEVEL[k] * (k === 'mus' ? (TRIM[this.tname] ?? 1) * this.still : k === 'ambG' ? this.still : 1); },
  // a scene goes still (the humming stops): the score and the place drop to a share k of themselves until told otherwise
  quiet(k = 1, over = 0.5) {
    if (this.still === k) return; this.still = k; if (!this.ctx || !this.mus) return; const t = this.ctx.currentTime, on = t < this.duckEnd, end = this.duckEnd;
    for (const n of ['mus', 'ambG']) { const g = this[n].gain; g.cancelScheduledValues(t); g.setTargetAtTime(this.lv(n) * (on ? UNDER[n] : 1), t, over); if (on) g.setTargetAtTime(this.lv(n), Math.max(end, t + over * 3), 0.5); }
  },
  // how much of the place a spoken line picks up
  roomFor() { return ROOM[this.ambName] ?? 0.04; },
  toggle(v = !this.on) { this.on = v; store.set('gar.sound', v ? '1' : '0'); this.apply(); return v; },
  // ------------------------------------------------------------ voices
  tone(n, t, dur, type = 'triangle', vol = 0.1, dest = this.sfx, slideTo = 0) {
    if (!(vol > 0.0005) || !this.ctx) return; const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(slideTo || n > 127 ? n : mtof(n), t); if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  },
  // a note that swells instead of being struck: pads, horns, bowed strings
  pad(n, t, dur, type = 'sawtooth', vol = 0.05, dest = this.mus, att = 0.3, cut = 1400) {
    if (!(vol > 0.0005) || !this.ctx) return; const c = this.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(n > 127 ? n : mtof(n), t); o.detune.value = (Math.random() - 0.5) * 8;
    f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = 0.7;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setValueAtTime(vol, t + Math.max(att, dur - 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.25);
    o.connect(f); f.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.3);
  },
  noise(t, dur, vol, freq = 1500, q = 1, type = 'bandpass', dest = this.sfx) {
    if (!(vol > 0.0005) || !this.ctx) return; const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  },
  sweep(t, dur, vol, f0, f1, q = 1.5, dest = this.sfx) {
    if (!(vol > 0.0005) || !this.ctx) return; const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  },
  // struck metal: partials that do not line up, ringing off
  ring(t, vol, len = 0.35, base = 1900, dest = this.sfx) { for (const [m, v] of [[1, 1], [1.47, 0.7], [2.09, 0.55], [2.56, 0.4], [3.4, 0.25]]) this.tone(base * m * (1 + (Math.random() - 0.5) * 0.02), t, len / Math.sqrt(m), 'sine', vol * v, dest); },
  // a bell, for the Spire's hours and the shift's
  bell(n, t, vol = 0.06, len = 2.4, dest = this.mus) { this.tone(n, t, len, 'sine', vol, dest); this.tone(mtof(n) * 2.76, t, len * 0.5, 'sine', vol * 0.35, dest); this.tone(mtof(n) * 5.4, t, len * 0.25, 'sine', vol * 0.15, dest); },
  drum(t, vol, f0 = 120, f1 = 40, dur = 0.3, dest = this.mus) { this.tone(f0, t, dur, 'sine', vol, dest, f1); this.noise(t, 0.04, vol * 0.4, 900, 0.8, 'lowpass', dest); },
  // ------------------------------------------------------------ effects
  play(name, k = 1) {
    if (!this.running) return; const t = this.ctx.currentTime + 0.004, v = Math.max(0.05, Math.min(1.2, k));
    // a recording where there is one (the score's stings and the menus stay as they are)
    if (name === 'thunder') { if (this.rec(k > 0.5 ? 'thunder' : 'thunderFar', 0.5 + Math.min(1, k) * 0.6, t)) return; }
    else if (!NOREC.has(name) && this.rec(name === 'thud' ? 'hit' : name, v, t)) return;
    switch (name) {
      case 'swing': this.sweep(t, 0.15, 0.55 * v, 800 + Math.random() * 300, 3400, 1.3); break;
      case 'swingBig': this.sweep(t, 0.22, 0.7 * v, 450, 2600, 1); this.sweep(t + 0.02, 0.17, 0.35 * v, 1700, 5000, 2); break;
      case 'kick': this.sweep(t, 0.12, 0.4 * v, 300, 1200, 1); break;
      case 'cut': this.noise(t, 0.09, 0.7 * v, 1700, 1.2); this.noise(t, 0.13, 0.55 * v, 300, 1, 'lowpass'); this.ring(t, 0.04 * v, 0.18, 2400 + Math.random() * 600); this.tone(110, t, 0.1, 'triangle', 0.25 * v, this.sfx, 60); break;
      case 'hit': case 'thud': this.noise(t, 0.14, 0.7 * v, 380, 1, 'lowpass'); this.tone(70, t, 0.16, 'sine', 0.45 * v, this.sfx, 38); break;
      // a fist, bare: the flat of it, the bone under it; and a forearm knocked aside
      case 'punch': this.noise(t, 0.05, 0.6 * v, 1500, 0.9); this.noise(t, 0.1, 0.6 * v, 420, 0.9, 'lowpass'); this.tone(120, t, 0.09, 'sine', 0.4 * v, this.sfx, 55); break;
      case 'punchBig': this.noise(t, 0.06, 0.8 * v, 1300, 0.8); this.noise(t, 0.2, 0.8 * v, 300, 0.9, 'lowpass'); this.tone(105, t, 0.2, 'sine', 0.6 * v, this.sfx, 36); break;
      case 'slap': this.noise(t, 0.045, 0.45 * v, 2100, 0.9); this.noise(t, 0.07, 0.3 * v, 600, 0.9, 'lowpass'); break;
      case 'heavy': this.noise(t, 0.18, 0.5 * v, 1100, 1); this.noise(t, 0.32, 0.5 * v, 170, 1, 'lowpass'); this.tone(90, t, 0.34, 'sine', 0.45 * v, this.sfx, 32); this.ring(t, 0.035 * v, 0.45, 1500); break;
      case 'block': this.ring(t, 0.05 * v, 0.35, 1500 + Math.random() * 300); this.noise(t, 0.05, 0.3 * v, 2600, 1); break;
      case 'parry': this.ring(t, 0.09 * v, 0.8, 1450); this.ring(t + 0.03, 0.05 * v, 0.6, 2250); this.noise(t, 0.1, 0.4 * v, 3000, 1); this.tone(70, t, 0.25, 'sine', 0.3 * v, this.sfx, 40); break;
      case 'break': this.ring(t, 0.07 * v, 0.5, 900); this.noise(t, 0.2, 0.5 * v, 500, 0.8, 'lowpass'); this.tone(55, t, 0.3, 'sine', 0.4 * v, this.sfx, 30); break;
      case 'down': this.noise(t, 0.2, 0.55 * v, 220, 1, 'lowpass'); this.tone(60, t, 0.16, 'sine', 0.3 * v, this.sfx, 34); this.noise(t + 0.12, 0.12, 0.25 * v, 600, 1, 'lowpass'); break;
      case 'dash': this.sweep(t, 0.16, 0.55 * v, 400, 2400, 2.5); break;
      case 'jump': this.noise(t, 0.08, 0.2 * v, 900, 1, 'lowpass'); break;
      // the memories' own, made here: a boot on stone and on grating, boots dragged over it, the furnace doors, a fan bank
      // coming up, a hammer on the anvil, hot steel into water, a knife hung on its hook, a relay cut
      case 'step': this.noise(t, 0.07, 0.34 * v, 240 + Math.random() * 90, 0.8, 'lowpass'); this.noise(t + 0.012, 0.03, 0.05 * v, 1900, 1.2); break;
      case 'turf': this.noise(t, 0.06, 0.2 * v, 380 + Math.random() * 120, 0.8, 'lowpass'); this.noise(t + 0.01, 0.07, 0.035 * v, 3200, 0.8); break;
      case 'wade': this.sweep(t, 0.2, 0.2 * v, 520, 1500, 1); this.noise(t + 0.06, 0.16, 0.07 * v, 2600, 0.8); break;
      case 'laid': this.ring(t, 0.03 * v, 0.35, 1650); this.noise(t, 0.08, 0.3 * v, 340, 0.8, 'lowpass'); this.ring(t + 0.13, 0.012 * v, 0.25, 1700); break;
      case 'grate': this.noise(t, 0.06, 0.26 * v, 300, 0.8, 'lowpass'); this.ring(t, 0.011 * v, 0.12, 620 + Math.random() * 160); this.noise(t + 0.02, 0.04, 0.05 * v, 2600, 2); break;
      case 'scrape': for (const [d, l] of [[0, 0.34], [0.55, 0.28], [1.05, 0.42]]) { this.sweep(t + d, l, 0.16 * v, 900, 1700, 2.2); this.sweep(t + d, l, 0.1 * v, 2600, 3600, 3); } break;
      case 'doors': this.ring(t, 0.07 * v, 0.7, 210); this.sweep(t + 0.05, 1.5, 0.45 * v, 190, 420, 2.5); this.noise(t + 0.3, 3.4, 0.85 * v, 260, 0.6, 'lowpass'); this.sweep(t + 0.25, 2.2, 0.2 * v, 500, 1500, 0.6); break;
      case 'shut': this.noise(t, 0.5, 0.8 * v, 180, 0.8, 'lowpass'); this.tone(64, t, 0.7, 'sine', 0.55 * v, this.sfx, 30); this.ring(t, 0.06 * v, 1.6, 190); this.ring(t + 0.16, 0.03 * v, 0.9, 340); break;
      case 'fans': this.sweep(t, 6, 0.2 * v, 130, 620, 1.6); for (const n of [90, 135]) this.tone(n, t, 6, 'triangle', 0.05 * v, this.sfx, n * 2.1); break;
      case 'hammer': this.ring(t, 0.085 * v, 0.8, 1180 + Math.random() * 60); this.ring(t + 0.19, 0.022 * v, 0.4, 1240); this.noise(t, 0.05, 0.4 * v, 900, 0.8); this.tone(95, t, 0.12, 'sine', 0.3 * v, this.sfx, 50); break;
      case 'quench': this.noise(t, 2.4, 0.34 * v, 5200, 0.5, 'highpass'); this.noise(t, 1.1, 0.3 * v, 700, 0.6, 'lowpass'); break;
      case 'hang': this.ring(t, 0.03 * v, 0.5, 2300); this.ring(t + 0.22, 0.012 * v, 0.4, 2350); this.ring(t + 0.5, 0.006 * v, 0.3, 2330); break;
      case 'relay': this.noise(t, 0.05, 0.4 * v, 1800, 1.2); this.tone(120, t + 0.03, 0.9, 'sawtooth', 0.05 * v, this.sfx, 34); break;
      case 'land': this.noise(t, 0.1, 0.3 * v, 300, 1, 'lowpass'); break;
      case 'hook': this.sweep(t, 0.25, 0.35 * v, 2500, 600, 3); this.ring(t + 0.2, 0.02 * v, 0.2, 3000); break;
      case 'hooked': this.ring(t, 0.05 * v, 0.3, 2100); this.noise(t, 0.1, 0.35 * v, 700, 1, 'lowpass'); break;
      case 'ram': this.noise(t, 0.35, 0.5 * v, 2600, 0.7, 'highpass'); this.tone(48, t, 0.3, 'sine', 0.5 * v, this.sfx, 30); this.ring(t, 0.04 * v, 0.3, 700); break;
      case 'hurt': this.tone(45, t, 0.25, 'square', 0.06 * v, this.sfx, 40); this.noise(t, 0.18, 0.3 * v, 500, 1, 'lowpass'); break;
      case 'heart': this.tone(41, t, 0.12, 'sine', 0.5 * v, this.sfx, 30); this.tone(41, t + 0.22, 0.14, 'sine', 0.38 * v, this.sfx, 28); break;
      case 'fury': this.pad(38, t, 1.2, 'sawtooth', 0.08 * v, this.sfx, 0.45, 900); this.pad(45, t, 1.2, 'sawtooth', 0.05 * v, this.sfx, 0.45, 900); this.sweep(t, 1.0, 0.25 * v, 200, 3000, 1); this.tone(50, t + 0.9, 0.5, 'sine', 0.4 * v, this.sfx, 30); break;
      case 'count': { const n = k | 0; this.tone(38 + n, t, 0.22, 'sine', 0.32, this.sfx, 40); this.noise(t, 0.07, 0.3, 1400 + n * 180, 1.2); this.ring(t, 0.02, 0.15, 2000 + n * 150); break; }
      case 'win': [[62, 0], [65, 0.16], [69, 0.32], [74, 0.5]].forEach(([n, d], i) => { this.pad(n, t + d, i > 2 ? 1.6 : 0.4, 'sawtooth', 0.045, this.sfx, 0.03, 2200); this.tone(n + 12, t + d, i > 2 ? 1.3 : 0.3, 'triangle', 0.05); }); break;
      case 'lose': [62, 61, 58].forEach((n, i) => this.pad(n - 12, t + i * 0.5, 1.2, 'sawtooth', 0.05, this.sfx, 0.2, 700)); break;
      // menus and pages
      case 'move': this.tone(81, t, 0.035, 'triangle', 0.035); break;
      case 'ok': this.tone(74, t, 0.07, 'triangle', 0.06); this.tone(81, t + 0.06, 0.12, 'triangle', 0.05); break;
      case 'back': this.tone(74, t, 0.06, 'triangle', 0.05); this.tone(69, t + 0.05, 0.1, 'triangle', 0.04); break;
      case 'page': this.noise(t, 0.16, 0.18, 2600, 0.7); this.noise(t + 0.05, 0.1, 0.08, 5000, 1); break;
      case 'line': this.noise(t, 0.03, 0.05, 3000, 1); break;
      case 'remember': this.bell(74, t, 0.06, 2.6, this.sfx); this.bell(81, t + 0.35, 0.04, 2.2, this.sfx); break;
      // day three
      case 'flint': this.ring(t, 0.05, 0.12, 3400 + Math.random() * 800); this.noise(t, 0.05, 0.4, 5000, 2); break;
      case 'breath': this.noise(t, 0.6, 0.12, 500, 0.6, 'lowpass'); this.sweep(t, 0.5, 0.06, 700, 1400, 1); break;
      case 'catch': this.noise(t, 1.2, 0.35, 380, 0.6, 'lowpass'); this.sweep(t, 0.9, 0.2, 300, 2200, 0.8); this.tone(43, t + 0.1, 1.2, 'sine', 0.2, this.sfx, 36); break;
      case 'wheel': this.ring(t, 0.02, 0.15, 520 + Math.random() * 60); this.noise(t, 0.08, 0.12, 900, 4); break;
      case 'water': [57, 64, 69, 76].forEach((n, i) => this.tone(n, t + i * 0.11, 0.9, 'sine', 0.05)); this.noise(t, 1.2, 0.18, 900, 0.6, 'lowpass'); break;
      case 'ring': for (let i = 0; i < (k | 0); i++) this.bell(69, t + i * 0.7, 0.1, 2.2, this.sfx); break;
      case 'pulse': this.tone(52, t, 0.16, 'sine', 0.4, this.sfx, 38); this.noise(t, 0.05, 0.08, 300, 1, 'lowpass'); break;
      case 'hitch': this.noise(t, 0.12, 0.1, 1800, 2, 'bandpass'); this.tone(46, t + 0.08, 0.1, 'sine', 0.12, this.sfx, 40); break;
      case 'bell': for (let i = 0; i < 3; i++) this.bell(74, t + i * 0.6, 0.08, 1.6, this.sfx); break;
      // weather and the days between (ours)
      case 'thunder': {   /* k: 1 overhead, 0 far off. A crack when it is close, then the roll */
        const near = Math.max(0, Math.min(1, k)), len = 2.2 + (1 - near) * 2.2;
        if (near > 0.5) { this.noise(t, 0.12, 0.9 * near, 4200, 0.6, 'highpass'); this.noise(t, 0.35, 0.7 * near, 900, 0.7); this.tone(48, t, 0.5, 'sine', 0.6 * near, this.sfx, 26); }
        for (let i = 0; i < 6; i++) { const d = (near > 0.5 ? 0.08 : 0) + i * len * 0.13 + Math.random() * 0.2; this.noise(t + d, len * (0.5 + Math.random() * 0.4), (0.55 - i * 0.06) * (0.45 + near * 0.6), 120 + Math.random() * 110 + near * 140, 0.5, 'lowpass'); }
        this.tone(36, t + 0.05, len * 0.8, 'sine', 0.32 * (0.5 + near * 0.5), this.sfx, 28);
        break; }
      case 'stamp': this.noise(t, 0.09, 0.6, 260, 0.8, 'lowpass'); this.tone(62, t, 0.16, 'sine', 0.5, this.sfx, 36); this.noise(t + 0.01, 0.05, 0.22, 2400, 1.5); break;
      case 'horn': { const n = 38 + (k | 0); this.pad(n, t, 2.4, 'sawtooth', 0.07, this.sfx, 0.25, 700); this.pad(n + 7, t + 0.05, 2.2, 'sawtooth', 0.035, this.sfx, 0.3, 600); this.pad(n - 12, t, 2.6, 'triangle', 0.08, this.sfx, 0.3, 400); this.noise(t, 2.2, 0.05, 500, 0.8, 'lowpass'); break; }
      case 'dawn': [50, 57, 62, 66].forEach((n, i) => this.pad(n, t + i * 0.22, 2.4 - i * 0.2, 'sawtooth', 0.03, this.sfx, 0.5, 1300)); this.bell(74, t + 0.9, 0.04, 2.6, this.sfx); break;
      case 'tally': this.tone(86 + (k | 0), t, 0.05, 'triangle', 0.035); this.noise(t, 0.03, 0.06, 3200, 1.5); break;
    }
  },
  // ------------------------------------------------------------ recordings
  // fetched once and kept decoded; the first call for a sound not loaded yet plays the synth and starts the fetch
  bufs: new Map(), asked: new Map(),
  fetchRec(path) {
    if (this.asked.has(path) || !this.ctx) return this.asked.get(path); const c = this.ctx;
    const p = fetch(path).then((r) => (r.ok ? r.arrayBuffer() : null)).then((a) => (a ? new Promise((ok) => c.decodeAudioData(a, ok, () => ok(null))) : null))
      .then((b) => { if (b) this.bufs.set(path, b); return b; }).catch(() => null);
    this.asked.set(path, p); return p;
  },
  // the fight's sounds, fetched as soon as the sound is on so the first swing is not the synth
  preload() { for (const n of Object.keys(REC)) for (let i = 0; i < REC[n][0]; i++) this.fetchRec(`sound/fx/${n}-${i}.mp3`); },
  rec(name, v, t, dest = this.sfx, pan = 0) {
    const r = REC[name]; if (!r || !this.ctx) return false;
    const path = `sound/fx/${name}-${(Math.random() * r[0]) | 0}.mp3`, b = this.bufs.get(path);
    if (!b) { this.fetchRec(path); return false; }
    const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b;
    s.playbackRate.value = 1 + (Math.random() - 0.5) * (r[2] ?? 0.08); g.gain.value = r[1] * v;
    s.connect(g); let o = g; if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); o = p; } o.connect(dest); s.start(t);
    return true;
  },
  // ------------------------------------------------------------ life: what lives in a place, heard now and then
  // made in code for now (a cricket, a bird, a drip); a recording of the same name replaces it when there is one
  spot(kind, t, vol, pan) {
    if (this.rec(kind, vol * 2.2, t, this.ambG, pan)) return;
    const c = this.ctx, out = c.createGain(); out.gain.value = vol;
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; out.connect(p); p.connect(this.ambG); } else out.connect(this.ambG);
    const r = Math.random;
    switch (kind) {
      case 'cricket': { const f = 4300 + r() * 900, n = 3 + (r() * 3 | 0); for (let i = 0; i < n; i++) this.tone(f, t + i * 0.045, 0.022, 'sine', 0.06, out); break; }
      case 'bird': { let u = t; const base = 2400 + r() * 1800, n = 2 + (r() * 4 | 0);
        for (let i = 0; i < n; i++) { const a = base * (0.9 + r() * 0.3), b = a * (1.2 + r() * 0.5), d = 0.05 + r() * 0.07; this.tone(a, u, d, 'sine', 0.045, out, b); u += d + 0.03 + r() * 0.06; } break; }
      case 'warble': { for (let i = 0; i < 7; i++) { const a = 2800 + Math.sin(i * 1.7) * 500; this.tone(a, t + i * 0.07, 0.06, 'sine', 0.035, out, a * 1.15); } break; }
      case 'frog': { const f = 120 + r() * 60, n = 2 + (r() * 3 | 0); for (let i = 0; i < n; i++) { this.noise(t + i * 0.16, 0.09, 0.12, f * 4.5, 6, 'bandpass', out); this.tone(f, t + i * 0.16, 0.1, 'square', 0.03, out, f * 0.85); } break; }
      case 'owl': { for (const [d, f, l] of [[0, 390, 0.32], [0.5, 370, 0.22], [0.78, 370, 0.5]]) this.pad(f, t + d, l, 'sine', 0.05, out, 0.06, 900); break; }
      case 'fly': { const o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain(), f = c.createBiquadFilter(), d = 1.2 + r() * 1.4;
        o.type = 'sawtooth'; o.frequency.value = 190 + r() * 60; lfo.frequency.value = 9 + r() * 5; lg.gain.value = 25; lfo.connect(lg); lg.connect(o.frequency);
        f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.2; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.035, t + d * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(f); f.connect(g); g.connect(out); o.start(t); lfo.start(t); o.stop(t + d + 0.05); lfo.stop(t + d + 0.05); break; }
      case 'drip': { const f = 1400 + r() * 900; this.tone(f, t, 0.05, 'sine', 0.09, out, f * 0.55); this.tone(f, t + 0.13, 0.05, 'sine', 0.025, out, f * 0.55); break; }
      case 'tick': this.ring(t, 0.012, 0.12, 2600 + r() * 900, out); break;
      case 'clank': this.ring(t, 0.025, 0.5, 300 + r() * 200, out); this.noise(t, 0.08, 0.12, 600, 1, 'lowpass', out); break;
      case 'steam': this.sweep(t, 1.1 + r() * 0.8, 0.07, 5000, 3000, 0.6, out); break;
      case 'twig': this.noise(t, 0.03, 0.25, 2200, 2, 'bandpass', out); this.noise(t + 0.05, 0.02, 0.12, 3200, 2, 'bandpass', out); break;
    }
    setTimeout(() => { try { out.disconnect(); } catch {} }, 4000);
  },
  // ------------------------------------------------------------ the bed under a place
  ambient(name, dark = false) {
    this.dark = dark;
    const life = name && (LIFE[name + (dark ? ':night' : '')] || LIFE[name]) || null;
    this.life = life; if (life && !this.lifeAt) this.lifeAt = 0;
    this.layer(life?.bed ? 'bed-' + life.bed : null);
    this.ambientBed(name);
  },
  // a second bed for what lives there (birdsong by day, crickets at night): recordings only
  layer(name) {
    if (this.layName === name) return; this.layName = name; if (!this.ctx) return;
    const c = this.ctx, old = this.lay; if (old) { old.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.6); setTimeout(() => { try { old.s.stop(); } catch {} }, 3000); }
    this.lay = null; if (!name || !AMB[name]) return;
    this.fetchRec(`sound/amb/${name}.mp3`).then((b) => {
      if (!b || this.layName !== name) return;
      const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; seam(s); g.gain.value = 0.0001; g.gain.setTargetAtTime(AMB[name], c.currentTime, 1.2);
      s.connect(g); g.connect(this.ambG); s.start(0, Math.random() * b.duration); this.lay = { s, g };
    });
  },
  ambientBed(name) {
    if (this.ambName === name) return; this.ambName = name;
    if (!this.ctx) return;
    const c = this.ctx, old = this.amb; if (old) { old.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.4); setTimeout(() => { try { old.s.stop(); } catch {} }, 2500); }
    this.amb = null; if (!name) return;
    const P = { river: [700, 0.5, 'lowpass', 0.05], hum: [90, 1.2, 'lowpass', 0.07], furnace: [140, 0.9, 'lowpass', 0.12], fire: [1800, 0.5, 'bandpass', 0.03], room: [260, 0.7, 'lowpass', 0.03], wind: [420, 0.4, 'bandpass', 0.04], square: [200, 0.6, 'lowpass', 0.05], forge: [1800, 0.5, 'bandpass', 0.03] }[name];
    if (!P) return;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.nb; s.loop = true; f.type = P[2]; f.frequency.value = P[0]; f.Q.value = P[1];
    g.gain.value = 0.0001; g.gain.setTargetAtTime(P[3], c.currentTime, 0.8);
    s.connect(f); f.connect(g); g.connect(this.ambG); s.start();
    const me = this.amb = { s, g, name };
    // the recording of the place, when there is one: the hiss gives way to it as soon as it is loaded
    const an = 'amb-' + (name === 'forge' ? 'fire' : name); if (AMB[an]) this.fetchRec(`sound/amb/${an}.mp3`).then((b) => {
      if (!b || this.amb !== me) return; const r = c.createBufferSource(), rg = c.createGain(); r.buffer = b; seam(r);
      rg.gain.value = 0.0001; rg.gain.setTargetAtTime(AMB[an], c.currentTime, 1.0); r.connect(rg); rg.connect(this.ambG); r.start(0, Math.random() * b.duration);
      g.gain.setTargetAtTime(0.0001, c.currentTime, 0.8); setTimeout(() => { try { s.stop(); } catch {} }, 4000);
      this.amb = { s: r, g: rg, name };
    });
  },
  // ------------------------------------------------------------ music
  music(name) { if (this.tname === name) return; this.tname = name; this.track = TRACKS[name] || null; this.step = 0; if (this.ctx) { const t = this.ctx.currentTime; this.next = t + 0.4; if (!(t < this.duckEnd)) this.mus.gain.setTargetAtTime(this.lv('mus'), t, 0.3); } },
  tick() {
    if (this.running && this.life) {   /* now and then, something alive: somewhere left or right, near or far */
      const now = this.ctx.currentTime, L = this.life;
      if (this.lifeAt < now - 30) this.lifeAt = now + 1 + Math.random() * 2;
      if (now >= this.lifeAt) {
        const [kind, w] = L.spots[(Math.random() * L.spots.length) | 0], n = kind === 'cricket' ? 1 + (Math.random() * 3 | 0) : 1;
        for (let i = 0; i < n; i++) this.spot(kind, now + 0.02 + i * (0.3 + Math.random() * 0.6), w * (0.4 + Math.random() * 0.6), (Math.random() * 2 - 1) * 0.85);
        this.lifeAt = now + L.every[0] + Math.random() * (L.every[1] - L.every[0]);
      }
    }
    if (!this.running || !this.track) return;
    // the fire crackles by itself, off the beat
    if (this.ambName === 'fire' && Math.random() < 0.06) this.noise(this.ctx.currentTime + 0.01, 0.03 + Math.random() * 0.04, 0.08 + Math.random() * 0.12, 2500 + Math.random() * 3000, 2, 'bandpass', this.ambG);
    const tr = this.track, sp = 60 / tr.bpm / 4, now = this.ctx.currentTime;
    if (this.next < now) this.next = now + 0.05;
    while (this.next < now + 0.3) { tr.fn(this.step % tr.len, this.next, sp, this, Math.floor(this.step / tr.len)); this.step++; this.next += sp; }
  },
};

// what lives in each place: [sound, loudness] picked at random every 'every' seconds, and a recorded bed if there is one
const LIFE = {
  river: { bed: 'birds', every: [1.2, 4], spots: [['bird', 1], ['bird', 1], ['warble', 0.8], ['fly', 0.9], ['frog', 0.6]] },
  'river:night': { bed: 'crickets', every: [0.4, 1.6], spots: [['cricket', 1], ['cricket', 1], ['cricket', 0.8], ['frog', 0.9], ['owl', 0.5]] },
  fire: { bed: 'crickets', every: [0.5, 1.8], spots: [['cricket', 1], ['cricket', 1], ['twig', 0.7], ['owl', 0.6], ['frog', 0.4]] },
  wind: { bed: 'grass', every: [3, 8], spots: [['cricket', 0.5], ['bird', 0.4], ['twig', 0.4]] },
  hum: { every: [2.5, 7], spots: [['drip', 0.9], ['tick', 1], ['tick', 1], ['clank', 0.5]] },
  furnace: { every: [1.5, 5], spots: [['steam', 1], ['clank', 0.9], ['drip', 0.8], ['tick', 0.8]] },
  square: { every: [3, 8], spots: [['drip', 0.7], ['clank', 0.6], ['steam', 0.4], ['tick', 0.5]] },
  forge: { every: [3, 8], spots: [['tick', 0.8], ['clank', 0.4], ['drip', 0.4]] },
  room: { every: [5, 11], spots: [['drip', 0.6], ['tick', 0.6]] },
};
// sounds that are the score's, or counted, and keep their synth voice
// a recorded loop is 19.4 s with the join carried 0.2 s past each end (sound/make_sfx.py), so the file's padding is never heard
const seam = (s) => { s.loop = true; s.loopStart = 0.2; s.loopEnd = 19.6; };
const NOREC = new Set(['count', 'win', 'lose', 'move', 'ok', 'back', 'remember', 'ring', 'horn', 'dawn', 'fury']);

// the home key: D minor; the shift song's own chords
const HOME = [[50, 53, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]];   // Dm, Bb, F, C
const TRACKS = {
  // the fourth ring at night: a clerk's room, a clock, the shift song on a bell, very far up
  spire: { bpm: 60, len: 128, fn(s, t, sp, A, rep) {
    const bar = s >> 4, ch = HOME[bar % 4];
    if (s % 32 === 0) for (const n of ch) A.pad(n + 12, t, sp * 31, 'triangle', 0.028, A.mus, 1.6, 1200);
    if (s % 32 === 0) A.pad(ch[0] - 12, t, sp * 31, 'sine', 0.07, A.mus, 1.2, 400);
    if (s % 4 === 0) A.noise(t, 0.02, 0.012, 4200, 3, 'bandpass', A.mus);   // the clock
    const m = bar === 1 || bar === 5 ? motifAt(s % 32 - 16, 12) : null; if (m) A.bell(m, t, 0.05, 2.6);
    if (s === 96 && rep % 2) A.bell(74, t, 0.04, 3.2);
  } },
  // before: Cinderwell. The furnace under everything, a pipe knocking, the shift song hummed low
  memory: { bpm: 72, len: 128, fn(s, t, sp, A) {
    const bar = s >> 4;
    if (s % 64 === 0) { A.pad(38, t, sp * 63, 'sawtooth', 0.04, A.mus, 2.5, 260); A.pad(45, t, sp * 63, 'sine', 0.05, A.mus, 2.5, 300); }
    if (s % 8 === 4) { A.noise(t, 0.08, 0.06, 420, 3, 'bandpass', A.mus); A.tone(50, t, 0.12, 'triangle', 0.04, A.mus, 44); }   // a pipe knocks
    if (s % 64 === 40) A.noise(t, 1.6, 0.03, 3500, 0.6, 'highpass', A.mus);   // a valve breathes out
    if (bar >= 2 && bar % 4 >= 2) { const m = motifAt(s % 32); if (m) A.pad(m - 12, t, sp * 3.6, 'triangle', 0.07, A.mus, 0.06, 1800); }
  } },
  // the valley by day: open fifths, a plucked line, the tune on a high reed
  valley: { bpm: 88, len: 128, fn(s, t, sp, A) {
    const bar = s >> 4, ch = [[50, 57, 62], [48, 55, 60], [46, 53, 58], [48, 55, 60]][bar % 4];
    if (s % 16 === 0) { A.pad(ch[0] - 12, t, sp * 15, 'sine', 0.07, A.mus, 0.5, 400); A.pad(ch[1], t, sp * 15, 'triangle', 0.02, A.mus, 1, 1400); }
    if (s % 2 === 0) A.tone(ch[(s >> 1) % 3] + 12, t, sp * 2.2, 'triangle', 0.03, A.mus);
    if (bar >= 4) { const m = motifAt(s % 32, 12); if (m) A.pad(m, t, sp * 3.4, 'sine', 0.05, A.mus, 0.04, 3000); }
  } },
  // the war for the river: war drums, horns, the shift song as a march (the old game's own note)
  battle: { bpm: 138, len: 128, fn(s, t, sp, A) {
    const bar = s >> 4, beat = s % 16;
    if (beat === 0 || beat === 6 || beat === 8) A.drum(t, 0.4, 110, 38, 0.28);
    if (beat === 4 || beat === 12) A.noise(t, 0.12, 0.13, 1600, 0.8, 'bandpass', A.mus);
    if (beat === 14) A.drum(t, 0.18, 180, 90, 0.15);
    const bass = [38, 38, 41, 38, 43, 41, 40, 36][(s >> 1) % 8]; if (s % 2 === 0) A.tone(bass, t, sp * 1.6, 'triangle', 0.1, A.mus);
    if (bar >= 4) { const m = motifAt(s % 32); if (m) { A.pad(m - 12, t, sp * 3.5, 'sawtooth', 0.045, A.mus, 0.05, 1500); A.pad(m - 5, t, sp * 3.5, 'sawtooth', 0.025, A.mus, 0.05, 1200); } }
    if (s === 0) A.pad(50, t, sp * 8, 'sawtooth', 0.03, A.mus, 0.3, 900);
  } },
  // the Ford: low, modal, hand drums, the shift song in the cellos (the old game's own note)
  ford: { bpm: 112, len: 128, fn(s, t, sp, A) {
    const bar = s >> 4, beat = s % 16;
    if (beat === 0 || beat === 10) A.drum(t, 0.32, 140, 60, 0.22);
    if (beat === 3 || beat === 7 || beat === 13) A.drum(t, 0.12, 260, 160, 0.1);
    if (s % 32 === 0) A.pad(38, t, sp * 31, 'sawtooth', 0.035, A.mus, 1, 300);
    const m = motifAt(s % 32); if (m && bar % 4 !== 3) A.pad(m - 24, t, sp * 3.8, 'sawtooth', 0.07, A.mus, 0.12, 700);
    if (bar % 4 === 3 && beat === 0) A.pad(61, t, sp * 14, 'sine', 0.02, A.mus, 1, 2000);   // the sharp seventh, unresolved
  } },
  // the Pairing: a sealed room; a pulse and one held wrong note
  pairing: { bpm: 92, len: 64, fn(s, t, sp, A) {
    if (s % 16 === 0) { A.tone(41, t, 0.14, 'sine', 0.35, A.mus, 30); A.tone(41, t + sp * 1.6, 0.14, 'sine', 0.26, A.mus, 28); }
    if (s === 0) { A.pad(62, t, sp * 63, 'sine', 0.018, A.mus, 3, 2000); A.pad(63, t, sp * 63, 'sine', 0.012, A.mus, 4, 2000); A.pad(38, t, sp * 63, 'sawtooth', 0.03, A.mus, 2, 220); }
    if (s % 8 === 6) A.noise(t, 0.02, 0.015, 5000, 4, 'bandpass', A.mus);
  } },
  // the camp at night, and the night before the Ford
  night: { bpm: 56, len: 128, fn(s, t, sp, A) {
    const bar = s >> 4;
    if (s % 32 === 0) { const ch = HOME[(bar >> 1) % 4]; for (const n of ch) A.pad(n, t, sp * 31, 'sine', 0.025, A.mus, 2, 900); }
    if (bar % 4 === 2) { const m = motifAt(s % 32, 12); if (m) A.tone(m, t, sp * 4, 'sine', 0.04, A.mus); }
  } },
  // day three, after it catches: the same tune, warm, all the way through
  fire: { bpm: 70, len: 64, fn(s, t, sp, A) {
    const bar = s >> 4, ch = HOME[bar % 4];
    if (s % 16 === 0) { for (const n of ch) A.pad(n, t, sp * 15, 'triangle', 0.03, A.mus, 0.8, 1300); A.pad(ch[0] - 12, t, sp * 15, 'sine', 0.07, A.mus, 0.5, 400); }
    const m = motifAt(s % 32); if (m) A.pad(m, t, sp * 3.6, 'triangle', 0.06, A.mus, 0.05, 2400);
  } },
};
