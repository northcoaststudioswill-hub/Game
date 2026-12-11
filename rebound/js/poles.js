// POLES: Kip used to ride straight through lamp posts, sign posts, utility poles and light masts, since most
// of them were drawn without a collider. Once the world is built, every upright thin part a Builder made
// (js/builder.js POLES) that stands free on a floor Kip can reach gets a thin solid round it. Poles that hug
// a wall (drainpipes, shelter posts) are left alone: the wall already stops Kip, and drainpipes are climbed;
// so are the uprights of a scaffold or stage, whose climb weaves between them.
// QA: node qa/env-poles.js lists any pole still without one.
import * as THREE from 'three';
import { POLES } from './builder.js';

export function addPoleColliders(cw) {
  const gi = { y: 0, col: null, normal: new THREE.Vector3() };
  let n = 0;
  for (const bb of POLES) {
    const w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z, r = Math.max(w, d) / 2;
    const x = (bb.min.x + bb.max.x) / 2, z = (bb.min.z + bb.max.z) / 2;
    // standing on a floor (not hung from a beam, nor a post on a roof's far side)
    const floor = cw.ground(x, z, bb.min.y + 0.5, gi).y;
    if (Math.abs(floor - bb.min.y) > 0.6) continue;
    const y0 = bb.min.y + 0.2, y1 = Math.min(bb.max.y, bb.min.y + 1.6);
    // already solid, or right against something solid at body height
    const near = cw.colliders.some((c) => {
      if (!c.enabled || c.tags.ghost || c.y1 < y0 || c.y0 > y1) return false;
      const [lx, lz] = c.toLocal(x, z);
      if (c.type === 'cyl') return Math.hypot(lx, lz) <= c.r + r + 0.12;
      return Math.abs(lx) <= c.hx + r + 0.12 && Math.abs(lz) <= c.hz + r + 0.12;
    });
    if (near) continue;
    // holding up a deck (a scaffold, a stage): the pole runs through a wide floor Kip climbs onto, and its route
    // weaves between the uprights, so they stay as they were
    const deck = cw.colliders.some((c) => {
      if (!c.enabled || c.type === 'cyl' || c.y1 < bb.min.y + 1 || c.y1 > bb.max.y + 0.05 || Math.min(c.hx, c.hz) < 0.5) return false;
      const [lx, lz] = c.toLocal(x, z);
      return Math.abs(lx) <= c.hx + r + 0.05 && Math.abs(lz) <= c.hz + r + 0.05;
    });
    if (deck) continue;
    cw.add({ type: 'cyl', x, z, y0: bb.min.y, y1: bb.max.y, r: r + 0.02, tags: { pole: true, noWallride: true, noCam: true } });
    n++;
  }
  POLES.length = 0;
  return n;
}
