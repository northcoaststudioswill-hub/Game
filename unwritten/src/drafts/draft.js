// A Draft: one of the Makers' unfinished figures, standing up. This is what every kind shares:
// the body (a plan from anatomy.js, baked by body.js, drawn by draftMaterial.js), the graphite that
// a draughtsman leaves over a figure, the way it takes damage, and the life cycle from a few
// scribbles on the ground to hatch-dust. Kinds (scrawl.js, hatcher.js) add how they think and move.
//
// It is drawn, not animated: the pose and the place it stands are both sampled twelve times a second, and
// everything drawn over it (graphite, tremble, paper edge) is re-rolled on each redraw. Near him, and after him,
// it is drawn on ones instead of twos, the way a draughtsman draws what is quick: twenty-four poses a second, the
// tremble still re-rolled on every second one. What gives those poses their weight is motion.js.
//
// The graphite pass, one line buffer per Draft, coloured per stroke:
//   - construction wherever the drawing is unfinished: rings round a tube and its two contour lines,
//     the edges of a box, the outline and equator of an egg;
//   - the line of action, heavy, through the whole figure (across the gap at the waist);
//   - guide circles at the joints and girdle lines that overshoot the shoulders and hips;
//   - Loomis lines on the head: the centre line, the brow, the side plane, the jaw;
//   - pentimenti: the faint lines of where its limbs were a moment ago, which it never rubs out;
//   - scuffs where its feet (or knuckles) come down, fading;
//   - annotations: a proportion scale beside it, ticked in heads, and a note in the Makers' script;
//   - the ruled ring it sleeps in.

import * as THREE from 'three';
import { draftMaterials, PARTS } from './draftMaterial.js';
import { bakePlan } from './body.js';
import { Motion } from './motion.js';

const INK_COL = new THREE.Color('#1c1719'), FIRED_COL = new THREE.Color('#7a3420');   // a Draft's ink; a finished one's, like fired clay
const FIRED_PAPER = new THREE.Color('#d39466');                                         // and its paper, warmed to terracotta

const V = THREE.Vector3;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (x) => x * x * (3 - 2 * x);
export const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 2246822519); n = Math.imul(n ^ (n >>> 13), 3266489917); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** A clip stretched from `end` seconds to `sf`: its start and its end at their own pace, the middle (a to b) held for as long as it takes. */
export const stretch = (t, sf, end, a, b) => { const z = Math.max(a, sf - (end - b)); return t < a ? t : t >= z ? Math.min(end, b + (t - z)) : a + (t - a) / (z - a || 1) * (b - a); };
export const BOIL = 12;                         // redraws per second
/** Every stroke that can be turned is decided this long before it lands: the flicker, then the stroke. */
export const TELL_LEAD = 0.30;
const QUICK = new Set(['stalk', 'windup', 'strike', 'recover', 'rule', 'reach', 'throw', 'stagger', 'inked', 'shatter', 'stamp', 'open']);
const NOT_ALIVE = new Set(['sketch', 'draw', 'unsketch', 'inked', 'shatter', 'gone', 'finished']);

// stroke colours (linear): ink, construction, pentimento, terracotta, ground
const COL = [[0.018, 0.015, 0.014], [0.075, 0.066, 0.06], [0.28, 0.26, 0.24], [0.36, 0.09, 0.035], [0.045, 0.04, 0.036]];
export const INK = 0, CONS = 1, GHOST = 2, TERRA = 3, GROUND = 4;
const FIN_LINE = 0.62;                          // below this, a part is drawn as construction

export class Draft {
  constructor(drafts, plan, x, z, id) {
    this.drafts = drafts; this.plan = plan; this.kind = plan.kind; this.id = id;
    this.home = new V(x, 0, z); this.pos = new V(x, 0, z); this.vis = new V(x, 0, z);
    this.yaw = Math.PI; this.visYaw = Math.PI; this.scale = plan.scale; this.height = plan.height * plan.scale;
    this.maxHp = plan.hp; this.hp = plan.hp;
    this.mode = 'sketch'; this.t = 0; this.erase = 1; this.ink = 0; this.cd = 0; this.flash = 0;
    this.vel = new V(); this.seed = id * 17 + 3; this.hurtDone = false; this.near = 0; this.walkPhase = 0; this.moving = 0;
    this._step = -1; this.faceYaw = 0; this.pp = new V();
    this.boost = 0;                            // how much more finished it has become (kept lines it took)
    this.act = null;                           // what it is doing with itself, when it is not hunting (life.js)
    this.sight = null; this.trail = []; this._spp = new V(); this._hand = new V(); this._trailStep = -1;
    this.hopY = 0; this.hopV = 0;              // a little jump (copying him)
    // joints
    this.root = new THREE.Group(); this.root.scale.setScalar(this.scale);
    this.J = {}; this.rest = {};
    for (const j of plan.joints) {
      const g = new THREE.Group(); g.position.set(...j.pos); this.J[j.n] = g; this.rest[j.n] = j.pos;
      (j.p ? this.J[j.p] : this.root).add(g);
    }
    this.order = plan.joints.map((j) => this.J[j.n]);
    this.index = Object.fromEntries(plan.joints.map((j, i) => [j.n, i]));
    this.parts = Array.from({ length: PARTS }, () => new THREE.Matrix4());
    this.fix = new Float32Array(PARTS); this.fixT = new Float32Array(PARTS);
    this.shard = plan.joints.map(() => ({ p: new V(), v: new V(), r: new V(), w: new V() }));
    this.mats = draftMaterials(this.parts, this.fix, id + 1, plan);
    const B = bakePlan(plan); this.centres = B.centres;
    this.mesh = new THREE.Mesh(B.geo, this.mats.fill); this.mesh.frustumCulled = false; this.mesh.name = 'draft';
    this.hull = new THREE.Mesh(B.geo, this.mats.hull); this.hull.frustumCulled = false; this.hull.name = 'draft-ink';
    this.mesh.renderOrder = this.hull.renderOrder = 4;
    // graphite
    this.maxSeg = 1800;
    const lg = new THREE.BufferGeometry();
    this.lpos = new Float32Array(this.maxSeg * 6); this.lcol = new Float32Array(this.maxSeg * 6);
    lg.setAttribute('position', new THREE.BufferAttribute(this.lpos, 3).setUsage(THREE.DynamicDrawUsage));
    lg.setAttribute('color', new THREE.BufferAttribute(this.lcol, 3).setUsage(THREE.DynamicDrawUsage));
    this.lmat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.92, depthWrite: false });
    this.lines = new THREE.LineSegments(lg, this.lmat); this.lines.frustumCulled = false; this.lines.renderOrder = 6; this.lines.name = 'draft-lines';
    // the scribbles it sleeps in, laid out once round its home
    this.scrib = [];
    for (let k = 0; k < 3; k++) {
      const cx = (hash(this.seed + k * 5) - 0.5) * 1.5, cz = (hash(this.seed + k * 5 + 1) - 0.5) * 1.5, pts = [];
      for (let i = 0; i < 20; i++) { const a = i * 0.9 + k, r = 0.1 + 0.34 * i / 20; pts.push([cx + Math.cos(a) * r * (1 + 0.3 * (hash(this.seed + k * 40 + i) - 0.5)), cz + Math.sin(a) * r * 0.8]); }
      this.scrib.push(pts);
    }
    this.ghosts = [new Float32Array(plan.joints.length * 3), new Float32Array(plan.joints.length * 3), new Float32Array(plan.joints.length * 3)]; this.ghostN = 0;
    this.scuffs = []; this.lastFoot = {};
    this.holes = []; this.wound = { part: -1, local: new V() };
    this.group = new THREE.Group(); this.group.name = 'draft-' + this.kind;
    this.group.add(this.mesh, this.hull, this.lines, this.root);
    this._P = {};
    this.motion = plan.rig ? new Motion(this, plan.rig) : null; this.kit = null;      // the kind's key drawings (clips.js)
    this.ones = !!plan.rig && plan.kind !== 'corrected'; this.reel = ''; this.fellX = 0; this.fellZ = 0; this.fellOn = false; this.hitYaw = null; this._drawT = -1;
    this.pose(this.blank({ crouch: 1 }));
    this.syncGround(); this.vis.copy(this.pos); this.writeParts(0); this.writeLines(null, 0);
  }

  // ---- the ray / melee target interface
  get x() { return this.pos.x; }
  get z() { return this.pos.z; }
  get y0() { return this.pos.y; }
  get top() { return this.pos.y + this.height; }
  get alive() { return !NOT_ALIVE.has(this.mode); }
  /** After him (not about its own life): what Focus prefers when it picks a new one. */
  get hunting() { const m = this.mode; return m !== 'life' && this.alive; }
  /** What the ray's aim assist asks of a target: 'standing' while it can be hit. */
  get state() { return this.alive ? 'standing' : 'down'; }
  get ranged() { return false; }
  /** Winding up or in the middle of a stroke at him (what attackSlot counts). */
  get committed() { const m = this.mode; return m === 'windup' || m === 'strike' || m === 'rule' || m === 'reach'; }
  /** Its stroke is decided and coming: the moment to read (targeting turns a blow to it first). */
  get threat() { return (this.committed && this.told && !this.hurtDone) || false; }

  /** A hit from the ray (ray: true, power 2.2 and up) or a blow (power 1 to ~7). Returns true if it connected. */
  strike(point, dx, dz, power, ray = false) {
    if (!this.alive) return false;
    const held = this.mode === 'bound';
    if (!ray && !this.reaches(point)) return false;      // a blow has to touch it
    // reeling (struck, or a stroke turned aside), it is open; broken (a parry, a heavy), more so
    const open = this.mode === 'stagger' ? (this.broken ? 1.5 : 1.35) : 1;
    const met = !ray && this.committed && this.told && !this.hurtDone && !this.unparry, whole = this.hp > this.maxHp - 0.01;
    this.hp -= (ray ? 1.6 * power / 2.2 : power) * (held ? 1.6 : 1) * open;   // bound in his line, it tears more easily
    // the slightest of them (a gesture sketch) would come apart at one blow: met in its stroke while still whole, it is turned, not undone
    if (met && whole && power < 1.75) this.hp = Math.max(this.hp, 0.4);
    this.flash = 1; this._ghostNow = true; this._step = -1;       // drawn again at once: the hit-stop holds on the struck pose
    const pi = this.nearestPart(point), local = point.clone().applyMatrix4(this._inv.copy(this.parts[pi]).invert());
    if (ray) { this.wound.part = pi; this.wound.local.copy(local); this.mats.uniforms.uWound.value.copy(point); }
    else this.tear(pi, local, Math.min(0.2, 0.05 + 0.03 * power));
    this.drafts.onHit(this, point, ray);
    const l = Math.hypot(dx, dz) || 1;
    if (this.hp <= 0.05) { this.enter('inked'); this.faceBlow(dx, dz); this.fellX = dx / l; this.fellZ = dz / l; this.wound.part = pi; this.wound.local.copy(local); this.jolt(point, dx, dz, 0.5); this.vel.set(dx / l * 2.4, 0, dz / l * 2.4); return true; }
    // met during its tell by a blow that lands first (before its stroke reaches him): read, and turned, the same as a parry
    if (met) { this.drafts.parry(this); return true; }
    const heavy = !ray && power >= 1.75;                 // the heavy, the plunge, a riposte, a run-in third blow
    // committed to a stroke it has not decided yet, or too worked to be moved (poise): a light blow tears it
    // without moving it. A heavy breaks it; so, for the poised, does every few blows.
    if (this.mode !== 'stagger' && this.mode !== 'bound' && !heavy) {
      const guard = (this.committed && !this.told) || this.mode === 'rule' || (this.poise && (this.guardHits = (this.guardHits || 0) + 1) % this.poise !== 0);
      if (guard) { this.jolt(point, dx, dz, (ray ? 0.5 : 0.34 + 0.1 * power) * (this.poise ? 0.8 : 1)); this.vel.multiplyScalar(0.3); this.drafts.onGuard(this, point, ray); return true; }
    }
    if (this.rule) { this.drafts.rules.cancel(this.rule); this.rule = null; }
    this.broken = heavy || (!!this.poise && !ray);
    this.staggerFor = this.broken ? (this.poise ? 1.6 : 1.0) : 0;
    this.reel = ''; this.enter('stagger'); this.faceBlow(dx, dz); this.jolt(point, dx, dz, this.broken ? 0.55 : ray ? 0.9 : Math.min(1.7, 0.45 + 0.55 * power));
    const k = ray ? 5.5 : (power >= 1.3 ? Math.min(8, 5 + power) : 4.6) * (this.poise ? 0.55 : 1); this.vel.set(dx / l * k, 0, dz / l * k);
    this.ink = Math.max(this.ink, ray ? 0.45 : 0);
    if (this.broken) this.drafts.onBreak(this, dx / l, dz / l);
    return true;
  }

  /** The push of a blow at `point` along (dx, dz), on its body's springs (motion.js). */
  jolt(point, dx, dz, k) {
    if (!this.motion) return;
    const rx = point.x - this.pos.x, rz = point.z - this.pos.z, c = Math.cos(this.yaw), s = Math.sin(this.yaw);
    this.motion.kick(dx, dz, k, clamp((rx * c - rz * s) / this.scale, -0.35, 0.35), clamp((point.y - this.pos.y) / this.height, 0.2, 1));
  }
  /** Which way it comes round as it reels: to face the blow, or away from it if it was struck from behind. */
  faceBlow(dx, dz) {
    const to = Math.atan2(-dx, -dz), a = Math.atan2(Math.sin(to - this.yaw), Math.cos(to - this.yaw));
    this.fellOn = Math.abs(a) > 1.9; this.hitYaw = this.fellOn ? to + Math.PI : to;
  }
  /** Comes round quickly to `hitYaw`. */
  comeRound(dt) { if (this.hitYaw == null) return; const a = Math.atan2(Math.sin(this.hitYaw - this.yaw), Math.cos(this.hitYaw - this.yaw)); this.yaw += a * Math.min(1, dt * 12); }

  /** Is a point (a fist) on or against the body? A loose capsule around its stance, a little generous. */
  reaches(p, pad = 0) {
    const d = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
    return d < 0.4 * this.scale + 0.34 + pad && p.y > this.pos.y - 0.3 && p.y < this.top + 0.35;
  }

  nearestPart(p) {
    let best = 0, bd = 1e9; const c = this._c || (this._c = new V());
    this.plan.joints.forEach((j, i) => {
      if (!j.prims.length) return;
      c.copy(this.centres[i]).applyMatrix4(this.parts[i]);
      const d = c.distanceToSquared(p); if (d < bd) { bd = d; best = i; }
    });
    return best;
  }
  get _inv() { return this.__inv || (this.__inv = new THREE.Matrix4()); }

  /** A tear in the paper, held in the struck part's own space. */
  tear(part, local, r) {
    this.holes.push({ part, local: local.clone(), r }); if (this.holes.length > 4) this.holes.shift();
    const U = this.mats.uniforms;
    for (let i = 0; i < 4; i++) { const h = this.holes[i]; U.uHole.value[i].set(h ? h.local.x : 0, h ? h.local.y : 0, h ? h.local.z : 0, h ? h.part : -9); U.uHoleR.value[i] = h ? h.r : 0; }
  }
  mend() {
    this.holes.length = 0;
    const U = this.mats.uniforms; for (let i = 0; i < 4; i++) U.uHoleR.value[i] = 0;
    this.wound.part = -1; U.uWound.value.set(0, -99, 0);
    this.fix.fill(0); this.fixT.fill(0); this.ghostN = 0; if (this.motion) this.motion.reset();
  }

  /** Drawn again at home, as if it had never been undone. */
  revive() { this.boost = 0; this.maxHp = this.plan.hp; this.pos.copy(this.home); this.hp = this.maxHp; this.ink = 0; this.erase = 1; this.vel.set(0, 0, 0); this.mend(); this.enter('sketch'); this.group.visible = true; }

  enter(s) { this.mode = s; this.t = 0; this.hurtDone = false; if (this.motion) this.motion.cut = true; }
  /** On its feet: after him if anything has alarmed them, else about its own business. */
  drawn() { this.enter(this.drafts.hunting(this, this.dist) ? 'stalk' : 'life'); }
  /** Where its worked hand is, in the world. */
  handPos() { return this._hand.setFromMatrixPosition(this.J.wrR.matrixWorld); }
  /** The path its stylus point has taken, over the last two seconds (sampled with each redraw). */
  trailPush(p) { if (this._trailStep === this._step) return; this._trailStep = this._step; this.trail.push([p.x, p.y, p.z]); if (this.trail.length > 26) this.trail.shift(); }
  turn(dt, rate) { let a = this.faceYaw - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); this.yaw += a * Math.min(1, dt * rate); }
  syncGround() { const W = this.drafts.world.collision; this.pos.y = W.groundHeight(this.pos.x, this.pos.z, this.pos.y + 0.6); }

  /** A pose description with everything at rest. */
  blank(extra) {
    const P = this._P;
    for (const k in P) P[k] = 0;
    P.phase = this.walkPhase; P.look = 0;
    return Object.assign(P, extra || {});
  }
  /** Every joint back to its rest offset, no rotation (kinds pose from here). */
  resetPose() {
    for (const j of this.plan.joints) { const g = this.J[j.n]; g.position.set(...j.pos); g.rotation.set(0, 0, 0); }
  }

  // ---------------------------------------------------------------- the life every kind shares
  common(dt, d) {
    const D = this.drafts;
    switch (this.mode) {
      case 'sketch': {
        this.erase = 1; this.ink = 0;
        if (D.canWake(this, d) && this.t > 0.4) { this.enter('draw'); D.onWake(this); }
        return this.blank({ crouch: 1 });
      }
      case 'draw': {
        const k = clamp(this.t / 1.9, 0, 1);
        this.erase = 1 - ease(k); this.turn(dt, 3);
        const P = this.blank({ crouch: 1 - ease(clamp((k - 0.25) / 0.75, 0, 1)) });
        if (k >= 1) this.drawn();
        return P;
      }
      case 'unsketch': {
        this.erase = clamp(this.t / 1.2, 0, 1);
        if (this.erase >= 1) { this.enter('sketch'); this.pos.x = this.home.x; this.pos.z = this.home.z; this.hp = this.maxHp; this.mend(); }
        return this.blank({ crouch: this.erase * 0.8 });
      }
      case 'stagger': {
        this.erase = this.near * 0.3; this.vel.multiplyScalar(Math.exp(-dt * 6)); this.ink = Math.max(0, this.ink - dt * 0.5);
        const sf = this.staggerFor || 0.5;              // a parried stroke reels for longer
        if (this.t > sf) { this.enter('stalk'); this.cd = 0.6; this.staggerFor = 0; this.broken = false; this.tellT = null; }
        // broken: down on one knee a moment, the worked arm dropped, before it gathers itself
        this.comeRound(dt);
        const Q = this.kit;
        if (Q && this.reel === 'turned' && Q.turned) { const P = this.blank(); P.clip = Q.turned; P.ct = stretch(this.t, sf, 1.25, 0.4, 0.96); return P; }
        if (Q && this.broken) { const P = this.blank(); P.clip = Q.broken; P.ct = Math.max(this.fellOn ? 0.3 : 0, stretch(this.t, sf, 1.0, Q.down[0], Q.down[1])); return P; }
        if (Q) { const P = this.blank(); if (Q.light) { P.clip = Q.light; P.ct = this.t / sf * 0.5; } else { P.guard = this.gd || 0; P.reeling = 1 - this.t / sf; } return P; }
        if (this.broken) { const k = clamp(this.t / sf, 0, 1); return this.blank({ stagger: 0.35 * (1 - k), crouch: 0.55 * Math.sin(Math.min(1, k * 1.3) * Math.PI) + 0.04 * Math.sin(this.t * 9) }); }
        return this.blank({ stagger: 1 - this.t / sf });
      }
      case 'bound': {
        // held inside a line he wrote: drawn in, half inked, still; it trembles toward the end
        this.erase = 0; this.ink = Math.max(this.ink, 0.95 * Math.min(1, this.t * 3)); this.vel.multiplyScalar(Math.exp(-dt * 12));
        const left = (this.boundFor || 5) - this.t;
        if (left <= 0) { this.ink = 0.3; this.enter('stalk'); this.cd = 0.9; }
        return this.blank({ stagger: 0.18 + (left < 1.2 ? 0.25 * Math.abs(Math.sin(this.t * 40)) : 0) });
      }
      case 'finished': {
        // finished by his hand (after the song): drawn in and inked from the feet up, every correction
        // settled for good. It turns once to look at him, then out over the written land, and stays.
        const k = clamp(this.t / 2.4, 0, 1);
        this.erase = 0; this.ink = 0.3 + 2.1 * ease(k); this.fixT.fill(1.4); this.vel.multiplyScalar(Math.exp(-dt * 10));
        if (this.t < 5) this.turn(dt, 2); else { this.faceYaw = this.restYaw ?? this.yaw; this.turn(dt, 0.6); }
        return this.blank({ stagger: k < 1 ? 0.3 * (1 - k) * Math.abs(Math.sin(this.t * 30)) : 0 });
      }
      case 'inked': {
        // finished at last: every part drawn in, in ink, from the wound outward
        this.erase = 0; this.ink = Math.min(2.6, this.t * 4); this.fixT.fill(1.4); this.vel.multiplyScalar(Math.exp(-dt * 8));
        if (this.wound.part < 0) { this.wound.part = this.index.chest ?? 0; this.wound.local.set(0, 0.2, 0); }
        this.comeRound(dt);
        if (this.t >= 0.75) { this.enter('shatter'); D.onShatter(this); this.initShards(); }
        if (this.kit) { const P = this.blank(); P.clip = this.fellOn && this.kit.felledOn || this.kit.felled; P.ct = this.t; return P; }
        return this.blank({ stagger: 0.6 + 0.25 * Math.sin(this.t * 60) });
      }
      case 'shatter': {
        this.ink = 2.6; this.erase = clamp((this.t - 0.4) / 0.9, 0, 1); this.vel.set(0, 0, 0);
        if (this.t > 1.45) this.enter('gone');
        if (this.kit) { const P = this.blank(); P.clip = this.fellOn && this.kit.felledOn || this.kit.felled; P.ct = 0.8; return P; }
        return this.blank({ stagger: 0.7 });
      }
      case 'gone': return this.blank();
    }
    return null;
  }

  // ---------------------------------------------------------------- per frame
  update(dt, player, time, camera) {
    const D = this.drafts, W = D.world.collision;
    this.flash = Math.max(0, this.flash - dt * 4);
    this.pp.copy(player.pos);
    const dx = player.pos.x - this.pos.x, dz = player.pos.z - this.pos.z, d = Math.hypot(dx, dz);
    this.t += dt; this.cd = Math.max(0, this.cd - dt);
    this.faceYaw = Math.atan2(dx, dz); this.dist = d;
    this.near = D.leashNear(this.pos, this);
    this.moving = 0;
    const P = this.common(dt, d) || this.think(dt, player, d, dx, dz);
    // movement, with the world's walls and the leash
    const M = this.mode;
    if (this.vel.lengthSq() > 1e-4 && M !== 'gone' && M !== 'shatter' && M !== 'sketch') {
      this.pos.x += this.vel.x * dt; this.pos.z += this.vel.z * dt;
      D.separate(this);
      const p = this._p || (this._p = new V()); p.copy(this.pos);
      W.resolve(p, 0.3, 1.5, 0.15); this.pos.x = p.x; this.pos.z = p.z;
      D.leashApply(this.pos, this);
    }
    this.syncGround();
    if (this.hopV !== 0 || this.hopY > 0) {
      this.hopV -= 9.8 * dt; this.hopY += this.hopV * dt;
      if (this.hopY <= 0) { this.hopY = 0; this.hopV = 0; }
      this.pos.y += this.hopY;
    }
    // the drawing's own corrections ease in and out
    const k = Math.min(1, dt * 9);
    for (let i = 0; i < this.plan.joints.length; i++) this.fix[i] += (this.fixT[i] + this.boost - this.fix[i]) * k;
    for (const s of this.scuffs) s.age += dt;
    if (this.scuffs.length && this.scuffs[0].age > 7) this.scuffs.shift();
    // redrawn twelve times a second
    const rate = this.ones && (this.dist < 14 || this.mode === 'inked') && QUICK.has(this.mode) ? 2 : 1, step = Math.floor(time * BOIL * rate) / rate;
    if (step !== this._step) { this._step = step; this.redraw(P, step, camera); }
    const U = this.mats.uniforms;
    U.uBoil.value = Math.floor(step); U.uErase.value = clamp(this.erase, 0, 1); U.uInk.value = this.ink; U.uFlash.value = this.flash * 0.7;
    U.uBaseY.value = this.vis.y; U.uHeight.value = this.height;
    U.uSun.value.copy(D.sunDir);
    const visible = this.mode !== 'gone';
    this.mesh.visible = this.hull.visible = visible && this.erase < 0.995;
    this.lines.visible = visible;
    this.lmat.opacity = this.mode === 'shatter' ? 0.92 * (1 - this.erase) : 0.92;
    // finished by his hand: the ink warms to fired clay and the construction lines settle away under it
    const fin = this.mode === 'finished' ? clamp(this.t / 2.4, 0, 1) : 0;
    if (fin !== this._fin) {
      if (!this._paper) this._paper = U.uPaper.value.clone();
      this._fin = fin; U.uInkCol.value.copy(INK_COL).lerp(FIRED_COL, fin); U.uPaper.value.copy(this._paper).lerp(FIRED_PAPER, fin * 0.85);
    }
    if (fin) this.lmat.opacity = 0.92 - 0.62 * fin;
  }

  redraw(P, step, camera) {
    const shown = this.mode !== 'sketch' && this.mode !== 'gone', now = this.drafts.time;
    let dt = now - this._drawT; this._drawT = now; if (!(dt >= 0 && dt < 0.2)) dt = 1 / BOIL;
    if (shown && this.mode !== 'shatter' && (step % 3 === 0 || this._ghostNow)) this.pushGhost();
    this._ghostNow = false;
    P.t = step / BOIL;
    this.pose(P);
    if (this.motion && this.mode !== 'gone') this.motion.apply(P);
    this.vis.copy(this.pos); this.visYaw = this.yaw;
    this.writeParts(dt);
    if (shown && !this.motion) this.footfalls();
    if (this.wound.part >= 0) this.mats.uniforms.uWound.value.copy(this.wound.local).applyMatrix4(this.parts[this.wound.part]);
    this.writeLines(camera, step);
  }

  pushGhost() {
    const g = this.ghosts.pop(); this.ghosts.unshift(g);
    this.order.forEach((j, i) => { const e = j.matrixWorld.elements; g[i * 3] = e[12]; g[i * 3 + 1] = e[13]; g[i * 3 + 2] = e[14]; });
    this.ghostN = Math.min(this.ghosts.length, this.ghostN + 1);
  }

  footfalls() {
    if (this.vel.lengthSq() < 0.15) return;
    for (const f of this.plan.feet) {
      const e = this.J[f].matrixWorld.elements, x = e[12], y = e[13], z = e[14];
      const last = this.lastFoot[f];
      if (y - this.vis.y > 0.16 * this.scale) continue;
      if (last && Math.hypot(x - last[0], z - last[1]) < this.plan.stride * this.scale * 0.5) continue;
      this.lastFoot[f] = [x, z];
      this.scuffs.push({ x, z, y: this.vis.y + 0.03, a: this.visYaw, age: 0, seed: (this.seed * 131 + this._step) | 0 });
      if (this.scuffs.length > 18) this.scuffs.shift();
      this.drafts.onStep(this);
    }
  }

  /** A foot (or a knuckle) set down by motion.js: its scuff, and its sound. */
  onFoot(L) {
    if (this.mode === 'sketch' || this.mode === 'gone' || this.erase > 0.9) return;
    this.scuffs.push({ x: L.p.x, z: L.p.z, y: this.pos.y + 0.03, a: this.yaw, age: 0, seed: (this.seed * 131 + this.drafts.time * 97) | 0 });
    if (this.scuffs.length > 18) this.scuffs.shift();
    this.drafts.onStep(this);
  }

  /** Coming apart: each part goes the way the last blow went, the nearest to it first, turning over as it flies. */
  initShards() {
    const c = new V(this.pos.x, this.pos.y + this.height * 0.5, this.pos.z);
    this.order.forEach((g, i) => {
      const s = this.shard[i]; s.p.set(0, 0, 0);
      const wp = g.getWorldPosition(new V()).sub(c); wp.y += 0.3;
      s.v.copy(wp).normalize().multiplyScalar(0.7 + Math.random() * 1.1); s.v.y = Math.max(0, s.v.y) + 0.9 + Math.random() * 1.2;
      const go = 1.1 + Math.random() * 1.7; s.v.x += this.fellX * go; s.v.z += this.fellZ * go;
      const e = this.parts[i].elements, W = this.mats.uniforms.uWound.value; s.wait = Math.min(0.28, Math.hypot(e[12] - W.x, e[13] - W.y, e[14] - W.z) * 0.16);
      s.w.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(9); s.r.set(0, 0, 0);
    });
  }

  writeParts(dt) {
    this.root.position.copy(this.vis); this.root.rotation.y = this.visYaw;
    this.root.updateMatrixWorld(true);
    const shatter = this.mode === 'shatter';
    const mT = this._mt || (this._mt = new THREE.Matrix4()), mR = this._mr || (this._mr = new THREE.Matrix4()), e = this._e || (this._e = new THREE.Euler());
    this.order.forEach((g, i) => {
      const M = this.parts[i].copy(g.matrixWorld);
      if (shatter) {
        const s = this.shard[i];
        if (s.wait > 0) { s.wait -= dt; return; }
        s.v.y -= 7 * dt; s.p.addScaledVector(s.v, dt); s.r.addScaledVector(s.w, dt);
        const floor = this.vis.y + 0.06 - g.matrixWorld.elements[13];     // parts land on the ground and skid
        if (s.p.y < floor) { s.p.y = floor; s.v.y *= -0.25; s.v.x *= 0.7; s.v.z *= 0.7; s.w.multiplyScalar(0.6); }
        mT.makeTranslation(s.p.x, s.p.y, s.p.z); e.set(s.r.x, s.r.y, s.r.z); mR.makeRotationFromEuler(e);
        M.premultiply(mT); M.multiply(mR); g.matrixWorld.copy(M);        // its construction goes with it
      }
    });
  }

  // ---------------------------------------------------------------- graphite
  writeLines(camera, step) {
    const P = this.lpos, C = this.lcol, max = this.maxSeg; let n = 0;
    const R = this._R || (this._R = new V(1, 0, 0)), Up = this._U || (this._U = new V(0, 1, 0)), F = this._F || (this._F = new V(0, 0, 1));
    if (camera) { camera.updateMatrixWorld(); const e = camera.matrixWorld.elements; R.set(e[0], e[1], e[2]); Up.set(e[4], e[5], e[6]); F.set(e[8], e[9], e[10]); }
    const seed = this.seed * 1031 + Math.floor(step) * 7919;
    let jk = 0;
    const jit = (k, a) => (hash(seed + k * 131) - 0.5) * a;
    const seg = (ax, ay, az, bx, by, bz, a = 0.008, col = INK) => {
      if (n >= max) return;
      const o = jk++, ja = jit(o, a), jb = jit(o + 500, a), jc = jit(o + 900, a), c = COL[col], i = n * 6;
      P[i] = ax + ja; P[i + 1] = ay + jb; P[i + 2] = az + jc; P[i + 3] = bx + jb; P[i + 4] = by + jc; P[i + 5] = bz + ja;
      C[i] = C[i + 3] = c[0]; C[i + 1] = C[i + 4] = c[1]; C[i + 2] = C[i + 5] = c[2];
      n++;
    };
    // a heavy stroke: written twice, a hair apart, so it reads at any pixel density
    const bold = (ax, ay, az, bx, by, bz, a = 0.008, col = INK) => {
      seg(ax, ay, az, bx, by, bz, a, col);
      const o = 0.0045 * this.scale; seg(ax + R.x * o + Up.x * o, ay + R.y * o + Up.y * o, az + R.z * o + Up.z * o, bx + R.x * o, by + R.y * o, bz + R.z * o, a, col);
    };
    const line = (A, B, col = INK) => seg(A.x, A.y, A.z, B.x, B.y, B.z, 0.008, col);
    const T = [0, 1, 2, 3, 4, 5].map((i) => this['_t' + i] || (this['_t' + i] = new V()));
    const wp = (j, x, y, z, out) => out.set(x, y, z).applyMatrix4(this.J[j].matrixWorld);
    // a circle facing the eye (a guide circle), drawn in one stroke that overshoots its start
    const circle = (c, r, turns = 1.12, col = CONS, N = 16) => {
      let px = 0, py = 0, pz = 0; const a0 = hash(seed + jk * 13) * 6.28;
      for (let i = 0; i <= N; i++) {
        const a = a0 + i / N * 6.2832 * turns, rr = r * (1 + 0.07 * (i / N));
        const x = c.x + (Math.cos(a) * R.x + Math.sin(a) * Up.x) * rr, y = c.y + (Math.cos(a) * R.y + Math.sin(a) * Up.y) * rr, z = c.z + (Math.cos(a) * R.z + Math.sin(a) * Up.z) * rr;
        if (i) seg(px, py, pz, x, y, z, 0.003, col);
        px = x; py = y; pz = z;
      }
    };
    // an ellipse on the form: centre c, in the plane of unit vectors u and w, radii ru and rw, from a0 to a1
    const ring = (c, u, w, ru, rw, a0 = 0, a1 = 6.2832, col = CONS, N = 12) => {
      let px = 0, py = 0, pz = 0;
      for (let i = 0; i <= N; i++) {
        const a = a0 + (a1 - a0) * i / N, cu = Math.cos(a) * ru, sw = Math.sin(a) * rw;
        const x = c.x + u.x * cu + w.x * sw, y = c.y + u.y * cu + w.y * sw, z = c.z + u.z * cu + w.z * sw;
        if (i) seg(px, py, pz, x, y, z, 0.003, col);
        px = x; py = y; pz = z;
      }
    };

    // ---- always: the ruled ring it stands (or sleeps) in, with ticks, and its scribbles
    const gy = this.vis.y + 0.04, cx = this.vis.x, cz = this.vis.z, rr = 0.95 * this.scale + 0.1;
    if (this.plan.ring !== false) for (let i = 0; i < 28; i++) {
      const a0 = i / 28 * 6.2832 + 0.2, a1 = (i + 1) / 28 * 6.2832 + 0.2, r0 = rr + 0.012 * i / 28, r1 = rr + 0.012 * (i + 1) / 28;
      seg(cx + Math.cos(a0) * r0, gy, cz + Math.sin(a0) * r0, cx + Math.cos(a1) * r1, gy, cz + Math.sin(a1) * r1, 0.006, GROUND);
    }
    if (this.plan.ring !== false) for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.2; seg(cx + Math.cos(a) * (rr - 0.1), gy, cz + Math.sin(a) * (rr - 0.1), cx + Math.cos(a) * (rr + 0.23), gy, cz + Math.sin(a) * (rr + 0.23), 0.004, GROUND); }
    if (this.erase > 0.2) for (const pts of this.scrib) for (let i = 0; i < pts.length - 1; i++) seg(this.home.x + pts[i][0], gy, this.home.z + pts[i][1], this.home.x + pts[i + 1][0], gy, this.home.z + pts[i + 1][1], 0.012, GROUND);
    // scuffs: three short strokes where a foot came down, fewer as they fade
    for (const s of this.scuffs) {
      const k = s.age < 2.5 ? 3 : s.age < 4.5 ? 2 : s.age < 6.5 ? 1 : 0, ca = Math.sin(s.a), sa = Math.cos(s.a);
      for (let i = 0; i < k; i++) {
        const o = (i - 1) * 0.045, l = 0.12 + hash(s.seed + i) * 0.1, sx = s.x + sa * o * -1 + ca * (hash(s.seed + 9 + i) - 0.5) * 0.08, sz = s.z + ca * o + sa * (hash(s.seed + 9 + i) - 0.5) * 0.08;
        seg(sx - ca * l * 0.5, s.y, sz - sa * l * 0.5, sx + ca * l * 0.5, s.y, sz + sa * l * 0.5, 0.01, GROUND);
      }
    }
    const always = n;
    const shown = this.mode === 'sketch' || this.mode === 'gone' ? 0 : 1 - this.erase;
    if (shown > 0.02 && camera) {
      this.construction(seg, bold, ring, circle, T);
      // the line of action: one heavy curve through the whole figure, across the gap at the waist
      const pts = this.plan.action.map(([j, l], i) => wp(j, l[0], l[1], l[2], this['_a' + i] || (this['_a' + i] = new V())));
      const cr = (i) => pts[clamp(i, 0, pts.length - 1)];
      let px = 0, py = 0, pz = 0;
      if (this.mode === 'shatter') this.dust(seg); else for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s <= 4; s++) {
        if (i && !s) continue;
        const t = s / 4, p0 = cr(i - 1), p1 = cr(i), p2 = cr(i + 1), p3 = cr(i + 2), t2 = t * t, t3 = t2 * t;
        const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        const x = f(p0.x, p1.x, p2.x, p3.x), y = f(p0.y, p1.y, p2.y, p3.y), z = f(p0.z, p1.z, p2.z, p3.z);
        if (i || s) bold(px, py, pz, x, y, z, 0.004);
        px = x; py = y; pz = z;
      }
      // guide circles at the joints
      for (const j of this.plan.joints) if (j.circle) circle(wp(j.n, 0, 0, 0, T[0]), j.circle * this.scale);
      // girdles: shoulder and hip lines, overshooting
      for (const [j, a, b] of this.plan.girdles) { wp(j, ...a, T[0]); wp(j, ...b, T[1]); line(T[0], T[1], CONS); }
      if (this.plan.annotate) this.annotations(seg, T);
      this.extraLines(seg, bold, ring, circle, T);
      // pentimenti: where its limbs were a moment ago
      for (let g = 0; g < this.ghostN; g++) {
        const G = this.ghosts[g];
        for (const ch of this.plan.chains) for (let i = 0; i < ch.length - 1; i++) {
          const a = this.index[ch[i]] * 3, b = this.index[ch[i + 1]] * 3;
          seg(G[a], G[a + 1], G[a + 2], G[b], G[b + 1], G[b + 2], 0.006, GHOST);
        }
      }
    }
    // drawn on as it appears: the first strokes of the figure, then more
    const rest = n - always, cut = always + Math.floor(rest * clamp(shown * 1.4, 0, 1));
    this.lines.geometry.setDrawRange(0, (this.mode === 'sketch' || this.mode === 'gone' ? always : cut) * 2);
    this.lines.geometry.attributes.position.needsUpdate = true;
    this.lines.geometry.attributes.color.needsUpdate = true;
  }

  /** Construction wherever the drawing is unfinished, and the Loomis lines on the head. */
  construction(seg, bold, ring, circle, T) {
    const sc = this.scale, R = this._R, F = this._F;
    const ax = this._ax || (this._ax = new V()), u = this._u || (this._u = new V()), w = this._w || (this._w = new V()), side = this._sd || (this._sd = new V());
    const X = this._X || (this._X = new V()), Y = this._Y || (this._Y = new V()), Z = this._Z || (this._Z = new V());
    this.plan.joints.forEach((j, pi) => {
      const M = this.J[j.n].matrixWorld, fx = this.fix[pi];
      X.setFromMatrixColumn(M, 0).normalize(); Y.setFromMatrixColumn(M, 1).normalize(); Z.setFromMatrixColumn(M, 2).normalize();
      for (const pr of j.prims) {
        if (pr.acc) continue;
        if (pr.k === 'limb') {
          const f0 = pr.fin[0] + fx, f1 = pr.fin[1] + fx;
          if (f0 >= FIN_LINE && f1 >= FIN_LINE) continue;
          // the unfinished stretch of the tube, from ta to tb
          let ta = 0, tb = 1;
          if (f0 >= FIN_LINE) ta = clamp((FIN_LINE - f0) / (f1 - f0), 0, 1); else if (f1 >= FIN_LINE) tb = clamp((FIN_LINE - f0) / (f1 - f0), 0, 1);
          const A = T[0].set(...pr.a).applyMatrix4(M), B = T[1].set(...pr.b).applyMatrix4(M);
          ax.copy(B).sub(A); const len = ax.length(); ax.multiplyScalar(1 / (len || 1));
          const up = this._up || (this._up = new V()); u.crossVectors(ax, Math.abs(ax.y) < 0.9 ? up.set(0, 1, 0) : up.set(1, 0, 0)).normalize(); w.crossVectors(ax, u);
          side.crossVectors(ax, F).normalize();
          const rad = (t) => (pr.r[0] + (pr.r[1] - pr.r[0]) * t) * (1 + (pr.belly || 0) * Math.sin(Math.PI * t)) * sc;
          const at = (t, out) => out.copy(A).addScaledVector(ax, len * t);
          // its axis, overshooting a little; its two contour lines; rings across it
          at(ta - 0.06, T[2]); at(tb + 0.08, T[3]);
          seg(T[2].x, T[2].y, T[2].z, T[3].x, T[3].y, T[3].z, 0.006, CONS);
          const thin = pr.r[0] < 0.02;
          for (const s of [1, -1]) {
            at(ta, T[2]).addScaledVector(side, rad(ta) * s); at(tb, T[3]).addScaledVector(side, rad(tb) * s);
            seg(T[2].x, T[2].y, T[2].z, T[3].x, T[3].y, T[3].z, 0.006, thin ? INK : CONS);
          }
          if (!thin) for (const t of [ta, (ta + tb) / 2, tb]) { const r = rad(t); ring(at(t, T[4]), u, w, r, r, 0, 6.2832, CONS, 10); }
        } else if (pr.k === 'ell' || pr.k === 'box') {
          const f = (Array.isArray(pr.fin) ? Math.min(pr.fin[0], pr.fin[1]) : pr.fin) + fx;
          if (f >= FIN_LINE) continue;
          const c = T[2].set(...pr.c).applyMatrix4(M);
          if (pr.k === 'ell') {
            ring(c, X, Z, pr.r[0] * sc, pr.r[2] * sc, 0, 6.2832, CONS, 12);             // its equator, on the form
            circle(c, Math.max(pr.r[0], pr.r[1]) * sc * 1.02, 1.08, CONS, 14);         // and its outline
          } else {
            const [sx, sy, sz] = pr.s.map((v) => v * 0.5);
            const corner = (i, out) => out.set(pr.c[0] + (i & 1 ? sx : -sx), pr.c[1] + (i & 2 ? sy : -sy), pr.c[2] + (i & 4 ? sz : -sz)).applyMatrix4(M);
            for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
              corner(a, T[3]); corner(b, T[4]); seg(T[3].x, T[3].y, T[3].z, T[4].x, T[4].y, T[4].z, 0.006, CONS);
            }
          }
        } else if (pr.k === 'head') {
          // Loomis: the ball, the centre line round it, the brow, the side plane, the jaw hung below
          const c = T[2].set(...pr.c).applyMatrix4(M), rx = pr.r[0] * sc * 1.03, ry = pr.r[1] * sc * 1.03, rz = pr.r[2] * sc * 1.03;
          ring(c, Y, Z, ry, rz, -0.5, 2.3, CONS, 12);                                      // centre line, crown to under the face
          T[3].copy(c).addScaledVector(Y, ry * 0.08);
          ring(T[3], X, Z, rx * 0.98, rz * 0.995, 0.2, 2.94, INK, 12);                     // brow line round the front
          for (const s of [1, -1]) {
            T[4].copy(c).addScaledVector(X, rx * 0.8 * s);
            ring(T[4], Y, Z, ry * 0.55, rz * 0.55, 0, 6.2832, CONS, 10);                   // the side plane
            // the jaw: from below the ear to the chin, a decision never made, drawn twice
            T[5].copy(c).addScaledVector(X, rx * 0.72 * s).addScaledVector(Y, -ry * 0.25).addScaledVector(Z, -rz * 0.05);
            T[0].copy(c).addScaledVector(X, rx * 0.16 * s).addScaledVector(Y, -ry * 1.18).addScaledVector(Z, rz * 0.82);
            seg(T[5].x, T[5].y, T[5].z, T[0].x, T[0].y, T[0].z, 0.012, CONS);
            seg(T[5].x, T[5].y, T[5].z, T[0].x, T[0].y - 0.02, T[0].z, 0.016, CONS);
          }
          T[0].copy(c).addScaledVector(Y, -ry * 1.18).addScaledVector(Z, rz * 0.82);
          T[1].copy(T[0]).addScaledVector(X, rx * 0.25); T[0].addScaledVector(X, -rx * 0.25);
          seg(T[0].x, T[0].y, T[0].z, T[1].x, T[1].y, T[1].z, 0.006, CONS);                // the chin, a dash
        }
      }
    });
  }

  /** A proportion scale ticked in heads beside it, and a note in the Makers' script by its head. */
  annotations(seg, T) {
    const R = this._R, Up = this._U, sc = this.scale, h = this.height, heads = 9;
    const base = T[0].copy(this.vis).addScaledVector(R, 0.78 * sc).addScaledVector(Up, 0.0);
    T[1].copy(base).addScaledVector(Up, h);
    seg(base.x, base.y, base.z, T[1].x, T[1].y, T[1].z, 0.004, CONS);
    for (let i = 0; i <= heads; i++) {
      const y = h * i / heads, l = i === 0 || i === heads ? 0.09 : i % 2 ? 0.03 : 0.05;
      T[2].copy(base).addScaledVector(Up, y);
      seg(T[2].x - R.x * l, T[2].y - R.y * l, T[2].z - R.z * l, T[2].x + R.x * l, T[2].y + R.y * l, T[2].z + R.z * l, 0.003, CONS);
    }
    // the note: level strokes like beds of stone, with the little uprights of the script
    const head = T[3].set(0, 0.16, 0).applyMatrix4(this.J.head.matrixWorld).addScaledVector(R, -0.38 * sc).addScaledVector(Up, 0.18 * sc);
    for (let r = 0; r < 3; r++) {
      const l = (0.1 + hash(this.seed + r * 7) * 0.12) * sc, y = -r * 0.05 * sc;
      const sx = head.x + Up.x * y - R.x * l, sy = head.y + Up.y * y - R.y * l, sz = head.z + Up.z * y - R.z * l;
      seg(sx, sy, sz, head.x + Up.x * y, head.y + Up.y * y, head.z + Up.z * y, 0.003, CONS);
      for (let k = 0; k < 2; k++) {
        const t = hash(this.seed + r * 11 + k * 3) * 0.9, px = sx + R.x * l * t, py = sy + R.y * l * t, pz = sz + R.z * l * t;
        seg(px, py, pz, px + Up.x * 0.022 * sc, py + Up.y * 0.022 * sc, pz + Up.z * 0.022 * sc, 0.002, CONS);
      }
    }
    // a leader from the note to the head, with a terracotta tick where the maker meant something
    T[4].set(0, 0.12, 0.06).applyMatrix4(this.J.head.matrixWorld);
    seg(head.x, head.y - 0.02, head.z, T[4].x - R.x * 0.08, T[4].y, T[4].z - R.z * 0.08, 0.004, CONS);
    seg(head.x - R.x * 0.02, head.y + 0.03, head.z - R.z * 0.02, head.x + R.x * 0.03, head.y - 0.02, head.z + R.z * 0.03, 0.002, TERRA);
  }

  /** Come apart, it is hatch-dust: the strokes it was shaded with shaken loose of each part, falling the way it went,
   *  and lying where they land until they are rubbed out. */
  dust(seg) {
    const t = this.t, n = this.plan.joints.length, fl = this.vis.y + 0.035, left = 1 - this.erase, dx = this.fellX, dz = this.fellZ;
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) {
      const h = i * 31 + k * 7 + this.seed, a = hash(h), b = hash(h + 1), c = hash(h + 2), u = t - 0.05 - 0.45 * a; if (u < 0 || b > left * 1.3) continue;
      const G = this.ghosts[0], x0 = G[i * 3] + (b - 0.5) * 0.2, y0 = G[i * 3 + 1] - 0.1 * c, z0 = G[i * 3 + 2] + (a - 0.5) * 0.2, v = 0.5 + 1.5 * c;
      let y = y0 + (0.9 * b) * u - 3.2 * u * u; const down = y < fl, q = down ? Math.min(u, (0.9 * b + Math.sqrt(0.81 * b * b + 12.8 * Math.max(0, y0 - fl))) / 6.4) : u; if (down) y = fl;
      const x = x0 + (dx * v + (a - 0.5) * 1.2) * q, z = z0 + (dz * v + (b - 0.5) * 1.2) * q, l = 0.05 + 0.09 * c, th = a * 6.28 + (down ? 0 : u * 9 * (b - 0.5)), up = down ? 0 : Math.sin(u * 11 + a * 6) * l;
      seg(x, y, z, x + Math.cos(th) * l, y + up, z + Math.sin(th) * l, 0.004, c > 0.93 ? TERRA : INK);
    }
  }

  /** Kinds draw what is theirs here (a sight line, bundles of hatching). */
  extraLines() {}
  pose() {}
  think() { return this.blank(); }

  dispose() { this.mats.fill.dispose(); this.mats.hull.dispose(); this.lines.geometry.dispose(); this.lmat.dispose(); }
}
