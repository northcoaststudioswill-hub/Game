// The animator: base locomotion (stance or run), one action clip on top with crossfades,
// additive layers (breath, hit recoil), procedural secondary motion (hair, the ram's piston, the cape).
import * as THREE from 'three';
import { Rig, lerpPose, addPose } from './rig.js';
import { guardPose, idleLayer, runPose, moveList } from './moves.js';
import { Cape } from './cloth.js';

export class Animator {
  constructor(char, opts = {}) {
    this.c = char; this.def = char.def;
    this.rig = new Rig(char);
    this.moves = moveList(char.def);
    this.guard = guardPose(char.def);
    this.t = 0; this.phase = 0; this.speed = 0; this.effort = 0;
    this.action = null; this.prev = null; this.fade = 0; this.fadeDur = 0.06;
    this.recoil = 0; this.recoilDir = 0;
    this.pose = this.guard;
    this.piston = 0;
    this.headPrev = new THREE.Vector3(); this.headVel = new THREE.Vector3(); this.sway = new THREE.Vector3();
    this.cape = char.cape && opts.cape !== false ? new Cape(char, opts.scene) : null;
    this.override = null; // a fixed pose (cutscenes, the lab)
  }
  play(name, opts = {}) {
    const clip = this.moves[name]; if (!clip) return null;
    this.prev = this.pose; this.fade = 0; this.fadeDur = opts.fade ?? 0.05;
    this.action = { name, clip, t: 0, speed: opts.speed ?? 1, hold: opts.hold };
    return this.action;
  }
  stop(fade = 0.12) { if (this.action) { this.prev = this.pose; this.fade = 0; this.fadeDur = fade; this.action = null; } }
  hitReact(dir = 0, amt = 1) { this.recoil = Math.max(this.recoil, amt); this.recoilDir = dir; }

  update(dt) {
    this.t += dt;
    const def = this.def;
    // base: stance blending into the run
    const cad = (def.move?.cadence ?? 1) * (1.1 + Math.min(this.speed, 6) * 0.2);
    if (this.speed > 0.05) this.phase = (this.phase + dt * cad * 0.85) % 1;
    const runW = Math.min(1, this.speed / 1.2);
    let base = this.guard;
    if (runW > 0) base = lerpPose(this.guard, runPose(def, this.phase, this.speed, this.guard), runW);
    base = addPose(base, idleLayer(def, this.t, this.effort), 1 - runW * 0.7);
    let pose = base;
    // action
    if (this.action) {
      const a = this.action;
      a.t += dt * a.speed;
      if (a.t >= a.clip.len && !a.hold) { this.prev = a.clip.sample(a.clip.len, base); this.action = null; this.fade = 0; this.fadeDur = 0.12; }
      else pose = a.clip.sample(Math.min(a.t, a.clip.len), base);
    }
    if (this.override) pose = this.override;
    // crossfade from whatever was showing
    if (this.prev && this.fade < this.fadeDur) {
      this.fade += dt;
      const u = Math.min(1, this.fade / this.fadeDur);
      pose = lerpPose(this.prev, pose, u * u * (3 - 2 * u));
      if (u >= 1) this.prev = null;
    }
    // recoil: an additive jolt that decays
    if (this.recoil > 0.001) {
      const r = this.recoil;
      pose = addPose(pose, { spine: [-14 * r, 10 * r * this.recoilDir, 6 * r * this.recoilDir], head: [-12 * r, 8 * r, 0], hips: [0, -0.02 * r, -0.05 * r] });
      this.recoil *= Math.exp(-dt * 9);
    }
    this.pose = pose;
    this.rig.apply(pose);
    this.secondary(dt);
  }

  secondary(dt) {
    const c = this.c;
    // ram piston: fires at the clip's piston time
    if (c.ram) {
      const a = this.action;
      let target = 0;
      if (a && a.clip.piston != null) { const d = a.t - a.clip.piston; target = d > 0 && d < 0.16 ? 1 : 0; }
      this.piston += (target - this.piston) * Math.min(1, dt * (target > this.piston ? 60 : 9));
      c.ram.piston.position.y = c.ram.rest + c.ram.travel * this.piston;
      c.ram.needle.rotation.y = -0.6 + this.piston * 1.8 + Math.sin(this.t * 7) * 0.04;
      c.ram.lampMat.emissiveIntensity = 1.2 + this.piston * 3 + Math.sin(this.t * 3) * 0.2;
      c.ram.wheel.rotation.y += dt * this.piston * 8;
    }
    // hair: lags behind the head
    const hb = c.bones.head, hp = hb.getWorldPosition(new THREE.Vector3());
    if (dt > 0) {
      const v = hp.clone().sub(this.headPrev).divideScalar(Math.max(dt, 1e-3));
      const acc = v.clone().sub(this.headVel);
      this.headVel.copy(v);
      const inv = c.root.getWorldQuaternion(new THREE.Quaternion()).invert();
      const want = acc.applyQuaternion(inv).multiplyScalar(-0.0016).clampLength(0, 0.025).add(v.clone().applyQuaternion(inv).multiplyScalar(-0.004).clampLength(0, 0.02));
      want.y = Math.min(want.y, 0.004);
      this.sway.lerp(want, Math.min(1, dt * 8));
      c.wear.uSway.value.copy(this.sway);
    }
    this.headPrev.copy(hp);
    if (this.cape) this.cape.update(dt);
  }
}
