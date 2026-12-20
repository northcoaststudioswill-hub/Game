// What Ahn-Meru's life sounds like: built on the Sound object's own voices (core/audio.js _out, _tone, _noise),
// so audio.js itself is untouched. Every call is safe without audio (before the first tap, in tests).

const ok = (S) => S && S.ready && typeof S._out === 'function';

/** A witness cone setting its foot down as it rocks along: a tiny high tink of fired clay. */
export function coneTink(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.14 * k); if (!o) return;
  S._tone(o, { freq: 2900 + Math.random() * 500, dur: 0.05, gain: 0.03, attack: 0.001 });
  S._noise(o, { dur: 0.006, type: 'bandpass', freq: 5200, q: 3, gain: 0.03, attack: 0.0005 });
}
/** The cones cooling after dark: the small dry pings of glaze crazing, now one, now two together. */
export function conePing(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.16); if (!o) return;
  const f = 3600 + Math.random() * 1800;
  S._tone(o, { freq: f, dur: 0.09, gain: 0.025, attack: 0.001 });
  if (Math.random() < 0.4) S._tone(o, { t: 0.04 + Math.random() * 0.05, freq: f * 1.13, dur: 0.06, gain: 0.018, attack: 0.001 });
}
/** A stilt's three points on the ground, one after another: tick-tick-tick. */
export function stiltTicks(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.12 * k); if (!o) return;
  for (let i = 0; i < 3; i++) S._noise(o, { t: i * 0.028, dur: 0.005, type: 'bandpass', freq: 3800 + i * 300 + Math.random() * 300, q: 5, gain: 0.05, attack: 0.0004 });
}
/** A stilt tumbled over in a gust: a little clatter of points. */
export function stiltClatter(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.16); if (!o) return;
  for (let i = 0; i < 5; i++) S._noise(o, { t: i * 0.05 + Math.random() * 0.02, dur: 0.006, type: 'bandpass', freq: 2600 + Math.random() * 1600, q: 4, gain: 0.05 / (1 + i * 0.4), attack: 0.0004 });
}
/** One of the Setter's three feet coming down: a heavy hollow knock of fired clay on the floor. */
export function setterStep(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.6 * k); if (!o) return;
  S._noise(o, { dur: 0.09, type: 'lowpass', freq: 380, q: 0.9, gain: 0.34, attack: 0.002, brown: true });
  S._tone(o, { freq: 132 + Math.random() * 14, dur: 0.14, gain: 0.08, attack: 0.002, glide: 0.85 });
}
/** Its arms drawn back for a stroke: clay grinding in the shoulder, a rising breath. */
export function setterDraw(S, pos, low = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.5); if (!o) return;
  S._noise(o, { dur: 0.5, type: 'bandpass', freq: low ? 260 : 520, q: 2.2, gain: 0.08, attack: 0.22, sweep: low ? 1.3 : 1.9 });
}
/** The stroke decided. Bright for one that can be turned; for one that cannot, a low rasp of clay on clay. */
export function setterTell(S, pos, pressed = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.7); if (!o) return;
  if (!pressed) { S._tone(o, { freq: 1480, dur: 0.12, gain: 0.05, attack: 0.001 }); S._noise(o, { dur: 0.01, type: 'bandpass', freq: 3400, q: 3, gain: 0.07, attack: 0.0005 }); }
  else { S._noise(o, { dur: 0.32, type: 'bandpass', freq: 190, q: 1.4, gain: 0.16, attack: 0.02, brown: true }); S._tone(o, { freq: 74, dur: 0.3, gain: 0.07, attack: 0.02 }); }
}
/** A peel through the air. */
export function setterSwish(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.5); if (!o) return;
  S._noise(o, { dur: 0.28, type: 'bandpass', freq: 900, q: 0.9, gain: 0.11, attack: 0.05, sweep: 0.6 });
}
/** A peel meeting something (a piece in a row, the floor, him): a flat dull clack of fired clay. */
export function setterClack(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.7 * k); if (!o) return;
  S._noise(o, { dur: 0.03, type: 'bandpass', freq: 1300, q: 1.5, gain: 0.3 * k, attack: 0.0008 });
  S._tone(o, { freq: 310 + Math.random() * 40, dur: 0.09, gain: 0.07 * k, attack: 0.001 });
}
/** Something set down in a row: a careful dull knock and the small ring of the stilt under it. */
export function setterSet(S, pos, hard = false) {
  if (!ok(S)) return; const o = S._out(pos, hard ? 0.9 : 0.45); if (!o) return;
  S._noise(o, { dur: hard ? 0.12 : 0.05, type: 'lowpass', freq: hard ? 300 : 700, q: 0.8, gain: hard ? 0.5 : 0.18, attack: 0.002, brown: hard });
  S._tone(o, { t: 0.01, freq: 1760 + Math.random() * 120, dur: 0.25, gain: hard ? 0.02 : 0.035, attack: 0.001 });
}
/** The peels shifting their grip under him: a dry scrape and a click. */
export function setterShift(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.5); if (!o) return;
  S._noise(o, { dur: 0.06, type: 'bandpass', freq: 1800, q: 1.2, gain: 0.08, attack: 0.004 });
  S._noise(o, { t: 0.06, dur: 0.006, type: 'bandpass', freq: 3100, q: 4, gain: 0.1, attack: 0.0005 });
}
/** Its last piece set: a knock, and the stilt under it ringing a long while. */
export function setterLast(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.0); if (!o) return;
  S._noise(o, { dur: 0.06, type: 'lowpass', freq: 600, q: 0.8, gain: 0.2, attack: 0.002 });
  S._tone(o, { t: 0.01, freq: 1318, dur: 4.5, gain: 0.04, attack: 0.002 });
  S._tone(o, { t: 0.01, freq: 1318 * 2.76, dur: 1.6, gain: 0.012, attack: 0.002 });
}
/** The bungs coming down: box after box of fired clay onto the floor. */
export function bungsFall(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.2); if (!o) return;
  for (let i = 0; i < 14; i++) {
    const t = 0.1 + i * 0.11 + Math.random() * 0.08;
    S._noise(o, { t, dur: 0.08, type: 'lowpass', freq: 500 + Math.random() * 400, q: 0.8, gain: 0.25 / (1 + i * 0.12), attack: 0.002, brown: true });
    S._tone(o, { t, freq: 180 + Math.random() * 120, dur: 0.18, gain: 0.05, attack: 0.002 });
  }
}
