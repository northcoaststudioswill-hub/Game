// Shared layouts for floors 1 to 4 while they are blocked out: aisles, islands, wall furniture. Every aisle keeps 6 m clear.
const T = Math.PI;
export function ring(K, Y, { wall = ['dresser', 'cabinet'], wares = ['cup'], island = 'table', floorWare = ['vase'], odd = false, counters = true }) {
  const land = z => odd ? z < -13 : z > 13;                 // where the slab from the floor above comes down: x -11..11, keep it clear
  for (let i = 0; i < 9; i++) { const x = -31 + i * 7.7; if (!(land(25) && Math.abs(x) < 12)) K.furn(wall[i % wall.length], x, 25.4, T, wares); if (!(land(-25) && Math.abs(x) < 12)) K.furn(wall[(i + 1) % wall.length], x, -25.5, 0, wares); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const z = -21 + i * 6; if (Math.abs(z) < 14.5 && (s < 0) === !odd) continue; if (Math.abs(z) < 11.5 && (s < 0) === odd) continue; K.furn(wall[i % wall.length], s * 34.7, z, -s * T / 2, wares); }
  // low islands along the aisles and goods along the skirting, so there is always something to run through
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const x = s * (13.5 + (i % 13) * 1.15), z = i < 13 ? 11.2 : -11.2; if (Math.abs(Math.abs(x) - 25.5) < 2.6) continue; K.put(wares[i % wares.length], x, z + (i % 2) * .7); }
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) if (!(land(s * 20))) K.put(floorWare[i % floorWare.length], -12 + i * 1.6, s * (22.6 + (i % 2) * .8));
  for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { K.put(wares[i % wares.length], s * (13.6 + (i % 2) * .6), -6.6 + i * 1.45); K.put(floorWare[i % floorWare.length], s * (27.2 - (i % 3) * .5), -19 + (i < 5 ? i * .9 : 38 - (i - 5) * .9)); }
  if (counters) for (const s of [-1, 1]) for (const [x, z, l] of [[17.6, -5.5, 6.6], [22.6, 1, 5.6], [17.6, 7.2, 6.6]]) { K.counter(s * x, z, l); K.row(wares, s * x - l / 2 + .6, z, s * x + l / 2 - .6, z, Math.round(l * 2.4), { y: 1.05, jit: .1 }); }
  for (const s of [-1, 1]) for (const [x, z] of [[17, 13.4], [20.5, 22.2], [30.6, 20.4], [17, -13.4], [20.5, -22.2], [30.6, -20.4]]) { K.furn(island, s * x, z, K.rand() * 3, wares); for (let i = 0; i < 4; i++) K.put(floorWare[i % floorWare.length], s * x + Math.cos(i * 1.6 + z) * 1.9, z + Math.sin(i * 1.6 + z) * 1.7); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) K.put(floorWare[i % floorWare.length], -9 + i * 2.6, s * 10);
}
