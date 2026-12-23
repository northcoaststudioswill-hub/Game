// The Setter: the hard fight on the spire floor (plan.js ARENA).
//
// What it is (canon): Ahn-Meru's domes were the Makers' kilns before the Ouren lived in them, and a kiln is set
// before it is fired: the ware lifted in and stood in rows, each piece on a stilt, close but not touching. This
// is what they set them with: a tall frame of fired clay on three feet like a stilt's three points, a post, a
// yoke across the top, and two long arms ending in flat peels, a spyhole bung for a head. Woken in a quiet
// hollow, it has gone on setting what it finds on the spire floor (rows.js): pieces of the domes' fired shells
// and squared stones, each on a stilt, in neat curved rows round the spire's foot, as if for a firing that never
// comes. It takes him for unfired ware.
//
// Why not a Draft: WORLD.md's leash. Ahn-Meru is written ground, all of it; nothing drawn and unfinished can
// hold a shape down here. The guardian has to be something the Makers made and left.
//
// How it fights (numbers in setterConfig.js, the game's combat through foe.js):
//  - The sweep: one peel drawn back to its side and swung flat round in front of it at a man's waist. The head's
//    spyhole flickers bright as it is decided; strike just then, facing it, and the peel rings off and it reels,
//    open. Dodge through it, or get out of its reach. A piece of a row in the peel's way stops it.
//  - The scoop: both peels laid on the floor in front of it and run in under him. Its spyhole glows deep and low
//    as it is decided: this one cannot be turned. Jump it or dodge it. Caught, he is lifted on the peels and
//    carried toward its row. The peels shift their grip as it goes; a strike or a dodge made just as they shift
//    slips him off (it stands a moment with its peels empty, open); otherwise it sets him down in its row, hard,
//    and stands back to look at him there (open). A piece of a row in the scoop's way is taken instead, and set
//    back where it was.
//  - The stamp: close in under it too long, it rears on two feet and drops the third; the floor jumps round it
//    (and its own rows with it). Cannot be turned: jump or dodge.
//  - It mends its rows: a piece knocked down near it, and him not close, it goes and sets back. That is an opening.
//  - The spire is a pillar to put between them: it goes round the ring to him, the shorter way.
//  - Worn low, it works faster, and a sweep comes straight back the other way with the other peel.
//  - It never leaves the spire floor. Away from it (up on the fallen top), it goes back to its work and mends a
//    little. It is set back whole when he rests or comes apart (reset()).
//  - At dusk, if he is not fighting it, it stops work and stands at the spire's foot facing its rows, as if
//    waiting for the kiln to be lit; at first light it goes back to setting.
//  - Beaten, it picks up a last piece, sets it at the end of a row, stands back in front of the row with its
//    peels down, and does not move again (kept between sessions). That brings the bungs across the way west and
//    the road east down (onWon): the way home, and the way on to the Clay Pits.

import * as THREE from 'three';
import { A, ARENA } from '../plan.js';
import { SETTER as K } from './setterConfig.js';
import { HEAP, BUNGS, stackAt, polar } from './rows.js';
import { outOfFallen } from './ground.js';
import { setterStep, setterDraw, setterTell, setterSwish, setterClack, setterSet, setterShift, setterLast } from './voices.js';
import { angleDiff, clamp, clamp01, makeRng, TAU } from '../../core/math.js';
import { PLUNGE } from '../../animation/motions.js';
import { paint, mergeGeos } from './shapes.js';
import { Heft } from '../../drafts/heft.js';

const SAVE = 'unwritten.meru.setter';
const V = THREE.Vector3;
const L1 = 1.15, L2 = 1.05, PEEL = 0.62, SH_X = 0.5, HUB = 0.82, LEG = 0.445, HIP = 0.12, FOOT = 0.5;   // (LEG: each half of a leg; HIP, FOOT: how far out it starts and stands)
const OPEN = { reel: K.reel.open, free: K.free.open, admire: K.admire.open, mend: K.mend.open, scoopRec: 1.2 };

const store = {
  get() { try { const v = typeof localStorage !== 'undefined' && localStorage.getItem(SAVE); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
  set(v) { try { if (typeof localStorage !== 'undefined') localStorage.setItem(SAVE, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
};

/** Two-link reach in the arm's own plane: wrist at `a` ahead of the shoulder and `dy` above it. Angles from
 *  hanging straight down, toward the front. */
function reach(a, dy) {
  const phi = Math.atan2(a, -dy), D = clamp(Math.hypot(a, dy), Math.abs(L1 - L2) + 0.02, L1 + L2 - 0.02);
  const al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1));
  return { pt: phi - al, el: Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)) };
}

export class Setter {
  /** world: the built world; group: its meshes' parent; ground: life/ground.js; puffs; link: foe.js; rows: rows.js */
  constructor(world, group, ground, puffs, link, rows) {
    this.world = world; this.ground = ground; this.puffs = puffs; this.link = link; this.rows = rows;
    const hp = polar(HEAP.a + 0.12, HEAP.r + 1.8);
    this.home = new V(hp.x, 0, hp.z); this.home.y = ground.at(hp.x, hp.z);
    this.homeYaw = Math.atan2(rows.heap.x - hp.x, rows.heap.z - hp.z);
    this.F = new V().copy(this.home); this.yaw = this.homeYaw;
    this.state = 'work'; this.t = 0; this.hp = K.hp; this.awake = false; this.settled = false; this.woke = false;
    this.told = false; this.toldAt = -9; this.flash = 0; this.glow = 0; this.pressed = false; this.cd = 0.8;
    this.rng = makeRng(8803); this.nightPrev = 0; this.lean = 0; this.bob = 0; this.stepPh = 0; this.lastStepLeg = -1;
    this.legLift = [0, 0, 0];
    this.arms = [{ sw: 0.12, pt: 0.55, el: 0.9, wr: 0 }, { sw: -0.12, pt: 0.55, el: 0.9, wr: 0 }];
    this.piece = null;          // a piece of a row on its peels (its work, a piece it scooped, its last)
    this.job = null;            // what it is doing with it: { slot, phase, ... }
    this.grip = null;           // him on its peels: { t, phase, lock, next, open, slot, from }
    this.hugT = 0; this.huntT = 0; this.mendCd = 0; this.lastStroke = ''; this.backhand = false; this.force = null;
    this.onWon = null; this.onNote = null; this.onToast = null;
    this.stats = { sweeps: 0, scoops: 0, stamps: 0, grabs: 0, freed: 0, setDown: 0, turned: 0, blocked: 0, mends: 0, hits: 0 };
    this._p = new V(); this._q = new V(); this._st = new V(); this._u = new V(0, 1, 0);
    this._build(group);
    // its post stands in his way (moved with it)
    this.shape = world.collision ? world.collision.addCylinder({ x: this.F.x, z: this.F.z, r: 0.38, y0: this.F.y - 0.2, y1: this.F.y + 2.0, walkable: false, blocksCamera: false, tag: 'meru-setter' }) : null;
    const saved = store.get();
    if (saved && saved.settled) this._restoreSettled(saved);
    this._pose(); this._legs(0);
  }

  // ------------------------------------------------------------------ body
  _build(group) {
    this.heft = new Heft(1.25); this.jp = new Float32Array(5); this.jv = new Float32Array(5); this.shufT = 0; this.shufX = this.shufZ = 0; this.jolts = 0; this.reelStep = 0;   // (_jar)
    const root = this.root = new THREE.Group(); root.name = 'meru-setter';
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.74, emissive: '#ffd9a0', emissiveIntensity: 0 });
    this.mat = mat;
    const clay = '#a8684a', pale = '#d7b48c', glaze = '#7fa79b', dark = '#2a1b13';
    const mesh = (g, parent, name) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; m.name = name; parent.add(m); return m; };
    // three feet: legs from the hub down to a stilt's points, each in two pieces on a glazed joint like the arms' (_legs)
    this.legs = []; this.give = 0; this.sag = 0; this.catchT = 0; this.catch_ = -1; root.rotation.order = 'YXZ';
    this._lv = [new V(), new V(), new V(), new V(0, -1, 0)]; this._lm = new THREE.Matrix4(); this.gx = this.gz = 0;
    for (let i = 0; i < 3; i++) {
      const g = new THREE.CylinderGeometry(0.052, 0.066, LEG, 7), lo = new THREE.CylinderGeometry(0.064, 0.085, LEG - 0.1, 7), toe = new THREE.ConeGeometry(0.07, 0.12, 6);
      g.translate(0, -LEG / 2, 0); lo.translate(0, -(LEG - 0.1) / 2, 0); toe.rotateX(Math.PI); toe.translate(0, -LEG + 0.06, 0);
      const up = new THREE.Group(), low = new THREE.Group(); root.add(up); root.add(low);
      mesh(paint(g, clay, 0.12, 40 + i), up, 'meru-setter-leg');
      mesh(mergeGeos([paint(new THREE.SphereGeometry(0.084, 8, 6), glaze, 0.06, 60 + i), paint(lo, clay, 0.12, 45 + i), paint(toe, pale, 0.1, 50 + i)]), low, 'meru-setter-shin');
      this.legs.push({ up, low, sx: Math.sin(i / 3 * TAU), cz: Math.cos(i / 3 * TAU), p: new V(1e6, 0, 0), from: new V(), k: -1, air: 0, h: 0, ex: 0, ez: 0 });
    }
    // the torso: hub, post, yoke, the spyhole bung for a head (one mesh); it leans
    const torso = this.torso = new THREE.Group(); torso.position.y = HUB; root.add(torso);
    const hub = new THREE.CylinderGeometry(0.2, 0.17, 0.2, 10);
    const post = new THREE.CylinderGeometry(0.12, 0.15, K.shoulder - HUB, 9); post.translate(0, (K.shoulder - HUB) / 2, 0);
    const bands = [0.35, 0.75, 1.1].map((y) => { const b = new THREE.CylinderGeometry(0.155, 0.155, 0.05, 9); b.translate(0, y, 0); return paint(b, glaze, 0.08, y * 10); });
    const yoke = new THREE.BoxGeometry(SH_X * 2 + 0.22, 0.16, 0.2); yoke.translate(0, K.shoulder - HUB, 0);
    const head = new THREE.CylinderGeometry(0.15, 0.17, 0.36, 12); head.translate(0, K.shoulder - HUB + 0.27, 0);
    const lip = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12); lip.translate(0, K.shoulder - HUB + 0.46, 0);
    const hole = new THREE.CylinderGeometry(0.055, 0.055, 0.03, 10); hole.rotateX(Math.PI / 2); hole.translate(0, K.shoulder - HUB + 0.27, 0.16);
    mesh(mergeGeos([paint(hub, clay, 0.1, 1), paint(post, clay, 0.14, 2), ...bands, paint(yoke, clay, 0.12, 3), paint(head, pale, 0.1, 4), paint(lip, pale, 0.08, 5), paint(hole, dark, 0, 6)]), torso, 'meru-setter-body');
    // the glow in the spyhole: the tell
    this.glowMat = new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: 0, depthWrite: false });
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), this.glowMat); gl.position.set(0, K.shoulder - HUB + 0.27, 0.176); torso.add(gl); this.glowMesh = gl;
    // cracks on the post as it is worn (three sets)
    const crackG = new THREE.BoxGeometry(0.008, 1, 0.008), cr = makeRng(301), cg = [[], [], []];
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) {
      const a = cr() * TAU, y = 0.2 + cr() * 1.1, len = 0.12 + cr() * 0.25, g = crackG.clone(); g.scale(1, len, 1);
      g.rotateZ((cr() - 0.5) * 0.9); g.translate(Math.sin(a) * 0.145, y, Math.cos(a) * 0.145); cg[k].push(paint(g, dark, 0, k));
    }
    this.cracks = cg.map((gs) => { const m = mesh(mergeGeos(gs), torso, 'meru-setter-cracks'); m.castShadow = false; m.visible = false; return m; });
    // the arms: shoulder, elbow, wrist, each hanging down its own -y; the peel continues the forearm
    this.armG = [];
    for (const s of [1, -1]) {
      const sh = new THREE.Group(); sh.position.set(s * SH_X, K.shoulder - HUB, 0); sh.rotation.order = 'YXZ'; torso.add(sh);
      const up = new THREE.CylinderGeometry(0.06, 0.075, L1, 8); up.translate(0, -L1 / 2, 0);
      const knob = new THREE.SphereGeometry(0.09, 8, 6);
      mesh(mergeGeos([paint(up, clay, 0.12, 7), paint(knob, glaze, 0.06, 8)]), sh, 'meru-setter-arm');
      const el = new THREE.Group(); el.position.y = -L1; sh.add(el);
      const fo = new THREE.CylinderGeometry(0.05, 0.06, L2, 8); fo.translate(0, -L2 / 2, 0);
      const ek = new THREE.SphereGeometry(0.075, 8, 6);
      mesh(mergeGeos([paint(fo, clay, 0.12, 9), paint(ek, glaze, 0.06, 10)]), el, 'meru-setter-forearm');
      const wr = new THREE.Group(); wr.position.y = -L2; el.add(wr);
      const blade = new THREE.BoxGeometry(0.42, PEEL, 0.035); blade.translate(0, -PEEL / 2 - 0.04, 0);
      const neck = new THREE.BoxGeometry(0.1, 0.1, 0.04); neck.translate(0, -0.04, 0);
      mesh(mergeGeos([paint(blade, pale, 0.1, 11), paint(neck, clay, 0.1, 12)]), wr, 'meru-setter-peel');
      this.armG.push({ sh, el, wr });
    }
    group.add(root);
    // the chips a blow knocks off it: one small draw, there only while they fly
    const cg2 = paint(new THREE.TetrahedronGeometry(0.06), pale, 0.2, 91), N = 14; this.chipN = 0;
    this.chips = new THREE.InstancedMesh(cg2, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), N); this.chips.name = 'meru-setter-chips'; this.chips.visible = false; this.chips.frustumCulled = false; group.add(this.chips);
    this.chip = Array.from({ length: N }, () => ({ p: new V(), v: new V(), t: 9, a: 0 }));
  }

  // ------------------------------------------------------------------ what the game asks of it
  get alive() { return !this.settled && this.state !== 'settle'; }
  get open() { return OPEN[this.state] || 1; }
  get low() { return this.hp < K.hp * K.hurtLow; }
  get k() { return this.low ? K.fast : 1; }        // durations, worn low
  get cx() { return this.F.x; }
  get cz() { return this.F.z; }
  get y0() { return this.F.y - 0.1; }
  get top() { return this.F.y + K.height; }
  /** The stroke is decided and coming (for the tests' scripted players, and anything that wants to read it). */
  get threat() { return this.told && (this.state === 'sweepWind' || this.state === 'sweep' || this.state === 'scoopWind' || this.state === 'scoop' || this.state === 'stamp'); }
  /** While it holds him, a strike or a dodge now slips him off. */
  get gripOpen() { return !!(this.grip && this.grip.open > 0); }

  /** A blow (or a ray) from him. True when it connected (foe.js passes this to main.js). */
  struck(p, dx, dz, power, ray = false) {
    if (!this.alive) return false;
    if (!ray) {
      if (p.y < this.F.y - 0.3 || p.y > this.F.y + K.height + 0.3) return false;
      if (Math.hypot(p.x - this.F.x, p.z - this.F.z) > K.bodyR + 0.12) return false;
    }
    const c = this.link.controller;
    let k = this.open;
    if (k > 1 && c && c.state === 'attack' && c.attackIndex === PLUNGE) k *= K.plungeK;
    this.hp -= (ray ? 1.6 * power / 2.2 : power) * k;
    this.flash = 1; this.stats.hits++; this.heft.blow(this.yaw, dx, dz, power, clamp(((p.x - this.F.x) * Math.cos(this.yaw) - (p.z - this.F.z) * Math.sin(this.yaw)) * 3, -1, 1)); this._jar(p, dx, dz, ray ? 0.8 : Math.min(1.7, 0.6 + 0.4 * power));
    if (this.puffs) this.puffs.spawn(p.x, p.y, p.z, 4 + Math.min(6, power * 2) | 0, 0.9, dx * 0.6, dz * 0.6, 0.9);
    const S = this.link.game && this.link.game.sound; if (S) setterClack(S, p, 0.8);
    this._cracks();
    if (!this.awake) this.wake();
    if (this.hp <= 0.05) { this.hp = 0; this.link.felled(); this._startSettle(); return true; }
    // met while it winds a sweep, after the tell, by a blow begun after it: read, and turned
    if (!ray && this.state === 'sweepWind' && this.told && this.link.blowAt >= this.toldAt - 0.05 && this.link.blowFresh) { this.link.parryFeel(this._peelAt(this.sweepArm)); this.turned(); return true; }
    // a heavy blow before the tell knocks it out of the stroke it is winding
    if (!ray && (this.state === 'sweepWind' || this.state === 'scoopWind' || this.state === 'stamp') && !this.told && power >= 3) { this._reel(0.8); return true; }
    // struck while it mends: it leaves the piece and turns on him
    if (this.state === 'mend' || this.state === 'carryPiece') this._abandon();
    return true;
  }

  _cracks() { const f = this.hp / K.hp; this.cracks[0].visible = f < 0.72; this.cracks[1].visible = f < K.hurtLow; this.cracks[2].visible = f < 0.18; }

  wake() {
    if (this.awake || !this.alive) return;
    this.awake = true; this.cd = 0.6; this.huntT = 0;
    if (this.piece) this._putDownWork(); else this.job = null;
    this.enter('notice');
    const S = this.link.game && this.link.game.sound; if (S) setterDraw(S, this.F, true);
    if (!this.woke) { this.woke = true; if (this.onToast) this.onToast('wake'); }
  }

  /** Set back whole where it works (he rested, or came apart). Not once it has settled. */
  reset() {
    if (this.settled) return;
    if (this.grip) this._letGo(false);
    if (this.piece) { this.rows.place(this.piece); this.piece = null; }
    this.hp = K.hp; this.awake = false; this.job = null; this.told = false; this.flash = 0; this.glow = 0; this.cd = 0.8;
    this.F.copy(this.home); this.F.y = this.ground.at(this.F.x, this.F.z); this.yaw = this.homeYaw; this.lean = 0;
    this._cracks(); this.enter(this.nightPrev >= 0.5 ? 'dusk' : 'work'); this._pose();
  }

  enter(s) { this.state = s; this.t = 0; this.told = false; this.pressed = false; }
  _note(id, r = 18) { if (this.onNote) this.onNote(id, this.F.x, this.F.z, r); }
  _sound() { return this.link.game && this.link.game.sound; }

  // ------------------------------------------------------------------ per frame
  /** ctx: Ahn-Meru's update context. Cheap when far, or settled. */
  update(dt, ctx) {
    const P = ctx.pos, c = ctx.c;
    this.flash = Math.max(0, this.flash - dt * 4); this.glow = Math.max(0, this.glow - dt * 2.2);
    this.cd = Math.max(0, this.cd - dt); this.mendCd = Math.max(0, this.mendCd - dt);
    const dA = Math.hypot(P.x - A.x, P.z - A.z), onFloor = Math.abs(P.y - ARENA.y) < 2.6 && dA < ARENA.rOut + 0.6 && dA > ARENA.rIn - 1.2;
    const dusk = this.nightPrev < 0.5 && ctx.night >= 0.5, dawn = this.nightPrev >= 0.4 && ctx.night < 0.4; this.nightPrev = ctx.night;
    if (this.settled) { if (this.flash > 0) this._pose(); return; }
    if (this.state === 'settle') { this.t += dt; this._settle(dt, ctx); if (!this.settled) { this._pose(); this._weigh(dt); } return; }
    if (!this.awake && onFloor && (c ? c.state !== 'air' || P.y < ARENA.y + 0.6 : true)) this.wake();
    if (this.awake && !this.grip && (dA > ARENA.rOut + K.leaveR || Math.abs(P.y - ARENA.y) > 4.5)) { this.awake = false; this._abandon(); this.enter('work'); }
    if (!this.awake && !onFloor && this.hp < K.hp) { this.hp = Math.min(K.hp, this.hp + dt * K.mendPerS); this._cracks(); }
    if (!this.awake && dusk && this.state === 'work') { if (this.piece) this._putDownWork(); this.enter('dusk'); this._note('setter-dusk', 40); }
    if (!this.awake && dawn && this.state === 'dusk') this.enter('work');
    const far = Math.hypot(P.x - this.F.x, P.z - this.F.z) > 70;
    if (far && !this.awake && (this.state === 'dusk' || this.state === 'work') && !this.job) return;   // far off and idle: nothing to see
    this.t += dt;
    switch (this.state) {
      case 'work': this._work(dt, ctx, far); break;
      case 'dusk': this._dusk(dt); break;
      case 'notice': this._notice(dt, P); break;
      case 'hunt': this._hunt(dt, P, c); break;
      case 'sweepWind': this._sweepWind(dt, P); break;
      case 'sweep': this._sweep(dt, P, c); break;
      case 'scoopWind': this._scoopWind(dt, P); break;
      case 'scoop': this._scoop(dt, P, c); break;
      case 'scoopRec': this._recover(dt, K.scoop.rec * this.k, 'scoopRec'); break;
      case 'carry': this._carry(dt, ctx); break;
      case 'setDown': this._setDown(dt, ctx); break;
      case 'admire': this._recover(dt, K.admire.dur, 'admire'); break;
      case 'stamp': this._stamp(dt, P, c); break;
      case 'reel': this._recover(dt, this.reelDur || K.reel.dur, 'reel'); break;
      case 'free': this._recover(dt, K.free.dur, 'free'); break;
      case 'recover': this._recover(dt, this.recDur || 0.6, 'recover'); break;
      case 'mend': this._mend(dt); break;
      case 'carryPiece': this._carryPiece(dt); break;
    }
    this._pose(); this._weigh(dt);
  }

  // ------------------------------------------------------------------ moving
  _faceTo(x, z, dt, rate = K.turn) { const a = Math.atan2(x - this.F.x, z - this.F.z); this.yaw += clamp(angleDiff(this.yaw, a), -rate * dt / this.k, rate * dt / this.k); return Math.abs(angleDiff(this.yaw, a)); }

  /** Keep a point on the spire floor: off the spire, inside the ring, out from under the fallen top's end. */
  _keep(p) {
    for (let i = 0; i < 3; i++) {
      const dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz) || 1;
      const r = clamp(d, ARENA.rIn + 0.75, this._rimAt(dx, dz) - 0.8); p.x = A.x + dx / d * r; p.z = A.z + dz / d * r;
      if (!outOfFallen(p, 0.4)) break;
    }
    return p;
  }

  /** How far out from the spire's middle the floor goes in direction (dx, dz): its edge, or the bungs across the
   *  way west or the road east while they stand. */
  _rimAt(dx, dz) { return !this.rows.toppled && stackAt(Math.atan2(dz, dx), 0.12) ? BUNGS.r - 0.15 : ARENA.rOut; }

  /** Where to walk to reach (x, z): straight there, or round the ring the shorter way if the spire is between. */
  _route(x, z) {
    const F = this.F, ex = x - F.x, ez = z - F.z, L2 = ex * ex + ez * ez;
    const t = L2 > 1e-6 ? clamp(((A.x - F.x) * ex + (A.z - F.z) * ez) / L2, 0, 1) : 0;
    const blocked = Math.hypot(F.x + ex * t - A.x, F.z + ez * t - A.z) < ARENA.rIn + 0.6;
    if (!blocked) return this._q.set(x, 0, z);
    const as = Math.atan2(F.z - A.z, F.x - A.x), at = Math.atan2(z - A.z, x - A.x), da = angleDiff(as, at);
    const r = Math.max(Math.hypot(F.x - A.x, F.z - A.z), ARENA.rIn + 1.8), a = as + Math.sign(da) * Math.min(Math.abs(da), 0.5);
    return this._q.set(A.x + Math.cos(a) * r, 0, A.z + Math.sin(a) * r);
  }

  /** Walk toward (x, z), stopping `stop` short; true once there. Steps its three feet in turn as it goes. */
  _walk(dt, x, z, stop = 0.15, speed = K.walk.speed) {
    const T = this._route(x, z), dx = T.x - this.F.x, dz = T.z - this.F.z, d = Math.hypot(dx, dz);
    const goal = Math.hypot(x - this.F.x, z - this.F.z);
    if (goal <= stop + 0.02) { this._settleFeet(dt); return true; }
    const off = this._faceTo(T.x, T.z, dt);
    const direct = Math.abs(d - goal) < 1e-6, v = speed / this.k * (off > 1.2 ? 0.2 : off > 0.5 ? 0.6 : 1), s = Math.min(v * dt, Math.max(0, direct ? goal - stop : d));
    const ox = this.F.x, oz = this.F.z;
    this.F.x += dx / (d || 1) * s; this.F.z += dz / (d || 1) * s;
    this._keep(this.F); this.F.y = this.ground.at(this.F.x, this.F.z);
    this._stepFeet(Math.hypot(this.F.x - ox, this.F.z - oz));
    return false;
  }
  _stepFeet(moved) {
    this.stepPh += moved / (K.walk.step * 3);
    const ph = this.stepPh % 1, leg = Math.floor(ph * 3);
    for (let i = 0; i < 3; i++) this.legLift[i] = i === leg ? Math.sin((ph * 3 - leg) * Math.PI) * 0.16 : this.legLift[i] * 0.6;
    if (leg !== this.lastStepLeg) {
      if (this.lastStepLeg >= 0) { const S = this._sound(); if (S) setterStep(S, this.F, 0.7); if (this.puffs && this.rng() < 0.4) this.puffs.spawn(this.F.x, this.F.y + 0.03, this.F.z, 3, 0.35, 0, 0, 0.8); }
      this.lastStepLeg = leg;
    }
    this.bob = Math.sin(ph * 3 * Math.PI) * 0.02;
  }
  _settleFeet(dt) { for (let i = 0; i < 3; i++) this.legLift[i] *= Math.exp(-dt * 10); this.bob *= Math.exp(-dt * 10); }

  // ------------------------------------------------------------------ arms
  /** Set one arm to put its wrist `a` ahead and at height `h` above its feet, swung `sw` off forward, peel flat. */
  _arm(i, sw, a, h, rate, dt, wr = null) {
    const R = reach(Math.max(0.05, a), h - K.shoulder), M = this.arms[i], k = rate ? 1 - Math.exp(-rate * dt) : 1;
    const wrist = wr != null ? wr : Math.PI / 2 - (R.pt + R.el);
    M.sw += angleDiff(M.sw, sw) * k; M.pt += (R.pt - M.pt) * k; M.el += (R.el - M.el) * k; M.wr += (wrist - M.wr) * k;
  }
  /** Both arms carried in front, peels held out flat at about the hips (walking, waiting). */
  _carryArms(dt, rate = 6) { this._arm(0, 0.16, 1.45, 1.12, rate, dt); this._arm(1, -0.16, 1.45, 1.12, rate, dt); }
  /** Where a peel's middle is in the world (for the parry's facing and the sounds). */
  _peelAt(i) {
    const M = this.arms[i], s = i === 0 ? 1 : -1, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
    const fwd = Math.sin(M.pt) * L1 + Math.sin(M.pt + M.el) * L2 + Math.sin(M.pt + M.el + M.wr) * PEEL * 0.6;
    const up = K.shoulder - Math.cos(M.pt) * L1 - Math.cos(M.pt + M.el) * L2 - Math.cos(M.pt + M.el + M.wr) * PEEL * 0.6;
    const lx = s * SH_X + Math.sin(M.sw) * fwd, lz = Math.cos(M.sw) * fwd;
    return this._p.set(this.F.x + lx * cy + lz * sy, this.F.y + up, this.F.z - lx * sy + lz * cy);
  }

  // ------------------------------------------------------------------ its work, before he comes
  _work(dt, ctx, far) {
    if (!this.job) {
      const dn = this.rows.downNear(this.F.x, this.F.z, 60);
      if (dn) { this.job = { slot: dn, phase: 'walk', t: 0 }; this.enter('mend'); return; }
      const s = this.rows.nextWork();
      this.job = s ? { slot: s, phase: 'fetch', t: 0 } : { slot: this.rows.slots[(this.rng() * this.rows.slots.length) | 0], phase: 'look', t: 0 };
    }
    const J = this.job, s = J.slot, H = this.rows.heap; J.t += dt;
    if (far) { if (J.phase === 'fetch' || J.phase === 'carry' || J.phase === 'set') { if (s.state === 'held' || s.state === 'gone') this.rows.place(s); this.piece = null; } this.job = null; return; }
    const slow = K.walk.speed * 0.6;
    switch (J.phase) {
      case 'fetch': { this._carryArms(dt, 4); const st = this._standBy(H.x, H.z, 1.3); if (this._walk(dt, st.x, st.z, 0.2, slow) && this._faceTo(H.x, H.z, dt) < 0.15) { J.phase = 'lift'; J.t = 0; } break; }
      case 'lift': {
        const u = clamp01(J.t / 1.2); this._bendTo(dt, u < 0.5 ? u * 2 : 2 - u * 2, 1.2);
        if (u > 0.5 && !this.piece && s.state === 'gone') { this.rows.take(s); this.piece = s; }
        if (u >= 1) { J.phase = this.piece ? 'carry' : 'done'; J.t = 0; }
        break;
      }
      case 'carry': { this._carryArms(dt, 4); this._holdPiece(); const st = this._standFor(s); if (this._walk(dt, st.x, st.z, 0.15, slow * 0.85) && this._faceTo(s.x, s.z, dt) < 0.12) { J.phase = 'set'; J.t = 0; } break; }
      case 'set': {
        const u = clamp01(J.t / 1.3); this._bendTo(dt, u < 0.6 ? u / 0.6 : (1 - u) / 0.4, Math.hypot(s.x - this.F.x, s.z - this.F.z) - 0.25); this._holdPiece();
        if (u >= 0.6 && this.piece) { this.rows.place(this.piece); this.piece = null; const S = this._sound(); if (S) setterSet(S, this._p.set(s.x, s.y, s.z)); this._note('setter-rows', 26); }
        if (u >= 1) { J.phase = 'back'; J.t = 0; }
        break;
      }
      case 'look': { this._carryArms(dt, 4); const st = this._standFor(s); if (this._walk(dt, st.x, st.z, 0.2, slow) && this._faceTo(s.x, s.z, dt) < 0.12) { J.phase = 'stand'; J.t = 0; } break; }
      case 'stand': this._bendTo(dt, 0.35, 1.4); if (J.t > 2.5) { J.phase = 'back'; J.t = 0; } break;
      case 'back': case 'done': this._carryArms(dt, 4); if (J.t > 0.8) this.job = null; break;
    }
  }
  /** At dusk: at the spire's foot facing its rows, peels down, as if waiting for the kiln to be lit. */
  _dusk(dt) {
    const st = polar(HEAP.a - 0.35, ARENA.rIn + 1.3);
    if (this._walk(dt, st.x, st.z, 0.2, K.walk.speed * 0.6)) { this._faceTo(st.x + (st.x - A.x), st.z + (st.z - A.z), dt); this._bendTo(dt, 0.15, 0.9); }
    else this._carryArms(dt, 4);
  }
  /** Where it stands to set or take up a piece at (x, z): `off` from it, on the spire's side. */
  _standBy(x, z, off) { const dx = A.x - x, dz = A.z - z, d = Math.hypot(dx, dz) || 1; return this._keep(this._st.set(x + dx / d * off, 0, z + dz / d * off)); }
  _standFor(s) { return this._standBy(s.x, s.z, 1.25); }
  /** Both peels lowered toward the floor `a` ahead (u 0: carried, 1: on the floor). */
  _bendTo(dt, u, a) { this.lean += (0.22 * u - this.lean) * Math.min(1, dt * 6); const h = 1.12 + (0.12 - 1.12) * u, aa = 1.45 + (Math.max(0.6, a - 0.35) - 1.45) * u; this._arm(0, 0.14, aa, h, 7, dt); this._arm(1, -0.14, aa, h, 7, dt); }
  /** A piece on its peels: drawn there (or at its place `s`, being set). */
  _holdPiece() {
    const p = this.piece; if (!p) return;
    const a = this._peelAt(0), ax = a.x, ay = a.y, az = a.z, b = this._peelAt(1);
    this.rows.holdAt(p, (ax + b.x) / 2, Math.min(ay, b.y) + 0.02, (az + b.z) / 2, this.yaw);
  }
  _putDownWork() {
    const s = this.piece; this.piece = null;
    if (!s) { this.job = null; return; }
    if (Math.hypot(s.x - this.F.x, s.z - this.F.z) < 3.2) this.rows.place(s); else { s.state = 'gone'; this.rows.dirty = true; }
    this.job = null;
  }

  // ------------------------------------------------------------------ the fight
  _notice(dt, P) {
    this.lean *= Math.exp(-dt * 4); this._carryArms(dt, 5);
    const off = this._faceTo(P.x, P.z, dt, K.turn * 1.4);
    this.glow = Math.max(this.glow, 0.5);
    if (this.t > 0.85 && off < 0.3) { this.enter('hunt'); this._note('setter-first', 22); }
  }

  _hunt(dt, P, c) {
    const F = this.F, dx = P.x - F.x, dz = P.z - F.z, d = Math.hypot(dx, dz);
    this.lean += (0.06 - this.lean) * Math.min(1, dt * 5); this._carryArms(dt, 6);
    this.huntT += dt;
    const off = Math.abs(angleDiff(this.yaw, Math.atan2(dx, dz)));
    const above = P.y - this.ground.at(P.x, P.z), grounded = c ? c.state !== 'air' && above < 0.4 : above < 0.4;
    this.hugT = d < K.stamp.near ? this.hugT + dt : 0;
    // a piece of its rows knocked down near it, and him not close: it goes and sets it back
    if (this.mendCd <= 0 && d > 4.2) {
      const s = this.rows.downNear(F.x, F.z, K.mend.reach);
      if (s && Math.hypot(P.x - s.x, P.z - s.z) > 3.5) { this.job = { slot: s, phase: 'walk', t: 0 }; this.enter('mend'); this.mendCd = K.mend.every; return; }
    }
    if (this.cd <= 0) {
      const f = this.force; this.force = null;
      // right under it: the peels are too long to swing, so it stamps
      if ((f === 'stamp') || (!f && d < K.stamp.near && this.hugT > K.stamp.hug * this.k)) { this.hugT = 0; this._startStamp(); return; }
      if (off < 0.32 || f) {
        const scoopOk = grounded && d < K.scoop.near && d > K.scoop.r0 + 0.2 && this.lastStroke !== 'scoop';
        if (f === 'scoop' || (!f && scoopOk && this.rng() < 0.36)) { this._startScoop(); return; }
        if (f === 'sweep' || (!f && d < K.sweep.near && d > K.sweep.min)) { this._startSweep(this.rng() < 0.5 ? 0 : 1); return; }
      }
    }
    // close in to a peel's length, the shorter way round the spire
    const want = 2.35;
    if (d > want + 0.15) this._walk(dt, P.x, P.z, want);
    else if (d < 1.1 && this.cd > 0.2) { const bx = F.x - dx / (d || 1), bz = F.z - dz / (d || 1); this._walk(dt, bx, bz, 0.05, K.walk.speed * 0.7); this._faceTo(P.x, P.z, dt); }
    else { this._settleFeet(dt); this._faceTo(P.x, P.z, dt); }
  }

  // the sweep
  _startSweep(arm) {
    this.sweepArm = arm; this.stats.sweeps++; this.lastStroke = 'sweep';
    this.enter('sweepWind');
    const S = this._sound(); if (S) setterDraw(S, this.F);
  }
  _sweepWind(dt, P) {
    const W = K.sweep.wind * this.k * (this.backhand ? 0.7 : 1), u = clamp01(this.t / W), sg = this.sweepArm === 0 ? 1 : -1;
    if (this.t < W - K.sweep.tell) this._faceTo(P.x, P.z, dt);
    else if (!this.told) { this.told = true; this.toldAt = this.link.clock; this.flash = 1; this.glow = 1; this.pressed = false; const S = this._sound(); if (S) setterTell(S, this.F, false); }
    // drawn back on its own side, the arm out level and the peel flat
    this._arm(this.sweepArm, sg * (K.sweep.arc / 2 + 0.35) * Math.sin(u * Math.PI / 2), 2.1, 1.32, 10, dt);
    this._carryArmOther(dt);
    this.lean += (0.08 - this.lean) * Math.min(1, dt * 6);
    if (u >= 1) {
      const b0 = this.yaw + sg * K.sweep.arc / 2, sweep = -sg * K.sweep.arc;
      this.sw = { b0, sweep, prev: 0, blocker: this.rows.firstOnArc(this.F.x, this.F.z, b0, sweep, K.sweep.r0, K.sweep.reach, K.sweep.height - 0.15), hit: false };
      const told = this.told, at = this.toldAt; this.enter('sweep'); this.told = told; this.toldAt = at;
      const S = this._sound(); if (S) setterSwish(S, this.F);
    }
  }
  _carryArmOther(dt) { const o = 1 - this.sweepArm; this._arm(o, o === 0 ? 0.25 : -0.25, 1.1, 1.3, 6, dt); }
  _sweep(dt, P, c) {
    const D = K.sweep.swing * this.k, u = clamp01(this.t / D), sg = this.sweepArm === 0 ? 1 : -1, Wp = this.sw;
    const e = u * u * (3 - 2 * u);
    this._arm(this.sweepArm, sg * K.sweep.arc / 2 - sg * K.sweep.arc * e, 2.15, 1.3, 0, dt);
    this._carryArmOther(dt);
    // a piece of a row in the way: the peel catches on it and stops there
    if (Wp.blocker && e >= Wp.blocker.at) {
      const s = Wp.blocker.s; this.rows.knock(s, s.x - this.F.x, s.z - this.F.z);
      const S = this._sound(); if (S) setterClack(S, this._p.set(s.x, this.rows.top(s), s.z), 0.9);
      this.stats.blocked++; this._note('setter-cover', 16);
      this.recDur = 0.9 * this.k; this.enter('recover'); this.cd = 0.5; return;
    }
    // him: the peel's bearing has gone past his, and he is in its reach, low enough
    const F = this.F, dx = P.x - F.x, dz = P.z - F.z, d = Math.hypot(dx, dz);
    const pb = angleDiff(Wp.b0, Math.atan2(dx, dz)) / Wp.sweep;
    if (!Wp.hit && d > K.sweep.r0 && d < K.sweep.reach && pb >= Wp.prev - 0.02 && pb <= e + 0.02) {
      const above = P.y - this.ground.at(P.x, P.z);
      if (above < K.sweep.height + 0.15) {
        Wp.hit = true;
        const at = this._p.set(P.x - dx / (d || 1) * 0.3, F.y + K.sweep.height, P.z - dz / (d || 1) * 0.3);
        const res = this.link.hurt(at, K.sweep.dmg, K.sweep.push, at.clone(), this.toldAt);
        if (res === 'parried') { this.turned(); return; }
        if (res === 'hit') { const S = this._sound(); if (S) setterClack(S, at, 1); }
      }
    }
    Wp.prev = e;
    if (u >= 1) {
      // worn low: straight back the other way with the other peel
      if (this.low && !this.backhand) { this.backhand = true; this._startSweep(1 - this.sweepArm); return; }
      this.backhand = false; this.recDur = K.sweep.rec * this.k; this.enter('recover'); this.cd = 0.35 + this.rng() * 0.4;
    }
  }

  /** Its sweep met by a blow on the tell: the peel rings off and it staggers back, open. */
  turned() {
    this.stats.turned++; this.backhand = false; this._reel(K.reel.dur);
    this._note('setter-turned', 16);
    const S = this._sound(); if (S) setterClack(S, this._peelAt(this.sweepArm || 0), 1.2);
  }
  _reel(dur) {
    this.reelDur = dur; this.enter('reel'); this.cd = 0.4;
    const P = this.link.controller ? this.link.controller.pos : null;
    if (P) { const dx = this.F.x - P.x, dz = this.F.z - P.z, d = Math.hypot(dx, dz) || 1; this.reelV = { x: dx / d * 1.6, z: dz / d * 1.6 }; } else this.reelV = { x: 0, z: 0 };
  }

  /** Reeling, standing with its peels empty, looking at him in its row, or just getting its arms back. */
  _recover(dt, dur, kind) {
    if (kind === 'reel') {
      const k = Math.exp(-dt * 5); this.F.x += this.reelV.x * dt; this.F.z += this.reelV.z * dt; this._stepFeet(Math.hypot(this.reelV.x, this.reelV.z) * dt * 1.6); this.reelV.x *= k; this.reelV.z *= k; this._keep(this.F); this.F.y = this.ground.at(this.F.x, this.F.z);
      this.lean += (-0.18 - this.lean) * Math.min(1, dt * 8);
      const a = this.sweepArm || 0; this._arm(a, (a === 0 ? 1 : -1) * 1.9, 0.9, 2.1, 7, dt); this._arm(1 - a, 0, 0.9, 0.9, 4, dt);
    } else if (kind === 'free') { this.lean += (-0.05 - this.lean) * Math.min(1, dt * 5); this._arm(0, 0.12, 1.45, 1.2, 5, dt); this._arm(1, -0.12, 1.45, 1.2, 5, dt); }
    else if (kind === 'admire') { this.lean += (0.12 - this.lean) * Math.min(1, dt * 4); this._arm(0, 0.1, 0.8, 0.25, 4, dt); this._arm(1, -0.1, 0.8, 0.25, 4, dt); if (this.t < 0.5) { const b = this.admireBack; if (b) { this.F.x -= b.x * dt * 1.1; this.F.z -= b.z * dt * 1.1; this._keep(this.F); this.F.y = this.ground.at(this.F.x, this.F.z); this._stepFeet(dt * 1.1); } } }
    else if (kind === 'scoopRec') { this.lean += (0.3 - this.lean) * Math.min(1, dt * 6); }
    else { this.lean += (0.05 - this.lean) * Math.min(1, dt * 4); this._carryArms(dt, 7); }
    if (kind !== 'reel' && kind !== 'admire') this._settleFeet(dt);
    if (this.t >= dur) { this.enter('hunt'); if (kind !== 'recover') this.cd = Math.max(this.cd, 0.3); }
  }

  // the scoop
  _startScoop() {
    this.stats.scoops++; this.lastStroke = 'scoop'; this.enter('scoopWind');
    const S = this._sound(); if (S) setterDraw(S, this.F, true);
  }
  _scoopWind(dt, P) {
    const W = K.scoop.wind * this.k, u = clamp01(this.t / W);
    if (this.t < W - K.scoop.tell) this._faceTo(P.x, P.z, dt);
    else if (!this.told) { this.told = true; this.pressed = true; this.toldAt = this.link.clock; this.glow = 1; this.flash = 0.6; const S = this._sound(); if (S) setterTell(S, this.F, true); }
    // both peels down on the floor, drawn in close to its feet; it leans in over them
    this.lean += (0.3 * u - this.lean) * Math.min(1, dt * 8);
    this._arm(0, 0.2, 0.7 - 0.2 * u, 0.12, 9, dt); this._arm(1, -0.2, 0.7 - 0.2 * u, 0.12, 9, dt);
    if (u >= 1) {
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
      this.sc = { fx, fz, piece: this.rows.firstOnSeg(this.F.x, this.F.z, this.F.x + fx * K.scoop.reach, this.F.z + fz * K.scoop.reach, K.scoop.half, 0) };
      this.enter('scoop'); this.told = true; this.pressed = true;
      const S = this._sound(); if (S) setterSwish(S, this.F);
    }
  }
  _scoop(dt, P, c) {
    const D = K.scoop.slide * this.k, u = clamp01(this.t / D), e = 1 - (1 - u) * (1 - u), front = K.scoop.r0 + (K.scoop.reach - K.scoop.r0) * e;
    this.lean += (0.34 - this.lean) * Math.min(1, dt * 10);
    this._arm(0, 0.13, Math.max(0.6, front - 0.65), 0.1, 0, dt); this._arm(1, -0.13, Math.max(0.6, front - 0.65), 0.1, 0, dt);
    const F = this.F, sc = this.sc, dx = P.x - F.x, dz = P.z - F.z, ahead = dx * sc.fx + dz * sc.fz, lat = Math.abs(dx * sc.fz - dz * sc.fx);
    // a piece of a row in the way: it takes that instead, and goes to set it back
    if (sc.piece) {
      const pu = (sc.piece.x - F.x) * sc.fx + (sc.piece.z - F.z) * sc.fz;
      if (front >= pu && (ahead > pu || ahead < K.scoop.r0 || lat > K.scoop.half)) {
        const s = sc.piece; this.rows.take(s); this.piece = s; this.job = { slot: s, phase: 'walk', t: 0 };
        const S = this._sound(); if (S) setterClack(S, this._p.set(s.x, s.y + 0.4, s.z), 0.8);
        this.stats.blocked++; this._note('setter-cover', 16); this.enter('carryPiece'); return;
      }
    }
    const above = P.y - this.ground.at(P.x, P.z);
    if (ahead > K.scoop.r0 - 0.2 && ahead <= front + 0.25 && lat < K.scoop.half && above < 0.38 && c && !c.invulnerable && c.state !== 'held' && c.state !== 'air' && c.state !== 'climb' && c.state !== 'wave') { this._catch(c); return; }   // (a wave of light is not lifted)
    if (c && c.invulnerable && ahead > K.scoop.r0 && ahead <= front + 0.25 && lat < K.scoop.half && above < 0.38 && !this.sc.whiffed) { this.sc.whiffed = true; this.link.hurt(this._p.set(P.x, F.y + 0.2, P.z), 0, 0, null); }
    if (u >= 1) { this.enter('scoopRec'); this.cd = 0.4; }
  }
  _carryPiece(dt) {
    const J = this.job, s = J && J.slot; if (!s) { this.enter('hunt'); return; }
    J.t += dt; this._holdPiece();
    if (J.phase === 'walk') { this._carryArms(dt, 6); const st = this._standFor(s); if (this._walk(dt, st.x, st.z, 0.2) && this._faceTo(s.x, s.z, dt) < 0.15) { J.phase = 'set'; J.t = 0; } if (J.t > 4) { J.phase = 'set'; J.t = 0; } }
    else {
      const u = clamp01(J.t / (0.9 * this.k)); this._bendTo(dt, u < 0.6 ? u / 0.6 : (1 - u) / 0.4, Math.hypot(s.x - this.F.x, s.z - this.F.z) - 0.25);
      if (u >= 0.6 && this.piece) { this.rows.place(s); this.piece = null; const S = this._sound(); if (S) setterSet(S, this._p.set(s.x, s.y, s.z)); }
      if (u >= 1) { this.job = null; this.enter('hunt'); this.cd = 0.3; }
    }
  }

  // ------------------------------------------------------------------ held
  _catch(c) {
    this.stats.grabs++;
    this.link.kb.set(0, 0, 0);
    c.hold();
    const s = this.rows.emptyNear(c.pos.x, c.pos.z);
    this.grip = { t: 0, phase: 'lift', lock: 0, next: K.carry.lift + 0.25, open: 0, slot: s, from: c.pos.clone(), shifts: 0, presses: 0 };
    this.enter('carry');
    const S = this._sound(); if (S) setterClack(S, c.pos, 0.7);
    this._note('setter-lifted', 14);
    if (this.stats.grabs === 1 && this.onToast) this.onToast('held');
  }
  /** Where he is held: on the peels, ahead of it, at the peels' height. */
  _heldAt(lift) {
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), y = this.F.y + (K.carry.high + 0.02) * lift;
    const p = this._p.set(this.F.x + fx * (K.carry.ahead + 0.3), y, this.F.z + fz * (K.carry.ahead + 0.3));
    // never held out over the spire's foot or past the floor's edge
    const dx = p.x - A.x, dz = p.z - A.z, d = Math.hypot(dx, dz) || 1, r = clamp(d, ARENA.rIn + 0.45, this._rimAt(dx, dz) - 0.45);
    p.x = A.x + dx / d * r; p.z = A.z + dz / d * r;
    return p;
  }
  _carry(dt, ctx) {
    const G = this.grip, c = this.link.controller; if (!G || !c) { this.enter('hunt'); return; }
    if (c.state !== 'held') { this._letGo(false); this.enter('free'); return; }   // something else let him go (he came apart)
    G.t += dt; G.lock = Math.max(0, G.lock - dt); G.open = Math.max(0, G.open - dt);
    const lift = clamp01(G.t / K.carry.lift);
    this.lean += (0.02 - this.lean) * Math.min(1, dt * 6);
    this._arm(0, 0.13, K.carry.ahead, 0.4 + (K.carry.high - 0.4) * lift, 10, dt); this._arm(1, -0.13, K.carry.ahead, 0.4 + (K.carry.high - 0.4) * lift, 10, dt);
    // the peels shift their grip now and then: a strike or a dodge then slips him off
    if (G.t >= G.next) { G.next = G.t + K.carry.shift * this.k * (0.9 + this.rng() * 0.2); G.open = K.carry.window; G.shifts++; this.flash = Math.max(this.flash, 0.7); const S = this._sound(); if (S) setterShift(S, c.pos); }
    for (const e of c.events) if (e.type === 'struggle') {
      G.presses++;
      if (G.lock > 0) continue;
      if (G.open > 0) { this._breakFree(c); return; }
      // too soon: the peels close on him, and the next shift is a while coming (so struggling blindly never
      // finds it: only a strike or a dodge made as they shift does)
      G.lock = K.carry.miss; G.next = Math.max(G.next, G.t + K.carry.miss + 0.15);
    }
    // walk him to his place in a row, and set him there
    if (G.t > K.carry.lift) {
      const s = G.slot, tx = s ? s.x : this.F.x, tz = s ? s.z : this.F.z;
      const dx = tx - this.F.x, dz = tz - this.F.z, d = Math.hypot(dx, dz);
      const there = !s || d < K.carry.ahead + 0.45;
      if (!there) this._walk(dt, tx - dx / (d || 1) * (K.carry.ahead + 0.3), tz - dz / (d || 1) * (K.carry.ahead + 0.3), 0.1, K.walk.carry);
      else this._settleFeet(dt);
      if (there && this._faceTo(tx, tz, dt) < 0.2 || G.t > K.carry.most * (this.low ? 0.85 : 1)) { this.enter('setDown'); }
    }
    const p = this._heldAt(lift); c.pos.set(p.x, p.y, p.z); c.vel.set(0, 0, 0); c.yaw = this.yaw + Math.PI;
  }
  _setDown(dt, ctx) {
    const G = this.grip, c = this.link.controller; if (!G || !c || c.state !== 'held') { this._letGo(false); this.enter('hunt'); return; }
    const u = clamp01(this.t / (K.carry.set * this.k));
    this._arm(0, 0.13, K.carry.ahead, 0.4 + (K.carry.high - 0.4) * (1 - u), 0, dt); this._arm(1, -0.13, K.carry.ahead, 0.4 + (K.carry.high - 0.4) * (1 - u), 0, dt);
    const p = this._heldAt(1 - u * 0.97); c.pos.set(p.x, p.y, p.z);
    for (const e of c.events) if (e.type === 'struggle' && G.open > 0 && !(G.lock > 0)) { this._breakFree(c); return; }
    G.open = Math.max(0, G.open - dt);
    if (u >= 1) {
      // set down in the row: hard
      const g = this.ground.at(p.x, p.z);
      c.pos.y = g + 0.02; c.release(0, 0, 0);
      this.grip = null; this.stats.setDown++;
      this.link.hurt(this._p.set(this.F.x, g + 0.5, this.F.z), K.carry.dmg, 1.2, null);
      const S = this._sound(); if (S) setterSet(S, c.pos, true);
      if (this.puffs) this.puffs.spawn(c.pos.x, g + 0.05, c.pos.z, 10, 0.8, 0, 0, 1.1);
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); this.admireBack = { x: fx * 0.9, z: fz * 0.9 };
      this.enter('admire'); this._note('setter-set', 16);
    }
  }
  _breakFree(c) {
    this.stats.freed++;
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    this._letGo(true, fx * 3.2, 3.6, fz * 3.2);
    this.enter('free'); this.cd = 0.5; this._note('setter-free', 16);
    const S = this._sound(); if (S) setterClack(S, c.pos, 0.6);
  }
  _letGo(thrown, vx = 0, vy = 0, vz = 0) {
    const c = this.link.controller; this.grip = null;
    if (c && c.state === 'held') c.release(vx, vy, vz);
  }

  // the stamp
  _startStamp() { this.stats.stamps++; this.lastStroke = 'stamp'; this.enter('stamp'); this.stamped = false; const S = this._sound(); if (S) setterDraw(S, this.F, true); }
  _stamp(dt, P, c) {
    const T = K.stamp, W = T.wind * this.k;
    this._arm(0, 0.5, 0.7, 1.9, 6, dt); this._arm(1, -0.5, 0.7, 1.9, 6, dt);
    if (this.t < W) {
      const u = this.t / W; this.legLift[0] = 0.5 * Math.sin(u * Math.PI / 2); this.lean = -0.14 * u;
      if (this.t > W - T.tell && !this.told) { this.told = true; this.pressed = true; this.toldAt = this.link.clock; this.glow = 1; this.flash = 0.6; const S = this._sound(); if (S) setterTell(S, this.F, true); }
    } else if (this.t < W + T.drop) { const u = (this.t - W) / T.drop; this.legLift[0] = 0.5 * (1 - u * u); this.lean = -0.14 * (1 - u); }
    else if (!this.stamped) {
      this.stamped = true; this.legLift[0] = 0; this.lean = 0.04;
      const S = this._sound(); if (S) { setterStep(S, this.F, 2); setterClack(S, this.F, 0.6); }
      if (this.puffs) this.puffs.spawn(this.F.x, this.F.y + 0.05, this.F.z, 14, 1.2, 0, 0, 1.1);
      const G = this.link.game; if (G && G.rings) { G.rings.spawn(this._p.set(this.F.x, this.F.y + 0.04, this.F.z), this._u, T.r); G.rings.spawn(this._p, this._u, T.r * 0.55); }
      if (G && G.cam && Math.hypot(P.x - this.F.x, P.z - this.F.z) < 10) G.cam.shake = Math.max(G.cam.shake, 0.1);
      this.rows.knockNear(this.F.x, this.F.z, T.r * 0.85);
      const d = Math.hypot(P.x - this.F.x, P.z - this.F.z), above = P.y - this.ground.at(P.x, P.z);
      if (d < T.r && above < 0.3 && (!c || (c.state !== 'air' && c.state !== 'held'))) this.link.hurt(this._p.set(this.F.x, this.F.y + 0.3, this.F.z), T.dmg, T.push, null);
    } else if (this.t > W + T.drop + T.rec * this.k) { this.enter('hunt'); this.cd = 0.35; }
  }

  // mending its rows
  _mend(dt) {
    const J = this.job, s = J && J.slot; if (!s || (s.state !== 'down' && s.state !== 'held')) { this.job = null; this.enter(this.awake ? 'hunt' : 'work'); return; }
    J.t += dt;
    if (J.phase === 'walk') { this._carryArms(dt, 6); const st = this._standFor(s); if ((this._walk(dt, st.x, st.z, 0.2) && this._faceTo(s.x, s.z, dt) < 0.15) || J.t > 5) { J.phase = 'bend'; J.t = 0; } return; }
    const B = K.mend.bend * this.k, L = K.mend.lift * this.k, St = K.mend.set * this.k, a = Math.hypot(s.x - this.F.x, s.z - this.F.z) - 0.25;
    if (J.t < B) this._bendTo(dt, J.t / B, a);
    else if (J.t < B + L) { if (s.state === 'down') { this.rows.take(s); this.piece = s; } this._bendTo(dt, 1 - (J.t - B) / L * 0.5, a); this._holdPiece(); }
    else if (J.t < B + L + St) { this._bendTo(dt, 0.5 + (J.t - B - L) / St * 0.5, a); this._holdPiece(); }
    else {
      if (this.piece) { this.rows.place(this.piece); this.piece = null; const S = this._sound(); if (S) setterSet(S, this._p.set(s.x, s.y, s.z)); }
      this.stats.mends++; if (this.awake) this._note('setter-mend', 16); this.job = null; this.enter(this.awake ? 'hunt' : 'work'); this.cd = 0.2;
    }
  }
  /** Struck at its mending, or called off it: what it had up goes back down where it lay. */
  _abandon() {
    if (this.grip) this._letGo(false);
    if (this.piece) { const s = this.piece; this.piece = null; if (this.state === 'work' || (this.job && this.job.phase === 'fetch')) { s.state = 'gone'; this.rows.dirty = true; } else this.rows.drop(s); }
    this.job = null; if (this.state === 'mend' || this.state === 'carryPiece') { this.enter('hunt'); this.cd = 0.25; }
  }

  // ------------------------------------------------------------------ beaten
  _startSettle() {
    if (this.grip) this._letGo(false);
    if (this.piece) { this.rows.drop(this.piece); this.piece = null; }
    this.awake = false; this.job = null;
    const s = this.rows.emptyNear(this.F.x, this.F.z) || this.rows.downNear(this.F.x, this.F.z, 60);
    this.last = { slot: s, phase: 'stand', t: 0 };
    this.enter('settle');
  }
  _settle(dt, ctx) {
    const L = this.last, s = L.slot; L.t += dt;
    this.glow = Math.max(this.glow, 0.25);
    switch (L.phase) {
      case 'stand': this.lean *= Math.exp(-dt * 3); this._carryArms(dt, 3); this._settleFeet(dt); if (L.t > 1.0) { L.phase = s ? 'pick' : 'still'; L.t = 0; } break;
      case 'pick': {   // it bends and takes up a piece from the floor at its feet
        const u = clamp01(L.t / 1.4); this._bendTo(dt, u < 0.5 ? u * 2 : 2 - u * 2, 0.9);
        if (u > 0.5 && !this.piece) { this.rows.take(s); this.piece = s; }
        if (u >= 1) { L.phase = 'go'; L.t = 0; }
        break;
      }
      case 'go': { this._carryArms(dt, 3); this._holdPiece(); const st = this._standFor(s); if ((this._walk(dt, st.x, st.z, 0.2, 1.1) && this._faceTo(s.x, s.z, dt, 1.2) < 0.1) || L.t > 14) { L.phase = 'set'; L.t = 0; } break; }
      case 'set': {
        const u = clamp01(L.t / 1.6), a = Math.hypot(s.x - this.F.x, s.z - this.F.z) - 0.25; this._bendTo(dt, u < 0.6 ? u / 0.6 : (1 - u) / 0.4, a); this._holdPiece();
        if (u >= 0.6 && this.piece) { this.rows.place(this.piece); this.piece = null; const S = this._sound(); if (S) setterLast(S, this._p.set(s.x, s.y + 0.3, s.z)); }
        if (u >= 1) { L.phase = 'back'; L.t = 0; }
        break;
      }
      case 'back': {   // a step back, in front of its row, and its peels down
        const dx = this.F.x - s.x, dz = this.F.z - s.z, d = Math.hypot(dx, dz) || 1;
        if (L.t < 0.8) { this.F.x += dx / d * dt * 0.7; this.F.z += dz / d * dt * 0.7; this._keep(this.F); this.F.y = this.ground.at(this.F.x, this.F.z); this._stepFeet(dt * 0.7); }
        this._faceTo(s.x, s.z, dt, 1.5); this.lean += (0.14 - this.lean) * Math.min(1, dt * 3);
        this._arm(0, 0.1, 1.1, 0.06, 3, dt); this._arm(1, -0.1, 1.1, 0.06, 3, dt);
        if (L.t > 2.2) { L.phase = 'still'; L.t = 0; }
        break;
      }
      case 'still': this._done(s); break;
    }
  }
  _done(s) {
    this.settled = true; this.state = 'settled'; this.glow = 0; this.legLift = [0, 0, 0];
    for (const M of this.arms) M.wr = Math.PI / 2 - (M.pt + M.el);
    store.set({ settled: true, x: +this.F.x.toFixed(3), z: +this.F.z.toFixed(3), yaw: +this.yaw.toFixed(4), slot: s ? s.k : -1, arms: this.arms.map((M) => [M.sw, M.pt, M.el, M.wr].map((v) => +v.toFixed(4))), lean: +this.lean.toFixed(4) });
    this._pose();
    this._note('setter-settled', 40);
    if (this.onWon) this.onWon();
  }
  _restoreSettled(v) {
    this.settled = true; this.state = 'settled'; this.hp = 0; this.awake = false;
    if (Number.isFinite(v.x) && Number.isFinite(v.z)) { this.F.set(v.x, 0, v.z); this.F.y = this.ground.at(v.x, v.z); }
    if (Number.isFinite(v.yaw)) this.yaw = v.yaw;
    if (Array.isArray(v.arms)) v.arms.forEach((a, i) => { if (this.arms[i] && a.length === 4) { const M = this.arms[i]; [M.sw, M.pt, M.el, M.wr] = a; } });
    if (Number.isFinite(v.lean)) this.lean = v.lean;
    this.lastSlot = v.slot;
    this._cracks();
  }

  /** A blow felt where it landed (drawn only), light ones too: the side struck gives and comes back, its arm is jarred,
   *  the hub drops on its legs, a foot shifts to take it, and chips fly. `k`: 1 for a light blow. */
  _jar(p, dx, dz, k) {
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), x = (p.x - this.F.x) * c - (p.z - this.F.z) * s, l = Math.hypot(dx, dz) || 1;
    const sd = Math.abs(x) > 0.1 ? Math.sign(x) : (this.jolts++ & 1) ? -1 : 1, v = this.jv;
    v[0] += sd * 2.7 * k; v[1] += sd * 3 * k; v[2] += 1.5 * k; v[sd > 0 ? 3 : 4] += 4.2 * k; v[sd > 0 ? 4 : 3] += 1.4 * k;
    this.shufX = -sd * 0.6 + (dx * c - dz * s) / l * 0.5; this.shufZ = (dx * s + dz * c) / l * 0.8; this.shufT = 0.06;
    const n = 3 + Math.round(k * 2); this.chips.visible = true;
    for (let i = 0; i < n; i++) { const q = this.chip[this.chipN = (this.chipN + 1) % this.chip.length], a = Math.random() * TAU; q.p.copy(p); q.v.set(-dx / l * 0.7 + Math.cos(a) * 1.5, 1.4 + Math.random() * 1.6, -dz / l * 0.7 + Math.sin(a) * 1.5); q.t = 0; q.a = a; }
  }
  _flyChips(dt) {
    if (!this.chips.visible) return; let any = false; const M = this._lm;
    for (let i = 0; i < this.chip.length; i++) {
      const q = this.chip[i]; if (q.t < 0.8) { any = true; q.t += dt; q.v.y -= 9 * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < this.F.y + 0.03) { q.p.y = this.F.y + 0.03; q.v.set(0, 0, 0); } else q.a += dt * 14; }
      const z = q.t < 0.8 ? Math.min(1, (0.8 - q.t) * 5) : 0; M.makeRotationY(q.a).scale(this._q.setScalar(z)).setPosition(q.p); this.chips.setMatrixAt(i, M);
    }
    this.chips.instanceMatrix.needsUpdate = true; this.chips.visible = any;
  }
  /** One foot put out toward (x, z), its own left and ahead, to take what weight has gone that way. */
  _footOut(x, z, a, out, hold) {
    const l = Math.hypot(x, z) || 1; let b = -1, bd = -9; for (let i = 0; i < 3; i++) { const L = this.legs[i], q = L.sx * x + L.cz * z; if (q > bd) { bd = q; b = i; } }
    if (b !== this.catch_ || this.catchT <= 0) { if (this.catch_ >= 0 && this.catch_ !== b) this.legs[this.catch_].ex = this.legs[this.catch_].ez = 0; this.catch_ = b; const L = this.legs[b]; L.ex = x / l * a + L.sx * out; L.ez = z / l * a + L.cz * out; }
    this.catchT = hold;
  }

  /** Its weight, on top of the pose (drawn only): the post winds up against its feet before a sweep and leads the peel
   *  round, a blow rocks it, and the arms swing after. The sweeping peel's bearing is left where the stroke has it. */
  _weigh(dt) {
    const H = this.heft, s = this.state, T = this.torso, sg = this.sweepArm === 0 ? 1 : -1;
    if (H.changed(s)) {
      if (s === 'reel') { H.add(0, -0.08, -1.5); H.add(1, 0, sg * 0.8); H.add(2, 0, sg * 1.6); }
      else if (s === 'recover' && H.was === 'sweep') { H.add(1, 0, sg * 0.6); H.add(0, 0, 0.5); }
      else if (s === 'scoopRec') H.add(0, 0, 0.8);
      else if (s === 'free') H.add(0, -0.05, -1);
      else if (s === 'hunt' && H.was === 'reel') { H.add(0, 0, 1.3); H.add(3, 0, 0.7); }        // it has its feet again: down on them, and at him
      this.reelStep = 0;
    }
    if (s === 'stamp' && this.stamped && !H.stamped) { H.add(0, 0.03, 1.1); H.add(3, 0.05, 0.9); }
    H.stamped = s === 'stamp' && this.stamped;
    H.step(dt);
    const J = this.jp, jv = this.jv, nj = dt > 0.012 ? 2 : 1, hj = Math.min(dt, 0.05) / nj; for (let q = 0; q < nj; q++) for (let i = 0; i < 5; i++) { const w = i === 2 ? 17 : 13, z = i === 2 ? 0.36 : 0.23; jv[i] += (-w * w * J[i] - 2 * z * w * jv[i]) * hj; J[i] = clamp(J[i] + jv[i] * hj, -0.45, 0.45); }
    this._flyChips(dt);
    let to = 0, rate = 5;
    if (s === 'sweepWind') { to = sg * 0.62; rate = 7; } else if (s === 'sweep') { to = -sg * 0.7; rate = 15; } else if (s === 'recover') rate = 4;
    H.tw += (to - H.tw) * (1 - Math.exp(-dt * rate));
    T.rotation.y = H.tw + H.twist; T.rotation.x += H.pitch; T.rotation.z = H.roll - H.tw * 0.1;
    const jk = 0.35 + 0.65 * this.give; T.rotation.z += J[0] * jk; T.rotation.y += J[1] * jk;
    this.root.rotation.x += H.pitch * 0.3; this.root.rotation.z += H.roll * 0.3;
    if (s !== 'carry' && s !== 'setDown') {                       // (holding him, the peels stay under him)
      const a = this.armG, w = this.sweepArm || 0, still = s === 'sweepWind' || s === 'sweep' ? 1 : 0;
      a[w].sh.rotation.y -= H.tw * still; a[1 - w].sh.rotation.y -= H.tw * 0.35;
      for (let i = 0; i < 2; i++) { const q = i === w && still ? 0.25 : 1; a[i].sh.rotation.x += H.v[0] * 0.09 * q; a[i].el.rotation.x -= Math.abs(H.v[0]) * 0.07 * q; a[i].sh.rotation.y += H.v[2] * 0.05 * q; const j = J[3 + i] * q, sd = i ? -1 : 1; a[i].sh.rotation.y += sd * j * 0.7; a[i].sh.rotation.x -= j * 0.45; a[i].el.rotation.x -= Math.abs(j) * 0.5; a[i].wr.rotation.x += j * 0.8; a[i].wr.rotation.z = sd * j * 0.9; }
    }
    this._legs(dt);
  }

  /** Its legs take that weight (drawn only). A foot stays where it was set down and the legs are solved up to the hub from
   *  there: the hub is pushed over by a blow and sinks under it, the joints give, and a foot is thrown out to catch it if
   *  it has gone too far; that foot is drawn in under it again once it has settled. */
  _legs(dt) {
    const H = this.heft, s = this.state, r = this.root, F = this.F, T = this.torso, cy = Math.cos(this.yaw), sy = Math.sin(this.yaw), [h, f, k, down] = this._lv;
    // what it lets its legs do: nothing while its peels are on the floor or hold something
    const free = s === 'hunt' || s === 'reel' || s === 'free' || s === 'sweepWind' || s === 'sweep' || s === 'recover' || s === 'stamp' || s === 'admire' || (s === 'settle' && this.last.phase === 'stand') ? 1 : 0;
    this.give += (free - this.give) * (1 - Math.exp(-dt * 9)); const give = this.give;
    const sag = s === 'reel' ? (this.t < 0.4 ? 0.17 : this.t < (this.reelDur || 1.6) - 0.3 ? 0.1 : 0.02) : s === 'sweepWind' ? 0.07 : s === 'sweep' ? 0.1 : s === 'free' ? 0.05 : s === 'stamp' && !this.stamped ? 0.06 : 0;
    this.sag += (sag - this.sag) * (1 - Math.exp(-dt * (s === 'reel' && this.t < 0.4 ? 16 : 7)));
    const ox = -H.roll, oz = H.pitch, o = Math.hypot(ox, oz), rear = s === 'stamp' ? this.legLift[0] * 0.34 : 0;
    // turned, it goes round on its legs, putting a foot out each time it goes too far, until it finds its balance: all the while it is open
    const RD = this.reelDur || 1.6, ru = this.t / RD, dz1 = s === 'reel' ? Math.min(1, this.t * 4) * clamp((RD - this.t) / 0.28, 0, 1) * (1 - 0.35 * ru) : 0, daze = 0.09 * dz1, da = this.t * 5.2 + (this.sweepArm ? 0 : 3.1);
    const hx = give * (ox * 0.6 + H.tw * 0.07 - this.jp[0] * 0.3) + daze * Math.sin(da), hz = give * (oz * 0.6 - rear) + daze * 0.7 * Math.cos(da);
    T.rotation.z -= dz1 * 0.15 * Math.sin(da); T.rotation.x += dz1 * 0.08 * Math.cos(da);
    if (dz1 > 0) { const a = this.armG, w = dz1 * 0.42 * Math.sin(da - 0.7); a[0].sh.rotation.x += w; a[1].sh.rotation.x -= w; }        // its arms go up and down to hold it
    if (s === 'reel' && dt > 0 && this.t > 0.42 + this.reelStep * 0.38 && this.t < RD - 0.12) { this.reelStep++; this._footOut(Math.sin(da), Math.cos(da) * 0.7, 0.1, 0.1, 0.34); }
    if (this.shufT > 0 && (this.shufT -= dt) <= 0 && free && s !== 'reel') this._footOut(this.shufX, this.shufZ, 0.11, 0.08, 0.4);
    let hy = -give * (this.sag + o * 0.3 + H.squash * 0.7 + clamp(this.jp[2], -0.02, 0.2));
    // too far over: the foot on that side goes out to catch it
    this.catchT -= dt;
    if (free && o > 0.17 && this.catchT < 0.25 && dt > 0) {
      this._footOut(ox, oz, 0.13, 0.13, 0.6);
    }
    if (this.catch_ >= 0 && this.catchT <= 0) { const L = this.legs[this.catch_]; L.ex = L.ez = 0; this.catch_ = -1; }
    // where each foot is, on the ground
    let vx = 0, vz = 0; if (dt > 0) { vx = clamp((F.x - this.gx) / dt, -3, 3); vz = clamp((F.z - this.gz) / dt, -3, 3); } this.gx = F.x; this.gz = F.z;
    const sp = Math.hypot(vx, vz), walk = sp > 0.2 || s === 'stamp'; let busy = false; for (const L of this.legs) if (L.k >= 0 && L.k < 0.7) busy = true;
    for (let i = 0; i < 3; i++) {
      const L = this.legs[i], x = L.sx * FOOT + L.ex, z = L.cz * FOOT + L.ez, wx = F.x + x * cy + z * sy + vx * 0.07, wz = F.z - x * sy + z * cy + vz * 0.07, e = Math.hypot(wx - L.p.x, wz - L.p.z), lift = walk ? this.legLift[i] : 0;
      if (e > 0.75 || dt === 0) { L.p.set(wx, this.ground.at(wx, wz), wz); L.k = -1; L.h = 0; continue; }
      if (lift > 0.02) { const q = 1 - Math.exp(-dt * 20); L.p.x += (wx - L.p.x) * q; L.p.z += (wz - L.p.z) * q; L.h += (lift - L.h) * (1 - Math.exp(-dt * 40)); L.air = 1; L.k = -1; continue; }
      if (L.air) { L.air = 0; L.h = 0; L.p.y = this.ground.at(L.p.x, L.p.z); }
      if (L.k < 0 && !busy && e > 0.13) { L.k = 0; L.from.copy(L.p); busy = true; }
      if (L.k >= 0) {
        L.k += dt / 0.17; const u = Math.min(1, L.k), q = u * u * (3 - 2 * u); L.p.x = L.from.x + (wx - L.from.x) * q; L.p.z = L.from.z + (wz - L.from.z) * q; L.h = Math.sin(u * Math.PI) * 0.1;
        if (u >= 1) { L.k = -1; L.h = 0; L.p.y = this.ground.at(L.p.x, L.p.z); if (L.ex || L.ez) { H.add(3, 0.02, 0.5); const S = this._sound(); if (S) setterStep(S, F, 0.6); if (this.puffs) this.puffs.spawn(L.p.x, L.p.y + 0.03, L.p.z, 3, 0.4, 0, 0, 0.8); } }
      } else L.h = 0;
    }
    // the hub, no higher than all three reach; and the legs between
    r.updateMatrix(); const M = this._lm.copy(r.matrix).invert();
    for (const L of this.legs) {
      f.copy(L.p); f.y += L.h; f.applyMatrix4(M); const x = f.x - hx - L.sx * HIP, z = f.z - hz - L.cz * HIP, q = LEG * 2 * 0.995, up = f.y + Math.sqrt(Math.max(0.04, q * q - x * x - z * z)) - (HUB - 0.06);
      if (up < hy) hy = Math.max(up, -0.34);
    }
    T.position.set(hx, HUB + hy, hz);
    for (const L of this.legs) {
      h.set(hx + L.sx * HIP, HUB - 0.06 + hy, hz + L.cz * HIP); f.copy(L.p); f.y += L.h; f.applyMatrix4(M).sub(h);
      const D = clamp(f.length(), 0.2, LEG * 2 * 0.998); f.normalize();
      // the joint, bent outward
      const c = D / 2, b = Math.sqrt(LEG * LEG - c * c), d = L.sx * f.x + L.cz * f.z; k.set(L.sx - f.x * d, -f.y * d, L.cz - f.z * d).normalize().multiplyScalar(b).addScaledVector(f, c);
      L.up.position.copy(h); L.low.position.copy(h).add(k); f.multiplyScalar(D).sub(k).normalize(); k.normalize();
      L.up.quaternion.setFromUnitVectors(down, k); L.low.quaternion.setFromUnitVectors(down, f);
    }
  }

  // ------------------------------------------------------------------ pose
  _pose() {
    const r = this.root, F = this.F;
    r.position.set(F.x, F.y + this.bob, F.z); r.rotation.set(0, this.yaw, 0);
    this.torso.rotation.set(this.lean, 0, 0);
    this.arms.forEach((M, i) => { const G = this.armG[i]; G.sh.rotation.set(-M.pt, M.sw, 0); G.el.rotation.x = -M.el; G.wr.rotation.x = -M.wr; G.wr.rotation.z = 0; });
    const g = Math.max(this.glow, this.flash * 0.8);
    this.glowMat.opacity = Math.min(1, g * 1.2);
    if (this.pressed) this.glowMat.color.setRGB(1, 0.32, 0.12); else this.glowMat.color.setRGB(1, 0.82, 0.54);
    this.mat.emissiveIntensity = this.flash * 0.3;
    const sh = this.shape;
    if (sh && (sh.x !== F.x || sh.z !== F.z)) { sh.x = F.x; sh.z = F.z; sh.y0 = F.y - 0.2; sh.y1 = sh.yMax = F.y + 2.0; }
  }

  /** For the tests. */
  probe() { return { state: this.state, hp: this.hp, awake: this.awake, settled: this.settled, x: this.F.x, y: this.F.y, z: this.F.z, yaw: this.yaw, told: this.told, pressed: this.pressed, grip: !!this.grip, gripOpen: this.gripOpen, stats: { ...this.stats } }; }
}
