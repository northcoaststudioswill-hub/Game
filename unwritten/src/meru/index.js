// Ahn-Meru: the second level, the low hollow at the end of the Makers' road (see plan.js). Four parts, each in
// its own file and built to plan.js so they meet:
//   level.js  the ground: the cleft in from the Descent's bend, the hollow's floor, the ring of domes, the spire and
//             its fallen top (walked), the spire floor, Brann's door, collision, bounds, the sandbox places
//   rest.js   the rest area in Brann's dome (REST), in full detail
//   life.js   what lives and fights here, and the hard fight on the spire floor
//   detail.js small things left here, and what the place does when he passes or when the Setter has settled
// main.js makes one Meru after the Descent and calls update every frame; its 'collapse' handler asks
// meru.life.collapse(game) before the Descent's.

import * as THREE from 'three';
import * as levelModule from './level.js';
import { MeruLevel } from './level.js';
import { BrannsDome } from './rest.js';
import { MeruLife } from './life.js';
import { MeruDetail } from './detail.js';

export class Meru {
  /** world: the built First Stratum (collision, strata, mats, site); scene: the THREE.Scene; descent: the Descent. */
  constructor(world, scene, descent = null) {
    this.world = world; this.descent = descent;
    this.group = new THREE.Group(); this.group.name = 'meru'; scene.add(this.group);
    this.level = new MeruLevel(world, this.group, descent);
    this.rest = new BrannsDome(world, this.group, this.level);
    const C = world.collision;
    this.life = new MeruLife(world, this.group, this.level, { ...levelModule, groundAt: (x, z) => C.terrain(x, z) });
    this.detail = new MeruDetail(world, this.level, this.life);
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
