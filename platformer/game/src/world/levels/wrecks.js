// Level 2: Wreck Graveyard (Moss). You travel east (+x). Landmark from the first frame: a galleon standing on its nose, great bell in its stern.
//  Ribs: chargers in a corridor. Tilted deck: open hold, wind. Cargo swings: moving platforms. Anchor island: fight. Hanging ship: slung from the sea on chains.
//  Turning masts, then the Standing Ship: its deck is a cliff and its masts are your shelves.
import * as THREE from 'three';
import { lerp, smooth, clamp } from '../kit.js';
import { SHIPBELLS } from '../carillon.js';
export const seed = 41;
export default function (K, G) {
  const n = (x, z, f, o = 0) => K.n3(x * f, o, z * f), SEA = 80, E = K.entity, V = K.V, SX = 86;
  const blob = (x, z, cx, cz, rx, rz, k = .7) => smooth(1, k, Math.hypot((x - cx) / rx, (z - cz) / rz) + .16 * n(x, z, .09, cx));
  function h(x, z) {
    const d = -34 + 7 * n(x, z, .03, 1) + 2 * n(x, z, .09, 2), land = [[blob(x, z, -132, 0, 46, 36, .92), 6 + 2.5 * smooth(-122, -138, x)], [blob(x, z, -26, 4, 17.5, 19, .9), 13], [blob(x, z, SX + 18, 0, 34, 34, .86), 6], [blob(x, z, -62, 52, 19, 14, .9), 4]];
    let y = d; for (const [k, t] of land) y = lerp(y, t + .7 * n(x, z, .07, 5) + .25 * n(x, z, .2, 6), k);
    const w = Math.abs(z) - 74 - 12 * n(x * .5, z, .03, 7), wall = smooth(0, 14, w) * (44 + 16 * n(x, z, .03, 8)) + smooth(18, 50, w) * 14, ends = smooth(-158, -172, x) * 44 + smooth(138, 154, x) * 60; return Math.max(y, -36) + Math.max(wall, ends * (1 - smooth(0, 14, w)));
  }
  { const T = (x0, x1, z0, z1, step, stitch) => K.terrain({ x0, x1, z0, z1, step, h, tile: 64, stitch }); T(-172, 148, -40, 72, 2, 4); T(-172, 148, -124, -40, 4); T(-172, 148, 72, 132, 4); }

  // ---------- 1. Rib corridor: run through a buried hull while chargers use the same lane
  K.trail([[-146, 0], [-137, 2], [-128, 0]], 6);
  K.at({ pos: [-113, 5.2, 0], yaw: Math.PI / 2, roll: .05 }, () => K.hull({ L: 40, B: 17, D: 6, deck: false, broken: .62, rail: 0 }));
  for (let i = 0; i < 7; i++) { const x = -127 + i * 4.6, s = 8.4 - Math.abs(i - 3) * .5; K.tube([[x, 1, -s, .45], [x + .4, 10, -s * .95, .38], [x + .8, 16.5, -s * .42, .28], [x + .9, 18, (i % 2 ? -.4 : .6), .16]], .4, { mat: 'wood_dark', segs: 8 }); if (i !== 4) K.tube([[x, 1, s, .45], [x + .4, 10, s * .95, .38], [x + .8, 16.5, s * .42, .28], [x + .9, 18, (i % 2 ? 1 : -.2), .16]], .4, { mat: 'wood_dark', segs: 8 }); }
  K.put('charger', -112, 1, { leash: 11, yaw: -Math.PI / 2 }); K.trail([[-124, 3], [-116, -3], [-108, 3], [-99, 0]], 10); K.put('checkpoint', -98, 5, { face: Math.PI / 2 });

  // The ship's bells: the first hang from the ridge of the buried hull, over the chargers' lane; whoever goes on ringing leaves it through the bow and flies the whole Drop without touching ground (Ivo)
  K.log([-128, 17.9, 0], [-96, 18.3, 0], .3, { taper: .8 }); for (const [x, y, z] of SHIPBELLS) { const top = y + 1.5, up = x < -97 ? 18 : SEA + 1; K.beam([x, top, z], [x, up, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x, top, z - .55], [x, top, z + .55], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none', yaw: Math.PI / 2 }); }
  K.trail([[-137, 2], [-131, 0]], 2, { lift: 2.2 }); K.entity({ type: 'hint', pos: [-126, 6, 0], radius: 7, delay: 3, until: 'gong', action: 'throw', text: 'Ring the ship\'s gongs' });

  // ---------- 2. Tilted deck across the Drop
  const S1 = { pos: [-72, 9.4, 0], yaw: Math.PI / 2, pitch: -.09, roll: .1 };
  K.at(S1, w => {
    K.hull({ L: 42, B: 12, D: 7, holds: [[-7, -1.2], [8.5, 13.5]], gaps: [[1, -21, -13], [-1, -21, -13], [1, 14, 21], [-1, 14, 21]], broken: .14 });
    K.add(new THREE.BoxGeometry(6, 2.5, 5.4).translate(0, 1.2, -14.5), 'wood'); K.add(new THREE.BoxGeometry(6.8, .3, 6.4).translate(0, 2.55, -14.5), 'wood_dark'); K.add(new THREE.BoxGeometry(2.4, 1.2, 1.4).translate(1.4, .58, -18), 'wood_dark');       // stern cabin, step beside it
    K.log([0, -5, 3.5], [0, 17, 3.5], .55, { taper: .6 }); K.log([-5, 9, 3.6], [5, 9.4, 3.6], .3);
    K.pearls.push(w(0, 4, -14.5), w(-1.5, 4, -14.5), w(1.5, 4, -14.5), w(0, 1, -8), w(0, 2.6, -4), w(0, 1, 0), w(2.5, 1, 4), w(1.5, 1, 7), w(0, 2.8, 11), w(0, 1, 15.5), w(0, 1.2, 18.5), w(0, -4.6, -4), w(1, -4.6, -4), w(-1, -4.6, -4));
    E({ type: 'spring', pos: w(-1.8, -6, -4.6), power: 27, r: 1 }); E({ type: 'spring', pos: w(0, -5.9, 11), power: 27, r: 1 }); E({ type: 'snapper', pos: w(-1, .05, 6), leash: 4 });
  });
  K.planks([-95, 6.2, 0], [-91.3, 9.2, 0], 3, { sag: 0, rail: false }); { const p = [-79, 0, 0]; void p; }
  // relic 1: off the south side of the deck, on a drowned wreck you see from the rail
  K.at({ pos: [-60, 5.6, 50], yaw: 2.2, roll: -.5, pitch: .1 }, () => K.hull({ L: 26, B: 10, D: 6, deck: false, broken: .4, rail: 0 })); for (const [x, y, z] of [[-70, 10, 15], [-68, 9.5, 23], [-65, 9, 31]]) K.gong(x, y, z, { yaw: 0, base: -36, mat: 'coral_a' }); E({ type: 'relic', index: 0, pos: [-60, K.gy(-60, 50) + 1.6, 50] });
  E({ type: 'vent', pos: [-64, K.gy(-64, 43), 43], height: 14, radius: 1.5 }); for (const [x, y, z] of [[-65, 14.5, 34], [-68.5, 14.5, 26], [-70.5, 14, 18]]) K.pearl(x, y - 1, z); K.put('drifter', -66.5, 33, {}); K.entities.at(-1).pos.set(-66, 15.5, 35); E({ type: 'drifter', pos: [-69, 15, 26] }); E({ type: 'drifter', pos: [-70.5, 14.5, 17] });

  // ---------- 3. Cargo swings over the Drop
  const crate = () => { const g = new THREE.BoxGeometry(4.6, .5, 4.6).translate(0, -.25, 0), a = new THREE.BoxGeometry(4.9, .3, .5).translate(0, -.5, 1.5), b = a.clone().translate(0, 0, -3), ropes = [[-2, -2], [2, -2], [-2, 2], [2, 2]].map(([x, z]) => new THREE.CylinderGeometry(.05, .05, 7.3, 4).translate(0, 3.65, 0).applyMatrix4(new THREE.Matrix4().makeShear(0, -x / 7.3, 0, 0, 0, 0)).applyMatrix4(new THREE.Matrix4().set(1, -x / 7.3, 0, x, 0, 1, 0, 0, 0, -z / 7.3, 1, z, 0, 0, 0, 1))); return [[g, 'wood'], [a, 'wood_dark'], [b, 'wood_dark']]; };
  const swing = (x, y, z, amp, ph, axis = 'x', per = 4.6) => { const L = 26, top = y + L; const mv = K.mover(crate(), (t, o) => { const a = Math.sin(t / per * 6.283 + ph) * amp / L; o.position.set(x + (axis === 'x' ? Math.sin(a) * L : 0), top - Math.cos(a) * L, z + (axis === 'z' ? Math.sin(a) * L : 0)); }); const m = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, SEA - y, 5).translate(0, (SEA - y) / 2, 0), G.art.material('rope')); mv.object.add(m); return mv; };
  swing(-46.3, 13, 0, 2.2, 0, 'x', 4.6); K.pearl(-46.3, 14.4, 0); K.table(-41.2, 0, 2.6, 13.2, { base: -30, mat: 'coral_a' });   // swings along the route, never sideways out from under a jump

  // ---------- 4. Anchor island: a clean fight, then up
  K.tube([[-30, 11, -11, .9], [-27, 19, -8, .8], [-23, 27, -4, .75]], .8, { mat: 'metal_rust', lump: .08 }); K.tube([[-36, 13.4, -7, .5], [-31.5, 11.6, -11, 1], [-25, 13.2, -13.5, .5]], .8, { mat: 'metal_rust', lump: .06 }); K.add(new THREE.TorusGeometry(1.6, .35, 8, 20).translate(-22.4, 29, -3.6), 'metal_rust'); K.boulder(-31, 13, 15, 3); K.boulder(-19, 12.5, 15, 2.4);
  K.put('checkpoint', -37, 3.5, { face: Math.PI / 2 }); K.put('encounter', -26, 4, { radius: 11, id: 'anchor', waves: [[{ type: 'charger', pos: V(-22, K.gy(-22, 8), 8), yaw: -Math.PI / 2, cracks: 2 }, { type: 'snapper', pos: V(-24, K.gy(-24, -2), -2) }], [{ type: 'spitter', pos: V(-17, K.gy(-17, 6), 6) }, { type: 'charger', pos: V(-30, K.gy(-30, -3), -3), cracks: 2 }, { type: 'snapper', pos: V(-20, K.gy(-20, -4), -4), cracks: 2 }]], reward: { type: 'pearls', pos: V(-26, 14.4, 4), n: 8 } });
  E({ type: 'vent', pos: [-12.8, K.gy(-12.8, 1), 1], height: 16, radius: 1.6 }); for (let i = 0; i < 4; i++) K.pearl(-12.8, 16 + i * 3, 1);

  // The gap under the hanging ship: a third of all falls in the whole game (Tess). A cargo floor slung under the stern, level with the island, with a sponge that throws you up onto the deck, and three bells from the top of the column to the deck: what calls is the way (Ivo)
  K.add(new THREE.BoxGeometry(15, .5, 18).translate(-2.2, 14.2, 2), 'wood'); for (let i = 0; i < 4; i++) K.add(new THREE.BoxGeometry(.7, .4, 18.4).translate(-9 + i * 4.5, 13.8, 2), 'wood_dark'); for (const s of [-1, 1]) { K.add(new THREE.BoxGeometry(15.2, .16, .3).translate(-2.2, 14.5, 2 + s * 8.9), 'rope'); for (const x of [-9, 4.6]) K.beam([x, 14.3, 2 + s * 8.7], [x + 3, 60, 2 + s * 10.5], .14, .14, { mat: 'rope', collide: false }); }
  // cargo along the far edge: he bumps into it instead of running off after the light, and beside it stands the second sponge (Tess)
  for (let i = 0; i < 7; i++) { const h = 2.7 + .35 * (i * 7 % 3), z = -5.6 + i * 2.55; K.add(new THREE.BoxGeometry(2, h, 2.5).translate(4 - .15 * (i % 2), 14.45 + h / 2, z), i % 3 ? 'wood' : 'wood_dark'); K.add(new THREE.BoxGeometry(2.1, .18, 2.6).translate(4 - .15 * (i % 2), 14.45 + h * .5, z), 'rope'); }
  K.entity({ type: 'spring', pos: [.6, 14.45, 8.6], power: 30, r: 1.2 }); K.pearl(.6, 19, 8.4); K.pearl(.6, 23.5, 7.6);
  K.entity({ type: 'spring', pos: [-8, 14.45, 5.6], power: 30, r: 1.2 }); K.pearl(-8, 20, 5.2); K.pearl(-8, 24, 4.4);
  for (const [x, y, z] of [[-9.4, 29.6, 1], [-2, 29.2, .6], [5.4, 28.6, .4]]) { K.beam([x, y + 1.5, z], [x, SEA + 1, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x, y + 1.5, z - .55], [x, y + 1.5, z + .55], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none', yaw: Math.PI / 2 }); }

  // ---------- 5. The Hanging Ship: slung from the sea, swaying, with a cross wind on deck
  const HP = [13, 23.5, 0], hp = K.hullParts({ L: 38, B: 11, D: 6.5, holds: [[-3, 3]], gaps: [[1, -19, -11], [-1, -19, -11], [1, 12, 19], [-1, 12, 19]], broken: .1 }), xs = [[4.4, 9], [-4.4, 9], [4.4, -9], [-4.4, -9]], ch = [];
  { const g = []; for (const [x, z] of xs) for (let i = 0; i < 34; i++) { const l = new THREE.TorusGeometry(.62, .17, 5, 9); l.scale(.75, 1.2, 1); if (i % 2) l.rotateY(Math.PI / 2); l.translate(x * (1 + i * .004), .4 + i * 1.72, z); g.push(l); } ch.push(...g); }
  const { mergeGeometries } = K.util; const hang = [...hp, [new THREE.BoxGeometry(5.4, .2, 5).translate(0, 1.2, -20.6), 'wood'], [new THREE.BoxGeometry(.3, .3, 5.4).translate(0, 1, -20.4), 'wood_dark'], [new THREE.BoxGeometry(5, .2, 4).translate(0, 1.2, 20), 'wood'], [new THREE.BoxGeometry(9.4, .3, 6.4).translate(0, -.42, 0), 'wood_dark'], [new THREE.BoxGeometry(3.4, .5, 2.4).translate(1.9, -.33, 1.3), 'wood'], [new THREE.BoxGeometry(2.6, .4, 2.2).translate(-2, -.3, -1.2), 'wood'], [mergeGeometries(ch), 'metal_rust'], [new THREE.CylinderGeometry(.35, .5, 13, 10).translate(0, 4, 6), 'wood_dark'], [new THREE.CylinderGeometry(1.8, 1.6, .3, 14).translate(0, 10.4, 6), 'wood']];
  K.mover(hang, (t, o) => { o.name = 'hanging'; o.rotation.set(Math.sin(t * .37) * .012, Math.PI / 2, Math.sin(t * .55) * .045, 'YXZ'); o.position.set(HP[0], HP[1] + Math.sin(t * .4) * .35, HP[2] + Math.sin(t * .55) * 1.1); });
  for (const x of [-3, 0, 3, 6]) K.pearl(x, 25, -1); for (const x of [12, 13, 14]) K.pearl(x, 27.6, 0); for (const x of [19, 23, 27]) K.pearl(x, 25.2, 1.5); K.ringOf(19, 35.6, 0, 1.2, 5);
  E({ type: 'current', pos: [21, 25.5, 0], size: [8, 7, 14], push: [0, 0, 9] }); E({ type: 'wind', pos: [21, 27.6, 0], size: [11, 6, 26], push: [0, 0, 9], flags: [[17.2, 27.4, 4.2], [24.6, 27.8, 3.6], [19, 36.2, .2]] }); E({ type: 'drifter', pos: [15.5, 31, -3.5] });
  // relic 2: a crow's nest under the keel. Drop off the side where the pearls hang.
  K.mast(16, -34, -11, 48, { nests: [[13.6, 2.4]], sails: false }); E({ type: 'relic', index: 1, pos: [16, 15.2, -11] }); K.pearl(15.5, 21, -8); K.pearl(15.8, 18, -9.6); K.gong(9, 17.5, -13, { mount: 'chain', sky: 23, yaw: 1.4 }); K.gong(4, 22, -11, { mount: 'chain', sky: SEA, yaw: 1.4 });
  // breach: mast nest -> gongs -> eye
  for (const [x, y, z] of [[20, 41, -8], [15, 47, -14], [8, 53, -15], [2, 59, -11], [0, 65, -4], [4, 71, 2], [9, 76.4, -2]]) K.gong(x, y, z, { mount: 'chain', sky: SEA, yaw: .6 }); E({ type: 'breach', pos: [9, SEA, 5], radius: 5, swim: 18, depth: 15 }); E({ type: 'relic', index: 2, pos: [9, SEA + 11, 5] }); for (let i = 0; i < 10; i++) { const a = i * .9; K.pearl(9 + Math.cos(a) * (3 + i * .8), SEA + 2.5 + i * .9, 5 + Math.sin(a) * (3 + i * .8)); }

  // ---------- 6. Turning masts: crow's nests and a slow windmill of yards
  K.mast(39, -34, 1, 72, { nests: [[25.5, 3.3]], yards: [[34, 7]], yaw: .3 }); K.put('checkpoint', 39.8, 2.2, { from: 27, face: Math.PI / 2 });
  { const arm = [[new THREE.BoxGeometry(17, .5, 4.4).translate(0, -.25, 0), 'wood'], [new THREE.BoxGeometry(4.4, .5, 17).translate(0, -.26, 0), 'wood'], [new THREE.CylinderGeometry(4.6, 4.6, .46, 20).translate(0, -.24, 0), 'wood_dark'], ...[0, 1, 2, 3].flatMap(k => [-1, 1].map(e => [new THREE.BoxGeometry(8.6, .22, .3).translate(4.3, .02, e * 2.1).rotateY(k * Math.PI / 2), 'rope'])), [new THREE.CylinderGeometry(1.3, 1.5, 1.4, 14).translate(0, -.5, 0), 'metal_rust']]; K.mast(51.5, -34, 0, 59.4, { r: .6 }); K.mover(arm, (t, o) => { o.position.set(51.5, 26.6, 0); o.rotation.y = t * .32; }); for (let i = 0; i < 6; i++) K.pearl(51.5 + Math.cos(i * 1.047) * 5, 27.7, Math.sin(i * 1.047) * 5); }

  // three bells over the windmill: whoever throws need not wait for a sail (Ivo)
  for (const [x, y, z] of [[45.4, 30.6, 2.6], [52.6, 31.8, -3], [59.4, 32.6, .8]]) { K.beam([x, y + 1.5, z], [x, SEA + 1, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x, y + 1.5, z - .55], [x, y + 1.5, z + .55], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none', yaw: Math.PI / 2 }); }

  // ---------- 7. The Standing Ship. Local z = up, local y (deck normal) = towards you (-x)
  const F = new THREE.Matrix4().makeBasis(V(0, 0, -1), V(-1, 0, 0), V(0, 1, 0)).setPosition(SX, 24, 0), L7 = 74;
  K.at(F, () => { K.hull({ L: L7, B: 26, D: 13, holds: [[-9, -2]], broken: .06, sheerK: .02, rail: .8 }); });    // spans y -13 .. 61, bow buried
  const X = SX - .1, shelf = (y, z, w = 4.4, d = 3.4) => { K.add(new THREE.BoxGeometry(d, .45, w).translate(X - d / 2, y - .22, z), 'wood'); K.add(new THREE.BoxGeometry(.34, .5, w + .1).translate(X - d, y - .2, z), 'rope'); for (const s of [-1, 1]) K.beam([X, y - 2, z + s * w * .36], [X - d * .85, y - .35, z + s * w * .36], .28, .28, { mat: 'wood_dark' }); };
  K.log([X + 6, 28.4, 0], [62.5, 28, 0], 1.05, { taper: .85 }); K.at({ pos: [63.4, 28.3, 0] }, () => K.nest(0, 0, 0, 2.5)); K.log([72, 28, -7.5], [72, 28, 7.5], .42);                             // lower mast = landing stage
  shelf(29.1, -2.6, 7.6, 4.6); K.put('checkpoint', 83.8, -4.6, { from: 31, face: Math.PI / 2 }); K.trail([[64, 0], [70, 0], [76, 0]], 4, { from: 31 });
  shelf(31.6, 5.15, 7.2, 4.6); shelf(34.6, 10.4, 4.6, 6.6); shelf(34.6, -1, 6.8, 6.6); K.add(new THREE.BoxGeometry(2, .4, 6.2).translate(X - 5.6, 34.4, 5.2), 'wood'); K.add(new THREE.BoxGeometry(.3, .46, 6.3).translate(X - 6.6, 34.4, 5.2), 'rope'); K.put('spring', X - 5, -2.6, { from: 36, power: 24.5, r: 1 }); for (const [y0, y1, z] of [[29.1, 31.2, 1.42], [31.6, 34.2, 7.95]]) { K.add(new THREE.BoxGeometry(4.6, y1 - y0 + .1, .26).translate(X - 2.3, (y0 + y1) / 2, z), 'wood_dark'); } /* two boarded steps (Hana): one ran in UNDER the next floor and fell 25 m through the gap; now it is a wall, and one jumps */   // a long floor under the two gongs: who misses them lands here, who does not dare takes the spring
  for (let i = 0; i < 6; i++) K.beam([X - 6.2, 34.6, -3.6 + i * 3.1], [X - 6.2, 35.5, -3.6 + i * 3.1], .15, .15, { mat: 'wood_dark' }); K.pearl(X - 1.8, 32.7, 6); K.pearl(X - 1.8, 35.7, 10.4); K.put('spitter', X - 1.7, 11.4, { from: 36 });
  K.gong(X - 4, 38.6, 5.5, { mount: 'chain', sky: 46, yaw: 0 }); K.gong(X - 4, 40.4, -2, { mount: 'chain', sky: 46, yaw: 0 }); K.pearl(X - 4, 41, 1.8); shelf(41, -8.8, 7.4, 4.2); K.put('checkpoint', X - 1.6, -11, { from: 43, face: 0 });
  K.log([X + 6, 46, 0], [SX - 20, 46, 0], .95, { taper: .8 }); K.log([SX - 13, 46, -8], [SX - 13, 46, 8], .4); K.put('spring', X - 1.9, -6.4, { from: 43, power: 21, r: 1 }); K.trail([[X - 2, 0], [X - 9, 0], [X - 17, 0]], 5, { from: 48 }); K.put('snapper', X - 14, 0, { from: 48, leash: 3 });
  { const boom = [[new THREE.BoxGeometry(5.4, .45, 5).translate(0, -.22, 0), 'wood'], [new THREE.BoxGeometry(.34, .5, 5.1).translate(-2.7, -.2, 0), 'rope'], [new THREE.BoxGeometry(.5, .5, 5.4).translate(-2.3, -.4, 0), 'wood_dark'], [new THREE.BoxGeometry(.5, .5, 5.4).translate(2.3, -.4, 0), 'wood_dark']]; K.mover(boom, (t, o) => { const u = t / 6.4 % 1, f = smooth(.12, .5, u) - smooth(.62, 1, u); o.position.set(X - 3.4, lerp(45.74, 59, f), 7.2); }); for (const y of [49, 52, 55, 58]) K.pearl(X - 3.4, y, 7.2); }
  // the loading stage: you step from the round mast onto a floor, the lift comes down to it. Whoever misses the lift, below or up at the gallery, lands here and not on the sand 40 m down
  shelf(45.7, 6.6, 10.4, 7.6); for (let i = 0; i < 5; i++) K.beam([X - 7.4, 45.7, 2 + i * 2.35], [X - 7.4, 46.7, 2 + i * 2.35], .16, .16, { mat: 'wood_dark' }); K.beam([X - 7.4, 46.6, 1.9], [X - 7.4, 46.6, 11.5], .2, .14, { mat: 'rope' }); K.put('checkpoint', X - 1.5, 10.4, { from: 48, face: Math.PI });
  E({ type: 'vent', pos: [79.4, K.gy(79.4, -3.4, 20), -3.4], height: 34 - K.gy(79.4, -3.4, 20), radius: 1.6 }); E({ type: 'vent', pos: [79.6, K.gy(79.6, -11, 20), -11], height: 45.5 - K.gy(79.6, -11, 20), radius: 1.4 }); E({ type: 'vent', pos: [77.2, K.gy(77.2, 8, 20), 8], height: 39.5 - K.gy(77.2, 8, 20), radius: 1.6 });   // from the sand under the galleon back  to the lower mast, and to the middle shelf
  // three gongs beside the lift: whoever throws does not wait for it (Ivo)
  for (const [x, y, z] of [[77.4, 50.4, 9.4], [75.6, 55.4, 6], [70.8, 60.2, 2]]) { K.beam([x, y + 1.5, z], [x, SEA + 1, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x - .55, y + 1.5, z], [x + .55, y + 1.5, z], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none' }); }
  // stern gallery: a broad floor nailed across the top, bell under the sprung spar
  for (let i = 0; i < 14; i++) K.add(new THREE.BoxGeometry(1.2, .4, 21 - Math.abs(i - 7) * .5).translate(SX - 13 + i * 1.28, 60.8 + K.rand() * .05, -6), i % 4 ? 'wood' : 'wood_dark'); for (const z of [-13, -6, 2]) K.beam([SX - 1, 53, z], [SX - 12, 60.4, z], .5, .5, { mat: 'wood_dark' });
  K.put('checkpoint', SX - 8, 1.5, { from: 64, face: Math.PI }); K.tube([[SX + 3, 59, -12, .8], [SX + 1, 70, -10, .7], [SX - 4, 75.5, -5, .5], [SX - 6, 75.8, -2, .35]], .7, { mat: 'wood_dark', lump: .1 }); K.tube([[SX + 2, 59, 3.4, .8], [SX + 1, 70, 4, .7], [SX - 4, 75.5, 1, .5], [SX - 6, 75.8, -2, .35]], .7, { mat: 'wood_dark', lump: .1 });
  E({ type: 'finish', pos: [SX - 5.5, 75, -3], r: 3.4 }); { const [x, y, z] = [SX - 9, 65.2, 2.5]; K.beam([x, y + 1.5, z], [x, SEA + 1, z], .1, .1, { mat: 'rope', collide: false }); K.beam([x - .2, y + 1.5, z + .5], [x + .2, y + 1.5, z - .5], .14, .14, { mat: 'wood_dark', collide: false }); K.gong(x, y, z, { mount: 'none', yaw: 1.2 }); }   // on a rope like the other ship's bells: its coral stem stood right before the lens of whoever wakes at the post

  // ---------- backdrop wrecks and stacks
  for (const [x, y, z, yaw, pitch, roll, L, B] of [[-20, -14, -50, .5, .35, .3, 44, 13], [40, -20, 46, -1.1, -.5, -.25, 50, 14], [-108, 2, -46, 1.2, .12, .6, 34, 10], [104, 2, 44, 2.3, .9, .2, 40, 12], [62, -12, -56, 0, .7, -.4, 46, 13], [-40, -22, 54, 2.6, .2, .4, 40, 12]]) K.raft({ name: 'ship', L, B, D: B * .6, pos: [x, y, z], yaw, pitch, roll }, () => { K.hull({ L, B, D: B * .6, broken: .22, ribs: true }); K.log([0, -4, 2], [0, L * .42, 2], .5, { taper: .5 }); K.log([0, -4, -L * .28], [0, L * .3, -L * .28], .45, { taper: .5 }); });
  for (const [x, z, r, t] of [[-90, 34, 7, -6], [-44, -30, 6, 4], [28, 30, 7, 8], [58, 26, 5, 14], [2, -36, 7, 10], [70, -30, 6, 22], [-100, -28, 6, 13]]) K.mesa(x, z, r, t, { base: -40, strata: 1, wob: .24, shoulder: .4 });
  return { name: 'Wreck Graveyard', spawn: { pos: [-148, h(-148, 0) + .1, 0], yaw: Math.PI / 2 }, killY: -12, mood: 'wrecks', seaY: SEA, bounds: { min: [-172, -40, -124], max: [148, SEA, 132] }, heightAt: h };
}
