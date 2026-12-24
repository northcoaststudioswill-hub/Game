// Him, on the Hod (hod.js): holding on to its flank, standing on its back, carried by it, thrown off it.
//
//   grip      1 .. 0. It goes while he hangs there, faster while it shakes and faster again in a leap; it stops going where a hard
//             bed stands out for his feet (Hill.rest), and comes back on its back or on the ground. Gone, he falls.
//   cling     controller.js state 'cling': the controller hands each of its frames to `step` here. He is kept in the hill's own
//             space (an angle round it and a height), so however it moves he moves with it. Four holds, moved one at a time.
//   flat      on its back, Interact held: down on hands and knees, hanging on. Not doing that when it shakes throws him.
//   carry     standing on it: whatever it did this frame is done to him before he takes his own step.

import * as THREE from 'three';
import { clamp, clamp01, damp, smoothstep, angleDiff } from '../../core/math.js';

import { BODY, FLAGS } from './plan.js';

const V = THREE.Vector3, OFF = 0.27, FULL = 13, SHAKEN = 2.7, UPV = 1.02, SIDEV = 1.1, LOW = BODY.y0 - 0.55;
const LIMBS = [[0.2, 1.58], [-0.2, 1.72], [0.15, 0.2], [-0.15, 0.02]];     // left hand, right hand, left foot, right foot: aside (his left +), and up from his soles
const _a = new V(), _n = new V(), _w = new V(), _b = new V(), _o = new V();

export class Rider {
  constructor(hod) {
    this.H = hod; this.grip = 1; this.aboard = false; this.near = false; this.on = false; this.flat = false; this.cool = 0; this.loose = 0; this.l = new V(); this.ride = null; this.vel = new V(); this.was = new V(); this.tired = false; this.a = 0; this.y = 0; this.lift = new V();
    this.holds = LIMBS.map(([s, u]) => ({ s, u, a: 0, y: 0, fa: 0, fy: 0, t: 1, ta: 0, ty: 0 })); this.local = LIMBS.map(() => new V()); this.leap = null; this.air = 0; this.best = 0;
  }
  // ---------------------------------------------------------------- carried
  /** Before it moves: where he is on it. */
  take(c) {
    const H = this.H, p = c.pos; this.ride = null; if (this.on || c.state === 'held' || c.state === 'wave') return;
    const s = H.slabS, b = H.back, high = c.state === 'air' ? 3.2 : 0.6;
    if (s.sd(p.x, p.z) < 0.25 && Math.abs(p.y - s.top(p.x, p.z) - (high - 0.6) / 2) < high) this.ride = H.slabM; else if (b.sd(p.x, p.z) < 0.3 && p.y - b.top(p.x, p.z) > -0.8 && p.y - b.top(p.x, p.z) < high) this.ride = H.m;
    if (c.state === 'climb' && !this.ride && this.aboard) this.ride = H.m;
    if (this.ride) this.l.copy(p).applyMatrix4(_mi.copy(this.ride).invert());
    this.pts = this.ride && c.state === 'climb' ? [c.climb.from, c.climb.hang, c.climb.mid, c.climb.to, ...c.climb.handsWorld].map((q) => [q, q.clone().applyMatrix4(_mi)]) : null;
  }
  /** After: there again. */
  carry(c, dt) {
    const H = this.H, p = c.pos; this.cool = Math.max(0, this.cool - dt); const was = this.aboard; this.aboard = !!this.ride && (c.state !== 'air' || was); if (this.on) this.aboard = this.flat;
    if (this.ride) {
      _a.copy(this.l).applyMatrix4(this.ride); const dx = _a.x - p.x, dy = _a.y - p.y, dz = _a.z - p.z; p.copy(_a); c.yaw += H.dyaw; if (c.footOk) { c.footX += dx; c.footY += dy; c.footZ += dz; }
      if (dt > 0) this.vel.set(dx / dt, dy / dt, dz / dt);
      if (this.pts) { for (const [q, l] of this.pts) q.copy(l).applyMatrix4(this.ride); c.climb.top += dy; }
      if (H.game.cam && H.dyaw) H.game.cam.yaw += H.dyaw;
      this._sway(c, dt);
    } else this.loose = 0;
  }
  /** On its back while it shakes, and not holding on: he staggers out toward the edge, and then he is off. */
  _sway(c, dt) {
    const H = this.H; if (c.state === 'air' || c.state === 'climb') return; if (H.shake < 0.35) { this.loose = Math.max(0, this.loose - dt); return; }
    this.loose += dt; const l = this.l, r = Math.hypot(l.x, l.z) || 1, k = 1.5 + 2.6 * this.loose; _n.set(l.x / r, 0, l.z / r).transformDirection(H.m); c.pos.x += _n.x * k * dt; c.pos.z += _n.z * k * dt; c.hardLand = Math.max(c.hardLand, 0.12); c.charging = false;
    if (this.loose > 0.75) { this.loose = 0; this.throwOff(c, 6.5, 6.8); }
  }
  throwOff(c, out, up) {
    const l = this.on ? this._own(_b) : this.l, r = Math.hypot(l.x, l.z) || 1; _n.set(l.x / r, 0, l.z / r).transformDirection(this.H.m); this._end(); c.hold(); c.release(_n.x * out, up, _n.z * out); c.hurt(false); this.cool = 0.9; this.aboard = false; this.ride = null;
    const g = this.H.game; g.cam.shake = Math.max(g.cam.shake, 0.12); g.input.rumble(0.8, 0.6, 260); g.sound.whoosh && g.sound.whoosh(c.pos, 1.2);
  }

  // ---------------------------------------------------------------- taking hold
  /** Asked by the controller wherever it would look for a ledge. */
  grab(c) {
    const H = this.H; if (!H.on || this.on || this.cool > 0 || this.grip < 0.08 || H.mode === 'lay' && H.slide) return false; const f = H.back.f, l = f.local(c.pos.x, c.pos.y + 1.3, c.pos.z, _a); if (l.y > BODY.y1 + 0.35 || l.y < BODY.y0 - 0.85) return false;
    const a = Math.atan2(l.x, l.z), y = clamp(l.y - 1.3, LOW, BODY.y1 - 1.5), r = H.hill.r(a, clamp(l.y, BODY.y0 + 0.05, BODY.y1 - 0.02)), d = Math.hypot(l.x, l.z) - r; if (d > 1.15 || d < -1.6) return false;
    H.hill.normal(a, _n).transformDirection(H.m); if (_n.x * Math.sin(c.yaw) + _n.z * Math.cos(c.yaw) > -0.3) return false;
    this._begin(c); this.a = a; this.y = y; this.leap = null; for (const q of this.holds) { this._spot(q, 0, 0); q.a = q.ta; q.y = q.ty; q.t = 1; }
    this._stand(_w); this.lift.copy(c.pos).sub(_w); c.vel.set(0, 0, 0); c.setState('cling'); c.events.push({ type: 'climb' }); const g = H.game; g.input.rumble(0.3, 0.4, 90); 
    if (!H.flags.hodHeld) { g.player.setFlag('hodHeld'); g.hud.toast('Holding on', '<i>It is warm. You can feel each foot come down, through the whole of it.</i><br><small>Your grip goes while you hang there, and quicker while it shakes. Stand where a bed juts out and it stops going.</small>', 8); }
    return true;
  }
  /** Down on its back, holding on. */
  _lie(c) { this._begin(c); this.flat = true; this.fl = this.l.clone(); this.fy = c.yaw - this.H.yaw; this.lift.set(0, 0, 0); c.vel.set(0, 0, 0); c.setState('cling'); c.crouching = false; }
  _begin(c) { this.on = true; this.flat = false; this.loose = 0; this.ride = null; c.posing = false; c.jumpT = -1; c.anticip = 0; c.armed = false; c.braking = 0; c.jumpBuffer = 0; }
  _end() { this.on = false; this.flat = false; this.leap = null; }
  /** Out of it, whatever he was doing (it is gone, or he is put somewhere else). */
  off(c) { if (this.on) { this._end(); if (c.state === 'cling') { c.vel.set(0, 0, 0); c.setState('air'); } } this.aboard = false; this.ride = null; }
  letGo(c, out = 2, up = 0) { this.H.hill.normal(this.a, _n).transformDirection(this.H.m); this._end(); c.vel.set(_n.x * out, up, _n.z * out); c.airTime = 0; c.coyote = 0; c.jumpCut = true; c.setState('air'); this.cool = 0.45; }

  _own(out) { return this.flat ? out.copy(this.fl) : this.H.hill.at(this.a, clamp(this.y + 0.95, BODY.y0 + 0.05, BODY.y1 - 0.02), out); }
  /** His soles, in the world. */
  _stand(out, dt = 0) { // (clear of whatever stands out furthest, from his shins to his chest and a shoulder's width either side)
    const h = this.H, H = h.hill, w = 0.24 / H.per(this.a); let r = 0; for (const u of [0.35, 0.8, 1.2, 1.45]) for (const k of [-w, 0, w]) r = Math.max(r, H.r(this.a + k, clamp(this.y + u, BODY.y0 + 0.05, BODY.y1 - 0.02))); this.rr = dt ? damp(this.rr, r, 9, dt) : r; r = this.rr + OFF; out.set(Math.sin(this.a) * r, 0, Math.cos(this.a) * r); out.y = this.y; return out.applyMatrix4(h.m); }
  /** Where a hand or a foot of his would be put now (dx, dy: the way he is going). */
  _spot(q, dx, dy) { const k = 1 / this.H.hill.per(this.a); q.ta = this.a + (-q.s + dx * 0.26) * k; q.ty = clamp(this.y + q.u + dy * 0.3, BODY.y0 + 0.04, BODY.y1 + 0.02); }

  /** A frame of it, in place of the controller's own. */
  step(c, dt, input, mag) {
    const H = this.H, g = H.game, hill = H.hill, S = H.shake; if (!this.on) { c.setState('air'); return; }
    if (this.flat) return this._flat(c, dt, input);
    if (input.dodgePressed) { this.letGo(c, 2.4, 0); return; }
    // which way: up and down it, and round it (as seen: if the view is from the other side, the other way)
    const per = hill.per(this.a), cam = c.camYaw, turn = Math.cos(angleDiff(c.yaw, cam)) < -0.2 ? -1 : 1; let dx = input.moveX * turn, dy = input.moveY; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }
    if (input.jumpPressed) {
      if (dy > 0.3 || Math.abs(dx) > 0.35) { if (!this.leap && this.grip > 0.1) { this.leap = { t: 0, dx, dy: Math.max(0, dy) }; this.grip -= 0.1; g.sound.whoosh && g.sound.whoosh(c.pos, 0.6, true); g.input.rumble(0.2, 0.3, 80); } }
      else { c.events.push({ type: 'jump' }); this.letGo(c, 4.6, 5.2); return; }
    }
    const L = this.leap; let vx = dx * SIDEV, vy = dy * UPV; const hard = 1 - 0.85 * smoothstep(0.25, 0.6, S); vx *= hard; vy *= hard;
    if (L) { L.t += dt; const k = L.t < 0.3 ? 1 : 0; vx = L.dx * 4.4 * k; vy = L.dy * 4.4 * k; if (L.t > 0.42) this.leap = null; }
    this.a = angleDiff(0, this.a + vx * dt / per); this.y = Math.max(LOW, this.y + vy * dt); const going = Math.hypot(vx, vy) > 0.15;
    // his grip
    const R = hill.rest, sole = this.y, ledge = R && Math.abs(sole - R.b) < 0.34 && !L && S < 0.3; this.ledge = ledge && !going; if (this.ledge) this.y = damp(this.y, R.b, 5, dt);
    const use = (this.ledge ? -1.6 : going ? 1.25 : 1) * (S > 0.3 ? SHAKEN : 1) / FULL; this.grip = clamp01(this.grip - use * dt); if (this.grip <= 0) { this.grip = 0; g.input.rumble(0.5, 0.3, 160); this.letGo(c, 1.4, 0); this.cool = 1.2; return; }
    // up over the edge
    if (this.y + 1.62 > BODY.y1 && dy > 0.2 || this.y + 1.3 > BODY.y1) { this.y = Math.min(this.y, BODY.y1 - 1.3); if (dy > 0.2 || L) { this._over(c); return; } }
    this._stand(_w, dt); this.lift.multiplyScalar(Math.exp(-dt * 13)); c.pos.copy(_w).add(this.lift); c.vel.set(0, 0, 0); hill.normal(this.a, _n).transformDirection(H.m); const want = Math.atan2(-_n.x, -_n.z); c.yaw += clamp(angleDiff(c.yaw, want), -9 * dt, 9 * dt);
    // the ground come up under him while it kneels, or he has climbed down to it
    const gy = c.world.terrain(c.pos.x, c.pos.z); if (c.pos.y < gy + 0.02) { if (dy < -0.2) { c.pos.y = gy; this._end(); c.setState('ground'); this.cool = 0.4; return; } c.pos.y = gy + 0.02; }
    // the holds: each kept until he has gone too far from it, then the one furthest behind is moved
    let worst = null, wd = 0.17; const swing = this.holds.filter((q) => q.t < 1).length; for (const q of this.holds) { if (q.t < 1) continue; const e = Math.hypot((angleDiff(q.a, this.a) - q.s / per) * per, this.y + q.u - q.y); if (e > wd) { wd = e; worst = q; } }
    if (worst && (swing < 1 || (wd > 0.42 && swing < 2))) { worst.t = 0; worst.fa = worst.a; worst.fy = worst.y; if (worst.u > 1 && Math.random() < 0.5) this._grit(worst); }
    this.holds.forEach((q, i) => { if (q.t < 1) { this._spot(q, going ? Math.sign(vx) * Math.min(1, Math.abs(vx)) : 0, going ? Math.sign(vy) * Math.min(1, Math.abs(vy)) : 0); q.t = Math.min(1, q.t + dt / (L ? 0.12 : 0.2)); const e = smoothstep(0, 1, q.t); q.a = q.fa + angleDiff(q.fa, q.ta) * e; q.y = q.fy + (q.ty - q.fy) * e; } hill.at(q.a, q.y, _a, i < 2 ? 0.02 : 0.07 + 0.1 * Math.sin(Math.PI * q.t)).applyMatrix4(H.m); this._char(c, _a, this.local[i]); });
    c.stateT = 0;
  }
  _char(c, w, out) { const x = w.x - c.pos.x, z = w.z - c.pos.z, k = Math.cos(c.yaw), s = Math.sin(c.yaw); return out.set(x * k - z * s, w.y - c.pos.y, x * s + z * k); }
  _grit(q) { const H = this.H; H.hill.at(q.a, q.y, _o).applyMatrix4(H.m); if (H.game.sound.clack && Math.random() < 0.4) H.game.sound.clack(_o, 1); }
  /** Over the edge on to its back: the climb he knows from any ledge, carried along with it. */
  _over(c) {
    const H = this.H, a = this.a, r = H.hill.edge(a); H.hill.normal(a, _n).transformDirection(H.m); const l = Math.hypot(_n.x, _n.z) || 1; _a.set(Math.sin(a) * r, BODY.y1, Math.cos(a) * r).applyMatrix4(H.m); const nx = _n.x / l, nz = _n.z / l; this._end(); const x = _a.x - nx * 0.9, z = _a.z - nz * 0.9, top = H.back.top(x, z);
    c.climbTo({ top: Math.max(top, _a.y), x: _a.x, z: _a.z, nx, nz }, 0.95); this.aboard = true; const F = H.flags; if (!F[FLAGS.up]) { H.game.player.setFlag(FLAGS.up); this.tell = 1.4; }
  }
  _flat(c, dt, input) {
    const H = this.H; if (!input.interactHeld || input.dodgePressed || input.jumpPressed) { c.pos.copy(_a.copy(this.fl).applyMatrix4(H.m)); this._end(); c.setState('ground'); c.footOk = false; this.aboard = true; return; }
    c.pos.copy(_a.copy(this.fl).applyMatrix4(H.m)); c.yaw = this.fy + H.yaw; c.vel.set(0, 0, 0); c.stateT = 0;
    const S = H.shake; this.grip = clamp01(this.grip + (S > 0.3 ? -1.7 / FULL : 0.12) * dt); if (this.grip <= 0) { this.throwOff(c, 5, 5); return; }
    const s = Math.sin(c.yaw), k = Math.cos(c.yaw); LIMBS.forEach(([side], i) => { const f = i < 2 ? 0.62 : i === 2 ? -0.12 : -0.42, x = c.pos.x + side * 1.35 * k + f * s, z = c.pos.z - side * 1.35 * s + f * k; this._char(c, _a.set(x, H.back.top(x, z) + (i < 2 ? 0.05 : 0.09), z), this.local[i]); });
  }

  // ---------------------------------------------------------------- after his step
  update(dt, c) {
    const H = this.H, g = H.game, d = H.d; this.near = this.aboard || this.on || d < 24; if (this.on && c.state !== 'cling') this._end();
    if (!this.on && (this.aboard || c.state === 'ground')) this.grip = Math.min(1, this.grip + dt * (H.shake > 0.3 ? 0 : 0.42));
    // Interact, on its back: hold on (at any time; it is told when to)
    const still = this.aboard && !this.on && c.state === 'ground' && c.grounded; H.prompt = still && H.out < 3 && H.warned ? 'Hold on' : ''; if (still && g.input.interactHeld && this.ride === H.m && !H.done && H.mode !== 'bring' && H.mode !== 'freed') { this.l.copy(c.pos).applyMatrix4(_mi.copy(H.m).invert()); this._lie(c); }
    // the view: further off, the higher up it he is; and it all in the picture when he stands near it on the ground
    if (g.cam) g.cam.wideTo = H.done ? (this.aboard ? 0.35 : 0) : this.on && !this.flat ? 0.85 : this.aboard ? 0.7 : d < 34 ? 0.4 * (1 - smoothstep(20, 34, d)) : 0;
    // while it lays the bed, and he is not looking about for himself, the view goes to that
    if (g.cam && (H.mode === 'lay' || H.mode === 'rest' && H.mt < 6) && d < 60 && g.cam.idleLook > 1.2 && !g.cine) { _a.setFromMatrixPosition(H.slabM); const k = 1 - Math.exp(-1.5 * dt); g.cam.yaw += angleDiff(g.cam.yaw, Math.atan2(_a.x - c.pos.x, _a.z - c.pos.z)) * k; g.cam.pitch += ((this.aboard ? 0.3 : 0.05) - g.cam.pitch) * k; }
    // the light in his arms goes with his grip, and beats when there is little left
    if (this.on && g.character) { this._bt = (this._bt || 0) - dt; if (this._bt <= 0) { const low = this.grip < 0.3; this._bt = low ? 0.28 : 0.7; g.character.surge(3, 0.35 + 1.1 * this.grip, 2); g.character.surge(2, 0.35 + 1.1 * this.grip, 2); if (low) { g.character.flash = Math.max(g.character.flash, 0.3); g.input.rumble(0.05, 0.45, 60); } } }
    if (this.tell > 0 && this.aboard && c.state === 'ground' && (this.tell -= dt) <= 0) { const k = { keyboard: 'E', gamepad: 'Y', touch: 'the hand button' }[g.input.lastDevice] || 'E'; g.hud.toast('On its back', `<i>It goes on walking, or it would. Three pins of fired clay go down past the bed and into it. They were not grown there.</i><br><small>When it stiffens under you, hold ${k}: it is about to shake.</small>`, 9); }
  }
  get show() { return this.on || (this.grip < 0.995 && this.near); }
}
const _mi = new THREE.Matrix4();
