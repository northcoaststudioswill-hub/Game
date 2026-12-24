// A fighter: a built character, its animator, a body in the world, and the rules of being hit.
// Pace is the first style test's: quick to start, quick to chain, every landed blow moves the man it lands on.
import { heightOver, beside, aside, placeToLie, lineOf } from './lying.js';
import * as THREE from 'three';
import { Animator } from '../anim/animator.js';
import { guardPose, moveList } from '../anim/moves.js';

const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function segDist(p, a, b) { // distance from point p to segment ab
  tmpC.subVectors(b, a); const t = Math.max(0, Math.min(1, tmpA.subVectors(p, a).dot(tmpC) / Math.max(1e-6, tmpC.lengthSq())));
  return tmpB.copy(a).addScaledVector(tmpC, t).distanceTo(p);
}
export function segSeg(a0, a1, b0, b1, steps = 6) { // approximate segment-segment distance; returns [distance, point on a]
  let best = 1e9, bp = null; const p = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) { p.lerpVectors(a0, a1, i / steps); const d = segDist(p, b0, b1); if (d < best) { best = d; bp = p.clone(); } }
  return [best, bp];
}

const _side = { x: 0, z: 0 };
export class Fighter {
  constructor(char, opts) {
    this.c = char; this.def = char.def; this.name = opts.name || char.def.name;
    this.world = opts.world; this.fx = opts.fx;
    this.anim = new Animator(char, { scene: opts.scene });
    this.style = this.anim.style;
    if (this.anim.cape) this.anim.cape.ground = (x, z) => this.world.height(x, z);
    this.anim.rig.ground = (x, z) => this.world.height(x, z) + this.lift + this.tiltDY + this.bob + (this.treads() ? heightOver(this.world.lying, x, z) : 0);   // in the air the feet go with him
    char.root.rotation.order = 'YXZ'; this.tiltP = 0; this.tiltR = 0; this.tiltDY = 0; this.lieW = 0; this.lain = false; this.bob = 0; this.peak = 0; this.landPeak = 0; this.turnRate = 0;
    this.anim.walk = new THREE.Vector3();
    this.anim.clear = (x, z, out) => this.treads() ? beside(this.world.lying, x, z, out) : null;   /* nobody puts a foot down in somebody */
    this.anim.onStep = (s, x, z, h) => this.footfall(x, z, h);
    this.pos = new THREE.Vector3(...(opts.pos || [0, 0, 0]));
    this.facing = opts.facing ?? 0;
    this.vel = new THREE.Vector3();
    this.hp = this.maxHp = opts.hp ?? 100;
    this.poise = this.maxPoise = opts.poise ?? 40;
    this.fury = 0;
    this.state = 'idle'; this.t = 0;
    this.action = null; this.hitDone = new Set();
    this.invuln = 0; this.riposte = 0; this.guarding = false;
    this.move = new THREE.Vector2();
    this.speedMax = opts.speed ?? 4.6;
    this.team = opts.team;
    this.player = !!opts.player; this.boss = !!opts.boss;
    this.queued = null; this.queuedT = 0;
    this.stats = { hits: 0, taken: 0, parries: 0, maxCombo: 0 };
    this.combo = 0; this.comboT = 0;        // blows landed in a row
    this.struck = 0; this.struckT = 0;      // blows taken in a row
    this.prevTip = new THREE.Vector3(); this.prevBase = new THREE.Vector3();
    this.lungeDone = 0; this.orbit = null; this.pull = null;
    this.steadyT = 0;                       // a captain does not stand and take a fourth
    this.downs = 0; this.lying = null; this.launchedT = -9; this.clock = 0;
    this.lift = 0;                          // height off the ground (a man taken off his feet, or Kael jumping)
    this.air = false; this.vy = 0; this.plunging = false; this.airN = 0;
    // the Assayers' boots (worn from day forty): held, they carry him up and hold him there while the charge lasts
    this.boots = false; this.hover = false; this.fuel = 1; this.hovering = false;
    // Kael's guard holds three blows, then breaks; one comes back every 2.2 s (canon)
    this.gdMax = opts.guardBlocks || 0; this.gd = this.gdMax; this.gdT = 0;
    this.flash = 0; this.jolt = 0; this.real = 0; this.spin = 0;
    this.scene = opts.scene;
    opts.scene.add(char.root);
    this.place();
  }
  get blade() { return this.c.sockets.blade; }
  // blades down: the sword put away, and a second set of moves under the same names (see anim/fists.js)
  bareHands(on) {
    const A = this.anim; if (!!this.fisted === on) return; this.fisted = on;
    if (on) { this.armed = { moves: A.moves, guard: A.guard }; const M = this.fists || (this.fists = moveList(this.def, this.c.J, true)); for (const k in A.moves.stances) if (!(k in M.stances)) M.stances[k] = A.moves.stances[k]; A.moves = M; A.guard = guardPose(this.def, true); }
    else if (this.armed) { A.moves = this.armed.moves; A.guard = this.armed.guard; }
    if (this.blade) this.blade.group.visible = !on; A.alt = A.altPose = null; A.altW = 0; A.force = true;
  }
  // on his feet, with somebody lying near enough to matter
  treads() { return !!this.world.lying?.length && this.hp > 0 && this.state !== 'down' && this.state !== 'getup' && !this.air && !this.sit && !this.kneel && !this.still; }
  place() {
    this.pos.y = this.world.height(this.pos.x, this.pos.z);
    this.c.root.position.copy(this.pos); this.c.root.position.y += this.lift;
    // struck: the body shudders on the spot while the frame is stopped
    if (this.jolt > 0.002) { const s = Math.sin(this.real * 95) * this.jolt; this.c.root.position.x += Math.cos(this.facing) * s; this.c.root.position.z -= Math.sin(this.facing) * s; }
    this.c.root.rotation.y = this.facing;
    // flying: the whole body laid forward and banked, turned about the hips (so the hips stay where they are)
    const p = this.tiltP, r = this.tiltR;
    if (Math.abs(p) > 1e-3 || Math.abs(r) > 1e-3) {
      const hp = 0.95 * (this.def.height ?? 1.86) / 1.86, sf = Math.sin(this.facing), cf = Math.cos(this.facing);
      const dz = -hp * Math.sin(p), dx = hp * Math.sin(r), dy = hp * (2 - Math.cos(p) - Math.cos(r));
      this.c.root.position.x += sf * dz + cf * dx; this.c.root.position.z += cf * dz - sf * dx; this.c.root.position.y += dy;
      this.tiltDY = dy; this.lain = false; this.c.root.rotation.x = p; this.c.root.rotation.z = r;
    } else if (this.lieW > 0.01 && (this.state === 'down' || this.state === 'getup')) {   // lying along the slope of the ground, not level in the air over it or level inside it
      const W = this.world, x = this.pos.x, z = this.pos.z, sf = Math.sin(this.facing), cf = Math.cos(this.facing), e = this.lying === 'front' ? 1.4 : -1.4, mx = x + sf * e * 0.6, mz = z + cf * e * 0.6;
      const cl = (v) => Math.max(-0.45, Math.min(0.45, v)), a = cl((W.height(x + sf * e, z + cf * e) - this.pos.y) / e), b = cl((W.height(mx + cf * 0.35, mz - sf * 0.35) - W.height(mx - cf * 0.35, mz + sf * 0.35)) / 0.7);
      this.c.root.rotation.x = -Math.atan(a) * this.lieW; this.c.root.rotation.z = Math.atan(b) * this.lieW; this.lain = true; this.tiltDY = 0;
    } else if (this.tiltDY || this.lain) { this.tiltDY = 0; this.lain = false; this.c.root.rotation.x = 0; this.c.root.rotation.z = 0; }
    if (this.lain || this.lainFlat) this.anim.rig.flat = this.lainFlat = this.lain && this.lieW > 0.5;
    this.c.root.position.y += this.bob;
  }
  // what he looks like in the air between blows: the jump, or with the boots burning, hanging or flying
  airPose() {
    const hs = Math.hypot(this.vel.x, this.vel.z), M = this.anim.moves;
    if (!this.boots || !(this.hovering || hs > 4.5) || !M.hover) return 'jump';
    return hs > 3.2 ? 'fly' : 'hover';
  }
  forward() { return new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing)); }
  faceTo(p, rate = 1, dt = 1) {
    const want = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
    this.facing += wrap(want - this.facing) * Math.min(1, rate * dt);
  }
  chest() { return this.c.bones.chest.getWorldPosition(new THREE.Vector3()); }
  headPos() { return this.c.bones.head.getWorldPosition(new THREE.Vector3()).add(tmpA.set(0, 0.06, 0)); }
  busy() { return this.state !== 'idle' && this.state !== 'move'; }
  alive() { return this.hp > 0; }
  canCancel() { return this.state === 'action' && this.action && this.action.t >= (this.action.clip.cancel ?? 99); }
  composed() { return this.state === 'idle' || this.state === 'move'; }

  // start a move if the state allows; otherwise remember it for a moment (the input buffer)
  act(name, opts = {}) {
    if (this.state === 'down' || this.state === 'getup' || this.state === 'cine' || this.hp <= 0) return null;
    if (this.state === 'hit' || this.state === 'stagger') {
      // a struck man can still get out, or meet the next one, once the first shock is past
      const out = (name === 'dodge' || name === 'parry') && this.t > (this.state === 'hit' ? 0.1 : 0.3) && !this.pull;
      if (!out) { if (this.player) { this.queued = name; this.queuedT = 0.25; } return null; }
    }
    if (this.state === 'action' && !this.canCancel() && !opts.force) { this.queued = name; this.queuedT = 0.32; return null; }
    const a = this.anim.play(name, opts);
    if (!a) return null;
    this.state = 'action'; this.action = a; this.hitDone.clear(); this.lungeDone = 0; this.queued = null; this.t = 0;
    this.actDir = opts.dir ? opts.dir.clone() : this.forward();
    this.aimAt = opts.target || null; this.hook = null; this.orbit = null;
    if (this.blade) { this.blade.tip.getWorldPosition(this.prevTip); this.blade.base.getWorldPosition(this.prevBase); }
    return a;
  }
  active() {
    const a = this.action; if (!a || this.state !== 'action') return false;
    const h = a.clip.hit; return h && a.t >= h[0] && a.t <= h[1];
  }
  // the last moment of a wind-up: a blow landed here stops the attack dead (the clash)
  winding() { const a = this.action; if (!a || this.state !== 'action' || !a.clip.hit) return 0; const d = a.clip.hit[0] - a.t; return d > 0 ? d : 0; }
  armoured() {
    const a = this.action; if (!a || this.state !== 'action') return false;
    if (a.clip.armour) return true;
    return this.boss && !!a.clip.hit;
  }
  steady() { return this.steadyT > 0 && this.state !== 'stagger' && this.state !== 'down'; }
  inIframes() { const a = this.action; return this.invuln > 0 || (a && this.state === 'action' && a.clip.iframes && a.t >= a.clip.iframes[0] && a.t <= a.clip.iframes[1]); }
  inParry() { const a = this.action; return a && this.state === 'action' && a.clip.parry && a.t >= a.clip.parry[0] && a.t <= a.clip.parry[1]; }
  hurtCapsule() {
    const b = this.c.bones;
    return [b.pelvis.getWorldPosition(new THREE.Vector3()).setY(this.pos.y + this.lift + 0.35), b.head.getWorldPosition(new THREE.Vector3()), 0.27 * this.def.height / 1.86];
  }
  // the striking part for the current move
  striker() {
    const a = this.action; const b = this.c.bones, V = () => new THREE.Vector3();
    const kind = a.clip.kind || 'blade';
    if (kind === 'kick') { const L = a.clip.foot === 'L', f = (L ? b.footL : b.footR).getWorldPosition(V()), t = (L ? b.toeL : b.toeR).getWorldPosition(V()); return { a: f, b: t.add(t.clone().sub(f).multiplyScalar(0.6)), r: 0.16, kind }; }
    if (kind === 'ram') { const h = b.handL.getWorldPosition(V()), f = b.foreL.getWorldPosition(V()); return { a: h, b: h.clone().add(h.clone().sub(f).normalize().multiplyScalar(0.3)), r: 0.18, kind }; }
    if (kind === 'fist') { const s = a.clip.hand || 'R', h = b['hand' + s].getWorldPosition(V()), f = b['fore' + s].getWorldPosition(V()); return { a: h, b: h.clone().add(h.clone().sub(f).normalize().multiplyScalar(0.12)), r: 0.13, kind }; }
    if (kind === 'butt') { const h = b.head.getWorldPosition(V()); return { a: h, b: h.clone().addScaledVector(this.forward(), 0.2), r: 0.16, kind }; }
    const t = this.blade.tip.getWorldPosition(V()), s = this.blade.base.getWorldPosition(V());
    return { a: s, b: t, r: 0.06, kind: 'blade', vel: t.clone().sub(this.prevTip) };
  }

  // ---- being hit. h: { from, dmg, poise, push, kind, point, big, launch, side }
  takeHit(h) {
    const from = h.from;
    const toward = from.pos.clone().sub(this.pos).setY(0).normalize();
    const away = toward.clone().negate();
    this.hp -= h.dmg; this.poise -= h.poise; this.stats.taken += h.dmg;
    this.struck = this.struckT > 0 ? this.struck + 1 : 1; this.struckT = 1.1;
    const side = h.side || Math.sign(this.forward().cross(toward).y || 1);
    const w = this.c.wear;
    w.uScratch.value = Math.min(0.8, w.uScratch.value + 0.04); w.uDamage.value = Math.min(0.7, w.uDamage.value + 0.025 * h.dmg / 10);
    w.uDirt.value = Math.min(0.7, w.uDirt.value + 0.02);
    if (h.kind === 'blade' && h.point) this.bleed(h.point);
    const push = h.push ?? 3;
    this.flash = 1; this.jolt = Math.min(0.05, 0.018 + h.dmg / 600);
    // which way the blow was travelling across him (+1: toward his left)
    const dx = h.dir ? h.dir.x * Math.cos(this.facing) - h.dir.z * Math.sin(this.facing) : 0;
    const sx = Math.abs(dx) > 0.12 ? Math.sign(dx) : side;
    if (this.hp <= 0) {
      this.hp = 0;
      // a level cut that kills turns him round before he drops
      const turn = h.level && !h.launch && h.kind === 'blade' && toward.dot(this.forward()) > 0.2;
      this.fall(toward, (h.big && !turn) || h.launch, push, turn ? sx : 0); return 'down';
    }
    const lift = h.launch && (this.poise <= 0 || !this.boss) && this.clock - this.launchedT > 2.5;
    if (lift) { this.launchedT = this.clock; this.poise = this.maxPoise; this.fall(toward, true, push); return 'thrown'; }
    // a captain takes three and then sets himself: while he is set, blows land but do not move him
    const set = this.steady();
    if (this.boss && this.struck >= 3 && this.steadyT <= 0) this.steadyT = 1.8;
    if (set) this.poise = Math.max(this.poise, 1);
    if ((this.armoured() || set) && this.poise > 0) {
      // he takes it and keeps coming
      this.anim.hitReact(side, 0.5); this.vel.addScaledVector(away, push * 0.25);
      return 'hit';
    }
    this.vel.copy(away).multiplyScalar(push);
    if (this.poise <= 0) { this.stagger(toward, 0); return 'stagger'; }
    this.state = 'hit'; this.t = 0; this.action = null; this.orbit = null; this.hook = null;
    // how he takes it depends on what it was and where it came from
    const behind = toward.dot(this.forward()) < -0.3;
    const clip = behind ? 'hitBack' : h.react && this.anim.moves[h.react] ? h.react : h.kind === 'kick' || h.kind === 'ram' ? 'hitGut' : h.kind === 'butt' || h.rising ? 'hitFace' : h.high ? 'hitDown' : h.big ? 'reel' : sx > 0 ? 'hitL' : 'hitR';
    this.anim.play(clip, { fade: 0.03 });
    if (push > 4.5) this.skid = 0.3;
    return 'hit';
  }
  // a cut taken on the guard
  block(h) {
    const toward = h.from.pos.clone().sub(this.pos).setY(0).normalize();
    this.vel.addScaledVector(toward, -(h.push ?? 3) * 0.35);
    this.flash = 0.6; this.jolt = 0.02;
    if (this.gdMax) {
      // Kael's guard: a count of blows, not a weight
      this.gd--; this.gdT = 0; this.invuln = Math.max(this.invuln, 0.15);
      if (this.gd <= 0) { this.guarding = false; this.stagger(toward, 1.2, 'broken'); return 'break'; }
      this.anim.hitReact(0, 0.3); return 'block';
    }
    this.poise -= h.poise * 1.2; this.hp = Math.max(Math.min(this.hp, 1), this.hp - h.dmg * 0.1);
    if (this.poise <= 0) { this.stagger(toward, 1.2, 'broken'); return 'break'; }
    if (this.anim.moves.deflect) this.anim.play('deflect', { fade: 0.02 }); else this.anim.hitReact(0, 0.35);
    return 'block';
  }
  bleed(pWorld) {
    const local = this.c.root.worldToLocal(pWorld.clone());
    const pts = this.c.wear.uBloodPts.value, i = (this.bleedI = ((this.bleedI ?? -1) + 1) % pts.length);
    pts[i].set(local.x, local.y, local.z, 0.05 + Math.random() * 0.04);
  }
  stagger(toward, push = 2.6, clip = 'stagger') {
    this.state = 'stagger'; this.t = 0; this.action = null; this.orbit = null; this.hook = null; this.lungeDone = 0;
    this.anim.play(clip, { fade: 0.03 }); this.poise = this.maxPoise;
    if (push) this.vel.addScaledVector(toward, -push);
  }
  // Deaths are falls. An ordinary blow: to the knees, then over, forward or back. A heavy one: off his feet, onto his back.
  fall(toward, heavy, push = 3, turn = 0) {
    const fromFront = toward.dot(this.forward()) > -0.2;
    const c0 = heavy ? 'thrown' : fromFront && !turn ? 'fallB' : 'fallF', clip = this.folkFalls && !heavy && Math.random() < 0.6 && this.anim.moves[c0 + '2'] ? c0 + '2' : c0;
    this.spin = turn ? turn * 2.6 : 0;      // radians still to turn, before the knees go
    if (heavy && !fromFront) this.facing = Math.atan2(toward.x, toward.z);   // thrown men land facing what threw them
    this.state = 'down'; this.t = 0; this.action = null; this.orbit = null; this.hook = null; this.pull = null;
    this.lying = this.anim.moves[clip].lying;
    this.anim.play(clip, { fade: 0.04 });
    this.vel.copy(toward).multiplyScalar(-(heavy ? Math.max(4.5, push) : push * 0.5));
    this.downs++; this.fell = clip; this.lay = null; this.laid = !!this.player;
  }
  // on his way down: not on to somebody who is there already (lying.js). It is settled in the first instant, and done before he is still
  settle(dt) {
    const W = this.world;
    if (!this.laid) { if (this.air || !W.falling) return; this.laid = true; const x = this.pos.x + this.vel.x / 5, z = this.pos.z + this.vel.z / 5, yaw = this.facing + this.spin, L = placeToLie([...W.lying, ...W.falling.filter(q => q.f !== this)], x, z, yaw, this.fell, W);
      if (L) this.lay = { ...L, u: 0 }; const B = lineOf(x + (L?.x || 0), z + (L?.z || 0), yaw + (L?.yaw || 0), this.fell); W.falling = W.falling.filter(q => q.f !== this); W.falling.push({ f: this, x: B[2][0], z: B[2][1], segs: [[B[0][0], B[0][1], B[2][0], B[2][1], 0.25], [B[2][0], B[2][1], B[4][0], B[4][1], 0.17]] }); }
    const l = this.lay; if (!l) return; const e0 = l.u * (2 - l.u); l.u = Math.min(1, l.u + dt / 0.5); const e = l.u * (2 - l.u) - e0, x = this.pos.x + l.x * e, z = this.pos.z + l.z * e; this.facing += l.yaw * e; if (W.walkable(x, z)) { this.pos.x = x; this.pos.z = z; } if (l.u >= 1) this.lay = null;
  }
  knockDown(toward) { this.fall(toward, false); }
  getUp() { if (this.state !== 'down') return; this.state = 'getup'; this.t = 0; this.anim.play(this.lying === 'front' ? 'getupF' : 'getupB'); this.invuln = 0.6; }

  // Off the ground. No boots in the Assay: he goes up and comes down, and does not hang there to strike.
  jump(force = false) {
    if (this.air) return null;
    const a = this.act('jump', { force }); if (!a) return null;
    this.air = true; this.vy = 5.4; this.lift = 0.001; this.airN = 0; this.plunging = false;
    return a;
  }
  airborne(dt) {
    this.hovering = false;
    if (!this.air) { this.fuel = Math.min(1, this.fuel + dt / 1.4); return; }
    const g = this.plunging ? 38 : this.boots ? (this.vy > 0 ? 15 : 17) : this.vy > 0 ? 19 : 26;
    this.vy -= g * dt;
    if (this.boots && this.hover && this.fuel > 0 && !this.plunging && this.state !== 'hit' && this.state !== 'down') {
      if (this.vy < 3.4) this.vy = Math.min(3.4, this.vy + 48 * dt);
      if (this.lift > (this.liftCap || 2.5)) this.vy = Math.min(this.vy, 0);
      this.fuel -= dt / (this.fuelSec || 2.6); this.hovering = true;
    }
    this.lift += this.vy * dt; if (this.lift > this.peak) this.peak = this.lift;
    if (this.lift > 0 || this.vy > 0) return;
    this.lift = 0; this.air = false; this.vy = 0; this.landPeak = this.peak; this.peak = 0;
    const how = this.plunging ? 'plunge' : 'land'; this.plunging = false;
    const a = this.action;
    if (this.state === 'action' && a && (a.clip.air || a.name === 'jump')) { this.anim.play('land', { fade: 0.02 }); this.action = this.anim.action; this.t = 0; this.hitDone.clear(); this.lungeDone = 0; }
    this.onLand?.(how);
  }

  // At the edge of the ground the fight is held to, a flying man does not stop dead: the part of his speed that goes
  // out is taken off and the rest carries him round the edge, the way a bird turns along a wall.
  edgeSkim(dt) {
    const W = this.world, v = this.vel, sp = Math.hypot(v.x, v.z); if (sp < 0.5) return false;
    // the way out: probe round him for the direction that leaves the ground
    let ox = 0, oz = 0; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); if (!W.walkable(this.pos.x + x * 0.35, this.pos.z + z * 0.35)) { ox += x; oz += z; } }
    const ol = Math.hypot(ox, oz); if (ol < 1e-3) return false; ox /= ol; oz /= ol;
    const out = v.x * ox + v.z * oz; if (out > 0) { v.x -= ox * out; v.z -= oz * out; }
    const tl = Math.hypot(v.x, v.z); if (tl > 0.3) { v.x *= sp * 0.92 / tl; v.z *= sp * 0.92 / tl; }   /* the speed kept, turned along the edge */
    const nx = this.pos.x + v.x * dt, nz = this.pos.z + v.z * dt; if (W.walkable(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
    return true;
  }
  // The lean of flight: laid forward with the speed, banked into the turn, the face to where he is going. Hanging
  // still he stands upright and bobs on the burn. In a blow the lean comes mostly out, so the cut reads.
  tilt(dt) {
    let tp = 0, tr = 0;
    if (this.boots && this.air && this.state !== 'down') {
      const hs = Math.hypot(this.vel.x, this.vel.z), fast = Math.max(0, Math.min(1, (hs - 1.6) / 5));
      const nm = this.action?.name, still = nm === 'jump' || nm === 'hover' || nm === 'fly' || nm === 'burst';
      if (hs > 0.8) {
        const h = Math.atan2(this.vel.x, this.vel.z); let dh = h - (this.head0 ?? h); dh = Math.atan2(Math.sin(dh), Math.cos(dh)); this.head0 = h;
        this.turnRate += (dh / Math.max(dt, 1e-3) - this.turnRate) * Math.min(1, dt * 6);
        if (still && fast > 0.25) { let d = h - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d)); this.facing += d * Math.min(1, dt * 7); }
      } else this.turnRate *= Math.exp(-dt * 6);
      tp = fast * (still ? (nm === 'burst' ? 1.25 : 1.0) : 0.3);
      tr = Math.max(-0.6, Math.min(0.6, -this.turnRate * 0.22 * fast));
      this.bob = this.hovering && hs < 2 ? Math.sin(this.real * 3.4) * 0.04 : this.bob * Math.exp(-dt * 6);
    } else { this.bob = 0; this.turnRate = 0; this.head0 = null; }
    const k = Math.min(1, dt * (this.air ? 5 : 12));
    this.tiltP += (tp - this.tiltP) * k; this.tiltR += (tr - this.tiltR) * k;
    if (Math.abs(this.tiltP) < 1e-3 && Math.abs(this.tiltR) < 1e-3) { this.tiltP = 0; this.tiltR = 0; }
  }

  // The Turn: his parry does not stop the blow, it goes round it. He ends behind the man who struck.
  turnBehind(foe) {
    const a = this.act('turn', { force: true }); if (!a) return;
    const rel = this.pos.clone().sub(foe.pos); const a0 = Math.atan2(rel.x, rel.z);
    // round the outside of his sword arm
    const fr = foe.forward(), sideSign = Math.sign(fr.z * rel.x - fr.x * rel.z) || 1;
    this.orbit = { foe, a0, da: sideSign * 2.5, r0: Math.max(0.9, rel.length()), r1: 1.25, t0: 0.02, t1: 0.3 };
  }

  footfall(x, z, h) {
    const depth = this.world.waterDepth(x, z); Fighter.heard?.(depth > 0.02 ? 'wade' : 'turf', x, z, h, this);
    if (depth > 0.02) { if (h > 0.03) this.fx.splash(new THREE.Vector3(x, this.world.height(x, z) + depth, z), 4, 0.45); this.world.water?.splash(x, z, 0.25); }
    else if (h > 0.06 && this.world.riverDist && this.world.riverDist(x, z) - 4.2 < 3) this.fx.dust(new THREE.Vector3(x, this.world.height(x, z) + 0.05, z), 2);
  }

  update(dt, ts = 1) {
    const sdt = dt * ts;
    this.t += sdt; this.clock += sdt; this.real += dt;
    // the frame of a blow: chalk over the whole of him, and a shudder that dies in real time
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 11);
    this.c.wear.uHit.value = this.flash > 0.25 ? 1 : 0;
    this.jolt *= Math.exp(-dt * 16);
    if (this.spin) { const d = Math.sign(this.spin) * Math.min(Math.abs(this.spin), sdt * 9); this.facing += d; this.spin -= d; }
    if (this.skid > 0) { this.skid -= sdt; if (Math.hypot(this.vel.x, this.vel.z) > 2 && Math.random() < sdt * 40) this.fx.dust(this.pos.clone().setY(this.pos.y + 0.05), 2); }
    this.anim.alt = this.guarding && this.composed() ? this.anim.moves.stances.guardHigh || null : this.sit ? this.anim.moves.stances[this.sitAs] || this.anim.moves.stances.sit || null : this.kneel ? this.anim.moves.stances[this.kneel] || this.anim.moves.stances.kneel || null : this.pose && this.anim.moves.stances[this.pose] ? this.anim.moves.stances[this.pose] : this.atEase ? this.anim.moves.stances.ease || null : null;

    this.lieW += ((this.state === 'down' && !this.air ? 1 : 0) - this.lieW) * Math.min(1, sdt * (this.state === 'down' ? 7 : 5));
    this.invuln = Math.max(0, this.invuln - sdt); this.steadyT = Math.max(0, this.steadyT - sdt);
    this.comboT -= sdt; if (this.comboT <= 0) this.combo = 0;
    this.struckT -= sdt; if (this.struckT <= 0) this.struck = 0;
    if (this.queued) { this.queuedT -= sdt; if (this.queuedT <= 0) this.queued = null; }
    this.poise = Math.min(this.maxPoise, this.poise + sdt * (this.composed() ? 9 : 3));
    if (this.gdMax && this.gd < this.gdMax && (this.gdT += sdt) > 2.2) { this.gd++; this.gdT = 0; }
    this.airborne(sdt);
    // between blows in the air he is still in the air: jumping, or with the boots, hanging there or flying
    if (this.air && (this.state === 'idle' || this.state === 'move')) { const n = this.airPose(); const a = this.anim.play(n, n === 'jump' ? { at: 0.16, fade: 0.05 } : { fade: 0.14 }); if (a) { this.state = 'action'; this.action = a; this.hitDone.clear(); this.lungeDone = 0; this.aimAt = null; this.actDir = this.forward(); } }
    else if (this.air && this.state === 'action' && (this.action?.name === 'jump' || this.action?.name === 'hover' || this.action?.name === 'fly')) {
      const n = this.airPose(); if (n !== this.action.name) { const a = this.anim.play(n, { fade: n === 'fly' ? 0.2 : 0.16 }); if (a) this.action = a; }
    }
    this.tilt(sdt);
    const W = this.world;
    // locomotion
    let spd = 0;
    if (this.state === 'idle' || this.state === 'move') {
      const m = this.move, len = Math.min(1, m.length());
      if (len > 0.08) {
        const depth = W.waterDepth(this.pos.x, this.pos.z), wade = 1 - Math.min(0.3, depth * 1.2);
        const target = new THREE.Vector3(m.x, 0, m.y).normalize().multiplyScalar(len * this.speedMax * wade);
        const k = Math.min(1, sdt * 16);
        this.vel.x += (target.x - this.vel.x) * k; this.vel.z += (target.z - this.vel.z) * k;
        if (!this.lockFace) this.faceTo(this.pos.clone().add(target), 16 * (this.def.move?.turn ?? 1), sdt);
        this.state = 'move';
      } else { this.vel.x *= Math.exp(-sdt * 14); this.vel.z *= Math.exp(-sdt * 14); if (this.state === 'move') this.state = 'idle'; }
      if (this.lockFace) this.faceTo(this.lockFace, 9 * (this.def.move?.turn ?? 1), sdt);
      spd = Math.hypot(this.vel.x, this.vel.z);
      this.anim.walk.set(this.vel.x, 0, this.vel.z);
    } else {
      const fr = this.air ? 0.4 : this.state === 'down' ? 5 : 7.5;
      this.vel.x *= Math.exp(-sdt * fr); this.vel.z *= Math.exp(-sdt * fr);
      if (this.air && this.player && this.state === 'action' && !this.action?.clip.dash && this.boots && this.hovering) {
        // the boots burning: real flight, with weight to it. He builds speed, carries it through a turn, and brakes when let go
        const m = this.move, ml = Math.min(1, m.length()), top = this.speedMax * 1.95, k = Math.min(1, sdt * 2.2);
        if (ml > 0.1) { this.vel.x += (m.x / (m.length() || 1) * top * ml - this.vel.x) * k; this.vel.z += (m.y / (m.length() || 1) * top * ml - this.vel.z) * k; }
        else { this.vel.x *= Math.exp(-sdt * 2.2); this.vel.z *= Math.exp(-sdt * 2.2); }
      } else if (this.air && this.player && this.state === 'action' && !this.action?.clip.dash) {
        // a little steering in the air
        const m = this.move, k = Math.min(1, sdt * 4);
        this.vel.x += (m.x * this.speedMax * 0.8 - this.vel.x) * k * Math.min(1, m.length()); this.vel.z += (m.y * this.speedMax * 0.8 - this.vel.z) * k * Math.min(1, m.length());
      }
      this.anim.walk.set(0, 0, 0);
    }
    // an action carries its body: a lunge over the strike, an orbit round a parried man, a haul on the line
    if (this.state === 'action' && this.action) {
      const a = this.action, c = a.clip, L = (c.lunge || 0) * (this.stepK ?? 1);
      if (this.aimAt && c.hit && a.t < c.hit[0] && this.aimAt.alive()) { this.faceTo(this.aimAt.pos, 22, sdt); this.actDir = this.forward(); }
      if (this.orbit) {
        const o = this.orbit, u = Math.max(0, Math.min(1, (a.t - o.t0) / (o.t1 - o.t0))), e = u * u * (3 - 2 * u);
        const ang = o.a0 + o.da * e, r = o.r0 + (o.r1 - o.r0) * e;
        this.pos.set(o.foe.pos.x + Math.sin(ang) * r, this.pos.y, o.foe.pos.z + Math.cos(ang) * r);
        this.facing = Math.atan2(o.foe.pos.x - this.pos.x, o.foe.pos.z - this.pos.z);
        if (u >= 1) this.orbit = null;
      } else if (L) {
        const [l0, l1] = c.lungeAt || [0, c.hit ? c.hit[1] : c.len * 0.5];
        const u = Math.max(0, Math.min(1, (a.t - l0) / Math.max(1e-4, l1 - l0))), e = u * u * (3 - 2 * u);
        let dl = (e - this.lungeDone) * L; this.lungeDone = e;
        // a strike closes to its target and no further
        if (this.aimAt && c.hit && !c.dash) { const gap = this.pos.distanceTo(this.aimAt.pos) - 0.95; dl = Math.max(0, Math.min(dl, gap)); }
        const nx = this.pos.x + this.actDir.x * dl, nz = this.pos.z + this.actDir.z * dl;
        if (W.walkable(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
      }
      if (!this.anim.action || this.anim.action !== a) { this.state = 'idle'; this.action = null; if (this.queued) { const q = this.queued; this.queued = null; this.onQueued?.(q); } }
      else if (this.queued && this.canCancel()) { const q = this.queued; this.queued = null; this.onQueued?.(q); }
      else if (this.player && !this.air && this.canCancel() && this.move.lengthSq() > 0.2 && !c.dash) { this.anim.stop(0.1); this.state = 'idle'; this.action = null; }
    } else if (this.state === 'stagger' && this.anim.action?.clip.lunge) {
      // a turned man goes on past his mark
      const a = this.anim.action, c = a.clip, [l0, l1] = c.lungeAt, u = Math.max(0, Math.min(1, (a.t - l0) / (l1 - l0))), e = u * (2 - u);
      const dl = (e - this.lungeDone) * c.lunge; this.lungeDone = e;
      const f = this.forward(), nx = this.pos.x + f.x * dl, nz = this.pos.z + f.z * dl; if (W.walkable(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
    }
    if (this.pull) {
      // hauled in on the line
      const p = this.pull; p.t += sdt; const u = Math.max(0, Math.min(1, p.t / p.d)), e = u * (2 - u);
      const to = p.by.pos.clone().addScaledVector(p.by.forward(), 1.2);
      this.pos.x = p.x0 + (to.x - p.x0) * e; this.pos.z = p.z0 + (to.z - p.z0) * e;
      this.faceTo(p.by.pos, 14, sdt);
      if (u >= 1) this.pull = null;
    }
    if ((this.state === 'hit' || this.state === 'stagger' || this.state === 'getup') && !this.anim.action) {
      if (this.boss && this.state !== 'hit') this.steadyT = Math.max(this.steadyT, 1.4);   // he does not come out of a stagger into another
      this.state = 'idle'; this.lungeDone = 0;
      if (this.queued) { const q = this.queued; this.queued = null; this.onQueued?.(q); }
    }
    if (this.state === 'down') this.settle(sdt);
    // integrate and keep to the walkable ground
    const nx = this.pos.x + this.vel.x * sdt, nz = this.pos.z + this.vel.z * sdt;
    if (this.coming && !(this.coming.in && W.walkable(this.pos.x, this.pos.z)) ? W.waterDepth(nx, nz) < 0.5 || W.waterDepth(this.pos.x + this.move.x * 0.5, this.pos.z + this.move.y * 0.5) < 0.42 : W.walkable(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
    else if (this.air && this.boots && W.walkable(this.pos.x, this.pos.z) && this.edgeSkim(sdt)) { /* flying into the edge: he turns along it and keeps his speed */ }
    else { this.vel.multiplyScalar(0.3); if (!this.coming && !W.walkable(this.pos.x, this.pos.z)) { /* pushed in by a hit: back out toward the ford */ const ar = W.arena; if (ar) { this.pos.x += (ar.x - this.pos.x) * 0.02; this.pos.z += (ar.z - this.pos.z) * 0.02; } else if (W.inside === 'keep') { this.pos.x *= 0.98; this.pos.z += (-90 - this.pos.z) * 0.02; } else this.pos.x *= 0.98; } }
    if (!this.perch && !this.holding) for (const [bx, bz, br] of W.blockers) {   /* one sat on a thing, or with his hands on it, is not pushed off it */
      const dx = this.pos.x - bx, dz = this.pos.z - bz, d = Math.hypot(dx, dz), r = br + 0.35;
      if (d < r && d > 1e-4) { this.pos.x = bx + dx / d * r; this.pos.z = bz + dz / d * r; }
    }
    if ((this.state === 'idle' || this.state === 'move') && !this.perch && !this.holding && this.treads() && (spd < 0.3 || !this.player)) {   /* come to a stand on somebody, he shifts off him; and the ones who are not Kael go round */
      const o = aside(this.world.lying, this.pos.x, this.pos.z, _side), k = sdt * (spd < 0.3 ? 0.9 : 1.6), x = this.pos.x + o.x * k, z = this.pos.z + o.z * k; if ((o.x || o.z) && W.walkable(x, z)) { this.pos.x = x; this.pos.z = z; }
    }
    this.place();
    this.anim.speed = spd;
    this.anim.effort = Math.min(1, (1 - this.hp / this.maxHp) * 0.8 + (this.state === 'action' ? 0.3 : 0));
    this.anim.update(sdt);
    if (this.anim.smear) { this.trail?.add(this.anim.smear); this.anim.smear = null; }
    this.weather(sdt, spd);
  }
  // persistent deterioration from the ground underfoot
  weather(dt, spd) {
    const W = this.world, w = this.c.wear, depth = W.waterDepth(this.pos.x, this.pos.z);
    if (depth > 0.01) {
      w.uWet.value = Math.min(1, w.uWet.value + dt * 3);
      const line = depth + 0.08 + (spd > 1 ? 0.12 : 0) + (this.state === 'down' ? 0.6 : 0);
      w.uWetLine.value = Math.max(w.uWetLine.value, line);
      // the river washes mud off below the line
      w.uMud.value = Math.max(0, w.uMud.value - dt * 0.15);
      if (spd > 3.4 && Math.random() < dt * 8) { this.fx.splash(this.pos.clone().setY(this.world.height(this.pos.x, this.pos.z) + depth), 6, 0.6); W.water?.splash(this.pos.x, this.pos.z, 0.5); }
    } else {
      // drying from the top, slowly
      w.uWetLine.value = Math.max(0, w.uWetLine.value - dt * 0.004);
      w.uWet.value = Math.max(0, w.uWet.value - dt * 0.003);
      const bank = W.riverDist(this.pos.x, this.pos.z) - 4.2;
      if (bank < 2.5 && spd > 0.5) { w.uMud.value = Math.min(0.85, w.uMud.value + dt * 0.08); w.uMudLine.value = Math.max(w.uMudLine.value, 0.12 + w.uMud.value * 0.25); }
    }
    if (this.state === 'down') { w.uDirt.value = Math.min(0.8, w.uDirt.value + dt * 0.3); w.uMud.value = Math.min(0.9, w.uMud.value + dt * 0.2); w.uMudLine.value = Math.max(w.uMudLine.value, 0.9); }
  }
}
