// Procedural alien soundscape (Web Audio, no samples):
//  - a layered subterranean drone with slow-beating partials (biome-tinted)
//  - drips and distant geological groans with a convolution-style echo
//  - creature clicks/chirps for communication, foot ticks, material-specific excavation
//  - the Signal: a low, nine-beat resonant call whose loudness grows with proximity
//  - sparse generative music: a pentatonic-free modal bell sequence, occasionally beautiful
export class Audio {
  constructor() {
    this.ctx = null; this.enabled = true; this.volume = 0.8; this.musicVol = 0.5;
    this.lastDig = 0; this.lastStep = 0;
  }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = this.volume; this.master.connect(ctx.destination);
    // echo bus: feedback delay network as a cheap cavern reverb
    this.echo = ctx.createGain(); this.echo.gain.value = 0.5;
    const d1 = ctx.createDelay(1), d2 = ctx.createDelay(1), fb = ctx.createGain(), lp = ctx.createBiquadFilter();
    d1.delayTime.value = 0.23; d2.delayTime.value = 0.37; fb.gain.value = 0.42; lp.type = 'lowpass'; lp.frequency.value = 1800;
    this.echo.connect(d1); d1.connect(lp); lp.connect(d2); d2.connect(fb); fb.connect(d1); d2.connect(this.master); d1.connect(this.master);
    this.sfx = ctx.createGain(); this.sfx.gain.value = 0.9; this.sfx.connect(this.master); this.sfx.connect(this.echo);
    this.music = ctx.createGain(); this.music.gain.value = this.musicVol * 0.5; this.music.connect(this.master); this.music.connect(this.echo);
    // drone
    this.drone = ctx.createGain(); this.drone.gain.value = 0.12; this.drone.connect(this.master);
    this.droneFilter = ctx.createBiquadFilter(); this.droneFilter.type = 'lowpass'; this.droneFilter.frequency.value = 380; this.droneFilter.connect(this.drone);
    this.droneOsc = [];
    for (const [f, g] of [[41.2, 0.5], [41.9, 0.4], [61.7, 0.25], [82.4, 0.12], [123.6, 0.05]]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      const gg = ctx.createGain(); gg.gain.value = g; o.connect(gg); gg.connect(this.droneFilter); o.start();
      this.droneOsc.push(o);
    }
    // noise source for digs, drips, rumbles
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    this.t = 0; this.nextDrip = 2; this.nextGroan = 20; this.nextNote = 6; this.mode = 0;
  }
  setVolume(v) { this.volume = v; if (this.master) this.master.gain.value = v; }
  setMusic(v) { this.musicVol = v; if (this.music) this.music.gain.value = v * 0.5; }
  noise(dur, freq, q, gain, when = 0, type = 'bandpass', dest = this.sfx) {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  tone(freq, dur, gain, type = 'sine', when = 0, dest = this.sfx, glide = 0) {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * glide), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + Math.min(0.04, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.05);
  }
  // excavation: soft sediment thuds, basalt cracks, crystal rings, fossil crunches
  dig(mat, dist) {
    if (!this.ctx || this.ctx.currentTime - this.lastDig < 0.09) return;
    this.lastDig = this.ctx.currentTime;
    const v = Math.max(0, 1 - dist / 25) * 0.8; if (v <= 0.02) return;
    switch (mat) {
      case 1: this.noise(0.18, 300, 1.2, v * 0.7); this.tone(70, 0.12, v * 0.3, 'sine'); break;
      case 2: this.noise(0.1, 2200, 3, v * 0.6); this.noise(0.25, 600, 2, v * 0.4); this.tone(110, 0.08, v * 0.2, 'triangle'); break;
      case 3: case 6: this.tone(1400 + Math.random() * 600, 0.6, v * 0.18, 'sine'); this.tone(2100 + Math.random() * 800, 0.4, v * 0.1, 'sine'); this.noise(0.08, 4000, 4, v * 0.3); break;
      case 4: this.noise(0.14, 900, 2, v * 0.6); this.noise(0.06, 3000, 5, v * 0.3, 0.03); break;
      case 5: this.noise(0.22, 500, 0.8, v * 0.4); break;
      default: this.noise(0.12, 800, 1.5, v * 0.5);
    }
  }
  step(dist) { if (!this.ctx || this.ctx.currentTime - this.lastStep < 0.04) return; this.lastStep = this.ctx.currentTime; const v = Math.max(0, 1 - dist / 12) * 0.25; if (v > 0.01) this.noise(0.04, 2500 + Math.random() * 1500, 6, v); }
  // creature communication: clicks + a gliding membrane hum, unique per frequency gene
  chirp(freqGene, dist, kind = 'commune') {
    if (!this.ctx) return;
    const v = Math.max(0, 1 - dist / 20) * 0.35; if (v < 0.02) return;
    const base = 300 + freqGene * 500;
    for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) this.noise(0.03, 3000 + freqGene * 2000, 9, v * 0.6, i * 0.06);
    this.tone(base, 0.5, v * 0.35, 'sine', 0.05, this.sfx, kind === 'alarm' ? 1.8 : 0.7);
    this.tone(base * 1.5, 0.4, v * 0.15, 'triangle', 0.12, this.sfx, 1.1);
  }
  signal(strength) {
    if (!this.ctx) return;
    const v = 0.1 + strength * 0.5;
    for (let i = 0; i < 3; i++) { this.tone(55, 2.4, v * 0.6, 'sine', i * 0.45, this.sfx, 0.98); this.tone(82.5 * (1 + i * 0.01), 2.0, v * 0.25, 'triangle', i * 0.45 + 0.1); }
    this.tone(660, 3, v * 0.05 * strength, 'sine', 1.2, this.music, 0.5);
  }
  rumble(power = 1) { if (!this.ctx) return; this.noise(2.5 * power, 60, 0.7, 0.6 * power, 0, 'lowpass'); this.noise(1.5, 150, 1, 0.3 * power, 0.3, 'lowpass'); }
  event(kind) {
    if (!this.ctx) return;
    if (kind === 'discovery') { [0, 0.25, 0.5].forEach((w, i) => this.tone([392, 494, 587][i], 2.2, 0.08, 'sine', w, this.music)); }
    if (kind === 'death') { this.tone(196, 3, 0.12, 'sine', 0, this.music, 0.5); this.tone(233, 3, 0.08, 'sine', 0.3, this.music, 0.5); }
    if (kind === 'birth') { [0, 0.15, 0.3, 0.45].forEach((w, i) => this.tone([523, 659, 784, 1046][i], 1.4, 0.06, 'sine', w, this.music)); }
    if (kind === 'hardship') { this.tone(110, 1.5, 0.15, 'sawtooth', 0, this.sfx, 0.7); }
    if (kind === 'mature') { this.tone(330, 1.8, 0.08, 'sine', 0, this.music); this.tone(495, 1.8, 0.06, 'sine', 0.2, this.music); }
    if (kind === 'ui') this.noise(0.03, 3000, 8, 0.15);
  }
  update(dt, biome, tension) {
    if (!this.ctx) return;
    this.t += dt;
    const target = [380, 900, 260, 300][biome] || 380;
    this.droneFilter.frequency.value += (target - this.droneFilter.frequency.value) * Math.min(1, dt);
    const detune = [0, 7, -5, 0][biome] || 0;
    this.droneOsc.forEach((o, i) => { o.detune.value += ((detune + Math.sin(this.t * 0.05 + i) * 6) - o.detune.value) * Math.min(1, dt); });
    this.drone.gain.value = 0.09 + tension * 0.05;
    if ((this.nextDrip -= dt) < 0) { this.nextDrip = 0.6 + Math.random() * 3.5; const f = 1200 + Math.random() * 2200; this.tone(f, 0.25, 0.04 + Math.random() * 0.05, 'sine', 0, this.sfx, 0.55); }
    if ((this.nextGroan -= dt) < 0) { this.nextGroan = 25 + Math.random() * 40; this.noise(3.5, 45 + Math.random() * 40, 0.5, 0.25, 0, 'lowpass'); }
    // generative music: sparse modal phrases, rarer when tension is high
    if ((this.nextNote -= dt) < 0) {
      const scale = [0, 2, 3, 7, 8, 10, 12, 14, 15];
      const root = [146.8, 164.8, 130.8, 146.8][biome] || 146.8;
      const n = 2 + Math.floor(Math.random() * 4);
      for (let i = 0; i < n; i++) {
        const f = root * Math.pow(2, scale[Math.floor(Math.random() * scale.length)] / 12) * (Math.random() < 0.3 ? 2 : 1);
        this.tone(f, 3.5 + Math.random() * 2, 0.05, 'sine', i * (0.5 + Math.random() * 0.7), this.music);
        this.tone(f * 2.01, 2.5, 0.012, 'sine', i * 0.6 + 0.02, this.music);
      }
      this.nextNote = 9 + Math.random() * 14 + tension * 10;
    }
  }
}
