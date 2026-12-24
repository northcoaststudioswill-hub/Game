// Lamps. How many point lights a scene has is written into every shader in it, so a light that comes and goes with its place
// (a group shown, a site built) made every material on the screen over again, there and then: a second or more, at the head of
// the Descent's stair and at each place after it. So there are always the same three real lights, and a place has a Lamp: a
// thing with a PointLight's colour, intensity, distance and decay, put in its group like one. Each frame the nearest that are
// lit are given the real lights. (No two places' lamps are near each other but the valley's three.)
import * as THREE from 'three';

const N = 3, all = new Set();
export class Lamp extends THREE.Object3D {
  constructor(color = 0xffffff, intensity = 1, distance = 10, decay = 2) { super(); this.isLamp = true; this.color = new THREE.Color(color); this.intensity = intensity; this.distance = distance; this.decay = decay; all.add(this); }
}
export class Lamps {
  constructor(scene) {
    this.scene = scene; this._v = new THREE.Vector3(); this._near = [];
    this.slots = Array.from({ length: N }, () => { const l = new THREE.PointLight(0xffffff, 0, 10, 1.7); l.name = 'lamp'; l.castShadow = false; scene.add(l); return { l, of: null, k: 0 }; });
  }
  /** Lit, and shown: its own `visible` and that of everything it stands in, up to the scene. */
  _on(L) { if (L.intensity <= 0.001) return false; for (let o = L; o; o = o.parent) { if (!o.visible) return false; if (o === this.scene) return true; } return false; }
  /** Before drawing. `at`: where he is. */
  update(dt, at) {
    const near = this._near; near.length = 0;
    for (const L of all) if (this._on(L)) { L.updateWorldMatrix(true, false); L.d = this._v.setFromMatrixPosition(L.matrixWorld).distanceTo(at) - L.distance; near.push(L); }
    near.sort((a, b) => a.d - b.d); if (near.length > N) near.length = N;
    for (const s of this.slots) if (s.of && !near.includes(s.of)) s.of = null;
    for (const L of near) if (!this.slots.some((s) => s.of === L)) { const s = this.slots.find((q) => !q.of); s.of = L; s.k = L.d > 25 ? 1 : 0; }
    for (const s of this.slots) {
      const L = s.of, l = s.l; if (!L) { l.intensity = 0; continue; }
      s.k = Math.min(1, s.k + dt * 3); l.position.setFromMatrixPosition(L.matrixWorld); l.color.copy(L.color); l.distance = L.distance; l.decay = L.decay; l.intensity = L.intensity * s.k;
    }
  }
  /** Lamps whose world is gone. */
  prune() { for (const L of [...all]) { let o = L; while (o.parent) o = o.parent; if (o !== this.scene) all.delete(L); } }
}
