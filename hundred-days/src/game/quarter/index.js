/**
 * The Low Water: the quarter over the canal. A second district that joins the first at the bridge, in the same world
 * and by the same rules: District passes on whatever lies west of the canal (floor, collision, paths, camera), and
 * nobody else needs to know which side they are on.
 *
 *   plan.js    where one can walk, and how high it is      town.js    what it looks like
 *   ground.js  paving and water                            works.js   the lock, the lift, the tide engine, finds
 *   people.js  who lives there                             story.js   how the bridge comes down, and what follows
 *
 * This file builds the place and keeps it going: water, lamps, fire, the bridge, and what is worth drawing from
 * where. Until the bridge is down (campaign flag `bridge`) nobody can cross, and the six who live there are not
 * yet among G.citizens, so every list of citizens is still the plaza's eighteen.
 */
import * as THREE from 'three';
import { Kit, F } from '../city/kit.js';
import { Movers } from '../city/movers.js';
import { tellApart } from '../city/lens.js';
import { Leaves } from '../city/foliage.js';
import { cityMaterial, surfaceTexture } from '../city/surfaces.js';
import { doorLeaf } from '../city/buildings.js';
import { makeRng } from '../../core/rng.js';
import { Fronts } from '../move/fronts.js';
import { Field } from '../move/field.js';
import { lowPieces } from '../move/lines.js';
import { Plan, WATER, LOW, HIGH, CANAL } from './plan.js';
import { floors, waterMaterial, flow } from './ground.js';
import { buildTown, FIRE, ALWAYS } from './town.js';

export const SHORE = -44; // west of this, the Low Water answers
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const R4 = new THREE.Matrix4(), T4 = new THREE.Matrix4(), UP = new THREE.Vector3(0, 1, 0);

/** The turning parts of this side, with matrices of their own. */
class Works extends Movers {
  constructor(slots) { super(); this.slots = slots; }
  add(k, p, kind, draw, extra = {}) { return super.add(k, p, kind, draw, { ...extra, out: this.slots[this.list.length + 1] }); }
}

export class Quarter {
  constructor(world) {
    this.world = world; this.group = new THREE.Group(); this.group.name = 'low water'; world.group.add(this.group);
    this.obstacles = []; this.solids = []; this.props = [{ caps: [], fade: 1 }, { caps: [], fade: 1 }]; this.stations = []; this.gatherings = []; this.doors = []; this.homes = {}; this.climbs = [];
    this.down = 0; // the bridge: 0 raised, 1 down
    this.level = 1; // water in the lock chamber: 0 the basin's, 1 the canal's
    this.tide = 0; this.low = LOW - 0.72; this.engine = null; this.fire = 1; this.time = 0;
    this.U = { uGlow: { value: new Float32Array(32) }, uFade: { value: new Float32Array(192).fill(1) }, uMove: { value: Array.from({ length: 40 }, () => new THREE.Matrix4()) } };
    this.plan = new Plan();
    const k = (this.k = new Kit()); k.rng = makeRng(2027); k.smokes = []; k.stopped = []; k.leaves = new Leaves(77); k.lite = false;
    this.movers = new Works(this.U.uMove.value);
    this.parts = buildTown(this); this.lamps = this.parts.lamps;
    k.chunk = 'lane'; lowPieces(this, k, world.routes); k.chunk = null; this._finish(k); this._pools(); this._waters(); this._places();
    this.k = null;
    this.setBridge(0);
  }

  /* ------------------------------------------------------------ building */

  _finish(k) {
    const own = (m) => { const was = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { was(sh, r); Object.assign(sh.uniforms, this.U); }; return m; }, surf = surfaceTexture(), W = this.world.mat;
    const depth = (m) => { const c = m.clone(); c.customProgramCacheKey = m.customProgramCacheKey; const was = m.onBeforeCompile; c.onBeforeCompile = (sh, r) => { was(sh, r); Object.assign(sh.uniforms, this.U); }; return c; };
    this.mat = { plain: own(cityMaterial(surf)), plainFade: own(cityMaterial(surf, { fade: true })), move: own(cityMaterial(surf, { move: true })), depth: W.depth, moveDepth: depth(W.moveDepth) };
    this.far = new THREE.Group(); this.far.name = 'low water, inner'; this.group.add(this.far); this.far.matrixAutoUpdate = false; this.group.matrixAutoUpdate = false;
    this.field = new Field(k, this.solids, { cx: -76, half: 34, reach: 2.6, base: (x, z) => this.plan.floor(x, z), over: (x, z) => this.plan.over(x, z), street: (x, z) => !(this.shut && x < -46) && this.plan.room(x, z) > 0.05, yards: () => false, routes: { skip: [], posts: [], spans: [], low: [] } }); // roofs to stand on (move/)
    this.fronts = new Fronts(k, this.solids, { base: (x, z) => this.plan.floor(x, z) });
    this.nearLens = tellApart(k, this.solids, { cx: -76, half: 34, base: (x, z) => this.plan.over(x, z) });
    this.fadeMeshes = k.flush(this.group, this.mat);
    for (const m of [...this.group.children]) if (/^(solid|fade):(basin|lane)/.test(m.name)) this.far.add(m); // shadows stay: they are only drawn near the player
    this.movers.flush(this.group, this.mat);
    const reach = new THREE.Sphere(new THREE.Vector3(-74, 0, 2), 36); for (const m of this.group.children.slice(-2)) { m.geometry.boundingSphere = reach; m.frustumCulled = true; } // the parts are written round their own origins
    const leaves = k.leaves.flush(this.group); leaves.frustumCulled = true;
    this.floor_ = floors(this.plan); this.group.add(this.floor_);
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(61, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1d2320', roughness: 1 })); bed.position.set(-77.6, -4.45, 0); bed.updateMatrix(); bed.matrixAutoUpdate = false; this.group.add(bed);
    this.smokes = k.smokes; this._hands(k.stopped); this._sign(this.sign);
  }
  /** The nineteen clocks' hands: ten past four until they are wound, and after that nineteen opinions. */
  _hands(list) {
    const g = new THREE.PlaneGeometry(1, 1).translate(0, 0.42, 0.02), m = (this.hands = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#1d1814', roughness: 0.8 }), list.length * 2)); this.clocks = list; m.name = 'hands'; this.far.add(m); this._tell(null);
  }
  _tell(hour) {
    this.clocks.forEach(({ m, R }, i) => { const h = hour === null || (this.wound === 1 && i) ? 4 + 10 / 60 : hour + ((i * 7.3) % 1.7) - 0.85; [[0.5, 0.12, h / 12], [0.8, 0.08, h % 1]].forEach(([L, w, a], j) => this.hands.setMatrixAt(i * 2 + j, T4.copy(m).multiply(R4.makeRotationZ(-a * Math.PI * 2)).scale(V3.set(R * w, R * L, 1)))); });
    this.hands.instanceMatrix.needsUpdate = true; this.hands.computeBoundingSphere();
  }
  /** Painted, and painted over, and painted again. */
  _sign({ u, y, z, w, h }) {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#33443f'; g.fillRect(0, 0, 1024, 80); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i % 2 ? '20,24,22' : '120,130,110'},0.09)`; g.fillRect((i * 173) % 1024, (i * 37) % 80, 90 + (i * 29) % 160, 3 + i % 5); }
    g.font = '600 37px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [dx, col] of [[2, 'rgba(120,60,40,0.55)'], [0, '#dccfa6']]) { g.fillStyle = col; g.fillText('IF YOU ARE SHORT SAY SO · IF YOU ARE NOT, HUSH AND PASS IT', 512 + dx, 42 + dx, 990); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 })); m.position.set(-u, y, z); m.name = 'law'; this.far.add(m); m.updateMatrix(); m.matrixAutoUpdate = false;
  }
  /** Light on the ground under the lamps too far off to be real lights, as on the plaza; a pool stops at the edge of its own floor. */
  _pools() {
    const pos = [], uv = [], idx = [], R = 3.2; this.lamps.forEach((l, i) => {
      const x = l.light.x, z = l.light.z, y = this.plan.floor(x, z), ext = (dx, dz) => { let d = 0.3; while (d < R && this.plan.room(x + dx * d, z + dz * d) > 0 && Math.abs(this.plan.floor(x + dx * d, z + dz * d) - y) < 0.05) d += 0.15; return Math.min(R, d); }, a = ext(-1, 0), b = ext(1, 0), c = ext(0, -1), d = ext(0, 1);
      for (const [px, pz] of [[-a, d], [b, d], [b, -c], [-a, -c]]) { pos.push(x + px, y + 0.02, z + pz); uv.push(0.5 + px / R / 2, 0.5 + pz / R / 2); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', (this.poolColors = new THREE.Float32BufferAttribute(new Float32Array(pos.length).fill(1), 3))); g.setIndex(idx);
    this.poolMat = this.world.poolMat.clone(); this.pools = new THREE.Mesh(g, this.poolMat); this.pools.name = 'pools'; this.pools.renderOrder = 4; this.pools.matrixAutoUpdate = false; this.group.add(this.pools);
  }
  _waters() {
    const m = waterMaterial(); this.water = {};
    for (const key of ['canal', 'lock', 'basin']) {
      const rects = WATER.filter((r) => r[4] === key), pos = [], nrm = [], idx = [];
      for (const [u0, u1, z0, z1] of rects) { const b = pos.length / 3; for (const [u, z] of [[u0, z1], [u0, z0], [u1, z0], [u1, z1]]) { pos.push(-u, 0, z); nrm.push(0, 1, 0); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); g.setIndex(idx);
      const w = new THREE.Mesh(g, m); w.receiveShadow = true; w.name = 'water'; w.renderOrder = 2; this.group.add(w); this.water[key] = w;
    }
  }
  /** Called by the builder. */
  door(name, x, y, z, yaw, look, dx) {
    const hinge = new THREE.Group(), holder = new THREE.Group(); hinge.position.set(dx - 0.53, 0, -0.04); holder.position.set(x, y, z); holder.rotation.y = yaw; holder.add(hinge); this.group.add(holder);
    const knob = new THREE.Object3D(); knob.position.set(0.92, 1.0, 0.07); hinge.add(knob);
    const c = Math.cos(yaw), s = Math.sin(yaw), at = (lx, lz) => new THREE.Vector3(x + c * lx + s * lz, y, z - s * lx + c * lz);
    const b = { name, type: 'home', pos: new THREE.Vector3(x, y, z), yaw, quarter: true };
    const d = { id: 'low:' + name, building: b, hinge, knob, swung: -1, open: 0, want: 0, hold: 0, yaw: yaw + Math.PI, stand: at(dx + 0.22, 0.68), outside: at(dx, 1.4), inside: at(dx, -0.9), handle: new THREE.Vector3() };
    this.k.at(x, y, z, yaw, () => { d.mover = this.movers.add(this.k, [0, 0, 0], 'free', (q) => doorLeaf(q, look)); });
    b.door = d; this.doors.push(d); this.homes[name] = b;
  }
  /** caps: capsules [u, y, z, u, y, z, r]; returns the number its parts are built with. */
  prop(caps) {
    const list = caps.map(([a, y0, z0, b, y1, z1, r]) => ({ ax: -a, ay: y0, az: z0, ex: a - b, ey: y1 - y0, ez: z1 - z0, r })), c = list[0]; let reach = 0;
    for (const q of list) reach = Math.max(reach, Math.hypot(q.ax - c.ax, q.az - c.az) + q.r, Math.hypot(q.ax + q.ex - c.ax, q.az + q.ez - c.az) + q.r);
    this.props.push({ caps: list, x: c.ax, z: c.az, reach, fade: 1, thin: list.every((q) => q.r < 0.35) }); return this.props.length - 1;
  }
  /** The same fading as the plaza's, for this side's things. */
  updateFades(dt, cam, focus, snap) { if (cam.x > -50 || cam.x < -500) return; const f = (this.fader ||= { focus: new THREE.Vector3(), props: this.props, fades: this.U.uFade.value, lamps: [], fadeMeshes: this.fadeMeshes, mat: this.mat, nearLens: this.nearLens }); f.fadeLevels = this.world.fadeLevels; this.world.constructor.prototype.updateFades.call(f, dt, cam, focus, snap); }
  seat(x, z, yaw, y, group) { const f = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), pos = new THREE.Vector3(x, y, z); this.stations.push({ id: `low:${group}${this.stations.length}`, kind: 'seat', group, pos, yaw, seatY: y + 0.465, approach: pos.clone().addScaledVector(f, 0.36), occupant: null, zone: 'low' }); }
  crateSeat(u, z, yaw, y, group) { this.seat(-u, z, yaw, y, group); this.stations.at(-1).seatY = y + 0.455; }
  stand(u, z, yaw, group) { const pos = new THREE.Vector3(-u, this.plan.floor(-u, z), z); this.stations.push({ id: `low:${group}`, kind: 'stand', group, pos, yaw, approach: pos.clone(), occupant: null, zone: 'low' }); }
  _places() {
    const E = Math.PI / 2, W = -E, ring = (id, u, z, n, r = 0.8) => { const c = new THREE.Vector3(-u, this.plan.floor(-u, z), z), slots = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + 0.4, p = new THREE.Vector3(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r); return { pos: p, yaw: Math.atan2(c.x - p.x, c.z - p.z), occupant: null }; }); this.gatherings.push({ id, center: c, slots, speaker: null, t: 0, zone: 'low' }); };
    this.stand(60.2, 7.75, 0, 'lockgear'); this.stand(74.3, -7.55, 0, 'eelstall'); this.stand(78.4, -7.55, 0, 'soupstall'); this.stand(82.4, -7.55, 0, 'findstall');
    this.stand(100.2, 6.0, W, 'anvil'); this.stand(99.6, 9.4, W, 'furnace'); this.stand(96.85, -11.4, W, 'clockbench'); this.stand(70.4, -14.15, Math.PI, 'washtub'); this.stand(79.4, 1.05 - 0.7, 0, 'mooring'); this.stand(79.6, 18.9, Math.PI, 'engine');
    ring('fishquay', 79.6, -3.2, 5, 0.95); ring('washlane', 80.6, -12.9, 4); ring('bridgefoot', 60.4, 2.0, 4);
  }

  /* ------------------------------------------------------------ the ground, for District */

  /** Does this side answer for the point? Not while the bridge is up: then the street just ends. */
  has(x) { return x < SHORE && x > -500; }
  floor(x, z) { return this.plan.floor(x, z); }
  inWalkable(x, z, pad = 0) { return this.shut ? x > -46 + pad && Math.abs(z) < 2.8 - pad : this.plan.room(x, z) > pad; }
  resolve(v, radius, ignoreBench) {
    if (this.shut) { v.x = Math.max(-46 + radius, v.x); v.z = Math.max(-2.8 + radius, Math.min(2.8 - radius, v.z)); if (v.x < SHORE) for (const o of this.obstacles) if (o.x > -46) this._out(v, o, radius); return v; }
    for (let i = 0; i < 2; i++) { for (const o of this.obstacles) if (!(ignoreBench && o.bench)) this._out(v, o, radius); this.plan.push(v, radius); }
    return v;
  }
  _out(v, o, radius) { const dx = v.x - o.x, dz = v.z - o.z, R = o.r + radius, d2 = dx * dx + dz * dz; if (d2 < R * R && d2 > 1e-12) { const d = Math.sqrt(d2); v.x = o.x + (dx / d) * R; v.z = o.z + (dz / d) * R; } }
  randomPoint(rng) {
    for (let i = 0; i < 60; i++) { const r = [[56, 64, -8, 9], [71, 92, -8, 1], [86, 92, 0, 20], [64, 98, -15.8, -10.4], [93, 101, 5, 13], [78, 92, 16.4, 20]][Math.floor(rng.next() * 6)], x = -(r[0] + rng.next() * (r[1] - r[0])), z = r[2] + rng.next() * (r[3] - r[2]); if (this.plan.room(x, z) > 0.6 && !(this.world.still?.near({ x, z }) < 1.2) && this.obstacles.every((o) => Math.hypot(x - o.x, z - o.z) > o.r + 0.55)) return new THREE.Vector3(x, this.floor(x, z), z); }
    return new THREE.Vector3(-60, 0, 2);
  }
  /** Waypoints, all joined to what they can see by District._buildNav. */
  waypoints() {
    return [[47, 0], [50.9, 0], [55.2, 0], [57.5, 0], [61, -1], [61, 3.5], [58, 5], [57.1, 8.4], [61, -6.6], [59.5, -8], [59.5, -11], [59.5, -14.4], [60.2, -15.8], [64.2, -14.6], [64.2, -11.4], [68, -12.8], [72, -12.8], [76, -12.4], [80, -13.8], [83, -12.6], [87, -12.8], [91, -12.8], [94.5, -13], [95.5, -10.6], [95.5, -6], [95.5, -2.5], [95.5, 1], [95.5, 4.8], [97.4, 7.4], [99, 9.6], [96.4, 11.6], [93.4, 8.6], [91.6, 6.6], [89, 6.6], [89.2, 1], [91, -2], [89.4, 11], [89.2, 15], [89.2, 18.4], [87.2, 17.6], [84, 18.4], [79.4, 17.7], [76.2, 18], [73, 18], [69.4, 17.6], [64.6, 15.6], [64.4, 17.8], [60.4, 15.4], [57.1, 15.2], [57.1, 11.8], [57.1, 9.4], [60.4, 6.6], [65.6, 6.9], [69, 6.6], [62.4, 6.6], [63.2, -6.5], [67.8, -6.45], [71.9, -6.4], [73.2, -3], [71.2, -2.4], [77, -4.6], [77, -1.4], [81, -4.8], [82.6, -1.4], [85.4, -5], [85.6, -2], [88.2, -5.4], [88.4, -2.6], [87.6, 9], [91.4, 13]].map(([u, z]) => new THREE.Vector3(-u, this.floor(-u, z), z));
  }
  /** The camera: over the ground, whatever its height, and outside the houses. */
  rayLimit(p, dx, dy, dz, best, margin) {
    if (dy < 0.5) for (let t = 0.35; t < best; t += 0.3) if (p.y + dy * t < this.plan.over(p.x + dx * t, p.z + dz * t) + 0.3) { best = Math.max(0, t - 0.3); break; }
    for (const o of this.solids) {
      if (o.lift && this.riding) continue; const rx = p.x - o.x, rz = p.z - o.z; if (rx * rx + rz * rz > 260 + best * best) continue;
      const lx = rx * o.c - rz * o.s, lz = rx * o.s + rz * o.c, ux = dx * o.c - dz * o.s, uz = dx * o.s + dz * o.c; let t0 = 0, t1 = best, hit = true;
      for (let a = 0; a < 3 && hit; a++) {
        const q = a === 0 ? lx : a === 1 ? p.y : lz, u = a === 0 ? ux : a === 1 ? dy : uz, lo = a === 0 ? -o.hw - margin : a === 1 ? o.y0 - 1 : -o.depth - margin, hi = a === 0 ? o.hw + margin : a === 1 ? o.h + margin : margin;
        if (Math.abs(u) < 1e-7) { if (q < lo || q > hi) hit = false; continue; }
        let m = (lo - q) / u, n = (hi - q) / u; if (m > n) { const w = m; m = n; n = w; } if (m > t0) t0 = m; if (n < t1) t1 = n; if (t0 > t1) hit = false;
      }
      if (hit && t0 < best) best = t0;
    }
    return best;
  }

  /* ------------------------------------------------------------ the bridge */

  get shut() { return this.down < 0.999; }
  setBridge(v) { this.down = v; this._leaf(v); }
  _leaf(v) {
    const e = v * v * (3 - 2 * v), a = (1 - e) * 1.36, P = this.parts;
    for (const m of P.bridge) m.out.multiplyMatrices(m.base, R4.makeRotationX(a + e * 0.072)); // a little uphill, to meet in the middle
    for (const m of P.arms) m.out.multiplyMatrices(m.base, R4.makeRotationX(0.02 + (1 - e) * 0.5));
    P.bar.out.multiplyMatrices(P.bar.base, R4.makeRotationX(e * 1.45));
  }

  /* ------------------------------------------------------------ what is worth drawing */

  /** Seen from here, is somebody there out of sight behind the canal's houses? */
  hides(cx, x) { return x > -900 && ((cx < -58 && x > -43 && x < 400) || (cx > -40 && cx < 400 && x < -61)); }
  _show(camera, all) {
    if (this._seen === undefined) { this._seen = false; this.far.visible = true; this.group.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); return; } // the first frame, behind the loading screen, sends all of it to the graphics card, so crossing the bridge doesn't
    if (!this._seen) { this._seen = true; this.group.traverse((o) => { if (o.isMesh) o.frustumCulled = true; }); this._inner = undefined; }
    const x = camera.position.x, W = this.world, deep = !all && x < -64 && x > -500, inner = all || x < -26 && x > -500;
    if (inner !== this._inner) { this._inner = inner; this.far.visible = inner; }
    const cast = x < -8 && x > -500; if (cast !== this._cast) { this._cast = cast; for (const o of this.group.children) if (o.name === 'shadow') o.visible = cast; }
    if (deep !== this._deep) { // the plaza is behind the street's houses from here: only its roofs would show, and they are kept
      this._deep = deep; (this._plaza ||= W.group.children.filter((o) => o !== this.group && !/^(solid|fade):(far|s2|q1|q2)$/.test(o.name) && o.name !== 'ground' && !o.isLight && o.name !== 'shadow')).forEach((o) => { o.visible = !deep; });
      if (!deep) W.winder.group.visible = this.G ? this.G.quest.stage >= 3 : false;
    }
  }

  /* ------------------------------------------------------------ every frame */

  /** Before the sky and the camera. o: as District.update. */
  update(dt, { reserve, night, hour, day, rain }) {
    this.time += dt; const g = this.U.uGlow.value, t = this.time, P = this.parts, on = this.engine;
    // the tide: twice a day, and lower every week
    this.tide = Math.sin(((hour - 3) / 12.4) * Math.PI * 2); const want = LOW - 0.85 + this.tide * 0.34 - 0.5 * smooth(20, 100, day); this.low += (want - this.low) * Math.min(1, dt * 0.5) || 0; if (Math.abs(want - this.low) > 0.4) this.low = want;
    const y = this.levels = { canal: CANAL + 0.02, basin: this.low, lock: this.low + (CANAL + 0.02 - this.low) * this.level };
    for (const k of ['canal', 'lock', 'basin']) { const w = this.water[k]; if (Math.abs(w.position.y - y[k]) > 0.002) w.position.y = y[k]; }
    flow.uFlow.value = 0.05 + (on ? 0.25 : 0);
    // windows late, lamps by the wind there is, or by the engine's
    const wind = on === 'low' ? 1 : 0.2 + 0.8 * reserve, eve = (hour > 17 && hour < 23.4) || (hour > 4.6 && hour < 7.2) ? 1 : 0.12;
    for (let i = 1; i < 12; i++) { const lit = eve * (((i * 0.61) % 1) < 0.35 + 0.65 * (on === 'low' ? 1 : 1 - smooth(40, 105, day) * 0.8) ? 1 : 0) * Math.max(night, rain * 0.4) * (0.35 + 0.45 * wind); g[i] += (lit - g[i]) * Math.min(1, dt * 2); }
    const lampOn = Math.max(night > 0.12 ? Math.min(1, (night - 0.12) * 3) : 0, rain * 0.7);
    for (const l of this.lamps) { const m = reserve - l.death; l.lit = on === 'low' ? 1 : m < 0 ? 0 : m < 0.02 ? (Math.sin(t * 9 + l.phase * 7) > 0.2 ? 1 : 0.2) : 1; l.light.lit = l.fire ? this.fire * (0.92 + 0.08 * Math.sin(t * 7.3)) : l.lit * (l.wall ? 0.8 : 0.9); }
    for (let s = 12; s < 28; s++) { let n = 0, c = 0; for (const l of this.lamps) if (l.slot === s) { n += l.lit; c++; } g[s] = c ? (n / c) * lampOn * (0.45 + 0.4 * wind) * (0.94 + 0.06 * Math.sin(t * 5 + s)) : 0; }
    this.poolMat.opacity = lampOn * 0.3 * (0.35 + 0.65 * wind); this.pools.visible = this.poolMat.opacity > 0.002; let dirty = false; this.lamps.forEach((l, i) => { if (l.lit === l._pool) return; l._pool = l.lit; dirty = true; for (let v = 0; v < 4; v++) this.poolColors.setXYZ(i * 4 + v, l.lit, l.lit, l.lit); }); if (dirty) this.poolColors.needsUpdate = true;
    if (this.signal !== undefined) g[11] = this.signal;
    const burn = (this.fire = this.heat ?? (hour > 6 && hour < 20 ? 1 : 0.35)); g[FIRE] = burn * (0.75 + 0.14 * Math.sin(t * 7.3) + 0.1 * Math.sin(t * 17.1)); flow.uFire.value = g[FIRE] * (0.15 + 0.5 * night); g[ALWAYS] = 0.12 + night * 0.9;
    const nm = this.G?.campaign?.S.names; this.wound = nm === 'said' ? 2 : nm === 'sent' ? 1 : 0; const told = this.wound ? Math.floor(hour * 30) / 30 + this.wound * 100 : -1; if (told !== this._told && this.far.visible) { this._told = told; this._tell(this.wound ? hour : null); }
    P.boats.coal.u = day > 68 ? 400 : 84.4; // there comes a morning when it isn't there
    // boats ride what they float on
    for (const [n, b] of Object.entries(P.boats)) { const lv = b.level ?? (n === 'cargo' ? y.canal : y.basin), w = t * 0.7 + b.id; T4.makeRotationFromEuler(E3.set(0.012 * Math.sin(w * 1.3), b.yaw, 0.02 * Math.sin(w))).setPosition(-b.u, lv + 0.32 + 0.02 * Math.sin(w * 1.7), b.z); b.out.copy(T4); }
    for (const m of P.gates.upper) this._gate(m, this.gates?.upper || 0); for (const m of P.gates.lower) this._gate(m, this.gates?.lower || 0);
    for (const s of Object.values(P.stands)) { s.G1.out.multiplyMatrices(s.G1.base, R4.makeRotationZ(s.G1.angle)); }
    if (on) this.running = true; this.spin = (this.spin || 0) + dt * (this.running ? 0.42 * (0.6 + 0.4 * Math.abs(Math.cos(((hour - 3) / 12.4) * Math.PI * 2))) : this.shove || 0); P.wheelM.out.multiplyMatrices(P.wheelM.base, R4.makeRotationZ(this.spin + (this.running ? 0 : 0.012 * Math.sin(t * 0.8))));
    P.valve.out.multiplyMatrices(P.valve.base, R4.makeRotationY(this.turned || 0)); P.cage.out.copy(P.cage.base); P.cage.out.elements[13] = this.cage ?? LOW + 0.06;
    this.movers.update(dt, { strength: 1, town: 1, hour, time: t });
  }
  _gate(m, open) { m.out.multiplyMatrices(m.base, R4.makeRotationY(m.s * (0.35 + open * 1.18))); }
  /** After the camera has been placed. */
  dress(camera, all = false) { this._show(camera, all); this.world.dressed?.(camera.position.x, all); } // all: both sides of the canal at once, for the map
  ground(x, z) { return { y: this.plan.floor(x, z), n: UP }; }
}
const V3 = new THREE.Vector3(), E3 = new THREE.Euler(0, 0, 0, 'YXZ');
