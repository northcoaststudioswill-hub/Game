// Compact asset registry: every previewable generator variation, grouped by category.
// Adding content = adding a line here (or in data/), never rewriting a generator.
import { createCharacter } from './character.js';
import { Animator } from '../anim/animator.js';
import { PLAYABLE } from '../data/characters.js';
import { NPCS } from '../data/npcs.js';
import { createPet, petLook } from './pet.js';
import { FURNITURE, FURN_ORDER } from '../sim/homedecor.js';

const animated = (cfg, state = 'loco', speed = 0) => (seed) => {
  const ch = createCharacter({ ...cfg, seed: (cfg.seed || 1) + seed });
  const an = new Animator(ch);
  return { root: ch.root, update: (dt) => an.update(dt, { state, speed, grounded: true }) };
};

export const REGISTRY = {
  characters: Object.assign(PLAYABLE.map((c) => ({ name: c.name, make: animated(c) })), { spacing: 1.6, focusY: 1 }),
  residents: Object.assign(NPCS.map((n) => ({ name: n.name, make: animated(n.look) })), { spacing: 1.6, focusY: 1 }),
};
export function register(cat, items, opts = {}) { REGISTRY[cat] = Object.assign(items, opts); }

// ---- other generators ----
import { createCreature } from './creature.js';
import { SPECIES } from '../data/species.js';
import { createBuilding } from './building.js';
import { createVehicle } from './vehicle.js';
import { createTree, createShrub, createRock, createCrystal, createFlowers, TREE_KINDS } from './nature.js';
import { createProp, PROP_TYPES } from './props.js';

register('wildlife', Object.entries(SPECIES).map(([id, s]) => ({ name: s.name, make: (seed) => { const c = createCreature({ ...s.look, seed }); let st = 0; return { root: c.root, update: (dt) => { st += dt; c.update(dt, { speed: Math.sin(st * 0.4) > 0 ? 1 : 0 }); } }; } })), { spacing: 5, focusY: 1.2 });
register('buildings', [
  { name: 'Cottage', make: (s) => createBuilding({ seed: s, w: 7, d: 6, roof: 'gable', wall: 'cream', trim: 'teal', roofColor: 'terracotta', chimney: true }).root },
  { name: 'Shop', make: (s) => createBuilding({ seed: s, w: 8, d: 7, roof: 'barrel', wall: 'ivory', trim: 'terracotta', roofColor: 'teal', awning: 'terracotta', sign: 'teal', emblem: 'cup', counter: true }).root },
  { name: 'Civic', make: (s) => createBuilding({ seed: s, w: 11, d: 8, floors: 2, roof: 'dome', wall: 'ivory', trim: 'midnight', roofColor: 'teal', sign: 'midnight', emblem: 'scroll', tower: true }).root },
  { name: 'Workshop', make: (s) => createBuilding({ seed: s, w: 9, d: 8, roof: 'barrel', wall: 'mustard', trim: 'midnight', roofColor: 'rust', window: 'round', sign: 'mustard', emblem: 'gear' }).root },
  { name: 'Rundown house', make: (s) => createBuilding({ seed: s, w: 9, d: 7, floors: 2, roof: 'gable', wall: 'teal', trim: 'cream', roofColor: 'rust', condition: 0.15, porch: true, chimney: true }).root },
  { name: 'Tower', make: (s) => createBuilding({ seed: s, w: 6, d: 6, floors: 3, roof: 'cone', wall: 'coral', trim: 'cream', roofColor: 'midnight', window: 'round' }).root },
], { spacing: 16, focusY: 3 });
register('vehicles', ['car', 'van', 'scooter'].map((t, i) => ({ name: t, make: (s) => createVehicle({ type: t, paint: ['teal', 'mustard', 'coral'][i], trim: 'cream', accent: 'terracotta' }).root })), { spacing: 5, focusY: 0.8 });
register('nature', [...TREE_KINDS.map((k) => ({ name: k + ' tree', make: (s) => createTree({ kind: k, seed: s }) })),
  { name: 'shrub', make: (s) => createShrub({ seed: s, flowers: 'coral' }) }, { name: 'rock', make: (s) => createRock({ seed: s, kind: 'cluster' }) },
  { name: 'glowstone', make: (s) => createCrystal({ seed: s }) }, { name: 'flowers', make: (s) => createFlowers({ seed: s }) }], { spacing: 6, focusY: 2 });
register('props', PROP_TYPES.filter((t) => !['pier', 'lighthouse', 'gate', 'liftEnd'].includes(t)).map((t) => ({ name: t, make: (s) => createProp(t, { seed: s }) })), { spacing: 3.2, focusY: 0.8 });
const PET_SHOW = [['dog', 'shiba', 'idle'], ['dog', 'shiba', 'sit'], ['dog', 'corgi', 'walk'], ['dog', 'corgi', 'happy'], ['dog', 'retriever', 'idle'], ['dog', 'beagle', 'sit'], ['dog', 'mutt', 'beg'], ['dog', 'shiba', 'dead'],
  ['cat', 'maineCoon', 'idle'], ['cat', 'maineCoon', 'sit'], ['cat', 'siamese', 'idle'], ['cat', 'tuxedo', 'groom'], ['cat', 'calico', 'loaf'], ['cat', 'tabby', 'stalk'], ['cat', 'maineCoon', 'hiss'], ['cat', 'siamese', 'paw']];
register('pets', PET_SHOW.map(([k, br, state], i) => ({ name: `${br} · ${state}`, make: (s) => {
  const pet = createPet({ ...petLook(k, s * 31 + i * 7, br), acc: [null, 'bandana', 'bow', 'bell', 'hat', 'flower', 'scarf'][(i + s) % 7] });
  return { root: pet.root, update: (dt) => pet.update(dt, { state, speed: state === 'walk' ? 1.6 : 0 }) };
} })), { spacing: 1.3, focusY: 0.35 });
register('furniture', FURN_ORDER.map((t) => ({ name: FURNITURE[t].name, make: () => { const o = createProp(t, { color: FURNITURE[t].colors[0] }); if (FURNITURE[t].mount === 'wall') o.position.y = 1.2; return o; } })), { spacing: 2.6, focusY: 0.7 });
