// GREY PLAYGROUND: THE WIND (Dov). ?level=try_wind   Ring, and the wood turns. A gong brings a hoop round; a drop makes a bridge; a sail; a lane of wind; then the buoy, where the sea rings.
import * as THREE from 'three';
export default function (K, G) {
  const M = n => G.art.material(n), V = (x, y, z) => new THREE.Vector3(x, y, z), box = (x, y, z, w, h, d, m = 'stone') => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(m)); o.position.set(x, y - h / 2, z); o.userData.surface = 'wood'; o.castShadow = o.receiveShadow = true; K.root.add(o); K.colliders.push(o); return o; }, deck = (x, y, z, w, d) => box(x, y, z, w, 1.2, d, 'wood');
  const mast = (x, y1, z, r = .42) => K.log([x, -14, z], [x, y1, z], r), yard = (x, y, z, o) => { mast(x, y + 5, z); return K.entity({ type: 'yard', pos: V(x, y, z), top: 5.2, ...o }); }, post = (x, y, z) => K.entity({ type: 'checkpoint', pos: V(x, y, z), yaw: Math.PI }), gong = (x, y, z, o) => K.entity({ type: 'gong', pos: V(x, y, z), yaw: 0, ...o }), N = Math.PI, E = Math.PI / 2;
  box(0, -10, -90, 120, 2, 260, 'sand');
  // A  ONE gong, ONE yard, ONE hoop. The hoop hangs away over the water on the right; ring, and it swings into the way
  deck(0, 0, 6, 14, 24); gong(0, 5, -10); yard(8, 9.6, -21, { yaw: N, turn: 1, arm: [-2.5, 8], carry: [{ type: 'hoop', at: 8 }] });
  // B  a drop on the deck makes a bridge
  deck(0, 0, -44, 14, 16); post(0, 0, -40); yard(0, 0, -60.5, { yaw: E, turn: 1, arm: [-8.2, 8.2], w: 1.3 });
  // C  a sail that is full only ACROSS, then a lane of wind that blows only ALONG
  deck(0, 0, -76, 12, 14); post(0, 0, -73); K.entity({ type: 'sail', pos: V(0, -1, -89), along: false, w: 7, d: 6, up: 9, on: 10 }); for (const s of [-1, 1]) mast(4.2 * s, 3, -91.9, .3); deck(0, 5, -106, 12, 14); post(0, 5, -103);
  K.entity({ type: 'gust', pos: V(0, 10, -114), to: V(0, 10, -136), r: 4 }); K.entity({ type: 'hoop', pos: V(0, 12, -119), pole: [5, 0], down: 26 }); deck(0, 5, -144, 14, 12); post(0, 5, -142);
  // D  the buoy strikes every four seconds: two yards by turns, one hangs on and is carried round
  K.entity({ type: 'buoy', pos: V(-9, -9.4, -170), reach: 34 }); yard(-8, 14, -160, { yaw: E, turn: 1, arm: [-2.5, 8], carry: [{ type: 'hoop', at: 8 }] }); yard(8, 14, -182, { yaw: -E, turn: -1, arm: [-2.5, 8], carry: [{ type: 'hoop', at: 8 }] }); deck(0, 5, -204, 14, 14); post(0, 5, -202); K.entity({ type: 'gong', pos: V(0, 9, -208), yaw: 0, r: 1.6 });
  // aside, for the program only: a mast stands in the way of a turning tip
  yard(40, 6, -20, { yaw: E, turn: 1, arm: [-2, 8], carry: [{ type: 'hoop', at: 7 }] }); mast(45, 14, -25, .5);
  return { name: 'WIND', spawn: { pos: [0, .1, 14], yaw: N }, killY: -22, mood: 'mesas', cell: 40, move: 'hook', wind: true };
}
