// THE NEW MOVES (Pip). A place names its move:  return { ..., move: 'hook' }  in its level file. G.move is that move while one is there, otherwise null, and then the hand is the hand of 1.0 to the digit.
// A move = export default create(G) -> { start?(level), end?(), latch?(target, K) -> true (it is mine, do not fly there), step?(dt, on, K) -> true (this slice is mine), frame?(dt, real) }.
// step() is asked BEFORE throwing, jumping and running; on = he may act. K = what player.js lends: C (the clapper), wish, mag, set(state), sweep(dt) (moves by vel, with walls), push(), turn, face, lift() (off the ground), refill() (jump and throw again), latch, zip, ring, feet, clear, end() (chain over), lock, sure.
import hook from './hook.js'; import pull from './pull.js'; import bell from './bell.js'; import town from './town.js';
export function createMoves(G) {
  const all = {}; for (const [k, f] of Object.entries({ hook, pull, bell, town })) try { all[k] = f(G); } catch (e) { console.error('move ' + k, e); } G.move = null;
  G.moves = { all, start(l) { G.move = all[l?.move] || null; G.move?.start?.(l); }, end() { G.move?.end?.(); G.move = null; } };
}
