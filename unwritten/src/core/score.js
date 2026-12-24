// The score: slow, generative, made on the spot like every other sound here (core/audio.js).
//
// Three layers, each answering to where he is and what is happening, never looping the same way twice:
//
//  - THE BED: a held chord of soft triangle and sine voices through a low-pass, swelling slowly. It moves
//    to the next chord of the place's progression every 10 to 18 seconds, gliding rather than stepping.
//  - THE JARS: single struck notes with the inharmonic partials of fired clay (the listening jars ring
//    like this), chosen by a slow random walk through the place's mode, through a long room.
//  - THE HUNT: when the Drafts are hunting close by, a pencil-scratch pulse and a low thump under it.
//
// Modes by place (all on D, so moving between places changes colour, not key):
//   the Hollow, the valley: D dorian · the Clay Shelf and the chamber: D major pentatonic (warm, close)
//   the Makers' walls: D aeolian (the past) · past the Mouth: open fifths and seconds, high and sparse
//   (nothing there is written yet) · the Low Country: open fifths, wide apart; the Rows: hardly anything · Ahn-Meru: all but nothing · night: the same mode, lower, slower, sparser.
// At the finale the bed opens up and the jars play Oru's four-note figure (the song over the last line).

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const D = 146.83;                                         // D3
const hz = (semi) => D * Math.pow(2, semi / 12);

export const MODES = {
  dorian: { scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 10, 5, 7, 3, 10], gap: [1.6, 4.5], reg: 12 },
  penta: { scale: [0, 2, 4, 7, 9], prog: [0, 7, 9, 4, 0, 5], gap: [1.8, 4.8], reg: 12 },
  aeolian: { scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 8, 3, 10, 5, 7], gap: [2.6, 6.5], reg: 12 },
  blank: { scale: [0, 2, 7, 9, 14], prog: [0, 7, 2, 7], gap: [3.5, 9], reg: 24 },
  // the Low Country: wide open, no thirds (`open`), long rests; among the Rows next to nothing, or he would not hear them hum
  wide: { scale: [0, 2, 5, 7, 9], prog: [0, 5, 7, 2, 0, 10], gap: [3.2, 8.5], reg: 12, open: true, bed: 0.75 },
  hush: { scale: [0, 7], prog: [0, 7], gap: [18, 34], reg: 12, open: true, bed: 0.12, jar: 0.4 },
  deep: { scale: [0, 2, 3, 7, 8], prog: [0, 8, 3, 7], gap: [3.4, 8], reg: 0 },
  // Ahn-Meru: nothing there makes a sound. One low fifth he may not be sure of, and a single far-off note once in a long while
  still: { scale: [0, 7], prog: [0], gap: [40, 75], reg: 0, open: true, bed: 0.07, jar: 0.28 },
};
/** Every place (world/places.js) has one. */
export const PLACE_MODE = {
  hollow: 'dorian', basin: 'dorian', bridge: 'dorian', pool: 'dorian', dais: 'dorian',
  gate: 'aeolian', kolu: 'dorian', row18: 'hush', waydown: 'wide', stairmid: 'wide', stairfoot: 'dorian', domes: 'aeolian', round: 'deep',
  cleft: 'hush', meru: 'still', brann: 'hush', fallenspire: 'still', spirefloor: 'still',
  pits: 'deep', pithead: 'dorian', bench2: 'deep', pitstair: 'deep', pitfloor: 'deep',
  hod: 'wide',
  low: 'wide', lowhouse: 'penta', lowrows: 'hush', lowtown: 'deep', lowkiln: 'aeolian', lowblank: 'blank',
  chamber: 'penta', passage: 'penta', terrace: 'penta', shelf: 'penta', ruins: 'aeolian', chimneys: 'aeolian', arch: 'blank', study: 'blank', stand: 'blank', row: 'blank', overlook: 'blank' };
const SONG = [0, 3, 7, 5];                                // Oru's figure, in scale steps from D (dorian)
const JAR = [[1, 1], [2.76, 0.42], [5.4, 0.18], [8.93, 0.07]];   // partials of a struck jar

export class Score {
  /** sound: the Sound (its context and master bus, once unlocked). */
  constructor(sound) {
    this.sound = sound; this.on = false; this.level = 0.6;
    this.mode = 'dorian'; this.night = 0; this.hunt = 0; this.finale = false;
    this.chordI = 0; this.chordT = 0; this.nextJar = 0; this.walk = 7; this.beatT = 0; this.beatN = 0; this.songI = 0;
  }

  _init() {
    const S = this.sound, ctx = S.ctx;
    this.bus = ctx.createGain(); this.bus.gain.value = 0;
    this.bus.connect(S.master);
    // a long room: a convolver with a made-up, slowly darkening tail
    const len = Math.floor(ctx.sampleRate * 3.2), ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < len; i++) { const t = i / len; lp += ((Math.random() * 2 - 1) - lp) * (0.5 - 0.42 * t); d[i] = lp * Math.pow(1 - t, 2.2); } }
    this.room = ctx.createConvolver(); this.room.buffer = ir;
    this.wet = ctx.createGain(); this.wet.gain.value = 0.55;
    this.room.connect(this.wet); this.wet.connect(this.bus);
    // the bed: three voices, each a sine and a triangle a little apart
    this.bedF = ctx.createBiquadFilter(); this.bedF.type = 'lowpass'; this.bedF.frequency.value = 700; this.bedF.Q.value = 0.5;
    this.bedG = ctx.createGain(); this.bedG.gain.value = 0;
    this.bedF.connect(this.bedG); this.bedG.connect(this.bus); this.bedG.connect(this.room);
    this.voices = [0, 7, 15].map((iv, i) => {
      const a = ctx.createOscillator(), b = ctx.createOscillator(), g = ctx.createGain();
      a.type = 'sine'; b.type = 'triangle'; a.frequency.value = hz(iv - 12); b.frequency.value = hz(iv - 12) * 1.003;
      g.gain.value = [0.16, 0.1, 0.07][i];
      a.connect(g); b.connect(g); g.connect(this.bedF); a.start(); b.start();
      return { a, b, g, iv };
    });
    // the hunt's own bus (dry, close)
    this.huntG = ctx.createGain(); this.huntG.gain.value = 0; this.huntG.connect(this.bus);
    this.nextJar = ctx.currentTime + 2;
    this.on = true;
  }

  setLevel(v) { this.level = v; }

  /**
   * Each frame. st: { place: place id or null, night: 0..1, hunt: 0..1 (Drafts hunting near him),
   * finale: bool, talk: bool (someone speaking: the score steps back), muted: bool (menus, title) }
   */
  update(dt, st) {
    const S = this.sound; if (!S.ready) return;
    if (!this.on) this._init();
    const ctx = S.ctx, now = ctx.currentTime;
    this.finale = !!st.finale;
    const mode = this.finale ? 'dorian' : (st.place && PLACE_MODE[st.place]) || 'dorian';
    if (mode !== this.mode) { this.mode = mode; this.chordT = 0; if (S.ctx.currentTime + MODES[mode].gap[1] < this.nextJar) this.nextJar = S.ctx.currentTime + MODES[mode].gap[1]; }   // (out of a long rest: not still waiting it out)
    this.night += (clamp(st.night || 0, 0, 1) - this.night) * Math.min(1, dt * 0.3);
    this.hunt += (clamp(st.hunt || 0, 0, 1) - this.hunt) * Math.min(1, dt * (st.hunt > this.hunt ? 1.5 : 0.4));
    const M = MODES[this.mode];
    // the overall level: steps back for speech, for the hunt's pulse, and when muted
    const lvl = st.muted ? 0.35 : st.talk ? 0.55 : 1;
    this.bus.gain.setTargetAtTime(this.level * 0.28 * lvl, now, 0.8);   // measured: tools/mix.mjs
    // the bed: brighter by day, swelling slowly, opened up at the finale
    const swell = 0.55 + 0.45 * Math.sin(now * 0.11) * Math.sin(now * 0.037 + 1);
    const bed = (this.mode === 'blank' ? 0.55 : 0.85 * (M.bed ?? 1)) * (1 - 0.3 * this.hunt) * (this.finale ? 1.5 : 1) * swell;
    this.bedG.gain.setTargetAtTime(bed * 0.5, now, 1.5);
    this.bedF.frequency.setTargetAtTime((this.finale ? 1400 : 760) - 300 * this.night + (this.mode === 'blank' ? 500 : 0), now, 2);
    // the next chord
    this.chordT -= dt;
    if (this.chordT <= 0) {
      this.chordT = (this.finale ? 8 : 10 + Math.random() * 8) * (1 + 0.4 * this.night);
      this.chordI = (this.chordI + 1) % M.prog.length;
      const root = M.prog[this.chordI], down = this.night > 0.5 ? -12 : 0;
      const tones = this.mode === 'blank' || M.open ? [root, root + 7, root + 14] : [root, root + 7, root + (M.scale.includes(3) ? 15 : 16)];
      this.voices.forEach((v, i) => {
        const f = hz(tones[i] - 12 + down);
        v.a.frequency.setTargetAtTime(f, now, 2.5); v.b.frequency.setTargetAtTime(f * 1.003, now, 2.5);
      });
    }
    // the jars
    if (now >= this.nextJar) {
      let semi;
      if (this.finale) { semi = SONG[this.songI % SONG.length]; this.songI++; semi = M.scale[semi % M.scale.length] + 12 * Math.floor(semi / M.scale.length) + 12; }
      else {
        this.walk = clamp(this.walk + [-2, -1, -1, 1, 1, 2, 0][Math.floor(Math.random() * 7)], 0, M.scale.length * 2 - 1);
        semi = M.scale[this.walk % M.scale.length] + 12 * Math.floor(this.walk / M.scale.length) + M.reg - (this.night > 0.5 ? 12 : 0);
      }
      this._jar(hz(semi), this.finale ? 0.2 : 0.11 * (M.jar ?? 1) * (1 - 0.5 * this.hunt), now + 0.02);
      const [g0, g1] = M.gap, slow = 1 + 0.6 * this.night;
      this.nextJar = now + (this.finale ? 1.4 : (g0 + Math.random() * (g1 - g0)) * slow);
      if (!this.finale && Math.random() < 0.18) this.nextJar += 4 + Math.random() * 5;   // a rest
    }
    // the hunt: a scratch on every beat, a thump on the first and third
    this.huntG.gain.setTargetAtTime(this.hunt * 1.5, now, 0.3);
    if (this.hunt > 0.05) {
      this.beatT -= dt;
      if (this.beatT <= 0) {
        this.beatT += 0.62;
        const n = this.beatN++ % 4, t = now + 0.03;
        S._noise(this.huntG, { t: 0.03, dur: 0.05 + (n === 0 ? 0.04 : 0), type: 'bandpass', freq: 2400 + Math.random() * 1600, q: 2.5, gain: (n === 0 ? 0.5 : 0.28) * this.hunt });
        if (n === 0 || n === 2) this._thump(this.huntG, t, n === 0 ? 0.8 : 0.5);
      }
    } else { this.beatT = 0; this.beatN = 0; }
  }

  _jar(f, gain, t0) {
    const ctx = this.sound.ctx, out = ctx.createGain(); out.gain.value = 1;
    out.connect(this.bus); out.connect(this.room);
    const dur = 3.2 + Math.random() * 1.5;
    for (const [m, a] of JAR) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * m * (1 + (Math.random() - 0.5) * 0.002);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * a, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur / Math.sqrt(m));
      o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + dur + 0.1);
    }
    setTimeout(() => out.disconnect(), (dur + 0.6) * 1000 + (t0 - ctx.currentTime) * 1000);
  }

  _thump(out, t0, gain) {
    const ctx = this.sound.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(90, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.25);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0005, t0 + 0.4);
    o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + 0.45);
  }
}
