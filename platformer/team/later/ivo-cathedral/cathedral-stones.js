// Level 3: Kelp Cathedral (Knox). Forest floor -> through the rose window -> the broken nave -> ring the low bell -> outclimb the sea.
import * as THREE from 'three';
import { lerp, smooth, clamp } from '../kit.js';
export const RINGERS = [[5, 16.4, -74.6, 40], [5.4, 20.4, -70.7, 40], [4.2, 24.6, -74.8, 40], [2.4, 35, -68.6, 40.5], [6.3, 39.6, -66.2, 57]];
export const seed = 71;
const TAU = Math.PI * 2;
export default function (K, G) {
  const n = (x, z, f, o = 0) => K.n3(x * f, o, z * f), SEA = 118, CZ = -70, W = 13;
  // ---------- ground
  function h(x, z) {
    let y = 3.6 + 1.3 * n(x, z, .045, 4) + .35 * n(x, z, .15, 5); y += smooth(112, 135, z) * 4;
    const rift = Math.exp(-(((z - 101 - 2 * Math.sin(x * .16)) / 2.6) ** 4)); y -= rift * 24 * (1 - smooth(20, 30, Math.abs(x)));
    y = lerp(y, 4, smooth(8, 0, Math.abs(z - 38) - 9) * smooth(24, 16, Math.abs(x)));                               // level plaza before the facade
    const pit = smooth(14.6, 13.2, Math.abs(x)) * smooth(-57, -55, z) * smooth(26, 24, z); y = lerp(y, -34, pit);
    const tw = smooth(17, 14, Math.max(Math.abs(x), Math.abs(z - CZ))); y = lerp(y, 5, tw);
    const side = Math.abs(x) - 44 - 6 * n(x, z, .03, 9); y += smooth(0, 14, side) * (16 + 9 * n(x, z, .035, 11)) + smooth(14, 60, side) * 16; y += smooth(140, 152, z) * 18 + smooth(-104, -130, z) * 18;
    return y;
  }
  K.terrain({ x0: -60, x1: 60, z0: -96, z1: 153, step: 1.5, h, tile: 60 }); K.terrain({ x0: -140, x1: -60, z0: -96, z1: 152, step: 4, h, tile: 80 }); K.terrain({ x0: 60, x1: 140, z0: -96, z1: 152, step: 4, h, tile: 80 }); K.terrain({ x0: -140, x1: 140, z0: -176, z1: -96, step: 4, h, tile: 80 });

  // ---------- masonry
  // Box with worn edges: displaced by a function of position only, so seams stay closed. top = walkable height
  function block(x, top, z, w, t, d, { mat = 'stone', yaw = 0, wear = .16, lens } = {}) {
    const g = new THREE.BoxGeometry(w, t, d, Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(t / 1.6)), Math.max(1, Math.round(d / 1.6))), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), low = Y < t / 2 - .01, k = low ? wear * 2.2 : wear; const ex = Math.abs(X) > w / 2 - .01, ez = Math.abs(Z) > d / 2 - .01; p.setXYZ(i, X + (ex ? k * n(X + x + 9, Z + z, .9, Y) - (low ? .12 : 0) * Math.sign(X) * Math.min(t, 2) : 0), Y + (low && t < 4 ? -k * 2 * Math.abs(n(X + x, Z + z, .5, 2)) : 0), Z + (ez ? k * n(Z + z, X + x, .9, Y + 4) - (low ? .12 : 0) * Math.sign(Z) * Math.min(t, 2) : 0)); }
    g.rotateY(yaw); g.translate(x, top - t / 2, z); g.computeVertexNormals(); return K.add(g, mat, { lens });
  }
  const windows = [];   // every opening: {pos: centre, w, h, round, yaw: plane faces local z}. Vera hangs glass in them.
  const gothic = (cx, y0, w, hh) => { const r = w * .95, p = new THREE.Path(), a = w / 2, spring = y0 + hh - w * .8, tip = y0 + hh; p.moveTo(cx - a, y0); p.lineTo(cx + a, y0); p.lineTo(cx + a, spring); p.quadraticCurveTo(cx + a, spring + w * .5, cx, tip); p.quadraticCurveTo(cx - a, spring + w * .5, cx - a, spring); p.closePath(); void r; return p; };
  // Wall from a to b ([x,z]) with openings, broken top edge. holes: [u from a, y0, width, height] or {u, y, r} for a round one
  function wall(a, b, y0, y1, { th = 1.6, holes = [], jag = 0, top = null, step = 2.2, mat = 'stone' } = {}) {
    const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), s = new THREE.Shape(); s.moveTo(0, y0); s.lineTo(L, y0); const m = Math.max(1, Math.round(L / step)); let prev = null;
    for (let i = m; i >= 0; i--) { const u = i / m * L, yy = (top ? top(u, L) : y1) - (jag ? jag * Math.abs(n(u + a[0] * 3, a[1] + y1, .33, 1)) * 1.6 : 0), q = Math.round(yy / .7) * .7; if (jag && prev !== null) s.lineTo(u + L / m * .5, prev), s.lineTo(u + L / m * .5, q); s.lineTo(u, q); prev = q; }
    s.closePath(); for (const o of holes) { if (Array.isArray(o)) s.holes.push(gothic(...o)); else { const c = new THREE.Path(); c.absarc(o.u, o.y, o.r, 0, TAU); s.holes.push(c); } }
    const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 14 }), M = new THREE.Matrix4().makeBasis(new THREE.Vector3(dx / L, 0, dz / L), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-dz / L, 0, dx / L)).setPosition(a[0] + dz / L * th / 2, 0, a[1] - dx / L * th / 2); g.applyMatrix4(M);
    for (const o of holes) { const r = !Array.isArray(o), u = r ? o.u : o[0]; windows.push({ pos: K.V(a[0] + dx / L * u, r ? o.y : o[1] + o[3] / 2, a[1] + dz / L * u), w: r ? o.r * 2 : o[2], h: r ? o.r * 2 : o[3], round: r, yaw: Math.atan2(-dz, dx) }); }
    return K.add(g, mat);
  }
  const column = (x, z, y0, y1, r = 1, mat = 'stone') => { const g = [new THREE.CylinderGeometry(r, r * 1.06, y1 - y0, 14, Math.max(1, Math.round((y1 - y0) / 3))).translate(x, (y0 + y1) / 2, z), new THREE.CylinderGeometry(r * 1.5, r, 1.1, 14).translate(x, y1 - .55, z), new THREE.CylinderGeometry(r * 1.1, r * 1.55, 1, 14).translate(x, y0 + .5, z)]; K.add(K.util.mergeGeometries(g), mat); };
  const trim = (a, b, y, w = .8, t = .7) => K.beam([a[0], y, a[1]], [b[0], y, b[1]], w, t, { mat: 'stone_trim' });

  // ---------- 1. Forest floor
  K.zone({ min: K.V(-50, -5, 96), max: K.V(50, 40, 160), pitch: .05, dist: 9 });
  K.trail([[0, 128], [3, 118], [1, 109]], 6); K.entity({ type: 'puffer', pos: [8, h(8, 115) + 1.5, 115], leash: 4 });
  // the rift: a fallen column is the obvious bridge, two corals are the pretty one
  K.log([-7, h(-7, 108) + .1, 108], [-3, h(-3, 94) + .4, 94], 1.25, { mat: 'stone' }); K.table(6, 101, 2.6, 4.6, { base: -26, mat: 'coral_b' }); K.hop([5, 4, 107], [6, 4.6, 101], 3, 2); K.hop([6, 4.6, 101], [5, 4, 95], 3, 2);
  K.put('checkpoint', 7, 91, { face: Math.PI });
  // ruined outer wall with a spitter: ring the shot back, or run the gate
  wall([-34, 80], [34, 80], -1, 10.5, { jag: 3.2, holes: [[34, -.5, 7, 10], [14, 4.6, 2.6, 4.6], [54, 4.6, 2.6, 4.6]] }); K.zone({ min: K.V(-9, 0, 70), max: K.V(9, 20, 90), dist: 8 });
  block(-9, 9.4, 74, 6, 8, 5); K.entity({ type: 'spitter', pos: [-9, 9.4, 74], yaw: 0 }); K.trail([[4, 88], [0, 80], [2, 72]], 6);
  K.table(-17, 71, 2.8, 6.3); K.pearl(-17, 7.3, 71); K.pearl(-9, 13, 74);
  // graveyard clearing: the gate opens when the yard is quiet
  for (const [x, z, r] of [[-9, 66, .3], [8, 69, -.2], [-12, 58, .15], [12, 60, .35], [6, 55, -.1]]) block(x, h(x, z) + 2.2, z, 1.7, 3.4, .55, { yaw: r, mat: 'stone_trim', wear: .08 });
  K.put('encounter', 0, 62, { radius: 11, id: 'yard', waves: [[['snapper', -6, 60], ['snapper', 6, 63]], [['charger', 0, 54], ['puffer', 4, 60, 1.6]]].map(w => w.map(([type, x, z, l = 0]) => ({ type, pos: K.V(x, h(x, z) + l, z), leash: 14 }))), reward: { type: 'pearls', pos: K.V(0, h(0, 60) + 1.2, 60), n: 10 } });
  wall([-34, 50], [34, 50], -1, 13, { jag: 2.4, holes: [[34, 0, 6, 11.5]] }); K.entity({ type: 'gate', id: 'yard', pos: [0, 3.6, 50], width: 6.4, height: 8 });

  // ---------- 2. The facade: in through the rose window
  const FZ = 26, gable = (u, L) => { const c = Math.abs(u - L / 2); return c < 9 ? 47 - c * 1.05 : 34; };
  wall([-18, FZ], [18, FZ], -2, 40, { th: 2.4, top: gable, jag: 1.4, step: 1.8, holes: [{ u: 18, y: 25, r: 5.6 }, [6, 16.5, 3.2, 11], [30, 16.5, 3.2, 11]] });
  K.add(new THREE.TorusGeometry(5.8, .6, 8, 40).translate(0, 25, FZ + 1.4), 'stone_trim'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3; if (Math.sin(a) < -.1 || i % 4 === 1) continue; K.beam([Math.cos(a) * 5.6, 25 + Math.sin(a) * 5.6, FZ], [Math.cos(a) * 3.6, 25 + Math.sin(a) * 3.6, FZ], .4, .5, { mat: 'stone_trim', roll: a }); }
  for (const x of [-19, 19]) { block(x, 44, FZ, 5, 46, 5, { wear: .22 }); K.add(new THREE.ConeGeometry(3.2, 11, 6).translate(x, 49.4, FZ), 'stone_trim'); }
  K.boulder(-3, 4, FZ + 3.4, 4, { mat: 'stone', rough: .4 }); K.boulder(4, 4, FZ + 3, 3.4, { mat: 'stone', rough: .4 });                                        // the buried doors
  K.put('checkpoint', 3, 45, { face: Math.PI }); K.trail([[1, 43.5], [-3, 41]], 3); K.hop([-3, 4, 41], [-6, 6.3, 38], 1, 1.4); K.hop([-6, 6.3, 38], [-11.5, 9.2, 34], 2, 1.6); K.hop([-11.5, 9.2, 34], [-12, 12, 30], 1, 1.4); K.mesa(-6, 38, 3.1, 6.3, { base: 1, flare: .12, topMat: 'stone_trim', sideMat: 'stone', strata: .2 }); K.table(-11.5, 34, 3, 8.8, { mat: 'coral_b' }); block(-3.7, 11.2, FZ + 3.4, 25.6, 1.3, 4.6); for (const x of [-15, -8.4, 1.4, 8]) K.beam([x, 10, FZ + 4.6], [x, 7.6, FZ + 1.2], .7, .8, { mat: 'stone_trim' });   // the balcony runs on under the last two bells: who misses them stands here and not in the yard again (Ivo)
  K.table(.6, 34.6, 2.9, 8, { mat: 'coral_b' });
  for (const [x, y, z] of [[-6, 6.4, 38], [-11.5, 9.2, 34], [-13, 12, FZ + 3.2]]) K.pearl(x, y + 1, z);
  K.hop([.6, K.gy(.6, 46), 46], [2, 8.4, 40], 4, 1); K.gong(2.2, 9.5, 38.8, { side: 3.2 }); K.gong(-1.4, 13, 35.4, { side: -3.6 }); /* the way goes UP from the middle of the yard: two more bells, seen from the gate, into the two that lead to the rose window (Tess, Ivo) */ K.gong(-4.4, 16.4, FZ + 6, { side: -2.8, base: 0 }); K.gong(3, 19.4, FZ + 6, { side: 2.8, base: 0 }); K.hop([-9, 13, FZ + 4], [-4.4, 16, FZ + 6], 2, 1); K.pearl(-1, 20.6, FZ + 6);
  block(0, 19.6, FZ + 2.3, 11.4, 1.2, 5.6, { mat: 'stone_trim' }); K.pearl(0, 21.5, FZ + 1); K.pearl(1, 20, FZ - 6.4);

  // ---------- 3. The nave. The floor fell into the crypt; what hangs from the ribs is the road.
  const wins = Array.from({ length: 7 }, (_, i) => [9 + i * 10, 12.2, 4.4, 13]);
  wall([-14, FZ], [-14, -57], -36, 31, { jag: 2.6, holes: wins.map(w => w) }); wall([14, FZ], [14, -57], -36, 31, { jag: 3.2, holes: wins.map(w => w) });
  for (const x of [-13, 13]) trim([x, FZ - 1], [x, -56], 27.4);
  for (let i = 0; i < 8; i++) { const z = 22 - i * 10; for (const s of [-1, 1]) K.tube([[s * 13.2, -30, z, .9], [s * 13.1, 8, z, .8], [s * 13, 27, z, .75]], .8, { mat: 'stone_trim', segs: 8, lump: .04, step: 5 }); if (i !== 2 && i !== 5) K.tube([[-13, 27, z, .75], [-9.5, 34, z, .62], [0, 38.5, z, .6], [9.5, 34, z, .62], [13, 27, z, .75]], .65, { mat: 'stone_trim', segs: 8, lump: .05, step: 2 }); }
  for (const s of [-1, 1]) for (const z of [7, -13, -33]) { K.tube([[s * 14, 24, z, .8], [s * 20, 20.5, z, .75], [s * 26, 12, z, .9]], .8, { mat: 'stone', segs: 8, lump: .1 }); block(s * 27, 15, z, 3.4, 20, 3.4); K.add(new THREE.ConeGeometry(2, 6, 5).translate(s * 27, z === -13 && s < 0 ? -40 : 18, z), 'stone_trim'); }
  K.zone({ min: K.V(-13, 2, -56), max: K.V(13, 40, 25), dist: 9, pitch: .2 });
  K.cameraZones.unshift({ min: K.V(-13, 17, 17.5), max: K.V(13, 30, 26), dist: 5, pitch: .24 });
  block(0, 18.6, 22, 20, 1.3, 6.4); column(-8, 20, -34, 17.4, 1.1); column(8, 20, -34, 17.4, 1.1); K.put('checkpoint', 3.4, 20.6, { from: 22, face: Math.PI });
  // swinging chandeliers: iron ring, stone plate, dead candles
  const lamp = r => { const P = [new THREE.TorusGeometry(r, .16, 6, 28).rotateX(Math.PI / 2).translate(0, -.1, 0)]; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; P.push(new THREE.CylinderGeometry(.13, .17, .7, 7).translate(Math.cos(a) * r, .2, Math.sin(a) * r)); } for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .3; P.push(new THREE.CylinderGeometry(.05, .05, 5.2, 5).translate(0, 2.6, 0).rotateZ(.44).rotateY(-a).translate(Math.cos(a) * r * .98, 0, Math.sin(a) * r * .98)); } return K.util.mergeGeometries(P); };
  const swing = (px, py, pz, len, amp, per, ph, ax = 'x', r = 2.5) => {
    const mv = K.mover([[new THREE.CylinderGeometry(r, r * .82, .5, 22).translate(0, -.25, 0), 'stone_trim']], (t, o) => { const a = amp * Math.sin(t / per * TAU + ph); o.position.set(px, py + len, pz); o.rotation.set(ax === 'z' ? a : 0, 0, ax === 'x' ? a : 0); o.translateY(-len); });
    const iron = new THREE.Mesh(K.util.mergeGeometries([lamp(r), new THREE.CylinderGeometry(.1, .1, len - 5, 5).translate(0, 5 + (len - 5) / 2, 0)]), G.art.material('metal_rust')); iron.castShadow = true; mv.object.add(iron); return mv;   // chains are thin enough to pass through
  };
  // the first turns slowly. The gong beside it is the winch of the second, which hangs up among the ribs until you ring.
  const iron = r => { const m = new THREE.Mesh(K.util.mergeGeometries([lamp(r), new THREE.CylinderGeometry(.1, .1, 22, 5).translate(0, 16, 0)]), G.art.material('metal_rust')); m.castShadow = true; return m; }, plate = r => [new THREE.CylinderGeometry(r, r * .82, .5, 22).translate(0, -.25, 0), 'stone_trim'];
  K.mover([plate(2.8)], (t, o) => { o.position.set(0, 13.6, 11); o.rotation.y = t * .35; }).object.add(iron(2.8));
  { let rung = -1; K.on('gong', e => { if (e.id === 'winch' && rung < 0) { rung = G.world.time; G.audio.sfx?.('crumble', { pos: K.V(0, 24, 0) }); } }); let hit = false;
    K.mover([plate(2.8)], (t, o) => { const u = rung < 0 ? 0 : t - rung, fall = Math.max(0, u - .12), y = Math.max(13.9, 25 - 21 * fall * fall), land = Math.sqrt(11.1 / 21), b = Math.max(0, fall - land); if (fall > land && !hit) { hit = true; G.cam?.shake?.(.3, .3); G.audio.sfx?.('slam', { pos: o.position }); } o.position.set(0, y + (b > 0 ? Math.abs(Math.sin(b * 9)) * .5 * Math.exp(-b * 3) : 0), 0); o.rotation.z = b > 0 ? .1 * Math.sin(b * 5) * Math.exp(-b * 1.4) : 0; }).object.add(iron(2.8)); }
  K.gong(4.6, 16.6, 6.4, { mount: 'chain', sky: 37, id: 'winch' });
 for (const z of [11, 0]) { K.pearl(0, 15.4, z); K.pearl(-1.4, 15.2, z); K.pearl(1.4, 15.2, z); }
  // island: safe ground, and a window to the outside
  block(-7.6, 11, -13.6, 10.4, 2, 9.6); column(-7.6, -13.6, -34, 9.6, 2.4); K.put('checkpoint', -4.4, -10.6, { from: 14, face: Math.PI }); K.put('snapper', -10.8, -16.4, { from: 14, leash: 2 });
  K.trail([[-6, -11], [-6, -16]], 3, { from: 14 });
  // relic 1 of this level: out of the window, along the buttress to the pinnacle
  K.path([[-13, 12.1, -13], [-18, 13.2, -13], [-24.6, 14.9, -13]], 2.4, { th: 1, mat: 'stone', topMat: 'stone_trim', wob: .1 }); K.gong(-27, 18.4, -13, { side: 1.9, yaw: 1.57, base: 14 }); K.table(-33, -13, 2.6, 21.8, { base: 3 }); K.entity({ type: 'relic', index: 0, pos: [-33, 23.3, -13] }); K.pearl(-17, 14, -13); K.pearl(-21, 15, -13);
  // gongs on chains across to the east gallery, spitter at its end
  K.gong(-.5, 14.6, -19, { mount: 'chain', sky: 36 }); K.gong(5.2, 16.4, -21.5, { mount: 'chain', sky: 36 }); block(10.6, 16, -26, 5.6, 1.4, 13); for (const z of [-21, -31]) column(11.4, z, -34, 14.8, 1); K.trail([[10, -21], [10, -28]], 4, { from: 20 });
  K.entity({ type: 'drifter', pos: [5, 14, -36], respawn: 3 }); K.pearl(5, 16.6, -36);
  // relic 2: a ledge in the crypt under the gallery; a vent throws you back up to the island
  K.table(-4, -30, 4.4, -2, { base: -36, mat: 'coral_b', th: .8 }); K.entity({ type: 'relic', index: 1, pos: [-6, -.6, -30] }); K.entity({ type: 'vent', pos: [-3, -2, -28], height: 17, radius: 1.4 }); for (let i = 0; i < 4; i++) K.pearl(-3, 2 + i * 3, -28);
  // the dais
  block(0, 8, -49, 25.6, 3, 16); for (const x of [-9, 0, 9]) column(x, -44, -34, 5.2, 1.6); K.put('checkpoint', 9, -45, { from: 14, face: Math.PI });
  K.entity({ type: 'encounter', id: 'dais', pos: [0, 8, -49], radius: 9, waves: [[{ type: 'puffer', pos: K.V(5, 9.7, -51), leash: 9 }, { type: 'puffer', pos: K.V(-5, 9.7, -50), leash: 9 }], [{ type: 'charger', pos: K.V(0, 8, -53), leash: 9, cracks: 3 }, { type: 'snapper', pos: K.V(-7, 8, -46), leash: 9 }]], reward: { type: 'pearls', pos: K.V(0, 9.2, -50), n: 8 } }); K.entity({ type: 'gate', id: 'dais', pos: [0, 8, -57], width: 8, height: 9 });

  // ---------- 4. The tower
  const F = CZ + W, Bk = CZ - W, T1 = 84;
  const win = (y, c = [7, 19]) => c.map(u => [u, y, 3, 8]);
  wall([-W, F], [W, F], -2, T1, { th: 2, holes: [[13, 7.8, 8, 9.5], ...win(29), ...win(46), ...win(66)] }); wall([-W, Bk], [-W, F], -2, T1, { th: 2, holes: [...win(17), ...win(35), ...win(56), ...win(72)] });
  wall([W, Bk], [-W, Bk], -2, 62, { th: 2, jag: 4.5, holes: [...win(27), ...win(46)] }); wall([W, F], [W, Bk], -2, 62, { th: 2, jag: 5, holes: [...win(29), ...win(48)] });                 // two walls are gone from about 60 to 79
  
  for (const [x, z] of [[-W, F], [W, F], [-W, Bk], [W, Bk]]) { block(x, T1 + 2, z, 3.6, T1 + 6, 3.6, { wear: .2 }); K.beam([x, T1 + 1, z], [x * .1, 121, CZ + (z - CZ) * .1], .75, .75, { mat: 'stone_trim' }); }
  for (const y of [26, 45, T1]) { trim([-W - 1, F + 1], [W + 1, F + 1], y, 1, 1); trim([-W - 1, F], [-W - 1, Bk], y, 1, 1); { trim([-W - 1, Bk - 1], [W + 1, Bk - 1], y, 1, 1); trim([W + 1, F], [W + 1, Bk], y, 1, 1); } }
  block(0, 8, CZ, 25, 4, 27.5); K.zone({ min: K.V(-W, 6, Bk), max: K.V(W, T1, F), dist: 9.5, pitch: .24 }); K.zone({ min: K.V(-20, T1, Bk - 6), max: K.V(20, SEA, F + 6), dist: 12, pitch: .12 });
  // p runs round the inside: 0 front, 1 west, 2 back, 3 east; fraction = along that wall
  const at = (p, d = 4.5) => { const s = Math.floor(p), f = 11 - 22 * (p - s), q = W - 1 - d / 2; return s === 0 ? [f, F - 1 - d / 2, 0] : s === 1 ? [-q, CZ + f, Math.PI / 2] : s === 2 ? [-f, Bk + 1 + d / 2, 0] : [q, CZ - f, Math.PI / 2]; };
  const stones = [], way = [], yard = [[2.2, 9.5, 38.8, 'g'], [-1.4, 13, 35.4, 'g'], [-4.4, 16.4, FZ + 6, 'g'], [3, 19.4, FZ + 6, 'g'], [0, 19.6, FZ + 2.4, 's'], [4, 18.6, 22, 's'], [0, 13.6, 11, 's']];   // way: what the thread of gold runs along (world/thread.js), in the order one climbs
  const ledge = (p, y, w = 4.9, o = {}) => { const [x, z, yaw] = at(p, o.d); block(x, y, z, w, 1.1, o.d || 4.5, { yaw, mat: o.mat || 'stone_trim', wear: .12, lens: o.lens }); K.boulder(x, y - (o.lens ? .55 : 1.7), z, o.lens ? .01 : 1.5, { mat: 'stone', sy: .7, rough: .25, detail: 2 }); if (o.pearl !== 0) K.pearl(x, y + 1, z); stones.push([x, y, z]); way.push([x, y, z]); return [x, y, z]; };
  const crumb = (p, y) => { const [x, z] = at(p, 4.2); K.entity({ type: 'crumble', pos: [x, y, z], r: 2.5, hold: .95, back: 3.5 }); K.pearl(x, y + 1, z); way.push([x, y, z]); }, cp = (p, y, off = 0) => { const [x, z] = at(p, 3.8); K.entity({ type: 'checkpoint', pos: [x + (Math.floor(p) % 2 ? 0 : off), y, z + (Math.floor(p) % 2 ? off : 0)], face: 0 }); };
  K.entity({ type: 'flood', pos: [0, 3, CZ], trigger: 'lowbell', from: 5, to: 79, home: [0, 87, Bk + 3.5], half: W + 2, ledges: stones }); K.gong(0, 12.4, CZ, { mount: 'chain', sky: 23, r: 1.7, id: 'lowbell', bounce: 1.1 }); K.put('checkpoint', 7, CZ + 8, { from: 14, face: Math.PI });
  // the shaft is dressed so it never reads as four blank walls: string courses, corner shafts, shelf corals that glow at your height
  for (const y of [18, 28.5, 38, 45.4, 55, 83]) { const i = W - 1.1; for (const [p, q] of [[[-i, F - 1.1], [i, F - 1.1]], [[-i, F - 1.1], [-i, Bk + 1.1]], ...(y > 60 ? [] : [[[-i, Bk + 1.1], [i, Bk + 1.1]], [[i, F - 1.1], [i, Bk + 1.1]]])]) K.beam([p[0], y, p[1]], [q[0], y, q[1]], .45, .6, { mat: 'stone_trim', collide: false }); }
  for (let i = 0; i < 26; i++) { const p = (i * .618 * 4) % 4, y = 12 + i * 2.75, [x, z, yaw] = at(p, .6); if (y > 60 && p >= 2) continue; const s = Math.floor(p); { const P = G.art.prop('coral_shelf', { seed: 1 + i % 4 }), k = 1.1 + (i % 3) * .5; P.position.set(x, y, z); P.rotation.y = yaw + (s === 0 || s === 3 ? Math.PI : 0); P.scale.setScalar(k); P.updateMatrixWorld(true); P.traverse(o => { if (o.isMesh) K.add(o.geometry.clone().applyMatrix4(o.matrixWorld), ['coral_a', 'coral_b', 'coral_c'][i % 3], { collide: false, shadow: false }); }); } }
  // tier 1: ledges. Learn the rhythm.
  ledge(1.15, 10.3); ledge(1.5, 12.6, 5.9); ledge(1.85, 14.9, 5.9); ledge(2.27, 17, 5.9); ledge(2.55, 19, 5.9); ledge(2.83, 21.1, 5.9); ledge(3.27, 23.2, 5.9); ledge(3.62, 25.4, 8); cp(3.7, 25.4);
  // what is left of the ringing floors: each catches you if you slip on the tier above, and each leaves a hole through which you see the sea coming
  const floor = (top, rects) => { for (const [x0, x1, z0, z1] of rects) { block((x0 + x1) / 2, top, (z0 + z1) / 2, x1 - x0, 1.2, z1 - z0, { wear: .3 }); stones.push([(x0 + x1) / 2, top, (z0 + z1) / 2]); } };
  floor(24.7, [[-12, 12, -69, -58], [-12, 2, -82, -69.1]]); floor(42.2, [[-12, 5, -71, -58], [-12, -4.4, -82, -71.1]]); floor(59.2, [[-12, 12, -67.2, -58]]); floor(74.8, [[-12, 12, -66, -58]]);
  // The ringers' line: from the low bell straight up the shaft, through the holes in the floors, into the carillon. Thirteen rings, no ground, and the sea stays far below. The ledges are still there for everybody (Ivo).
  for (const [x, y, z, sky] of RINGERS) K.gong(x, y, z, { mount: 'chain', sky, yaw: x });
  // tier 2: gongs across the shaft, then the censer
  K.gong(4.5, 28.6, -65, { mount: 'chain', sky: 40 }); K.gong(-2.8, 31, -66.5, { mount: 'chain', sky: 40 }); way.push([4.5, 28.6, -65, 'g'], [-2.8, 31, -66.5, 'g']); ledge(1.3, 31.4, 7); ledge(1.72, 33.4, 5.9); swing(0, 34.4, -76, 26, .07, 5.4, 0, "x", 3.5); way.push([0, 34.4, -76]); ledge(3.12, 37, 5.9); ledge(3.5, 39.2); ledge(3.86, 41.2); ledge(.3, 43, 8); cp(.36, 43);
  // tier 3: the carillon. Five gongs, five notes, one breath.
  const car = [[5, 46.8, -64.5], [-1.5, 50, -63], [-6.5, 53.2, -68.5], [-2, 56.4, -75], [5, 59.6, -74]]; way.push(...car.map(c => [...c, 'g'])); car.forEach((c, i) => K.gong(...c, { mount: 'chain', sky: i < 3 ? 57 : 82, r: 1.25 - i * .1, yaw: i * .8 })); for (let i = 0; i < 4; i++) K.pearl((car[i][0] + car[i + 1][0]) / 2, car[i][1] + 3.4, (car[i][2] + car[i + 1][2]) / 2); ledge(3.3, 60, 8); cp(3.4, 60);
  // tier 4: two walls are gone, and the forest is drowning below. Spitter on the far corner, drifters out over the drop.
  ledge(3.78, 61.2, 5.9, { lens: 1 }); ledge(.2, 63.2, 5.9, { lens: 1 }); ledge(.6, 65.4, 5.9); ledge(1.05, 67.7, 5.9); ledge(1.5, 70, 7.4); ledge(2.24, 72, 6.4); way.push([-6, 72.6, -76, 'g'], [.5, 74.2, -77.5, 'g']); K.entity({ type: 'spitter', pos: [...ledge(2.84, 74, 6.4, { pearl: 0 })], yaw: 0, leash: 3, see: 8.2 }); K.entity({ type: 'drifter', pos: [-6, 72.6, -76], respawn: 2.5 }); K.entity({ type: 'drifter', pos: [.5, 74.2, -77.5], respawn: 2.5 }); K.pearl(-6, 75, -76); K.pearl(.5, 76.6, -77.5); ledge(3.35, 75.6, 7); cp(3.42, 75.6);
  // Every floor that catches you also gives you back: one sponge each, up to the ledges you fell from (a clumsy hand stood under them for minutes, Ivo)
  for (const [x, y, z, power] of [[-4, 8, -74.5, 27], [-4.6, 24.7, -72.6, 28.5], [2.2, 59.2, -62.4, 25.5], [3, 74.8, -63.2, 25]]) K.entity({ type: 'spring', pos: [x, y, z], power, r: 1.1 });
  // tier 5: what is left of the stairs
  crumb(3.8, 77.2); ledge(.14, 79, 5.9); crumb(.46, 80.9); ledge(.82, 82.7, 5.9); ledge(1.3, 84.8, 6); ledge(1.59, 85.4, 4.4, { pearl: 0 }); way.push([W - 5, 90.4, CZ + 2, 'g'], [0, 97.8, CZ, 'g']);
  // ---------- 5. Belfry
  block(0, 86, Bk + 3.2, 24, 1.6, 5.4); block(W - 3, 86, CZ, 5, 1.6, 23); K.put('checkpoint', -6, Bk + 3.4, { from: 90, face: 0 }); K.trail([[-6, Bk + 3.4], [6, Bk + 3.4], [W - 3, CZ - 3]], 6, { from: 90 });
  K.gong(W - 5, 90.4, CZ + 2, { side: 1.8, base: 85 }); K.entity({ type: 'greatfall', pos: [0, 101.5, CZ], r: 4.4, water: 79 }); K.beam([-W, 102, CZ], [W, 102, CZ], .9, .9, { mat: 'wood_dark' }); for (const s of [-1, 1]) K.beam([s * W, 86, CZ], [s * W, 102.4, CZ], .9, .9, { mat: 'wood_dark' });
  // relic 3: gongs up the outside to the bright eye
  const up = [[-9, 91, -85.5], [-13, 96.7, -89], [-12, 102.4, -95], [-6, 108, -98], [0, 113.6, -101]]; for (const [x, y, z] of up) K.gong(x, y, z, { mount: 'chain', sky: SEA, yaw: .6 });
  K.entity({ type: 'breach', pos: [3, SEA, -106], radius: 5, swim: 17, depth: 15 }); K.entity({ type: 'relic', index: 2, pos: [3, SEA + 11, -106] }); for (let i = 0; i < 10; i++) { const a = i * .9; K.pearl(3 + Math.cos(a) * (3 + i * .8), SEA + 2.5 + i * .9, -106 + Math.sin(a) * (3 + i * .8)); }

  // ---------- the forest itself: instanced kelp, tall enough to lose the light in
  { const spots = []; for (let i = 0; i < 900 && spots.length < 115; i++) { const x = (K.rand() - .5) * 128, z = -100 + K.rand() * 246, ax = Math.abs(x); if (ax < 8 + 3 * n(0, z, .1, 3) && z > 28) continue; if (ax < 34 && z < 52 && z > 26) continue; if (ax < 32 && z <= 30) continue; if (Math.hypot(x, z - 62) < 17 || spots.some(s => Math.hypot(s[0] - x, s[1] - z) < 3.4)) continue; spots.push([x, z]); }
    for (let v = 0; v < 3; v++) { const mine = spots.filter((_, i) => i % 3 === v), src = G.art.prop('kelp', { height: [20, 28, 36][v], seed: v + 2 }), q = new THREE.Quaternion(), m = new THREE.Matrix4(), p = new THREE.Vector3(), s = new THREE.Vector3(); src.updateMatrixWorld(true); src.traverse(o => { if (!o.isMesh) return; const im = new THREE.InstancedMesh(o.geometry, o.material, mine.length); mine.forEach(([x, z], i) => { const k = .8 + K.rand() * .45; m.compose(p.set(x, h(x, z) - .4, z), q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), K.rand() * TAU), s.set(k * 1.25, k, k * 1.25)); im.setMatrixAt(i, m); }); im.castShadow = false; im.receiveShadow = true; im.computeBoundingSphere(); K.root.add(im); }); } }
  for (const [x, z, r] of [[-22, 112, 4], [19, 104, 3.4], [-26, 90, 5], [27, 66, 4.6], [-27, 62, 4], [24, 40, 3], [-25, 41, 3.4], [22, 122, 4]]) K.boulder(x, h(x, z) + r * .2, z, r, { mat: 'rock' });
  return { cell: 130, name: 'Kelp Cathedral', spawn: { pos: [0, h(0, 130) + .1, 130], yaw: Math.PI }, killY: -20, mood: 'cathedral', seaY: SEA, landmark: { x: 0, z: CZ }, thread: [{ box: [-34, 34, FZ + .8, 64], way: yard }, { box: [-13.4, 13.4, 9, FZ + .8], way: yard.slice(4) }, { box: [-W, W, Bk, F], way }, ...[-1, 1].map(s => ({ box: [s < 0 ? -45 : 13.6, s < 0 ? -13.6 : 45, -110, FZ + .8], way: Object.assign([-46, -31, -16, -1, 14, 31].map(z => [s * 17, h(s * 17, z), z]), { flat: true }) }))],   /* the strips outside beside the nave: whoever fell out is led back round the corner into the yard (Kit, Moss) */
    climbs: [{ x: 0, z: CZ, r: 17, y0: 9, y1: 86 }], bounds: { min: [-130, -40, -170], max: [130, SEA, 150] }, heightAt: h, windows };
}
