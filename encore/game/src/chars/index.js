// Characters (Pip): draws the bull from G.player, builds creature rigs and stock shapes.
import * as THREE from 'three';
import { stockGeometry, stockTypes } from './stockshapes.js';
import { makeCreature, creatureTypes } from './creatures.js';
import { makeDragon } from './dragon.js';
import { makePerson, makeDaughter, installPym } from './people.js';
import { makeWardrobe } from './wardrobe.js';
import { makeShoppers } from './shoppers.js';
import { makeLot, LOTS } from './lots.js';
import { makeStory } from './story.js';
import { makeBull } from './bull.js';
export default function create(G) {
  const bull = makeBull(G), live = new Set(), track = c => { const d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; };
  const pym = installPym(G), story = makeStory(G), wardrobe = makeWardrobe(G, bull), shoppers = makeShoppers(G);
  return { lot: key => makeLot(G, key), lots: LOTS, wardrobe, shoppers, story, pym, bull, track, stockGeometry, stockTypes, person: (kind, opts) => track(['eldest', 'middle', 'youngest'].includes(kind) ? makeDaughter(G, kind) : makePerson(G, kind, opts)), dragon: opts => track(makeDragon(G, opts)), creatureTypes, creature: (type, opts) => track(makeCreature(type, G, opts)), levelStart() { bull.reset(); wardrobe.levelStart(); }, levelEnd() { story.stop(); pym.clear(); wardrobe.levelEnd(); }, frame(dt, real) { bull.frame(dt, real); pym.frame(dt); wardrobe.frame(dt); shoppers.frame(dt); for (const c of live) c.frame?.(dt, real); } };
}
