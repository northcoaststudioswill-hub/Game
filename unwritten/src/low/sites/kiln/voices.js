// What the kiln and its Stoker sound like: built on the Sound object's own voices (core/audio.js), as the pug-mill's
// are (pits/life/voices.js). Every call is safe without audio.

const ok = (S) => S && S.ready && typeof S._out === 'function';

/** The draught rising below him before a breath comes: a low roar opening, over `secs`. */
export function breathRise(S, pos, k = 1, secs = 1.2) {
  if (!ok(S)) return; const o = S._out(pos, 0.8 * k); if (!o) return;
  S._noise(o, { dur: secs + 0.25, type: 'bandpass', freq: 130, q: 0.8, gain: 0.3, attack: secs * 0.9, sweep: 2.6, brown: true });
  S._tone(o, { freq: 46, dur: secs + 0.3, gain: 0.07, attack: secs * 0.8, glide: 1.35 });
}
/** The breath going by: the flues taking it, a dull whump and a long tearing. */
export function breathWhump(S, pos, k = 1, secs = 1.1) {
  if (!ok(S)) return; const o = S._out(pos, 1.0 * k); if (!o) return;
  S._noise(o, { dur: 0.22, type: 'lowpass', freq: 210, q: 0.9, gain: 0.5, attack: 0.01, brown: true });
  S._noise(o, { dur: secs, type: 'bandpass', freq: 520, q: 0.5, gain: 0.2, attack: 0.05, sweep: 0.5, brown: true });
}
/** The pole swinging over: timber and rope taking the weight. k: how fast. */
export function poleCreak(S, pos, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.6 * k); if (!o) return;
  for (let i = 0; i < 4; i++) S._noise(o, { t: i * 0.07 + Math.random() * 0.03, dur: 0.05, type: 'bandpass', freq: 380 + Math.random() * 260, q: 7, gain: 0.12, attack: 0.004 });
  S._tone(o, { freq: 74, dur: 0.4, gain: 0.05, attack: 0.05, glide: 1.25 });
}
/** The fork come down on brick. */
export function forkFall(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.2); if (!o) return;
  S._noise(o, { dur: 0.2, type: 'lowpass', freq: 380, q: 0.8, gain: 0.6, attack: 0.002, brown: true });
  S._tone(o, { freq: 212, dur: 0.5, gain: 0.07, attack: 0.001, glide: 0.98 }); S._tone(o, { freq: 571, dur: 0.32, gain: 0.03, attack: 0.001 });
}
/** The fork dragged round over the floor: a long scrape. */
export function forkScrape(S, pos, secs = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.8); if (!o) return;
  S._noise(o, { dur: secs, type: 'bandpass', freq: 1150, q: 2.2, gain: 0.12, attack: 0.12, sweep: 0.8 });
  S._noise(o, { dur: secs, type: 'lowpass', freq: 260, q: 0.8, gain: 0.16, attack: 0.1, brown: true });
}
/** A forkful of coals let go. */
export function coalsThrown(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.8); if (!o) return;
  S._noise(o, { dur: 0.35, type: 'bandpass', freq: 700, q: 0.8, gain: 0.2, attack: 0.03, sweep: 1.9, brown: true });
}
/** Coals landing: a spill of small dry knocks. */
export function coalsLand(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._noise(o, { dur: 0.18, type: 'lowpass', freq: 600, q: 0.7, gain: 0.35, attack: 0.002, brown: true });
  for (let i = 0; i < 5; i++) S._tone(o, { t: 0.03 + i * 0.05 + Math.random() * 0.03, freq: 900 + Math.random() * 900, dur: 0.05, gain: 0.02, attack: 0.001 });
}
/** Wood let into the hearth, and the hearth taking it. */
export function hearthFed(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  for (let i = 0; i < 3; i++) S._noise(o, { t: i * 0.09, dur: 0.07, type: 'lowpass', freq: 500, q: 1.2, gain: 0.3, attack: 0.002, brown: true });
  S._noise(o, { t: 0.25, dur: 1.2, type: 'bandpass', freq: 200, q: 0.7, gain: 0.22, attack: 0.9, sweep: 2.4, brown: true });
}
/** The hearth throwing its heat out along the floor. */
export function hearthFlare(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.3); if (!o) return;
  S._noise(o, { dur: 0.3, type: 'lowpass', freq: 160, q: 0.9, gain: 0.7, attack: 0.006, brown: true });
  S._noise(o, { dur: 1.1, type: 'bandpass', freq: 420, q: 0.5, gain: 0.26, attack: 0.04, sweep: 0.5, brown: true });
}
/** The clay weight struck: a full dull ring; open: it gives. */
export function weightStruck(S, pos, open = false) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._noise(o, { dur: 0.06, type: 'lowpass', freq: 700, q: 1, gain: 0.3, attack: 0.001, brown: true });
  S._tone(o, { freq: open ? 141 : 176, dur: open ? 0.7 : 0.3, gain: 0.1, attack: 0.001, glide: 0.97 }); S._tone(o, { freq: open ? 392 : 480, dur: 0.3, gain: 0.035, attack: 0.001 });
}
/** A damper let go: a slab down its slot onto its sill, and the draught choked off. */
export function damperFall(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.3); if (!o) return;
  S._noise(o, { dur: 0.3, type: 'bandpass', freq: 900, q: 1.8, gain: 0.14, attack: 0.1, sweep: 0.7 });
  S._noise(o, { t: 0.28, dur: 0.3, type: 'lowpass', freq: 240, q: 0.9, gain: 0.7, attack: 0.002, brown: true });
  S._noise(o, { t: 0.34, dur: 1.6, type: 'bandpass', freq: 420, q: 0.8, gain: 0.16, attack: 0.02, sweep: 0.25, brown: true });
}
/** A slab going up in its grooves. */
export function slabLift(S, pos, secs = 2) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  S._noise(o, { dur: secs, type: 'lowpass', freq: 300, q: 1.1, gain: 0.22, attack: 0.15, brown: true });
}
/** The last of it: the draught let all the way out. */
export function lastBreath(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 1.3); if (!o) return;
  S._noise(o, { dur: 6, type: 'bandpass', freq: 420, q: 0.5, gain: 0.3, attack: 0.8, sweep: 0.22, brown: true });
  S._tone(o, { freq: 61, dur: 5.5, gain: 0.08, attack: 0.6, glide: 0.62 });
}
/** Glaze cooling: one small clear ping. */
export function glazePing(S, pos) {
  if (!ok(S)) return; const o = S._out(pos, 0.5); if (!o) return; const f = 1300 + Math.random() * 1900;
  S._tone(o, { freq: f, dur: 0.5, gain: 0.02, attack: 0.001 }); S._tone(o, { freq: f * 2.71, dur: 0.18, gain: 0.007, attack: 0.001 });
}
/** Resting at the fire-mouth: the front of the kiln ticking, a warm low fifth. */
export function restSound(S, pos, first) {
  if (!ok(S)) return; const o = S._out(pos, 0.9); if (!o) return;
  for (const [f, g, t] of [[98, 0.09, 0], [146.8, 0.06, 0.12], [220, first ? 0.04 : 0.02, 0.3]]) S._tone(o, { t, freq: f, dur: first ? 4 : 2.2, gain: g, attack: 0.25 });
  for (let i = 0; i < 4; i++) S._tone(o, { t: 0.3 + i * 0.37, freq: 1500 + Math.random() * 1400, dur: 0.25, gain: 0.012, attack: 0.001 });
}
/** The wind gone up through a cold chamber: a pot's mouth blown across. i: which (0 the lowest); 6 is the stack. */
export function flueNote(S, pos, i, k = 1) {
  if (!ok(S)) return; const o = S._out(pos, 0.9 * k); if (!o) return; const f = [65.4, 87.3, 98, 116.5, 130.8, 174.6, 49][i] || 98;
  S._noise(o, { dur: 1.5, type: 'bandpass', freq: f * 2, q: 9, gain: 0.34, attack: 0.35, brown: true }); S._tone(o, { freq: f, dur: 1.7, gain: 0.06, attack: 0.4, glide: 0.985 }); S._tone(o, { freq: f * 3.01, dur: 1.0, gain: 0.008, attack: 0.4 });
}
