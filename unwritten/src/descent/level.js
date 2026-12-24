// The ground of the Descent (descent/plan.js): the level part.
//
//   - The whole Makers' stair is walkable (world/firstStratum.js builds it and its collision; the bounds past the
//     lip are ours, level/ground.js clampLevel), round its fallen stretch half way down by the landing on its
//     north flank.
//   - At its foot, the level's own ground (level/ground.js): the rest area's level floor, the loop east through
//     the dry wash, over the rise with its row of fallen-in domes, round the bend and through the narrows to the
//     walled round where the hard fight is, and home by a low cut to a slab in the rest area's north side.
//   - The slab: shut, and from the rest area nothing moves it. From the cut it stands held up on two wedges
//     driven under its outer foot; knock them out and it drops into its slot with the floor, for good (the flag
//     descentDoor, saved like the game's other progress flags).
//   - The escarpment face behind the foot, fallen blocks, the old road's last flags.
//
// For the other parts: groundAt(x, z) is the level's ground (exact to the mesh), level.doorOpen says whether the
// slab is down, and level.openDoor() drops it (the arena's win may call it; it does nothing the second time).

import * as THREE from 'three';
import { clamp01, smoothstep, makeRng, lerp } from '../core/math.js';
import { ROW, mergeSed } from '../world/strata.js';
import { prism, rect } from '../world/sedgen.js';
import { WAY_END, setEastBounds, terrainHeight } from '../world/layout.js';
import { REST, DOOR } from './plan.js';
import { groundAt, groundTable, clampLevel, stairNet, floorAt } from './level/ground.js';
import { AHN } from './level/extent.js';
import { mound } from './detail/kit.js';
import { Underfoot, grounded, nearMats } from '../world/underfoot.js';
import { stairWorks, roundWorks } from './level/works.js';
import { groundGeometry, escarpmentGeometry, domeRow, fallenBlocks, roadFlags, sandRuns, countedStone, floorCoord } from './level/scenery.js';

export { groundAt };

export const DOOR_FLAG = 'descentDoor';
// the slab's frame: O points out of the rest area, through the gap toward the cut; Pp runs along the gap
const O = { x: Math.sin(DOOR.yaw), z: Math.cos(DOOR.yaw) }, Pp = { x: Math.cos(DOOR.yaw), z: -Math.sin(DOOR.yaw) };
const SLAB = { w: DOOR.width + 0.2, h: 2.85, t: 0.42, drop: 2.82 };

export class DescentLevel {
  constructor(world, group) {
    this.world = world; this.group = new THREE.Group(); this.group.name = 'descent-level'; group.add(this.group);
    this.doorOpen = false;
    this._door = null; this._dust = null; this._game = null; this._items = null;
    const C = world.collision, strata = world.strata, mats = world.mats, near = nearMats(world), fd = (x, z) => floorAt(x, z).d;

    // the ground below the lip is the level's, and the bounds past it are ours
    groundTable();
    // (under the stair: its treads, ground.js stairNet; beside its top the valley's own ground, the face dropping
    // away; beyond the valley mesh's east edge the level's table, deep below the causeway until its foot)
    const base = C.terrain, XW = WAY_END + 11;
    if (base === terrainHeight) C.setTerrain((x, z) => { const n = stairNet(x, z); return n !== null ? n : x < XW ? base(x, z) : groundAt(x, z); });
    setEastBounds(clampLevel);

    // what it looks like
    const mk = (name, geo, mat, cast = false) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; this.group.add(m); return m; };
    mk('level-escarpment', escarpmentGeometry(strata), near.stone);
    const domes = domeRow(strata), blocks = fallenBlocks(strata), steps = this.steps = stairWorks(strata), round = this.round = roundWorks(strata);
    mk('level-ground', grounded(mergeSed([groundGeometry(strata), ...domes.sand, ...blocks.sand, ...steps.sand, ...round.sand, ...sandRuns().map(([ax, , az, bx, , bz, , gx, gz], i) => mound(groundAt, (x, y, z) => floorCoord(strata, x, y, z), { x: (ax + bx) / 2 + gx * 0.96, z: (az + bz) / 2 + gz * 0.96, rx: 1.0, rz: 0.75, h: 0.3, yaw: i, seed: i + 60 }))]), fd), near.ground);
    this.domes = domes.doors; this.runs = sandRuns(); this.counted = countedStone(strata);
    mk('level-arch', mergeSed([...domes.geos, this.counted.geo, ...roadFlags(strata), ...steps.geos, ...round.geos]), mats.arch, true);
    mk('level-stone', mergeSed(blocks.geos), mats.stone, true);
    for (const [x, z, r, top] of domes.colliders) C.addCylinder({ x, z, r, y0: top - 4, y1: top, walkable: false, tag: 'descent' });
    for (const [x, z, hx, hz, yaw, top] of blocks.boxes) C.addBox({ x, z, hx, hz, yaw, y0: top - 1.5, y1: top, walkable: true, climbable: false, tag: 'descent' });

    for (const [x, z, hx, hz, yaw, top] of steps.boxes) C.addBox({ x, z, hx, hz, yaw, y0: top - 0.7, y1: top, walkable: true, climbable: false, blocksCamera: false, tag: 'descent' });

    this.under = new Underfoot(world, this.group, { id: 'descent', box: [193, -33, 262, 34], y: groundAt, d: fd, coord: (x, y, z) => floorCoord(strata, x, y, z), pan: 1, grow: 1, seed: 11,
      ware: [...domes.colliders.map(([x, z, r]) => [x, z, r]), ...round.ware], bare: (x, z) => Math.hypot(x - AHN.x, z - AHN.z) < AHN.cut + 1 });

    this._buildDoor(strata, mats, C);
  }

  /** The slab in the rest area's north side, its frame, and the two wedges that hold it up. */
  _buildDoor(strata, mats, C) {
    const y = REST.y, dx = DOOR.x, dz = DOOR.z, yaw = DOOR.yaw;
    const at = (u, v) => [dx + Pp.x * u + O.x * v, dz + Pp.z * u + O.z * v];   // u along the gap, v outward
    const frame = [];
    // the frame: two dressed posts set into the banks, flared at head and foot like the Low Gate's, and a lintel
    for (const s of [-1, 1]) {
      const [x, z] = at(s * (SLAB.w / 2 + 0.36), 0.05);
      frame.push(prism(strata, { outline: rect(x, z, 0.36, 0.5, yaw), y0: y - 0.8, y1: y + 3.3, rowH: 0.1, amp: 0.035, erosion: 0.03, seed: 1900 + s,
        scale: (v) => 1 + 0.14 * smoothstep(0.9, 1, v) + 0.1 * smoothstep(0.08, 0, v) }));
      C.addBox({ x, z, hx: 0.4, hz: 0.55, yaw, y0: y - 1, y1: y + 3.3, walkable: false, tag: 'descent' });
    }
    { const [x, z] = at(0, 0.05); frame.push(prism(strata, { outline: rect(x, z, SLAB.w / 2 + 0.85, 0.48, yaw), y0: y + 3.3, y1: y + 3.85, rowH: 0.1, amp: 0.03, erosion: 0.04, seed: 1903 })); }
    // the slot's lips either side of the slab: two worn sills
    for (const s of [-1, 1]) {
      const [x, z] = at(0, s * (SLAB.t / 2 + 0.17));
      frame.push(prism(strata, { row: ROW.FLOOR, outline: rect(x, z, SLAB.w / 2 + 0.3, 0.17, yaw), y0: y - 0.4, y1: y + 0.03, rowH: 0.06, amp: 0.01, erosion: 0.02, seed: 1905 + s,
        capCoord: (p) => Math.abs((p.x - dx) * Pp.x + (p.z - dz) * Pp.z) * 1.2 + 0.4 }));
    }
    const fm = new THREE.Mesh(mergeSed(frame), mats.arch); fm.name = 'level-door-frame'; fm.castShadow = true; fm.receiveShadow = true; this.group.add(fm);

    // the slab itself, built where it stands and moved as one (its beds go down with it)
    const slab = prism(strata, { outline: rect(dx, dz, SLAB.w / 2, SLAB.t / 2, yaw), y0: y - 0.05, y1: y + SLAB.h, rowH: 0.09, amp: 0.02, erosion: 0.025, seed: 1910,
      capRow: ROW.FLOOR, capCoord: (p) => Math.abs((p.x - dx) * Pp.x + (p.z - dz) * Pp.z) * 0.9 + 0.3 });
    const sm = new THREE.Mesh(slab, mats.arch); sm.name = 'level-door-slab'; sm.castShadow = true; sm.receiveShadow = true; this.group.add(sm);
    // two wedges under its outer foot: dressed stone, struck ends out, each built about its own middle so it can tumble
    const wedges = [];
    for (const s of [-1, 1]) {
      const [x, z] = at(s * SLAB.w * 0.28, SLAB.t / 2 + 0.3), wy = y + 0.13;
      const g = prism(strata, { outline: [[-0.11, -0.32], [0.11, -0.32], [0.09, 0.3], [-0.09, 0.3]], y0: -0.13, y1: 0.13, rowH: 0.05, amp: 0.01, erosion: 0.015, seed: 1915 + s,
        coord: (p) => p.y + wy + 0.4, capCoord: (p) => p.z * 2 + 1 });
      // taper: the struck end (local -z) thick, the chisel edge (+z) thin, driven in under the slab
      const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, P.getY(i) * lerp(1, 0.25, clamp01((P.getZ(i) + 0.32) / 0.62)));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mats.arch); m.name = 'level-door-wedge'; m.castShadow = true; m.receiveShadow = true;
      m.userData.home = { x, y: wy, z, s };
      this.group.add(m); wedges.push(m);
    }
    const shape = C.addBox({ x: dx, z: dz, hx: SLAB.w / 2, hz: SLAB.t / 2 + 0.04, yaw, y0: y - 1, y1: y + SLAB.h, walkable: false, tag: 'descent-door' });
    this._door = { slab: sm, wedges, shape, t: -1, thud: false, grind: false };
    this._wedgesAt(0);
  }

  register(interactions, game) {
    this._game = game;
    const flags = game.player && game.player.progress ? game.player.progress.flags : {};
    if (flags[DOOR_FLAG]) this._setOpen();
    const y = REST.y + 1.0;
    const outside = new THREE.Vector3(DOOR.x + O.x * 1.15, y, DOOR.z + O.z * 1.15), inside = new THREE.Vector3(DOOR.x - O.x * 1.0, y, DOOR.z - O.z * 1.0);
    const foot = new THREE.Vector3(DOOR.x + O.x * 0.6, REST.y + 0.2, DOOR.z + O.z * 0.6);
    this._items = [
      interactions.add({ id: 'descent-door-out', position: outside, radius: 1.7, prompt: 'Knock out the wedges', enabled: !this.doorOpen,
        onInteract: () => { if (!this.doorOpen) game.controller.startInteract(foot, 1.1, () => this.openDoor()); } }),
      interactions.add({ id: 'descent-door-in', position: inside, radius: 1.6, prompt: 'Push the slab', enabled: !this.doorOpen,
        onInteract: () => { if (!this.doorOpen) game.controller.startInteract(inside, 1.3, () => this._shutFast()); } }),
    ];
  }

  /** From the rest area: it does not move. */
  _shutFast() {
    const g = this._game; if (!g || this.doorOpen) return;
    const S = g.sound, at = this._v || (this._v = new THREE.Vector3());
    at.set(DOOR.x, REST.y + 1, DOOR.z);
    if (S && S.ready) { const o = S._out(at, 0.5); if (o) { S._noise(o, { dur: 0.08, type: 'lowpass', freq: 380, q: 0.7, gain: 0.5, brown: true }); S._tone(o, { freq: 62, dur: 0.18, gain: 0.25, glide: 0.8 }); } }
    if (g.hud) g.hud.toast('Shut fast', 'A slab of dressed stone stands in the gap. It does not move. Something holds it on the far side.', 5);
  }

  /** Drops the slab for good (the cut side's wedges knocked out, or the arena's win). Does nothing once it is down. */
  openDoor() {
    if (this.doorOpen) return false;
    this.doorOpen = true;
    const g = this._game;
    if (g && g.player && g.player.setFlag) g.player.setFlag(DOOR_FLAG);
    if (this._items) for (const it of this._items) it.enabled = false;
    const D = this._door; D.t = 0; D.thud = false; D.grind = false;
    this._sound('knock');
    if (g && g.hud) setTimeout(() => g.hud.toast('The way home', 'The wedges come out and the slab drops into its slot, level with the floor. The stair\'s foot is just there, through it. It stays open now.', 8), 1900);
    if (g) g.journalNew = true;
    return true;
  }

  /** Already open (a saved game): the slab down, the wedges lying where they fell, no sound. */
  _setOpen() {
    this.doorOpen = true;
    const D = this._door; D.t = -1;
    D.slab.position.y = -SLAB.drop;
    this._wedgesAt(1);
    this._shapeOpen();
  }

  _shapeOpen() { const s = this._door.shape; s.solid = false; s.walkable = false; s.blocksCamera = false; }

  /** Wedges: 0 driven home .. 1 knocked out and lying on the cut's floor. */
  _wedgesAt(k) {
    for (const m of this._door.wedges) {
      const H = m.userData.home, s = H.s, e = clamp01(k), fly = Math.sin(Math.min(1, e * 1.2) * Math.PI) * 0.5;
      const out = 1.3 * e + 0.25 * s * e, side = 0.35 * s * e;
      m.position.set(H.x + O.x * out + Pp.x * side, H.y + fly - 0.02 * e, H.z + O.z * out + Pp.z * side);
      // tumbling end over end out of the joint, and down flat (one of them on its back)
      const spin = e < 1 ? e * (s > 0 ? 3.4 : 2.9) : (s > 0 ? Math.PI : 0) + 0.1 * s;
      m.rotation.set(spin, DOOR.yaw + Math.PI + e * s * 0.9, 0);
    }
  }

  _sound(kind) {
    const g = this._game, S = g && g.sound; if (!S || !S.ready) return;
    const at = this._sv || (this._sv = new THREE.Vector3()); at.set(DOOR.x, REST.y + 0.5, DOOR.z);
    if (kind === 'knock') {
      // two hard knocks of stone on stone as the wedges go, a little apart
      for (const t of [0, 0.32]) { const o = S._out(at, 0.9); if (!o) continue; S._noise(o, { t, dur: 0.04, type: 'bandpass', freq: 1900, q: 1.8, gain: 0.45, attack: 0.001 }); S._tone(o, { t, freq: 410, dur: 0.12, gain: 0.12 }); S._tone(o, { t, freq: 980, dur: 0.06, gain: 0.05 }); }
    } else if (kind === 'grind') {
      const o = S._out(at, 1.1); if (!o) return;
      S._noise(o, { dur: 0.55, type: 'bandpass', freq: 520, q: 0.9, gain: 0.32, attack: 0.04, sweep: 0.6, brown: true });
      S._noise(o, { dur: 0.45, type: 'bandpass', freq: 2600, q: 1.2, gain: 0.06, attack: 0.03, sweep: 0.7 });
    } else if (kind === 'thud') {
      const o = S._out(at, 1.6); if (!o) return;
      S._tone(o, { freq: 48, dur: 0.7, gain: 0.7, glide: 0.6 });
      S._tone(o, { freq: 96, dur: 0.3, gain: 0.25, glide: 0.5 });
      S._noise(o, { dur: 0.5, type: 'lowpass', freq: 420, q: 0.6, gain: 0.6, attack: 0.004, brown: true });
      S._noise(o, { t: 0.02, dur: 0.12, type: 'bandpass', freq: 1500, q: 0.9, gain: 0.2 });
      // and the grit settling after
      for (let i = 0; i < 7; i++) S._noise(o, { t: 0.25 + i * 0.09 + Math.random() * 0.12, dur: 0.01, type: 'highpass', freq: 4000 + Math.random() * 2500, q: 1, gain: 0.03 + Math.random() * 0.03, attack: 0.001 });
    }
  }

  /** Dust out of the slot as the slab comes down: a burst of motes either side, drifting and settling. */
  _dustBurst() {
    if (!this._dust) {
      const n = 90, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const m = new THREE.PointsMaterial({ color: 0xcbb592, size: 0.22, transparent: true, opacity: 0, depthWrite: false });
      const pts = new THREE.Points(g, m); pts.name = 'level-door-dust'; pts.frustumCulled = false; pts.visible = false; this.group.add(pts);
      this._dust = { pts, pos, vel: new Float32Array(n * 3), n, t: 0 };
    }
    const D = this._dust, rng = makeRng((Math.random() * 1e6) | 0);
    for (let i = 0; i < D.n; i++) {
      const u = rng.range(-SLAB.w / 2, SLAB.w / 2), side = rng.sign(), v = side * (SLAB.t / 2 + rng.range(0.05, 0.4));
      D.pos[i * 3] = DOOR.x + Pp.x * u + O.x * v; D.pos[i * 3 + 1] = REST.y + rng.range(0, 0.3); D.pos[i * 3 + 2] = DOOR.z + Pp.z * u + O.z * v;
      const sp = rng.range(0.6, 2.4);
      D.vel[i * 3] = O.x * side * sp + Pp.x * rng.range(-0.6, 0.6); D.vel[i * 3 + 1] = rng.range(0.5, 2.0); D.vel[i * 3 + 2] = O.z * side * sp + Pp.z * rng.range(-0.6, 0.6);
    }
    D.t = 0; D.pts.visible = true;
  }

  update(dt, ctx) {
    // none of this is worth a draw until he is near the lip: from further back up the Way the edge of the land hides it all
    const on = ctx.pos.x > 104;
    if (this.group.visible !== on) this.group.visible = on;
    if (!on) return;
    this.under.update(dt, ctx.pos);
    const D = this._door;
    if (D.t >= 0) {
      D.t += dt;
      const t = D.t;
      this._wedgesAt(smoothstep(0, 0.55, t));
      // a breath, then it goes: it grinds in the slot for an instant, then all at once
      const k = t < 0.55 ? 0 : Math.min(1, Math.pow((t - 0.55) / 0.62, 2.2));
      if (t >= 0.55 && !D.grind) { D.grind = true; this._sound('grind'); }
      let y = -SLAB.drop * k;
      if (k >= 1) {
        if (!D.thud) { D.thud = true; this._sound('thud'); this._dustBurst(); this._shapeOpen(); }
        const s = t - 1.17; y += Math.sin(Math.min(1, s / 0.35) * Math.PI) * 0.05 * (1 - smoothstep(0, 0.35, s));   // a small bounce as it seats
        if (s > 0.5) { D.t = -1; y = -SLAB.drop; }
      }
      D.slab.position.y = y;
    }
    const U = this._dust;
    if (U && U.pts.visible) {
      U.t += dt;
      const P = U.pos, V = U.vel, drag = Math.exp(-2.2 * dt), floor = REST.y + 0.02;
      for (let i = 0; i < U.n; i++) {
        V[i * 3] *= drag; V[i * 3 + 2] *= drag; V[i * 3 + 1] = V[i * 3 + 1] * drag - 0.5 * dt;
        P[i * 3] += V[i * 3] * dt; P[i * 3 + 1] = Math.max(floor, P[i * 3 + 1] + V[i * 3 + 1] * dt); P[i * 3 + 2] += V[i * 3 + 2] * dt;
      }
      U.pts.geometry.attributes.position.needsUpdate = true;
      U.pts.material.opacity = 0.55 * smoothstep(0, 0.12, U.t) * (1 - smoothstep(1.2, 4, U.t));
      if (U.t > 4) U.pts.visible = false;
    }
  }
}
