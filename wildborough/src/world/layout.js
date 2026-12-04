// The Wildborough region, as data. x = east, z = south (north is -z). Units are metres.
// Changing a region means editing this file; generators and systems read it.
export const WORLD = { size: 520, seaLevel: 0, seed: 7 };

export const ROADS = {
  main: [[-150, 6], [-100, 12], [-60, 4], [-24, 0], [24, 0], [60, 4], [92, 18], [112, 34], [122, 46]],
  harbor: [[0, 18], [4, 50], [16, 84], [34, 108], [52, 118]],
  coast: [[16, 84], [-20, 98], [-60, 104], [-100, 100], [-140, 84], [-160, 60]],
  mountain: [[-18, -18], [-26, -50], [-12, -82], [-30, -104], [-64, -112], [-92, -126], [-110, -150], [-124, -172]],
  forest: [[60, 4], [86, -24], [118, -48], [150, -60], [182, -70]],
  meadow: [[-60, 4], [-96, 26], [-140, 34]],
  lighthouse: [[52, 118], [70, 128], [84, 134]],
};
export const ROAD_WIDTH = 7;

// Flattened pads: [x, z, radius, height, blend]
export const PADS = [
  [0, 4, 62, 4, 30], [126, 48, 30, 6, 22], [-132, -188, 26, 36, 14], [84, 136, 12, 3, 10], [-150, 38, 18, 5, 14], [40, 218, 18, 3, 18],
];

// Buildings in town + the property. type → building generator config (see gen/building.js).
export const BUILDINGS = [
  { id: 'hall', name: 'Town Hall', x: 0, z: -34, rot: 0, cfg: { w: 13, d: 9, floors: 2, roof: 'dome', wall: 'ivory', trim: 'midnight', roofColor: 'teal', sign: 'midnight', emblem: 'scroll', tower: true }, interior: 'hall' },
  { id: 'cafe', name: 'The Teacup Café', x: 30, z: -20, rot: -0.6, cfg: { w: 9, d: 7, roof: 'barrel', wall: 'cream', trim: 'teal', roofColor: 'terracotta', awning: 'teal', sign: 'teal', emblem: 'cup', counter: true }, interior: 'cafe' },
  { id: 'store', name: 'Fennel & Co.', x: -30, z: -20, rot: 0.6, cfg: { w: 9, d: 7, roof: 'gable', wall: 'butter', trim: 'moss', roofColor: 'moss', awning: 'moss', sign: 'moss', emblem: 'star', counter: true }, interior: 'store' },
  { id: 'museum', name: 'Marrow Archive', x: -40, z: 14, rot: Math.PI / 2 + 0.1, cfg: { w: 12, d: 9, floors: 2, roof: 'dome', wall: 'lilac', trim: 'midnight', roofColor: 'midnight', sign: 'plum', emblem: 'eye', window: 'round' }, interior: 'museum' },
  { id: 'garage', name: "Oona's Motors", x: 44, z: 22, rot: -Math.PI / 2 - 0.2, cfg: { w: 11, d: 9, roof: 'barrel', wall: 'mustard', trim: 'midnight', roofColor: 'rust', window: 'round', sign: 'mustard', emblem: 'gear', counter: true }, interior: null },
  { id: 'bakery', name: 'Crumb Bakery', x: -12, z: 36, rot: Math.PI, cfg: { w: 7, d: 6, roof: 'gable', wall: 'blush', trim: 'cream', roofColor: 'terracotta', awning: 'terracotta', sign: 'cream', emblem: 'bread', counter: true, chimney: true }, interior: null },
  { id: 'inn', name: 'Driftwood Inn', x: 16, z: 38, rot: Math.PI, cfg: { w: 10, d: 8, floors: 2, roof: 'gable', wall: 'sky', trim: 'ivory', roofColor: 'midnight', sign: 'midnight', emblem: 'bed', porch: true, chimney: true }, interior: null },
  { id: 'depot', name: 'Courier Depot', x: -48, z: -6, rot: Math.PI / 2, cfg: { w: 9, d: 8, roof: 'flat', wall: 'coral', trim: 'cream', roofColor: 'rust', sign: 'cream', emblem: 'parcel', window: 'rect', counter: true }, interior: null },
  { id: 'res1', name: 'Holloway House', x: -64, z: 28, rot: 1.2, cfg: { w: 7, d: 6, roof: 'gable', wall: 'sage', trim: 'cream', roofColor: 'rust', chimney: true }, interior: null },
  { id: 'res2', name: 'Pell Cottage', x: 70, z: 34, rot: -1.6, cfg: { w: 7, d: 6, floors: 2, roof: 'cone', wall: 'coral', trim: 'cream', roofColor: 'midnight', window: 'round' }, interior: null },
  { id: 'res3', name: 'Quill Row', x: 40, z: -44, rot: -0.3, cfg: { w: 8, d: 6, roof: 'gable', wall: 'teal', trim: 'cream', roofColor: 'terracotta', chimney: true }, interior: null },
  // the inherited property
  { id: 'home', name: 'Brightwater House', x: 124, z: 44, rot: -2.3, cfg: { w: 10, d: 8, floors: 2, roof: 'gable', wall: 'teal', trim: 'cream', roofColor: 'rust', porch: true, chimney: true, seed: 5 }, interior: 'home', property: true },
  { id: 'workshop', name: 'Brightwater Workshop', x: 140, z: 30, rot: -2.0, cfg: { w: 9, d: 8, roof: 'barrel', wall: 'mustard', trim: 'midnight', roofColor: 'rust', window: 'round', sign: 'mustard', emblem: 'wrench', seed: 6 }, interior: 'workshop', property: true },
];

// Named places NPC schedules and contracts refer to. Building ids resolve to their work spot automatically.
export const PLACES = {
  plaza: [6, 10], park: [-20, 52], beach: [-10, 122], pier: [30, 116], meadow: [-118, 48], forestEdge: [96, -36], ruinsView: [-60, -100],
  raceStart: [56, 10], highmeadow: [-170, -110], cliffs: [-50, -140], forest: [150, -50], coast: [-70, 136], ruins: [-120, -176], island: [40, 218],
  home: [116, 52], lighthouse: [84, 136],
};
// Habitat zones for wildlife: [x, z, radius]
export const ZONES = {
  meadow: [-120, 50, 40], forest: [150, -50, 50], highmeadow: [-170, -110, 30], cliffs: [-45, -140, 30], coast: [-70, 140, 40], ruins: [-120, -175, 22], island: [40, 218, 14],
};
// Property plots that construction fills in.
export const PLOTS = {
  habitat: { x: 106, z: 68, rot: -2.3, name: 'Habitat Pen' },
  courier: { x: 152, z: 58, rot: -2.2, name: 'Courier Office' },
  bay: { x: 148, z: 14, rot: -2.0, name: 'Garage Bay' },
  garden: { x: 110, z: 30, rot: -2.3, name: 'Glow Garden' },
};
// Static set dressing: [type, x, z, rot, cfg]
export const PROPS = [
  ['fountain', 6, 10, 0, {}], ['board', -8, -22, 0.1, {}], ['bench', -8, 22, Math.PI, {}], ['bench', 20, 22, Math.PI, {}], ['bench', -22, 54, 0.4, {}], ['bench', -16, 46, 2.4, { color: 'teal' }],
  ['lamppost', -14, 4, 0, {}], ['lamppost', 26, 4, Math.PI, {}], ['lamppost', 6, -12, 0, {}], ['lamppost', 6, 30, 0, {}], ['lamppost', 50, 6, 0, {}], ['lamppost', -46, 6, 0, {}], ['lamppost', 86, 14, 0, {}], ['lamppost', 4, 64, 0, {}], ['lamppost', 112, 40, 0, {}],
  ['planter', -4, -16, 0, { color: 'teal' }], ['planter', 18, -14, 0, { flower: 'butter' }], ['mailbox', 118, 36, 0, {}], ['mailbox', -6, -28, 0, {}],
  ['stall', -20, 14, 0.5, { color: 'mustard' }], ['raceFlag', 56, 12, 0, {}], ['signpost', -58, 10, 0, { arrows: ['moss', 'midnight', 'teal'] }], ['signpost', 62, -2, 0, {}], ['signpost', -20, -24, 0, { arrows: ['lilac', 'teal'] }],
  ['crate', -54, -2, 0, {}], ['crate', -53, 0, 0.3, { label: 'terracotta' }], ['barrel', -55, 2.5, 0, {}], ['barrel', 38, 28, 0, {}], ['crate', 52, 24, 0.5, {}],
  ['fence', 112, 58, -0.7, {}], ['fence', 116, 62, -0.7, {}], ['fence', 136, 58, 0.9, {}],
  ['pier', 30, 112, 0, { length: 22 }], ['lighthouse', 86, 140, 0, {}],
  ['tablet', -150, 34, 0.3, {}], ['column', -158, 40, 0, { h: 3, broken: true }], ['column', -142, 44, 0, { h: 4 }], ['column', -146, 28, 0, { h: 2.4, broken: true }], ['ruinArch', -154, 46, 0.4, {}],
  ['gate', -132, -198, 0, { lit: false }], ['column', -144, -184, 0, { h: 5 }], ['column', -120, -184, 0, { h: 5 }], ['column', -150, -172, 0, { h: 3, broken: true }], ['obelisk', -114, -170, 0.4, {}], ['ruinArch', -132, -170, 0, {}],
  ['obelisk', 40, 220, 0, { color: 'lilac' }], ['column', 46, 214, 0, { h: 3 }], ['bench', -100, -156, 0.6, {}],
];
// Points of interest (discoveries). kind drives sim/discoveries.js.
export const DISCOVERIES = [
  { id: 'glowstone', kind: 'mineral', name: 'Glowstone Vein', x: -66, z: -118, item: 'glowstone', text: 'A seam of luminous crystal hums faintly against your palm.' },
  { id: 'tablet', kind: 'artifact', name: 'Meadow Tablet', x: -150, z: 36, item: 'tablet_rubbing', clue: 'tablet', text: 'Carved rings and a wave pattern. You take a careful rubbing.' },
  { id: 'engine', kind: 'part', name: 'Abandoned Prototype', x: 192, z: -92, item: 'prototype_engine', text: 'A rusted enamel engine with brass coils, overgrown with moss. Still heavy with potential.' },
  { id: 'overlook', kind: 'landmark', name: 'Ridge Overlook', x: -100, z: -160, text: 'The whole valley below: the town, the coast, the island obelisk catching the light.' },
  { id: 'lighthouse', kind: 'landmark', name: 'Lighthouse Point', x: 84, z: 132, text: 'Salt air. From here you can see a strange obelisk on the island.' },
  { id: 'grotto', kind: 'secret', name: 'Burrowling Grotto', x: 176, z: -40, hidden: true, text: 'The Burrowlings dug open a hollow beneath the roots.' },
  { id: 'calf', kind: 'creature', name: 'Injured Glasshorn Calf', x: -82, z: -150, species: 'glasshorn', text: 'A young Glasshorn with a chipped horn, too weak to follow its herd.' },
  { id: 'shell', kind: 'decor', name: 'Spiral Shell', x: -30, z: 128, item: 'decor_shell', text: 'A perfect porcelain spiral, warm from the sun.' },
  { id: 'lantern_lamp', kind: 'decor', name: 'Old Lantern', x: 160, z: -78, item: 'decor_lamp', text: 'An antique brass lantern, waiting for a mantelpiece.' },
  { id: 'cog', kind: 'decor', name: 'Ancient Cog', x: -110, z: -150, item: 'decor_cog', text: 'A palm-sized cog of unknown metal. It turns by itself, slowly.' },
];
// Where things start
export const SPAWN = { players: [[118, 54], [121, 56]], vehicles: [{ type: 'scooter', x: 132, z: 52, rot: -2.3, owned: true, paint: 'coral' }, { type: 'car', x: 50, z: 30, rot: -1.8, owned: false, paint: 'teal', forSale: 600 }] };
export const INTERIOR_ORIGIN = [1000, 0, 0];
