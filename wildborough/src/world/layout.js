// The Wildborough region, as data. x = east, z = south (north is -z). Units are metres.
// Changing a region means editing this file; generators and systems read it.
export const WORLD = { size: 520, seaLevel: 0, seed: 7 };

// (main street bows round the north of the plaza and the harbour road round its west side: nothing drives over the paving)
export const ROADS = {
  main: [[-150, 6], [-126, 4.6], [-110, 3.6], [-94, 5.4], [-60, 4], [-24, 0], [-14, -2.6], [-5, -6.8], [6, -8.9], [17, -6.8], [26, -2.6], [38, 0.6], [60, 4], [92, 18], [112, 34], [115.5, 38.5]],
  harbor: [[-17, -1.8], [-15, 5], [-14.3, 12], [-12, 19], [-6.5, 25.5], [3, 38], [4, 50], [16, 84], [34, 108], [52, 118]],
  coast: [[21, 90.6], [8, 94.2], [-6, 95], [-20, 95.6], [-31, 95.4], [-44, 98], [-60, 104], [-100, 100], [-140, 84], [-160, 60]],
  mountain: [[-24, 0], [-20, -18], [-26, -50], [-12, -82], [-30, -104], [-64, -112], [-92, -126], [-110, -150], [-124, -172]],
  forest: [[60, 4], [86, -24], [118, -48], [150, -60], [182, -70]],
  meadow: [[-60, 4], [-96, 26], [-140, 34]],
  lighthouse: [[52, 118], [70, 128], [84, 134]],
};
export const ROAD_WIDTH = 7, LANE_WIDTH = 4.2;

// Flattened pads: [x, z, radius, height, blend]
// Ground levelled after the roads have had their say, for buildings close enough to one that its slope would tilt their doorstep: [x, z, r, height, blend]
export const LEVEL = [[3.2, 84, 7.6, 5.65, 3.6], [-132, -184, 21.5, 36.12, 3], [-95.5, -165, 6, 23.6, 4]]; // (…, and the ruins' floor, so the road climbs up to it instead of passing underneath; and the Ridge Overlook's terrace)
export const PADS = [
  [0, 4, 62, 4, 30], [126, 48, 30, 6, 22], [-132, -188, 26, 36, 14], [84, 136, 12, 3, 10], [-150, 38, 18, 5, 14], [40, 218, 18, 3, 18], [56, 72, 34, 5, 14], [92, 84, 16, 5, 10],
  [3, 84, 8.5, 5.65, 5], // the Tidewater's own level ground (its lane used to climb over the doorstep)
  [1.5, 111, 14.5, 1.15, 7], // a level cove on the town beach: somewhere for the bonfire, the shell hunters and the sandcastles
];

// Buildings in town + the property. type → building generator config (see gen/building.js).
export const BUILDINGS = [
  { id: 'hall', name: 'Town Hall', x: 0, z: -34, rot: 0, cfg: { w: 13, d: 9, floors: 2, roof: 'dome', wall: 'ivory', trim: 'midnight', roofColor: 'teal', sign: 'midnight', emblem: 'scroll', tower: true }, interior: 'hall' },
  { id: 'cafe', name: 'The Teacup Café', x: 30, z: -20, rot: -0.6, cfg: { w: 9, d: 7, roof: 'barrel', wall: 'cream', trim: 'teal', roofColor: 'terracotta', awning: 'teal', sign: 'teal', emblem: 'cup', counter: true }, interior: 'cafe' },
  { id: 'store', name: 'Fennel & Co.', x: -30, z: -20, rot: 0.6, cfg: { w: 9, d: 7, roof: 'gable', wall: 'butter', trim: 'moss', roofColor: 'moss', awning: 'moss', sign: 'moss', emblem: 'star', counter: true }, interior: 'store' },
  { id: 'museum', name: 'Marrow Archive', x: -40, z: 14, rot: Math.PI / 2 + 0.1, cfg: { w: 12, d: 9, floors: 2, roof: 'dome', wall: 'lilac', trim: 'midnight', roofColor: 'midnight', sign: 'plum', emblem: 'eye', window: 'round' }, interior: 'museum' },
  { id: 'garage', name: "Oona's Motors", x: 44, z: 22, rot: -Math.PI / 2 - 0.2, cfg: { w: 11, d: 9, roof: 'barrel', wall: 'mustard', trim: 'midnight', roofColor: 'rust', window: 'round', sign: 'mustard', emblem: 'gear', counter: true }, interior: 'garage' },
  { id: 'bakery', name: 'Crumb Bakery', x: -12, z: 36, rot: Math.PI, cfg: { w: 7, d: 6, roof: 'gable', wall: 'blush', trim: 'cream', roofColor: 'terracotta', awning: 'terracotta', sign: 'cream', emblem: 'bread', counter: true, chimney: true }, interior: 'bakery' },
  { id: 'inn', name: 'Driftwood Inn', x: 16, z: 38, rot: Math.PI, cfg: { w: 10, d: 8, floors: 2, roof: 'gable', wall: 'sky', trim: 'ivory', roofColor: 'midnight', sign: 'midnight', emblem: 'bed', porch: true, chimney: true }, interior: 'inn' },
  { id: 'depot', name: 'Courier Depot', x: -48, z: -6, rot: Math.PI / 2, cfg: { w: 9, d: 8, roof: 'flat', wall: 'coral', trim: 'cream', roofColor: 'rust', sign: 'cream', emblem: 'parcel', window: 'rect', counter: true }, interior: 'depot' },
  { id: 'res1', name: 'Holloway House', x: -64, z: 28, rot: 1.2, cfg: { w: 7, d: 6, roof: 'gable', wall: 'sage', trim: 'cream', roofColor: 'rust', chimney: true }, interior: 'res1' },
  { id: 'res2', name: 'Pell Cottage', x: 70, z: 34, rot: -1.6, cfg: { w: 7, d: 6, floors: 2, roof: 'cone', wall: 'coral', trim: 'cream', roofColor: 'midnight', window: 'round' }, interior: 'res2' },
  { id: 'res3', name: 'Quill Row', x: 40, z: -44, rot: -0.3, cfg: { w: 8, d: 6, roof: 'gable', wall: 'teal', trim: 'cream', roofColor: 'terracotta', chimney: true }, interior: 'res3' },
  // the inherited property
  { id: 'home', name: 'Brightwater House', x: 124, z: 44, rot: -2.3, cfg: { w: 10, d: 8, floors: 2, roof: 'gable', wall: 'teal', trim: 'cream', roofColor: 'rust', porch: true, chimney: true, seed: 5 }, interior: 'home', property: true },
  { id: 'workshop', name: 'Brightwater Workshop', x: 140, z: 30, rot: -2.0, cfg: { w: 9, d: 8, roof: 'barrel', wall: 'mustard', trim: 'midnight', roofColor: 'rust', window: 'round', sign: 'mustard', emblem: 'wrench', seed: 6 }, interior: 'workshop', property: true },
  // homes for sale (data/houses.js): bought on Borneo as the story opens up
  { id: 'seaview', name: 'Seaview Cottage', x: -116, z: 76, rot: 0, cfg: { w: 9, d: 7, roof: 'gable', wall: 'sky', trim: 'cream', roofColor: 'teal', window: 'round', porch: true, chimney: true, seed: 21 }, interior: 'seaview', property: true, listing: true },
  { id: 'meadow', name: 'Meadowlark Farmhouse', x: -110, z: 14, rot: 0, cfg: { w: 12, d: 9, floors: 2, roof: 'gable', wall: 'butter', trim: 'moss', roofColor: 'rust', porch: true, chimney: true, seed: 22 }, interior: 'meadow', property: true, listing: true },
  { id: 'manor', name: 'Hilltop Manor', x: -50, z: -66, rot: Math.PI / 2, cfg: { w: 15, d: 11, floors: 2, roof: 'dome', wall: 'ivory', trim: 'midnight', roofColor: 'plum', tower: true, porch: true, chimney: true, seed: 23 }, interior: 'manor', property: true, listing: true },
  { id: 'diner', name: 'Tidewater Kitchen', x: 2, z: 84, rot: Math.PI / 2, cfg: { w: 11, d: 8, roof: 'barrel', wall: 'mint', trim: 'teal', roofColor: 'coral', awning: 'coral', sign: 'teal', emblem: 'fish', counter: true, chimney: true, seed: 31 }, interior: 'diner' },
];

// Named places NPC schedules and contracts refer to. Building ids resolve to their work spot automatically.
export const PLACES = {
  plaza: [6, 10], park: [-20, 52], beach: [-10, 112], pier: [30, 116], meadow: [-118, 48], forestEdge: [96, -36], ruinsView: [-60, -100],
  raceStart: [56, 10], highmeadow: [-170, -110], cliffs: [-50, -140], forest: [150, -50], coast: [-70, 136], ruins: [-120, -176], island: [40, 218],
  home: [116, 52], lighthouse: [84, 136], commons: [47, 74],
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
  ['fountain', 6, 10, 0, {}], ['board', -8, -22, 0.1, {}], ['bench', -1, 26.4, Math.PI, {}], ['bench', 20, 22, Math.PI, {}], ['bench', -22, 54, 0.4, {}], ['bench', -16, 46, 2.4, { color: 'teal' }],
  ['lamppost', -9.6, 3.2, 0, {}], ['lamppost', 26, 4, Math.PI, {}], ['lamppost', 6, -4.7, 0, {}], ['lamppost', 6, 30, 0, {}], ['lamppost', 50, 6, 0, {}], ['lamppost', -46, 6, 0, {}], ['lamppost', 87.6, 10.4, 0, {}], ['lamppost', 4, 64, 0, {}], ['lamppost', 112, 40, 0, {}],
  ['planter', -4, -16, 0, { color: 'teal' }], ['planter', 18, -14, 0, { flower: 'butter' }], ['mailbox', 118, 36, 0, {}], ['mailbox', -6, -28, 0, {}],
  ['stall', -20, 14, 0.5, { color: 'mustard' }], ['raceFlag', 56, 12, 0, {}], ['signpost', -58, 10, 0, { arrows: ['moss', 'midnight', 'teal'] }], ['signpost', 61, -3, 0, {}], ['signpost', -17, -24.5, 0, { arrows: ['lilac', 'teal'] }],
  ['crate', -54, -2, 0, {}], ['crate', -53, -1, 0.3, { label: 'terracotta' }], ['barrel', -55.5, -1, 0, {}], ['barrel', 38, 28, 0, {}], ['crate', 52, 24, 0.5, {}],
  ['fence', 112, 58, -0.7, {}], ['fence', 116, 62, -0.7, {}], ['fence', 136, 58, 0.9, {}],
  ['pier', 30, 112, 0, { length: 22 }], ['lighthouse', 86, 140, 0, {}],
  ['tablet', -150, 34, 0.3, {}], ['column', -158, 40, 0, { h: 3, broken: true }], ['column', -142, 44, 0, { h: 4 }], ['column', -146, 28, 0, { h: 2.4, broken: true }], ['ruinArch', -154, 46, 0.4, {}],
  ['gate', -132, -198, 0, { lit: false }], ['column', -144, -184, 0, { h: 5 }], ['column', -120, -184, 0, { h: 5 }], ['column', -150, -172, 0, { h: 3, broken: true }], ['obelisk', -114, -170, 0.4, {}], ['ruinArch', -132, -170, 0, {}],
  ['obelisk', 40, 220, 0, { color: 'lilac' }], ['column', 46, 214, 0, { h: 3 }], ['bench', -93, -161.6, 0.5, {}],
  // quiet corners: a shepherd's rest on the high meadow, lookouts over the ruins and the cliffs, the lighthouse yard,
  // a woodcutter's pile at the forest edge and a picnic spot in the old meadow (spots checked clear of roads, trees and paths)
  ['bench', -169.5, -113, 1.07, { color: 'moss' }], ['picnicTable', -165.5, -112.5, 0.4, {}], ['telescope', -172.5, -108, 5.69, {}], ['signpost', -170.5, -107, 0.3, { arrows: ['moss', 'teal'] }], ['birdbath', -168, -107.5, 0, {}],
  ['bench', -59.5, -103, 0, {}], ['telescope', -62.5, -102, 5.3, {}], ['signpost', -62.5, -98, 0.2, { arrows: ['lilac', 'mustard'] }],
  ['bench', -53, -136.5, 5.82, { color: 'teal' }], ['telescope', -50, -135.5, 6.09, {}],
  ['bench', 90, 134.5, 0.59, { color: 'teal' }], ['barrel', 78.5, 139, 0, { color: 'clay' }], ['crate', 91, 138.5, 0.3, { label: 'teal' }], ['crate', 90, 131, 1.1, {}],
  ['crate', 91.5, -37, 0.5, { label: 'moss' }], ['barrel', 94.5, -40.5, 0, { color: 'moss' }], ['signpost', 92.5, -39, 2.4, { arrows: ['moss', 'terracotta'] }],
  ['picnicTable', -117.5, 45, 0.9, {}], ['birdbath', -120.5, 46, 0, {}],
  // a woodland rest stop in the deep forest by the road, and a seat at the ruins looking up at the arch
  ['bench', 147, -50.5, 6.22, { color: 'moss' }], ['picnicTable', 143, -47, 0.3, {}], ['signpost', 152, -47.5, 3.6, { arrows: ['moss', 'mustard'] }], ['crate', 153, -49.5, 0.8, { label: 'moss' }], ['barrel', 151, -53, 0, { color: 'moss' }],
  ['bench', -119.5, -179, 5.33, { color: 'lilac' }], ['signpost', -117, -175, 0.9, { arrows: ['lilac', 'teal'] }],
  // the cliff-top lookout, the pier's landward end and a picnic spot on the park lawn between the beds
  ['signpost', -51.5, -134, 2.8, { arrows: ['teal', 'butter'] }], ['birdbath', -42, -138.5, 0, {}],
  ['signpost', 22, 103, 0.4, { arrows: ['teal', 'coral'] }], ['bench', 40.5, 103.5, 6.14, { color: 'teal' }],
  ['picnicTable', -19.5, 49, 0.2, {}], ['birdbath', -23, 51, 0, {}], ['signpost', -19, 55, 5.9, { arrows: ['coral', 'moss'] }],
  // the top of the beach (sun parasols and deck chairs looking out to sea), a seat on the coast path, and a lookout on the island
  ['umbrella', -14.5, 101, 0, { color: 'coral' }], ['deckChair', -12, 100, 0.2, { color: 'coral' }], ['deckChair', -17, 102, -0.2, { color: 'teal' }], ['umbrella', -27, 107, 0, { color: 'teal' }],
  ['deckChair', 9.2, 111.0, 0.12, { color: 'coral' }], ['deckChair', 13.6, 110.6, -0.12, { color: 'teal' }], // by your beach hut
  ['barrel', -31, 107, 0, { color: 'clay' }], ['crate', -24, 104, 0.4, { label: 'coral' }],
  ['bench', -67, 110, 6.15, { color: 'teal' }], ['signpost', -60.5, 111.5, 0.6, { arrows: ['sky', 'mustard'] }],
  ['bench', 40.5, 211, 2.62, {}], ['telescope', 37.5, 212, 2.59, {}], ['birdbath', 37, 214.5, 0, {}],
];
// Town life: terraces, gardens, market, bunting and street trees, placed relative to the buildings they belong to.
{
  const B = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));
  const at = (id, lx, lz) => { const b = B[id], c = Math.cos(b.rot), s = Math.sin(b.rot); return [b.x + lx * c + lz * s, b.z - lx * s + lz * c]; };
  const near = (id, lx, lz, type, cfg = {}, dr = 0) => { const [x, z] = at(id, lx, lz); PROPS.push([type, x, z, B[id].rot + dr, cfg]); };
  const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  // plaza: water in the fountain, a ring of market stalls, masts, pennants and lamp strings
  PROPS.push(['fountainWater', 6, 10, 0, {}]);
  for (const [x, z, color] of [[15.35, 16.55, 'teal'], [11.27, 20.1, 'mustard'], [-4.0, 15.4, 'terracotta'], [-0.7, 19.2, 'lilac']]) PROPS.push(['stall', x, z, face(x, z, 6, 10), { color }]);
  const masts = [[-8.4, 13, 'teal'], [20.4, 13, 'mustard'], [-5.4, 21.8, 'coral'], [17.4, 21.8, 'teal']];
  for (const [x, z, color] of masts) {
    PROPS.push(['mast', x, z, 0, { color }]);
    PROPS.push(['bunting', 6, 10, 0, { y0: 3.3, to: [x - 6, 1.75, z - 10], sag: 0.7 }]);
  }
  const ring = [[-8.4, 13], [-5.4, 21.8], [17.4, 21.8], [20.4, 13]];
  for (let i = 0; i < ring.length - 1; i++) { const [ax, az] = ring[i], [bx, bz] = ring[i + 1]; PROPS.push(['bunting', ax, az, 0, { y0: 4.9, to: [bx - ax, 0, bz - az], sag: 0.8, bulbs: true, flags: false }]); }
  for (const [x, z] of [[-9.6, 3.2], [26, 4], [6, -4.7]]) PROPS.push(['bunting', 6, 10, 0, { y0: 3.3, to: [x - 6, 0.3, z - 10], sag: 0.9, bulbs: true, colors: ['cream', 'butter'] }]);
  for (const [x, z] of [[-9.5, 7], [21.5, 7], [-4, 0.5]]) PROPS.push(['flowerbed', x, z, face(x, z, 6, 10) + Math.PI / 2, { len: 2.4, colors: ['coral', 'butter', 'white'] }]);
  // Town Hall: flowerbeds by the steps, clipped hedges along the lawn
  near('hall', -4.6, 6.4, 'flowerbed', { len: 3, colors: ['coral', 'butter', 'lilac'] }); near('hall', 4.6, 6.4, 'flowerbed', { len: 3, colors: ['sky', 'white', 'lilac'] });
  near('hall', -8.2, 2, 'hedge', { len: 6, flower: 'white' }, Math.PI / 2); near('hall', 8.2, 2, 'hedge', { len: 6, flower: 'white' }, Math.PI / 2);
  // café + bakery terraces
  near('cafe', -3.6, 6.6, 'cafeTable', { shade: 'teal', chair: 'teal', cup: true }); near('cafe', 3.8, 6.4, 'cafeTable', { shade: 'teal', chair: 'cream' }); near('cafe', -6.6, 3.6, 'cafeTable', { shade: 'terracotta', chair: 'teal', cup: true });
  near('cafe', 5.6, 3.2, 'flowerbed', { len: 2, colors: ['butter', 'white'] }, Math.PI / 2);
  near('bakery', -3.1, 5.8, 'cafeTable', { shade: 'terracotta', chair: 'cream', cup: true }); near('bakery', 3.1, 5.8, 'cafeTable', { shade: 'mustard', chair: 'terracotta' });
  near('bakery', 4.6, 1.2, 'barrel', {}); near('bakery', -4.6, 0.6, 'crate', { label: 'mustard' });
  near('inn', -3.8, 5.6, 'flowerbed', { len: 2.4 }); near('inn', 3.8, 5.6, 'flowerbed', { len: 2.4, colors: ['sky', 'white'] }); near('inn', 0, -7.4, 'washline', { len: 4.4 });
  near('store', -3.4, 5.4, 'crate', { label: 'moss' }); near('store', -4.2, 6.2, 'crate', {}); near('store', 3.6, 5.6, 'barrel', { color: 'moss' });
  // somewhere to have supper outside the inn, a bench for Oona and Kit, and a crate of finds for the Professor
  near('inn', -5.2, 7.6, 'cafeTable', { shade: 'mustard', chair: 'teal', cup: true }); near('inn', 5.2, 7.6, 'cafeTable', { shade: 'terracotta', chair: 'cream' });
  near('garage', -8.3, 4.2, 'workbench', {}); near('museum', -3.6, 6.4, 'crate', { label: 'teal' });
  // cottages: picket front gardens, flowerbeds, washing out to dry
  for (const [id, cols, side] of [['res1', ['coral', 'butter'], 1], ['res2', ['lilac', 'white'], -1], ['res3', ['sky', 'butter', 'coral'], 1]]) {
    near(id, -2.65, 6.2, 'fence', {}); near(id, 2.65, 6.2, 'fence', {});
    near(id, -2.6, 4.7, 'flowerbed', { len: 2.2, wid: 0.9, colors: cols }); near(id, 2.6, 4.7, 'flowerbed', { len: 2.2, wid: 0.9, colors: cols.slice().reverse() });
    near(id, side * 6, 0, 'washline', { len: 3.6, colors: side > 0 ? ['white', 'sky', 'coral'] : ['butter', 'cream', 'teal'] }, Math.PI / 2);
  }
  // street trees in terracotta pots along the main street and the harbour road
  for (const [x, z, kind, seed] of [[-30, -7.5, 'round', 7], [-30, 7.5, 'blossom', 3], [34, -7.5, 'blossom', 9], [36, 8, 'round', 5], [46, -8, 'round', 11], [-5, 44, 'blossom', 13], [8, 46, 'round', 2], [-3, 58, 'round', 4], [10, 58, 'blossom', 6]]) PROPS.push(['streetTree', x, z, x * 0.7, { kind, seed, size: 0.7 }]);
  // the park and the pier
  PROPS.push(['flowerbed', -25, 48, 0.4, { len: 3, colors: ['coral', 'lilac', 'butter'] }], ['flowerbed', -14, 57, 0.4, { len: 3, colors: ['sky', 'white', 'butter'] }], ['hedge', -27, 56, 1.9, { len: 5, flower: 'coral' }]);
  PROPS.push(['barrel', 26.6, 108.5, 0, {}], ['barrel', 27.3, 107.6, 0, { color: 'clay' }], ['crate', 30.5, 110.5, 0.4, { label: 'teal' }], ['bench', 23.5, 106, 5.92, { color: 'teal' }]);
}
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

// Wildborough Community Park: a levelled green east of the harbour road with courts, an animal park and a playground.
export const COMMONS = {
  x: 56, z: 72, r: 34, hub: [47, 74], gate: [30, 79],
  tennis: { x: 66, z: 60, L: 11.9, W: 4.6 }, pickle: { x: 41, z: 58, L: 6.7, W: 3.05 },
  paddock: { x0: 56, x1: 78, z0: 78, z1: 92 }, swings: [40, 88], kiosk: [42.5, 69.5],
  golf: [85, 74], balloon: [25, 71], busk: [49, 78.6], agility: [58, 99.5], clear: [[92, 84, 15], [62, 99.5, 6], [73, 99.5, 6], [84, 99.5, 6], [91, 99.5, 4]],
  paths: { park_in: [[16, 84], [30, 79], [47, 74]], park_courts: [[47, 74], [50, 65]], park_farm: [[47, 74], [55.5, 85]], park_play: [[47, 74], [42, 85]], park_golf: [[47, 74], [78, 74.5], [83, 80]], park_agility: [[47, 74], [51, 86], [56, 97]] },
  // paved or fenced rectangles where grass shouldn't grow: [cx, cz, hx, hz]
  bare: [[66, 60, 15, 8], [41, 58, 9.2, 5.4], [67, 85, 11, 7], [92, 84.3, 7.5, 10.7], [74.5, 99.5, 17.5, 3.4]],
};
PROPS.push(
  ['bench', 50.5, 69.6, 0, {}], ['bench', 60, 69.6, 0, { color: 'teal' }], ['bench', 72, 69.6, 0, {}], ['bench', 41, 65.2, 0, { color: 'teal' }], ['bench', 53, 77.5, Math.PI / 2 + 0.6, {}], ['bench', 36, 84, Math.PI / 2, { color: 'coral' }],
  ['lamppost', 33, 76, 0, {}], ['lamppost', 49, 71, 0, {}], ['lamppost', 54, 76.5, 0, {}], ['lamppost', 80, 70, 0, {}], ['lamppost', 45, 91, 0, {}],
  ['streetTree', 36, 70, 0, {}], ['streetTree', 30, 66, 0, { color: 'rose' }], ['streetTree', 50, 94, 0, {}], ['streetTree', 83, 76, 0, { color: 'rose' }], ['streetTree', 28, 88, 0, {}], ['streetTree', 52, 49, 0, {}],
  ['flowerbed', 44, 75.5, 0.3, { len: 3, colors: ['coral', 'butter', 'white'] }], ['flowerbed', 34, 81.5, -0.3, { len: 3, colors: ['sky', 'lilac', 'white'] }],
  ['hedge', 30, 60, Math.PI / 2, { len: 6, flower: 'coral' }], ['hedge', 47, 50.5, 0, { len: 6 }], ['hedge', 84, 64, Math.PI / 2, { len: 6, flower: 'butter' }],
);
