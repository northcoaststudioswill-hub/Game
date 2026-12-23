// Everything in the kiln he can stand on, walk into or be stopped by (plan.js says where it all is).

import { CH, TERR, STEPS, DOORS, PIT, STACKS, BAGS, BAG, CRACK, FLIGHT, FLUE, FLUEUP, STACK, ROCK, YAW, RAMP, NOTCH, LAID, BROW, YARD, STOKES, profH, terrW, wx, wz } from './plan.js';
import { OvalWall, OvalFloor, Back } from './shapes.js';

/** A box in the kiln's frame. */
export function lbox(C, s0, s1, p0, p1, y0, y1, o = {}) {
  const s = (s0 + s1) / 2, p = (p0 + p1) / 2;
  return C.addBox({ x: wx(s, p), z: wz(s, p), hx: (s1 - s0) / 2, hz: (p1 - p0) / 2, yaw: YAW, y0, y1, tag: 'low-kiln', ...o });
}
/** The laid floors of terrace i: [s0, s1, p0, p1, y, on the hill's side]. */
export function slabs(i) {
  const T = TERR[i], s0 = T.s0 - 0.75, W = terrW(T.s0 + 0.1) - 0.45;
  if (i === 5) return [[s0, LAID, -W, FLIGHT.p0, T.y, false], [s0, LAID, FLIGHT.p1, W, T.y, true], [FLIGHT.s1, LAID, FLIGHT.p0, FLIGHT.p1, T.y, false], [s0, LAID, -W, -W + 1, T.y, true]];
  const s1 = T.s1 - 0.75, N = NOTCH;
  if (i === 3) return [[s0, s1, 5.2, W, T.y, true], [s0, N.s0, -W, -5.2, T.y, true], [N.s1, s1, -W, -5.2, T.y, true], [N.s0, N.s1, -W, -5.2, N.y, true]];
  return [[s0, s1, 5.2, W, T.y, true], [s0, s1, -W, -5.2, T.y, true]];
}
export function collide(C) {
  const out = { backs: [], damper: null }, tag = 'low-kiln', doors = (k, f = () => true) => DOORS.filter((d) => d.k === k && f(d));
  CH.forEach((K, k) => {
    // its floor (the step up to it from the chamber below is the floor's own side)
    if (k === 3) {
      C.add(new OvalFloor(K, K.f - 6, PIT.y, { climbable: false, tag, blocksCamera: false }));
      C.add(new OvalFloor(K, K.f - 6, K.f, { cut: [{ s: 1, at: PIT.s0 - K.s }], tag, blocksCamera: false }));
      C.add(new OvalFloor(K, K.f - 6, K.f, { cut: [{ s: -1, at: PIT.s1 - K.s }], tag, blocksCamera: false }));
    } else C.add(new OvalFloor(K, K.f - 6, K.f, { tag, blocksCamera: false }));
    // its wall, in two heights where a door stands above the floor
    const hi = Math.min(K.f + K.H * 0.46, k < 5 ? CH[k + 1].f - 0.1 : 1e9);
    if (k === 3) { C.add(new OvalWall(K, K.f - 1, -55.5, doors(3, (d) => d.id !== 'breach3'), { tag })); C.add(new OvalWall(K, -55.5, hi, doors(3), { tag })); }
    else C.add(new OvalWall(K, K.f - 1, hi, doors(k), { tag }));
    // its back
    const B = (o) => { const b = C.add(new Back(K, { tag, y0: K.f + K.H * (k === 5 ? 0.38 : k ? 0.5 : 0.62), ...o })); out.backs.push(b); return b; };
    if (k === 0) B({ cut: [{ s: 1, at: 2.7 }], shut: false });
    else if (k === 1) B({ side: { p: 1, at: -1.2 }, shut: false });          // (the south side is down)
    else if (k === 2) { B({ cut: [{ s: 1, at: CRACK.d0 }] }); B({ cut: [{ s: -1, at: CRACK.d1 }] }); }
    else if (k === 4) B({ cut: [{ s: 1, at: 1.4 }] });                        // (open over the throat into 5)
    else if (k === 5) B({ hole: 0.45 });
    else B({});
    // (the camera is kept under the haunches, where the roof comes down low)
    if (k !== 1 && k !== 5) C.add(new OvalWall(K, K.f + K.H * 0.46, K.f + K.H * 0.62, [{ th: 0, w: 9 }], { t: K.a * 0.24, solid: false, tag }));
  });
  // the terraces either side: laid floors, each held up by the wall across its foot, too tall to climb from the one
  // below but where a pier stands against it; along the hill's side their edge is a face he cannot climb at all
  for (const [i, T] of TERR.entries()) for (const [s0, s1, p0, p1, y, edge] of slabs(i)) {
    lbox(C, s0, s1, p0, p1, y - 10, y);
    if (edge) { const e = p1 > 0 ? p1 : p0; lbox(C, s0, s1, e - 0.55, e + 0.55, y - 10, y, { climbable: false, blocksCamera: false }); }
    void T;
  }
  // round the brow
  for (let i = 0, n = 26, q = null; i <= n; i++) {
    const a = -Math.PI / 2 + Math.PI * i / n, s = 101 + Math.cos(a) * 12.6, p = Math.sin(a) * 16.6, c = [s, p];
    if (q) { const l = Math.hypot(s - q[0], p - q[1]) / 2, m = [(s + q[0]) / 2, (p + q[1]) / 2]; C.addBox({ x: wx(m[0], m[1]), z: wz(m[0], m[1]), hx: l + 0.3, hz: 0.5, yaw: YAW - Math.atan2(p - q[1], s - q[0]), y0: BROW - 10, y1: BROW, climbable: false, blocksCamera: false, tag }); }
    q = c;
  }
  for (const sd of [-1, 1]) lbox(C, 89.25, 101, sd * 16.55 - 0.5, sd * 16.6 + 0.5, BROW - 10, BROW, { climbable: false, blocksCamera: false });
  // the rings of the stoke-holes on their backs
  STOKES.forEach((L, k) => { const K = CH[k]; for (const q of L || []) { const y = K.f + K.H * profH(Math.hypot(q[0] / K.a, q[1] / K.b)); C.addCylinder({ x: wx(K.s + q[0], q[1]), z: wz(K.s + q[0], q[1]), r: 0.92, y0: y - 0.6, y1: y + 0.28, climbable: false, blocksCamera: false, tag }); } });
  // the front of the fire-mouth, and its two shoulders
  for (const sd of [-1, 1]) { lbox(C, 9.0, 11.3, sd * 3.6 - 1.4, sd * 3.6 + 1.4, YARD - 1, YARD + 6.2, { climbable: false }); lbox(C, 7.6, 11.2, sd * 5.7 - 0.8, sd * 5.7 + 0.8, YARD - 1, YARD + 5.4, { climbable: false }); }
  // what he climbs by
  for (const k of Object.keys(STEPS)) { const B = STEPS[k]; lbox(C, B.s0, B.s1, B.p0, B.p1, B.y0, B.y1, { blocksCamera: !/^but|^sill|^in3/.test(k) }); }
  for (const q of STACKS) C.addCylinder({ x: wx(q.s, q.p), z: wz(q.s, q.p), r: q.r, y0: PIT.y - 1, y1: q.y1, tag, blocksCamera: false });
  for (const b of BAGS) lbox(C, b.s - BAG.t, b.s, b.p0, b.p1, CH[4].f - 1, CH[4].f + BAG.h, { blocksCamera: false });
  // the flight, the flue and the steps onto it, the stack
  { const F = FLIGHT; C.addBox({ x: wx((F.s0 + F.s1) / 2, (F.p0 + F.p1) / 2), z: wz((F.s0 + F.s1) / 2, (F.p0 + F.p1) / 2), hx: (F.p1 - F.p0) / 2, hz: (F.s1 - F.s0) / 2, yaw: RAMP, y0: F.y0 - 2, y1: F.y0, yEnd: F.y1, steps: F.n, climbable: false, tag }); }
  lbox(C, FLUE.s0, FLUE.s1, FLUE.p0, FLUE.p1, FLUE.y1 - 0.6, FLUE.y1, { climbable: false }); lbox(C, 88, FLUE.s1, FLUE.p0, FLUE.p1, BROW - 6, FLUE.y1 - 0.2, { climbable: false });
  for (const sd of [1, -1]) { const F = FLUEUP; C.addBox({ x: wx((F.s0 + F.s1) / 2, sd * (F.p0 + F.p1) / 2), z: wz((F.s0 + F.s1) / 2, sd * (F.p0 + F.p1) / 2), hx: (F.s1 - F.s0) / 2, hz: Math.abs(F.p1 - F.p0) / 2, yaw: YAW + (sd > 0 ? Math.PI : 0), y0: BROW - 2, y1: F.y0, yEnd: F.y1, steps: F.n, climbable: false, tag }); }
  C.addCylinder({ x: wx(STACK.s, 0), z: wz(STACK.s, 0), r: STACK.r + 0.25, y0: STACK.y0, y1: STACK.y0 + STACK.H, walkable: false, climbable: false, tag });
  // the damper in 5's south door: up once the Stoker is still
  { const D = DOORS.find((d) => d.id === 'damper5'), K = CH[5], s = K.s + Math.cos(D.th) * K.a, p = Math.sin(D.th) * K.b + 0.75; out.damper = lbox(C, s - 1.5, s + 1.5, p - 0.22, p + 0.22, D.y0 - 1, D.y1 + 0.5, { walkable: false, climbable: false }); }
  // the rock on the brow
  C.addBox({ x: wx(ROCK.s, ROCK.p), z: wz(ROCK.s, ROCK.p), hx: 5.2, hz: 5.4, yaw: 0, y0: BROW - 4, y1: BROW + 9, walkable: false, climbable: false, tag });
  return out;
}
