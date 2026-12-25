/**
 * The first sight of it: once a life, when she first steps out of doors on or after the fortieth. Six seconds, one move of the
 * camera, chosen for what the place is: along a line, round a table, up. Anything she presses ends it, and so does walking on.
 */
import * as THREE from 'three';
import { calm } from '../ui/prefs.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const SHOTS = {
  watch: { from: V(18.6, 1.55, -0.9), to: V(12.6, 2.7, -0.35), at: V(4.4, 1.75, -1.4), end: V(1.5, 2.9, -1.5) }, // down the line, dead straight
  share: { from: V(7.3, 2.0, 13.0), mid: V(12.6, 2.5, 8.6), to: V(14.2, 2.9, 2.6), at: V(6.2, 1.0, 8.2), end: V(5.4, 1.7, 1.8) }, // round the table
  mend: { from: V(13.4, 1.0, 4.4), to: V(16.4, 5.6, 2.6), at: V(6.4, 1.2, 0.6), end: V(0.4, 4.3, -1.4) }, // up
};
SHOTS.all = SHOTS.share;
const LEN = 6, IN = 0.9, OUT = 1.3;

export class FirstLook {
  constructor(rule) { this.rule = rule; this.t = -1; this.p = V(0, 0, 0); this.a = V(0, 0, 0); this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); }
  get on() { return this.t >= 0; }
  get done() { return !!this.rule.met.first; }
  /** Can it begin? */
  ready() {
    const R = this.rule, G = R.G, P = G.player; return !this.done && R.stage >= 2 && SHOTS[R.who] && !G.campaign.muted && G.started && !G.paused && !G.dialog && !G.fadeTo && !G.fight?.busy && !G.action?.busy && !G.ended && P.pos.x > 9 && P.pos.x < 20 && Math.abs(P.pos.z) < 9.5 && P.state === 'free' && !P.move.owns && G.hour > 5.5 && G.hour < 20.5 && R.works.settled;
  }
  update(dt) {
    const G = this.rule.G; if (this.t < 0) { if (this.ready()) { this.t = 0; this.out = 0; this.rule.met.first = this.rule.who; this.shot = SHOTS[this.rule.who]; this.held = null; this.rule.sing(); } return; }
    this.t += dt; const I = G.input, m = Math.hypot(I.move.x, I.move.y) > 0.35; if (this.held === null) this.held = m; else if (!m) this.held = false; // (she was already walking when it began: that isn't an answer)
    if (!this.out && (this.t > LEN || G.dialog || G.fight?.busy || G.fadeTo || (this.t > 0.25 && I.pressed.size) || (m && !this.held) || (m && this.t > 1.6))) this.out = 1e-4;
    if (this.out) { this.out += dt; if (this.out > OUT) this.t = -1; }
  }
  /** After every other camera has had its say. */
  camera(cam, dt) {
    if (this.t < 0) return; void dt; const S = this.shot, u = calm() ? 0.75 : ease(this.t / (LEN + OUT)), w = ease(this.t / IN) * (this.out ? 1 - ease(this.out / OUT) : 1), p = this.p;
    if (S.mid) { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; p.set(0, 0, 0).addScaledVector(S.from, a).addScaledVector(S.mid, b).addScaledVector(S.to, c); } else p.lerpVectors(S.from, S.to, u);
    this.a.lerpVectors(S.at, S.end, u); this.m.lookAt(p, this.a, cam.up); this.q.setFromRotationMatrix(this.m);
    if (calm() && w < 1) { if (w < 0.5) return; } const k = calm() ? 1 : w; cam.position.lerp(p, k); cam.quaternion.slerp(this.q, k); cam.updateMatrixWorld();
  }
}
