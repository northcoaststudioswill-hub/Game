// Every number that decides how long things take. Owner: fitzgerald. Data and three small functions, no scene, no imports.
// Aim, for somebody playing it for the first time: hatchet at about 1 minute, a locked room before 6, a gun at about 15,
// an alloy front door near 25. test/economy.test.mjs plays it with a stopwatch; run that before you change a number.

// ------------------------------------------------------------------ the ground
// One blow takes `tool` hp off a node (half as much again on the seam) and pays give * hp taken. `last` is the lump when it goes.
export const NODE = {
  trunk:    { hp: 100, r: 0.55, h: 6,   give: { wood: 0.36 }, last: { wood: 10 }, back: 8, tool: { hatchet: 12, cutter: 17, rock: 6.5, pick: 6, maul: 8 } },
  ore:      { hp: 110, r: 1.0,  h: 1.6, give: { stone: 0.34, metal: 0.08 }, back: 12, tool: { pick: 13, maul: 13, rock: 6.5, cutter: 11, hatchet: 6 } },
  scrapore: { hp: 110, r: 0.9,  h: 1.4, give: { metal: 0.3, scrap: 0.03 }, back: 12, tool: { pick: 13, cutter: 15, maul: 13, rock: 5, hatchet: 5 } },
  fibre:    { hp: 24,  r: 0.45, h: 1,   give: { fibre: 0.42 }, back: 6, tool: { hatchet: 24, cutter: 24, rock: 12 }, solid: false },
  barrel:   { hp: 40,  r: 0.45, h: 1.1, give: {}, back: 6, tool: { rock: 11, maul: 40, hatchet: 16, pick: 16, cutter: 30 }, spill: [['scrap', 4, 7, 1], ['ration', 1, 1, 0.3], ['shell', 1, 3, 0.22], ['powder', 2, 5, 0.2], ['bandage', 1, 1, 0.18]] },
};
export const BITE = 5;                    // hp a tool takes off a node it has no business hitting

// ------------------------------------------------------------------ hands. n = how many you get, bench = stand at a workbench
export const RECIPES = {
  hatchet: { need: { wood: 30, stone: 12 } },
  pick:    { need: { wood: 25, stone: 20 } },
  bandage: { need: { fibre: 12 } },
  bag:     { need: { fibre: 30 } },
  spear:   { need: { wood: 35, scrap: 5 } },
  pipegun: { need: { wood: 60, metal: 55, scrap: 42 }, bench: true },
  shell:   { need: { scrap: 2, stone: 4 }, n: 3 },
  alloy:   { need: { metal: 10, wood: 6 }, n: 10, bench: true },
  powder:  { need: { stone: 10, fibre: 4 }, n: 6, bench: true },
  maul:    { need: { wood: 60, alloy: 60 }, bench: true },
  charge:  { need: { powder: 30, alloy: 25, scrap: 12 }, bench: true },
  slug:    { need: { alloy: 8, powder: 6 }, n: 4, bench: true },
};

// ------------------------------------------------------------------ wear: blows (or shots) a tool lasts. The rock never breaks.
export const WEAR = { hatchet: 170, pick: 150, spear: 110, maul: 190, cutter: 320, pipegun: 45, rifle: 160 };
/** One blow's wear on what the actor holds. Counts in actor.wear, returns the item when it has just broken, else null. */
export function wear(actor, item = actor.weapon, n = 1) {
  const life = WEAR[item]; if (!life || !(actor.inv?.[item] > 0)) return null;
  actor.wear ||= {}; actor.wear[item] = (actor.wear[item] || 0) + n;
  if (actor.wear[item] < life) return null;
  delete actor.wear[item]; return item;   // caller takes one out of the inventory and says so
}
/** 1 = new, 0 = about to go. For the hotbar. */
export const condition = (actor, item) => (WEAR[item] ? Math.max(0, 1 - (actor.wear?.[item] || 0) / WEAR[item]) : 1);

// ------------------------------------------------------------------ walls. need = to raise it, up = to the next tier, hp per tier
// Walls are made of what they are called: stalk for scrap tier, alloy for the other two. Salt rock is for tools, powder and floors.
export const PIECE = {
  foundation: { need: { wood: 45 }, up: [{ stone: 40, alloy: 10 }, { alloy: 40, scrap: 10 }], hp: [700, 2200, 5000] },
  wall:       { need: { wood: 40 }, up: [{ alloy: 20 }, { alloy: 35, scrap: 8 }], hp: [500, 1600, 3600] },
  doorway:    { need: { wood: 35 }, up: [{ alloy: 18 }, { alloy: 32, scrap: 8 }], hp: [500, 1600, 3600] },
  door:       { need: { wood: 40, scrap: 5 }, up: [{ alloy: 25 }, { alloy: 40, scrap: 12 }], hp: [300, 700, 1400] },
  roof:       { need: { wood: 40 }, up: [{ alloy: 18 }, { alloy: 32, scrap: 8 }], hp: [450, 1400, 3200] },
  box:        { need: { wood: 40, scrap: 8 }, hp: [400] },
  crate:      { need: { wood: 45 }, hp: [250] },
  bed:        { need: { fibre: 30 }, hp: [80] },
  bench:      { need: { wood: 90, scrap: 34 }, hp: [350] },
  light:      { need: { scrap: 10, metal: 12 }, hp: [120] },
};
// What a blow does to a wall, by tier: damage times this. A stranger with a hatchet needs a loud minute for a scrap door,
// eight for an alloy one, and will never see the inside of an armour one. That is what charges are for.
export const SIEGE = {
  hull: [1, 0.5, 0.25], line: [1, 0.4, 0.15], hand: [0.12, 0.035, 0.004], maul: [0.3, 0.1, 0.02], cutter: [0.2, 0.08, 0.015], gun: [0.08, 0.02, 0.003],
  blast: [1, 1, 0.8], BLAST: 900, BLAST_R: 3.4, FUSE: 6,   // one charge: any scrap or alloy door. Two: an armour door.
};
export const siege = (tool, tier) => (SIEGE[tool] || (tool === 'pipegun' || tool === 'rifle' ? SIEGE.gun : tool === 'charge' ? SIEGE.blast : SIEGE.hand))[tier || 0];

// ------------------------------------------------------------------ keeping it. A night away should cost one trip to the trees.
export const FEED = [['wood', 1], ['alloy', 0.4], ['alloy', 0.8]];   // per piece per hour, by tier
export const ROT = [10, 20, 36];                                       // hours from whole to gone with an empty claim box

// ------------------------------------------------------------------ what is in things. [item, least, most, chance]
// `picks`: how many lines are rolled; `sure`: always there. Poor to rich. No rifle before the hotel's second floor.
export const TABLES = {
  drift:  { sure: [['fibre', 10, 18]], picks: 2, of: [['scrap', 4, 8], ['ration', 1, 1], ['bandage', 1, 2], ['wood', 20, 35]] },
  road:   { sure: [['scrap', 6, 11]], picks: 2, of: [['ration', 1, 2], ['shell', 2, 4], ['bandage', 1, 1], ['metal', 10, 18], ['powder', 4, 8]] },
  camp:   { sure: [['ration', 1, 2]], picks: 2, of: [['scrap', 8, 14], ['bandage', 1, 2], ['shell', 3, 5], ['fibre', 15, 25], ['spear', 1, 1]] },
  fair:   { sure: [['scrap', 10, 16]], picks: 2, of: [['shell', 3, 6], ['metal', 15, 28], ['powder', 6, 12], ['bandage', 1, 2], ['pipegun', 1, 1, 0.3]] },
  wreck:  { sure: [['scrap', 10, 18], ['alloy', 6, 12]], picks: 3, of: [['metal', 18, 32], ['hatchet', 1, 1, 0.35], ['pipegun', 1, 1, 0.22], ['charge', 1, 1, 0.18], ['shell', 3, 6], ['ration', 1, 2], ['bandage', 1, 2], ['powder', 6, 12], ['wood', 30, 55]] },
  lobby:  { sure: [['scrap', 12, 20]], picks: 2, of: [['alloy', 10, 18], ['shell', 4, 7], ['bandage', 1, 3], ['powder', 8, 14], ['pipegun', 1, 1, 0.35]] },
  casino: { sure: [['alloy', 14, 24]], picks: 3, of: [['scrap', 15, 26], ['powder', 10, 18], ['shell', 5, 9], ['cutter', 1, 1, 0.3], ['slug', 3, 6], ['charge', 1, 1, 0.25]] },
  room:   { sure: [['bandage', 1, 2]], picks: 3, of: [['alloy', 18, 30], ['slug', 4, 8], ['cutter', 1, 1, 0.35], ['ration', 1, 3], ['charge', 1, 1, 0.35], ['rifle', 1, 1, 0.12]] },
  vault:  { sure: [['alloy', 40, 60], ['slug', 8, 14], ['charge', 1, 2]], picks: 2, of: [['rifle', 1, 1, 0.65], ['cutter', 1, 1, 0.6], ['powder', 25, 40], ['scrap', 30, 50]] },
  ferry:  { sure: [['scrap', 18, 32]], picks: 4, of: [['alloy', 25, 50], ['shell', 6, 12], ['ration', 2, 4], ['bandage', 1, 3], ['powder', 15, 30], ['slug', 4, 9], ['cutter', 1, 1, 0.35], ['rifle', 1, 1, 0.25], ['charge', 1, 2, 0.5]] },
  // pockets
  guard:  { sure: [['scrap', 4, 8]], picks: 1, of: [['shell', 1, 3], ['bandage', 1, 1], ['ration', 1, 1], ['alloy', 4, 9]] },
  boss:   { sure: [['rifle', 1, 1], ['slug', 10, 16], ['alloy', 50, 70], ['charge', 2, 2]], picks: 1, of: [['cutter', 1, 1], ['powder', 30, 45]] },
  beast:  { sure: [['meat', 2, 3], ['fibre', 6, 10]], picks: 0, of: [] },
  crab:   { sure: [['meat', 1, 1]], picks: 1, of: [['fibre', 4, 8], ['scrap', 1, 3]] },
};
export const REFILL = 25 * 60e3;          // a looted box fills again this long after, when nobody is within 40 m
/** Fill a box: {item: n}. rnd is any 0..1 function, so a server or a test can seed it. */
export function roll(table, rnd = Math.random) {
  const T = TABLES[table] || TABLES.drift, inv = {}, put = ([k, lo, hi]) => { inv[k] = (inv[k] || 0) + lo + Math.floor(rnd() * (hi - lo + 1)); };
  for (const l of T.sure) put(l);
  const pool = T.of.slice(); for (let i = 0; i < T.picks && pool.length; i++) { const l = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; if (rnd() < (l[3] ?? 1)) put(l); }
  return inv;
}

// ------------------------------------------------------------------ staying alive
export const FOOD = { empty: 20 * 60, meat: 25, ration: 55, starve: 1.0 };   // seconds from full to empty; hp a second when empty
export const START = { player: { line: 1, rock: 1 }, bot: { line: 1, rock: 1 } };               // everybody wakes with the same rock
