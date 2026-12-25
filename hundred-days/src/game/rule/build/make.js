/**
 * Putting a city up and taking it down. A builder gives a list of parts, each a thing or a few that belong together:
 *
 *   { id, x, z, reach, west, draw(k, T), solid, low, high, climbs, ropes, blocks }
 *     draw     written with the city's kit, in world metres; T.prop(caps, fn) for what must give way to the camera
 *     solid    [[x, z, r], ...]            what people walk round            block: only her, never strangers
 *     low      [[x, z, yaw, hw, hd, y]]    things she can vault or stand on, up to a counter's height
 *     high     the same                    decks one can stand on and walk beneath, one over another if need be
 *     climbs   { id, kind, pts, yaw }, ropes { id, a, b }   as in move/routes.js
 *
 * Everything on one side of the canal is one mesh and the shadow it casts. A part comes or goes overnight, or while she
 * can't see it; then that side is made again, and the paths are laid round whatever stands there now (District.relay).
 */
import * as THREE from 'three';
import { Kit, SHADOW_LAYER } from '../../city/kit.js';
import { drawClimb, drawRope, settle } from '../../move/routes.js';
import { makeRng } from '../../../core/rng.js';
import { seen } from '../../strands/stage.js';

const shadowMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), v = new THREE.Vector3(), TAKEN = { taken: true };

export class Works {
  constructor(rule) {
    this.rule = rule; this.G = rule.G; this.W = this.G.world; this.up = new Map(); this.want = new Map(); this.t = 0;
    this.group = new THREE.Group(); this.group.name = 'rule'; this.G.scene.add(this.group); this.sides = [this._side(this.W, false), this._side(this.W.quarter, true)];
    this.W.dressed = (x, all) => { for (const s of this.sides) { const on = all || (s.west ? x < -24 && x > -500 : x > -60 && x < 500); for (const m of s.meshes) m.visible = on; } };
  }
  _side(world, west) { return { world, west, meshes: [], ids: [], obs: [], undo: [], decks: [], climbs: [], ropes: [], dirty: false }; }

  /* ------------------------------------------------------------ what is to stand */

  /** now: overnight, or nobody is looking. */
  set(parts, now) { this.want = new Map(parts.map((p) => [p.id, p])); if (now) this._turn(() => true); }
  get settled() { return this.up.size === this.want.size && [...this.want].every(([id, p]) => this.up.get(id) === p); }
  update(dt) { if ((this.t -= dt) > 0) return; this.t = 0.7; this._shutThem(); if (this.settled) return; this._turn((p) => !this._watched(p)); }
  /** Nobody goes to a place that has something standing on it (whoever was there when it went up is let go first). */
  _shutThem() { for (const q of this.shut || []) if (!q.occupant) q.occupant = TAKEN; }
  /** Could she see it, or is she at it? */
  _watched(p) { const P = this.G.player.pos, r = p.reach || 2; if (Math.hypot(P.x - p.x, P.z - p.z) < r + 5 && P.x < 500) return true; return [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => seen(this.G, v2.set(p.x + a * 0.9, p.y || 0, p.z + b * 0.9))); }
  _turn(may) {
    let n = 0; const mark = (p) => { this.sides[p.west ? 1 : 0].dirty = true; n++; };
    for (const [id, p] of this.up) if (this.want.get(id) !== p && may(p)) { this.up.delete(id); mark(p); }
    for (const [id, p] of this.want) if (!this.up.has(id) && may(p) && ![...this.up.values()].some((q) => this.want.get(q.id) !== q && Math.hypot(q.x - p.x, q.z - p.z) < (q.reach || 2) + (p.reach || 2))) { this.up.set(id, p); mark(p); }
    if (n) this.bake(); return n;
  }

  /* ------------------------------------------------------------ making it */

  bake() { for (const s of this.sides) if (s.dirty) { s.dirty = false; this._clear(s); this._build(s); } this.rule._up(); }
  _clear(s) {
    const { world: X } = s, F = X.fadeMeshes; for (const m of s.meshes) { this.group.remove(m); const i = F.indexOf(m); if (i >= 0) F.splice(i, 1); if (m.name !== 'shadow') m.geometry.dispose(); else m.geometry.dispose(); } s.meshes = [];
    for (const id of s.ids) { const p = X.props[id]; p.caps = []; p.fade = 1; p.aim = undefined; p.free = true; this._fades(s)[id] = 1; } s.ids = [];
    for (const o of s.obs) { const i = X.obstacles.indexOf(o); if (i >= 0) X.obstacles.splice(i, 1); } s.obs = [];
    for (const [a, i, y] of s.undo.reverse()) a[i] = y; s.undo = []; s.decks = []; const R = this.W.routes; R.decks = this.sides.flatMap((q) => q.decks); for (const c of s.climbs) R.climbs.splice(R.climbs.indexOf(c), 1); for (const r of s.ropes) R.ropes.splice(R.ropes.indexOf(r), 1); s.climbs = []; s.ropes = [];
    for (const q of this.G.life?.places || []) if (q.occupant === TAKEN) q.occupant = null;
    if (!s.west) for (const [g, x, z] of this.moved || []) this._shift(g, x, z); this.moved = s.west ? this.moved : [];
  }
  _fades(s) { return s.west ? s.world.U.uFade.value : s.world.fades; }
  _build(s) {
    const parts = [...this.up.values()].filter((p) => !!p.west === s.west), X = s.world, R = this.W.routes; if (!parts.length) { if (!s.west) this.W.relay([]); else this.W.relay(null); return; }
    const k = new Kit(); k.chunk = k.solo = 'x'; k.rng = makeRng(77);
    const T = { G: this.G, W: this.W, rule: this.rule, prop: (caps, fn) => k.with({ prop: this._prop(s, caps) }, fn), leaves: null };
    for (const p of parts) {
      p.draw?.(k, T);
      for (const [x, z, r, o] of p.solid || []) { const q = { x, z, r, rule: true, ...o }; s.obs.push(q); X.obstacles.push(q); }
      for (const b of p.low || []) this._cells(s, X.field, b); for (const [x, z, yaw, hw, hd, y] of p.high || []) s.decks.push({ x, z, y, hw, hd, c: Math.cos(yaw), s: Math.sin(yaw), slope: 0, of: { deck: true } });
      for (const c of p.climbs || []) { const q = { ...c, pts: c.pts.map((a) => a.clone()) }; k.at(0, 0, 0, 0, () => drawClimb(k, q)); s.climbs.push(q); R.climbs.push(q); }
      for (const r of p.ropes || []) { const q = { sag: 0.02 * r.a.distanceTo(r.b), len: r.a.distanceTo(r.b), ...r }; T.prop([0, 1, 2, 3].map((i) => [...v.lerpVectors(q.a, q.b, i / 4).toArray(), ...v.lerpVectors(q.a, q.b, (i + 1) / 4).toArray(), 0.1]), () => drawRope(k, q)); s.ropes.push(q); R.ropes.push(q); }
    }
    R.decks = this.sides.flatMap((q) => q.decks); { const l = X.field.loose; X.field.loose = R.decks; settle({ climbs: s.climbs, ropes: s.ropes }, X.field); X.field.loose = l; }
    const b = k.bins.get('x'); if (b) {
      const g = k.geometry(b, 'idx'), f = b.nf ? k.geometry(b, 'idf', g) : null; if (f) { const a = g.index.array, c = f.index.array, ix = new Uint32Array(a.length + c.length); ix.set(a); ix.set(c, a.length); g.setIndex(new THREE.BufferAttribute(ix, 1)); g.boundingSphere = null; g.computeBoundingSphere(); g.boundingSphere.radius += 0.5; }
      const put = (geo, m, name) => { const o = new THREE.Mesh(geo, m); o.name = name; o.matrixAutoUpdate = false; this.group.add(o); s.meshes.push(o); return o; }, m = put(g, (s.west ? X.fader?._fading : X._fading) ? X.mat.plainFade : X.mat.plain, 'rule'); m.receiveShadow = true; X.fadeMeshes.push(m);
      if (b.ns) { const h = put(k.geometry(b, 'sh', g), shadowMat, 'shadow'); h.castShadow = true; h.customDepthMaterial = X.mat.depth; h.layers.set(SHADOW_LAYER); }
      this.tris = b.ni / 3 + b.nf / 3; this.shade = b.ns / 3;
    }
    if (!s.west) this.W.relay(s.obs); else this.W.relay(null);
    // what people do in passing isn't done where something stands now
    const inside = (p) => s.obs.some((o) => Math.hypot(o.x - p.x, o.z - p.z) < o.r + 0.22); if (!s.west) this.shut = (this.G.life?.places || []).filter((q) => inside(q.pos)); this._shutThem();
    if (!s.west) for (const g of this.W.gatherings) if (!g.zone && g.slots.some((q) => inside(q.pos))) this._aside(g);
    for (const c of this.G.citizens) if (c.awake && c.claim?.kind !== 'seat' && c.pos.x < 400) { if (inside(c.pos)) this.W.resolve(c.pos, 0.3); if (c.state === 'walk' && c.path?.length && !c.path.some((q) => q.portal || q.door)) c.path = this.W.path(c.pos.clone(), c.path.at(-1).clone()); }
    const P = this.G.player; if (!P.move?.owns && P.state === 'free' && P.pos.x < 400) this.W.resolve(P.body.pos, P.radius);
  }
  /** A place where people stand talking is now somewhere else, a few steps off. */
  _aside(g) {
    const W = this.W, c = g.center, free = (x, z) => g.slots.every((q) => { const a = q.pos.x - c.x + x, b = q.pos.z - c.z + z; return W.inWalkable(a, b, 0.4) && W.obstacles.every((o) => Math.hypot(o.x - a, o.z - b) > o.r + 0.32); });
    for (let d = 0.5; d < 7; d += 0.5) for (let i = 0; i < 16; i++) { const x = c.x + Math.cos(i * 0.3927) * d, z = c.z + Math.sin(i * 0.3927) * d; if (Math.hypot(x, z) > 7.5 && free(x, z)) { (this.moved ||= []).push([g, c.x, c.z]); this._shift(g, x, z); return; } }
  }
  _shift(g, x, z) { const a = x - g.center.x, b = z - g.center.z; for (const q of g.slots) { q.pos.x += a; q.pos.z += b; } g.center.x = x; g.center.z = z; }
  /** A number for something that gives way to the camera, kept for the next city when this one has gone. */
  _prop(s, caps) {
    const X = s.world, list = caps.map(([ax, ay, az, bx, by, bz, r]) => ({ ax, ay, az, ex: bx - ax, ey: by - ay, ez: bz - az, r })), a = caps[0]; let id = X.props.findIndex((p) => p.free); if (id < 0) { if (X.props.length >= 191) return 1; /* (point by point, then: city/lens.js) */ id = X.props.length; X.props.push(null); }
    let reach = 0; for (const c of caps) reach = Math.max(reach, Math.hypot(c[0] - a[0], c[2] - a[2]) + c[6], Math.hypot(c[3] - a[0], c[5] - a[2]) + c[6]);
    X.props[id] = { caps: list, x: a[0], z: a[2], reach, fade: 1, thin: list.every((c) => c.r < 0.35), over: caps.over }; this._fades(s)[id] = 1; s.ids.push(id); return id;
  }
  _cells(s, F, [x, z, yaw, hw, hd, y]) { const g = F.low, c = Math.cos(yaw), q = Math.sin(yaw); F._box({ x: x + q * hd, z: z + c * hd, c, s: q, hw, depth: hd * 2 }, (i) => { if (F.in[i]) return; if (g[i] >= y) return; s.undo.push([g, i, g[i]]); g[i] = y; }); }
}
const v2 = new THREE.Vector3();
