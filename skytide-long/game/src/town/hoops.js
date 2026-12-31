// THE HOOPS OF THE FIRST TOWN (Dov): the second way from the quay to the church. The gongs carry UP and hang on ropes, straight up the street; the hoops carry FAR and hang on wood, in a great S over the canal, under the crane's arm, across the yard, back over the market and in through the narrow gate.
// The two ways cross three times, and there one may change: r1 and r2 over the canal (hoops 2, 3), c5 at the post (hoop 9), c8 before the church (hoop 12). A miss costs nothing: there is always a roof, a terrace, the yard or the water below.
// Distances: 12 to 13.5 m from hoop to hoop, half a metre to a metre and a half higher each time. Whoever moves one asks tools/dov-town.mjs. The ring is drawn by player/moves/hook.js, what carries it here; nothing of it stands in his way.
import * as THREE from 'three';
export const HOOPS = [ // pos, then what holds it: [x, y foot, z] a mast beside it, whose head carries the arm
  { id: 'h1', pos: [8.5, 9.4, 43.5], mast: [10.8, 1.8, 38.9] },
  { id: 'h2', pos: [20, 11, 40.4], mast: [24.6, 1.8, 42.4] },
  { id: 'h3', pos: [30.6, 12.8, 37], mast: [32, 1.8, 40.4] },
  { id: 'h4', pos: [41.4, 14.4, 34.5], up: 19 },                                                       // straight under the arm of the crane
  { id: 'h5', pos: [39.2, 15.7, 21.5], boom: [47.4, 15.4, 23.8], stay: [48, 21.6, 24] },              // a small boom out of the crane's tower
  { id: 'h6', pos: [36.2, 16.6, 9], mast: [31.7, 2, 9] },
  { id: 'h7', pos: [28.3, 17.6, -.4], boom: [30.4, 22.6, -12], stay: [42.6, 29, -15] },               // a yard swung out from the Hermit's ship
  { id: 'h8', pos: [16.4, 18.6, -4.6], mast: [15.3, 5.8, -8.6] },
  { id: 'h9', pos: [5, 19.4, -8.6], mast: [6.4, 15, -13.8] },
  { id: 'h10', pos: [-3.5, 20, -18.2], mast: [-6, 15, -14.6] },
  { id: 'h11', pos: [-2.1, 21.4, -30.8], mast: [-5, 19, -33.8] },
  { id: 'h12', pos: [3, 21.9, -43.2], mast: [7, 13.8, -42.4], cock: true },                        // the weathercock before the church
];
export default function (K, G) {
  G.spawners.townhoop = d => { const e = G.spawners.hoop({ ...d, pole: [1, 0], down: 0 }); for (const m of e.object.children.slice(1)) { e.object.remove(m); m.geometry.dispose(); } return e; };   // only the ring moves and is drawn by itself; what carries it is in the town's own wood: a third of the draw calls
  const wood = (a, b, w) => K.beam(a, b, w, w, { mat: 'wood_dark', collide: false }), rope = (a, b) => K.beam(a, b, .07, .07, { mat: 'rope', collide: false });
  for (const h of HOOPS) {
    const [x, y, z] = h.pos, top = y + 1.5, m = h.mast; K.entity({ type: 'townhoop', pos: h.pos }); wood([x, y + .85, z], [x, top + .1, z], .08);
    if (m) { wood([m[0], top, m[2]], [x, top, z], .2); wood(m, [m[0], top + .9, m[2]], .3); const k = .45, t = .1; wood([m[0], top - 1.7, m[2]], [m[0] + (x - m[0]) * k, top - t, m[2] + (z - m[2]) * k], .16); }
    if (h.cock) K.at({ pos: [m[0], top + .9, m[2]], yaw: Math.atan2(-m[0], -57 - m[2]) - Math.PI / 2 }, () => { // cut out of one sheet of brass, his beak towards the tower
      const s = new THREE.Shape([[-.1, 0], [.1, 0], [.12, .35], [.5, .45], [.72, .8], [.8, 1.25], [1.12, 1.3], [.86, 1.5], [.8, 1.78], [.62, 1.66], [.5, 1.74], [.42, 1.4], [.2, 1.05], [-.3, .95], [-.62, 1.2], [-.8, 1.7], [-1.2, 1.75], [-1.34, 1.25], [-1.1, .8], [-.6, .45], [-.12, .35]].map(p => new THREE.Vector2(...p)));
      K.add(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }).translate(0, 0, -.05), 'brass', { collide: false }); });
    if (h.up) rope([x, top, z], [x, h.up, z]);
    if (h.boom) { const e = [x + (x - h.boom[0]) * .06, top + .1, z + (z - h.boom[2]) * .06]; wood(h.boom, e, .26); rope(e, h.stay); }
  }
  return { way: HOOPS };
}
