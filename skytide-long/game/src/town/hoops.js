// THE HOOPS OF THE FIRST TOWN (Dov). The gongs carry UP and hang on ropes; the hoops carry FAR and hang on wood. TWO LEGS, and between them he has to stand on his own feet (Pip, after Tess: a town is not a corridor):
//   leg 1  quay, canal, under the crane's arm, round the crane, along the cliff over the boat shed, in over the stern of the Hermit's ship, and down ON ITS DECK, at the table laid for two
//   leg 2  begins off the other side of the bow, away from the line of the first and out of its reach: over the bridge and the post, through the narrow gate, to the church
// A miss costs nothing: there is always a roof, a terrace, the yard or the water below. Distances 11 to 13.5 m; on leg 1 up to 3 m higher each time, that is the most he can climb. Whoever moves one asks tools/dov-town.mjs.
// The ring is drawn by player/moves/hook.js, what carries it here; nothing of it stands in his way.
import * as THREE from 'three';
export const HOOPS = [ // pos, then what holds it: mast [x, y foot, z] beside it, whose head carries the arm; or a boom from somewhere, with a stay
  { id: 'h1', leg: 1, pos: [8.5, 9.4, 43.5], mast: [10.8, 1.8, 38.9] },
  { id: 'h2', leg: 1, pos: [20, 11, 40.4], mast: [24.6, 1.8, 42.4] },
  { id: 'h3', leg: 1, pos: [30.6, 12.8, 37], mast: [32, 1.8, 40.4] },
  { id: 'h4', leg: 1, pos: [41.4, 14.6, 34.5], up: 19 },                                              // straight under the arm of the crane
  { id: 'h5', leg: 1, pos: [52.4, 17.4, 31.5], boom: [48.6, 17, 24.6], stay: [48, 22, 24] },         // a small boom out of the crane's tower
  { id: 'h6', leg: 1, pos: [57.5, 20.4, 21.8], mast: [61.5, 1.8, 23.4] },
  { id: 'h7', leg: 1, pos: [57.5, 23.4, 11], mast: [61, 9, 9.6] },                                    // on the boat shed
  { id: 'h8', leg: 1, pos: [54, 26, -1.2], mast: [59.4, 8.8, -2.4] },
  { id: 'h9', leg: 1, pos: [43.2, 27.8, -9.8], boom: [43.1, 27.4, -15.8], stay: [43.1, 31, -15.8] },    // a spar out of the Hermit's own mast
  { id: 'h10', leg: 2, rest: true, pos: [5.6, 22.2, -8.6], mast: [6.4, 15, -13.8] },
  { id: 'h11', leg: 2, pos: [-3.5, 20, -18.2], mast: [-6, 15, -14.6] },
  { id: 'h12', leg: 2, pos: [-2.1, 21.4, -30.8], mast: [-5, 19, -33.8] },
  { id: 'h13', leg: 2, pos: [3, 21.9, -43.2], mast: [7, 13.8, -42.4], cock: true },                   // the weathercock before the church
], REST = [30.5, 22, -13.2];   // the deck, where he comes to stand
export default function (K, G) {
  // Only the ring moves and is drawn by itself; what carries it is in the town's own wood: a third of the draw calls.
  // rest: this one is dull and does not call him while he comes flying from a gong or another hoop; as soon as he has stood on anything for a third of a second it lights up. So no flight in one piece leads into the upper street
  let flown = false, stood = 0; const off = [G.events.on('ring', e => { if (e.target) flown = true; }), G.events.on('hoop:let', () => { flown = true; })];
  G.spawners.townhoop = d => {
    const e = G.spawners.hoop({ ...d, pole: [1, 0], down: 0 }); for (const m of e.object.children.slice(1)) { e.object.remove(m); m.geometry.dispose(); }
    const f = e.frame, mat = e.object.children[0].children[0].material; if (d.leg === 1) { // from the raft PIM is what one sees first, not gold in the air (Tess, Pip): the first hoop only gleams faintly beyond some 25 m, the others of leg 1 as long as he is out in the harbour
      const gold = mat.color.clone(), dull = new THREE.Color(0x6f6158); let k = 0; e.frame = (...a) => { f?.(...a); const p = G.player?.pos; if (!p) return; const to = d.first ? THREE.MathUtils.smoothstep(-p.distanceTo(e.target.pos), -29, -22) : p.z > 58.5 ? 0 : 1; k += (to - k) * .06; mat.color.lerpColors(dull, gold, k); mat.metalness = .5 * k; if (G.move?.on !== e.target) mat.emissiveIntensity *= .04 + .96 * k; }; return e; }
    if (!d.rest) return e; let was = false; e.step = dt => { const P = G.player; stood = P?.grounded ? stood + dt : 0; if (stood > .33) flown = false; if (flown) e.target.noAim = true; else if (was) e.target.noAim = false; was = flown; }; e.frame = (...a) => { f?.(...a); if (flown && G.move?.on !== e.target) mat.emissiveIntensity = 0; }; return e;
  };
  { const one = G.spawners.townhoop; G.spawners.townhoop = d => { const e = one(d), ring = e.object.children[0].children[0], f = e.frame; e.frame = (...a) => { f?.(...a); ring.visible = !G.twins?.hoop(ring); }; return e; }; }   // all rings in one draw, each with its own colour, shine and swing (Rae, art/thin.js)
  const wood = (a, b, w) => K.beam(a, b, w, w, { mat: 'wood_dark', collide: false }), rope = (a, b) => K.beam(a, b, .07, .07, { mat: 'rope', collide: false });
  for (const h of HOOPS) {
    const [x, y, z] = h.pos, top = y + 1.5, m = h.mast; K.entity({ type: 'townhoop', pos: h.pos, rest: h.rest, leg: h.leg, first: h.id === 'h1' }); wood([x, y + .85, z], [x, top + .1, z], .08);
    if (m) { wood([m[0], top, m[2]], [x, top, z], .2); wood(m, [m[0], top + .9, m[2]], .3); const k = .45, t = .1; wood([m[0], top - 1.7, m[2]], [m[0] + (x - m[0]) * k, top - t, m[2] + (z - m[2]) * k], .16); }
    if (h.cock) K.at({ pos: [m[0], top + .9, m[2]], yaw: Math.atan2(-m[0], -57 - m[2]) - Math.PI / 2 }, () => { // cut out of one sheet of brass, his beak towards the tower
      const s = new THREE.Shape([[-.1, 0], [.1, 0], [.12, .35], [.5, .45], [.72, .8], [.8, 1.25], [1.12, 1.3], [.86, 1.5], [.8, 1.78], [.62, 1.66], [.5, 1.74], [.42, 1.4], [.2, 1.05], [-.3, .95], [-.62, 1.2], [-.8, 1.7], [-1.2, 1.75], [-1.34, 1.25], [-1.1, .8], [-.6, .45], [-.12, .35]].map(p => new THREE.Vector2(...p)));
      K.add(new THREE.ExtrudeGeometry(s, { depth: .1, bevelEnabled: false }).translate(0, 0, -.05), 'brass', { collide: false }); });
    if (h.up) rope([x, top, z], [x, h.up, z]);
    if (h.boom) { const e = [x + (x - h.boom[0]) * .06, top + .1, z + (z - h.boom[2]) * .06]; wood(h.boom, e, .26); rope(e, h.stay); }
  }
  return { way: HOOPS, dispose() { for (const f of off) f?.(); } };
}
