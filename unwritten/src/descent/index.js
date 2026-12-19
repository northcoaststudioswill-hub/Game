// The Descent: the first level, down the Makers' stair (see plan.js). Three parts, each in its own file and
// built to plan.js so they meet:
//   level.js  the ground: the whole stair walkable, its mid landing, the foot, the loop, the arena, the shortcut
//             and its door, collision, bounds, the sandbox places
//   rest.js   the rest area at the stair's foot (REST), in full detail
//   life.js   what lives and fights down here, the hard fight in the arena
// main.js makes one Descent after Kolu's Way and calls update every frame.

import * as THREE from 'three';
import { DescentLevel } from './level.js';
import { RestArea } from './rest.js';
import { DescentLife } from './life.js';

export class Descent {
  /** world: the built First Stratum (collision, strata, mats, site); scene: the THREE.Scene. */
  constructor(world, scene) {
    this.world = world;
    this.group = new THREE.Group(); this.group.name = 'descent'; scene.add(this.group);
    this.level = new DescentLevel(world, this.group);
    this.rest = new RestArea(world, this.group, this.level);
    this.life = new DescentLife(world, this.group, this.level);
  }

  /** Interactions, journal notes and the like; `game` is main.js's game object. */
  register(interactions, game) {
    this.level.register(interactions, game);
    this.rest.register(interactions, game);
    this.life.register(interactions, game);
  }

  /** ctx: { pos (THREE.Vector3, his feet), c (the controller state), sound, night (0 day .. 1 night), time } */
  update(dt, ctx) {
    this.level.update(dt, ctx);
    this.rest.update(dt, ctx);
    this.life.update(dt, ctx);
  }
}
