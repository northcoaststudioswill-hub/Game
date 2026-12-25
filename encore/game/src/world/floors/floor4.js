// Floor 4, The Gallery. White, silent, priceless. Few things, each worth a fortune. The cup at the back under glass. (blocked out)
export default function (K, G, { Y, cz }) { const { V } = K, T = Math.PI;
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { K.furn('plinth', s * 16.4, -21 + i * 6.4, 0, ['vase_big'], { fill: 1 }); if (!(s > 0 && i === 3)) K.put('statue', s * 30.4, -23 + i * 7.6, { yaw: -s * T / 2 }); } for (let i = 0; i < 5; i++) K.furn('plinth', s * (8 + i * 5.4), 23.5, T, ['vase_big', 'figurine'], { fill: 1 }); }
  K.carpet(0, 13.6, 48, 3.2); K.carpet(20 + 4, -6, 3.2, 32); K.carpet(-24, -6, 3.2, 32); K.carpet(16, -13, 5, 5, { checkpoint: true, yaw: -T / 2 });
  K.entity({ type: 'cup', pos: V(0, Y + 1.3, -23.6) }); K.podium(0, -23.6, 7, 3.6, .5); K.entity({ type: 'encounter', id: 'gallery', floor: 4, pos: V(24, Y, 0), radius: 10, foes: [{ type: 'tiger', pos: V(24, Y, -9), yaw: 0 }, { type: 'dancer', pos: V(20, Y, -12), yaw: 0 }] }); }
