// What the Clay Pits' life sounds like: built on the Sound object's own voices (core/audio.js _out, _tone, _noise),
// so audio.js itself is untouched. Every call is safe without audio (before the first tap, in tests).

const ok = (S) => S && S.ready && typeof S._out === 'function';

/** A blade inside the mill going round past its wall: a hollow knock of fired clay through wet clay. `k` louder,
 *  `muffled` from under the water. */
export function millKnock(S, pos, k = 1, muffled = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.45 * k); if (!o) return;
  S._noise(o, { dur: 0.07, type: 'lowpass', freq: muffled ? 220 : 420, q: 1.1, gain: 0.22 * k, attack: 0.003, brown: true });
  S._tone(o, { freq: (muffled ? 92 : 118) + Math.random() * 10, dur: 0.12, gain: 0.06 * k, attack: 0.002, glide: 0.9 });
}
/** Wet clay churned, under it as it goes: a low slurry. */
export function millChurn(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.35 * k); if (!o) return;
  S._noise(o, { dur: 0.4, type: 'lowpass', freq: 300, q: 0.7, gain: 0.09 * k, attack: 0.08, brown: true });
}
/** The column decided: the crank stops dead with a dry click, and the die gives a wet glint of a sound. */
export function millStop(S, pos, muffled = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.7); if (!o) return;
  S._noise(o, { dur: 0.012, type: 'bandpass', freq: muffled ? 1500 : 3000, q: 3, gain: 0.12, attack: 0.0005 });
  S._tone(o, { t: 0.01, freq: muffled ? 760 : 1240, dur: 0.1, gain: muffled ? 0.02 : 0.045, attack: 0.001 });
}
/** A column pushed out of the die: a fat wet shove. */
export function millExtrude(S, pos, long = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.8); if (!o) return;
  S._noise(o, { dur: long ? 2.2 : 0.26, type: 'bandpass', freq: 240, q: 0.9, gain: 0.2, attack: long ? 0.3 : 0.02, brown: true, sweep: 0.7 });
}
/** Its draw: a long wet suck, rising. */
export function millSuck(S, pos, muffled = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.7); if (!o) return;
  S._noise(o, { dur: 0.5, type: 'bandpass', freq: muffled ? 260 : 420, q: 1.6, gain: 0.16, attack: 0.25, sweep: 1.8, brown: true });
}
/** Rocked back for a slap: the crank racing, a grinding whirr. */
export function millWhirr(S, pos, long = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.6); if (!o) return;
  S._noise(o, { dur: long ? 0.65 : 0.5, type: 'bandpass', freq: 520, q: 2.4, gain: 0.08, attack: 0.15, sweep: 1.6 });
}
/** Its foot slapped down on the wet floor, and the water jumping. */
export function millSlap(S, pos, water = false) {
  if (!ok(S)) return; const o = S._out(pos, 1.1); if (!o) return;
  S._noise(o, { dur: 0.16, type: 'lowpass', freq: 520, q: 0.8, gain: 0.5, attack: 0.002, brown: true });
  S._noise(o, { t: 0.02, dur: water ? 0.6 : 0.25, type: 'bandpass', freq: water ? 2200 : 1400, q: 0.6, gain: water ? 0.16 : 0.08, attack: 0.01, sweep: 0.6 });
}
/** A gout of slip coughed up out of the hopper. */
export function millCough(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.6); if (!o) return;
  S._noise(o, { dur: 0.22, type: 'bandpass', freq: 600, q: 1.2, gain: 0.14, attack: 0.03, brown: true, sweep: 1.4 });
}
/** Slip landing: a splat. */
export function slipSplat(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.5); if (!o) return;
  S._noise(o, { dur: 0.12, type: 'lowpass', freq: 900, q: 0.7, gain: 0.25, attack: 0.002, brown: true });
}
/** Held in the clay at its foot, the blade passing: the clay gives with a gulp. */
export function millGulp(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.55); if (!o) return;
  S._noise(o, { dur: 0.1, type: 'bandpass', freq: 330, q: 2.5, gain: 0.2, attack: 0.01, brown: true, sweep: 0.6 });
}
/** It takes in a column lying on the floor, or the whole stack, piece by piece: a long wet pull. */
export function millSwallow(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.6); if (!o) return;
  S._noise(o, { dur: 0.7, type: 'lowpass', freq: 380, q: 0.9, gain: 0.14, attack: 0.1, brown: true, sweep: 0.8 });
}
/** It rushes: the knocking run together into a drone, and spray. */
export function millRush(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._noise(o, { dur: 1.0, type: 'bandpass', freq: 300, q: 1.0, gain: 0.18, attack: 0.08, brown: true });
  S._tone(o, { freq: 68, dur: 0.9, gain: 0.06, attack: 0.08, glide: 1.2 });
}
/** Running down, at the end: knocks further and further apart, and the last one. */
export function millRunDown(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.0); if (!o) return;
  let t = 0; for (let i = 0; i < 9; i++) { t += 0.28 + i * 0.12; S._noise(o, { t, dur: 0.08, type: 'lowpass', freq: 400, q: 1.1, gain: 0.2 / (1 + i * 0.15), attack: 0.003, brown: true }); S._tone(o, { t, freq: 118 - i * 3, dur: 0.14, gain: 0.05, attack: 0.002 }); }
}

/** A plumb bob knocking against the face it hangs by: a small round tock of fired clay on clay. */
export function bobTock(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.16 * k); if (!o) return;
  S._noise(o, { dur: 0.01, type: 'bandpass', freq: 1900 + Math.random() * 400, q: 3, gain: 0.07 * k, attack: 0.0005 });
  S._tone(o, { freq: 880 + Math.random() * 120, dur: 0.06, gain: 0.025 * k, attack: 0.001 });
}
/** A bob's point going into the water: a small plop, and a little ring of sound after. */
export function bobPlop(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.2); if (!o) return;
  S._tone(o, { freq: 640 + Math.random() * 160, dur: 0.07, gain: 0.04, attack: 0.002, glide: 1.6 });
  S._noise(o, { t: 0.02, dur: 0.05, type: 'bandpass', freq: 2600, q: 1.5, gain: 0.03, attack: 0.004 });
}
/** A bob winding its cord up, or paying it out: a dry whir. */
export function bobReel(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.14); if (!o) return;
  S._noise(o, { dur: 0.35, type: 'bandpass', freq: 3200, q: 2, gain: 0.025, attack: 0.05 });
}
/** A ladle scraping along on its bowl. */
export function ladleScrape(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.16 * k); if (!o) return;
  S._noise(o, { dur: 0.06, type: 'bandpass', freq: 1500 + Math.random() * 500, q: 1.4, gain: 0.04 * k, attack: 0.004 });
}
/** A full ladle hopping on its handle's end: a knock and a little slop. */
export function ladleHop(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.16); if (!o) return;
  S._noise(o, { dur: 0.01, type: 'bandpass', freq: 2400, q: 3, gain: 0.05, attack: 0.0005 });
  S._noise(o, { t: 0.02, dur: 0.05, type: 'bandpass', freq: 1200, q: 1.2, gain: 0.02, attack: 0.005 });
}
/** Water poured out of a ladle onto clay. */
export function ladlePour(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.22); if (!o) return;
  S._noise(o, { dur: 0.6, type: 'bandpass', freq: 1700, q: 0.8, gain: 0.05, attack: 0.05, sweep: 0.7 });
}
/** A ladle dipped in the pool: a hollow gulp. */
export function ladleDip(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.2); if (!o) return;
  S._tone(o, { freq: 380 + Math.random() * 80, dur: 0.12, gain: 0.04, attack: 0.004, glide: 1.4 });
  S._noise(o, { dur: 0.12, type: 'bandpass', freq: 900, q: 1, gain: 0.03, attack: 0.01 });
}
