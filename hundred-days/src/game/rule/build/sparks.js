/** Sparks off the Menders' wheel, at dusk and after: a handful at a time, now here and now there, falling and going out. One draw, and none when there are none. */
import * as THREE from 'three';

const N = 48, AT = [[1.4, 4.3, -3.2], [-2.0, 9.3, 0.3], [-14.6, 4.7, -6.9], [9.4, 1.0, 6.4], [15.6, 4.7, -8.6], [-11.0, 2.4, 13.2]];
export class Sparks {
  constructor(rule) {
    this.rule = rule; this.p = new Float32Array(N * 3).fill(-99); this.c = new Float32Array(N * 3); this.v = Array.from({ length: N }, () => ({ x: 0, y: 0, z: 0, t: 0 })); this.wait = 1; this.left = 0; this.i = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 3));
    this.m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.055, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.m.frustumCulled = false; this.m.visible = false; this.m.name = 'sparks'; rule.works.group.add(this.m);
  }
  update(dt) {
    const R = this.rule, G = R.G, on = R.who === 'mend' && R.stage >= 2 && G.player.pos.x < 500 && G.player.pos.x > -30 && G.sky.night > 0.12 && (G.hour > 16 && G.hour < 23.5);
    if (!on && !this.live) { if (this.m.visible) this.m.visible = false; return; }
    if (on && (this.wait -= dt) < 0) { this.at = AT[Math.floor(Math.random() * AT.length)]; this.left = 0.7 + Math.random() * 1.4; this.wait = this.left + 1 + Math.random() * 3.5; this.a = Math.random() * 6.3; }
    let live = 0; if (this.left > 0) { this.left -= dt; for (let k = 0; k < 2; k++) { const q = this.v[this.i], j = this.i * 3; this.i = (this.i + 1) % N; const a = this.a + (Math.random() - 0.5) * 0.9, s = 1.2 + Math.random() * 1.8; q.x = Math.cos(a) * s; q.z = Math.sin(a) * s; q.y = 0.4 + Math.random() * 1.7; q.t = 0.5 + Math.random() * 0.6; this.p[j] = this.at[0]; this.p[j + 1] = this.at[1]; this.p[j + 2] = this.at[2]; } }
    for (let i = 0; i < N; i++) { const q = this.v[i], j = i * 3; if (q.t <= 0) { this.c[j] = this.c[j + 1] = this.c[j + 2] = 0; continue; } live++; q.t -= dt; q.y -= 7 * dt; this.p[j] += q.x * dt; this.p[j + 1] += q.y * dt; this.p[j + 2] += q.z * dt; if (this.p[j + 1] < 0.03) { this.p[j + 1] = 0.03; q.y *= -0.35; } const k = Math.min(1, q.t * 2.4); this.c[j] = 3.2 * k; this.c[j + 1] = 1.7 * k * k; this.c[j + 2] = 0.55 * k * k * k; }
    this.live = live; this.m.visible = live > 0; if (live) { this.m.geometry.attributes.position.needsUpdate = true; this.m.geometry.attributes.color.needsUpdate = true; }
  }
}
