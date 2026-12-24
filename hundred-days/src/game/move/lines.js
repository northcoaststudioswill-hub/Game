/**
 * The lines: nine good ways through the city for somebody who sees them, and what was put up so that they could be. Each has
 * a plain way beside it (`easy`), begins where a runner's plate is, and ends at something: a short cut, a view, a door.
 *
 *   LINES   { id, name, from, by, to, easy, says }   from, by, to: [x, z, height, how near counts]. It runs the way it is written.
 *           runs.js keeps her best of each and lets it run beside her.
 *   cityPieces / lowPieces   the bars, poles and stages they need, drawn while each district is built (routes.js, quarter/)
 */
import * as THREE from 'three';
import { F, tint } from '../city/kit.js';
import { bar, pole, beam, bounce, rag } from './pieces.js';
import { plate } from './routes.js';
import { LOW, HIGH } from '../quarter/plan.js';
import { onStreet } from './flights.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, SPAR = tint(F.wood, '#6d5138'), WOOD = tint(F.wood, '#a07a4e', { r: 0.8 });

export const LINES = [
  { id: 'scaffold', name: 'The Builders’ Way Up', from: [17.2, -1.4, 0, 1.6], by: [[26.4, -4.1, 4.8, 2.2]], to: [28.6, -4.6, 6.6, 2.6], easy: 'the ladder on Sundial House', says: 'From the kerb to the roofs, without a rung.' },
  { id: 'market', name: 'The Market Roofs', from: [4.0, 18.9, 7.0, 1.8], by: [[5.0, 12.4, 2.4, 2.4]], to: [11.2, 6.4, 0, 3.4], easy: 'the drainpipe', says: 'Perrin says he’s going to charge you for the bounce.' },
  { id: 'mast', name: 'Down the Mast', from: [11.6, 15.9, 9.5, 2.2], by: [[7.0, 10.7, 0.6, 3.2]], to: [3.6, 6.4, 0, 2.6], easy: 'the ladder at Rookery Row', says: 'Chimney to Heartwell. You could do it with your eyes shut, once.' },
  { id: 'watch', name: 'The Watch’s Pole', from: [-5.4, -21.4, 7.0, 2.2], by: [[4.2, -21.2, 7.2, 2.4], [5.1, -16.6, 1.5, 3.2]], to: [1.4, -8.2, 0, 3.0], easy: 'the rungs on the wall', says: 'It’s for emergencies. Nobody has ever said what sort.' },
  { id: 'wall', name: 'The Long Wall', from: [-27.6, 1.9, 0, 2.0], by: [[-36.8, 0.4, 2.0, 3.0]], to: [-44.6, 0, 0, 2.6], easy: 'the middle of the street', says: 'The quickest way to the bridge is not to touch the street.' },
  { id: 'round', name: 'The Old Round', from: [21.6, 5.0, 11.0, 3.0], by: [[21.6, -4.6, 9.4, 2.4], [15.4, -11.0, 10.4, 3.4], [9.2, -16.6, 11.4, 3]], to: [2.2, 13.6, 0, 3.2], easy: 'the plaza', says: 'Rookery Row, the plank, the belfry, and the bell rope home. Anselm said nine minutes. He had stops.' },
  { id: 'long', name: 'The Long Line', from: [6.6, 37.6, 15.0, 3.4], by: [[38.4, 6.4, 9.0, 4.5]], to: [44.2, 0, 0, 3.0], easy: 'two streets and a corner', says: 'The whole south side goes by underneath, doing what it was doing.' },
  { id: 'stalls', low: true, name: 'Over the Fish Quay', from: [-89.4, -10.8, HIGH, 2.2], by: [[-79, -6.4, LOW + 2.4, 2.4], [-75, -6.4, LOW + 2.4, 2.4]], to: [-72.8, -3.4, LOW, 2.8], easy: 'the Long Stair', says: 'Three fishmongers, three awnings, and nobody has dropped anything.' },
  { id: 'gulls', low: true, name: 'The Gulls’ Wall', from: [-94.2, -8.8, HIGH - 0.2, 2.0], by: [[-93.2, 2.4, 2.7, 1.8]], to: [-97.0, 11.4, LOW, 2.6], easy: 'the Fish Steps', says: 'You had the whole basin beside you, and it wasn’t looking either.' },
];
/** Where one begins, for whoever is looking for it. */
export const LINE = Object.fromEntries(LINES.map((l) => [l.id, l]));

/** A bar held out from a post: from the post at p, `len` metres the way (dx, dz) points, at height y over `foot`. */
function arm(k, R, p, d, len, y, { foot = 0, obstacles, cloth, stay = 0.7 } = {}) {
  const n = V(d[0], 0, d[1]).normalize(), a = V(p[0], y, p[1]).addScaledVector(n, 0.14), b = V(p[0], y, p[1]).addScaledVector(n, len); bar(k, R, a, b, 'arm', { cloth });
  k.at(p[0], foot, p[1], Math.atan2(n.x, n.z), () => { const h = y - foot; k.use(SPAR); k.rbox(0, (h + 0.5) / 2, 0, 0.11, h + 0.5, 0.11, 0.015); k.use(F.iron); k.rbox(0, 0.1, 0, 0.16, 0.2, 0.16, 0.012); k.rbox(0, h, 0, 0.15, 0.1, 0.15, 0.01); k.tube([[0, h + 0.44, 0.02], [0, h + 0.03, Math.min(len - 0.1, stay * len)]], 0.012, 5); });
  obstacles?.push({ x: p[0], z: p[1], r: 0.12 });
}
/** An iron tie from front to front, high over a street: the part by the middle is worn. */
function tie(k, R, s, d, y, half = 1.9, cloth) {
  const [x0, z0] = onStreet(s, d, -3.3), [x1, z1] = onStreet(s, d, 3.3), [ax, az] = onStreet(s, d, -half), [bx, bz] = onStreet(s, d, half); bar(k, R, V(ax, y, az), V(bx, y, bz), 'hoist', { cloth });
  k.at(x0, y, z0, Math.atan2(x1 - x0, z1 - z0), () => { const L = Math.hypot(x1 - x0, z1 - z0); k.use(F.iron); for (const [a, b] of [[0, 3.3 - half], [L - 3.3 + half, L]]) k.tube([[0, 0, a], [0, 0, b]], 0.02, 6); for (const z of [0.12, L - 0.12]) k.at(0, 0, z, 0, () => { k.rbox(0, 0, 0, 0.34, 0.05, 0.05, 0.01); k.rbox(0, 0, 0, 0.05, 0.34, 0.05, 0.01); }); });
}
/** A stage of boards on two brackets, against a wall that looks (nx, nz); (x, z) is on the wall. */
function stage(k, R, x, z, n, w, out, y) {
  const yaw = Math.atan2(n[0], n[1]), a = V(x, y, z).addScaledVector(V(n[0], 0, n[1]), out / 2), t = V(Math.cos(yaw), 0, -Math.sin(yaw)); R.spans.push({ a: a.clone().addScaledVector(t, -w / 2), b: a.clone().addScaledVector(t, w / 2), w: out, kind: 'stage' });
  k.at(x, y, z, yaw, () => { k.use(WOOD); for (let i = 0; i < 4; i++) k.box(0, -0.035, ((i + 0.5) / 4) * out, w + (i % 2) * 0.12, 0.07, out / 4 - 0.02, 'lrtbf'); k.use(SPAR); for (const s of [-1, 1]) { k.box(s * w * 0.38, -0.13, out / 2, 0.09, 0.12, out, 'lrbf'); k.tube([[s * w * 0.38, -0.95, 0.02], [s * w * 0.38, -0.16, out * 0.85]], 0.04, 5); } k.use(F.iron); k.at(w * 0.3, 0.0, out * 0.45, 0.4, () => k.lathe([[0.1, 0], [0.13, 0.22], [0.12, 0.22], [0.09, 0.02], [0, 0.02]], 10)); });
}
/** The runners' plate on a post of its own, or on whatever is there. */
function mark(k, x, y, z, yaw, post = true) { k.at(x, y, z, yaw, () => { if (post) { k.use(SPAR); k.box(0, 0.72, -0.02, 0.06, 1.44, 0.05, 'lrtfk'); } k.at(0, 0, 0.01, 0, () => plate(k, 1.36)); }); }

export function cityPieces(W, R) {
  const k = W.k, O = W.obstacles, S = W.solids, at = (i, lx, lz) => { const s = S[i]; return [s.x + s.c * lx + s.s * lz, s.z - s.s * lx + s.c * lz]; };
  // the builders on the corner of the east street never came back for their irons
  arm(k, R, [19.7, -3.62], [-0.12, 1], 2.85, 2.6, { cloth: '#b5523f' }); arm(k, R, [22.2, -4.35], [-0.12, 1], 2.85, 3.5, { cloth: '#d29a3e' }); arm(k, R, [24.6, -5.1], [-0.12, 1], 2.9, 4.4, { cloth: '#48727a' });
  stage(k, R, 27.5, -4.15, [-1, 0], 2.3, 1.5, 4.8); mark(k, 18.0, 0, -2.62, PI * 1.5 + 0.3);
  // from the mast, on over the rug bar and one more
  { const a = 1.02, c = Math.cos(a), s = Math.sin(a), m = 9.75, h = 0.95; bar(k, R, V(c * m + s * h, 2.5, s * m - c * h), V(c * m - s * h, 2.5, s * m + c * h), 'rail', { obstacles: O, cloth: '#5d7f5c' }); }
  // what the Watch slides down when somebody rings
  { const [x, z] = at(9, -1.55, 0.62); pole(k, R, x, z, 0, 9.0, { obstacles: O, cloth: '#7d4a34' }); }
  // two ties over the west street, where the houses lean
  tie(k, R, 2, 37.2, 3.3, 1.9, '#b5523f'); tie(k, R, 2, 40.6, 3.2, 1.9, '#e8d6ac'); { const [x, z] = onStreet(2, 27.7, -2.95); mark(k, x, 0, z, -PI / 2 + 0.4); }
}

export function lowPieces(Q, k, R) {
  for (const u of [75.0, 79.0, 82.4]) bounce(R, { x: -u, z: -6.45, hw: 1.15, hd: 0.72, yaw: 0, y: LOW + 2.38, slope: 0.12, up: 1.8 });
  pole(k, R, -93.3, 5.9, LOW, 5.0, { obstacles: Q.obstacles, cloth: '#a5803c' });
  mark(k, -90.0, HIGH, -10.2, PI); mark(k, -93.1, HIGH, -9.75, PI);
  bar(k, R, V(-96.0, LOW + 2.65, 8.27), V(-94.4, LOW + 2.65, 9.33), 'rail', { foot: LOW, obstacles: Q.obstacles, cloth: '#5d5468' });
}
void beam; void rag;
