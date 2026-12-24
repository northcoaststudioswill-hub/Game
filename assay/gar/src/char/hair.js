// Hair the way an animated-film character's hair is modelled: a close scalp mass, and over it
// broad sculpted locks, each a clean swept form (a lens in section with a ridge along it, wide
// at the root and running to a point), laid in overlapping rows along a flow like shingles.
// The locks are built as surfaces directly, not carved from a field, so every edge is crisp and
// every one can be designed. Styles are recipes of rows, flow and length, not hand-placed spikes.
import * as THREE from 'three';
import { ellipsoid, cone, smin, smax, mesh as surfaceNets, bakeAO } from '../core/sdf.js';
import { Baked } from './baked.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

// deterministic random per character
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// the scalp shell, head-local units (see headSculpt): kept in step with the skull there
export const CAP = { c: [0, 0.118, -0.021], r: [0.0815, 0.0965, 0.1055] };
const R0 = 0.095;      // the shell's mean radius, to turn a height above it into a radius factor

const plain = (m, ao) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3)); if (ao) g.setAttribute('ao', new THREE.BufferAttribute(ao, 1)); g.setIndex(new THREE.BufferAttribute(m.idx, 1)); return g; };
export function buildHair(def, J, hs, mat, opts = {}) {
  const h = def.hair, s = hs.s, O = J.head, q = opts.quality ?? 1, nar = def.face.narrow ?? 1;
  const group = new THREE.Group();
  const rand = rng(h.seed || 7);
  const capC = V(...CAP.c), capR = V(CAP.r[0] * nar, CAP.r[1], CAP.r[2]);
  const P = (v) => [O[0] + v.x * s, O[1] + v.y * s, O[2] + v.z * s];
  // point on the shell by spherical angles (th: around, 0 = front, + = character's left; ph: from the crown)
  const onCap = (th, ph) => {
    const d = V(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th));
    return { p: V(capC.x + d.x * capR.x, capC.y + d.y * capR.y, capC.z + d.z * capR.z), n: V(d.x / capR.x, d.y / capR.y, d.z / capR.z).normalize() };
  };
  const shellR = (p) => V((p.x - capC.x) / capR.x, (p.y - capC.y) / capR.y, (p.z - capC.z) / capR.z).length();
  const shellN = (p) => V((p.x - capC.x) / capR.x ** 2, (p.y - capC.y) / capR.y ** 2, (p.z - capC.z) / capR.z ** 2).normalize();
  const toR = (p, r) => capC.clone().add(p.clone().sub(capC).multiplyScalar(r / shellR(p)));
  const headD = (p) => hs.S.d(O[0] + p.x * s, O[1] + p.y * s, O[2] + p.z * s) / s;

  const vol = 1.0 + (h.volume ?? 0) * 0.05;

  // ---- the scalp mass: close to the skull, cut back to the hairline, clear of the ears
  const hl = h.line ?? 0;
  const cap = ellipsoid(P(capC), [capR.x * s * vol, capR.y * s * vol, capR.z * s * vol]);
  const face = ellipsoid(P(V(0, 0.07, 0.1)), [0.073 * s, (0.083 - hl * 0.02) * s, 0.1 * s]);
  const nape = ellipsoid(P(V(0, -0.02, -0.02)), [0.1 * s, 0.08 * s, 0.12 * s]);
  const ears = [-1, 1].map(k => ellipsoid(P(V(k * 0.08 * nar, 0.06, -0.006)), [0.03 * s, 0.038 * s, 0.034 * s]));
  const mass = (MASS[h.style] || []).map(([c, r, rot, k]) => [ellipsoid(P(V(c[0] * (c[0] ? (h.part ?? -1) : 1), c[1], c[2])), r.map(v => v * s), rot && rot.map((a, i) => i === 2 ? a * (h.part ?? -1) : a)), k * s]);
  // how far the mass has sunk toward the scalp at a point, from its distance to the hairline cuts
  const thin = (fd, nd) => 0.0075 * (1 - Math.min(1, Math.max(0, Math.min(fd, nd) / (0.03 * s))));
  const low = h.style === 'crop' && h.cut !== 'mop' ? (y) => 0.0035 * ss((0.1 - y) / 0.06) : () => 0;   // cut closer toward the neck
  const sunk = (p) => { const m = P(p), fd = face.d(m[0], m[1], m[2]), nd = nape.d(m[0], m[1], m[2]); return thin(Math.abs(fd), Math.abs(nd)) + low(p.y); };
  // a pinned knot is wound: strands coil in to its middle, and the grooves between them are cut into it
  const KN = h.style === 'pinned' ? { c: P(V(0, 0.075, -0.112)), ay: -0.24, az: -0.97 } : null;
  const wound = (x, y, z) => {
    if (!KN) return null; const dx = (x - KN.c[0]) / s, dy = (y - KN.c[1]) / s, dz = (z - KN.c[2]) / s, o = dy * KN.ay + dz * KN.az; if (o < -0.012 || dx * dx + dy * dy + dz * dz > 0.0027) return null;
    const up = dy * -KN.az + dz * KN.ay, r = Math.hypot(dx, up), a = Math.atan2(up, dx), f = a * 3 + r * 210 + 0.6, g = Math.pow(Math.abs(Math.sin(f / 2)), 0.6), k = ss((o + 0.012) / 0.014);
    return { g: 1 - (1 - g) * k, f, a, r, k };
  };
  const capD = (x, y, z) => {
    let d = cap.d(x, y, z);
    // toward the hairline the mass thins away into the scalp, so hair grows out of the head instead of sitting on it like a cap
    const fd = face.d(x, y, z), nd = nape.d(x, y, z);
    d += (thin(fd, nd) + low((y - O[1]) / s)) * s;
    d = smax(smax(d, -fd, 0.01 * s), -nd, 0.018 * s);
    for (const e of ears) d = smax(d, -e.d(x, y, z), 0.012 * s);
    for (const [e, k] of mass) d = smin(d, e.d(x, y, z), k);
    { const w = wound(x, y, z); if (w) d += (1 - w.g) * 0.0042 * s; }
    return d;
  };
  // where the hair actually begins at each angle round the head, read off the scalp mass
  const hlCache = new Map();
  const hairline = (th) => {
    let a = th % (2 * Math.PI); if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI;
    const key = Math.round(a * 40); if (hlCache.has(key)) return hlCache.get(key);
    let ph = 0.7;
    for (; ph < 2.7; ph += 0.02) { const m = P(toR(onCap(a, ph).p, vol - 0.01)); if (capD(m[0], m[1], m[2]) > 0.001 * s) break; }
    hlCache.set(key, ph - 0.02); return ph - 0.02;
  };
  // the true edge: where the mass meets the skin of the forehead (hairline() above stops short of it, which suits a tip but not a root)
  const edge = (th) => {
    let ph = hairline(th);
    for (let k = 0; k < 30; k++, ph += 0.02) {
      const p = toR(onCap(th, ph + 0.02).p, 0.8), n = shellN(p); for (let i = 0; i < 24; i++) { const d = headD(p); if (d > 0.0008) break; p.addScaledVector(n, Math.max(0.0006, 0.0009 - d)); }
      const m = P(p); if (capD(m[0], m[1], m[2]) > 0) break;
    }
    return ph;
  };
  const locks = [];
  if (!h.hood) (STYLES[h.style] || STYLES.swept)(locks, { rand, h, def, hairline, edge });
  const base = new THREE.Color(h.color), streak = new THREE.Color(h.streak || h.color);
  const pos = [], nrm = [], col = [], strand = [], along = [], ao = [], uv = [], idx = [];
  let capVerts = 0;
  {
    const cb = [P(V(capC.x - capR.x * 1.25, capC.y - capR.y * 1.25, capC.z - capR.z * 1.3)), P(V(capC.x + capR.x * 1.25, capC.y + capR.y * 1.25, capC.z + capR.z * 1.2))];
    const cg = Baked.geo('scalp', () => { const m = surfaceNets(capD, [cb[0][0], cb[0][1], cb[0][2], cb[1][0], cb[1][1], cb[1][2]], 0.0034 * s / Math.sqrt(q)); return plain(m, bakeAO(capD, m.pos, m.nrm, 0.006 * s)); });
    const m = { pos: cg.attributes.position.array, nrm: cg.attributes.normal.array, idx: cg.index.array }, cao = cg.attributes.ao.array, n = m.pos.length / 3, under = base.clone().multiplyScalar(0.9);
    const flow = V((h.part ?? -1) * 0.3, -0.25, -1).normalize(), nv = V(), tv = V();
    for (let v = 0; v < n; v++) {
      pos.push(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]); nrm.push(m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]);
      nv.fromArray(m.nrm, v * 3); tv.copy(flow).addScaledVector(nv, -flow.dot(nv)).normalize();
      const w = wound(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]);
      if (w) { const ca = -Math.sin(w.a), sa = Math.cos(w.a); tv.set(ca, sa * -KN.az, sa * KN.ay).addScaledVector(nv, -(nv.x * ca + nv.y * sa * -KN.az + nv.z * sa * KN.ay)).normalize(); const t = 0.9 + (0.72 + 0.34 * w.g - 0.9) * w.k; strand.push(tv.x, tv.y, tv.z); col.push(base.r * t, base.g * t, base.b * t); along.push(0.3 + 0.25 * w.k); ao.push(cao[v] * (0.8 + 0.2 * w.k)); uv.push(40 + w.f * 0.75, w.a); continue; }
      strand.push(tv.x, tv.y, tv.z); col.push(under.r, under.g, under.b); along.push(0.3); ao.push(cao[v] * 0.8);
      uv.push(-((m.pos[v * 3] - O[0]) / s * 9 + 40), (m.pos[v * 3 + 1] - O[1]) / s * 2);   // negative: the scalp carries no drawn strand lines
    }
    for (let i = 0; i < m.idx.length; i++) idx.push(m.idx[i]);
    capVerts = n;
  }

  // ---- the locks
  const RINGS = Math.max(8, Math.round(18 * Math.sqrt(q))), TOP = 7, BOT = 4, RING = TOP + BOT;
  let li = 0;
  for (const L of locks) {
    li++;
    const lift = L.lift || [0, 0.006, 0.004], hAt = (t) => t < 0.45 ? lift[0] + (lift[1] - lift[0]) * ss(t / 0.45) : lift[1] + (lift[2] - lift[1]) * ss((t - 0.45) / 0.55);
    // from its root to where its tip lies, the lock runs over the head along a great arc, bowed
    // to one side if asked, standing off the shell by its lift
    const dOf = ([th, ph]) => V(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th));
    const d0 = dOf(L.a), d1 = dOf(L.b), ang = d0.angleTo(d1), axis = V().crossVectors(d0, d1).normalize();
    const NA = 12, pts = [], stuck = [];
    const clearOf = (p, hgt) => { for (let k = 0; k < 3; k++) { const d = headD(p), clear = 0.003 + hgt * 0.3; if (d < clear) p.addScaledVector(shellN(p), clear - d); } return p; };
    for (let i = 0; i <= NA; i++) {
      const t = i / NA;
      let d;
      if (L.comb) {   // combed: a straight line on the scalp as seen from above the crown, so hair drawn back goes over the top
        const ax = L.a[1] * Math.sin(L.a[0]), az = L.a[1] * Math.cos(L.a[0]), bx = L.b[1] * Math.sin(L.b[0]), bz = L.b[1] * Math.cos(L.b[0]);
        const cx = ax + (bx - ax) * t, cz = az + (bz - az) * t;
        d = dOf([Math.atan2(cx, cz), Math.max(0.02, Math.hypot(cx, cz))]).addScaledVector(axis, (L.bow ?? 0) * Math.sin(Math.PI * t)).normalize();
      } else d = d0.clone().applyAxisAngle(axis, ang * t).addScaledVector(axis, (L.bow ?? 0) * Math.sin(Math.PI * t)).normalize();
      const r = vol + hAt(t) / R0;
      // a lock lies on the mass, and the mass thins toward the hairline: the lock goes down with it
      const lp = V(capC.x + d.x * capR.x * r, capC.y + d.y * capR.y * r, capC.z + d.z * capR.z * r);
      lp.addScaledVector(shellN(lp), -sunk(lp) * Math.min(1, Math.max(0, 1.3 - hAt(t) / 0.01)));   // (a lock that stands off the head, a fringe, keeps its height)
      pts.push(clearOf(lp, hAt(t))); stuck.push(1);
    }
    if (L.ext) {   // past its arc the lock hangs free: a tail, a temple lock, a tip that falls
      const n = Math.max(2, Math.round(L.ext.len / 0.012)), step = L.ext.len / n;
      const dir = pts[NA].clone().sub(pts[NA - 1]).normalize(); let p = pts[NA];
      if (L.ext.dir) dir.lerp(L.ext.dir.clone().normalize(), 0.6).normalize();
      for (let i = 1; i <= n; i++) {
        dir.y -= (L.ext.fall ?? 0.25); if (L.ext.out) dir.addScaledVector(shellN(p), L.ext.out); dir.normalize();
        p = clearOf(p.clone().addScaledVector(dir, step), 0.004); pts.push(p); stuck.push(0);
      }
    }
    const steps = pts.length - 1;
    const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const W = L.w, pw = L.taper ?? 1.5, ridge = (L.ridge ?? (rand() - 0.5) * 0.5), seedU = li * 4;
    const rw = L.rw ?? 0.86, rt = L.root ?? 0.25;   // how wide and how thick the lock is where it leaves the scalp
    const wAt = (t) => W * (t < 0.2 ? rw + (1 - rw) * ss(t / 0.2) : 1 - Math.pow((t - 0.2) / 0.8, pw)) + 0.0005;
    const RN = L.rings ? Math.max(6, Math.round(L.rings * Math.sqrt(q / 0.7))) : RINGS;
    const c0 = pos.length / 3, shade = 0.9 + rand() * 0.2;
    const lc = (L.streak ? streak : base).clone().multiplyScalar(L.streak ? 1 : shade * (L.tone ?? 1));
    let flip = false;
    for (let r = 0; r <= RN; r++) {
      const t = r / RN, c = curve.getPoint(t), tan = curve.getTangent(t);
      const n0 = shellN(c), side = V().crossVectors(tan, n0).normalize(), n = V().crossVectors(side, tan).normalize();
      const w = wAt(t), T = (L.flat ?? 0.4) * (w * 0.75 + W * 0.25) * (rt + (1 - rt) * ss(t / (rt < 0.1 ? 0.2 : 0.1))) * (1 - ss((t - 0.86) / 0.14) * 0.85);
      const wrap = stuck[Math.min(steps, Math.round(t * steps))], rc = shellR(c);
      // a lock thrown up off the head has body under it: its underside goes down to the mass, or the sky showed between the two
      let under = 0; if (wrap) { const m = P(c), gap = capD(m[0], m[1], m[2]) / s; if (gap > 0.003 && gap < 0.034) { const q0 = P(c.clone().addScaledVector(n, -gap - 0.003)); if (capD(q0[0], q0[1], q0[2]) < 0.002 * s) under = gap + 0.003; } }
      for (let j = 0; j < RING; j++) {
        const top = j < TOP, u = top ? -1 + 2 * j / (TOP - 1) : 1 - 2 * (j - TOP + 1) / (BOT + 1);
        let qv = c.clone().addScaledVector(side, u * w), nq = n;
        if (wrap) { qv = toR(qv, rc); nq = shellN(qv); }
        const ur = u < ridge ? (u - ridge) / (1 + ridge) : (u - ridge) / (1 - ridge);
        const hgt = top ? T * (1 - Math.pow(Math.abs(ur), 1.25)) : -Math.max(T * 0.3 * (1 - u * u), under * (1 - u * u * u * u));
        qv.addScaledVector(nq, hgt);
        const m = P(qv); pos.push(m[0], m[1], m[2]); nrm.push(nq.x, nq.y, nq.z);
        strand.push(tan.x, tan.y, tan.z); col.push(lc.r, lc.g, lc.b); along.push(0.15 + t * 0.85);
        ao.push(top ? 1 - 0.3 * u * u * u * u - 0.25 * (1 - ss(t / 0.12)) : 0.5);
        uv.push(seedU + (top ? 0.02 + (u * 0.5 + 0.5) * 0.96 : 2.5), t);
      }
      if (r === 2) {   // which way round is outward: settle the winding from one face on the top
        const a = c0 + RING + 3, b = c0 + RING + 4, d = c0 + RING * 2 + 3;
        const A = V(pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]), B = V(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]), D = V(pos[d * 3], pos[d * 3 + 1], pos[d * 3 + 2]);
        flip = V().crossVectors(B.sub(A), D.sub(A)).dot(n) < 0;
      }
    }
    for (let r = 0; r < RN; r++) for (let j = 0; j < RING; j++) {
      const a = c0 + r * RING + j, b = c0 + r * RING + (j + 1) % RING, c = a + RING, d = b + RING;
      if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
    }
    for (let j = 1; j < RING - 1; j++) if (flip) idx.push(c0, c0 + j, c0 + j + 1); else idx.push(c0, c0 + j + 1, c0 + j);   // the root is closed: an open end reads as a black slit
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setIndex(idx);
  // the locks' normals come from their own surfaces; the scalp keeps its sculpted ones
  {
    const keep = Float32Array.from(nrm); g.computeVertexNormals();
    const na = g.attributes.normal.array;
    for (let i = 0; i < capVerts * 3; i++) na[i] = keep[i];
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('strand', new THREE.Float32BufferAttribute(strand, 3));
  g.setAttribute('along', new THREE.Float32BufferAttribute(along, 1));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('ao', new THREE.Float32BufferAttribute(ao, 1));
  const hm = new THREE.Mesh(g, mat.hairM || mat.hairS);
  hm.name = 'hair';
  group.add(hm);
  // the band: a slim gilt circlet round the head, under the hair at the brow
  if (h.band) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const th = i / 48 * Math.PI * 2;
      // it lies on the skin: across the brow in the open, under the hair everywhere else
      const { p, n: nn } = onCap(th, (h.bandAt ?? 1.44) - 0.1 * Math.cos(th));
      const pp = capC.clone().add(p.sub(capC).multiplyScalar(0.86));
      for (let k = 0; k < 8; k++) { const d = headD(pp); if (d < 0.0018) pp.addScaledVector(nn, 0.0018 - d); }
      pts.push(V(...P(pp)));
    }
    const bg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, 0.0028 * s, 6, true);
    bg.setAttribute('ao', new THREE.Float32BufferAttribute(new Array(bg.attributes.position.count).fill(1), 1));
    const band = new THREE.Mesh(bg, mat.gilt);
    band.name = 'band'; group.add(band);
  }
  // the hair's outer surface at an angle: how far out a thing must sit to lie on the hair, not in it
  const overHair = (th, ph, extra = 0.003) => {
    const { p, n: nn } = onCap(th, ph), pp = p.clone();
    for (let k = 0; k < 40; k++) { const m = P(pp); if (capD(m[0], m[1], m[2]) > 0 && headD(pp) > 0.002) break; pp.addScaledVector(nn, 0.0015); }
    return pp.addScaledVector(nn, extra);
  };
  const tube = (pts, r, m, closed = false, name) => {
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), Math.max(24, pts.length * 2), r * s, 8, closed);
    tg.setAttribute('ao', new THREE.Float32BufferAttribute(new Array(tg.attributes.position.count).fill(1), 1));
    const o = new THREE.Mesh(tg, m); o.name = name || 'tube'; group.add(o); return o;
  };
  const solid = (geo, m, at, look, name) => {
    geo.setAttribute('ao', new THREE.Float32BufferAttribute(new Array(geo.attributes.position.count).fill(1), 1));
    const o = new THREE.Mesh(geo, m); o.position.set(...P(at)); if (look) o.lookAt(...P(look)); o.name = name; group.add(o); return o;
  };
  // goggles pushed up on the forehead (Ivo): brass cups with smoked glass, on a leather strap round the head
  if (h.goggles) {
    const brass = mat.gilt, lea = mat.leather || new THREE.MeshStandardMaterial({ color: def.palette.leather || '#3a2a20', roughness: 0.7 }), glass = new THREE.MeshPhysicalMaterial({ color: '#2a3a38', roughness: 0.08, metalness: 0.2, clearcoat: 1, transparent: true, opacity: 0.92 });
    const G = h.goggles === true ? {} : h.goggles, ph0 = G.at ?? 0.92;
    const strap = []; for (let i = 0; i <= 40; i++) { const th = i / 40 * Math.PI * 2; strap.push(V(...P(overHair(th, ph0 + 0.36 * (1 - Math.cos(th)) * 0.5, h.cut === 'mop' ? 0.012 : 0.0085)))); }
    tube(strap, 0.0042, lea, true, 'goggleStrap');
    for (const k of [-1, 1]) {
      const th = k * 0.34, c = overHair(th, ph0 + 0.02, 0.012), n0 = onCap(th, ph0).n;
      const out = c.clone().addScaledVector(n0, 1);
      solid(new THREE.CylinderGeometry(0.019 * s, 0.022 * s, 0.016 * s, 20, 1, true).rotateX(Math.PI / 2), brass, c, out, 'goggleCup');
      solid(new THREE.TorusGeometry(0.019 * s, 0.0032 * s, 8, 24), brass, c.clone().addScaledVector(n0, 0.008), c.clone().addScaledVector(n0, 1), 'goggleRim');
      solid(new THREE.CircleGeometry(0.018 * s, 24), glass, c.clone().addScaledVector(n0, 0.007), c.clone().addScaledVector(n0, 1), 'goggleGlass');
    }
    const br = overHair(0, ph0 + 0.02, 0.012), n0 = onCap(0, ph0).n;
    solid(new THREE.CylinderGeometry(0.004 * s, 0.004 * s, 0.03 * s, 8).rotateZ(Math.PI / 2), brass, br.clone().addScaledVector(n0, 0.004), null, 'goggleBridge');
  }
  // a crown: a gilt circlet over the hair, with short rays at the front (Celestine's, the Authority's sun)
  if (h.crown) {
    const C = h.crown === true ? {} : h.crown, ph0 = C.at ?? 1.18, ring = [];
    for (let i = 0; i <= 48; i++) { const th = i / 48 * Math.PI * 2; ring.push(V(...P(overHair(th, ph0 + 0.12 * (1 - Math.cos(th)) * 0.5, 0.004 + 0.0035 * ss((Math.abs(th > Math.PI ? th - 2 * Math.PI : th) - 0.5) / 0.6))))); }   /* over the locks at the sides and back */
    tube(ring, 0.0034, mat.gilt, true, 'crown');
    const rays = C.rays ?? 9;
    for (let i = 0; i < rays; i++) {
      const th = (i / (rays - 1) - 0.5) * (C.span ?? 1.5), base = overHair(th, ph0 + 0.12 * (1 - Math.cos(th)) * 0.5, 0.004);
      const up = onCap(th, ph0 - 0.5).p.sub(onCap(th, ph0).p).normalize().addScaledVector(onCap(th, ph0).n, 0.25).normalize();
      const L = (i === (rays - 1) / 2 ? 0.05 : (i % 2 ? 0.024 : 0.036)) * (1 - Math.abs(th) * 0.25);
      const cone = new THREE.ConeGeometry(0.0055 * s, L * s, 4); cone.translate(0, L * s / 2, 0);
      const o = solid(cone, mat.gilt, base, null, 'crownRay');
      o.quaternion.setFromUnitVectors(V(0, 1, 0), up);
    }
    if (C.stone) { const b = overHair(0, ph0, 0.007); solid(new THREE.OctahedronGeometry(0.0085 * s, 1), new THREE.MeshStandardMaterial({ color: C.stone, roughness: 0.15, metalness: 0.1, emissive: C.stone, emissiveIntensity: 0.25 }), b, null, 'crownStone'); }   /* a stone at the brow (Lucan's) */
  }
  // what a high tail is bound with: a gilt ring (canon: Lucan) or a cord of leather
  if (h.tie) {
    const r = 0.0215, at = onCap(PI, 0.93), dir = V(0, -0.42, -0.9), c = at.p.clone().addScaledVector(at.n, 0.0125), m = h.tie === 'gilt' ? mat.gilt : mat.leather || mat.gilt;
    for (const q2 of h.tie === 'gilt' ? [0] : [-0.004, 0.003]) { const o = solid(h.tie === 'gilt' ? new THREE.CylinderGeometry(r * 0.94 * s, r * 1.04 * s, 0.014 * s, 22, 1, true) : new THREE.TorusGeometry(r * 0.92 * s, 0.0032 * s, 7, 22).rotateX(Math.PI / 2), m, c.clone().addScaledVector(dir, q2), null, 'tie'); o.quaternion.setFromUnitVectors(V(0, 1, 0), dir); o.material.side = THREE.DoubleSide; }
  }
  // a scar: a fine pale line on the skin (Celestine's, at her hairline)
  if (h.scar) {
    const S2 = h.scar, pts = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6, th = S2.th + (S2.dth ?? 0.08) * u, ph = S2.ph + (S2.dph ?? 0.1) * u;
      const { p, n: nn } = onCap(th, ph); const pp = capC.clone().add(p.sub(capC).multiplyScalar(0.8));
      for (let k = 0; k < 30; k++) { const d = headD(pp); if (Math.abs(d - 0.0004) < 0.0002) break; pp.addScaledVector(nn, 0.0004 - d); }
      pts.push(V(...P(pp)));
    }
    const sm = new THREE.MeshStandardMaterial({ color: S2.color || '#e8b4a4', roughness: 0.35 });
    tube(pts, 0.0012, sm, false, 'scar');
  }
  // an Assayer's hood (canon: a tall white hood with a gilt band and a stone; the senior one's has a small crown on it)
  if (h.hood) {
    const HD = h.hood === true ? {} : h.hood, E = (c, r) => ellipsoid(P(V(...c)), r.map(v => v * s)), hd = 0.0046 * s;
    const skull = E([0, 0.112, -0.022], [0.099, 0.118, 0.126]), tall = cone(P(V(0, 0.16, -0.03)), P(V(0, 0.24, -0.058)), 0.096 * s, 0.079 * s);   // tall, and round at the top like a cowl: never a point
    const cowl = cone(P(V(0, 0.04, -0.025)), P(V(0, -0.075, -0.028)), 0.094 * s, 0.112 * s), face2 = E([0, 0.052, 0.12], [0.064, 0.098, 0.1]);
    const outer = (x, y, z) => {
      const yl = (y - O[1]) / s, xl = (x - O[0]) / s, zl = (z - O[2]) / s, an = Math.atan2(xl, -zl);
      return smin(smin(skull.d(x, y, z), tall.d(x, y, z), 0.05 * s), cowl.d(x, y, z), 0.04 * s) - s * 0.0022 * Math.sin(an * 9 + yl * 14) * (1 - ss((yl - 0.02) / 0.12));   // soft folds at the neck
    };
    const cut = (x, y, z) => Math.max(-face2.d(x, y, z), (O[1] - 0.068 * s) - y), T = 0.0155 * s;   // the thickness lies inward, where it is not seen
    const lo = P(V(-0.14, -0.09, -0.17)), hi = P(V(0.14, 0.38, 0.14)), box = [lo[0], lo[1], lo[2], hi[0], hi[1], hi[2]];
    const add = (fn, m, step, name) => {
      const bg2 = Baked.geo(name, () => plain(surfaceNets(fn, box, step))), n = bg2.attributes.position.count;
      bg2.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); bg2.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
      const o = new THREE.Mesh(bg2, m); o.name = name; group.add(o);
    };
    add((x, y, z) => smax(Math.abs(outer(x, y, z) + T / 2) - T / 2, cut(x, y, z), 0.003 * s), mat.cloth, hd, 'hood');
    // its gilt: the edge about the face, the band across the brow and round, and a seam from it over the crown
    const bandY = (z) => O[1] + 0.176 * s - (z - O[2]) * 0.16;
    add((x, y, z) => { const o = outer(x, y, z); return Math.min(Math.max(Math.abs(o) - 0.0045 * s, Math.abs(face2.d(x, y, z) - 0.003 * s) - 0.0042 * s, (O[1] - 0.066 * s) - y), Math.max(Math.abs(o) - 0.0045 * s, Math.abs(y - bandY(z)) - 0.0075 * s),
      Math.max(Math.abs(o) - 0.004 * s, Math.abs(x - O[0]) - 0.0052 * s, bandY(z) - y)); }, mat.gilt, 0.0034 * s, 'hoodGilt');
    const at = (th, up = 0) => { let r = 0.05; for (; r < 0.2; r += 0.001) { const z = Math.cos(th) * r - 0.02, m = P(V(Math.sin(th) * r, 0, z)), y = bandY(m[2]) + up * s; if (outer(m[0], y, m[2]) > 0.001 * s) return V(Math.sin(th) * r, (y - O[1]) / s, z); } return V(0, 0.18, 0.1); };
    if (HD.crown !== false) for (let i = 0; i < 7; i++) { const th = (i - 3) * 0.3, L = i === 3 ? 0.044 : i % 2 ? 0.032 : 0.024, c = new THREE.ConeGeometry(0.0062 * s, L * s, 4); c.translate(0, L * s / 2, 0); solid(c, mat.gilt, at(th, 0.005), null, 'hoodRay'); }
    solid(new THREE.OctahedronGeometry(0.0095 * s, 1), new THREE.MeshStandardMaterial({ color: HD.stone || '#7a5ac8', roughness: 0.15, metalness: 0.1, emissive: HD.stone || '#7a5ac8', emissiveIntensity: 0.3 }), at(0).add(V(0, 0, 0.004)), null, 'hoodStone');
  }
  // a beard, close-cut (Brand): a skin of hair over the jaw and chin, up the cheeks to the ears, a moustache,
  // the mouth left clear. Sculpted from the head itself, so it fits whatever face it is put on.
  if (h.beard) {
    const B = h.beard === true ? {} : h.beard, T = (B.thick ?? 0.0048) * s, my = 0.034;
    const E = (c, r) => ellipsoid(P(V(...c)), r.map(v => v * s));
    const jaw = E([0, 0.012, 0.035], [0.074 * nar, 0.05, 0.075]), burns = [-1, 1].map(k => E([k * 0.07 * nar, 0.058, 0.0], [0.011, 0.04, 0.016]));
    const cheekCut = [-1, 1].map(k => E([k * 0.049, 0.078, 0.082], [0.04, 0.0385, 0.058]));
    const mouth = E([0, my - 0.001, 0.1], [0.02 * (def.face.mouth ?? 1), 0.0058, 0.04]), nose = E([0, 0.062, 0.1], [0.021, 0.019, 0.04]);
    // the moustache: two lobes laid on the lip itself, from under the nose, over the mouth and down past its corners
    const mc = 0.0168 * (def.face.mouth ?? 1), on = (x, y, out) => { let z = 0.13; for (; z > 0.05; z -= 0.0004) if (headD(V(x, y, z)) < 0) break; return P(V(x, y, z + out)); };
    const tache = [-1, 1].flatMap(k => { const a = on(k * 0.0036, my + 0.0112, 0.0006), b = on(k * mc * 0.72, my + 0.0088, 0.0004), c = on(k * (mc + 0.0062), my - 0.0035, 0), d = on(k * (mc + 0.0074), my - 0.015, 0); return [cone(a, b, 0.004 * s, 0.0052 * s), cone(b, c, 0.0052 * s, 0.0046 * s), cone(c, d, 0.0046 * s, 0.003 * s)]; });
    const throat = E([0, -0.07, 0.0], [0.07, 0.05, 0.09]);
    const beardD = (x, y, z) => {
      let m = jaw.d(x, y, z); for (const b of burns) m = smin(m, b.d(x, y, z), 0.01 * s);
      for (const c of cheekCut) m = smax(m, -c.d(x, y, z), 0.012 * s);
      m += (Math.sin(Math.atan2(x - O[0], z - O[2]) * 34) + Math.sin(Math.atan2(x - O[0], z - O[2]) * 61 + 1.3)) * 0.0011 * s * ss(((y - O[1]) / s - 0.036) / 0.02);   // its upper edge is hairs, not a hem
      m = smax(m, -mouth.d(x, y, z), 0.004 * s); m = smax(m, -nose.d(x, y, z), 0.006 * s); m = smax(m, -throat.d(x, y, z), 0.01 * s);
      // kept to the face: nothing under the line from the chin back to the angle of the jaw, nothing behind the ear
      const yl = (y - O[1]) / s, zl = (z - O[2]) / s;
      m = smax(m, (-0.026 + (0.085 - zl) * 0.62 - yl) * s, 0.004 * s); m = smax(m, (-0.012 - zl) * s, 0.006 * s);
      const xl = (x - O[0]) / s, yy = (y - O[1]) / s, low = ss((0.03 - yy) / 0.05), an = Math.atan2(xl, (z - O[2]) / s + 0.02);   // combed down: shallow clumps, deeper toward the edge
      const clump = Math.abs(Math.sin(an * 13 + Math.sin(yy * 60) * 0.25)) ** 0.7;
      let r = smax(hs.S.d(x, y, z) - T * (0.86 + 0.34 * clump * (0.35 + 0.65 * low)), m + (1 - clump) * low * 0.0055 * s, 0.0085 * s), t = 1; for (const c of tache) t = smin(t, c.d(x, y, z), 0.003 * s);
      return smin(r, t, 0.0022 * s);
    };
    const lo = P(V(-0.1, -0.06, -0.06)), hi = P(V(0.1, 0.12, 0.14));
    const bg = Baked.geo('beard', () => {
    const bg = new THREE.BufferGeometry(), m = surfaceNets(beardD, [lo[0], lo[1], lo[2], hi[0], hi[1], hi[2]], 0.0024 * s / Math.sqrt(q));
    if (!m.pos.length) return plain(m); {
      bg.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3)); bg.setAttribute('normal', new THREE.Float32BufferAttribute(m.nrm, 3)); bg.setIndex(Array.from(m.idx));
      const bao = bakeAO(beardD, m.pos, m.nrm, 0.005 * s); bg.setAttribute('ao', new THREE.Float32BufferAttribute(bao, 1));
      // painted like the hair: fine streaks running down the face, a shade darker than the head
      const n = m.pos.length / 3, bc = base.clone().multiplyScalar(B.tone ?? 0.86), cl = [], sd = [], al = [], bu = [], nv = V(), tv = V(), sk = new THREE.Color(def.skin).multiply(new THREE.Color(1.12, 1.17, 1.5)).lerp(base, 0.2), e = 0.0008 * s, D = hs.S.d.bind(hs.S);
      for (let v = 0; v < n; v++) {
        nv.fromArray(m.nrm, v * 3); tv.set(0, -1, 0.15).addScaledVector(nv, -nv.y * -1 + nv.z * -0.15).normalize();
        // where it thins out into the cheek it takes the skin's colour and the skin's own light, or it reads as a strap
        const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2], up = ss(((y - O[1]) / s - 0.022) / 0.018), k = up * (1 - ss((D(x, y, z) / T - 0.2) / 0.62));
        const gx = D(x + e, y, z) - D(x - e, y, z), gy = D(x, y + e, z) - D(x, y - e, z), gz = D(x, y, z + e) - D(x, y, z - e), gl = Math.hypot(gx, gy, gz) || 1, w = Math.max(k, up * 0.7);
        nv.set(nv.x + (gx / gl - nv.x) * w, nv.y + (gy / gl - nv.y) * w, nv.z + (gz / gl - nv.z) * w).normalize(); m.nrm[v * 3] = nv.x; m.nrm[v * 3 + 1] = nv.y; m.nrm[v * 3 + 2] = nv.z;
        cl.push(bc.r + (sk.r - bc.r) * k, bc.g + (sk.g - bc.g) * k, bc.b + (sk.b - bc.b) * k); sd.push(tv.x, tv.y, tv.z); al.push(0.55);
        bu.push(-((m.pos[v * 3] - O[0]) / s * 28 + 40), (m.pos[v * 3 + 1] - O[1]) / s * 4);
      }
      bg.setAttribute('normal', new THREE.Float32BufferAttribute(m.nrm, 3)); bg.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); bg.setAttribute('strand', new THREE.Float32BufferAttribute(sd, 3));
      bg.setAttribute('along', new THREE.Float32BufferAttribute(al, 1)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(bu, 2));
    }
    return bg; });
    if (bg.index.count) {
      const bm = new THREE.Mesh(bg, mat.beard || mat.hairM || mat.hair); bm.name = 'beard'; group.add(bm);
    }
  }
  group.userData.locks = locks.length;
  return group;
}

// the mass under the locks, per style: [centre, radii, rotation, blend]; x and z-rotation follow the part
const MASS = {
  swept: [[[0.004, 0.166, 0.0], [0.06, 0.042, 0.082], null, 0.03]],
  tied: [[[0, 0.078, -0.119], [0.011, 0.011, 0.011], null, 0.006]], tail: [[[0, 0.187, -0.098], [0.022, 0.022, 0.024], null, 0.012]], crop: [], pinned: [[[0, 0.075, -0.112], [0.036, 0.032, 0.028], null, 0.014]],
};
// ---- styles. A lock runs from a root a = [th, ph] to a tip b = [th, ph] on the head.
// th: around the head from the front (radians, + is the character's left); ph: down from the
// crown (the brow hairline is near 1.2, the brows 1.6, the ear 1.8, the nape 2.4).
// w: half-width, lift: [root, belly, tip] height off the scalp, bow: sideways curve, all in head
// units; ext: a free-hanging length past the tip.
const PI = Math.PI;
const STYLES = {
  // Kael: gold, layered, parted on his left; the top is thrown up and over to his right and falls
  // as a fringe across the brow, the short side is swept back over the ear. The frontmost lock at
  // the part is the one dark streak the Gilding never took.
  swept(L, { rand, h }) {
    const m = -(h.part ?? -1), j = (a) => (rand() - 0.5) * a;
    const K = (a, b, o) => L.push({ a: [a[0] * m + j(0.04), a[1] + j(0.03)], b: [b[0] * m + j(0.05), b[1] + j(0.04)], w: 0.027, flat: 0.25, taper: 1.5, root: 0.12, ...o, bow: (o.bow ?? 0) * m });
    // the part: a line from above the left temple back to the whorl behind the crown. Everything
    // on top is rooted along it; the two sides cross at their roots so the part is a clean seam.
    const part = (u, side) => [0.82 + 1.5 * Math.pow(u, 1.6) + side * (0.03 + u * 0.04), 1.08 - 0.74 * u];
    // the fringe, front to back along the part: over the top and down across the brow
    K(part(0, 0.3), [0.42, 1.46], { w: 0.017, lift: [0.002, 0.011, 0.005], bow: 0.14, taper: 1.3 });
    K(part(0.08, 1), [0.06, 1.64], { w: 0.02, lift: [0.006, 0.023, 0.008], bow: 0.2, streak: true, taper: 1.3 });
    K(part(0.17, 1), [-0.3, 1.6], { w: 0.026, lift: [0.002, 0.017, 0.005], bow: 0.2 });
    K(part(0.26, 1), [-0.6, 1.7], { w: 0.027, lift: [0.002, 0.019, 0.006], bow: 0.2, taper: 1.3 });
    K(part(0.35, 1), [-0.9, 1.62], { w: 0.028, lift: [0.002, 0.02, 0.007], bow: 0.17 });
    K(part(0.44, 1), [-1.18, 1.72], { w: 0.028, lift: [0.002, 0.02, 0.009], bow: 0.13, taper: 1.3 });
    // the top, thrown over to the right side and back, tips lifting off above the ear
    K(part(0.54, 1), [-1.5, 1.6], { w: 0.031, lift: [0.002, 0.02, 0.014], bow: 0.08 });
    K(part(0.65, 1), [-1.9, 1.7], { rw: 0.72, w: 0.031, lift: [0.002, 0.019, 0.017], taper: 1.3 });
    K(part(0.76, 1), [-2.35, 1.72], { rw: 0.72, w: 0.031, lift: [0.002, 0.018, 0.015], bow: -0.06 });
    K(part(0.88, 1), [-2.8, 1.84], { rw: 0.72, w: 0.031, lift: [0.002, 0.016, 0.016], bow: -0.08, taper: 1.3 });
    K(part(1.0, 1), [3.3, 1.8], { rw: 0.72, w: 0.031, lift: [0.002, 0.015, 0.012], bow: -0.06 });
    // what shows between those where they part company, looked down on (and in a fight he is): shorter ones underneath, set between them (OURS)
    for (const [u, th, ph] of [[0.3, -0.74, 1.4], [0.4, -1.04, 1.42], [0.49, -1.33, 1.42], [0.6, -1.7, 1.45], [0.7, -2.12, 1.5], [0.82, -2.58, 1.55], [0.94, -2.98, 1.6]]) K(part(u, 0.8), [th, ph + 0.2], { w: 0.033, rings: 10, rw: 0.8, root: 0.06, flat: 0.2, lift: [0.001, 0.0115, 0.005], taper: 2.8, tone: 0.93 });
    // the crown: from the end of the parting back over the top of the head and down behind, on top of where the rest are rooted (the bare
    // mass showed there like a button; locks turned round it, which is how a whorl grows, looked like a flower)
    for (let i = 0; i < 6; i++) { const v = i / 5 - 0.5; K([1.55 + v * 1.5, 0.3 + Math.abs(v) * 0.12], [PI + v * -1.9 + 0.12, 1.36 + (i % 2) * 0.16], { comb: true, rings: 12, rw: 0.55, root: 0.03, w: 0.029, flat: 0.19, lift: [0.004, 0.0195, 0.009], taper: 1.7, tone: 0.98 + (i % 2) * 0.05 }); }
    // under the throw on the right: layers at the temple and over the ear
    K([-1.0, 1.28], [-1.1, 1.8], { w: 0.014, lift: [0, 0.005, 0.004], tone: 0.88 });
    K([-0.95, 1.0], [-1.3, 1.82], { w: 0.025, lift: [0, 0.007, 0.005], tone: 0.88 });
    K([-1.35, 1.0], [-1.66, 1.88], { w: 0.026, lift: [0, 0.007, 0.006], tone: 0.88 });
    K([-1.8, 1.05], [-2.08, 1.98], { w: 0.027, lift: [0, 0.007, 0.007], tone: 0.88 });
    K([-2.25, 1.1], [-2.5, 2.1], { w: 0.027, lift: [0, 0.007, 0.008], tone: 0.88 });
    // the short side, below the part: swept back over the ear
    K([0.94, 1.16], [1.1, 1.76], { w: 0.015, lift: [0, 0.005, 0.004], tone: 0.92 });
    K(part(0.04, -1), [1.5, 1.76], { w: 0.025, lift: [0.001, 0.009, 0.006], bow: -0.1 });
    K(part(0.24, -1), [1.95, 1.82], { w: 0.028, lift: [0.001, 0.011, 0.008], bow: -0.1 });
    K(part(0.46, -1), [2.4, 1.88], { w: 0.03, lift: [0.001, 0.012, 0.01], bow: -0.08 });
    K(part(0.7, -1), [2.8, 1.95], { w: 0.03, lift: [0.001, 0.012, 0.01], bow: -0.06 });
    // the back: fanned down from the whorl, a middle layer, then the nape cut close in short
    // points of uneven length that turn in to the neck
    for (let i = 0; i < 4; i++) { const u = i / 3 - 0.5; K(part(0.92 + u * 0.1, -1 + u * 2), [PI + u * 1.9 + 0.1, 1.7], { rw: 0.45, w: 0.032, lift: [0.002, 0.014, 0.008 + (i % 2) * 0.004], bow: u * -0.1 }); }
    for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5; K([PI + u * 2.5, 1.22 + (i % 2) * 0.08], [PI + u * 2.7 + 0.06, 2.04 + (i % 3) * 0.05], { w: 0.025, flat: 0.2, lift: [0, 0.008, 0.007], tone: 0.94, bow: u * 0.08, taper: 1.25 }); }
    for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5; K([PI + u * 2.5, 1.62 + (i % 2) * 0.06], [PI + u * 2.3, 2.26 + ((i * 5) % 4) * 0.045 - Math.abs(u) * 0.12], { w: 0.019, flat: 0.2, lift: [0, 0.006, 0.004], tone: 0.86, bow: (i % 2 ? 0.05 : -0.05), taper: 1.15 }); }
  },
  // Swept straight back and tied low at the nape (Vant): sleek, formal, nothing out of place.
  tied(L, { rand, edge }) {
    const tie = [PI, 2.0], j = (a) => (rand() - 0.5) * a;
    for (let i = 0; i < 19; i++) { const th = (i / 18 - 0.5) * 5.6; L.push({ a: [th, edge(th) - 0.02], b: [tie[0] + j(0.03), tie[1] - 0.02], comb: true, root: 0.22, rw: 0.7, w: 0.021, flat: 0.2, lift: [0.0012, 0.0045, 0.002], taper: 3.2, ridge: j(1.0), tone: 0.97 + (i % 2) * 0.06 }); }
    for (let i = 0; i < 4; i++) { const th = PI + (i - 1.5) * 0.42; L.push({ a: [th, 2.42], b: tie, w: 0.02, flat: 0.22, lift: [0, 0.004, 0.002], taper: 2.2, tone: 0.9 }); }
    for (let i = 0; i < 3; i++) L.push({ a: [PI + (i - 1) * 0.05, 1.99], b: [PI + (i - 1) * 0.1, 2.16], w: 0.012, flat: 0.5, lift: [0.01, 0.012, 0.012], taper: 1.2, ext: { len: 0.085 + j(0.02), fall: 0.3, dir: V((i - 1) * 0.25, -1, -0.3) } });
  },
  // High tail with two long temple locks (Lucan).
  tail(L, { rand, edge }) {
    const knot = [PI, 0.8], j = (a) => (rand() - 0.5) * a;
    for (let i = 0; i < 20; i++) { const th = (i / 20 - 0.5) * 2 * PI + 0.16; L.push({ a: [th, edge(th) - 0.02], b: [knot[0] + j(0.05), knot[1] - 0.06], comb: true, root: 0.22, rw: 0.7, w: 0.022, flat: 0.2, lift: [0.0012, 0.005, 0.004], taper: 3.0, ridge: j(1.0), tone: 0.97 + (i % 2) * 0.06 }); }
    for (let i = 0; i < 5; i++) L.push({ a: [PI + (i - 2) * 0.06, 0.78], b: [PI + (i - 2) * 0.13, 1.15], w: 0.017, flat: 0.45, lift: [0.018, 0.034, 0.04], taper: 1.25, ext: { len: 0.22 + j(0.05), fall: 0.16, dir: V((i - 2) * 0.12, -0.7, -0.6) } });
    for (const k of [-1, 1]) L.push({ a: [k * 0.96, 1.3], b: [k * 1.0, 1.78], w: 0.012, flat: 0.45, lift: [0, 0.006, 0.006], taper: 1.2, ext: { len: 0.1, fall: 0.2, dir: V(0, -1, 0.1) } });
  },
  // Short hair, four cuts of it (h.cut; OURS). Round the sides and back it lies in short rows, down and back, thinning to the
  // neck; the top grows out of the whorl; and the front is what tells one man from another.
  //   close: a guard's or a cadet's, short and forward   rough: grown out, falling over the brow to one side (Kael, before)
  //   brush: swept up off the forehead and back (Brand)   mop: thick, and every lock its own way (Ivo, Tavi)
  crop(L, { rand, h, hairline, edge }) {
    const cut = h.cut || 'close', m = -(h.part ?? -1), mop = cut === 'mop', rough = cut === 'rough', j = (a) => (rand() - 0.5) * a;
    const brow = (th) => { let a = th % (2 * PI); if (a > PI) a -= 2 * PI; const f = 1 - ss((Math.abs(a) - 0.9) / 0.5); return hairline(th) + (edge(th) - hairline(th)) * f; };   // over the forehead the tips reach the true edge
    // the sides and the back: long, flat and narrow, started anywhere rather than in rows (rows read as scales), the lowest first
    {
      const N = mop ? 58 : 66, S = [];
      for (let i = 0; i < N; i++) {
        const u = (i * 0.618034) % 1, th = 1.0 + (i + 0.5) / N * (2 * PI - 2.0) + j(0.06), bk = (PI - th) / (PI - 1);   // 1 at the temple, 0 at the nape, -1 at the other temple
        const a1 = 0.98 + u * 1.02, tb = th + bk * (0.3 + j(0.1)) + j(mop ? 0.4 : 0.07), end = hairline(tb), ear = Math.abs(bk) > 0.5 && Math.abs(bk) < 0.82;
        const past = ear ? 0 : 0.05 + rand() * 0.13, b1 = Math.min(a1 + (mop ? 0.62 : 0.72) * (0.8 + rand() * 0.4), end + past);
        if (b1 < a1 + 0.2) continue;
        S.push({ a: [th, a1], b: [tb, b1], w: (0.0115 + rand() * 0.0045) * (mop ? 1.35 : 1), rings: 6, root: 0.02, rw: 0.35, flat: mop ? 0.3 : 0.15, lift: mop ? [0.001, 0.008, 0.006 + j(0.006)] : rough ? [0.004 * (1 - u), 0.003 + 0.0065 * (1 - u), 0.0006] : [0, 0.003, 0.0004], taper: mop ? 1.35 : 1.7, bow: mop ? j(0.3) : j(0.05), ridge: j(0.8), tone: 0.95 + rand() * 0.1 });
      }
      S.sort((p, q) => q.a[1] - p.a[1]).forEach(l => L.push(l));
    }
    // in front of the ears
    for (const k of [-1, 1]) for (const [t, w, e] of [[1.06, 0.008, 1.84], [1.15, 0.0095, 2.06], [1.24, 0.0095, 1.96]]) L.push({ a: [k * (t + 0.05), 1.24], b: [k * t, e + (mop ? 0.06 : 0) + j(0.05)], w, rings: 8, root: 0.03, rw: 0.7, flat: 0.2, lift: [0.001, 0.0022, 0.0006], taper: 2, tone: 0.94 });
    // the top, out of the whorl
    const wh = [2.6, 0.42], wx = wh[1] * Math.sin(wh[0]), wz = wh[1] * Math.cos(wh[0]);
    const at = (r, a2) => { const x = wx + r * Math.sin(a2), z = wz + r * Math.cos(a2); return [Math.atan2(x, z), Math.hypot(x, z)]; };
    for (const [n, r0, len, w, lift, ph] of [[15, 0.14, 0.95, 0.026, 0.005, 0], [11, 0.03, 0.72, 0.024, 0.008, 0.5]]) for (let i = 0; i < n; i++) {
      const an = (i + ph) / n * 2 * PI + j(0.16), a = at(r0 + j(0.05), an), b = at(r0 + len * (0.85 + rand() * 0.3), an + 0.34 + j(mop ? 0.6 : 0.16));
      b[1] = Math.min(b[1], brow(b[0]) - 0.12); if (b[1] < a[1] - 0.2 && Math.abs(b[0]) < 1) continue;
      L.push({ a, b, comb: true, rings: 8, root: 0.03, rw: 0.5, w, flat: mop ? 0.3 : 0.18, lift: rough ? [0, lift * 0.45, 0.004 + rand() * 0.003] : [0, lift * (mop ? 1.4 : 1), 0.003 + rand() * 0.003], taper: 1.45, bow: mop ? j(0.25) : 0, ridge: j(0.8), tone: 0.96 + (i % 2) * 0.08 });
    }
    const F = (a, b, o) => L.push({ a: [a[0] * m + j(0.05), a[1] + j(0.04)], b: [b[0] * m + j(0.06), b[1] + j(0.05)], root: 0.05, rw: 0.6, flat: 0.26, taper: 1.35, tone: 0.97 + rand() * 0.12, rings: 10, ...o, bow: (o.bow ?? 0) * m });
    const at2 = (th) => brow(th * m);
    if (cut === 'brush') {
      // up off the forehead and over to one side, two rows, the front one the longer
      for (let i = 0; i < 8; i++) { const t = (i / 7 - 0.5) * 1.9; F([t, at2(t) - 0.05], [t * 1.05 - 0.5, 0.56], { comb: true, w: 0.019, lift: [0.0005, 0.0125, 0.007], root: 0.12 }); }
      for (let i = 0; i < 7; i++) { const t = (i / 6 - 0.5) * 2.0 + 0.1; F([t, at2(t) - 0.3], [t - 0.75, 0.42], { comb: true, w: 0.019, lift: [0.004, 0.0145, 0.008] }); }
    } else if (cut === 'rough' || mop) {
      const big = mop ? 1.12 : 1, over = h.goggles ? 0.55 : 1;
      for (let i = 0; i < 7; i++) { const t = (i / 6 - 0.5) * 1.9; F([t + 0.3, 0.86], [t - 0.12, at2(t - 0.12) + 0.02], { w: 0.018 * big, lift: [0.001, 0.007, 0.003], bow: 0.05 }); }
      // the ones that fall over the brow, no two as long as each other
      for (const [t, r, tip, w, bow] of [[0.78, 0.7, 0.04, 0.016, 0.02], [0.5, 0.58, 0.16, 0.02, 0.08], [0.24, 0.56, 0.05, 0.018, 0.12], [0.02, 0.54, 0.25, 0.021, 0.12], [-0.22, 0.56, 0.1, 0.019, 0.1], [-0.46, 0.6, 0.2, 0.02, 0.08], [-0.74, 0.68, 0.07, 0.018, 0.04]])
        F([t + 0.42, r], [t - 0.12 + (mop ? j(0.3) : 0), at2(t - 0.12) + tip * (mop ? 1.1 : 1) * over], { w: w * big, lift: [rough ? 0.0065 : 0.004, 0.0145 * over * big, 0.006], bow });
    } else {
      for (const [r, n, back, w, lift] of [[0.92, 9, 0, 0.0145, 0.0045], [0.66, 8, 0.2, 0.017, 0.0065]]) for (let i = 0; i < n; i++) { const t = (i / (n - 1) - 0.5) * (2.0 - back); F([t + 0.14, r], [t - 0.06, at2(t - 0.06) - back + 0.015 + j(0.06)], { w, lift: [0.001, lift, 0.002], bow: 0.03, flat: 0.2 }); }
    }
  },
  // Long and loose (Seren): a centre part, combed back behind the ears, falling free past the shoulders.
  long(L, { rand, edge, h }) {
    const j = (a) => (rand() - 0.5) * a, len = h.len ?? 0.2;
    for (let i = 0; i < 22; i++) {
      const u = (i + 0.5) / 22 - 0.5, th = u * 5.9, k = Math.sign(u), bt = k * Math.min(PI - 0.08, Math.abs(th) * 0.55 + 1.75);
      if (Math.abs(th) < 0.62) continue;   // over the brow the hair falls from the parting
      L.push({ a: [th, edge(th) - 0.02], b: [bt + j(0.08), 2.12 + j(0.06)], comb: true, root: 0.03, rw: 0.62, w: 0.024, flat: 0.2, lift: [0, 0.006, 0.008], taper: 1.6, ridge: j(1.0), tone: 0.96 + (i % 2) * 0.07,
        ext: { len: len * (0.85 + 0.3 * rand()) * (Math.abs(u) > 0.35 ? 1.08 : 0.92), fall: 0.32, out: 0.06, dir: V(Math.sin(bt) * 0.35, -1, Math.cos(bt) * 0.35 - 0.15) } });
    }
    // the top: a parting down the middle from the brow to behind the crown, and the hair laid over from it to either side
    for (const k of [-1, 1]) for (let i = 0; i < 8; i++) {
      const u = i / 7, z = 1.02 - u * 1.95, a = [Math.atan2(-k * 0.045, z), Math.max(0.06, Math.hypot(0.045, z))], bt = k * (1.86 + u * 1.14);
      L.push({ a, b: [bt + j(0.05), 2.0 + j(0.06) + u * 0.12], root: 0.2, rw: 0.9, w: 0.029, flat: 0.17, lift: [0.0004, 0.009, 0.0105], taper: 1.8, ridge: j(0.9), tone: 0.99 + (i % 2) * 0.07, bow: k * Math.max(0, 0.34 - i * 0.1),   /* drawn back off the brow, and behind the ear */
        ext: { len: len * (0.8 + 0.3 * rand()), fall: 0.32, out: 0.05, dir: V(Math.sin(bt) * 0.35, -1, Math.cos(bt) * 0.35 - 0.15) } });
    }
    // the under layer at the back, so no scalp shows between the falls
    for (let i = 0; i < 7; i++) { const u = i / 6 - 0.5, th = PI + u * 2.2; L.push({ a: [th, 1.95], b: [th, 2.35], w: 0.03, flat: 0.2, lift: [0, 0.005, 0.006], taper: 1.4, tone: 0.86, ext: { len: len * (0.95 + 0.2 * rand()), fall: 0.35, out: 0.04, dir: V(u * 0.3, -1, -0.3) } }); }
  },
  // Pinned flat to a knot at the back (the Violet cadet), with a centre part.
  pinned(L, { rand, edge }) {
    const knot = [PI, 2.0], j = (a) => (rand() - 0.5) * a;
    for (let i = 0; i < 19; i++) { const th = (i / 18 - 0.5) * 5.6; L.push({ a: [th, edge(th) - 0.02], b: [knot[0] + j(0.2), knot[1] - 0.14], comb: true, root: 0.22, rw: 0.7, w: 0.021, flat: 0.2, lift: [0.0012, 0.0045, 0.003], taper: 3.2, ridge: j(1.0), tone: 0.97 + (i % 2) * 0.06 }); }
    for (let i = 0; i < 4; i++) { const th = PI + (i - 1.5) * 0.42; L.push({ a: [th, 2.42], b: [PI, 2.15], w: 0.02, flat: 0.22, lift: [0, 0.004, 0.002], taper: 2.2, tone: 0.9 }); }
    for (const k of [-1, 1]) L.push({ a: [k * 0.95, 1.34], b: [k * 1.02, 1.8], w: 0.01, flat: 0.45, lift: [0, 0.005, 0.004], taper: 1.2, ext: { len: 0.03, fall: 0.2 } });
  },
};
