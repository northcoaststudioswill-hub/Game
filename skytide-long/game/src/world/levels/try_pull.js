// GREY PLAYGROUND: PULL (Esme). ?level=try_pull   The way goes to -z. Six stations, two or three minutes.
import * as THREE from 'three';
export default function (K, G) {
  const M = n => G.art.material(n), box = (x, y, z, w, h, d, m = 'stone', ud) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(m)); o.position.set(x, y - h / 2, z); Object.assign(o.userData, { surface: 'stone' }, ud); K.root.add(o); K.colliders.push(o); return o; };   // y = top
  G.spawners.loose = d => G.moves.all.pull.loose(d); G.spawners.potted = d => G.moves.all.pull.potted(d); G.spawners.tryend = d => { const e = G.spawners.gong({ ...d, r: 1.7, bounce: 1.4 }), r = e.target.onRing; let done = false; e.target.onRing = i => { const x = r(i); if (!done) { done = true; G.events.emit('try:end'); } return x; }; return e; };
  const E = (type, x, y, z, o = {}) => K.entity({ type, pos: [x, y, z], ...o }), gong = (x, y, z, o) => E('gong', x, y, z, o), loose = (kind, x, y, z, o) => E('loose', x, y, z, { kind, ...o });

  // 1 THE HIT, first of all (Pip, 03:12): a leap too wide for him (16.5 m, he makes 14.6), and on the far bank, in his line of sight, a big loose crate: too far for the clapper (11 m), not for pulling. It comes under his feet. Below is soft sand and a stair back up.
  box(0, 0, 53.5, 18, 12, 18, 'sand', { surface: 'sand' }); loose('crate', 0, 2, 21, { size: [4, .8, 4] }); E('pearls', 0, 1.4, 26, { n: 6 });
  box(0, -6.5, 36, 26, 3, 20, 'sand', { surface: 'sand' }); for (const s of [-1, 1]) box(s * 13.5, 0, 36, 3, 12, 20, 'rock'); for (let i = 0; i < 3; i++) box(0, -4.9 + i * 1.65, 37.4 + i * 2.6, 24, 3 + i * 1.65, 2.6, 'stone');   /* the whole side he came from is the stair: missing costs three seconds */
  // 2 UNDERSTAND: a wall too high to jump (6.4 m, he makes 5.2). The gong before it hangs in a slack rope. It hangs FAR FROM THE WALL: whoever flies to it lands on the sand again; whoever stands at the wall and pulls has it over his head.
  box(0, 0, 11, 18, 12, 34, 'sand', { surface: 'sand' }); loose('gong', 4.5, 2.8, 13); box(0, 6.4, -14, 18, 12, 16, 'rock');
  E('pearls', 0, 9.2, -7.4, { n: 6 });
  // ON: (a) a gap of 16 m, one loose gong in the middle and a little to the side: tap in the leap. (b) 17 m and a loose crate: it comes under his feet.
  loose('gong', 3.2, 8.2, -30.5); box(0, 6.4, -46, 12, 12, 14, 'rock'); E('checkpoint', -4, 6.4, -44, { yaw: 0, face: Math.PI });
  loose('crate', -3.4, 6.2, -62); box(0, 6.4, -78, 12, 12, 14, 'rock');
  // (c) HOLD: a high wall, and the gong stands far from it, round the corner. He has to bring it along and let it fly to the wall.
  loose('gong', 4.2, 8.8, -86); box(0, 6.4, -96, 9, 12, 22, 'rock'); box(0, 13.4, -116, 16, 20, 18, 'rock');
  E('checkpoint', 5, 13.4, -111, { yaw: 0, face: Math.PI });
  // 3 FIGHT: three creatures sit under pots. No ring reaches them; take the pot, and he has something in his hand.
  box(0, 13.4, -139, 26, 20, 30, 'sand', { surface: 'sand' }); E('gate', 0, 13.4, -153.2, { id: 'pots', width: 7, height: 6 });
  E('encounter', 0, 13.4, -140, { id: 'pots', radius: 11, foes: [{ type: 'potted', base: 'snapper', pos: [-5, 13.4, -139] }, { type: 'potted', base: 'snapper', pos: [5.5, 13.4, -143] }, { type: 'potted', base: 'charger', pos: [0, 13.4, -149] }] });
  for (const s of [-1, 1]) box(s * 8.3, 19, -153.5, 9.5, 5.6, 1.6, 'rock');
  // 4 FIND: beside the way a well with a lid on floats. Under it the shell.
  const wx = 19, wz = -134; box(wx, 13.4, wz, 12, 20, .01, 'rock'); box(wx, 9, wz, 12, 15, 12, 'rock'); for (const [x, z, w, d] of [[-4.2, 0, 3.6, 12], [4.2, 0, 3.6, 12], [0, -4.2, 4.8, 3.6], [0, 4.2, 4.8, 3.6]]) box(wx + x, 13.4, wz + z, w, 4.4, d, 'rock');
  loose('lid', wx, 13.6, wz, { size: [5.6, .5, 5.6], peg: false, stay: 60 }); E('relic', wx, 10.4, wz, { index: 0 }); E('pearls', wx, 9.8, wz, { n: 8 });
  // 5 CHAIN: gong, loose gong, gong, crate, gong. All of it in the air.
  box(0, 13.4, -160, 9, 20, 12, 'rock'); E('checkpoint', 3, 13.4, -157, { yaw: 0, face: Math.PI });
  gong(0, 16.4, -173); loose('gong', -6.5, 18, -183, { peg: false }); gong(0, 19.5, -194); loose('crate', 6, 17, -203, { peg: false }); gong(0, 23, -212); box(0, 21, -224, 14, 24, 14, 'rock'); E('checkpoint', -5, 21, -221, { yaw: 0, face: Math.PI });
  // 6 THE OLD MOVE IS BETTER: a high stair of fixed gongs, five throws. The two crates beside it lead up as well, for whoever insists, and slowly.
  loose('crate', 5.4, 21.4, -228); loose('crate', -5.4, 21.4, -228);
  gong(0, 24.4, -236); gong(4, 27, -243); gong(-3, 30, -250); gong(3, 33, -257); gong(0, 36, -264); box(0, 36, -276, 16, 6, 14, 'rock');
  E('tryend', 0, 39.4, -278);
  let said = -99; K.updaters.push(t => { const P = G.player; if (P && P.grounded && P.pos.z > 27 && P.pos.y < -4 && t - said > 9) { said = t; G.ui.prompt?.('pull', 'Leap, and pull it to you', 7); } });   // he has fallen: the one word once more
  return { name: 'PULL', spawn: { pos: [0, .1, 58], yaw: Math.PI }, killY: -14, mood: 'mesas', cell: 40, move: 'pull' };
}
