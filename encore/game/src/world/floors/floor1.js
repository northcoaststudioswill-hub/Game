// Floor 1, Toys and dolls. Arrive north-west, west aisle south, carousel at the front, east aisle north to the next stairs. (blocked out)
import { ring } from './common.js';
export default function (K, G, { Y, cz }) { const { V } = K, T = Math.PI; ring(K, Y, { wall: ['etagere', 'toybox', 'cabinet'], wares: ['doll', 'tin', 'block', 'block'], island: 'toybox', floorWare: ['block', 'tin', 'doll', 'block'], odd: true });
  K.carpet(-22, 18, 6, 5, { checkpoint: true, yaw: T / 2 }); K.entity({ type: 'encounter', id: 'toys', floor: 1, pos: V(-22, Y, 6), radius: 10, foes: [{ type: 'shield', pos: V(-22, Y, 9), yaw: T }, { type: 'spear', pos: V(-18, Y, 12), yaw: T }] });
  for (let y = 0; y < 4; y++) for (let i = 0; i < 9 - y * 2; i++) K.put('block', -26 + (i - (9 - y * 2) / 2) * .55, 22, { y: y * .5 }); }
