// Characters (Pip): draws the bull from G.player, builds creature rigs and stock shapes.
import * as THREE from 'three';
import { stockGeometry, stockTypes } from './stockshapes.js';
import { makeCreature, creatureTypes } from './creatures.js';
import { makeDragon } from './dragon.js';
import { makePerson, installPym } from './people.js';
import { makeStory } from './story.js';
import { makeBull } from './bull.js';
export default function create(G) {
  const bull = makeBull(G), live = new Set(), track = c => { const d = c.dispose; live.add(c); c.dispose = () => { live.delete(c); d?.call(c); }; return c; };
  const pym = installPym(G), story = makeStory(G);
  return { story, pym, bull, track, stockGeometry, stockTypes, person: (kind, opts) => track(makePerson(G, kind, opts)), dragon: opts => track(makeDragon(G, opts)), creatureTypes, creature: (type, opts) => track(makeCreature(type, G, opts)), levelStart() { bull.reset(); }, levelEnd() { story.stop(); pym.clear(); }, frame(dt, real) { bull.frame(dt, real); pym.frame(dt); for (const c of live) c.frame?.(dt, real); } };
}
