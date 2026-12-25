/**
 * The scene behind the main menu (docs/LOOK.md): Ilse on the ridge of a roof at dusk, the Heartwell burning below her, and the grey
 * behind the city as far in as it had come: today's, if a day is under way, or what the last life left.
 *
 * It is the real plaza and the real Ilse, put up on the slates for as long as the menu is there and set down again where she was.
 * The camera is placed for three shapes of screen by itself: upright, lying down, and a television.
 */
import * as THREE from 'three';
import { calm } from './prefs.js';
const ANGLE = (248 * Math.PI) / 180, S = Math.sin(ANGLE), K = Math.cos(ANGLE);
/** back: metres behind her; side: to her right; up: over her feet; at: [towards the Heartwell from the middle, across, down]; turn: her own; sky: how high the grey may stand, so that its torn edge is always in the picture. */
const SHOTS = {
  tall: { back: 3.6, side: 0.55, up: 1.75, at: [9, 0.6, 3.2], fov: 58, turn: 0.35, sky: 0.29 },
  phone: { back: 3.1, side: -0.95, up: 1.5, at: [9, -2.6, 1.7], fov: 40, turn: 0.2, sky: 0.2 },
  wide: { back: 3.4, side: -0.95, up: 1.62, at: [9, -2.4, 2.2], fov: 44, turn: 0.2, sky: 0.24 },
};

export class TitleScene {
  constructor(G) { this.G = G; this.t = 0; this.on = false; this.p = new THREE.Vector3(); this.home = null; }
  get shot() { const a = innerWidth / innerHeight; return SHOTS[a < 0.95 ? 'tall' : innerHeight < 520 ? 'phone' : 'wide']; }
  /** The end of the ridge: the first slates met walking out from the Heartwell. */
  spot() {
    if (this._spot) return this._spot; const F = this.G.world.field; let r = 17; for (; r < 27; r += 0.15) if (F.floor(S * r, K * r, 40) > 5.5) break;
    r += 0.45; return (this._spot = { r, x: S * r, z: K * r, y: F.floor(S * r, K * r, 40) });
  }
  /** How much wind the city shows: the day she is in, or the one the last life ended on. The plaza itself is always left. */
  get wind() {
    const G = this.G, L = G.loop.lives[G.loop.lives.length - 1], under = G.loadedPos || G.day > 1 || G.progress;
    const R = under || !L ? G.reserveNow() : L.wind ?? Math.max(0, 1 - (L.day - (L.bonus || 0)) / 100); return Math.max(0.17, Math.min(under || L ? 1 : 0.86, R));
  }

  /** Every frame, before anybody looks at where she is. If she has been put somewhere meanwhile (a new life, a loaded day), that is where she goes back to. */
  stage() {
    const P = this.G.player, B = P.body, s = this.spot();
    if (!this.on || B.pos.distanceToSquared(this.p) > 4) { // (a breath off it isn't somewhere else: taken for it, the roof would be her home)
      const A = B.anim; this.home = { pos: B.pos.clone(), yaw: B.yaw, clip: A.base?.name || 'idle' }; this.on = true; P.move.reset(); B.overlay(null, 0); B.play('idle', { fade: 0 }); this.p.set(s.x, s.y, s.z);
    }
    P.move.aloft = true; B.pos.copy(this.p); B.yaw = Math.atan2(-S, -K) + this.shot.turn; const t = this.t, g = 0.62 + 0.24 * Math.sin(t * 0.9) + 0.14 * Math.sin(t * 2.3 + 1);
    // the wind comes over her shoulder, off the grey, and across the picture
    (B.anim.hangings.breeze ||= new THREE.Vector3()).set(S, 0.1, K).multiplyScalar(6.5 * g).addScaledVector(V.set(K, 0, -S), 5 * g);
  }
  leave() {
    if (!this.on) return; this.on = false; const P = this.G.player, B = P.body, h = this.home; P.move.reset(); B.anim.hangings.breeze = null; if (B.pos.distanceToSquared(this.p) < 4 && h) { B.pos.copy(h.pos); B.yaw = h.yaw; B.play(h.clip, { fade: 0 }); }
    this.G.cam.cur = null;
  }

  camera(dt, camera, world, snap) {
    this.t += dt; const t = calm() ? 0 : this.t, s = this.spot(), o = this.shot, R = s.r + o.back + Math.sin(t * 0.11) * 0.12, a = o.side + Math.sin(t * 0.083) * 0.16, bk = world.field.floor(S * R, K * R, 40);
    camera.position.set(S * R + K * a, Math.max(s.y + o.up + Math.sin(t * 0.067 + 1) * 0.07, bk + 0.9), K * R - S * a); const [f, x, d] = o.at;
    camera.lookAt(-S * f + K * x, s.y - d, -K * f - S * x); if (camera.fov !== o.fov) { camera.fov = o.fov; camera.updateProjectionMatrix(); }
    world.updateFades(dt, camera.position, V.set(s.x, s.y + 1, s.z), snap);
  }
}
const V = new THREE.Vector3();
