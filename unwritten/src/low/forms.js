// The rock between the places: what the land itself does in the Low Country (low/index.js makes one). notes/low-forms.md
//
//   static patches()   finer ground it wants (forms/ground.js: the dry bed, the brow)
//   ready(x, z)        everything near built now (after a jump of place)
//   update(dt, ctx)    streams it in and out round him, a few ms a frame       hide()   he has left the region
//
//   forms/plan.js   where everything stands, by hand            forms/rock.js   faces, masses, boulders, their walls
//   forms/marks.js  the big rock; low rock                      forms/wash.js   the dry bed's walls, the falls, the pan
//   forms/rim.js    the cliff round the edge of the country     forms/finds.js  the ten small things off the roads
//
// Everything is a unit: { id, x, z, r, make(B): a generator, find? }. A unit is built once, as he comes within BUILD of
// it, stepped a few milliseconds a frame; after that it is only shown and hidden. Its big shapes stand in the far mesh
// too (one mesh, made on the first wake), left out of it while the unit itself is shown.
//
// For the other parts: low.forms.over(x, z) is how far (x, z) lies outside any rock here (below 0: in it), for whoever
// scatters plants or sets small lives walking; low.forms.finds.found is the ids he has found, .list their names and lines.

import * as THREE from 'three';
import { mergeSed } from '../world/strata.js';
import { MARKS, LONE, OUTCROPS, FENCE, CAIRNS, WASH } from './forms/plan.js';
import { patches, washLine } from './forms/ground.js';
import * as M from './forms/marks.js';
import { walls, falls, pan } from './forms/wash.js';
import { rim, lengths } from './forms/rim.js';
import { Finds } from './forms/finds.js';
import { landField } from './height.js';
import { lowMats } from './ground/mat.js';
import * as Tr from './ground/traces.js';
import { WALLS, HOLES, GUTTER, HEAPS } from './ground/plan.js';

const BUILD = 100, SHOW = 92, HIDE = 106, MUST = 26, MS = 3;

/** What a builder is given to put things in. */
class Bins {
  constructor(world, group, y, far) {
    this.strata = world.strata; this.mats = { ...world.mats, terrain: lowMats(world).ground, stone: lowMats(world).stone }; this.group = group; this.y = y; this.far = far; this.lod = far ? 4.6 : 1; this.C = far ? null : world.collision;
    this.stone = []; this.arch = []; this.floor = []; this.wood = []; this.road = [];
  }
}

export class Forms {
  static patches() { return patches(); }
  constructor(low) {
    this.low = low; this.world = low.world; this.group = new THREE.Group(); this.group.name = 'low-forms'; low.group.add(this.group);
    this.finds = new Finds(this); this.units = null; this.far = null; this._dirty = false; this._farGen = null; this._I = null; this.game = null; this._cur = null;
  }
  register(I, game) { this._I = I; this.game = game; this.finds.register(I, game); }

  // ---------------------------------------------------------------- what there is
  _plan() {
    const U = this.units = [], add = (id, at, make, o = {}) => U.push({ id, x: at.x, z: at.z, r: at.r, make, state: 0, on: false, group: null, gen: null, ...o }), F = this.finds;
    for (const k of ['arch', 'fins', 'slots', 'hoods', 'brow', 'needle', 'pipes', 'table', 'prow']) add(k, MARKS[k], M[k], { far: true, skin: k === 'brow' ? 'terrain' : 'stone', find: F.of(k) });
    const L = washLine(), cut = (id, i0, i1, extra, find) => { let x = 0, z = 0; for (let i = i0; i < i1; i++) { x += L[i].x; z += L[i].z; } x /= i1 - i0; z /= i1 - i0; let r = 0; for (let i = i0; i < i1; i++) r = Math.max(r, Math.hypot(L[i].x - x, L[i].z - z) + 9); add(id, { x, z, r }, function* (B) { if (extra) yield* extra(B); yield* walls(B, i0, i1); }, { skin: 'terrain', find }); };
    // the bed, a run between two roads at a time (the first run is long: in two)
    const dry = []; for (let i = 0, a = -1; i < L.length; i++) { if (L[i].dep < 0.05) { if (a < 0) a = i; } else if (a >= 0) { dry.push((a + i) >> 1); a = -1; } }
    const half = Math.round(dry[0] * 0.5); cut('falls', 0, half + 1, falls, F.of('falls')); cut('wash-a', half - 1, dry[0] + 2); cut('wash-b', dry[0], dry[1] + 2, null, F.of('load')); cut('wash-c', dry[1], dry[2] + 2);
    add('pan', { ...WASH.pan, r: WASH.pan.r + 2 }, pan);
    for (const k of ['post', 'split', 'flue']) add(k, LONE[k], function* () {}, { find: F.of(k) });
    const mid = (P) => { let x = 0, z = 0; for (const p of P) { x += p[0]; z += p[1]; } x /= P.length; z /= P.length; return { x, z, r: Math.max(...P.map((p) => Math.hypot(p[0] - x, p[1] - z))) + 1 }; };
    add('fence', mid(FENCE), (B) => F.fence(B)); add('cairns', mid(CAIRNS), (B) => F.cairns(B));
    // the low rock, by squares of the country, so near ones are drawn together
    const cells = new Map(); OUTCROPS.forEach((o, i) => { const k = Math.floor(o[0] / 110) + ',' + Math.floor(o[1] / 110); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(i); });
    for (const [k, L] of cells) add('low-' + k, mid(L.map((i) => OUTCROPS[i])), function* (B) { for (const i of L) yield* M.outcrop(B, i); });
    // what the land was used for (ground/traces.js)
    WALLS.forEach((w, i) => add('wall-' + i, mid(w.pts), (B) => Tr.wall(B, i))); HOLES.forEach((h, i) => add('holes-' + i, mid([h.a, h.b]), (B) => Tr.holes(B, i)));
    add('gutter', mid(GUTTER), Tr.gutter); HEAPS.forEach((h, i) => add('heap-' + i, { x: h[0], z: h[1], r: h[2] }, (B) => Tr.heap(B, i)));
    lengths().forEach((S, i) => add('rim-' + i, S, (B) => rim(B, S), { far: true, skin: 'terrain', cast: false }));
  }
  /** Metres (x, z) lies outside the rock here; below 0, in it. */
  over(x, z) {
    let d = 1e9; for (const k in MARKS) if (k !== 'falls' && k !== 'arch' && k !== 'brow') d = Math.min(d, Math.hypot(x - MARKS[k].x, z - MARKS[k].z) - MARKS[k].r);
    for (const o of OUTCROPS) d = Math.min(d, Math.hypot(x - o[0], z - o[1]) - o[2]); for (const k in LONE) d = Math.min(d, Math.hypot(x - LONE[k].x, z - LONE[k].z) - LONE[k].r); return d;
  }

  // ---------------------------------------------------------------- building
  *_make(U) {
    const g = U.group = new THREE.Group(); g.name = 'low-form-' + U.id; g.visible = false; this.group.add(g);
    const B = new Bins(this.world, g, (x, z) => this.low.land.groundAt(x, z), false), m = this._mats || (this._mats = { ...this.world.mats, terrain: lowMats(this.world).ground, stone: lowMats(this.world).stone });
    yield* U.make(B);
    if (U.find) for (const f of U.find) yield* f.build(B);
    for (const [k, mat, cast] of [['stone', m[U.skin || 'stone'], U.cast !== false], ['arch', m.arch, true], ['floor', m.floor, false], ['wood', m.wood, true], ['road', lowMats(this.world).road, true]]) {
      if (!B[k].length) continue; const geo = mergeSed(B[k]); if (k === 'stone' && U.skin === 'terrain') this._kinds(geo); const q = new THREE.Mesh(geo, k === 'floor' && U.id === 'pan' ? m.terrain : mat); q.name = `low-form-${U.id}-${k}`; q.castShadow = cast; q.receiveShadow = true; g.add(q); yield;
    }
  }
  /** The tops of what is drawn as ground carry what lies on the ground, as the land's own mesh does. */
  _kinds(g) {
    const P = g.attributes.position, N = g.attributes.normal, a = new Uint8Array(P.count * 4), o = { pan: 0, lag: 0 }; for (let i = 0; i < P.count; i++) if (N.getY(i) > 0.7) { this.low.land.kindAt(P.getX(i), P.getZ(i), o); a[i * 4] = 255 * Math.min(1, o.pan); a[i * 4 + 1] = 255 * Math.min(1, o.lag); }
    g.setAttribute('aGrd', new THREE.BufferAttribute(a, 4, true));
  }
  _finish(U) { if (U.state === 2) return; if (!U.gen) U.gen = this._make(U); while (!U.gen.next().done); this._built(U); }
  _built(U) { U.state = 2; U.gen = null; if (this._cur === U) this._cur = null; if (U.find) for (const f of U.find) this.finds.stand(f, U); const g = this.low.game; if (g && g.warm) g.warm.add(this.group, null, true); }

  /** The far mesh: every big shape, coarse, in one draw; each unit's own triangles left out while it is shown itself. */
  *_makeFar() {
    const parts = [], y = (x, z) => landField(x, z);
    for (const U of this.units) { if (!U.far) continue; const B = new Bins(this.world, null, y, true); yield* U.make(B); if (!B.stone.length) continue; const g = mergeSed(B.stone); parts.push([U, g]); yield; }
    let n = 0; for (const [U, g] of parts) { U.f0 = n; U.f1 = n += g.index.count; }
    const g = mergeSed(parts.map((p) => p[1])); this._farAll = g.index.array.slice(); g.index.setUsage(THREE.DynamicDrawUsage);
    const m = this.far = new THREE.Mesh(g, lowMats(this.world).ground); m.name = 'low-forms-far'; m.receiveShadow = true; this.group.add(m); this._dirty = true; this._farIndex();
  }
  _farIndex() {
    if (!this.far || !this._dirty) return; this._dirty = false;
    const g = this.far.geometry, a = g.index.array, S = this._farAll; let q = 0;
    for (const U of this.units) if (U.f1 && !U.on) { a.set(S.subarray(U.f0, U.f1), q); q += U.f1 - U.f0; }
    g.setDrawRange(0, q); g.index.needsUpdate = true;
  }

  // ---------------------------------------------------------------- round him
  _show(U, on) { if (U.on === on) return; U.on = on; U.group.visible = on; if (U.far) this._dirty = true; if (!on && U.find) for (const f of U.find) this.finds.away(f); }
  _see(x, z, all) {
    let best = null, bd = 1e9;
    for (const U of this.units) {
      const d = U.d = Math.hypot(x - U.x, z - U.z) - U.r;
      if (U.state < 2) { if (d < MUST || (all && d < BUILD)) this._finish(U); else if (d < BUILD && d < bd) { bd = d; best = U; } }
      if (U.state === 2) this._show(U, d < SHOW || (U.on && d < HIDE));
    }
    this._farIndex(); return best;
  }
  ready(x, z) { if (!this.units) this._plan(); if (!this.far) { for (const s of this._farGen || this._makeFar()) void s; this._farGen = null; } this.group.visible = true; this.low.land.ensure(); this._see(x, z, true); }
  hide() { this.group.visible = false; if (this.units) for (const U of this.units) if (U.on && U.find) for (const f of U.find) this.finds.away(f); }
  update(dt, ctx) {
    const p = ctx.pos; this.group.visible = true; if (!this.units) this._plan();
    const t0 = performance.now();
    if (!this.far) { const g = this._farGen || (this._farGen = this._makeFar()); while (performance.now() - t0 < MS) if (g.next().done) { this._farGen = null; break; } }
    else if (this.low.land.T.full) {
      const U = this._see(p.x, p.z, false);
      if (U) { if (!U.gen) U.gen = this._make(U); U.state = 1; let done = false; do { done = U.gen.next().done; } while (!done && performance.now() - t0 < MS); if (done) this._built(U); }
    }
    this.finds.update(dt, ctx);
  }
}
