// links.js (voss): late-bound access to other people's actions, so combat and bots load even when a file is missing.
export const act = {
  nodesNear: () => [], piecesNear: () => [], boxesNear: () => [], gather: () => null, damagePiece: () => null, pieceHit: () => null, claimAt: () => null,
  craft: () => 'no crafting yet', canCraft: () => 'no', place: () => 'no building yet', canPlace: () => 'no', loot: () => null, store: () => null, use: () => null, die: () => null, give: () => null, take: () => false, has: () => false, equip: (a, i) => { a.weapon = i; },
  upgrade: () => 'no', repair: () => 'no', openDoor: () => null, plant: () => 'no', drop: () => null, path: (x0, z0, x1, z1) => ({ x: x1, z: z1 }), POI: {}, PLOTS: [], LOOT: [], GUARDS: [], CRITTERS: [], nextFerry: () => 0,
};
export const ready = Promise.all(['actions.js', 'base.js', 'items.js', 'event.js', 'map.js', 'nav.js', 'tide.js', 'house.js'].map((f) => import('./' + f).then((m) => { for (const k in m) if (k !== 'init' && k !== 'update' && k !== 'list') act[k] = m[k]; }).catch(() => {})));
