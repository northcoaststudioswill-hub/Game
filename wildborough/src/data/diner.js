// Tidewater Kitchen: the harbour restaurant you can take over and run in shifts.
// Dishes are cooked at stations; time in seconds, price in glazes. Levels come from reputation.

export const DINER = { name: 'Tidewater Kitchen', price: 800, story: 1, supplies: 30, shift: 180 };

export const STATIONS = {
  grill: { name: 'Griddle', x: -4.6, icon: '🔥' },
  pot: { name: 'Soup kettle', x: -1.6, icon: '🫕' },
  oven: { name: 'Bread oven', x: 1.4, icon: '🧱' },
  urn: { name: 'Tea urn', x: 4.2, icon: '🫖' },
  cold: { name: 'Cold case', x: 6.6, icon: '🧊' },
};

export const DISHES = {
  tea: { name: 'Pot of tea', emoji: '🍵', station: 'urn', time: 2.5, price: 14, level: 1 },
  pancakes: { name: 'Honey pancakes', emoji: '🥞', station: 'grill', time: 5, price: 26, level: 1 },
  chowder: { name: 'Harbour chowder', emoji: '🍲', station: 'pot', time: 6, price: 32, level: 1 },
  lemonade: { name: 'Lemonade', emoji: '🍋', station: 'cold', time: 0, price: 12, level: 2 },
  cocoa: { name: 'Cocoa', emoji: '☕', station: 'urn', time: 3, price: 18, level: 2 },
  burger: { name: 'Pier burger', emoji: '🍔', station: 'grill', time: 6.5, price: 38, level: 3 },
  pie: { name: 'Glowberry pie', emoji: '🥧', station: 'oven', time: 8, price: 44, level: 3 },
  sundae: { name: 'Sea-salt sundae', emoji: '🍨', station: 'cold', time: 0, price: 30, level: 4 },
  supper: { name: 'Catch of the day', emoji: '🐟', station: 'oven', time: 9, price: 62, level: 4, fish: true },
  tart: { name: 'Starlight tart', emoji: '✨', station: 'oven', time: 10, price: 84, level: 5 },
};
export const DISH_IDS = Object.keys(DISHES);

// [reputation needed, title]
export const LEVELS = [[0, 'Harbour hatch'], [20, 'Neighbourhood spot'], [55, 'Valley favourite'], [110, 'Talk of the coast'], [190, 'Wildborough institution']];

export const UPGRADES = {
  tables: { name: 'Two more tables', icon: '🪑', cost: 600, desc: 'Seat five parties at once instead of three.' },
  griddle: { name: 'Double griddle & oven', icon: '🍳', cost: 450, desc: 'The griddle and oven cook two dishes at a time.' },
  kettles: { name: 'Quick-boil kettles', icon: '⏱️', cost: 500, desc: 'Everything cooks a quarter faster.' },
  tray: { name: 'Big brass tray', icon: '🍽️', cost: 300, desc: 'Carry three plates instead of two.' },
  lanterns: { name: 'Lanterns & bunting', icon: '🏮', cost: 350, desc: 'A cosier room: guests wait 30% longer happily.' },
  gramophone: { name: 'Gramophone', icon: '🎶', cost: 250, desc: 'Music in the dining room: tips +15%.' },
  pip: { name: 'Hire Pip the server', icon: '🧑‍🍳', cost: 900, desc: 'Pip takes orders and clears tables. You just cook and serve.' },
};

// Ingredients from your pack that count as valley-fresh in the larder.
export function isFresh(item, def) { return !!def && (def.forage || def.produce || (def.icon && def.icon[0] === 'fish') || ['berries', 'honey'].includes(item)); }
export function isFish(def) { return !!def && def.icon && def.icon[0] === 'fish'; }
