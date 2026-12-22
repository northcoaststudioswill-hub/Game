/** Noises the post makes that nothing else does. S is the game's Sound; all of these are silent when it is. */
const live = (S) => !!S?._live && S.ctx;

/** A pea whistle: two reeds a little apart, and the pea going round. */
export function whistle(S) {
  if (!live(S)) return; const c = S.ctx, t = c.currentTime + 0.02, out = c.createGain(), pea = c.createOscillator(), depth = c.createGain(), am = c.createGain(), hp = c.createBiquadFilter();
  hp.type = 'bandpass'; hp.frequency.value = 2700; hp.Q.value = 1.2; am.gain.value = 0.62; pea.frequency.setValueAtTime(31, t); pea.frequency.linearRampToValueAtTime(24, t + 0.7); depth.gain.value = 0.38; pea.connect(depth).connect(am.gain);
  out.gain.setValueAtTime(0, t); for (const [a, b] of [[0, 0.16], [0.24, 0.52]]) { out.gain.linearRampToValueAtTime(0.13, t + a + 0.02); out.gain.setValueAtTime(0.13, t + a + b - 0.05); out.gain.linearRampToValueAtTime(0, t + a + b); }
  for (const [f, g, w] of [[2480, 0.6, 'sine'], [2655, 0.5, 'sine'], [5100, 0.1, 'triangle']]) { const o = c.createOscillator(), q = c.createGain(); o.type = w; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f, t + 0.05); o.frequency.setValueAtTime(f, t + 0.6); o.frequency.linearRampToValueAtTime(f * 0.97, t + 0.78); q.gain.value = g; o.connect(q).connect(am); o.start(t); o.stop(t + 0.85); }
  am.connect(hp).connect(out).connect(S.mix.near); pea.start(t); pea.stop(t + 0.85); setTimeout(() => out.disconnect(), 1500);
}
/** Knuckles on a door: two, and one. */
export function knock(S) { if (!live(S)) return; const t = S.ctx.currentTime; for (const [d, g] of [[0, 0.5], [0.17, 0.42], [0.5, 0.55]]) { S.fx('uiWood', { t: t + d, gain: g, rate: 0.52 }); S.fx('stepWood', { t: t + d, gain: g * 0.5, rate: 1.3 }); } }
/** Paper through brass. */
export function flap(S) { if (!live(S)) return; const t = S.ctx.currentTime; S.fx('paper', { gain: 0.32, rate: 1.25 }); S.fx('latch', { t: t + 0.13, gain: 0.42, rate: 1.35 }); }
/** In step: a note up the same scale the lamps use. */
export function step(S, n, was) {
  if (!live(S)) return; const t = S.ctx.currentTime, m = [74, 76, 78, 81, 83, 86][Math.min(5, Math.max(0, n - 1))];
  for (const [k, d, g] of n > was || n === 5 ? [[m, 0.05, 0.2], [m + 12, 0.12, 0.07]] : [[m, 0.05, 0.12]]) { const b = S.bank.note('celesta', k); if (b) S.mix.play(b.buf, { t: t + d, rate: b.rate * S.sag, gain: g, to: S.mix.music, pri: 4 }); }
}
export function hammer(S) { if (!live(S)) return; const t = S.ctx.currentTime; for (let i = 0; i < 6; i++) S.fx('mend', { t: t + i * 0.22 + (i > 3 ? 0.15 : 0), gain: 0.25, rate: 0.8 + (i % 2) * 0.1 }); }
