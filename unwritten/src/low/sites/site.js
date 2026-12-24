// What a place in the Low Country is (low/index.js makes one of each and streams it). Extend this.
//
//   static patches(spec)  finer ground it wants (land.js addPatch); pure, no THREE scene, called once at the start
//   constructor(low, spec) cheap: no geometry. low: { world, land, rests, game, link... }; spec: plan.js SITES[id]
//   buildFar(group)       what is seen of it from across the country: few triangles, one or two meshes. Made when he
//                         first comes near the Low Country. Hidden while the near parts show.
//   *build(group)         the place itself, a generator: `yield` between pieces of work, each a few ms (about 4 at
//                         most). Colliders too. Runs when he comes within BUILD of it; always finished before he is in it.
//   register(I, game)     once, right after build() ends: interactions, saved state put back
//   update(dt, ctx)       every frame while its near parts show. ctx: { pos, c, sound, night, time, d (metres to its middle) }
//   away()                when its near parts are hidden (stop sounds, put things back)
//   reset(why)            'rest' | 'collapse': its foes and hazards set back
//   awake()               true while something here is after him (no resting, no posts)
//
// Flat coordinates: build in world space, ground from this.land.groundAt(x, z).

import * as THREE from 'three';

/** 'The bench' → 'Look at the bench': what a prompt says of a thing with a title. */
export const lookAt = (title) => 'Look at ' + title[0].toLowerCase() + title.slice(1);

export class Site {
  static patches() { return []; }
  constructor(low, spec) {
    this.low = low; this.world = low.world; this.land = low.land; this.spec = spec; this.id = spec.id; this.game = null;
    this.state = 0;                                  // 0 nothing, 1 building, 2 built
    this.far = new THREE.Group(); this.far.name = `low-${spec.id}-far`; this.near = new THREE.Group(); this.near.name = `low-${spec.id}`; this.near.visible = false;
  }
  buildFar() {}
  *build() {}
  register(I, game) { this.game = game; }
  update() {}
  away() {}
  reset() {}
  awake() { return false; }
  // ---- helpers
  y(x, z) { return this.land.groundAt(x, z); }
  mesh(geo, mat, { cast = true, parent = this.near, name = '' } = {}) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; m.name = name || `low-${this.id}-mesh`; parent.add(m); return m; }
  flag(k, v = 1) { const P = this.game && this.game.player; if (!P) return false; if (P.progress.flags[k]) return false; P.setFlag(k, v); this.game.journalNew = true; return true; }
  has(k) { const P = this.game && this.game.player; return !!(P && P.progress.flags[k]); }
  toast(t, s, n) { if (this.game && this.game.hud) this.game.hud.toast(t, s, n); }
}
