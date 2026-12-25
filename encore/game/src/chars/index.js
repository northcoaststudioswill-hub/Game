// Characters (Pip): draws the bull from G.player, builds creature rigs and stock shapes.
import * as THREE from 'three';
import { stockGeometry, stockTypes } from './stockshapes.js';
import { makeCreature, creatureTypes } from './creatures.js';
import { makeDragon } from './dragon.js';
import { makeBull } from './bull.js';
export default function create(G) {
  const bull = makeBull(G), live = new Set(), track = c => { const d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; };
  return { bull, track, stockGeometry, stockTypes, dragon: opts => track(makeDragon(G, opts)), creatureTypes, creature: (type, opts) => track(makeCreature(type, G, opts)), levelStart() { bull.reset(); }, frame(dt, real) { bull.frame(dt, real); for (const c of live) c.frame?.(dt, real); } };
}
