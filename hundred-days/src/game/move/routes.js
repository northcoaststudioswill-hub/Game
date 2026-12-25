/**
 * The High Round: the way the Commons Post used to go, over the roofs. Built with the city, before it is sent off.
 *
 *   climbs   ladders, drainpipes, trellises, iron rungs and hoists: a line `pts` from the bottom to the top, the way
 *            one faces on it, and where one steps off at either end (`foot`, `head`: worked out from the field)
 *   ropes    lines to slide down, a (high) to b
 *   spans    planks, pipes and jetties across the streets: plain geometry, stood on like any roof
 *   bars, poles, bounces, beams, stopped   things to go by: pieces.js
 *   posts    upright things in the open that the height map can't know about (the bell)
 *
 * Places are given in a house's own frame (x along its front, z behind it negative), as the houses are built.
 */
import * as THREE from 'three';
import { F, tint } from '../city/kit.js';
import { rowHouse } from '../city/buildings.js';
import { plazaPieces } from './pieces.js';
import { cityPieces } from './lines.js';

const E2 = Math.PI / 2, V = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI, WOOD = tint(F.wood, '#a07a4e', { r: 0.8 }), SPAR = tint(F.wood, '#6d5138');

/** The gardens behind the low walls at the street corners. */
export function inYard(x, z) {
  const a = Math.abs(x), b = Math.abs(z), d = Math.max(a, b), l = Math.min(a, b); return d > 19.4 && d < 27.3 && l > 2.7 && l < 3.0 + 0.41 * (d - 18.4);
}
/** The back lots: houses behind the houses, one storey's gap from one another. [x, z, turn, roof] for each corner of the city. */
const LOTS = [[36.6, 19.2, 0, 'x'], [19.2, 36.6, 0, 'hip'], [26.6, 26.6, PI / 4, 'x']];
export const backlot = (x, z) => LOTS.some(([a, b]) => Math.hypot(Math.abs(x) - a, Math.abs(z) - b) < 12.5);

export function buildRoutes(W) {
  const k = W.k, B = W.solids.map((o) => ({ pos: o, yaw: Math.atan2(o.s, o.c) })), R = { climbs: [], ropes: [], spans: [], posts: [], skip: [], low: [], bars: [], poles: [], bounces: [], beams: [], stopped: [] }; // the last five: pieces.js says what they are
  const at = (i, lx, y, lz) => { const b = B[i], c = Math.cos(b.yaw), s = Math.sin(b.yaw); return V(b.pos.x + c * lx + s * lz, y, b.pos.z - s * lx + c * lz); };
  /** Something fixed to house i: line of [x, y, z] in its frame, facing (dx, dz) there. */
  const climb = (id, kind, i, line, dir, o = {}) => { const yaw = B[i].yaw + Math.atan2(dir[0], dir[1]), c = { id, kind, pts: line.map((p) => at(i, ...p)), yaw, ...o }; R.climbs.push(c); draw(k, c); return c; };
  const L = [1, 0], Rt = [-1, 0], IN = [0, -1], OUT = [0, 1]; // facing the wall on the left side, the right, the front, the back

  /* ---------------- the back lots ---------------- */
  const cast = k.cast; k.cast = false;
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) LOTS.forEach(([a, b, turn, roof], j) => {
    if (sx < 0 && a > 40) return;
    const x = a * sx, z = b * sz, yaw = Math.atan2(-sx * (j === 1 ? 0 : 1), -sz * (j === 0 ? 0 : 1)), c = Math.cos(yaw), s = Math.sin(yaw), px = x + s * 4.5, pz = z + c * 4.5; void turn;
    k.with({ chunk: 'lot' + (sx > 0 ? 1 : 0) + (sz > 0 ? 1 : 0) }, () => k.at(px, 0, pz, yaw, () => rowHouse(k, 7.8, 2, { door: false, simple: true, roof: j === 2 ? (sx * sz > 0 ? 'x' : 'man') : roof })));
    W.solids.push({ x: px, z: pz, c, s, hw: 3.9, depth: 9, h: 9.4, back: true });
  });
  k.cast = cast;

  // two gables nobody had looked at from up here
  for (const [i, y, h, D, fin] of [[1, 8.9, 1.7, 8.6, tint(F.brick, '#93584a')], [2, 6.5, 3.1, 9, tint(F.plaster, '#bc9861')]]) for (const s of [-1, 1]) { k.use(fin); const X = 3.8, p = [at(i, s * X, y, 0), at(i, s * X, y, -D), at(i, s * X, y + h, -D / 2)].map((v) => v.toArray()); k.tri3(...(s > 0 ? p : [p[1], p[0], p[2]])); if (i === 1) k.at(B[1].pos.x, 0, B[1].pos.z, B[1].yaw, () => k.box(s * 3.76, 8.8, -4.4, 0.12, 0.34, 8.8, 'lrfk')); }

  // and a coping round the Watch House's flat roof, where the lead stopped short of the wall
  { const g = B[9]; k.at(g.pos.x, 0, g.pos.z, g.yaw, () => { k.use(tint(F.paint, '#a5a9aa', { r: 0.85 })); for (const s of [-1, 1]) k.rbox(s * 3.74, 7.13, -4.6, 0.3, 0.34, 8.9, 0.02, true); k.rbox(0, 7.13, -8.88, 7.6, 0.34, 0.3, 0.02, true); }); }

  /* ---------------- ways up from the street ---------------- */
  climb('rookery', 'ladder', 0, [[-4.42, 0, -5.6], [-4.42, 8.62, -5.6]], L);
  climb('tallow', 'pipe', 2, [[4.02, 0.1, -5.7], [4.02, 8.88, -5.7]], Rt);
  climb('slack', 'ladder', 3, [[-4.12, 0, -5.5], [-4.12, 6.75, -5.5], [-3.15, 9.2, -5.5]], L);
  climb('weller', 'trellis', 4, [[3.3, 0.05, 0.6], [3.3, 6.72, 0.6]], IN);
  climb('mender', 'rungs', 5, [[4.12, 0.1, -6.1], [4.12, 7.1, -6.1], [3.1, 9.4, -6.1]], Rt);
  climb('clock', 'ladder', 6, [[-4.16, 0, -5.5], [-4.16, 8.9, -5.5]], L);
  climb('lantern', 'pipe', 8, [[4.36, 0.1, -6.1], [4.36, 6.6, -6.1]], Rt);
  climb('watch', 'rungs', 9, [[-4.02, 0.1, -5.5], [-4.02, 7.27, -5.5]], L);
  climb('sundial', 'ladder', 11, [[4.72, 0, -6.1], [4.72, 9.05, -6.1]], Rt);
  climb('south-row', 'ladder', 18, [[-3.3, 0, 0.58], [-3.3, 6.12, 0.58]], IN);
  climb('west-row', 'ladder', 21, [[3.4, 0, 0.58], [3.4, 6.3, 0.58]], IN);
  climb('north-row', 'ladder', 27, [[3.4, 0, 0.58], [3.4, 6.3, 0.58]], IN);
  climb('steps', 'ladder', 19, [[1.5, 0, 0.58], [1.5, 9.15, 0.58]], IN);
  climb('gate', 'ladder', 13, [[-3.4, 0, 0.58], [-3.4, 8.95, 0.58]], IN);
  climb('east-row', 'ladder', 15, [[-3.4, 0, 0.58], [-3.4, 6.3, 0.58]], IN);
  // hoists: the loads that used to go up are long gone; the counterweights still come down
  climb('exchange', 'lift', 17, [[-2.9, 0.1, 0.95], [-2.9, 13.2, 0.95]], IN);
  climb('canal', 'lift', 23, [[1.75, 0.1, 0.95], [1.75, 13.9, 0.95]], IN);

  /* ---------------- from roof to roof ---------------- */
  climb('r0', 'ladder', 14, [[4.12, 8.4, -4.2], [4.12, 12.45, -4.2]], Rt); // Rookery Row to the tall house
  climb('r1', 'ladder', 14, [[-4.1, 8.4, -5.8], [-4.1, 12.45, -5.8]], L);
  climb('r2', 'ladder', 16, [[-4.12, 6.7, -4.2], [-4.12, 10.15, -4.2]], L); // Tallow House to the row
  climb('r3', 'ladder', 13, [[4.1, 7.6, -3.2], [4.1, 11.1, -3.2]], Rt);
  climb('r4', 'ladder', 19, [[-4.1, 7.5, -3.2], [-4.1, 11.3, -3.2]], L);
  climb('r5', 'ladder', 3, [[-1.6, 6.8, -9.18], [-1.6, 9.15, -8.1]], OUT); // the back of The Slack Spring
  climb('r6', 'ladder', 20, [[-4.12, 8.7, -4.2], [-4.12, 14.2, -4.2]], L); // The Mender to the canal row
  climb('r7', 'ladder', 20, [[4.1, 8.2, -3.0], [4.1, 13.55, -3.0]], Rt);
  climb('r8', 'ladder', 22, [[4.12, 6.8, -4.2], [4.12, 10.15, -4.2]], Rt); // Clockmaker Court to the row
  climb('r9', 'ladder', 25, [[4.1, 6.9, -4.5], [4.1, 11.6, -4.5]], Rt);
  climb('r10', 'ladder', 26, [[-4.12, 7.1, -4.2], [-4.12, 12.45, -4.2]], L); // the Watch House to the tall house
  climb('r11', 'ladder', 26, [[4.1, 8.0, -5.2], [4.1, 12.45, -5.2]], Rt);
  climb('belfry', 'rungs', 9, [[2.5, 7.3, -3.2], [2.5, 11.9, -3.2]], OUT);
  { const g = B[9], p = at(9, 2.5, 0, -1.2); R.skip.push({ x: p.x, z: p.z, c: Math.cos(g.yaw), s: Math.sin(g.yaw), hw: 1.9, hd: 2.0, y: 11.5 }); R.posts.push({ x: p.x, z: p.z, r: 0.66, y0: 11, y1: 13.6 }); for (const a of [-1, 1]) for (const b of [-1, 1]) { const q = at(9, 2.5 + a, 0, -1.2 + b * 1.05); R.posts.push({ x: q.x, z: q.z, r: 0.14, y0: 11, y1: 14 }); } R.belfry = p.setY(11.25); }

  /* ---------------- over the streets ---------------- */
  span(k, R, at(0, -3.95, 8.72, -3.4), at(11, 4.2, 8.98, -3.4), 'plank');
  span(k, R, at(5, 2.7, 9.42, -6.2), at(6, -3.6, 8.66, -6.3), 'pipe');
  span(k, R, at(8, 3.9, 6.62, -3.0), null, 'jetty', at(9, -3.6, 7.2, -3.0), 2.75);
  span(k, R, at(9, -3.6, 7.3, -3.0), null, 'jetty', at(8, 3.9, 6.62, -3.0), 3.05, -0.55);
  const rope = (id, a, b, o = {}) => { const r = { id, a, b, sag: 0.02 * a.distanceTo(b), ...o }; R.ropes.push(r); line(k, r); };
  rope('letters', at(2, 3.55, 11.65, -4.5), at(3, -2.0, 11.2, -4.0)); // Tallow House to The Slack Spring
  rope('answers', at(3, -2.0, 11.7, -2.6), at(2, 3.3, 9.9, -2.3)); // and back
  // the long lines, over the back lots from one street to the next
  rope('south-east', at(17, 0, 18.0, -2.0), at(15, -0.5, 11.35, -5.0));
  rope('south-west', at(19, 3.0, 13.7, -2.0), at(21, 1.5, 11.7, -4.4), { h: 3.1 });
  rope('east-north', at(13, -3.0, 12.85, -0.8), at(27, -2.5, 10.85, -5.0), { h: 3.1 });
  rope('west-north', at(23, 3.0, 15.05, -3.2), at(25, -2.5, 13.2, -2.0));
  // and from the eaves down to the street, for whoever is in a hurry
  rope('gate', V(37.4, 9.6, 3.5), V(43.8, 2.35, 0.4)); rope('towpath', V(-36.4, 9.6, 3.5), V(-42.3, 2.35, 0.4)); rope('barricade', V(3.5, 9.6, -37.4), V(0.4, 2.35, -43.8)); rope('north', V(-3.5, 12.4, -40.4), V(-0.4, 2.35, -45));
  { const b = R.belfry, y = Math.atan2(2.4 - b.x, 14.4 - b.z); rope('bell', V(b.x + Math.sin(y) * 1.2, 13.45, b.z + Math.cos(y) * 1.2), V(2.4, 2.35, 14.4)); } // from under the bell to the market, right over everybody

  plazaPieces(W, R); cityPieces(W, R);
  // the iron rails on the low walls are thin, but nobody goes through them
  for (const [i, side, d] of [[0, 1], [1, -1], [2, -1]]) { const a = [0, PI / 2, PI, -PI / 2][i], c = Math.cos(a), s = Math.sin(a); R.low.push({ x: c * 23.6 - s * 3.2 * side, z: s * 23.6 + c * 3.2 * side, c, s, hw: 3.75, hd: 0.16, y: 1.38 }); void d; }
  return R;
}

/** The Low Water put up its own ladders and pipes (quarter/town.js, `climbs`): the same to climb, once they lead somewhere. */
export function settleLow(R, Q) {
  const F = Q.field, list = Q.climbs.filter((c) => c.kind === 'ladder' || c.kind === 'pipe').map((c, i) => { const n = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), at = (y) => V(c.x + n.x * 0.19, y, c.z + n.z * 0.19); return { id: 'low' + i, kind: c.kind, low: true, pts: [at(c.y0), at(c.y1)], yaw: c.yaw + PI }; });
  Q.setBridge(1); settle({ climbs: list, ropes: [] }, F, true); Q.setBridge(0); for (const c of list) if (c.leads) R.climbs.push(c);
}
/** After the height map is made: where each climb is stepped on to and off. */
export function settle(R, field, quiet) {
  for (const c of R.climbs) {
    const f = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), a = c.pts[0], b = c.pts.at(-1);
    let head = null;
    for (const d of c.low ? [0.55, 0.75, 1.0, 1.3, 1.6] : [0.55, 0.7, 0.85, 1.0, 1.2, 0.4]) { const x = b.x + f.x * d, z = b.z + f.z * d, h = field.floor(x, z, b.y + 0.7); if (h > b.y - (c.low ? 1.5 : 0.9) && h < b.y + (c.low ? 1.6 : 1.1) && field.normal(x, z, h, _n).y > 0.6) { head = V(x, h, z); break; } }
    c.leads = !!head; if (!head && !quiet) console.warn('climb', c.id, 'leads nowhere', field.top(b.x + f.x * 0.7, b.z + f.z * 0.7).toFixed(2), b.y);
    c.head = head || b.clone().addScaledVector(f, 0.7);
    c.foot = a.clone().addScaledVector(f, -0.42); c.foot.y = field.floor(c.foot.x, c.foot.z, a.y + 0.5);
    // the foot of a ladder between two roofs hangs over the gap: one jumps to it and from it
    c.open = field.street_(c.foot.x, c.foot.z, c.foot.y) ? !field.ground(c.foot.x, c.foot.z) : Math.abs(c.foot.y - a.y) > 0.9;
    c.len = 0; c.at = [0]; for (let i = 1; i < c.pts.length; i++) c.at.push(c.len += c.pts[i].distanceTo(c.pts[i - 1]));
    c.f = f;
  }
  for (const r of R.ropes) { r.d = r.b.clone().sub(r.a); r.len = r.d.length(); r.yaw = Math.atan2(r.d.x, r.d.z); }
}
const _n = V(0, 1, 0);

/** Point `s` metres up a climb. */
export function onClimb(c, s, out) { let i = 1; while (i < c.pts.length - 1 && s > c.at[i]) i++; const l = c.at[i] - c.at[i - 1]; return out.lerpVectors(c.pts[i - 1], c.pts[i], Math.max(0, Math.min(1, (s - c.at[i - 1]) / l))); }
/** Point at t (0..1) down a rope. */
export function onRope(r, t, out) { out.lerpVectors(r.a, r.b, t); out.y -= 4 * r.sag * t * (1 - t); return out; }

/* ---------------------------------------------------------------- what they look like */

/** The runners' mark: a small enamel plate with a winged arrow, wherever the round begins or goes on. */
export function plate(k, y) {
  k.with({ cast: false }, () => { k.use(F.oldbrass); k.at(0, y, 0.03, 0, () => k.lathe([[0.115, 0], [0.115, 0.012], [0.1, 0.016]], 16), PI / 2); k.use(tint(F.paint, '#e9e0cb', { r: 0.35 })); k.at(0, y, 0.034, 0, () => k.lathe([[0.102, 0], [0, 0.006]], 16), PI / 2); k.use(tint(F.paint, '#2f6f74', { r: 0.4 })); for (const d of [0, 0.045]) k.extrude([[-0.062, y - 0.045 + d], [0, y + 0.002 + d], [0.062, y - 0.045 + d], [0.062, y - 0.02 + d], [0, y + 0.03 + d], [-0.062, y - 0.02 + d]], 0.042, 0.047, { back: false }); });
}
export { draw as drawClimb, lineOf as drawRope };
function draw(k, c) {
  const n = c.pts.length, f = V(Math.sin(c.yaw), 0, Math.cos(c.yaw)), inv = k.m.clone().invert(); void inv;
  for (let i = 1; i < n; i++) {
    const a = c.pts[i - 1], b = c.pts[i], run = Math.hypot(b.x - a.x, b.z - a.z), len = a.distanceTo(b), tilt = Math.atan2(run, b.y - a.y), last = i === n - 1;
    k.at(a.x, a.y, a.z, c.yaw + PI, () => { // the climber's side is +z
      if (c.kind === 'ladder') {
        const up = last ? len + (n > 2 ? 0.1 : 0.62) : len; k.use(WOOD);
        for (const s of [-1, 1]) k.box(s * 0.235, up / 2, -0.06, 0.055, up, 0.075, 'lrtfk');
        k.with({ cast: false }, () => { for (let y = 0.28; y < len + 0.02; y += 0.3) k.box(0, y, -0.06, 0.44, 0.04, 0.045, 'btfk'); });
        k.use(F.iron); k.with({ cast: false }, () => { for (const y of [len * 0.12, len * 0.9]) for (const s of [-1, 1]) k.box(s * 0.235, y, -0.16, 0.03, 0.05, 0.24, 'lrtb'); });
      } else if (c.kind === 'rungs') {
        k.use(F.iron); for (let y = 0.3; y < len + (last ? 0.05 : 0); y += 0.32) { k.box(0, y, -0.07, 0.42, 0.034, 0.034, 'btfk'); for (const s of [-1, 1]) k.box(s * 0.2, y, -0.15, 0.032, 0.032, 0.17, 'lrtb'); }
        if (last) for (const s of [-1, 1]) k.tube([[s * 0.2, len - 0.35, -0.07], [s * 0.2, len + 0.45, -0.07], [s * 0.2, len + 0.6, -0.25], [s * 0.2, len + 0.55, -0.5]], 0.02, 5);
      } else if (c.kind === 'pipe') {
        k.use(F.copper); k.tube([[0, 0, -0.08], [0, len, -0.08]], 0.062, 9); k.use(F.oldbrass); for (let y = 0.5; y < len; y += 0.62) { k.box(0, y, -0.1, 0.34, 0.045, 0.05, 'btfk'); for (const s of [-1, 1]) k.box(s * 0.15, y, -0.17, 0.03, 0.045, 0.14, 'lrtb'); k.cyl(0, y - 0.05, -0.08, 0.075, 0.075, 0.1, 9); }
        k.use(F.lead); k.box(0, len + 0.08, -0.1, 0.3, 0.2, 0.22, 'lrtfb');
      } else if (c.kind === 'trellis') {
        k.use(tint(F.wood, '#d8ccb2', { r: 0.8 })); for (const x of [-0.36, 0, 0.36]) k.box(x, len / 2, -0.07, 0.035, len, 0.03, 'lrfk'); for (let y = 0.2; y < len; y += 0.34) k.box(0, y, -0.05, 0.82, 0.03, 0.03, 'btfk'); k.use(F.iron); for (const y of [0.8, len * 0.5, len - 0.4]) for (const s of [-1, 1]) k.box(s * 0.36, y, -0.33, 0.025, 0.025, 0.55, 'lrtb');
        k.leaves?.climb((x, y, dz) => k.world(x, y, dz - 0.06), k.world(0, 0, 1).sub(k.world(0, 0, 0)), -0.42, 0.1, -0.16, len, 46, 'wisteria'); k.leaves?.climb((x, y, dz) => k.world(x, y, dz - 0.06), k.world(0, 0, 1).sub(k.world(0, 0, 0)), 0.18, 0.1, 0.44, len, 46, 'wisteria');
      } else if (c.kind === 'lift') {
        k.use(F.timber); k.box(0, len + 1.75, -0.75, 0.16, 0.2, 2.2, 'lrtbf'); k.at(0, len + 1.3, -1.2, 0, () => k.box(0, 0, 0, 0.12, 0.13, 1.1, 'lrtbf'), -0.75); k.use(F.iron); k.at(0, len + 1.56, 0, PI / 2, () => { k.ring(0.13, 0.03, 14, 6); k.ball(0, 0, 0, 0.05, 6); }); k.box(0, len + 1.6, 0, 0.05, 0.3, 0.05, 'lrfk');
        k.use(tint(F.cloth, '#b99b6a')); k.tube([[0.13, 0.35, 0], [0.13, len + 1.55, 0]], 0.02, 5); k.tube([[-0.13, len - 0.9, 0], [-0.13, len + 1.55, 0]], 0.02, 5);
        k.use(F.gun); k.at(-0.13, len - 1.5, 0, 0, () => k.lathe([[0.02, 0], [0.13, 0.06], [0.15, 0.4], [0.09, 0.56], [0, 0.6]], 10)); k.use(F.iron); k.at(0.13, 0.42, 0, 0, () => k.ring(0.1, 0.022, 14, 6)); k.use(F.stone); k.box(0.05, 0.03, 0, 0.9, 0.06, 0.7, 'lrtfk');
      }
    }, -tilt);
  }
  const a = c.pts[0], q = c.kind === 'lift' ? 0.62 : 0.5; k.at(a.x + f.z * q * 0.9, a.y, a.z - f.x * q * 0.9, c.yaw + PI, () => { k.use(SPAR); k.box(0, 0.87, 0.0, 0.05, 1.74, 0.05, 'lrtfk'); plate(k, 1.62); });
}

/** A way across: from a to b, or a jetty reaching `len` out from a toward `to`. */
function span(k, R, a, b, kind, to, len, dip = 0) {
  const d = (b || to).clone().sub(a).setY(0), L = len || d.length(), yaw = Math.atan2(d.x, d.z), rise = b ? b.y - a.y : dip, w = kind === 'jetty' ? 1.0 : kind === 'pipe' ? 0.6 : 0.56;
  const e = a.clone().addScaledVector(d.normalize(), L).setY(a.y + rise); R.spans.push({ a, b: e, w, kind });
  k.at(a.x, a.y, a.z, yaw, () => {
    if (kind === 'plank') {
      k.use(WOOD); for (const s of [-1, 1]) k.box(s * 0.145, -0.03, L / 2, 0.27, 0.06, L + 0.3, 'lrtbfk'); k.use(SPAR); for (let z = 0.8; z < L; z += 1.3) k.box(0, -0.09, z, 0.7, 0.07, 0.1, 'lrtbfk');
      // a truss of rope and struts under it, or it would never hold
      k.box(0, -0.5, L / 2, 0.09, 0.85, 0.09, 'lrfk'); k.use(tint(F.cloth, '#b99b6a')); for (const s of [-1, 1]) { k.tube([[s * 0.3, -0.1, 0.1], [s * 0.05, -0.95, L / 2], [s * 0.3, -0.1, L - 0.1]], 0.014, 4); }
      k.use(SPAR); for (const z of [0.15, L - 0.15]) k.box(0.42, 0.5, z, 0.07, 1.1, 0.07, 'lrtfk'); k.use(tint(F.cloth, '#b99b6a')); const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([0.42, 0.98 - 0.35 * 4 * t * (1 - t) * 0.6, 0.15 + (L - 0.3) * t]); } k.tube(p, 0.014, 4);
    } else if (kind === 'pipe') {
      k.use(F.copper); k.tube([[0, -0.3, -0.9], [0, -0.3, L + 0.7]], 0.3, 14); k.use(F.oldbrass); for (let z = 0.4; z < L; z += 1.7) k.at(0, -0.3, z, 0, () => k.ring(0.31, 0.035, 16, 6)); k.use(F.iron); k.at(0, 0, 0, 0, () => { const p = []; for (let i = 0; i <= 10; i++) { const t = i / 10; p.push([0, -2.1 + 1.45 * 4 * t * (1 - t), t * L]); } k.tube(p, 0.07, 6); for (let i = 1; i < 10; i++) { const t = i / 10; k.tube([[0, -2.1 + 1.45 * 4 * t * (1 - t), t * L], [0, -0.55, t * L]], 0.03, 4); } });
      k.use(F.brass); k.at(0.0, -0.3, L * 0.5, PI / 2, () => { k.ring(0.46, 0.03, 18, 5); for (let i = 0; i < 3; i++) k.at(0, 0, 0, 0, () => k.box(0, 0, 0, 0.9, 0.035, 0.035, 'tbfk'), 0, i * PI / 3); });
    } else {
      k.use(WOOD); const n = 4; for (let i = 0; i < n; i++) k.box((i - (n - 1) / 2) * 0.25, -0.04, L / 2 - 0.2, 0.235, 0.07, L + 0.4 + (i % 2) * 0.12, 'lrtbf'); k.use(SPAR); for (const s of [-1, 1]) { k.box(s * 0.4, -0.15, L / 2 - 0.2, 0.12, 0.16, L + 0.3, 'lrbf'); k.tube([[s * 0.4, -0.2, L * 0.72], [s * 0.4, -1.9, -0.1]], 0.06, 6); } k.box(0, -0.15, L - 0.15, 1.0, 0.14, 0.12, 'lrbfk'); k.use(tint(F.paint, '#e9e0cb')); k.box(0, 0.0, L - 0.06, 0.94, 0.012, 0.1, 't');
    }
  }, -Math.atan2(rise, L));
}
/** A rope and its two posts. The whole of it gives way when it crosses the lens (world.js, `over`). */
function line(k, r) {
  const m = [0, 0.25, 0.5, 0.75, 1].map((t) => onRope(r, t, V()).toArray()), prop = k.over ? k.over(m.slice(1).map((q, i) => [...m[i], ...q, 0.1])) : 0;
  k.with({ prop }, () => lineOf(k, r));
}
function lineOf(k, r) {
  const p = [], n = r.len > 20 ? 16 : 10; for (let i = 0; i <= n; i++) { const v = onRope(r, i / n, V()); p.push([v.x, v.y, v.z]); }
  k.with({ chunk: k.solo || (r.len > 20 ? 'mid' : null), cast: false }, () => {
    k.use(tint(F.cloth, '#8f754c')); k.tube(p, 0.0165, 4, { twist: 0.09 }); // three-strand hemp: the weave runs aslant
    k.use(tint(F.cloth, '#5d4a30')); for (const t of [0.018, 0.982]) { const q = onRope(r, t, V()), w = onRope(r, t + 0.004, V()).sub(q).normalize().multiplyScalar(0.11); k.tube([q.clone().sub(w).toArray(), q.clone().add(w).toArray()], 0.027, 6); } // whipped where it is spliced
  });
  const yaw = Math.atan2(r.b.x - r.a.x, r.b.z - r.a.z), green = tint(F.paint, '#3f5e54', { r: 0.6 }), hemp = tint(F.cloth, '#8f754c');
  for (const [q, s] of [[r.a, -1], [r.b, 1]]) if (!(r.id === 'bell' && s < 0)) k.at(q.x, q.y, q.z, yaw, () => { // the posts it is tied to: turned oak with iron collars, a wheel for the rope, a brace
    const h = (s < 0 ? r.h || (r.a.y - r.b.y > 6 && r.len < 14 ? 3.0 : 2.25) : 2.25) + (s < 0 ? 0.2 : 0.15), z = s * 0.12, top = 0.3, low = s > 0 && r.b.y < 4, n = low ? 10 : 6; // the ones in the street are seen from close by
    k.at(0.5, 0, z, 0, () => {
      k.use(SPAR); k.tube([[0, -h, 0], [0, -h + 0.55, 0], [0, -h + 0.68, 0], [0, -h * 0.4, 0], [0, 0.02, 0], [0, 0.12, 0], [0, top - 0.05, 0]], [0.085, 0.085, 0.06, 0.052, 0.06, 0.074, 0.074], n); k.use(green); k.lathe([[0.1, -h], [0.1, -h + 0.34], [0.088, -h + 0.38]], n); k.lathe([[0.09, top - 0.06], [0.1, top], [0.05, top + 0.07], [0.028, top + 0.1], [0.05, top + 0.15], [0, top + 0.21]], n);
      k.use(F.oldbrass); for (const y of low ? [-h + 0.6, -h * 0.42, -0.2] : [-0.2]) k.lathe([[0.066, y], [0.074, y + 0.012], [0.074, y + 0.05], [0.064, y + 0.062]], n);
      if (low) { k.use(hemp); for (const [y, R] of [[-0.98, 0.15], [-1.02, 0.17], [-0.95, 0.13]]) k.at(0.09, y, 0, E2, () => k.ring(R, 0.019, 14, 5)); k.use(F.iron); k.tube([[0.05, -0.8, 0], [0.13, -0.82, 0], [0.14, -0.76, 0]], 0.012, 4); } // a spare coil on its hook
    });
    k.use(SPAR); k.tube([[0.5, -1.45, s * 1.02], [0.5, -0.36, z + s * 0.03]], [0.048, 0.04], 6, { caps: true });
    k.use(F.iron); k.tube([[0.5, 0.16, z], [0.2, 0.17, z], [0.03, 0.12, z]], 0.024, 6, { smooth: 2 }); k.tube([[0.46, -0.16, z], [0.32, -0.02, z], [0.2, 0.15, z]], 0.014, 5, { smooth: 2 }); k.box(0, 0.06, z, 0.05, 0.12, 0.05, 'lrtbfk');
    k.use(F.oldbrass); k.at(0, 0.0, z, E2, () => { k.ring(0.066, 0.02, low ? 14 : 8, low ? 6 : 4); if (low) k.ball(0, 0, 0, 0.028, 6); });
    if (s < 0) k.at(0.5, -0.75, -0.2, PI, () => plate(k, 0));
  });
}
