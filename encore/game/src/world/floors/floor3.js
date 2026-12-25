// Floor 3, Lamps and clocks. Arrive north-west, long-case clocks fall like dominoes down the west aisle, the great clock at the front. (blocked out)
import { ring } from './common.js';
export default function (K, G, { Y, cz }) { const { V } = K, T = Math.PI; ring(K, Y, { wall: ['cabinet', 'clock_tall'], wares: ['clock_small', 'lamp', 'clock_small'], island: 'table', floorWare: ['lamp', 'lamp_tall', 'vase'], odd: true });
  for (let i = 0; i < 10; i++) K.put('clock_tall', -27.6, 8 + i * 1.5 - 14, { yaw: T / 2 }); for (const [x, z] of [[-20, 17], [20, 17], [-20, -3], [20, -3], [-20, -18], [20, -18]]) K.put('chandelier', x, z, { y: 5.4 });
  K.carpet(-22, 18, 6, 5, { checkpoint: true, yaw: T / 2 }); K.entity({ type: 'encounter', id: 'clocks', floor: 3, pos: V(-20, Y, 8), radius: 10, foes: [{ type: 'dancer', pos: V(-20, Y, 12), yaw: T }, { type: 'spear', pos: V(-17, Y, 14), yaw: T }, { type: 'shield', pos: V(-24, Y, 13), yaw: T }] }); }
