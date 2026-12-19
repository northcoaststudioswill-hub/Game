// What the Descent's life sounds like: built on the Sound object's own voices (core/audio.js _out, _tone,
// _noise), so audio.js itself is untouched. Every call is safe without audio (before the first tap, in tests).
//
// MERGE: these can move into audio.js beside shimTap and tallyCount if the parts want them there.

const ok = (S) => S && S.ready && typeof S._out === 'function';

/** A pace-frame's foot set down: a small dry knock of clay on hard ground, with a grit of sand under it. */
export function paceTock(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.22 * k); if (!o) return;
  const f = 640 + Math.random() * 120;
  S._tone(o, { freq: f, dur: 0.06, gain: 0.05, attack: 0.002 });
  S._noise(o, { dur: 0.012, type: 'bandpass', freq: 2600, q: 2, gain: 0.05, attack: 0.001 });
  S._noise(o, { t: 0.01, dur: 0.05, type: 'highpass', freq: 3800, q: 0.7, gain: 0.02, attack: 0.002 });
}
/** Its legs shut together at the knuckle: two quick clicks, the second higher. */
export function paceFold(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.25); if (!o) return;
  for (let i = 0; i < 2; i++) S._noise(o, { t: i * 0.05, dur: 0.006, type: 'bandpass', freq: 2300 + i * 700, q: 4, gain: 0.08, attack: 0.0005 });
}
/** A frame lying down flat, or getting up: a light clatter of clay on the ground. */
export function paceClatter(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.22); if (!o) return;
  for (let i = 0; i < 3; i++) S._noise(o, { t: i * 0.07 + Math.random() * 0.02, dur: 0.01, type: 'bandpass', freq: 1500 + Math.random() * 900, q: 3, gain: 0.06 / (i + 1), attack: 0.0005 });
}
/** A cramp dropping into its socket: a short grind of stone on stone and a click as it seats. */
export function crampSeat(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.24); if (!o) return;
  S._noise(o, { dur: 0.07, type: 'bandpass', freq: 900, q: 1.4, gain: 0.04, attack: 0.01, sweep: 1.6 });
  S._noise(o, { t: 0.075, dur: 0.006, type: 'bandpass', freq: 2900, q: 4, gain: 0.09, attack: 0.0005 });
  S._tone(o, { t: 0.075, freq: 1150, dur: 0.03, gain: 0.012 });
}
/** The joints working under the cramps: a low dry creak. */
export function crampCreak(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.2 * k); if (!o) return;
  const f = 320 + Math.random() * 160;
  for (let i = 0; i < 5; i++) S._noise(o, { t: i * 0.035 + Math.random() * 0.01, dur: 0.02, type: 'bandpass', freq: f * (1 + i * 0.04), q: 6, gain: 0.05, attack: 0.002 });
}
/** A cramp's corner scraping round on the wall top. */
export function crampScrape(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.1); if (!o) return;
  S._noise(o, { dur: 0.04, type: 'bandpass', freq: 3400, q: 1.5, gain: 0.03, attack: 0.004 });
}
/** The Striker's foot coming down: a dull heavy knock of stone on the floor. */
export function strikerThud(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.8 * k); if (!o) return;
  S._noise(o, { dur: 0.12, type: 'lowpass', freq: 260, q: 0.8, gain: 0.5, attack: 0.002, brown: true });
  S._tone(o, { freq: 78, dur: 0.18, gain: 0.18, attack: 0.003, glide: 0.8 });
}
/**
 * The Striker's head meeting something: a low clay note with its overtone (the floor, a stone: short and dull;
 * its own head, at the end: clear and long). `clear` 0..1.
 */
export function strikerNote(S, pos, f = 110, clear = 0) {
  if (!ok(S)) return; const o = S._out(pos, 1.1); if (!o) return;
  const dur = 0.35 + clear * 5.5;
  S._noise(o, { dur: 0.05, type: 'bandpass', freq: 700, q: 1.2, gain: 0.35, attack: 0.001 });
  S._tone(o, { freq: f, dur, gain: 0.16 + clear * 0.06, attack: 0.003 });
  S._tone(o, { freq: f * 2.76, dur: dur * 0.45, gain: 0.05 * (0.4 + clear), attack: 0.003 });
  if (clear > 0) S._tone(o, { freq: f * 1.5, dur: dur * 0.8, gain: 0.04 * clear, attack: 0.02 });
}
/** Its head drawn back for a stroke: the haft's cords creaking, a rising breath. */
export function strikerDraw(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.45); if (!o) return;
  S._noise(o, { dur: 0.5, type: 'bandpass', freq: 420, q: 2.5, gain: 0.08, attack: 0.25, sweep: 1.9 });
}
