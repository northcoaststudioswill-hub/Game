// Pym & Daughters: the whole building (Moss). Five floors round one atrium. See the plan at the top of floors/floor0.js for the route.
import f0 from './floors/floor0.js'; import f1 from './floors/floor1.js'; import f2 from './floors/floor2.js'; import f3 from './floors/floor3.js'; import f4 from './floors/floor4.js';
export const H = 11, NAMES = ['Tableware', 'Toys and dolls', 'Garden', 'Lamps and clocks', 'The Gallery'];
export const STAGE = [20, 6.4], CZ = f => f % 2 ? 18 : -18, WEST = -32, EAST = 32;
export default function (K, G) {
  const { V } = K, floors = [], ATR = [-12, -8, 12, 8], wellIn = f => f % 2 ? [-35.3, -8.2, -28.7, 2.6] : [28.7, -2.6, 35.3, 8.2], hinge = f => f % 2 ? 1 : -1;
  for (let f = 0; f < 5; f++) {
    const Y = f * H; K.on(f, Y);
    // floor
    if (f === 0) K.slab([-36, -27, 36, 27], [], { top: 'marble', under: null }); else { const s = [-STAGE[0] / 2, CZ(f) - STAGE[1] / 2, STAGE[0] / 2, CZ(f) + STAGE[1] / 2]; K.slab([-36, -27, 36, 27], [ATR, wellIn(f), s], { top: f === 4 ? 'marble' : 'parquet' }); K.entity({ type: 'stage', pos: V(0, Y, CZ(f)), size: STAGE, hinge: hinge(f), floor: f }); }
    // walls: street front and both sides are windows, back is panelled
    const side = [6, 14.5, 23, 31.5, 40, 48.5].map(c => [c, 5.6]);
    K.wall(-36, 27, 36, 27, { door: f === 0 ? [36, 8, 6] : null, wins: [-32, -24.4, -16.8, -9.2, ...(f ? [-1.6 + 1.6] : []), 9.2, 16.8, 24.4, 32].map(x => [36 + x, 5.6]), out: 1 });
    K.wall(36, 27, 36, -27, { wins: side, out: 1 }); K.wall(-36, -27, -36, 27, { wins: side, out: 1 });
    K.wall(36, -27, -36, -27, { mat: 'plaster' }); for (let i = 0; i < 9; i++) { const x = -32 + i * 8; K.box(x, .5, -26.55, 6.6, 8.6, .18, 'wood', { solid: false }); K.box(x, 1.2, -26.42, 5.6, 7.2, .1, f % 2 ? 'plaster' : 'tile', { solid: false, collide: false }); }
    // columns round the atrium and at the corners of the aisles
    for (const [x, z] of [[-13, -9], [13, -9], [-13, 9], [13, 9], [-21.6, -12.6], [21.6, -12.6], [-21.6, 12.6], [21.6, 12.6]]) K.column(x, z, f === 4 ? 12 : 10.1);
    // balustrades
    if (f) { K.balustrade([[-12.2, -8.2], [12.2, -8.2], [12.2, 8.2], [-12.2, 8.2], [-12.2, -8.2]]); const [x0, z0, x1, z1] = wellIn(f); if (f % 2) K.balustrade([[x1 + .2, z0], [x1 + .2, z1 + .2], [x0 + .4, z1 + .2]]); else K.balustrade([[x0 - .2, z1], [x0 - .2, z0 - .2], [x1 - .4, z0 - .2]]); }
    // stairs to the next floor, with their shutter
    if (f < 4) { const west = f % 2 === 0, x = west ? WEST : EAST, z0 = west ? 10 : -10, z1 = west ? -8 : 8, s = west ? 1 : -1; K.stairs(x, z0, z1, 6, H); K.box(x - 3.5, 0, z0 + s * 1.2, .8, 6.2, .9, 'wood', {}); K.box(x + 3.5, 0, z0 + s * 1.2, .8, 6.2, .9, 'wood', {}); K.box(x, 5.2, z0 + s * 1.2, 7.8, 1.5, 1, 'wood', { solid: false }); K.entity({ type: 'gate', pos: V(x, Y, z0 + s * 1.2), width: 6.2, height: 5.2, floor: f, face: s }); K.carpet(x, z0 + s * 5, 6, 5.4, { checkpoint: true, yaw: west ? Math.PI : 0 }); }
    if (f) { const west = f % 2 === 1; K.carpet(west ? WEST : EAST, west ? -11.6 : 11.6, 6, 5, { checkpoint: true, yaw: west ? Math.PI / 2 : -Math.PI / 2 }); }
    floors.push({ name: NAMES[f], y: Y, spawn: { pos: f === 0 ? V(0, .1, 22) : V(f % 2 ? WEST : EAST, Y + .1, f % 2 ? -11.6 : 11.6), yaw: f === 0 ? Math.PI : f % 2 ? Math.PI / 2 : -Math.PI / 2 }, bounds: [-36, -27, 36, 27], centre: V(0, Y, CZ(f)) });
    K.entity({ type: 'centre', floor: f, pos: f === 4 ? V(0, Y + .5, -23.6) : V(0, Y, CZ(f)) });   // the cup's case stands on a podium behind the stage
    [f0, f1, f2, f3, f4][f](K, G, { Y, cz: CZ(f) });
    // corners carry him round, goods stand on the seat
    const CR = 4.6, IX = 35.7, IZ = 26.7; K.dropStock(d => Math.abs(d.pos.x) > IX - CR - .3 && Math.abs(d.pos.z) > IZ - CR - .3 && Math.hypot(Math.abs(d.pos.x) - (IX - CR), Math.abs(d.pos.z) - (IZ - CR)) > CR - 1.1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { K.corner(sx, sz, IX, IZ, CR); const w = [['vase', 'plates', 'teapot'], ['doll', 'tin', 'block'], ['pot', 'gnome', 'pot'], ['clock_small', 'lamp', 'clock_small'], ['figurine', 'vase', 'jar']][f]; for (let i = 0; i < 7; i++) { const a = (i + 1) / 8 * Math.PI / 2, r = CR + .55; K.put(w[i % 3], sx * (IX - CR + Math.cos(a) * r), sz * (IZ - CR + Math.sin(a) * r), { y: 1.05 }); } K.put(['vase_big', 'figurine', 'jug', 'lamp', 'vase_big'][f], sx * (IX - .75), sz * (IZ - .75), { y: 1.05 }); }
    // fighting rings: nothing taller than the bull's knee near an encounter, and half of the rest gone, so a player can see which way a guard faces
    for (const e of K.entities) if (e.type === 'encounter' && e.floor === f) { const near = d => Math.hypot(d.pos.x - e.pos.x, d.pos.z - e.pos.z) < 6.5, gone = new Set(); K.dropStock(d => { const top = d.pos.y - Y + (K.STOCK[d.type]?.h || .5); if (near(d) && !d.id?.startsWith?.('domino') && d.tag !== 'rally' && d.type !== 'chandelier' && (top > .95 || d.on || K.rand() < .5)) { if (d.id) gone.add(d.id); return true; } return false; }); K.dropStock(d => d.on && gone.has(d.on)); }
  }
  // roof light over the atrium, and the street outside
  K.entity({ type: 'finder', pos: V(0, 0, 0) });
  K.on(4, 5 * H + 1); K.slab([-36, -27, 36, 27], [[-12, -8, 12, 8]], { top: 'wood', under: 'plaster', th: .8 }); for (let i = -2; i <= 2; i++) K.box(i * 4.8, -.9, 0, .3, .5, 16, 'iron', { solid: false, collide: false }); for (const z of [-4, 0, 4]) K.box(0, -.9, z, 24, .5, .3, 'iron', { solid: false, collide: false });
  K.on(0, 0); K.box(0, -.6, 40, 90, .55, 26, 'cobble', { solid: false }); K.carpet(0, 32, 6, 10); for (const x of [-9, 9]) K.box(x, -.1, 40, .5, 1.6, 22, 'iron', { solid: false }); K.box(0, -.1, 51, 18, 1.6, .5, 'iron', { solid: false }); K.entity({ type: 'frontdoor', pos: V(0, 0, 27), width: 7.6, height: 5.8 });
  return { name: 'Pym & Daughters', floors, spawn: floors[0].spawn, killY: -12, mood: 'morning', atrium: ATR, height: 5 * H + 1 };
}
