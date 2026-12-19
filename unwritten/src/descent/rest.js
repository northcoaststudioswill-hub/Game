// The rest area at the stair's foot (owned by the rest-area part). A stub: built out to plan.js.
import * as THREE from 'three';

export class RestArea {
  constructor(world, group, level) {
    this.world = world; this.level = level; this.group = new THREE.Group(); this.group.name = 'descent-rest'; group.add(this.group);
  }
  register(interactions, game) {}
  update(dt, ctx) {}
}
