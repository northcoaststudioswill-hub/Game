/**
 * Where everything a power puts up stands, in metres, before any of it is built: the builders (build/*.js) and
 * whoever wants a spot by name (`G.rule.place`) read the same numbers, so a sentry is always at the box that is drawn.
 *
 * On the plaza a place is an angle and a distance from the Heartwell (x east, z south; 0 is east, 90 south); in a street it is
 * metres out (`d`) and metres to the side (`l`); at a house, its own frame (x along the front, z out of the door).
 */
import * as THREE from 'three';

const D = Math.PI / 180, V = (x, z, y = 0) => new THREE.Vector3(x, y, z);
export const STREET = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };
/** A point in a street: d out from the Heartwell, l across it. */
export const inStreet = (name, d, l = 0, y = 0) => { const a = STREET[name], c = Math.cos(a), s = Math.sin(a); return V(c * d - s * l, s * d + c * l, y); };
/** The way out of the plaza there, as a heading. */
export const outward = (name) => { const a = STREET[name]; return Math.atan2(Math.cos(a), Math.sin(a)); };
export const polar = (deg, r, y = 0) => V(Math.cos(deg * D) * r, Math.sin(deg * D) * r, y);
/** Heading of somebody at p who looks at q. */
export const facing = (p, q = { x: 0, z: 0 }) => Math.atan2(q.x - p.x, q.z - p.z);

/* ------------------------------------------------------------ the Watch's */

/** The three streets that are kept. The east one, with her own door in it, isn't. */
export const KEPT = ['north', 'south', 'west'];
export const ROPE = { d: 20.6, half: 0.72, post: 0.84, box: 2.12 }; // the gate is in the middle; the sentry box to the right of anyone going out
export const LINE = { x0: 5.5, x1: 13.0, z: -1.15, rope: -1.95 }; // the queue: dead straight, from the stools to the edge of the plaza
export const BOARD = { x: 3.95, z: -3.35 };
export const WALK = { y: 3.25 };

/* ------------------------------------------------------------ the Same Share */

export const TABLE = { a0: 5.5, a1: 73, r: 10.05, w: 0.84, y: 0.76, seats: 16 };
export const BELL = { a: -2.2, r: 10.05 };

/* ------------------------------------------------------------ the Menders' */

export const GANTRY = { x: 4.55, z: 6.2, top: 9.2, tx: 2.3 }; // four feet, (±x, ±z), leaning in to a beam over the Heartwell
export const WARD = { a: -14.5, r: 11.1, w: 5.0, d: 2.5 }; // an awning with four cots under it
export const SAW = { x: 9.6, z: 6.1 };

const list = {};
const put = (id, pos, yaw, o) => { list[id] = { id, pos, yaw, ...o }; };
for (const n of KEPT) {
  const o = outward(n), back = o + Math.PI;
  put(`rope:${n}`, inStreet(n, ROPE.d - 1.0), o, { far: inStreet(n, ROPE.d + 1.4), of: 'watch' });
  put(`sentry:${n}`, inStreet(n, ROPE.d - 0.75, 1.5), back, { of: 'watch' }); put(`sentry:${n}:1`, inStreet(n, ROPE.d - 0.75, -1.5), back, { of: 'watch' });
  put(`sentry:${n}:out`, inStreet(n, ROPE.d + 0.9, -1.6), o, { of: 'watch' });
}
for (let i = 0; i < 8; i++) put(`line:${i}`, V(LINE.x0 + 0.95 * i, LINE.z), -Math.PI / 2, { of: 'watch' });
put('line', V(LINE.x1 + 0.4, LINE.z), -Math.PI / 2, { of: 'watch' });
{ const p = V(6.1, -4.4); put('numbers', p, facing(p, BOARD), { of: 'watch' }); }
{ const t = TABLE, m = polar(38, t.r + 1.25); put('table', m, facing(m), { of: 'share' }); const e = polar(3.0, t.r + 0.5); put('table:end', e, facing(e, polar(20, t.r)), { of: 'share' });
  for (let i = 0; i < t.seats; i++) { const a = t.a0 + 4 + ((t.a1 - t.a0 - 8) * Math.floor(i / 2)) / (t.seats / 2 - 1), inn = i % 2 === 0, p = polar(a, t.r + (inn ? -0.86 : 0.86)); put(`seat:${i}`, p, facing(p, polar(a, t.r)), { of: 'share', seatY: 0.46, kind: 'seat', approach: p.clone() }); }
  const b = polar(-6.5, BELL.r + 0.3); put('bell', b, facing(b, polar(BELL.a, BELL.r)), { of: 'share' }); }
{ const g = GANTRY, foot = V(g.x + 0.5, g.z + 0.35); put('gantry', foot, facing(foot, { x: 0, z: 0 }), { of: 'mend' }); put('gantry:top', V(0, 0.4, g.top), 0, { of: 'mend' });
  const w = polar(WARD.a, WARD.r), out = facing(w); put('ward', polar(WARD.a, WARD.r - 1.75), out + Math.PI, { of: 'mend' });
  const c = Math.cos(out), s = Math.sin(out); for (let i = 0; i < 4; i++) { const lx = -1.8 + i * 1.2; put(`cot:${i}`, V(w.x + c * lx, w.z - s * lx), out, { of: 'mend', seatY: 0.42, kind: 'bed', approach: V(w.x + c * lx + s * 1.72, w.z - s * lx + c * 1.72) }); }
  const h = [[SAW.x - 0.85, SAW.z, Math.PI / 2], [5.55, -6.9, null], [-9.4, 4.0, null], [12.9, -6.4, null]]; h.forEach(([x, z, y], i) => { const p = V(x, z); put(`hold:${i}`, p, y ?? facing(p), { of: 'mend' }); });
  put('saw', V(SAW.x + 0.9, SAW.z), -Math.PI / 2, { of: 'mend' }); put('steps', V(3.2, 3.4), facing({ x: 3.2, z: 3.4 }), { of: 'mend' }); put('tap', V(-3.95, 1.0), facing({ x: -3.95, z: 1.0 }), { of: 'mend' }); }
/** Name -> { id, pos, yaw, of: whose, seatY?, kind?, approach?, far? }. The ones at houses are added by index.js, which knows the houses. */
export const PLACES = list;
