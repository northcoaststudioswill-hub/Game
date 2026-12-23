// What the open land sounds like (low/wild.js): the small sounds of what lives there, built on the Sound object's own
// voices (core/audio.js _out, _tone, _noise), and Air, the wind over it. Every call is safe without audio.

const ok = (S) => S && S.ready && typeof S._out === 'function';
const R = Math.random;

// ---------------------------------------------------------------- the drays
/** A roller let down on the ground ahead: a deep wooden knock with the clay tyres' ring in it, felt more than heard. */
export function dropKnock(S, pos, k = 1, night = 0) {
  if (!ok(S)) return; const o = S._out(pos, 2.2 * k); if (!o) return; const f = 70 + R() * 9;
  S._tone(o, { freq: f, dur: 0.34, gain: 0.3, attack: 0.003, glide: 0.72 });
  S._noise(o, { dur: 0.13, type: 'lowpass', freq: 460, q: 0.9, gain: 0.34, attack: 0.002, brown: true });
  S._tone(o, { t: 0.004, freq: 318 + R() * 30, dur: 0.16, gain: 0.05, attack: 0.001 });
  S._tone(o, { t: 0.15, freq: f * 1.5, dur: 0.16, gain: 0.07 * (1 - 0.4 * night), attack: 0.003, glide: 0.8 });
}
/** The fired discs along its sides, knocking on each other. */
export function discClack(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.5 * k); if (!o) return;
  for (let i = 0, n = 2 + (R() * 2 | 0); i < n; i++) { const t = 0.06 + i * (0.07 + R() * 0.09), f = [1046, 1244, 932, 1397][(R() * 4) | 0] * (0.99 + R() * 0.02); S._noise(o, { t, dur: 0.008, type: 'bandpass', freq: 3200, q: 2, gain: 0.05, attack: 0.0006 }); S._tone(o, { t, freq: f, dur: 0.2, gain: 0.022, attack: 0.001 }); S._tone(o, { t, freq: f * 2.71, dur: 0.06, gain: 0.008, attack: 0.001 }); }
}
/** Wood under a load that is not there. */
export function bedCreak(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.45); if (!o) return; const f = 190 + R() * 90;
  for (let i = 0; i < 7; i++) S._noise(o, { t: i * (0.045 + R() * 0.02), dur: 0.02, type: 'bandpass', freq: f * (1 + i * 0.05), q: 9, gain: 0.16, attack: 0.002 });
}
// ---------------------------------------------------------------- the whisks and the riddles
/** One stroke of a whisk over stone, or over his feet. */
export function whiskStroke(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.32 * k); if (!o) return;
  S._noise(o, { dur: 0.16, type: 'bandpass', freq: 3300 + R() * 900, q: 0.9, gain: 0.1, attack: 0.05, sweep: 1.35 });
}
/** Its cap knocked on a flag, twice, to clear it; or its cap on the ground as it goes over. */
export function whiskTock(S, pos, n = 2) {
  if (!ok(S)) return; const o = S._out(pos, 0.3); if (!o) return;
  for (let i = 0; i < n; i++) { S._noise(o, { t: i * 0.17, dur: 0.01, type: 'bandpass', freq: 2300, q: 3, gain: 0.1, attack: 0.0006 }); S._tone(o, { t: i * 0.17, freq: 760 + i * 40 + R() * 40, dur: 0.07, gain: 0.04, attack: 0.001 }); }
}
/** Sand shaken through a riddle: three quick shakes and the fall of it. */
export function riddleShake(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.42 * k); if (!o) return;
  for (let i = 0; i < 4; i++) S._noise(o, { t: i * 0.19, dur: 0.09, type: 'bandpass', freq: 5200 + (i & 1) * 700, q: 1.1, gain: 0.05, attack: 0.03 });
  S._noise(o, { t: 0.1, dur: 1.1, type: 'highpass', freq: 5600, q: 0.6, gain: 0.022, attack: 0.2 });
}
/** Its rim dipped along a crest for more. */
export function riddleScoop(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.4); if (!o) return;
  S._noise(o, { dur: 0.4, type: 'bandpass', freq: 1500, q: 0.8, gain: 0.08, attack: 0.1, sweep: 1.5 });
}
// ---------------------------------------------------------------- the screeds
/** It has seen him: both ends of the board knocked down on the ground, one after the other. */
export function screedKnock(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 1.0 * k); if (!o) return;
  for (const t of [0, 0.24]) { S._noise(o, { t, dur: 0.05, type: 'bandpass', freq: 900, q: 1.4, gain: 0.3, attack: 0.001 }); S._tone(o, { t, freq: t ? 176 : 154, dur: 0.24, gain: 0.2, attack: 0.002, glide: 0.86 }); }
}
/** Leaning back to run: the ground hums under its edge, rising. */
export function screedHum(S, pos, dur = 0.65) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._tone(o, { freq: 92, dur, gain: 0.15, attack: dur * 0.8, glide: 1.7 }); S._tone(o, { freq: 138.6, dur, gain: 0.07, attack: dur * 0.8, glide: 1.7 });
  S._noise(o, { dur, type: 'bandpass', freq: 1500, q: 1.5, gain: 0.09, attack: dur * 0.7, sweep: 1.8 });
}
/** The run: a long scrape. */
export function screedRun(S, pos, dur = 1) {
  if (!ok(S)) return; const o = S._out(pos, 1.0); if (!o) return;
  S._noise(o, { dur, type: 'bandpass', freq: 760, q: 0.7, gain: 0.3, attack: 0.04, sweep: 0.7 }); S._noise(o, { dur, type: 'lowpass', freq: 200, q: 0.8, gain: 0.4, attack: 0.05, brown: true });
}
/** An end planted: a dull bite into the ground. */
export function screedPlant(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.0); if (!o) return;
  S._tone(o, { freq: 112, dur: 0.16, gain: 0.3, attack: 0.002, glide: 0.6 }); S._noise(o, { dur: 0.1, type: 'lowpass', freq: 700, q: 0.8, gain: 0.35, attack: 0.002, brown: true });
}
/** Up on its end, standing: old wood taking its own weight. */
export function screedRear(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  for (let i = 0; i < 11; i++) S._noise(o, { t: i * 0.055, dur: 0.03, type: 'bandpass', freq: 260 + i * 26, q: 8, gain: 0.2, attack: 0.003 });
}
/** Down flat. */
export function screedFall(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 1.5 * k); if (!o) return;
  S._tone(o, { freq: 74, dur: 0.4, gain: 0.5, attack: 0.002, glide: 0.5 }); S._noise(o, { dur: 0.2, type: 'lowpass', freq: 640, q: 0.7, gain: 0.5, attack: 0.002, brown: true }); S._noise(o, { t: 0.05, dur: 0.5, type: 'bandpass', freq: 2400, q: 0.6, gain: 0.08, attack: 0.03 });
}
/** Its joint going: a crack along the grain. */
export function screedCrack(S, pos, all = false) {
  if (!ok(S)) return; const o = S._out(pos, 1.0); if (!o) return;
  S._noise(o, { dur: 0.03, type: 'highpass', freq: 1800, q: 0.7, gain: 0.35, attack: 0.0006 }); S._tone(o, { freq: 340, dur: 0.12, gain: 0.12, attack: 0.001, glide: 0.6 });
  if (all) for (let i = 1; i < 5; i++) S._noise(o, { t: i * 0.09 + R() * 0.05, dur: 0.03, type: 'bandpass', freq: 1400 - i * 150, q: 1.6, gain: 0.2, attack: 0.001 });
}
// ---------------------------------------------------------------- far off
/** Something a long way away, by day or by night; dir: the way it is heard from. */
function farOff(S, night) {
  const L = S.listener, a = R() * 6.283, d = 26 + R() * 30, pos = { x: L.x + Math.cos(a) * d, y: L.y, z: L.z + Math.sin(a) * d }, k = R();
  const o = S._out(pos, night > 0.5 ? 0.85 : 0.7); if (!o) return;
  if (night > 0.5) {
    if (k < 0.6) { const f = [220, 246.9, 293.7, 196][(R() * 4) | 0]; S._tone(o, { freq: f, dur: 3.4, gain: 0.06, attack: 0.02 }); S._tone(o, { freq: f * 2.76, dur: 1.1, gain: 0.014, attack: 0.01 }); S._tone(o, { t: 0.02, freq: f * 1.004, dur: 3, gain: 0.03, attack: 0.3 }); }   // a road post giving up the day's heat
    else for (let i = 0, n = 2 + (R() * 3 | 0); i < n; i++) S._noise(o, { t: i * (0.3 + R() * 0.5), dur: 0.012, type: 'bandpass', freq: 2700 + R() * 900, q: 4, gain: 0.12, attack: 0.0006 });   // flags cooling
  } else if (k < 0.5) { S._noise(o, { dur: 2.2, type: 'bandpass', freq: 420, q: 1.2, gain: 0.07, attack: 0.9, brown: true, sweep: 0.7 }); S._noise(o, { t: 0.5, dur: 1.2, type: 'bandpass', freq: 1900, q: 0.8, gain: 0.018, attack: 0.5 }); }   // sand going down a dune's steep side
  else { for (let i = 0; i < 2; i++) S._tone(o, { t: i * 0.5, freq: 150 - i * 12, dur: 0.22, gain: 0.07, attack: 0.004, glide: 0.8 }); }                       // stone on stone, twice
}

/** The wind over the open land: a wide low breath, what it does in the grass near him, the cup-reeds' note, and the
 *  dust front's roar, heard long before it comes. Its nodes are made when first wanted and let go when he leaves. */
export class Air {
  constructor() { this.n = null; this.t = 0; this.far = 6; }
  _make(S) {
    const c = S.ctx, loop = (buf, type, f, q) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(F); F.connect(g); g.connect(S.master); s.start(0, R() * 1.8); return { s, f: F, g }; };
    this.n = { wide: loop(S.brown, 'bandpass', 170, 0.5), grass: loop(S.noise, 'bandpass', 3600, 0.8), reedA: loop(S.noise, 'bandpass', 196, 34), reedB: loop(S.noise, 'bandpass', 293.7, 34), roar: loop(S.brown, 'lowpass', 180, 0.7), hiss: loop(S.noise, 'bandpass', 5200, 0.6) };
  }
  stop() { if (!this.n) return; for (const k in this.n) { try { this.n[k].s.stop(); } catch (e) { /* stopped */ } this.n[k].g.disconnect(); } this.n = null; }
  /** w: the Wild (gust, dust, night, growth's near and reedNear); k 0..1 how far into the country; front 0..1 how near the dust stands. */
  update(dt, S, w, k, front, hush) {
    if (!ok(S) || !S.master) return; if (k < 0.01) { if (this.n) this.stop(); return; }
    if (!this.n) this._make(S);
    const N = this.n, t = S.ctx.currentTime, g = w.blow, a = (this.t += dt), D = w.dust, nt = w.night; if ((this._ct = (this._ct || 0) - dt) > 0) return; this._ct = 0.05;
    const br = 0.7 + 0.3 * Math.sin(a * 0.37) * Math.sin(a * 0.11 + 1), q = (1 - 0.75 * hush) * k;
    N.wide.g.gain.setTargetAtTime((0.05 + 0.2 * g) * br * q * (1 - 0.35 * nt), t, 0.5); N.wide.f.frequency.setTargetAtTime(130 + 150 * g - 40 * nt, t, 0.5);
    N.grass.g.gain.setTargetAtTime((0.002 + 0.034 * g * g) * (0.15 + w.growth.near) * q, t, 0.25); N.grass.f.frequency.setTargetAtTime(2900 + 1500 * g, t, 0.3);
    const re = w.growth.reedNear * Math.max(0, g - 0.22) * q;
    N.reedA.g.gain.setTargetAtTime(re * 0.9, t, 0.5); N.reedB.g.gain.setTargetAtTime(re * Math.max(0, g - 0.45) * 1.2, t, 0.6); N.reedA.f.frequency.setTargetAtTime(194 + 5 * g, t, 0.6);
    N.roar.g.gain.setTargetAtTime((0.55 * front * front * (1 - 0.4 * D) + 0.3 * D) * k, t, 0.6); N.roar.f.frequency.setTargetAtTime(110 + 330 * Math.max(D, front * 0.4), t, 0.6);
    N.hiss.g.gain.setTargetAtTime(0.05 * D * (0.7 + 0.3 * Math.sin(a * 3.7) * Math.sin(a * 1.3)) * k, t, 0.3);
    if (D < 0.1 && (this.far -= 0.05) <= 0) { this.far = (nt > 0.5 ? 6 : 9) + R() * 13; farOff(S, nt); }
  }
}
