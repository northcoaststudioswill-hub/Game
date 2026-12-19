// What lives and fights in the Descent (owned by the life part). A stub: built out to plan.js.
import * as THREE from 'three';

export class DescentLife {
  constructor(world, group, level) {
    this.world = world; this.level = level; this.group = new THREE.Group(); this.group.name = 'descent-life'; group.add(this.group);
  }
  register(interactions, game) {}
  update(dt, ctx) {}
}
