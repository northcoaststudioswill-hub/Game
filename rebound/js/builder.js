// Geometry + collider builder. Every visible structure is created together
// with its collision so nothing looks solid but isn't (or vice versa).
// Static meshes are merged per material at the end for mobile-friendly draw calls.
import THREE from './three.js';
import { toon } from './materials.js';
import * as TXB from './textures.js';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(1, 1, 1), _p = new THREE.Vector3(), _e = new THREE.Euler();

export function boxGeo(w, h, d, uvS = 4, uvS2) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv; const v = uvS2 || uvS;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k;
    uv.setXY(i, uv.getX(i) * dims[f][0] / uvS, uv.getY(i) * dims[f][1] / (f === 2 || f === 3 ? uvS : v));
  }
  return g;
}

// Ramp geometry in local space: width along x (±hx), uphill along +z (±hz).
export function rampGeo(hx, hz, y0, y1, profile = 'linear', segs = 16, uvS = 3, base = y0) {
  const d = hz * 2, H = y1 - y0, R = (d * d + H * H) / (2 * H);
  const h = (u) => {
    if (profile === 'quarter') { const uu = u * d; return y0 + R - Math.sqrt(Math.max(0, R * R - uu * uu)); }
    return y0 + H * u;
  };
  const n = profile === 'quarter' ? segs : 1;
  const pos = [], uv = [], idx = [];
  const quad = (a, b, c, e) => { idx.push(a, b, c, a, c, e); };
  // top surface
  let arc = 0, prev = null;
  for (let i = 0; i <= n; i++) {
    const u = i / n, z = -hz + u * d, y = h(u);
    if (prev) arc += Math.hypot(z - prev[0], y - prev[1]); prev = [z, y];
    pos.push(-hx, y, z, hx, y, z); uv.push(0, arc / uvS, (hx * 2) / uvS, arc / uvS);
  }
  for (let i = 0; i < n; i++) { const a = i * 2; quad(a, a + 2, a + 3, a + 1); }
  // sides
  for (const sx of [-1, 1]) {
    const start = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const u = i / n, z = -hz + u * d, y = h(u);
      pos.push(sx * hx, base, z, sx * hx, y, z); uv.push(z / uvS, base / uvS, z / uvS, y / uvS);
    }
    for (let i = 0; i < n; i++) {
      const a = start + i * 2;
      if (sx > 0) quad(a, a + 2, a + 3, a + 1); else quad(a, a + 1, a + 3, a + 2);
    }
  }
  // back
  const b = pos.length / 3;
  pos.push(-hx, base, hz, hx, base, hz, hx, y1, hz, -hx, y1, hz);
  uv.push(0, 0, hx * 2 / uvS, 0, hx * 2 / uvS, (y1 - base) / uvS, 0, (y1 - base) / uvS);
  quad(b, b + 1, b + 2, b + 3);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function toIndexed(g) {
  if (g.index) return g;
  const n = g.attributes.position.count; const a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i;
  g.setIndex(new THREE.BufferAttribute(a, 1));
  return g;
}

export function mergeGeos(list) {
  let nv = 0, ni = 0;
  for (const g of list) { toIndexed(g); nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  let vo = 0, io = 0;
  for (const g of list) {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    pos.set(P.array.subarray(0, P.count * 3), vo * 3);
    if (N) nor.set(N.array.subarray(0, N.count * 3), vo * 3);
    if (U) uv.set(U.array.subarray(0, U.count * 2), vo * 2);
    const I = g.index.array;
    for (let i = 0; i < g.index.count; i++) idx[io + i] = I[i] + vo;
    vo += P.count; io += g.index.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere(); out.computeBoundingBox();
  return out;
}

// Bake a rigid model: merge every mesh under root (except SkinnedMeshes and anything in or under
// a `keep` node, which still animates) into one mesh per material, in root's local space.
// Cuts draw calls (and shadow-pass calls) for props, NPCs and enemies to a handful each.
const _inv = new THREE.Matrix4(), _rel = new THREE.Matrix4();
export function bakeGroup(root, keep = []) {
  const keepSet = new Set(keep.filter(Boolean));
  root.updateMatrixWorld(true);
  _inv.copy(root.matrixWorld).invert();
  const buckets = new Map(), victims = [];
  const visit = (o) => {
    if (keepSet.has(o)) return;
    if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && o.geometry?.attributes.position) {
      const g = o.geometry.clone();
      _rel.multiplyMatrices(_inv, o.matrixWorld); g.applyMatrix4(_rel);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.normal) g.computeVertexNormals();
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
      let b = buckets.get(o.material); if (!b) { b = { list: [], cast: false, recv: false }; buckets.set(o.material, b); }
      b.list.push(g); b.cast ||= o.castShadow; b.recv ||= o.receiveShadow;
      victims.push(o);
    }
    for (const c of o.children) visit(c);
  };
  for (const c of root.children) visit(c);
  // detach baked meshes but keep any kept descendants attached to their (now empty) parents
  for (const v of victims) {
    const kids = v.children.filter((c) => keepSet.has(c) || [...keepSet].some((k) => { let p = k.parent; while (p) { if (p === c) return true; p = p.parent; } return false; }));
    if (kids.length) { v.visible = true; v.material = INVISIBLE; v.castShadow = false; v.geometry = EMPTY; } else v.parent?.remove(v);
  }
  for (const [mat, b] of buckets) {
    const m = new THREE.Mesh(mergeGeos(b.list), mat); m.castShadow = b.cast; m.receiveShadow = b.recv;
    for (const g of b.list) g.dispose();
    root.add(m);
  }
  return root;
}
const INVISIBLE = new THREE.MeshBasicMaterial({ visible: false });
// skate-ramp framing (a ramp material with userData.frame gets it): a steel kick plate where the ramp meets
// the ground, and dark 2x4 trim along both edges of the riding surface
let FRAME = null, RAIL = null;
// the shared grind-rail steel (js/textures.js 'rail': polished on top)
export const railMaterial = () => RAIL || (RAIL = toon(0xffffff, { map: TXB.get('rail') }));
const FLANGE = new THREE.CylinderGeometry(0.1, 0.11, 0.024, 6, 1, true);
const frameMats = () => {
  if (FRAME) return FRAME;
  FRAME = { plate: toon(0xb4bac2, { cache: false }), trim: toon(0x3a2c26, { cache: false }), cap: toon(0x7d858f, { cache: false }) };
  for (const m of Object.values(FRAME)) m.userData.noShadow = true; // flat and thin: a shadow pass for them buys nothing
  return FRAME;
};
const EMPTY = new THREE.BufferGeometry();
// every upright thin part any Builder has made (see add)
export const POLES = [];

export class Builder {
  constructor(scene, cw) {
    this.scene = scene; this.cw = cw;
    this.buckets = new Map();
    this.root = new THREE.Group(); scene.add(this.root);
  }
  add(geo, mat, x = 0, y = 0, z = 0, yaw = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    _e.set(rx, yaw, rz, 'YXZ'); _q.setFromEuler(_e); _p.set(x, y, z); _s.set(sx, sy, sz);
    _m.compose(_p, _q, _s);
    const g = geo.clone(); g.applyMatrix4(_m);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.normal) g.computeVertexNormals();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    let b = this.buckets.get(mat); if (!b) { b = []; this.buckets.set(mat, b); }
    b.push(g);
    // upright thin parts (posts, poles, masts): js/poles.js gives the free-standing ones a collider
    if (geo.type === 'CylinderGeometry' || geo.type === 'BoxGeometry') {
      g.computeBoundingBox(); const bb = g.boundingBox, w = bb.max.x - bb.min.x, d = bb.max.z - bb.min.z, h = bb.max.y - bb.min.y;
      if (h >= 1.3 && w <= 0.7 && d <= 0.7 && w >= 0.03 && d >= 0.03) POLES.push(bb.clone());
    }
    if (globalThis.__qaParts) { g.computeBoundingBox(); globalThis.__qaParts.push({ box: g.boundingBox.clone(), mat: mat.name || mat.uuid.slice(0, 4), stack: new Error().stack.split('\n').slice(2, 4).map((l) => l.trim().replace(/^at /, '').replace(/https?:\/\/[^/]+/, '')).join(' < ') }); } // QA bots only
    return g;
  }
  // Solid box: x,z centre; y0 bottom; w (x), h, d (z); yaw.
  box(x, y0, z, w, h, d, mat, o = {}) {
    if (mat) this.add(boxGeo(w, h, d, o.uv || 4, o.uv2), mat, x, y0 + h / 2, z, o.yaw || 0);
    if (o.collide === false) return null;
    return this.cw.add({ type: 'box', x, z, y0, y1: y0 + h, hx: w / 2, hz: d / 2, yaw: o.yaw || 0, tags: o.tags || {} });
  }
  // box from min/max extents (axis aligned)
  aabb(x0, x1, y0, y1, z0, z1, mat, o = {}) { return this.box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, mat, o); }
  ramp(x, z, hx, hz, y0, y1, yaw, mat, o = {}) {
    if (mat) this.add(rampGeo(hx, hz, y0, y1, o.profile || 'linear', 18, o.uv || 3, o.base ?? y0), mat, x, 0, z, yaw);
    if (mat?.userData.frame && o.frame !== false && hx >= 0.5 && y1 > y0) this.rampFrame(x, z, hx, hz, y0, y1, yaw, o.profile || 'linear');
    const c = this.cw.add({ type: 'ramp', x, z, y0, y1, hx, hz, yaw, profile: o.profile || 'linear', tags: o.tags || {} });
    if (o.profile === 'quarter' && o.coping !== false) {
      // grindable coping along the lip
      const [ax, az] = c.dirToWorld(-hx + 0.2, hz), [bx, bz] = c.dirToWorld(hx - 0.2, hz);
      this.rail([new THREE.Vector3(x + ax, y1 + 0.04, z + az), new THREE.Vector3(x + bx, y1 + 0.04, z + bz)], { posts: false, r: 0.06, name: 'Coping' });
    }
    return c;
  }
  rampFrame(x, z, hx, hz, y0, y1, yaw, profile) {
    const F = frameMats(), d = hz * 2, H = y1 - y0, R = (d * d + H * H) / (2 * H);
    const h = (u) => profile === 'quarter' ? y0 + R - Math.sqrt(Math.max(0, R * R - (u * d) ** 2)) : y0 + H * u;
    // the kick plate: 0.35 m of steel up the start of the ramp
    const L = Math.min(0.35, d * 0.3), u1 = L / d, dy = h(u1) - y0, ang = Math.atan2(dy, L), len = Math.hypot(L, dy);
    const pg = new THREE.BoxGeometry(hx * 2 - 0.04, 0.014, len).rotateX(-ang).translate(0, y0 + dy / 2 + 0.009, -hz + L / 2);
    this.add(pg, F.plate, x, 0, z, yaw);
    // trim: a dark strip up each edge of the riding surface, following the profile
    const n = profile === 'quarter' ? 9 : 1, parts = [];
    for (const sx of [-1, 1]) for (let i = 0; i < n; i++) {
      const ua = i / n, ub = (i + 1) / n, za = -hz + ua * d, zb = -hz + ub * d, ya = h(ua), yb = h(ub);
      const sl = Math.hypot(zb - za, yb - ya); if (sl < 0.01) continue;
      parts.push(new THREE.BoxGeometry(0.09, 0.03, sl + 0.02).rotateX(-Math.atan2(yb - ya, zb - za)).translate(sx * (hx - 0.045), (ya + yb) / 2 + 0.012, (za + zb) / 2));
    }
    if (parts.length) { const tg = mergeGeos(parts); this.add(tg, F.trim, x, 0, z, yaw); for (const g of parts) g.dispose(); }
  }
  cyl(x, y0, z, r, h, mat, o = {}) {
    if (mat) this.add(new THREE.CylinderGeometry(o.rTop ?? r, r, h, o.seg || 20, 1, !!o.open), mat, x, y0 + h / 2, z);
    if (o.collide === false) return null;
    return this.cw.add({ type: 'cyl', x, z, y0, y1: y0 + h, r: o.cr || r, tags: o.tags || {} });
  }
  // Grind rail with a visible pipe and optional posts down to the ground below.
  rail(points, o = {}) {
    const r = o.r ?? 0.05;
    const mat = o.mat || this.railMat;
    for (let i = 0; i < points.length - 1 + (o.loop ? 1 : 0); i++) {
      const a = points[i], b = points[(i + 1) % points.length];
      const len = a.distanceTo(b);
      const g = new THREE.CylinderGeometry(r, r, len, 8, 1, true);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a).normalize();
      _q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      // turn the pipe on its axis so u = 0 (the polished grind strip in the rail texture) is on top
      const ex = new THREE.Vector3(1, 0, 0).applyQuaternion(_q), ez = new THREE.Vector3(0, 0, 1).applyQuaternion(_q);
      g.rotateY(Math.atan2(ex.y, ez.y));
      _m.compose(mid, _q, _s.set(1, 1, 1));
      g.applyMatrix4(_m);
      let bk = this.buckets.get(mat); if (!bk) { bk = []; this.buckets.set(mat, bk); }
      bk.push(g);
    }
    // round caps on the two open ends of a free-standing rail (ledges and copings end in walls)
    if (!o.loop && o.posts !== false && r >= 0.03) for (const i of [0, points.length - 1]) {
      const p = points[i]; const cg = new THREE.SphereGeometry(r * 1.02, 8, 4); cg.translate(p.x, p.y, p.z);
      let bk = this.buckets.get(mat); if (!bk) { bk = []; this.buckets.set(mat, bk); } bk.push(cg);
    }
    if (o.posts !== false) {
      const step = o.postStep || 2.5;
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i], b = points[i + 1], len = a.distanceTo(b);
        const n = Math.max(1, Math.round(len / step));
        for (let k = 0; k <= n; k++) {
          if (k === n && i < points.length - 2) continue;
          const p = a.clone().lerp(b, k / n);
          const gy = o.postBase ?? this.cw.baseGround(p.x, p.z);
          const h = p.y - gy; if (h < 0.05) continue;
          this.add(new THREE.CylinderGeometry(0.042, 0.042, h, 6), o.postMat || mat, p.x, gy + h / 2, p.z);
          const end = (i === 0 && k === 0) || (i === points.length - 2 && k === n);
          if (end) this.add(FLANGE, frameMats().cap, p.x, gy + 0.012, p.z); // bolted foot plates on the end posts
        }
      }
    }
    return this.cw.addRail(points, { loop: o.loop, name: o.name, tags: o.tags });
  }
  // Merge per material AND per district: the districts sit 800 m apart, past the camera's 600 m far
  // plane, so a mesh that only holds one district's pieces is culled (camera and shadow pass) everywhere
  // else. One mesh spanning all four (radius 1.5 km) was drawn, and shadow-cast, from anywhere.
  finish(shadows = true) {
    const meshes = [];
    const region = (g) => { g.computeBoundingBox(); const x = (g.boundingBox.min.x + g.boundingBox.max.x) / 2; return x > 2600 ? 6 : x > 1300 ? 2 : x > 500 ? 1 : x < -2000 ? 5 : x < -1300 ? 4 : x < -500 ? 3 : 0; };
    for (const [mat, all] of this.buckets) {
      const parts = [[], [], [], [], [], [], []];
      for (const g of all) parts[region(g)].push(g);
      // the city's heavy meshes (every parked car's tyres, say) go in six areas, so what's behind the camera isn't drawn
      const tri = (l) => l.reduce((a, g) => a + (g.index ? g.index.count : g.attributes.position.count) / 3, 0), city = parts[0]; if (tri(city) > 2400) { const cell = [[], [], [], [], [], []]; for (const g of city) { const b = g.boundingBox, x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2; cell[(x < -45 ? 0 : x < 48 ? 1 : 2) + (z < 0 ? 0 : 3)].push(g); } parts.splice(0, 1, ...cell); }
      for (const list of parts) {
        if (!list.length) continue;
        const geo = mergeGeos(list); geo.computeBoundingSphere();
        const m = new THREE.Mesh(geo, mat);
        m.castShadow = shadows && !mat.transparent && !mat.userData.noShadow; m.receiveShadow = true;
        m.matrixAutoUpdate = false; m.updateMatrix();
        this.root.add(m); meshes.push(m);
      }
      for (const g of all) g.dispose();
    }
    this.buckets.clear();
    return meshes;
  }
}
