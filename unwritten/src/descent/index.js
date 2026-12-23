// The Descent: the first level, down the Makers' stair (see plan.js). Four parts, each in its own file and
// built to plan.js so they meet:
//   level.js  the ground: the whole stair walkable, its mid landing, the foot, the loop, the arena, the shortcut
//             and its door, collision, bounds, the sandbox places
//   rest.js   the rest area at the stair's foot (REST), in full detail
//   life.js   what lives and fights down here, the hard fight in the arena
//   detail.js small things left along the way, and what the ground does when he passes or when the Striker has settled
// main.js makes one Descent after Kolu's Way and calls update every frame.

import * as THREE from 'three';
import * as levelModule from './level.js';
import { DescentLevel } from './level.js';
import { RestArea } from './rest.js';
import { DescentLife } from './life.js';
import { DescentDetail } from './detail.js';

export class Descent {
  /** world: the built First Stratum (collision, strata, mats, site); scene: the THREE.Scene. */
  constructor(world, scene) {
    this.world = world;
    this.group = new THREE.Group(); this.group.name = 'descent'; scene.add(this.group);
    this.level = new DescentLevel(world, this.group);
    this.rest = new RestArea(world, this.group, this.level);
    // life stands on the collision ground the level sets (the treads, the way round, the level's own ground)
    const C = world.collision;
    this.life = new DescentLife(world, this.group, this.level, { ...levelModule, groundAt: (x, z) => C.terrain(x, z) });
    // the parts meet: the fire's rests and wakings set the Striker back, and there is no resting by the fire while
    // it is up and after him. (The shortcut's slab is his to knock out himself, from the cut beyond the round.)
    this.detail = new DescentDetail(world, this.level, this.life);
    this.life.setRest(this.rest);
    this.rest.canRest = () => !(this.life.striker && this.life.striker.awake);
  }

  /** Interactions, journal notes and the like; `game` is main.js's game object. */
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
