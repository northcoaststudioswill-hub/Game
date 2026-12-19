// The ground of the Descent (owned by the level part). A stub: built out to plan.js.
import * as THREE from 'three';

export class DescentLevel {
  constructor(world, group) {
    this.world = world; this.group = new THREE.Group(); this.group.name = 'descent-level'; group.add(this.group);
  }
  register(interactions, game) {}
  update(dt, ctx) {}
}
