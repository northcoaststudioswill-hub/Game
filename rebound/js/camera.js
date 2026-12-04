// Third-person orbit camera: auto-follows momentum, avoids walls with an
// analytic ray against the collision world, and adds speed/shake feedback.
import * as THREE from 'three';
import { clamp, damp, dampAngle, wrapAngle } from './util.js';

export class CamRig {
  constructor(camera, world) {
    this.cam = camera; this.world = world;
    this.yaw = Math.PI; this.pitch = 0.32; this.dist = 6.2; this.curDist = 6.2;
    this.target = new THREE.Vector3(); this.idle = 0; this.fov = 62;
    this.shake = 0; this.sens = 1; this.invertY = false;
    this._d = new THREE.Vector3(); this._p = new THREE.Vector3();
    this.override = null; // {pos, look} for cutscene-ish framing
  }
  snap(player) { this.yaw = player.yaw; this.target.copy(player.pos).add(new THREE.Vector3(0, 1.4, 0)); this.curDist = this.dist; }
  forward() { return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  right() { return new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw)); }

  update(dt, player, input, shake = 0) {
    const look = input.look;
    if (Math.abs(look.x) > 1e-4 || Math.abs(look.y) > 1e-4) this.idle = 0; else this.idle += dt;
    this.yaw -= look.x * this.sens;
    this.pitch = clamp(this.pitch + look.y * this.sens * (this.invertY ? -1 : 1), -0.35, 1.2);
    const v = player.vel, hs = Math.hypot(v.x, v.z);
    // auto-follow behind momentum when the player isn't steering the camera
    if (this.idle > 0.7 && hs > 2.5 && player.state !== 'hang') {
      const heading = Math.atan2(v.x, v.z);
      const back = Math.abs(wrapAngle(heading - this.yaw));
      const rate = (player.mode === 'foot' ? 1.4 : 2.4) * Math.min(1, (this.idle - 0.7) * 2) * (back > 2.6 ? 0.25 : 1);
      this.yaw = dampAngle(this.yaw, heading, rate, dt);
      const wantPitch = player.mode === 'board' ? 0.28 : 0.32;
      this.pitch = damp(this.pitch, wantPitch + (player.state === 'air' ? 0.08 : 0), 1.2, dt);
    }
    if (input.pressed('camReset', 0.01)) { input.consume('camReset'); this.yaw = player.yaw; this.pitch = 0.3; }
    // target follows player; vertical lag smooths bounces
    const ride = player.rideHeight || 0;
    const tx = player.pos.x, tz = player.pos.z, ty = player.pos.y + 1.35 + ride * 0.7;
    this.target.x = damp(this.target.x, tx, 22, dt);
    this.target.z = damp(this.target.z, tz, 22, dt);
    this.target.y = damp(this.target.y, ty, player.state === 'air' || player.mode === 'rubber' ? 5 : 14, dt);
    // keep target from lagging too far
    if (Math.abs(this.target.y - ty) > 4) this.target.y = ty - Math.sign(ty - this.target.y) * 4;
    let want = this.dist + Math.min(2.5, hs * 0.08) + (player.mode === 'rubber' || player.mode === 'heavy' ? 1.2 : 0);
    if (player.indoor) want = Math.min(want, 5);
    const cp = Math.cos(this.pitch);
    this._d.set(-Math.sin(this.yaw) * cp, Math.sin(this.pitch), -Math.cos(this.yaw) * cp).normalize();
    const hit = this.world.raycast(this.target, this._d, want + 0.4);
    const allowed = Math.max(1.2, hit - 0.4);
    this.curDist = allowed < this.curDist ? damp(this.curDist, allowed, 30, dt) : damp(this.curDist, Math.min(want, allowed), 3, dt);
    this._p.copy(this.target).addScaledVector(this._d, this.curDist);
    // never sink beneath the ground under the camera
    const g = this.world.baseGround(this._p.x, this._p.z);
    if (this._p.y < g + 0.4) this._p.y = g + 0.4;
    this.cam.position.copy(this._p);
    if (shake > 0) this.cam.position.add(new THREE.Vector3((Math.random() - 0.5) * shake * 0.4, (Math.random() - 0.5) * shake * 0.4, (Math.random() - 0.5) * shake * 0.4));
    this.cam.lookAt(this.target);
    const fov = 62 + clamp((hs - 8) * 0.9, 0, 12);
    this.fov = damp(this.fov, fov, 3, dt);
    if (Math.abs(this.cam.fov - this.fov) > 0.05) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
