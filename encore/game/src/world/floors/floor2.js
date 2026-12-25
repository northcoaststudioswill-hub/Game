// Floor 2, Garden. Arrive south-east, east aisle north, glasshouse at the back, west aisle south. (blocked out)
import { ring } from './common.js';
export default function (K, G, { Y, cz }) { const { V } = K, T = Math.PI; ring(K, Y, { wall: ['planter', 'etagere'], wares: ['pot', 'gnome', 'pot'], island: 'planter', floorWare: ['pot', 'gnome', 'urn'] });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) K.put('pane', 12 * s + (i % 2) * .1, -23 + i * 1.2, { yaw: T / 2 }); K.put('fountain', 30, -14.8); K.put('fountain', -30, -14.8);
  K.carpet(27.5, -20, 6, 5, { checkpoint: true, yaw: -T / 2 }); K.entity({ type: 'encounter', id: 'garden', floor: 2, pos: V(20, Y, -8), radius: 10, foes: [{ type: 'spear', pos: V(21, Y, -11), yaw: 0 }, { type: 'gnome', pos: V(17, Y, -13), yaw: 0 }, { type: 'shield', pos: V(24, Y, -12), yaw: 0 }] }); }
