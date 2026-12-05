// The Scrawl: a hungry, unfinished Draft. A tall figure that is almost all construction line.
//
// Body: 17 rigid parts (pelvis, spine, chest, neck, head, two arms of shoulder / elbow / wrist with
// three long fingers each, two legs of hip / knee / ankle), baked into one geometry and posed by
// joint groups; drawn by draftMaterial.js. Over it, a layer of graphite that a draughtsman would
// leave: guide circles at every joint, a centre-line through the body with proportion ticks, limb
// axes that overshoot the hands and feet, an eye-line across the face, a few stray strokes, and a
// ruled ring on the ground. All of it re-rolls its tremble ten times a second, and the pose itself
// is sampled at ten frames a second, so it moves like a drawing being redrawn.
//
// Life: it sleeps as a ring and a few scribbles until something written comes near, draws itself in
// from the feet up, stalks, rears back, lunges and smudges whatever it reaches. A blow staggers it; a
// ray *inks* it (two rays decide it), and a decided Scrawl comes apart into hatch-dust.
// It cannot hold a shape on written ground: it thins at the last line and will not cross it.
//
// The Hatcher is the same drawing left smaller and hunched, by a hand that gave up on its legs and
// worked only on the throwing arm: it keeps its distance and flings hatch-strokes, which can cross
// the last line for a while before the written ground rubs them out (drafts.js flies them).

import * as THREE from 'three';
import { draftMaterials, PARTS } from './draftMaterial.js';

const V = THREE.Vector3;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (x) => x * x * (3 - 2 * x);
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const BOIL = 10;                                   // redraws per second

// ---- the body: joints and the primitives baked into each. e: ellipsoid [cx cy cz rx ry rz accent]; c: tapered cylinder [cx cy cz rTop rBot len dx dy dz accent]
const FING = (sx) => [[-0.02, -0.25], [0, 0], [0.02, 0.25]].map(([x, lean]) => ['c', sx * x, -0.09 - 0.15, 0, 0.011, 0.006, 0.3, sx * lean, -1, 0.05 * (lean ? 0 : 2)]);
const ARM = (s, side) => [
  { n: 'sh' + side, p: 'chest', pos: [s * 0.24, 0.30, 0], prims: [['e', 0, 0, 0, 0.06, 0.06, 0.06], ['c', 0, -0.275, 0, 0.045, 0.032, 0.55, 0, -1, 0]] },
  { n: 'el' + side, p: 'sh' + side, pos: [0, -0.55, 0], prims: [['e', 0, 0, 0, 0.04, 0.04, 0.04], ['c', 0, -0.275, 0, 0.032, 0.024, 0.55, 0, -1, 0]] },
  { n: 'wr' + side, p: 'el' + side, pos: [0, -0.55, 0], prims: [['e', 0, -0.05, 0, 0.035, 0.055, 0.015], ...FING(s)] },
];
const LEG = (s, side) => [
  { n: 'hip' + side, p: 'pelvis', pos: [s * 0.10, -0.04, 0], prims: [['e', 0, 0, 0, 0.075, 0.075, 0.075], ['c', 0, -0.26, 0, 0.07, 0.05, 0.52, 0, -1, 0]] },
  { n: 'kn' + side, p: 'hip' + side, pos: [0, -0.52, 0], prims: [['e', 0, 0, 0, 0.05, 0.05, 0.05], ['c', 0, -0.25, 0, 0.045, 0.032, 0.5, 0, -1, 0]] },
  { n: 'ank' + side, p: 'kn' + side, pos: [0, -0.5, 0], prims: [['e', 0, -0.03, 0.06, 0.045, 0.03, 0.12]] },
];
const JOINTS = [
  { n: 'pelvis', p: null, pos: [0, 1.09, 0], prims: [['e', 0, 0, 0, 0.16, 0.11, 0.10]] },
  { n: 'spine', p: 'pelvis', pos: [0, 0.08, 0], prims: [['c', 0, 0.15, 0, 0.12, 0.095, 0.3, 0, 1, 0]] },
  { n: 'chest', p: 'spine', pos: [0, 0.30, 0], prims: [['e', 0, 0.15, 0, 0.19, 0.24, 0.12], ['e', -0.06, 0.15, 0.105, 0.055, 0.065, 0.02, 1]] },
  { n: 'neck', p: 'chest', pos: [0, 0.38, 0], prims: [['c', 0, 0.08, 0, 0.035, 0.045, 0.17, 0, 1, 0]] },
  { n: 'head', p: 'neck', pos: [0, 0.17, 0], prims: [['e', 0, 0.13, 0.01, 0.10, 0.14, 0.105], ['e', 0.04, 0.14, 0.098, 0.018, 0.018, 0.018, 2]] },
  ...ARM(1, 'L'), ...ARM(-1, 'R'), ...LEG(1, 'L'), ...LEG(-1, 'R'),
];
export const HEIGHT = 2.3;

function primGeometry(pr) {
  const kind = pr[0];
  let g;
  if (kind === 'e') {
    const [, cx, cy, cz, rx, ry, rz] = pr;
    g = new THREE.SphereGeometry(1, 12, 9);
    const p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      p.setXYZ(i, cx + x * rx, cy + y * ry, cz + z * rz);
      const nx = x / rx, ny = y / ry, nz = z / rz, l = Math.hypot(nx, ny, nz) || 1;
      n.setXYZ(i, nx / l, ny / l, nz / l);
    }
  } else {
    const [, cx, cy, cz, rt, rb, len, dx, dy, dz] = pr;
    g = new THREE.CylinderGeometry(rt, rb, len, 8, 1, false);
    const d = new V(dx, dy, dz).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), d);
    g.applyQuaternion(q); g.translate(cx, cy, cz);
  }
  return g;
}

function bakeBody() {
  const pos = [], nor = [], part = [], acc = [], idx = [];
  JOINTS.forEach((j, i) => {
    for (const pr of j.prims) {
      const g = primGeometry(pr), a = pr[pr.length - 1] > 0 && pr[pr.length - 1] <= 2 && (pr[0] === 'e' ? pr.length === 8 : pr.length === 11) ? pr[pr.length - 1] : 0;
      const base = pos.length / 3, P = g.attributes.position, N = g.attributes.normal;
      for (let k = 0; k < P.count; k++) { pos.push(P.getX(k), P.getY(k), P.getZ(k)); nor.push(N.getX(k), N.getY(k), N.getZ(k)); part.push(i); acc.push(a); }
      for (const ix of g.index.array) idx.push(base + ix);
      g.dispose();
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  geo.setAttribute('aAccent', new THREE.Float32BufferAttribute(acc, 1));
  geo.setIndex(idx);
  geo.boundingSphere = new THREE.Sphere(new V(0, 1.2, 0), 4);
  return geo;
}
let BODY = null;

export class Scrawl {
  constructor(drafts, x, z, id, kind = 'scrawl') {
    this.drafts = drafts; this.id = id; this.home = new V(x, 0, z); this.kind = kind; this.ranged = kind === 'hatcher';
    this.pos = new V(x, 0, z); this.yaw = Math.PI; this.scale = this.ranged ? 0.7 : 0.92; this.maxHp = this.ranged ? 1.5 : 3;
    this.mode = 'sketch'; this.t = 0; this.erase = 1; this.ink = 0; this.hp = this.maxHp; this.cd = 0; this.flash = 0;
    this.vel = new V(); this.seed = id * 17 + 3; this.hurtDone = false; this.alertT = 0; this.near = 0;
    // joints
    this.root = new THREE.Group(); this.root.scale.setScalar(this.scale);
    this.J = {};
    for (const j of JOINTS) {
      const g = new THREE.Group(); g.position.set(...j.pos); this.J[j.n] = g;
      (j.p ? this.J[j.p] : this.root).add(g);
    }
    this.order = JOINTS.map((j) => this.J[j.n]);
    this.parts = Array.from({ length: PARTS }, () => new THREE.Matrix4());
    this.shard = JOINTS.map(() => ({ p: new V(), v: new V(), r: new V(), w: new V() }));
    this.mats = draftMaterials(this.parts, id + 1);
    if (this.ranged) { this.mats.uniforms.uPaper.value.set('#e6dac2'); this.mats.uniforms.uAccent.value.set('#b0683a'); }
    BODY = BODY || bakeBody();
    this.mesh = new THREE.Mesh(BODY, this.mats.fill); this.mesh.frustumCulled = false; this.mesh.name = 'scrawl';
    this.hull = new THREE.Mesh(BODY, this.mats.hull); this.hull.frustumCulled = false; this.hull.name = 'scrawl-ink';
    this.mesh.renderOrder = this.hull.renderOrder = 4;
    // graphite: construction lines (segments written each frame)
    this.maxSeg = 1100;
    const lg = new THREE.BufferGeometry();
    this.lpos = new Float32Array(this.maxSeg * 6);
    lg.setAttribute('position', new THREE.BufferAttribute(this.lpos, 3).setUsage(THREE.DynamicDrawUsage));
    this.lmat = new THREE.LineBasicMaterial({ color: '#241f1d', transparent: true, opacity: 0.85, depthWrite: false });
    this.lines = new THREE.LineSegments(lg, this.lmat); this.lines.frustumCulled = false; this.lines.renderOrder = 6; this.lines.name = 'scrawl-lines';
    // static scribbles on the ground, laid out once relative to its home
    this.scrib = [];
    for (let k = 0; k < 3; k++) {
      const cx = (hash(this.seed + k * 5) - 0.5) * 1.5, cz = (hash(this.seed + k * 5 + 1) - 0.5) * 1.5, pts = [];
      for (let i = 0; i < 20; i++) { const a = i * 0.9 + k, r = 0.1 + 0.34 * i / 20; pts.push([cx + Math.cos(a) * r * (1 + 0.3 * (hash(this.seed + k * 40 + i) - 0.5)), cz + Math.sin(a) * r * 0.8]); }
      this.scrib.push(pts);
    }
    this.group = new THREE.Group(); this.group.name = 'scrawl-group';
    this.group.add(this.mesh, this.hull, this.lines, this.root);
    this.root.visible = true;
    this.pose({ t: 0, amp: 0, phase: 0, crouch: 1 });
    this.syncGround(); this.writeParts(0); this.writeLines(0, null, 0);
  }

  // ---- the ray / melee target interface
  get x() { return this.pos.x; }
  get z() { return this.pos.z; }
  get y0() { return this.pos.y; }
  get top() { return this.pos.y + HEIGHT * this.scale; }
  get alive() { return this.mode !== 'sketch' && this.mode !== 'draw' && this.mode !== 'unsketch' && this.mode !== 'inked' && this.mode !== 'shatter' && this.mode !== 'gone'; }
  /** What the ray's aim assist asks of a target: 'standing' while it can be hit. */
  get state() { return this.alive ? 'standing' : 'down'; }

  /** A hit from the ray (power 2.2) or a blow (1 to 1.5). Returns true if it connected. */
  strike(point, dx, dz, power) {
    if (!this.alive) return false;
    const ray = power > 2;
    this.hp -= ray ? 1.6 : power;                 // two rays, or three blows
    this.flash = 1; this.drafts.onHit(this, point, ray);
    const l = Math.hypot(dx, dz) || 1;
    if (this.hp <= 0.05) { this.enter('inked'); this.vel.set(dx / l * 1.5, 0, dz / l * 1.5); return true; }
    this.enter('stagger'); this.vel.set(dx / l * (ray ? 5.5 : 4 + power), 0, dz / l * (ray ? 5.5 : 4 + power));
    this.ink = ray ? 0.55 : 0.15;
    return true;
  }

  /** Drawn again at home, as if it had never been undone. */
  revive() { this.pos.copy(this.home); this.hp = this.maxHp; this.ink = 0; this.erase = 1; this.vel.set(0, 0, 0); this.enter('sketch'); this.group.visible = true; }

  enter(s) { this.mode = s; this.t = 0; this.hurtDone = false; }

  syncGround() { const W = this.drafts.world.collision; this.pos.y = W.groundHeight(this.pos.x, this.pos.z, this.pos.y + 0.6); }

  // ---------------------------------------------------------------- pose
  pose(P) {
    const J = this.J, t = P.t, amp = P.amp, ph = P.phase, sw = Math.sin(ph) * amp, cr = P.crouch || 0;
    J.pelvis.position.y = 1.09 - 0.30 * cr + 0.03 * Math.abs(Math.cos(ph)) * amp;
    J.pelvis.rotation.y = -sw * 0.12;
    J.spine.rotation.x = 0.16 + 0.55 * cr + (P.lean || 0);
    J.chest.rotation.x = 0.10; J.chest.rotation.y = sw * 0.3; J.chest.rotation.z = 0.05 * Math.sin(t * 0.9);
    J.neck.rotation.x = -0.2 - 0.3 * cr; J.head.rotation.z = 0.22 * Math.sin(t * 0.7 + this.seed); J.head.rotation.x = 0.1 + (P.headX || 0);
    J.head.rotation.y = P.look || 0;
    for (const [side, s] of [['L', 1], ['R', -1]]) {
      const o = s > 0 ? 1 : -1;
      J['hip' + side].rotation.x = -sw * 0.6 * o - 0.25 * cr;
      J['kn' + side].rotation.x = 0.12 + amp * 0.75 * Math.max(0, Math.cos(ph) * o) + 1.15 * cr;
      J['ank' + side].rotation.x = -(J['hip' + side].rotation.x + J['kn' + side].rotation.x) * 0.55;
      J['sh' + side].rotation.x = sw * 0.5 * o + 0.1;
      J['sh' + side].rotation.z = s * (0.10 + 0.06 * Math.sin(t * 1.3 + s));
      J['el' + side].rotation.x = -0.35 - amp * 0.35 - 0.3 * cr;
      J['wr' + side].rotation.x = -0.15 + 0.2 * Math.sin(t * 3 + s * 2);
      J['wr' + side].rotation.z = s * 0.1;
    }
    const w = P.windup || 0, k = P.strike || 0, st = P.stagger || 0, th = P.throw || 0;
    if (th > 0) {          // cocked: the throwing arm back over the head, the body wound away
      J.shR.rotation.x = lerp(J.shR.rotation.x, -2.9, th); J.shR.rotation.z = lerp(J.shR.rotation.z, -0.35, th);
      J.elR.rotation.x = lerp(J.elR.rotation.x, -1.7, th); J.chest.rotation.y -= 0.55 * th; J.spine.rotation.x = lerp(J.spine.rotation.x, -0.1, th);
      J.wrR.rotation.x = -0.6 * th;
    } else if (th < 0) {   // flung: the arm whips through and the body follows it
      const f = -th;
      J.shR.rotation.x = lerp(J.shR.rotation.x, -1.25, f); J.elR.rotation.x = lerp(J.elR.rotation.x, -0.1, f); J.wrR.rotation.x = 0.5 * f;
      J.chest.rotation.y += 0.5 * f; J.spine.rotation.x = lerp(J.spine.rotation.x, 0.55, f);
    }
    if (w > 0) {
      J.spine.rotation.x = lerp(J.spine.rotation.x, -0.55, w); J.head.rotation.x = lerp(J.head.rotation.x, -0.35, w);
      for (const [side, s] of [['L', 1], ['R', -1]]) {
        J['sh' + side].rotation.x = lerp(J['sh' + side].rotation.x, -2.7, w); J['sh' + side].rotation.z = lerp(J['sh' + side].rotation.z, s * 0.55, w);
        J['el' + side].rotation.x = lerp(J['el' + side].rotation.x, -0.7, w);
        J['wr' + side].rotation.x = 0.35 * Math.sin(t * 38 + s) * w;
      }
    }
    if (k > 0) {
      J.spine.rotation.x = lerp(J.spine.rotation.x, 0.85, k); J.head.rotation.x = lerp(J.head.rotation.x, 0.3, k);
      for (const [side, s] of [['L', 1], ['R', -1]]) {
        J['sh' + side].rotation.x = lerp(J['sh' + side].rotation.x, -0.25, k); J['sh' + side].rotation.z = lerp(J['sh' + side].rotation.z, s * 0.25, k);
        J['el' + side].rotation.x = lerp(J['el' + side].rotation.x, -0.15, k);
      }
    }
    if (st > 0) {
      J.spine.rotation.x = lerp(J.spine.rotation.x, -0.55, st); J.head.rotation.x = lerp(J.head.rotation.x, -0.5, st); J.head.rotation.z += 0.5 * st;
      for (const [side, s] of [['L', 1], ['R', -1]]) { J['sh' + side].rotation.x = lerp(J['sh' + side].rotation.x, -1.3, st); J['sh' + side].rotation.z = lerp(J['sh' + side].rotation.z, s * 0.9, st); }
    }
  }

  // ---------------------------------------------------------------- per frame
  update(dt, player, time, camera) {
    const D = this.drafts, W = D.world.collision;
    this.flash = Math.max(0, this.flash - dt * 4);
    const dx = player.pos.x - this.pos.x, dz = player.pos.z - this.pos.z, d = Math.hypot(dx, dz);
    this.t += dt; this.cd = Math.max(0, this.cd - dt);
    const faceYaw = Math.atan2(dx, dz);
    const turn = (rate) => { let a = faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += a * Math.min(1, dt * rate); };
    let amp = 0, windup = 0, strike = 0, stagger = 0, crouch = 0, move = 0, lean = 0, thr = 0;
    const S = this.mode;
    const near = D.leashNear(this.pos);
    switch (S) {
      case 'sketch':
        this.erase = 1; this.ink = 0; crouch = 1;
        if (D.canWake(this, d) && this.t > 0.4) { this.enter('draw'); D.onWake(this); }
        break;
      case 'draw': {
        const k = clamp(this.t / 1.9, 0, 1);
        this.erase = 1 - ease(k); crouch = 1 - ease(clamp((k - 0.25) / 0.75, 0, 1)); turn(3);
        if (k >= 1) { this.enter('stalk'); this.cd = 0.9; }
        break;
      }
      case 'unsketch':
        this.erase = clamp(this.t / 1.2, 0, 1); crouch = this.erase * 0.8;
        if (this.erase >= 1) { this.enter('sketch'); this.pos.x = this.home.x; this.pos.z = this.home.z; this.hp = this.maxHp; }
        break;
      case 'stalk': {
        this.erase = near * 0.3;
        turn(5);
        if (d > 30) { this.enter('unsketch'); break; }
        if (this.ranged) {
          // keep its distance: come into throwing range, back off when he closes, sidestep otherwise
          crouch = 0.3; lean = 0.2;
          let mx = 0, mz = 0; const ux = dx / (d || 1), uz = dz / (d || 1);
          if (d > 10) { const w = D.leashClamp(player.pos), tx = w.x - this.pos.x, tz = w.z - this.pos.z, tl = Math.hypot(tx, tz); if (tl > 1.2) { mx = tx / tl; mz = tz / tl; } }
          else if (d < 5) { mx = -ux; mz = -uz; }
          else { const s = Math.sin(this.t * 0.6 + this.seed) > 0 ? 0.6 : -0.6; mx = -uz * s; mz = ux * s; }
          const sp = d < 5 ? 2.3 : 1.4;
          this.vel.set(mx * sp, 0, mz * sp); move = mx || mz ? 1 : 0; amp = move * 0.8;
          if (d < 17 && d > 1.5 && this.cd <= 0 && D.throwSlot(this) && D.inRange(player.pos)) { this.enter('throw'); D.onWindup(this); }
          break;
        }
        const want = D.leashClamp(player.pos);
        const tdx = want.x - this.pos.x, tdz = want.z - this.pos.z, td = Math.hypot(tdx, tdz);
        const sp = d > 3 ? 1.7 : 1.1;
        if (td > 1.6) { this.vel.set(tdx / td * sp, 0, tdz / td * sp); amp = 0.9; move = 1; } else this.vel.multiplyScalar(0.8);
        lean = 0.12;
        if (d < 2.7 && this.cd <= 0 && !D.leashBlocked(this.pos, player.pos) && D.attackSlot(this)) { this.enter('windup'); this.strikeDir = faceYaw; D.onWindup(this); }
        else if (d < 2.7 && this.cd <= 0) this.cd = 1.2;
        break;
      }
      case 'windup': {
        this.erase = near * 0.3; windup = ease(clamp(this.t / 0.5, 0, 1)); turn(8); this.vel.set(0, 0, 0);
        if (this.t >= 0.62) { this.enter('strike'); this.strikeDir = this.yaw; D.onLunge(this); }
        break;
      }
      case 'strike': {
        this.erase = near * 0.3; const k = clamp(this.t / 0.34, 0, 1);
        windup = 1 - k; strike = Math.min(1, k * 2.2);
        const sp = 6.5 * (1 - k * 0.7);
        this.vel.set(Math.sin(this.strikeDir) * sp, 0, Math.cos(this.strikeDir) * sp);
        if (!this.hurtDone && this.t > 0.08 && this.t < 0.28 && d < 2.0 && Math.abs(player.pos.y - this.pos.y) < 1.6) { this.hurtDone = true; D.hurtPlayer(this, 12); }
        if (k >= 1) { this.enter('recover'); }
        break;
      }
      case 'throw': {
        // the arm cocks back over the head, then flings: three strokes leave the hand
        this.erase = near * 0.3; turn(8); this.vel.multiplyScalar(0.7); crouch = 0.3;
        thr = this.t < 0.55 ? ease(clamp(this.t / 0.55, 0, 1)) : -clamp((this.t - 0.55) / 0.12, 0, 1);
        if (!this.hurtDone && this.t >= 0.58) { this.hurtDone = true; D.throwStrokes(this, player); }
        if (this.t > 1.0) { this.enter('stalk'); this.cd = 1.9 + Math.random() * 1.3; }
        break;
      }
      case 'recover':
        this.erase = near * 0.3; strike = 1 - ease(clamp(this.t / 0.5, 0, 1)); lean = 0.3 * (1 - this.t); this.vel.multiplyScalar(0.8);
        if (this.t > 0.75) { this.enter('stalk'); this.cd = 1.1 + Math.random() * 0.8; }
        break;
      case 'stagger':
        this.erase = near * 0.3; stagger = 1 - this.t / 0.5; this.vel.multiplyScalar(Math.exp(-dt * 6)); this.ink = Math.max(0, this.ink - dt * 0.9);
        if (this.t > 0.5) { this.enter('stalk'); this.cd = 0.6; }
        break;
      case 'inked':
        this.erase = 0; this.ink = clamp(this.t / 0.5, 0, 1); stagger = 0.6 + 0.2 * Math.sin(this.t * 60); this.vel.multiplyScalar(Math.exp(-dt * 8));
        if (this.t >= 0.6) { this.enter('shatter'); D.onShatter(this); this.initShards(); }
        break;
      case 'shatter':
        this.ink = Math.max(0, 1 - this.t * 0.6); this.erase = clamp((this.t - 0.25) / 0.9, 0, 1); this.vel.set(0, 0, 0);
        if (this.t > 1.25) { this.enter('gone'); }
        break;
      case 'gone': break;
    }
    // movement with the world's walls and the leash
    if (this.vel.lengthSq() > 1e-4 && S !== 'gone') {
      this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
      D.separate(this);
      const p = this._p || (this._p = new V()); p.set(this.pos.x, this.pos.y, this.pos.z);
      W.resolve(p, 0.3, 1.5, 0.15); this.pos.x = p.x; this.pos.z = p.z;
      D.leashApply(this.pos);
    }
    this.syncGround();
    if (S === 'stalk' && !this.ranged && this.vel.lengthSq() > 0.01) { const a = Math.atan2(this.vel.x, this.vel.z); let q = a - this.yaw; q = Math.atan2(Math.sin(q), Math.cos(q)); this.yaw += q * Math.min(1, dt * 4); }
    this.walkPhase = (this.walkPhase || 0) + dt * 7.5 * (move ? 1 : 0.4);

    // sampled at ten frames a second: the whole figure is redrawn, not smoothly moved
    const step = Math.floor(time * BOIL), tq = step / BOIL;
    if (step !== this._step) {
      this._step = step;
      this._pose = { t: tq, amp, phase: Math.floor(this.walkPhase * 1.6) / 1.6, crouch, windup, strike, stagger, lean, throw: thr };
      this.pose(this._pose);
    }
    this.writeParts(dt);
    const m = this.mats.uniforms;
    m.uBoil.value = time * BOIL; m.uErase.value = clamp(this.erase, 0, 1); m.uInk.value = this.ink; m.uFlash.value = this.flash * 0.7;
    m.uBaseY.value = this.pos.y; m.uHeight.value = HEIGHT * this.scale;
    m.uSun.value.copy(D.sunDir);
    this.writeLines(time, camera, step);
    const visible = this.mode !== 'gone';
    this.mesh.visible = this.hull.visible = visible && this.erase < 0.995;
    this.lines.visible = visible;
    this.lmat.opacity = this.mode === 'shatter' ? 0.85 * (1 - this.erase) : 0.85;
    this.near = near;
  }

  initShards() {
    const c = new V(this.pos.x, this.pos.y + 1.2, this.pos.z);
    this.order.forEach((g, i) => {
      const s = this.shard[i]; s.p.set(0, 0, 0);
      const wp = g.getWorldPosition(new V()).sub(c); wp.y += 0.3;
      s.v.copy(wp).normalize().multiplyScalar(1.4 + Math.random() * 1.6); s.v.y += 1.2 + Math.random();
      s.w.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(9); s.r.set(0, 0, 0);
    });
  }

  writeParts(dt) {
    this.root.position.set(this.pos.x, this.pos.y, this.pos.z); this.root.rotation.y = this.yaw;
    this.root.updateMatrixWorld(true);
    const shatter = this.mode === 'shatter';
    const mT = this._mt || (this._mt = new THREE.Matrix4()), mR = this._mr || (this._mr = new THREE.Matrix4()), e = this._e || (this._e = new THREE.Euler());
    this.order.forEach((g, i) => {
      const M = this.parts[i].copy(g.matrixWorld);
      if (shatter) {
        const s = this.shard[i];
        s.v.y -= 7 * dt; s.p.addScaledVector(s.v, dt); s.r.addScaledVector(s.w, dt);
        const floor = this.pos.y + 0.06 - g.matrixWorld.elements[13];     // parts land on the ground and skid
        if (s.p.y < floor) { s.p.y = floor; s.v.y *= -0.25; s.v.x *= 0.7; s.v.z *= 0.7; s.w.multiplyScalar(0.6); }
        mT.makeTranslation(s.p.x, s.p.y, s.p.z); e.set(s.r.x, s.r.y, s.r.z); mR.makeRotationFromEuler(e);
        M.premultiply(mT); M.multiply(mR);
      }
    });
  }

  // ---------------------------------------------------------------- graphite
  writeLines(time, camera, step) {
    const P = this.lpos; let n = 0;
    const R = this._R || (this._R = new V(1, 0, 0)), U = this._U || (this._U = new V(0, 1, 0));
    if (camera) { camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; R.set(e[0], e[1], e[2]); U.set(e[4], e[5], e[6]); }
    const seed = this.seed * 1031 + step * 7919;
    const jit = (k, a) => (hash(seed + k * 131) - 0.5) * a;
    let jk = 0;
    // each logical stroke is written twice, a hair apart, so that pencil reads at any pixel density
    const seg = (ax, ay, az, bx, by, bz, a = 0.01) => {
      if (n >= this.maxSeg - 2) return;
      const o = jk++;
      const ja = jit(o, a), jb = jit(o + 500, a), jc = jit(o + 900, a);
      for (let w = 0; w < 2; w++) {
        const off = w * 0.0035, ox = R.x * off, oy = R.y * off, oz = R.z * off;
        P[n * 6] = ax + ja + ox; P[n * 6 + 1] = ay + jb + oy; P[n * 6 + 2] = az + jc + oz;
        P[n * 6 + 3] = bx + jb + ox; P[n * 6 + 4] = by + jc + oy; P[n * 6 + 5] = bz + ja + oz;
        n++;
      }
    };
    const line = (a, b) => seg(a.x, a.y, a.z, b.x, b.y, b.z);
    const A = this._A || (this._A = new V()), B = this._B || (this._B = new V()), C = this._C || (this._C = new V()), Dv = this._D || (this._D = new V());
    const wp = (j, x, y, z, out) => out.set(x, y, z).applyMatrix4(this.J[j].matrixWorld);
    const circle = (c, r, turns = 1.12) => {
      const N = 18; let px = 0, py = 0, pz = 0;
      const a0 = hash(seed + jk * 13) * 6.28;
      for (let i = 0; i <= N; i++) {
        const a = a0 + i / N * 6.2832 * turns, rr = r * (1 + 0.07 * (i / N));
        const x = c.x + (Math.cos(a) * R.x + Math.sin(a) * U.x) * rr, y = c.y + (Math.cos(a) * R.y + Math.sin(a) * U.y) * rr, z = c.z + (Math.cos(a) * R.z + Math.sin(a) * U.z) * rr;
        if (i) seg(px, py, pz, x, y, z, 0.004);
        px = x; py = y; pz = z;
      }
    };
    // ---- always drawn: the ruled ring on the ground, with ticks, and the scribbles
    const gy = this.pos.y + 0.04, cx = this.pos.x, cz = this.pos.z;
    for (let i = 0; i < 28; i++) {
      const a0 = i / 28 * 6.2832 + 0.2, a1 = (i + 1) / 28 * 6.2832 + 0.2, r0 = 0.95 + 0.012 * i / 28, r1 = 0.95 + 0.012 * (i + 1) / 28;
      seg(cx + Math.cos(a0) * r0, gy, cz + Math.sin(a0) * r0, cx + Math.cos(a1) * r1, gy, cz + Math.sin(a1) * r1, 0.006);
    }
    for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.2; seg(cx + Math.cos(a) * 0.85, gy, cz + Math.sin(a) * 0.85, cx + Math.cos(a) * 1.18, gy, cz + Math.sin(a) * 1.18, 0.004); }
    if (this.erase > 0.2) for (const pts of this.scrib) for (let i = 0; i < pts.length - 1; i++) seg(this.home.x + pts[i][0], gy, this.home.z + pts[i][1], this.home.x + pts[i + 1][0], gy, this.home.z + pts[i + 1][1], 0.012);
    const always = n;
    const shown = this.mode === 'sketch' ? 0 : this.mode === 'gone' ? 0 : 1 - this.erase;
    if (shown > 0.02 && camera) {
      // ---- the figure's own construction
      const head = wp('head', 0, 0.14, 0, this._H || (this._H = new V()));
      wp('pelvis', 0, -0.28, 0, B); wp('head', 0, 0.62, 0, C); line(B, C);
      // proportion ticks along it
      for (let i = 0; i < 8; i++) { const t = (i + 0.5) / 8; Dv.lerpVectors(B, C, t); seg(Dv.x - R.x * 0.07, Dv.y - R.y * 0.07, Dv.z - R.z * 0.07, Dv.x + R.x * 0.07 * (i % 2 ? 1 : 1.9), Dv.y + R.y * 0.07, Dv.z + R.z * 0.07 * (i % 2 ? 1 : 1.9)); }
      wp('chest', -0.52, 0.30, 0, B); wp('chest', 0.52, 0.30, 0, C); line(B, C);                 // shoulder line, overshooting
      wp('pelvis', -0.42, 0, 0, B); wp('pelvis', 0.42, 0, 0, C); line(B, C);                     // hip line
      for (const side of ['L', 'R']) {
        wp('sh' + side, 0, 0, 0, A); wp('el' + side, 0, 0, 0, B); wp('wr' + side, 0, 0, 0, C);
        line(A, B); line(B, C); Dv.copy(C).sub(B).multiplyScalar(1.15).add(C); line(C, Dv);
        circle(A, 0.085); circle(B, 0.065); circle(C, 0.06);
        wp('hip' + side, 0, 0, 0, A); wp('kn' + side, 0, 0, 0, B); wp('ank' + side, 0, 0, 0, C);
        line(A, B); line(B, C); Dv.copy(C).sub(B).multiplyScalar(0.7).add(C); line(C, Dv);
        circle(A, 0.1); circle(B, 0.075); circle(C, 0.06);
      }
      wp('neck', 0, 0.02, 0, B); circle(B, 0.07);
      wp('pelvis', 0, 0, 0, B); circle(B, 0.17, 1.2);
      // the head: a drawn oval, with its centre-line and eye-line
      circle(head, 0.19, 1.25);
      seg(head.x - U.x * 0.26, head.y - U.y * 0.26, head.z - U.z * 0.26, head.x + U.x * 0.26, head.y + U.y * 0.26, head.z + U.z * 0.26);
      seg(head.x - R.x * 0.24 + U.x * 0.02, head.y - R.y * 0.24 + U.y * 0.02, head.z - R.z * 0.24 + U.z * 0.02, head.x + R.x * 0.24, head.y + R.y * 0.24, head.z + R.z * 0.24);
      // stray strokes: a hand that has not decided where the line goes
      wp('chest', 0, 0.15, 0, B);
      for (let i = 0; i < 5; i++) {
        const a = hash(seed + 70 + i) * 6.28, r = 0.35 + hash(seed + 90 + i) * 0.4, l = 0.25 + hash(seed + 110 + i) * 0.5;
        const sx = B.x + (Math.cos(a) * R.x + Math.sin(a) * U.x) * r, sy = B.y + (Math.cos(a) * R.y + Math.sin(a) * U.y) * r, sz = B.z + (Math.cos(a) * R.z + Math.sin(a) * U.z) * r;
        const b2 = a + 1.0 + hash(seed + 130 + i);
        seg(sx, sy, sz, sx + (Math.cos(b2) * R.x + Math.sin(b2) * U.x) * l, sy + (Math.cos(b2) * R.y + Math.sin(b2) * U.y) * l, sz + (Math.cos(b2) * R.z + Math.sin(b2) * U.z) * l, 0.02);
      }
    }
    // drawn on as it appears: the first strokes of the figure, then more
    const rest = n - always, cut = always + Math.floor(rest * clamp(shown * 1.4, 0, 1) / 2) * 2;
    this.lines.geometry.setDrawRange(0, Math.max(always, this.mode === 'sketch' || this.mode === 'gone' ? always : cut) * 2);
    this.lines.geometry.attributes.position.needsUpdate = true;
  }

  dispose() { this.mats.fill.dispose(); this.mats.hull.dispose(); this.lines.geometry.dispose(); this.lmat.dispose(); }
}
