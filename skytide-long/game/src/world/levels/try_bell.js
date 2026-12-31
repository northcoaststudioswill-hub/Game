// GREY PLAYGROUND: BELL (Juno). ?level=try_bell   A hill for joy, then six stations southwards, bare boxes:
//  0 the hill: the bell stays at the top in full run, 30 m down, turn round, throw: up into the sun, and there hang four gongs that carry one down again. No gate, nothing one can do wrong.
//  1 the court: a wall too high for him. Leave the bell at its foot, run away, throw: the further, the higher.   2 the hole, alone; then a second hill, only for fun; then, alone, the lift that only carries something light.
//  3 creatures that run after the hum.   4 to the side: a plate that wants a weight, a door, a chamber.   5 the long beam: the greatest run-up of the field, then gongs.   6 a line of gongs over the abyss: here nobody wants to take his bell off.
import * as THREE from 'three';
export default function (K, G) {
  let oz = 0;   // everything after the second hill was once built nearer; oz moves it on
  const M = (n, see) => G.art.material(n, see ? { through: 1 } : undefined), solid = (o, ud) => { Object.assign(o.userData, { surface: 'stone' }, ud); K.root.add(o); K.colliders.push(o); return o; };
  const box = (x, y, z, w, h, d, m = 'stone', ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(m, ud?.camIgnore)); o.position.set(x, y - h / 2, z + oz); o.castShadow = o.receiveShadow = true; return solid(o, ud); };   // y = top
  const SEE = { camIgnore: true };   // walls with a hole: the lens goes through them and they open round him, as the Hermit's pillars do
  const mark = (x, y, z, r = 1.2, c = 0xffd27a) => { const o = new THREE.Mesh(new THREE.TorusGeometry(r, .09, 8, 36).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: c })); o.position.set(x, y + .06, z + oz); K.root.add(o); return o; };   // 'here': a ring as large as his bell
  const post = (x, y, z) => K.entity({ type: 'checkpoint', pos: [x, y, z + oz], face: Math.PI }), foe = (type, x, y, z, o = {}) => K.entity({ type, pos: [x, y, z + oz], ...o }), pearl = (x, y, z) => K.pearl(x, y, z + oz), gong = (x, y, z, o) => K.gong(x, y, z + oz, o), move = () => G.moves?.all?.bell;
  // ---- 0 the hill: one even slope, so that from anywhere on it he sees his bell; 9 m down over 34
  const slope = (y0, y1, z0, z1) => { const run = Math.abs(z1 - z0), t = Math.atan2(Math.abs(y1 - y0), run), up = Math.sign((y1 - y0) * (z1 - z0)), o = new THREE.Mesh(new THREE.BoxGeometry(18, 5, Math.hypot(y1 - y0, run) + .6), M('sand')); o.rotation.x = -t * up; o.position.set(0, (y0 + y1) / 2 - 2.5 * Math.cos(t), (z0 + z1) / 2 + 2.5 * Math.sin(t) * up); o.receiveShadow = true; solid(o, { surface: 'sand' }); return -t * up; };
  // banks on both sides, bent like a gutter: he runs up them and rolls back in; whoever jumps over the crest lands in a trough outside, one hop from the way back. line = [[z, y], ...] along the ground
  const banks = line => { for (const m of [-1, 1]) { const N = 12, prof = Array.from({ length: N + 1 }, (_, i) => [8.4 + 5.6 * i / N, 4.4 * (i / N) ** 2 + .02]); prof.push([14.7, 4.3], [15.4, 3.5], [16.4, 2.8], [18, 2.4], [21, 2.6], [23, 3.4], [23.4, 3.2], [23.6, -5], [8.4, -5]); const v = [], uv = [], ix = [], n = prof.length;
    for (const [z, y] of line) for (const [x, h] of prof) { v.push(x * m, y + h, z); uv.push(x / 4, z / 4); } for (let j = 0; j < line.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n, c = a + n, d = b + n; m > 0 ? ix.push(a, b, c, b, d, c) : ix.push(a, c, b, b, c, d); }
    const e = (line.length - 1) * n; for (let i = 1; i < n - 1; i++) m > 0 ? ix.push(0, i + 1, i, e, e + i, e + i + 1) : ix.push(0, i, i + 1, e, e + i + 1, e + i);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); q.setIndex(ix); q.computeVertexNormals(); const o = new THREE.Mesh(q, M('sand')); o.receiveShadow = true; solid(o, { surface: 'sand' }); } };
  const top = 9.1, run = 34, tilt = -slope(0, top, 32, 32 + run);
  box(0, top, 72.5, 18, 14, 13, 'sand', { surface: 'sand' }); post(5.5, top, 74); for (const [z, c, q] of [[61, 0xffd27a, 1.2], [31, 0x7dffe0, 1.2]]) { const o = mark(0, z > 32 ? (z - 32) * top / run : 0, z, q, c); if (z > 32) o.rotation.x = -tilt; }
  banks([[79, top], [66, top], [32, 0]]); for (const x of [-17.7, 17.7]) box(x, 9, 30.4, 12.2, 14.5, 3.4, 'rock');   /* the trough ends at a rock, not in nothing */
  for (let i = 0; i < 9; i++) K.pearl(0, (57.5 - i * 2.8 - 32) * top / run + .9, 57.5 - i * 2.8); for (let i = 0; i < 5; i++) K.pearl(0, 12 + i * 1.5, 60.4);
  for (const [y, z] of [[26.4, 56], [25, 45.5], [22, 35], [17.5, 25]]) K.gong(0, y, z, { mount: 'chain', sky: 52 });
  // ---- 1 the court. y 0. The wall is 7.4: a double jump makes 5.2 and touches nothing; his own bell from close by touches the edge, from 10 m away he is over
  box(0, 0, 9, 26, 6, 46, 'sand', { surface: 'sand' }); for (const x of [-13.5, 13.5]) box(x, 3, 9, 1, 9, 46); mark(0, 0, -9.6); mark(0, 0, 4, .5); mark(0, 0, 10, .5); mark(0, 0, 16, .5); mark(0, 0, 22, .5, 0x7dffe0);
  for (let i = 0; i < 6; i++) K.pearl(0, 2.5 + i * 1.25, -10.2); post(9, 0, 22);
  // ---- 2 the shelf, the wall with the hole
  const A = 7.4; box(0, A, -26, 26, 16, 24); post(9, A, -18); for (const x of [-7.1, 7.1]) box(x, A + 9, -35.5, 12, 9, 3, 'rock', SEE); box(0, A + 9, -35.5, 2.4, 7.85, 3, 'rock', SEE); mark(0, A, -31.5);                                      // hole 2.2 wide, 1.15 high
  for (let i = 0; i < 4; i++) K.pearl(0, A + .5, -34 - i); box(0, A, -42.4, 26, 16, 9.2);
  // ---- 2b and now nothing but fun: a second hill, its gongs hang over the valley and carry him on. Whoever does not care for it runs through
  mark(0, A - A / 6, -52).rotation.x = slope(A, 0, -47, -77); for (const [y, z] of [[25.6, -56], [24, -66.5], [20.5, -77], [16, -87.5]]) K.gong(0, y, z, { mount: 'chain', sky: 52 }); for (let i = 0; i < 5; i++) K.pearl(0, 10.5 + i * 1.5, -52.6); for (let i = 0; i < 8; i++) K.pearl(0, A * (1 - (8 + i * 2.6) / 30) + .9, -55 - i * 2.6);
  banks([[-47, A], [-77, 0], [-93.9, 0]]); for (const x of [-17.7, 17.7]) box(x, 9, -95.4, 12.2, 14.5, 3.4, 'rock');   /* the trough ends at a rock, not in nothing */
  box(0, 0, -85.5, 18, 8, 17.4, 'sand', { surface: 'sand' }); mark(0, 0, -80, 1.2, 0x7dffe0); box(-6, 2.3, -91.5, 5, 6, 4.6); post(6, 0, -83);
  // ---- 2c the lift, by itself. With him in his bell it groans down to the floor; with nothing but the bell on it, it goes up. Beside it a small one with a dummy bell has always done just that
  oz = -56; const A2 = 4.5; box(0, A2, -48, 26, 16, 20.2); post(9, A2, -42);
  const O = oz, disc = r => new THREE.CylinderGeometry(r, r * .88, .5, 28).translate(0, -.25, 0), L = { y: A2 + 1 }, U = 12.4, bellish = new THREE.LatheGeometry([[0, 1.15], [.28, 1.1], [.42, .8], [.5, .4], [.72, 0]].map(p => new THREE.Vector2(...p)), 18);
  K.mover([[disc(2.4), 'wood']], (t, o) => { o.position.set(0, L.y, -55.2 + O); }); const lift = K.movers.at(-1); for (const c of lift.colliders) c.userData.oneWay = true;   /* a grate: he flies through from below */
  const ring = mark(0, L.y, -55.2, 2.6, 0x7dffe0); for (const x of [-2.9, 2.9]) box(x, A2 + 14, -55.2, .4, 14, .4, 'metal_rust');
  K.updaters.push((t, dt) => { const his = G.player.groundMover === lift, b = move()?.mover === lift, heavy = his && (!move()?.off || b), to = heavy ? A2 + .12 : b ? A2 + U + .25 : A2 + 1, d = to - L.y; L.y += Math.sign(d) * Math.min(Math.abs(d) * (heavy ? 3 : 4), b && !his ? 5.5 : 7) * (dt || 1 / 60); ring.position.y = L.y + .05; ring.material.color.set(heavy ? 0xff5f8f : 0x7dffe0); });
  K.mover([[disc(1), 'wood'], [bellish, 'metal_rust']], (t, o) => { const q = t % 9; o.position.set(7.4, A2 + 1 + (U - .8) * (q < 1.5 ? 0 : q < 4 ? (q - 1.5) / 2.5 : q < 6.5 ? 1 : 1 - (q - 6.5) / 2.5), -55.2 + O); }); for (const x of [6.1, 8.7]) box(x, A2 + 14, -55.2, .25, 14, .25, 'metal_rust');
  // ---- 3 the heath: four that run after the hum
  const B = A2 + U; box(0, B, -78, 34, 30, 42, 'sand', { surface: 'sand' }); post(-12, B, -61); mark(0, B, -70, 1.2); for (const [t, x, z] of [['snapper', -7, -86], ['snapper', 7, -86], ['snapper', 0, -92], ['charger', 4, -90]]) foe(t, x, B, z, { yaw: 0, see: 30, leash: 30 });
  for (let i = 0; i < 8; i++) pearl(Math.cos(i * .785) * 2.6, B + .8, -86 + Math.sin(i * .785) * 2.6);
  // ---- 4 to the west: the plate, the door that only stays open as long as something stands on the plate, the chamber
  box(-26, B, -79, 18, 30, 22); const cx = -29; box(cx, B + 5, -73.4, 9, 5, .8, 'rock', SEE); for (const x of [-2.85, 2.85]) box(cx + x, B + 5, -82.6, 3.3, 5, .8, 'rock', SEE); box(cx, B + 5, -82.6, 2.4, 3.85, .8, 'rock', SEE);   /* whoever is shut in there with his bell on leaves it, crawls out at the back and calls it through the wall */ box(cx - 4.4, B + 5, -78, .8, 5, 9, 'rock', SEE); box(cx, B + 5.6, -78, 9.6, .6, 10, 'rock', SEE); for (const z of [-75, -81]) box(cx + 4.4, B + 5, z, .8, 5, 3.9, 'rock', SEE);
  const D = { y: 0 }; K.mover([[new THREE.BoxGeometry(.5, 4.9, 2.2).translate(0, 2.45, 0), 'coral_a']], (t, o) => { o.position.set(cx + 4.4, B + D.y, -78 + O); }); const plate = mark(-20.5, B, -71.5, 1.7, 0xff8fb8), px = plate.position; box(-20.5, B + .05, -71.5, 3, .2, 3, 'metal_rust');
  K.updaters.push((t, dt) => { const b = move()?.bellAt, w = b && b.mode === 'put' && Math.hypot(b.pos.x - px.x, b.pos.z - px.z) < 1.9 && Math.abs(b.pos.y - px.y) < 1 || Math.hypot(G.player.pos.x - px.x, G.player.pos.z - px.z) < 1.6 && Math.abs(G.player.pos.y - px.y) < 1; plate.material.color.set(w ? 0x7dffe0 : 0xff8fb8); D.y += ((w ? -5 : 0) - D.y) * Math.min(1, (dt || 1 / 60) * (w ? 7 : 4)); });
  K.entity({ type: 'pearls', pos: [cx, B + .8, -78 + O], n: 12 }); K.entity({ type: 'relic', pos: [cx - 1.5, B + 1.2, -78 + O], index: 0 });
  // ---- 5 the beam: the bell on the ring, 27 m out over nothing, and back. Then there is a gong up there that nothing else reaches
  box(0, B, -104, 9, 30, 10); post(-3.4, B, -101); mark(0, B, -106.5); box(15.8, B, -106.5, 23, .6, 1.3, 'wood'); mark(27, B, -106.5, .6, 0x7dffe0); for (let i = 0; i < 8; i++) pearl(7 + i * 2.6, B + .8, -106.5);
  const C = B + 19.4; for (const [y, z] of [[C, -111], [C + .6, -121], [C - .6, -131]]) gong(0, y, z, { mount: 'chain', sky: C + 26 }); box(0, C - 3, -146, 14, 24, 14, 'rock'); post(-4.6, C - 3, -141);
  // ---- 6 the old way: seven gongs, 62 m of nothing
  const E = C - 3; for (let i = 0; i < 7; i++) gong(Math.sin(i * 1.3) * 3, E + 3.4 + Math.sin(i * .9) * .8, -159 - i * 8.6, { mount: 'chain', sky: C + 26 }); box(0, E, -230, 20, 24, 18); post(-7, E, -224);
  gong(0, E + 5.4, -233, { r: 2.6, mount: 'chain', sky: C + 26, id: 'try_end' }); K.ears.push(['gong', e => { if (e.id === 'try_end') G.events.emit('try:end', { move: 'bell' }); }]);
  return { name: 'BELL', spawn: { pos: [0, top + .1, 74], yaw: Math.PI }, killY: -20, mood: 'mesas', cell: 40, bounds: 400, move: 'bell' };
}
