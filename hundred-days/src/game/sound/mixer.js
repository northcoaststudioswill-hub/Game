/**
 * The desk: buses, rooms, ducking, the limiter, and the one way anything gets played.
 *
 *   music ──┬───────────── duck ── music volume ──┐
 *           └ hall reverb ─┘                       │
 *   out   ─── muffle (indoors) ──┬─ duck ─┐        │      out: the plaza and everything in it
 *   near  ───────────────────────┤        ├─ effects volume ── master ── limiter ── ceiling
 *   voice ───────────────────────┘        │               near: the courier's own noises, and rooms
 *   ui    ────────────────────────────────┘
 *   out, near and voice also feed the reverb of wherever the courier is: plaza, street or room.
 *
 * It works on a live context and on an OfflineAudioContext alike, so the game's sound can be rendered
 * to a file and measured (tools/sound.sh).
 */
import { clamp, makeRng, TAU } from './dsp.js';

const MAX = 64;      // sounds at once; past this the faintest give way

/** Rooms for the convolver: [seconds to fall 60 dB, darkness, first echoes [ms, level, pan], late level] */
const ROOMS = {
  hall: [2.7, 3400, [[19, 0.3, -0.5], [31, 0.26, 0.6], [43, 0.2, -0.8], [57, 0.16, 0.7]], 1, 28],
  plaza: [1.9, 2900, [[71, 0.5, -0.7], [96, 0.55, 0.6], [109, 0.45, 0.1], [128, 0.3, -0.3], [163, 0.2, 0.8]], 0.6, 60],
  street: [1.1, 3300, [[17, 0.7, -0.9], [34, 0.55, 0.9], [52, 0.42, -0.8], [69, 0.32, 0.8], [87, 0.24, -0.7], [104, 0.18, 0.7]], 0.7, 14],
  room: [0.42, 2600, [[5, 0.7, -0.6], [8, 0.6, 0.7], [12, 0.5, -0.3], [17, 0.4, 0.4]], 1, 4],
};

export class Mixer {
  constructor(ctx, { music = 0.8, effects = 0.8, volume = 0.8, muted = false } = {}) {
    this.ctx = ctx; this.live = []; this.played = 0;
    const g = (v = 1, to) => { const n = ctx.createGain(); n.gain.value = v; if (to) n.connect(to); return n; };
    // out of the desk: a limiter (its make-up gain taken off again), then a soft ceiling nothing gets past
    const ceil = ctx.createWaveShaper(), curve = new Float32Array(2049);
    for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024 * 1.5, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.75 ? a : 0.75 + 0.2 * Math.tanh((a - 0.75) / 0.2)); }
    ceil.curve = curve; const pre = g(1 / 1.5, ceil); ceil.connect(ctx.destination);
    const lim = this.limiter = ctx.createDynamicsCompressor(); lim.threshold.value = -9; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.18;
    const trim = g(0.62, pre); lim.connect(trim);
    this.master = g(muted ? 0 : volume, lim);
    this.musicVol = g(taper(music), this.master); this.fxVol = g(taper(effects), this.master);
    this.duck = g(1, this.musicVol); this.outDuck = g(1, this.fxVol);
    this.music = g(1, this.duck);
    this.muffle = ctx.createBiquadFilter(); this.muffle.type = 'lowpass'; this.muffle.frequency.value = 18000; this.muffle.Q.value = 0.3;
    this.muffle.connect(this.outDuck);
    this.outDuck2 = g(1, this.muffle); this.out = g(1, this.outDuck2); // two faders: the wall, and the pause
    this.nearVol = g(1, this.fxVol); this.near = g(1, this.nearVol); this.voice = g(1, this.nearVol); this.ui = g(1, this.fxVol);
    this.rev = {};
    this.space = 'plaza';
    this._g = g;
  }

  /** The reverbs arrive when they've been rendered (rooms() below). */
  addRoom(name, buf) {
    const ctx = this.ctx, c = ctx.createConvolver(); c.buffer = buf;
    const input = this._g(1), level = this._g(0, name === 'hall' ? this.duck : name === 'room' ? this.nearVol : this.outDuck);
    c.connect(level);
    if (name === 'hall') { this.music.connect(input); level.gain.value = 0.34; input.connect(c); }
    else { this.muffle.connect(input); const n = this._g(name === 'plaza' ? 0.5 : 0.9, input); this.near.connect(n); this.voice.connect(n); }
    this.rev[name] = { c, input, level, on: name === 'hall', idle: 0 };
    if (name !== 'hall') this.setSpace(this.space, true);
  }
  /** Where the courier is. Reverbs nobody can hear are unplugged. */
  setSpace(name, at) {
    if (name === this.space && !at) return; this.space = name;
    const t = this.ctx.currentTime, W = { plaza: 0.3, street: 0.36, room: 0.3 };
    for (const [k, r] of Object.entries(this.rev)) {
      if (k === 'hall') continue;
      const v = k === name ? W[k] : 0;
      if (v && !r.on) { r.input.connect(r.c); r.on = true; }
      r.off = v ? 0 : t + 2.5; r.level.gain.setTargetAtTime(v, t, 0.35);
    }
  }
  tidy() {
    const t = this.ctx.currentTime;
    for (const r of Object.values(this.rev)) if (r.on && r.off && t > r.off) { r.input.disconnect(); r.on = false; r.off = 0; }
    if (this.live.length) this.live = this.live.filter((v) => v.end > t);
  }

  /**
   * Play a buffer. t: when. rate, gain, pan. to: a bus or any node. dur: when to let go (loops and
   * dampers), att and rel in seconds. lp: a lowpass, for distance or softness. pri: who gives way last.
   */
  play(buffer, { t = this.ctx.currentTime, rate = 1, gain = 1, pan = 0, to = this.near, dur = 0, att = 0, rel = 0.1, loop = false, lp = 0, offset = 0, pri = 1, slide = 0 } = {}) {
    if (!buffer || gain < 0.0004) return null;
    const c = this.ctx, now = c.currentTime; t = Math.max(t, now);
    if (this.live.length >= MAX) {
      this.live = this.live.filter((v) => v.end > now);
      if (this.live.length >= MAX) { let w = null; for (const v of this.live) if (v.t <= now + 0.05 && (!w || v.pri * v.gain < w.pri * w.gain)) w = v; if (!w || w.pri * w.gain > pri * gain) return null; w.stop(0.02); this.live.splice(this.live.indexOf(w), 1); }
    }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = buffer; s.playbackRate.value = rate; s.loop = loop;
    if (slide) { s.playbackRate.setValueAtTime(rate, t); s.playbackRate.exponentialRampToValueAtTime(rate * 2 ** (slide / 12), t + (dur || 0.2)); }
    const G = g.gain, a = att || (offset ? 0.003 : 0);
    if (a) { G.value = 0; G.setValueAtTime(0, t); G.linearRampToValueAtTime(gain, t + a); } else G.setValueAtTime(gain, t);
    let end = loop ? Infinity : t + (buffer.duration - offset) / rate;
    if (dur && t + dur < end) { const off = t + Math.max(dur, a); G.setValueAtTime(gain, off); G.setTargetAtTime(0, off, rel / 4); end = Math.min(end, off + rel * 1.6); }
    let node = s;
    if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.4; node.connect(f); node = f; }
    node.connect(g); node = g;
    if (Math.abs(pan) > 0.01) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); node.connect(p); node = p; }
    node.connect(to);
    s.start(t, loop ? offset || Math.random() * buffer.duration : offset); if (dur && end < Infinity) s.stop(end);
    this.played++;
    const v = { t, end, gain, pri, src: s, g, node, stop(r = 0.05) { const n = Math.max(c.currentTime, t); G.cancelScheduledValues(n); G.setTargetAtTime(0, n, r / 3); try { s.stop(n + r * 2); } catch (e) { /* */ } v.end = Math.min(v.end, n + r * 2); } };
    this.live.push(v); return v;
  }

  /** People first: the music and the plaza step back while someone is speaking. */
  duckFor(talk, quiet = 1) {
    const t = this.ctx.currentTime, m = (talk ? 0.5 : 1) * quiet;
    if (m !== this._dm) { this._dm = m; this.duck.gain.setTargetAtTime(m, t, talk ? 0.12 : 0.7); }
    const o = talk ? 0.62 : 1; if (o !== this._do) { this._do = o; this.outDuck.gain.setTargetAtTime(o, t, talk ? 0.15 : 0.8); }
  }
}
/** Slider to gain: 0.8 is what the game is mixed at. */
export const taper = (v) => (v / 0.8) ** 1.7;

/** Impulse responses, made of noise that darkens as it dies and a few hard echoes. */
export function* renderRoom(name, sr) {
  const [T, dark, early, late, pre] = ROOMS[name], n = Math.floor(sr * T * 0.85), p = Math.floor((pre / 1000) * sr), out = [new Float32Array(n), new Float32Array(n)];
  for (let ch = 0; ch < 2; ch++) {
    const o = out[ch], r = makeRng(name.length * 101 + ch * 977 + 5); let a = 0, b = 0, h = 0;
    for (let i = p; i < n; i++) {
      const t = (i - p) / sr, k = 1 - Math.exp((-TAU * (dark * Math.exp((-1.7 * t) / T) + 260)) / sr);
      a += (r.next() * 2 - 1 - a) * k; b += (a - b) * k; h += (b - h) * 0.012; // no rumble
      o[i] = (b - h) * late * Math.exp((-6.9 * t) / T) * Math.min(1, t / 0.02) * Math.exp(-t * 0) / Math.sqrt(k);
      if ((i & 16383) === 0) yield;
    }
    for (const [ms, g, pan] of early) { const i0 = Math.floor((ms / 1000) * sr * (1 + (ch ? 0.011 : -0.011) * pan)), w = g * Math.sqrt(0.5 * (1 + (ch ? pan : -pan))) * 1.6; for (let i = 0; i < 40 && i0 + i < n; i++) o[i0 + i] += w * Math.exp(-i / 9) * (r.next() * 2 - 0.7); }
    yield;
  }
  return out;
}
