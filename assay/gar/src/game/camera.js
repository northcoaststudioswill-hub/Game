// The 3/4 fight camera: a fixed bearing over the duel, framing both fighters, with trauma shake.
// Cutscene shots take it over with an eased move from one framing to another.
import * as THREE from 'three';

export class FightCamera {
  constructor(cam, opts = {}) {
    this.cam = cam;
    this.yaw = opts.yaw ?? -0.24; this.pitch = opts.pitch ?? 0.82; this.dist = opts.dist ?? 11.5;
    this.focus = new THREE.Vector3(); this.trauma = 0; this.zoom = 1;
    this.shot = null; this.t = 0; this.snap = true;
  }
  shake(a) { this.trauma = Math.min(1, this.trauma + a); }
  // a punch of the lens on a heavy blow
  kick(a = 1) { this.punch = Math.max(this.punch || 0, a); }
  // a cut: from [pos, target] to [pos, target] over d seconds
  cut(from, to, d) { this.shot = { from, to, d, t: 0 }; }
  release() { this.shot = null; this.snap = true; }
  update(dt, a, b) {
    this.t += dt;
    if (this.shot) {
      const s = this.shot; s.t += dt; const u = Math.min(1, s.t / s.d), e = u * u * (3 - 2 * u);
      const p = new THREE.Vector3().lerpVectors(new THREE.Vector3(...s.from[0]), new THREE.Vector3(...s.to[0]), e);
      const t = new THREE.Vector3().lerpVectors(new THREE.Vector3(...s.from[1]), new THREE.Vector3(...s.to[1]), e);
      this.cam.position.copy(p); this.solid?.(this.cam.position, t); this.cam.lookAt(t); this.focus.copy(t);   /* a shot never starts inside a tent, a tree or a shoulder */
    } else {
      const want = a.clone().lerp(b || a, b ? 0.5 : 0); want.y += 0.7; if (this.lean) want.add(this.lean);   /* toward something he has not been looking at */
      const sep = b ? a.distanceTo(b) : 0;
      const z = THREE.MathUtils.clamp(0.85 + sep * 0.05, 0.85, 1.35) * this.zoom * (this.wide || 1);
      this.focus.lerp(want, this.snap ? 1 : Math.min(1, dt * 4)); this.snap = false;
      const d = this.dist * z;
      const off = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)).multiplyScalar(d);
      this.cam.position.copy(this.focus).add(off);
      this.cam.lookAt(this.focus);
    }
    if (this.fov0 == null) this.fov0 = this.cam.fov;
    if (this.punch > 0.001 || this.cam.fov !== this.fov0) { this.punch = Math.max(0, (this.punch || 0) - dt * 5); this.cam.fov = this.fov0 - (this.shot ? 0 : this.punch * 2.6); this.cam.updateProjectionMatrix(); }
    if (this.trauma > 0) {
      const s = this.trauma * this.trauma, t = this.t * 40;
      this.cam.rotation.z += (Math.sin(t * 1.3) * 0.012) * s; this.cam.position.x += Math.sin(t * 1.7) * 0.08 * s; this.cam.position.y += Math.sin(t * 2.3 + 1) * 0.06 * s;
      this.trauma = Math.max(0, this.trauma - dt * 2.2);
    }
  }
  // turn stick input into a world direction for this bearing
  worldDir(v2) {
    const f = new THREE.Vector3(-Math.sin(this.yaw), 0, -Math.cos(this.yaw)), r = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    return new THREE.Vector2(r.x * v2.x - f.x * v2.y, r.z * v2.x - f.z * v2.y);
  }
}
