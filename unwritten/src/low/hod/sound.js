// What the Hod sounds like: felt first, then heard. Safe without audio (core/audio.js _out, _tone, _noise).
const ok = (S) => S && S.ready && typeof S._out === 'function', R = Math.random;
/** A foot put down. */
export function tread(S, p, k = 1) { if (!ok(S)) return; const o = S._out(p, 5.5 * k); if (!o) return; const f = 41 + R() * 5;
  S._tone(o, { freq: f, dur: 0.7, gain: 0.55, attack: 0.004, glide: 0.62 }); S._noise(o, { dur: 0.34, type: 'lowpass', freq: 240, q: 0.7, gain: 0.7, attack: 0.004, brown: true }); S._noise(o, { t: 0.05, dur: 0.9, type: 'bandpass', freq: 1900, q: 0.5, gain: 0.035, attack: 0.08 }); }
/** Rock dragged over rock: a leg taken up, a bed sliding. */
export function grind(S, p, dur = 0.8, k = 1) { if (!ok(S)) return; const o = S._out(p, 2.6 * k); if (!o) return;
  S._noise(o, { dur, type: 'bandpass', freq: 210, q: 1.6, gain: 0.35, attack: dur * 0.3, brown: true, sweep: 1.5 }); S._noise(o, { dur: dur * 0.9, type: 'bandpass', freq: 880, q: 0.8, gain: 0.045, attack: dur * 0.4 }); }
/** Its voice, if it is one: the hollow of it, breathing out. low: 0 a question .. 1 hurt. */
export function groan(S, p, k = 1, low = 0) { if (!ok(S)) return; const o = S._out(p, 5 * k); if (!o) return; const f = 62 - 14 * low, d = 1.7 + low;
  S._tone(o, { freq: f, dur: d, gain: 0.32, attack: 0.35, glide: low ? 0.72 : 1.18 }); S._tone(o, { freq: f * 1.505, dur: d * 0.85, gain: 0.14, attack: 0.45, glide: low ? 0.7 : 1.2 }); S._tone(o, { freq: f * 3.01, dur: d * 0.6, gain: 0.05, attack: 0.5, glide: low ? 0.74 : 1.14 }); S._noise(o, { dur: d * 0.8, type: 'bandpass', freq: 330, q: 5, gain: 0.05, attack: 0.5 }); }
/** One of the pins struck, or (out) drawn. */
export function pin(S, p, out = false) { if (!ok(S)) return; const o = S._out(p, 1.6); if (!o) return;
  for (const [f, g, d] of [[196, 0.24, 1.1], [523, 0.1, 0.8], [1327, 0.05, 0.4]]) S._tone(o, { freq: f * (out ? 0.75 : 1), dur: d * (out ? 1.8 : 1), gain: g, attack: 0.002, glide: out ? 0.8 : 0.97 }); S._noise(o, { dur: 0.05, type: 'bandpass', freq: 1500, q: 1.2, gain: 0.35, attack: 0.001 });
  if (out) S._noise(o, { t: 0.04, dur: 0.5, type: 'bandpass', freq: 520, q: 1.4, gain: 0.3, attack: 0.02, sweep: 0.6 }); }
/** The bed coming down on the ground it was for. */
export function laid(S, p) { if (!ok(S)) return; const o = S._out(p, 8); if (!o) return;
  S._tone(o, { freq: 34, dur: 1.9, gain: 0.8, attack: 0.003, glide: 0.7 }); S._noise(o, { dur: 0.8, type: 'lowpass', freq: 300, q: 0.6, gain: 0.9, attack: 0.003, brown: true }); S._noise(o, { t: 0.1, dur: 2.6, type: 'bandpass', freq: 1500, q: 0.4, gain: 0.05, attack: 0.3 });
  for (const [f, t] of [[196, 0.9], [294, 1.15], [392, 1.5]]) S._tone(o, { t, freq: f, dur: 3.4, gain: 0.05, attack: 0.25 }); }
