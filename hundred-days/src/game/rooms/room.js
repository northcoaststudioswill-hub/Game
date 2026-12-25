/** One room: its space, its meshes, its door, its seats. The three of them fill this in. */
import * as THREE from 'three';
import { Kit } from '../city/kit.js';
import { doorLeaf } from '../city/buildings.js';
import { makeRng } from '../../core/rng.js';
import { Space } from './space.js';
import { Parts, LAMP } from './parts.js';

const PI = Math.PI;

export class Room {
  /** def: Space's, plus building (its real house), door: { x, side: 's' | 'n', look } */
  constructor(G, def) {
    this.G = G; this.id = def.id; this.name = def.name; this.def = def; this.building = def.house ? { door: def.house } : G.world.buildings.find((b) => b.name === def.building);
    const S = this.space = new Space(G.world, def), k = this.k = new Kit(); S.rng = k.rng = makeRng(def.seed || 9); S.room = this;
    k.chunk = 'mid'; k.glow = LAMP;
    this.group = new THREE.Group(); this.group.name = 'room:' + def.id; this.group.matrixAutoUpdate = false; this.group.visible = false;
    this.parts = new Parts(S); this.hung = new Parts(S); this.hungOn = 'n'; /* the ones fixed to a wall go with it */ this.tables = []; this.stations = [];
    const d = def.door, out = d.side === 's' ? 1 : -1;
    S.inner = S.p(d.x, out * (def.Z - 0.75)); S.porch = S.p(d.x, out * (def.Z + 1.0)); S.sill = S.p(d.x, out * (def.Z - 0.25)); S.inYaw = out > 0 ? PI : 0;
    S.door = { open: 0, want: 0, hold: 0 };
    S.outside = this.building.door.outside; S.house = this.building.door;
  }
  /** Build in room coordinates. */
  draw(fn) { this.k.at(this.space.o.x, 0, this.space.o.z, 0, () => fn(this.k)); }
  /** Something in the middle of the floor that fades when it comes between the camera and whoever is looked at. */
  thing(x, z, yaw, caps, fn) {
    const W = this.G.world, o = this.space.o, c = Math.cos(yaw), s = Math.sin(yaw), at = (px, pz) => [o.x + x + c * px + s * pz, o.z + z - s * px + c * pz];
    const id = W._prop(caps.map(([ax, ay, az, bx, by, bz, r]) => { const a = at(ax, az), b = at(bx, bz); return [a[0], ay, a[1], b[0], by, b[1], r]; }));
    this.k.with({ prop: id }, () => this.k.at(x, 0, z, yaw, fn));
  }
  seat(id, group, x, z, yaw, { y = 0.46, kind = 'seat', front = 0.36, table = null } = {}) {
    const p = this.space.p(x, z), s = this.G.world.addStation({ id, kind, group, x: p.x, z: p.z, yaw, seatY: y });
    if (kind !== 'stand') s.approach.set(p.x + Math.sin(yaw) * front, 0, p.z + Math.cos(yaw) * front);
    s.room = this.id; if (table) { s.gather = table; table.slots.push(s); } this.stations.push(s); return s;
  }
  /** People round a table talk to each other. */
  table(x, z) { const t = { id: `${this.id}-table${this.tables.length}`, center: this.space.p(x, z), slots: [], speaker: null, t: 0, indoors: true }; this.tables.push(t); return t; }
  circle(x, z, n, r, turn = 0.4) { const c = this.space.p(x, z), g = { id: this.id + '-circle', center: c, slots: [], speaker: null, t: 0, indoors: true }; for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + turn, p = new THREE.Vector3(c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r); g.slots.push({ pos: p, yaw: Math.atan2(c.x - p.x, c.z - p.z), occupant: null }); } return g; }

  finish() {
    const M = this.G.world.mat, g = this.group, d = this.def.door, o = this.space.o, out = d.side === 's' ? 1 : -1;
    this.k.flush(g, M);
    this.walls = [...new Set(this.space.planes.map((w) => w.key))].map((key) => ({ key, planes: this.space.planes.filter((w) => w.key === key), list: g.children.filter((m) => m.name === 'solid:' + key || m.name === 'fade:' + key) }));
    const dk = new Kit(); dk.rng = this.space.rng; dk.chunk = 'door'; dk.cast = false; dk.glow = LAMP; doorLeaf(dk, d.look); const t = new THREE.Group(); dk.flush(t, M); this.leaf = t.children[0]; this.leaf.matrixAutoUpdate = true; this.leaf.position.set(o.x + d.x - 0.53, 0, o.z + out * (this.def.Z - 0.04)); if (out > 0) this.leaf.scale.z = -1; /* the good side faces in */ g.add(this.leaf); this._swing = -out;
    this.walls.find((w) => w.key === d.side).list.push(this.leaf);
    this.parts.flush(g, M); if (this.hung.at.size) { this.hung.flush(g, M); this.walls.find((w) => w.key === this.hungOn).list.push(this.hung.mesh); }
    this.k = null;
  }
  show(ids) { this.parts.show(ids); if (this.hung.mesh) this.hung.show(ids); }
  /** A mesh that belongs to a wall and goes with it. */
  onWall(key, mesh) { this.group.add(mesh); this.walls.find((w) => w.key === key).list.push(mesh); return mesh; }

  update(dt) {
    const d = this.space.door; if (d.hold > 0) { d.hold -= dt; if (d.hold <= 0) d.want = 0; }
    d.open += Math.sign(d.want - d.open) * Math.min(Math.abs(d.want - d.open), dt * 2.2); this.leaf.rotation.y = this._swing * d.open * 1.25;
  }
  /** Which walls the camera is behind this frame. */
  cull(cam, fwd) { for (const w of this.walls) { w.hidden = w.planes.some((q) => this.space.hides(q, cam, fwd)); for (const m of w.list) m.visible = !w.hidden && !m.userData.off; } }
}
