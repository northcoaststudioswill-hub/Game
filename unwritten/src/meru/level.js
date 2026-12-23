// Ahn-Meru's ground (meru/plan.js): the level part.
//
// Hooks for the other parts:
//   groundAt(x, z)        the level's own ground (exact to the mesh) where ownsGround(x, z); exported
//   walkAt(x, z)          that, or the fallen top's walked surface where it is higher (what the collision stands
//                         on there); topAt(x, z) the top's surface alone, or null; exported
//   level.doorOpen        whether Brann's door (plan.js DOOR) is down; level.openDoor() drops it (once)
//   inMeru(x, z)          true anywhere he may stand in Ahn-Meru (the cleft from `cleft` on included); exported
//
//   - The way in: off the Descent's bend, a cleft through the ridge that hid Ahn-Meru (its first stretch is the
//     Descent's ground, descent/level/ground.js; both cut it with level/cleft.js), down rough steps to where the
//     Makers' old road comes out, a few of its flags still laid, and on to the caved dome the rest is in.
//   - The hollow's own ground (level/ground.js): floors cut into eroded banks, the only ways round; the loop out
//     of the rest and round outside the ring of domes, through caved dome 1 and up its shell heap onto the fallen
//     spire top; along it, and off its broken end onto the spire floor: a drop with no way back up.
//   - What stands there (level/scenery.js): the broken spire, its fallen top, the ring of nine chamber-domes, three
//     of them caved in with their shells in heaps; the road east between domes 8 and 0, choked with sand.
//   - Brann's door (level/door.js), in the rest dome's east doorway: kiln brick laid dry and mudded over on the
//     spire side. Pull the key brick from there and the wall falls in, for good (the flag meruDoor). From inside
//     nothing moves it.

import * as THREE from 'three';
import { lerp, smoothstep, makeRng, fbm2 } from '../core/math.js';
import { mergeSed } from '../world/strata.js';
import { setEastBounds } from '../world/layout.js';
import { clampLevel } from '../descent/level/ground.js';
import { A, SPIRE, REST, ARENA, DOOR } from './plan.js';
import { groundTable, groundAt, walkAt, topAt, inMeru, floorAt, groundHere, unionBounds, DOMES, SEGS, DOOR_O as O } from './level/ground.js';
import { groundGeometry, spireGeometry, wholeDomes, cavedWall, fallenGeometry, fallenColliders, sherdHeaps, laidOut, endPieces, cleftStones, roadEast, SPIRE_FOOT, floorCoord } from './level/scenery.js';
import { Underfoot, grounded, nearMats } from '../world/underfoot.js';
import { BrannsDoor, DOOR_FLAG, DW } from './level/door.js';

export { groundAt, walkAt, topAt, inMeru, floorAt };
export { DOOR_FLAG };
export const REACHED_FLAG = 'meruReached';

/** The gaps the walked ways make in a caved dome's ring of wall (centre line radius rc, thickness t): every stretch
 *  of the ring that a way's floor (and a little more) crosses. [[angle, half], ...], angles as the arc helper's
 *  (atan2(dx, dz)). */
function wayGaps(D, rc, t) {
  const out = [], n = 720, open = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2;
    for (const dr of [-t / 2, 0, t / 2]) {
      const x = D.x + Math.sin(a) * (rc + dr), z = D.z + Math.cos(a) * (rc + dr);
      for (const s of SEGS) {
        const ex = s.b.x - s.a.x, ez = s.b.z - s.a.z, u = Math.max(0, Math.min(1, ((x - s.a.x) * ex + (z - s.a.z) * ez) / (ex * ex + ez * ez)));
        if (Math.hypot(x - s.a.x - ex * u, z - s.a.z - ez * u) < lerp(s.a.w, s.b.w, u) + 0.75) { open[i] = 1; break; }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    if (!open[i] || open[(i + n - 1) % n]) continue;
    let j = i; while (open[(j + 1) % n] && j - i < n) j++;
    out.push([((i + j) / 2) / n * Math.PI * 2, ((j - i) / 2 + 1) / n * Math.PI * 2]);
  }
  return out;
}
const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export class MeruLevel {
  constructor(world, group, descent = null) {
    this.world = world; this.descent = descent; this.doorOpen = false;
    this.group = new THREE.Group(); this.group.name = 'meru-level'; group.add(this.group);
    this.far = new THREE.Group(); this.far.name = 'meru-far'; this.group.add(this.far);
    this.near = new THREE.Group(); this.near.name = 'meru-near'; this.group.add(this.near);
    this.detail = new THREE.Group(); this.detail.name = 'meru-detail'; this.near.add(this.detail);
    this.near.visible = false;
    this._game = null; this._items = null; this._dust = null; this._reached = false;
    const C = world.collision, strata = world.strata, mats = world.mats, near = nearMats(world), fd = (x, z) => floorAt(x, z).d;

    // the ground here is ours: the level's table, and the fallen top's walked surface where it is higher
    groundTable();
    const prev = C.terrain;
    C.setTerrain((x, z) => (groundHere(x, z) ? walkAt(x, z) : prev(x, z)));
    // and the bounds: the Descent's walked network and ours, as one
    setEastBounds(unionBounds(clampLevel));

    // what it looks like
    const mk = (parent, name, geo, mat, cast = false) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
    // (far, it stops where the Clay Pits' table starts, x 358, and their ground takes it on: pits/level.js)
    mk(this.far, 'meru-ground-far', groundGeometry(strata, 4, 174), mats.terrain);

    // the caved domes' standing walls: the rest's (open west and north, and the east doorway), dome 1 (walked
    // through), dome 7
    const D4 = DOMES[4], D1 = DOMES[1], D7 = DOMES[7], ang = (x, z, D) => Math.atan2(x - D.x, z - D.z);
    const doorA = ang(DOOR.x, DOOR.z, D4), rc4 = REST.r + 0.8;
    const walls = (k) => [
      cavedWall(strata, D4, { rIn: REST.r + 0.35, t: 0.9, seed: 4300, k,
        gaps: [...wayGaps(D4, rc4, 0.9).filter(([a]) => angDiff(a, doorA) > 0.5), [doorA, Math.asin((DOOR.width / 2 + 0.42) / rc4)]],
        true_: (a) => angDiff(a, doorA) < 0.45,
        hi: (a) => Math.max(2.3 + 2.0 * fbm2(a * 1.7 + 3, 0.5, 3), (DW.top - 0.1) * (1 - smoothstep(0.25, 0.7, angDiff(a, doorA)))) }),
      cavedWall(strata, D1, { rIn: D1.r - 0.4, t: 0.8, seed: 4320, k, gaps: wayGaps(D1, D1.r, 0.8), hi: (a) => 0.9 + 2.2 * fbm2(a * 2.1 + 7, 1.5, 3) }),
      cavedWall(strata, D7, { rIn: D7.r - 0.4, t: 0.8, seed: 4340, k, gaps: [], hi: (a) => 1.0 + 2.6 * fbm2(a * 1.9 + 1, 2.5, 3) }),
    ];
    const wNear = walls(1), wFar = walls(2.5);
    for (const w of wNear) for (const [x, z, hx, hz, yaw, y0, y1] of w.boxes) C.addBox({ x, z, hx, hz, yaw, y0, y1, walkable: false, tag: 'meru' });

    // the big shapes, near and far
    const domesNear = wholeDomes(strata, 1), domesFar = wholeDomes(strata, 2.6), sherds = sherdHeaps(strata);
    mk(this.near, 'meru-ground', grounded(mergeSed([groundGeometry(strata, 1), ...domesNear.sand, ...sherds.sand]), fd, 0.8), near.ground);
    mk(this.near, 'meru-big', mergeSed([spireGeometry(strata, 1), ...domesNear.geos, ...fallenGeometry(strata, 1), ...wNear.flatMap((w) => w.geos)]), mats.arch, true);
    mk(this.far, 'meru-big-far', mergeSed([spireGeometry(strata, 3), ...domesFar.geos, ...fallenGeometry(strata, 2.5), ...wFar.flatMap((w) => w.geos)]), mats.arch, false);
    C.addCylinder({ x: SPIRE.x, z: SPIRE.z, r: SPIRE_FOOT, y0: SPIRE.y0 - 4, y1: SPIRE.y0 + SPIRE.h, walkable: false, tag: 'meru' });
    for (const [x, z, r, y0, y1] of domesNear.col) C.addCylinder({ x, z, r, y0, y1, walkable: false, tag: 'meru' });
    for (const [x, z, hx, hz, yaw, y0, y1] of fallenColliders()) C.addBox({ x, z, hx, hz, yaw, y0, y1, walkable: false, tag: 'meru-fallen' });

    // the small things, near only
    const steps = cleftStones(strata), road = roadEast(strata), laid = laidOut(strata); this.laid = laid.at;
    mk(this.detail, 'meru-sherds', mergeSed([...sherds.geos, ...laid.geos, ...road.stone]), mats.arch, true);
    mk(this.detail, 'meru-stones', mergeSed(steps.stone), near.stone, true);
    this.under = new Underfoot(world, this.near, { id: 'meru', box: [250, -12, 357, 92], y: walkAt, d: fd, coord: (x, y, z) => floorCoord(strata, x, y, z), pan: 0.8, grow: 0.8, seed: 12,
      ware: DOMES.map((D) => [D.x, D.z, D.r]), bare: (x, z) => !groundHere(x, z) || Math.hypot(x - SPIRE.x, z - SPIRE.z) < SPIRE_FOOT + 0.3 });
    mk(this.detail, 'meru-flags', mergeSed([...steps.floor, ...road.floor]), mats.floor || mats.arch);
    for (const [x, z, hx, hz, yaw, y0, y1] of steps.boxes) C.addBox({ x, z, hx, hz, yaw, y0, y1, walkable: true, climbable: false, tag: 'meru' });
    for (const [x, z] of endPieces()) C.addCylinder({ x, z, r: 0.7, y0: ARENA.y - 0.5, y1: ARENA.y + 0.22, walkable: true, climbable: false, tag: 'meru' });

    // Brann's door
    this.door = new BrannsDoor(strata, mats, C, this.near);
  }

  register(interactions, game) {
    this._game = game;
    const flags = game.player && game.player.progress ? game.player.progress.flags : {};
    if (flags[DOOR_FLAG]) this._setOpen();
    if (flags[REACHED_FLAG]) this._reached = true;
    const y = REST.y + 1.0, D = DOOR, Px = Math.cos(D.yaw), Pz = -Math.sin(D.yaw);
    const outside = new THREE.Vector3(D.x + O.x * 1.35, y, D.z + O.z * 1.35), inside = new THREE.Vector3(D.x - O.x * 0.9, y, D.z - O.z * 0.9);
    const key = this.door.bricks.find((b) => b.key), keyAt = new THREE.Vector3(D.x + O.x * (key.v + 0.1) + Px * key.u, key.y, D.z + O.z * (key.v + 0.1) + Pz * key.u);
    this._items = [
      interactions.add({ id: 'meru-door-out', position: outside, radius: 1.7, prompt: 'Pull the key brick', enabled: !this.doorOpen,
        onInteract: () => { if (!this.doorOpen) game.controller.startInteract(keyAt, 1.2, () => this.openDoor()); } }),
      interactions.add({ id: 'meru-door-in', position: inside, radius: 1.5, prompt: 'Push the bricks', enabled: !this.doorOpen,
        onInteract: () => { if (!this.doorOpen) game.controller.startInteract(inside, 1.3, () => this._laidFast()); } }),
    ];
  }

  /** From inside the dome: it does not give. */
  _laidFast() {
    const g = this._game; if (!g || this.doorOpen) return;
    const S = g.sound, at = this._v || (this._v = new THREE.Vector3());
    at.set(DOOR.x, REST.y + 1, DOOR.z);
    if (S && S.ready) { const o = S._out(at, 0.45); if (o) { S._noise(o, { dur: 0.07, type: 'lowpass', freq: 520, q: 0.7, gain: 0.4, brown: true }); S._noise(o, { t: 0.03, dur: 0.05, type: 'bandpass', freq: 2400, q: 1.4, gain: 0.05 }); } }
    if (g.hud) g.hud.toast('Laid fast', 'Kiln brick fills the doorway, laid dry, course on course. It does not give. Something bears against it from the far side.', 5);
  }

  /** Brings the wall down for good (the key brick pulled, or another part's say). Does nothing once it is down. */
  openDoor() {
    if (this.doorOpen) return false;
    this.doorOpen = true;
    const g = this._game;
    if (g && g.player && g.player.setFlag) g.player.setFlag(DOOR_FLAG);
    if (this._items) for (const it of this._items) it.enabled = false;
    this.door.pull();
    this._sound('pull');
    if (g && g.hud) setTimeout(() => g.hud.toast('The way back', 'The key brick comes out, and the wall comes after it: it slumps in and lies in a heap on the dome\'s floor. The caved dome you came in by is just there, through it. It stays open now.', 8), 2000);
    if (g) g.journalNew = true;
    return true;
  }

  /** Already open (a saved game): the bricks lying where they fell, no sound. */
  _setOpen() { this.doorOpen = true; this.door.setOpen(); }

  _sound(kind) {
    const g = this._game, S = g && g.sound; if (!S || !S.ready) return;
    const at = this._sv || (this._sv = new THREE.Vector3()); at.set(DOOR.x, REST.y + 0.8, DOOR.z);
    if (kind === 'pull') {
      // the key brick dragged out of its bed: a dry scrape, and a knock as it comes free
      const o = S._out(at, 0.8); if (!o) return;
      S._noise(o, { dur: 0.32, type: 'bandpass', freq: 1700, q: 1.1, gain: 0.18, attack: 0.03, sweep: 0.8 });
      S._noise(o, { t: 0.33, dur: 0.04, type: 'bandpass', freq: 1100, q: 1.6, gain: 0.3, attack: 0.001 }); S._tone(o, { t: 0.33, freq: 520, dur: 0.08, gain: 0.08 });
    } else if (kind === 'slump') {
      // the whole wall going: brick on brick, many and fast, then the weight of it
      const o = S._out(at, 1.2); if (!o) return;
      for (let i = 0; i < 26; i++) { const t = i * 0.035 + Math.random() * 0.05; S._noise(o, { t, dur: 0.03, type: 'bandpass', freq: 900 + Math.random() * 1400, q: 1.4, gain: 0.1 + Math.random() * 0.12, attack: 0.001 }); if (i % 4 === 0) S._tone(o, { t, freq: 300 + Math.random() * 280, dur: 0.07, gain: 0.04 }); }
      S._noise(o, { t: 0.4, dur: 0.6, type: 'lowpass', freq: 380, q: 0.6, gain: 0.45, attack: 0.02, brown: true });
      S._tone(o, { t: 0.45, freq: 56, dur: 0.5, gain: 0.4, glide: 0.7 });
    } else if (kind === 'settle') {
      const o = S._out(at, 0.6); if (!o) return;
      for (let i = 0; i < 8; i++) S._noise(o, { t: i * 0.1 + Math.random() * 0.12, dur: 0.012, type: 'highpass', freq: 3500 + Math.random() * 2500, q: 1, gain: 0.03 + Math.random() * 0.03, attack: 0.001 });
    }
  }

  /** Dust out of the doorway as the wall comes down. */
  _dustBurst() {
    if (!this._dust) {
      const n = 110, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: 0xc4a383, size: 0.24, transparent: true, opacity: 0, depthWrite: false });
      const pts = new THREE.Points(g, m); pts.name = 'meru-door-dust'; pts.frustumCulled = false; pts.visible = false; this.near.add(pts);
      this._dust = { pts, pos, vel: new Float32Array(n * 3), n, t: 0 };
    }
    const D = this._dust, rng = makeRng((Math.random() * 1e6) | 0), Px = Math.cos(DOOR.yaw), Pz = -Math.sin(DOOR.yaw);
    for (let i = 0; i < D.n; i++) {
      const u = rng.range(-1.2, 1.2), v = rng.range(-1.4, 0.8), sp = rng.range(0.4, 1.8), side = v < 0 ? -1 : 1;
      D.pos[i * 3] = DOOR.x + Px * u + O.x * v; D.pos[i * 3 + 1] = REST.y + rng.range(0, 0.6); D.pos[i * 3 + 2] = DOOR.z + Pz * u + O.z * v;
      D.vel[i * 3] = O.x * side * sp + Px * rng.range(-0.8, 0.8); D.vel[i * 3 + 1] = rng.range(0.4, 1.8); D.vel[i * 3 + 2] = O.z * side * sp + Pz * rng.range(-0.8, 0.8);
    }
    D.t = 0; D.pts.visible = true;
  }

  update(dt, ctx) {
    const p = ctx.pos, dA = Math.hypot(p.x - A.x, p.z - A.z);
    // near (from the Descent's bend on): the fine ground and the near shapes; far (the Descent, the stair, the
    // valley): the coarse ones, over the ridge. The small things only near. (A little hysteresis either way.)
    // (east, on the road out to the Clay Pits, their level takes over from about x 355: pits/level.js)
    const near = this.near.visible ? dA < 86 && p.x < 357 : dA < 80 && p.x < 354;
    if (this.near.visible !== near) { this.near.visible = near; this.far.visible = !near; }
    const det = this.detail.visible ? dA < 76 : dA < 70;
    if (this.detail.visible !== det) this.detail.visible = det;
    if (!near) { if (this.door.t >= 0) this.door.setOpen(); return; }   // (brought down while he is far off: it is simply down)
    this.under.update(dt, p);
    // the first time he comes out of the cleft into the hollow
    const g = this._game;
    if (!this._reached && dA < 41.5 && inMeru(p.x, p.z)) {
      this._reached = true;
      if (g && g.player && !g.player.progress.flags[REACHED_FLAG]) {
        g.player.setFlag(REACHED_FLAG); g.journalNew = true;
        if (g.hud) {
          g.hud.toast('Ahn-Meru', 'The cleft comes out where the Makers\' road does, among the last of its flags. A ring of chambers round a broken spire, its top lying out across the ring. A third of them have fallen in. Nothing here makes a sound.', 11);
          setTimeout(() => g.hud && g.hud.actCard && g.hud.actCard('\u00b7', 'Ahn-Meru', 'The Second Stratum'), 1200);
        }
      }
    }
    const ev = this.door.update(dt);
    if (ev === 'slump') this._sound('slump');
    if (ev === 'down') { this._dustBurst(); this._sound('settle'); }
    const U = this._dust;
    if (U && U.pts.visible) {
      U.t += dt;
      const P = U.pos, V = U.vel, drag = Math.exp(-2.0 * dt), floor = REST.y + 0.02;
      for (let i = 0; i < U.n; i++) {
        V[i * 3] *= drag; V[i * 3 + 2] *= drag; V[i * 3 + 1] = V[i * 3 + 1] * drag - 0.45 * dt;
        P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] = Math.max(floor, P[i * 3 + 1] + V[i * 3 + 1] * dt); P[i * 3 + 2] += V[i * 3 + 2] * dt;
      }
      U.pts.geometry.attributes.position.needsUpdate = true;
      U.pts.material.opacity = 0.55 * smoothstep(0, 0.12, U.t) * (1 - smoothstep(1.2, 4.5, U.t));
      if (U.t > 4.5) U.pts.visible = false;
    }
  }
}
