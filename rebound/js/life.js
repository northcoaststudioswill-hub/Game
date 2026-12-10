// CITY LIFE: ambient locals skating the spots, and pigeon flocks that scatter when you roll through.
// Locals ride fixed loops over the real ground heights (they follow pools, ditches and humps), pop
// ollies and kickflips at marked points, and duck out of your way. Passing one fast in a combo
// scores a Close Call; scattering a flock mid-combo scores a Scatter. All of it is cosmetic: no
// collision, no state saved. Pigeons are three instanced meshes in total.
import * as THREE from 'three';
import { bakeGroup } from './builder.js';
import { toon, outline } from './materials.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ol = (m, w = 0.025) => { m.add(new THREE.Mesh(m.geometry, outline(w))); return m; };
const MM = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };

// a small critter skater: body colour, belly colour, ear style, deck colour
function localModel(fur, belly, ears, deck, hat) {
  const g = new THREE.Group(), rider = new THREE.Group(); g.add(rider);
  const F = toon(fur), B = toon(belly), D = toon(0x1a1220), K = toon(deck), H = toon(hat);
  const body = ol(MM(new THREE.SphereGeometry(0.34, 12, 10), F, 0, 0.78, 0)); body.scale.set(1, 1.25, 0.9); rider.add(body);
  rider.add(MM(new THREE.SphereGeometry(0.25, 10, 8), B, 0, 0.74, 0.14));
  const head = ol(MM(new THREE.SphereGeometry(0.3, 12, 10), F, 0, 1.36, 0.05)); rider.add(head);
  rider.add(MM(new THREE.SphereGeometry(0.15, 10, 8), B, 0, 1.3, 0.3));
  const cap = MM(new THREE.SphereGeometry(0.31, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), H, 0, 1.42, 0.03); rider.add(cap);
  rider.add(MM(new THREE.BoxGeometry(0.3, 0.04, 0.22), H, 0, 1.43, 0.3));
  for (const sx of [-1, 1]) {
    rider.add(MM(new THREE.SphereGeometry(0.05, 6, 5), D, 0.11 * sx, 1.4, 0.3));
    const ear = ol(MM(ears === 'long' ? new THREE.CapsuleGeometry(0.06, 0.32, 4, 6) : new THREE.SphereGeometry(0.11, 8, 6), F, 0.2 * sx, ears === 'long' ? 1.78 : 1.62, 0), 0.015);
    if (ears !== 'long') ear.scale.set(1, 1, 0.45); else ear.rotation.z = -0.25 * sx;
    rider.add(ear);
    const arm = ol(MM(new THREE.CapsuleGeometry(0.07, 0.34, 4, 6), F, 0.4 * sx, 0.86, 0), 0.015); arm.rotation.z = 0.9 * sx; rider.add(arm);
    rider.add(MM(new THREE.CapsuleGeometry(0.08, 0.26, 4, 6), F, 0.13 * sx, 0.28, 0.12 * sx));
  }
  rider.rotation.y = 1.2; // sideways stance on the board
  const board = new THREE.Group(); g.add(board);
  board.add(ol(MM(new THREE.BoxGeometry(0.26, 0.05, 0.9), K, 0, 0.1, 0), 0.015));
  for (const z of [-0.3, 0.3]) for (const x of [-0.1, 0.1]) board.add(MM(new THREE.CylinderGeometry(0.04, 0.04, 0.04, 8).rotateZ(Math.PI / 2), toon(0xf4f1ea), x, 0.04, z));
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  bakeGroup(rider); bakeGroup(board);
  return { g, rider, board };
}

// loops: points on the ground (x, z), speed, and indices where they pop
const LOCALS = [
  { name: 'Moss', look: [0x6f8f5a, 0xd8e6b0, 'round', 0xffd23f, 0xb8433a], speed: 8, pops: [2, 6], kick: true,
    path: [[-2728, 162], [-2700, 162], [-2686.6, 162], [-2658, 162], [-2628, 162], [-2624, 166], [-2658, 166], [-2686.6, 166], [-2700, 166], [-2728, 166], [-2733, 164]] }, // Rust Flats: the Spillway floor
  { name: 'Pip', look: [0xd9a066, 0xfff0d8, 'long', 0x3ff2d6, 0x2f8a8a], speed: 7, pops: [3],
    path: Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [92 + Math.cos(a) * 6.5, 82 + Math.sin(a) * 8.5]; }) }, // carving the Deep End
  { name: 'Rook', look: [0x4a4458, 0xa8a0b8, 'round', 0xff4fa3, 0xf2c230], speed: 7.5, pops: [1, 5],
    path: Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * Math.PI * 2; return [Math.cos(a) * 9.5, 4 + Math.sin(a) * 9.5]; }) }, // round the plaza fountain
  { name: 'Juniper', look: [0xc87a4a, 0xf4d8b8, 'long', 0x9fdcef, 0x1d1b22], speed: 7, pops: [1, 2, 3, 4], kick: true,
    path: [[-2805, 62], [-2805, 52], [-2805, 42], [-2805, 32], [-2805, 22], [-2805, 12], [-2805, 1], [-2798, 1], [-2798, 62]] }, // Rust Flats: the drive-in humps
  { name: 'Sable', look: [0x2a2530, 0xe8d8b0, 'round', 0xf2c230, 0x3ad1a0], speed: 8, pops: [2],
    path: [[-2616, 95], [-2576, 95], [-2576, 103], [-2616, 103]], y: 7 }, // Rust Flats: Gutter Garage roof
  { name: 'Clove', look: [0xb8b0c8, 0xf3ece4, 'long', 0xff8a2f, 0x6fb8d8], speed: 7, pops: [0, 3],
    path: [[24, -10], [24, 10], [42, 10], [42, -10]] }, // the skatepark floor
  { name: 'Marlo', look: [0x3a8ab8, 0xe8f4f8, 'round', 0xf2c230, 0xff4fa3], speed: 7.5, pops: [2, 7],
    path: Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return [980 + Math.cos(a) * 9.5, 164 + Math.sin(a) * 9.5]; }) }, // Saltwater Pier: the Sea Bowl
  { name: 'Wren', look: [0xe8c8a0, 0xfff8ec, 'long', 0x2f8a8a, 0xf4f1ea], speed: 8, pops: [1, 3], kick: true,
    path: [[968, 120], [1000, 120], [1000, 140], [968, 140]] }, // Saltwater Pier: the plaza
  { name: 'Dusty', look: [0xc8865a, 0xf8e8d0, 'round', 0xff8a2f, 0x2a2530], speed: 8.5, pops: [1, 4],
    path: [[1812, -184], [1860, -184], [1866, -171], [1860, -158], [1812, -158], [1808, -171]] }, // Coyote Dam: the reservoir floor
  { name: 'Teddy', look: [0x8a6a4a, 0xf0dcc0, 'long', 0x3ff2d6, 0xb8433a], speed: 7, pops: [0, 2], kick: true,
    path: [[1762, -150], [1796, -150], [1796, -142], [1762, -142]] }, // Coyote Dam: the gas station forecourt
  { name: 'Bodhi', look: [0x5a7a3a, 0xf0e8d0, 'long', 0xff4fa3, 0x1d1b22], speed: 9, pops: [1],
    path: [[-972, -127], [-1050, -127], [-1050, -135], [-972, -135]] }, // Mission Hill: bombing the hill
  { name: 'Ines', look: [0xb85a6a, 0xfff0e8, 'round', 0x3ff2d6, 0xf2c230], speed: 7, pops: [0, 2],
    path: [[-1052, -82], [-982, -82], [-982, -94], [-1052, -94]] }, // Mission Plaza
  { name: 'Cass', look: [0x4a4a5a, 0xe8e0d8, 'long', 0xff8a2f, 0x3ad1a0], speed: 9, pops: [0, 2], kick: true,
    path: [[-1800, 129], [-1880, 129], [-1880, 134], [-1800, 134]] }, // Junction Yard: the yard road
  { name: 'Brakes', look: [0x8a3a2a, 0xf4e8dc, 'round', 0x2f8a8a, 0xffd23f], speed: 7, pops: [1],
    path: [[-1876, 109], [-1810, 109], [-1810, 113], [-1876, 113]], y: 1.1 }, // Junction Yard: the island platform
];

const FLOCKS = [[6, 14, 0], [-16, -28, 0], [-2800, 31, 0], [-2678, 154, 0], [-2574, 9, 0], [-80, 70, 0], [-2632, 97, 3.5], [990, 74, 1.2], [1030, 112, 0], [1092, 120, 1.4], [1784, -140, 0], [1848, -110, 0], [1885, -170, 3], [-1030, -70, -14], [-1077, -175, -9.5], [-1060, -176, -14], [-1846, 133, 0], [-1852, 99, 4.2], [-1850, 172, 1.2]];

export class CityLife {
  constructor(game) {
    this.g = game; this.scene = game.scene; this.cw = game.world;
    this.locals = []; this.birds = []; this.t = 0;
    this.gi = { y: 0, col: null, normal: V3(0, 1, 0) };
  }
  build() {
    for (const L of LOCALS) {
      const md = localModel(...L.look); this.scene.add(md.g);
      const pts = L.path.map(([x, z]) => V3(x, 0, z));
      const segs = pts.map((p, i) => p.distanceTo(pts[(i + 1) % pts.length]));
      const total = segs.reduce((a, b) => a + b, 0);
      this.locals.push({ ...L, md, pts, segs, total, s: Math.random() * total, y: L.y ?? 0, hop: 0, hopT: -1, flip: 0, duck: 0, missCD: 0, lastSeg: -1 });
    }
    // pigeons: body, left wing, right wing as instanced meshes
    const n = FLOCKS.length * 7;
    const body = new THREE.SphereGeometry(0.11, 8, 6); body.scale(1, 0.85, 1.5);
    const wing = new THREE.PlaneGeometry(0.22, 0.12); wing.translate(0.11, 0, 0); wing.rotateX(-Math.PI / 2);
    this.bodyM = new THREE.InstancedMesh(body, toon(0x8a8aa0), n);
    this.wingL = new THREE.InstancedMesh(wing, new THREE.MeshLambertMaterial({ color: 0x6a6a80, side: THREE.DoubleSide }), n);
    this.wingR = new THREE.InstancedMesh(wing.clone().rotateZ(Math.PI), this.wingL.material, n);
    for (const m of [this.bodyM, this.wingL, this.wingR]) { m.frustumCulled = false; this.scene.add(m); }
    let k = 0;
    FLOCKS.forEach(([fx, fz, fy], f) => {
      for (let i = 0; i < 7; i++, k++) {
        const a = i / 7 * Math.PI * 2 + f, r = 0.8 + (i % 3) * 0.7;
        const home = V3(fx + Math.cos(a) * r, fy, fz + Math.sin(a) * r);
        this.birds.push({ home, p: home.clone(), v: V3(0, 0, 0), yaw: Math.random() * 6.28, st: 'idle', t: Math.random() * 3, flock: f });
      }
    });
    this.flockCD = FLOCKS.map(() => 0);
  }
  update(dt) {
    if (!this.locals.length) return;
    this.t += dt;
    const P = this.g.player, pp = P.pos, hs = P.speedH || 0;
    const combo = this.g.combo;
    // ---- locals
    for (const L of this.locals) {
      L.s = (L.s + L.speed * dt * (L.duck > 0 ? 0.6 : 1)) % L.total;
      // locals in another district (or far across this one) keep rolling their loop but aren't posed or drawn
      const far = Math.abs(L.pts[0].x - pp.x) > 260;
      L.md.g.visible = !far; if (far) { L.gy = undefined; continue; }
      let s = L.s, i = 0; while (s > L.segs[i]) { s -= L.segs[i]; i++; }
      const a = L.pts[i], b = L.pts[(i + 1) % L.pts.length], u = s / L.segs[i];
      const x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u;
      // pop at the start of marked segments
      if (i !== L.lastSeg) { L.lastSeg = i; if (L.pops.includes(i) && L.hopT < 0) { L.hopT = 0; L.flip = L.kick ? 1 : 0; } }
      let gy = L.y ? L.y : this.cw.ground(x, z, (L.gy ?? 0) + 1.2, this.gi).y;
      L.gy = L.gy === undefined ? gy : L.gy + (gy - L.gy) * Math.min(1, dt * 14);
      let hop = 0;
      if (L.hopT >= 0) { L.hopT += dt; const h = L.hopT / 0.62; hop = 1.3 * 4 * h * (1 - h); if (h >= 1) { L.hopT = -1; hop = 0; } }
      // duck out of the player's way
      const dx = pp.x - x, dz = pp.z - z, d = Math.hypot(dx, dz);
      if (d < 3 && Math.abs(pp.y - L.gy) < 2 && L.hopT < 0 && L.duck <= 0) { L.hopT = 0; L.duck = 1.2; L.flip = 0; }
      L.duck -= dt; L.missCD -= dt;
      if (d < 1.7 && hs > 6 && combo.active && L.missCD <= 0 && Math.abs(pp.y - L.gy) < 2.5) { combo.add('Close Call', 75); L.missCD = 3; }
      const g = L.md.g; g.position.set(x, L.gy + hop, z);
      g.visible = d < 95; // a skater the size of a thumbnail across the city isn't worth ~3k triangles a frame
      g.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
      L.md.board.rotation.z = L.flip && L.hopT >= 0 ? (L.hopT / 0.62) * Math.PI * 2 : 0;
      L.md.rider.position.y = L.hopT >= 0 ? 0.05 + Math.sin(L.hopT / 0.62 * Math.PI) * 0.1 : -0.06 + Math.sin(this.t * 3 + L.total) * 0.02;
      L.md.rider.rotation.z = Math.sin(this.t * 1.7 + L.total) * 0.06;
    }
    // ---- pigeons
    this.flockCD = this.flockCD.map((c) => c - dt);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = V3(1, 1, 1), pos = V3(0, 0, 0);
    let k = 0;
    for (const B of this.birds) {
      // a flock in another district (or far across this one) isn't drawn at all: the instances are packed
      // with only the near birds, so the far ones cost no triangles
      if (Math.abs(B.home.x - pp.x) > 260) continue;
      B.t += dt;
      const dx = B.p.x - pp.x, dz = B.p.z - pp.z, d = Math.hypot(dx, dz);
      if (B.st === 'idle' && d < 4.5 && hs > 1.5 && Math.abs(pp.y - B.p.y) < 3) {
        // scare the whole flock
        for (const o of this.birds) if (o.flock === B.flock && o.st === 'idle') {
          o.st = 'fly'; o.t = 0; const ox = o.p.x - pp.x, oz = o.p.z - pp.z, od = Math.hypot(ox, oz) || 1;
          o.v.set(ox / od * (3 + Math.random() * 2), 5 + Math.random() * 2, oz / od * (3 + Math.random() * 2));
        }
        if (this.flockCD[B.flock] <= 0) { this.flockCD[B.flock] = 8; if (combo.active) combo.add('Scatter', 50); this.g.audio?.noise?.(0.25, 2400, 0.08, 'bandpass'); }
      }
      let flap = 0;
      if (B.st === 'idle') {
        B.p.y = B.home.y + (Math.sin(B.t * 5) > 0.92 ? -0.03 : 0); // peck
        if (Math.sin(B.t * 0.7 + B.home.x) > 0.98) B.yaw += dt * 3;
      } else if (B.st === 'fly') {
        B.v.y -= 1.5 * dt; B.p.addScaledVector(B.v, dt); flap = Math.sin(B.t * 30) * 0.9;
        B.yaw = Math.atan2(B.v.x, B.v.z);
        if (B.t > 5) { B.st = 'home'; B.t = 0; }
      } else { // glide back and land
        const tx = B.home.x - B.p.x, ty = B.home.y - B.p.y, tz = B.home.z - B.p.z, td = Math.hypot(tx, ty, tz);
        if (td < 0.15) { B.p.copy(B.home); B.st = 'idle'; B.t = 0; }
        else { const sp = Math.min(td, 6 * dt); B.p.x += tx / td * sp; B.p.y += ty / td * sp; B.p.z += tz / td * sp; B.yaw = Math.atan2(tx, tz); flap = Math.sin(B.t * 18) * 0.6; }
      }
      pos.set(B.p.x, B.p.y + 0.1, B.p.z);
      e.set(0, B.yaw, 0); q.setFromEuler(e); m4.compose(pos, q, sc); this.bodyM.setMatrixAt(k, m4);
      e.set(0, B.yaw, B.st === 'idle' ? -1.2 : flap); q.setFromEuler(e); m4.compose(pos, q, sc); this.wingL.setMatrixAt(k, m4);
      e.set(0, B.yaw, B.st === 'idle' ? 1.2 : -flap); q.setFromEuler(e); m4.compose(pos, q, sc); this.wingR.setMatrixAt(k, m4);
      k++;
    }
    for (const m of [this.bodyM, this.wingL, this.wingR]) { m.count = k; m.instanceMatrix.needsUpdate = true; }
  }
}
