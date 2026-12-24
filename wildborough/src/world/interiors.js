// Interiors live far from the map as enclosed rooms. Entering moves a player's location;
// the other player keeps playing outdoors with their own split view.
import * as THREE from 'three';
import { M, glowM, roomGlass } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, bakeStatic, lathe, cached } from '../gen/geo.js';
import { createProp } from '../gen/props.js';
import { createVehicle } from '../gen/vehicle.js';
import { INTERIOR_ORIGIN, BUILDINGS } from './layout.js';
import { firstName } from '../core/names.js';

// hand-tuned colliders [half width, half depth, height]; anything else gets one measured from its shape
const COLL = { bed: [0.85, 1.15, 0.7], sofa: [1.05, 0.5, 0.9], table: [0.75, 0.75, 0.85], shelf: [0.75, 0.25, 2], stove: [0.55, 0.4, 1], cabinet: [0.65, 0.35, 1.9], counter: [1.25, 0.4, 1.1], workbench: [1.15, 0.55, 1.1], board: [1.1, 0.3, 2.5], crate: [0.45, 0.45, 0.75], barrel: [0.45, 0.45, 0.95], researchDesk: [0.95, 0.5, 1.2], tablet: [0.8, 0.3, 2.3], column: [0.55, 0.55, 3], breadOven: [0.75, 0.48, 1.6], coldCase: [0.7, 0.4, 1.2], teaUrn: [0.55, 0.35, 1.2], fireplace: [0.85, 0.32, 1.6], piano: [0.8, 0.32, 1.4], diningTable: [1.2, 0.55, 0.8], crateShelf: [0.34, 0.24, 1.6], bookcase: [0.68, 0.24, 2], trophyCase: [0.68, 0.24, 1.6], harvestBasket: [0.35, 0.35, 0.6] };
const _bb = new THREE.Box3();
const SHADE = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const PI = Math.PI, pick = (a) => a[Math.floor(Math.random() * a.length)];

// Interior definitions: size, palette and furniture [type, x, z, rot, cfg]. Slots are filled by construction/decor.
export const INTERIORS = {
  home: { name: 'Brightwater House', w: 14, d: 11, h: 4.4, wall: 'cream', floor: 'clay', trim: 'teal',
    furniture: [['bed', -5, -3.6, 0, { color: 'teal' }], ['bed', -2.6, -3.6, 0, { color: 'terracotta' }], ['sofa', 3.5, 1.5, Math.PI, { color: 'mustard' }], ['rug', 3.5, 0, 0, {}], ['table', 3.5, -1.2, 0, {}], ['shelf', 6.2, -4.6, 0, {}], ['stove', -6, 2.6, Math.PI / 2, {}], ['lamp', 6, 2.8, 0, {}], ['plant', -6.2, 4.4, 0, {}], ['cabinet', 0.5, -4.9, 0, { color: 'midnight' }], ['chair', 2.6, -1.8, 0.5, {}], ['chair', 4.4, -1.8, -0.5, {}], ['painting', -4, -5.35, 0, { color: 'sky', y: 2.2 }], ['cabinet', -6.3, -1.0, Math.PI / 2, { color: 'teal' }], ['chest', -6.3, 0.85, Math.PI / 2, { color: 'mustard' }]],
    decorSlots: [[6.2, 1.85, -4.5], [5.7, 1.35, -4.5], [6.6, 0.85, -4.5], [-6.6, 1.2, 0], [0.9, 1.9, -4.8], [-0.2, 1.9, -4.8], [3.2, 0.84, -1.2], [3.8, 0.84, -1.2], [-6.3, 1.82, -1.35], [-6.3, 1.82, -0.65]],
    spots: { desk: [0.5, -3.8], bed: [-3.8, -2.2], mantel: [6, -3.4], stove: [-4.8, 2.6], wardrobe: [-5.2, -1.0], pantry: [-5.3, 0.85] } },
  workshop: { name: 'Brightwater Workshop', w: 16, d: 12, h: 5, wall: 'butter', floor: 'slate', trim: 'midnight',
    furniture: [['workbench', -4.5, -4.8, 0, {}], ['shelf', 6.5, -5.2, 0, {}], ['crate', 6.8, 4.2, 0.3, {}], ['crate', 5.8, 4.95, 0, { label: 'mustard' }], ['barrel', -7, 4.8, 0, {}], ['board', 0, -5.4, 0, {}],
      // lived-in bits: the workshop gets used, not just furnished
      ['wallShelf', -7.95, -1.2, PI / 2, { y: 2.1 }], ['wallClock', 3.2, -5.95, 0, { y: 3.4, color: 'midnight' }], ['pennant', -4.5, -5.95, 0, { y: 3.6 }], ['painting', 7.95, 0, -PI / 2, { y: 2.4, color: 'mustard' }],
      ['coatRack', -2.4, 5.3, 0, {}], ['reedBasket', -5.9, 5.1, 0, {}], ['stumpStool', -6.1, 3.7, 0, {}], ['pebbleRug', -1, 0.6, 0, {}], ['crateShelf', -7.55, -3.6, PI / 2, {}]],
    slots: { researchDesk: [4, -1.5, 0], fabricator: [-5.5, 1.5, Math.PI / 2], forge: [4.6, 2.7, -Math.PI / 2] },
    spots: { bench: [-4.5, -3.4], board: [0, -4.2], researchDesk: [4, -0.2], fabricator: [-4.1, 1.5], forge: [2.9, 2.7], staff: [1, 0.6] } },
  cafe: { name: 'The Teacup Café', w: 12, d: 9, h: 4, wall: 'cream', floor: 'teal', trim: 'terracotta',
    furniture: [['counter', 0, -3, 0, { top: 'teal' }], ['table', -3.5, 1.5, 0, { color: 'cream' }], ['table', 3.5, 1.5, 0, { color: 'cream' }], ['chair', -4.5, 1.8, 1.2, {}], ['chair', -2.5, 1.8, -1.2, {}], ['chair', 4.5, 1.8, -1.2, {}], ['chair', 2.5, 1.8, 1.2, {}], ['shelf', 0, -4.2, 0, {}], ['plant', 5.2, -3.6, 0, {}], ['lamp', -5.2, -3.6, 0, {}],
      ['coldCase', -2.9, -3.0, 0, {}], ['teaUrn', 2.9, -3.0, 0, { color: 'teal' }], ['menuBoard', -2.6, -4.45, 0, { y: 2.5, color: 'teal' }], ['wallClock', 2.6, -4.45, 0, { y: 2.9, color: 'terracotta' }], ['candles', -3.5, 1.5, 0, { y: 0.78 }], ['teaSet', 3.5, 1.5, 0, { y: 0.78 }], ['roundRug', 0, 2, 0, { color: 'terracotta' }], ['coatRack', 5.3, 3.7, 0, {}], ['artSea', -5.95, 0.5, PI / 2, { y: 2.3 }]],
    keepers: [[0, -3.65, 0]], seats: [[-4.5, 1.8, 1.2, null], [-2.5, 1.8, -1.2, null], [2.5, 1.8, 1.2, null], [4.5, 1.8, -1.2, null]],
    sitLines: ['Two cups, one table, nowhere to be.', 'The café hums around you. Somebody laughs at the counter.', 'Teddy\'s radio plays something slow.'],
    spots: { counter: [0, -1.8] } },
  store: { name: 'Fennel & Co.', w: 12, d: 9, h: 4, wall: 'butter', floor: 'clay', trim: 'moss',
    furniture: [['counter', 0, -2.6, 0, { top: 'moss' }], ['shelf', -4, -4.2, 0, { seed: 4 }], ['shelf', 4, -4.2, 0, { seed: 9 }], ['shelf', -5.5, 1, Math.PI / 2, { seed: 5 }], ['crate', 4.5, 2.5, 0.4, {}], ['barrel', 5.2, 3.6, 0, {}], ['plant', -5, 3.5, 0, {}],
      ['crateShelf', 0, -4.2, 0, {}], ['harvestBasket', 2.3, -2.6, 0, {}], ['reedBasket', -2.2, -2.2, 0, {}], ['wallClock', 1.6, -4.45, 0, { y: 2.9, color: 'moss' }], ['menuBoard', -5.95, 0, PI / 2, { y: 2.4, color: 'moss' }], ['coatRack', -5.3, -3.6, 0, {}], ['stripeRug', 0, 1.5, 0, {}], ['pumpkinStack', 3.4, 3.4, 0, {}]],
    keepers: [[0, -3.3, 0]],
    spots: { counter: [0, -1.4] } },
  hall: { name: 'Town Hall', w: 14, d: 10, h: 5, wall: 'ivory', floor: 'midnight', trim: 'mustard',
    furniture: [['counter', 0, -3.2, 0, { top: 'midnight', color: 'cream' }], ['painting', -4, -4.85, 0, { color: 'mustard', y: 2.5 }], ['painting', 2.8, -4.85, 0, { color: 'moss', y: 2.6 }], ['board', 4.7, -4.55, 0, {}], ['bench', 0, 0.6, PI, { color: 'midnight' }], ['bench', -5, 2, Math.PI / 2, {}], ['bench', 5, 2, -Math.PI / 2, {}], ['plant', -6, -4, 0, {}], ['plant', 6, -4, 0, {}],
      ['bookcase', -6.75, -1.4, PI / 2, {}], ['trophyCase', 6.75, -1.4, -PI / 2, {}], ['wallClock', 0, -4.95, 0, { y: 3.6, color: 'midnight' }], ['pennant', 0, -4.95, 0, { y: 4.4, color: 'mustard' }], ['roundRug', 0, -0.9, 0, { color: 'mustard' }], ['writingDesk', -2.9, -4.1, 0, {}], ['globeStand', 2.8, -4.2, 0, {}]],
    keepers: [[0, -3.9, 0]], seats: [[-5, 2, PI / 2, null], [5, 2, -PI / 2, null], [-0.5, 0.6, PI, null], [0.5, 0.6, PI, null]],
    sitLines: ['The Town Hall clock ticks. Somewhere upstairs a stamp goes thunk.', 'You sit like two people waiting for the Mayor. Nobody is.'],
    spots: { desk: [0, -2] } },
  seaview: { name: 'Seaview Cottage', w: 16, d: 12, h: 4.4, wall: 'sky', floor: 'sand', trim: 'teal', house: true, wallPat: 'stripes', floorPat: 'planks',
    furniture: [['bed', -6, -4.3, 0, { color: 'sky' }], ['bed', -3.4, -4.3, 0, { color: 'coral' }], ['sofa', 3.5, 1.5, Math.PI, { color: 'teal' }], ['rug', 3.5, 0, 0, { color: 'teal' }], ['lamp', 6.8, 4.6, 0, {}], ['plant', -7.1, 5.2, 0, {}],
      ['sideTable', -4.7, -4.9, 0, {}], ['tableLamp', -4.7, -4.9, 0, { y: 0.63 }], ['bookcase', 6.3, -5.7, 0, { color: 'teal' }], ['artSea', 0.6, -5.95, 0, { y: 2.3 }], ['wallClock', -4.7, -5.95, 0, { y: 3.0, color: 'teal' }], ['windowSeat', 7.55, -3, -PI / 2, {}], ['coatRack', -7.2, 3.7, 0, {}]],
    seats: [[7.35, -3, -PI / 2, null]],
    spots: { bed: [-4.7, -2.9] } },
  meadow: { name: 'Meadowlark Farmhouse', w: 19, d: 14, h: 5, wall: 'butter', floor: 'honey', trim: 'moss', house: true, wallPat: 'wainscot', floorPat: 'planks',
    furniture: [['bed', -7.5, -5.3, 0, { color: 'moss' }], ['bed', -4.9, -5.3, 0, { color: 'mustard' }], ['stove', -8.6, 3.5, Math.PI / 2, {}], ['table', 3, -1, 0, { color: 'honey' }], ['chair', 2, -1.8, 0.4, {}], ['chair', 4, -1.8, -0.4, {}], ['sofa', 5, 3, Math.PI, { color: 'sage' }], ['rug', 5, 1.6, 0, { color: 'moss' }], ['lamp', 8.6, 5.8, 0, {}], ['plant', -8.6, 6.2, 0, {}],
      ['sideTable', -6.2, -6.0, 0, {}], ['tableLamp', -6.2, -6.0, 0, { y: 0.63 }], ['bookcase', 3, -6.7, 0, {}], ['artHills', -1, -6.95, 0, { y: 2.6 }], ['wallClock', 6.8, -6.95, 0, { y: 3.2, color: 'moss' }], ['windowSeat', 9.05, -3.5, -PI / 2, {}], ['harvestBasket', -8.5, 1.7, 0, {}], ['barrel', 8.7, -6.3, 0, {}], ['coatRack', -8.6, 4.9, 0, {}]],
    seats: [[8.85, -3.5, -PI / 2, null]],
    spots: { bed: [-6.2, -3.9], stove: [-7.4, 3.5] } },
  manor: { name: 'Hilltop Manor', w: 24, d: 16, h: 5.6, wall: 'ivory', floor: 'rust', trim: 'mustard', house: true, wallPat: 'damask', floorPat: 'herringbone',
    furniture: [['bed', -10, -6.3, 0, { color: 'plum' }], ['bed', -7.4, -6.3, 0, { color: 'midnight' }], ['shelf', 9, -7.6, 0, {}], ['painting', 0, -7.85, 0, { color: 'plum', y: 2.6 }], ['sofa', 4, 2, Math.PI, { color: 'plum' }], ['rug', 4, 0.5, 0, { color: 'plum' }], ['table', 4, -2, 0, { color: 'cream' }], ['lamp', 11, 7, 0, {}], ['lamp', -11, 7, 0, {}], ['plant', 11, -6.8, 0, {}],
      ['sideTable', -8.7, -7.0, 0, {}], ['tableLamp', -8.7, -7.0, 0, { y: 0.63 }], ['bookcase', -3.4, -7.7, 0, { color: 'plum' }], ['bookcase', 3.4, -7.7, 0, { color: 'plum' }], ['wallClock', 0, -7.95, 0, { y: 4.3, color: 'mustard' }], ['piano', 11.4, -2.4, -PI / 2, {}], ['fireplace', -11.6, 1.5, PI / 2, {}], ['roundRug', -9.6, 1.5, 0, { color: 'plum' }], ['globeStand', 8.6, -6.6, 0, {}], ['coatRack', -11.3, 5.6, 0, {}]],
    seats: [[-9.6, 0.5, -PI / 2, 'armchair'], [-9.6, 2.5, -PI / 2, 'armchair']],
    spots: { bed: [-8.7, -4.9] } },
  diner: { name: 'Tidewater Kitchen', w: 16, d: 12, h: 4.4, wall: 'cream', floor: 'sand', trim: 'teal',
    furniture: [['plant', -7.2, 5.2, 0, { color: 'teal' }], ['plant', 7.2, 5.2, 0, {}], ['lamp', -7.2, 2.2, 0, {}]],
    spots: {} },
  museum: { name: 'Marrow Archive', w: 14, d: 11, h: 5, wall: 'lilac', floor: 'midnight', trim: 'mustard',
    furniture: [['researchDesk', 0, -4, 0, {}], ['shelf', -5.5, -4.6, 0, {}], ['shelf', 5.5, -4.6, 0, {}], ['tablet', -3.3, -4.5, 0, { y: 0.05 }], ['column', 3.3, -4.5, 0, { h: 2 }], ['lamp', -6, 4.5, 0, {}], ['rug', 0, 1, 0, { color: 'plum', color2: 'mustard' }]],
    keepers: [[0, -2.9, PI]],
    spots: { desk: [0, -2.8], display: [5, 3.4] } },
  // the rest of the town's shopfronts, opened up (same buildings you could only knock at before)
  bakery: { name: 'Crumb Bakery', w: 12, d: 9, h: 4, wall: 'blush', floor: 'honey', trim: 'cream', open: [6, 18],
    furniture: [['counter', 0, -1.6, 0, { top: 'cream', color: 'blush' }], ['coldCase', -2.9, -1.6, 0, {}], ['teaUrn', 2.7, -1.6, 0, { color: 'terracotta' }], ['breadOven', -3.4, -3.95, 0, {}], ['crateShelf', 2.05, -4.2, 0, {}], ['crateShelf', 3.5, -4.2, 0, {}], ['harvestBasket', 4.6, -4.0, 0, {}],
      ['menuBoard', 0, -4.45, 0, { y: 2.4, color: 'terracotta' }], ['wallClock', 2.9, -4.45, 0, { y: 2.9, color: 'terracotta' }], ['pennant', -0.4, -4.45, 0, { y: 3.4 }],
      ['table', -3, 2, 0, { color: 'cream' }], ['table', 2.8, 2.2, 0, { color: 'cream' }], ['fruitBowl', -3, 2, 0, { y: 0.78 }], ['candles', 2.8, 2.2, 0, { y: 0.78 }], ['plant', 5.2, 3.6, 0, {}], ['reedBasket', -5.2, 3.6, 0, {}], ['roundRug', 0, 2.3, 0, { color: 'terracotta' }]],
    keepers: [[0, -2.55, 0]], seats: [[-4, 2, PI / 2], [-2, 2, -PI / 2], [1.8, 2.2, PI / 2], [3.8, 2.2, -PI / 2]],
    sitLines: ['Warm bread smell. Crumbs everywhere. Nobody minds.', 'Bettina hums at the oven. The window steams up.', 'You split a bun down the middle, very fairly.'],
    spots: { counter: [0, -0.6] } },
  inn: { name: 'Driftwood Inn', w: 16, d: 12, h: 5, wall: 'sky', floor: 'honey', trim: 'ivory', always: true,
    furniture: [['counter', -4, -3.6, 0, { top: 'midnight', color: 'ivory' }], ['bookcase', 6.3, -5.7, 0, {}], ['fireplace', -7.6, 2, PI / 2, {}], ['roundRug', -5.4, 2, 0, { color: 'teal' }], ['diningTable', 3.5, 1.5, 0, {}], ['candles', 3.5, 1.5, 0, { y: 0.8 }],
      ['piano', 7.4, -2.4, -PI / 2, {}], ['coatRack', -7.2, 5.2, 0, {}], ['plant', 7.2, 5.2, 0, {}], ['wallClock', -4, -5.95, 0, { y: 3.1, color: 'midnight' }], ['artSea', 1.6, -5.95, 0, { y: 2.4 }], ['artHills', -0.8, -5.95, 0, { y: 2.4 }], ['stripeRug', 0, 4.2, 0, {}], ['lanternString', 0, -5.9, 0, { y: 4.2 }],
      ['windowSeat', 7.55, 3.5, -PI / 2, {}], ['sideTable', 7.4, 1.8, 0, {}], ['tableLamp', 7.4, 1.8, 0, { y: 0.63 }], ['barCart', 4.8, 5.4, PI, {}]],
    keepers: [[-4, -4.55, 0]], seats: [[-5.6, 1.0, -PI / 2, 'armchair'], [-5.6, 3.0, -PI / 2, 'armchair'], [2.6, 0.55, 0], [4.4, 0.55, 0], [2.6, 2.45, PI], [4.4, 2.45, PI], [7.35, 3.5, -PI / 2, null]],
    sitLines: ['The fire pops. Marlo pretends not to listen to the travellers\' stories.', 'A long day, a soft chair, a crackling fire.', 'Somebody upstairs is practising the same three notes.', 'Rain on the window, and a cushion that fits just right.'],
    spots: { book: [-2.2, -2.7], counter: [-4, -2.6] } },
  garage: { name: "Oona's Motors", w: 16, d: 12, h: 5.5, wall: 'mustard', floor: 'slate', trim: 'midnight', open: [8, 19],
    furniture: [['workbench', -5, -5.0, 0, {}], ['workbench', 0.5, -5.0, 0, {}], ['radio', 1.2, -5.0, 0, { y: 0.95 }], ['crateShelf', 7.55, -4.2, -PI / 2, {}], ['crateShelf', 7.55, -2.8, -PI / 2, {}], ['board', 4.4, -5.6, 0, {}], ['trophyCase', -7.6, -1.5, PI / 2, {}],
      ['barrel', -7.2, 4.8, 0, {}], ['barrel', -6.4, 5.2, 0, {}], ['crate', 6.8, 4.4, 0.3, {}], ['crate', 5.8, 5.1, 0, { label: 'mustard' }], ['wallClock', -2.2, -5.95, 0, { y: 3.4, color: 'rust' }], ['pennant', 4.4, -5.95, 0, { y: 4.1, color: 'rust' }], ['coatRack', 7.2, 2.2, 0, {}]],
    keepers: [[-5, -3.85, PI], [0.5, -3.85, PI], [-6.4, -1.5, -PI / 2]], seats: [[6.9, 0.8, -PI / 2, 'bench']],
    sitLines: ['The smell of oil and old tea. Oona whistles under the old coupe. It has not moved in years.', 'A spanner drops somewhere. Somebody says a word.'],
    spots: { board: [4.4, -4.6], trophies: [-6.4, -1.5] } },
  depot: { name: 'Courier Depot', w: 12, d: 10, h: 4.4, wall: 'coral', floor: 'clay', trim: 'cream', open: [7, 19],
    furniture: [['counter', 0, -2.2, 0, { top: 'rust', color: 'cream' }], ['parcel', 0.7, -2.2, 0, { y: 1.0 }], ['parcel', -0.6, -2.2, 0.4, { y: 1.0 }], ['crateShelf', -4.9, -4.6, 0, {}], ['crateShelf', 4.9, -4.6, 0, {}], ['board', 2.8, -4.7, 0, {}],
      ['crate', -5, 3.6, 0.2, {}], ['crate', -4.0, 4.2, 0, { label: 'mustard' }], ['barrel', 5.2, 3.8, 0, {}], ['wallClock', -1.6, -4.95, 0, { y: 2.9, color: 'rust' }], ['artHills', -3.2, -4.95, 0, { y: 2.3 }], ['pennant', 0.2, -4.95, 0, { y: 3.5, color: 'coral' }], ['plant', 5.3, 2.0, 0, {}]],
    keepers: [[0, -3.2, 0]], seats: [[-5.35, 1.0, PI / 2, 'bench']],
    sitLines: ['Parcels thump onto shelves. You both pretend to be waiting for one.'],
    spots: { board: [2.8, -3.7] } },
  // the three homes in town: knock in the evening, and if you're on good terms (Neighbour or better), you're asked in
  res1: { name: 'Holloway House', w: 12, d: 9, h: 4, wall: 'sage', floor: 'honey', trim: 'cream', visit: true,
    furniture: [['stove', 5.55, -3.0, -PI / 2, {}], ['cookPot', 5.55, -2.75, 0, { y: 0.92 }], ['fireplace', -5.6, 0.8, PI / 2, {}], ['roundRug', -3.8, 0.8, 0, { color: 'rust' }], ['bookcase', 3.6, -4.2, 0, {}], ['writingDesk', 0.6, -3.95, 0, {}], ['globeStand', -1.2, -4.0, 0, {}], ['deskTank', 0.2, -3.95, 0, { y: 0.78 }],
      ['artHills', -2.8, -4.45, 0, { y: 2.3 }], ['wallClock', 1.6, -4.45, 0, { y: 2.9, color: 'rust' }], ['table', 3.3, 1.6, 0, { color: 'honey' }], ['teaSet', 3.3, 1.6, 0, { y: 0.78 }], ['coatRack', 5.3, 3.6, 0, {}], ['plant', -5.3, 3.6, 0, {}], ['photoFrame', 0.9, -3.95, 0, { y: 0.78 }],
      ['dresser', 5.6, -0.8, -PI / 2, {}], ['pottedTree', -5.3, -3.6, 0, {}], ['wallShelf', 5.95, 0.2, -PI / 2, { y: 2.1 }], ['knitRug', 3.3, 1.6, 0, {}]],
    seats: [[-4.0, -0.4, -PI / 2 - 0.3, 'armchair'], [-4.0, 2.0, -PI / 2 + 0.3, 'armchair'], [2.3, 1.6, PI / 2], [4.3, 1.6, -PI / 2]],
    sitLines: ['The Mayor\'s clock is five minutes fast. "On purpose," says Hollis.', 'Agnes unrolls an old survey map across your knees.', 'Rosalind\'s fish tank bubbles. One of them is definitely watching you.'] },
  res2: { name: 'Pell Cottage', w: 12, d: 9, h: 4, wall: 'coral', floor: 'slate', trim: 'cream', visit: true,
    furniture: [['stove', -5.5, 1.6, PI / 2, {}], ['cookPot', -5.5, 1.85, 0, { y: 0.92, color: 'mustard' }], ['workbench', -3.6, -3.95, 0, {}], ['radio', -3.0, -3.95, 0, { y: 0.95 }], ['trophyCase', 3.6, -4.2, 0, {}], ['pennant', 3.6, -4.45, 0, { y: 2.9, color: 'rust' }], ['birdcage', 5.3, -2.0, 0, {}], ['plantStand', -5.3, 3.5, 0, {}],
      ['sectional', 3.2, 2.6, PI, { color: 'teal' }], ['stripeRug', 3.2, 1.2, 0, {}], ['crateShelf', -5.55, -1.2, PI / 2, {}], ['table', -2.6, 1.6, 0, { color: 'cream' }], ['fruitBowl', -2.6, 1.6, 0, { y: 0.78 }], ['artSea', 0.6, -4.45, 0, { y: 2.3 }],
      ['pottedTree', 5.3, 3.7, 0, {}], ['wallClock', -1.4, -4.45, 0, { y: 2.9, color: 'cream' }], ['reedBasket', -4.4, 3.8, 0, {}], ['wallShelf', -5.95, 0.3, PI / 2, { y: 2.1 }]],
    seats: [[-3.6, 1.6, PI / 2], [-1.6, 1.6, -PI / 2], [2.4, 2.25, PI, null], [4.0, 2.25, PI, null]],
    sitLines: ['Oona has taken the toaster apart "to see". It is in several pieces on the table.', 'Dash tells you about the time he nearly won. Again.', 'Sable\'s bird hops along its perch and chirps at you, curious.'] },
  res3: { name: 'Quill Row', w: 12, d: 9, h: 4, wall: 'teal', floor: 'clay', trim: 'cream', visit: true,
    furniture: [['stove', 5.55, -3.2, -PI / 2, {}], ['cookPot', 5.55, -2.95, 0, { y: 0.92, color: 'teal' }], ['craftTable', -3.6, -3.9, 0, {}], ['bookcase', 3.6, -4.2, 0, {}], ['gramophone', 1.0, -3.55, 0, {}], ['monstera', -5.3, 3.5, 0, {}], ['wallPlanter', -1.4, -4.45, 0, { y: 2.2 }], ['clayPlanter', 5.3, 3.5, 0, {}], ['plantStand', 5.3, -1.6, 0, {}],
      ['sofa', 2.8, 2.7, PI, { color: 'mustard' }], ['roundRug', 2.8, 1.4, 0, { color: 'teal' }], ['diningTable', -2.6, 1.4, 0, {}], ['teaSet', -2.6, 1.4, 0, { y: 0.8 }], ['wallClock', 3.6, -4.45, 0, { y: 2.9, color: 'mustard' }],
      ['coatRack', -5.3, 1.6, 0, {}], ['pouf', 4.5, 0.6, 0, {}], ['artSpires', 5.95, 0.2, -PI / 2, { y: 2.3 }], ['wallShelf', -5.95, -0.4, PI / 2, { y: 2.1 }]],
    seats: [[-3.4, 0.45, 0], [-1.8, 0.45, 0], [-3.4, 2.35, PI], [-1.8, 2.35, PI], [2.2, 2.3, PI, null], [3.4, 2.3, PI, null]],
    sitLines: ['Teddy brought the good teapot home. "Don\'t tell the café."', 'Kit shows you a gadget that does nothing yet. "Yet," Kit says.', 'Everything in here is growing. Juno talks to the ferns.'] },
};
// Round 45: the small things that make each room look used. Kept apart from the layouts above so the big furniture
// stays easy to read; counter-top and wall pieces carry a y and so never block the floor.
const DETAIL = {
  workshop: [['toolBoard', -4.5, -5.95, 0, { y: 2.35 }], ['oilCans', -5.3, -4.8, 0, { y: 0.95 }], ['handTrolley', 4.3, 4.9, 0.5, {}], ['wallSconce', 7.95, 2.2, -PI / 2, { y: 3.3 }]],
  cafe: [['cakeStand', 0.95, -3.0, 0, { y: 1.0 }], ['mugRow', -0.95, -2.95, 0, { y: 1.0 }], ['barStool', -1.6, -2.1, 0, {}], ['barStool', 1.6, -2.1, 0, { color: 'teal' }], ['hangingPlant', 5.95, 0, -PI / 2, { y: 2.7 }],
    ['wallSconce', -4.6, -4.45, 0, { y: 2.5 }], ['wallSconce', 4.6, -4.45, 0, { y: 2.5 }], ['aBoard', -2.2, 3.8, 0.25, {}], ['umbrellaStand', 4.5, 4.0, 0, {}]],
  store: [['cashTill', -0.9, -2.6, 0, { y: 1.0, color: 'moss' }], ['shopScale', 0.9, -2.6, 0, { y: 1.0 }], ['produceCrate', -3.2, 3.1, 0, {}], ['produceCrate', 1.9, 3.5, 0, { colors: ['sage', 'coral', 'butter'] }], ['seedRack', 5.2, -1.5, 0, {}],
    ['newsRack', 5.95, 0, -PI / 2, { y: 2.0 }], ['flourSacks', 5.0, 0.9, -0.4, {}]],
  hall: [['flagStand', -1.7, -4.5, 0, {}], ['flagStand', 1.7, -4.5, 0, { color: 'mustard', color2: 'midnight' }], ['wallSconce', -6.95, 0.4, PI / 2, { y: 2.9 }], ['wallSconce', 6.95, 0.4, -PI / 2, { y: 2.9 }], ['umbrellaStand', 2.4, 4.4, 0, { color: 'midnight' }], ['newsRack', -6.95, 0.6, PI / 2, { y: 1.7 }]],
  museum: [['ropePosts', -3.3, -3.5, 0, {}], ['ropePosts', 3.3, -3.5, 0, {}], ['wallSconce', -6.95, 0, PI / 2, { y: 3.0, color: 'violetGlow' }], ['wallSconce', 6.95, 0, -PI / 2, { y: 3.0, color: 'violetGlow' }], ['flagStand', 6.2, 4.6, 0, { color: 'plum', color2: 'mustard' }]],
  bakery: [['breadBasket', 0.95, -1.6, 0, { y: 1.0 }], ['cakeStand', -0.95, -1.6, 0, { y: 1.0, color: 'butter' }], ['coolingRack', -1.5, -4.05, 0, {}], ['flourSacks', 5.0, -2.2, 0.3, {}], ['apronHooks', -5.95, 0, PI / 2, { y: 2.3 }],
    ['aBoard', -1.6, 3.9, -0.2, { color: 'moss' }], ['hangingPlant', 5.95, 0, -PI / 2, { y: 2.7, color: 'cream' }], ['jarRow', 2.75, -4.2, 0, { y: 1.5 }]],
  inn: [['keyRack', -2.3, -5.95, 0, { y: 2.3 }], ['cashTill', -3.1, -3.6, 0, { y: 1.0 }], ['luggage', -2.6, 5.2, 0.3, {}], ['firewood', -7.5, 0.1, PI / 2, {}], ['umbrellaStand', -6.4, 5.4, 0, { color: 'midnight' }], ['wallSconce', 7.95, 0, -PI / 2, { y: 3.0 }], ['mugRow', -4.9, -3.6, 0, { y: 1.0 }]],
  garage: [['toolBoard', -5, -5.95, 0, { y: 2.4, color: 'bone' }], ['toolBoard', 0.5, -5.95, 0, { y: 2.4, color: 'bone' }], ['oilCans', -0.3, -5.0, 0, { y: 0.95 }], ['oilCans', -5.8, -5.0, 0, { y: 0.95, color: 'teal' }], ['tyreStack', 7.0, -1.2, 0, {}], ['tyreStack', -7.1, 2.8, 0, { color: 'mustard' }], ['handTrolley', 3.4, 5.0, -0.5, {}]],
  depot: [['pigeonholes', -2.7, -4.75, 0, {}], ['parcelPile', 3.3, 3.7, 0.3, {}], ['handTrolley', -2.5, 2.9, 0.7, {}], ['shopScale', -1.2, -2.2, 0, { y: 1.0 }], ['newsRack', 5.95, -0.3, -PI / 2, { y: 2.0 }], ['parcelPile', -5.0, -2.4, 1.2, {}]],
  res1: [['firewood', -5.5, 2.6, PI / 2, {}], ['umbrellaStand', 4.3, 4.0, 0, { color: 'moss' }], ['hangingPlant', -4.7, -4.45, 0, { y: 2.8 }], ['wallSconce', 5.0, -4.45, 0, { y: 2.6 }]],
  res2: [['toolBoard', -3.6, -4.45, 0, { y: 2.2 }], ['oilCans', -4.3, -3.95, 0, { y: 0.95 }], ['tyreStack', -5.2, -3.2, 0, {}], ['umbrellaStand', -2.9, 4.0, 0, { color: 'coral' }]],
  res3: [['hangingPlant', 0.2, -4.45, 0, { y: 2.9 }], ['hangingPlant', 5.2, -4.45, 0, { y: 2.9, color: 'mustard' }], ['seedRack', -5.2, -2.7, 0, {}], ['jarRow', -5.75, -0.4, PI / 2, { y: 2.2 }]],
};
for (const k in DETAIL) INTERIORS[k].furniture.push(...DETAIL[k]);

const WELCOME = ['Oh! Come in, come in. Mind the step.', 'You\'re just in time, the kettle\'s on.', 'Well, look who it is. In you come.', 'Shoes on is fine. Come and sit.'];
const CAR = ['A note taped to the axle: "NOT FOR SALE. NOT FOR RACING. NOT YET."', 'Somebody has written "Dash, no" in the dust on the bonnet.', 'The exhaust has a bird\'s nest in it. Oona says it can stay till spring.', 'One spark plug is missing. Oona says it\'s "resting".', 'You find a toffee wrapper and a very old parking ticket.'];
const TROPHIES = ['Valley Cup, second place. Somebody has scratched out "second".', 'A dented hubcap labelled "my first crash". Dash\'s handwriting.', 'Junior Derby 1st place: K. Arden. It\'s polished more than the others.', 'A photo of Oona holding a wrench bigger than she is.'];

export class Interiors {
  constructor(game) {
    this.game = game; this.list = {};
    let i = 0;
    for (const [id, def] of Object.entries(INTERIORS)) this.build(id, def, i++);
    // doors from the outside world
    for (const b of BUILDINGS) {
      const ent = game.world.buildings[b.id];
      game.interactions.add({ id: 'door_' + b.id, pos: () => ({ x: ent.door.x, y: ent.y, z: ent.door.z }), r: 2.6,
        label: (p) => (b.interior && this.isOpen(b.interior) ? (this.list[b.interior].def.visit ? `Go in – ${firstName(this.visits[b.id].host)} asked you in` : `Enter ${b.name}`) : b.interior && !this.livesIn(b.id) ? `${b.name} – closed` : p.knocked === b.id ? null : `Knock – ${b.name}`),
        // a shop that's shut for the night is still somebody's home: knock, and whoever lives above it answers
        act: (p) => { if (b.interior && this.isOpen(b.interior)) this.enter(p, b.interior); else if (b.interior && !this.livesIn(b.id)) game.toast(p, `${b.name} opens at ${this.list[b.interior].open[0]}:00.`); else { p.knocked = b.id; game.npcs.knock(p, b.id); setTimeout(() => (p.knocked = null), 4000); } } });
      if (b.interior && this.list[b.interior]) this.list[b.interior].bid = b.id;
    }
    if (this.list.garage) this.projectCar(this.list.garage);
    // things to do inside, each handing off to a system that already exists
    const at = (id, k) => () => this.list[id].spot(k);
    game.interactions.add({ id: 'inn_book', loc: 'inn', pos: at('inn', 'book'), r: 1.5, prio: 0.4, label: () => '📖 Read the guest book', act: (p) => this.guestBook(p) });
    game.interactions.add({ id: 'depot_board', loc: 'depot', pos: at('depot', 'board'), r: 1.8, prio: 0.4, label: () => '📦 Delivery board', act: (p) => game.device.open(p, 'contracts') });
    game.interactions.add({ id: 'garage_board', loc: 'garage', pos: at('garage', 'board'), r: 1.8, prio: 0.4, label: () => '📋 Oona\'s job board', act: (p) => (game.economy && game.economy.isBuilt('bay') ? game.device.open(p, 'garage') : game.caption(p, '📋 Oona\'s jobs, chalked up in a neat hand. Build a Garage Bay at Brightwater and you can do your own tuning.')) });
    game.interactions.add({ id: 'garage_trophies', loc: 'garage', pos: at('garage', 'trophies'), r: 1.6, prio: 0.3, label: () => '🏆 Look at the trophy case', act: (p) => game.caption(p, `🏆 ${pick(TROPHIES)}`) });
    game.interactions.add({ id: 'hall_projects', loc: 'hall', pos: () => { const it = this.list.hall; return { x: it.origin.x + 4.7, y: 0, z: it.origin.z - 3.7 }; }, r: 1.8, prio: 0.4, label: () => '📋 Town projects board', act: (p) => game.projects && game.projects.board(p) });
  }
  /** Oona's never-finished project car, up on stands in the middle of the bay. */
  projectCar(it) {
    const g = this.game, x = 2.6, z = 0.9, car = createVehicle({ type: 'car', paint: 'rust', trim: 'cream', accent: 'teal' });
    car.root.position.set(x, 0.38, z); car.root.rotation.y = PI / 2; it.root.add(car.root);
    car.wheels.slice(0, 1).forEach((w) => { w.visible = false; }); // one wheel off, leaning on the stand beside it
    const stand = M('enamel', 'rust'), dark = M('darkMetal');
    for (const [sx, sz] of [[-1.35, -0.7], [-1.35, 0.7], [1.35, -0.7], [1.35, 0.7]]) { part(it.root, cyl(0.07, 0.16, 0.36, 8), stand, { p: [x + sx, 0.18, z + sz] }); part(it.root, roundedBox(0.22, 0.04, 0.12, 0.02), dark, { p: [x + sx, 0.37, z + sz] }); }
    part(it.root, torus(0.3, 0.12, 8, 18), dark, { p: [x - 2.1, 0.42, z + 1.25], r: [0.2, 0.4, 0] }); // the spare wheel
    part(it.root, roundedBox(0.5, 0.05, 1.2, 0.03), M('wood', 'clay'), { p: [x + 0.4, 0.08, z + 1.35] }); // a creeper board, half under
    part(it.root, cyl(0.45, 0.45, 0.02, 20), M('darkMetal'), { p: [x - 0.6, 0.012, z], cast: false }); // oil drip tray
    g.world.col.add({ type: 'box', x: it.origin.x + x, z: it.origin.z + z, hx: 2.1, hz: 0.95, y0: -1, y1: 1.9, loc: 'garage' });
    g.interactions.add({ id: 'garage_car', loc: 'garage', pos: { x: it.origin.x + x, y: 0, z: it.origin.z + z + 1.45 }, r: 1.6, prio: 0.3, label: () => '🔧 Look under the old coupe', act: (p) => this.lookUnderCar(p) });
  }
  /** Somebody sleeps here (so a closed shop is still a door you can knock on). */
  livesIn(bid) { const N = this.game.npcs; return !!(N && N.list.some((n) => n.def.home === bid)); }
  keeperIn(id) { const N = this.game.npcs; return N ? N.list.find((n) => n.inside === id && n.insideRole === 'keeper') : null; }
  seatTaken(seat) { const g = this.game; return g.players.some((q) => q && q.benchAt && q.benchAt.b === seat) || (g.npcs && g.npcs.list.some((n) => n.insideSeat === seat)); }
  seatLabel(p, seat) {
    if (p.benchAt || p.carry || this.seatTaken(seat)) return null;
    const q = this.game.partnerOf(p); return q && q.benchAt && q.benchAt.b.iseat === seat.iseat ? `🪑 Sit with ${q.name}` : '🪑 Sit down';
  }
  sit(p, seat) { const g = this.game; if (!g.cozy || p.mode !== 'foot' || p.carry || this.seatTaken(seat)) return; g.cozy.sitAt(p, seat); }
  guestBook(p) {
    const g = this.game, S = g.settlers && g.settlers.list ? g.settlers.list : [], st = g.state;
    const names = S.map((d) => firstName(d.name)).slice(-4);
    const line = names.length ? `Signed in a dozen hands. The newest names: ${names.join(', ')}. ${S.length > 1 ? 'They all stayed.' : 'They stayed.'}` : 'Mostly travellers passing through. A few have written "might come back". Marlo has underlined those.';
    g.caption(p, `📖 ${line}`);
  }
  get(id) { return this.list[id]; }
  isOpen(id) { const it = this.list[id]; if (!it) return false; const h = this.game.state.hour; if (it.def.visit) return this.visiting(it.bid); return it.always || it.def.house || (h >= it.open[0] && h < it.open[1]); }
  /** An evening visit: asked in after a knock, good until 23:00 that day, for both of you. */
  visiting(bid) { const v = this.visits && this.visits[bid], st = this.game.state; return !!(v && v.day === st.day && st.hour >= 6 && st.hour < 23); }
  canVisit(bid) { const it = Object.values(this.list).find((x) => x.bid === bid), h = this.game.state.hour; return !!(it && it.def.visit && h >= 6 && h < 23); }
  invite(p, bid, n) {
    const g = this.game, st = g.state; (this.visits || (this.visits = {}))[bid] = { day: st.day, host: n.id };
    g.toast(p, `${firstName(n)}: “${pick(WELCOME)}”`);
    const it = Object.values(this.list).find((x) => x.bid === bid); this.enter(p, it.id);
  }
  baseGround(loc) { const it = this.list[loc]; if (it) return it.floorY; return this.game.dungeon.baseGround(loc); }
  build(id, def, index) {
    const g = this.game;
    // ten rooms in the first row (the dungeon starts at x 1400), the shopfronts opened later in a second row behind it
    const row = index < 10 ? 0 : 1, ox = INTERIOR_ORIGIN[0] + (row ? index - 10 : index) * 40, oz = INTERIOR_ORIGIN[2] + row * 60;
    const root = group(g.scene, { p: [ox, 0, oz], name: 'interior_' + id });
    const { w, d, h } = def;
    const surf = { wall: [], floor: [], trim: [], lines: [] };
    surf.floor.push(part(root, roundedBox(w, 0.4, d, 0.1), M('boards', def.floor), { p: [0, -0.2, 0] }));
    surf.lines = [];
    const wallM = M('room', def.wall), trimM = M('enamel', def.trim);
    const sides = { back: [], left: [], right: [], front: [], top: [], lamps: [] };
    const wall = (x, z, ww, dd, side) => { const m = part(root, roundedBox(ww, h, dd, 0.12), wallM, { p: [x, h / 2, z] }); m.castShadow = false; surf.wall.push(m); sides[side].push(m); };
    wall(0, -d / 2 - 0.2, w + 0.8, 0.4, 'back'); wall(-w / 2 - 0.2, 0, 0.4, d, 'left'); wall(w / 2 + 0.2, 0, 0.4, d, 'right');
    wall(-w / 4 - 0.6, d / 2 + 0.2, w / 2 - 1.2, 0.4, 'front'); wall(w / 4 + 0.6, d / 2 + 0.2, w / 2 - 1.2, 0.4, 'front');
    const lintel = part(root, roundedBox(2.6, h - 2.8, 0.4, 0.1), wallM, { p: [0, 2.8 + (h - 2.8) / 2, d / 2 + 0.2] }); lintel.castShadow = false; lintel.userData.lintel = true; surf.wall.push(lintel); sides.front.push(lintel);
    const ceil = part(root, roundedBox(w + 0.8, 0.3, d + 0.8, 0.1), M('porcelain', 'cream'), { p: [0, h + 0.15, 0] }); ceil.castShadow = false; sides.top.push(ceil);
    for (const [x, z, ww, dd] of [[0, -d / 2 + 0.02, w, 0.1], [0, d / 2 - 0.02, w, 0.1], [-w / 2 + 0.02, 0, 0.1, d], [w / 2 - 0.02, 0, 0.1, d]]) surf.trim.push(part(root, roundedBox(ww, 0.3, dd, 0.05), trimM, { p: [x, 0.15, z], cast: false }));
    for (const s of [-1, 1]) for (const z of [-d / 4, d / 4]) { // glowing windows (sky/lamplight)
      sides[s < 0 ? 'left' : 'right'].push(part(root, roundedBox(0.12, 1.6, 1.4, 0.1), roomGlass, { p: [s * (w / 2 - 0.02), 2.0, z], cast: false }));
      sides[s < 0 ? 'left' : 'right'].push(part(root, roundedBox(0.16, 1.8, 1.6, 0.1), M('brass'), { p: [s * (w / 2 + 0.01), 2.0, z], cast: false }));
    }
    for (const x of [-w / 4, w / 4]) { sides.lamps.push(part(root, sphere(0.35, 16, 12), glowM('butter', 'ilamp'), { p: [x, h - 0.5, 0], cast: false }), part(root, cyl(0.02, 0.02, 0.4, 6), M('brass'), { p: [x, h - 0.15, 0], cast: false })); }
    // dressing that every room shares: curtains on a brass rod, glazing bars, a sill with something growing on it,
    // a chair rail and a cornice. Built per wall and folded into two meshes each (one in the trim colour, so it
    // repaints with the room), and listed with its wall so the dollhouse cutaway hides it with that wall.
    {
      const brass = M('brass'), sillM = M('porcelain', 'cream'), potM = M('ceramic', 'terracotta'), leafM = M('vegetation', 'fern');
      const dress = (side, fn) => {
        const gt = group(root), go = group(root); fn(gt, go);
        for (const gr of [gt, go]) { gr.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); bakeStatic(gr, { shadows: false }); sides[side].push(gr); }
        gt.traverse((o) => { if (o.isMesh) surf.trim.push(o); });
      };
      const railY = 1.0, corY = h - 0.2;
      // plain boxes and six-sided folds: this is drawn in every room, so it has to cost next to nothing
      const bx = (a, b, c) => cached(`bx${a.toFixed(3)},${b.toFixed(3)},${c.toFixed(3)}`, () => new THREE.BoxGeometry(a, b, c));
      dress('back', (gt) => { part(gt, bx(w, 0.07, 0.07), trimM, { p: [0, railY, -d / 2 + 0.035] }); part(gt, bx(w, 0.16, 0.1), trimM, { p: [0, corY, -d / 2 + 0.05] }); });
      let wi = index;
      for (const s of [-1, 1]) dress(s < 0 ? 'left' : 'right', (gt, go) => {
        const X = s * w / 2;
        part(gt, bx(0.07, 0.07, d), trimM, { p: [X - s * 0.035, railY, 0] }); part(gt, bx(0.1, 0.16, d), trimM, { p: [X - s * 0.05, corY, 0] });
        for (const z of [-d / 4, d / 4]) {
          part(go, bx(0.05, 1.56, 0.05), brass, { p: [X - s * 0.1, 2.0, z] }); part(go, bx(0.05, 0.05, 1.36), brass, { p: [X - s * 0.1, 2.15, z] });
          part(go, bx(0.26, 0.07, 1.74), sillM, { p: [X - s * 0.13, 1.15, z] });
          part(go, cyl(0.022, 0.022, 2.2, 6), brass, { p: [X - s * 0.2, 3.02, z], r: [Math.PI / 2, 0, 0] });
          for (const e of [-1, 1]) {
            part(go, sphere(0.045, 6, 4), brass, { p: [X - s * 0.2, 3.02, z + e * 1.1] });
            for (const [dz, rr, dx] of [[0.97, 0.1, 0.2], [0.82, 0.11, 0.24], [0.68, 0.09, 0.19]]) part(gt, cyl(rr * 0.8, rr, 1.98, 6), trimM, { p: [X - s * dx, 2.0, z + e * dz], s: [0.6, 1, 1] });
            part(go, bx(0.1, 0.05, 0.5), brass, { p: [X - s * 0.22, 1.72, z + e * 0.8] }); // tie-back
          }
          // something on the sill: a herb pot, a little flowering one, or a pair of them
          const k = wi++ % 3, at = k === 2 ? [-0.3, 0.32] : [k ? 0.36 : -0.34];
          at.forEach((o, j) => {
            const px = X - s * 0.15, pz = z + o;
            part(go, cyl(0.085, 0.065, 0.13, 8), potM, { p: [px, 1.25, pz] });
            for (let q = 0; q < 3; q++) part(go, sphere(0.075, 6, 4), q === 1 && (k + j) % 2 === 0 ? M('ceramic', ['coral', 'butter', 'lilac'][(wi + j) % 3]) : leafM, { p: [px + Math.cos(q * 2.1) * 0.045, 1.37 + (q === 1 ? 0.05 : 0), pz + Math.sin(q * 2.1) * 0.05] });
          });
        }
      });
    }
    // the front wall gets its rail and cornice too, and the corners a round post, so no daylight shows where walls meet
    {
      const g1 = group(root); for (const s of [-1, 1]) { part(g1, new THREE.BoxGeometry(w / 2 - 1.42, 0.07, 0.07), trimM, { p: [s * (w / 4 + 0.71), 1.0, d / 2 - 0.035] }); } part(g1, new THREE.BoxGeometry(w, 0.16, 0.1), trimM, { p: [0, h - 0.2, d / 2 - 0.05] });
      for (const s of [-1, 1]) part(g1, roundedBox(0.2, 2.72, 0.12, 0.03), trimM, { p: [s * 1.32, 1.36, d / 2 - 0.02] }); part(g1, roundedBox(3.0, 0.24, 0.16, 0.04), trimM, { p: [0, 2.8, d / 2 - 0.02] });
      g1.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); bakeStatic(g1, { shadows: false }); sides.front.push(g1); g1.traverse((o) => { if (o.isMesh) surf.trim.push(o); });
      const g2 = group(root), leaf = M('enamel', def.trim === 'cream' || def.trim === 'ivory' ? 'teal' : 'cream'), inset = M('ceramic', def.trim === 'cream' || def.trim === 'ivory' ? 'mint' : 'sand'), br = M('brass');
      part(g2, roundedBox(2.44, 2.68, 0.12, 0.04), leaf, { p: [0, 1.36, d / 2 + 0.16] });
      for (const s of [-1, 1]) { part(g2, roundedBox(0.84, 0.86, 0.06, 0.05), inset, { p: [s * 0.56, 0.68, d / 2 + 0.1] }); part(g2, roundedBox(0.84, 0.5, 0.06, 0.05), inset, { p: [s * 0.56, 1.5, d / 2 + 0.1] }); part(g2, roundedBox(0.84, 0.56, 0.05, 0.05), roomGlass, { p: [s * 0.56, 2.2, d / 2 + 0.105] }); part(g2, roundedBox(0.03, 0.56, 0.05, 0.01), br, { p: [s * 0.56, 2.2, d / 2 + 0.08] }); }
      part(g2, sphere(0.065, 12, 8), br, { p: [0.0, 1.12, d / 2 + 0.03] }); part(g2, cyl(0.1, 0.1, 0.02, 16), br, { p: [0.0, 1.12, d / 2 + 0.09], r: [PI / 2, 0, 0] }); part(g2, roundedBox(2.4, 0.16, 0.02, 0.01), br, { p: [0, 0.16, d / 2 + 0.09] });
      g2.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); bakeStatic(g2, { shadows: false }); sides.front.push(g2);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const m = part(root, cyl(0.13, 0.13, h, 12), wallM, { p: [sx * (w / 2 + 0.05), h / 2, sz * (d / 2 + 0.05)] }); m.castShadow = false; surf.posts = surf.posts || []; surf.posts.push(m); sides[sx < 0 ? 'left' : 'right'].push(m); }
      // soft shade where the floor meets the walls
      const L = 1.1, P = [], C = [], I = [], X = w / 2 - 0.05, Z = d / 2 - 0.05; [[-X, -Z, 1, 1], [X, -Z, -1, 1], [X, Z, -1, -1], [-X, Z, 1, -1]].forEach(([x, z, ix, iz]) => { P.push(x, 0.012, z, x + ix * L * 0.35, 0.012, z + iz * L * 0.35, x + ix * L, 0.012, z + iz * L); C.push(0, 0, 0, 0.34, 0, 0, 0, 0.13, 0, 0, 0, 0); });
      for (let k = 0; k < 4; k++) { const a = k * 3, b = ((k + 1) % 4) * 3; for (const o of [0, 1]) I.push(a + o, a + o + 1, b + o, b + o, a + o + 1, b + o + 1); }
      const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); sg.setIndex(I);
      const sh = new THREE.Mesh(sg, SHADE); sh.renderOrder = 1; root.add(sh);
    }
    // door frame
    const frame = part(root, roundedBox(2.6, 2.9, 0.2, 0.08), trimM, { p: [0, 1.45, d / 2 + 0.45], cast: false }); surf.trim.push(frame); sides.front.push(frame);
    sides.front.push(part(root, roundedBox(2.0, 2.6, 0.1, 0.08), M('glass', 'butter'), { p: [0, 1.3, d / 2 + 0.5], cast: false }));
    const col = g.world.col;
    const add = (c) => col.add({ ...c, x: c.x + ox, z: c.z + oz, loc: id });
    add({ type: 'box', x: 0, z: -d / 2 - 0.6, hx: w, hz: 0.6, y0: -2, y1: h + 1 });
    add({ type: 'box', x: -w / 2 - 0.6, z: 0, hx: 0.6, hz: d, y0: -2, y1: h + 1 });
    add({ type: 'box', x: w / 2 + 0.6, z: 0, hx: 0.6, hz: d, y0: -2, y1: h + 1 });
    add({ type: 'box', x: -w / 4 - 0.6, z: d / 2 + 0.6, hx: w / 4, hz: 0.6, y0: -2, y1: h + 1 });
    add({ type: 'box', x: w / 4 + 0.6, z: d / 2 + 0.6, hx: w / 4, hz: 0.6, y0: -2, y1: h + 1 });
    add({ type: 'box', x: 0, z: d / 2 + 1.4, hx: 1.6, hz: 0.6, y0: -2, y1: h + 1 });
    const fx = new THREE.Group(); root.add(fx);
    for (const [type, x, z, rot, cfg] of def.furniture) {
      if ((id === 'home' || def.house) && ['sofa', 'rug', 'table', 'lamp', 'plant', 'chair'].includes(type)) continue; // arranged by HomeDecor
      const p = createProp(type, cfg);
      const auto = !COLL[type] && cfg.y === undefined && !/rug|Rug|chair|stool/.test(type) && !(/bench|armchair|sofa|sectional|windowSeat/.test(type) && (def.seats || []).some((s) => Math.hypot(s[0] - x, s[1] - z) < 1.3));
      if (auto) { // measured in the piece's own frame, before it's turned and placed
        p.updateMatrixWorld(true); const bb = _bb.setFromObject(p), hx = (bb.max.x - bb.min.x) * 0.42, hz = (bb.max.z - bb.min.z) * 0.42, cx = (bb.max.x + bb.min.x) / 2, cz = (bb.max.z + bb.min.z) / 2;
        if (hx * hz * 4 > 0.1 && bb.max.y > 0.5) { const c = Math.cos(rot), s = Math.sin(rot); add({ type: 'box', x: x + cx * c + cz * s, z: z - cx * s + cz * c, hx, hz, rot, y0: -1, y1: bb.max.y, walkable: bb.max.y < 0.9 }); }
      }
      p.position.set(x, cfg.y || 0, z); p.rotation.y = rot; fx.add(p);
      const r = COLL[type];
      if (r) add({ type: 'box', x, z, hx: r[0], hz: r[1], rot, y0: -1, y1: r[2], walkable: type === 'crate' || type === 'bed' || type === 'table' });
    }
    { const mat = group(fx, { p: [0, 0, d / 2 - 0.95] }); part(mat, roundedBox(1.7, 0.03, 0.85, 0.012), M('wood', 'clay'), { p: [0, 0.016, 0], cast: false }); part(mat, roundedBox(1.46, 0.034, 0.62, 0.012), M('ceramic', 'sand'), { p: [0, 0.018, 0], cast: false }); } // doormat
    for (const s of def.seats || []) if (s[3] !== null) { const c = createProp(s[3] || 'chair', {}); c.position.set(s[0], 0, s[1]); c.rotation.y = s[2]; fx.add(c); }
    bakeStatic(fx);
    const it = { id, def, root, origin: new THREE.Vector3(ox, 0, oz), floorY: 0, ceiling: h, spawn: { x: ox, z: oz + d / 2 - 2.2 }, slots: {}, open: def.open || [7, 22], always: def.always || ['home', 'workshop', 'diner'].includes(id), surf, sides, seats: [] };
    if (id === 'museum') it.open = [8, 21]; if (id === 'hall') it.open = [7, 18]; if (id === 'cafe') it.open = [6, 22]; if (id === 'store') it.open = [8, 20];
    this.list[id] = it;
    g.interactions.add({ id: 'exit_' + id, loc: id, pos: { x: ox, y: 0, z: oz + d / 2 - 0.2 }, r: 1.7, label: () => 'Go outside', act: (p) => this.exit(p) });
    const spot = (k) => { const s = def.spots && def.spots[k]; return s ? { x: ox + s[0], y: 0, z: oz + s[1] } : null; };
    it.spot = spot;
    // seats: chairs at the tables, armchairs by the fire. You sit in them; regulars take the free ones while you're in
    (def.seats || []).forEach((s, k) => {
      const seat = { x: ox + s[0], z: oz + s[1], y: 0, rot: s[2], out: 0.8, iseat: id, seatY: 0.55 };
      it.seats.push(seat);
      g.interactions.add({ id: `iseat_${id}_${k}`, loc: id, pos: { x: seat.x + Math.sin(s[2]) * 0.55, y: 0, z: seat.z + Math.cos(s[2]) * 0.55 }, r: 1.0, prio: 0.3, label: (p) => this.seatLabel(p, seat), act: (p) => this.sit(p, seat) });
    });
    return it;
  }
  /** The coupe in Oona's garage remembers what you've done: your own car, the Garage Bay, and a daily nod from Oona. */
  lookUnderCar(p) {
    const g = this.game, st = g.state, lines = [...CAR];
    if (st.flags.ownCar) lines.push('Oona: "Yours runs. This one just sits here looking proud. Same as me."');
    if (g.economy && g.economy.isBuilt('bay')) lines.push('Oona: "Now you\'ve got a Bay at Brightwater, maybe one day we get her running. Maybe."');
    g.caption(p, `🔧 ${pick(lines)}`);
    const oona = g.npcs && g.npcs.list.find((n) => n.id === 'oona' && n.inside === 'garage');
    const key = 'coupeNod' + p.slot;
    if (oona && st.flags[key] !== st.day) { st.flags[key] = st.day; g.npcs.befriend('oona', p.slot, 0.25); }
  }
  /** Place a constructed module (research desk, fabricator, forge) into the workshop. */
  setModule(type, on = true) {
    const it = this.list.workshop, s = it.def.slots[type];
    if (!s) return;
    if (it.slots[type]) { it.root.remove(it.slots[type]); it.slots[type] = null; }
    if (!on) return;
    const p = createProp(type, {}); p.position.set(s[0], 0, s[1]); p.rotation.y = s[2]; it.root.add(p); it.slots[type] = p;
    this.game.world.col.add({ type: 'box', x: it.origin.x + s[0], z: it.origin.z + s[1], hx: 1.0, hz: 0.7, rot: s[2], y0: -1, y1: 1.8, loc: 'workshop' });
  }
  /** Show collected decor on the home's shelves. */
  setDecor(list) {
    const it = this.list.home;
    if (it.decorG) it.root.remove(it.decorG);
    it.decorG = group(it.root);
    list.slice(0, it.def.decorSlots.length).forEach((d, i) => {
      let [x, y, z] = it.def.decorSlots[i];
      if (i === 6 || i === 7) { const tb = this.game.homeDecor && this.game.homeDecor.tableAt(); if (!tb) return; x = tb.x + (i === 6 ? -0.3 : 0.3); z = tb.z; }
      const type = { shell: 'shell', lamp: 'lamp', cog: 'cog', plant: 'plant', painting: 'painting' }[d];
      let o;
      if (type === 'shell') { o = new THREE.Group(); part(o, sphere(0.16, 14, 10), M('ceramic', 'cream'), { s: [1, 0.8, 1.3] }); part(o, torus(0.1, 0.04, 6, 14), M('ceramic', 'coral'), { p: [0, 0.08, 0] }); }
      else if (type === 'cog') { o = new THREE.Group(); const cg = part(o, torus(0.16, 0.06, 8, 20), M('brass'), { r: [0, 0, 0] }); cg.userData.spin = true; part(o, sphere(0.07), glowM('glow', 'ancient')); }
      else if (type === 'lamp') { o = new THREE.Group(); part(o, cyl(0.12, 0.14, 0.3, 12), M('brass')); part(o, sphere(0.1), glowM('ember', 'lamp'), { p: [0, 0.05, 0] }); }
      else if (d === 'feather') { o = new THREE.Group(); part(o, cyl(0.1, 0.12, 0.05, 12), M('brass')); const f = part(o, sphere(0.16, 12, 10), M('ceramic', 'ivory'), { p: [0, 0.32, 0], s: [0.35, 1.6, 0.12], r: [0, 0, 0.25] }); part(o, sphere(0.05, 8, 6), glowM('glow', 'feather'), { p: [0, 0.12, 0] }); }
      else if (d === 'rosette') { o = new THREE.Group(); part(o, cyl(0.16, 0.16, 0.04, 16), M('enamel', 'terracotta'), { p: [0, 0.2, 0], r: [Math.PI / 2, 0, 0] }); part(o, cyl(0.09, 0.09, 0.05, 14), M('brass'), { p: [0, 0.2, 0.01], r: [Math.PI / 2, 0, 0] }); for (const sx of [-1, 1]) part(o, roundedBox(0.07, 0.2, 0.02, 0.01), M('enamel', 'teal'), { p: [sx * 0.05, 0.05, 0], r: [0, 0, sx * 0.25] }); }
      else if (d === 'orrery') { o = new THREE.Group(); part(o, cyl(0.12, 0.15, 0.05, 16), M('brass')); part(o, cyl(0.015, 0.015, 0.3, 6), M('brass'), { p: [0, 0.17, 0] }); part(o, sphere(0.07, 14, 10), glowM('#E8B84B', 'orrsun'), { p: [0, 0.32, 0] }); const ring = new THREE.Group(); ring.position.y = 0.32; ring.userData.spin = true; o.add(ring); part(ring, torus(0.2, 0.008, 6, 28), M('brass'), { r: [Math.PI / 2, 0, 0] }); part(ring, sphere(0.04, 10, 8), M('enamel', 'teal'), { p: [0.2, 0, 0] }); part(ring, sphere(0.03, 10, 8), M('enamel', 'terracotta'), { p: [-0.13, 0, 0.15] }); }
      else if (d === 'globe') { o = new THREE.Group(); part(o, cyl(0.1, 0.13, 0.05, 14), M('brass')); part(o, sphere(0.17, 18, 14), M('ceramic', 'sky'), { p: [0, 0.24, 0] }); part(o, torus(0.2, 0.012, 6, 28), M('brass'), { p: [0, 0.24, 0], r: [0.4, 0, 0] }).userData.spin = true; part(o, sphere(0.06, 10, 8), M('ceramic', 'moss'), { p: [0.1, 0.32, 0.08] }); }
      else if (d === 'trophy') { o = new THREE.Group(); part(o, lathe([[0.12, 0], [0.12, 0.05], [0.04, 0.08], [0.03, 0.2], [0.14, 0.32], [0.16, 0.42], [0.001, 0.42]], 18, 'trophy'), M('brass')); for (const sx of [-1, 1]) part(o, torus(0.06, 0.014, 6, 12), M('brass'), { p: [sx * 0.16, 0.34, 0], r: [0, Math.PI / 2, 0] }); }
      else if (d === 'crest') { o = new THREE.Group(); part(o, roundedBox(0.36, 0.42, 0.05, 0.08), M('enamel', 'midnight'), { p: [0, 0.24, 0] }); part(o, torus(0.11, 0.025, 8, 20), M('brass'), { p: [0, 0.27, 0.03] }); part(o, sphere(0.05, 10, 8), glowM('glow', 'ancient'), { p: [0, 0.27, 0.04] }); }
      else o = createProp(type, {}), o.scale.setScalar(type === 'painting' ? 0.7 : 0.6);
      o.position.set(x, y, z); it.decorG.add(o);
    });
  }
  /** Dollhouse cutaway: hide the walls (and ceiling) standing between this view's camera and the room. */
  cutaway(loc, cp) {
    const it = this.list[loc]; if (!it) return;
    const { w, d, h } = it.def, lx = cp.x - it.origin.x, lz = cp.z - it.origin.z;
    const vis = { back: lz > -d / 2, left: lx > -w / 2, right: lx < w / 2, front: lz < d / 2, top: cp.y < h, lamps: cp.y < h - 1.1 }; // hanging lamps go with the ceiling, and in tall rooms before they'd hang in front of you
    for (const k in vis) for (const m of it.sides[k]) m.visible = vis[k];
  }
  enter(p, id) {
    const it = this.list[id];
    if (p.carry && id !== 'workshop') { this.game.toast(p, 'Put the cargo down first.'); return; }
    p.outside = { x: p.pos.x, z: p.pos.z, yaw: p.yaw };
    const [sx, sz] = this.beside(p, it.spawn.x, it.spawn.z, id, Math.PI);
    p.teleport(sx, it.floorY, sz, id, Math.PI);
    this.game.audio.sfx('door', p.pos);
    this.game.toast(p, it.def.name);
    this.game.bus.emit('enter', { p, id });
    const v = it.def.visit && this.visits && this.visits[it.bid], g = this.game;
    if (v && g.npcs) { const r = g.npcs.rec(v.host); r.visited = r.visited || [-1, -1]; if (r.visited[p.slot] !== g.state.day) { r.visited[p.slot] = g.state.day; g.npcs.befriend(v.host, p.slot, 0.3); if (g.npcs.remember) g.npcs.remember(v.host, `${p.name} came round for the evening`); } }
  }
  exit(p) {
    const b = Object.values(this.game.world.buildings).find((e) => e.def.interior === p.loc);
    const d = b ? b.door : { x: 0, z: 0 };
    const yaw = b ? b.doorFace : 0;
    const [ex, ez] = this.beside(p, d.x + Math.sin(yaw) * 0.8, d.z + Math.cos(yaw) * 0.8, 'world', yaw);
    p.teleport(ex, this.game.world.height(ex, ez) + 0.3, ez, 'world', yaw);
    this.game.audio.sfx('door', p.pos);
  }
  /** Two of you through the same door: if your partner is still standing on the spot you'd arrive at, you step in
   *  beside them instead of on top of them. */
  beside(p, x, z, loc, yaw) {
    const q = this.game.partnerOf(p);
    if (!q || q.loc !== loc || Math.hypot(q.pos.x - x, q.pos.z - z) > 0.9) return [x, z];
    const sx = Math.cos(yaw), sz = -Math.sin(yaw), side = (q.pos.x - x) * sx + (q.pos.z - z) * sz > 0 ? -1 : 1;
    return [x + sx * 0.9 * side, z + sz * 0.9 * side];
  }
  update(dt) {
    const g = this.game, a = g.players[0], b = g.players[1];
    // a room nobody is standing in isn't drawn at all (they sit far off the map, but their lamps, shadows and
    // furniture still cost draw calls on a phone)
    for (const id in this.list) { const it = this.list[id], on = (a && a.loc === id) || (b && b.loc === id); if (it.root.visible !== on) it.root.visible = !!on; }
    this._stT = (this._stT || 0) - dt;
    if (this._stT <= 0 && g.npcs && g.started) { this._stT = 0.5; this.staff(); this.together(); }
    this.spin(dt);
  }
  /** While you're inside, the people who'd be there are there: the shopkeeper behind the counter, regulars at the tables. */
  staff() {
    const g = this.game, N = g.npcs, occ = new Set(g.players.filter(Boolean).map((p) => p.loc));
    for (const id in this.list) {
      const it = this.list[id], def = it.def; if (!it.bid || (!def.keepers && !def.seats)) continue;
      const on = occ.has(id) && this.isOpen(id);
      if (def.visit && occ.has(id) && !on) for (const p of g.players) if (p && p.loc === id) { if (p.benchAt && g.cozy) g.cozy.standUp(p); g.toast(p, `${pick(['A big yawn from across the room.', 'The fire\'s burning low.', 'Somebody starts switching off lamps.'])} Time to head home.`); this.exit(p); }
      for (const n of N.list) if (n.inside === id) {
        if (n.insideRole === 'caller') { const c = g.gatherings && g.gatherings.part(n); if (!on || n.away || n.companion || n.eventDest || n.loc !== id || !c || c.home !== it.bid) { if (!n.talkingTo || !on) this.sendOut(n, it); } continue; }
        const e = n.entry, role = n.insideRole === 'keeper' ? 'work' : n.insideRole === 'host' ? 'sleep' : 'eat';
        if (!on || n.away || n.companion || n.eventDest || n.loc !== id || !e || e[1] !== it.bid || e[2] !== role) { if (!n.talkingTo || !on) this.sendOut(n, it); }
      }
      if (!on) continue;
      const free = (n) => (n.visible || (n.dest && n.dest.indoors)) && n.loc === 'world' && !n.inside && !n.away && !n.companion && !n.eventDest && !n.talkingTo && !n.chatWith && !n.errand && n.entry && n.entry[1] === it.bid;
      const K = def.keepers || [];
      for (const n of N.list) {
        if (!free(n)) continue;
        if (n.entry[2] === 'work') { const used = N.list.filter((m) => m.inside === id && m.insideRole === 'keeper').map((m) => m.insideSlot); const k = K.findIndex((_, i) => !used.includes(i)); if (k >= 0) this.bringIn(n, it, 'keeper', K[k], k); }
        else if (n.entry[2] === 'eat') { const s = it.seats.find((x) => !this.seatTaken(x)); if (s) this.bringIn(n, it, 'guest', [s.x - it.origin.x, s.z - it.origin.z, s.rot], s); }
      }
      // whoever lives here and has come home for the night is in, sitting with you
      if (def.visit) for (const n of N.list) {
        if (n.inside || n.loc !== 'world' || n.away || n.companion || n.eventDest || n.def.home !== it.bid || !n.entry || n.entry[1] !== it.bid || n.entry[2] !== 'sleep') continue;
        const s = it.seats.find((x) => !this.seatTaken(x)); if (s) { this.bringIn(n, it, 'host', [s.x - it.origin.x, s.z - it.origin.z, s.rot], s); n.visible = true; n.ch.root.visible = true; }
      }
      // and whoever's come to supper
      if (def.visit && g.gatherings) for (const n of N.list) {
        const c = !n.inside && n.loc === 'world' && !n.away && !n.companion && !n.eventDest && !n.talkingTo && g.gatherings.part(n); if (!c || c.home !== it.bid || g.players.some((p) => p && p.loc === 'world' && n.visible && Math.hypot(p.pos.x - n.pos.x, p.pos.z - n.pos.z) < 30)) continue;
        const s = it.seats.find((x) => !this.seatTaken(x)); if (s) { this.bringIn(n, it, 'caller', [s.x - it.origin.x, s.z - it.origin.z, s.rot], s); n.visible = true; n.ch.root.visible = true; }
      }
    }
  }
  bringIn(n, it, role, at, slot) {
    const g = this.game, x = it.origin.x + at[0], z = it.origin.z + at[1];
    n.inside = it.id; n.insideRole = role; n.loc = it.id; n.detour = null; n.wpt = null; n.speed = 0; n.stuck = 0; n.fresh = true;
    if (role === 'keeper') { n.insideSlot = slot; n.insideSeat = null; } else { n.insideSeat = slot; n.insideSlot = null; n.activity = 'sit'; } n.visible = true; n.ch.root.visible = true;
    if (role === 'host' && n.dest) n.dest.hide = false;
    n.pos.set(x, it.floorY, z); n.yaw = at[2]; n.dest = { x, z, loc: it.id, faceYaw: at[2] };
    n.ch.root.position.copy(n.pos); n.ch.root.rotation.y = n.yaw;
  }
  sendOut(n, it) {
    const g = this.game; if (n.job && g.workdays) g.workdays.end(n, false); n.inside = null; n.insideSeat = null; n.insideSlot = null; n.insideRole = null;
    if (n.loc === it.id) g.npcs.resume(n, it.bid);
  }
  /** Sitting down together indoors: once a day it counts as time spent together. */
  together() {
    const g = this.game, [a, b] = g.players, id = a && b && a.benchAt && b.benchAt && a.benchAt.b.iseat;
    if (!id || b.benchAt.b.iseat !== id || a.loc !== id) { this._togT = 0; return; }
    this._togT = (this._togT || 0) + 0.5; if (this._togT < 6) return; this._togT = 0;
    const st = g.state; if (st.sitInDay === st.day) return; st.sitInDay = st.day;
    const L = this.list[id].def.sitLines; if (L) g.caption(null, `🪑 ${pick(L)}`); if (g.together) g.together.grow(15);
  }
  spin(dt) {
    const deco = this.list.home.decorG; if (!deco) return;
    // the spinning pieces are gathered once a second rather than walking the whole room every frame
    this._spinT = (this._spinT || 0) - dt;
    if (this._spinT <= 0 || !this._spin) { this._spinT = 1; const L = (this._spin = []); deco.traverse((o) => { if (o.userData.spin) L.push(o); }); }
    for (const o of this._spin) o.rotation.z += dt * 0.5;
  }
}
