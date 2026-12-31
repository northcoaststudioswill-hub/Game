/* CAST: who there is. A person is a body (assets/people/cast/<id>.json), and here: how they stand, what their hands do, how they walk.
   poses and hands: slots.js says what the words mean. hold: { thing: [joint, at, turned, size] }, joint 'root' or 'haR!' (figure.js). A foot or a hand
   with a target stays there while the rest moves. live(o, t, F, S) adds what moves. keep: his hands belong to the pose, unless the pose has something
   of its own for those hands (with). */
import otis from './otis.js'; import tally from './tally.js'; import halt from './halt.js'; import teddy from './teddy.js'; import iggy from './iggy.js'; import { heavy, heavy_b } from './heavies.js'; import { shoes, red } from './far.js';
export const CAST = { otis, tally, halt, teddy, iggy, heavy, heavy_b, shoes, red };
