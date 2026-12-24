// The screeds: the one thing out here that is not safe.
//
// What they are (canon): the Makers wrote land in level beds, and a bed is made level by drawing a long straight board
// over it on its edge, shod with fired clay, one of them at each end. Whatever stood up out of the wet was taken off.
// Woken, a screed keeps a level: a round of open ground, scraped flat and ruled with long straight lines, the grass cut
// off dead even round the edge, nothing at all standing on it. It walks its work the way two people walk a board: one
// end swung round past the other, then the other. He stands up out of the ground. It takes him off.
//
//  - It stops, and knocks both ends down, one after the other: seen.
//  - The run (from far off): it turns its whole length to him, leans back, the ground hums and the grains jump in front
//    of its edge; then it comes, straight, long and low. Jump it. A rock in its way stops it dead.
//  - The swing (nearer): one end bites into the ground and the other comes round. Go in to the end that is planted; or
//    strike it as it comes, facing it, and it goes over.
//  - The fall (close in, or when it has missed twice): it goes up on its end, taller than two of him, stands there,
//    turning to him, stops turning, and comes down flat. Step to the side.
//  - After a run or a fall its edge is in the ground, and it is open.
//  - It never leaves its level. Step off it, and it knocks once and goes back to its lines, and mends.
//  - In the dust, and at night, it lies flat (and wakes if it is walked up on at night, slower to know him).
//
// Broken at its joint it lies in two where it fell, until he has rested. One link to the game's combat for all four
// (they keep their own levels, far apart: only the one he is on is ever up).
// Two draws: the boards (halves, instanced), and the level he is near, laid on the ground.

import * as THREE from 'three';
import { TAU, clamp, clamp01, lerp, smoothstep, angleDiff, makeRng, noise2, easeInOutSine } from '../../core/math.js';
import { FoeLink } from '../../descent/life/foe.js';
import { HAUNTS, LEVEL_R, WIND } from './plan.js';
import { SCREED, screedGeo } from './shapes.js';
import { movingMat } from './mats.js';
import { screedKnock, screedHum, screedRun, screedPlant, screedRear, screedFall, screedCrack } from './voices.js';

export const K = {
  hp: 21, see: LEVEL_R + 0.5, leave: LEVEL_R + 2.6, notice: 1.0,
  run: { wind: 0.72, speed: 9.2, over: 4.2, h: 0.23, dmg: 14, open: 1.7, k: 1.4, min: 4.2 },
  swing: { wind: 0.62, dur: 0.5, arc: 3.5, dmg: 13, reach: 4.7, turned: 2.0, k: 1.6, rec: 0.7 },
  fall: { rise: 0.85, stand: 0.62, fix: 0.3, drop: 0.3, dmg: 18, w: 0.62, open: 1.9, k: 1.5 },
  rest: 0.55, parryS: 0.5,
};

class ScreedLink extends FoeLink {
  constructor() { super(null); this.proxy.name = 'low-screed'; }
  parried(at, toldAt = -Infinity) {
    const c = this.controller; if (!c || c.state !== 'attack' || !this.blowFresh || this.blowAt < toldAt - 0.05 || c.stateT > K.parryS) return false;
    const dx = at.x - c.pos.x, dz = at.z - c.pos.z, d = Math.hypot(dx, dz) || 1; return (Math.sin(c.yaw) * dx + Math.cos(c.yaw) * dz) / d > 0.2;
  }
  hurt(at, amount, push, parryAt = null, toldAt = -Infinity) {
    const c = this.controller, r = super.hurt(at, amount, push, parryAt, toldAt); if (r === 'hit' && c && c.hurt) c.hurt(amount >= 14); return r;
  }
  parryFeel(at) { const n = this.parries; this.parries = 5; super.parryFeel(at); this.parries = n + 1; }                       // (its words are its own: screeds.js _say)
}

export class Screeds {
  constructor(wild) { this.wild = wild; this.low = wild.low; this.list = []; this.link = new ScreedLink(); this.link.foe = this; this.cur = null; this._say = new Set(); this.marks = null; this._cx = 0; this._cz = 0; this.wins = 0; }
  *build(group) {
    const W = this.low.world, r = makeRng(8303);
    HAUNTS.forEach((h, i) => this.list.push({ i, hx: h.x, hz: h.z, x: h.x, z: h.z, y: 0, yaw: r() * TAU, line: r() * TAU, st: 'work', t: 0, hp: K.hp, end: 1, step: 0, lift: 0, tilt: 0, rear: 0, sink: 0, flash: 0, gap: 0, d: 1e9, away: 0, miss: 0, last: '', n: 0, sh: 0 }));
    for (const o of this.list) o.y = this.low.land.groundAt(o.x, o.z);
    this.mat = movingMat(W.shared, { glow: 0.5, side: THREE.DoubleSide }); this.im = new THREE.InstancedMesh(screedGeo(W.strata), this.mat, this.list.length * 2); yield;
    this.im.name = 'low-screeds'; this.im.castShadow = this.im.receiveShadow = true; this.im.frustumCulled = false; this.im.count = 0; this.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); group.add(this.im);
    this.group = group; this.levels = []; this._m = new THREE.Matrix4(); this._m2 = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._v = new THREE.Vector3(); this._p = new THREE.Vector3(); this._s = new THREE.Vector3(1, 1, 1);
  }
  /** The level: a thin sheet on the ground, scraped pale, ruled with the lines its edge left. It is laid on the land's own
   *  triangles (on a grid of its own the land's ridges stood up through it as dark shards). */
  _level(o) {
    const T = this.low.land, R = LEVEL_R + 1.6, P = [], A = [], I = [], s = Math.sin(o.line), c = Math.cos(o.line);
    // each grid the land has here (its own, and any finer one laid in it), cells cut into `cut` x `cut`, less those `skip` says
    const lay = (G, cut, skip) => {
      const st = G.st / cut, i0 = Math.max(0, Math.floor((o.hx - R - G.x0) / G.st)), i1 = Math.min(G.nx - 1, Math.ceil((o.hx + R - G.x0) / G.st)), j0 = Math.max(0, Math.floor((o.hz - R - G.z0) / G.st)), j1 = Math.min(G.nz - 1, Math.ceil((o.hz + R - G.z0) / G.st)); if (i1 <= i0 || j1 <= j0) return;
      const w = (i1 - i0) * cut + 1, h = (j1 - j0) * cut + 1, at = new Int32Array(w * h).fill(-1), al = [];
      const v = (i, j) => { const k = j * w + i; if (at[k] >= 0) return at[k]; const x = G.x0 + i0 * G.st + i * st, z = G.z0 + j0 * G.st + j * st, dx = x - o.hx, dz = z - o.hz, a = smoothstep(R, R - 2.4, Math.hypot(dx, dz) + 2.2 * (noise2(x * 0.5, z * 0.5) - 0.5)); P.push(x, G.at(x, z) + 0.022, z); A.push(dx * c - dz * s, dx * s + dz * c, a); al[at[k] = P.length / 3 - 1] = a; return at[k]; };
      for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
        const ci = i0 + (i / cut | 0), cj = j0 + (j / cut | 0), mx = G.x0 + (ci + 0.5) * G.st, mz = G.z0 + (cj + 0.5) * G.st; if (Math.hypot(mx - o.hx, mz - o.hz) > R + 1.2 || (skip && skip(mx, mz))) continue;
        const a = v(i, j), b = v(i, j + 1), d = v(i + 1, j), e = v(i + 1, j + 1); if (al[a] + al[b] + al[d] + al[e] <= 0) continue;
        if ((ci + cj) & 1) I.push(a, b, d, d, b, e); else I.push(a, b, e, a, e, d);
      }
    };
    lay(T.T, 2, (x, z) => T.patchAt(x, z)); for (const Q of T.patches) lay(Q.G, 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aL', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I); g.computeVertexNormals();
    if (!this.lmat) {
      this.lmat = new THREE.MeshLambertMaterial({ color: '#d9c39c', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const nz = this.low.world.shared.uNoise;
      this.lmat.onBeforeCompile = (sh) => {
        sh.uniforms.uNoise = nz; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aL; varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL = aL;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uNoise; varying vec3 vL;').replace('#include <color_fragment>', `
          float n1 = texture2D(uNoise, vL.xy * 0.05).r, n2 = texture2D(uNoise, vL.xy * vec2(0.9, 0.02)).g, n3 = texture2D(uNoise, vL.xy * vec2(3.1, 0.05)).b;
          float bay = abs(fract(vL.x / 4.2 + 0.03 * n1) - 0.5) * 4.2, w = fwidth(vL.x);                       // the ridge each pass leaves at its ends
          float ridge = smoothstep(0.12 + w, 0.0, bay), fine = (n2 - 0.5) * 0.24 + (n3 - 0.5) * 0.2 * clamp(1.4 - w * 9.0, 0.0, 1.0);
          diffuseColor.rgb *= 0.9 + fine + 0.16 * ridge - 0.22 * smoothstep(0.26 + w, 0.12, bay) * (1.0 - ridge) + 0.12 * (n1 - 0.5);
          diffuseColor.a = vL.z * (0.72 + 0.2 * n1);`);
      };
    }
    const m = new THREE.Mesh(g, this.lmat); m.name = 'low-level'; m.receiveShadow = true; m.renderOrder = 1; this.group.add(m); return m;
  }

  // ---- what the game's combat asks of it (descent/life/foe.js)
  get alive() { const o = this.cur; return !!o && o.st !== 'down' && o.st !== 'flat' && o.st !== 'work'; }
  get cx() { return this._cx; } get cz() { return this._cz; }
  get y0() { return this.cur ? this.cur.y : -1e4; } get top() { const o = this.cur; return o ? o.y + (o.rear > 0.3 ? 2.2 : 1.05) : -1e4; }
  /** The nearest point along its board to p, at the ground. */
  _on(o, x, z) { const s = Math.sin(o.yaw), c = Math.cos(o.yaw), L = SCREED.half * (o.rear > 0.5 ? 0.25 : 1), t = clamp((x - o.x) * c - (z - o.z) * s, -L, L); _n.t = t; _n.x = o.x + c * t; _n.z = o.z - s * t; _n.d = Math.hypot(x - _n.x, z - _n.z); return _n; }
  struck(p, dx, dz, power, ray) {
    const o = this.cur; if (!this.alive || this.wild.dust > 0.5) return false; const q = this._on(o, p.x, p.z); if (q.d > (ray ? 0.6 : 0.62) || p.y < o.y - 0.4 || p.y > this.top + 0.5) return false;
    if (o.st === 'home') this._to(o, 'notice');
    let k = o.st === 'open' ? o.openK : o.st === 'swing' || o.st === 'run' || o.st === 'drop' ? 0.35 : 0.55; if (ray) k *= 0.8;
    o.hp -= power * k; o.flash = 1; o.sh = 1; this._jolt(o, dx, dz, q.t / SCREED.half, ray ? 0.7 : Math.min(1.7, 0.6 + 0.4 * power)); const S = this.sound; if (o.st !== 'open') { o.x += dx * 0.06; o.z += dz * 0.06; }
    this._v.set(q.x, o.y + 0.4, q.z); this.wild.puffs.spawn(q.x, o.y + 0.4, q.z, 5, 0.9, dx * 0.6, dz * 0.6, 0.7); const f = 1 - o.hp / K.hp; if (S && Math.floor(f * 3) > (o.cr || 0)) { o.cr = Math.floor(f * 3); screedCrack(S, this._v); }
    if (o.hp <= 0) { this._break(o, S); this.link.felled(); } return true;
  }
  /** (Drawn only, as all of J is.) What a blow does to a board: it rocks over on its edge the way it was struck, slews round if that was toward an end, and the end that was struck jumps. */
  _jolt(o, dx, dz, t, k) {
    const J = o.J || (o.J = { t: 0, vt: 0, l: 0, vl: 0, y: 0, vy: 0 }), l = Math.hypot(dx, dz) || 1, f = (dx * Math.sin(o.yaw) + dz * Math.cos(o.yaw)) / l, up = 1 - Math.min(1, o.rear * 1.5);
    J.vt += (f < 0 ? -1 : 1) * (5 + 4 * Math.abs(f)) * k * (0.35 + 0.65 * up); J.vy -= t * f * 4 * k * up; J.vl += (t < 0 ? -1 : 1) * (2.1 + 1.6 * Math.abs(t)) * k * (0.4 + 0.6 * up);
  }
  _springs(o, dt) {
    const J = o.J; if (!J) return; const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (let i = 0; i < n; i++) { J.vt -= (170 * J.t + 9 * J.vt) * h; J.t += J.vt * h; J.vl -= (230 * J.l + 11 * J.vl) * h; J.l += J.vl * h; J.vy -= (120 * J.y + 10 * J.vy) * h; J.y += J.vy * h; }
  }
  _break(o, S) {
    this._to(o, 'down'); this.wins++; o.bx = o.x; o.bz = o.z; o.rear0 = o.rear; o.by = o.yaw; o.tilt0 = o.tilt; if (S) screedCrack(S, this._v, true); this.wild.note('screed-down', o.x, o.z, 14);
    const g = this.low.game; if (g && g.hud) this.wild.toastOnce('lowScreed', 'Broken at the joint', 'The board has come in two and lies where it fell. Nothing will keep this ground level now, for a while.', 6);
    if (g) { g.slowMo = Math.max(g.slowMo || 0, 0.4); if (g.input) g.input.rumble(0.7, 0.5, 240); }
  }
  get sound() { const g = this.low.game; return g && g.sound; }
  _to(o, st) { o.st = st; o.t = 0; o.hit = false; o.told = false; o.landed = false; }
  _open(o, s, k) { this._to(o, 'open'); o.openS = s; o.openK = k; }
  awake() { const o = this.cur; return !!o && this.alive && o.st !== 'home'; }
  /** All of them whole again, and at their work. */
  reset() { for (const o of this.list) { o.hp = K.hp; o.cr = 0; o.gap = o.step = 0; o.shift = undefined; o.over2 = o.flatOpen = false; o.rear = o.tilt = o.sink = o.lift = 0; o.x = o.hx; o.z = o.hz; this._to(o, 'work'); } this.link.kb.set(0, 0, 0); this.cur = null; }
  tell(id, t, s, n = 7) { if (this._say.has(id)) return; this._say.add(id); const g = this.low.game; if (g && g.hud) g.hud.toast(t, s, n); }

  update(dt, ctx, w) {
    const p = ctx.pos, c = ctx.c; let near = null, bd = 75, n = 0;
    for (const o of this.list) { o.d = Math.hypot(p.x - o.hx, p.z - o.hz); if (o.d < bd) { bd = o.d; near = o; } }
    if (!this.alive) this.cur = near; else if (this.cur !== near && this.cur.d > 60) { this._to(this.cur, 'work'); this.cur = near; }
    this.link.update(dt, near && near.d < 30 ? c : null); if (near && near.d < 30 && c && this.link.blowAt < 0) this.link.blowAt = -9;
    for (const o of this.list) {
      if (o.d > 80) { if (o.st !== 'down' && o.st !== 'work') { this._to(o, 'work'); o.x = o.hx; o.z = o.hz; } continue; }
      this._one(o, dt, p, c, w); this._springs(o, dt); this._draw(o, n); n += 2;
    }
    this.im.count = n; this.im.visible = n > 0; if (n) this.im.instanceMatrix.needsUpdate = true;
    for (const o of this.list) { const on = o === near && o.d < 62; if (on && !this.levels[o.i]) this.levels[o.i] = this._level(o); if (this.levels[o.i]) this.levels[o.i].visible = on; }
    if (this.cur) { const q = this._on(this.cur, p.x, p.z); this._cx = q.x; this._cz = q.z; }
  }
  /** The board kept on its level. */
  _keep(o, r = LEVEL_R - 0.5) { const dx = o.x - o.hx, dz = o.z - o.hz, d = Math.hypot(dx, dz); if (d > r) { o.x = o.hx + dx / d * r; o.z = o.hz + dz / d * r; return true; } return false; }
  _turn(o, yaw, dt, v) { let a = angleDiff(o.yaw, yaw); if (Math.abs(a) > Math.PI / 2 && !o.told) { /* (either face of it will do) */ } o.yaw += clamp(a, -v * dt, v * dt); return Math.abs(angleDiff(o.yaw, yaw)); }
  /** Walks its board: one end swung past the other, then the other; along `line`. */
  _walk(o, dt, v, w) {
    if (o.step <= 0) { o.end = -o.end; o.step = 1; const s = Math.sin(o.yaw), c = Math.cos(o.yaw); o.px = o.x + c * SCREED.half * 0.92 * o.end; o.pz = o.z - s * SCREED.half * 0.92 * o.end; o.y0a = o.yaw; const want = o.line + 0.36 * o.end; o.y1a = o.yaw + clamp(angleDiff(o.yaw, want), -0.9, 0.9); }
    o.step -= dt * v; const u = easeInOutSine(clamp01(1 - o.step)); o.yaw = lerp(o.y0a, o.y1a, u); const s = Math.sin(o.yaw), c = Math.cos(o.yaw); o.x = o.px - c * SCREED.half * 0.92 * o.end; o.z = o.pz + s * SCREED.half * 0.92 * o.end; o.lift = -o.end * 0.1 * Math.sin(Math.PI * u); if (o.step <= 0 && o.d < 40) { screedPlant(this.sound, this._v.set(o.px, o.y, o.pz)); const e = -SCREED.half * o.end; w.puffs.spawn(o.x + c * e, o.y + 0.05, o.z - s * e, 5, 0.5, 0, 0, 0.8); }
  }
  _one(o, dt, p, c, w) {
    const T = this.low.land, S = this.sound; o.t += dt; o.flash = Math.max(0, o.flash - dt * 4); o.sh = Math.max(0, o.sh - dt * 5); const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz), toHim = Math.atan2(dx, dz), H = Math.hypot(p.x - o.hx, p.z - o.hz), gh = T.groundAt(p.x, p.z);
    const here = c && c.state !== 'wave' && Math.abs(p.y - gh) < 3 && Math.abs(gh - T.groundAt(o.hx, o.hz)) < 5, low = o.hp < K.hp * 0.45, q = low ? 0.82 : 1;
    if (o.d < 24 && o.st !== 'down') w.note('screed-first', o.hx, o.hz, 24);
    const lie = w.dust > 0.22; if (lie && o.st !== 'down' && o.st !== 'flat') { this._to(o, 'flat'); if (o.d < 26) w.note('screed-dust', o.hx, o.hz, 26); }
    // he has gone off it (or come apart)
    const fighting = o.st !== 'work' && o.st !== 'down' && o.st !== 'flat' && o.st !== 'home'; if (fighting && (H > K.leave || !here)) { o.away += dt; if (o.away > 0.5 && o.st !== 'run' && o.st !== 'drop' && o.st !== 'swing') { this._to(o, 'home'); if (S) screedKnock(S, this._v.set(o.x, o.y, o.z), 0.4); w.note('screed-leave', o.x, o.z, 30); } } else o.away = 0;
    switch (o.st) {
      case 'work': {   // its lines, out and back across the level
        const night = w.night > 0.6; o.hp = Math.min(K.hp, o.hp + dt * 0.8); if (o.hp >= K.hp) { o.cr = 0; } o.gap = 0.06 * (1 - o.hp / K.hp);
        if (night) { o.tilt += (1.45 - o.tilt) * Math.min(1, dt * 1.5); o.lift *= 0.95; }
        else { o.tilt += (0.05 - o.tilt) * Math.min(1, dt * 2); o.rear = 0; const fx = Math.sin(o.line), fz = Math.cos(o.line); if ((o.x - o.hx) * fx + (o.z - o.hz) * fz > LEVEL_R - 4 && o.step <= 0) { o.line += Math.PI; const a = (o.n++ % 5 - 2) * 2.1; o.shift = a; } if (o.step <= 0 && o.shift !== undefined) { const sx = Math.cos(o.line), sz = -Math.sin(o.line), at = (o.x - o.hx) * sx + (o.z - o.hz) * sz; o.x += clamp(o.shift * (Math.cos(o.line) > 0 ? 1 : -1) - at, -0.5, 0.5); o.shift = Math.abs(at - o.shift) < 0.6 ? undefined : o.shift; } this._walk(o, dt, 0.72, w); this._keep(o); }
        if (here && H < (night ? 7 : K.see) && !w.drays.riding) this._to(o, 'notice');
        break;
      }
      case 'notice': {   // both ends knocked down
        o.tilt += (0 - o.tilt) * Math.min(1, dt * 6); o.rear *= 1 - Math.min(1, dt * 5); this._turn(o, toHim, dt, 1.6); o.lift = 0.22 * (o.t < 0.3 ? Math.sin(o.t / 0.3 * Math.PI) : o.t < 0.6 ? -Math.sin((o.t - 0.3) / 0.3 * Math.PI) : 0); if (!o.told) { o.told = true; o.miss = 0; if (S) screedKnock(S, this._v.set(o.x, o.y + 0.4, o.z)); this.tell('wake', 'A screed', '<i>A long board on its edge, one end swung past the other, scraping the ground level. It stops. It knocks both its ends down, and turns its whole length to you.</i><br><small>When it leans back and the ground hums, jump as it comes. When one end digs in, get in close to that end, or strike as the other comes round. When it stands up on end, step aside.</small>', 11); }
        if (o.t > K.notice) this._pick(o, d); break;
      }
      case 'pause': { this._turn(o, toHim, dt, 2.1); o.tilt *= 1 - Math.min(1, dt * 6); o.lift *= 1 - Math.min(1, dt * 6); o.rear *= 1 - Math.min(1, dt * 6); if (o.t > K.rest * q) this._pick(o, d); break; }
      // ---- the run
      case 'lean': {
        const W = K.run.wind * q, u = clamp01(o.t / W); if (u < 0.72) this._turn(o, Math.atan2(p.x + (c.vel ? c.vel.x * 0.22 : 0) - o.x, p.z + (c.vel ? c.vel.z * 0.22 : 0) - o.z), dt, 4.2); o.tilt = -0.42 * easeInOutSine(u * 1.2); const fx = Math.sin(o.yaw), fz = Math.cos(o.yaw); o.x -= fx * dt * 0.8 * (1 - u); o.z -= fz * dt * 0.8 * (1 - u);
        if (!o.told) { o.told = true; if (S) screedHum(S, this._v.set(o.x, o.y, o.z), W); } o.sh = Math.max(o.sh, 0.3 * u); if (Math.random() < dt * 50 * u) { const t = (Math.random() - 0.5) * 2 * SCREED.half; w.puffs.spawn(o.x + fz * t + fx * 0.3, o.y + 0.03, o.z - fx * t + fz * 0.3, 1, 1.1, 0, 0, 0.35); }
        if (o.t >= W) { o.fx = fx; o.fz = fz; o.go = 0; o.most = Math.min(13, Math.max(5, d + K.run.over)); this._to(o, 'run'); o.over = false; if (S) screedRun(S, this._v.set(o.x, o.y, o.z), o.most / K.run.speed); } break;
      }
      case 'run': {
        o.tilt += (0.26 - o.tilt) * Math.min(1, dt * 14); const s = K.run.speed * dt * Math.min(1, 0.35 + o.t * 5), x0 = o.x, z0 = o.z; o.x += o.fx * s; o.z += o.fz * s; o.go += s; const edge = this._keep(o, LEVEL_R + 1.2);
        if (Math.random() < dt * 60) { const t = (Math.random() - 0.5) * 2 * SCREED.half; w.puffs.spawn(o.x + o.fz * t + o.fx * 0.2, o.y + 0.05, o.z - o.fx * t + o.fz * 0.2, 2, 0.8, o.fx * 2.4, o.fz * 2.4, 0.7); }
        // over him, or under him: his place against the board's before and after this frame
        const a0 = (p.x - x0) * o.fx + (p.z - z0) * o.fz, a1 = (p.x - o.x) * o.fx + (p.z - o.z) * o.fz, side = Math.abs((p.x - o.x) * o.fz - (p.z - o.z) * o.fx);
        if (!o.hit && side < SCREED.half + 0.2 && a1 < 0.22 && a0 > -0.2) { if (p.y - gh > K.run.h) o.over = true; else { o.hit = true; const r = this.link.hurt(this._p.set(p.x - o.fx, o.y + 0.4, p.z - o.fz), K.run.dmg, 8); if (r === 'perfect' || r === 'dodged') o.over = true; } }
        if (o.over && a1 < -0.4) { o.over = false; w.note('screed-jump', o.x, o.z, 8); }
        const C = this.low.world.collision; this._p.set(o.x + o.fx * 0.4, o.y + 0.1, o.z + o.fz * 0.4); const wall = _solid(C, this._p.x, this._p.z, o.y);
        if (wall) { if (S) screedFall(S, this._p, 0.8); w.note('screed-rock', o.x, o.z, 14); o.miss++; o.sink = 0.05; this._open(o, 2.2, 1.6); break; }
        if (o.go >= o.most || edge) { o.miss += o.hit ? 0 : 1; if (S) screedPlant(S, this._v.set(o.x, o.y, o.z)); o.sink = 0.11; w.puffs.spawn(o.x, o.y + 0.1, o.z, 10, 1.1, o.fx, o.fz, 0.9); this._open(o, K.run.open * q, K.run.k); } break;
      }
      // ---- the swing
      case 'plant': {
        const W = K.swing.wind * q, u = clamp01(o.t / W); if (!o.told) { o.told = true; o.end = o.pickEnd; const s = Math.sin(o.yaw), k = Math.cos(o.yaw); o.px = o.x + k * SCREED.half * o.end; o.pz = o.z - s * SCREED.half * o.end; if (S) screedPlant(S, this._v.set(o.px, o.y, o.pz)); w.puffs.spawn(o.px, o.y + 0.05, o.pz, 8, 0.8, 0, 0, 0.8); this.toldAt = this.link.clock; o.y0a = o.yaw; }
        // the free end draws back and lifts, the board turned about the planted one
        const back = -0.55 * easeInOutSine(u) * o.sgn; o.yaw = o.y0a + back; this._pivot(o); o.lift = -o.end * 0.16 * easeInOutSine(u); if (u > 0.55) o.sh = Math.max(o.sh, 0.5); if (o.t >= W) { o.y0a = o.yaw; this.toldAt = this.link.clock - 0.16; this._to(o, 'swing'); o.prev = 0; const S2 = S; if (S2) screedRun(S2, this._v.set(o.x, o.y, o.z), 0.4); } break;
      }
      case 'swing': {
        const u = clamp01(o.t / K.swing.dur), e = u * u * (3 - 2 * u), a = K.swing.arc * e; o.yaw = o.y0a + a * o.sgn; this._pivot(o); o.lift = -o.end * 0.16 * (1 - 0.7 * u); const ex = o.px - Math.cos(o.yaw) * 2 * SCREED.half * o.end, ez = o.pz + Math.sin(o.yaw) * 2 * SCREED.half * o.end; if (Math.random() < dt * 60) w.puffs.spawn(ex, o.y + 0.1, ez, 2, 0.8, 0, 0, 0.7);
        // him, by his bearing about the planted end: has the board passed over it this frame, and is he far enough out for it to have weight?
        const bx = p.x - o.px, bz = p.z - o.pz, r = Math.hypot(bx, bz), him = Math.atan2(bx, bz), bd0 = Math.atan2(-Math.cos(o.y0a + o.prev * o.sgn) * o.end, Math.sin(o.y0a + o.prev * o.sgn) * o.end), rel = o.sgn * angleDiff(bd0, him), stepA = a - o.prev; o.prev = a;
        if (!o.hit && r > 1.35 && r < K.swing.reach + 0.35 && rel > -0.12 && rel < stepA + 0.3 / r && p.y - gh < 1.15) {
          const at = this._p.set(p.x - Math.sin(him + o.sgn * 1.57) * 0.6, o.y + 0.6, p.z - Math.cos(him + o.sgn * 1.57) * 0.6), res = this.link.hurt(at, K.swing.dmg, 7, this._v.set(o.x, o.y + 0.5, o.z), this.toldAt); o.hit = true;
          if (res === 'parried') { w.note('screed-turned', o.x, o.z, 9); this.tell('turned', 'Turned', '<i>You met the board as it came round, and it went over on its back.</i><br><small>When one end digs in, strike as the other comes, facing it.</small>', 6); this._open(o, K.swing.turned, K.swing.k); o.over2 = true; if (S) screedFall(S, this._v.set(o.x, o.y, o.z), 0.6); break; }
        } else if (!o.hit && r <= 1.35 && u > 0.5) { w.note('screed-close', o.x, o.z, 6); }
        if (u >= 1) { o.miss += o.hit ? 0 : 1; this._keep(o); this._open(o, K.swing.rec * q, 1.15); } break;
      }
      // ---- the fall
      case 'rear': {   // up on its end
        const u = clamp01(o.t / (K.fall.rise * q)); if (!o.told) { o.told = true; o.end = o.pickEnd; const s = Math.sin(o.yaw), k = Math.cos(o.yaw); o.px = o.x + k * SCREED.half * o.end; o.pz = o.z - s * SCREED.half * o.end; if (S) screedRear(S, this._v.set(o.x, o.y + 1, o.z)); w.note('screed-rear', o.x, o.z, 14); }
        const e = easeInOutSine(u); o.rear = e; o.x = lerp(o.x, o.px, Math.min(1, e * 0.5)); o.z = lerp(o.z, o.pz, Math.min(1, e * 0.5)); if (u >= 1) { o.x = o.px; o.z = o.pz; this._to(o, 'stand'); } break;
      }
      case 'stand': { const all = K.fall.stand * q, fix = o.t > all; if (!fix) this._turn(o, toHim + Math.PI / 2 * o.end, dt, 3.4); else if (!o.told) { o.told = true; o.flash = 1; if (S) screedCrack(S, this._v.set(o.x, o.y + 2, o.z)); } o.rear = 1 + (fix ? -0.05 * Math.sin((o.t - all) / K.fall.fix * Math.PI) : 0); if (!fix) o.sh = Math.max(o.sh, 0.25); if (o.t > all + K.fall.fix) this._to(o, 'drop'); break; }
      case 'drop': {
        const u = clamp01(o.t / K.fall.drop); o.rear = 1 - u * u; if (u >= 1 && !o.landed) {
          o.landed = true; o.rear = 0; const s = Math.sin(o.yaw), k = Math.cos(o.yaw), ux = -k * o.end, uz = s * o.end, al = (p.x - o.x) * ux + (p.z - o.z) * uz, sd = Math.abs((p.x - o.x) * uz - (p.z - o.z) * ux); const g = this.low.game;
          if (al > -0.3 && al < 2 * SCREED.half + 0.3 && sd < K.fall.w && p.y - gh < 1.2) { this.link.hurt(this._p.set(p.x - uz * 0.5, o.y + 0.5, p.z + ux * 0.5), K.fall.dmg, 7); o.hit = true; } else w.note('screed-miss', o.x, o.z, 7);
          o.x += ux * SCREED.half; o.z += uz * SCREED.half; if (S) screedFall(S, this._v.set(o.x, o.y, o.z)); for (let i = -4; i <= 4; i++) w.puffs.spawn(o.x + ux * i * 0.5, o.y + 0.06, o.z + uz * i * 0.5, 3, 1.1, 0, 0, 0.9); if (g && g.cam) g.cam.shake = Math.max(g.cam.shake, 0.06 * (1 - smoothstep(3, 14, d))); o.miss = 0; o.sink = 0.1; o.flatOpen = true; this._open(o, K.fall.open * q, K.fall.k);
        } break;
      }
      case 'open': {   // its edge in the ground, or over on its back
        const over = o.over2 || o.flatOpen, u = o.t / o.openS; o.lift *= 1 - Math.min(1, dt * 8); o.rear *= 1 - Math.min(1, dt * 10); const want = over ? (o.over2 ? -1.35 : 1.4) : 0.42; o.tilt += ((u < 0.8 ? want : 0) - o.tilt) * Math.min(1, dt * (u < 0.8 ? 12 : 7)); if (u > 0.78) o.sh = Math.max(o.sh, 0.7);
        if (u >= 1) { o.over2 = o.flatOpen = false; o.sink = 0; this._keep(o); this._to(o, 'pause'); } break;
      }
      case 'home': { o.tilt += (0.05 - o.tilt) * Math.min(1, dt * 4); o.rear *= 1 - Math.min(1, dt * 5); o.sink = 0; if (o.t > 1.2) { o.step = 0; this._to(o, 'work'); } if (here && H < K.see - 1) this._to(o, 'pause'); break; }
      case 'flat': { o.rear *= 1 - Math.min(1, dt * 6); o.lift *= 0.9; o.sink = 0; o.tilt += (1.5 - o.tilt) * Math.min(1, dt * 4); if (w.dust < 0.1 && o.t > 2) this._to(o, 'work'); break; }
      case 'down': { const u = clamp01(o.t / 0.55), e = u * u; o.rear = (o.rear0 || 0) * (1 - e); o.tilt = lerp(o.tilt0 || 0, 1.5, e); o.gap = 0.1 + 0.55 * easeInOutSine(clamp01(o.t / 0.8)); o.lift *= 0.9; o.sink = 0; o.kink = 0.5 * e; if (u >= 1 && !o.landed) { o.landed = true; if (S) screedFall(S, this._v.set(o.x, o.y, o.z)); w.puffs.spawn(o.x, o.y + 0.05, o.z, 16, 1.2, 0, 0, 1); } break; }
    }
    if (o.st !== 'down') { o.kink = 0; o.gap = 0.07 * (1 - o.hp / K.hp); }
    o.y = this.low.land.groundAt(o.x, o.z); void TAU; void WIND;
  }
  _pivot(o) { o.x = o.px - Math.cos(o.yaw) * SCREED.half * o.end; o.z = o.pz + Math.sin(o.yaw) * SCREED.half * o.end; }
  /** What next: by how far off he is, and what it did last. */
  _pick(o, d) {
    const q = this._on(o, this.low.game.controller.pos.x, this.low.game.controller.pos.z), s = Math.sin(o.yaw), c = Math.cos(o.yaw), p = this.low.game.controller.pos, t = (p.x - o.x) * c - (p.z - o.z) * s; let a;
    if (d > K.run.min) a = 'lean'; else if (o.miss >= 2 || (d < 1.9 && o.last !== 'rear') || o.last === 'plant') a = o.last === 'rear' ? 'plant' : 'rear'; else a = 'plant';
    o.last = a; this._to(o, a); void q;
    if (a === 'plant') { o.pickEnd = t > 0 ? -1 : 1; const f = (p.x - o.x) * s + (p.z - o.z) * c; o.sgn = -o.pickEnd * (f >= 0 ? 1 : -1) * -1; o.sgn = f >= 0 ? o.pickEnd : -o.pickEnd; }
    if (a === 'rear') o.pickEnd = t > 0 ? -1 : 1;
  }
  /** What is only drawn of it, over what it is doing: into _x (tilt, lift, up). It chatters as it leans; draws back before it drops; and works to get itself out, a heave at a time. */
  _extra(o) {
    let tilt = 0, lift = 0, up = 0; const J = o.J;
    if (o.st === 'lean') { const u = clamp01(o.t / K.run.wind); // (it comes up off its edge as it gathers itself, rocking from end to end, and is down on it again as it goes: from in front the lean alone is hardly seen)
      tilt = -0.2 * u; lift = 0.055 * u * Math.sin(o.t * 46) + 0.13 * Math.sin(u * Math.PI) * Math.sin(u * 15.7); up = 0.05 * u + 0.30 * Math.sin(Math.PI * Math.pow(u, 0.8)); }
    else if (o.st === 'stand') { const a = o.t - K.fall.stand * (o.hp < K.hp * 0.45 ? 0.82 : 1); tilt = 0.05 * Math.sin(o.t * 9) * Math.exp(-2.5 * o.t); if (a > 0) up = -0.17 * Math.sin(clamp01(a / K.fall.fix) * Math.PI * 0.5); }
    else if (o.st === 'drop') up = -0.17 * (1 - smoothstep(0, 0.4, o.t / K.fall.drop));
    else if (o.st === 'open' && o.openS > 1) {   // (three heaves, each a little further)
      const q = (o.t / o.openS - 0.26) / 0.17, n = Math.floor(q); if (q > 0 && n < 3) { const v = q - n, b = Math.sin(Math.PI * Math.min(1, v * 1.25)) * (0.6 + 0.2 * n); if (o.over2 || o.flatOpen) { tilt = (o.over2 ? 1 : -1) * 0.34 * b; lift = 0.05 * b * (n & 1 ? 1 : -1); } else { tilt = -0.2 * b; lift = 0.09 * b * (n & 1 ? 1 : -1); } if (n !== o.hv) { o.hv = n; if (o.d < 40) this.wild.puffs.spawn(o.x, o.y + 0.05, o.z, 5, 0.8, 0, 0, 0.6); } } else o.hv = -1;
    }
    if (J) { tilt += J.t; lift += J.l; } _x.tilt = tilt; _x.lift = lift; _x.up = up; _x.yaw = J ? J.y : 0;
  }
  _draw(o, i) {
    this._extra(o); const X = _x, high = o.st === 'rear' || o.st === 'stand' || o.st === 'drop';
    const s = o.sh > 0.02 ? (Math.random() - 0.5) * 0.05 * o.sh : 0, T = this.low.land, sy = Math.sin(o.yaw), c = Math.cos(o.yaw), L = SCREED.half, e = o.end;
    // lying along the ground: from the ground under its two ends
    const ya = T.groundAt(o.x + c * L, o.z - sy * L), yb = T.groundAt(o.x - c * L, o.z + sy * L), flat = Math.max((ya + yb) / 2, T.groundAt(o.x, o.z)); let mid = flat, roll = Math.atan2(ya - yb, 2 * L), gone = 0;
    if (high) {   // (it goes up about the end that is planted, and that end stays where it is, on its own ground)
      gone = (o.px - o.x) * c - (o.pz - o.z) * sy; const yp = T.groundAt(o.px, o.pz), D = (gone - 2 * L * e); roll = Math.atan2(e * (yp - T.groundAt(o.x + c * D, o.z - sy * D)), 2 * L); mid = lerp(yp - gone * Math.sin(roll * (1 - o.rear)), flat, o.st === 'rear' ? 1 - Math.min(1, o.rear * 8) : 0);
    }
    const lf = (o.lift * (o.st === 'swing' ? 1 - 0.5 * Math.min(1, o.t * 8) : 1)) + X.lift; mid += L * Math.abs(Math.sin(lf)) * 0.75;   // (an end goes up; the other does not go down)
    const tl = o.tilt + X.tilt, lie = smoothstep(0.6, 1.3, Math.abs(tl));                                  // (laid over, its bow or its grips are under it)
    this._e.set(tl, o.yaw + X.yaw, 0); this._q.setFromEuler(this._e); this._m.compose(this._v.set(o.x + s, mid + (high ? 0 : X.up) - o.sink * (1 - lie) + lie * (o.tilt > 0 ? 0.24 : 0.17), o.z), this._q, this._s);
    // its own roll: an end lifted, or right up on the one that is planted
    const up = o.rear > 0.001 ? (o.rear - (high ? X.up : 0)) * Math.PI / 2 : 0; this._e.set(0, 0, roll * (1 - o.rear) + lf); this._m2.makeRotationFromEuler(this._e); this._m.multiply(this._m2);
    if (up) { this._m2.makeTranslation(gone, 0, 0); this._m.multiply(this._m2); this._e.set(0, 0, -e * up); this._m2.makeRotationFromEuler(this._e); this._m.multiply(this._m2); this._m2.makeTranslation(-L * e, 0, 0); this._m.multiply(this._m2); }
    // its two halves, the joint between them opening as it is worn
    for (let h = 0; h < 2; h++) { this._e.set(0, h ? Math.PI : 0, 0); this._m2.makeRotationFromEuler(this._e); if (h) { _f.makeScale(1, 1, -1); this._m2.multiply(_f); } const g = o.gap + 0.0; _g.makeRotationZ((h ? -1 : 1) * (o.kink || 0) * 0.5); _t.makeTranslation((h ? -1 : 1) * g * 0.5, 0, 0); _r.multiplyMatrices(this._m, _t).multiply(_g).multiply(this._m2); this.im.setMatrixAt(i + h, _r); }
  }
  probe() { const o = this.cur; return o ? { st: o.st, t: o.t, x: o.x, z: o.z, y: o.y, yaw: o.yaw, hp: o.hp, d: o.d, hx: o.hx, hz: o.hz, end: o.end, px: o.px, pz: o.pz, miss: o.miss, i: o.i } : null; }
}
const _x = { tilt: 0, lift: 0, up: 0, yaw: 0 }, _n = { x: 0, z: 0, d: 0, t: 0 }, _f = new THREE.Matrix4(), _g = new THREE.Matrix4(), _t = new THREE.Matrix4(), _r = new THREE.Matrix4();
/** Something solid, higher than its edge, at (x, z)? */
function _solid(C, x, z, y) { C._check(); const n = C._gather(x, z, 0.3), S = C.shapes, I = C._cand; for (let k = 0; k < n; k++) { const s = S[I[k]]; if (s.solid && s.yMax > y + 0.5 && s.y0 < y + 1 && s.sd(x, z) < 0.3) return true; } return false; }
