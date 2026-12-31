/* the cast in Node: a game with no picture, and the bodies loaded */
import { boot } from '../lib/boot.mjs'; import { castFigure, castLoad, CAST } from '../../src/people/cast/index.js';
export async function castGame() { const SCN = boot('stub'), g = SCN.game; await castLoad(g); const spec = id => (g.content.cast[id] || {}).spec || {}; return { SCN, g, CAST, make: (c, id = c) => castFigure(g, spec(c), id, c), wait: () => castLoad(g) }; }
export const shared = (A, B) => { let i = 0, u = 0; for (let k = 0; k < A.length; k++) { i += A[k] & B[k]; u += A[k] | B[k]; } return i / u; };
/* who, how, and with what in his hands. The names of the poses are the minute's and the staging's */
export const TONIGHT = [['otis', 'idle', 'work'], ['tally', 'idle'], ['teddy', 'idle'], ['iggy', 'idle'], ['heavy', 'idle', 'work'], ['heavy_b', 'idle', 'work'], ['halt', 'idle']], MINUTE = [['halt', 'hat_over_watch'], ['iggy', 'under_the_cloth'], ['otis', 'holding_shoes'], ['shoes', 'aim_look_away'], ['red', 'flat_to_the_wall'], ['tally', 'sit']];
export const stand = (make, list) => list.map(([c, pose, hands]) => { const f = make(c, c + ':' + pose); f.pose(pose); if (hands) f.hands(hands); f.live(1); f.live(1 / 60); return f; });
