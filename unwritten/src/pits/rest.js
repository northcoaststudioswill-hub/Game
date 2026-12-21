// The rest area at the pit-head (plan.js REST). STUB until the rest part lands.
//
// Hooks other parts use (the same as the Descent's RestArea):
//   rest.onRest       array of fn({ reason: 'rest' | 'collapse', first })
//   rest.respawn      { x, y, z, yaw }: where he is drawn again
//   rest.canRest      null, or fn() → false while resting should not be allowed
//   rest.lit          true once he has first rested here
//   rest.takeCollapse(game) → true if it drew him here (only once lit, and only if he came apart in the Clay Pits)
import * as THREE from 'three';
import { REST } from './plan.js';

export class PitHead {
  constructor(world, group, level) {
    this.world = world; this.level = level; this.onRest = []; this.canRest = null; this.lit = false;
    this.respawn = { x: REST.x - 2, y: REST.y, z: REST.z, yaw: Math.PI / 2 };
    this.group = new THREE.Group(); this.group.name = 'pits-rest'; group.add(this.group);
  }
  register(interactions, game) { this.game = game; }
  takeCollapse(game) { return false; }
  update(dt, ctx) {}
}
