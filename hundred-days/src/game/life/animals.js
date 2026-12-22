/**
 * The animals: wound like everybody else.
 *
 *   the cat     nobody's. It has places it goes at certain hours, walks between them, washes, sleeps in the sun and by
 *               the coals. It lets the courier nearer a little at a time: a hand held out on one day, a stroke on another,
 *               and one day the key between its shoulders. After that it comes along now and then.
 *   the dog     goes round with whoever carries the lamp, and otherwise lies outside the Watch House, waiting for it.
 *   pigeons     (city/life.js) come to crumbs, keep away from feet and from the cat, and one of them steals.
 *
 * Each beast is one skinned mesh in the city's material: parts from the kit, each on one bone, posed by arithmetic.
 */
import * as THREE from 'three';
import { Kit, F, tint } from '../city/kit.js';
import { cityMaterialOf } from './cut.js';
import { makeRng } from '../../core/rng.js';

const PI = Math.PI, v = new THREE.Vector3();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** Bones: name -> [parent, x, y, z]. Legs hang from the shoulders and hips; the tail and neck are chains. */
function bones(D) {
  const b = { body: [null, 0, 0, 0], head: ['neck', 0, D.neck * 0.8, D.neck * 0.6], neck: ['body', 0, D.r * 0.35, D.len * 0.46], jaw: ['head', 0, -D.head * 0.25, D.head * 0.3] };
  for (const s of [-1, 1]) { const n = s < 0 ? 'R' : 'L'; b['fu' + n] = ['body', s * D.r * 0.62, -D.r * 0.1, D.len * 0.36]; b['fl' + n] = ['fu' + n, 0, -D.leg * 0.5, 0]; b['hu' + n] = ['body', s * D.r * 0.6, 0, -D.len * 0.38]; b['hl' + n] = ['hu' + n, 0, -D.leg * 0.52, 0]; b['ear' + n] = ['head', s * D.head * 0.5, D.head * 0.62, -D.head * 0.05]; }
  for (let i = 0; i < 5; i++) b['t' + i] = [i ? 't' + (i - 1) : 'body', 0, i ? 0 : D.r * 0.45, i ? -D.tail / 5 : -D.len * 0.52];
  const order = [], add = (n) => { if (order.includes(n)) return; if (b[n][0]) add(b[n][0]); order.push(n); }; Object.keys(b).forEach(add); return order.map((n) => [n, ...b[n]]);
}

class Beast {
  constructor(parent, D, make) {
    this.D = D; const list = bones(D), k = new Kit(), at = {}; k.chunk = 'x'; k.cast = false; k.rng = makeRng(9);
    this.b = {}; const all = list.map(([n, p, x, y, z]) => { const o = new THREE.Bone(); o.name = n; o.position.set(x, y, z); if (p) this.b[p].add(o); this.b[n] = o; at[n] = p ? [at[p][0] + x, at[p][1] + y, at[p][2] + z] : [x, y, z]; return o; });
    const from = [], bin = () => [...k.bins.values()][0]; list.forEach(([n], i) => { const s = bin()?.n || 0; k.at(...at[n], 0, () => make(n, k, D)); from.push([s, bin()?.n || 0, i]); });
    const g = k.geometry(bin()), n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (const [a, b, i] of from) for (let q = a; q < b; q++) { si[q * 4] = i; sw[q * 4] = 1; } g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    const m = (this.mesh = new THREE.SkinnedMesh(g, cityMaterialOf())); m.receiveShadow = true; m.castShadow = true; m.boundingSphere = new THREE.Sphere(new THREE.Vector3(), D.len * 1.6); m.name = D.name; this.root = new THREE.Group(); this.root.add(all[0]); this.root.add(m); this.root.updateMatrixWorld(true); m.bind(new THREE.Skeleton(all)); parent.add(this.root);
    this.pos = this.root.position; this.yaw = 0; this.p = { ...STAND }; this.want = STAND; this.ph = 0; this.go = 0; this.t = Math.random() * 9; this.headYaw = 0; this.headPitch = 0; this.look = null;
  }
  /** pose: a named set of angles; go: metres a second; the two are blended. */
  step(dt, speed) {
    const D = this.D, p = this.p, w = this.want, k = 1 - Math.exp(-dt * 6), B = this.b; this.t += dt; for (const n in w) p[n] += (w[n] - p[n]) * k; this.go += (speed - this.go) * (1 - Math.exp(-dt * 8)); this.ph += dt * this.go / (D.leg * 1.9);
    const m = clamp(this.go / (D.leg * 2.2), 0, 1), run = clamp(this.go / (D.leg * 7) - 0.5, 0, 1), a = this.ph * PI * 2, breathe = Math.sin(this.t * 2.2) * 0.02; const leg = (u, l, U, L, o) => { const s = Math.sin(a + o), c = Math.cos(a + o); B[u].rotation.x = U + (s * (0.5 + run * 0.35)) * m; B[l].rotation.x = L + (Math.max(0, c) * 0.75 * (u[0] === 'f' ? 1 : -1)) * m; };
    leg('fuL', 'flL', p.fu, p.fl, 0); leg('fuR', 'flR', p.fu + p.split, p.fl, PI * (1 - run * 0.75)); leg('huL', 'hlL', p.hu, p.hl, PI * (0.5 + run * 0.5)); leg('huR', 'hlR', p.hu, p.hl, PI * (1.5 - run * 0.3));
    B.body.position.y = D.leg * p.y + Math.abs(Math.sin(a)) * D.leg * 0.05 * m + (run * Math.sin(a) * D.leg * 0.1); B.body.rotation.x = p.pitch + run * Math.sin(a) * 0.12; B.body.rotation.z = p.roll; B.body.scale.set(1 + breathe, 1 + breathe, 1);
    let hy = p.hy, hp = p.hp; if (this.look) { const d = v.copy(this.look).sub(this.pos), y = wrap(Math.atan2(d.x, d.z) - this.yaw); hy = clamp(y, -1.2, 1.2); hp = clamp(-Math.atan2(d.y - D.leg * 1.4, Math.hypot(d.x, d.z)), -0.7, 0.6) - p.pitch * 0.4; }
    this.headYaw += (hy - this.headYaw) * Math.min(1, dt * 5); this.headPitch += (hp - this.headPitch) * Math.min(1, dt * 5); B.neck.rotation.set(p.neck + this.headPitch * 0.3 - p.pitch * 0.5, this.headYaw * 0.5, 0); B.head.rotation.set(this.headPitch * 0.7 - p.neck * 0.6 - p.pitch * 0.4 + p.nod * Math.max(0, Math.sin(this.t * 7)) * 0.4, this.headYaw * 0.55, p.tilt);
    for (let i = 0; i < 5; i++) { const q = B['t' + i]; q.rotation.x = (i ? p.tail * 0.5 : p.base ?? p.tail) + Math.sin(this.t * (1.3 + m) - i * 0.7) * 0.07; q.rotation.y = p.curl * (i ? 0.62 : 0.5) + Math.sin(this.t * p.wag - i * 0.6) * p.swing * (i ? 0.5 : 1); }
    const f = Math.sin(this.t * 0.7) > 0.96 ? Math.sin(this.t * 30) * 0.2 : 0; B.earL.rotation.z = -p.ears + f; B.earR.rotation.z = p.ears; B.jaw.rotation.x = p.jaw;
    this.root.rotation.y = this.yaw;
  }
  walk(dt, path, sp, W) { // along points; returns true on arrival
    const q = path[0]; if (!q) return true; const dx = q.x - this.pos.x, dz = q.z - this.pos.z, d = Math.hypot(dx, dz); if (d < 0.14) { path.shift(); return !path.length; } const a = wrap(Math.atan2(dx, dz) - this.yaw); this.yaw += clamp(a, -dt * 6, dt * 6); const s = Math.min(d, sp * dt * Math.max(0.2, Math.cos(clamp(a, -1.5, 1.5)))); this.pos.x += Math.sin(this.yaw) * s; this.pos.z += Math.cos(this.yaw) * s; void W; return false;
  }
}
const pose = (o) => ({ y: 1, pitch: 0, roll: 0, fu: 0.12, fl: -0.18, hu: -0.32, hl: 0.52, split: 0, neck: 0, hy: 0, hp: 0, nod: 0, tilt: 0, tail: 0.9, base: 0.9, curl: 0, wag: 1.1, swing: 0.12, ears: 0.1, jaw: 0, ...o });
const STAND = pose({});
const CAT = {
  stand: STAND, walk: pose({ base: 1.0, tail: 0.6, swing: 0.1 }),
  sit: pose({ y: 0.86, pitch: -0.86, fu: 0.86, fl: -0.04, hu: -1.0, hl: 2.0, neck: 0.55, base: 0.72, tail: 0, curl: 0.95, swing: 0.05 }),
  loaf: pose({ y: 0.42, fu: -1.15, fl: 2.35, hu: -1.35, hl: 2.3, neck: -0.05, base: -0.12, tail: 0, curl: 1.15, swing: 0.03, ears: 0.15 }),
  sleep: pose({ y: 0.4, roll: 0.16, fu: -1.2, fl: 2.4, hu: -1.4, hl: 2.35, neck: 0.75, hy: 0.9, hp: 0.5, base: -0.12, tail: 0, curl: 1.35, swing: 0, ears: 0.3 }),
  wash: pose({ y: 0.86, pitch: -0.8, fu: 0.8, fl: -0.04, split: -1.5, hu: -1.0, hl: 1.95, neck: 0.95, hy: -0.5, hp: 0.6, nod: 1, base: 0.68, tail: 0, curl: 0.95, swing: 0.04 }),
  stretch: pose({ y: 0.82, pitch: 0.42, fu: -1.25, fl: 0.1, hu: -0.5, hl: 0.5, neck: -0.5, base: 1.0, tail: 1.1 }),
  rub: pose({ base: 1.4, tail: 0.5, swing: 0.25, wag: 4, tilt: 0.5, hp: -0.3, ears: -0.05 }),
};
const DOG = {
  stand: pose({ base: 0.7, tail: 0.4, swing: 0.25, wag: 5 }), walk: pose({ base: 0.75, tail: 0.4, swing: 0.3, wag: 6, jaw: 0.25 }), wait: pose({ base: 0.5, tail: 0.3, swing: 0.1, wag: 2 }),
  sit: pose({ y: 0.84, pitch: -0.62, fu: 0.62, fl: -0.03, hu: -1.05, hl: 1.75, neck: 0.4, base: 0.62, tail: 0.1, swing: 0.4, wag: 5, jaw: 0.2 }),
  lie: pose({ y: 0.32, fu: -1.5, fl: 0.15, hu: -1.5, hl: 2.4, neck: 0.1, base: -0.1, tail: 0, swing: 0.1 }), sleep: pose({ y: 0.32, fu: -1.5, fl: 0.15, hu: -1.5, hl: 2.4, neck: 0.85, hp: 0.1, base: -0.1, tail: 0, curl: 0.6, swing: 0, ears: 0.5 }),
};

const CATD = { name: 'cat', len: 0.36, leg: 0.21, r: 0.075, neck: 0.075, head: 0.062, tail: 0.34 }, DOGD = { name: 'dog', len: 0.58, leg: 0.4, r: 0.115, neck: 0.17, head: 0.088, tail: 0.3 };
/** Enamel over brass: seams at the joints, glass eyes, a key in the back. */
function catPart(n, k, D) {
  const coat = tint(F.paint, '#5c6470', { r: 0.42, m: 0.15 }), pale = tint(F.paint, '#e4dccb', { r: 0.4 }), H = D.head;
  if (n === 'body') { k.use(coat); k.at(0, 0, 0, 0, () => k.lathe([[0, -D.len * 0.56], [D.r * 0.6, -D.len * 0.51], [D.r * 1.02, -D.len * 0.36], [D.r * 0.92, -D.len * 0.14], [D.r * 0.76, D.len * 0.02], [D.r * 0.94, D.len * 0.26], [D.r * 0.62, D.len * 0.46], [0, D.len * 0.54]], 12), PI / 2); k.use(F.brass); for (const [z, q] of [[-0.16, 0.945], [0.14, 0.872]]) k.at(0, 0, D.len * z, 0, () => k.ring(D.r * q, 0.004, 14, 4)); k.at(0, D.r * 0.95, D.len * 0.2, PI / 2, () => { k.tube([[0, 0, 0], [0, 0.035, 0]], 0.006, 5); for (const s of [-1, 1]) k.at(s * 0.018, 0.05, 0, 0, () => k.ring(0.014, 0.0045, 8, 4)); }); }
  else if (n === 'neck') { k.use(coat); k.at(0, 0, 0, 0, () => k.lathe([[D.r * 0.72, -0.02], [D.r * 0.6, D.neck * 0.5], [D.r * 0.5, D.neck]], 10), 0.62); k.use(tint(F.cloth, '#8a4a44')); k.at(0, D.neck * 0.42, D.neck * 0.32, 0, () => k.ring(D.r * 0.66, 0.008, 12, 5), PI / 2 + 0.62); k.use(F.brass); k.ball(0, D.neck * 0.05, D.neck * 0.98, 0.011, 6); }
  else if (n === 'head') { k.use(coat); k.at(0, H * 0.15, 0, 0, () => { k.ball(0, 0, 0, H, 12, 0.88); k.use(pale); k.ball(0, -H * 0.28, H * 0.72, H * 0.42, 9, 0.75); k.use(tint(F.paint, '#3a2f2c')); k.ball(0, -H * 0.12, H * 1.1, H * 0.1, 5, 0.7); k.use(tint(F.paint, '#c9a24a', { r: 0.12 })); k.with({ glow: 28, lit: 90 }, () => { for (const s of [-1, 1]) k.ball(s * H * 0.42, H * 0.18, H * 0.76, H * 0.2, 8); }); k.use(F.black); for (const s of [-1, 1]) k.ball(s * H * 0.435, H * 0.19, H * 0.92, H * 0.085, 5, 1.5); k.use(F.steel); for (const s of [-1, 1]) for (const a of [-0.2, 0.15]) k.tube([[s * H * 0.3, -H * 0.25, H * 0.95], [s * H * 1.25, -H * (0.2 - a), H * 0.85]], 0.0012, 3); }); }
  else if (n.startsWith('ear')) { k.use(coat); const s = n === 'earL' ? 1 : -1, h = H * 1.12, w = H * 0.5; k.tri3([-w, 0, 0.008], [w, 0, 0.008], [s * w * 0.25, h, 0]); k.tri3([w, 0, -0.012], [-w, 0, -0.012], [s * w * 0.25, h, 0]); k.use(tint(F.paint, '#b98a80')); k.tri3([-w * 0.6, h * 0.08, 0.011], [w * 0.6, h * 0.08, 0.011], [s * w * 0.18, h * 0.78, 0.004]); }
  else if (n[0] === 't') { const i = +n[1], r = 0.0125 - i * 0.0009; k.use(i === 4 ? pale : coat); k.at(0, 0, 0, 0, () => k.lathe([[r, 0], [r * 0.92, D.tail / 5], ...(i === 4 ? [[0, D.tail / 5 + 0.012]] : [])], 7), -PI / 2); k.use(F.brass); if (i) k.ball(0, 0, 0, r * 1.06, 5); }
  else if (/^[fh]u/.test(n)) { k.use(coat); const L = D.leg * 0.5, h = n[0] === 'h'; k.lathe([[0.012, -L], [h ? 0.02 : 0.016, -L * 0.6], [h ? 0.036 : 0.026, -0.01], [0, 0.018]], 8); }
  else if (/^[fh]l/.test(n)) { const L = D.leg * 0.5; k.use(F.brass); k.ball(0, 0, 0, 0.0145, 6); k.use(coat); k.lathe([[0.012, -L + 0.01], [0.011, -L * 0.5], [0.0135, 0]], 7); k.use(pale); k.at(0, -L + 0.012, 0.01, 0, () => k.ball(0, 0, 0, 0.018, 7, 0.62)); }
}
function dogPart(n, k, D) {
  const coat = tint(F.paint, '#8f6444', { r: 0.5, m: 0.1 }), pale = tint(F.paint, '#ead9bb', { r: 0.5 }), dark = tint(F.paint, '#4a3024', { r: 0.6 }), H = D.head;
  if (n === 'body') { k.use(coat); k.at(0, 0, 0, 0, () => k.lathe([[0, -D.len * 0.55], [D.r * 0.72, -D.len * 0.48], [D.r * 0.92, -D.len * 0.3], [D.r * 0.8, -D.len * 0.02], [D.r * 1.12, D.len * 0.28], [D.r * 0.78, D.len * 0.5], [0, D.len * 0.55]], 12), PI / 2); k.use(F.brass); for (const z of [-0.14, 0.1]) k.at(0, 0, D.len * z, 0, () => k.ring(D.r * (z < 0 ? 0.88 : 0.96), 0.006, 14, 4)); k.at(0, D.r * 1.02, D.len * 0.22, PI / 2, () => { k.tube([[0, 0, 0], [0, 0.045, 0]], 0.008, 5); for (const s of [-1, 1]) k.at(s * 0.024, 0.065, 0, 0, () => k.ring(0.018, 0.006, 8, 4)); }); k.use(tint(F.cloth, '#6d2a2c')); k.at(0, 0, D.len * 0.02, 0, () => k.lathe([[D.r * 0.99, -0.09], [D.r * 1.06, 0.02], [D.r * 1.1, 0.1]], 14), PI / 2); }
  else if (n === 'neck') { k.use(coat); k.at(0, 0, 0, 0, () => k.lathe([[D.r * 0.82, -0.03], [D.r * 0.62, D.neck * 0.5], [D.r * 0.52, D.neck]], 10), 0.62); k.use(tint(F.cloth, '#3a4148')); k.at(0, D.neck * 0.5, D.neck * 0.36, 0, () => k.ring(D.r * 0.66, 0.013, 12, 5), PI / 2 + 0.62); k.use(F.brass); k.ball(0, D.neck * 0.2, D.neck * 0.92, 0.018, 7); }
  else if (n === 'head') { k.at(0, H * 0.2, 0, 0, () => { k.use(coat); k.ball(0, 0, 0, H, 12, 0.92); k.use(pale); k.at(0, -H * 0.2, H * 0.6, 0, () => k.lathe([[H * 0.55, 0], [H * 0.44, H * 0.6], [H * 0.36, H * 1.0], [0, H * 1.12]], 10), PI / 2); k.use(dark); k.ball(0, -H * 0.02, H * 1.66, H * 0.2, 7, 0.8); k.use(tint(F.paint, '#5b3a22', { r: 0.12 })); for (const s of [-1, 1]) k.ball(s * H * 0.45, H * 0.28, H * 0.8, H * 0.17, 7); k.use(F.white); for (const s of [-1, 1]) k.ball(s * H * 0.41, H * 0.34, H * 0.94, H * 0.05, 4); }); }
  else if (n === 'jaw') { k.use(pale); k.at(0, 0, H * 0.4, 0, () => k.lathe([[H * 0.34, 0], [H * 0.28, H * 0.6], [0, H * 0.78]], 8), PI / 2); }
  else if (n.startsWith('ear')) { k.use(dark); const s = n === 'earL' ? 1 : -1; k.at(s * H * 0.12, H * 0.1, 0, 0, () => k.rbox(s * 0.012, -H * 0.55, 0, 0.02, H * 1.2, H * 0.75, 0.009, true), 0, s * 0.35); }
  else if (n[0] === 't') { const i = +n[1], r = 0.021 - i * 0.003; k.use(i > 3 ? pale : coat); k.at(0, 0, 0, 0, () => k.lathe([[r, 0], [r * 0.86, D.tail / 5], ...(i === 4 ? [[0, D.tail / 5 + 0.016]] : [])], 7), -PI / 2); }
  else if (/^[fh]u/.test(n)) { k.use(coat); const L = D.leg * 0.5, h = n[0] === 'h'; k.lathe([[0.02, -L], [h ? 0.036 : 0.028, -L * 0.55], [h ? 0.06 : 0.046, -0.02], [0, 0.035]], 9); }
  else if (/^[fh]l/.test(n)) { const L = D.leg * 0.5; k.use(F.brass); k.ball(0, 0, 0, 0.024, 7); k.use(coat); k.lathe([[0.019, -L + 0.015], [0.018, -L * 0.5], [0.022, 0]], 8); k.use(pale); k.at(0, -L + 0.02, 0.016, 0, () => k.ball(0, 0, 0, 0.03, 8, 0.62)); }
}

/** Where the cat is to be found: [from hour, x, z, height, way it faces, what it does there]. A lifted place is jumped on to. */
const HAUNTS = [[0, -6.1, -9.9, 0, 0.8, 'sleep', 'coals'], [6, 3.0, 2.0, 0.3, 0.6, 'loaf'], [9, 10.75, 4.95, 0.46, -2.0, 'wash'], [11.5, -1.62, -14.98, 0.5, 0.3, 'sleep'], [14.5, 6.6, 12.9, 0, -2.6, 'sit'], [16.5, -8.75, -7.2, 0.46, 0.8, 'loaf'], [19, -2.2, 3.05, 0.3, -0.6, 'loaf'], [21.5, 12.9, -8.6, 0, -0.9, 'sit']];

if (typeof window !== "undefined") { window.CATP = CAT; window.DOGP = DOG; }
export class Animals {
  constructor(life) {
    this.life = life; this.G = life.G; const g = life.group;
    this.cat = new Beast(g, CATD, catPart); this.dog = new Beast(g, DOGD, dogPart); this.cat.mode = 'rest'; this.dog.mode = 'lie';
    const w = this.G.world.buildings.find((b) => b.type === 'watch'), p = this.G.world._localPos(w, 0.35, 2.15); this.kennel = { x: p.x, z: p.z, yaw: w.yaw + 0.5 }; this.birds = this.G.world.birds; this.newDay();
  }
  newDay() { const h = this._haunt(), c = this.cat; c.at = h; this._put(c, h); c.mode = 'rest'; c.t0 = 5; c.want = CAT[h[5]]; Object.assign(c.p, c.want); const d = this.dog; d.pos.set(this.kennel.x, 0, this.kennel.z); d.yaw = this.kennel.yaw; d.mode = 'lie'; d.path = null; d.want = DOG.lie; this.stroked = this.life.S.catDay === this.G.day; this.along = 0; }
  _haunt() { const h = this.G.hour, wet = this.life.wet, l = HAUNTS.filter((q) => h >= q[0]).pop() || HAUNTS[0]; if (wet || this.G.weather.snow > 0.25) return this.life.cold ? HAUNTS[0] : [0, 6.6, 12.9, 0, -2.6, 'loaf']; return l[6] === 'coals' && !this.life.cold ? HAUNTS[3] : l; }
  _put(c, h) { c.pos.set(h[1], h[3], h[2]); c.yaw = h[4]; }
  _path(a, x, z) { return this.G.world.path(new THREE.Vector3(a.pos.x, 0, a.pos.z), new THREE.Vector3(x, 0, z)); }

  /** A pigeon that means it. swoop(p): true once it has got there; then it goes, with whatever was there. */
  thief() { const B = this.birds, b = B.b.find((q, i) => i < B.mesh.count && !q.down && q.t >= 1); if (!b) return null; const T = { p: b.p, done: false, got: false, off: false, swoop(at) { if (!T.off) { T.off = true; B._fly(b, at.clone(), true); b.arc = 0.25; b.swing = 0.8; b.dur = Math.max(0.9, b.dur * 0.8); return false; } if (b.t < 0.97) return false; if (!T.got) { T.got = true; B._fly(b, B._perch(), true); b.wait = 14; b.thief = T; } return true; } }; this.crook = { b, T }; return T; }

  update(dt, ctx) {
    if (dt <= 0) return; const G = this.G, P = G.player; if (this.crook?.T.got && this.crook.b.t >= 1) { this.crook.T.done = true; this.crook = null; }
    this._birds(ctx); this._cat(dt, ctx, P); this._dog(dt, ctx, P);
  }
  /** What the pigeons mind, and where there is something to eat. */
  _birds(ctx) {
    const G = this.G, W = G.world; if (ctx.frame % 6) return; const l = (W._near ||= [{ x: 0, z: 0, r: 2.6 }]); let n = 1; const add = (x, z, r) => { const q = (l[n] ||= { x: 0, z: 0, r: 0 }); q.x = x; q.z = z; q.r = r; n++; };
    add(this.cat.pos.x, this.cat.pos.z, this.cat.mode === 'walk' ? 1.5 : 0.7); add(this.dog.pos.x, this.dog.pos.z, 1.7); let crumbs = null; for (const c of G.citizens) { if (c.doing?.a.crumbs && c.state === 'station') crumbs = c; else if (c.awake && c.state === 'walk') add(c.pos.x, c.pos.z, 0.8); } l.length = n;
    if (crumbs) { this.birds.call(crumbs.doing.s.def.to[0], crumbs.doing.s.def.to[1]); }
  }

  /* ------------------------------------------------------------ the cat */

  _cat(dt, ctx, P) {
    const c = this.cat, G = this.G, S = this.life.S, dp = Math.hypot(P.pos.x - c.pos.x, P.pos.z - c.pos.z), known = S.cat || 0; let sp = 0; c.t0 -= dt; c.look = dp < 4.5 && known > 0 || dp < 2.4 ? P.headPos(c._l ||= new THREE.Vector3()) : null; if (['sleep', 'wash'].includes(c.now) && dp > 1.6) c.look = null;
    if (c.mode === 'rest') {
      if (c.t0 <= 0) { c.t0 = 8 + Math.random() * 16; const h = c.at; c.now = Math.random() < 0.55 ? h[5] : ['loaf', 'wash', 'sit', 'sleep'][Math.floor(Math.random() * 4)]; c.want = CAT[c.now]; }
      const h = this._haunt(); if (h !== c.at && ctx.fast < 8 && c.mode === 'rest') { c.at = h; c.mode = 'up'; c.t0 = 1.7; c.want = CAT.stretch; } else if (h !== c.at) { c.at = h; this._put(c, h); }
      if (known < 2 && dp < 0.95 && P.moving === 2) this._leave(c, P);
      if (known >= 4 && this.along <= 0 && dp < 5 && P.state === 'free' && P.moving && !G.room && this.comeDay !== G.day && Math.random() < dt * 0.12) { this.comeDay = G.day; this.along = 34; c.mode = 'follow'; }
    } else if (c.mode === 'up') { if (c.t0 <= 0) { c.pos.y = 0; c.mode = 'walk'; c.path = this._path(c, c.at[1], c.at[2]); c.want = CAT.walk; } else if (c.t0 < 0.5 && c.pos.y > 0) c.pos.y = Math.max(0, c.pos.y - dt * 2.4); }
    else if (c.mode === 'walk') { sp = 0.62; const end = c.path.length === 1 && c.at[3] > 0 && c.path[0].distanceTo(v.set(c.pos.x, 0, c.pos.z)) < 0.62; if (end || c.walk(dt, c.path, sp)) { c.mode = c.at[3] > 0 && end ? 'leap' : 'rest'; c.leap = 0; c.from = c.pos.clone(); c.t0 = 1.5; c.now = 'sit'; c.want = CAT.sit; if (c.mode === 'rest') c.turn = c.at[4]; } }
    else if (c.mode === 'leap') { c.leap = Math.min(1, c.leap + dt / 0.55); const u = c.leap, h = c.at; c.pos.set(c.from.x + (h[1] - c.from.x) * u, h[3] * u + Math.sin(u * PI) * 0.24, c.from.z + (h[2] - c.from.z) * u); c.want = u < 1 ? CAT.stretch : CAT.sit; if (u >= 1) { c.mode = 'rest'; c.turn = h[4]; c.t0 = 2; } }
    else if (c.mode === 'follow') { this.along -= dt; if (c.pos.y > 0) c.pos.y = Math.max(0, c.pos.y - dt * 2.4); const y = P.body.yaw, tx = P.pos.x - Math.sin(y) * 0.75 + Math.cos(y) * 0.45, tz = P.pos.z - Math.cos(y) * 0.75 - Math.sin(y) * 0.45, d = Math.hypot(tx - c.pos.x, tz - c.pos.z); if (d > 0.5) { sp = Math.min(3.2, 0.5 + d * 1.1); c.walk(dt, [v.set(tx, 0, tz)], sp); this._keepOff(c); c.want = CAT.walk; } else c.want = P.moving ? CAT.walk : P.state === 'seated' ? CAT.loaf : CAT.sit; if (this.along <= 0 || dp > 13 || G.room) { c.mode = 'up'; c.t0 = 0.4; } }
    else if (c.mode === 'pet') { c.want = CAT.rub; c.yaw += clamp(wrap(Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z) + 0.9 - c.yaw), -dt * 2, dt * 2); if (c.t0 <= 0) { c.mode = 'rest'; c.now = 'sit'; c.want = CAT.sit; c.t0 = 6; if ((S.cat || 0) >= 4) { this.along = 30; this.comeDay = G.day; c.mode = 'follow'; } } }
    if (c.turn !== undefined && c.mode === 'rest') { const a = wrap(c.turn - c.yaw); c.yaw += clamp(a, -dt * 2, dt * 2); if (Math.abs(a) < 0.03) c.turn = undefined; }
    c.step(dt, sp);
  }
  _leave(c, P) { const p = v.set(c.pos.x - P.pos.x, 0, c.pos.z - P.pos.z).normalize().multiplyScalar(3.2).add(c.pos).clone(); this.G.world.resolve(p, 0.3); c.pos.y = 0; c.at = [this.G.hour, p.x, p.z, 0, Math.random() * 6, 'sit']; HAUNTS.shy = c.at; c.mode = 'walk'; c.path = this._path(c, p.x, p.z); c.want = CAT.walk; }
  _keepOff(b) { const p = v.set(b.pos.x, 0, b.pos.z); this.G.world.resolve(p, 0.12); b.pos.x = p.x; b.pos.z = p.z; }

  /* ------------------------------------------------------------ the dog */

  _dog(dt, ctx, P) {
    const d = this.dog, G = this.G, w = G.projects.watchC, run = G.action.lamprun.run; let who = null; // whoever has the lamp
    if (run && !G.room) who = P; else if (w && w.awake && !w.stopped && w.state !== 'rundown' && !G.world.roomAt(w.pos.x, w.pos.z) && (w.doing?.a.lamps || w.act?.kind === 'patrol' || w.doing?.trip?.over === 'carryLantern')) who = w; const down = w?.state === 'rundown' ? w : null; if (down) who = down;
    let sp = 0; d.t0 = (d.t0 || 0) - dt; d.look = null; const dp = Math.hypot(P.pos.x - d.pos.x, P.pos.z - d.pos.z);
    if (who) {
      const y = who.body.yaw, go = who.state === 'walk' || (who === P && P.moving), b = down ? 0.5 : 1.0, tx = who.pos.x - Math.sin(y) * b + Math.cos(y) * 0.4, tz = who.pos.z - Math.cos(y) * b - Math.sin(y) * 0.4, dd = Math.hypot(tx - d.pos.x, tz - d.pos.z);
      if (dd > 9) { if (!d.path || (d.t0 <= 0 && (d.t0 = 1.5))) d.path = this._path(d, tx, tz); sp = 3; d.walk(dt, d.path, sp); d.want = DOG.walk; } else if (dd > (go ? 0.35 : 0.8)) { d.path = null; sp = Math.min(4.6, 0.5 + dd * 1.5); d.walk(dt, [v.set(tx, 0, tz)], sp); this._keepOff(d); d.want = DOG.walk; } else { d.want = down ? DOG.lie : go ? DOG.walk : DOG.sit; d.look = who.body.headPos(d._l ||= new THREE.Vector3()); }
    } else {
      const K = this.kennel, dd = Math.hypot(K.x - d.pos.x, K.z - d.pos.z); if (dd > 0.4) { if (ctx.fast > 8) { d.pos.set(K.x, 0, K.z); } if (!d.path?.length) d.path = this._path(d, K.x, K.z); sp = 1.1; if (d.walk(dt, d.path, sp)) d.path = null; d.want = DOG.walk; } else { d.path = null; d.yaw += clamp(wrap(K.yaw - d.yaw), -dt * 2, dt * 2); if (d.t0 <= 0) { d.t0 = 9 + Math.random() * 14; d.want = [DOG.lie, DOG.sleep, DOG.sleep, DOG.sit][Math.floor(Math.random() * 4)]; } if (dp < 3) { d.look = P.headPos(d._l ||= new THREE.Vector3()); if (d.want === DOG.sleep) d.want = DOG.lie; } }
      if (d.petted > 0) { d.petted -= dt; d.want = DOG.sit; }
    }
    d.step(dt, sp);
  }

  /* ------------------------------------------------------------ the courier's hand */

  interactables(offer, score) {
    const G = this.G, S = this.life.S, c = this.cat, d = this.dog, P = G.player; if (G.action.lamprun.run) return;
    if (['rest', 'follow'].includes(c.mode) && c.pos.y < 0.9 && !(this.stroked && c.mode !== 'follow')) { const n = S.cat || 0, s = score(c.pos, 1.7); if (s > 0) offer(s - 0.05, { label: n < 2 ? 'Hold out a hand to the cat' : n === 3 ? 'Wind the cat’s key' : 'Stroke the cat', act: () => this._stroke(n) }); }
    if (!d.path && !(d.petted > 0) && this.dogDay !== G.day) { const s = score(d.pos, 1.7); if (s > 0) offer(s - 0.05, { label: 'Pat the dog', act: () => { this.dogDay = G.day; d.petted = 6; this.life.ilse.perform('crouchPet', 2.6, () => {}); G.sound.fx?.('cloth', { gain: 0.12 }); const w = G.projects.watchC; if (w?.awake && w.trust && w.pos.distanceTo(d.pos) < 9 && !w.chatWith) this.life.chatter.bark(w, 'Don’t encourage him. Oh, go on.'); } }); }
    void P;
  }
  _stroke(n) {
    const G = this.G, S = this.life.S, c = this.cat, P = G.player; P.body.yaw = Math.atan2(c.pos.x - P.pos.x, c.pos.z - P.pos.z); this.stroked = true; S.catDay = G.day; S.cat = Math.min(5, n + 1);
    const shy = n === 0; if (n === 3) { P.energy = Math.max(0.05, P.energy - 0.01); G.later(900, () => G.sound.click()); G.later(1500, () => G.sound.click()); }
    this.life.ilse.perform('crouchPet', n === 3 ? 3.4 : 2.6, () => { if (shy) this._leave(c, P); G.toast(['The cat looks at your hand as if you might have meant to bring something. Then it goes.', 'The cat sniffs one finger. It seems to have reached a decision, and isn’t going to tell you.', 'The cat lets you. It ticks: quick, and a bit uneven.', 'The key’s stiff. Nobody’s turned it for a good while. The cat stands very still, and then leans.', 'The cat gets up, turns round once, and comes with you.', 'The cat leans on your ankle until you nearly fall over.'][n]); });
    if (!shy) { c.mode = 'pet'; c.t0 = 4.2; }
  }
}
