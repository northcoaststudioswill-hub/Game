// Unquiet · vistas: big, cheap set pieces shared by the Stage and the scenes between fights.
// Everything here is a handful of draw calls: merged geometry, vertex colours, additive glows.
import * as THREE from './three.module.min.js';

const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const glowTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return (t = new THREE.CanvasTexture(c)); }; })();
const glowPts = (pos, col, size, op = .95) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex(), color: col, size, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false })); };

// pieces of geometry, each placed by a matrix and given a colour per vertex, merged into one mesh
function merge(parts) {
  let n = 0; const gs = parts.map(([g, m, c]) => { const q = g.index ? g.toNonIndexed() : g.clone(); q.applyMatrix4(m); n += q.attributes.position.count; return [q, c]; });
  const P = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const [q, c] of gs) { const p = q.attributes.position.array, nm = q.attributes.normal.array;
    for (let i = 0; i < q.attributes.position.count; i++) { P.set(p.subarray(i * 3, i * 3 + 3), (o + i) * 3); const k = typeof c === 'function' ? c(p[i * 3 + 1], nm[i * 3 + 1]) : c; C[(o + i) * 3] = k[0]; C[(o + i) * 3 + 1] = k[1]; C[(o + i) * 3 + 2] = k[2]; }
    o += q.attributes.position.count; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); return g;
}
const M = (x, y, z, ry = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));

/* ---------- Halcyon, whole: districts in rings around a hub, the wall, the Spire at the centre and the Seven Seats round it,
   and the Cantors' violet strings running down from the Spire's top to every seat ---------- */
export function halcyon(o = {}) {
  const R = rng(o.seed || 11), g = new THREE.Group(), parts = [], box = new THREE.BoxGeometry(1, 1, 1), lit = [];
  const shade = (base, hi) => (y, ny) => { const k = ny > .5 ? 1.5 : ny < -.5 ? .4 : .7 + Math.min(.5, Math.max(0, y) * .006); const t = Math.min(1, hi / 120) * .05; return [base[0] * k + t * .5, base[1] * k + t * .6, base[2] * k + t]; }; // taller things catch a little more of the sky
  // the districts: rings of blocks with ring roads between, thinning towards the wall
  for (let ring = 0; ring < 8; ring++) {
    const r0 = 26 + ring * 13, cnt = Math.floor(r0 * 1.5);
    for (let i = 0; i < cnt; i++) { if (R() < .12) continue; const a = i / cnt * Math.PI * 2 + R() * .02, r = r0 + R() * 7, w = 3 + R() * 4, d = 3 + R() * 5, h = (4 + R() * 12) * (1.25 - ring * .06);
      const x = Math.sin(a) * r, z = Math.cos(a) * r; parts.push([box, M(x, h / 2, z, a, w, h, d), shade([.05, .06, .08], h)]);
      if (R() < .55) { const nw = 1 + Math.floor(R() * 3); for (let k = 0; k < nw; k++) lit.push(x + (R() - .5) * w, 1 + R() * (h - 1.5), z + (R() - .5) * d); } } }
  // the wall
  const wallR = 132, seg = 96; for (let i = 0; i < seg; i++) { const a = i / seg * Math.PI * 2; parts.push([box, M(Math.sin(a) * wallR, 7, Math.cos(a) * wallR, a, wallR * 2 * Math.PI / seg + .3, 14, 3), shade([.07, .07, .08], 4)]); }
  // the Seven Seats: one round hall for each Cantor, in a ring about the Spire
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 18), seats = [];
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .3, x = Math.sin(a) * 14, z = Math.cos(a) * 14, h = 34 + (i % 3) * 7; parts.push([cyl, M(x, h / 2, z, 0, 3.4, h, 3.4), shade([.08, .07, .1], h)]); seats.push([x, h, z]); }
  // the Spire: Hollis's, taller than anything, narrowing to a needle
  parts.push([new THREE.CylinderGeometry(1.2, 5.5, 1, 20), M(0, 55, 0, 0, 1, 110, 1), shade([.09, .08, .12], 60)]); parts.push([new THREE.ConeGeometry(1.2, 22, 16), M(0, 121, 0), shade([.1, .09, .13], 120)]);
  const city = new THREE.Mesh(merge(parts), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })); g.add(city);
  // the ground, the hushed streets
  const gr = new THREE.Mesh(new THREE.CircleGeometry(170, 64), new THREE.MeshBasicMaterial({ color: 0x07080b, fog: true })); gr.rotation.x = -Math.PI / 2; g.add(gr);
  // a few windows still lit, warm and small
  g.add(glowPts(lit, 0xffc27a, 1.1, .7));
  // the strings: from the Spire's needle down to every seat, and from every seat out over the districts
  const S = []; const top = [0, 128, 0]; for (const [x, h, z] of seats) { S.push(...top, x, h, z); for (let k = 0; k < 3; k++) { const a = Math.atan2(x, z) + (k - 1) * .35, r = 40 + k * 22; S.push(x, h, z, Math.sin(a) * r, 2, Math.cos(a) * r); } }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(S), 3));
  const strings = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xa24cff, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); g.add(strings);
  g.add(glowPts([0, 132, 0, ...seats.flatMap(([x, h, z]) => [x, h + 1.5, z])], 0xb36cff, 7, .9));
  g.userData = { strings, update: t => { strings.material.opacity = .22 + Math.sin(t * 1.7) * .08; } };
  return g;
}

/* ---------- the Static with their torches: hooded, scarves of the lamp's teal over their faces, teal flames ---------- */
export function torchbearers(spots, o = {}) {
  const g = new THREE.Group(), cloth = o.cloth || [.08, .085, .09], teal = [.16, .55, .5], parts = [], poles = [], tips = [];
  const body = new THREE.CylinderGeometry(.19, .3, 1.3, 10), hood = new THREE.SphereGeometry(.18, 12, 9), scarf = new THREE.CylinderGeometry(.165, .175, .12, 12), arm = new THREE.CylinderGeometry(.05, .06, .6, 6);
  for (const [x, z, ry, s = 1] of spots) {
    const m = M(x, 0, z, ry, s, s, s);
    parts.push([body, new THREE.Matrix4().multiplyMatrices(m, M(0, .65, 0)), cloth], [hood, new THREE.Matrix4().multiplyMatrices(m, M(0, 1.48, -.02, 0, 1, 1.15, 1)), cloth],
      [scarf, new THREE.Matrix4().multiplyMatrices(m, M(0, 1.42, .015)), teal], [arm, new THREE.Matrix4().multiplyMatrices(m, M(-.2, .95, 0)), cloth]);
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = ry; p.scale.setScalar(s); g.add(p);
    const pv = new THREE.Group(); pv.position.set(.22, 1.2, .05); p.add(pv); // shoulder
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.025, .03, 1.15, 6), new THREE.MeshBasicMaterial({ color: 0x2a1e16, fog: true })); pole.position.set(0, .15, .25); pole.rotation.x = .35; pv.add(pole);
    const tip = new THREE.Object3D(); tip.position.set(0, .72, .45); pv.add(tip); poles.push(pv); tips.push(tip);
  }
  g.add(new THREE.Mesh(merge(parts), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })));
  const fl = glowPts(new Array(tips.length * 3).fill(0), 0x3fe6d4, o.flame || .9), core = glowPts(new Array(tips.length * 3).fill(0), 0xe8fffb, (o.flame || .9) * .4); g.add(fl, core);
  const v = new THREE.Vector3();
  g.userData = { tips, update(t, lift = 0) {
    poles.forEach((pv, i) => { pv.rotation.x = -.15 - lift * .9 + Math.sin(t * 1.3 + i) * .04; pv.rotation.z = Math.sin(t * .9 + i * 2) * .05; });
    g.updateMatrixWorld(true); const A = fl.geometry.attributes.position, B = core.geometry.attributes.position;
    tips.forEach((tp, i) => { tp.getWorldPosition(v); g.worldToLocal(v); const fx = Math.sin(t * 13 + i) * .02; A.setXYZ(i, v.x + fx, v.y + .05 + Math.abs(Math.sin(t * 9 + i * 3)) * .04, v.z); B.setXYZ(i, v.x + fx, v.y + .02, v.z); });
    A.needsUpdate = B.needsUpdate = true; fl.material.size = (o.flame || .9) * (1 + lift * .3); } };
  return g;
}
// a march: rows coming towards +z, a leader out front, the rest fanned behind
export function marchSpots(n = 11, spread = 1.3) { const s = []; let i = 0; for (let row = 1; i < n; row++) for (let k = 0; k < row + 1 && i < n; k++, i++) { const x = (k - row / 2) * spread * (1 + row * .08), z = -row * 1.5 - Math.random() * .3; s.push([x, z, 0, .95 + Math.random() * .1]); } return s; }

/* ---------- the Stilled, watching out of the dark: shapes with two red points where the glaze has set ---------- */
export function watchers(o = {}) {
  const R = rng(o.seed || 7), g = new THREE.Group(), P = [], parts = [], sil = new THREE.CapsuleGeometry(.24, .9, 4, 8), head = new THREE.SphereGeometry(.17, 10, 8);
  const n = o.n || 260, near = o.near || 9, far = o.far || 48, cx = o.cx || 0, cz = o.cz || -2;
  for (let i = 0; i < n; i++) { const an = (R() - .5) * Math.PI * (o.arc || 1.7) + (o.facing ?? Math.PI), d = near + R() * R() * (far - near), x = cx + Math.sin(an) * d, z = cz + Math.cos(an) * d; if (o.keepClear && o.keepClear(x, z)) continue;
    const s = .95 + R() * .15, yaw = Math.atan2(cx - x, cz - z), y = 0;
    parts.push([sil, M(x, (y + .7) * s, z, yaw, s, s, s), [.025, .03, .045]], [head, M(x, (y + 1.5) * s, z, yaw, s, s, s), [.03, .035, .05]]);
    const gap = .065 * s; for (const sd of [-1, 1]) P.push(x + Math.cos(yaw) * gap * sd + Math.sin(yaw) * .15 * s, (y + 1.52) * s, z - Math.sin(yaw) * gap * sd + Math.cos(yaw) * .15 * s); }
  g.add(new THREE.Mesh(merge(parts), new THREE.MeshBasicMaterial({ vertexColors: true, fog: true })));
  const eyes = glowPts(P, 0xff2a1a, o.eye || .16); g.add(eyes); g.userData = { eyes };
  return g;
}

/* ---------- a sky: a dome that darkens upward, with a low band of haze where the city's breath sits ---------- */
export function sky(top = [.01, .015, .03], low = [.06, .08, .12], r = 400) {
  const geo = new THREE.SphereGeometry(r, 24, 16), C = []; const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = Math.max(0, Math.min(1, p.getY(i) / r * 2.2 + .1)); C.push(low[0] + (top[0] - low[0]) * k, low[1] + (top[1] - low[1]) * k, low[2] + (top[2] - low[2]) * k); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
}
