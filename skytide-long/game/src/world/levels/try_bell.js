// GREY PLAYGROUND: BELL (Juno). ?level=try_bell   Six stations southwards, bare boxes:
//  1 the court: a wall far too high. Leave the bell at its foot, run away, throw: the further, the higher.   2 the hole and the lift that only carries something light.
//  3 creatures that run after the hum.   4 to the side: a plate that wants a weight, a door, a chamber.   5 the long beam: the greatest run-up of the field, then gongs.   6 a line of gongs over the abyss: here nobody wants to take his bell off.
import * as THREE from 'three';
export default function (K, G) {
  const M = (n, see) => G.art.material(n, see ? { through: 1 } : undefined), solid = (o, ud) => { Object.assign(o.userData, { surface: 'stone' }, ud); K.root.add(o); K.colliders.push(o); return o; };
  const box = (x, y, z, w, h, d, m = 'stone', ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(m, ud?.camIgnore)); o.position.set(x, y - h / 2, z); o.castShadow = o.receiveShadow = true; return solid(o, ud); };   // y = top
  const SEE = { camIgnore: true };   // walls with a hole: the lens goes through them and they open round him, as the Hermit's pillars do
  const mark = (x, y, z, r = 1.2, c = 0xffd27a) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 8, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: c })); o.position.set(x, y + .06, z); K.root.add(o); return o; };   // 'here': a ring as large as his bell
  const post = (x, y, z) => K.entity({ type: 'checkpoint', pos: [x, y, z], face: Math.PI }), foe = (type, x, y, z, o = {}) => K.entity({ type, pos: [x, y, z], ...o }), move = () => G.moves?.all?.bell;
  // ---- 1 the court. y 0. The wall is 8.6: a double jump makes 5.2, his own bell from close by about 7, from 16 m away it is over
  box(0, 0, 9, 26, 6, 46, 'sand', { surface: 'sand' }); for (const x of [-13.5, 13.5]) box(x, 3, 9, 1, 9, 46); mark(0, 0, -9.6); mark(0, 0, 4, .5); mark(0, 0, 10, .5); mark(0, 0, 16, .5); mark(0, 0, 22, .5, 0x7dffe0);
  for (let i = 0; i < 6; i++) K.pearl(0, 2.5 + i * 1.25, -10.2); post(9, 0, 24);
  // ---- 2 the shelf, the wall with the hole
  const A = 8.6; box(0, A, -26, 26, 16, 24); post(9, A, -18); for (const x of [-7.1, 7.1]) box(x, A + 9, -35.5, 12, 9, 3, 'rock', SEE); box(0, A + 9, -35.5, 2.4, 7.85, 3, 'rock', SEE); mark(0, A, -31.5);                                      // hole 2.2 wide, 1.15 high
  for (let i = 0; i < 4; i++) K.pearl(0, A + .5, -34 - i); box(0, A, -48, 26, 16, 20.2);
  // the lift: with him on it it only groans; with nothing but his bell it rises. 12.4 m up, he flies after it
  const L = { y: A + .3, v: 0 }; K.mover([[new THREE.CylinderGeometry(2.4, 2.1, .5, 28).translate(0, -.25, 0), 'wood']], (t, o) => { o.position.set(0, L.y, -55.2); }); const lift = K.movers.at(-1); for (const c of lift.colliders) c.userData.oneWay = true;   /* a grate: he flies through from below */ mark(0, A + .28, -55.2, 2.6, 0x7dffe0); for (const x of [-2.9, 2.9]) box(x, A + 14, -55.2, .4, 14, .4, 'metal_rust');
  K.updaters.push((t, dt) => { const his = G.player.groundMover === lift, bell = move()?.mover === lift, to = his ? A + .12 : bell ? A + 12.6 : A + .3, d = to - L.y, v = Math.sign(d) * Math.min(Math.abs(d) * 4, bell && !his ? 5.5 : 7); L.y += v * (dt || 1 / 60); });
  // ---- 3 the heath: four that run after the hum
  const B = A + 12.4; box(0, B, -78, 34, 30, 42, 'sand', { surface: 'sand' }); post(-12, B, -61); mark(0, B, -70, 1.2); for (const [t, x, z] of [['snapper', -7, -86], ['snapper', 7, -86], ['snapper', 0, -92], ['charger', 4, -90]]) foe(t, x, B, z, { yaw: 0, see: 30, leash: 30 });
  for (let i = 0; i < 8; i++) K.pearl(Math.cos(i * .785) * 2.6, B + .8, -86 + Math.sin(i * .785) * 2.6);
  // ---- 4 to the west: the plate, the door that only stays open as long as something stands on the plate, the chamber
  box(-26, B, -79, 18, 30, 22); const cx = -29; box(cx, B + 5, -73.4, 9, 5, .8, 'rock', SEE); for (const x of [-2.85, 2.85]) box(cx + x, B + 5, -82.6, 3.3, 5, .8, 'rock', SEE); box(cx, B + 5, -82.6, 2.4, 3.85, .8, 'rock', SEE);   /* whoever is shut in there with his bell on leaves it, crawls out at the back and calls it through the wall */ box(cx - 4.4, B + 5, -78, .8, 5, 9, 'rock', SEE); box(cx, B + 5.6, -78, 9.6, .6, 10, 'rock', SEE); for (const z of [-75, -81]) box(cx + 4.4, B + 5, z, .8, 5, 3.9, 'rock', SEE);
  const D = { y: 0 }; K.mover([[new THREE.BoxGeometry(.5, 4.9, 2.2).translate(0, 2.45, 0), 'coral_a']], (t, o) => { o.position.set(cx + 4.4, B + D.y, -78); }); const plate = mark(-20.5, B, -71.5, 1.7, 0xff8fb8), px = plate.position; box(-20.5, B + .05, -71.5, 3, .2, 3, 'metal_rust');
  K.updaters.push((t, dt) => { const b = move()?.bellAt, w = b && b.mode === 'put' && Math.hypot(b.pos.x - px.x, b.pos.z - px.z) < 1.9 && Math.abs(b.pos.y - px.y) < 1 || Math.hypot(G.player.pos.x - px.x, G.player.pos.z - px.z) < 1.6 && Math.abs(G.player.pos.y - px.y) < 1; plate.material.color.set(w ? 0x7dffe0 : 0xff8fb8); D.y += ((w ? -5 : 0) - D.y) * Math.min(1, (dt || 1 / 60) * (w ? 7 : 4)); });
  K.entity({ type: 'pearls', pos: [cx, B + .8, -78], n: 12 }); K.entity({ type: 'relic', pos: [cx - 1.5, B + 1.2, -78], index: 0 });
  // ---- 5 the beam: the bell on the ring, 27 m out over nothing, and back. Then there is a gong up there that nothing else reaches
  box(0, B, -104, 9, 30, 10); post(-3.4, B, -101); mark(0, B, -106.5); box(15.8, B, -106.5, 23, .6, 1.3, 'wood'); mark(27, B, -106.5, .6, 0x7dffe0); for (let i = 0; i < 8; i++) K.pearl(7 + i * 2.6, B + .8, -106.5);
  const C = B + 19.4; for (const [y, z] of [[C, -111], [C + .6, -121], [C - .6, -131]]) K.gong(0, y, z, { mount: 'chain', sky: C + 26 }); box(0, C - 3, -146, 14, 24, 14, 'rock'); post(-4.6, C - 3, -141);
  // ---- 6 the old way: seven gongs, 62 m of nothing
  const E = C - 3; for (let i = 0; i < 7; i++) K.gong(Math.sin(i * 1.3) * 3, E + 3.4 + Math.sin(i * .9) * .8, -159 - i * 8.6, { mount: 'chain', sky: C + 26 }); box(0, E, -230, 20, 24, 18); post(-7, E, -224);
  K.gong(0, E + 5.4, -233, { r: 2.6, mount: 'chain', sky: C + 26, id: 'try_end' }); K.ears.push(['gong', e => { if (e.id === 'try_end') G.events.emit('try:end', { move: 'bell' }); }]);
  return { name: 'BELL', spawn: { pos: [0, .1, 26], yaw: Math.PI }, killY: -20, mood: 'mesas', cell: 40, bounds: 400, move: 'bell' };
}
