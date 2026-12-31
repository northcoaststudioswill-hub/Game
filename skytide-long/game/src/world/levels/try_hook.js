// GREY PLAYGROUND: HOOK (Dov). ?level=try_hook   One hoop over sand, three over a gulf, a fight, something to find, round a corner, a fight that wants the swing, hoops and gongs in turns, all of it without ground, and a tower where only gongs help.
import * as THREE from 'three';
export default function (K, G) {
  const M = n => G.art.material(n), box = (x, y, z, w, h, d, m = 'stone', ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(m)); o.position.set(x, y - h / 2, z); Object.assign(o.userData, { surface: 'stone' }, ud); K.root.add(o); K.colliders.push(o); return o; };   // y = top
  const V = (x, y, z) => new THREE.Vector3(x, y, z), hoop = (x, y, z, o = {}) => K.entity({ type: 'hoop', pos: V(x, y, z), ...o }), gong = (x, y, z, o = {}) => K.entity({ type: 'gong', pos: V(x, y, z), yaw: 0, ...o }), post = (x, y, z) => K.entity({ type: 'checkpoint', pos: V(x, y, z), yaw: Math.PI }), pearls = (...p) => p.forEach(q => K.pearl(...q)), row = (a, b, n, up = 0) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; K.pearl(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + up * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t); } };
  G.spawners.tryend = d => { const g = G.chars.gong({ r: 1.9 }), object = new THREE.Group(); object.add(g.object); object.position.copy(d.pos); let done = false; const target = G.targets.add({ pos: d.pos.clone(), radius: 1.9, kind: 'gong', bounce: 1, onRing() { g.ring?.(1); if (!done) { done = true; G.events.emit('try:end', { id: 'hook' }); } } }); return { object, target, frame(dt) { g.frame?.(dt); } }; };
  // 1  Sand under him: the first press of the throw button is already a swing. Then the same over a gulf no jump crosses
  box(0, 0, 13, 22, 6, 34, 'sand', { surface: 'sand' }); hoop(0, 6.6, 12); row([0, 1.6, 9], [0, 3.2, 1], 5); hoop(0, 7.4, -12.5, { down: 30 }); row([0, 1.8, -10], [0, 2.4, -19], 5);
  // 2  Getting on: three in a row, a little to the left, a little to the right
  box(0, 0, -29, 14, 6, 14); post(0, 0, -27); hoop(0, 7.6, -44, { down: 30 }); hoop(4, 7.6, -57, { down: 30, pole: [2.6, 0] }); hoop(-1, 7.6, -70, { down: 30, pole: [-2.6, 0] }); row([1, 3, -47], [3, 3, -54], 4); row([3, 3, -60], [0, 3, -67], 4); row([-1, 2.6, -73], [0, 1.4, -80], 3);
  // 3  A fight: he swings through the soft ones, the armoured one wants the gong's launch: throw at it when it opens
  box(0, 0, -91, 26, 6, 26, 'sand', { surface: 'sand' }); post(0, 0, -81); hoop(0, 6.4, -92); K.entity({ type: 'snapper', pos: V(0, 0, -89) }); K.entity({ type: 'snapper', pos: V(1.5, 0, -96) }); K.entity({ type: 'charger', pos: V(7, 0, -99) });
  // 4  Something to find: behind the wall on the left hangs a hoop one does not see from the way; two pearls stick out
  box(-16, 9, -88, 1, 15, 8); hoop(-20, 7, -97, { down: 30, pole: [0, -2.6] }); box(-31, 0, -97, 8, 6, 9); K.entity({ type: 'relic', index: 0, pos: V(-32, 1.1, -97) }); pearls([-12, 1.4, -97], [-15, 2.2, -97]);
  // 5  Round a corner: a tower stands in the way, the stick turns the swing, outside past it and in again
  box(0, 16, -118, 13, 26, 16, 'rock'); hoop(-8.5, 7.6, -112, { down: 30, pole: [-2.6, 0] }); hoop(-13, 7.6, -125, { down: 30, pole: [-2.6, 0] }); row([-5, 1.6, -105], [-8, 3, -108], 3); row([-11, 3, -116], [-12.5, 3, -121], 3); row([-11, 3, -129], [-3, 2, -136], 4);
  box(-4, 0, -141, 22, 6, 18); post(-1, 0, -143);
  // 6  The second fight: two spitters on a bed of spines. Landing hurts, so he swings through them, to and fro; and whoever throws at one is flung up to the hoop again
  box(0, 0, -166, 24, 6, 32); K.entity({ type: 'spikes', pos: V(0, 0, -169), size: [14, 11] }); hoop(-3.5, 6.8, -168); hoop(3.5, 6.8, -171, { pole: [-2.6, 0] }); for (const [x, z] of [[-3.5, -168], [3.5, -171]]) { box(x, .7, z, 1.6, .7, 1.6, 'rock'); K.entity({ type: 'spitter', pos: V(x, .7, z) }); } row([-8, 1.2, -161], [-8, 1.2, -177], 4); row([8, 1.2, -161], [8, 1.2, -177], 4); post(0, 0, -179);
  // 7  In turns: the gong lifts him, the hoop carries him on
  const Z = -79; gong(0, 5.6, -110 + Z); hoop(0, 11.4, -119 + Z, { down: 40 }); gong(0, 9.4, -132 + Z); hoop(2, 15.4, -141 + Z, { down: 44 }); row([0, 7, -111.5 + Z], [0, 9.2, -115 + Z], 3); row([0, 6.6, -122.5 + Z], [0, 8.8, -129 + Z], 3); row([0, 11, -133.5 + Z], [1, 13.2, -137 + Z], 3);
  box(0, 9, -236, 16, 9, 16); post(0, 9, -231);
  // 8  Each in the other's hand: hoop, gong at the side, hoop, along the wall, a drifter as a stone in the air, hoop. No ground for seventy metres, and three times a choice what to throw at
  hoop(0, 16.4, -253, { down: 50 }); gong(7, 13.8, -267); hoop(0, 20.2, -276, { down: 54 }); box(-5.2, 22, -285, 1.4, 14, 22, 'rock'); K.entity({ type: 'drifter', pos: V(1, 16.6, -293) }); hoop(3, 24.4, -302, { down: 58 }); row([0, 11.4, -256], [4, 13, -263], 3); row([6, 16, -268.5], [2, 17.6, -273], 3); row([-1, 15.4, -280], [0, 16.4, -289], 3); row([3, 19.6, -306], [1, 19.6, -311], 3);
  box(0, 18, -320, 16, 10, 16); post(0, 18, -315);
  // 9  The old move is the better one: up a tower. The hoop beside it only swings; three gongs lift
  const Y = 9, Q = -163; box(0, 24 + Y, -174 + Q, 14, 24, 10, 'rock'); hoop(-9, 15.6 + Y, -165 + Q, { down: 24, pole: [-2.6, 0] }); gong(4, 14.2 + Y, -166 + Q); gong(-1, 18 + Y, -166.4 + Q); gong(4, 21.8 + Y, -166.4 + Q); K.entity({ type: 'tryend', pos: V(0, 27.4 + Y, -175 + Q) });
  return { name: 'HOOK', spawn: { pos: [0, .1, 24], yaw: Math.PI }, killY: -22, mood: 'mesas', cell: 40, move: 'hook', way: [[0, 24], [0, -100], [-8.5, -112], [-13, -125], [-1, -138], [-3.5, -160], [0, -181], [0, -250], [5, -266], [0, -280], [1, -292], [3, -306], [0, -345]] };
}
