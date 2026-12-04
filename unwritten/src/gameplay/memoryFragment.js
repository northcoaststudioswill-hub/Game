// The memory fragment: a small volume of contour lines — the same substance the
// player is made of — hovering over the dais. Reaching into it lets the body
// borrow a remembered configuration for a while.

import * as THREE from 'three';
import { TAU, damp, easeInOutCubic, clamp01 } from '../core/math.js';

export class MemoryFragment {
  constructor(position) {
    this.group = new THREE.Group(); this.group.position.copy(position); this.group.name = 'memory-fragment';
    this.home = position.clone();
    this.presence = 1; this.target = 1; this.time = 0; this.pulse = 0;
    const ivory = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff3d6'), transparent: true, opacity: 0.95, depthWrite: false });
    const gold = new THREE.MeshBasicMaterial({ color: new THREE.Color('#f0b955'), transparent: true, opacity: 0.9, depthWrite: false });
    this.mats = [ivory, gold];
    // contour sections of an asymmetric volume (a clenched form, not a perfect sphere)
    this.rings = new THREE.Group(); this.group.add(this.rings);
    const N = 13;
    for (let i = 0; i < N; i++) {
      const t = (i + 0.5) / N, y = (t - 0.5) * 0.56;
      const r = 0.27 * Math.pow(Math.sin(Math.PI * t), 0.75) * (1 + 0.12 * Math.sin(t * 9));
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, i % 3 === 1 ? 0.0052 : 0.003, 5, 44), i % 3 === 1 ? gold : ivory);
      m.rotation.x = Math.PI / 2; m.position.y = y; m.userData = { y, phase: i * 0.7 };
      this.rings.add(m);
    }
    // two long filaments winding through the sections
    for (let k = 0; k < 2; k++) {
      const pts = [];
      for (let i = 0; i <= 60; i++) { const t = i / 60, a = t * TAU * 1.5 + k * Math.PI; const r = 0.12 * Math.sin(Math.PI * t); pts.push(new THREE.Vector3(Math.cos(a) * r, (t - 0.5) * 0.6, Math.sin(a) * r)); }
      const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0045, 5), gold);
      this.rings.add(tube);
    }
    // a little amber depth behind the lines, so they read against pale stone as well as shadow
    const glass = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), new THREE.MeshBasicMaterial({ color: new THREE.Color('#a8621c'), transparent: true, opacity: 0.3, depthWrite: false }));
    glass.scale.set(1, 1.3, 1); this.glass = glass; this.rings.add(glass);
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9b8') }));
    this.core = core; this.group.add(core);
    // faint ghost that stays while the memory is borrowed
    const ghost = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.0025, 4, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#d9b27a'), transparent: true, opacity: 0.0, depthWrite: false }));
    ghost.rotation.x = Math.PI / 2; this.ghost = ghost; this.group.add(ghost);
    this.group.traverse((o) => { if (o.isMesh) o.renderOrder = 30; });
  }

  get available() { return this.target === 1 && this.presence > 0.9; }
  absorb() { this.target = 0; this.pulse = 1; }
  restore() { this.target = 1; }

  update(dt, time, handWorld) {
    this.time = time;
    this.presence = damp(this.presence, this.target, this.target ? 1.4 : 5, dt);
    this.pulse = damp(this.pulse, 0, 3, dt);
    const p = easeInOutCubic(clamp01(this.presence));
    this.group.position.copy(this.home); this.group.position.y += Math.sin(time * 0.9) * 0.035;
    // when absorbed, the sections stream toward the reaching hand
    if (handWorld && this.target === 0 && this.presence > 0.02) this.group.position.lerp(handWorld, 1 - p);
    this.rings.rotation.y = time * 0.5; this.rings.rotation.z = Math.sin(time * 0.37) * 0.25; this.rings.rotation.x = Math.cos(time * 0.29) * 0.18;
    for (const m of this.rings.children) {
      if (m.userData.y === undefined) continue;
      const breathe = 1 + 0.06 * Math.sin(time * 1.6 + m.userData.phase);
      m.scale.setScalar(breathe); m.position.y = m.userData.y * (1 + 0.05 * Math.sin(time * 1.1 + m.userData.phase));
    }
    this.rings.scale.setScalar(Math.max(0.001, p * (1 + this.pulse * 0.25)));
    this.core.scale.setScalar(Math.max(0.001, p * (1 + 0.2 * Math.sin(time * 3.1))));
    this.mats[0].opacity = 0.95 * p; this.mats[1].opacity = 0.9 * p; this.glass.material.opacity = 0.3 * p;
    this.ghost.material.opacity = 0.35 * (1 - p); this.ghost.rotation.z = time * 0.3; this.ghost.scale.setScalar(1 + 0.1 * Math.sin(time * 1.3));
  }
}
