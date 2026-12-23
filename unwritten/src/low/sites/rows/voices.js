// What the Sleeping Rows sound like. Two kinds of voice: a few that never stop (each row's own low note, the throb of
// two notes a hair apart, stone grinding on stone), kept as oscillators and turned up and down; and struck ones, made
// when they are wanted on the Sound object's own _tone and _noise (core/audio.js, which is untouched). Every call is
// safe before there is sound.
//
//   V.hum(i, level)      how loud row i is, now       V.throb(level, freq, beat, x, z)    V.grind(level)
//   V.update(dt)         once a frame                  V.stop()                            nothing left sounding

import { NROWS } from './field.js';

const D2 = 73.42;
/** Each row's note, in half steps over D2: near rows high, far ones low, next to each other in fourths and fifths. */
export const SEMI = [36, 31, 29, 24, 26, 19, 22, 17, 12, 15, 7, 10, 0];
export const pitch = (row) => D2 * Math.pow(2, SEMI[row] / 12);
const ok = (S) => S && S.ready && typeof S._out === 'function';
const JAR = [[1, 1, 1], [2.0, 0.22, 0.7], [2.76, 0.2, 0.42], [5.4, 0.06, 0.2]];

export class Voices {
  constructor() { this.S = null; this.n = null; this.want = new Float32Array(NROWS); this.tw = 0; this.tf = 200; this.tb = 0; this.tp = 0; this.gw = 0; this.t = 0; this.idle = 0; }
  _make() {
    const S = this.S, c = S.ctx, now = c.currentTime, out = c.createGain(); out.gain.value = 1; out.connect(S.master);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 0.4; f.connect(out);
    const w = c.createPeriodicWave(new Float32Array([0, 0, 0, 0, 0]), new Float32Array([0, 1, 0.36, 0.1, 0.05]));
    const rows = []; for (let i = 0; i < NROWS; i++) { const g = c.createGain(); g.gain.value = 0; const a = c.createOscillator(); a.setPeriodicWave(w); a.frequency.value = pitch(i); a.detune.value = (i * 37 % 9) - 4; a.connect(g); g.connect(f); a.start(now); rows.push({ g, a }); }
    // the throb: two of the same voice, one of them out
    const tg = c.createGain(); tg.gain.value = 0; let pan = null; if (c.createStereoPanner) { pan = c.createStereoPanner(); tg.connect(pan); pan.connect(out); } else tg.connect(out);
    const ta = c.createOscillator(), tb = c.createOscillator(); ta.setPeriodicWave(w); tb.setPeriodicWave(w); ta.connect(tg); tb.connect(tg); ta.start(now); tb.start(now);
    const n = c.createBufferSource(); n.buffer = S.brown || S.noise; n.loop = true; const nf = c.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 420; nf.Q.value = 1.1; const ng = c.createGain(); ng.gain.value = 0; n.connect(nf); nf.connect(ng); ng.connect(out); n.start(now, Math.random());
    this.n = { out, rows, tg, pan, ta, tb, ng, nf, src: n };
  }
  hum(i, level) { this.want[i] = level; }
  throb(level, freq, beat, pan = 0) { this.tw = level; this.tf = freq; this.tb = beat; this.tp = pan; }
  grind(level) { this.gw = level; }
  update(dt, S) {
    this.S = S; if (!ok(S)) return; this.t += dt;
    if ((this._k = (this._k || 0) - dt) > 0) return; this._k = 0.05;            // twenty times a second is plenty
    let any = this.tw + this.gw; for (let i = 0; i < NROWS; i++) any += this.want[i];
    if (!this.n) { if (any < 0.002) return; this._make(); }
    this.idle = any < 0.002 ? this.idle + 0.05 : 0; if (this.idle > 6) { this.stop(); return; }
    const N = this.n, t = S.ctx.currentTime;
    for (let i = 0; i < NROWS; i++) { const br = 0.78 + 0.22 * Math.sin(this.t * 0.7 - i * 0.62), low = i > 7 ? 1.35 : 1; N.rows[i].g.gain.setTargetAtTime(this.want[i] * br * 0.055 * low, t, this.want[i] < 0.02 ? 0.09 : 0.5); }
    N.tg.gain.setTargetAtTime(this.tw * 0.06, t, 0.12); N.ta.frequency.setTargetAtTime(this.tf, t, 0.03); N.tb.frequency.setTargetAtTime(this.tf + this.tb, t, 0.05); if (N.pan) N.pan.pan.setTargetAtTime(this.tp, t, 0.1);
    N.ng.gain.setTargetAtTime(this.gw * 0.55, t, 0.05); N.nf.frequency.setTargetAtTime(300 + 260 * this.gw, t, 0.08);
  }
  stop() { const N = this.n; if (!N) return; this.n = null; this.idle = 0; try { for (const r of N.rows) r.a.stop(); N.ta.stop(); N.tb.stop(); N.src.stop(); N.out.disconnect(); } catch (e) { /* already stopped */ } }
}

/** A jar answering: the soft ring of a big hollow thing breathed on, not struck. */
export function jarRing(S, pos, row, k = 1, long = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.5 * k); if (!o) return; const f = pitch(row);
  for (const [m, g, d] of JAR) S._tone(o, { freq: f * m, dur: 1.7 * d * long, gain: 0.13 * g, attack: 0.03 });
  S._noise(o, { dur: 0.4, type: 'bandpass', freq: f * 2, q: 12, gain: 0.05, attack: 0.09 });
}
/** The note stopping: the ring cut short, with nothing after it. */
export function jarDull(S, pos, row) {
  if (!ok(S)) return; const o = S._out(pos, 0.6); if (!o) return;
  S._tone(o, { freq: pitch(row) * 0.97, dur: 0.16, gain: 0.12, attack: 0.004, glide: 0.8 }); S._noise(o, { dur: 0.09, type: 'lowpass', freq: 420, q: 0.7, gain: 0.3, attack: 0.003, brown: true });
}
/** Sand scooped, and running down inside and out. */
export function sandOut(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.6 * k); if (!o) return;
  S._noise(o, { dur: 0.35, type: 'bandpass', freq: 1500, q: 0.7, gain: 0.16, attack: 0.05, sweep: 0.7 }); S._noise(o, { t: 0.2, dur: 1.1, type: 'bandpass', freq: 3600, q: 0.8, gain: 0.06, attack: 0.15, sweep: 0.7 });
}
/** A jar coming home onto its foot. */
export function jarHome(S, pos, row) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._noise(o, { dur: 0.08, type: 'lowpass', freq: 520, q: 0.8, gain: 0.4, attack: 0.002, brown: true }); S._tone(o, { freq: 92, dur: 0.2, gain: 0.2, glide: 0.8 });
  for (const [m, g, d] of JAR) S._tone(o, { t: 0.05, freq: pitch(row) * m, dur: 2.6 * d, gain: 0.1 * g, attack: 0.02 });
}
/** The note going through him: his own light, not a jar's ring; an open fifth, breath in it. */
export function through(S, pos, row) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return; const f = pitch(row);
  for (const [m, g, t] of [[1, 0.1, 0], [1.5, 0.06, 0.25], [2, 0.05, 0.5], [3, 0.03, 0.8]]) S._tone(o, { t, freq: f * m, dur: 2.6, gain: g, attack: 0.5 });
  S._noise(o, { dur: 1.8, type: 'bandpass', freq: f * 4, q: 8, gain: 0.05, attack: 0.7 });
}
/** The whole field taking it up, a row at a time (t: seconds from now). */
export function rowSwell(S, pos, row, t, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.95 * k); if (!o) return; const f = pitch(row);
  for (const [m, g] of [[1, 0.07], [2, 0.03], [1.003, 0.05], [3, 0.008]]) S._tone(o, { t, freq: f * m, dur: 6.5, gain: g, attack: 1.1 });
}
/** All that dust coming down again. */
export function dustFall(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._noise(o, { dur: 6, type: 'bandpass', freq: 5200, q: 0.6, gain: 0.03, attack: 2.2, sweep: 0.6 }); S._noise(o, { dur: 4, type: 'lowpass', freq: 500, q: 0.5, gain: 0.05, attack: 1.4, brown: true });
}
/** The dividers' point set down on stone; its foot touched to a jar. */
export function stepTick(S, pos, touch = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.15); if (!o) return;
  S._noise(o, { dur: 0.006, type: 'bandpass', freq: touch ? 1500 : 2500 + Math.random() * 300, q: 3, gain: 0.07, attack: 0.0005 }); S._tone(o, { freq: touch ? 620 : 1180, dur: touch ? 0.14 : 0.04, gain: 0.018, attack: 0.001 });
}
/** Dry stalks drawn over stone. */
export function whiskStroke(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.12); if (!o) return;
  S._noise(o, { dur: 0.2, type: 'bandpass', freq: 3000 + Math.random() * 900, q: 0.8, gain: 0.05, attack: 0.07, sweep: 1.3 });
}
