// A fighter: a built character, its animator, a body in the world, and the rules of being hit.
import * as THREE from 'three';
import { Animator } from '../anim/animator.js';

const UP = new THREE.Vector3(0, 1, 0);
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpC = new THREE.Vector3();

export function segDist(p, a, b) { // distance from point p to segment ab
  tmpC.subVectors(b, a); const t = Math.max(0, Math.min(1, tmpA.subVectors(p, a).dot(tmpC) / Math.max(1e-6, tmpC.lengthSq())));
  return tmpB.copy(a).addScaledVector(tmpC, t).distanceTo(p);
}
export function segSeg(a0, a1, b0, b1, steps = 6) { // approximate segment-segment distance
  let best = 1e9, bp = null; const p = new THREE.Vector3();
  for (let i = 0; i <= steps; i++) { p.lerpVectors(a0, a1, i / steps); const d = segDist(p, b0, b1); if (d < best) { best = d; bp = p.clone(); } }
  return [best, bp];
}

export class Fighter {
  constructor(char, opts) {
    this.c = char; this.def = char.def; this.name = opts.name || char.def.name;
    this.world = opts.world; this.fx = opts.fx;
    this.anim = new Animator(char, { scene: opts.scene });
    if (this.anim.cape) this.anim.cape.ground = (x, z) => this.world.height(x, z);
    this.anim.rig.ground = (x, z) => this.world.height(x, z);
    this.pos = new THREE.Vector3(...(opts.pos || [0, 0, 0]));
    this.facing = opts.facing ?? 0;
    this.vel = new THREE.Vector3();
    this.hp = this.maxHp = opts.hp ?? 100;
    this.poise = this.maxPoise = opts.poise ?? 40;
    this.fury = 0;
    this.state = 'idle'; this.t = 0;
    this.action = null; this.hitDone = new Set();
    this.invuln = 0; this.parryWin = 0; this.riposte = 0; this.guarding = false;
    this.move = new THREE.Vector2();
    this.speedMax = opts.speed ?? 4.6;
    this.team = opts.team;
    this.queued = null;
    this.stats = { hits: 0, taken: 0, parries: 0, maxCombo: 0 };
    this.combo = 0; this.comboT = 0;
    this.prevTip = new THREE.Vector3(); this.prevBase = new THREE.Vector3();
    this.lungeDone = 0;
    this.downs = 0;
    this.scene = opts.scene;
    opts.scene.add(char.root);
    this.place();
  }
  get blade() { return this.c.sockets.blade; }
  place() {
    this.pos.y = this.world.height(this.pos.x, this.pos.z);
    this.c.root.position.copy(this.pos);
    this.c.root.rotation.y = this.facing;
  }
  forward() { return new THREE.Vector3(Math.sin(this.facing), 0, Math.cos(this.facing)); }
  faceTo(p, rate = 1, dt = 1) {
    const want = Math.atan2(p.x - this.pos.x, p.z - this.pos.z);
    let d = want - this.facing; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.facing += d * Math.min(1, rate * dt);
  }
  busy() { return this.state === 'action' || this.state === 'hit' || this.state === 'stagger' || this.state === 'down' || this.state === 'getup' || this.state === 'cine'; }
  canCancel() { return this.state === 'action' && this.action && this.action.t >= (this.action.clip.cancel ?? 99); }

  // start a move if the state allows; returns the action or null
  act(name, opts = {}) {
    if (this.state === 'down' || this.state === 'getup' || this.state === 'cine') return null;
    if ((this.state === 'hit' || this.state === 'stagger') && name !== 'dodge') return null;
    if (this.state === 'action' && !this.canCancel()) { this.queued = name; return null; }
    const a = this.anim.play(name, opts);
    if (!a) return null;
    this.state = 'action'; this.action = a; this.hitDone.clear(); this.lungeDone = 0; this.queued = null;
    this.actDir = opts.dir ? opts.dir.clone() : this.forward();
    if (this.blade) { this.blade.tip.getWorldPosition(this.prevTip); this.blade.base.getWorldPosition(this.prevBase); }
    return a;
  }
  // hit window, if active now
  active() {
    const a = this.action; if (!a || this.state !== 'action') return false;
    const h = a.clip.hit; return h && a.t >= h[0] && a.t <= h[1];
  }
  inIframes() { const a = this.action; return this.invuln > 0 || (a && this.state === 'action' && a.clip.iframes && a.t >= a.clip.iframes[0] && a.t <= a.clip.iframes[1]); }
  inParry() { const a = this.action; return a && this.state === 'action' && a.clip.parry && a.t >= a.clip.parry[0] && a.t <= a.clip.parry[1]; }
  hurtCapsule() {
    const b = this.c.bones;
    return [b.pelvis.getWorldPosition(new THREE.Vector3()).setY(this.pos.y + 0.35), b.head.getWorldPosition(new THREE.Vector3()), 0.27 * this.def.height / 1.86];
  }
  // the striking part for the current move
  striker() {
    const a = this.action; const b = this.c.bones;
    const n = a.name;
    if (n === 'kick') { const f = b.footR.getWorldPosition(new THREE.Vector3()), t = b.toeR.getWorldPosition(new THREE.Vector3()); return { a: f, b: t.add(t.clone().sub(f).multiplyScalar(0.6)), r: 0.14, kind: 'kick' }; }
    if (n === 'ram' || n === 'breach') { const h = b.handL.getWorldPosition(new THREE.Vector3()), f = b.foreL.getWorldPosition(new THREE.Vector3()); return { a: h, b: h.clone().add(h.clone().sub(f).normalize().multiplyScalar(0.3)), r: 0.16, kind: 'ram' }; }
    const t = this.blade.tip.getWorldPosition(new THREE.Vector3()), s = this.blade.base.getWorldPosition(new THREE.Vector3());
    return { a: s, b: t, r: 0.05, kind: 'blade', pa: this.prevBase.clone(), pb: this.prevTip.clone() };
  }

  takeHit(h) {
    const from = h.from;
    const toward = from.pos.clone().sub(this.pos).setY(0).normalize();
    const frontal = toward.dot(this.forward()) > 0.3;
    // guard (Vant's school blocks; Kael never learned to)
    if (this.guarding && frontal && !h.guardBreak && this.state !== 'action') {
      this.poise -= h.poise * 0.7; this.hp -= h.dmg * 0.12;
      this.anim.hitReact(0, 0.35);
      if (this.poise <= 0) { this.stagger(toward); return 'break'; }
      return 'block';
    }
    this.hp -= h.dmg; this.poise -= h.poise; this.stats.taken += h.dmg;
    this.anim.hitReact(Math.sign(this.forward().cross(toward).y || 1), Math.min(1.2, 0.5 + h.dmg / 20));
    this.vel.addScaledVector(toward, -(h.push ?? 1.2));
    const w = this.c.wear;
    w.uScratch.value = Math.min(0.8, w.uScratch.value + 0.04); w.uDamage.value = Math.min(0.7, w.uDamage.value + 0.025 * h.dmg / 10);
    w.uDirt.value = Math.min(0.7, w.uDirt.value + 0.02);
    if (h.kind === 'blade' && h.point) this.bleed(h.point);
    if (this.hp <= 0) { this.hp = 0; this.knockDown(toward); return 'down'; }
    if (this.poise <= 0 || h.stagger) { this.stagger(toward); return 'stagger'; }
    if (this.state !== 'action' || h.dmg > 12) { this.state = 'hit'; this.anim.play('hit', { fade: 0.03 }); this.t = 0; this.action = null; }
    return 'hit';
  }
  bleed(pWorld) {
    const local = this.c.root.worldToLocal(pWorld.clone());
    const pts = this.c.wear.uBloodPts.value, i = (this.bleedI = ((this.bleedI ?? -1) + 1) % pts.length);
    pts[i].set(local.x, local.y, local.z, 0.05 + Math.random() * 0.04);
  }
  stagger(toward) { this.state = 'stagger'; this.t = 0; this.action = null; this.anim.play('stagger', { fade: 0.03 }); this.poise = this.maxPoise; this.vel.addScaledVector(toward, -2.2); }
  knockDown(toward) { this.state = 'down'; this.t = 0; this.action = null; this.anim.play('down', { fade: 0.04, hold: true }); this.vel.addScaledVector(toward, -3); this.downs++; }
  getUp() { this.state = 'getup'; this.t = 0; this.anim.play('getup', { fade: 0.02 }); }

  update(dt, ts = 1) {
    const sdt = dt * ts;
    this.t += sdt;
    this.invuln = Math.max(0, this.invuln - sdt);
    this.comboT -= sdt; if (this.comboT <= 0) this.combo = 0;
    this.poise = Math.min(this.maxPoise, this.poise + sdt * 6);
    const W = this.world;
    // locomotion
    let spd = 0;
    if (this.state === 'idle' || this.state === 'move') {
      const m = this.move, len = Math.min(1, m.length());
      if (len > 0.08) {
        const depth = W.waterDepth(this.pos.x, this.pos.z), wade = 1 - Math.min(0.45, depth * 1.6);
        const target = new THREE.Vector3(m.x, 0, m.y).normalize().multiplyScalar(len * this.speedMax * wade);
        this.vel.x += (target.x - this.vel.x) * Math.min(1, sdt * 10); this.vel.z += (target.z - this.vel.z) * Math.min(1, sdt * 10);
        if (!this.lockFace) this.faceTo(this.pos.clone().add(target), 10 * (this.def.move?.turn ?? 1), sdt);
        this.state = 'move';
      } else { this.vel.x *= Math.exp(-sdt * 12); this.vel.z *= Math.exp(-sdt * 12); if (this.state === 'move') this.state = 'idle'; }
      if (this.lockFace) this.faceTo(this.lockFace, 8, sdt);
      spd = Math.hypot(this.vel.x, this.vel.z);
    } else {
      this.vel.x *= Math.exp(-sdt * 6); this.vel.z *= Math.exp(-sdt * 6);
    }
    // root motion: a move carries its body forward over the strike
    if (this.state === 'action' && this.action) {
      const a = this.action, c = a.clip, L = c.lunge || 0;
      if (L) {
        const end = c.hit ? c.hit[1] : (c.iframes ? c.iframes[1] + 0.06 : c.len * 0.5);
        const u = Math.min(1, a.t / end), e = u * u * (3 - 2 * u), dl = (e - this.lungeDone) * L;
        this.lungeDone = e;
        this.pos.addScaledVector(this.actDir, dl);
      }
      if (!this.anim.action || this.anim.action !== a) { this.state = 'idle'; this.action = null; if (this.queued) { const q = this.queued; this.queued = null; this.onQueued?.(q); } }
      else if (this.queued && this.canCancel()) { const q = this.queued; this.queued = null; this.onQueued?.(q); }
    }
    if ((this.state === 'hit' || this.state === 'stagger' || this.state === 'getup') && !this.anim.action) { this.state = 'idle'; }
    // integrate and keep to the walkable ground
    const nx = this.pos.x + this.vel.x * sdt, nz = this.pos.z + this.vel.z * sdt;
    if (W.walkable(nx, nz)) { this.pos.x = nx; this.pos.z = nz; }
    else { this.vel.multiplyScalar(0.3); if (!W.walkable(this.pos.x, this.pos.z)) { /* pushed in by a hit: back out toward the ford */ this.pos.x *= 0.98; } }
    for (const [bx, bz, br] of W.blockers) {
      const dx = this.pos.x - bx, dz = this.pos.z - bz, d = Math.hypot(dx, dz), r = br + 0.35;
      if (d < r && d > 1e-4) { this.pos.x = bx + dx / d * r; this.pos.z = bz + dz / d * r; }
    }
    this.place();
    this.anim.speed = spd;
    this.anim.effort = Math.min(1, (1 - this.hp / this.maxHp) * 0.8 + (this.state === 'action' ? 0.3 : 0));
    this.anim.update(sdt);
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
      if (spd > 1 && Math.random() < dt * 8) { this.fx.splash(this.pos.clone().setY(this.world.height(this.pos.x, this.pos.z) + depth), 6, 0.6); W.water.splash(this.pos.x, this.pos.z, 0.5); }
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
