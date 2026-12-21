// The Clay Pits' ground (plan.js): the level part. STUB until the level part lands.
//
// Hooks for the other parts:
//   groundAt(x, z)        the level's own ground (exact to the mesh) where ownsGround(x, z); exported
//   level.doorOpen        whether the stair's door (plan.js DOOR) is down; level.openDoor() drops it (once)
//   inPits(x, z)          true anywhere he may stand in the Clay Pits (the sand road from 'sand-road' on included); exported
import * as THREE from 'three';
import { REST, ownsGround } from './plan.js';

export const groundAt = (x, z) => REST.y;
export const inPits = (x, z) => ownsGround(x, z);

export class PitsLevel {
  constructor(world, group, prev = {}) {
    this.world = world; this.prev = prev; this.doorOpen = false;
    this.group = new THREE.Group(); this.group.name = 'pits-level'; group.add(this.group);
  }
  register(interactions, game) { this._game = game; }
  openDoor() { if (this.doorOpen) return false; this.doorOpen = true; return true; }
  update(dt, ctx) {}
}
