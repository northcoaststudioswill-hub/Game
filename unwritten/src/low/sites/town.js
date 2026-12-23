// The Drowned Town (low/plan.js SITES.town, LAKE): a town of the Makers', stepped down a bowl in four terraces to a
// court at the bottom, under a lake. He goes round the rim by the gutter, sets its boards so that the spring's water
// runs all the way to the works, and there the weight of it lifts the gate and the lake goes down the hill. Then he
// can go down through the streets to the court, where the frame that kept the gates is still keeping them.
//
//   town/shape.js   where everything stands (pure: the land patch reads it)      town/mason.js   what it is laid from
//   town/ground.js  the bowl's ground, drawn                                      town/mats.js    stone that knows the lake
//   town/build.js   the fabric: walls, stairs, houses, tower, works, gutter       town/things.js  what was left in it
//   town/lake.js    the water: how it looks, how far in he may go, letting it down
//   town/works.js   the gutter's boards, the trough, the peg                      town/voices.js  what it sounds like
//   town/spring.js  where he rests                                                town/far.js     all of it from far off
//   town/silt.js    what the water put down     town/weed.js   what grew in it, cords, new reeds     town/net.js   what still works in it
//   town/keeper.js  the fight (keeperConfig.js its numbers, foe.js how it meets the game's combat)

import * as THREE from 'three';
import { mergeSed } from '../../world/strata.js';
import { FLAGS, LAKE, RESTS } from '../plan.js';
import { Site } from './site.js';
import { C, TOWER, height, mask, own, polar, inTown } from './town/shape.js';
import { UNI, townMats } from './town/mats.js';
import { groundGeometry } from './town/ground.js';
import { fabric } from './town/build.js';
import { buildFar } from './town/far.js';
import { Blocks } from './town/mason.js';
import { Lake } from './town/lake.js';
import { Works } from './town/works.js';
import { Spring } from './town/spring.js';
import { things, Floats, registerThings } from './town/things.js';
import { silt } from './town/silt.js';
import { weed } from './town/weed.js';
import { Net } from './town/net.js';
import { Keeper, courtBlocks } from './town/keeper.js';
import { KeeperLink } from './town/foe.js';
import * as V from './town/voices.js';

const SAID = {
  wake: ['The court', 'A frame of two posts and a beam is standing in the shallow water, with a gate hung in it. It is for lifting sluices. It turns round on one foot.', 6],
  turned: ['Turned', 'You met the post as it came round, and the whole frame rocked back on its heels.<br><small>Strike the far foot as it swings to you, and it stands open.</small>', 6],
  jam: ['Wedged', 'The slab has come down on one of the blocks, and stuck.', 4],
  flood: ['The gate is shut', 'The water has nowhere to go, and the court is filling. A stop beside the mouth of the works holds the gate down.', 7],
  dragged: ['Let go', 'The gate lifts, and the water goes all at once and takes the frame with it.', 5],
};
const QUARTERS = [-206, -128, -80, 20, 154];                      // (build.js quarter)
const BOX = { x0: 691.0, z0: 116.0, x1: 796.6, z1: 218.0 };

export class Town extends Site {
  static patches() { return [{ id: 'town', ...BOX, k: 2, height, mask, skip: own }]; }
  constructor(low, spec) { super(low, spec); this.uni = UNI(); this.lake = new Lake(this.uni); this.works = new Works(this); this.spring = null; this.link = new KeeperLink(null); this.keeper = new Keeper(this, this.link); this.link.foe = this.keeper; this._snd = 0; this._lap = 2; this.quarters = []; this.grown = 0; }
  buildFar(group) { this.farLake = buildFar(this, group, this.has(FLAGS.sluice) ? LAKE.low : LAKE.full); }
  /** A solid thing of the town's. */
  box(o) { return this.world.collision.addBox({ climbable: false, tag: 'low-town', ...o }); }

  *build(group) {
    const W = this.world, S = W.strata, M = this.mats = townMats(W.shared, this.uni), P = this.land.patches.find((p) => p.id === 'town'), col = W.collision;
    this.land.ensure();
    const gg = yield* groundGeometry(S, P); yield;
    const bins = { arch: [[], [], [], []], small: [new Blocks(), new Blocks(), new Blocks(), new Blocks()], floor: new Blocks(), floorBig: [], stone: [], dark: new Blocks() };
    const env = { strata: S, col, ground: (x, z) => this.y(x, z) };
    yield* fabric(env, bins);
    courtBlocks(bins.small[2], (o) => this.box(o)); yield; yield* this.keeper.build(group, col); yield;
    this._looks = (yield* things(env, bins, (o) => this.box(o))).looks; yield;
    this.spring = new Spring(this); this.spring.build(group, bins.small[1], col); yield;
    { const s = yield* silt(S, bins.small, env.ground); this.mesh(mergeSed([gg, s.geo]), M.ground, { cast: false, name: 'low-town-ground' }); yield; }
    this.weed = yield* weed(this.uni, W.shared, env.ground); group.add(this.weed); yield; this.net = new Net(this, group, M.arch, env.ground); yield;
    this.lake.build(group, env.ground, W.water && W.water.uniforms ? W.water.uniforms.uSunDir.value : null); yield;
    this.works.build(group, M, S, bins.small[2], bins, env.ground); yield;
    this.floats = new Floats(this, group, M.arch, env.ground); this.lake.pools(group, bins.pools || []); yield;
    for (let q = 0; q < 4; q++) { this.quarters[q] = this.mesh(mergeSed([...bins.arch[q], bins.small[q].build()]), M.arch, { name: 'low-town-arch-' + q }); yield; }
    this.mesh(mergeSed([bins.floor.build(), ...bins.floorBig]), M.floor, { cast: false, name: 'low-town-floor' }); yield;
    this.mesh(mergeSed(bins.stone), M.stone, { name: 'low-town-rock' });
    this.mesh(bins.dark.build(), new THREE.MeshBasicMaterial({ color: '#17120f' }), { cast: false, name: 'low-town-dark' }).receiveShadow = false; yield;
    // the deep turns him back: after the world's own bounds
    const was = col.bounds; col.bounds = (pos, r) => { if (was) was(pos, r); this.lake.bound(col, pos); };
    // every step in the ground here is hidden in a wall with its own collider: the slope of the ground under a wall's
    // head must not stop him walking over it (the bare bank keeps the rule)
    const slope = col.limitSlope; col.limitSlope = (pos, ox, oz) => { const dx = pos.x - C.x, dz = pos.z - C.z, q = dx * dx + dz * dz; if (q < 2300 && (q < 300 || inTown(polar(pos.x, pos.z).a) > 0.5)) return false; return slope.call(col, pos, ox, oz); };
  }
  register(I, game) {
    this.game = game; const opened = this.has(FLAGS.sluice);
    if (opened) this.lake.open(true);
    this.works.onOpen = () => { this.lake.open(false); this.flag(FLAGS.sluice); if (this.farLake) this.farLake.position.y = LAKE.low; };
    this.works.register(I, game, opened); this.spring.register(I, game); registerThings(this, I, game, this._looks, () => this.keeper.answer());
    const K = this.keeper; this.link.attach(game); K.register(I, game); if (this.has(FLAGS.town)) { K.place(); this.lake.ease = 1; this.grown = 1; }
    K.onToast = (k) => { const t = SAID[k]; if (t && !(this._said = this._said || {})[k]) { this._said[k] = 1; this.toast(t[0], t[1], t[2] || 6); } };
    K.onWon = () => { this.lake.ease = Math.max(this.lake.ease, 0.001); this.flag(FLAGS.town); this.toast('The gate', 'It stands in the mouth of the works with its feet in the two holes there, and its own gate drawn up over its head, and pegged. The last of the water runs out past it.', 9); };
    this.spring.rest.onRest.push(() => K.reset()); this.spring.rest.canRest = () => !K.awake;
    this.lake.onLow = () => { if (Math.hypot(game.controller.pos.x - C.x, game.controller.pos.z - C.z) < 90) this.toast('The town', 'The lake has gone down the hill. Four streets, one under another, and a round court at the bottom with a little water left standing in it.', 9); };
    if (game.contact && game.contact.isWet) { const was = game.contact.isWet; game.contact.isWet = (x, z) => was(x, z) || ((x - C.x) ** 2 + (z - C.z) ** 2 < 2400 && this.lake.wading > 0.02); }
  }
  update(dt, ctx) {
    const p = ctx.pos, S = ctx.sound, L = this.lake, g = this.game, d = Math.hypot(p.x - C.x, p.z - C.z);
    this.link.update(dt, ctx.c); this.keeper.update(dt, ctx); L.update(dt, ctx, g, this.keeper.ripple); this.works.update(dt, ctx); this.spring.update(dt, ctx); this.floats.update(ctx.time || 0, L.level);
    // put into deep water by a jump of place: out to the spring
    if (L.level > LAKE.low + 1 && d < 50 && g && L.drowned(this.world.collision, p)) { const R = RESTS.town; g.teleportTo(R.x, R.z, 0.35); return; }
    if (L.turned === 0) { L.turned = 1; if (!this._deep && L.state === 'full') { this._deep = true; this.toast('The lake', 'It is up to his waist here, and the street goes on down. This is as far as he can wade.', 6); } }
    this._first(d); this._way(dt, ctx, d); this.net.update(dt, ctx, L, this.keeper); this._small(dt, ctx);
    { const n = Math.hypot(p.x - 724, p.z - 157) < 30; if (this.lake.poolMesh && this.lake.poolMesh.visible !== n) this.lake.poolMesh.visible = n; const w = Math.hypot(p.x - 753, p.z - 188) < 36; if (this.works.pegMesh.visible !== w) this.works.pegMesh.visible = w; }
    // what it sounds like: the shore; the lake going; drips after
    if ((this._lap -= dt) <= 0) { this._lap = 1.6 + Math.random() * 2.4; if (L.state === 'full' && d > 34 && d < 56) V.lap(S, this._by(p, 3), 1 - Math.abs(d - 46) / 14); else if (L.state === 'low' && L.after < 200 && d < 52 && p.y < -75) V.drip(S, this._by(p, 5)); }
    if (L.state === 'falling' && (this._snd -= dt) <= 0) { this._snd = 0.95; const u = L.t / 33; V.rush(S, this._at(C.x + 8, L.level, C.z + 18), Math.min(1, L.t / 3) * (1 - 0.6 * u)); V.pour(S, this._by(p, 12), 0.4 + 0.6 * Math.sin(Math.min(1, u) * Math.PI)); if (g.cam) g.cam.shake = Math.max(g.cam.shake, 0.006); }
  }
  /** Small things that answer him: the hollow before the oven, stood in; the bell, once the place is at rest, when the wind gets up at evening. And the new growth. */
  _small(dt, ctx) {
    const f = this._looks.feet, c = ctx.c, p = ctx.pos, S = ctx.sound; if (f && this._feet !== true) { const in_ = Math.abs(p.x - f.x) < 0.3 && Math.abs(p.z - f.z) < 0.3 && c && (c.speed || 0) < 0.05 && p.y < f.y + 0.4; this._feet = in_ ? (this._feet || 0) + dt : 0; if (this._feet > 2.2) { this._feet = true; V.knock(S, this._at(f.x, f.y + 0.6, f.z), 1.9); this.toast('The stone', 'Your feet fit it.', 4); } }
    const B = this.uni.uTownB.value; if (!this.keeper.settled) return; if (this.grown < 1) this.grown = Math.min(1, this.grown + dt / 240); B.z = this.grown;
    const g = this.low.wild ? this.low.wild.gust : 0; if (g > 0.72 && !this._rang && (ctx.night || 0) > 0.15) { this._rang = true; V.bell(S, this._at(TOWER.x, TOWER.top + 1.6, TOWER.z), 0.4 + 0.3 * g); } else if (g < 0.2) this._rang = false;
  }
  /** Put away while the water is going, or the keeper is after him: the one is finished, the other goes back to its place. */
  away() { const L = this.lake; if (L.state === 'falling') { L.t = 99; L.state = 'low'; L.after = 60; L.level = LAKE.low; } if (this.keeper.awake) this.keeper.reset(); }
  awake() { return this.keeper.awake; }
  reset() { this.keeper.reset(); }
  /** What stands between the eye and him, thinned (mats.js CUT): only on the quarter he is in, and its neighbour near the line between. */
  _way(dt, ctx, d) {
    const P = this.uni.uTownP.value, p = ctx.pos, M = this.mats, on = d < 52; P.set(p.x, p.y, p.z, on ? 1 : 0); const a = polar(p.x, p.z).a, E = QUARTERS, tol = 9 + 200 / Math.max(6, d);
    for (let q = 0; q < 4; q++) { const m = on && a > E[q] - tol && a < E[q + 1] + tol ? M.archCut : M.arch; if (this.quarters[q].material !== m) this.quarters[q].material = m; }
  }
  /** The first sight of it. */
  _first(d) {
    if (this._seen || d > 66 || !this.game) return; this._seen = true; let s = false; try { s = localStorage.getItem('unwritten.low.town.seen') === '1'; localStorage.setItem('unwritten.low.town.seen', '1'); } catch (e) { /* storage unavailable */ }
    if (s) return;
    if (this.lake.state === 'full') this.toast('The Drowned Town', 'The road comes to a spring, and then to the edge of a lake. There are roofs standing out of it, and one tower with a stair round it, and the street goes down into the water between them.', 10);
    setTimeout(() => this.game.hud && this.game.hud.showPlace && this.game.hud.showPlace('The Drowned Town', 'The Low Country'), 1000);
  }
  _at(x, y, z) { const v = this._v || (this._v = new THREE.Vector3()); return v.set(x, y, z); }
  _by(p, r) { const a = Math.random() * 6.283; return this._at(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r); }
}
