// LOOSE THINGS: what's lying about, and goes flying when you hit it. Cones, boxes, tins, buckets, melons, beach balls,
// flowerpots, tyres and luggage. Kip, Moxie and the scrap van all send them; they bounce, roll, settle, and get tidied
// away behind your back. They never stop a ride. Knocked over in the middle of a combo, each is worth a little.
import THREE from './three.js';
import { KitSet } from './folkparts.js';

const PI = Math.PI, box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 10, o = false) => new THREE.CylinderGeometry(a, b, h, n, 1, o), sph = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b), tor = (R, r, n = 14) => new THREE.TorusGeometry(R, r, 7, n);
// kind: [half height, radius, bounce, roll, sound]. Geometry is centred on the middle of the thing
const KIND = { cone: [0.3, 0.26, 0.35, 0.4, 'tok'], box: [0.24, 0.3, 0.15, 0, 'thud'], tin: [0.11, 0.09, 0.45, 1, 'tink'], bucket: [0.18, 0.18, 0.4, 0.8, 'tink'], melon: [0.17, 0.18, 0.3, 1.2, 'thud'], ball: [0.26, 0.27, 0.78, 1.6, 'boing'], pot: [0.2, 0.2, 0.2, 0.3, 'tok'], tyre: [0.13, 0.36, 0.5, 0.5, 'thud'], bag: [0.24, 0.26, 0.05, 0, 'thud'], case: [0.26, 0.28, 0.15, 0, 'thud'], bottle: [0.15, 0.07, 0.4, 1, 'tink'], chair: [0.38, 0.3, 0.25, 0, 'tok'] };
const NAMES = Object.keys(KIND);
const parts = () => [
  [1, [cyl(0.045, 0.19, 0.52, 10).translate(0, 0.02, 0), 0xff7a1a], [cyl(0.092, 0.126, 0.12, 10).translate(0, 0.02, 0), 0xfffaf0], [box(0.46, 0.05, 0.46).translate(0, -0.275, 0), 0xe0601a]],
  [2, [box(0.56, 0.44, 0.48), 0xc89a62], [box(0.57, 0.445, 0.07), 0xe8d0a0], [box(0.16, 0.12, 0.49).translate(0.14, 0.02, 0), 0xf4ead4]],
  [3, [cyl(0.085, 0.085, 0.21, 10), 0xd84a3a], [cyl(0.088, 0.088, 0.08, 10, true), 0xfff3dc], [cyl(0.08, 0.08, 0.215, 10), 0xc8ccd4]],
  [4, [cyl(0.19, 0.14, 0.34, 12, true), 0x5a8ac8], [cyl(0.14, 0.14, 0.02, 12).translate(0, -0.165, 0), 0x4a78b0], [tor(0.19, 0.016).rotateX(PI / 2).translate(0, 0.17, 0), 0xdfe6f0]],
  [5, [sph(0.17, 12, 8).scale(1, 0.92, 1.12), 0x3f8a48], ...[0, 1, 2].map((i) => [tor(0.166, 0.012, 16).scale(1, 0.93, 1.13).rotateY(i * PI / 3), 0x8ac85a]), [cyl(0.012, 0.016, 0.05, 5).translate(0, 0.17, 0), 0x6a5a3a]],
  [6, [sph(0.265, 14, 9), 0xfff6e4], ...[0, 1, 2].map((i) => [new THREE.SphereGeometry(0.269, 5, 9, i * 2.094, 1.047), [0xff4fa3, 0x35d6e8, 0xffd23f][i]])],
  [7, [cyl(0.17, 0.12, 0.24, 10).translate(0, -0.08, 0), 0xc8643a], [tor(0.165, 0.022).rotateX(PI / 2).translate(0, 0.04, 0), 0xb85630], [cyl(0.15, 0.15, 0.01, 10).translate(0, 0.045, 0), 0x4a3426], ...[0, 1, 2, 3, 4].map((i) => [sph(0.075, 7, 5).translate(Math.sin(i * 1.257) * 0.08, 0.14 + (i % 2) * 0.05, Math.cos(i * 1.257) * 0.08), i % 2 ? 0x5fa04a : [0xff6fae, 0xffd23f, 0xff8a4a][i % 3]])],
  [8, [tor(0.25, 0.115, 16).rotateX(PI / 2), 0x25222c], [cyl(0.15, 0.15, 0.1, 12, true), 0x3a3642]],
  [9, [sph(0.25, 9, 7).scale(1, 0.94, 0.95).translate(0, -0.02, 0), 0x35343f], [new THREE.ConeGeometry(0.09, 0.14, 6).translate(0, 0.24, 0), 0x2a2932], [tor(0.05, 0.016, 8).rotateX(PI / 2).translate(0, 0.19, 0), 0xffd23f]],
  [10, [box(0.62, 0.46, 0.2), 0x8a4a3a], ...[-0.2, 0.2].map((x) => [box(0.05, 0.47, 0.21).translate(x, 0, 0), 0xd8b070]), [box(0.18, 0.05, 0.04).translate(0, 0.255, 0), 0x3a2a24]],
  [11, [cyl(0.06, 0.06, 0.19, 9).translate(0, -0.05, 0), 0x3f9a6a], [cyl(0.022, 0.05, 0.08, 8).translate(0, 0.085, 0), 0x3f9a6a], [cyl(0.026, 0.026, 0.03, 8).translate(0, 0.138, 0), 0xffd23f], [cyl(0.062, 0.062, 0.07, 9, true).translate(0, -0.05, 0), 0xfff3dc]],
  [12, [box(0.44, 0.045, 0.42).translate(0, 0.04, 0), 0x3fa8c8], [box(0.44, 0.34, 0.04).translate(0, 0.24, -0.2).rotateX(-0.1), 0x3fa8c8], ...[[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].map(([x, z]) => [cyl(0.018, 0.018, 0.42, 5).translate(x, -0.17, z), 0xd8dde4])],
];
// where they are: [kind, x, z, how high to look for the ground, stacked on the one before?]
export const LOOSE = [
  // the market
  ['box', -52.6, -3.5], ['box', -52.0, -3.7], ['box', -52.4, -3.55, 3, 1], ['melon', -57.4, -1.0], ['melon', -57.8, -1.3], ['melon', -57.5, -1.6], ['box', -46.8, -3.6], ['bucket', -46.3, -3.0], ['bottle', -41.6, -0.8], ['bottle', -41.3, -1.1],
  // the plaza and Shop Row
  ['tin', -9.8, -12.9], ['bag', 12.6, 7.8], ['box', 15.9, 8.4], ['tin', 16.2, 24.4], ['ball', 3.4, 20.6], ['chair', -20.6, 12.6], ['pot', -31.4, -34.8], ['pot', -30.8, -34.9], ['pot', 29.4, -34.8], ['pot', 42.6, -34.8], ['box', -26.6, -33.8], ['bag', -24.4, -38.2], ['bag', -23.8, -38.6], ['tin', -24.8, -39.2], ['bag', 23.4, -39.4], ['box', 24.6, -40], ['bottle', 24.2, -38.6],
  // the skatepark's edge and the court
  ['tin', 37.6, -16.6], ['bottle', 40.6, -16.4], ['cone', 27.6, -16.2], ['ball', 33.6, 33.8], ['bottle', 32.8, 26.2],
  // Gutter Street, the bus stop, Rust Avenue
  ['cone', -78, 35.4], ['cone', -76.4, 35.7], ['cone', -74.8, 35.3], ['case', -40.4, 32.4], ['bag', -29.6, 27.6], ['bag', -30.4, 27.9], ['box', -31.2, 27.5], ['tin', -12.6, 32.2], ['tyre', -101.6, 22], ['tyre', -101.6, 22.1, 3, 1], ['tyre', -102.2, 23.4], ['pot', -121.8, -24.6], ['pot', -121.9, -27.4], ['bucket', -120.8, -27], ['cone', -104.4, -36], ['cone', -104.2, -34.2],
  // Lot 9 and the canal road
  ['cone', -63.4, -41.2], ['cone', -65, -41.4], ['box', -61.6, -37.4], ['tyre', -57, -55], ['cone', -20.6, -51.4], ['cone', -18.8, -51.6], ['box', 27.6, -51.6], ['box', 28.3, -51.4], ['bag', 45.6, -51.5],
  // the diner, the drive-in, the rail yard
  ['bag', 50.4, 56.4], ['bag', 50.0, 55.6], ['box', 50.3, 58.2], ['bottle', 60.6, 49.6], ['chair', 68.2, 60.6], ['tin', -67.6, 104], ['box', -66.2, 104.2], ['case', 78.6, 105.5], ['box', 86.4, 104.9], ['box', 87.2, 105.1], ['bucket', 91.4, 105.4],
  // the Deep End's deck
  ['ball', 102.8, 76.4], ['chair', 82, 66], ['bucket', 104.8, 82.6],
  // Saltwater Pier
  ['ball', 1021, 121], ['ball', 1043, 143], ['bucket', 1034.4, 148], ['bucket', 1036.8, 147.4], ['chair', 987.6, 92.6], ['chair', 989.2, 93.2], ['tin', 991, 94], ['bucket', 1095.4, 120.6, 9], ['box', 1094.8, 126.4, 9], ['bottle', 1024, 116.2], ['ball', 1050, 100],
  // Coyote Dam
  ['tyre', 1791.6, -164.6], ['tyre', 1791.6, -164.5, 3, 1], ['tyre', 1792.6, -163.6], ['tin', 1775, -163], ['bucket', 1793.2, -169.4], ['cone', 1812, -122.8], ['cone', 1814, -122.7], ['case', 1799.2, -121.4], ['ball', 1859, -98.5], ['chair', 1866.8, -92.8], ['bottle', 1846.6, -107.4],
  // Mission Hill
  ['pot', -1100.4, -96], ['pot', -1100.6, -94.6], ['pot', -1052.6, -96.8], ['melon', -1014, -96.4], ['melon', -1014.7, -96.7], ['box', -1015.4, -96.5], ['ball', -1040, -80], ['bottle', -1041.2, -171.4], ['pot', -1068.6, -166.6],
  // the Galleria, and Rust Flats
  ['box', -96.6, -13.6], ['box', -96.4, -12.9], ['bucket', -96.4, 15.4], ['tin', -72.6, -13.8], ['bag', -61, -24.6], ['ball', -69.4, 14.6],
  ['tyre', -2606, 111.6], ['tyre', -2606, 111.7, 3, 1], ['tyre', -2607.2, 112.4], ['cone', -2577, 141], ['cone', -2577, 139], ['cone', -2577, 137], ['tin', -2570, 128.6], ['ball', -2637, 64.6], ['chair', -2791.4, 7], ['chair', -2787.2, 9.2], ['bucket', -2591, 42.6], ['box', -2590, 42],
  // Junction Yard
  ['case', -1867, 111.8, 6], ['case', -1833.8, 111.9, 6], ['case', -1833.1, 111.8, 6], ['box', -1822, 111.6, 6], ['tyre', -1890, 148], ['box', -1804.6, 141], ['box', -1805.2, 142], ['box', -1804.9, 141.5, 3, 1], ['tin', -1852, 171.4, 6], ['bag', -1886, 171, 6],
];
const DRAW = 46, PTS = 15;

export class Loose {
  constructor(game) {
    this.g = game; this.set = new KitSet(game.scene, parts(), 24, !game.low); this.max = 60;
    let r = 11; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280); this._n = { normal: new THREE.Vector3() }; this.list = [];
    for (const [kind, x, z, top = 3, on = 0] of LOOSE) { const K = KIND[kind], y = (on ? this.list[this.list.length - 1].home.y + this.list[this.list.length - 1].K[0] : this.floor(x, z, top)) + K[0], q = new THREE.Quaternion().setFromAxisAngle(UP, rnd() * 6.28); this.list.push({ kind, k: NAMES.indexOf(kind) + 1, K, top, home: new THREE.Vector3(x, y, z), hq: q.clone(), p: new THREE.Vector3(x, y, z), v: new THREE.Vector3(), q, w: new THREE.Vector3(), awake: false, hit: 0, moved: 0 }); }
    this._m = new THREE.Matrix4(); this._s = new THREE.Vector3(1, 1, 1); this._q = new THREE.Quaternion(); this._a = new THREE.Vector3(); this.kicked = 0;
  }
  floor(x, z, top) { return this.g.world.ground(x, z, top, this._n).y; }
  shove(b, vx, vz, up, from) {
    b.awake = true; b.still = 0; b.moved = 0; b.v.set(vx, up, vz); b.w.set(vz * 1.1 + (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 7, -vx * 1.1 + (Math.random() - 0.5) * 6); b.hit = 0.5; const A = this.g.audio, s = b.K[4], d = b.dd > 900 ? 0 : 1; if (d) { if (s === 'tink') { A.tone(1500, 1250, 0.09, 'triangle', 0.09); A.tone(2300, 2000, 0.06, 'square', 0.03); } else if (s === 'boing') A.tone(220, 420, 0.16, 'sine', 0.16); else if (s === 'tok') { A.tone(420, 260, 0.06, 'square', 0.06); A.noise(0.05, 1200, 0.1); } else A.noise(0.1, 340, 0.24, 'lowpass'); }
    if (from === 'kip') { this.kicked++; const c = this.g.combo; if (c.active && c.list?.length) c.add('Knock-About', PTS, 0.15); this.g.input.rumble?.(0.08, 0.12, 40); if (b.kind === 'box' || b.kind === 'pot') this.g.fx.dust?.(b.p.clone(), 3); }
  }
  update(dt) {
    const g = this.g, P = g.player, kp = P.pos, M = g.moxie, cam = g.camera.position, van = g.traffic?.pos, hv = Math.hypot(P.vel.x, P.vel.z), quiet = g.cine?.on; let n = 0; this.set.start(); const far = this._far ||= []; far.length = 0;
    for (const b of this.list) {
      const cx = cam.x - b.p.x, cz = cam.z - b.p.z; b.dd = cx * cx + cz * cz; if (b.dd > 14400) { if (b.awake || b.moved > 0) this.reset(b); continue; } b.hit -= dt;
      if (!quiet && b.hit <= 0) {
        const dx = b.p.x - kp.x, dz = b.p.z - kp.z, R = b.K[1] + 0.42, d2 = dx * dx + dz * dz;
        if (d2 < R * R && b.p.y > kp.y - 0.35 && b.p.y < kp.y + 1.5 && P.state !== 'grind') { const d = Math.sqrt(d2) || 0.01, spin = P.spinT > 0 ? 7 : 0; if (hv > 1.2 || spin) { const f = Math.min(1.25, 0.85 + hv * 0.03), sd = (dx * P.vel.z - dz * P.vel.x > 0 ? 1 : -1) * Math.min(4, 1 + hv * 0.3) / (hv || 1); // and off to the side it was hit on, clear of the line
          this.shove(b, P.vel.x * f + dx / d * (1.6 + spin) + P.vel.z * sd, P.vel.z * f + dz / d * (1.6 + spin) - P.vel.x * sd, 1.6 + Math.min(4.2, hv * 0.32) + spin * 0.4, 'kip'); } else { b.p.x += dx / d * (R - d); b.p.z += dz / d * (R - d); } }
        else if (!M.away && M.state !== 'ridden' && M.state !== 'carried') { const mx = b.p.x - M.pos.x, mz = b.p.z - M.pos.z, r2 = b.K[1] + 0.5; if (mx * mx + mz * mz < r2 * r2 && Math.abs(b.p.y - M.pos.y) < 0.9 && M.vel.length() > 2.5) this.shove(b, M.vel.x * 0.8, M.vel.z * 0.8, 2.2, 'moxie'); }
        if (van && b.hit <= 0 && Math.abs(b.p.x - van.x) < 2.4 && Math.abs(b.p.z - van.z) < 2.4) this.shove(b, (b.p.x - van.x) * 2.5, (b.p.z - van.z) * 2.5, 3.2, 'van');
      }
      if (b.awake) this.fly(b, dt); else if (b.moved > 0) { b.moved += dt; if (b.moved > 26 && b.dd > 700) this.reset(b); }
      if (b.dd > DRAW * DRAW) continue; if (b.dd > 196) far.push(b); else if (n < this.max) { this.set.put(b.k, this._m.compose(b.p, b.q, this._s), undefined, undefined, true); n++; }
    }
    for (const b of far) if (n < this.max) { this.set.put(b.k, this._m.compose(b.p, b.q, this._s)); n++; } this.set.finish(); this.visible = n;
  }
  reset(b) { b.p.copy(b.home); b.q.copy(b.hq); b.awake = false; b.moved = 0; b.v.set(0, 0, 0); }
  fly(b, dt) {
    const [hh, r, bounce, roll] = b.K, v = b.v; v.y -= 17 * dt; const sp = Math.hypot(v.x, v.z); if (sp > 0.5) { const L = sp * dt + r, hit = this.g.world.raycast?.(b.p, this._a.set(v.x / sp, 0, v.z / sp), L); if (hit != null && hit < L) { // off a wall: turn back the way it came, a bit sideways
      const t = v.x; v.x = -v.x * 0.45 + v.z * 0.15; v.z = -v.z * 0.45 - t * 0.15; } }
    b.p.addScaledVector(v, dt); const gy = this.floor(b.p.x, b.p.z, b.p.y + 0.35), low = b.up > 0.6 || roll > 0.9 ? hh : Math.min(hh, r); if (b.p.y < gy + low) { b.p.y = gy + low; if (v.y < -1.6) { v.y = -v.y * bounce; if (v.y > 1 && b.dd < 400) this.g.audio.noise(0.05, 700, Math.min(0.08, v.y * 0.02)); } else v.y = 0; const f = Math.exp(-dt * (roll > 0.9 ? 0.7 : 3.4)); v.x *= f; v.z *= f; if (roll > 0.9) b.w.set(v.z / r, b.w.y * f, -v.x / r); else b.w.multiplyScalar(Math.exp(-dt * 6)); if (sp < 0.3 && Math.abs(v.y) < 0.4) b.still = (b.still || 0) + dt; }
    const w = b.w.length(); if (w > 0.05) b.q.premultiply(this._q.setFromAxisAngle(this._a.copy(b.w).divideScalar(w), w * dt)); if (b.still > 0.12 && roll < 0.9) { // settle flat, on its side or its base, whichever is nearer
      const u = this._a.set(0, 1, 0).applyQuaternion(b.q), up = Math.abs(u.y) > 0.72, to = up ? new THREE.Vector3(0, Math.sign(u.y), 0) : new THREE.Vector3(u.x, 0, u.z).normalize(); b.up = up ? 1 : 0; this._q.setFromUnitVectors(u.clone().normalize(), to); b.q.slerp(this._q.multiply(b.q), Math.min(1, dt * 12)); }
    if (b.still > 0.7 || b.p.y < -30) { b.awake = false; b.moved = 0.01; v.set(0, 0, 0); if (b.p.y < -30) this.reset(b); }
  }
}
const UP = new THREE.Vector3(0, 1, 0);
