// What lives and fights in the Clay Pits (the life part). STUB until the life part lands.
//
// Hooks (index.js builds this as `new PitsLife(world, group, level, levelModule)`):
//   life.setRest(rest)       the rest area (rest.js): where he wakes, and its onRest sets the fight back
//   life.onArenaWon          callbacks, called once when the hard fight is won (and at register if it was won before)
//   life.collapse(game)      main.js's 'collapse' handler asks this first: true if handled here
//   life.fightAwake()        true while the hard fight is up and after him (no resting then)
import * as THREE from 'three';

export class PitsLife {
  constructor(world, group, level, levelModule = null) {
    this.world = world; this.level = level; this.onArenaWon = []; this.rest = null;
    this.group = new THREE.Group(); this.group.name = 'pits-life'; group.add(this.group);
  }
  setRest(rest) { this.rest = rest; }
  register(interactions, game) { this.game = game; }
  collapse(game) { return false; }
  fightAwake() { return false; }
  update(dt, ctx) {}
}
