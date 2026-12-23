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
//   town/keeper.js  the fight (keeperConfig.js its numbers, foe.js how it meets the game's combat)

import * as THREE from 'three';
import { ROW, mergeSed } from '../../world/strata.js';
import { FLAGS, LAKE } from '../plan.js';
import { Site } from './site.js';
import { C, height, mask, own, TOWER } from './town/shape.js';
import { UNI, townMats } from './town/mats.js';
import { groundGeometry } from './town/ground.js';
import { fabric } from './town/build.js';
import { Blocks } from './town/mason.js';
import { Lake } from './town/lake.js';

const BOX = { x0: 691.0, z0: 116.0, x1: 796.6, z1: 218.0 };

export class Town extends Site {
  static patches() { return [{ id: 'town', ...BOX, k: 2, height, mask, skip: own }]; }
  constructor(low, spec) { super(low, spec); this.uni = UNI(); this.lake = new Lake(this.uni); }

  *build(group) {
    const W = this.world, S = W.strata, M = this.mats = townMats(W.shared, this.uni), P = this.land.patches.find((p) => p.id === 'town');
    this.land.ensure();
    const gg = yield* groundGeometry(S, P); this.mesh(gg, M.ground, { cast: false, name: 'low-town-ground' }); yield;
    const bins = this.bins = { arch: [[], [], [], []], small: [new Blocks(), new Blocks(), new Blocks(), new Blocks()], floor: new Blocks(), floorBig: [], stone: [], dark: new Blocks() };
    const env = { strata: S, col: W.collision, ground: (x, z) => this.y(x, z) };
    yield* fabric(env, bins);
    for (let q = 0; q < 4; q++) { this.mesh(mergeSed([...bins.arch[q], bins.small[q].build()]), M.arch, { name: 'low-town-arch-' + q }); yield; }
    this.mesh(mergeSed([bins.floor.build(), ...bins.floorBig]), M.floor, { cast: false, name: 'low-town-floor' }); yield;
    this.mesh(mergeSed(bins.stone), M.stone, { name: 'low-town-rock' });
    this.mesh(bins.dark.build(), this.darkMat = new THREE.MeshBasicMaterial({ color: '#17120f' }), { cast: false, name: 'low-town-dark' }).receiveShadow = false;
    this.bins = null; yield;
    this.lake.build(group, env.ground, W.water && W.water.uniforms ? W.water.uniforms.uSunDir.value : null);
    // the deep turns him back: after the world's own bounds
    const col = W.collision, was = col.bounds; col.bounds = (pos, r) => { if (was) was(pos, r); this.lake.bound(col, pos); };
  }
  register(I, game) {
    this.game = game;
    if (this.has(FLAGS.sluice)) this.lake.open(true);
    if (game.contact && game.contact.isWet) { const was = game.contact.isWet; game.contact.isWet = (x, z) => was(x, z) || ((x - C.x) ** 2 + (z - C.z) ** 2 < 2400 && this.lake.wading > 0.02); }
  }
  update(dt, ctx) {
    this.lake.update(dt, ctx, this.game, null);
  }
}
void ROW; void LAKE; void TOWER;
