// The two sisters: one body, one set of moves, two ways of wearing them (Pip).
import * as THREE from 'three';
import { sculpt, clamp, lerp, ease, damp, figure, Sticks, knee } from './kit.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SALT = new THREE.Color(0xf4f0ea), INK = 0x0d0d12, SKIN = 0xe6d9cf, RED = new THREE.Color(0xb3160f), TH = .45, SH = .45, UA = .29, FA = .27;
// Local space: +z ahead, +y up, +x is her LEFT. Bind pose: standing, arms a little out.
const B = {
  hips: [[0, 1.08, 0], [0, .9, 0]], spine: [[0, 1.32, 0], [0, 1.08, 0]], chest: [[0, 1.5, 0], [0, 1.32, 0]], head: [[0, 1.8, .02], [0, 1.53, 0]],
  uaL: [[.17, 1.45, 0], [.3, 1.19, 0]], faL: [[.3, 1.19, 0], [.42, .95, 0]], haL: [[.42, .95, 0], [.49, .8, 0]], uaR: [[-.17, 1.45, 0], [-.3, 1.19, 0]], faR: [[-.3, 1.19, 0], [-.42, .95, 0]], haR: [[-.42, .95, 0], [-.49, .8, 0]],
  thL: [[.085, .97, 0], [.085, .53, .01]], shL: [[.085, .53, .01], [.085, .09, -.01]], ftL: [[.085, .09, -.03], [.085, .03, .16], [0, 1, 0]], thR: [[-.085, .97, 0], [-.085, .53, .01]], shR: [[-.085, .53, .01], [-.085, .09, -.01]], ftR: [[-.085, .09, -.03], [-.085, .03, .16], [0, 1, 0]],
};
const ID = Object.fromEntries(Object.keys(B).map((k, i) => [k, i]));
let body = null; function bodyGeo() {
  if (body) return body; const s = [], add = (bone, a, b, r, r2, c = INK, o = {}) => s.push({ bone: ID[bone], a, b, r, r2, c, ...o });
  add('hips', [0, 1.06, 0], [0, .95, 0], .115, .125, INK, { s: [1.12, 1, .85] }); add('spine', [0, 1.3, 0], [0, 1.1, 0], .115, .1, INK, { s: [1.15, 1, .8] }); add('chest', [.06, 1.43, 0], [-.06, 1.43, 0], .1, .1, INK, { s: [1.15, 1, .9] });
  add('chest', [0, 1.49, -.012], [0, 1.525, -.008], .064, .068, INK, { k: .05 });                                                             // standing collar
  add('head', [0, 1.6, .0], [0, 1.52, -.004], .044, .046, SKIN, { k: .02 }); add('head', [0, 1.7, .02], [0, 1.64, .035], .092, .062, SKIN, { k: .03, s: [.92, 1.08, 1] }); add('head', [0, 1.665, .112], [0, 1.69, .106], .012, .008, SKIN, { k: .02 });   // face, nose
  add('head', [0, 1.728, -.012], [0, 1.7, -.03], .099, .088, 0x1b1719, { k: .012, s: [.98, 1, 1] }); add('head', [0, 1.715, -.115], [0, 1.69, -.135], .046, .038, 0x1b1719, { k: .015 });   // hair, a tight knot low on the neck
  for (const [k, x] of [['L', 1], ['R', -1]]) {
    add('ua' + k, [x * .165, 1.445, 0], [x * .3, 1.19, 0], .062, .046); add('fa' + k, [x * .3, 1.19, 0], [x * .415, .96, 0], .046, .036, INK, { k: .05 }); add('fa' + k, [x * .405, .98, 0], [x * .418, .953, 0], .046, .048, INK, { k: .02 });
    add('ha' + k, [x * .43, .925, 0], [x * .47, .84, .004], .027, .02, SKIN, { k: .02, s: [.8, 1, 1.25] }); add('ha' + k, [x * .435, .905, .02], [x * .45, .865, .042], .011, .009, SKIN, { k: .015 });
    add('th' + k, [x * .085, .95, 0], [x * .085, .54, .01], .087, .056); add('sh' + k, [x * .085, .53, .01], [x * .085, .12, -.01], .056, .038, INK, { k: .05 }); add('sh' + k, [x * .085, .4, -.018], [x * .085, .28, -.015], .05, .042, INK, { k: .05 }); add('ft' + k, [x * .085, .06, -.04], [x * .085, .04, .14], .042, .032, INK, { k: .05, s: [.95, 1, 1] });
  }
  const g = sculpt(s, { cell: .021, k: .06, paint(c, x, y, z, b) { if (b.bone === ID.head && z > .075 && Math.abs(Math.abs(x) - .034) < .017 && Math.abs(y - 1.692) < .008) c.set(0x1b1719); } });
  // the heel blade: one thin steel fin on the right foot, longer than the boot
  const fin = [[-.24, .012], [-.13, -.03], [.13, -.03], [.2, .0], [.1, .035], [-.1, .04]], P = [...g.attributes.position.array], N = [...g.attributes.normal.array], C = [...g.attributes.color.array], I = [...g.index.array], SI = [...g.attributes.skinIndex.array], SW = [...g.attributes.skinWeight.array];
  for (const sd of [-1, 1]) { const o = P.length / 3; for (const [z, y] of fin) { P.push(-.085 + sd * .006, y + .015, z); N.push(sd, .2, 0); C.push(.62, .6, .6); SI.push(ID.ftR, 0, 0, 0); SW.push(1, 0, 0, 0); } for (let i = 1; i < fin.length - 1; i++) I.push(o, o + i, o + i + 1); }
  body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); body.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); body.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); body.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); body.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); body.setIndex(I); return body;
}
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5; return s - Math.floor(s); };

// Turns black to salt by quarters: 0 left tail and leg, 1 right tail and leg, 2 back and left arm, 3 right arm and head: seen from behind, each one shows.
class Salting {
  constructor(attr, quarter, key) { this.a = attr; this.base = attr.array.slice(); this.q = quarter; this.k = key; this.t = [0, 0, 0, 0]; this.dirty = true; }
  set(t) { let ch = this.dirty; for (let i = 0; i < 4; i++) if (Math.abs(t[i] - this.t[i]) > .004 || (t[i] !== this.t[i] && t[i] % 1 === 0)) { this.t[i] = t[i]; ch = true; } if (!ch) return; this.dirty = false; const A = this.a.array, b = this.base; for (let i = 0; i < this.q.length; i++) { const on = this.t[this.q[i]] * 1.02 > this.k[i], w = .9 + .1 * this.k[i]; A[i * 3] = on ? SALT.r * w : b[i * 3]; A[i * 3 + 1] = on ? SALT.g * w : b[i * 3 + 1]; A[i * 3 + 2] = on ? SALT.b * w : b[i * 3 + 2]; } this.a.needsUpdate = true; }
}
// The coat skirt: two panels from the vent at the back round to the open front. Cloth where it is black, stone where it is salt.
const NC = 8, NR = 11, LEN = .86;
class Coat {
  constructor(mat) {
    const n = 2 * NC * NR; this.n = n; this.p = Array.from({ length: n }, () => V()); this.o = Array.from({ length: n }, () => V()); this.rest = []; this.quarter = []; this.links = [];
    for (let s = 0; s < 2; s++) for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const t = r / (NR - 1), u = c / (NC - 1), a = lerp(.05, Math.PI * .86, u) * (s ? -1 : 1), rad = lerp(.142, .4, t ** .85); this.rest.push(V(Math.sin(a) * rad * 1.05, 1.1 - t * LEN, -Math.cos(a) * rad * .92)); this.quarter.push(s); }
    const id = (s, r, c) => s * NC * NR + r * NC + c, link = (a, b, k) => this.links.push([a, b, this.rest[a].distanceTo(this.rest[b]), k]); for (let s = 0; s < 2; s++) for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { if (r) link(id(s, r - 1, c), id(s, r, c), 1); if (c) link(id(s, r, c - 1), id(s, r, c), .8); if (r && c) link(id(s, r - 1, c - 1), id(s, r, c), .25); if (r > 1) link(id(s, r - 2, c), id(s, r, c), .12); if (c > 1) link(id(s, r, c - 2), id(s, r, c), .2); }
    const P = new Float32Array(n * 6), N = new Float32Array(n * 6), C = new Float32Array(n * 6), I = [], q = [], k = [], ink = new THREE.Color(INK); for (let side = 0; side < 2; side++) for (let i = 0; i < n; i++) { const r = Math.floor((i % (NC * NR)) / NC) / (NR - 1), c = side ? RED : ink; C.set([c.r, c.g, c.b], (side * n + i) * 3); q.push(this.quarter[i]); k.push(clamp((1 - r) * .8 + hash(i, 1, 2) * .2)); }
    for (let s = 0; s < 2; s++) for (let r = 0; r < NR - 1; r++) for (let c = 0; c < NC - 1; c++) { const a = id(s, r, c), b = a + 1, d = a + NC, e = d + 1; if (s) { I.push(a, d, b, b, d, e); I.push(a + n, b + n, d + n, b + n, e + n, d + n); } else { I.push(a, b, d, b, e, d); I.push(a + n, d + n, b + n, b + n, d + n, e + n); } }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(I);
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = this.mesh.receiveShadow = true; this.salting = new Salting(g.attributes.color, q, k); this.time = Math.random() * 9; this.acc = 0; this.fresh = true;
  }
  // All in a frame that travels with her feet but does not turn: H = hips matrix in that frame, air = wind she feels, push = -acceleration, legs = capsules [a,b,r]
  step(dt, H, air, push, legs, salt, floor) {
    const { p, o, rest, n } = this, w = V(), d = V(); if (this.fresh) { this.fresh = false; for (let i = 0; i < n; i++) { p[i].copy(rest[i]).applyMatrix4(H); o[i].copy(p[i]); } } this.acc = Math.min(this.acc + dt, .05);
    const h = 1 / 90, sp = air.length(); while (this.acc >= h) { this.acc -= h; this.time += h;
      for (let i = 0; i < n; i++) { const r = Math.floor((i % (NC * NR)) / NC), c = i % NC, st = salt[this.quarter[i]]; w.copy(rest[i]).applyMatrix4(H); if (r === 0) { o[i].copy(p[i]); p[i].copy(w); continue; }
        const vx = (p[i].x - o[i].x) / h, vy = (p[i].y - o[i].y) / h, vz = (p[i].z - o[i].z) / h, side = i < n / 2 ? 0 : 2.1, fl = Math.sin(this.time * (7 + sp * .9) - r * .85 + side + c * .35) * sp * .42 * (r / NR), K = 1.2, sp2 = (i < n / 2 ? 1 : -1) * Math.min(1, sp / 8) * (1 - c / NC) * 9; o[i].copy(p[i]);
        p[i].x += (vx * .992 + (push.x + H.elements[0] * sp2 + (air.x - vx) * K + air.z / (sp + .5) * fl * 2.2) * h) * h; p[i].y += (vy * .992 + (-11 + push.y + (air.y - vy) * K + fl * 1.9 + sp * .2) * h) * h; p[i].z += (vz * .992 + (push.z + H.elements[2] * sp2 + (air.z - vz) * K - air.x / (sp + .5) * fl * 2.2) * h) * h; if (st > 0) p[i].lerp(w, st * .5); }
      for (let it = 0; it < 5; it++) for (const [a, b, L, k] of this.links) { d.subVectors(p[b], p[a]); const l = d.length() || 1e-5, ra = Math.floor((a % (NC * NR)) / NC) === 0, rb = Math.floor((b % (NC * NR)) / NC) === 0; if (ra && rb) continue; const f = (l - L) / l * k; if (ra) p[b].addScaledVector(d, -f); else if (rb) p[a].addScaledVector(d, f); else { p[a].addScaledVector(d, f * .5); p[b].addScaledVector(d, -f * .5); } }
      for (let i = 0; i < n; i++) { if (Math.floor((i % (NC * NR)) / NC) === 0) continue; for (const [a, b, r] of legs) { d.subVectors(b, a); const t = clamp(w.subVectors(p[i], a).dot(d) / d.lengthSq()); w.copy(a).addScaledVector(d, t); d.subVectors(p[i], w); const l = d.length(); if (l < r && l > 1e-4) p[i].addScaledVector(d, (r - l) / l); } if (p[i].y < floor + .03) p[i].y = floor + .03; } }
  }
  draw() { const { p, n } = this, P = this.g.attributes.position.array, N = this.g.attributes.normal.array, a = V(), b = V(), at = (s, r, c) => p[s * NC * NR + clamp(r, 0, NR - 1) * NC + clamp(c, 0, NC - 1)]; for (let i = 0; i < n; i++) { const s = i < n / 2 ? 0 : 1, k = i % (NC * NR), r = Math.floor(k / NC), c = k % NC; a.subVectors(at(s, r, c + 1), at(s, r, c - 1)); b.subVectors(at(s, r + 1, c), at(s, r - 1, c)); a.cross(b).normalize(); if (s) a.negate(); const q = p[i], j = i * 3, m = (i + n) * 3; P[j] = q.x; P[j + 1] = q.y; P[j + 2] = q.z; N[j] = a.x; N[j + 1] = a.y; N[j + 2] = a.z; P[m] = q.x - a.x * .012; P[m + 1] = q.y - a.y * .012; P[m + 2] = q.z - a.z * .012; N[m] = -a.x; N[m + 1] = -a.y; N[m + 2] = -a.z; } this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true; }
}

const KEYS = ['hx', 'hy', 'hz', 'pitch', 'twist', 'nod', 'look', 'rx', 'ry', 'rz', 'rp', 'lx', 'ly', 'lz', 'lp', 'ax', 'ay', 'az', 'bx', 'by', 'bz', 'roll', 'side'];
export function createSister(G, { ghost = false } = {}) {
  const root = new THREE.Group(), geo = bodyGeo().clone(); geo.setAttribute('color', bodyGeo().attributes.color.clone()); const mat = figure(G), bind = {}; for (const k in B) bind[k] = B[k];
  const S = new Sticks(geo, mat, bind), coat = new Coat(mat); root.add(S.mesh); const tilt = new THREE.Quaternion(), yq = new THREE.Quaternion(), UP = V(0, 1, 0);
  { const p = geo.attributes.position, si = geo.attributes.skinIndex, q = [], k = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), b = S.names[si.getX(i)]; q.push(/^(th|sh|ft)L/.test(b) ? 0 : /^(th|sh|ft)R/.test(b) ? 1 : b === 'head' || /R$/.test(b) ? 3 : 2); k.push(clamp(b === 'head' ? .55 + (1.8 - y) * -.6 + .3 * hash(x, y, z) : .1 + y * .4 + .25 * hash(Math.round(x * 30), Math.round(y * 30), z))); } S.salting = new Salting(geo.attributes.color, q, k); }
  if (ghost) { const a = geo.attributes.color, p = geo.attributes.position; for (let i = 0; i < a.count; i++) if (a.getX(i) > .4 && p.getY(i) > 1.5) a.setXYZ(i, SALT.r, SALT.g, SALT.b); else if (p.getY(i) > 1.55 && p.getZ(i) > .07 && p.getY(i) < 1.76) a.setXYZ(i, SALT.r, SALT.g, SALT.b); S.salting.base = a.array.slice(); const b = coat.salting.base; for (let i = b.length / 2; i < b.length; i++) b[i] = .012; coat.salting.dirty = true; }
  const c = {}, t = {}; for (const k of KEYS) c[k] = t[k] = 0; let phase = 0, lean = 0, lastYaw = null, yawRate = 0, first = true, lastV = V(), acc = V(), salt = ghost ? [.72, .66, 0, 0] : [0, 0, 0, 0], lateA = V(), lateB = V(), frozen = 0, headY = null, time = 0;
  const v = {}; for (const k of ['hip', 'chest', 'neck', 'up', 'fwd', 'left', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'tmp', 'air']) v[k] = V(); const H = new THREE.Matrix4(), HB = new THREE.Matrix4(), Hq = new THREE.Quaternion(), legs = [[V(), V(), .1], [V(), V(), .1], [V(), V(), .075], [V(), V(), .075]];
  const me = { root, coat, S, mat, salt, visible: true, get lean() { return lean; }, reset() { first = true; lastYaw = null; coat.fresh = true; frozen = 0; },
    // o: pos yaw vel speed state time grounded coat freeze
    pose(dt, o) {
      time += dt; const s = o.speed, k = clamp(s / 17), st = o.state; if (lastYaw === null) lastYaw = o.yaw; let dy = Math.atan2(Math.sin(o.yaw - lastYaw), Math.cos(o.yaw - lastYaw)); lastYaw = o.yaw; if (dt > 0) yawRate = damp(yawRate, dy / dt, 14, dt); if (first) yawRate = 0;
      const wantLean = o.grounded ? clamp(Math.atan(s * yawRate / 14), -.76, .76) : clamp(yawRate * .1, -.3, .3); lean = first ? wantLean : damp(lean, wantLean, 9, dt); const L = Math.abs(lean), turn = Math.sign(lean), cv = ease((L - .22) / .35);
      acc.lerp(v.tmp.subVectors(o.vel, lastV).divideScalar(Math.max(dt, 1e-3)).clampLength(0, 60), 1 - Math.exp(-12 * dt)); lastV.copy(o.vel); if (first) acc.set(0, 0, 0);
      // ---- where everything wants to be, in her own space
      phase += dt * lerp(.55, 1.05, clamp(s / 9)) * (1 - .35 * k) * (s > .6 ? 1 : 0); const ph = phase % 1, push = ease(ph / .42), back = ease((ph - .42) / .58), on = ph < .42, drive = 1 - cv;
      const set = (...a) => { for (let i = 0; i < a.length; i += 2) t[a[i]] = a[i + 1]; };
      set('roll', 0, 'twist', 0, 'nod', 0, 'look', 0, 'side', 0, 'rp', 0, 'lp', 0);
      if (st === 'idle' || (s < .6 && o.grounded && !/salt|still|rise|land|hurt|cine/.test(st))) { const br = Math.sin(time * 1.7) * .006; set('hx', -.035, 'hy', .93 + br, 'hz', 0, 'pitch', .04, 'rx', -.1, 'ry', .09, 'rz', .0, 'lx', .1, 'ly', .1, 'lz', -.1, 'lp', .12, 'ax', .27, 'ay', .84 + br, 'az', .02, 'bx', -.27, 'by', .84 + br, 'bz', .02); }
      else if (st === 'jump' || (st === 'fall') || (!o.grounded && !/slide|salt|hurt|cine/.test(st))) { const up = clamp(o.vel.y / 8, -1, 1), a = ease((up + 1) / 2); set('hx', 0, 'hy', .92, 'hz', 0, 'pitch', lerp(.5, .16, a), 'rx', -.1, 'ry', lerp(.2, .1, a), 'rz', lerp(.18, -.34, a), 'rp', lerp(-.1, .7, a), 'lx', .16, 'ly', lerp(.42, .5, a), 'lz', lerp(-.35, .22, a), 'lp', .5, 'ax', lerp(.6, .42, a), 'ay', lerp(1.62, 1.3, a), 'az', lerp(-.1, .3, a), 'bx', lerp(-.62, -.5, a), 'by', lerp(1.55, 1.05, a), 'bz', lerp(.05, -.35, a), 'nod', lerp(.35, -.1, a)); }
      else if (st === 'rise') { set('hx', 0, 'hy', .52, 'hz', -.1, 'pitch', .75, 'rx', -.17, 'ry', .09, 'rz', .12, 'lx', .2, 'ly', .1, 'lz', -.38, 'lp', .6, 'ax', .3, 'ay', .16, 'az', .34, 'bx', -.5, 'by', .95, 'bz', -.45, 'nod', -.35); }
      else if (st === 'land') { const q = clamp(o.time / .25); set('hx', 0, 'hy', lerp(.5, .72, q), 'hz', -.12, 'pitch', lerp(.85, .6, q), 'rx', -.12, 'ry', .09, 'rz', .16, 'lx', .22, 'ly', .1, 'lz', -.3, 'lp', .3, 'ax', .55, 'ay', .7, 'az', -.2, 'bx', -.6, 'by', .75, 'bz', -.15); }
      else if (st === 'slide') { set('hx', 0, 'hy', .5, 'hz', -.22, 'pitch', .35, 'twist', .5, 'rx', -.08, 'ry', .09, 'rz', .5, 'rp', -.1, 'lx', .22, 'ly', .1, 'lz', -.02, 'ax', .62, 'ay', .8, 'az', .1, 'bx', -.35, 'by', .12, 'bz', -.55, 'nod', -.1); }
      else if (st === 'hurt') { set('hx', 0, 'hy', .8, 'hz', -.08, 'pitch', -.2, 'twist', .5, 'rx', -.14, 'ry', .09, 'rz', .2, 'lx', .18, 'ly', .1, 'lz', -.25, 'ax', .25, 'ay', 1.25, 'az', .3, 'bx', -.5, 'by', 1.2, 'bz', -.2, 'nod', .3); }
      else if (st === 'salt') { set('hx', -.02, 'hy', .92, 'hz', 0, 'pitch', .02, 'rx', -.09, 'ry', .09, 'rz', .1, 'lx', .09, 'ly', .1, 'lz', -.16, 'lp', .1, 'ax', .3, 'ay', .9, 'az', .06, 'bx', -.24, 'by', 1.36, 'bz', .46, 'nod', -.1, 'look', -.35); }
      else if (st === 'still') { set('hx', 0, 'hy', .94, 'hz', 0, 'pitch', 0, 'rx', -.08, 'ry', .09, 'rz', 0, 'lx', .08, 'ly', .09, 'lz', -.02, 'ax', .3, 'ay', .87, 'az', .08, 'bx', -.36, 'by', .92, 'bz', -.08); }
      else { // skating: the right leg carries the blade and bends; the left does the pushing, out and back, then draws in under her
        const low = lerp(.9, .7, k), eff = clamp(1.25 - k * .5), lift = st === 'lifted' ? 1 : 0, P = on ? push : 1 - back; let lx = lerp(.1, .46 + .16 * k, P), lz = on ? lerp(.12, -.42, push) : lerp(-.42, .12, back) - Math.sin(back * Math.PI) * .32, ly = .1 + (on ? 0 : Math.sin(back * Math.PI) * .2), sway = (on ? push : 1 - back) - .4;
        lx = lerp(lx, turn > 0 ? .3 : .42, cv); lz = lerp(lz, turn > 0 ? -.45 : -.2, cv); ly = lerp(ly, .1, cv);
        set('hx', -.03 - .05 * sway * drive, 'hy', low - .03 * sway * drive - .14 * cv, 'hz', -.1 - .1 * k, 'pitch', .28 + .62 * k + .1 * cv, 'rx', lerp(-.05, -.12, cv), 'ry', .09, 'rz', .06 + .06 * k, 'lx', lx, 'ly', ly, 'lz', lz, 'lp', on ? .2 * push : .55 * Math.sin(back * Math.PI), 'roll', sway * .1 * drive, 'nod', -.42 * k - .1, 'twist', (sway * .22 * eff) * drive + turn * cv * .3, 'look', turn * cv * .35);
        const fast = ease((s - 11) / 4) * (1 - cv), sw = sway * 1.5 * eff, hy = t.hy, ty = hy + .34;   // hands: swing against the push; at full speed both rest on the small of her back
        const ax = lerp(.32, .05, fast), ay = lerp(ty - .22 - .1 * sw, hy + .2, fast), az = lerp(.18 - .5 * sw * -1 * .8, -.24, fast), bx = lerp(-.34, -.05, fast), by = lerp(ty - .22 + .06 * sw, hy + .2, fast), bz = lerp(.16 - .55 * sw, -.24, fast);
        // carving: the inside hand reaches down for the ground, the outside arm opens
        const inn = [.62, .26, .12], out = [.62, hy + .5, -.3]; const A = turn > 0 ? inn : out, Bq = turn > 0 ? out : inn; set('ax', lerp(ax, A[0], cv), 'ay', lerp(ay, A[1], cv), 'az', lerp(az, A[2], cv), 'bx', lerp(bx, -Bq[0], cv), 'by', lerp(by, Bq[1], cv), 'bz', lerp(bz, Bq[2], cv));
        if (lift) set('rx', -.1, 'ry', .24, 'rz', -.34, 'rp', .75, 'lx', .02, 'ly', .1, 'lz', .06, 'lp', 0, 'hy', low + .06, 'pitch', .22 + .3 * k, 'ax', .55, 'ay', hy + .42, 'az', 0, 'bx', -.55, 'by', hy + .42, 'bz', 0);
      }
      const rate = st === 'jump' || st === 'land' ? 18 : st === 'salt' ? 3.5 : 12, live = o.freeze ? 0 : 1; if (first) for (const q of KEYS) c[q] = t[q]; else for (const q of KEYS) c[q] = damp(c[q], t[q], rate * live, dt);
      if (o.pin) o.pin(c);
      // ---- build the sticks
      const hip = v.hip.set(c.hx, c.hy, c.hz), up = v.up.set(-Math.sin(c.roll), Math.cos(c.pitch * .55), Math.sin(c.pitch * .55)).normalize(), top = v.a.copy(hip).addScaledVector(up, .13), belly = v.g.copy(hip).addScaledVector(up, -.07); const fw = v.fwd.set(Math.sin(c.twist * .3), 0, Math.cos(c.twist * .3)); S.set('hips', top, belly, fw); HB.compose(S.bones[0].position, S.bones[0].quaternion, V(1, 1, 1));
      up.set(-Math.sin(c.roll * .4), Math.cos(c.pitch), Math.sin(c.pitch)).normalize(); const mid = v.b.copy(top).addScaledVector(up, .24); fw.set(Math.sin(c.twist * .7), 0, Math.cos(c.twist * .7)); S.set('spine', mid, top, fw); up.set(0, Math.cos(c.pitch * 1.12), Math.sin(c.pitch * 1.12)).normalize(); const chest = v.chest.copy(mid).addScaledVector(up, .18); fw.set(Math.sin(c.twist), 0, Math.cos(c.twist)); S.set('chest', chest, mid, fw);
      const left = v.left.crossVectors(up, fw).normalize(); // her left (+x)
      let hp = c.pitch * .55 + c.nod; if (ghost) hp = .05; const hu = v.c.set(0, Math.cos(hp), Math.sin(hp)), n0 = v.d.copy(chest).addScaledVector(up, .03); fw.set(Math.sin(c.look), 0, Math.cos(c.look)); if (ghost) { headY = headY === null ? n0.y : damp(headY, n0.y, 1.2, dt); n0.y = clamp(headY, n0.y - .05, n0.y + .05); } S.set('head', v.e.copy(n0).addScaledVector(hu, .27), n0, fw);
      for (const [q, sx, hand, late] of [['L', 1, v.f.set(c.ax, c.ay, c.az), lateA], ['R', -1, v.f.clone().set(c.bx, c.by, c.bz), lateB]]) {
        const sh = V().copy(chest).addScaledVector(up, -.05).addScaledVector(left, .17 * sx); if (ghost) { if (st !== 'hand') { hand.lerp(V(sx * .2, sh.y - .54, sh.z - .06), .62); } if (first) late.copy(hand); else late.lerp(hand, 1 - Math.exp(-3.2 * dt)); hand.copy(late); }
        const el = knee(V(), sh, hand, UA, FA, V(sx * .55, -.3, -.8)); S.set('ua' + q, sh, el, fw.set(0, 0, 1)); S.set('fa' + q, el, hand, fw); const hd = V().subVectors(hand, el).normalize(); if (hand.y < .32) hd.lerp(V(0, 0, -1), .5).normalize(); S.set('ha' + q, hand, V().copy(hand).addScaledVector(hd, .166), fw);
      }
      let i = 0; for (const [q, sx, x, y, z, p] of [['L', 1, c.lx, c.ly, c.lz, c.lp], ['R', -1, c.rx, c.ry, c.rz, c.rp]]) {
        const hj = V(sx * .085, 0, 0).applyQuaternion(S.bones[0].quaternion).add(hip), an = V(x, y, z), kn = knee(V(), hj, an, TH, SH, V(sx * .22 + (cv > .4 ? turn * .12 : 0), .12, 1)); S.set('th' + q, hj, kn, fw.set(0, 0, 1)); S.set('sh' + q, kn, an, fw); const heel = V(an.x, an.y, an.z - .02), toe = V(Math.sin(sx * .12) * .2, -.06 * Math.cos(p) - .19 * Math.sin(p), .19 * Math.cos(p) - .06 * Math.sin(p)).add(heel); S.set('ft' + q, heel, toe, V(0, 1, 0)); legs[i][0].copy(hj); legs[i][1].copy(kn); legs[i + 2][0].copy(kn); legs[i + 2][1].copy(an); i++; }
      // ---- into the world: yaw, then lean over the blade
      yq.setFromAxisAngle(UP, o.yaw); tilt.setFromAxisAngle(V(0, 0, 1), -lean); root.position.copy(o.pos); root.quaternion.copy(yq).multiply(tilt); H.makeRotationFromQuaternion(root.quaternion); for (const l of legs) { l[0].applyMatrix4(H); l[1].applyMatrix4(H); }
      // rest shape is measured from the hip stick, so take the bind of that stick away first
      const bindH = me._bind ??= new THREE.Matrix4().compose(V(0, 1.08, 0), stick0(), V(1, 1, 1)).invert(); const HM = HB.clone().premultiply(H).multiply(bindH); coat.mesh.position.copy(o.pos);
      const want = o.coat ?? 4; if (!ghost) for (let q = 0; q < 4; q++) { const on = q < 4 - want ? 1 : 0; salt[q] = first ? on : on ? Math.min(1, salt[q] + dt * 1.6) : Math.max(0, salt[q] - dt * .9); } S.salting.set(salt); coat.salting.set(salt);
      if (!(o.freeze && !ghost)) { v.air.copy(o.vel).multiplyScalar(ghost ? -.1 : -1); coat.step(dt, HM, v.air, acc.clone().multiplyScalar(-.35), legs, ghost ? [.8, .8, .8, .8] : salt, (o.floor ?? o.pos.y) - o.pos.y); coat.draw(); } first = false;
    },
    add(scene) { scene.add(root, coat.mesh); }, show(on) { root.visible = coat.mesh.visible = on; me.visible = on; },
    hand(side, out) { return S.bones[S.i['ha' + side]].getWorldPosition(out); }, foot(side, out) { return S.bones[S.i['ft' + side]].getWorldPosition(out); },
    // Freeze this exact pose into plain geometry (feet at 0,0,0, facing +z)
    bake() { root.updateMatrixWorld(true); S.mesh.skeleton.update(); const g = S.mesh.geometry, p = g.attributes.position, n = p.count, m = coat.n * 2, P = new Float32Array((n + m) * 3), I = [], w = V(), inv = new THREE.Matrix4().makeRotationY(-lastYaw).multiply(new THREE.Matrix4().makeTranslation(-root.position.x, -root.position.y, -root.position.z)); for (let i = 0; i < n; i++) { w.fromBufferAttribute(p, i); S.mesh.applyBoneTransform(i, w); w.applyMatrix4(S.mesh.matrixWorld).applyMatrix4(inv); P.set([w.x, w.y, w.z], i * 3); } const cp = coat.g.attributes.position; for (let i = 0; i < m; i++) { w.fromBufferAttribute(cp, i).add(coat.mesh.position).applyMatrix4(inv); P.set([w.x, w.y, w.z], (n + i) * 3); } for (const i of g.index.array) I.push(i); for (const i of coat.g.index.array) I.push(i + n); const out = new THREE.BufferGeometry(), C = new Float32Array((n + m) * 3); for (let i = 0; i < n + m; i++) { const q = .84 + .16 * hash(i, 3, 5); C.set([SALT.r * q, SALT.g * q, SALT.b * q], i * 3); } out.setAttribute('position', new THREE.BufferAttribute(P, 3)); out.setAttribute('color', new THREE.BufferAttribute(C, 3)); out.setIndex(I); out.computeVertexNormals(); return out; },
  };
  function stick0() { const s = new Sticks(new THREE.BufferGeometry(), mat, { h: B.hips }); return s.bones[0].quaternion.clone(); }
  return me;
}
