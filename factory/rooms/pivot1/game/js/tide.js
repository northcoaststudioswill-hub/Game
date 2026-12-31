// The sea. High every night, and a little higher each time. Owner: marchetti. Clock only, so it is right after a week away.
import { washUp } from './town.js';
import { G, W, DAY_MS, clamp, emit, now } from './state.js';
const EBB = 0.4;
/** Height of the water at a moment: low by day, up to `peak` in the night. Peak grows for five nights. */
export function level(ms) {
  const d = (ms - W.born) / DAY_MS + 0.15, n = Math.max(0, Math.floor(d)), f = d - Math.floor(d), up = clamp((f - 0.5) / 0.14) * clamp((1 - f) / 0.1), e = up * up * (3 - 2 * up);
  return EBB + e * (peak(n) - EBB);
}
export const peak = (n) => 1.45 + 0.28 * Math.min(n, 5);
export const night = () => Math.max(0, Math.floor((now() - W.born) / DAY_MS + 0.15));
let turn = 0;
export function init() { W.tide = G.water = level(now()); }
export function update() {
  const t = window.__tide ?? level(now()), was = G.water; G.water += (t - G.water) * 0.05; W.tide = G.water;
  const s = G.water > was + 1e-5 ? 1 : G.water < was - 1e-5 ? -1 : turn; if (s !== turn && Math.abs(t - EBB) > 0.05) { turn = s; if (s > 0) emit('tide', { rising: true, peak: peak(night()) }); else emit('tide', { rising: false, fresh: washUp([G.player]) }); }
}
