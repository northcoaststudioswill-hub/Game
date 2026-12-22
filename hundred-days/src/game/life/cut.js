/** One-off shapes made with the city's kit: a geometry per name, shared by everyone who uses it, in the city's material. */
import * as THREE from 'three';
import { Kit } from '../city/kit.js';
import { makeRng } from '../../core/rng.js';

const made = new Map();
let mats = null;
/** Called once, when the district exists: whose materials to use. */
export function dressWith(world) { mats = world.mat; }
export function cutThing(name, build) {
  let g = made.get(name);
  if (!g) {
    const k = new Kit(); k.chunk = 'x'; k.cast = false; k.rng = makeRng(name.length * 71 + 5);
    build(k); g = k.geometry([...k.bins.values()][0]); g.name = name; made.set(name, g);
  }
  return g;
}
export function use(geo) { const m = new THREE.Mesh(geo, mats.plain); m.receiveShadow = true; m.name = geo.name; return m; }
/** The same, casting a shadow: for things that stand on the ground. */
export function stand(geo) { const m = use(geo); m.castShadow = true; m.customDepthMaterial = mats.depth; return m; }

export const cityMaterialOf = () => mats.plain;
