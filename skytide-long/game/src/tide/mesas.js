// Coral Mesas with the sea in them (Ivo): the arches ring when you sail through, the vents throw you up to the gongs.
import { gates, vents, together } from './play.js';
export const GATES = [{ x: -1, z: 116, yaw: 0, w: 12, y0: 4, y1: 23 }, { x: 23.5, z: -37.5, yaw: .918, w: 7.5, y0: 25, y1: 36 }, { x: 0, z: -96, yaw: 0, w: 7, y0: 44, y1: 57 }];
export const VENTS = [[-8, 97, 4], [6, 67, 11], [15.8, 15.8, -1], [-30, 14, -40], [-20, -47, 24], [9, -58, 24], [30, -60, 24], [13, -92, 44], [-14, -90, 44]];
export default G => together(gates(G, GATES), vents(G, VENTS));
