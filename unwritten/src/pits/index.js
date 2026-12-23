// The Clay Pits: the third level, the Makers' great clay pit east of Ahn-Meru (see plan.js). Four parts, each in
// its own file and built to plan.js so they meet:
//   level.js  the ground: the sand road in from Ahn-Meru's road east, the rim, the benches and their ramps, the floor and
//             its pool, the stair home and its door, collision, bounds, the sandbox places
//   rest.js   the rest area at the pit-head on the rim (REST), in full detail
//   life.js   what lives and fights here, and the hard fight on the pit floor
//   detail.js what the work left lying, and what the pit does when he passes or when the mill has run down
// main.js makes one Pits after Ahn-Meru and calls update every frame; its 'collapse' handler asks
// pits.life.collapse(game) before Ahn-Meru's and the Descent's.

import * as THREE from 'three';
import * as levelModule from './level.js';
import { PitsLevel } from './level.js';
import { PitHead } from './rest.js';
import { PitsLife } from './life.js';
import { PitsDetail } from './detail.js';

export class Pits {
  /** world: the built First Stratum (collision, strata, mats, site); scene: the THREE.Scene; prev: { descent, meru }. */
  constructor(world, scene, prev = {}) {
    this.world = world; this.prev = prev;
    this.group = new THREE.Group(); this.group.name = 'pits'; scene.add(this.group);
    this.level = new PitsLevel(world, this.group, prev);
    this.rest = new PitHead(world, this.group, this.level);
    const C = world.collision;
    this.life = new PitsLife(world, this.group, this.level, { ...levelModule, groundAt: (x, z) => C.terrain(x, z) });
    this.detail = new PitsDetail(world, this.level, this.life);
    this.life.setRest(this.rest);
    this.rest.canRest = () => !this.life.fightAwake();
  }

  register(interactions, game) {
    this.level.register(interactions, game);
    this.rest.register(interactions, game);
    this.life.register(interactions, game);
    this.detail.register(interactions, game);
  }

  /** ctx: { pos (THREE.Vector3, his feet), c (the controller state), sound, night (0 day .. 1 night), time } */
  update(dt, ctx) {
    this.level.update(dt, ctx);
    this.rest.update(dt, ctx);
    this.life.update(dt, ctx);
    this.detail.update(dt, ctx);
  }
}
