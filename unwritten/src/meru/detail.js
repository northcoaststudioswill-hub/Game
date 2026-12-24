// Ahn-Meru's finer things: small things left here, and what the place does when he comes by.
//
//  - Down the cleft, a line at hip height worn into both walls: hands. The one on the right going down is deep; the
//    one on the other side, the right coming back, is not as deep.
//  - In dome 1, against the wall, pieces of its fallen shell laid out side by side in the curve they stood in, strokes
//    scratched in each for its place. A little way back along the loop, a yoke set down with two baskets of pit clay
//    gone hard in them. (With the sledge in the Clay Pits these belong together: somebody was mending the dome.)
//  - The spire floor carries the Setter's rounds: the prints of three feet, over and over, in rings.
//  - Dome 1 is still a chamber, half of it. He walks in and stops, and a breath later it gives him back his own
//    last steps, from the far wall.
//  - The fallen top of the spire is laid in bands, and each has its note: he walks along it and they sound under
//    him, going up toward the tip.
//  - When the Setter has settled (life.onArenaWon), the rows it set hold a low heat at night, as ware does in a kiln
//    that has been let go out: it comes and goes slowly along them, and the cones go to it (life.warmAt).
//
//  - By the outer doors of the two whole domes the loop goes round (3 and 2), what their households kept there: a stone hung
//    on two cords, to be sounded before going in (each dome its own note, and the dome holds it a while behind the sand; a hard
//    gust knocks it by itself, faintly); at
//    dome 3 a wall bench with pots set out on it to dry, never fired, and a jar sunk by the door; at dome 2 a hearth, cold.
//
// Small things to look at: 'meru-laid', 'meru-yoke', 'meru-pots', the door stones 'meru-stone3' and 'meru-stone2'; and
// 'meru-hand' in the cleft.

import * as THREE from 'three';
import { smoothstep, clamp, lerp } from '../core/math.js';
import { A } from './plan.js';
import { DOMES, groundAt, logAlong, logPerp, crestY, topW, TOP_A, LOG } from './level/ground.js';
import { CLEFT, cleftPoint, cleftFloorY, cleftNear } from './level/cleft.js';
import { outDoor } from './level/scenery.js';
import { ROW } from '../world/strata.js';
import { Marks, Bits, bowlGeo, hash } from '../descent/detail/kit.js';

const HAND = new THREE.Color('#4d3c30'), SCORE = new THREE.Color('#33291f'), DENT = new THREE.Color('#54432f');
const WOOD = '#6b5440', BASKET = '#9a7f55', CLAY = '#94604a', ROPE = '#a8946f';
const PENTA = [0, 2, 4, 7, 9];

export class MeruDetail {
  constructor(world, level, life) {
    this.world = world; this.level = level; this.life = life; this._game = null; this._v = new THREE.Vector3(); this._won = false; this._band = -1;
    this._walk = 0; this._still = 0; this._echo = -1; this._steps = 0; this._pace = 2; this._warmT = 0;
    this.group = new THREE.Group(); this.group.name = 'meru-finer'; level.near.add(this.group);
    const M = new Marks(), B = new Bits();
    this._hands(M); this._laid(M); this._yoke(B); this._rounds(M); this._yards(M, B);
    this.group.add(M.mesh('meru-marks'), B.mesh('meru-bits'));
    life.onArenaWon.push(() => { if (!this._won) { this._won = true; this._glowBuild(); } });
  }

  _hands(M) {
    const at = (x, z) => this.world.collision.terrain(x, z), s0 = CLEFT[1].s + 1.5, s1 = CLEFT[3].s + 0.5;
    this.hand = new THREE.Vector3();
    for (const [side, w, a] of [[1, 0.15, 0.62], [-1, 0.1, 0.34]]) {
      let run = [], ns = [];
      for (let s = s0; s <= s1; s += 0.22) {
        const [x, z, hd] = cleftPoint(s), rx = -Math.cos(hd) * side, rz = Math.sin(hd) * side, fy = lerp(cleftFloorY(s0 - 0.6), cleftFloorY(s1 + 0.3), (s - s0) / (s1 - s0)) + 1.02;
        let lo = 0.8, hi = 5; for (let i = 0; i < 46; i++) { const o = 0.8 + i * 0.1; if (at(x + rx * o, z + rz * o) > fy) { hi = o; lo = o - 0.1; break; } }
        if (hi > 4.9) continue;
        for (let i = 0; i < 7; i++) { const m = (lo + hi) / 2; if (at(x + rx * m, z + rz * m) > fy) hi = m; else lo = m; }
        run.push([x + rx * (lo - 0.02), fy, z + rz * (lo - 0.02)]); ns.push([-rx, 0, -rz]);
      }
      if (run.length < 4) continue;
      M.strip(run, w, HAND, a, { n: (i) => ns[i] }); M.strip(run, w * 0.4, HAND, a * 0.7, { n: (i) => ns[i] });
      if (side === 1) { const m = Math.floor(run.length * 0.45); this.hand.set(run[m][0] + ns[m][0] * 0.6, run[m][1], run[m][2] + ns[m][2] * 0.6); }
    }
  }

  _laid(M) {
    for (const p of this.level.laid) {
      if (!p.n) continue;
      const tx = Math.cos(p.a), tz = -Math.sin(p.a), ox = Math.sin(p.a), oz = Math.cos(p.a);
      for (let k = 0; k < p.n; k++) {
        const row = Math.floor(k / 5), u = (k % 5 - 2) * 0.024, v = 0.05 - row * 0.055, l = 0.02, y = p.y + 0.012;
        M.strip([[p.x + tx * u + ox * (v + l), y, p.z + tz * u + oz * (v + l)], [p.x + tx * u + ox * v, y, p.z + tz * u + oz * v], [p.x + tx * u + ox * (v - l), y, p.z + tz * u + oz * (v - l)]], 0.013, SCORE, 1, { ends: false });
      }
    }
    const q = this.level.laid[8]; this.laidAt = new THREE.Vector3(q.x - Math.sin(q.a) * 0.6, q.y + 0.5, q.z - Math.cos(q.a) * 0.6); this.laidLook = new THREE.Vector3(q.x, q.y, q.z);
  }

  _yoke(B) {
    const x0 = 306.6, z0 = 82.5, yaw = 0.5, ux = Math.sin(yaw), uz = Math.cos(yaw), y = (x, z) => groundAt(x, z);
    const ends = [-0.62, 0.62].map((t) => [x0 + ux * t, z0 + uz * t]);
    ends.forEach(([x, z], k) => {
      const g = y(x, z), p = [[0, 0], [0.17, 0], [0.21, 0.13], [0.23, 0.27], [0.215, 0.285], [0.19, 0.2], [0.0, 0.2]].map(([a, b]) => new THREE.Vector2(a + 1e-4, b));
      B.add(new THREE.LatheGeometry(p, 14), BASKET, x, g - 0.02, z, { ry: k, rz: k ? 0.03 : -0.05, vary: 0.2 });
      for (let i = 0; i < 7; i++) { const a = i * 2.4 + k, r = i ? 0.1 : 0; B.add(new THREE.IcosahedronGeometry(1, 0), CLAY, x + Math.cos(a) * r, g + 0.2 + (i ? 0 : 0.05), z + Math.sin(a) * r, { ry: a, rx: a * 2, sx: 0.085, sy: 0.06, sz: 0.075, vary: 0.16, seed: i }); }
      // the cords, let go slack over the rim
      B.cord([[x - uz * 0.2, g + 0.27, z + ux * 0.2], [x - uz * 0.3, g + 0.2, z + ux * 0.3], [x - uz * 0.33, g + 0.1, z + ux * 0.33], [x - uz * 0.35, g + 0.012, z + ux * 0.35], [x - uz * 0.44 + ux * 0.05, g + 0.012, z + ux * 0.44 + uz * 0.05], [x - uz * 0.46 + ux * 0.17, g + 0.012, z + ux * 0.46 + uz * 0.17]], 0.01, ROPE);
    });
    // the yoke itself, laid across both, its middle worn to a shoulder
    const g0 = y(...ends[0]) + 0.275, g1 = y(...ends[1]) + 0.275, P = (t) => [x0 + ux * t, g0 + (g1 - g0) * (t + 0.62) / 1.24 + 0.03 + 0.05 * Math.cos(t * 1.6), z0 + uz * t];
    for (const [a, b, r0, r1] of [[-0.86, -0.4, 0.024, 0.034], [-0.4, 0, 0.034, 0.03], [0, 0.4, 0.03, 0.034], [0.4, 0.86, 0.034, 0.024]]) B.rod(P(a), P(b), r0, r1, WOOD, 8);
    this.yoke = new THREE.Vector3(x0 - 0.15, y(x0, z0) + 0.4, z0 - 0.5); this.yokeLook = new THREE.Vector3(x0, y(x0, z0) + 0.25, z0);
  }

  /** What was kept by the outer doors of domes 3 and 2. */
  _yards(M, B) {
    const C = this.world.collision, BRICK = '#a58d70', RAW = '#b5a892', DARK = '#7d5a45', q0 = new THREE.Vector3(), V2 = (L) => L.map(([a, b]) => new THREE.Vector2(a + 1e-4, b));
    const frame = (k) => { const D = DOMES[k], a0 = outDoor(D); return { D, a0, at: (da, r) => [D.x + Math.sin(a0 + da) * r, D.z + Math.cos(a0 + da) * r] }; };
    const box = (w, h, d, e = 0.05) => { const g = new THREE.BoxGeometry(w, h, d, 3, 2, 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Y = P.getY(i), Z = P.getZ(i), n = (Math.abs(X) > w * 0.49) + (Math.abs(Y) > h * 0.49) + (Math.abs(Z) > d * 0.49), s = n === 3 ? 1.6 : n === 2 ? 1 : 0; P.setXYZ(i, X - Math.sign(X) * e * s * (Math.abs(X) > w * 0.49), Y - Math.sign(Y) * e * s * (Math.abs(Y) > h * 0.49), Z - Math.sign(Z) * e * s * (Math.abs(Z) > d * 0.49)); } g.computeVertexNormals(); return g; };
    // the door stones: a slab on two cords from two pegs in the wall
    this.stones = [];
    const slab = new Bits(); slab.add(box(0.62, 0.3, 0.075, 0.03), '#8d8a7c', 0, -0.62, 0, { vary: 0.2 }); slab.add(new THREE.CylinderGeometry(0.07, 0.07, 0.004, 14).rotateX(Math.PI / 2), '#c3b89e', 0, -0.62, 0.0385, { vary: 0.05 });
    for (const s of [-0.2, 0.2]) { slab.rod([s, 0, 0], [s, -0.5, 0], 0.011, 0.011, ROPE, 5); slab.add(new THREE.TorusGeometry(0.05, 0.012, 5, 10), ROPE, s, -0.5, 0, { ry: Math.PI / 2 }); }
    const m0 = slab.mesh('meru-door-stone'); this.level.detail.add(m0);
    for (const [k, da, f] of [[3, -0.27, 196], [2, 0.27, 261.6]]) {
      const F = frame(k), a = F.a0 + da, [wx, wz] = F.at(da, 7.0), g = groundAt(...F.at(da, 7.6)), y = g + 1.95, sx = Math.cos(a), sz = -Math.sin(a), ox = Math.sin(a), oz = Math.cos(a);
      for (const s of [-0.2, 0.2]) B.rod([wx + sx * s - ox * 0.3, y + 0.05, wz + sz * s - oz * 0.3], [wx + sx * s + ox * 0.36, y - 0.01, wz + sz * s + oz * 0.36], 0.035, 0.028, WOOD, 7);
      const m = k === 3 ? m0 : new THREE.Mesh(m0.geometry, m0.material); if (k !== 3) { m.name = m0.name; m.castShadow = m.receiveShadow = true; this.level.detail.add(m); }
      m.position.set(wx + ox * 0.31, y, wz + oz * 0.31); m.rotation.order = 'YXZ'; m.rotation.y = a;
      // its striker, on a flat stone under it
      const [tx, tz] = F.at(da * 1.25, 7.5), ty = groundAt(tx, tz); B.add(box(0.5, 0.34, 0.36, 0.05), '#9b907b', tx, ty + 0.05, tz, { ry: a + 0.1, vary: 0.16, seed: k }); B.rod([tx - sx * 0.15, ty + 0.245, tz - sz * 0.15], [tx + sx * 0.16, ty + 0.25, tz + sz * 0.16], 0.022, 0.017, WOOD, 6); B.add(new THREE.IcosahedronGeometry(0.05, 1), '#6f6a60', tx + sx * 0.17, ty + 0.26, tz + sz * 0.17);
      const L = new THREE.Vector3(wx + ox * 0.4, y - 0.62, wz + oz * 0.4), [px, pz] = F.at(da, 8.35); this.stones.push({ k, f, m, t: 9, look: L, in: new THREE.Vector3(F.D.x, F.D.y + 1.5, F.D.z), pos: new THREE.Vector3(px, groundAt(px, pz) + 0.8, pz) });
    }
    // dome 3: the bench along the wall, and the pots on it, biggest first
    {
      const F = frame(3), das = [0.31, 0.415, 0.52, 0.625], r = 7.28, tops = [];
      for (const [i, da] of das.entries()) { const [x, z] = F.at(da, r), y = groundAt(...F.at(da, 7.7)) + 0.42; tops.push(y); B.add(box(0.74, 0.9, 0.52, 0.045), i % 2 ? BRICK : '#9c856a', x, y - 0.45, z, { ry: F.a0 + da, vary: 0.14, seed: i + 2 }); }
      for (const i of [0, 2]) { const da = (das[i] + das[i + 1]) / 2, [x, z] = F.at(da, r), t = Math.max(tops[i], tops[i + 1]); C.addBox({ x, z, hx: 0.75, hz: 0.29, yaw: F.a0 + da, y0: t - 1.2, y1: t, walkable: false, climbable: false, blocksCamera: false, tag: 'meru' }); }
      const pot = (s, k) => new THREE.LatheGeometry(V2([[0, 0], [0.4, 0], [0.62, 0.22], [0.7, 0.55], [0.58, 0.9], [0.4, 1.06], [0.46, 1.2], [0.4, 1.2], [0.33, 1.05], [0.5, 0.8], [0.55, 0.5], [0, 0.12]].map(([a, b]) => [a * s * k, b * s])), 14);
      for (const [i, [da, s, k]] of [[0.285, 0.3, 0.92], [0.365, 0.26, 1.05], [0.44, 0.22, 0.95], [0.505, 0.17, 1.1], [0.555, 0.115, 1.15]].entries()) { const [x, z] = F.at(da, r + (i % 2 ? 0.05 : -0.03)); B.add(pot(s, k), i === 2 ? '#a99b84' : RAW, x, tops[Math.min(3, Math.max(0, Math.round((da - 0.31) / 0.105)))] - 0.006, z, { ry: i, rz: i === 1 ? 0.03 : 0, vary: 0.1, seed: i }); }
      { const [x, z] = F.at(0.607, r), y = tops[3]; B.add(bowlGeo(0.045, 0.045, 10), RAW, x, y, z, { vary: 0.08 }); this.pots = new THREE.Vector3(...[F.at(0.37, 8.6)].flatMap(([a, b]) => [a, tops[2] + 0.4, b])); this.potsLook = new THREE.Vector3(x, y, z); }
      // the damp they stood in as they dried, and the jar let into the ground on the other side of the door
      for (let i = 0; i < 3; i++) { const [x, z] = F.at(0.3 + i * 0.12, 7.95); M.spot(x, groundAt(x, z), z, 0.5, 0.35, DENT, 0.3, { soft: 0.7, seg: 12, seed: i + 5, at: groundAt }); }
      const [jx, jz] = F.at(-0.42, 7.75), jy = groundAt(jx, jz); B.add(new THREE.LatheGeometry(V2([[0.3, -0.2], [0.37, 0.06], [0.3, 0.26], [0.2, 0.34], [0.235, 0.42], [0.2, 0.425], [0.16, 0.34], [0.22, 0.1], [0, 0.05]]), 16), DARK, jx, jy, jz, { vary: 0.14 }); B.add(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 14), '#c9b48c', jx, jy + 0.27, jz, { vary: 0.1 });
      C.addCylinder({ x: jx, z: jz, r: 0.33, y0: jy - 0.4, y1: jy + 0.42, walkable: false, climbable: false, blocksCamera: false, tag: 'meru' });
    }
    // dome 2: the hearth before the door, and what they sat on
    {
      const F = frame(2), [hx, hz] = F.at(0.36, 10.1), ash = new THREE.Color('#8f887c'), soot = new THREE.Color('#2c2622');
      M.spot(hx, groundAt(hx, hz), hz, 0.95, 0.85, soot, 0.5, { soft: 0.75, seg: 16, seed: 4, at: groundAt }); M.spot(hx, groundAt(hx, hz) + 0.004, hz, 0.42, 0.38, ash, 0.8, { soft: 0.5, seg: 14, seed: 8, at: groundAt });
      for (let i = 0; i < 11; i++) { if (i === 4) continue; const t = i / 11 * 6.283, r = 0.56 + 0.05 * hash(i), x = hx + Math.cos(t) * r, z = hz + Math.sin(t) * r, s = 0.1 + 0.05 * hash(i * 3); B.add(new THREE.IcosahedronGeometry(1, 1), i % 3 ? '#6d6458' : '#84786a', x, groundAt(x, z) + s * 0.3, z, { ry: t, sx: s * 1.25, sy: s * 0.8, sz: s, vary: 0.2, seed: i }); }
      for (let i = 0; i < 4; i++) { const t = i * 1.3 + 0.4, x = hx + Math.cos(t) * 0.12, z = hz + Math.sin(t) * 0.12, g = groundAt(hx, hz); B.rod([x, g + 0.03, z], [x + Math.cos(t) * 0.26, g + 0.05 + 0.03 * i, z + Math.sin(t) * 0.26], 0.035, 0.02, '#2a2421', 6); }
      for (const [t, r, w] of [[F.a0 + 2.2, 1.5, 0.6], [F.a0 - 1.9, 1.45, 0.48]]) { const x = hx + Math.sin(t) * r, z = hz + Math.cos(t) * r, g = groundAt(x, z); B.add(box(w * 1.3, 0.62, 0.4, 0.06), '#a3967f', x, g, z, { ry: t, vary: 0.16, seed: w * 9 }); C.addBox({ x, z, hx: w * 0.65, hz: 0.2, yaw: t, y0: g - 0.4, y1: g + 0.31, climbable: false, blocksCamera: false, tag: 'meru' }); }
    }
    void q0;
  }

  /** A door stone struck: it swings and rings, and a breath later the dome behind it has the note, low, and keeps it. */
  _sound(s, k = 1) {
    s.t = 0; s.a = k; const S = this._game && this._game.sound; if (!S || !S.ready) return;
    const o = S._out(s.look, 0.75 * k); if (o) { S._noise(o, { dur: 0.025, type: 'bandpass', freq: 1900, q: 1.4, gain: 0.2, attack: 0.001 }); S._tone(o, { freq: s.f * 2, dur: 1.7, gain: 0.13, attack: 0.002 }); S._tone(o, { freq: s.f * 5.4, dur: 0.5, gain: 0.03, attack: 0.001 }); }
    const i = S._out(s.in, 0.8 * k); if (i) { S._tone(i, { t: 0.22, freq: s.f, dur: 4.6, gain: 0.13, attack: 0.5 }); S._tone(i, { t: 0.3, freq: s.f * 1.004, dur: 4.2, gain: 0.07, attack: 0.7 }); }
  }

  _rounds(M) {
    for (const [r, a0, a1, st] of [[12.3, 0.3, 5.1, 1.15], [15.9, 2.2, 6.9, 1.3], [18.3, -0.6, 1.7, 1.25]]) for (let a = a0, k = 0; a < a1; a += st / r, k++) {
      if (hash(k * 1.7 + r) < 0.22) continue;
      const x = A.x + Math.cos(a) * r, z = A.z + Math.sin(a) * r, al = 0.34 + 0.3 * hash(k + r * 3);
      for (let i = 0; i < 3; i++) { const t = a + i / 3 * Math.PI * 2 + 0.3, px = x + Math.cos(t) * 0.42, pz = z + Math.sin(t) * 0.42; M.spot(px, groundAt(px, pz), pz, 0.12, 0.12, DENT, al, { soft: 0.4, seg: 8, at: groundAt }); }
    }
  }

  /** The heat in the set rows: a soft round light on the floor at each piece's foot, one draw, built once he has won. */
  _glowBuild() {
    const S = this.life.rows.slots, n = S.length, pos = new Float32Array(n * 3), ph = new Float32Array(n * 2);
    S.forEach((s, i) => { pos[i * 3] = s.x; pos[i * 3 + 1] = s.y + 0.32; pos[i * 3 + 2] = s.z; ph[i * 2] = s.a * 2 + s.r * 0.4; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aPh', new THREE.BufferAttribute(ph, 2)); g.computeBoundingSphere();
    const U = this.U = { uT: { value: 0 }, uOn: { value: 0 } };
    const m = new THREE.PointsMaterial({ color: 0xff6a2a, size: 1.5, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute vec2 aPh; uniform float uT; uniform float uOn; varying float vG;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aPh.y * uOn * (0.42 + 0.34 * sin(uT * 0.35 - aPh.x) + 0.12 * sin(uT * 1.7 + aPh.x * 9.0));');
      s.fragmentShader = 'varying float vG;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nfloat gd = length(gl_PointCoord - 0.5) * 2.0; diffuseColor.a *= vG * 0.55 * pow(max(0.0, 1.0 - gd), 2.0);');
    };
    this.glow = new THREE.Points(g, m); this.glow.name = 'meru-row-heat'; this.glow.visible = false; this.glow.renderOrder = 6; this.group.add(this.glow);
    this._glowPh = ph;
    // where the cones go to it: the middle of the longest stretch of set pieces in each row
    this._warm = []; const by = new Map(); for (const s of S) { if (!by.has(s.row)) by.set(s.row, []); by.get(s.row).push(s); }
    for (const [row, L] of by) { let best = null, len = 0, run = []; for (const s of [...L, null]) { if (s && s.state === 'set') run.push(s); else { if (run.length > len) { len = run.length; best = run[run.length >> 1]; } run = []; } } if (best) this._warm.push([best.x, best.z, 'row' + row]); }
  }

  register(interactions, game) {
    this._game = game;
    const say = (id, pos, look, radius, prompt, title, text) => interactions.add({ id, position: pos, radius, prompt, enabled: true, onInteract: () => game.controller.startInteract(look, 1.1, () => { if (game.hud) game.hud.toast(title, text, 7); }) });
    say('meru-hand', this.hand, this.hand.clone(), 1.2, 'Lay a hand on the wall', 'A line in the wall', 'At the height of a hand the rock is worn smooth, in a line, all the way down. There is another on the other wall, for coming back. It is not as deep.');
    say('meru-laid', this.laidAt, this.laidLook, 1.5, 'Look at the pieces', 'Pieces laid out', 'Pieces of the dome\'s shell, laid side by side in the curve they stood in. Each has strokes scratched in it: one, two, three, on up to eleven. There is room left for the twelfth.');
    say('meru-yoke', this.yoke, this.yokeLook, 1.4, 'Look at the yoke', 'A yoke set down', 'A carrying yoke, laid across the two baskets it carried. The baskets are full of red clay, dried hard. There is no red clay in this ground. It was carried here to be used.');
    say('meru-pots', this.pots, this.potsLook, 1.5, 'Look at the pots', 'Pots set out to dry', 'Pots stand along the bench by the door, made and never fired, set in the shade to dry, the biggest first. The last is no bigger than a thumb, and the inside of it is the print of one.');
    for (const s of this.stones) interactions.add({ id: 'meru-stone' + s.k, position: s.pos, radius: 1.3, prompt: 'Sound the stone', enabled: true, onInteract: () => game.controller.startInteract(s.look, 1.1, () => { this._sound(s); if (!this._told && game.hud) { this._told = true; game.hud.toast('A stone by the door', 'A stone hung on two cords beside the door, its middle worn in a dish, and the striker laid under it. You sounded it before you went in, so they would know who it was. The dome still takes the note, and keeps it a while.', 8); } }) });
  }

  update(dt, ctx) {
    if (!this.level.near.visible) return;
    const p = ctx.pos, c = ctx.c, S = ctx.sound, sp = c ? c.speed || 0 : 0;
    // (a hard gust in the hollow knocks the door stones by itself, faintly)
    const gust = this.world.shared && this.world.shared.uGust ? this.world.shared.uGust.value : 0; this._idle = Math.max(0, (this._idle || 0) - dt);
    if (gust > 0.6 && !this._idle) for (const s of this.stones) if (s.t >= 5 && (p.x - s.look.x) ** 2 + (p.z - s.look.z) ** 2 < 260) { this._idle = 9 + Math.random() * 9; this._sound(s, 0.32); break; }
    for (const s of this.stones) if (s.t < 5) { s.t += dt; s.m.rotation.x = s.t < 5 ? -0.13 * s.a * Math.sin(s.t * 4.1) * Math.exp(-s.t * 0.9) : 0; }
    this._echoes(dt, p, sp, S);
    this._bands(p, sp, S);
    if (this._won && this.glow) {
      const on = smoothstep(0.35, 0.8, ctx.night || 0); this.glow.visible = on > 0.01;
      if (this.glow.visible) {
        this.U.uT.value += dt; this.U.uOn.value = on;
        if ((this._warmT -= dt) < 0) {      // (a piece he has knocked down since is cold)
          this._warmT = 1; const R = this.life.rows.slots; let ch = false;
          for (let i = 0; i < R.length; i++) { const v = R[i].state === 'set' ? 1 : 0; if (this._glowPh[i * 2 + 1] !== v) { this._glowPh[i * 2 + 1] = v; ch = true; } }
          if (ch) this.glow.geometry.attributes.aPh.needsUpdate = true;
        }
      }
      if ((on > 0.5) !== this._lit) { this._lit = on > 0.5; for (const [x, z, id] of this._warm) this.life.cones.warmAt(x, z, this._lit ? 0.6 : 0, id); }
    }
  }

  /** Dome 1 gives him back his last steps, late, from the far wall. */
  _echoes(dt, p, sp, S) {
    const D = DOMES[1], dx = p.x - D.x, dz = p.z - D.z, inside = dx * dx + dz * dz < 5.8 * 5.8 && Math.abs(p.y - D.y) < 2;
    if (!inside) { this._walk = 0; this._still = 0; this._echo = -1; return; }
    if (sp > 1) { this._walk = Math.min(4, this._walk + dt); this._pace = sp; this._still = 0; this._echo = -1; return; }
    if (sp > 0.2) return;
    this._still += dt;
    if (this._walk > 0.8 && this._still > 0.9) { this._steps = clamp(Math.round(this._walk * (0.9 + this._pace * 0.32)), 2, 6); this._walk = 0; this._echo = 0; this._n = 0; }
    if (this._echo >= 0) {
      this._echo += dt; const gap = clamp(0.62 - this._pace * 0.05, 0.3, 0.55);
      if (this._echo > this._n * gap) {
        const l = Math.hypot(dx, dz) || 1, k = this._n, ux = l > 0.5 ? -dx / l : 0.6, uz = l > 0.5 ? -dz / l : 0.8, a = Math.atan2(ux, uz) + (this._steps / 2 - k) * 0.12;
        this._v.set(D.x + Math.sin(a) * 6.2, D.y + 1.1, D.z + Math.cos(a) * 6.2);
        const g = 0.42 * Math.pow(0.86, this._steps - 1 - k);
        if (S && S.ready) { const o = S._out(this._v, g); if (o) { S._noise(o, { dur: 0.09, type: 'lowpass', freq: 520, q: 0.8, gain: 0.5, attack: 0.006, brown: true }); S._noise(o, { t: 0.02, dur: 0.22, type: 'bandpass', freq: 900, q: 0.7, gain: 0.05, attack: 0.02 }); } }
        this.life.puffs.spawn(this._v.x, D.y + 0.15, this._v.z, 2, 0.15, 0, 0, 0.8);
        if (++this._n >= this._steps) this._echo = -1;
      }
    }
  }

  /** The fallen top's bands sound under him. */
  _bands(p, sp, S) {
    const a = logAlong(p.x, p.z); if (a < TOP_A.break - 0.3 || a > TOP_A.tip + 0.3 || Math.abs(logPerp(p.x, p.z)) > topW(a) + 0.4 || Math.abs(p.y - crestY(a)) > 0.35) { this._band = -1; return; }
    const C = this.world.strata.columns[ROW.ARCH], b = C.bedAt((a - LOG.end) / (LOG.L - LOG.end) * 9 + 1.2), i = b.index;
    if (i === this._band) return;
    const first = this._band < 0; this._band = i; if (first || sp < 0.8 || !S || !S.ready) return;
    const n = Math.floor((a - LOG.end) / (LOG.L - LOG.end) * 11), f = 146.8 * Math.pow(2, (PENTA[n % 5] + 12 * Math.floor(n / 5)) / 12), o = S._out(p, 0.5); if (!o) return;
    const glow = b.bed.glow ? 1 : 0;
    S._tone(o, { freq: f, dur: 0.9 + glow * 1.4, gain: 0.1 + glow * 0.05, attack: 0.008 }); S._tone(o, { freq: f * 2.76, dur: 0.25, gain: 0.02, attack: 0.002 });
  }
}
