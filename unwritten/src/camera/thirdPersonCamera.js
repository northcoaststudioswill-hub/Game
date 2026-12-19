// Free third-person orbit camera: smooth tracking, zoom, collision avoidance.

import * as THREE from 'three';
import { damp, clamp, dampAngle, angleDiff, smoothstep } from '../core/math.js';

export class ThirdPersonCamera {
  constructor(camera, world) {
    this.camera = camera; this.world = world;
    this.yaw = 0; this.pitch = 0.22;             // pitch > 0 looks down at the character
    this.distance = 4.6; this.current = 4.6;
    this.minDistance = 1.1; this.maxDistance = 10;
    this.target = new THREE.Vector3();
    this.baseFov = 52; this.autoAlign = 0.35;
    this.idleLook = 0;
    this.shake = 0;
    this.kickV = new THREE.Vector3(); this.kickP = new THREE.Vector3(); this.fovPunch = 0;
    this.shoulder = 0;                           // 0 centred .. 1 over the right shoulder (aiming the ray arm)
    this._init = false;
  }

  /** A blow's jolt: the camera is shoved along it (x, y, z, metres) and springs back; the view narrows a touch. */
  kick(x, y, z, fov = 0) { this.kickV.x += x * 22; this.kickV.y += y * 22; this.kickV.z += z * 22; this.fovPunch = Math.min(this.fovPunch + fov, 6); }

  snapTo(ctrl, yaw) { this.yaw = yaw ?? ctrl.yaw; this._init = false; }

  update(dt, input, ctrl) {
    const hadLook = Math.abs(input.lookX) + Math.abs(input.lookY) > 1e-5;
    this.yaw += input.lookX; this.pitch = clamp(this.pitch + input.lookY, -1.05, 1.38);
    this.distance = clamp(this.distance + input.zoom, this.minDistance, this.maxDistance);
    this.idleLook = hadLook ? 0 : this.idleLook + dt;

    // drift behind the character while travelling if the player leaves the camera alone
    if (this.autoAlign > 0 && this.idleLook > 1.4 && ctrl.speed > 1.0 && ctrl.state === 'ground') {
      const d = angleDiff(this.yaw, ctrl.yaw);
      if (Math.abs(d) < 2.4) this.yaw += d * (1 - Math.exp(-this.autoAlign * dt * Math.min(1, ctrl.speed / 4)));
    }

    // Focus (lockOn: the target held): swing round behind him to keep it framed, a touch higher
    const L = this.lockOn;
    this.lockW = damp(this.lockW || 0, L ? 1 : 0, 6, dt);
    if (L) {
      const dx = L.x - ctrl.pos.x, dz = L.z - ctrl.pos.z, d = Math.hypot(dx, dz);
      if (d > 0.4) this.yaw += angleDiff(this.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-7 * dt));
      this.pitch = damp(this.pitch, clamp(0.34 - d * 0.02, 0.18, 0.34), 3, dt);
      this.idleLook = 0;
    }

    // in conversation (frame: the one speaking), unless the player is steering the camera: swing round
    // over his shoulder so the speaker is in view, and settle the pitch
    const F = this.frame;
    this.frameW = damp(this.frameW || 0, F && this.idleLook > 0.6 ? 1 : 0, 2.2, dt);
    let fdx = 0, fdz = 0;
    if (F && this.frameW > 0.01) {
      fdx = F.x - ctrl.pos.x; fdz = F.z - ctrl.pos.z;
      const want = Math.atan2(fdx, fdz) + 0.42;
      this.yaw += angleDiff(this.yaw, want) * (1 - Math.exp(-1.8 * this.frameW * dt));
      this.pitch = damp(this.pitch, 0.1, 1.4 * this.frameW, dt);
      const l = Math.hypot(fdx, fdz), k = Math.min(1, 1.1 / Math.max(l, 0.01)) * 0.45 * this.frameW;
      fdx *= k; fdz *= k;
    }

    // look-at point: upper chest, lower when crouched
    const h = 1.42 - 0.42 * ctrl.crouchAmt;
    // aiming: slide over his right shoulder and come a little closer, so the arm and the line of fire show
    this.shoulder = damp(this.shoulder, ctrl.aim > 0.5 ? 1 : 0, 5, dt);
    const sh = this.shoulder * 0.85 + (this.lockW || 0) * 0.6 * (1 - this.shoulder);   // Focus: over his right shoulder, so the one held shows past him
    const tx = ctrl.pos.x - Math.cos(this.yaw) * sh + fdx, ty = ctrl.pos.y + h - 0.06 * this.shoulder - 0.3 * (this.frameW || 0), tz = ctrl.pos.z + Math.sin(this.yaw) * sh + fdz;
    if (!this._init) { this.target.set(tx, ty, tz); this._init = true; }
    this.target.x = damp(this.target.x, tx, 16, dt); this.target.z = damp(this.target.z, tz, 16, dt);
    // on the ground the look-at point is carried at the body's own vertical speed (smooth on a stair) and only
    // the rest is eased, so going down a long stair it does not trail half a metre above him
    const onGround = ctrl.state === 'ground' || ctrl.state === 'dodge';
    const gvy = onGround ? (ctrl.groundVy || 0) : 0;
    this.target.y += gvy * dt;
    this.target.y = damp(this.target.y, ty, ctrl.state === 'air' ? 9 : 7, dt);
    // and going down it, the view tips forward to show more of the way down (less if the player is steering it);
    // going up, a little the other way
    const want = onGround && ctrl.speed > 0.8 ? 0.2 * smoothstep(0.4, 2.4, -gvy) - 0.06 * smoothstep(0.4, 2.0, gvy) : 0;
    this.tilt = damp(this.tilt || 0, want * (this.idleLook > 0.8 ? 1 : 0.35), 1.6, dt);
    const pitch = clamp(this.pitch + this.tilt, -1.05, 1.38);

    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    const fx = Math.sin(this.yaw) * cp, fz = Math.cos(this.yaw) * cp;
    const dist = this.distance * (1 - 0.28 * this.shoulder) * (1 - 0.25 * (this.frameW || 0));
    const bx = this.target.x - fx * dist, by = this.target.y + sp * dist, bz = this.target.z - fz * dist;
    const free = this.world ? this.world.cameraCast(this.target.x, this.target.y, this.target.z, bx, by, bz, 0.24) : 1;
    const allowed = Math.max(0.45, dist * free - 0.05);
    this.current = allowed < this.current ? damp(this.current, allowed, 40, dt) : damp(this.current, allowed, 4.5, dt);
    if (this.current > allowed + 0.3) this.current = allowed + 0.3;

    const c = this.camera;
    c.position.set(this.target.x - fx * this.current, this.target.y + sp * this.current, this.target.z - fz * this.current);
    if (this.shake > 0.001) {
      c.position.x += (Math.random() - 0.5) * this.shake; c.position.y += (Math.random() - 0.5) * this.shake;
      this.shake = damp(this.shake, 0, 14, dt);
    }
    // the kick: a stiff spring, critically damped-ish
    { const K = this.kickP, V = this.kickV; V.addScaledVector(K, -320 * dt); V.multiplyScalar(Math.exp(-24 * dt)); K.addScaledVector(V, dt);
      if (K.lengthSq() > 1e-8) c.position.add(K); }
    c.lookAt(this.target.x, this.target.y, this.target.z);
    this.fovPunch = damp(this.fovPunch, 0, 9, dt);
    const fov = this.baseFov - this.fovPunch + 5 * smoothstep(5.0, 7.2, ctrl.speed) + (ctrl.state === 'dodge' ? 3 : 0);
    if (Math.abs(c.fov - fov) > 0.01) { c.fov = damp(c.fov, fov, this.fovPunch > 0.05 ? 18 : 5, dt); c.updateProjectionMatrix(); }
    // let the character fade when the camera is forced very close
    this.closeFade = smoothstep(0.5, 1.0, this.current);
  }
}
