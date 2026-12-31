// THREE LOOSE THINGS IN THE TOWN (Esme). Needed for nothing, not on Pim's way, each does something of its own; red on it = it hangs on nothing, the pull button fetches it (moves/pull.js, 'things with weight').
//   THE BOAT beside the long pier: jump off the pier and pull, and it slides in under him and carries him over the harbour.
//   THE BARREL at the top of the market street: pull it, throw it down the street, and it rolls into the harbour.
//   BRU'S CART before the bakery: jump and pull on the bridge, and he rides down into the market. On foot he tows it.
// In the boat and on the cart a DROP gives a push to where he looks. Whatever has been left lying goes home by itself.
import * as THREE from 'three'; import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CLOTH, COL } from '../art/town.js';
const PI = Math.PI, paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); const n = g.attributes.position.count, a = new Float32Array(n * 3), k = new THREE.Color(c); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
let mat = null; const mesh = (list, m) => { const o = new THREE.Mesh(mergeGeometries(list), m || (mat ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }))); o.castShadow = o.receiveShadow = true; return o; };
const B = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z), C = (r, r2, h, n = 12) => new THREE.CylinderGeometry(r, r2, h, n), crust = new THREE.Color(CLOTH.coral).lerp(new THREE.Color(CLOTH.bone), .35);
export const LOOSE = [
  { id: 'boat', kind: 'crate', floats: true, sea: 0, size: [2.1, .36, 4], foot: .3, pos: [12.6, .34, 73], yaw: .25, far: 17, stay: 8, look(red) {   /* he stands on the boards, just under the rim */
    const g = new THREE.Group(), hull = new THREE.SphereGeometry(1, 20, 6, 0, PI * 2, PI / 2, PI / 2), p = hull.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); p.setXYZ(i, x * 1.25 * (1 - .25 * z * z), y * .55 + Math.abs(z) ** 3 * .3 * (1 + y) + .42, z * 2.45); } hull.computeVertexNormals();
    g.add(mesh([paint(hull, CLOTH.jade), paint(B(1.9, .08, 3.6, 0, .13, 0), COL.beam), paint(B(1.9, .1, .34, 0, .36, -1.1), COL.beam), paint(B(.1, .5, .12, 0, .75, 2.4), CLOTH.bone)])); const f = []; for (const s of [-1, 1]) for (const z of [-1, .1, 1.1]) f.push(new THREE.CapsuleGeometry(.17, .36, 3, 8).translate(s * 1.28 * (1 - .12 * z * z), .22, z).toNonIndexed()); g.add(mesh(f, red)); return g; } },
  { id: 'barrel', kind: 'pot', rolls: true, sea: 0, r: .72, pos: [2.6, 6.8, 12.6], yaw: PI, far: 15, stay: 5, look(red) {
    const pts = [[0, -.8], [.5, -.8], [.64, -.45], [.7, 0], [.64, .45], [.5, .8], [0, .8]].map(q => new THREE.Vector2(...q)), g = new THREE.Group(); g.add(mesh([paint(new THREE.LatheGeometry(pts, 14).rotateZ(PI / 2), COL.beam), ...[-.78, .78].map(x => paint(C(.43, .43, .06).rotateZ(PI / 2).translate(x, 0, 0), CLOTH.bone)), paint(B(.05, .16, .5, .82, 0, 0), CLOTH.plum), paint(B(.05, .16, .5, -.82, 0, 0), CLOTH.plum)]));
    g.add(mesh([-.4, .4].map(x => new THREE.TorusGeometry(.67, .09, 6, 18).rotateY(PI / 2).translate(x, 0, 0).toNonIndexed()), red)); return g; } },
  { id: 'cart', kind: 'crate', rolls: true, sea: 0, size: [2, .3, 2.7], foot: .72, pos: [26, 9.72, -2.9], yaw: -PI / 2, far: 15, stay: 8, look(red) {
    const g = new THREE.Group(), l = [paint(B(2, .16, 2.7, 0, .06, 0), COL.beam), paint(B(.1, .42, 2.7, -1, .28, 0), CLOTH.bone), paint(B(.1, .42, 2.7, 1, .28, 0), CLOTH.bone), paint(B(2, .42, .1, 0, .28, -1.35), CLOTH.bone)]; for (const s of [-1, 1]) l.push(paint(C(.05, .05, 1.3, 6).rotateX(PI / 2 - .25).translate(s * .7, .2, 1.9), COL.beam)); l.push(paint(C(.05, .05, 1.5, 6).rotateZ(PI / 2).translate(0, .36, 2.5), COL.beam));
    for (const [x, y, z, t] of [[-.55, .3, -1, .3], [.1, .32, -1.05, -.2], [.62, .3, -.98, .5]]) l.push(paint(new THREE.SphereGeometry(.3, 10, 7).scale(1, .62, .8).rotateY(t).translate(x, y, z), crust));   /* three loaves at the back, they always come along */
    g.add(mesh(l)); const w = []; for (const s of [-1, 1]) { w.push(new THREE.TorusGeometry(.5, .1, 7, 18).rotateY(PI / 2).translate(s * 1.18, 0, 0).toNonIndexed()); for (let i = 0; i < 3; i++) w.push(B(.07, .96, .1, s * 1.18, 0, 0).rotateX(i * PI / 3).toNonIndexed()); } const wh = mesh(w, red), hold = new THREE.Group(); hold.position.y = -.12; hold.add(wh); g.add(hold); g.userData.wheels = wh; return g; } },
];
export default function (K, G) {
  G.spawners.townloose = d => {
    const h = d.floats ? null : G.physics.groundAt(d.pos[0], d.pos[1] + .6, d.pos[2], 4), e = G.moves.all.pull.loose({ ...d, peg: false, pos: h ? [d.pos[0], h.point.y + (d.foot ?? d.r), d.pos[2]] : d.pos }), L = e.loose; e.loose = L;
    if (L.solid) { const kick = () => { const P = G.player; if (P.groundMover === L.mover) L.push(P.facing.x * 8, P.facing.z * 8); }, off = ['player:slam', 'player:slide'].map(n => G.events.on(n, kick)), x = e.dispose; e.dispose = () => { off.forEach(f => f?.()); x?.(); }; } return e;
  };
  // the one word, once the first three are learnt: as long as he stands beside something marked and has never pulled anything
  const L = () => (G.save.data.settings.learned ||= {}); let t = 0, wait = 0; const off = G.events.on('pull:come', () => { const l = L(); if (l.pull) return; l.pull = 1; G.save.write?.(); G.ui.prompt?.(null); });
  K.updaters.push((now, dt) => { const l = L(); if (l.pull || !l.move || !l.jump || !l.throw || G.game.state !== 'playing') return; wait -= dt || 1 / 60; t = G.move?.near && G.player.grounded ? t + (dt || 1 / 60) : 0; if (t > .5 && wait <= 0) { wait = 14; G.ui.prompt?.('pull', 'Pull it to you', 6); } });
  for (const d of LOOSE) K.entity({ ...d, type: 'townloose' });
  return { dispose() { off?.(); } };
}
