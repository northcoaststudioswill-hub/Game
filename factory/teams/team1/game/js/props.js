// STUB. Owner: hollis. Meshes for things marchetti places. Origin at ground level, facing +z.
import * as THREE from 'three';
const box = (w, h, d, c) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: c })); m.position.y = h / 2; g.add(m); return g; };
const SIZE = { hearth: [1, 1.2, 1], wall: [4, 3, .3], door: [4, 3, .3], floor: [4, .15, 4], roof: [4, .2, 4], bench: [1.8, 1, .8], spikes: [2, .8, 1], lantern: [.4, 2, .4] };
export function makePiece(kind) { // damage 0..1 shows wear; ghost: null = solid, true = can place, false = cannot
  return { root: box(...(SIZE[kind] || SIZE.wall), kind === 'hearth' ? 0xff9a3c : 0x6b5a4c), setDamage(d) {}, setLit(on) {}, setGhost(ok) {}, setOpen(o) {} };
}
export function makeNode(kind) { const root = box(1.4, 1, 1.2, kind === 'cell' ? 0x3f8f9a : 0x7a4a30); return { root, setLeft(f) { root.scale.setScalar(.3 + f * .7); } }; } // 'scrap' | 'cell'
export function makeLamp() { return { root: box(.4, 2.4, .4, 0x2a3438), setLit(on) {} }; }
