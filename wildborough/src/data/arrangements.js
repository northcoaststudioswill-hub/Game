// Ready-made furniture arrangements for a house. Coordinates are for Brightwater House (14 × 11 m, door at +z);
// other houses scale them to their own size. Each piece: [type, x, z, rot, colour] for floor pieces,
// { wall: 'back'|'left'|'right', u, y, t, c } for things on the walls, and { on: index, t, dx, dz, c } for things
// standing on an earlier table, desk or dresser. Pieces that don't fit are nudged nearby or left in storage.
const PI = Math.PI;
export const ARRANGEMENTS = {
  cottage: {
    name: 'Cosy Cottage', icon: '🫖', blurb: 'A deep sofa by the window, a round table for two, books and a reading lamp.',
    walls: { wall: 'cream', floor: 'clay', trim: 'teal' },
    items: [['rug', 3.5, 0.2, 0, 'terracotta'], ['sofa', 3.5, 1.9, PI, 'mustard'], ['table', 3.5, -1.2, 0, 'cream'], ['chair', 2.4, -1.6, 0.9, 'clay'], ['chair', 4.6, -1.6, -0.9, 'clay'],
      ['armchair', 6.1, 1.2, -PI / 2, 'teal'], ['sideTable', 6.2, -0.1, 0, 'mustard'], ['lamp', 6.3, 3.4, 0, 'butter'], ['bookcase', 3.6, -4.75, 0, 'rust'], ['plant', -1.3, 4.5, 0, 'terracotta'],
      { on: 2, t: 'vase', dx: 0, dz: 0, c: 'teal' }, { on: 6, t: 'tableLamp', dx: 0, dz: 0, c: 'mustard' }, { wall: 'right', u: 0.6, y: 1.9, t: 'artHills', c: 'sage' }, { wall: 'back', u: -1.2, y: 2.2, t: 'wallClock', c: 'teal' }],
  },
  reading: {
    name: 'Reading Nook', icon: '📚', blurb: 'Two armchairs under a floor lamp, a writing desk and a wall of books.',
    walls: { wall: 'sage', floor: 'honey', trim: 'midnight' },
    items: [['roundRug', 4.2, 0.6, 0, 'sage'], ['armchair', 3.3, 1.5, PI * 0.8, 'plum'], ['armchair', 5.3, 1.5, -PI * 0.8, 'moss'], ['lamp', 4.3, 2.9, 0, 'butter'], ['bookcase', 2.6, -4.75, 0, 'rust'], ['bookcase', 4.4, -4.75, 0, 'rust'],
      ['writingDesk', 6.3, -1.4, -PI / 2, 'honey'], ['chair', 5.4, -1.4, PI / 2, 'honey'], ['globeStand', 6.2, 3.3, 0, 'rust'], ['sideTable', 4.3, 0.4, 0, 'midnight'], ['plant', -1.3, 4.5, 0, 'midnight'],
      { on: 6, t: 'bookStack', dx: 0.2, dz: 0, c: 'plum' }, { on: 9, t: 'teaSet', dx: 0, dz: 0, c: 'white' }, { wall: 'right', u: 0.7, y: 1.6, t: 'wallShelf', c: 'honey' }, { wall: 'back', u: -1.4, y: 1.9, t: 'artSpires', c: 'lilac' }],
  },
  garden: {
    name: 'Garden Room', icon: '🌿', blurb: 'Potted trees and greenery everywhere, floor cushions and a sunny pouf or two.',
    walls: { wall: 'mint', floor: 'sand', trim: 'moss' },
    items: [['roundRug', 3.6, 0.6, 0, 'sage'], ['floorCushions', 3.6, 0.6, 0, 'mustard'], ['pouf', 2.2, 1.6, 0, 'butter'], ['pouf', 5.0, 1.6, 0, 'blush'], ['pottedTree', 6.3, 3.6, 0, 'terracotta'], ['pottedTree', 6.3, -3.9, 0, 'teal'],
      ['plantStand', 2.0, -3.8, 0, 'cream'], ['plant', 4.6, -4.4, 0, 'terracotta'], ['plant', -1.3, 4.5, 0, 'teal'], ['plant', 1.4, 4.6, 0, 'mustard'], ['sideTable', 3.6, -1.6, 0, 'cream'],
      { on: 10, t: 'cactus', dx: -0.1, dz: 0, c: 'terracotta' }, { on: 10, t: 'vase', dx: 0.12, dz: 0, c: 'butter' }, { wall: 'right', u: 0.5, y: 2.0, t: 'wallPlanter', c: 'cream' }, { wall: 'right', u: -0.7, y: 2.0, t: 'wallPlanter', c: 'terracotta' }, { wall: 'back', u: -1.3, y: 1.9, t: 'artHills', c: 'moss' }],
  },
  party: {
    name: 'Entertainer', icon: '🎉', blurb: 'A sofa and a table for four, a gramophone, a piano by the door and bunting on the walls.',
    walls: { wall: 'blush', floor: 'rust', trim: 'mustard' },
    items: [['rug', 3.6, 0.9, 0, 'plum'], ['sofa', 3.6, 2.6, PI, 'plum'], ['table', 3.6, -0.6, 0, 'cream'], ['chair', 2.5, -0.6, PI / 2, 'cream'], ['chair', 4.7, -0.6, -PI / 2, 'cream'], ['chair', 3.6, -1.7, 0, 'cream'],
      ['gramophone', 6.3, -2.0, -PI / 2, 'rust'], ['piano', -2.4, 1.4, PI / 2, 'midnight'], ['lamp', 6.3, 3.4, 0, 'blush'], ['plant', -1.3, 4.5, 0, 'mustard'],
      { on: 2, t: 'candles', dx: 0, dz: 0, c: 'cream' }, { wall: 'right', u: 0.5, y: 3.0, t: 'pennant', c: 'terracotta' }, { wall: 'back', u: 3.4, y: 3.0, t: 'pennant', c: 'teal' }, { wall: 'right', u: 0.5, y: 1.8, t: 'mirror', c: 'mustard' }],
  },
  pets: {
    name: 'Pet Paradise', icon: '🐾', blurb: 'Pet beds, a cat tree, a toy box and bowls – and a squashy sofa for the humans.',
    walls: { wall: 'butter', floor: 'clay', trim: 'coral' },
    items: [['rug', 3.6, 0.4, 0, 'teal'], ['sofa', 3.6, 2.2, PI, 'teal'], ['petBed', 2.2, -0.9, 0, 'terracotta'], ['petBed', 5.0, -0.9, 0, 'mustard'], ['catTree', 6.2, -3.6, 0, 'sand'], ['toyBox', 6.2, 1.2, -PI / 2, 'coral'],
      ['petBowl', -2.6, 0.6, 0, 'teal'], ['floorCushions', 3.6, -2.6, 0, 'coral'], ['lamp', 6.3, 3.4, 0, 'butter'], ['plant', -1.3, 4.5, 0, 'terracotta'], ['fishTank', 2.8, -4.75, 0, 'clay'],
      { wall: 'right', u: -0.6, y: 1.9, t: 'artSea', c: 'teal' }, { wall: 'back', u: 5.2, y: 1.6, t: 'wallShelf', c: 'honey' }],
  },
};
export const ARRANGE_IDS = Object.keys(ARRANGEMENTS);
