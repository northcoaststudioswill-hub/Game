// What can ride: cow, cart, ball, sheep. Rough bodies that lean, roll, sleep and spread their legs in the air. (Hana)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { base } from './shape.js';
const C = new THREE.Color(), part = (g, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { g = g.index ? g.toNonIndexed() : g; g.deleteAttribute('uv'); g.rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3); C.set(c); for (let i = 0; i < n; i++) a.set([C.r, C.g, C.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; };
const ell = (rx, ry, rz, d = 14) => new THREE.SphereGeometry(1, d, Math.ceil(d * .7)).scale(rx, ry, rz), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
const WHITE = 0xf6efe2, BROWN = 0x8a4a26, PINK = 0xe8a48e, DARK = 0x33241c, WOOD = 0x9a6234, HAY = 0xe6b84e, RED = 0xd23a22;
export default function create(G) {
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true }), geo = {};
  // origin of every body: where it stands
  const cowBody = (w, spot) => mergeGeometries([part(ell(.62, .6, 1.02), w, 0, 1.18, 0), part(ell(.4, .36, .42), spot, .34, 1.4, .25), part(ell(.42, .4, .4), spot, -.32, 1.32, -.55), part(ell(.3, .2, .26), PINK, 0, .72, -.5)]), cowHead = (w, spot) => mergeGeometries([part(ell(.27, .3, .4), w, 0, .1, .28), part(ell(.24, .19, .2), PINK, 0, .0, .58), part(ell(.16, .2, .2), spot, .14, .2, .2), part(cyl(.02, .06, .3, 6), 0xe8dcc0, .22, .42, .12, 0, 0, -.6), part(cyl(.02, .06, .3, 6), 0xe8dcc0, -.22, .42, .12, 0, 0, .6), part(ell(.2, .06, .11, 8), spot, .38, .24, .1, 0, 0, -.2), part(ell(.2, .06, .11, 8), spot, -.38, .24, .1, 0, 0, .2), part(ell(.045, .06, .04, 6), DARK, .2, .2, .47), part(ell(.045, .06, .04, 6), DARK, -.2, .2, .47)]);
  const leg = c => mergeGeometries([part(cyl(.13, .1, .7), c, 0, -.35, 0), part(cyl(.12, .13, .14), DARK, 0, -.71, 0)]), wheel = mergeGeometries([part(new THREE.TorusGeometry(.56, .09, 6, 16).rotateY(Math.PI / 2), 0x5a3a22), ...[0, 1, 2, 3].map(i => part(box(.07, 1.1, .08), WOOD, 0, 0, 0, i * Math.PI / 4)), part(cyl(.13, .13, .2).rotateZ(Math.PI / 2), 0x5a3a22)]);
  const cartBody = mergeGeometries([part(box(1.5, .14, 2.7), WOOD, 0, .86, 0), part(box(.1, .5, 2.7), WOOD, .74, 1.12, 0), part(box(.1, .5, 2.7), WOOD, -.74, 1.12, 0), part(box(1.4, .5, .1), WOOD, 0, 1.12, -1.32), part(ell(.72, .62, 1.25), HAY, 0, 1.45, -.05), part(ell(.5, .45, .7), 0xf2cc6a, .1, 1.85, -.2), part(box(.1, .1, 1.3), 0x7a4a28, 0, .8, 1.9)]);
  const ball = new THREE.SphereGeometry(1, 28, 18); { const p = ball.attributes.position, a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const s = Math.floor((Math.atan2(p.getZ(i), p.getX(i)) / Math.PI + 1) * 3 + .001) % 2, top = Math.abs(p.getY(i)) > .93; C.set(top ? 0xffd34a : s ? RED : 0xfff6e6); a.set([C.r, C.g, C.b], i * 3); } ball.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  const sheepBody = mergeGeometries([part(new THREE.IcosahedronGeometry(1, 2).scale(.52, .48, .7), 0xfaf4e8, 0, .85, 0), part(ell(.2, .24, .28), 0x4a3a34, 0, 1.0, .72), part(ell(.2, .15, .2), 0xfaf4e8, 0, 1.2, .62)]);
  const W = { list: [], get riding() { return G.hill.sim.riding; }, best: +(G.save.data.bestRide || 0), spawn, add, remove, clear() { for (const t of W.list) t.g?.removeFromParent(); W.list.length = 0; G.hill.sim.L.length = 0; }, ready, frame }, qy = new THREE.Quaternion(), qn = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3(), ax = new THREE.Vector3();
  const M = (g, p) => { const m = new THREE.Mesh(g, mat); p.add(m); return m; };
  // for Nia: a rider she draws herself. {mesh: false}: only the weight; t.pos, t.up, t.yaw, t.on, t.air to read
  function add(kind, x, z, yaw = 0, o = {}) { if (o.mesh !== false) { const t = spawn(kind, x, z, o.asleep ?? false); t.b.yaw = yaw; return t; } const b = G.hill.sim.add(kind, x, z, o.y ?? null); b.yaw = yaw; const t = { kind, b, bare: true, pos: new THREE.Vector3(x, b.y, z), vel: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), yaw, r: b.r, lift: b.r, on: false, air: 0, lost: false, id: b.id }; b.thing = t; W.list.push(t); return t; }
  function remove(t) { t.g?.removeFromParent(); let i = W.list.indexOf(t); if (i >= 0) W.list.splice(i, 1); i = G.hill.sim.L.indexOf(t.b); if (i >= 0) G.hill.sim.L.splice(i, 1); }
  function spawn(kind, x, z, asleep = true) {
    const b = G.hill.sim.add(kind, x, z), g = new THREE.Group(), t = { kind, b, g, pos: new THREE.Vector3(x, b.y, z), vel: new THREE.Vector3(), q: g.quaternion, r: b.r, on: false, air: 0, lift: b.r, lost: false, asleep: asleep && kind === 'cow' ? 1 : 0, wake: 0, sq: 0, legs: [], roll: 0, id: b.id }; b.thing = t;
    if (kind === 'cow') { const c = [[WHITE, BROWN], [WHITE, 0x2c2624], [0xb8683a, WHITE], [0xf0dcb8, 0xa86a3a]][b.id % 4], u = t.u = new THREE.Group(); g.add(u); g.scale.setScalar(1.35); M(cowBody(...c), u); t.head = M(cowHead(...c), u); t.head.position.set(0, 1.5, .95); for (const [i, k] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = M(leg(c[0]), u); l.position.set(i * .34, .8, k * .6); t.legs.push(l); } t.tail = M(part(cyl(.03, .06, .8), c[1], 0, -.4, 0), u); t.tail.position.set(0, 1.5, -1); }
    else if (kind === 'sheep') { const u = t.u = new THREE.Group(); g.add(u);  g.scale.setScalar(1.2); M(sheepBody, u); for (const [i, k] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const l = M(leg(0x4a3a34), u); l.scale.setScalar(.62); l.position.set(i * .24, .5, k * .34); t.legs.push(l); } }
    else if (kind === 'cart') { const u = t.u = new THREE.Group(); g.add(u); M(cartBody, u); t.wheels = []; for (const [i, k] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const w = M(wheel, u); w.position.set(i * .9, .62, k * .9); t.wheels.push(w); } }
    else { t.u = M(ball, g); t.u.scale.setScalar(b.r); t.u.position.y = b.r; }
    G.scene.add(g); W.list.push(t); return t;
  }
  const RND = [['cow', .42], ['sheep', .22], ['cart', .2], ['ball', .16]], pick = () => { let r = Math.random(); for (const [k, p] of RND) if ((r -= p) < 0) return k; return 'cow'; };
  function ready() { spawn('cow', 0, 0); spawn('cart', -7, 34); spawn('ball', 9, 52); spawn('cow', 5, 74); spawn('cow', -6, 98); spawn('sheep', 3, 104); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 60 + i * 9; spawn(pick(), Math.sin(a) * r, 40 + Math.cos(a) * r); } }
  function frame(dt) {
    if (!dt) return; const H = G.hill.H; for (const t of W.list) { const b = t.b;
      // who is far behind stands somewhere in front of you again
      if (!t.bare && !W.world && !b.on && Math.hypot(b.x - H.x, b.z - H.z) > 150) { const v = Math.atan2(H.vx, H.vz) + (Math.random() - .5) * 1.7, r = 80 + Math.random() * 55; b.x = H.x + Math.sin(v) * r; b.z = H.z + Math.cos(v) * r; b.y = base(b.x, b.z); b.vx = b.vy = b.vz = 0; t.asleep = t.kind === 'cow' ? 1 : 0; }
      t.yaw = b.yaw; if (t.bare) { t.pos.set(b.x, b.y, b.z); t.vel.set(b.vx, b.vy, b.vz); t.up.set(b.nx, b.ny, b.nz).normalize(); t.on = b.on; t.air = b.air; continue; }
      t.pos.set(b.x, b.y, b.z); t.vel.set(b.vx, b.vy, b.vz); t.on = b.on; t.air = b.air; const sp = Math.hypot(b.vx, b.vz); if (b.on && sp > 1.5) t.asleep = Math.max(0, t.asleep - dt * 1.4);
      t.g.position.copy(t.pos); n.set(b.nx, b.ny, b.nz).normalize(); b.squash = (b.squash || 0) * Math.exp(-7 * dt); t.sq += ((b.squash || 0) - t.sq) * Math.min(1, dt * 24);
      if (t.kind === 'ball') { ax.set(b.vz, 0, -b.vx); const l = ax.length(); if (l > .05) { qy.setFromAxisAngle(ax.divideScalar(l), l * dt / b.r); t.u.quaternion.premultiply(qy); } const s = b.r; t.u.scale.set(s, s, s); continue; }
      const air = Math.min(1, b.air * 5), k = t.kind === 'cart' ? 1 : .62; n.lerp(UP, 1 - k * (1 - air * .5)).normalize(); qn.setFromUnitVectors(UP, n); qy.setFromAxisAngle(UP, b.yaw); const q = qn.multiply(qy); t.g.quaternion.slerp(q, Math.min(1, dt * (air ? 5 : 16)));
      t.u.scale.set(1 + t.sq * .6, 1 - t.sq, 1 + t.sq * .6); t.roll += (b.vx * Math.sin(b.yaw) + b.vz * Math.cos(b.yaw)) * dt;
      if (t.wheels) { for (const w of t.wheels) w.rotation.x = t.roll / .62; t.u.position.y = Math.abs(Math.sin(t.roll * 1.9)) * .03 * Math.min(1, sp / 8); continue; }
      // legs: asleep folded, on the ground bracing against the way, in the air like a star
      const s = t.asleep, cow = t.kind === 'cow', slide = b.vx * Math.sin(b.yaw) + b.vz * Math.cos(b.yaw); t.u.position.y = -(cow ? .52 : 0) * s; t.legs.forEach((l, i) => { const f = i < 2 ? 1 : -1, e = i % 2 ? -1 : 1, w = Math.sin(G.time.t * 17 + i * 1.7) * .3 * air; l.rotation.set(-f * (.25 + Math.min(.3, slide * .012)) * (1 - s) - f * air * .7 - f * s * 1.35 + w, 0, e * (.12 * (1 - s) + air * .7)); });
      if (t.head) { t.head.rotation.set(s * .35 - air * .5 + (b.on ? -.12 : .1), Math.sin(G.time.t * .9 + t.id) * .25 * (1 - air), s * .25); t.tail.rotation.set(.35 + Math.min(1.5, sp * .05) + air * .6, 0, Math.sin(G.time.t * 4 + t.id) * .4); } }
  }
  return W;
}
