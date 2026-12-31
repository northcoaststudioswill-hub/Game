// Every item, recipe and yield. Owner: marchetti. A key tag is the item 'tag:<plot>'.
export const ITEMS = {
  wood: { name: 'Stalk', kind: 'mat' }, fibre: { name: 'Fibre', kind: 'mat' }, stone: { name: 'Salt rock', kind: 'mat' }, metal: { name: 'Ore', kind: 'mat' },
  scrap: { name: 'Scrap', kind: 'mat' }, alloy: { name: 'Alloy', kind: 'mat' }, powder: { name: 'Powder', kind: 'mat' },
  meat: { name: 'Raw meat', kind: 'food', food: 25, hp: 3 }, ration: { name: 'Tinned ration', kind: 'food', food: 55, hp: 8 },
  bandage: { name: 'Sealant patch', kind: 'care', hp: 45 },
  line: { name: 'Line gun', kind: 'tool' }, rock: { name: 'Rock', kind: 'tool' }, hatchet: { name: 'Hatchet', kind: 'tool' }, pick: { name: 'Pick', kind: 'tool' }, spear: { name: 'Rebar spear', kind: 'tool' }, cutter: { name: 'Plasma cutter', kind: 'tool' }, maul: { name: 'Breaching hammer', kind: 'tool' },
  pipegun: { name: 'Pipe gun', kind: 'gun', ammo: 'shell' }, rifle: { name: 'Rail driver', kind: 'gun', ammo: 'slug' },
  shell: { name: 'Scatter shells', kind: 'ammo' }, slug: { name: 'Rail slugs', kind: 'ammo' },
  bag: { name: 'Sleeping bag', kind: 'bag' }, charge: { name: 'Breaching charge', kind: 'charge' },
};
// Numbers live in economy.js (fitzgerald).
export { RECIPES, NODE, BITE } from './economy.js';
export const isHand = (id) => ITEMS[id]?.kind === 'tool' || ITEMS[id]?.kind === 'gun';
export const isGun = (id) => ITEMS[id]?.kind === 'gun';
export const ammoOf = (id) => ITEMS[id]?.ammo || null;
export const itemName = (id) => (id.startsWith('tag:') ? `Key tag, plot ${id.slice(4)}` : ITEMS[id]?.name || id);
