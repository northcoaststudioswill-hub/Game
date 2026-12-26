// Floor 4, The Gallery. White, silent, priceless. Few things, each worth a fortune. The cup at the back under glass. (blocked out)
export default function (K, G, { Y, cz }) { const { V, rand } = K, T = Math.PI;
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { K.furn('plinth', s * 16.4, -21 + i * 6.4, 0, ['vase_big'], { fill: 1 }); if (!(s > 0 && i === 3)) K.put('statue', s * 30.4, -23 + i * 7.6, { yaw: -s * T / 2 }); } for (let i = 0; i < 5; i++) K.furn('plinth', s * (8 + i * 5.4), 23.5, T, ['vase_big', 'figurine'], { fill: 1 }); }
  K.carpet(0, 13.6, 48, 3.2); K.carpet(20 + 4, -6, 3.2, 32); K.carpet(-24, -6, 3.2, 32); K.carpet(16, -13, 5, 5, { checkpoint: true, yaw: -T / 2 });
  K.entity({ type: 'cup', pos: V(0, Y + 1.3, -23.6) }); K.podium(0, -23.6, 7, 3.6, .5); K.entity({ type: 'encounter', id: 'gallery', floor: 4, pos: V(24, Y, 0), radius: 10, foes: [{ type: 'tiger', pos: V(24, Y, -9), yaw: 0 }, { type: 'shield', pos: V(20.5, Y, -11), yaw: 0 }] }); 
  // the toy of the gallery: a colonnade of marble. Fell the first and they go like a file of guardsmen, 1,900 pounds each
  for (let i = 0; i < 11; i++) K.put('statue', 25 - i * 1.9 - (i > 5 ? 0 : 0), 19.6, { yaw: -T / 2, id: 'col' + i }); for (let i = 0; i < 9; i++) K.put('statue', -24.6, 15 - i * 1.9, { yaw: T, id: 'cow' + i });
  // glass cases and pedestals in the aisles, velvet-rope posts along the carpets
  for (const [x, z] of [[-18, 17], [-13, 22], [-5, 20], [18.5, 15.6], [31, 18], [31, 23], [-31, 21], [-31, 13], [-30, -21], [-19, -14.5], [-12, -23.6], [12, -23.6], [20.5, -15.6], [31, -14]]) { K.furn('plinth', x, z, rand() * .4, ['vase_big', 'figurine'], { fill: 1 }); for (const [a, b] of [[1.3, 0], [-1.3, 0], [0, 1.3], [0, -1.3]]) K.put('pane', x + a * .8, z + b * .8, { yaw: a ? T / 2 : 0 }); }
  const urn = { r: .8, make: (x, z) => K.put('urn', x, z) }, fig = { r: .8, make: (x, z) => { K.put('stool', x, z); K.put('figurine', x, z, { y: .62 }); K.put('vase', x + .7, z + .3); } }, big = { r: .7, make: (x, z) => K.put('vase_big', x, z) };
  const keep = [[-11.6, -22.6, 11.6, -13.4], [-4.5, -27, 4.5, -10], [21, -23, 27, 12], [-27.4, -23, -20.4, 17], [-24, 11.4, 24, 15.8], [28.5, 5, 36, 18], [12, -15.6, 27, -10], [26, 17, 2, 21]];
  K.fill([-36, 14, 36, 27], 22, [fig, big, urn], { keep }); K.fill([-36, -27, 36, 14], 26, [fig, big, urn, fig], { keep });
  // THE GREAT RALLY: the Emperor's dinner service, every plate on edge, one behind the other, once round the whole gallery. He walks into the first one at the top of the stairs.
  // The wave runs down the carpet, along the back, up the west side, across the front, and its last plate leans on the first of the marble guardsmen
  const pts = [[29.6, 11.6], [25.4, 11.4], [24.2, 9.6], [24, 7], [24, -8.4], [22.8, -10.4], [20.6, -10.9], [-20.4, -10.9], [-22, -9.8], [-22.4, -8], [-22.4, 8.4], [-21.4, 10.4], [-19.4, 10.9], [14.4, 10.9], [16, 12], [16.2, 14.6], [17.4, 17], [20, 18.2], [24.3, 19.2]], way = [];
  { let i = 0, [x, z] = pts[0]; const step = .78; while (i < pts.length - 1) { const [a, b] = pts[i + 1], d = Math.hypot(a - x, b - z); if (d < step) { i++; continue; } x += (a - x) / d * step; z += (b - z) / d * step; way.push([x, z]); } }
  K.dropStock(d => way.some(([x, z]) => Math.abs(d.pos.x - x) < 1.5 && Math.abs(d.pos.z - z) < 1.5 && Math.hypot(d.pos.x - x, d.pos.z - z) < .75 + (K.STOCK[d.type].rad || .4)) && d.type !== 'statue');
  way.forEach(([x, z], i) => { const n = way[i + 1] || [25, 19.6]; K.put('service', x, z, { yaw: Math.atan2(n[0] - x, n[1] - z), id: 'rally' + i, tag: 'rally', aim: [n[0] - x, n[1] - z] }); });
  K.entity({ type: 'lot', n: 5, key: 'cowbell', pos: V(-24.6, Y + 2.1, 15 - 8 * 1.9), on: 'cow8', ground: Y });   // Lot 5: his own bell, round the neck of the last statue in the west file
}
