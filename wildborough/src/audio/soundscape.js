// Soundscape: the valley's ambient sound, layered under the music.
// Footsteps that match the ground (grass, cobbles, sand, boards, stone floors, shallow water), the sea washing on the
// shore, the plaza fountain, wind through the grass, birdsong among the trees by day and frogs by the water at night.
// Everything follows player 1's ears (or the middle of the pair when they're together).
import { clamp, dist, smoothstep } from '../core/util.js';

export class Soundscape {
  constructor(game) { this.g = game; this.on = false; this.steps = new Map(); this.birdT = 2; this.frogT = 3; }
  init() {
    const a = this.g.audio, c = a.ctx; if (!c || this.on) return; this.on = true;
    this.bus = c.createGain(); this.bus.gain.value = 1; this.bus.connect(a.master);
    const loop = (rate, type, freq, q) => {
      const s = c.createBufferSource(); s.buffer = a.noise; s.loop = true; s.playbackRate.value = rate;
      const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
      const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.bus); s.start(0, Math.random());
      return { f, g };
    };
    this.sea = loop(0.6, 'lowpass', 520, 0.6);      // surf: slow swells of low noise
    this.foam = loop(1.0, 'bandpass', 2600, 0.5);   // the hiss as a wave runs up the sand
    this.fount = loop(1.0, 'bandpass', 1500, 0.9);  // fountain splash
    this.leaves = loop(0.9, 'highpass', 3200, 0.3); // wind in grass and leaves
  }
  ear() {
    const ps = this.g.players.filter((p) => p && p.loc === 'world');
    if (!ps.length) return null;
    if (ps.length === 2 && dist(ps[0].pos.x, ps[0].pos.z, ps[1].pos.x, ps[1].pos.z) < 25) return { x: (ps[0].pos.x + ps[1].pos.x) / 2, z: (ps[0].pos.z + ps[1].pos.z) / 2 };
    return ps[0].pos;
  }
  /** How much open water is around a point: 0 inland … 1 on the beach. */
  seaNear(x, z) {
    const H = this.g.world.height; let n = 0, k = 0;
    for (const r of [8, 18, 32]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; k++; if (H(x + Math.cos(a) * r, z + Math.sin(a) * r) < -0.4) n += r === 8 ? 1.6 : r === 18 ? 1.2 : 0.8; }
    return clamp(n / (k * 0.7), 0, 1);
  }
  surface(p) {
    const w = this.g.world, x = p.pos.x, z = p.pos.z;
    if (p.loc === 'dungeon' || p.loc === 'grotto') return 'stone';
    if (p.loc !== 'world') return 'floor';
    const h = w.height(x, z);
    if (p.pos.y > h + 0.25) return dist(x, z, 6, 10) < 15.5 ? 'tile' : 'wood'; // standing on something: plaza, pier, crates, benches
    if (h < 0.15) return 'splash';
    if (h < 1.6) return 'sand';
    if (w.terrain.isRoad(x, z)) return 'tile';
    return 'grass';
  }
  step(p, surf, run) {
    const a = this.g.audio, c = a.ctx, v = run ? 1.25 : 1, R = Math.random;
    const b = (dur, o) => a.burst(dur, { ...o, bus: this.bus });
    switch (surf) {
      case 'grass': b(0.09, { vol: 0.05 * v, freq: 2600 + R() * 900, q: 0.7, type: 'bandpass' }); break;
      case 'sand': b(0.12, { vol: 0.07 * v, freq: 1400 + R() * 400, q: 0.5, type: 'bandpass', slide: 0.7 }); break;
      case 'tile': b(0.05, { vol: 0.08 * v, freq: 1900 + R() * 500, q: 3, type: 'bandpass' }); a.tone(180 + R() * 30, 0.05, { type: 'triangle', vol: 0.04 * v, bus: this.bus }); break;
      case 'wood': a.tone(140 + R() * 25, 0.09, { type: 'triangle', vol: 0.09 * v, slide: 0.8, bus: this.bus }); b(0.04, { vol: 0.04 * v, freq: 900, q: 2 }); break;
      case 'stone': b(0.06, { vol: 0.07 * v, freq: 1200 + R() * 300, q: 4, type: 'bandpass' }); break;
      case 'floor': a.tone(120 + R() * 20, 0.07, { type: 'sine', vol: 0.07 * v, slide: 0.85, bus: this.bus }); break;
      case 'splash': b(0.18, { vol: 0.1 * v, freq: 1700 + R() * 500, q: 0.6, slide: 0.5 }); break;
    }

  }
  update(dt) {
    const g = this.g, a = g.audio; if (!a.ctx || !a.enabled) return;
    if (!this.on) this.init();
    const t = a.ctx.currentTime, st = g.state, night = g.light.state.night, wx = g.weather ? g.weather.now : { rain: 0, cloud: 0 };
    // footsteps: one each time a foot really lands (anim/animator.js: phase 0 the left, a half the right)
    for (const p of g.players) {
      if (!p) continue;
      const s = this.steps.get(p) || { d: 0 }; this.steps.set(p, s);
      const sp = Math.hypot(p.vel.x, p.vel.z);
      if (p.mode !== 'foot' || !p.grounded || sp < 0.6 || p.menuOpen || !p.anim) { s.d = -1; continue; }
      const half = Math.floor(p.anim.phase * 2); if (half !== s.d) { if (s.d >= 0) this.step(p, this.surface(p), sp > 3); s.d = half; }
    }
    const e = this.ear();
    if (!e) { for (const l of [this.sea, this.foam, this.fount, this.leaves]) l.g.gain.setTargetAtTime(0, t, 0.4); return; }
    // the sea: a slow 7-second swell
    const sea = this.seaNear(e.x, e.z), swell = 0.55 + 0.45 * Math.sin(t * 0.9) * Math.sin(t * 0.37 + 1);
    this.sea.g.gain.setTargetAtTime(sea * (0.05 + swell * 0.07) * (1 + wx.rain * 0.5), t, 0.3);
    this.foam.g.gain.setTargetAtTime(sea * Math.max(0, swell - 0.55) * 0.09, t, 0.2);
    // fountain
    const fd = dist(e.x, e.z, 6, 10); this.fount.g.gain.setTargetAtTime(smoothstep(32, 4, fd) * 0.07, t, 0.3);
    // wind in the grass: gusts, stronger in storms, quieter in town
    const gust = 0.5 + 0.5 * Math.sin(t * 0.55 + Math.sin(t * 0.21) * 2), town = dist(e.x, e.z, 6, 10) < 70 ? 0.5 : 1;
    this.leaves.g.gain.setTargetAtTime((0.006 + gust * 0.012) * town * (1 + wx.rain * 1.5 + wx.cloud * 0.5), t, 0.5);
    this.leaves.f.frequency.setTargetAtTime(2600 + gust * 1600, t, 0.5);
    // birdsong by day among the trees (not in the rain); frogs by the water at night
    const H = g.world.height(e.x, e.z);
    if (night < 0.4 && wx.rain < 0.3) {
      this.birdT -= dt;
      if (this.birdT <= 0) { this.birdT = 1.2 + Math.random() * (town < 1 ? 5 : 3); this.bird(sea > 0.4 ? 'gull' : Math.random() < 0.3 ? 'coo' : 'song'); }
    }
    if (night > 0.6 && (sea > 0.15 || H < 3)) { this.frogT -= dt; if (this.frogT <= 0) { this.frogT = 0.6 + Math.random() * 2.5; this.frog(); } }
  }
  bird(kind) {
    const a = this.g.audio, R = Math.random, bus = this.bus, d = R() * 0.3;
    if (kind === 'gull') { for (let i = 0; i < 2 + Math.floor(R() * 3); i++) a.tone(1500 + R() * 300, 0.22, { type: 'triangle', vol: 0.025, slide: 0.55, delay: d + i * 0.24, bus }); return; }
    if (kind === 'coo') { for (let i = 0; i < 2; i++) a.tone(420 + R() * 40, 0.35, { type: 'sine', vol: 0.025, slide: 0.85, delay: d + i * 0.45, attack: 0.06, bus }); return; }
    const base = 2200 + R() * 1600, n = 2 + Math.floor(R() * 5);
    for (let i = 0; i < n; i++) a.tone(base * (1 + (R() - 0.5) * 0.25), 0.07 + R() * 0.06, { type: 'sine', vol: 0.02 + R() * 0.012, slide: R() < 0.5 ? 1.35 : 0.75, delay: d + i * (0.09 + R() * 0.05), bus });
  }
  frog() {
    const a = this.g.audio, R = Math.random, f = 180 + R() * 120;
    for (let i = 0; i < 1 + Math.floor(R() * 3); i++) a.tone(f, 0.12, { type: 'square', vol: 0.012, slide: 0.7, delay: i * 0.16, bus: this.bus });
  }
}
