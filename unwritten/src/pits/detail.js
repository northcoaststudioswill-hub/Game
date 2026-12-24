// The Clay Pits' finer things: what the work left, and what the pit does when he comes through it.
//
//  - The skidway: how the clay came up. Two grooves worn by runners along the middle of every bench and ramp, with
//    sleepers laid across the ramps and where the runners turned; a snubbing post at each ramp's head, its neck cut
//    by rope. On bench 2 a sledge still loaded, its rope still made off.
//  - The lengths: every face was dug in lengths a line's width apart (a scored line down it), each with a mark
//    pressed in at the shoulder by whoever dug it: a thumb, or two strokes, or three dots. Round the rim's face the
//    three turn and turn about. Down each face there are fewer of them. On the last face there is one.
//  - The seeps: water out of one bed on bench 3, drop by drop down the face into a bowl set under it, full.
//  - The mill's track on the floor: a spiral, worn, out from the middle to the wall and in again.
//  - The lamps: a hole in the face at head height every second length, a little bowl in it, soot up the clay over it.
//  - What the three left, at the ends of the benches the way down does not pass: on bench 1 a flat stone, two bowls turned
//    down on it and the ring a third one stood in; on bench 2 three pegs under the three marks, spades on two of them; on
//    bench 3 a low kerb out of the wind, room behind it for one, and the third bowl. On the floor, against the lowest face,
//    the length that was being cut last (scenery.js lastLength), and the third spade.
//  - The boards: laid over the wet floor from the last ramp's foot round to the stair's, for the sledges; half sunk.
//  - He lands hard on a bench: crumbs come down off the face above him.
//  - After the mill has run down (life.onArenaWon) the water clears. In the middle of the floor, under it, is a
//    peg driven flush, a cross cut in its head: every face in the pit is the same distance from it all round.
//    A hand on it, and every bob on every face swings, and knocks, and hangs true again.
//
// Small things to look at: 'pits-sledge', 'pits-seep', 'pits-marks', 'pits-lamp', 'pits-bowls', 'pits-pegs', 'pits-kerb', 'pits-last'; and 'pits-peg' once the water is clear.

import * as THREE from 'three';
import { lerp, clamp01, smoothstep, makeRng, noise2 } from '../core/math.js';
import { P, FLOOR, POOL, STAIR } from './plan.js';
import { FACE_R, LEVEL_Y, RAMPS, rampB, rampR, rampS, rampY, LIP, BANK, CUT, faceR, angd } from './level/field.js';
import { benchMid, levelAt, inPool, groundAt } from './level/ground.js';
import { onFace, FACE_GRID, LAST, lastAt, BOARDS, boardR } from './level/scenery.js';
import { Marks, Bits, SandFall, bowlGeo, hash } from '../descent/detail/kit.js';

const C = { damp: new THREE.Color('#4c3f34'), score: new THREE.Color('#3f342c'), wet: new THREE.Color('#33302a'), polish: new THREE.Color('#8d7a62'), soot: new THREE.Color('#1f1a17'), pale: new THREE.Color('#e2d5bb') };
const WOOD = '#6d5743', WOODD = '#4d3d31', ROPE = '#a8946f', CLAY = '#b79c7c';
const at = (b, r) => [P.x + Math.cos(b) * r, P.z + Math.sin(b) * r];
const LOAD = [360.6, 34.0];
const SEEP = { b: -1.27, k: 2 }, SLEDGE = { b: -1.12, k: 1 }, MARK = { b: 1.86, k: 0 };

/** The runners' way: { b, r, y, ramp } every half metre from the first ramp's head to the last ramp's foot. */
function skidway() {
  const out = [], mid = (R, b) => { const q = rampR(R, b); return (q.rIn + LIP.w + q.rOut) / 2; };
  RAMPS.forEach((R, i) => {
    for (let s = -R.land; s < R.L + 0.4; s += 0.5) { const b = rampB(R, s); out.push({ b, r: mid(R, b), y: rampY(R, s) + 0.014, ramp: i, s }); }
    const N = RAMPS[i + 1]; if (!N) return;
    const b0 = rampB(R, R.L + 0.4), b1 = rampB(N, -N.land), m = benchMid(i + 1), r0 = mid(R, b0), r1 = mid(N, b1), d = angd(b1, b0), dd = Math.sign(d) === R.dir ? d : d + R.dir * Math.PI * 2, n = Math.ceil(Math.abs(dd) * m / 0.5);
    for (let j = 1; j < n; j++) { const t = j / n, b = b0 + dd * t; out.push({ b, r: lerp(lerp(r0, m, smoothstep(0, 0.18, t)), r1, smoothstep(0.86, 1, t)), y: LEVEL_Y[i + 1], ramp: -1, bench: i + 1, s: t * n * 0.5, e: (1 - t) * n * 0.5 }); }
  });
  return out;
}

export class PitsDetail {
  constructor(world, level, life) {
    this.world = world; this.level = level; this.life = life; this._game = null; this._items = []; this._drip = 1; this._clear = 0; this._won = false; this._v = new THREE.Vector3();
    const near = level.near, M = this.marks = new Marks(), B = new Bits(), S = new Bits(), rng = makeRng(6262);   // (S: too small or too flat for its shadow to be seen, so it casts none)
    this._skid(M, B, rng);
    this._wayIn(M, B, rng, S);
    this._lengths(M);
    this._seeps(M, B, near);
    this._sledge(B, world);
    this._mill(M);
    this._lamps(M, S); this._boards(S, rng); this._three(M, B, S, world);
    this.group = new THREE.Group(); this.group.name = 'pits-work'; near.add(this.group);
    const bits = B.mesh('pits-bits'), small = S.mesh('pits-bits-small', bits.material); small.castShadow = false;
    this.group.add(M.mesh('pits-marks'), bits, small);
    this._peg();
    FACE_GRID.length = 0;   // (done with)
    life.onArenaWon.push(({ restored }) => this._onWon(restored));
  }

  _skid(M, B, rng) {
    const W = skidway(), y = (p, x, z) => (p.ramp >= 0 ? p.y : groundAt(x, z));
    for (const off of [-0.42, 0.42]) {
      const pts = W.map((p) => { const [x, z] = at(p.b, p.r + off + (hash(p.s + p.ramp) - 0.5) * 0.05); return [x, y(p, x, z), z]; });
      M.strip(pts, 0.2, C.damp, 0.5);
    }
    M.strip(W.map((p) => { const [x, z] = at(p.b, p.r); return [x, y(p, x, z), z]; }), 0.62, C.polish, 0.22);
    // the sleepers: across the ramps, and where the runners came round onto a bench
    let last = -9;
    W.forEach((p, i) => {
      const on = p.ramp >= 0 ? p.s > 0.2 : (p.s < 5 || p.e < 5); if (!on || i - last < 2) return; last = i;
      if (rng() < (p.ramp >= 0 ? 0.12 : 0.35)) return;                              // (gone)
      const l = 0.66 + rng() * 0.12, sk = (rng() - 0.5) * 0.14, a = at(p.b + sk * 0.5 / p.r, p.r - l), b = at(p.b - sk * 0.5 / p.r, p.r + l), r = 0.06 + rng() * 0.02;
      B.rod([a[0], y(p, ...a) - r * 0.45, a[1]], [b[0], y(p, ...b) - r * 0.45, b[1]], r, r * 0.9, rng() < 0.3 ? WOODD : WOOD, 7);
    });
    // a post at each ramp's head, in the bank's end: its neck cut in rings by the rope, a turn or two of it still on
    this.posts = RAMPS.map((R, i) => {
      const b = rampB(R, -R.land - 1.45), r = faceR(R.face, b) + (BANK.a + BANK.b) / 2, [x, z] = at(b, r), y0 = R.yh, lean = 0.05;
      if (R.face === 0) return null;                                                // (the pit-head's own gear stood in for this one)
      B.rod([x, y0 - 0.2, z], [x + Math.cos(b) * lean, y0 + 0.95, z + Math.sin(b) * lean], 0.13, 0.115, WOODD, 9);
      B.rod([x + Math.cos(b) * lean, y0 + 0.95, z + Math.sin(b) * lean], [x + Math.cos(b) * lean, y0 + 1.03, z + Math.sin(b) * lean], 0.15, 0.13, WOOD, 9);
      for (let k = 0; k < 3; k++) B.add(new THREE.TorusGeometry(0.128, k === 1 && i === 2 ? 0.02 : 0.012, 5, 10), k === 1 && i === 2 ? ROPE : '#33291f', x + Math.cos(b) * 0.03, y0 + 0.5 + k * 0.07, z + Math.sin(b) * 0.03, { rx: Math.PI / 2 });
      return { x, y: y0 + 0.57, z };
    });
  }

  /** The way in, from the spire's road to the head of the flight: where the clay went out. The runners' two grooves come up
   *  off the flight and on west until the sand has them; what fell off the loads lies trodden in along them, a different
   *  bed's clay each time; past the flight's head, on the uphill side, a load that never left. */
  _wayIn(M, B, rng, S) {
    const way = [[352.6, 34.3], [355, 34.9], [357.5, 35.5], [360, 36.1], [362.4, 36.6], [364.4, 36.9]], pts = [];
    for (let i = 0; i + 1 < way.length; i++) for (let k = 0; k < 6; k++) { const t = k / 6, x = lerp(way[i][0], way[i + 1][0], t), z = lerp(way[i][1], way[i + 1][1], t) + 0.12 * Math.sin(x * 0.9); pts.push([x, z]); }
    const G = (x, z) => groundAt(x, z) + (x > 360 ? 0.05 : 0.01), own = pts.filter(([x]) => x > 358.4);
    for (const o of [-0.42, 0.42]) M.strip(own.map(([x, z]) => [x, G(x, z + o) + 0.008, z + o]), 0.24, C.score, 0.5, { taper: (t) => 0.5 + 0.5 * t });
    M.strip(own.map(([x, z]) => [x, G(x, z), z]), 0.6, C.polish, 0.3);
    const CLAYS = ['#84513d', '#7d8480', '#9c8052', '#cdbfa6', '#6b5a4b'];
    for (let i = 0; i < 26; i++) {
      const t = rng(), [x0, z0] = own[Math.floor(t * (own.length - 1))], x = x0 + rng.range(-0.3, 0.3), z = z0 + rng.range(-1.5, 1.5), c = new THREE.Color(rng.pick(CLAYS)), s = rng.range(0.1, 0.34);
      M.spot(x, G(x, z), z, s * rng.range(1.2, 2.2), s, c, rng.range(0.45, 0.8), { soft: 0.4, seg: 11, seed: i + 2, at: G });
      for (let k = rng.int(1, 5); k > 0; k--) { const a = rng() * 6.28, d = s * rng.range(0.3, 1.6), r = rng.range(0.015, 0.05), X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; S.add(new THREE.IcosahedronGeometry(r, 0), c, X, G(X, Z) + r * 0.3, Z, { ry: a, sy: 0.7, vary: 0.16, seed: i }); }
    }
    // the load that never left: cut lumps, slumped by the weather, a runner's end out of the sand beside them
    const [lx, lz] = LOAD;
    for (const [u, v, h, ry, c, w] of [[-0.36, 0, 0.22, 0.1, 0, 0.3], [0.1, 0.14, 0.2, -0.2, 1, 0.31], [0.52, -0.06, 0.18, 0.5, 3, 0.27], [-0.12, 0.04, 0.48, 0.3, 2, 0.26], [0.95, 0.42, 0.1, 1.1, 0, 0.21]]) {
      const g = new THREE.SphereGeometry(w, 9, 6), Q = g.attributes.position;
      for (let i = 0; i < Q.count; i++) { const f = (a) => Math.sign(a) * Math.pow(Math.abs(a) / w, 0.5) * w; Q.setXYZ(i, f(Q.getX(i)) * 0.85, f(Q.getY(i)) * 0.55, f(Q.getZ(i)) * 0.8); const e = 0.86 + 0.24 * noise2(Q.getX(i) * 7 + u * 9, Q.getZ(i) * 7 + Q.getY(i) * 6); Q.setXYZ(i, Q.getX(i) * e, Q.getY(i) * e, Q.getZ(i) * e); }
      g.computeVertexNormals(); B.add(g, CLAYS[c], lx + u, groundAt(lx + u, lz + v) + h - 0.05, lz + v, { ry, vary: 0.2, seed: u * 7 + 3 });
    }
    const ry = groundAt(lx + 1.2, lz - 0.5); B.rod([lx + 0.7, ry - 0.1, lz - 0.6], [lx + 1.5, ry + 0.3, lz - 0.45], 0.06, 0.045, WOODD, 7);
    M.spot(lx, groundAt(lx, lz), lz, 1.2, 0.7, new THREE.Color('#7a4a36'), 0.5, { soft: 0.7, seg: 13, seed: 9, at: groundAt });
  }

  /** Where he would stand under face k at bearing b: a ramp's floor or the bench's. */
  _foot(k, b) { for (const R of RAMPS) if (R.face === k) { const s = rampS(R, b); if (s > -R.land && s < R.L) return rampY(R, s); } return LEVEL_Y[k + 1]; }

  _lengths(M) {
    const WHO = [[1, 2, 3], [1, 2, 3, 1, 3], [1, 3], [1]], LEN = 4.7;
    for (let k = 0; k < 4; k++) {
      const n = Math.round(Math.PI * 2 * FACE_R[k] / LEN);
      for (let i = 0; i < n; i++) {
        const b = STAIR.b + (i + 0.5) / n * Math.PI * 2, y0 = this._foot(k, b); if (LEVEL_Y[k] - y0 < 2.3) continue;
        const nx = -Math.cos(b), nz = -Math.sin(b), N = [nx, 0, nz], line = [];
        for (const h of [0.25, 0.8, 1.35, 1.9, 2.3]) { const p = onFace(k, b + (hash(i * 3 + h) - 0.5) * 0.02 / FACE_R[k], y0 + h); if (p) line.push(p); }
        if (line.length === 5) M.strip(line, 0.045, C.score, 0.6, { n: N });
        const who = WHO[k][i % WHO[k].length], y = y0 + 1.38, put = (u, v) => onFace(k, b + (0.3 + u) / FACE_R[k], y + v);
        if (who === 1) { const p = put(0, 0); if (p) M.spot(...p, 0.05, 0.075, C.score, 0.8, { n: N, soft: 0.45, seg: 9 }); }
        else if (who === 2) for (const u of [-0.045, 0.045]) { const p = put(u - 0.02, 0.08), q = put(u + 0.02, -0.08); if (p && q) M.strip([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], q], 0.045, C.score, 0.85, { n: N, ends: false }); }
        else for (const [u, v] of [[-0.07, 0], [0.01, 0.015], [0.09, -0.005]]) { const p = put(u, v); if (p) M.spot(...p, 0.032, 0.036, C.score, 0.85, { n: N, soft: 0.4, seg: 7 }); }
      }
    }
  }

  /** A lamp's hole in face k at b: dark, sooted above, its bowl on the lip. */
  _lamp(M, B, k, b, y) {
    const N = [-Math.cos(b), 0, -Math.sin(b)], soot = [], p = onFace(k, b, y); if (!p) return null;
    for (let i = 0; i <= 5; i++) { const q = onFace(k, b + (hash(i + b * 9) - 0.5) * 0.03 / FACE_R[k], y + 0.02 + i * 0.17); if (q) soot.push(q); }
    if (soot.length === 6) { M.strip(soot, 0.52, C.soot, 0.36, { n: N, taper: (t) => 0.55 + 0.6 * t - 0.5 * t * t }); M.strip(soot.slice(0, 4), 0.24, C.soot, 0.45, { n: N }); }
    M.spot(p[0], p[1] + 0.03, p[2], 0.1, 0.12, C.soot, 0.97, { n: N, soft: 0.12, seg: 12, seed: 2 + k });
    B.add(bowlGeo(0.075, 0.05, 8), '#8f6a50', p[0] + N[0] * 0.035, y - 0.07, p[2] + N[2] * 0.035, { vary: 0.14, seed: b });
    return p;
  }
  _lamps(M, B) {
    for (let k = 0; k < 4; k++) {
      const n = Math.round(Math.PI * 2 * FACE_R[k] / 4.7);
      for (let i = 1; i < n; i += k === 3 ? 4 : 2) { const b = STAIR.b + (i + 1) / n * Math.PI * 2, y0 = this._foot(k, b); if (LEVEL_Y[k] - y0 < 3.1 || (k === 3 && Math.abs(angd(b, LAST.b)) < 0.24)) continue; const p = this._lamp(M, B, k, b, y0 + 1.74); if (p && k === 0 && !this.lampAt && b > STAIR.b + 4.3) this.lampAt = [b, y0]; }
    }
  }

  /** Over the wet floor, two planks wide, from the foot of the last ramp round outside the mill's ground to the stair's. */
  _boards(B, rng) {
    const { b0, b1 } = BOARDS, R = boardR, n = Math.round((b0 - b1) * 14.2 / 1.52), tone = ['#7c6a57', WOOD, '#6a5a4c', WOODD];
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, b = lerp(b0, b1, t), yaw = Math.atan2(-Math.sin(b), Math.cos(b)) + rng.range(-0.03, 0.03);
      { const [x, z] = at(b + 0.76 / 14.3, R(t)), y = groundAt(x, z), ox = Math.cos(b), oz = Math.sin(b); B.rod([x - ox * 0.46, y - 0.015, z - oz * 0.46], [x + ox * 0.46, y - 0.015, z + oz * 0.46], 0.045, 0.04, WOODD, 6); }
      for (const o of [-0.17, 0.17]) {
        if (rng() < 0.13) continue; const half = rng() < 0.12, l = (half ? 0.8 : 1.46) * rng.range(0.96, 1.03), [x, z] = at(b + (half ? 0.02 : 0), R(t) + o + rng.range(-0.02, 0.02)), sink = rng() * 0.03;
        const g = new THREE.BoxGeometry(rng.range(0.25, 0.31), 0.045, l, 1, 1, 3), Q = g.attributes.position; for (let j = 0; j < Q.count; j++) if (Math.abs(Q.getZ(j)) > l * 0.4) Q.setX(j, Q.getX(j) * rng.range(0.86, 1)); g.computeVertexNormals();
        B.add(g, rng.pick(tone), x, groundAt(x, z) + 0.028 - sink, z, { ry: yaw + (half ? rng.range(-0.25, 0.25) : 0), rx: rng.range(-0.012, 0.012), rz: rng.range(-0.05, 0.05), vary: 0.2, seed: i + o });
      }
    }
  }

  /** A digging spade: a broad blade of fired clay on a haft, from its foot (x, y, z) up along `up`, the blade's flat facing yaw. */
  _spade(B, foot, head, yaw) {
    const d = new THREE.Vector3(head[0] - foot[0], head[1] - foot[1], head[2] - foot[2]).normalize(), L = 0.3, g = new THREE.BoxGeometry(0.21, L, 0.026, 4, 3, 1), Q = g.attributes.position;
    for (let i = 0; i < Q.count; i++) { const v = Q.getY(i) / L + 0.5, u = Q.getX(i) / 0.105; Q.setXYZ(i, Q.getX(i) * (v < 0.1 ? 0.8 : v > 0.9 ? 0.72 : 1), Q.getY(i) + (v < 0.1 ? 0.03 * u * u : 0), Q.getZ(i) * (v < 0.1 ? 0.35 : 1) + 0.018 * u * u); }
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)); g.applyQuaternion(q); g.computeVertexNormals();
    B.add(g, '#9a654c', foot[0] + d.x * L / 2, foot[1] + d.y * L / 2, foot[2] + d.z * L / 2, { vary: 0.16 });
    const h = [foot[0] + d.x * L * 0.72, foot[1] + d.y * L * 0.72, foot[2] + d.z * L * 0.72]; B.rod(h, head, 0.021, 0.017, WOOD, 7);
    B.add(new THREE.TorusGeometry(0.03, 0.011, 5, 9).rotateX(Math.PI / 2).applyQuaternion(q), ROPE, foot[0] + d.x * L * 0.93, foot[1] + d.y * L * 0.93, foot[2] + d.z * L * 0.93);
  }

  _three(M, B, S, world) {
    const Col = world.collision, solid = (x, z, hx, hz, yaw, y0, y1, walkable = true) => Col.addBox({ x, z, hx, hz, yaw, y0, y1, walkable, climbable: false, blocksCamera: false, tag: 'pits' });
    const slab = (w, h, d, e) => { const g = new THREE.BoxGeometry(w, h, d, 3, 2, 2), Q = g.attributes.position; for (let i = 0; i < Q.count; i++) { const X = Q.getX(i), Y = Q.getY(i), Z = Q.getZ(i), n = (Math.abs(X) > w * 0.49) + (Math.abs(Y) > h * 0.49) + (Math.abs(Z) > d * 0.49), s = n === 3 ? 1.5 : n === 2 ? 1 : 0; Q.setXYZ(i, X - Math.sign(X) * e * s * (Math.abs(X) > w * 0.49), Y - Math.sign(Y) * e * s * (Math.abs(Y) > h * 0.49), Z - Math.sign(Z) * e * s * (Math.abs(Z) > d * 0.49)); } g.computeVertexNormals(); return g; };
    const V = (b, r, y) => { const [x, z] = at(b, r); return new THREE.Vector3(x, y, z); };
    // bench 1, past where the way down leaves it: the stone, the two bowls, the ring
    { const b = -3.2, r = faceR(0, b) - CUT.foot - 0.5, [x, z] = at(b, r), y = LEVEL_Y[1], ry = Math.atan2(-Math.cos(b), -Math.sin(b)), top = y + 0.36, tx = Math.cos(ry), tz = -Math.sin(ry);
      B.add(slab(1.25, 0.62, 0.62, 0.05), '#a1927a', x, top - 0.31, z, { ry, vary: 0.16, seed: 3 }); solid(x, z, 0.6, 0.29, ry, y - 0.4, top);
      for (const [u, s] of [[-0.36, 0.135], [-0.02, 0.12]]) S.add(bowlGeo(s, s * 0.62, 14), u < -0.1 ? '#8c5f49' : '#a67a5a', x + tx * u, top + s * 0.62, z + tz * u, { rx: Math.PI, vary: 0.12, seed: u });
      const ring = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2; ring.push([x + tx * 0.33 + Math.cos(a) * 0.115, top + 0.002, z + tz * 0.33 + Math.sin(a) * 0.115]); } M.strip(ring, 0.035, C.score, 0.75, { ends: false });
      this._lamp(M, S, 0, b, y + 1.6); this.bowlsAt = V(b, r - 0.95, y + 0.8); this.bowlsLook = new THREE.Vector3(x, top, z); }
    // bench 2, up against the stair's rib: the pegs, each under its mark
    { const b0 = 2.74, y = LEVEL_Y[2] + 1.72;
      for (const [i, who] of [[0, 2], [1, 3], [2, 1]]) {
        const b = b0 + (i - 1) * 0.62 / FACE_R[1], p = onFace(1, b, y), N = [-Math.cos(b), 0, -Math.sin(b)]; if (!p) continue;
        B.rod([p[0] - N[0] * 0.15, y - 0.02, p[2] - N[2] * 0.15], [p[0] + N[0] * 0.17, y + 0.035, p[2] + N[2] * 0.17], 0.03, 0.024, WOODD, 7);
        const put = (u, v) => onFace(1, b + u / FACE_R[1], y + 0.27 + v);
        if (who === 1) { const q = put(0, 0); M.spot(...q, 0.05, 0.075, C.score, 0.9, { n: N, soft: 0.4, seg: 9 }); }
        else if (who === 2) for (const u of [-0.045, 0.045]) M.strip([put(u - 0.02, 0.08), put(u, 0), put(u + 0.02, -0.08)], 0.045, C.score, 0.9, { n: N, ends: false });
        else for (const u of [-0.08, 0, 0.08]) M.spot(...put(u, 0.01 * (u ? 0 : 1)), 0.032, 0.036, C.score, 0.9, { n: N, soft: 0.4, seg: 7 });
        const w = [0, 0.4, 0.8, 1.15].map((h) => onFace(1, b, y - 0.12 - h)); if (w.every(Boolean)) M.strip(w, 0.17, C.score, who === 1 ? 0.34 : 0.2, { n: N });
        if (who === 1) continue;
        const f = [p[0] + N[0] * 0.1, y - 1.18, p[2] + N[2] * 0.1], h = [p[0] + N[0] * 0.09, y - 0.05, p[2] + N[2] * 0.09]; this._spade(B, f, h, Math.atan2(N[0], N[2]));
        S.cord([[h[0], h[1] - 0.05, h[2]], [p[0] + N[0] * 0.12 + N[2] * 0.03, y + 0.045, p[2] + N[2] * 0.12 - N[0] * 0.03], [h[0], h[1] - 0.05, h[2]]], 0.008, ROPE);
      }
      this.pegsAt = V(b0, FACE_R[1] - CUT.foot - 0.95, LEVEL_Y[2] + 0.9); this.pegsLook = V(b0, FACE_R[1] - 0.3, y - 0.3); }
    // bench 3, the same end: the kerb, the mat behind it, the bowl by the head of it
    { const b = 2.62, y = LEVEL_Y[3], rf = FACE_R[2] - CUT.foot, ry = Math.atan2(-Math.cos(b), -Math.sin(b)), tx = Math.cos(ry), tz = -Math.sin(ry), ox = Math.cos(b), oz = Math.sin(b), [cx, cz] = at(b, rf - 0.62), p = (u, v) => [cx + tx * u + ox * v, cz + tz * u + oz * v];
      const brick = (u, v, h, a, i) => { const [x, z] = p(u, v); B.add(slab(0.335, 0.166, 0.2, 0.011), ['#a88d6e', '#9b8063', '#b49a7a'][i % 3], x, y + h, z, { ry: ry + a, vary: 0.14, seed: i }); };
      for (let j = 0; j < 3; j++) for (let i = 0; i < 6 - (j === 2 ? 3 : 0); i++) brick(-0.86 + i * 0.35 + (j & 1) * 0.13, -0.62 + (hash(i + j * 7) - 0.5) * 0.03, 0.07 + j * 0.168, (hash(i * 3 + j) - 0.5) * 0.09, i + j * 6);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) brick(-1.1 + (hash(i + j) - 0.5) * 0.03, -0.42 + i * 0.35 + (j & 1) * 0.07, 0.07 + j * 0.168, Math.PI / 2 + (hash(i * 5 + j) - 0.5) * 0.09, i + j * 3 + 1);
      { const [x, z] = p(0, -0.62); solid(x, z, 1.08, 0.11, ry, y - 0.4, y + 0.36); const [x2, z2] = p(-1.1, -0.08); solid(x2, z2, 0.11, 0.56, ry, y - 0.4, y + 0.5); }
      for (let i = 0; i < 9; i++) { const [x0, z0] = p(-0.84, -0.42 + i * 0.075), [x1, z1] = p(0.84 + hash(i) * 0.08, -0.42 + i * 0.075 + (hash(i * 2) - 0.5) * 0.03); S.rod([x0, y + 0.012, z0], [x1, y + 0.012, z1], 0.034, 0.03, i % 2 ? '#b09560' : '#9c8352', 5, 0.2); }
      for (const u of [-0.6, 0, 0.6]) { const [x0, z0] = p(u, -0.46), [x1, z1] = p(u, 0.22); S.rod([x0, y + 0.042, z0], [x1, y + 0.042, z1], 0.01, 0.01, ROPE, 4); }
      { const [x, z] = p(-0.72, 0.38); S.add(bowlGeo(0.118, 0.073, 14), '#94664d', x, y + 0.005, z, { vary: 0.12 }); }
      { const s = [0.35, 0.5, 0.62].map((h, i) => onFace(2, b + (i - 1) * 0.2 / FACE_R[2], y + 0.5)); if (s.every(Boolean)) M.strip(s, 0.36, C.polish, 0.75, { n: [-ox, 0, -oz] }); }
      this._lamp(M, S, 2, b + 0.03, y + 1.15); this.kerbAt = V(b, rf - 1.75, y + 0.7); this.kerbLook = new THREE.Vector3(cx, y + 0.1, cz); }
    // the floor: the last length, its spade, its wedge, and where whoever cut it knelt
    { const b = LAST.b, N = [-Math.cos(b), 0, -Math.sin(b)], tx = -Math.sin(b), tz = Math.cos(b), G = (x, z) => groundAt(x, z);
      LAST.tall.forEach((n, i) => { for (let j = 1; j < n; j++) { const [x, z] = lastAt(i, LAST.d + 0.115 + (i % 2) * 0.035), y = G(...lastAt(i, 0)) + j * LAST.h; M.strip([-0.38, 0, 0.38].map((u) => [x + tx * u, y, z + tz * u]), 0.04, C.score, 0.7, { n: N, ends: false }); } });
      { const [x, z] = lastAt(3.5, LAST.d - 0.06), y = G(...lastAt(3.5, 0)) + 3 * LAST.h; const g = new THREE.CylinderGeometry(0.05, 0.012, 0.3, 4); B.add(g, WOOD, x, y + 0.03, z, { rz: 0.12, sz: 0.5, ry: Math.atan2(N[0], N[2]) }); }
      { const [x, z] = lastAt(5.2, 1.12), [x1, z1] = lastAt(4.9, 0.85), y = G(x, z); this._spade(B, [x, y - 0.03, z], [x1, y + 1.14, z1], Math.atan2(N[0], N[2]) + 0.2); }
      for (const u of [-0.17, 0.17]) { const [x, z] = lastAt(3.6 + u / LAST.w, 1.3); M.spot(x, G(x, z), z, 0.15, 0.22, C.damp, 0.75, { soft: 0.6, seg: 12, seed: 3, at: G }); }
      { const [x, z] = lastAt(3.6, 1.25); M.spot(x, G(x, z), z, 0.75, 0.55, C.polish, 0.4, { soft: 0.7, seg: 14, seed: 6, at: G }); }
      for (let i = 0; i < 22; i++) { const [x, z] = lastAt(3 + hash(i) * 3.4, 0.95 + hash(i * 3.1) * 0.8), s = 0.025 + 0.06 * hash(i * 7.7) ** 2; S.add(new THREE.IcosahedronGeometry(s, 0), i % 3 ? '#b9ad97' : '#a8654a', x, G(x, z) + s * 0.4, z, { ry: i, sy: 0.7, vary: 0.16, seed: i }); }
      const [lx, lz] = lastAt(3.4, 1.75), [kx, kz] = lastAt(3.7, 0.3); this.lastPos = new THREE.Vector3(lx, G(lx, lz) + 0.7, lz); this.lastLook = new THREE.Vector3(kx, G(kx, kz) + 0.9, kz); }
  }

  _seeps(M, B, near) {
    const lines = [], F = [];
    for (const [k, b, h, w] of [[SEEP.k, SEEP.b, 1.55, 0.34], [2, 0.75, 2.1, 0.5], [2, 2.05, 1.8, 0.42], [3, -2.2, 2.0, 0.5], [3, 1.9, 2.3, 0.6]]) {
      const N = [-Math.cos(b), 0, -Math.sin(b)], y0 = LEVEL_Y[k + 1], pts = [];
      for (let i = 0; i <= 6; i++) { const p = onFace(k, b + (hash(i + k * 7 + b) - 0.5) * 0.06 / FACE_R[k], y0 + h * (1 - i / 6) + 0.02); if (p) pts.push(p); }
      if (pts.length < 7) continue;
      M.strip(pts, w, C.wet, 0.62, { n: N, taper: (t) => 0.35 + 0.65 * t });
      M.strip(pts, w * 0.35, C.wet, 0.6, { n: N, taper: (t) => 0.5 + 0.5 * t });
      const r = FACE_R[k] - CUT.foot - 0.2, [sx, sz] = at(b, r - 0.15); M.spot(sx, groundAt(sx, sz), sz, 0.55, 0.42, C.wet, 0.5, { soft: 0.6, seed: 3 + k, at: groundAt });
      F.push([b, k, h]);
    }
    // the first of them drips clear of the face, into a bowl
    const b = SEEP.b, lip = onFace(SEEP.k, b, LEVEL_Y[3] + 1.5), [bx, bz] = at(b, FACE_R[SEEP.k] - CUT.foot - 0.34), gy = groundAt(bx, bz);
    B.add(bowlGeo(0.19, 0.12, 14), CLAY, bx, gy - 0.01, bz, { vary: 0.12 });
    B.add(new THREE.CircleGeometry(0.176, 14).rotateX(-Math.PI / 2), '#56605a', bx, gy + 0.098, bz, { vary: 0 });
    // (a spout of thumbed clay to carry it clear)
    if (lip) B.rod([lip[0], lip[1], lip[2]], [bx, lip[1] - 0.07, bz], 0.035, 0.022, CLAY, 6);
    this.bowl = new THREE.Vector3(bx, gy, bz); this.spout = lip ? lip[1] - 0.09 : gy + 1.4;
    lines.push([bx, this.spout, bz, bx + 0.01, this.spout, bz, this.spout - gy - 0.1]);
    for (const [bb, k, h] of F.slice(1)) { const p = onFace(k, bb, LEVEL_Y[k + 1] + h * 0.5), nx = -Math.cos(bb), nz = -Math.sin(bb); if (p) lines.push([p[0] + nx * 0.08, p[1], p[2] + nz * 0.08, p[0] + nx * 0.09, p[1], p[2] + nz * 0.09, h * 0.5]); }
    this.drips = new SandFall(near, lines, 24, 0xb9c4bd, 'pits-drips'); this.drips.base = 0.5; this.drips.pts.material.size = 0.035;
  }

  _sledge(B, world) {
    const { b, k } = SLEDGE, r = faceR(k, b) - CUT.foot - 0.62, [x, z] = at(b, r), y = LEVEL_Y[k + 1], tx = -Math.sin(b), tz = Math.cos(b), ox = Math.cos(b), oz = Math.sin(b);
    const p = (u, v, h) => [x + tx * u + ox * v, y + h, z + tz * u + oz * v];       // u along the bench, v out toward the face
    for (const v of [-0.4, 0.4]) { B.rod(p(-0.95, v, 0.07), p(0.8, v, 0.07), 0.065, 0.065, WOODD, 7); B.rod(p(0.8, v, 0.07), p(1.12, v, 0.26), 0.065, 0.045, WOODD, 7); }
    for (const u of [-0.75, -0.25, 0.25, 0.72]) B.rod(p(u, -0.5, 0.16), p(u, 0.5, 0.16), 0.045, 0.045, WOOD, 6);
    B.rod(p(1.08, -0.46, 0.25), p(1.08, 0.46, 0.25), 0.04, 0.04, WOOD, 6);
    const yaw = Math.atan2(tx, tz);
    for (const [u, v, h, ry, c] of [[-0.55, -0.2, 0.33, 0.03, CLAY], [-0.5, 0.24, 0.33, -0.05, '#a98a6b'], [0.08, -0.21, 0.33, 0.02, '#c0a786'], [0.12, 0.23, 0.33, 0.06, CLAY], [-0.22, 0.02, 0.59, 0.25, '#b0926f']]) {
      const g = new THREE.BoxGeometry(0.36, 0.25, 0.5, 2, 2, 2), Q = g.attributes.position;
      for (let i = 0; i < Q.count; i++) { const X = Q.getX(i), Y = Q.getY(i), Z = Q.getZ(i), e = (Math.abs(X) > 0.17 ? 1 : 0) + (Math.abs(Y) > 0.12 ? 1 : 0) + (Math.abs(Z) > 0.24 ? 1 : 0), s = e === 3 ? 0.86 : e === 2 ? 0.95 : 1; Q.setXYZ(i, X * s, Y * s, Z * s); }
      g.computeVertexNormals(); const q = p(u, v, h); B.add(g, c, q[0], q[1], q[2], { ry: yaw + ry, vary: 0.14, seed: u * 9 });
    }
    // its rope: over the load, off the front, along the ground, and made off round a peg in the face's foot
    B.cord([p(-0.75, 0.05, 0.18), p(-0.6, 0.03, 0.5), p(-0.22, 0.0, 0.74), p(0.2, 0.0, 0.5), p(0.72, 0.0, 0.2)], 0.014, ROPE);
    B.cord([p(1.08, 0.1, 0.26), p(1.4, 0.16, 0.03), p(1.9, 0.3, 0.02), p(2.35, 0.34, 0.03), p(2.6, 0.42, 0.22)], 0.016, ROPE);
    B.rod(p(2.6, 0.38, -0.1), p(2.62, 0.5, 0.42), 0.045, 0.04, WOOD, 7);
    B.add(new THREE.TorusGeometry(0.056, 0.016, 5, 9), ROPE, ...p(2.61, 0.43, 0.22), { rx: Math.PI / 2 });
    world.collision.addBox({ x, z, hx: 0.5, hz: 1.05, yaw, y0: y - 0.5, y1: y + 0.62, walkable: false, climbable: false, tag: 'pits' });
    this.sledge = new THREE.Vector3(x, y + 0.5, z);
  }

  _mill(M) {
    // out from the middle and round, its foot's track, worn over and over: dark where the clay still holds the wet
    let run = []; const flush = () => { if (run.length > 3) { M.strip(run, 0.42, C.damp, 0.3); M.strip(run, 0.13, C.score, 0.3); } run = []; };
    for (let a = 2; a < 21.5; a += 0.42 / Math.max(3, 2.2 + a * 0.4)) {
      const r = 1.6 + a * 0.43, [x, z] = at(a, r); if (r > 10.9) break;
      if (inPool(x, z) || hash(Math.floor(a * 1.3)) < 0.12) { flush(); continue; }
      run.push([x, groundAt(x, z), z]);
    }
    flush();
  }

  _peg() {
    const M = new Marks(), y = FLOOR.y + 0.012;
    M.spot(P.x, y, P.z, 0.17, 0.17, C.pale, 1, { soft: 0.08, seg: 16 });
    for (const [ax, az] of [[1, 0], [0, 1]]) M.strip([[P.x - ax * 0.15, y + 0.006, P.z - az * 0.15], [P.x, y + 0.006, P.z], [P.x + ax * 0.15, y + 0.006, P.z + az * 0.15]], 0.026, C.score, 1, { ends: false });
    for (const r of [0.45, 1.15]) { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([P.x + Math.cos(a) * r, y, P.z + Math.sin(a) * r]); } M.strip(pts, 0.035, C.score, 0.75, { ends: false }); }
    this.peg = M.mesh('pits-peg'); this.peg.visible = false; this.level.near.add(this.peg);
    this._deep = null;
  }

  _onWon(restored) { if (this._won) return; this._won = true; this._clear = restored ? 1 : 0; this._setClear(); if (this._pegItem) this._pegItem.enabled = true; }
  _setClear() {
    const U = this.level.pool.uniforms; U.uClear.value = smoothstep(0, 1, this._clear); this.peg.visible = this._clear > 0.05;
  }

  register(interactions, game) {
    this._game = game;
    const say = (id, pos, radius, prompt, title, text, after, look) => {
      const it = interactions.add({ id, position: pos, radius, prompt, enabled: true, onInteract: () => { const v = (look || pos).clone(); game.controller.startInteract(v, 1.1, () => { if (after) after(); if (game.hud) game.hud.toast(title, text, 7); }); } });
      this._items.push(it); return it;
    };
    say('pits-sledge', this.sledge, 1.5, 'Look at the sledge', 'A loaded sledge', 'Five blocks of clay, cut square, dried hard where they lie. The rope is made off round a peg with one turn and a loose end. That is how you tie it when you are coming straight back.');
    say('pits-seep', this.bowl.clone().setY(this.bowl.y + 0.5), 1.4, 'Look at the bowl', 'A bowl under the seep', 'Water comes out along one bed of the clay, a drop at a time. Someone set a spout in the face and a bowl under it. The bowl is full to the lip. Each drop that goes in puts a drop out.');
    { const [x, z] = at(MARK.b, FACE_R[0] - CUT.foot - 0.7); this.mark = new THREE.Vector3(x, LEVEL_Y[1] + 1.2, z);
      say('pits-marks', this.mark, 1.6, 'Look at the marks', 'Marks in the face', 'The face was dug in lengths, and whoever dug each one pressed a mark beside the line: a thumb, two strokes, three dots. Along here the three take turns.'); }
    if (this.lampAt) { const [b, y0] = this.lampAt, [x, z] = at(b, FACE_R[0] - CUT.foot - 0.75); say('pits-lamp', new THREE.Vector3(x, y0 + 1.2, z), 1.4, 'Look at the hole in the face', 'A lamp in the face', 'A hole cut in the face at the height of the eyes, a little bowl set in it, and the clay over it black. There is one every few paces, round every bench. They dug after dark as well.', null, new THREE.Vector3(...at(b, FACE_R[0] - 0.4)).set(at(b, FACE_R[0] - 0.4)[0], y0 + 1.7, at(b, FACE_R[0] - 0.4)[1])); }
    say('pits-bowls', this.bowlsAt, 1.4, 'Look at the bowls', 'Two bowls', 'A flat stone with two bowls on it, washed, and turned down to keep the dust out. Beside them in the dust is the ring where a third one stood.', null, this.bowlsLook);
    say('pits-pegs', this.pegsAt, 1.5, 'Look at the pegs', 'Three pegs', 'Three pegs in the face, a mark pressed over each: two strokes, three dots, a thumb. Digging spades hang from two of them, their blades scraped clean. Nothing hangs under the thumb, but the clay there is rubbed the most.', null, this.pegsLook);
    say('pits-kerb', this.kerbAt, 1.6, 'Look behind the kerb', 'A place out of the wind', 'A kerb of pressed blocks, and a reed mat behind it, long enough for one. The face is rubbed smooth at the height of a back. The bowl has been left the right way up.', null, this.kerbLook);
    say('pits-last', this.lastPos, 1.6, 'Look at the cut clay', 'The last length', 'The clay was cut from this end, in squares, one column and then the next. Two squares are set down ready to carry. The wedge is in the cut after them, and the spade is where it was leaned. In the floor are two hollows, from one pair of knees.', null, this.lastLook);
    this._pegItem = interactions.add({ id: 'pits-peg', position: new THREE.Vector3(P.x, FLOOR.y + 0.3, P.z), radius: 1.3, prompt: 'Put a hand on the peg', enabled: this._won,
      onInteract: () => game.controller.startInteract(new THREE.Vector3(P.x, FLOOR.y + 0.1, P.z), 1.3, () => this._touchPeg()) });
  }

  _touchPeg() {
    const g = this._game, S = g && g.sound, b = this.life.bobs; if (b && b.knockAll) b.knockAll(P.x, P.z);
    this._v.set(P.x, FLOOR.y, P.z);
    if (S && S.ready) { const o = S._out(this._v, 0.7); if (o) { S._noise(o, { dur: 0.05, type: 'lowpass', freq: 500, q: 0.8, gain: 0.35, brown: true }); S._tone(o, { freq: 98, dur: 1.6, gain: 0.14, attack: 0.02 }); } }
    if (g && g.hud) g.hud.toast('The first peg', 'A peg of fired clay, driven flush, a cross cut in its head, two rings scored round it. Every face in the pit is the same distance from it, all the way round.', 7);
  }

  update(dt, ctx) {
    if (this._won && this._clear < 1) { this._clear = Math.min(1, this._clear + dt / 9); this._setClear(); }
    if (!this.level.near.visible) return;
    this.drips.update(dt);
    this.level.pool.uniforms.uLit.value = 1 - 0.82 * (ctx.night || 0);
    const p = ctx.pos, S = ctx.sound;
    // the seep, heard close by
    const dx = p.x - this.bowl.x, dz = p.z - this.bowl.z, d2 = dx * dx + dz * dz;
    if (d2 < 100 && Math.abs(p.y - this.bowl.y) < 3 && (this._drip -= dt) < 0) {
      this._drip = 1.1 + Math.random() * 1.7;
      if (S && S.ready) { const o = S._out(this.bowl, 0.4); if (o) { S._tone(o, { freq: 1150 + Math.random() * 260, dur: 0.07, gain: 0.09, attack: 0.001, glide: 1.5 }); S._tone(o, { t: 0.05, freq: 760, dur: 0.09, gain: 0.05, glide: 1.3 }); } }
    }
    // landing hard under a face: crumbs off it
    const ev = ctx.c && ctx.c.events;
    if (ev) for (const e of ev) if (e.type === 'land' && e.impact > 5) {
      const r = Math.hypot(p.x - P.x, p.z - P.z), lv = levelAt(p.x, p.z); if (lv < 1 || lv > 4) continue;
      const b = Math.atan2(p.z - P.z, p.x - P.x), R = faceR(lv - 1, b) - CUT.foot; if (R - r > 3.5) continue;
      for (let i = 0; i < 4; i++) { const bb = b + (i - 1.5) * 0.7 / R; this.life.puffs.spawn(P.x + Math.cos(bb) * (R - 0.1), LEVEL_Y[lv] + 1.3 + i % 2 * 1.1, P.z + Math.sin(bb) * (R - 0.1), 4, 0.25, -Math.cos(bb) * 0.3, -Math.sin(bb) * 0.3, 1.0); }
      if (S && S.ready) { this._v.set(P.x + Math.cos(b) * R, p.y + 1.5, P.z + Math.sin(b) * R); const o = S._out(this._v, 0.4); if (o) for (let i = 0; i < 5; i++) S._noise(o, { t: 0.05 + i * 0.07, dur: 0.02, type: 'bandpass', freq: 1500 + i * 300, q: 1.2, gain: 0.06, attack: 0.001 }); }
    }
  }
}
