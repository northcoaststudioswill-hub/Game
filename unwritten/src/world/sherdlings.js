// Sherdlings ("the little rows", the Ouren call them): small soft six-legged things that live under
// pieces of the Makers' broken listening jars, glazed side up, the way a hermit crab lives in a shell.
// The valley is full of sherds where the rows once stood, so they are everywhere the rows were: in
// row 7 on the basin floor, in row 4 among the ruins, round Hann's kiln and spoil heap (where the
// cracked pots go), by Brann's bench (where the chips are), and at the Mouth.
//
// What they do, and who they do it with:
//  - Scuttle about their place in little bursts, graze (pecking at the glaze dust the moths shed), sit.
//  - Hide: anything coming at them fast, a loud landing, the ray, a blow; the shell drops to the ground
//    and they are only a sherd lying there. Then two eyes on stalks, then the rest of them.
//  - Listen: when one of the Ouren sings, or the chimes ring, or Umu drums, they come out of everywhere
//    and sit facing the sound, eyes swaying. Fired to listen, the Ouren; so is what wears their pieces.
//  - Brann will not have them by the bench ("Thieves"), and shoos them.
//  - Shells: they grow, and their sherds get tight. A cracked pot from Hann's kiln goes out on the heap,
//    and one climbs out of its own piece (soft and pale and quick) and into the bigger one. Another may
//    come for the piece it left. Empty pieces lie about for whoever needs one.
//  - Moths come and settle on their glaze while they keep still.
//  - Darra chases them (they hide; Darra crouches and peers in at them).
//  - Him: crouch and keep still and one may come right up, tap his foot, look up at him, and then follow
//    him about a while, a body or two behind. Run, and it loses him and goes home.
//  - At the Mouth they come to the last line and look across it at row 12, the row that came back
//    blank. They never cross it. Anything drawn standing near the line sends them under their shells.
//
// One set of instanced meshes for all of them (shell outside and inside, body, legs, eye stalks, eyes),
// posed through a small reused hierarchy.

import * as THREE from 'three';
import { makeRng, clamp, lerp } from '../core/math.js';
import { HOLLOW, CAMP } from '../hollowfolk/hollow.js';
import { beginRx, bark } from '../hollowfolk/reactions.js';

const V = THREE.Vector3;
const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));

// where they live: [id, x, z, spread, how many]
const COLONIES = [
  ['heap', 7.6, 26.9, 1.9, 4],          // Hann's spoil heap and the pit's lip
  ['kiln', 9.9, 34.4, 1.4, 2],          // by the kiln, where the cracked pots are put out
  ['row7', -2.0, -0.4, 4.4, 5],         // among the rims of row 7, on the basin floor
  ['bench', -8.7, 8.4, 1.6, 3],         // round the Hollow's spoil pile, by Brann's bench
  ['row4', 23.0, -27.6, 3.0, 3],        // row 4, among the ruins
  ['mouth', 3.0, -38.4, 2.0, 3],        // at the Mouth, looking across at row 12
];
const GLAZES = ['#5f9c95', '#6d9b96', '#c29a5e', '#ad6a48', '#8fbcb0', '#d8c49a', '#7f8f9a', '#b98a62'];
const LEGS = [[1, -0.05], [1, 0.0], [1, 0.05], [-1, -0.05], [-1, 0.0], [-1, 0.05]];

/** A curved piece of jar wall, laid glaze-up: a little dome, ragged at the edges, a slip band across it. */
function shellGeometry() {
  const NU = 9, NV = 7, R = 0.17, A = 0.95, L = 0.16, pos = [], col = [], idx = [];
  const band = new THREE.Color('#e6d6b2'), white = new THREE.Color('#ffffff');
  for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) {
    const u = i / NU * 2 - 1, v = j / NV * 2 - 1;
    const edge = Math.max(Math.abs(u), Math.abs(v)) > 0.99 ? 1 - 0.18 * (0.5 + 0.5 * Math.sin(i * 12.9898 + j * 78.233)) : 1;
    const x = Math.sin(v * A * edge) * R, y = Math.cos(v * A * edge) * R - R * Math.cos(A) + 0.004 - u * u * 0.022, z = u * L * edge;
    pos.push(x, Math.max(0.002, y), z);
    const c = Math.abs(u - 0.25) < 0.13 ? band : white; col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const a = i * (NV + 1) + j, b = a + NV + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export class Sherdlings {
  /** app: the game (world, village, controller, sound, lives); drafts for the line and the Drafts. */
  constructor(app) {
    this.app = app; this.world = app.world;
    const W = this.world.collision, rng = makeRng(4242);
    this.group = new THREE.Group(); this.group.name = 'sherdlings';
    this.lineZ = app.drafts ? app.drafts.lineZ : null;
    const ground = (x, z) => W.groundHeight(x, z, 40);
    const clear = (x, z) => { const gy = ground(x, z); return !W.shapes.some((c) => c.y1 > gy + 0.1 && c.y0 < gy + 0.5 && c.sd(x, z) < 0.35); };
    const spot = (cx, cz, r) => { for (let k = 0; k < 20; k++) { const a = rng() * 6.283, l = r * Math.sqrt(rng()), x = cx + Math.cos(a) * l, z = cz + Math.sin(a) * l; if (clear(x, z)) return [x, z]; } return [cx, cz]; };
    this.ground = ground; this.spot = spot; this.clear = clear;
    // shells: worn, or lying empty for whoever needs one
    this.shells = [];
    const newShell = (x, z, size, color) => { const s = { p: new V(x, ground(x, z), z), yaw: rng() * 6.28, size, color: new THREE.Color(color), owner: null, claim: null, age: 0 }; this.shells.push(s); return s; };
    this.newShell = newShell;
    this.list = [];
    let id = 0;
    for (const [cid, cx, cz, r, n] of COLONIES) {
      for (let k = 0; k < n; k++) {
        // a few young ones in every colony, in chips; and one at the bench in a piece of Hiv's, with Hiv's stamp on it
        const young = k > 0 && rng() < 0.3, hiv = cid === 'bench' && k === 0;
        const [x, z] = spot(cx, cz, r), size = young ? 0.55 + rng() * 0.1 : 0.85 + rng() * 0.35;
        const sh = newShell(x, z, size * (0.9 + rng() * 0.2), hiv ? '#3f6f86' : GLAZES[Math.floor(rng() * GLAZES.length)]);
        const s = {
          id: id++, colony: cid, home: { x: cx, z: cz, r }, p: new V(x, ground(x, z), z), yaw: rng() * 6.28, vel: new V(),
          size, shell: sh, state: 'idle', t: 0, dur: 1 + rng() * 3, target: null, phase: rng() * 6, hide: 0, eyes: 1, eyeH: 1,
          gy: 0, gT: 0, burst: 0, look: 0, bob: 0, cd: rng() * 20, perchCd: 20 + rng() * 40, moth: null, seed: rng() * 100, swapT: 0,
          hiv, slot: k,
        };
        sh.owner = s; this.list.push(s);
      }
    }
    // a few empty pieces lying about already
    for (const [x, z] of [[10.6, 33.6], [-0.5, 1.0], [6.8, 26.0]]) newShell(x, z, 1.2 + rng() * 0.2, GLAZES[Math.floor(rng() * GLAZES.length)]);
    // the meshes
    const MAXS = 32, N = this.list.length;
    const shellG = shellGeometry();
    this.shellOut = new THREE.InstancedMesh(shellG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0 }), MAXS);
    this.shellIn = new THREE.InstancedMesh(shellG, new THREE.MeshStandardMaterial({ color: '#b98a62', roughness: 0.95, side: THREE.BackSide }), MAXS);
    const bodyG = new THREE.SphereGeometry(1, 10, 7); bodyG.scale(0.07, 0.045, 0.1);
    this.body = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ color: '#d2bba8', roughness: 0.7, emissive: '#3a2a22', emissiveIntensity: 0.15 }), N);
    const legG = new THREE.CylinderGeometry(0.0075, 0.0045, 0.1, 5); legG.translate(0, -0.05, 0);
    this.legs = new THREE.InstancedMesh(legG, new THREE.MeshStandardMaterial({ color: '#5a4436', roughness: 0.8 }), N * 6);
    const stalkG = new THREE.CylinderGeometry(0.005, 0.006, 0.07, 5); stalkG.translate(0, 0.035, 0);
    this.stalks = new THREE.InstancedMesh(stalkG, this.body.material, N * 2);
    const eyeG = new THREE.SphereGeometry(0.014, 8, 6);
    this.eyeM = new THREE.InstancedMesh(eyeG, new THREE.MeshStandardMaterial({ color: '#1b1513', roughness: 0.25 }), N * 2);
    for (const m of [this.shellOut, this.shellIn, this.body, this.legs, this.stalks, this.eyeM]) {
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = m === this.shellOut || m === this.body; m.name = 'sherdlings';
      this.group.add(m);
    }
    // the reused hierarchy each one is posed through
    const O = () => new THREE.Object3D();
    this.R = { root: O(), shell: O(), body: O(), legs: LEGS.map(() => { const h = O(), l = O(); h.add(l); return { h, l }; }), stalks: [O(), O()], eyes: [O(), O()] };
    const R = this.R; R.root.add(R.shell, R.body, ...R.legs.map((x) => x.h), ...R.stalks);
    R.stalks.forEach((s, i) => s.add(R.eyes[i]));
    R.eyes.forEach((e) => e.position.set(0, 0.075, 0));
    this._zero = new THREE.Matrix4().makeScale(0, 0, 0);
    this.stillT = 0; this.curious = null; this.potT = 60 + rng() * 60; this.shooCd = 0;
    this.time = 0; this._v = new V(); this._q = new V();
  }

  /** The nearest sherdling to (x, z) within r that is out and about (for Darra, and the Drafts' reaching). */
  near(x, z, r, test) {
    let best = null, bd = r;
    for (const s of this.list) { const d = Math.hypot(s.p.x - x, s.p.z - z); if (d < bd && s.hide < 0.5 && (!test || test(s))) { bd = d; best = s; } }
    return best;
  }
  /** Something comes at it: under the shell, at once. */
  scare(s, x, z, flee = false) {
    if (s.state === 'swap' && s.swapT > 0) return;                   // half out of its shell: it finishes first
    if (this.curious === s) this.curious = null;
    if (flee && s.hide < 0.5) { s.state = 'flee'; s.t = 0; s.dur = 0.9; s.from = { x, z }; return; }
    s.state = 'hide'; s.t = 0; s.dur = 3 + Math.random() * 4;
    if (s.moth) { const F = this.world.fauna; if (F && s.moth.perch) F.scare(s.moth, x, z); s.moth = null; }
  }
  note(id, s) { if (this.app.lives) this.app.lives.note(id, s.p.x, s.p.z); }

  // ---------------------------------------------------------------- choosing what to do next
  choose(s) {
    const c = this.app.controller;
    s.t = 0;
    // a song, the chimes, a drum: go and listen
    const src = this.sound(s);
    if (src) { s.state = 'listen'; s.dur = 8 + Math.random() * 6; s.src = src; return; }
    // a bigger piece lying empty near by, when its own has got tight
    if (s.shell && s.shell.size < s.size * 1.02) {
      const e = this.shells.find((h) => !h.owner && !h.claim && h.size > s.shell.size && h.size >= s.size * 1.02 && Math.hypot(h.p.x - s.p.x, h.p.z - s.p.z) < 9);
      if (e) { e.claim = s; s.state = 'swap'; s.dur = 30; s.target = e; s.swapT = 0; return; }
    }
    // knocking: two of them face each other and tap shells, turn about, the way the Ouren strike chambers to talk
    if (Math.random() < 0.16) {
      const o = this.list.find((q) => q !== s && q.colony === s.colony && q.hide < 0.2 && ['idle', 'graze'].includes(q.state) && Math.hypot(q.p.x - s.p.x, q.p.z - s.p.z) < 1.6);
      if (o) { for (const [a, b, k] of [[s, o, 0], [o, s, 1]]) { a.state = 'knock'; a.t = 0; a.dur = 3.2; a.other = b; a.turn = k; a.taps = 0; } return; }
    }
    // the young tag along behind a grown one, nose to tail
    if (s.size < 0.72 && Math.random() < 0.6) {
      const o = this.list.find((q) => q !== s && q.colony === s.colony && q.size > 0.8 && q.hide < 0.3 && ['walk', 'idle', 'graze'].includes(q.state));
      if (o) { s.state = 'tag'; s.dur = 9 + Math.random() * 6; s.other = o; return; }
    }
    if (s.colony === 'mouth' && Math.random() < 0.45 && this.lineZ) {
      const x = s.home.x + (Math.random() - 0.5) * 3; s.state = 'peer'; s.dur = 7 + Math.random() * 6; s.target = { x, z: this.lineZ(x) + 0.75 }; return;
    }
    const r = Math.random();
    if (r < 0.45) {
      const a = Math.random() * 6.283, l = s.home.r * Math.sqrt(Math.random());
      s.state = 'walk'; s.dur = 10; s.target = { x: s.home.x + Math.cos(a) * l, z: s.home.z + Math.sin(a) * l };
    } else if (r < 0.8) { s.state = 'graze'; s.dur = 2.5 + Math.random() * 4; }
    else { s.state = 'idle'; s.dur = 2 + Math.random() * 4; }
    void c;
  }

  /** One of the Ouren singing, chiming or drumming within earshot. */
  sound(s) {
    const V0 = this.app.village; if (!V0) return null;
    for (const p of V0.people) {
      if (!p.ready || p.inside || !p.rig.group.visible) continue;
      const g = p.anim && p.anim.gest;
      if (!g || g.end || !['sing', 'chime', 'drum'].includes(g.name)) continue;
      if (Math.hypot(p.pos.x - s.p.x, p.pos.z - s.p.z) < 15) return p;
    }
    return null;
  }

  // ---------------------------------------------------------------- per frame
  update(dt, time) {
    const A = this.app, c = A.controller, W = this.world.collision;
    this.time = time; dt = Math.min(dt, 0.05);
    const pp = c.pos;
    this.stillT = c.crouching && c.speed < 0.2 ? this.stillT + dt : 0;
    this.shooCd -= dt;
    let loud = null;
    for (const e of c.events) if ((e.type === 'land' && e.impact > 6) || e.type === 'fire' || e.type === 'attack' || e.type === 'dodge') loud = e.type;
    const drafts = A.drafts ? A.drafts.list.filter((d) => d.alive) : [];
    const V0 = A.village, brann = V0 && V0.person('brann');
    this.cracks(dt);
    const ph = V0 ? V0.phase : 0.5;
    this.rowTime = ph > 0.88 || ph < 0.03;
    for (const s of this.list) {
      const dP = Math.hypot(pp.x - s.p.x, pp.z - s.p.z);
      if (dP > 70) continue;
      s.t += dt; s.cd -= dt; s.perchCd -= dt;
      // ---- what frightens them
      if (s.state !== 'hide') {
        if ((loud && dP < (loud === 'fire' ? 12 : 8)) || (c.speed > 2.6 && dP < 3.2) || (c.speed > 5 && dP < 6)) {
          this.scare(s, pp.x, pp.z, dP < 1.6 && c.speed > 2.6); if (dP < 10) this.note('sherd-hide', s);
        }
        for (const d of drafts) if (Math.hypot(d.pos.x - s.p.x, d.pos.z - s.p.z) < 3.6) { this.scare(s, d.pos.x, d.pos.z); break; }
        if (V0) for (const p of V0.people) if (p.ready && !p.inside && (p.chase && p.chase.m === s ? Math.hypot(p.pos.x - s.p.x, p.pos.z - s.p.z) < 1.8 : p.vel.lengthSq() > 0.9 && Math.hypot(p.pos.x - s.p.x, p.pos.z - s.p.z) < 0.9)) { this.scare(s, p.pos.x, p.pos.z); break; }
      }
      // ---- him, crouched and still: the curious one comes
      if (!this.curious && s.hide < 0.2 && this.stillT > 1.5 && dP < 7 && dP > 1 && s.cd <= 0 && ['idle', 'graze', 'walk'].includes(s.state)) {
        this.curious = s; s.state = 'curious'; s.t = 0; s.dur = 14;
      }
      // ---- Brann's bench
      if (s.hiv && brann && brann.ready && brann.task && brann.task.name === 'work' && !brann.moving && this.shooCd <= 0 && s.hide < 0.5 && dP < 12
          && Math.hypot(s.p.x - HOLLOW.bench.x, s.p.z - HOLLOW.bench.z) < 2.2) {
        // the one in Hiv's piece: Brann looks, and lets it be
        this.shooCd = 40;
        if (beginRx(brann, 'nod', 2.2, { emotion: 'affection', lookAt: new V(s.p.x, s.p.y + 0.1, s.p.z), ex: { hp: 0.2 } })) bark(brann, 'hivsherd', true);
        this.note('sherd-hiv', s);
      } else if (!s.hiv && brann && brann.ready && brann.task && brann.task.name === 'work' && !brann.moving && this.shooCd <= 0 && s.hide < 0.5
          && Math.hypot(s.p.x - HOLLOW.bench.x, s.p.z - HOLLOW.bench.z) < 1.9) {
        this.shooCd = 25; this.scare(s, brann.pos.x, brann.pos.z, true);
        if (beginRx(brann, 'shoo', 1.8, { emotion: 'suspicion', gesture: 'point', lookAt: new V(s.p.x, s.p.y + 0.1, s.p.z), ex: { lean: 0.1 } })) bark(brann, 'shoo', true);
        this.note('sherd-shoo', s);
      }
      // the turn of the day: every colony lines up in rows, as the jars stood, and sleeps half in its pieces
      if (this.rowTime && ['idle', 'graze', 'walk', 'peer', 'knock', 'tag'].includes(s.state)) { s.state = 'row'; s.t = 0; s.dur = 1e9; }
      // a song starting up within earshot: they leave off what they were doing and go
      if ((s.hearT = (s.hearT || Math.random() * 1.5) - dt) < 0) {
        s.hearT = 1.5;
        if (['idle', 'graze', 'walk'].includes(s.state) && s.hide < 0.2) { const src = this.sound(s); if (src) { s.state = 'listen'; s.t = 0; s.dur = 8 + Math.random() * 6; s.src = src; } }
      }
      this.act(s, dt, c, dP);
      // ---- moving: bursts, the world's walls, never over the last line
      if (s.vel.lengthSq() > 1e-5) {
        const q = this._q.copy(s.p); q.x += s.vel.x * dt; q.z += s.vel.z * dt;
        W.resolve(q, 0.12, 0.25, 0.08);
        if (this.lineZ) { const m = this.lineZ(q.x) + 0.45; if (q.z < m) q.z = m; }
        s.p.x = q.x; s.p.z = q.z;
        const sp = Math.hypot(s.vel.x, s.vel.z);
        s.phase += dt * sp * 34;
        let dy = Math.atan2(s.vel.x, s.vel.z) - s.yaw; dy = wrapA(dy);
        if (s.state !== 'flee' || s.t > 0.15) s.yaw += dy * Math.min(1, dt * 9);
      }
      if ((s.gT -= dt) < 0) { s.gT = 0.15; s.gy = W.groundHeight(s.p.x, s.p.z, s.p.y + 0.5); }
      s.p.y += (s.gy - s.p.y) * Math.min(1, dt * 12);
      if (dP < 9 && s.hide < 0.3) this.note('sherd-first', s);
      // ---- a moth on its glaze, while it keeps still
      const F = this.world.fauna;
      if (F && F.perch && s.shell && !s.moth && s.perchCd <= 0 && s.hide < 0.1 && ['idle', 'graze', 'listen', 'peer'].includes(s.state)) {
        s.perchCd = 30 + Math.random() * 50;
        const m = F.near(s.p.x, s.p.z, 8, (q) => !q.perch && q.flee === 0);
        const at = new V();
        if (m && F.perch(m, () => at.set(s.p.x, s.p.y + 0.085 * s.shell.size + 0.01, s.p.z), 10 + Math.random() * 10)) s.moth = m;
      }
      if (s.moth) {
        if (!s.moth.perch) s.moth = null;
        else if (s.vel.lengthSq() > 0.02 || s.hide > 0.3) { F.scare(s.moth, s.p.x, s.p.z); s.moth = null; }
        else if (s.moth.rest && A.lives) A.lives.note('moth-perch', s.p.x, s.p.z, 10);
      }
    }
    this.draw();
  }

  /** The current state, run for a frame. */
  act(s, dt, c, dP) {
    const goTo = (x, z, sp, r = 0.12) => {
      const dx = x - s.p.x, dz = z - s.p.z, d = Math.hypot(dx, dz);
      if (d < r) { s.vel.multiplyScalar(0.6); return true; }
      // they scuttle: a little run, a little stop
      s.burst = (s.burst + dt) % 1.1;
      const go = s.burst < 0.7 ? 1 : 0.1;
      s.vel.set(dx / d * sp * go, 0, dz / d * sp * go);
      return false;
    };
    const face = (x, z, k = 4) => { s.yaw += wrapA(Math.atan2(x - s.p.x, z - s.p.z) - s.yaw) * Math.min(1, dt * k); };
    let hide = 0, eyes = 1, eyeH = 1;
    s.look = Math.sin(this.time * 0.7 + s.seed) * 0.4;
    s.bob = 0;
    switch (s.state) {
      case 'idle': s.vel.multiplyScalar(0.7); if (s.t > s.dur) this.choose(s); break;
      case 'walk': if (goTo(s.target.x, s.target.z, 0.5) || s.t > s.dur) { s.state = 'idle'; s.t = 0; s.dur = 1 + Math.random() * 2; } break;
      case 'graze': s.vel.multiplyScalar(0.7); s.bob = Math.max(0, Math.sin(s.t * 9)) * 0.6; s.look = 0; if (s.t > s.dur) this.choose(s); break;
      case 'flee': {
        const dx = s.p.x - s.from.x, dz = s.p.z - s.from.z, d = Math.hypot(dx, dz) || 1;
        s.vel.set(dx / d * 1.9, 0, dz / d * 1.9);
        if (s.t > s.dur) { s.state = 'hide'; s.t = 0; s.dur = 2.5 + Math.random() * 3; }
        break;
      }
      case 'hide': {
        s.vel.set(0, 0, 0); hide = 1; eyes = 0;
        // after a while the eyes come out; then the rest, if nothing else happens
        if (s.t > s.dur) { eyes = Math.min(1, (s.t - s.dur) / 0.6); eyeH = 0.6; }
        if (s.t > s.dur + 1.8) { s.state = 'idle'; s.t = 0; s.dur = 1.5; s.cd = 6; }
        break;
      }
      case 'curious': {
        // up to his foot, a step at a time, stopping to look up at him
        const f = Math.atan2(c.pos.x - s.p.x, c.pos.z - s.p.z);
        if (!c.crouching && c.speed > 0.6) { this.curious = null; s.state = 'idle'; s.t = 0; s.dur = 1; s.cd = 20; break; }
        if (goTo(c.pos.x - Math.sin(f) * 0.42, c.pos.z - Math.cos(f) * 0.42, 0.35, 0.1)) {
          face(c.pos.x, c.pos.z, 6);
          s.state = 'tap'; s.t = 0; s.dur = 2.6; s.taps = 0;
        } else if (s.t > s.dur) { this.curious = null; s.state = 'idle'; s.t = 0; s.cd = 30; }
        eyeH = 1.25;
        break;
      }
      case 'tap': {
        s.vel.set(0, 0, 0); face(c.pos.x, c.pos.z, 6); eyeH = 1.35; s.look = 0;
        const k = Math.floor(s.t / 0.45);
        if (k < 2 && k >= s.taps) { s.taps = k + 1; this.app.sound.tick(s.p, 3 + k); }
        if (s.t > s.dur) {
          this.note('sherd-tap', s);
          s.state = 'follow'; s.t = 0; s.dur = 25 + Math.random() * 15;
        }
        break;
      }
      case 'follow': {
        // a body or two behind him, stopping when he stops; running loses it
        if (c.speed > 4.2 || dP > 9 || s.t > s.dur) { this.curious = null; s.state = 'walk'; s.t = 0; s.dur = 60; s.target = { x: s.home.x, z: s.home.z }; s.cd = 40; break; }
        if (dP > 1.3) goTo(c.pos.x, c.pos.z, clamp((dP - 1.1) * 1.4, 0.3, 2.2), 1.1); else { s.vel.multiplyScalar(0.6); face(c.pos.x, c.pos.z); }
        if (s.t > 6 && dP < 4) this.note('sherd-follow', s);
        eyeH = 1.15;
        break;
      }
      case 'listen': {
        const p = s.src, g = p && p.anim && p.anim.gest;
        if (!g || g.end || s.t > s.dur + 20) { this.choose(s); break; }
        const a = Math.atan2(s.p.x - p.pos.x, s.p.z - p.pos.z), r = 1.6 + (s.id % 3) * 0.45;
        if (goTo(p.pos.x + Math.sin(a) * r, p.pos.z + Math.cos(a) * r, 0.6, 0.25)) {
          face(p.pos.x, p.pos.z, 3); s.look = 0; eyeH = 1.2 + 0.15 * Math.sin(this.time * 2.4 + s.id);
          if (s.t > 4) this.note('sherd-listen', s);
          if (s.t > s.dur && !this.sound(s)) this.choose(s);
        }
        break;
      }
      case 'peer': {
        if (goTo(s.target.x, s.target.z, 0.45, 0.15)) {
          // a crumb on the other side, as near to the line as it may come: they look at each other
          const C = this.app.drafts && this.app.drafts.crumbs, cr = C && C.nearest(s.p.x, s.p.z - 1.5, 3.2);
          if (cr) { face(cr.p.x, cr.p.z, 3); eyeH = 1.3; s.look = 0; if (dP < 14) this.note('sherd-crumb', s); }
          else { face(s.target.x, s.target.z - 10, 3); eyeH = 1.5; s.look = 0.25 * Math.sin(this.time * 0.5 + s.id); }
          this.note('sherd-line', s);
        }
        if (s.t > s.dur) this.choose(s);
        break;
      }
      case 'knock': {
        const o = s.other;
        s.vel.multiplyScalar(0.6);
        if (!o || o.state !== 'knock' || o.other !== s) { s.state = 'idle'; s.t = 0; s.dur = 1; break; }
        face(o.p.x, o.p.z, 6); s.look = 0; eyeH = 1.1;
        // two taps, then the other's two
        const beat = Math.floor(s.t / 0.32), mine = Math.floor(beat / 3) % 2 === s.turn && beat % 3 < 2;
        s.bob = mine ? Math.max(0, Math.sin(s.t * 19.6)) * 0.8 : 0;
        if (mine && beat >= s.taps) { s.taps = beat + 1; if (dP < 12) this.app.sound.tick(s.p, 2 + (s.id % 3)); }
        if (s.t > 1 && dP < 10) this.note('sherd-knock', s);
        if (s.t > s.dur) { s.state = 'idle'; s.t = 0; s.dur = 1 + Math.random() * 2; }
        break;
      }
      case 'tag': {
        const o = s.other;
        if (!o || o.hide > 0.5 || s.t > s.dur) { this.choose(s); break; }
        const bx = o.p.x - Math.sin(o.yaw) * 0.26 * o.size, bz = o.p.z - Math.cos(o.yaw) * 0.26 * o.size;
        if (goTo(bx, bz, 0.75, 0.06)) face(o.p.x, o.p.z, 5);
        if (s.t > 3 && dP < 9 && Math.hypot(o.vel.x, o.vel.z) > 0.1) this.note('sherd-young', s);
        break;
      }
      case 'row': {
        if (!this.rowTime) { this.choose(s); break; }
        const R = this.rowSlot(s);
        if (goTo(R.x, R.z, 0.45, 0.07)) {
          s.yaw += wrapA(R.yaw - s.yaw) * Math.min(1, dt * 3);
          const k = clamp((s.t - 1.5) / 3, 0, 1);
          hide = 0.6 * k; eyes = 1 - 0.85 * k; eyeH = 0.8; s.look = 0;
          if (k >= 1 && dP < 12) this.note('sherd-rows', s);
        }
        break;
      }
      case 'swap': {
        const e = s.target;
        if (e.owner && s.swapT === 0) { e.claim = null; this.choose(s); break; }
        if (s.swapT === 0) {
          if (!goTo(e.p.x, e.p.z, 0.55, 0.32)) { if (s.t > s.dur) { e.claim = null; this.choose(s); } break; }
          // out of its own piece: the old one is left lying where it was
          s.swapT = 0.001; const old = s.shell; old.owner = null; old.p.set(s.p.x, s.p.y, s.p.z); old.yaw = s.yaw; old.age = 0;
          s.shell = null; this.app.sound.sherd(s.p, false);
        }
        s.swapT += dt;
        if (s.swapT < 1.1) { goTo(e.p.x, e.p.z, 0.7, 0.04); eyeH = 1.3; }
        else {
          e.owner = s; e.claim = null; s.shell = e; s.yaw = e.yaw; this.app.sound.sherd(s.p, true); this.note('sherd-swap', s);
          s.state = 'idle'; s.t = 0; s.dur = 2; s.swapT = 0;
        }
        break;
      }
    }
    s.hide += (hide - s.hide) * Math.min(1, dt * (hide ? 14 : 3));
    s.eyes += (eyes - s.eyes) * Math.min(1, dt * 8); s.eyeH += (eyeH - s.eyeH) * Math.min(1, dt * 5);
    s.size = Math.min(1.45, s.size + dt * 0.0006);              // they grow; their pieces do not
  }

  /** Its place in its colony's rows at evening: four abreast, facing the spire (by the Mouth, facing the line). */
  rowSlot(s) {
    const H = s.home, mates = this.list.filter((q) => q.colony === s.colony), j = mates.indexOf(s);
    const yaw = s.colony === 'mouth' ? Math.PI : Math.atan2(HOLLOW.spire.x - H.x, HOLLOW.spire.z - H.z);
    const rx = Math.cos(yaw), rz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw);
    const col = j % 4, row = Math.floor(j / 4), n = Math.min(4, mates.length - row * 4);
    const o = (col - (n - 1) / 2) * 0.36, b = row * 0.45;
    return { x: H.x + rx * o - fx * b, z: H.z + rz * o - fz * b, yaw };
  }

  /** Now and then a pot cracks in Hann's kiln, and the piece is put out by the kiln: a new shell for someone. */
  cracks(dt) {
    const V0 = this.app.village, hann = V0 && V0.person('hann');
    if (!hann || !hann.ready || !hann.task || hann.task.name !== 'fire') return;
    this.potT -= dt;
    if (this.potT > 0) return;
    this.potT = 90 + Math.random() * 80;
    this.crackPot(1.15 + Math.random() * 0.3);
  }
  /** A pot cracked in the firing, set out by the kiln: an empty shell, for whoever has outgrown theirs. */
  crackPot(size) {
    const V0 = this.app.village, hann = V0 && V0.person('hann');
    const empty = this.shells.filter((h) => !h.owner);
    if (empty.length >= 5) { const old = empty.sort((a, b) => b.age - a.age)[0]; this.shells.splice(this.shells.indexOf(old), 1); }
    const [x, z] = this.spot(CAMP.kiln.x - 1.2, CAMP.kiln.z - 1.2, 0.8);
    this.newShell(x, z, size, GLAZES[Math.floor(Math.random() * GLAZES.length)]);
    this.app.sound.sherd(new V(CAMP.kiln.x, this.ground(CAMP.kiln.x, CAMP.kiln.z) + 0.6, CAMP.kiln.z), true);
    if (hann && hann.ready) beginRx(hann, 'nod', 1.6, { emotion: 'neutral', gesture: 'offer', lookAt: new V(x, this.ground(x, z), z) });
  }

  // ---------------------------------------------------------------- drawing
  draw() {
    const R = this.R; let si = 0;
    for (const s of this.list) {
      const i = s.id, sz = s.size, walk = Math.min(1, Math.hypot(s.vel.x, s.vel.z) * 3), h = s.hide;
      R.root.position.copy(s.p); R.root.rotation.set(0, s.yaw, 0); R.root.scale.setScalar(sz);
      R.root.rotation.z = Math.sin(s.phase) * 0.06 * walk; R.root.rotation.x = -0.08 * s.bob;
      // the body sinks into the shell as it hides; out of its shell it is small and pale and quick
      const lift = lerp(0.052, 0.0, h) + 0.006 * Math.abs(Math.sin(s.phase)) * walk;
      R.body.position.set(0, lift - 0.008 - 0.012 * s.bob, 0.012 + 0.015 * s.bob); R.body.scale.set(1, lerp(1, 0.4, h), lerp(1, 0.7, h));
      R.shell.position.set(0, lift + 0.012, -0.008); R.shell.rotation.set(0.05, 0, 0);
      LEGS.forEach(([side, z], k) => {
        const L = R.legs[k], tri = (k + (side > 0 ? 0 : 1)) % 2 ? 0 : Math.PI;
        const sw = Math.sin(s.phase + tri) * 0.5 * walk;
        L.h.position.set(side * 0.05, lift + 0.008, z); L.h.rotation.set(0, sw * side, 0);
        L.l.rotation.set(Math.max(0, -Math.cos(s.phase + tri)) * 0.35 * walk, 0, side * lerp(1.05, 0.35, h));
        L.l.scale.setScalar(lerp(1, 0.35, h));
      });
      R.stalks.forEach((st, k) => {
        const sd = k ? -1 : 1, e = s.eyes;
        st.position.set(sd * 0.022, lift + 0.03, 0.075);
        st.rotation.set(0.45 - 0.25 * (s.eyeH - 1) + 0.08 * Math.sin(this.time * 3 + s.seed + k), s.look + sd * 0.12, sd * 0.12);
        st.scale.set(e || 1e-4, (e * s.eyeH) || 1e-4, e || 1e-4);
        R.eyes[k].scale.set(1 / Math.max(1e-3, e) * e, 1 / Math.max(1e-3, e * s.eyeH) * e, 1 / Math.max(1e-3, e) * e);
      });
      R.root.updateMatrixWorld(true);
      this.body.setMatrixAt(i, R.body.matrixWorld);
      R.legs.forEach((L, k) => this.legs.setMatrixAt(i * 6 + k, L.l.matrixWorld));
      R.stalks.forEach((st, k) => { this.stalks.setMatrixAt(i * 2 + k, st.matrixWorld); this.eyeM.setMatrixAt(i * 2 + k, R.eyes[k].matrixWorld); });
      // its piece (worn), at the piece's own size
      if (s.shell) {
        R.shell.updateMatrixWorld(true);
        const M = this._m || (this._m = new THREE.Matrix4()), S = this._s || (this._s = new THREE.Matrix4());
        M.copy(R.shell.matrixWorld).multiply(S.makeScale(s.shell.size / sz, s.shell.size / sz, s.shell.size / sz));
        this.shellOut.setMatrixAt(si, M); this.shellIn.setMatrixAt(si, M); this.shellOut.setColorAt(si, s.shell.color);
        s.shell.p.copy(s.p); s.shell.yaw = s.yaw;
        si++;
      }
    }
    // the empty pieces, lying about
    const M = this._m2 || (this._m2 = new THREE.Matrix4()), q = this._qq || (this._qq = new THREE.Quaternion()), e = this._e || (this._e = new THREE.Euler()), sc = this._sc || (this._sc = new V());
    for (const h of this.shells) {
      if (h.owner) continue;
      h.age += 1 / 60;
      e.set(0.12, h.yaw, 0.18); q.setFromEuler(e); sc.setScalar(h.size);
      M.compose(this._v.set(h.p.x, h.p.y + 0.004, h.p.z), q, sc);
      this.shellOut.setMatrixAt(si, M); this.shellIn.setMatrixAt(si, M); this.shellOut.setColorAt(si, h.color);
      si++;
    }
    for (let k = si; k < this.shellOut.count; k++) { this.shellOut.setMatrixAt(k, this._zero); this.shellIn.setMatrixAt(k, this._zero); }
    for (const m of [this.shellOut, this.shellIn, this.body, this.legs, this.stalks, this.eyeM]) m.instanceMatrix.needsUpdate = true;
    if (this.shellOut.instanceColor) this.shellOut.instanceColor.needsUpdate = true;
  }

  dispose() {
    for (const m of [this.shellOut, this.shellIn, this.body, this.legs, this.stalks, this.eyeM]) { m.geometry.dispose(); m.dispose(); }
    this.shellOut.material.dispose(); this.shellIn.material.dispose(); this.body.material.dispose(); this.legs.material.dispose(); this.eyeM.material.dispose();
  }
}
