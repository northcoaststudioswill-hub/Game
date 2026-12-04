// Third-person camera with terrain collision and tunnel awareness, and the cross-section
// management camera. Both read the same world; neither owns any simulation state.
import * as THREE from 'three';
import { clamp, damp } from '../core/util.js';

// Field of view is set as the horizontal angle on a 16:9 screen ("Hor+"): the vertical angle stays
// the same on every screen shape, so wide phones see more to the sides instead of less above.
export const fovFor = (h16x9) => 2 * Math.atan(Math.tan((h16x9 * Math.PI) / 360) / (16 / 9)) * (180 / Math.PI);
// Vertical angle for an actual screen. Tall (portrait) screens would get a very narrow side-to-side
// view from Hor+ alone, so the horizontal angle never drops below two thirds of the chosen one;
// the vertical angle grows to make up for it (capped, to keep distortion in check).
const R = Math.PI / 180;
export function vfov(h16x9, aspect, cap = 125) {
  let v = fovFor(h16x9);
  const hMin = Math.min(h16x9 * 0.66, 100);
  const hNow = 2 * Math.atan(Math.tan((v * R) / 2) * aspect) / R;
  if (hNow < hMin) v = 2 * Math.atan(Math.tan((hMin * R) / 2) / aspect) / R;
  return Math.min(cap, v);
}
export const portrait = (aspect) => aspect < 1;
export const CAM = { fov: 100, dist: 6.2 };

export class ThirdPersonCamera {
  constructor(camera, field) {
    this.camera = camera; this.field = field;
    this.yaw = 0; this.pitch = 0.32; this.dist = CAM.dist; this.distTarget = CAM.dist;
    this.target = new THREE.Vector3(); this.pos = new THREE.Vector3();
    this.actualDist = CAM.dist; this.tight = 0; this.fov = vfov(CAM.fov, camera.aspect);
    this.transition = 0; this.from = new THREE.Vector3();
    this.shake = 0;
  }
  snapTo(p) { this.target.set(p.x, p.y + 0.9, p.z); this.actualDist = this.dist; }
  beginTransition() { this.from.copy(this.target); this.transition = 1; }
  update(dt, focus, look, zoom, creatureScale = 1) {
    this.yaw -= look.x; this.pitch = clamp(this.pitch + look.y, -0.85, 1.25);
    if (zoom) this.distTarget = clamp(this.distTarget + zoom * 0.45, 1.6, 12);
    const want = new THREE.Vector3(focus.x, focus.y + 0.85 * creatureScale, focus.z);
    if (this.transition > 0) {
      // seamless creature switching: glide between bodies
      this.transition = Math.max(0, this.transition - dt * 1.6);
      const e = this.transition * this.transition * (3 - 2 * this.transition);
      this.target.lerpVectors(want, this.from, e);
    } else this.target.lerp(want, 1 - Math.exp(-16 * dt));
    // tunnel awareness: how much open space surrounds the creature?
    const space = -this.field.sdf(this.target.x, this.target.y + 0.3, this.target.z);
    this.tight = damp(this.tight, clamp(1 - (space - 0.6) / 1.6, 0, 1), 3, dt);
    // on a tall screen the kin needs a little more room around it
    this.dist = this.distTarget * (portrait(this.camera.aspect) ? 1.15 : 1) * (1 - this.tight * 0.45);
    const dir = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch)).multiplyScalar(-1);
    dir.y *= -1;
    // shoulder offset (to the right), smaller in tight spaces
    const right = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw)).multiplyScalar(-0.35 * (1 - this.tight));
    const origin = this.target.clone().add(right);
    const hit = this.field.raycast(origin.x, origin.y, origin.z, dir.x, dir.y, dir.z, this.dist + 0.3, 0.12);
    const allowed = hit ? Math.max(0.5, hit.dist - 0.32) : this.dist;
    this.actualDist = allowed < this.actualDist ? allowed : damp(this.actualDist, allowed, 3, dt);
    this.pos.copy(origin).addScaledVector(dir, this.actualDist);
    // never let the near plane sit inside rock
    for (let i = 0; i < 4 && this.field.sample(this.pos.x, this.pos.y, this.pos.z) > -0.4; i++) this.pos.lerp(this.target, 0.25);
    this.camera.position.copy(this.pos);
    if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt); const s = this.shake * 0.08; this.camera.position.add(new THREE.Vector3((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s)); }
    // aim above the kin so it sits in the lower third and the way ahead fills the frame
    this.camera.lookAt(origin.x, origin.y + 0.1 + 0.3 * (1 - this.tight), origin.z);
    // tunnels widen the view a little more, so close walls don't swallow the screen
    this.fov = damp(this.fov, Math.min(125, vfov(CAM.fov, this.camera.aspect) + this.tight * 8), 3, dt);
    if (Math.abs(this.camera.fov - this.fov) > 0.05) { this.camera.fov = this.fov; this.camera.updateProjectionMatrix(); }
  }
  forward() { return new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw)); }
  right() { return new THREE.Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw)); }
  // aim ray from the screen centre into the world
  aim(maxDist = 7) {
    const d = new THREE.Vector3(); this.camera.getWorldDirection(d);
    const o = this.camera.position;
    const hit = this.field.raycast(o.x, o.y, o.z, d.x, d.y, d.z, this.actualDist + maxDist, 0.1);
    return { hit, dir: d };
  }
}

export class ManageCamera {
  constructor(camera) {
    this.camera = camera;
    this.focus = new THREE.Vector3(48, 12, 32); this.focusTarget = this.focus.clone();
    this.yaw = 0.6; this.pitch = 0.75; this.dist = 34; this.distTarget = 34;
  }
  update(dt, input, look, zoom, panning) {
    this.yaw -= look.x * 1.2; this.pitch = clamp(this.pitch + look.y, 0.12, 1.45);
    if (zoom) this.distTarget = clamp(this.distTarget * (1 + zoom * 0.1), 6, 90);
    this.dist = damp(this.dist, this.distTarget, 8, dt);
    const sp = this.dist * 0.9 * dt;
    const f = new THREE.Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
    const r = new THREE.Vector3(Math.cos(this.yaw), 0, -Math.sin(this.yaw));
    this.focusTarget.addScaledVector(f, -input.move.y * sp).addScaledVector(r, input.move.x * sp);
    if (panning) { this.focusTarget.addScaledVector(r, -panning.x * this.dist * 0.0028).addScaledVector(f, -panning.y * this.dist * 0.0028); }
    this.focusTarget.x = clamp(this.focusTarget.x, 0, 96); this.focusTarget.z = clamp(this.focusTarget.z, 0, 64); this.focusTarget.y = clamp(this.focusTarget.y, 0, 40);
    this.focus.lerp(this.focusTarget, 1 - Math.exp(-10 * dt));
    const dir = new THREE.Vector3(Math.sin(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.cos(this.yaw) * Math.cos(this.pitch));
    this.camera.position.copy(this.focus).addScaledVector(dir, this.dist);
    this.camera.lookAt(this.focus);
    const mf = Math.min(this.camera.aspect < 1 ? 100 : 80, vfov(CAM.fov, this.camera.aspect) - 6);
    if (Math.abs(this.camera.fov - mf) > 0.01) { this.camera.fov = mf; this.camera.updateProjectionMatrix(); }
  }
  // world ray through a screen point, marched against the field (respecting the depth slice)
  pick(field, nx, ny, slice = 999) {
    const ray = new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(nx, ny), this.camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    let prev = 1e9;
    for (let t = 0.5; t < 160; t += 0.25) {
      const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t;
      if (x < 0 || z < 0 || x > 96 || z > 64 || y < 0) { if (y < 0) break; continue; }
      if (y > slice) continue;
      const v = field.sample(x, y, z);
      if (v > 0 && prev <= 0) return { x, y, z, ray: ray.ray, t };
      if (v > 0 && prev === 1e9) return { x, y, z, ray: ray.ray, t, cut: true };
      prev = v;
    }
    return { ray: ray.ray, x: null };
  }
}
