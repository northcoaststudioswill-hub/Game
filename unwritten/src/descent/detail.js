// The Descent's finer things: small things left along the way, and what the ground does when he comes by.
//
//  - Sand runs down the banks of the narrows, a thread of it all the while; more in a gust; a sheet of it when he
//    lands hard or runs through, with the hiss of it.
//  - On the landing half way down the stair, a line of pebbles on the low wall: twenty-three, the same count as the
//    beads on the cord over the fire at the foot.
//  - In the second dome of the row, seen through its door: rings of fired clay to stand jars in, one still in use.
//  - At the mouth of the round, a stone somebody stood behind and counted on: a tall stroke for each blow of the
//    Striker's from above, a flat one for each low swing. (It can be read: past the middle the tall ones pair.)
//  - When the Striker settles (life.onArenaWon), its long note shakes the sand on the round's floor into figures,
//    spreading out from where it lies, and they stay. He lands or strikes there after that, and they tremble, and
//    the floor gives the note back, very low.
//
//  - On the setting-down stones of the stair a ring is worn, and in each seat along the foot of the round one is cut; here
//    and there what is left of the jar that waited in it (level/works.js).
//
// Small things to look at: 'descent-pebbles', 'descent-seats', 'descent-count', 'descent-setdown' (two), 'descent-waiting'.

import * as THREE from 'three';
import { smoothstep, makeRng } from '../core/math.js';
import { ARENA, STAIR } from './plan.js';
import { MID, groundAt, treadX, treadY } from './level/ground.js';
import { Marks, Bits, SandFall, pebbleGeo, hash } from './detail/kit.js';

const SCORE = new THREE.Color('#3a2f28'), CLAY = '#a9785a', CLAYD = '#8a6049';
const PALE = new THREE.Color('#cdb996');
const R_FIG = 10.6;
const JAR = [[0, 0], [0.09, 0.01], [0.19, 0.1], [0.23, 0.22], [0.2, 0.35], [0.11, 0.44], [0.1, 0.48], [0.13, 0.5]];
/** A jar broken off at about height h (its own 0..0.5; whole at 0.5), the break running up and down round it. */
function jarGeo(h, seed, size = 1) {
  const out = JAR.filter(([, y]) => y < h - 0.02); let r = 0.13;
  for (let i = 1; i < JAR.length; i++) if (JAR[i][1] >= h - 0.02) { const [a, b] = [JAR[i - 1], JAR[i]], t = Math.min(1, (h - a[1]) / (b[1] - a[1])); r = a[0] + (b[0] - a[0]) * t; break; }
  const n = out.length, pts = [...out, [r, h], [r - 0.016, h], ...out.slice(1).reverse().map(([a, y]) => [Math.max(0.001, a - 0.018), y + 0.015]), [0, 0.02]], seg = 11;
  const g = new THREE.LatheGeometry(pts.map(([a, y]) => new THREE.Vector2(a * size + 1e-4, y * size)), seg), P = g.attributes.position, m = pts.length;
  if (h < 0.49) { for (let s = 0; s <= seg; s++) { const d = (hash((s % seg) * 5.7 + seed) - 0.45) * 0.15 * size; for (const j of [n, n + 1]) { const k = s * m + j; P.setY(k, Math.max(0.03, P.getY(k) + d)); } } g.computeVertexNormals(); }
  return g;
}

export class DescentDetail {
  constructor(world, level, life) {
    this.world = world; this.level = level; this.life = life; this._game = null; this._v = new THREE.Vector3(); this._won = false; this._hiss = 0; this._hum = 0;
    this.group = new THREE.Group(); this.group.name = 'descent-detail'; level.group.add(this.group);
    const M = new Marks(), B = new Bits(), rng = makeRng(8181);
    this._pebbles(B, rng); this._seats(B); this._count(M); this._round(B, M); this._steps(B, M);
    this.group.add(B.mesh('descent-bits'), M.mesh('descent-marks'));
    this.runs = level.runs.map((L) => ({ x: (L[0] + L[3]) / 2 + L[7], z: (L[2] + L[5]) / 2 + L[8], y: L[1] - L[6] * 0.6 }));
    if (level.runs.length) { this.fall = new SandFall(this.group, level.runs, 420, 0xd8c39c, 'descent-sandfall'); this.fall.base = 0.12; }
    this._figures();
    life.onArenaWon.push(({ restored }) => { if (this._won) return; this._won = true; this.fig.visible = true; this.U.uR.value = restored ? 14 : 0; this.U.uShake.value = restored ? 0 : 1; });
  }

  _pebbles(B, rng) {
    const L = MID.land, y = L.y + 0.565, cols = ['#9a9184', '#7f7f78', '#b3a48c', '#8c7768', '#a7a79c', '#6f7470'];
    let x = L.x0 + 0.34;
    for (let k = 0; k < 23; k++) { const r = 0.028 + rng() * 0.011; x += r; B.add(pebbleGeo(1), cols[Math.floor(rng() * cols.length)], x, y + r * 0.55, L.z0 + 0.2 + (rng() - 0.5) * 0.02, { ry: rng() * 6, sx: r * 1.02, sy: r * 0.72, sz: r * 1.25 }); x += r + 0.003; }
    this.pebbles = new THREE.Vector3((L.x0 + 0.34 + x) / 2, L.y + 0.6, L.z0 + 0.45);
  }

  _seats(B) {
    const D = this.level.domes.find((d) => d.k === 1), sx = Math.sin(D.a), sz = Math.cos(D.a), tx = sz, tz = -sx;
    const at = (o, u) => [D.x + sx * (D.r - o) + tx * u, D.z + sz * (D.r - o) + tz * u];
    [[0.85, -0.12, 1], [1.35, 0.42, 0], [1.6, -0.35, 0]].forEach(([o, u, jar], k) => {
      const [x, z] = at(o, u), y = groundAt(x, z);
      B.add(new THREE.TorusGeometry(0.17, 0.045, 6, 14), CLAY, x, y + 0.03, z, { rx: Math.PI / 2, seed: k });
      if (jar) {
        const p = [[0, 0], [0.09, 0.01], [0.19, 0.1], [0.23, 0.22], [0.2, 0.35], [0.11, 0.44], [0.1, 0.48], [0.13, 0.5]].map(([a, b]) => new THREE.Vector2(a + 1e-4, b));
        B.add(new THREE.LatheGeometry(p, 14), CLAYD, x, y - 0.02, z, { rz: 0.05, seed: 4, vary: 0.14 });
        B.add(new THREE.SphereGeometry(0.135, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2), CLAY, x - 0.02, y + 0.48, z, { sy: 0.4, rz: 0.05 });
      }
    });
    const [px, pz] = at(-0.75, 0); this.seats = new THREE.Vector3(px, groundAt(px, pz) + 0.6, pz); this.dome = new THREE.Vector3(...at(1, 0)).setY(0); const [ix, iz] = at(0.8, 0); this.dome.set(ix, groundAt(ix, iz) + 0.4, iz);
  }

  _count(M) {
    const C = this.level.counted, nx = Math.sin(C.yaw), nz = Math.cos(C.yaw), n = [nx, 0, nz], tx = nz, tz = -nx;
    const p = (u, h) => { const w = 0.13 * (1 - 0.1 * smoothstep(0.35, 1, (h + 0.5) / 2)) + 0.012; return [C.x + tx * u + nx * w, C.y + h, C.z + tz * u + nz * w]; };
    const stroke = (u, h, l, flat, a) => { const j = (hash(u * 91 + h * 37) - 0.5) * 0.02; const q = flat ? [p(u - l / 2, h + j), p(u, h - j), p(u + l / 2, h + j)] : [p(u + j, h + l / 2), p(u, h), p(u - j, h - l / 2)]; M.strip(q, 0.02, SCORE, a, { n, ends: false }); };
    // rows from the top: singles, a flat one now and then; then in twos
    const rows = [[1, 1, 0, 1], [1, 1, 1, 0], [1, 0, 1, 1], [2, 2, 0], [2, 0, 2], [2, 2]];
    rows.forEach((R, r) => { let u = -0.2; const h = 1.24 - r * 0.15; for (const k of R) { if (k === 0) { stroke(u + 0.035, h, 0.085, true, 0.95); u += 0.12; } else if (k === 1) { stroke(u, h, 0.1, false, 0.95); u += 0.09; } else { stroke(u, h, 0.1, false, 0.95); stroke(u + 0.035, h, 0.1, false, 0.95); u += 0.13; } } });
    this.count = new THREE.Vector3(C.x + nx * 0.6, C.y + 1.0, C.z + nz * 0.6);
  }

  /** A ring worn or cut in a flat top: a dark groove round a paler middle. */
  _ring(M, x, y, z, r, a, seed, n = 11) {
    M.spot(x, y, z, r * 0.9, r * 0.9, PALE, 0.35, { soft: 0.4, seg: 10 });
    const q = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; q.push([x + Math.cos(t) * r * (1 + 0.04 * (hash(seed + i % n) - 0.5)), y, z + Math.sin(t) * r]); }
    M.strip(q, 0.045, SCORE, a, { ends: false });
  }

  /** What is left in the seats of the round: broken jars standing where they waited. */
  _round(B, M) {
    for (const S of this.level.round.seats) {
      this._ring(M, S.x, S.y, S.z, 0.17, 0.75, S.i);
      if (S.what) B.add(jarGeo([0, 0.3, 0.1, 0.5][S.what] + 0.12 * hash(S.i) * (S.what < 3 ? 1 : 0), S.i, 1.15), [CLAY, CLAYD, '#8f8574', '#b58a63'][S.i % 4], S.x, S.y - 0.02, S.z, { ry: S.i, rz: 0.05 * (hash(S.i * 3) - 0.5), seed: S.i, vary: 0.14 });
    }
    const R = this.level.round.seats, at = R.reduce((b, s) => (Math.abs(s.a - 1.35) < Math.abs(b.a - 1.35) ? s : b), R[0]), nx = Math.sin(at.a), nz = Math.cos(at.a);
    this.waiting = new THREE.Vector3(at.x - nx * 0.9, at.y + 0.4, at.z - nz * 0.9); this.waitLook = new THREE.Vector3(at.x, at.y, at.z);
  }

  /** The stair: a ring worn in each setting-down stone, the last of a jar in one, and dust along the feet of the risers. */
  _steps(B, M) {
    const L = this.level.steps.stones;
    for (const S of L) { this._ring(M, S.x, S.y, S.z, 0.16, 0.8, S.x, 18); if (S.jar) B.add(jarGeo(0.16, 9, 1), CLAYD, S.x, S.y - 0.015, S.z, { seed: 9, vary: 0.14 }); }
    this.setdown = [L[1], L[2]].map((S) => new THREE.Vector3(S.x, S.y + 0.1, S.z));
    for (let i = 1; i < STAIR.N; i++) {
      if (i >= MID.fall0 && i <= MID.fall1 + 1) continue;
      const x = treadX(i) + 0.035, y = treadY(i) + 0.004, q = []; for (let k = 0; k <= 5; k++) q.push([x + 0.03 * hash(i * 3 + k), y, STAIR.z - 1.86 + k * 0.744]);
      M.strip(q, 0.17 + 0.1 * hash(i), SCORE, 0.42, { ends: false });
    }
  }

  _figures() {
    const NR = 10, NA = 48, pos = [], idx = [];
    for (let j = 0; j <= NR; j++) for (let i = 0; i < NA; i++) { const a = i / NA * Math.PI * 2, r = R_FIG * j / NR, x = ARENA.x + Math.cos(a) * r, z = ARENA.z + Math.sin(a) * r; pos.push(x, groundAt(x, z) + 0.012, z); }
    for (let j = 0; j < NR; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + (i + 1) % NA; if (j) idx.push(a, b, a + NA); idx.push(b, b + NA, a + NA); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const U = this.U = { uR: { value: 0 }, uShake: { value: 0 }, uT: { value: 0 } };
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec2 vFig;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvFig = position.xz - vec2(${ARENA.x.toFixed(1)}, ${ARENA.z.toFixed(1)});`);
      s.fragmentShader = 'varying vec2 vFig; uniform float uR; uniform float uShake; uniform float uT;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float fr = length(vFig), fa = atan(vFig.y, vFig.x);
        float fg = cos(fr * 1.5 - 0.5) + 0.62 * cos(fa * 6.0) * smoothstep(0.8, 4.0, fr) * cos(fr * 0.72 + 0.4) + 0.05 * sin(vFig.x * 5.1) * sin(vFig.y * 4.3);
        float fw = 0.27 * (1.0 + uShake * 0.55 * sin(uT * 83.0 + fr * 7.0 + fa * 6.0));
        float ridge = 1.0 - smoothstep(fw * 0.45, fw, abs(fg)), bare = smoothstep(fw, fw * 2.6, abs(fg));
        float seen = smoothstep(uR, uR - 1.2, fr) * smoothstep(${R_FIG.toFixed(1)}, ${(R_FIG - 1.4).toFixed(1)}, fr);
        vec3 pale = vec3(0.74, 0.62, 0.43) * (1.0 + 0.16 * clamp(fg / fw, -1.0, 1.0)), dark = vec3(0.2, 0.145, 0.1);
        diffuseColor.rgb = mix(dark, pale, ridge); diffuseColor.a = max(ridge * 0.95, bare * 0.42) * seen;`);
    };
    this.fig = new THREE.Mesh(g, m); this.fig.name = 'descent-figures'; this.fig.receiveShadow = true; this.fig.renderOrder = 1; this.fig.visible = false; this.group.add(this.fig);
  }

  register(interactions, game) {
    this._game = game;
    const say = (id, pos, look, radius, prompt, title, text) => interactions.add({ id, position: pos, radius, prompt, enabled: true, onInteract: () => game.controller.startInteract(look, 1.1, () => { if (game.hud) game.hud.toast(title, text, 7); }) });
    say('descent-pebbles', this.pebbles, this.pebbles.clone(), 1.4, 'Look at the pebbles', 'A line of pebbles', 'Twenty-three of them along the top of the wall, each set against the last. They are river pebbles, and the river is a long way up. The dust lies thicker on each one than on the one after it.');
    say('descent-seats', this.seats, this.dome, 1.3, 'Look inside', 'Jar seats', 'Rings of fired clay, set on the floor to stand round-bottomed jars in. One jar is still in its ring with the lid on. The sand in the other two has kept the shape of what stood there.');
    this.setdown.forEach((at, k) => say('descent-setdown' + (k ? '-2' : ''), at, at.clone(), 1.2, 'Look at the block', 'A setting-down stone', k
      ? 'Another of the blocks they set their loads down on. The foot of a jar is still in the ring of this one, broken off level. Nobody came back up for it.'
      : 'A square block against the wall, with a ring worn in the top the size of a jar\'s foot. There is one every so often, all the way down. The ring is worn deepest on the side toward the drop. They stopped here often, and they looked where they were going.'));
    say('descent-waiting', this.waiting, this.waitLook, 1.5, 'Look at the seats', 'Where they waited', 'A low course of blocks along the foot of the wall, a ring cut in the top of each. Every ring fits the foot of a jar. They sat here in a row with their backs to the clay until it was their turn on the floor.');
    say('descent-count', this.count, this.count.clone(), 1.5, 'Look at the stone', 'Strokes in a stone', 'Someone stood behind this and kept count. A tall stroke for each blow that came down from above, a flat one for each that came round low. Halfway down the stone, the tall ones start to come in twos.');
  }

  update(dt, ctx) {
    // (all of it small: not drawn before he is on the stair, nor from the levels further on)
    const p = ctx.pos, on = this.level.group.visible && p.y < -6.4 && p.x < 285; if (this.group.visible !== on) this.group.visible = on;
    if (!on) return;
    const S = ctx.sound, G = this.world.shared && this.world.shared.uGust ? this.world.shared.uGust.value : 0;
    const F = this.fall, ev = ctx.c && ctx.c.events;
    let near = null, nd = 81;
    for (const r of this.runs) { const d = (p.x - r.x) ** 2 + (p.z - r.z) ** 2; if (d < nd) { nd = d; near = r; } }
    let hard = false, hit = false;
    if (ev) for (const e of ev) { if (e.type === 'land' && e.impact > 4) hard = true; if (e.type === 'attack' || e.type === 'plunge') hit = true; }
    if (F) {
      this._hiss = Math.max(0, this._hiss - dt);
      if (near && (hard || (ctx.c && ctx.c.speed > 5.5 && nd < 20))) {
        F.shake(hard ? 0.85 : 0.4);
        if (this._hiss <= 0 && S && S.ready) { this._hiss = 2.5; this._v.set(near.x, near.y, near.z); const o = S._out(this._v, hard ? 0.7 : 0.4); if (o) S._noise(o, { dur: 1.9, type: 'highpass', freq: 3800, q: 0.4, gain: 0.05, attack: 0.25, sweep: 0.8 }); }
      }
      F.update(dt, G);
    }
    if (this._won) {
      const U = this.U; U.uT.value += dt;
      if (U.uR.value < 14) { U.uR.value += dt * 1.5; U.uShake.value = Math.max(0, 1 - U.uR.value / 13); } else if (U.uShake.value > 0) U.uShake.value = Math.max(0, U.uShake.value - dt * 0.8);
      if ((hard || hit) && Math.hypot(p.x - ARENA.x, p.z - ARENA.z) < ARENA.r && Math.abs(p.y - ARENA.y) < 1.5) {
        U.uShake.value = Math.min(1, U.uShake.value + 0.8);
        if (ctx.time - this._hum > 0.9 && S && S.ready) { this._hum = ctx.time; this._v.set(ARENA.x, ARENA.y, ARENA.z); const o = S._out(this._v, 0.7); if (o) { S._tone(o, { freq: 73.4, dur: 2.4, gain: 0.13, attack: 0.06 }); S._tone(o, { freq: 110.4, dur: 1.8, gain: 0.05, attack: 0.1 }); } }
      }
    }
  }
}
