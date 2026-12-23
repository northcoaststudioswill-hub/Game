// How a blow is decided. The authored reach and arc say whether a strike can land; the drawn weapon
// says when and where. Then the forms answer each other: the Turn goes round a parried blow, the
// Measure's parry answers by itself, and a strike landed in the last instant of a wind-up stops it (the clash).
import * as THREE from 'three';
import { segSeg } from './fighter.js';

const CLASH = 0.17;

// One attacker against one defender, this frame. Returns null, or what happened:
// { res: 'hit'|'block'|'break'|'stagger'|'thrown'|'down'|'parry'|'clash'|'evade', point, dir, dmg, kind, clip, A, D }
export function resolve(A, D, env = {}) {
  const a = A.action; if (!a || A.state !== 'action') return null;
  const clip = a.clip, h = clip.hit; if (!h || a.t < h[0] || a.t > h[1] + 0.035) return null;
  if (D === A || D.hp <= 0 || D.state === 'down' || D.state === 'cine' || A.hitDone.has(D)) return null;
  const reach = (clip.reach ?? 1.8) + (A.reach || 0), half = clip.arc ?? 60;
  const [c0, c1, cr] = D.hurtCapsule();
  const to = D.pos.clone().sub(A.pos).setY(0), dist = to.length(); to.normalize();
  const ang = Math.acos(THREE.MathUtils.clamp(to.dot(A.forward()), -1, 1)) * 180 / Math.PI;
  if (dist - cr > reach || ang > half) return null;
  // wait for the weapon itself, unless the window is closing
  const s = A.striker();
  const [gap, on] = segSeg(s.a, s.b, c0, c1);
  const touching = gap < cr + s.r + 0.14, late = a.t >= h[0] + (h[1] - h[0]) * 0.55;
  if (!touching && !late) return null;
  A.hitDone.add(D);
  const point = touching ? on.clone() : c0.clone().lerp(c1, s.kind === 'kick' ? 0.3 : 0.62).addScaledVector(to, -cr * 0.9);
  point.y = THREE.MathUtils.clamp(point.y, c0.y, c1.y + 0.1);
  const dir = (s.vel && s.vel.lengthSq() > 1e-5 ? s.vel.clone().normalize().multiplyScalar(0.6).add(to) : to.clone()).setY(0.35).normalize();
  const out = { A, D, clip, kind: s.kind, point, dir, dmg: 0 };
  if (D.inIframes()) return { ...out, res: 'evade' };
  // a man in the air is over anything that is not aimed high (the jump clears a sweep and the long cut)
  if (D.lift > 0.4 && !clip.high && !A.air) return { ...out, res: 'evade' };
  const frontal = to.dot(D.forward()) < -0.2;
  // the parry: only steel can be parried, and only from the front
  if (D.inParry() && (s.kind === 'blade' || s.kind === 'fist') && frontal) {
    D.stats.parries++;
    if (D.style === 'turn') {
      // he does not stop the pressure; he turns it, and is behind the man before the blow has finished
      A.stagger(to, 0, 'turned'); A.facing = Math.atan2(to.x, to.z);
      D.turnBehind(A); D.riposte = 1.6; D.invuln = Math.max(D.invuln, 0.4);
    } else {
      // the Measure's parry answers by itself
      A.state = 'hit'; A.t = 0; A.action = null; A.anim.play('hit', { fade: 0.03 }); A.vel.addScaledVector(to, -1.5);
      D.act('answer', { force: true, target: A });
    }
    return { ...out, res: 'parry' };
  }
  // the planted halberd (the Assayer's stance): a cut from the front is turned on the shaft and answered. A kick is not steel
  if (D.stance && s.kind === 'blade' && frontal && D.composed() && !clip.guardBreak) {
    A.state = 'hit'; A.t = 0; A.action = null; A.anim.play('hit', { fade: 0.03 }); A.vel.addScaledVector(to, -1.5);
    D.act('answer', { force: true, target: A });
    return { ...out, res: 'parry', turned: true };
  }
  let dmg = clip.dmg * (A.riposte > 0 ? A.riposte : 1) * (env.scale?.(A, D) ?? 1);
  const behind = to.dot(D.forward()) > 0.4;
  if (behind) dmg *= 1.25;
  A.riposte = 0;
  const hit = { from: A, dmg, poise: clip.poise ?? 10, push: clip.push, kind: s.kind, point, big: clip.big, launch: clip.launch || !!env.launch?.(A), dir, high: clip.high, level: clip.level, rising: clip.rising, react: clip.react };
  // the guard: the Measure turns a light cut on the forte
  // (Kael's guard takes an ordinary blow; a heavy one goes through it)
  if (D.guarding && frontal && !clip.guardBreak && !(D.gdMax && clip.big) && D.composed()) {
    const res = D.block(hit);
    return { ...out, res, dmg: dmg * 0.1 };
  }
  // the clash
  if (A.player && !D.steady() && D.winding() > 0 && D.winding() <= CLASH) {   // a man who has set himself is not stopped this way
    D.hp = Math.max(1, D.hp - dmg); D.stats.taken += dmg;
    D.stagger(to.clone().negate(), 2.2);
    return { ...out, res: 'clash', dmg };
  }
  const res = D.takeHit(hit);
  A.stats.hits++; A.combo++; A.comboT = 1.3; A.stats.maxCombo = Math.max(A.stats.maxCombo, A.combo);
  return { ...out, res, dmg, behind };
}

// What a blow looks and feels like. env: { fx, world, cam, time: { hitstop, slow }, pop(text, point, cls) }
export function feedback(r, env) {
  const { fx, world, cam, time } = env, { point, dir, res, kind, clip, dmg, D } = r;
  const d = dir.toArray(), big = !!clip.big;
  if (res === 'evade') return;
  const bare = kind === 'fist';
  if (res === 'parry') {
    if (bare) fx.dust(point, 5, [0.85, 0.8, 0.72]); else fx.sparks(point, [0, 1, 0], 36); cam?.shake(0.4); time.hitstop = 0.13; time.slow = 0.4;
    env.pop?.(D.style === 'turn' ? 'TURN' : 'PARRIED', point, 'gold');
    return;
  }
  if (res === 'block' || res === 'break') {
    if (bare) fx.dust(point, res === 'break' ? 10 : 5, [0.85, 0.8, 0.72]); else fx.sparks(point, d, res === 'break' ? 30 : 16); time.hitstop = Math.max(time.hitstop, res === 'break' ? 0.11 : 0.045); cam?.shake(res === 'break' ? 0.4 : 0.14);
    env.pop?.(res === 'break' ? 'GUARD BROKEN' : bare ? 'BLOCKED' : 'TURNED', point, res === 'break' ? 'gold' : 'dim');
    return;
  }
  if (kind === 'blade') { fx.sparks(point, d, big ? 22 : 12); fx.blood(point, d, big ? 14 : 8); }
  else if (bare) { fx.dust(point, big ? 9 : 5, [0.86, 0.82, 0.76]); fx.sweat?.(point, d, big ? 12 : 5); if (big && !clip.body) fx.blood(point, d, 3); }
  else { fx.dust(point, 6, [0.8, 0.78, 0.72]); fx.sparks(point, d, 8); if (kind === 'ram') fx.steam(point, d, D.fisted ? 4 : 16); }
  const depth = world.waterDepth(D.pos.x, D.pos.z), fell = res === 'down' || res === 'thrown';
  if (depth > 0.02) { fx.splash(D.pos.clone().setY(world.height(D.pos.x, D.pos.z) + depth), fell ? 60 : 22, fell ? 1.4 : 1); world.water?.splash(D.pos.x, D.pos.z, 1); }
  else if (fell) fx.dust(D.pos.clone().setY(world.height(D.pos.x, D.pos.z) + 0.1), 14);
  const heavy = big || fell || res === 'clash' || res === 'stagger';
  time.hitstop = Math.max(time.hitstop, heavy ? 0.13 + Math.min(0.06, dmg / 500) : 0.075);
  cam?.shake(heavy ? 0.55 : 0.3); if (heavy) cam?.kick?.(fell ? 1 : 0.6);
  if (res === 'clash') { env.pop?.('CLASH', point, 'gold'); time.slow = Math.max(time.slow, 0.25); }
  if (dmg >= 1) env.pop?.(String(Math.round(dmg)), point.clone().add(new THREE.Vector3(0, 0.25, 0)), heavy ? 'big' : r.behind ? 'gold' : '');
}

// The hook line: thrown from the off hand, it takes the nearest man in front and hauls him into reach.
export class HookLine {
  constructor(scene) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(14 * 3), 3));
    this.line = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#2a2018' })); this.line.frustumCulled = false; this.line.visible = false;
    this.claw = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.011, 6, 10, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: '#8a6a3a', metalness: 0.9, roughness: 0.4 }));
    this.claw.visible = false;
    scene.add(this.line, this.claw);
    this.tip = new THREE.Vector3();
  }
  // call every frame; `foes` are who it may catch. Returns the man caught on this frame, if any.
  update(A, foes, world) {
    const a = A.action, hk = a && A.state === 'action' ? a.clip.hook : null;
    if (!hk || a.t < hk.cast) { this.line.visible = this.claw.visible = false; return null; }
    const hand = A.c.bones.handL.getWorldPosition(new THREE.Vector3());
    let caught = null;
    if (!A.hook) {
      // choose the mark as the line leaves the hand
      let best = null, bd = 7.5;
      for (const f of foes) { if (!f.alive() || f.state === 'down') continue; const to = f.pos.clone().sub(A.pos).setY(0), d = to.length(); if (d < bd && to.normalize().dot(A.forward()) > 0.6) { bd = d; best = f; } }
      A.hook = { foe: best, end: best ? null : A.pos.clone().addScaledVector(A.forward(), 5.5).setY(A.pos.y + 0.9), held: false, missed: !best };
    }
    const H = A.hook, target = H.foe ? H.foe.chest() : H.end;
    const u = Math.min(1, (a.t - hk.cast) / (hk.land - hk.cast));
    if (H.foe && !H.held && !H.missed && u >= 1) {
      if (H.foe.inIframes() || !H.foe.alive()) H.missed = true;
      else { H.held = true; caught = H.foe; }
    }
    let end = hand.clone().lerp(target, u);
    if (H.missed && u >= 1) { const back = Math.min(1, (a.t - hk.land) / 0.2); end = target.clone().lerp(hand, back); end.y = Math.max(world.height(end.x, end.z) + 0.05, end.y - Math.sin(back * Math.PI) * 0.8); if (back >= 1) { this.line.visible = this.claw.visible = false; return null; } }
    if (H.held && a.t > hk.haul[1] + 0.06) { this.line.visible = this.claw.visible = false; return null; }
    const taut = H.held ? 1 : u * 0.6, P = this.line.geometry.attributes.position;
    for (let i = 0; i < 14; i++) { const k = i / 13; const p = hand.clone().lerp(end, k); p.y -= Math.sin(k * Math.PI) * (1 - taut) * 0.5 * hand.distanceTo(end) * 0.25; P.setXYZ(i, p.x, p.y, p.z); }
    P.needsUpdate = true; this.line.visible = this.claw.visible = true;
    this.claw.position.copy(end); this.claw.lookAt(hand); this.tip.copy(end);
    return caught;
  }
}
// what being caught does: dragged off his guard and into reach
export function hooked(A, D) {
  const to = A.pos.clone().sub(D.pos).setY(0).normalize();
  const clip0 = A.action.clip.hook;
  // canon: a man too heavy to move stays put, and the line takes Kael to him, inside his guard
  if (D.boss) {
    D.facing = Math.atan2(to.x, to.z); D.poise = Math.min(D.poise, D.maxPoise * 0.5); D.guarding = false; if (D.stance) { D.stance = false; D.openT = 2.2; }
    A.pull = { by: D, x0: A.pos.x, z0: A.pos.z, t: -(clip0.haul[0] - clip0.land), d: clip0.haul[1] - clip0.haul[0] };
    return 'in';
  }
  D.facing = Math.atan2(to.x, to.z);
  D.stagger(to, 0, 'turned'); D.lungeDone = 1;   // the line moves him, not his own feet
  D.poise = D.maxPoise * 0.4;
  const clip = A.action.clip.hook;
  D.pull = { by: A, x0: D.pos.x, z0: D.pos.z, t: -(clip.haul[0] - clip.land), d: clip.haul[1] - clip.haul[0] };
}
