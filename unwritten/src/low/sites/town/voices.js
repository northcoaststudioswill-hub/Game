// What the drowned town sounds like: built on the Sound object's own voices (core/audio.js _out, _tone, _noise), so
// audio.js is untouched. Every call is safe without audio.

const ok = (S) => S && S.ready && typeof S._out === 'function';
const V = (gain, f) => (S, pos, k = 1) => { if (!ok(S)) return; const o = S._out(pos, gain * k); if (o) f(S, o, k); };

/** A breath of the lake against the shore. */
export const lap = V(0.3, (S, o) => { S._noise(o, { dur: 0.9, type: 'bandpass', freq: 520 + Math.random() * 260, q: 0.8, gain: 0.07, attack: 0.3, sweep: 0.7, brown: true }); if (Math.random() < 0.5) S._tone(o, { t: 0.3 + Math.random() * 0.3, freq: 420 + Math.random() * 260, dur: 0.08, gain: 0.014, attack: 0.004, glide: 1.5 }); });
/** Water running in the gutter, or over a lip. Called about twice a second while he is near it. */
export const run = V(0.3, (S, o) => { S._noise(o, { dur: 0.8, type: 'bandpass', freq: 1500 + Math.random() * 700, q: 0.9, gain: 0.035, attack: 0.2 }); S._tone(o, { t: Math.random() * 0.4, freq: 700 + Math.random() * 900, dur: 0.05, gain: 0.012, attack: 0.003, glide: 1.5 }); });
/** A stone board lifted out of its groove and let down in another. */
export const board = V(0.7, (S, o) => { S._noise(o, { dur: 0.3, type: 'bandpass', freq: 700, q: 1.6, gain: 0.14, attack: 0.04, sweep: 1.3 }); S._noise(o, { t: 0.55, dur: 0.05, type: 'lowpass', freq: 900, q: 0.9, gain: 0.35, attack: 0.002, brown: true }); S._tone(o, { t: 0.55, freq: 210, dur: 0.14, gain: 0.1, glide: 0.85 }); });
/** The trough taking the weight: cords and wood drawing tight. */
export const creak = V(0.8, (S, o) => { for (let i = 0; i < 4; i++) S._noise(o, { t: i * 0.16 + Math.random() * 0.08, dur: 0.1, type: 'bandpass', freq: 260 + i * 40 + Math.random() * 60, q: 9, gain: 0.12, attack: 0.02, sweep: 1.25 }); });
/** The peg knocked out. */
export const peg = V(1.0, (S, o) => { S._noise(o, { dur: 0.03, type: 'bandpass', freq: 1900, q: 2, gain: 0.35, attack: 0.001 }); S._tone(o, { freq: 330, dur: 0.12, gain: 0.12, glide: 0.8 }); S._noise(o, { t: 0.4, dur: 0.02, type: 'bandpass', freq: 2300, q: 2, gain: 0.12, attack: 0.001 }); });
/** The wheel's teeth going by. */
export const ratchet = V(0.6, (S, o) => { S._noise(o, { dur: 0.02, type: 'bandpass', freq: 1100 + Math.random() * 200, q: 2.4, gain: 0.2, attack: 0.001 }); S._tone(o, { freq: 160, dur: 0.05, gain: 0.05 }); });
/** The great gate coming off its seat: heard through the feet. */
export const gate = V(2.2, (S, o) => { S._tone(o, { freq: 48, dur: 2.4, gain: 0.5, attack: 0.05, glide: 0.8 }); S._noise(o, { dur: 2.2, type: 'lowpass', freq: 260, q: 0.8, gain: 0.6, attack: 0.1, brown: true, sweep: 0.7 }); S._noise(o, { t: 0.2, dur: 0.9, type: 'bandpass', freq: 420, q: 2.2, gain: 0.12, attack: 0.2, sweep: 0.6 }); });
/** The lake going down: a long low rush. Called about once a second. */
export const rush = V(1.6, (S, o, k) => { S._noise(o, { dur: 1.9, type: 'lowpass', freq: 380 + 200 * Math.random(), q: 0.6, gain: 0.32 * k, attack: 0.6, brown: true }); S._noise(o, { dur: 1.6, type: 'bandpass', freq: 1300, q: 0.5, gain: 0.05 * k, attack: 0.5, sweep: 0.8 }); });
/** Water sheeting off roofs and edges near him. */
export const pour = V(0.8, (S, o, k) => { S._noise(o, { dur: 1.4, type: 'bandpass', freq: 2100 + Math.random() * 600, q: 0.5, gain: 0.07 * k, attack: 0.4, sweep: 0.85 }); });
export const drip = V(0.25, (S, o) => { const f = 900 + Math.random() * 900; S._tone(o, { freq: f, dur: 0.07, gain: 0.035, attack: 0.002, glide: 1.7 }); if (Math.random() < 0.4) S._tone(o, { t: 0.13, freq: f * 1.2, dur: 0.05, gain: 0.015, attack: 0.002, glide: 1.6 }); });
/** The weights of a net coming down on water, near enough together. */
export const cast = V(0.55, (S, o, k) => { for (let i = 0; i < 7; i++) { const t = Math.random() * 0.13; S._noise(o, { t, dur: 0.07, type: 'bandpass', freq: 1300 + Math.random() * 1400, q: 1.1, gain: 0.07, attack: 0.002 }); S._tone(o, { t: t + 0.03, freq: 520 + Math.random() * 520, dur: 0.07, gain: 0.02 * k, attack: 0.003, glide: 1.6 }); } S._noise(o, { t: 0.05, dur: 0.6, type: 'highpass', freq: 2600, q: 0.6, gain: 0.02, attack: 0.05 }); });
/** A cup dipped and set down on stone. */
export const cup = V(0.7, (S, o) => { S._tone(o, { freq: 520, dur: 0.25, gain: 0.05, attack: 0.02, glide: 1.7 }); S._noise(o, { dur: 0.4, type: 'bandpass', freq: 1200, q: 1.1, gain: 0.05, attack: 0.05 }); S._tone(o, { t: 0.75, freq: 1174, dur: 1.6, gain: 0.05, attack: 0.002 }); S._tone(o, { t: 0.75, freq: 1174 * 2.41, dur: 0.6, gain: 0.014, attack: 0.001 }); S._noise(o, { t: 0.75, dur: 0.01, type: 'bandpass', freq: 3000, q: 2, gain: 0.08, attack: 0.0005 }); });

// ---- the keeper
/** One of its feet set down on wet stone. */
export const foot = V(0.9, (S, o, k) => { S._tone(o, { freq: 72, dur: 0.2, gain: 0.34, glide: 0.6 }); S._noise(o, { dur: 0.1, type: 'lowpass', freq: 500, q: 0.8, gain: 0.4, attack: 0.002, brown: true }); S._noise(o, { t: 0.02, dur: 0.3, type: 'bandpass', freq: 1700, q: 0.6, gain: 0.09 * k, attack: 0.02, sweep: 0.6 }); });
export const grind = V(0.8, (S, o) => { S._noise(o, { dur: 0.7, type: 'bandpass', freq: 340, q: 1.8, gain: 0.22, attack: 0.1, sweep: 1.4, brown: true }); });
/** The slab wound up a tooth. */
export const click = V(0.9, (S, o, k) => { S._noise(o, { dur: 0.02, type: 'bandpass', freq: 1500 + 500 * k, q: 3, gain: 0.3, attack: 0.0008 }); S._tone(o, { freq: 240 + 120 * k, dur: 0.06, gain: 0.1 }); });
/** The pawl let go: a dry crack, a beat before the slab lands. */
export const letgo = V(1.1, (S, o) => { S._noise(o, { dur: 0.03, type: 'bandpass', freq: 2600, q: 2, gain: 0.4, attack: 0.0005 }); S._noise(o, { t: 0.02, dur: 0.3, type: 'bandpass', freq: 900, q: 3, gain: 0.14, attack: 0.01, sweep: 0.5 }); });
export const slam = V(1.6, (S, o) => { S._tone(o, { freq: 58, dur: 0.5, gain: 0.7, glide: 0.5 }); S._noise(o, { dur: 0.3, type: 'lowpass', freq: 700, q: 0.7, gain: 0.7, attack: 0.002, brown: true }); S._noise(o, { t: 0.03, dur: 0.9, type: 'bandpass', freq: 1900, q: 0.5, gain: 0.16, attack: 0.02, sweep: 0.6 }); });
export const surge = V(1.3, (S, o) => { S._noise(o, { dur: 1.7, type: 'bandpass', freq: 700, q: 0.5, gain: 0.3, attack: 0.25, sweep: 1.3 }); S._noise(o, { dur: 1.5, type: 'lowpass', freq: 400, q: 0.6, gain: 0.4, attack: 0.2, brown: true }); });
export const knock = V(0.9, (S, o, k) => { S._tone(o, { freq: 150 * k, dur: 0.3, gain: 0.22, glide: 0.92 }); S._tone(o, { freq: 393 * k, dur: 0.2, gain: 0.06 }); S._noise(o, { dur: 0.04, type: 'bandpass', freq: 1500, q: 1, gain: 0.3, attack: 0.001 }); });
export const rest = V(1.2, (S, o) => { for (const [t, f] of [[0, 98], [0.5, 147], [1.1, 196]]) { S._tone(o, { t, freq: f, dur: 3.2, gain: 0.12, attack: 0.05 }); S._tone(o, { t, freq: f * 2.01, dur: 1.8, gain: 0.03, attack: 0.05 }); } });
/** The bell in the tower's head: fired clay, low and round, and a little cracked. */
export const bell = V(2.0, (S, o) => { S._noise(o, { dur: 0.02, type: 'bandpass', freq: 1700, q: 1.5, gain: 0.3, attack: 0.001 }); for (const [f, g, d] of [[196, 0.24, 4.2], [198.3, 0.12, 3.6], [470, 0.10, 2.4], [811, 0.05, 1.4], [1290, 0.022, 0.8]]) S._tone(o, { freq: f, dur: d, gain: g, attack: 0.002 }); });
