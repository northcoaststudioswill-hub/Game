// Floor 0, Tableware. The lesson order, clockwise from the street doors (x east, z towards the street):
//  A doors: a tea table in your way (walking breaks cups)   B east front lane: 14 m run-up into a wall of dressers (CHARGE breaks furniture)
//  C east aisle: counters to leap, a row of display stands that falls like dominoes   D north-east corner: first two guards, they have backs
//  E back lane: 24 m straight at the pyramid of teacups   F west aisle: a slalom that wants a DRIFT, then the shutter you just opened.
export default function (K, G, { Y, cz }) {
  const { V, rand } = K, T = Math.PI, TEA = ['cup', 'cup', 'plates', 'teapot', 'jug', 'bowl'], FINE = ['vase', 'figurine', 'jar', 'teapot', 'plate'];
  // A. straight ahead of the door
  K.carpet(0, 21, 6, 10, { checkpoint: true, yaw: T }); K.entity({ type: 'entrance', pos: V(0, Y, 33) }); for (const s of [-1, 1]) { K.furn('table', s * 4.2, 15.2, s * .4, TEA); K.counter(s * 6.2, 20.5, 6, { yaw: T / 2 }); K.row(['cup', 'plates', 'cup', 'jug'], s * 6.2, 18, s * 6.2, 23, 11, { y: 1.05 }); K.put('vase_big', s * 4.4, 25.4); }
  // B. front lanes, both ways (the west one is the lazy way round, and pays less)
  for (let i = 0; i < 9; i++) { K.put(['plates', 'cup', 'bowl'][i % 3], 10 + i * 1.3, 15.4 + (i % 2) * .7); K.put(['cup', 'teapot', 'plates'][i % 3], 10 + i * 1.3, 24.6 - (i % 2) * .6); }
  for (let i = 0; i < 5; i++) K.furn('dresser', 25.2, 15.6 + i * 2.05, -T / 2, TEA, { fill: 1 }); K.entity({ type: 'hint', pos: V(18, Y, 19), radius: 9, delay: 7, until: 'charge', action: 'charge', text: 'Hold to charge' });
  for (const [x, z] of [[31, 24.5], [33.8, 21.5], [33.8, 17.5], [30, 14.6]]) K.furn('cabinet', x, z, z > 20 ? T : -T / 2, FINE); K.put('urn', 29.5, 20.5); K.put('urn', 31.6, 18.6);
  for (let i = 0; i < 4; i++) K.furn('dresser', -11 - i * 5.2, 25.3, T, TEA); for (let i = 0; i < 6; i++) { K.put('stool', -12 - i * 3, 17 + (i % 2) * 2.4); if (i % 2) K.furn('table', -13.5 - i * 3, 20.4, rand(), TEA); }
  // C. east aisle: leap the counters (or go round), stands on the outer side fall like dominoes
  for (const [z, x] of [[10.4, 19.6], [4.4, 24.4], [-1.6, 19.6]]) { K.counter(x, z, 6.4); for (const q of [-.35, .35]) K.row(q > 0 ? TEA : FINE, x - 2.8, z + q, x + 2.8, z + q, 12, { y: 1.05, jit: .08 }); } for (let i = 0; i < 9; i++) K.furn('etagere', 33.4, 11.5 - i * 2.05, -T / 2, FINE);
  for (let i = 0; i < 8; i++) K.put(i % 2 ? 'vase' : 'jar', 15.4, 7 - i * 2); K.entity({ type: 'hint', pos: V(21, Y, 12.5), radius: 5, delay: 6, until: 'player:leap', action: 'jump', text: 'Leap' });
  // D. first guards
  K.carpet(29, -13, 7, 5, { checkpoint: true, yaw: -T / 2 }); K.entity({ type: 'encounter', id: 'tea', floor: 0, pos: V(24, Y, -18), radius: 9, foes: [{ type: 'shield', pos: V(19, Y, -16), yaw: T / 2 }, { type: 'shield', pos: V(18, Y, -21), yaw: T / 2 }] });
  for (let i = 0; i < 5; i++) K.furn('dresser', 34.6, -14 - i * 2.4, -T / 2, FINE); for (let i = 0; i < 6; i++) K.furn(i % 2 ? 'cabinet' : 'dresser', 31 - i * 3.6, -25.6, 0, TEA);
  // E. the runway to the pyramid: two rows of tables keep you straight and feed your speed
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) K.put(i % 3 ? 'plates' : 'vase', 9.6 + i * 1.5, cz + s * 2.6); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { K.put('vase_big', s * (7.8 + i * 2.2), -24.8);  }
  // the wedding banquet: one table 20 m long on the way out of the back lane. Hit the end and it goes off like a string of crackers
  for (let i = 0; i < 9; i++) { K.furn('table', -12.4 - i * 2.05, -21.6, 0, ['plates', 'cup', 'teapot', 'vase'], { fill: 1 }); K.put('stool', -12.4 - i * 2.05, -20.2, { yaw: T }); K.put('stool', -12.4 - i * 2.05, -23, {}); }
  // tea room under the first landing: dressed tables, chairs askew
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) { const x = 13.4 + i * 3.1, z = -11.2 + j * 3; if (Math.hypot(x - 21.6, z + 12.6) < 2) continue; K.furn('table', x, z, rand() * .6 - .3, TEA, { fill: 1 }); K.put('stool', x + 1.4, z + .3); }
  for (let i = 0; i < 6; i++) { K.furn('table', -8.4 + i * 3.4, -12, rand() * .5, TEA, { fill: 1 }); K.put(i % 2 ? 'armchair' : 'stool', -7 + i * 3.4, -13.4, { yaw: rand() * 6 }); }
  // F. west aisle: a slalom of counters with 6 m gates, then the stairs
  for (const [x, z, l] of [[-17, -20, 6], [-24, -14.5, 7], [-19, -6, 8.4], [-24.6, 0, 6.2], [-18.6, 6, 8]]) { K.counter(x, z, l); for (const q of [-.35, .35]) K.row(q > 0 ? TEA : FINE, x - l / 2 + .6, z + q, x + l / 2 - .6, z + q, Math.round(l * 1.7), { y: 1.05, jit: .08 }); }
  for (let i = 0; i < 6; i++) K.furn(i % 2 ? 'dresser' : 'cabinet', -34.6, -25 + i * 2.5, T / 2, TEA); for (let i = 0; i < 5; i++) K.furn('dresser', -29.6 + i * 2.6, -25.6, 0, FINE); for (let i = 0; i < 9; i++) K.furn('table', -27 + (i % 3) * 3.6, 18 + Math.floor(i / 3) * 2.6, rand() * .5, TEA, { fill: 1 }); for (let i = 0; i < 8; i++) K.furn('etagere', -14.6, 11.4 + (i % 2) * .2 + Math.floor(i / 2) * 2, -T / 2 + (i % 2) * T, FINE);
  // atrium: the dragon's tail curls round a ring of grand vases
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; K.put(i % 2 ? 'vase_big' : 'vase', Math.cos(a) * 9.4, Math.sin(a) * 5.8); } K.podium(0, 0, 7, 4.4, .5);
  for (const s of [-1, 1]) { K.counter(s * 17, 0, 0.01 + 5, { yaw: T / 2, w: 1.2 }); K.row(['cup'], s * 17, -2.2, s * 17, 2.2, 12, { y: 1.05 }); }
  // and then crowd it. The runway (z -18 +-1.9), the first lane (z 19.5 +-1.9) and the doors stay open, the rest is one long invitation
  const plates = { r: .5, make: (x, z) => K.tower('plates', x, z, 3 + Math.floor(rand() * 4)) }, bowls = { r: .5, make: (x, z) => K.tower('bowl', x, z, 5) }, cups = { r: 1, make: (x, z, a) => { for (let i = 0; i < 9; i++) K.put('cup', x + (i % 3 - 1) * .55, z + (Math.floor(i / 3) - 1) * .55, { yaw: a }); } }, tea = { r: 1.3, make: (x, z, a) => K.furn('table', x, z, a, TEA, { fill: 1 }) }, big = { r: .7, make: (x, z) => K.put('vase_big', x, z) }, et = { r: 1.1, make: (x, z, a) => K.furn('etagere', x, z, Math.round(a / 1.571) * 1.571, FINE, { fill: 1 }) }, all = [plates, plates, bowls, cups, tea, big, et];
  const keep = [[-3.2, 13, 3.2, 27], [6, 17.6, 28, 21.4], [-13, -20, 27, -15.9], [0, -18, 6.5], [27.6, -12, 31.4, 13], [-28.4, -12, -26, 12], [-35, 9, -28, 20], [25, -16, 33, -10], [-10, 11, 1.8]];
  K.fill([-36, 9, 36, 27], 60, all, { keep }); K.fill([-36, -27, 36, -9], 46, all, { keep }); K.fill([12.5, -9, 36, 9], 26, all, { keep }); K.fill([-28.6, -9, -12.5, 9], 18, all, { keep }); K.fill([-11.5, -7.5, 11.5, 7.5], 16, [plates, cups, big, bowls], { keep: [[0, 0, 5.4]] });
  // THE FIRST TWO SECONDS: two sheets of shop glass across the carpet, and behind them the pride of the house, a wall of good china as wide as the carpet and twice as high as he is
  K.dropStock(d => Math.abs(d.pos.x) < 4.1 && d.pos.z > 11.8 && d.pos.z < 15.2); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { const x = -1.86 + i * 1.24, id = `sg${j}_${i}`; K.put('pane', x, 24.8 - j * 5.6, { id }); K.put('pane', x, 24.8 - j * 5.6, { y: 1.72, on: id }); }
  for (let i = 0; i < 13; i++) { let y = 0, on; const x = -3.36 + i * .56; [['plates', .34], ['plates', .34], ['bowl', .26], ['jug', .5], ['plates', .34], ['bowl', .26], ['bowl', .26], [i % 2 ? 'teapot' : 'jar', .5]].forEach(([type, h], j) => { const id = `wall${i}_${j}`; K.put(type, x + (rand() - .5) * .05, 13.3, { y, id, ...(on && { on }), tag: 'welcome', yaw: rand() * .5 }); on = id; y += h * .99; }); }
  // Lot 1: her teaspoon, inside a ring of grand vases by the west counters
  K.dropStock(d => Math.hypot(d.pos.x + 20.4, d.pos.z + 10) < 3); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; K.put('vase_big', -20.4 + Math.cos(a) * 1.75, -10 + Math.sin(a) * 1.75); } K.entity({ type: 'lot', n: 1, key: 'spoon', pos: V(-20.4, Y, -10) });
}
