// The Clay Pits' ground (pits/plan.js): the level part.
//
// Hooks for the other parts:
//   groundAt(x, z)        the level's own ground (exact to the mesh) where it owns the ground (x 358 on); exported
//   walkAt(x, z)          that, or the ramps (and the way across each ramp's head) and the line under the stair's
//                         treads where they stand over it: what the collision stands on (C.terrain); exported
//   level.doorOpen        whether the stair's board (plan.js DOOR) is down; level.openDoor() puts it down (once)
//   inPits(x, z)          true anywhere he may stand in the Clay Pits (the flight down from the road's end on,
//                         the pit-head, the ramps, the benches, the floor, the stair); exported
//   floorAt(x, z)         { d (out of the walked ways, < 0 in), y, kind, level }; exported
//   levelAt(x, z)         0 the rim, 1..3 the benches, 4 the floor; inPool(x, z) in the standing water; exported
//   WALK_IN, WALK_LOOP, WALK_STAIR   the walked network as points (the way in, the spiral down, the stair home)
//
//   - The way in (level/field.js): Ahn-Meru's road comes out of the sand where its ground ends (meru/level/
//     roadeast.js), and the pit opens below; a flight of the Makers' road steps, half under sand, goes down to the
//     pit-head, a flat on the west rim. The road itself goes on round the pit's north side, a dune across it.
//   - The pit (level/field.js, level/scenery.js): three benches and a floor, cut down in rings, the faces between
//     sheer and worked, each bench with a spoil bank on its open edge; the ramps left against the faces, a spiral
//     down; water standing on the floor's east half. The old workings: the fallen trackway, blocks cut and left.
//   - The stair home (level/door.js): straight up a rib of clay left standing, from the floor to the pit-head, shut
//     at its foot by a sluice board pegged from the floor's side. Knock the peg out and it goes down into its slot,
//     for good (the flag pitsStair). From the stair nothing moves it.

import * as THREE from 'three';
import { smoothstep, makeRng } from '../core/math.js';
import { ROW, mergeSed } from '../world/strata.js';
import { setEastBounds, getEastBounds } from '../world/layout.js';
import { P, REST, FLOOR, POOL } from './plan.js';
import { groundTable, groundAt, walkAt, groundHere, boundsGrid, boundsAt, inPits, floorAt, levelAt, inPool, unionBounds, WALK_IN, WALK_LOOP, WALK_STAIR } from './level/ground.js';
import { J, FLIGHT, ST, SU, stairXZ, stairA, stairP, treadTop } from './level/field.js';
import { groundPieces, faceGeometry, rampGeometry, ribGeometry, treadGeometry, flightGeometry, trackway, cutBlocks, lastLength, clods, roadOn, printGeometry, buildPool, floorCoord } from './level/scenery.js';
import { Underfoot, grounded, nearMats } from '../world/underfoot.js';
import { StairBoard, DOOR_FLAG } from './level/door.js';

export { groundAt, walkAt, inPits, floorAt, levelAt, inPool, WALK_IN, WALK_LOOP, WALK_STAIR };
export { DOOR_FLAG };
export const REACHED_FLAG = 'pitsReached';

export class PitsLevel {
  constructor(world, group, prev = {}) {
    this.world = world; this.prev = prev; this.doorOpen = false;
    this.group = new THREE.Group(); this.group.name = 'pits-level'; group.add(this.group);
    this.far = new THREE.Group(); this.far.name = 'pits-far'; this.group.add(this.far);
    this.near = new THREE.Group(); this.near.name = 'pits-near'; this.group.add(this.near);
    this.detail = new THREE.Group(); this.detail.name = 'pits-detail'; this.near.add(this.detail);
    this.near.visible = false;
    this._game = null; this._items = null; this._reached = false; this._mud = null;
    const C = world.collision, strata = world.strata, mats = world.mats, near = nearMats(world), fd = (x, z) => boundsAt(x, z);

    // the ground here is ours: the level's table (Ahn-Meru's own heights where the two overlap), and the ramps and the
    // stair's line where they stand over it
    groundTable(); boundsGrid();
    const prevT = C.terrain;
    C.setTerrain((x, z) => (groundHere(x, z) ? walkAt(x, z) : prevT(x, z)));
    // and the bounds: the Descent's and Ahn-Meru's walked ways and ours, as one
    const prevB = getEastBounds();
    if (prevB) setEastBounds(unionBounds(prevB));

    // what it looks like
    const mk = (parent, name, geo, mat, cast = false) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
    const G = groundPieces(strata);
    const flight = flightGeometry(strata, FLIGHT, { row: ROW.FLOOR, seed: 5600 });
    const rib = ribGeometry(strata), ribFar = ribGeometry(strata, true);
    mk(this.near, 'pits-ground', grounded(G.near, fd, 1), near.ground);
    // (the worked faces, the ramps' cut edges, the rib and its treads: these throw shadows on the benches)
    mk(this.near, 'pits-faces', mergeSed([...faceGeometry(strata), ...rampGeometry(strata), ...rib.geos, ...treadGeometry(strata)]), near.ground, true);
    // (the strip where Ahn-Meru's table overlaps this one is drawn only while Ahn-Meru's own near ground is not)
    this.nearStrip = mk(this.near, 'pits-ground-strip', grounded(G.nearStrip, fd, 1), near.ground);
    mk(this.far, 'pits-ground-far', mergeSed([G.far, ...faceGeometry(strata, true), ...rampGeometry(strata, true), ...ribFar.geos]), mats.terrain);
    this.farStrip = mk(this.far, 'pits-ground-far-strip', G.farStrip, mats.terrain);
    for (const [x, z, hx, hz, yaw, y0, y1] of rib.boxes) C.addBox({ x, z, hx, hz, yaw, y0, y1, walkable: false, climbable: false, tag: 'pits' });
    // the treads: a stair (walkable, stepped for the feet; the ground under them is the line through their fronts)
    {
      const [x, z] = stairXZ((ST.aLand + ST.a1) / 2, 0);
      C.addBox({ x, z, hx: ST.hw, hz: (ST.a1 - ST.aLand) / 2, yaw: Math.atan2(SU.x, SU.z), y0: FLOOR.y - 3, y1: FLOOR.y, yEnd: REST.y, steps: ST.n, walkable: true, solid: false, climbable: false, blocksCamera: false, tag: 'stair' });
    }
    C.addBox({ ...flight.box, walkable: true, solid: false, climbable: false, blocksCamera: false, tag: 'stair' });

    // the old workings, the road on, near only
    const tw = trackway(strata), cb = cutBlocks(strata), ll = lastLength(strata), ro = roadOn(strata);
    mk(this.detail, 'pits-arch', mergeSed([...tw.geos, ...ro.stone]), mats.arch, true);
    mk(this.detail, 'pits-flags', mergeSed([...flight.geos, ...ro.floor]), mats.floor || mats.arch);
    mk(this.detail, 'pits-blocks', mergeSed([...cb.geos, ...ll.geos, ...clods(strata)]), near.ground, true);
    this.under = new Underfoot(world, this.near, { id: 'pits', box: [359, -14, 462, 94], y: walkAt, d: fd, coord: (x, y, z) => floorCoord(strata, x, y, z), pan: 1, grow: 0.45, seed: 13, ware: [[REST.x, REST.z, 2]], bare: (x, z) => !groundHere(x, z) || inPool(x, z) || Math.abs(stairP(x, z)) < 2 && stairA(x, z) > 0 });
    for (const [x, z, hx, hz, yaw, y0, y1, walkable] of [...tw.boxes, ...cb.boxes, ...ll.boxes]) C.addBox({ x, z, hx, hz, yaw, y0, y1, walkable, climbable: false, tag: 'pits' });
    // the prints, gone glassy
    { const m = new THREE.Mesh(printGeometry(ro.prints), new THREE.MeshStandardMaterial({ color: 0x2e3a36, roughness: 0.14, metalness: 0.0 })); m.name = 'pits-prints'; m.receiveShadow = true; this.detail.add(m); }

    // the stair's board
    this.door = new StairBoard(strata, mats, C, this.near);
    mk(this.near, 'pits-door-frame', mergeSed(this.door.frameGeos), mats.arch, true);

    // the pool, always (it is what the pit reads by from far off)
    this.pool = buildPool(world);
    this.group.add(this.pool.mesh);
  }

  register(interactions, game) {
    this._game = game;
    const flags = game.player && game.player.progress ? game.player.progress.flags : {};
    if (flags[DOOR_FLAG]) this._setOpen();
    if (flags[REACHED_FLAG]) this._reached = true;
    // (his feet in the pool are wet feet)
    if (game.contact && game.contact.isWet) {
      const was = game.contact.isWet;
      game.contact.isWet = (x, z) => was(x, z) || (inPool(x, z) && Math.abs((game.controller ? game.controller.pos.y : FLOOR.y) - FLOOR.y) < 0.6);
    }
    const pt = (a, y) => { const [x, z] = stairXZ(a, 0); return new THREE.Vector3(x, y, z); };
    const below = pt(ST.doorA - 1.2, FLOOR.y + 1.0), above = pt(ST.doorA + 1.2, treadTop(ST.doorA + 1.2) + 1.0), peg = this.door.pegHead();
    this._items = [
      interactions.add({ id: 'pits-door-out', position: below, radius: 1.4, prompt: 'Knock out the peg', enabled: !this.doorOpen,
        onInteract: () => { if (!this.doorOpen) game.controller.startInteract(peg, 1.2, () => this.openDoor()); } }),
      interactions.add({ id: 'pits-door-in', position: above, radius: 1.4, prompt: 'Push the board', enabled: !this.doorOpen,
        onInteract: () => { if (!this.doorOpen) game.controller.startInteract(pt(ST.doorA + 0.5, treadTop(ST.doorA + 0.5) + 1.1), 1.3, () => this._setFast()); } }),
    ];
  }

  /** From the stair: it does not give. */
  _setFast() {
    const g = this._game; if (!g || this.doorOpen) return;
    const S = g.sound, at = this._v || (this._v = new THREE.Vector3()), [x, z] = stairXZ(ST.doorA, 0);
    at.set(x, FLOOR.y + 1.2, z);
    if (S && S.ready) { const o = S._out(at, 0.5); if (o) { S._noise(o, { dur: 0.07, type: 'lowpass', freq: 460, q: 0.7, gain: 0.42, brown: true }); S._tone(o, { freq: 140, dur: 0.12, gain: 0.12, glide: 0.85 }); } }
    if (g.hud) g.hud.toast('Set fast', 'A slab of fired clay stands in grooves across the foot of the stair. It does not give. Something holds it on the far side.', 5);
  }

  /** Puts the board down for good (the peg knocked out, or another part's say). Does nothing once it is down. */
  openDoor() {
    if (this.doorOpen) return false;
    this.doorOpen = true;
    const g = this._game;
    if (g && g.player && g.player.setFlag) g.player.setFlag(DOOR_FLAG);
    if (this._items) for (const it of this._items) it.enabled = false;
    this.door.knock();
    this._sound('knock');
    if (g && g.hud) setTimeout(() => g.hud.toast('The way back', 'The peg comes out of its hole, and the board goes down after it, grinding, into a slot in the floor, until its top lies level with the clay. The stair goes straight up from here to the pit-head. It stays open now.', 8), 2600);
    if (g) g.journalNew = true;
    return true;
  }

  /** Already open (a saved game): the board in its slot, no sound. */
  _setOpen() { this.doorOpen = true; this.door.setOpen(); if (this._items) for (const it of this._items) it.enabled = false; }

  _sound(kind) {
    const g = this._game, S = g && g.sound; if (!S || !S.ready) return;
    const at = this._sv || (this._sv = new THREE.Vector3()), [x, z] = stairXZ(ST.doorA, 0); at.set(x, FLOOR.y + 1.0, z);
    if (kind === 'knock') {
      // fired clay on fired clay: a dry clack, and the peg's short ring as it goes
      const o = S._out(at, 0.8); if (!o) return;
      S._noise(o, { dur: 0.04, type: 'bandpass', freq: 1500, q: 1.4, gain: 0.32, attack: 0.001 }); S._tone(o, { freq: 880, dur: 0.22, gain: 0.07, glide: 0.97 });
      S._noise(o, { t: 0.5, dur: 0.05, type: 'lowpass', freq: 600, q: 0.8, gain: 0.16, brown: true });
    } else if (kind === 'grind') {
      // the board going down its grooves: a long dry grind, slowing
      const o = S._out(at, 1.1); if (!o) return;
      S._noise(o, { dur: 2.2, type: 'bandpass', freq: 520, q: 0.9, gain: 0.26, attack: 0.08, sweep: 0.55 });
      S._tone(o, { freq: 74, dur: 1.8, gain: 0.22, glide: 0.7 });
    } else if (kind === 'down') {
      // home in its slot: a heavy wet thud, and the water's answer
      const o = S._out(at, 1.0); if (!o) return;
      S._noise(o, { dur: 0.5, type: 'lowpass', freq: 300, q: 0.6, gain: 0.5, attack: 0.01, brown: true }); S._tone(o, { freq: 52, dur: 0.45, gain: 0.4, glide: 0.75 });
      for (let i = 0; i < 6; i++) S._noise(o, { t: 0.35 + i * 0.13 + Math.random() * 0.08, dur: 0.05, type: 'bandpass', freq: 700 + Math.random() * 500, q: 2.5, gain: 0.05, attack: 0.005 });
    }
  }

  /** Wet clay thrown up out of the slot as the board goes home. */
  _mudBurst() {
    if (!this._mud) {
      const n = 70, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: 0x5a4436, size: 0.16, transparent: true, opacity: 0, depthWrite: false });
      const pts = new THREE.Points(g, m); pts.name = 'pits-door-mud'; pts.frustumCulled = false; pts.visible = false; this.near.add(pts);
      this._mud = { pts, pos, vel: new Float32Array(n * 3), n, t: 0 };
    }
    const D = this._mud, rng = makeRng((Math.random() * 1e6) | 0);
    for (let i = 0; i < D.n; i++) {
      const [x, z] = stairXZ(ST.doorA + rng.range(-0.15, 0.15), rng.range(-1.2, 1.2)), sp = rng.range(0.6, 2.2), s = rng.sign();
      D.pos[i * 3] = x; D.pos[i * 3 + 1] = FLOOR.y + 0.05; D.pos[i * 3 + 2] = z;
      D.vel[i * 3] = s * SU.x * sp * 0.6 + rng.range(-0.4, 0.4); D.vel[i * 3 + 1] = rng.range(1.2, 3.0); D.vel[i * 3 + 2] = s * SU.z * sp * 0.6 + rng.range(-0.4, 0.4);
    }
    D.t = 0; D.pts.visible = true;
  }

  update(dt, ctx) {
    const p = ctx.pos, dP = Math.hypot(p.x - P.x, p.z - P.z);
    // near (the pit, the rim, Ahn-Meru's road from about where its ground hands over): the fine ground and the
    // near shapes; far (Ahn-Meru, the Descent, the valley): the coarse ones. The small things only nearer. (A little
    // hysteresis either way.)
    // (Ahn-Meru hands over to this level on its road east, about x 355: meru/level.js)
    const near = this.near.visible ? p.x > 350 && dP < 110 : p.x > 353 && dP < 100;
    if (this.near.visible !== near) { this.near.visible = near; this.far.visible = !near; }
    const det = this.detail.visible ? dP < 84 : dP < 78;
    if (this.detail.visible !== det) this.detail.visible = det;
    // (where Ahn-Meru's table overlaps this one, Ahn-Meru draws it while its own near ground shows)
    const M0 = this.prev.meru && this.prev.meru.level, meruNear = !!(M0 && M0.near && M0.near.visible);
    this.nearStrip.visible = !meruNear; this.farStrip.visible = !meruNear;
    // the pool: the time, and rings round his feet when he wades
    const U = this.pool.uniforms;
    U.uTime.value = ctx.time || 0;
    { const wading = inPool(p.x, p.z) && p.y < POOL.y + 0.05 && p.y > FLOOR.y - 0.3 ? 1 : 0, sp = ctx.c && ctx.c.speed ? ctx.c.speed : 0, w = U.uPlayer.value.w;
      U.uPlayer.value.set(p.x, p.y, p.z, w + (wading * Math.min(1, 0.35 + sp * 0.3) - w) * (1 - Math.exp(-4 * dt))); }
    if (!near) { if (this.door.t >= 0) this.door.setOpen(); return; }   // (put down while he is far off: it is simply down)
    // the first time he sees it: out of Ahn-Meru's road onto the head of the flight, the pit opening below
    const g = this._game;
    if (!this._reached && p.x > J.x - 1.2 && inPits(p.x, p.z)) {
      this._reached = true;
      if (g && g.player && !g.player.progress.flags[REACHED_FLAG]) {
        g.player.setFlag(REACHED_FLAG); g.journalNew = true;
        if (g.hud) {
          g.hud.toast('The Clay Pits', 'The road comes out of the sand on the lip of a pit: the ground cut away in great steps, ring inside ring, down to water standing at the bottom. Every face is worked, course on course, and nothing is working them now.', 11);
          setTimeout(() => g.hud && g.hud.actCard && g.hud.actCard('\u00b7', 'The Clay Pits', 'The Second Stratum'), 1200);
        }
      }
    }
    if (near) this.under.update(dt, p);
    const ev = this.door.update(dt);
    if (ev === 'peg') this._sound('grind');
    if (ev === 'down') { this._mudBurst(); this._sound('down'); }
    const M = this._mud;
    if (M && M.pts.visible) {
      M.t += dt;
      const Q = M.pos, V = M.vel, drag = Math.exp(-1.5 * dt), floor = FLOOR.y + 0.02;
      for (let i = 0; i < M.n; i++) {
        V[i * 3] *= drag; V[i * 3 + 2] *= drag; V[i * 3 + 1] -= 9 * dt;
        Q[i * 3] += V[i * 3] * dt; Q[i * 3 + 1] = Math.max(floor, Q[i * 3 + 1] + V[i * 3 + 1] * dt); Q[i * 3 + 2] += V[i * 3 + 2] * dt;
        if (Q[i * 3 + 1] <= floor) { V[i * 3] = 0; V[i * 3 + 2] = 0; }
      }
      M.pts.geometry.attributes.position.needsUpdate = true;
      M.pts.material.opacity = 0.9 * smoothstep(0, 0.05, M.t) * (1 - smoothstep(1.5, 3.5, M.t));
      if (M.t > 3.5) M.pts.visible = false;
    }
  }
}
