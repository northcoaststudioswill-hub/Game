// Ahn-Meru's ground (plan.js): the level part. STUB until the level part lands.
//
// Hooks for the other parts:
//   groundAt(x, z)        the level's own ground (exact to the mesh) where ownsGround(x, z); exported
//   level.doorOpen        whether Brann's door (plan.js DOOR) is down; level.openDoor() drops it (once)
//   inMeru(x, z)          true anywhere he may stand in Ahn-Meru (the cleft from `cleft` on included); exported
import * as THREE from 'three';
import { REST, ownsGround } from './plan.js';

export const groundAt = (x, z) => REST.y;
export const inMeru = (x, z) => ownsGround(x, z);

export class MeruLevel {
  constructor(world, group, descent = null) {
    this.world = world; this.descent = descent; this.doorOpen = false;
    this.group = new THREE.Group(); this.group.name = 'meru-level'; group.add(this.group);
  }
  register(interactions, game) { this._game = game; }
  openDoor() { if (this.doorOpen) return false; this.doorOpen = true; return true; }
  update(dt, ctx) {}
}
