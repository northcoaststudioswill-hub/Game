// Every breakable thing in the shop. (Knox)
// w: speed (m/s) needed to break it. r: radius, or box: [half width, half depth]. h: height. value in pounds. colour: what is INSIDE. slots: where goods can stand on it.
const C = { tomato: 0x0fb0b4 /* was tomato red: beside a bull that reads as blood, and red is the danger colour (Knox, 03:57). Turquoise now */, mustard: 0xf0b01e, emerald: 0x149a5a, pink: 0xf2468c, cobalt: 0x2450d8, violet: 0x7a3fd0, orange: 0xf57c1f, mint: 0x5fd0a0 };
const row = (y, n, w, d = 0, z = 0) => Array.from({ length: n }, (_, i) => [n > 1 ? (i / (n - 1) - .5) * w : 0, y, z + (i % 2 ? d : -d)]);
export const STOCK = {
  // light: any speed
  cup: { w: 0, r: .2, h: .26, value: 4, colour: C.tomato, name: 'Teacup', n: 5 }, plates: { w: 0, r: .26, h: .34, value: 18, colour: C.mustard, name: 'Stack of plates', n: 9 }, plate: { w: 0, r: .3, h: .56, value: 9, colour: C.emerald, name: 'Display plate', n: 6 },
  bowl: { w: 0, r: .3, h: .26, value: 11, colour: C.pink, name: 'Fruit bowl', n: 6 }, teapot: { w: 0, r: .34, h: .46, value: 32, colour: C.orange, name: 'Teapot', n: 8 }, jug: { w: 0, r: .24, h: .5, value: 21, colour: C.mint, name: 'Milk jug', n: 6 },
  vase: { w: 0, r: .28, h: .8, value: 45, colour: C.pink, name: 'Vase', n: 9 }, vase_big: { w: 0, r: .5, h: 1.5, value: 140, colour: C.tomato, name: 'Grand vase', n: 16 }, figurine: { w: 0, r: .2, h: .55, value: 60, colour: C.violet, name: 'Shepherdess', n: 6 },
  jar: { w: 0, r: .22, h: .5, value: 24, colour: C.emerald, name: 'Ginger jar', n: 6 }, doll: { w: 0, r: .24, h: .72, value: 38, colour: C.pink, name: 'Porcelain doll', n: 7 }, block: { w: 0, box: [.24, .24], h: .48, value: 6, colour: C.mustard, name: 'Alphabet block', n: 5, skit: 1 },
  tin: { w: 0, r: .2, h: .56, value: 14, colour: C.tomato, name: 'Tin soldier', n: 5, skit: 1 }, gnome: { w: 0, r: .28, h: .85, value: 19, colour: C.orange, name: 'Garden gnome', n: 8, skit: 1 }, pot: { w: 0, r: .38, h: .6, value: 12, colour: C.emerald, name: 'Terracotta pot', n: 8 },
  pane: { w: 0, box: [.62, .06], h: 1.7, value: 26, colour: C.mint, name: 'Pane of glass', n: 12 }, lamp: { w: 0, r: .3, h: .8, value: 55, colour: C.mustard, name: 'Table lamp', n: 8 }, clock_small: { w: 0, box: [.26, .16], h: .46, value: 48, colour: C.orange, name: 'Mantel clock', n: 7 },
  // the Imperial dinner service of the gallery: plates on edge, one behind the other. A touch, and the wave runs round the whole floor (fast = its first push)
  service: { w: 0, box: [.42, .09], h: .9, value: 95, colour: C.violet, name: 'Imperial plate', n: 6, topple: 1, fast: 4.6, model: 'plate', ms: 1.6 },
  // medium: 11 m/s
  dresser: { w: 11, box: [.95, .34], h: 2.05, value: 320, colour: C.tomato, name: 'Oak dresser', n: 18, slots: [...row(.98, 4, 1.45, .04, .04), ...row(1.42, 4, 1.45, .03), ...row(2.05, 3, 1.3)] }, cabinet: { w: 11, box: [.8, .4], h: 1.95, value: 410, colour: C.pink, name: 'Glass cabinet', n: 20, slots: [...row(.62, 3, 1.05), ...row(1.2, 3, 1.05), ...row(1.95, 3, 1.1)] },
  etagere: { w: 11, box: [.85, .28], h: 2.3, value: 260, colour: C.mustard, name: 'Display stand', n: 14, topple: 1, slots: [...row(.5, 4, 1.35), ...row(1.05, 4, 1.35), ...row(1.6, 4, 1.35), ...row(2.3, 3, 1.2)] }, urn: { w: 11, r: .62, h: 1.35, value: 280, colour: C.emerald, name: 'Funeral urn', n: 18 },
  planter: { w: 11, box: [1, .4], h: .8, value: 90, colour: C.emerald, name: 'Planter', n: 14, slots: row(.8, 3, 1.3) }, toybox: { w: 11, box: [.7, .45], h: .8, value: 75, colour: C.violet, name: 'Toy chest', n: 14, slots: row(.8, 3, .9, .1) }, lamp_tall: { w: 11, r: .3, h: 2.1, value: 130, colour: C.orange, name: 'Standard lamp', n: 12, topple: 1 },
  // heavy: 16 m/s
  statue: { w: 16, r: .72, h: 2.7, value: 1900, colour: C.tomato, name: 'Marble statue', n: 30, topple: 1 }, plinth: { w: 16, box: [.55, .55], h: 1.1, value: 350, colour: C.mustard, name: 'Display plinth', n: 18, slots: [[0, 1.1, 0]] }, clock_tall: { w: 16, box: [.46, .34], h: 2.7, value: 1250, colour: C.violet, name: 'Grandfather clock', n: 26, topple: 1 },
  fountain: { w: 16, r: 1.6, h: 1.7, value: 2400, colour: C.mint, name: 'Fountain', n: 40 }, barrel_organ: { w: 16, box: [1.1, .6], h: 1.8, value: 2100, colour: C.pink, name: 'Barrel organ', n: 34 },
  // loose: hit it and it is yours to aim
  table: { w: 11, box: [.95, .62], h: .84, value: 110, colour: C.orange, name: 'Tea table', n: 14, loose: 1, slots: [...row(.84, 3, 1.2, .3), [0, .84, 0]] }, stool: { w: 0, r: .36, h: .62, value: 28, colour: C.mustard, name: 'Stool', n: 7, loose: 1 }, trolley: { w: 11, box: [.7, .42], h: .95, value: 95, colour: C.violet, name: 'Tea trolley', n: 14, loose: 1, slots: row(.95, 3, .95, .1) },
  armchair: { w: 11, box: [.55, .52], h: 1.15, value: 160, colour: C.emerald, name: 'Armchair', n: 14, loose: 1 },
  // centrepiece parts
  horse: { w: 16, box: [.38, .95], h: 2, value: 1600, colour: C.pink, name: 'Carousel horse', n: 30 }, clock_great: { w: 99, box: [1.3, .9], h: 7.6, value: 25000, colour: C.mustard, name: 'The Great Clock', n: 60, topple: 1, model: 'clock_tall', ms: 2.8 },
  // hangs from the ceiling: pos is the bottom of the piece
  chandelier: { w: 0, r: 1.05, h: 1.3, value: 2600, colour: C.mustard, name: 'Chandelier', n: 40, hang: 1 },
};
const MAT = { doll: 'doll', block: 'wood', tin: 'tin', gnome: 'terracotta', pot: 'terracotta', planter: 'terracotta', pane: 'glass', lamp: 'glass', cabinet: 'glass', chandelier: 'glass', clock_small: 'clock', clock_tall: 'clock', dresser: 'wood', etagere: 'wood', toybox: 'wood', table: 'wood', stool: 'wood', trolley: 'tin', armchair: 'wood', lamp_tall: 'tin', statue: 'stone', plinth: 'stone', fountain: 'stone', barrel_organ: 'wood', horse: 'wood', clock_great: 'clock' };
for (const [k, d] of Object.entries(STOCK)) { d.type = k; d.mat = MAT[k] || 'china'; d.rad = d.r ?? Math.hypot(d.box[0], d.box[1]); d.kind = d.hang ? 'hang' : d.loose ? 'loose' : d.topple ? 'topple' : d.slots ? 'furniture' : 'ware'; }
let auto = 0;
// Furniture with its slots filled: dress({type:'dresser', pos, yaw}, ['cup','plates'], rand, fill = .9) -> [defs]
export function dress(def, wares, rand = Math.random, fill = .92) {
  const D = STOCK[def.type], p = def.pos.isVector3 ? def.pos.toArray() : def.pos, id = def.id || `f${auto++}`, yaw = def.yaw || 0, s = Math.sin(yaw), c = Math.cos(yaw), out = [{ ...def, id }];
  for (const [x, y, z] of D.slots || []) if (rand() < fill) out.push({ type: wares[Math.floor(rand() * wares.length)], pos: [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c], yaw: yaw + (rand() - .5) * .7, on: id, tag: def.tag });
  return out;
}
