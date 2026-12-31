// Level 1: Coral Mesas (Moss). One idea per place, each taught somewhere safe before it matters.
//  Beach: run, jump. Shelf cliff: first gong (throw). Shelf: first snapper. Cleft: two gongs in a row, then crumbling plates.
//  West island: shell lid (slam) opens a vent. Garden: first real fight. Great Mesa: everything, climbing round to the bell you saw at the start.
import * as THREE from 'three';
import { lerp, smooth, clamp } from '../kit.js';
import { CARILLON, OVERTURE, WESTWARD } from '../carillon.js';
export const seed = 23;
export default function (K, G) {
  const n = (x, z, f, o = 0) => K.n3(x * f, o, z * f), SEA = 72, E = K.entity, TOP = 44, MZ = -100, MR = 24;
  // ---------- seabed
  const zShelf = x => 78 + 3 * n(x, 0, .06, 1), zCleftA = x => 45 + 3.5 * n(x, 0, .05, 2) + Math.abs(x) * .12, zCleftB = x => -8 + 4 * n(x, 0, .05, 3) - Math.abs(x) * .06 + 3.5 * Math.exp(-(((x + 34) / 9) ** 2));
  const SX = .66, SZ = -.751; let plat0 = 0;   // direction of the slide: from the vent's crest down to the fighting bowl (Ivo)
  function h(x, z) {
    const beach = 4 + 1.1 * n(x, z, .05, 4) + .3 * n(x, z, .16, 5) + smooth(118, 138, z) * 4.5, shelf = 11 + .35 * n(x, z, .09, 6), plat = 24 + .5 * n(x, z, .06, 7) + .25 * n(x, z, .17, 8);
    const t1 = smooth(1, .88, Math.hypot((x - 30) / 20, (z + 35) / 18) + .13 * n(x, z, .12, 15)), t2 = smooth(1, .86, Math.hypot((x - 34) / 11, (z + 38) / 11) + .13 * n(x, z, .15, 16)), t3 = smooth(1, .88, Math.hypot((x + 36) / 16, (z + 52) / 20) + .13 * n(x, z, .13, 17)), bowl = smooth(1, .75, Math.hypot(x + 9, z + 39) / 15);
    const garden = plat + 2.3 * t1 + 2.2 * t2 + 2.4 * t3 - 1.1 * bowl;   // stepped banks round a shallow fighting bowl
    const sx = x + 33, sz = z + 14, su = sx * SX + sz * SZ, sv = sx * -SZ + sz * SX;   // the Long Dune: along the slide, and across it
    const dune = smooth(-9, -3, su) * smooth(27, 3, su) * smooth(13 + .12 * su, 5, Math.abs(sv)), trough = smooth(2, 9, su) * smooth(30, 22, su);
    plat0 = garden + 9 * dune + trough * (1.3 * Math.exp(-(((Math.abs(sv) - 6.6) / 1.9) ** 2)) - .5 * Math.exp(-((sv / 4) ** 2)));
    let y = lerp(shelf, beach, smooth(zShelf(x) - 1.6, zShelf(x) + 1.9, z));
    const rx = Math.abs(x + 1.5 * Math.sin(z)), rift = Math.exp(-(((z - 103 - 1.5 * Math.sin(x * .2)) / 2.1) ** 4)) * (1 - smooth(9, 17, rx)); y -= rift * 2.6;          // small safe ditch: first jump
    const a = smooth(zCleftA(x) + 1.2, zCleftA(x) - 5, z), b = smooth(zCleftB(x) - 1.2, zCleftB(x) + 5, z); y = z < 18 ? plat0 : y; y = lerp(y, -48 + 6 * n(x, z, .04, 9), a * b);
    const hw = lerp(lerp(56, 38, smooth(-20, 50, z)), 33, smooth(70, 90, z)) + 7 * n(x * .3, z, .045, 10), w = Math.abs(x) - hw, wall = smooth(0, 7, w) * (13 + 7 * n(x, z, .035, 11)) + smooth(8, 26, w) * (9 + 9 * n(x, z, .03, 12)) + smooth(30, 80, w) * 12;
    y += Math.max(0, wall) * (1 - a * b * .96) + 60 * a * b * smooth(92, 118, Math.abs(x) + 6 * n(x, z, .05, 14)) + smooth(147, 156, z) * 16 * (1 - smooth(0, 7, w)) + smooth(-142, -156, z) * (20 + 8 * n(x, z, .04, 13)) * (1 - smooth(0, 7, w));
    return y;
  }
  { const T = (x0, x1, z0, z1, step, stitch) => K.terrain({ x0, x1, z0, z1, step, h, tile: 64, stitch }); // fine grid where the cliffs are played on, coarse elsewhere
    T(-64, 64, -72, 88, 1, 2); T(-128, -64, -72, 88, 2); T(64, 128, -72, 88, 2); T(-128, 128, -190, -72, 2); T(-128, 128, 88, 180, 2); }

  K.zone({ min: K.V(-60, 0, 100), max: K.V(60, 40, 160), pitch: .06, dist: 8.5 });   // look a little up at the start: the bell sits inside the arch
  // ---------- 1. Beach: run and jump
  K.arch([-17, 4, 117], [15, 4, 115], 23, 2.9); K.boulder(-21, 5, 119, 4); K.boulder(18.5, 5, 111.5, 2.6);  // frames the great bell from the first frame
  K.trail([[0, 133], [2, 124], [0, 115], [-1, 107]], 9); K.hop([-1, K.gy(-1, 106.5), 106.5], [0, K.gy(0, 98.5), 98.5], 4, 2.2);
  K.table(-10, 95, 3.6, 5.9); K.table(-17, 90, 3.2, 8.2, { mat: 'coral_b' }); K.ringOf(-17, 9.1, 90, 1.6, 6);                           // optional hop-up, pays pearls
  K.entity({ type: 'hint', pos: [0, 4, 108], radius: 10, delay: 7, until: 'player:jump', action: 'jump', text: 'Jump' });
  // relic 1: in plain sight on the high east ledge, up a staircase of corals that starts beside the arch
  K.mesa(17, 97, 4.2, 5.5, { topMat: 'sand' }); K.table(23, 89.5, 3, 7.8); K.table(26.5, 97.5, 2.8, 10.2, { mat: 'coral_b' }); K.table(24.5, 106.5, 2.7, 12.6); K.mesa(24, 116.5, 4.6, 15, { base: 0 });
  for (const [x, y, z] of [[17, 5.5, 97], [23, 7.8, 89.5], [26.5, 10.2, 97.5], [24.5, 12.6, 106.5]]) K.pearl(x, y + .9, z);
  E({ type: 'relic', index: 0, pos: [24, 16.4, 117.5] });

  // The first song: four gongs over the beach, the first in the arch, a throw away from the first step. The best thing in the game stands at the front; running underneath works as before (Ivo)
  for (const [x, y, z] of OVERTURE) { const top = y + 1.5; K.beam([x, top, z], [x, z > 112 ? 24 : SEA + 1, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x - .55, top, z], [x + .55, top, z], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none' }); }
  K.entity({ type: 'hint', pos: [0, 5, 121], radius: 9, delay: 2.2, until: 'gong', action: 'throw', text: 'Throw your clapper at the gong' });

  // ---------- 2. Shelf cliff: 7 m, too high to jump. The gong hangs in front of it.
  K.gong(0, 8.9, 84, { id: 'first', side: 2.6 }); K.trail([[1, 97], [0, 89]], 3); K.hop([0, 10, 84], [0, 11, 73], 4, 2.4);
  K.boulder(-8, 5, 80, 3.2); K.boulder(9.5, 5, 79.5, 3.6);
  K.entity({ type: 'hint', pos: [0, 4, 86], radius: 11, delay: 6, until: 'gong', action: 'throw', text: 'Throw your clapper at the gong' });
  K.put('checkpoint', 5, 68.5, { face: Math.PI });
  // Shelf: one snapper on safe ground, a second gong to a pearl plate for those who want to try again
  K.put('snapper', -7, 58, { leash: 7 }); K.table(17, 60, 3, 18.5, { mat: 'coral_b' }); K.gong(12, 15.4, 62.5, { yaw: -1.1 }); K.ringOf(17, 19.4, 60, 1.5, 6);
  K.trail([[3, 64], [0, 56], [0, 49]], 5);

  // ---------- 3. The Cleft: two gongs in a row over the deep
  K.gong(0, 14.2, 37.6, {}); K.gong(0, 15, 30, { side: -2.4 }); K.hop([0, 14, 37], [0, 14, 30], 3, 1.8); K.hop([0, 14.5, 30], [0, 12, 21], 3, 2);
  K.mesa(0, 17, 8.5, 12, { base: -50, strata: .9 }); K.put('checkpoint', 4.5, 20, { face: -2 }); K.put('snapper', -4, 12.4, { leash: 3 });
  // relic 2: a plate far below the island's east side. Look down to see it. A vent brings you back.
  K.table(14.5, 18, 4.6, -.5, { base: -50, mat: 'coral_a' }); K.entity({ type: 'relic', index: 1, pos: [13, .9, 21] }); K.entity({ type: 'vent', pos: [15.8, -.55, 15.8], height: 15.5, radius: 1.3 }); K.pearl(10.5, 9, 18); K.pearl(11.5, 5.5, 18); K.pearl(12.3, 2.5, 18.5);
  // crumbling plates to the west island
  for (const [x, y, z] of [[-12.6, 12.5, 14.6], [-18.6, 13.4, 11], [-24.4, 14.4, 6.8]]) { K.crumble(x, y, z, { base: -50, r: 2.4, hold: 1.1 }); K.pearl(x, y + 1, z); }
  for (const [x, y, z] of WESTWARD) { K.beam([x, y + 1.5, z], [x, SEA + 1, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x - .2, y + 1.5, z + .5], [x + .2, y + 1.5, z - .5], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none', yaw: 1.2 }); }
  K.mesa(-33, -.5, 8, 15.5, { base: -50, strata: .9 }); K.put('checkpoint', -29.5, 4, { face: Math.PI });

  // under the west island's edge towards the wall: a coral that catches, and a sponge that gives you back (13 falls in three runs there, Tess)
  K.table(-17.5, -4.5, 4.4, 9.4, { base: -50, mat: 'coral_a' }); K.entity({ type: 'spring', pos: [-19.4, 9.42, -3.6], power: 29, r: 1.2 }); K.pearl(-20.5, 14, -3); K.pearl(-22, 18, -2.4);

  // ---------- 4. The shell lid: drop on it bell-first and the vent opens
  K.entity({ type: 'vent', pos: [-34, 15.5, -4.6], height: 25.5, radius: 1.7, capped: true, id: 'lid' }); for (let i = 0; i < 6; i++) K.pearl(-34, 17.5 + i * 3.6, -4.6);
  K.mesa(-34, -13.6, 4.8, 33.4, { base: -20, rz: 1.05, wob: .08 });   // landing shelf that reaches towards the vent
  K.entity({ type: 'hint', pos: [-34, 15.5, -4], radius: 8, delay: 7, until: 'vent:open', action: 'slam', text: 'Jump, then drop bell-first' });

  // ---------- 5. Garden plateau (24 m): first fight, springs, sightline to the Great Mesa
  K.put('checkpoint', -37, -15.5, { face: 2.4, from: 60 });
  // The Long Dune: nine metres down in two seconds. Hold the bell button and it is a slide, press jump at the foot and it is a flight to the first gong. Running down works too.
  { const at = (u, v = 0) => [-33 + SX * u - SZ * v, -14 + SZ * u + SX * v]; for (const u of [5, 8.5, 12, 15.5, 19, 22.5]) { const [x, z] = at(u, 1.6 * Math.sin(u * .33)); K.pearl(x, K.gy(x, z) + .8, z); }
    const [x, z] = at(26); K.hop([x, K.gy(x, z), z], [-7, 25.5, -46.5], 5, 3.4);
    E({ type: 'hint', pos: [...at(1).slice(0, 1), 33.4, at(1)[1]], radius: 6, delay: 1.2, until: 'player:slide', action: 'slam', text: 'Hold to slide' }); }
  K.put('encounter', -9, -39, { radius: 13, id: 'garden', waves: [[{ type: 'snapper', pos: K.V(-13, K.gy(-13, -43), -43) }, { type: 'snapper', pos: K.V(-4, K.gy(-4, -35), -35) }], [{ type: 'charger', pos: K.V(-5, K.gy(-5, -45), -45) }, { type: 'snapper', pos: K.V(-14, K.gy(-14, -36), -36) }]], reward: { type: 'pearls', pos: K.V(-9, K.gy(-9, -39) + 1.2, -39), n: 8 } });
  K.put('spring', -24, -45, { power: 24 }); K.mesa(-31, -51, 5, 33); K.ringOf(-31, 33.9, -51, 2.4, 8);
  K.arch([17, 24, -29], [30, K.gy(30, -46), -46], 12, 2.2, { mat: 'rock' }); K.table(24, -20, 4, 29.4); K.table(31, -22, 3, 32, { mat: 'coral_b' }); K.table(38, -28, 3.4, 34.6); K.ringOf(38, 35.5, -28, 1.8, 6);
  K.boulder(9, 24.6, -26, 2.6); K.boulder(-42, 25, -34, 4); K.boulder(40, 25, -52, 5); K.boulder(12, 24.4, -52, 1.8);

  // ---------- 6. The Great Mesa: climb round it to the bell
  K.mesa(0, MZ, MR, TOP, { base: 16, wob: .035, strata: .7, seed: 4, flare: .2 });
  const R = y => MR * (.94 + .2 * clamp((TOP - y) / 28) ** 2 + .02) + 2.1, P = (deg, y, w, o = 0) => { const a = deg * Math.PI / 180, r = R(y) + o; return [Math.cos(a) * r, y, MZ + Math.sin(a) * r, w]; };
  const spiral = (d0, d1, y0, y1, w0 = 5.4, w1 = 5.4) => { const m = Math.max(3, Math.round(Math.abs(d1 - d0) / 14)); K.path(Array.from({ length: m + 1 }, (_, i) => P(lerp(d0, d1, i / m), lerp(y0, y1, i / m), lerp(w0, w1, i / m))), 5.4, { th: 3.4, mat: 'rock' }); };
  const along = (d0, d1, y0, y1, c, up = .9) => { for (let i = 0; i < c; i++) { const t = (i + .5) / c, p = P(lerp(d0, d1, t), lerp(y0, y1, t)); K.pearl(p[0], p[1] + up, p[2]); } }, on = (type, deg, y, o = {}) => { const p = P(deg, y, 0, o.off || 0); return K.entity({ type, pos: K.V(p[0], K.gy(p[0], p[2], y + 3) + (o.lift || 0), p[2]), ...o }); };
  K.trail([[-3, -52], [4, -62], [4, -70]], 4); { const p = P(84, 23.4); K.path([[4, K.gy(4, -62) - .3, -62], [p[0] + .5, 24, p[2] + 2.4], P(74, 24.8)], 6, { th: 2, mat: 'rock' }); }
  // Low road: gongs on coral stems from the garden to the ledge and along it. Walking works too, but whoever flies never slows down (Ada).
  const stem = (deg, y, o = 0) => { const p = P(deg, y, 0, o), a = deg * Math.PI / 180; K.gong(p[0], p[1], p[2], { yaw: -a, side: 4.4 }); };
  K.gong(-6, 27.6, -49, { side: 4.6 }); K.gong(-1, 28.4, -56, { side: -4.8 }); K.gong(3, 29, -63.5, { side: 5 });
  spiral(80, 57, 24.4, 26.2, 6, 5); spiral(46, 22, 27, 29, 5, 5); along(76, 60, 25, 26.2, 2); along(43, 26, 27.4, 29, 3);   // the ledge has fallen away in the middle
  for (const [d, y] of [[67, 29.4], [51, 30.4]]) stem(d, y); K.pearl(...P(51, 32.6)); K.pearl(...P(59, 32)); on('snapper', 40, 27.6, { leash: 3 });
  // gap 1: a coral lift swinging between two ledges
  { const a = P(12, 29.6), b = P(-10, 32.2); const g = new THREE.CylinderGeometry(2.3, 1.5, .8, 18, 1).translate(0, -.4, 0); K.mover([[g, 'coral_a'], [new THREE.CylinderGeometry(.5, .16, 2.6, 8).translate(0, -1.9, 0), 'coral_b']], (t, o) => { const u = t / 7 % 1, f = smooth(.2, .5, u) - smooth(.7, 1, u); o.position.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)); }); K.pearl(...P(1, 32.4)); stem(0, 34.2, .6); }   // the gong saves whoever flies the wait for the lift
  // Fall off the climb and a vent below brings you back to where you slipped, not to the foot of the mesa
  for (const [d, o, top] of [[-15, 4.6, 36.5], [-122, 5, 42.5]]) { const p = P(d, 30, 0, o), y = K.gy(p[0], p[2], 34); E({ type: 'vent', pos: [p[0], y, p[2]], height: top - y, radius: 1.5 }); }
  spiral(-20, -72, 32.4, 35.4); on('checkpoint', -26, 33, { face: Math.PI, off: -.8 }); on('spitter', -62, 35, { off: -.6 }); along(-30, -58, 33.4, 35, 4);
  // gap 2: drifters as stepping stones round the back, over the drop
  for (const [d, y] of [[-85, 38], [-101, 39.2], [-117, 40.2]]) { const p = P(d, y, 0, 2.2); K.entity({ type: 'drifter', pos: p.slice(0, 3), respawn: 3 }); K.pearl(p[0], p[1] + 3.2, p[2]); }
  spiral(-130, -246, 37.6, 41.6, 5.4, 6.4); on('checkpoint', -136, 38.2, { face: 0, off: -.8 }); along(-142, -232, 38.2, 41.2, 7); on('snapper', -178, 39.4, { leash: 3 });
  for (const [d, y] of [[-200, 43.6], [-215, 44.2], [-229, 44.8]]) stem(d, y, .4);
  on('spring', -243, 41.6, { power: 23, off: -.3 });   // the climb ends on the garden side, so you can see where it goes from below

  // ---------- 7. Summit: whale-rib arch and the great bell
  const bz = MZ - 4; K.arch([-11, TOP, bz], [11, TOP, bz], 17, 1.5, { mat: 'bone' }); K.arch([-10, TOP, bz - 8], [10, TOP, bz - 8], 12, 1.1, { mat: 'bone' }); K.arch([-9.5, TOP, bz + 8], [9.5, TOP, bz + 8], 13, 1.1, { mat: 'bone' });
  K.beam([0, 58, bz], [0, 61, bz], .5, .5, { mat: 'rope' }); K.entity({ type: 'finish', pos: [0, 58, bz], r: 4 });
  K.gong(0, 47.8, bz + 10.5, { side: 3 }); K.trail([[-16, -98], [-8, -88], [0, -86]], 5); K.pearl(0, 51.5, bz + 7);
  // relic 3: gongs on chains from the sea itself, up to the bright eye. Start: the sponge on the summit's west lip.
  const cx = -14, cz = MZ - 8; K.put('spring', cx, cz, { power: 25, from: 50 });
  const up = [[-19, 54, -112], [-25, 58.4, -116], [-31, 62.6, -112], [-33, 66.6, -105]]; for (const [x, y, z] of up) K.gong(x, y, z, { mount: 'chain', sky: SEA, yaw: 1 });
  K.entity({ type: 'breach', pos: [-33, SEA, -99], radius: 5, swim: 17, depth: 15 }); K.entity({ type: 'relic', index: 2, pos: [-33, SEA + 11, -99] }); for (let i = 0; i < 10; i++) { const a = i * .9; K.pearl(-33 + Math.cos(a) * (3 + i * .8), SEA + 2.5 + i * .9, -99 + Math.sin(a) * (3 + i * .8)); }

  // ---------- 8. The carillon: ten gongs on chains from the sea, from the garden tower round the front of the mesa to the great bell. Nobody has to. One flight, no ground, a whole scale and more (Ada).
  for (const [x, y, z, yaw] of CARILLON) K.gong(x, y, z, { mount: 'chain', sky: SEA, yaw });

  // ---------- scenery that explains the scale: mesas standing in the Cleft and along the rim
  for (const [x, z, r, t] of [[42, 22, 9, 6], [64, 12, 12, 19], [-62, 22, 11, 9], [88, 28, 14, 14], [-92, 14, 15, 22], [30, 6, 5, -4], [-12, 34, 4, -12], [22, 36, 5, -8]]) K.mesa(x, z, r, t, { base: -52, strata: 1, wob: .26, shoulder: .35 });
  for (const [x, z, r, t] of [[43, -74, 8, 34], [54, -96, 9, 41], [47, -124, 10, 37], [-42, -80, 7, 36], [-50, -104, 10, 45], [-34, -132, 9, 33], [14, -138, 8, 31]]) K.mesa(x, z, r, t, { strata: .9, wob: .28, shoulder: .5, flare: .4 });
  return { name: 'Coral Mesas', spawn: { pos: [0, h(0, 137) + .1, 137], yaw: Math.PI }, killY: -14, mood: 'mesas', seaY: SEA, landmark: { x: 0, z: bz }, bounds: { min: [-130, -50, -190], max: [130, SEA, 180] }, heightAt: h };
}
