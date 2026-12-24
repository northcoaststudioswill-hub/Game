// The Bright Door, shut. When he wakes the chamber's only way out is closed by a wall of laid stone, and in the middle
// of it is an eye: a clear round stone in a turned collar. It answers his right arm as he comes up to it (that is how
// the ray wakes: gameplay/abilities.js), and it opens to a shot: the light runs out along the joints, and the courses
// draw back into the wall one after another, left and right. Once open it stays open (flag doorOpen).

import * as THREE from 'three';
import { clamp01, smoothstep } from '../core/math.js';
import { ROW } from '../world/strata.js';
import { prism, rect, circle } from '../world/sedgen.js';
import { Lamp } from '../render/lamps.js';

const HALF = 1.16, THICK = 0.21, TOP = 3.12, COURSES = 8, SLIDE = 2.24, WAIT = 0.55, STEP = 0.13, TAKES = 0.95;

export class BrightDoor {
  constructor(game, open) {
    const g = this.g = game, w = g.world, C = w.site.chamber, F = w.spawn.y - 0.15;
    this.z = C.z - 5.7; this.x = C.x; this.f = F; this.t = open ? 99 : -1; this.wake = 0; this.near = 0; this.warm = 0; this.time = 0;
    const G = this.group = new THREE.Group(); G.name = 'bright-door';
    this.courses = []; let y = F - 0.04;
    const eyeAt = 4, hs = Array.from({ length: COURSES }, (_, i) => (i === eyeAt ? 0.62 : 0.31 + 0.07 * ((i * 0.618) % 1))), s = (TOP + 0.04) / hs.reduce((a, b) => a + b, 0);
    this.joint = new THREE.MeshBasicMaterial({ color: '#ffd79a', transparent: true, opacity: 0, depthWrite: false, fog: false });
    hs.forEach((h0, i) => {
      const h = h0 * s, k = new THREE.Group(), stone = i % 3 === 1;
      const geo = prism(w.strata, { outline: rect(0, 0, HALF, THICK + (i % 2 ? 0.02 : 0)), y0: 0, y1: h - 0.012, rowH: 0.05, row: stone ? ROW.STONE : ROW.ARCH, amp: 0.02, erosion: 0.012, seed: 700 + i, coord: (p) => p.y + i * 0.53, capRow: ROW.FLOOR, capCoord: (p) => Math.abs(p.x) + i });
      const m = new THREE.Mesh(geo, stone ? w.mats.stone : w.mats.arch); m.castShadow = m.receiveShadow = true; k.add(m);
      if (i) { const j = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, 0.026), this.joint); j.position.set(0, -0.006, THICK + 0.032); k.add(j); }
      k.position.set(this.x, y, this.z); G.add(k); this.courses.push({ g: k, side: i % 2 ? 1 : -1, i, h });
      if (i === eyeAt) this._eye(k, h / 2, y + h / 2, w);
      y += h;
    });
    this.lamp = new Lamp(0xffc888, 0, 6, 1.6); this.lamp.position.set(this.x, this.eyeY, this.z + 0.9); G.add(this.lamp);
    g.scene.add(G);
    this.shape = w.collision.addBox({ x: this.x, z: this.z, hx: HALF, hz: THICK + 0.05, y0: F - 1, y1: F + TOP, climbable: false, walkable: false, tag: 'bright-door' });
    this.markAt = { x: this.x, z: this.z + THICK + 0.12, y0: this.eyeY - 0.26, top: this.eyeY + 0.26, r: 0.26, ease: 4, state: 'shut', mark: (p, k) => this.strike(p, k) };
    g.rayMarks.push(this.markAt);
    if (open) this._opened();
  }

  _eye(k, cy, wy, w) {
    this.eyeY = wy;
    const E = this.eye = new THREE.Group(); E.position.set(0, cy, THICK); k.add(E);
    // the collar: turned stone, in three steps
    [[0.36, 0.05], [0.3, 0.09], [0.235, 0.125]].forEach(([r, d], i) => {
      const geo = prism(w.strata, { outline: circle(0, 0, r, 40), dense: false, y0: 0, y1: d, rowH: 0.02, row: i === 1 ? ROW.STONE : ROW.ARCH, amp: 0.004, erosion: 0, seed: 730 + i, coord: (p) => p.y * 3 + i, capRow: ROW.FLOOR, capCoord: (p) => Math.hypot(p.x, p.z) * 3 + i });
      geo.rotateX(Math.PI / 2); const m = new THREE.Mesh(geo, i === 1 ? w.mats.stone : w.mats.arch); m.castShadow = m.receiveShadow = true; E.add(m);
    });
    // the clear stone, and the rings of light in it
    this.glass = new THREE.MeshStandardMaterial({ color: '#8d7a5c', roughness: 0.18, metalness: 0, emissive: '#ffb765', emissiveIntensity: 0.05 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), this.glass); b.rotation.x = Math.PI / 2; b.scale.y = 0.45; b.position.z = 0.118; E.add(b);
    this.rings = [0.075, 0.125, 0.17].map((r, i) => {
      const m = new THREE.Mesh(new THREE.RingGeometry(r - 0.006, r + 0.006, 40), new THREE.MeshBasicMaterial({ color: '#fff0d0', transparent: true, opacity: 0, depthWrite: false, fog: false, side: THREE.DoubleSide }));
      m.position.z = 0.118 + 0.19 * 0.45 * Math.sqrt(1 - (r / 0.195) ** 2) + 0.004; E.add(m); return m;
    });
  }

  get open() { return this.t >= 0; }
  /** How far he is from it. */
  dist(p) { return Math.hypot(p.x - this.x, p.z - this.z - 0.4); }
  /** The eye has seen him: it is lit, and can be shot. */
  rouse() { if (this.wake) return; this.wake = 1; this.markAt.state = 'standing'; this.g.sound.shimTap(this.lamp.getWorldPosition(new THREE.Vector3())); }

  strike(point, k) {
    if (this.open || !this.wake) return;
    const g = this.g, P = g.lampPos || new THREE.Vector3(); P.set(this.x, this.eyeY, this.z + 0.3);
    this.t = 0; this.markAt.state = 'done'; g.player.setFlag('doorOpen');
    g.sound.memory(P); g.sound.settle(P, 2); g.rings.spawn(P, new THREE.Vector3(0, 0, 1), 1.5); g.rings.spawn(P, new THREE.Vector3(0, 0, 1), 0.8);
    g.cam.shake = Math.max(g.cam.shake, 0.05); g.input.rumble(0.5, 0.5, 260);
  }

  _opened() { this.shape.x = 1e6; this.g.world.collision.invalidate(); this.markAt.state = 'done'; this.group.visible = false; this.lamp.intensity = 0; }

  update(dt, pos) {
    if (!this.group.visible) return;
    this.time += dt;
    const g = this.g;
    if (!this.open) {
      this.near += ((this.wake ? 1 : clamp01(1 - (this.dist(pos) - 2.4) / 3) * 0.35) - this.near) * Math.min(1, dt * 2.2);
      const b = this.near * (0.72 + 0.28 * Math.sin(this.time * 2.1));
      this.glass.emissiveIntensity = 0.05 + 1.5 * b; this.lamp.intensity = 1.6 * b; this.joint.opacity = 0;
      this.rings.forEach((r, i) => { r.material.opacity = b * (0.35 + 0.65 * Math.max(0, Math.sin(this.time * 2.1 - i * 0.9))); });
      return;
    }
    this.t += dt; const t = this.t;
    const lit = smoothstep(0, 0.12, t) * (1 - smoothstep(1.5, 2.4, t));
    this.glass.emissiveIntensity = 0.05 + 3 * lit; this.lamp.intensity = 5 * lit; this.joint.opacity = 0.95 * smoothstep(0.05, WAIT * 0.7, t) * (1 - smoothstep(1.2, 1.9, t));
    this.rings.forEach((r) => { r.material.opacity = lit; });
    let all = true;
    for (const c of this.courses) {
      const order = COURSES - 1 - c.i, u = clamp01((t - WAIT - order * STEP) / TAKES), e = u * u * (3 - 2 * u);
      if (u > 0 && !c.went) { c.went = true; const p = new THREE.Vector3(this.x + c.side * HALF, this.f + c.i * 0.4, this.z); g.sound.settle(p, c.i); g.sound.clack(p, 2.4); if (c.i % 2) g.rings.spawn(p, new THREE.Vector3(0, 0, 1), 0.5); g.cam.shake = Math.max(g.cam.shake, 0.02); }
      c.g.position.x = this.x + c.side * SLIDE * e; if (u < 1) all = false;
    }
    if (t > WAIT + (COURSES - 1) * STEP + TAKES * 0.62 && this.shape.x < 1e5) { this.shape.x = 1e6; g.world.collision.invalidate(); }
    if (all) this._opened();
  }

  dispose() { this.g.scene.remove(this.group); const M = this.g.rayMarks, i = M.indexOf(this.markAt); if (i >= 0) M.splice(i, 1); this.group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
}
