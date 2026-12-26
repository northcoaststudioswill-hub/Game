// Level 3: Lantern Deep (Moss). A winding trench below the seabed, travelling -z. YOUR RING IS THE LIGHT.
//  Lip (last daylight) > two-lamp door > glimmer bridge > the grotto that is not a grotto > lamp garden > a chain of gongs that lights the trench for good.
import * as THREE from 'three';
import { lerp, smooth, clamp } from '../kit.js';
export const seed = 77;
export default function (K, G) {
  const n = (x, z, f, o = 0) => K.n3(x * f, o, z * f), E = K.entity, V = K.V, cx = z => 13 * Math.sin(z * .021 + .4) * smooth(125, 90, z), at = (dx, z) => [cx(z) + dx, z];
  const AZ = 9, AX = cx(AZ), WZ1 = 71, WZ2 = -44;            // angler centre, the two walls with doors
  function h(x, z) {
    const w = 1.1 * n(x, 0, .11, 1), zz = z + w, d = x - cx(z), pit = -34 + 5 * n(x, z, .05, 2);
    let y = 40 + smooth(108, 128, z) * 3; const st = (e, to, k = 1.1) => { y = lerp(y, to, smooth(e + k, e - k, zz)); };
    st(101, 34); st(93, 29); st(86, 24); st(61, pit); st(30.5, 22); st(-8, 48, 1); st(-55, pit); st(-122, 57); y += .35 * n(x, z, .09, 3) + .15 * n(x, z, .23, 4);
    const side = Math.max(0, 1 - Math.hypot((d + 14) / 6.5, (z - 92) / 7)); y = lerp(y, -30, smooth(.0, .22, side));                                                    // pit beside the first steps
    for (const [wz, hh] of [[WZ1, 17], [WZ2, 15]]) y += hh * smooth(3.1, 2, Math.abs(zz - w - wz)) * smooth(3.1, 4.6, Math.abs(d));                                        // walls with a door gap
    const dz = z - AZ, bw = 7.2 * (1 - .52 * clamp(dz / 13) ** 2), b = Math.max(Math.abs(x - AX) / bw, dz > 0 ? dz / 14.6 : 0); y = lerp(y, 11, smooth(1.05, .97, b) * smooth(-7.6, -6.4, z)); // the angler's bed
    const hw = 17 + 3 * n(z * .5, 1, .09, 5) + 6 * smooth(112, 135, z) - 2.5 * smooth(-58, -70, z) + 5 * smooth(-122, -134, z), a = Math.abs(d) - hw + 1.6 * n(x, z, .13, 6), wall = smooth(0, 5, a), top = 86 + 8 * n(x, z, .03, 7);
    y = lerp(y, top - (1 - smooth(5, 26, a)) * 16, wall); y = Math.max(y, lerp(-60, 74 + 6 * n(x, z, .06, 8), smooth(-146, -152, z))); if (z > 146) y = Math.max(y, lerp(y, 66 + 6 * n(x, z, .05, 9), smooth(146, 153, z))); return y;
  }
  { const T = (x0, x1, step, stitch) => K.terrain({ x0, x1, z0: -170, z1: 166, step, h, mat: 'sand', tile: 56, stitch }); T(-42, 42, 1, 2); T(-82, -42, 2); T(42, 82, 2); }
  const lamp = (dx, y, z, o = {}) => { const [x, zz] = at(dx, z); E({ type: 'bellcoral', pos: V(x, y, zz), ...o }); return [x, y, zz]; }, hang = (dx, y, z, o = {}) => { const p = lamp(dx, y, z, { stand: false, ...o }); K.chain(p[0], y + .95, p[2], 88); return p; }, glim = (dx, y, z, group, r) => { const [x, zz] = at(dx, z); E({ type: 'glimmer', pos: V(x, y, zz), group, r }); };
  const pearl = (dx, y, z) => K.pearl(cx(z) + dx, y, z), put = (t, dx, z, o) => K.put(t, cx(z) + dx, z, o), trail = (l, c, o) => K.trail(l.map(([d, z]) => at(d, z)), c, o);

  // ---------- 1. The lip. Daylight behind you, dark ahead, the first bell-coral at the bottom of the steps
  K.arch([-15, 41, 112], [15, 41, 110], 17, 2.6); trail([[0, 128], [2, 116], [0, 106]], 6); pearl(0, 36, 97); pearl(0, 31, 89.5);
  lamp(3.4, 32.6, 89.2, { group: 'first', hold: 14, reach: 24, side: 1.5, drop: 3.6, note: 0 }); E({ type: 'hint', pos: at(3, 89).length ? [cx(89) + 3, 29, 89] : 0, radius: 9, delay: 6, until: 'lamp', action: 'throw', text: 'Ring it. Your ring is the light' });
  // relic 1: a coral in the side pit, bridged only while that lamp is lit
  glim(-7.2, 28.6, 90, 'first', 1.7); glim(-11, 27.8, 92.4, 'first', 1.6); K.table(cx(94.5) - 14.6, 94.5, 2.3, 27.4, { base: -34, mat: 'coral_b' }); E({ type: 'relic', index: 0, pos: [cx(94.5) - 14.8, 28.8, 94.8] });

  E({ type: 'daylight', pos: [0, 50, 130], power: .5 });
  // ---------- 2. Two lamps, one door. Flat floor, no danger: learn that light runs out
  put('checkpoint', 4.5, 82.5, { face: Math.PI }); trail([[0, 86], [0, 79]], 3);
  lamp(-9.5, 27.6, 77, { group: 'd1', hold: 8, reach: 17, note: 1, drop: 4 }); lamp(10, 27.6, 78, { group: 'd1', hold: 8, reach: 17, note: 2, yaw: Math.PI, drop: 4 }); { const [x, z] = at(0, WZ1); E({ type: 'lampdoor', pos: [x, 24, z + .4], group: 'd1', count: 2, width: 7.4, height: 8 }); } K.hop([cx(77) - 8, 25, 77], [cx(78) + 8, 25, 78], 7, 1.2);

  // ---------- 3. Glimmer bridge: solid only while its lamp burns
  put('checkpoint', -4, 65.5, { face: Math.PI }); lamp(7.6, 27.4, 65.2, { group: 'g1', hold: 13, reach: 20, note: 3, drop: 4 }); glim(1.4, 24.3, 57.4, 'g1', 2.5); glim(-1.2, 24.6, 53.6, 'g1', 2.3); pearl(1.4, 25.4, 57.4); pearl(-1.2, 25.7, 53.6);
  { const [x, z] = at(0, 45.5); K.mesa(x, z, 6, 25, { base: -40, strata: .8 }); } put('checkpoint', -2.6, 49, { face: Math.PI }); lamp(3.8, 28.4, 45.4, { group: 'g2', hold: 13, reach: 20, note: 4, drop: 4 });
  glim(1.4, 24.6, 36.6, 'g2', 2.4); glim(-1.2, 24, 32.9, 'g2', 2.4); pearl(1.4, 25.7, 36.6); pearl(-1.2, 25.1, 32.9);
  E({ type: 'drifter', pos: [cx(55) + 6, 27, 55], respawn: 4 });
  // relic 2: same lamp, look left. Ghost plates climb to a coral shelf on the wall
  glim(-8.4, 26.6, 44, 'g2', 1.7); glim(-11.6, 28.6, 40.8, 'g2', 1.7); K.table(cx(38) - 14, 38, 2.6, 30.4, { base: -38, mat: 'coral_a' }); E({ type: 'relic', index: 1, pos: [cx(38) - 14.6, 31.8, 38] }); lamp(-13.2, 33.6, 36.4, { group: 'g2', hold: 13, reach: 14, note: 6, stand: true, drop: 3.2, side: 1.2, yaw: Math.PI, r: .6 }); pearl(-8.4, 27.8, 44);   // the shelf has its own lamp, so you can light the way back
  pearl(-11, 29.8, 41);

  // ---------- 4. The grotto. A dead end with a gong hanging over a low mound
  put('checkpoint', 6, 27.4, { face: Math.PI }); K.trail([[cx(28), 28], [AX, 20], [AX, 12], [AX, 5]], 7, { from: 30 }); E({ type: 'angler', pos: [AX, 22.35, AZ], rise: 26.4, up: 9.5, relic: 2, outline: a => { let r = 0; for (; r < 17; r += .15) { const dx = Math.cos(a) * r, dz = Math.sin(a) * r; if (Math.max(Math.abs(dx) / (7.2 * (1 - .52 * clamp(dz / 13) ** 2)), dz > 0 ? dz / 14.6 : 0) > 1.2 || dz < -15.6) break; } return r; } });
  E({ type: 'vent', pos: [AX, 11.2, AZ - 2], height: 10.7, radius: 1.8 });   // hidden under the sleeper: the way out if you fall into its empty bed
  for (let i = 0; i < 14; i++) { const a = i * .9; K.pearl(AX + Math.cos(a) * 3.4, 27 + i * 1.55, AZ - 1 + Math.sin(a) * 3.4); }
  E({ type: 'hint', pos: [AX, 22, 12], radius: 17, delay: 9, until: 'angler:wake', again: 'angler:sleep', action: 'throw', text: 'Ring the gong and stay on' });

  for (const q of [-1, 1]) K.path([[AX + q * 6.5, 47.5, .2], [AX + q * 6.7, 47.7, -4], [AX + q * 6, 47.95, -10.5]], 3.6, { th: 1.1, mat: 'rock' });   // two rock horns reach out beside its head: step off either way
  for (const z of [.5, -3, -6.5]) K.pearl(AX - 6.5, 48.6, z);

  // ---------- 5. Lamp garden: fight by the light you make, then three lamps at once
  put('checkpoint', -3.5, -11.5, { face: Math.PI, from: 60 }); lamp(3, 51.4, -14, { group: 'garden', hold: 12, reach: 22, note: 5, drop: 4 });
  { const z = -26, x = cx(z); E({ type: 'encounter', pos: V(x, K.gy(x, z), z), radius: 10, id: 'deep', waves: [[{ type: 'snapper', pos: V(x - 6, K.gy(x - 6, z), z) }, { type: 'snapper', pos: V(x + 5, K.gy(x + 5, z - 3), z - 3), cracks: 2 }], [{ type: 'charger', pos: V(x - 2, K.gy(x - 2, z - 7), z - 7), cracks: 2 }, { type: 'puffer', pos: V(x + 3, 51.5, z - 5) }, { type: 'puffer', pos: V(x - 5, 52, z + 2) }]], reward: { type: 'pearls', pos: V(x, 50, z), n: 8 } }); }
  lamp(-10.5, 51.8, -30, { group: 'd2', hold: 14, reach: 17, note: 6, drop: 4.4 }); { const [x, z] = at(10.5, -24); K.mesa(x, z, 3.6, 51.6, { base: 44 }); K.table(x - 6, z + 4, 2.2, 49.8, { mat: 'coral_b' }); } lamp(11.5, 55, -24.5, { group: 'd2', hold: 14, reach: 17, note: 7, yaw: Math.PI, drop: 4 }); lamp(5.5, 51.6, -38.5, { group: 'd2', hold: 14, reach: 17, note: 8, drop: 4.2 });
  { const [x, z] = at(0, WZ2); E({ type: 'lampdoor', pos: [x, 48, z + .4], group: 'd2', count: 3, width: 7.4, height: 8 }); } K.mesa(cx(-20) - 12, -20, 3, 50.6, { base: 44 }); K.boulder(cx(-34) - 3, 48, -34, 1.7);

  // ---------- 6. The long chain. Every gong lights its stretch for good
  put('checkpoint', 3.5, -49.5, { face: Math.PI, from: 60 }); const C = o => ({ hold: Infinity, reach: 26, group: 'chain', ...o });
  hang(0, 51.6, -60.5, C({ note: 0 })); hang(-2.4, 53, -68, C({ note: 2 })); hang(1, 54.2, -75.5, C({ note: 4 })); { const [x, z] = at(0, -84.5); K.mesa(x, z, 5, 53, { base: -40, strata: .9 }); } put('checkpoint', 2.6, -83, { face: Math.PI, from: 66 });
  hang(-2.6, 56.4, -93.4, C({ note: 5 })); hang(1.4, 57.8, -101, C({ note: 7 })); hang(4, 59.2, -108.4, C({ note: 9 })); hang(0, 60.2, -115.6, C({ note: 11 }));
  for (const [d, y, z] of [[0, 50.4, -56.5], [-1.2, 54.4, -64.2], [-.7, 55.8, -71.7], [.5, 56.6, -79.4], [-1.4, 56, -89.4], [-.6, 59.6, -97.2], [2.7, 61, -104.8], [2, 62.2, -112], [0, 61, -120]]) pearl(d, y, z);

  for (const [dx, y, z] of [[-9.5, 25, 73.5], [-11, 25, 80], [12, 25, 74], [12, 25, 82]]) pearl(dx, y, z); K.ringOf(cx(-20) - 12, 51.6, -20, 1.6, 6); K.ringOf(cx(-24) + 9, 52.6, -24, 1.4, 4); K.ringOf(cx(-84.5), 54, -84.5, 2.6, 8); K.trail([at(-5, -28), at(-2, -34), at(0, -40)], 5, { from: 58 });

  // ---------- 7. The bell in the only daylight
  put('checkpoint', 4, -124.5, { face: Math.PI, from: 70 }); { const z = -136, x = cx(z); K.arch([x - 10, 57, z], [x + 10, 57, z], 18, 1.4, { mat: 'bone' }); K.arch([x - 8, 57, z + 7], [x + 8, 57, z + 7], 13, 1, { mat: 'bone' }); K.beam([x, 71.5, z], [x, 74.5, z], .5, .5, { mat: 'rope' }); E({ type: 'finish', pos: [x, 71.5, z], r: 3.8 }); K.gong(x, 61, z + 9.5, { side: 3 }); K.trail([[x, -126], [x, -130]], 2, { from: 70 }); }

  // ---------- roof ribs and wall shelves: the trench closes over you
  for (const [z, y, r] of [[82, 62, 2.4], [58, 58, 2], [34, 60, 2.8], [-20, 74, 2.4], [-40, 76, 2], [-72, 80, 2.6], [-98, 82, 2.4]]) { const c = cx(z), o = 8 * n(z, 0, .3, 9); K.tube([[c - 27, y - 4, z + o, r * 1.6], [c - 14, y + 3, z + o * .5, r], [c, y + 5 + r, z, r * .8], [c + 14, y + 3, z - o * .5, r], [c + 27, y - 4, z - o, r * 1.6]], r, { lump: .3 }); }
  for (const [dx, z, r, y] of [[-15, 66, 3, 31], [15, 52, 3.4, 30], [16, 34, 3, 33], [-15, 14, 2.6, 32], [15, -34, 3, 56], [-15, -64, 3.2, 47], [14, -88, 3.4, 50], [-14, -104, 3, 52], [13.5, -112, 2.8, 56]]) K.table(cx(z) + dx, z, r, y, { base: Math.min(y - 12, 14), mat: dx > 0 ? 'coral_b' : 'coral_a', stem: .8 });
  return { name: 'Lantern Deep', spawn: { pos: [0, h(0, 131) + .1, 131], yaw: Math.PI }, killY: -14, mood: 'deep', landmark: { x: cx(-136), z: -136 }, bounds: { min: [-82, -40, -170], max: [82, 170, 166] }, heightAt: h, dark: true };
}
