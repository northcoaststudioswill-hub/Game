// The Kelp Cathedral with the sea in it (Ivo): in through the rose window and it rings, and under the nave the old vents breathe.
import { gates, vents, together } from './play.js';
export const GATES = [{ x: 0, z: 26, yaw: 0, w: 5, y0: 19.6, y1: 30.6 }, { x: 0, z: -57, yaw: 0, w: 3.8, y0: 7.8, y1: 17.3 }];
export const VENTS = [[0, 92, 6], [2, 66, 6], [-20, 40, 6], [-7, -20, 11], [9, -42, 8], [24, -60, 0], [-24, -66, 0], [0, -98, 0], [22, -86, 0]];
export default G => together(gates(G, GATES), vents(G, VENTS));
