// What marks one of the rank and file out from the rest (OURS): the shield and the shut helm of a picket, a file leader's pennon, the broad
// steel hat of one who has done this before, the blanket roll of one who has not been told he can put it down. Hung on the bones of a body
// already made, in its own paint and with its own wear, and shown by what kind of man he is that day (main.js: dress).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeMaterial } from '../render/materials.js';

const V = (a) => new THREE.Vector3(...a);
// the painted materials read how shut-in a point is: these are out in the open
const open = (g) => { g = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(1), 1)); return g; };
const lathe = (pts, n = 28) => open(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n));
const put = (g, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) => { g.applyMatrix4(new THREE.Matrix4().compose(V(p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), V(s))); return g; };
const ring = (r, t, n = 32) => open(new THREE.TorusGeometry(r, t, 6, n));
const tube = (r0, r1, l, n = 10) => open(new THREE.CylinderGeometry(r0, r1, l, n));

let made = null;
function shapes() {
  if (made) return made;
  // the shield: a round of boards, a little domed, looked at along +z. Painted field, steel rim and boss, a strap of steel either way
  const R = 0.3, dome = (r) => 0.05 * (1 - (r / R) ** 2);
  const face = [], back = []; for (let i = 0; i <= 8; i++) { const r = R * i / 8; face.push([Math.max(r, 1e-4), dome(r) + 0.012]); back.unshift([Math.max(r, 1e-4), dome(r) - 0.006]); }
  const flat = (g) => put(g, [0, 0, 0], [Math.PI / 2, 0, 0]);
  const field = flat(lathe([...back, ...face].reverse(), 36));
  const bars = [0, 1].map(k => { const P = []; for (let i = 0; i <= 10; i++) { const x = (i / 10 - 0.5) * 2 * R * 0.94; P.push(new THREE.Vector3(k ? 0 : x, k ? x : 0, dome(Math.abs(x)) + 0.014)); } return open(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 12, 0.009, 5)); });
  const rivets = [...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2, r = R * 0.9; return put(open(new THREE.SphereGeometry(0.009, 6, 4)), [Math.sin(a) * r, Math.cos(a) * r, dome(r) + 0.014]); });
  const iron = mergeGeometries([put(ring(R, 0.014, 40), [0, 0, 0.004]), flat(lathe([[0.085, 0.052], [0.08, 0.066], [0.062, 0.088], [0.03, 0.104], [1e-4, 0.108]], 20)), ...bars, ...rivets]);
  // heads are measured from the bone at the top of the neck. A broad hat: a skull-cap of steel and a brim turned down all round
  const hat = lathe([[1e-4, 0.262], [0.03, 0.258], [0.07, 0.24], [0.1, 0.208], [0.114, 0.168], [0.117, 0.15], [0.15, 0.137], [0.196, 0.116], [0.199, 0.111], [0.15, 0.129], [0.112, 0.142]].reverse(), 32);
  const band = put(ring(0.117, 0.005, 32), [0, 0.152, 0], [Math.PI / 2, 0, 0]);
  // the shut helm: a barrel with a brow, a slit to see by, and holes to breathe by
  const barrel = lathe([[0.1, -0.052], [0.112, -0.03], [0.12, 0.03], [0.123, 0.09], [0.121, 0.15], [0.112, 0.205], [0.085, 0.245], [0.045, 0.266], [1e-4, 0.272]], 28);
  const comb = put(open(new THREE.TorusGeometry(0.118, 0.008, 6, 24, Math.PI)), [0, 0.15, 0], [0, Math.PI / 2, 0], [1.02, 1.04, 1]);
  const brow = put(ring(0.124, 0.008, 28), [0, 0.128, 0.002], [Math.PI / 2 - 0.05, 0, 0]);
  const slit = [-1, 1].map(s => put(open(new THREE.BoxGeometry(0.062, 0.011, 0.02)), [s * 0.042, 0.106, 0.112], [0, s * 0.36, 0]));
  const holes = [-1, 1].flatMap(s => [0, 1, 2].map(i => put(open(new THREE.SphereGeometry(0.0052, 6, 4)), [s * (0.034 + (i % 2) * 0.016), 0.05 - i * 0.021, 0.111 - (i % 2) * 0.008])));
  // the pennon, on a staff between the shoulders: two tails, cut by the wind. Both sides of it, so nothing new is asked of the shader
  const sheet = (flip) => { const nx = 12, ny = 4, P = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny - 0.5, tail = 1 - Math.max(0, u - 0.62) / 0.38 * (1 - Math.abs(v) * 2) * 0.6; const x = u * 0.52 * (u > 0.62 ? 0.62 / u + (1 - 0.62 / u) * tail : 1); P.push(Math.sin(u * 7) * 0.026 * u, v * 0.24 * (1 - u * 0.25) - u * u * 0.05, -x); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return open(g); };
  const cloth = mergeGeometries([sheet(false), sheet(true)]);
  const staff = put(tube(0.0085, 0.0105, 1.02, 8), [0, 0.51, 0]), tip = mergeGeometries([put(open(new THREE.ConeGeometry(0.02, 0.085, 8)), [0, 1.06, 0]), put(open(new THREE.SphereGeometry(0.016, 8, 6)), [0, 1.01, 0]), put(tube(0.016, 0.016, 0.03, 10), [0, 0.06, 0]), put(tube(0.016, 0.016, 0.03, 10), [0, 0.2, 0])]);
  // the blanket roll: across the back, tied twice, and the end of it showing how it was rolled
  const roll = mergeGeometries([put(tube(0.078, 0.078, 0.42, 16), [0, 0, 0], [0, 0, Math.PI / 2 - 0.12]), ...[-1, 1].map(s => put(ring(0.05, 0.007, 16), [s * 0.212, -s * 0.026, 0], [0, Math.PI / 2, 0]))]);
  const ties = mergeGeometries([-1, 1].map(s => put(ring(0.08, 0.0075, 18), [s * 0.12, -s * 0.0145, 0], [0, Math.PI / 2, 0])));
  // a lance, along +z as a blade is, measured from the hand: ash, bound where it is held and under the head, and a leaf of steel. 1.3 long in front
  const pole = put(tube(0.0115, 0.0145, 1.72, 10), [0, 0, 0.24], [Math.PI / 2, 0, 0]);
  const leaf = put(open(new THREE.CylinderGeometry(1e-4, 0.034, 0.19, 4, 1)), [0, 0, 1.225], [Math.PI / 2, 0, 0], [1, 1, 0.36]), root = put(open(new THREE.CylinderGeometry(0.034, 0.012, 0.05, 4, 1)), [0, 0, 1.105], [Math.PI / 2, 0, 0], [1, 1, 0.36]);
  const head = mergeGeometries([leaf, root, put(tube(0.0165, 0.018, 0.1, 10), [0, 0, 1.05], [Math.PI / 2, 0, 0]), put(open(new THREE.ConeGeometry(0.0155, 0.06, 8)), [0, 0, -0.65], [-Math.PI / 2, 0, 0])]);
  const bound = mergeGeometries([put(tube(0.0165, 0.0165, 0.2, 10), [0, 0, 0], [Math.PI / 2, 0, 0]), put(tube(0.0165, 0.0165, 0.16, 10), [0, 0, 0.42], [Math.PI / 2, 0, 0]), put(tube(0.0155, 0.0155, 0.07, 10), [0, 0, 0.96], [Math.PI / 2, 0, 0])]);
  // the half cape of a trained blade, off the left shoulder and down the back of him: gathered at the top, fuller and in folds below
  const fall = (flip) => { const nx = 18, ny = 8, P = [], I = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const v = j / ny, a = -0.62 + 1.72 * i / nx, fold = 1 + Math.sin(a * 11 + 0.6) * 0.11 * v, y = -0.6 * v - 0.05 * v * Math.sin((i / nx) * Math.PI) - 0.055 * (1 - v) * Math.max(0, a - 0.35);
      const out = -0.05 * Math.sin(Math.PI * Math.min(1, v * 1.25)) + 0.12 * v * v; P.push(Math.sin(a) * (0.185 + 0.05 * v + out * 0.5) * fold, y - 0.02 * Math.sin(a * 11 + 0.6) * v * v, -Math.cos(a) * (0.15 + out) * fold); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; I.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return open(g); };
  const cape = mergeGeometries([fall(false), fall(true)]), clasp = mergeGeometries([-0.62, 0.95].map(a => put(open(new THREE.SphereGeometry(0.02, 10, 6)), [Math.sin(a) * 0.187, -0.012 - 0.055 * Math.max(0, a - 0.35), -Math.cos(a) * 0.16], [0, 0, 0], [1, 1, 0.6])));
  // House Violet has no patron and has been sent nothing: what it carries it made. A shield of five boards off a crate, two battens and
  // the nails; one of the boards somebody has taken the trouble to paint
  const board = (i) => { const x = i * 0.108, h = Math.sqrt(0.29 ** 2 - Math.max(0, Math.abs(x) - 0.03) ** 2) - 0.014 * ((i * 7 + 20) % 3); return put(open(new THREE.BoxGeometry(0.102, h * 2, 0.018)), [x, 0.008 * ((i * 5 + 15) % 3 - 1), 0.012], [0, 0, 0.012 * ((i * 3 + 9) % 3 - 1)]); };
  const boardsA = mergeGeometries([board(-2), board(1)]), boardsB = mergeGeometries([board(-1), board(2)]), boardP = board(0);
  const battens = mergeGeometries([0.125, -0.12].map((y, i) => put(open(new THREE.BoxGeometry(0.5, 0.042, 0.014)), [0, y, 0.028], [0, 0, i ? 0.03 : -0.02])));
  const nails = mergeGeometries([-2, -1, 0, 1, 2].flatMap(i => [0.125, -0.12].map(y => put(open(new THREE.SphereGeometry(0.0075, 6, 4)), [i * 0.1, y, 0.036]))));
  // one of Teal's, after the raids, with Violet daubed over it: a hand's work, and it ran
  const daub = (() => { const n = 40, P = [0, 0, dome(0) + 0.019], I = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, run = Math.max(0, -Math.cos(a)) ** 6 * 0.03 * (1 + Math.sin(i * 2.3)), r = Math.min(0.272, 0.222 + 0.012 * Math.sin(a * 3 + 1) + 0.009 * Math.sin(a * 7) + run); for (const u of [0.5, 1]) P.push(Math.sin(a) * r * u, Math.cos(a) * r * u, dome(r * u) + 0.0185); }
    for (let i = 0; i < n; i++) { const a = 1 + i * 2, b = 1 + ((i + 1) % n) * 2; I.push(0, b, a, a, b, b + 1, a, b + 1, a + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return open(g); })();
  // a tent pole with a camp knife let into the end of it and tied there
  const knife = mergeGeometries([put(open(new THREE.CylinderGeometry(1e-4, 0.021, 0.12, 4, 1)), [0.004, 0, 1.3], [Math.PI / 2, 0, 0], [1, 1, 0.3]), put(open(new THREE.CylinderGeometry(0.021, 0.021, 0.16, 4, 1)), [0.004, 0, 1.16], [Math.PI / 2, 0, 0], [1, 1, 0.3])]);
  const cord = mergeGeometries([...[0.98, 1.0, 1.02, 1.055, 1.075, 1.095].map((z, i) => put(ring(0.0155, 0.0052, 12), [0, 0, z], [0.12 * (i % 2 ? 1 : -1), 0, 0])), ...[-0.05, -0.03, -0.01, 0.01, 0.03, 0.05].map(z => put(ring(0.0145, 0.004, 12), [0, 0, z]))]);
  // linen, wound round a forearm and tucked in
  const wound = mergeGeometries([0, 1, 2, 3, 4].map(i => put(tube(0.054 - i * 0.0022, 0.0555 - i * 0.0022, 0.034, 14), [0, i * 0.027, 0], [0.09 * (i % 2 ? 1 : -1), 0, 0.07])));
  return made = { boardsA, boardsB, boardP, battens, nails, daub, knife, cord, wound, cape, clasp, pole, head, bound, field, iron, hat, band, barrel, trim: mergeGeometries([comb, brow]), dark: mergeGeometries([...slit, ...holes]), cloth, staff, tip, roll, ties };
}

// everything one body might be sent out in, hung on him and put out of sight. Returns { show(list), parts }
// the same locks with the ones over the brim left out (kept: a file in hats is a few heads over and over)
const CUT = new WeakMap();
function brimmed(g, hair, hat) {
  if (CUT.has(g)) return CUT.get(g);
  const root = (o) => { while (o.parent) o = o.parent; return o; }; root(hair).updateMatrixWorld(true);
  const m = hat.matrixWorld.clone().invert().multiply(hair.matrixWorld), P = g.attributes.position, v = new THREE.Vector3(), over = new Uint8Array(P.count), I = [];
  for (let i = 0; i < P.count; i++) over[i] = v.fromBufferAttribute(P, i).applyMatrix4(m).y > 0.134 ? 1 : 0;
  const n = g.index ? g.index.count : P.count, at = (i) => g.index ? g.index.getX(i) : i;
  for (let i = 0; i < n; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); if (!(over[a] || over[b] || over[c])) I.push(a, b, c); }
  const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(I); q.boundingSphere = g.boundingSphere; q.boundingBox = g.boundingBox; CUT.set(g, q); return q;
}
export function kitFor(c, team = 'teal') {
  const S = shapes(), J = c.J, w = c.wear, parts = {}, M = {}, k = (c.def.height ?? 1.78) / 1.78;
  const mat = (key, kind, o) => M[key] || (M[key] = makeMaterial(kind, o, w));
  const steel = () => mat('steel', 'steel', { color: '#a9adb0', rough: 0.4 }), gilt = () => mat('gilt', 'gilt', {}), dark = () => mat('dark', 'dark', {}), hide = () => mat('hide', 'leather', { color: '#4a3324' }), wool = () => mat('wool', 'cloth', { color: '#8d7350' });
  // his House's colour, in a paint of his own (named as his shoulders' is, so that what turns one House into the other turns this too)
  const V8 = team === 'violet', own = mat('own', 'cloth', { color: V8 ? '#5a3a9e' : '#' + (c.mat.accent?.color.getHexString() ?? '2f8f86') }); if (!V8) { c.mat['accent+kit'] = own; c.own?.add(own); }
  const add = (name, bone, at, list) => { const g = new THREE.Group(); g.name = 'kit-' + name; g.position.copy(at); g.scale.setScalar(k); for (const [geo, m] of list) { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); } g.visible = false; c.bones[bone].add(g); parts[name] = g; return g; };
  { // the shield lies along the outside of the left forearm: as the arm comes up across him, it faces what is in front
    const a = V(J.handL).sub(V(J.foreL)), l = a.length(); a.normalize(); const n = new THREE.Vector3(1, 0, 0.15).addScaledVector(a, -new THREE.Vector3(1, 0, 0.15).dot(a)).normalize();
    const arm = (name, list) => add(name, 'foreL', a.clone().multiplyScalar(l * 0.62).addScaledVector(n, 0.062 * k), list).quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, new THREE.Vector3().crossVectors(n, a), n));
    if (V8) {
      arm('lid', [[S.boardsA, mat('woodA', 'leather', { color: '#8a6a45' })], [S.boardsB, mat('woodB', 'leather', { color: '#75583a' })], [S.boardP, own], [S.battens, hide()], [S.nails, dark()]]);
      arm('taken', [[S.field, mat('theirs', 'cloth', { color: '#2f8f86' })], [S.iron, steel()], [S.daub, own]]);
      add('bind', 'foreL', a.clone().multiplyScalar(l * 0.34), [[S.wound, mat('linen', 'cloth', { color: '#cfc3a8' })]]).quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), a);
    } else arm('shield', [[S.field, own], [S.iron, steel()]]); }
  const crown = new THREE.Vector3(0, 0, -0.005 * k); if (!V8) {
  add('hat', 'head', crown, [[S.hat, steel()], [S.band, hide()]]).scale.z *= 1.12;   /* (a head is longer than it is wide) */
  add('helm', 'head', crown, [[S.barrel, steel()], [S.trim, gilt()], [S.dark, dark()]]).scale.multiply(new THREE.Vector3(0.95, 0.95, 1.045)); }
  const B = V(J.chest), back = (y, z) => new THREE.Vector3(0, J.head[1] - B.y + y * k, z * k - B.z);
  if (!V8) { const g = add('pennon', 'chest', back(-0.42, -0.165), [[S.staff, hide()], [S.tip, gilt()]]), f = new THREE.Group(), m = new THREE.Mesh(S.cloth, own); m.castShadow = true; f.position.y = 0.86; f.add(m); g.add(f); g.rotation.x = -0.09; g.position.x = -0.05 * k;
    m.onBeforeRender = () => { const t = performance.now() / 1000; f.rotation.y = 0.5 + Math.sin(t * 1.9) * 0.22 + Math.sin(t * 4.3) * 0.06; }; }
  { const g = add(V8 ? 'wrap' : 'cape', 'chest', new THREE.Vector3(0, J.head[1] - B.y - 0.17 * k, 0.012 * k - B.z), [[S.clasp, V8 ? steel() : gilt()]]), f = new THREE.Group(), m = new THREE.Mesh(S.cape, V8 ? wool() : own); if (V8) f.scale.set(1.04, 0.84, 1.04); m.castShadow = m.receiveShadow = true; f.add(m); g.add(f);
    let x = null, z = 0, t0 = 0, lift = 0; const q = new THREE.Vector3();   /* it streams a little when he moves, and settles after he has stopped */
    m.onBeforeRender = () => { const t = performance.now() / 1000, dt = t - t0; if (dt < 0.012) return; q.setFromMatrixPosition(g.matrixWorld); const v = x === null || dt > 0.3 ? 0 : Math.min(5, Math.hypot(q.x - x, q.z - z) / dt); x = q.x; z = q.z; t0 = t;
      lift += (v * 0.055 - lift) * Math.min(1, dt * 5); f.rotation.x = lift + 0.03 - Math.max(-0.2, Math.min(0.32, Math.asin(Math.max(-1, Math.min(1, -g.matrixWorld.elements[9] / k))) * 0.6)) + Math.sin(t * 1.7) * 0.02 * (1 + lift * 5); f.rotation.z = Math.sin(t * 1.2) * 0.02; }; }
  if (!V8) add('roll', 'chest', back(-0.3, -0.172), [[S.roll, wool()], [S.ties, hide()]]);
  // a lance in place of the sword: hung on the sword itself, so it goes wherever a hand, a drop or a camp puts that away
  const bl = c.sockets.blade, sword = bl ? bl.group.children.filter(o => o.isMesh) : [];
  const shaft = (name, list) => { const g = parts[name] = new THREE.Group(); g.name = 'kit-' + name; g.scale.setScalar(k); for (const [geo, m] of list) { const o = new THREE.Mesh(geo, m); o.castShadow = o.receiveShadow = true; g.add(o); } g.visible = false; bl.group.add(g); };
  if (bl) { shaft('lance', [[S.pole, mat('ash', 'leather', { color: '#6b4c30' })], [S.head, steel()], [S.bound, hide()]]); if (V8) shaft('tentpole', [[S.pole, mat('pine', 'leather', { color: '#a5865a' })], [S.knife, steel()], [S.cord, wool()]]); }
  // under a shut helm there is no hair to see. Under a hat there is what comes out below the brim, and none of what would be inside it
  const hair = []; c.root.traverse(o => { if (o.isMesh && o.name !== 'beard' && ['hair', 'hairS', 'hairM'].some(n => c.mat[n] && o.material === c.mat[n])) hair.push([o, o.geometry, () => brimmed(o.geometry0 || (o.geometry0 = o.geometry), o, parts.hat)]); });
  let on = []; const shown = (list = []) => { on = list; for (const n in parts) parts[n].visible = list.includes(n); const pike = list.includes('lance') ? 'lance' : list.includes('tentpole') ? 'tentpole' : null; for (const o of sword) o.visible = !pike; if (pike) parts[pike].scale.z = k / 1.42; const shut = list.includes('helm'), hat = list.includes('hat'); for (const [o, whole, less] of hair) { o.visible = !shut; o.geometry = hat ? less() : whole; } };
  // what is on his arm, if it is still there; and `bare`: as he was made, for as long as fn takes (a copy cut from him brings nothing with it)
  return { parts, show: shown, shield: () => ['shield', 'lid', 'taken'].map(n => parts[n]).find(p => p?.visible) || null, bare(fn) { const was = on.filter(n => parts[n]?.visible); shown(); try { return fn(); } finally { shown(was); } } };
}
