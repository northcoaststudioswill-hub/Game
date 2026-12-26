// The town (Moss). Harbour south, hill north, four steps: 0, 6, 13, 21 m. A stage for a camera that looks north.
import * as THREE from 'three';
import { createKit } from './kit.js'; import toys from './toys.js';
export const SEA = -1.7;
export default function town(G, seed) {
  const K = createKit(G, 7), { V, box, cyl, beam, at, add, place, spot, rand } = K, NO = { collide: false }, SOFT = { collide: false, shadow: false };
  // ---------- parts
  // an awning on the front (+z) of whatever stands behind it: stripes to look at, one springy sheet to land on
  function awning(x, y, z, w, d = 2.4, c = 'coral', o = {}) { const a = .2, e = K.w(1, 0, 0).sub(K.w(0, 0, 0)), m = `awning:${c}:${Math.abs(e.x) > .5 ? 'x' : 'z'}`; box(x, y - .32, z + d / 2, w, .16, d, m, { rx: a, bounce: o.bounce || 1 }); box(x, y - .3 - Math.sin(a) * d / 2 - .36, z + d, w, .4, .05, m, NO); for (const k of [-1, 1]) beam([x + k * w * .46, y - .9, z], [x + k * w * .46, y - .5, z + d * .92], .05, .05, 'metal', SOFT); }
  // a washing line: a thin springy strip with sheets hanging under it
  function line(a, b) { const A = V(...a), B = V(...b), L = A.distanceTo(B), n = Math.max(3, Math.floor(L / 1.5)), yaw = Math.atan2(B.x - A.x, B.z - A.z), p = i => { const t = i / n, q = A.clone().lerp(B, t); q.y -= Math.sin(t * Math.PI) * L * .05; return q; }; for (let i = 0; i < n; i++) { const P = p(i), Q = p(i + 1), m = P.clone().add(Q).multiplyScalar(.5); beam([P.x, P.y, P.z], [Q.x, Q.y, Q.z], .05, .05, 'metal', SOFT); beam([P.x, P.y - .06, P.z], [Q.x, Q.y - .06, Q.z], .8, .12, 'cloth', { hidden: true, bounce: .85 }); const h = .8 + rand() * .7, c = ['white', 'yellow', 'sky', 'white', 'rose', 'mint'][rand() * 6 | 0]; if (rand() < .85) add(new THREE.BoxGeometry(.05, h, .95).translate(0, -h / 2, 0).rotateY(yaw).translate(m.x, m.y, m.z), c, { collide: false }); } }
  function steps(x, z, w, rise, run, { m = 'stone' } = {}) { // climbs towards -z from its front edge at z. Steps to see, a ramp to walk on
    const n = Math.round(rise / .3), a = Math.atan2(rise, run), L = Math.hypot(rise, run); for (let i = 0; i < n; i++) box(x, i ? i * rise / n - .02 : 0, z - (i + .5) * run / n - .001, w, rise / n + .02, run / n + .01, m, NO); for (let i = 1; i < n; i += 3) box(x, -.2, z - i * run / n - run * 1.5 / n, w, i * rise / n + .1, run * 3 / n, m, { shadow: false }); box(x, rise / 2 - .5 - .02, z - run / 2 + .0, w, 1, L, m, { rx: a, hidden: true }); }
  const FL = 3.1;                                                                                                                                                            // one storey
  // a house, front towards +z, standing on y 0 of its frame. x,z = middle of its front
  function house(x, z, w, d, h, c, { roof = 'flat', shop = 0, balcony = [], sh = 'shutter', back = false, deep = 1.5 } = {}) { return at(x, 0, z, 0, wp => {
    box(0, -deep, -d / 2, w, h + deep, d, c); const n = Math.max(1, Math.round(w / 2.7)), s = w / n, rows = Math.max(1, Math.floor((h - .5) / FL));
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const X = -w / 2 + s * (i + .5), Y = r * FL, bal = balcony.includes(r * 10 + i); if (r === 0 && (shop || i === (n >> 1))) { box(X, 0, .02, shop ? s * .72 : 1.15, 2.35, .12, shop ? 'glass' : 'door', NO); box(X, 2.35, .05, (shop ? s * .72 : 1.15) + .3, .16, .2, 'stone', NO); continue; }
      const H = bal ? 2.05 : 1.35, y = bal ? Y + .12 : Y + .95; box(X, y, .01, .95, H, .1, 'glass', SOFT); for (const k of [-1, 1]) box(X + k * .78, y - .04, .05, .56, H + .08, .08, sh, SOFT); box(X, y + H, .04, 1.15, .1, .14, 'stone', SOFT);
      if (bal) { box(X, Y - .06, .75, 2.5, .18, 1.5, 'stone'); for (const k of [-1, 0, 1]) box(X + k * 1.18, Y + .12, 1.43, .05, .85, .05, 'metal', SOFT); box(X, Y + .95, 1.43, 2.45, .06, .07, 'metal', SOFT); for (let q = 0; q < 9; q++) box(X - 1.1 + q * .275, Y + .12, 1.43, .025, .84, .025, 'metal', SOFT); box(X, Y + .1, 1.62, 2, .22, .24, 'bloom', SOFT); K.balconies.push({ pos: wp(X, Y + .12, .7), yaw: 0 }); } else if (r && rand() < .45) box(X, y - .24, .2, 1, .22, .26, 'bloom', SOFT); }
    if (shop) awning(0, 3.05, .02, w * .92, 2.6, shop);
    if (roof === 'gable') { const a = .3, L = d / 2 / Math.cos(a) + .5; for (const k of [-1, 1]) box(0, h + Math.tan(a) * d / 4 - .1, -d / 2 + k * (d / 4 + .12), w + .7, .24, L, 'tile', { rx: k * a }); for (const k of [-1, 1]) { const g = new THREE.BufferGeometry(), X = k * w / 2, p = [X, h, 0, X, h, -d, X, h + Math.tan(a) * d / 2, -d / 2]; g.setAttribute('position', new THREE.Float32BufferAttribute(k > 0 ? p : [...p.slice(3, 6), ...p.slice(0, 3), ...p.slice(6)], 3)); g.computeVertexNormals(); add(g, c); } }
    else { box(0, h - .02, -d / 2, w - .1, .06, d - .1, 'tile', { shadow: false }); box(0, h - .22, -d / 2, w + .44, .24, d + .44, 'stone'); }
    if (d > 6 && roof === 'flat' && rand() < .7) { box(w * .16, h, -d * .6, .8, 1.3, .8, c); box(w * .16, h + 1.3, -d * .6, 1, .16, 1, 'tile'); }
    return h; }); }
  const tree = (x, y, z, h = 3.2, kind = 0) => { if (kind) { cyl(x, y, z, .14, .1, .9, 'wood'); add(new THREE.ConeGeometry(.85, h, 7).translate(x, y + .8 + h / 2, z), 'green', NO); } else { cyl(x, y, z, .16, .12, h * .55, 'wood'); add(new THREE.IcosahedronGeometry(h * .36, 1).scale(1.15, .85, 1.15).translate(x, y + h * .75, z), 'green', NO); } };
  const lamp = (x, y, z) => { cyl(x, y, z, .16, .07, 3.4, 'metal', { n: 7 }); add(new THREE.SphereGeometry(.3, 8, 6).translate(x, y + 3.6, z), 'white', SOFT); };
  function stall(x, z, c, goods) { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(x + a * 1.4, 0, z + b * .9, .09, 2.2, .09, 'wood', SOFT); box(x, 0, z, 2.6, .95, 1.5, 'wood'); box(x, .95, z - .3, 2.5, 1.25, .8, 'white'); for (let i = 0; i < 4; i++) box(x - .9 + i * .6, 1.25, z + .14, .42, .42, .1, goods, SOFT); box(x, .9, z, 2.6, 1.3, 1.5, 'wood', { hidden: true }); for (const k of [-1, 1]) box(x, 2.24, z + k * .56, 3.2, .14, 1.25, `awning:${c}:x`, { rx: k * .28, bounce: 1 }); for (let i = 0; i < 6; i++) add(new THREE.IcosahedronGeometry(.17, 0).translate(x - 1 + (i % 3) * 1 + rand() * .3, 1.08, z - .3 + (i > 2 ? .6 : 0)), goods, SOFT); }
  const parasol = (x, y, z, c) => { cyl(x, y, z, .05, .05, 2.7, 'wood', { n: 6, collide: false, shadow: false }); add(new THREE.ConeGeometry(1.5, .6, 9).translate(x, y + 2.8, z), c, { bounce: 1 }); cyl(x + .3, y, z + .9, .5, .5, .75, 'white', { n: 9, shadow: false }); };
  const lemon = (x, z) => { cyl(x, 0, z, .42, .55, .7, 'coral', { n: 9 }); cyl(x, .7, z, .08, .06, .7, 'wood', { n: 5, collide: false }); add(new THREE.IcosahedronGeometry(.75, 1).translate(x, 1.9, z), 'green', NO); for (let i = 0; i < 6; i++) add(new THREE.IcosahedronGeometry(.13, 0).translate(x + Math.sin(i * 2.4) * .68, 1.6 + (i % 3) * .3, z + Math.cos(i * 2.4) * .68), 'yellow', SOFT); };
  const palm = (x, y, z, h = 7.4) => { const P = [0, .33, .66, 1].map(t => [x + t * t * .9, y + t * h, z]); for (let i = 0; i < 3; i++) beam(P[i], P[i + 1], .34 - i * .05, .34 - i * .05, 'wood', { collide: i < 1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), q = Math.sin(a), X = P[3][0], Y = P[3][1]; beam([X, Y, z], [X + c * 1.3, Y + .35, z + q * 1.3], .5, .06, 'palm', NO); beam([X + c * 1.3, Y + .35, z + q * 1.3], [X + c * 2.5, Y - .5, z + q * 2.5], .38, .05, 'palm', NO); } };
  const chair = (x, z, c) => { box(x, .38, z + .2, .8, .07, 1.3, c, { rx: .1, shadow: false }); box(x, .42, z + 1.05, .8, .07, .9, c, { rx: -.9 }); for (const k of [-1, 1]) box(x + k * .38, 0, z + .3, .06, .4, 1.1, 'wood', SOFT); };
  const fill = (x0, x1, z, d, h, c) => box((x0 + x1) / 2, 0, z - d / 2, x1 - x0, h, d, c);   // no slits between two houses that somebody could stand in
  const rail = (x0, x1, z) => { const n = Math.max(1, Math.round((x1 - x0) / 2.6)); for (let i = 0; i <= n; i++) box(x0 + (x1 - x0) * i / n, 0, z, .22, .8, .22, 'white', SOFT); box((x0 + x1) / 2, .8, z, x1 - x0 + .2, .14, .3, 'white', SOFT); };
  const crate = (x, y, z, s = .9, yaw = rand()) => box(x, y, z, s, s, s, 'wood', { yaw });

  // ---------- the ground: a headland in four steps, walls down into the sea
  const slab = (x0, x1, z0, z1, top, m = 'pave') => { box((x0 + x1) / 2, SEA - 3, (z0 + z1) / 2, x1 - x0, top - SEA + 3 - .1, z1 - z0, 'stone'); box((x0 + x1) / 2, top - .1, (z0 + z1) / 2, x1 - x0 - .3, .1, z1 - z0 - .3, m); };
  slab(-40, 40, -26, 26, 0); slab(-40, 40, -52, -24, 6); slab(-36, 36, -82, -50, 13); slab(-32, 32, -116, -80, 21, 'stone');
  // ---------- 1. THE MARKET SQUARE, x -17..17, z -12..14, open to the harbour
  place('square', 0, 0, 7); place('fountain', 0, 0, 5.4, 5); place('quay', 0, 0, 20);
  { const N = 14; for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283; box(Math.cos(a) * 2.7, 0, 1 + Math.sin(a) * 2.7, .5, .62, 1.3, 'stone', { yaw: -a }); } cyl(0, .02, 1, 2.6, 2.6, .34, 'water', { n: 18, bounce: 1.15 }); cyl(0, 0, 1, .55, .4, 1.5, 'stone'); cyl(0, 1.5, 1, .3, 1.15, .4, 'stone'); cyl(0, 1.9, 1, 1.02, 1.02, .06, 'water', { n: 12, bounce: 1.15 }); }
  // north row, its roofs lead onto the church street behind
  house(-13.6, -12, 7, 12, 6.6, 'coral', { balcony: [10, 11], roof: 'flat' });
  house(-6.7, -12, 6.6, 12, 4.3, 'yellow', { shop: 'coral' });
  steps(0, -12, 6.2, 6, 12);
  house(6.7, -12, 6.6, 12, 5.4, 'mint', { shop: 'sky' });
  house(14, -12, 7.8, 12, 9.2, 'white', { balcony: [10, 12, 21], roof: 'gable' });
  // west: the cafe, low, and a tall pink neighbour; east: the market hall and the fishermen's house, the first easy roof
  at(-17, 0, -4, Math.PI / 2, () => { house(0, 0, 11, 9, 4, 'rose', { shop: 'mint' }); }); place('cafe', -13, 0, -3, 5);
  at(-17, 0, 8.6, Math.PI / 2, () => { house(0, 0, 9, 9, 7.2, 'yellow', { balcony: [11], roof: 'gable' }); awning(0, 3.05, 0, 3.6, 2.2, 'coral'); });
  at(17, 0, -3.5, -Math.PI / 2, () => { house(0, 0, 13, 9, 5, 'white', { shop: 'coral', balcony: [] }); }); place('hall', 13, 0, -3, 5);
  at(17, 0, 9.4, -Math.PI / 2, () => { house(0, 0, 8, 8, 3.3, 'coral', {}); box(2.6, 0, 1.0, 1.3, 1.1, 1.3, 'wood'); box(2.6, 0, 2.2, 1.1, .55, 1.1, 'wood'); });
  // stairs number two, slow and sure, up the side of the yellow neighbour onto the cafe roof and on
  at(-27.2, 0, 6, 0, () => { steps(0, 0, 2.6, 4, 8); box(0, 0, -9.6, 2.6, 4, 3.4, 'stone'); });
  line([-17.4, 5.4, -10.5], [-9.6, 5.1, -11.7]); line([-3.4, 4.1, -14.5], [3.4, 4.6, -14.5]); line([10.4, 5.6, -11.6], [17.2, 5.2, -8.6]); line([-17, 5.6, 4.6], [-17, 4.6, 1.2]);
  stall(-9, 4.4, 'coral', 'coral'); stall(-9.4, 9.4, 'sky', 'yellow'); stall(8.6, 4.2, 'mint', 'coral'); stall(9.4, 9.2, 'coral', 'bloom');
  for (const [x, z] of [[-15.4, 14.6], [15.4, 15]]) lemon(x, z); for (const [x, z] of [[-4.6, 13], [4.8, 13], [-19, 17.6], [18.4, 17.6]]) lemon(x, z); for (const [x, z] of [[-5, -5.6], [5, -5.6], [-16, 17], [16, 17]]) lamp(x, 0, z);
  crate(-3.9, 0, -11); crate(4.2, 0, -10.8); crate(4.3, .9, -10.9, .7); crate(12.6, 0, -9.6, 1.1); crate(11.4, 0, -10.2, .8);
  K.paths.push([[-12, -9], [12, -9], [12, 1], [5, 11], [-5, 11], [-12, 1]].map(([x, z]) => V(x, 0, z)), [[-22, 17.4], [3, 17.4], [3, 24], [-22, 24]].map(([x, z]) => V(x, 0, z)));
  // the quay
  for (let i = 0; i < 9; i++) cyl(-32 + i * 8, 0, 25, .22, .3, .7, 'metal', { n: 8 });
  // loot spots: street, awning high, roof high
  for (const [x, y, z, way] of [[-3.9, 1.1, -11, 'stairs'], [4.8, .2, 13.9, 'stairs'], [0, 3.1, -18, 'stairs'], [-26, 4.1, -3.4, 'stairs'], [-6.7, 4.6, -16, 'throw'], [6.7, 5.7, -15, 'throw'], [-13.6, 6.9, -16, 'throw'], [-14.8, 3.4, -11.3, 'throw'], [-12.4, 3.4, -11.3, 'throw'], [11.5, 3.4, -11.3, 'throw'], [16.4, 3.4, -11.3, 'throw'], [-20, 4.3, -4, 'awning'], [21, 5.3, -4, 'throw'], [20, 3.6, 9.4, 'awning'], [-15.8, 3.4, 8.6, 'throw'], [-21.5, 8.6, 8.6, 'throw'], [14, 11.4, -18, 'throw']]) spot(x, y, z, way);
  for (const [x, y, z] of [[-4, .1, 9], [21, 5.2, -8], [-13.6, 6.8, -21], [-8, .1, 14]]) spot(x, y, z, 'throw', 'ours');
  for (const [x, z] of [[-9.4, 9.4], [8.6, 4.2], [9.4, 9.2], [-9, 4.4]]) spot(x, 2.9, z, 'awning', 'small', true); for (const [x, y, z] of [[-6.7, 3.4, -10.6], [6.7, 3.4, -10.6], [0, 2.7, 1], [-15.4, 3.4, -4], [15.4, 3.4, -4], [-12.4, 3.4, .6]]) spot(x, y, z, 'awning', 'small', true);

  // ---------- 1b. THE LANES beside the square, and the slow stairs behind the cafe
  steps(-20.6, -12, 2.8, 6, 12); house(-31, -12, 8, 12, 6, 'mint', { shop: 'coral', roof: 'flat' });
  house(22.4, -12, 7.6, 12, 6, 'yellow', { shop: 'mint' }); house(31.6, -12, 9, 12, 7.6, 'coral', { balcony: [10, 12], roof: 'gable' });
  fill(-22.2, -26.9, -13, 11, 5, 'apricot'); fill(-19.3, -17.1, -12.6, 11.4, 5.4, 'yellow'); fill(17.8, 18.7, -12.8, 11, 5, 'yellow'); fill(26.1, 27.2, -12.8, 11, 5, 'coral'); fill(-35.2, -40, -13, 11, 4.4, 'white'); fill(36, 40, -13, 11, 5, 'mint');
  for (let i = 0; i < 5; i++) { chair(-19 + i * 2.6, 20.6, ['yellow', 'sky', 'coral', 'white', 'mint'][i]); if (i % 2) parasol(-17.7 + i * 2.6, 0, 22.2, ['coral', 'yellow', 'sky'][i % 3]); }
  parasol(-12.6, 0, -7, 'coral'); parasol(-12.4, 0, .6, 'yellow'); parasol(-11, 0, -3.4, 'mint'); parasol(30, 0, -4, 'coral'); parasol(33, 0, 2, 'sky'); parasol(-33, 0, 2, 'yellow');
  palm(36.5, 0, 15.5); palm(-37, 0, 14); palm(-24, 0, 17.6, 6.4); palm(28.4, 0, 16.6, 6.6); tree(-33, 0, -6, 3.4); 
  K.paths.push([[-29, 12], [-29, 14], [-35.6, 14], [-35.6, -8], [-30, -8]].map(([x, z]) => V(x, 0, z)), [[30, 12], [36, 12], [36, -9], [30, -9]].map(([x, z]) => V(x, 0, z)));
  // ---------- 1c. THE HARBOUR: pier, boats that rock, the yacht, a crane that swings
  box(10, -.25, 35, 4, .25, 18, 'wood'); for (let i = 0; i < 5; i++) for (const k of [-1, 1]) cyl(10 + k * 1.8, SEA - 3, 28 + i * 4, .2, .2, 3.9 - SEA - .3, 'wood', { n: 7 }); place('pier', 10, 0, 38);
  const hull = (L, W, H, c) => { const sh = new THREE.Shape(); sh.moveTo(-W / 2, -L / 2); sh.lineTo(W / 2, -L / 2); sh.lineTo(W / 2, L * .15); sh.quadraticCurveTo(W / 2, L * .38, 0, L / 2); sh.quadraticCurveTo(-W / 2, L * .38, -W / 2, L * .15); sh.closePath(); return [new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 6 }).rotateX(-Math.PI / 2), c]; };
  const boat = (x, z, yaw, c, ph) => K.mover([hull(4.6, 1.9, .9, c), [new THREE.BoxGeometry(1.7, .08, .4).translate(0, .95, 0), 'wood'], [new THREE.BoxGeometry(1.5, .08, .4).translate(0, .95, 1.2), 'wood']], x, SEA - .3, z, (o, t) => { o.position.y = SEA - .3 + Math.sin(t * 1.1 + ph) * .13; o.rotation.set(Math.sin(t * .9 + ph) * .04, yaw, Math.sin(t * 1.3 + ph) * .06); });
  boat(5, 30.5, .3, 'coral', 0); boat(15.4, 32, -.4, 'sky', 2); boat(14.6, 39, .2, 'yellow', 4); boat(-24, 30, 1.2, 'mint', 1); boat(3.4, 38, 1.7, 'white', 3);
  { const x = -9, z = 41; K.mover([hull(26, 6.4, 2.9, 'white'), [new THREE.BoxGeometry(4.4, 2, 8).translate(0, 3.9, 2), 'white'], [new THREE.BoxGeometry(5, .2, 9).translate(0, 5, 2), 'awning:sky:x'], [new THREE.BoxGeometry(4.46, .7, 6).translate(0, 4, 2), 'glass', false], [new THREE.CylinderGeometry(.08, .12, 8, 6).translate(0, 9, 2), 'wood'], [new THREE.CylinderGeometry(1.3, .9, .5, 10).translate(0, 11, 2), 'yellow'], [new THREE.BoxGeometry(6.7, .3, 12).translate(0, 1.9, -5), 'navy', false], [new THREE.BoxGeometry(1.8, .16, 11).translate(4.4, 1.4, -3).rotateZ(0), 'wood', false]], x, SEA - .5, z, (o, t) => { o.position.y = SEA - .5 + Math.sin(t * .6) * .12; o.rotation.set(0, -Math.PI / 2, Math.sin(t * .5) * .012); }); place('yacht', x, 1.2, z); spot(x + 9, 1.5, z, 'throw', 'ours'); spot(x - 6, 1.5, z); spot(x + 2, 5, z); spot(x - 2, 9.4, z); place('mast', x - 2, 9, z, 2.5); }
  toys(K, G);
  // ---------- 2. THE CHURCH STREET, y 6, z -24..-38 free, a row of fronts behind
  at(0, 6, 0, 0, () => {
    place('church', -20, 0, -31); place('street', 4, 0, -31); house(-20, -38, 13, 12.4, 9, 'white', { roof: 'gable', balcony: [] }); at(-28.6, 0, -38, 0, () => { box(0, -1, -2.6, 4.6, 16, 5, 'white'); box(0, 0, -8.7, 4.6, 5, 7.4, 'white'); box(0, 4.9, -8.7, 4.9, .2, 7.7, 'tile'); box(0, 15, -2.6, 5.2, .35, 5.6, 'stone'); add(new THREE.ConeGeometry(3.3, 4, 4).rotateY(Math.PI / 4).translate(0, 17.3, -2.6), 'roof'); cyl(0, 0, 0, 0, 0, .01, 'white', NO); add(new THREE.CylinderGeometry(1.3, 1.3, .2, 20).rotateX(Math.PI / 2).translate(0, 12.4, 0), 'glass', NO); });
    box(-20, 0, -37.4, 5.4, .3, 2, 'stone'); box(-20, 0, -37.8, 4, .6, 1.4, 'stone');
    house(-9, -38, 7, 12, 5, 'coral', { shop: 'yellow' }); house(-1.8, -38, 7, 12, 6.8, 'yellow', { balcony: [10] }); house(5.8, -38, 7.6, 12, 4.4, 'mint', { shop: 'sky' }); house(13.4, -38, 7, 12, 6.4, 'white', { balcony: [11], shop: 'coral' });
    steps(20.6, -38, 5.6, 7, 12); house(29.8, -38, 11, 12, 8.8, 'coral', { roof: 'gable', balcony: [10, 12], shop: 'mint' }); at(-34.6, 0, -38, 0, () => house(0, 0, 6, 12, 6, 'mint'));
    { const X = 11, Z = -30.5, n = 8; cyl(X, 0, Z, 3.6, 3.4, .8, 'stone', { n }); for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.283; cyl(X + Math.cos(a) * 3, .8, Z + Math.sin(a) * 3, .07, .07, 2.9, 'metal', { n: 6 }); } add(new THREE.ConeGeometry(4, 1.5, n).rotateY(Math.PI / 8).translate(X, 4.4, Z), 'awning:sky:x', { bounce: 1.1 }); place('bandstand', X, .8, Z, 5); spot(X, 1, Z, 'stairs', 'ours'); spot(X, 5.6, Z); }
    fill(-13.6, -12.4, -38.5, 11, 5, 'white'); fill(1.6, 2.1, -38.4, 11, 4, 'mint'); fill(9.5, 10, -38.4, 11, 4.2, 'white'); fill(16.8, 17.9, -38.6, 11, 6, 'coral'); fill(23.3, 24.4, -38.6, 11, 6, 'white'); fill(-31.8, -30.8, -38.4, 11, 5, 'mint'); fill(35.2, 40, -39, 11, 4.4, 'yellow'); fill(-37.5, -40, -39, 11, 4, 'coral');
    line([-5.4, 4.8, -37.5], [-5.4, 4.2, -26]); line([17.2, 5.6, -38], [24, 5.6, -38.4]); parasol(-10.4, 0, -33.4, 'yellow'); parasol(3.4, 0, -34, 'coral'); parasol(7.4, 0, -33.6, 'mint');
    for (const x of [-32, -14, 3.6, 26]) lemon(x, -26.2, 0); for (const x of [-25, -8, 18, 34]) lamp(x, 0, -26); rail(-37, -22.4, -24.4); rail(3.4, 39, -24.4); rail(-18.8, -3.4, -24.4);
    K.paths.push([[-34, -28], [34, -28], [34, -35], [-34, -35]].map(([x, z]) => V(x, 6, z)));
    for (const [x, y, z, w] of [[-20, .7, -37.6, 'stairs'], [-9, 3.2, -36.6, 'awning'], [5.8, 3.2, -36.6, 'awning'], [13.4, 3.2, -36.6, 'awning'], [-9, 5.3, -43, 'throw'], [5.8, 4.7, -42, 'throw'], [13.4, 6.7, -43, 'throw'], [-1.8, 7.1, -44, 'throw'], [-2.9, 3.4, -37.3, 'throw'], [-20, 11.4, -44, 'throw'], [30, .2, -30, 'stairs'], [-34.6, 6.3, -43, 'throw']]) spot(x, y, z, w); spot(-28, .1, -30, 'stairs', 'ours');
  });
  // ---------- 3. THE HOTEL GARDEN, y 13, z -50..-66 free, the grand hotel behind
  at(0, 13, 0, 0, () => {
    place('hotel', 0, 0, -58); house(-9, -66, 15, 14, 8, 'yellow', { balcony: [10, 11, 13, 14], sh: 'shutter' }); house(9.4, -66, 15, 14, 8, 'yellow', { balcony: [10, 11, 13, 14] }); house(.2, -65.4, 7, 14.6, 12.6, 'white', { balcony: [11, 21, 31], shop: 'coral' }); for (const x of [-9, 9.4]) { box(x, -.02, -65.2, 13, .2, 1.4, 'stone'); awning(x, 3.05, -66, 12, 2.4, 'coral'); } fill(-27.1, -26.5, -66.4, 13.4, 5, 'mint'); fill(26.4, 26.9, -66.4, 13.4, 6, 'coral'); fill(16.8, 23.6, -72, 8, 8, 'white'); fill(-21.5, -16.4, -72, 8, 8, 'white'); box(20.2, 7.9, -73, 6.6, .12, 13.8, 'tile', { shadow: false }); palm(-19, 0, -53.4); palm(20.4, 0, -60, 6.6);
    steps(-24, -66, 5.2, 8, 14); steps(25, -66, 3, 8, 14); at(30.8, 0, -66, 0, () => house(0, 0, 8, 14, 6, 'coral', {})); at(-31, 0, -66, 0, () => house(0, 0, 8, 14, 5, 'mint', { shop: 'yellow' }));
    { const X = -9, Z = -57; box(X, 0, Z - 2.9, 10, .25, .6, 'stone'); box(X, 0, Z + 2.9, 10, .25, .6, 'stone'); for (const k of [-1, 1]) box(X + k * 5.2, 0, Z, .6, .25, 6.4, 'stone'); box(X, 0, Z, 9.8, .12, 5.2, 'sky', { bounce: .9 }); box(X + 6.4, 0, Z, .3, 2.6, .8, 'white'); box(X + 5.4, 2.4, Z, 2.6, .16, .9, 'wood', { bounce: 1.3 }); place('pool', X, 0, Z + 5, 6); }
    for (const [x, z, c] of [[7, -56, 'coral'], [11.4, -58.6, 'yellow'], [12.6, -53.6, 'sky'], [17, -57, 'mint'], [-17.6, -54, 'coral']]) parasol(x, 0, z, c); for (const [x, z] of [[-31, -54], [-28, -60], [22, -53.4], [31, -56]]) tree(x, 0, z, 4.4, 1); rail(-35, 17.4, -50.4); rail(23.8, 35, -50.4); K.paths.push([[-32, -63], [30, -63], [30, -52], [-32, -52]].map(([x, z]) => V(x, 13, z)));
    for (const [x, y, z, w] of [[7, 2.9, -56, 'awning'], [-3.8, 2.8, -57, 'throw'], [-13, 3.5, -65.3, 'throw'], [13, 3.5, -65.3, 'throw'], [.2, 13, -72, 'throw'], [.2, 6.6, -64.6, 'throw'], [30.8, 6.3, -72, 'throw'], [-31, 5.3, -72, 'throw'], [24, .2, -58, 'stairs'], [-24, .2, -58, 'stairs'], [9.4, 8.3, -72, 'stairs']]) spot(x, y, z, w); spot(2, .1, -57, 'stairs', 'ours'); spot(-9, 8.3, -73, 'stairs', 'ours');
  });
  // ---------- 4. THE VILLA, y 21, and the hill behind it
  at(0, 21, 0, 0, () => {
    place('villa', 0, 0, -88); house(0, -100, 22, 12, 7.4, 'white', { roof: 'flat', balcony: [11, 13, 15] }); for (let i = 0; i < 7; i++) cyl(-9 + i * 3, 0, -97, .3, .24, 3.6, 'marble'); box(0, 3.6, -98, 21, .4, 4, 'marble'); at(-15.4, 0, -100, 0, () => house(0, 0, 8, 9, 4.2, 'white', {})); at(15.4, 0, -100, 0, () => house(0, 0, 8, 9, 4.2, 'white', {}));
    cyl(0, 0, -88, 2.4, 2.4, .6, 'marble', { n: 16 }); cyl(0, .6, -88, 2.1, 2.1, .06, 'sky', { n: 16, bounce: 1.15 }); cyl(0, .6, -88, .4, .3, 1.8, 'marble');
    for (const x of [-26, -20, -14, 14, 20, 26]) tree(x, 0, -96.6, 5.4, 1); for (const z of [-84, -91]) tree(11, 0, z, 4, 1); place('photo', -21, 0, -86, 6, Math.atan2(.85, -.53)); rail(-31, -26.8, -80.6); rail(26.8, 31, -80.6); rail(17, 23.2, -80.6);
    K.paths.push([[-5, -84], [24, -84], [24, -93], [-5, -93]].map(([x, z]) => V(x, 21, z))); for (const [x, y, z, w] of [[0, 4.3, -97.6, 'throw'], [-8, 4.3, -97.6, 'throw'], [8, 7.8, -105, 'throw'], [-15.4, 4.5, -104, 'throw'], [15.4, 4.5, -104, 'throw'], [22, .2, -88, 'stairs']]) spot(x, y, z, w); spot(18, .1, -86, 'stairs', 'ours'); spot(0, 7.8, -106, 'throw', 'ours');
  });
  for (const [x, z, a, h] of [[0, -150, 60, 44], [-46, -132, 30, 26], [48, -136, 34, 30]]) add(new THREE.SphereGeometry(1, 18, 10, 0, 6.2832, 0, Math.PI / 2).scale(a, h, a * .7).translate(x, SEA - 1, z), 'grass'); 
  K.name = 'The town'; K.spawn = { pos: V(0, .1, 8), yaw: Math.PI };
  return K;
}
