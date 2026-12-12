// The Margin: what else the Makers left drawn and unfinished past the last line, besides the figures.
//
//  - THE STILL LIFE. A plinth set up to be drawn, with the things a draughtsman learns on: a ball, a
//    block, a cone, a jar. Drawn huge, the way a page is huge to the hand on it, and finished
//    unevenly: the ball is done, the block is half a block, the cone dissolves into its axis, the jar
//    is drawn down one side only. The Scrawls come to it and trace it with their worked hands; while
//    one traces, the part it traces fills in a little, and when they leave it slips back.
//  - THE UNFIRED ROW. Jars set out in a row past the last line, before the line was written ("Set
//    no more jars out there. They only hear the quiet."). Each was drawn less than the one before,
//    from the foot up: the first is a jar, the last is a ring on the ground. The last two are not
//    there enough to bump into.
//  - THE RULED GROUND. The Makers' perspective: lines ruled on the bare ground, fanning toward a point
//    past the Edge, crossed by others that crowd together as they go; past the Edge they lift off
//    the ground and meet on a horizon line ruled across the empty air at the height of an eye.
//
// The still life and the row are Drafts that never wake (draft.js draws them, pencil and all).

import * as THREE from 'three';
import { Draft, clamp, hash, CONS, TERRA, GROUND } from './draft.js';
import { BoxShape, CylinderShape } from '../physics/colliders.js';

const L = (a, b, r0, r1, belly = 0, fin = 1) => ({ k: 'limb', a, b, r: [r0, r1], belly, fin: Array.isArray(fin) ? fin : [fin, fin] });
const E = (c, r, fin = 1, more = {}) => ({ k: 'ell', c, r, fin, ...more });
const still = { action: [], girdles: [], chains: [], feet: [], stride: 1, annotate: false, hand: null, eye: null };

export const STILL_LIFE = {
  kind: 'still', scale: 1.6, height: 2.4, hp: 1, paper: '#f0e7d2', accent: '#c0613e', tone: 0.12, ...still,
  joints: [
    { n: 'plinth', p: null, pos: [0, 0, 0], prims: [{ k: 'box', c: [0, 0.55, 0], s: [1.9, 1.1, 1.1], fin: 0.95 }, { k: 'box', c: [0, 1.14, 0], s: [2.05, 0.08, 1.22], fin: 0.5 }] },
    { n: 'sphere', p: 'plinth', pos: [-0.55, 1.18, 0.1], prims: [E([0, 0.36, 0], [0.36, 0.36, 0.36], 1.05)] },
    { n: 'cube', p: 'plinth', pos: [0.18, 1.18, -0.22], prims: [{ k: 'box', c: [0, 0.3, 0], s: [0.62, 0.62, 0.62], fin: 0.5 }] },
    { n: 'cone', p: 'plinth', pos: [0.66, 1.18, 0.2], prims: [L([0, 0.04, 0], [0, 1.02, 0], 0.27, 0.012, 0, [1.0, 0.25])] },
    { n: 'jar', p: 'plinth', pos: [-0.04, 1.18, 0.36], prims: [
      E([0, 0.3, 0], [0.22, 0.3, 0.22], [0.2, 1.15], { finAxis: 0, finRange: [-0.2, 0.18] }),
      L([0, 0.54, 0], [0, 0.8, 0], 0.095, 0.115, -0.25, [0.6, 0.3]),
    ] },
  ],
};

// The model's stand, east in the Margin: a low drafted dais, a cloth thrown over one corner. The Sitter
// stands on it (sitter.js), facing back over the line.
export const STAND = { x: 24, z: -50.5, yaw: -2.55, h: 0.3 };
export const STAND_PLAN = {
  kind: 'stand', scale: 1, height: 0.6, hp: 1, paper: '#efe5cf', accent: '#c0613e', tone: 0.08, ...still,
  joints: [
    { n: 'dais', p: null, pos: [0, 0, 0], prims: [{ k: 'box', c: [0, STAND.h / 2, 0], s: [2.6, STAND.h, 2.6], fin: 0.9 }] },
    { n: 'cloth', p: 'dais', pos: [0.9, STAND.h, 0.85], prims: [E([0, 0.02, 0], [0.55, 0.06, 0.5], [0.3, 1.1], { finAxis: 0, finRange: [-0.4, 0.3] })] },
  ],
};

const ROW_N = 6, ROW_GAP = 1.45;
export const ROW = {
  kind: 'row', scale: 1.3, height: 1.4, hp: 1, paper: '#efe6d0', accent: '#c0613e', tone: 0.05, ring: false, ...still,
  joints: Array.from({ length: ROW_N }, (_, i) => {
    const k = 0.9 + 0.2 * hash(i * 7 + 3), r = 0.3 * k, h = 0.42 * (0.92 + 0.2 * hash(i * 11 + 1));
    return { n: 'j' + i, p: null, pos: [i * ROW_GAP, 0, (hash(i * 5) - 0.5) * 0.3], prims: [
      E([0, h, 0], [r, h, r], [0.72, 1.25], { finAxis: 1, finRange: [-h * 0.9, h * 0.8] }),
      L([0, h * 1.85, 0], [0, h * 2.4, 0], r * 0.42, r * 0.52, -0.25, [1.1, 1.25]),
    ] };
  }),
};

/** A Draft that never wakes: drawn in place, its parts finished to different stages. */
export class Study extends Draft {
  constructor(drafts, plan, x, z, yaw, id, finish = []) {
    super(drafts, plan, x, z, id);
    this.yaw = this.visYaw = yaw;
    this.mode = 'still'; this.erase = 0;
    this.base = plan.joints.map((_, i) => finish[i] || 0);
    this.prog = plan.joints.map(() => 0);          // how far a tracer has brought each part on
    this.tracedT = plan.joints.map(() => 0);
    this.syncGround();
  }
  get alive() { return false; }
  get state() { return 'still'; }
  /** Set on the ground once: it never moves, and must not climb onto its own collider. */
  syncGround() { if (this._grounded) return; super.syncGround(); this._grounded = true; }

  /** Where a tracer stands and what it traces: each part's centre, in the world. */
  marks() {
    this.root.updateMatrixWorld(true);
    return this.plan.joints.map((j, i) => {
      const c = new THREE.Vector3().copy(this.centres[i]).applyMatrix4(this.J[j.n].matrixWorld);
      const pr = j.prims[0], r = (pr.r ? Math.max(pr.r[0], pr.r[1] ?? 0) : pr.s ? Math.max(...pr.s) * 0.5 : 0.3) * this.scale;
      return { study: this, part: i, pos: c, r: Math.max(0.25, r) };
    });
  }
  /** A tracer is working on this part: it fills in a little. */
  traced(part, dt) { this.prog[part] = Math.min(0.75, this.prog[part] + dt * 0.06); this.tracedT[part] = 3; }

  think(dt) {
    for (let i = 0; i < this.prog.length; i++) {
      this.tracedT[i] -= dt;
      if (this.tracedT[i] < 0) this.prog[i] = Math.max(0, this.prog[i] - dt * 0.012);   // and it slips back once they leave it
      this.fixT[i] = this.base[i] + this.prog[i];
    }
    return this.blank();
  }

  pose() {
    this.resetPose();
    if (this.J.cube) this.J.cube.rotation.y = 0.55;                       // the block, turned to show two faces
    if (this.J.cone) this.J.cone.rotation.z = 0.0;
  }

  /** The row's baseline, ruled under the jars, ticked at each; the still life's cast shadows, hatched on the ground. */
  extraLines(seg) {
    const y = this.vis.y + 0.035, M = this.root.matrixWorld;
    const p = this._q || (this._q = new THREE.Vector3()), q = this._q2 || (this._q2 = new THREE.Vector3());
    if (this.kind === 'row') {
      p.set(-0.7, 0, 0.45).applyMatrix4(M); q.set((ROW_N - 1) * ROW_GAP + 0.9, 0, 0.45).applyMatrix4(M);
      seg(p.x, y, p.z, q.x, y, q.z, 0.004, GROUND);
      for (let i = 0; i < ROW_N; i++) {
        p.set(i * ROW_GAP, 0, 0.36).applyMatrix4(M); q.set(i * ROW_GAP, 0, 0.56).applyMatrix4(M);
        seg(p.x, y, p.z, q.x, y, q.z, 0.003, GROUND);
      }
      // the number of each, in the Makers' script: a few level strokes, fewer down the row
      for (let i = 0; i < ROW_N; i++) for (let r = 0; r < 3 - (i >> 1); r++) {
        p.set(i * ROW_GAP - 0.12, 0, 0.7 + r * 0.07).applyMatrix4(M); q.set(i * ROW_GAP + 0.1, 0, 0.7 + r * 0.07).applyMatrix4(M);
        seg(p.x, y, p.z, q.x, y, q.z, 0.003, CONS);
      }
    } else {
      // the shadow of the plinth, cast away from the sun and hatched in parallel strokes
      const S = this.drafts.sunDir, sx = -S.x, sz = -S.z, sl = Math.hypot(sx, sz) || 1, ux = sx / sl, uz = sz / sl;
      const len = clamp(1.6 / Math.max(0.25, S.y), 1.2, 4.5);
      for (let i = 0; i < 9; i++) {
        p.set(-1.4 + i * 0.35, 0, -0.85).applyMatrix4(M);
        seg(p.x, y, p.z, p.x + ux * len * (0.75 + 0.25 * hash(i + this._step)), y, p.z + uz * len * (0.75 + 0.25 * hash(i + 7)), 0.01, GROUND);
      }
      // and a terracotta tick on whatever a tracer brought furthest
      let best = -1, bp = 0.15;
      this.prog.forEach((v, i) => { if (v > bp) { bp = v; best = i; } });
      if (best >= 0) { const c = this.marks()[best].pos; seg(c.x - 0.1, c.y + 0.55, c.z, c.x + 0.05, c.y + 0.42, c.z, 0.003, TERRA); }
    }
  }
}

/**
 * The Makers' perspective, ruled across the Margin. A pencilled construction, not a figure, so it does not
 * boil; but it is graphite, and the crumbs eat it (crumbs.js): each ground segment keeps how much of it is
 * eaten, and the Hatchers rule it in again (life.js). Returns { lines, segs, refresh }.
 */
export function ruledGround(world, lineZ, edgeZ = -58.6) {
  const W = world.collision, segs = [];
  const C = [0.07, 0.062, 0.056], F = [0.16, 0.15, 0.14];
  const vp = { x: 1, z: -80 }, gy0 = W.groundHeight(1, -50, 30), eye = gy0 + 1.62;
  const jit = (k) => (hash(k) - 0.5) * 0.05;
  const push = (ax, ay, az, bx, by, bz, c, ground = false, run = -1) => segs.push({ a: [ax, ay, az], b: [bx, by, bz], c, ground, run, eaten: 0, x: (ax + bx) / 2, z: (az + bz) / 2 });
  let runs = 0;
  // a line along the ground from a to b, following it, hand-ruled (a little waver, overshoots, gaps)
  const ground = (ax, az, bx, bz, c, k) => {
    const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, bz - az) / 1.2)), run = runs++;
    let px = 0, py = 0, pz = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = ax + (bx - ax) * t + jit(k * 97 + i), z = az + (bz - az) * t + jit(k * 61 + i);
      const y = W.groundHeight(x, z, 30) + 0.03;
      if (i && hash(k * 13 + i) > 0.06) push(px, py, pz, x, y, z, c, true, run);
      px = x; py = y; pz = z;
    }
  };
  // the fan: from just past the last line out to the Edge, aimed at the vanishing point
  const xs = [];
  for (let x = -15; x <= 17; x += 2.6) xs.push(x);
  const z0 = (x) => lineZ(x) - 1.4;
  xs.forEach((x, k) => {
    const a = z0(x), t = (edgeZ - a) / (vp.z - a), ex = x + (vp.x - x) * t;
    ground(x, a, ex, edgeZ, C, k + 1);
    // past the Edge it lifts off the ground and runs on through the air to the point on the horizon
    const ey = W.groundHeight(ex, edgeZ + 0.2, 30) + 0.03;
    const n = 10;
    for (let i = 0; i < n; i++) {
      if (i % 2) continue;                                     // dashed: a construction line, not a made one
      const t0 = i / n, t1 = (i + 1) / n;
      push(ex + (vp.x - ex) * t0, ey + (eye - ey) * t0, edgeZ + (vp.z - edgeZ) * t0, ex + (vp.x - ex) * t1, ey + (eye - ey) * t1, edgeZ + (vp.z - edgeZ) * t1, F);
    }
  });
  // the crossings: closer together the further they go, as a receding floor's would
  for (let i = 0; i < 9; i++) {
    const u = i / 8, z = -43.2 - 15.2 * (1 - Math.pow(1 - u, 1.6)) + jit(i * 5) * 4;
    const t = (z - z0(xs[0])) / (vp.z - z0(xs[0]));
    const xa = xs[0] + (vp.x - xs[0]) * t - 0.4, xb = xs[xs.length - 1] + (vp.x - xs[xs.length - 1]) * t + 0.4;
    ground(xa, z, xb, z, C, 200 + i);
  }
  // the horizon, ruled across the empty air at the height of an eye, with a cross at the vanishing point
  for (let x = -70; x < 70; x += 4) if (hash(x * 3 + 1) > 0.08) push(x, eye + jit(x) * 0.4, vp.z, x + 4.2, eye + jit(x + 4) * 0.4, vp.z, F);
  push(vp.x - 0.8, eye - 0.8, vp.z, vp.x + 0.8, eye + 0.8, vp.z, C); push(vp.x - 0.8, eye + 0.8, vp.z, vp.x + 0.8, eye - 0.8, vp.z, C);
  const pos = new Float32Array(segs.length * 6), col = new Float32Array(segs.length * 6);
  segs.forEach((s, i) => { col.set([...s.c, ...s.c], i * 6); });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.75, depthWrite: false });
  const lines = new THREE.LineSegments(g, m); lines.name = 'ruled-ground'; lines.renderOrder = 5; lines.frustumCulled = false;
  /** Write each segment at its uneaten length (an eaten one shrinks toward its middle, then is gone). */
  const refresh = () => {
    segs.forEach((s, i) => {
      const f = clamp(1 - s.eaten, 0, 1) * 0.5, o = i * 6;
      for (let k = 0; k < 3; k++) { const mid = (s.a[k] + s.b[k]) / 2, h = (s.b[k] - s.a[k]) * f; pos[o + k] = mid - h; pos[o + 3 + k] = mid + h; }
    });
    g.attributes.position.needsUpdate = true;
  };
  refresh();
  return { lines, segs, refresh };
}

/** The Margin's landmarks: their Drafts, their colliders, the ruled ground. */
export function buildMargin(drafts, lineZ) {
  const W = drafts.world.collision;
  const studies = [
    new Study(drafts, STILL_LIFE, -6.5, -47, 0.25, 100, [0, 0, 0, 0, 0]),
    new Study(drafts, ROW, 5.2, -57.2, -0.06, 101, [0, -0.18, -0.34, -0.5, -0.66, -0.86]),
    new Study(drafts, STAND_PLAN, STAND.x, STAND.z, STAND.yaw, 102, [0, -0.2]),
  ];
  const shapes = [];
  const sl = studies[0], gy = sl.pos.y;
  shapes.push(new BoxShape({ x: sl.pos.x, z: sl.pos.z, hx: 0.95 * 1.6 + 0.04, hz: 0.6 * 1.6, yaw: sl.yaw, y0: gy - 1, y1: gy + 1.18 * 1.6, tag: 'study' }));
  const row = studies[1]; row.root.position.copy(row.pos); row.root.rotation.y = row.yaw; row.root.updateMatrixWorld(true);
  for (let i = 0; i < ROW_N - 2; i++) {
    const c = new THREE.Vector3(i * ROW_GAP, 0, 0).applyMatrix4(row.root.matrixWorld);
    shapes.push(new CylinderShape({ x: c.x, z: c.z, r: 0.34 * 1.3, y0: gy - 1, y1: W.groundHeight(c.x, c.z, 30) + 1.25, walkable: false, tag: 'study' }));
  }
  { const st = studies[2], y = st.pos.y;
    shapes.push(new BoxShape({ x: st.pos.x, z: st.pos.z, hx: 1.3, hz: 1.3, yaw: st.yaw, y0: y - 1, y1: y + STAND.h, tag: 'stand' })); }
  for (const s of shapes) W.add(s);
  const ruled = ruledGround(drafts.world, lineZ);
  return { studies, shapes, ruled: ruled.lines, ground: ruled, marks: () => studies.flatMap((s) => s.marks()) };
}
