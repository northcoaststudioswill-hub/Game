// Hair as one sculpted mass of clumped locks, the way an animated-film character's hair is
// modelled: a scalp shell, then broad tapered locks laid over it along a flow, each a flattened
// lens in section and ending in a point. Locks meet with hard unions so the grooves between
// them stay crisp; the mass is meshed on its own so the hairline is a clean line on the skin.
// Styles are recipes of flow and length, not hand-placed spikes.
import * as THREE from 'three';
import { ellipsoid, cone, smin, smax, mesh as surfaceNets, bakeAO } from '../core/sdf.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// deterministic random per character
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// the scalp shell, head-local units (see headSculpt): kept in step with the skull there
export const CAP = { c: [0, 0.118, -0.021], r: [0.0815, 0.0965, 0.1055] };

export function buildHair(def, J, hs, mat, opts = {}) {
  const h = def.hair, s = hs.s, O = J.head, q = opts.quality ?? 1, nar = def.face.narrow ?? 1;
  const group = new THREE.Group();
  const rand = rng(h.seed || 7);
  const capC = V(...CAP.c), capR = V(CAP.r[0] * nar, CAP.r[1], CAP.r[2]);
  const P = (v) => [O[0] + v.x * s, O[1] + v.y * s, O[2] + v.z * s];
  // point on the shell by spherical angles (th: around, 0 = front, + = character's left; ph: from the crown)
  const onCap = (th, ph, lift = 1.0) => {
    const d = V(Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th));
    return { p: V(capC.x + d.x * capR.x * lift, capC.y + d.y * capR.y * lift, capC.z + d.z * capR.z * lift), n: V(d.x / capR.x, d.y / capR.y, d.z / capR.z).normalize() };
  };
  const shellR = (p) => V((p.x - capC.x) / capR.x, (p.y - capC.y) / capR.y, (p.z - capC.z) / capR.z).length();
  const shellN = (p) => V((p.x - capC.x) / capR.x ** 2, (p.y - capC.y) / capR.y ** 2, (p.z - capC.z) / capR.z ** 2).normalize();

  const locks = [];
  const style = STYLES[h.style] || STYLES.swept;
  style(locks, { rand, h, def });

  // ---- grow each lock as a centre line over the shell, then sweep a tapered, flattened section
  const vol0 = 1.04 + (h.volume ?? 0) * 0.06;
  const prims = [];          // per lock: { segs:[cone], c, R, tan:[...], t0, t1, col }
  const base = new THREE.Color(h.color), streak = new THREE.Color(h.streak || h.color);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const L of locks) {
    const { p, n } = onCap(L.th, L.ph, 1.0);
    const vol = (L.vol ?? 1.03) * vol0;
    let pos = capC.clone().add(p.clone().sub(capC).multiplyScalar(vol * 0.985));
    let dir = L.dir.clone().normalize(); dir.sub(n.clone().multiplyScalar(dir.dot(n))).normalize();
    const pts = [pos.clone()], nrm = [n.clone()];
    const steps = L.steps ?? 7, stepLen = L.len / steps;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const nn = shellN(pos);
      // follow the shell: flow and gravity laid onto the tangent plane, curl at the end
      dir.add(V(0, -(L.grav ?? 0.25) * t, 0));
      if (L.curl) dir.applyAxisAngle(nn, L.curl * t * 0.35);
      dir.addScaledVector(nn, -dir.dot(nn)).normalize();
      pos = pos.clone().addScaledVector(dir, stepLen);
      // stand off the shell by the lock's lift, swelling in the middle; free tips may fall away
      const r = shellR(pos), pk = L.peak ?? 0.45, prof = t < pk ? Math.sin(t / pk * Math.PI / 2) : Math.cos((t - pk) / (1 - pk) * Math.PI / 2) ** 0.7, rt = vol + (L.lift ?? 0.1) * 0.28 * prof;
      const rr = Math.max(rt * (1 - 0.03 * t) - (L.free ?? 0) * t * t * 0.12, Math.min(r, rt + (L.free ?? 0) * t * t * 0.2));
      pos.copy(capC.clone().add(pos.clone().sub(capC).multiplyScalar(rr / r)));
      pts.push(pos.clone()); nrm.push(shellN(pos));
    }
    // section: width w, thickness w * flat; full at the root, a point at the tip
    const segs = [], tans = [];
    const W = (t) => L.w * (t < 0.12 ? 0.8 + t * 1.7 : 1) * Math.pow(1 - t, L.taper ?? 0.9) + 0.0022;
    for (let i = 0; i < pts.length - 1; i++) {
      const t0 = i / (pts.length - 1), t1 = (i + 1) / (pts.length - 1);
      const a = P(pts[i]), b = P(pts[i + 1]);
      const ax = nrm[i].clone().add(nrm[i + 1]).normalize();
      segs.push(cone(a, b, W(t0) * s, W(t1) * s, { ax: [ax.x, ax.y, ax.z], k: L.flat ?? 0.42 }));
      tans.push(pts[i + 1].clone().sub(pts[i]).normalize());
      for (const pp of [a, b]) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pp[k]); hi[k] = Math.max(hi[k], pp[k]); }
    }
    let cx = 0, cy = 0, cz = 0;
    for (const sg of segs) { cx += sg.c[0]; cy += sg.c[1]; cz += sg.c[2]; }
    cx /= segs.length; cy /= segs.length; cz /= segs.length;
    let R = 0;
    for (const sg of segs) R = Math.max(R, Math.hypot(sg.c[0] - cx, sg.c[1] - cy, sg.c[2] - cz) + sg.R);
    const col = L.streak ? streak.clone() : base.clone().multiplyScalar(0.86 + rand() * 0.24);
    prims.push({ segs, tans, c: [cx, cy, cz], R, col, k: (L.blend ?? 0.0016) * s });
  }

  // ---- the scalp mass under the locks, cut back from the face and the nape
  const hl = h.line ?? 0;
  const cv = vol0 - 0.05, cap = ellipsoid(P(capC), [capR.x * s * cv, capR.y * s * cv, capR.z * s * cv]);
  const face = ellipsoid(P(V(0, 0.07, 0.1)), [0.073 * s, (0.083 - hl * 0.02) * s, 0.1 * s]);
  const nape = ellipsoid(P(V(0, -0.02, -0.02)), [0.1 * s, 0.08 * s, 0.12 * s]);
  const mass = (MASS[h.style] || []).map(([c, r, rot, k]) => [ellipsoid(P(V(c[0] * (c[0] ? (h.part ?? -1) : 1), c[1], c[2])), r.map(v => v * s), rot && rot.map((a, i) => i === 2 ? a * (h.part ?? -1) : a)), k * s]);
  const capD = (x, y, z) => {
    let d = cap.d(x, y, z);
    for (const [e, k] of mass) d = smin(d, e.d(x, y, z), k);
    return smax(smax(d, -face.d(x, y, z), 0.01 * s), -nape.d(x, y, z), 0.018 * s);
  };
  // nearest lock and segment, for the field and for the strand direction
  const near = { li: -1, si: 0, d: 1e9, t: V() }, soft = 0.0022 * s;
  const field = (x, y, z, track) => {
    let d = capD(x, y, z), best = 1e9;
    if (track) { near.li = -1; near.d = 1e9; near.t.set(0, 0, 0); }
    for (let li = 0; li < prims.length; li++) {
      const pr = prims[li];
      const bx = x - pr.c[0], by = y - pr.c[1], bz = z - pr.c[2];
      if (Math.sqrt(bx * bx + by * by + bz * bz) - pr.R > Math.min(d, best) + pr.k) continue;
      let dl = 1e9, si = 0;
      for (let i = 0; i < pr.segs.length; i++) { const v = pr.segs[i].d(x, y, z); if (v < dl) { dl = v; si = i; } }
      if (track) {
        if (dl < best) { best = dl; near.li = li; near.si = si; near.d = dl; }
        near.t.addScaledVector(pr.tans[si], Math.exp(-Math.max(0, dl) / soft));
      }
      // locks union hard with each other (the grooves) and softly with the scalp
      d = smin(d, dl, pr.k);
    }
    return d;
  };
  const fn = (x, y, z) => field(x, y, z, false);
  // bounds: the shell and every lock
  const cb = [P(V(capC.x - capR.x * 1.1, capC.y - capR.y * 1.2, capC.z - capR.z * 1.15)), P(V(capC.x + capR.x * 1.1, capC.y + capR.y * 1.12, capC.z + capR.z * 1.15))];
  const pad = 0.025 * s;
  const box = [Math.min(lo[0] - pad, cb[0][0]), Math.min(lo[1] - pad, cb[0][1]), Math.min(lo[2] - pad, cb[0][2]), Math.max(hi[0] + pad, cb[1][0]), Math.max(hi[1] + pad, cb[1][1]), Math.max(hi[2] + pad, cb[1][2])];
  const m = surfaceNets(fn, box, 0.0028 * s / Math.sqrt(q));
  const n = m.pos.length / 3;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(m.pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(m.nrm, 3));
  g.setIndex(new THREE.BufferAttribute(m.idx, 1));
  // strand flow, colour and how far along its lock each point lies
  const col = new Float32Array(n * 3), strand = new Float32Array(n * 3), along = new Float32Array(n), uv = new Float32Array(n * 2);
  const flow = V((h.part ?? -1) * 0.35, -0.15, -1).normalize(), nv = V(), tv = V(), capCol = base.clone().multiplyScalar(0.78);
  for (let v = 0; v < n; v++) {
    const x = m.pos[v * 3], y = m.pos[v * 3 + 1], z = m.pos[v * 3 + 2];
    field(x, y, z, true);
    nv.fromArray(m.nrm, v * 3);
    let c = capCol, a = 0.05;
    // a lock's own colour only on its own surface; the flow blends between neighbouring locks
    const cd = capD(x, y, z);
    if (near.li >= 0 && near.d < Math.max(cd, 0) + 0.0008 * s) { const pr = prims[near.li]; c = pr.col; a = (near.si + 0.5) / pr.segs.length; }
    tv.copy(flow).multiplyScalar(0.15).add(near.t);
    tv.addScaledVector(nv, -tv.dot(nv)).normalize();
    strand[v * 3] = tv.x; strand[v * 3 + 1] = tv.y; strand[v * 3 + 2] = tv.z;
    col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b;
    along[v] = a;
    uv[v * 2] = x + z; uv[v * 2 + 1] = y;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('strand', new THREE.BufferAttribute(strand, 3));
  g.setAttribute('along', new THREE.BufferAttribute(along, 1));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setAttribute('ao', new THREE.BufferAttribute(bakeAO(fn, m.pos, m.nrm, 0.006 * s), 1));
  const hm = new THREE.Mesh(g, mat.hairM || mat.hairS);
  hm.name = 'hair';
  group.add(hm);
  // the band: a slim gilt circlet round the head, under the hair at the brow
  if (h.band) {
    const pts = [];
    for (let i = 0; i <= 48; i++) {
      const th = i / 48 * Math.PI * 2;
      const { p, n: nn } = onCap(th, 1.02 - 0.12 * Math.cos(th), 1.0);
      pts.push(V(...P(p.addScaledVector(nn, 0.004))));
    }
    group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 64, 0.0028 * s, 6, true), mat.gilt));
  }
  group.userData.locks = locks.length;
  return group;
}

// the mass under the locks, per style: [centre, radii, rotation, blend]; x and z-rotation follow the part
const MASS = {
  swept: [[[0, 0.17, 0.01], [0.068, 0.05, 0.09], null, 0.03], [[0.02, 0.175, 0.06], [0.058, 0.032, 0.042], [0.3, 0, 0.3], 0.025]],
  tied: [], tail: [[[0, 0.17, -0.075], [0.028, 0.028, 0.032], null, 0.02]], crop: [], pinned: [[[0, 0.07, -0.105], [0.04, 0.035, 0.03], null, 0.02]],
};

// ---- styles. th: around the head from the front (radians, + is the character's left);
// ph: down from the crown. dir: the flow before it is laid onto the shell. w: half-width of the
// lock at its root (head units); flat: thickness as a fraction of width.
const STYLES = {
  // Kael: gold, layered, swept up and back from the brow with a fringe falling to his right,
  // the one dark streak at the front left. Short at the nape.
  swept(L, { rand, h }) {
    const side = h.part ?? -1;
    // the lift at the brow: broad locks rising from the hairline and sweeping back over the crown
    for (let i = 0; i < 5; i++) {
      const th = (i / 4 - 0.5) * 1.5 + side * 0.1, ph = 0.86 + rand() * 0.06;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.3 - side * 0.15, 1, -0.5), len: 0.17 + rand() * 0.02, w: 0.024, flat: 0.45, lift: 0.75, peak: 0.3, grav: 0.0, curl: (rand() - 0.5) * 0.2, vol: 1.02 });
    }
    // crown and back: clumps lying back and down, alternating so the grooves read
    for (let i = 0; i < 8; i++) {
      const th = (i / 7 - 0.5) * 2.6 + (rand() - 0.5) * 0.12, ph = 0.3 + rand() * 0.2;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.5, -0.1, -1), len: 0.16 + rand() * 0.03, w: 0.024, flat: 0.45, lift: 0.4, grav: 0.25, curl: (rand() - 0.5) * 0.3, vol: 1.03, free: 0.3 });
    }
    // fringe: broad locks from the front of the crown falling over the brow toward his right
    for (let i = 0; i < 4; i++) {
      const th = side * (0.36 - i * 0.24), ph = 0.48 + i * 0.03;
      L.push({ th, ph, dir: V(side * (0.55 - i * 0.1), -1, 0.45), len: 0.115 + i * 0.008 + rand() * 0.008, w: 0.03 - i * 0.0012, flat: 0.42, lift: 0.45, peak: 0.3, grav: 0.35, curl: side * 0.25, vol: 1.05, free: 0.8, taper: 1.15 });
    }
    // sides: layers over the ears that end in points
    for (const k of [-1, 1]) for (let i = 0; i < 3; i++) {
      const th = k * (1.15 + i * 0.4), ph = 0.8 + rand() * 0.1;
      L.push({ th, ph, dir: V(k * 0.1, -1, -0.45), len: 0.08 + rand() * 0.02, w: 0.02, flat: 0.42, lift: 0.25, grav: 0.3, vol: 1.03, free: 0.6 });
    }
    // nape: short, tucked, pointed
    for (let i = 0; i < 4; i++) {
      const th = Math.PI + (i / 3 - 0.5) * 1.4, ph = 1.0 + rand() * 0.12;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.2, -1, -0.2), len: 0.065 + rand() * 0.015, w: 0.022, flat: 0.42, lift: 0.25, grav: 0.3, vol: 1.03, free: 0.5 });
    }
    // the streak the Gilding never took, front left, crossing the fringe
    L.push({ th: -side * 0.22, ph: 0.6, dir: V(side * 0.6, -1, 0.45), len: 0.11, w: 0.014, flat: 0.5, lift: 0.5, peak: 0.25, grav: 0.4, curl: side * 0.2, vol: 1.07, free: 1.0, streak: true });
  },
  // Swept straight back and tied low at the nape (Vant).
  tied(L, { rand }) {
    for (let i = 0; i < 13; i++) {
      const th = (i / 12 - 0.5) * 3.2, ph = 0.5 + rand() * 0.08;
      L.push({ th, ph, dir: V(Math.sin(th) * -0.3, 0.1, -1), len: 0.2 + rand() * 0.02, w: 0.02, flat: 0.32, lift: 0.04, grav: 0.22, vol: 1.01 });
    }
    for (let i = 0; i < 4; i++) L.push({ th: Math.PI + (i - 1.5) * 0.08, ph: 1.4, dir: V(0, -1, -0.2), len: 0.12, w: 0.012, flat: 0.6, lift: 0.0, grav: 0.6, vol: 1.06 });
  },
  // High tail with two long temple locks (Lucan).
  tail(L, { rand }) {
    for (let i = 0; i < 14; i++) {
      const th = (i / 14) * Math.PI * 2, ph = 1.05;
      L.push({ th, ph, dir: V(-Math.sin(th) * 0.4, 1, -Math.cos(th) * 0.4 - 0.5), len: 0.13, w: 0.02, flat: 0.32, lift: 0.0, grav: -0.05, vol: 1.01 });
    }
    for (let i = 0; i < 5; i++) L.push({ th: Math.PI + (i - 2) * 0.1, ph: 0.45, dir: V((rand() - 0.5) * 0.4, -0.2, -1), len: 0.3 + rand() * 0.05, w: 0.016, flat: 0.55, lift: 0.5, grav: 0.55, vol: 1.08 });
    for (const k of [-1, 1]) L.push({ th: k * 1.0, ph: 0.95, dir: V(k * 0.05, -1, 0.2), len: 0.2, w: 0.012, flat: 0.5, lift: 0.08, grav: 0.4, vol: 1.04 });
  },
  // Short crop (Oswin).
  crop(L, { rand }) {
    for (let i = 0; i < 24; i++) {
      const th = (rand() - 0.5) * 6.2, ph = 0.2 + rand() * 1.0;
      L.push({ th, ph, dir: V(Math.sin(th) * 0.2, 0.2, Math.cos(th) * 0.4 - 0.4), len: 0.045 + rand() * 0.015, w: 0.018, flat: 0.45, lift: 0.4, grav: 0.1, vol: 1.02 });
    }
  },
  // Pinned flat with a knot (Petra).
  pinned(L, { rand }) {
    for (let i = 0; i < 14; i++) {
      const th = (i / 13 - 0.5) * 3.6, ph = 0.45;
      L.push({ th, ph, dir: V(-Math.sin(th) * 0.3, -0.2, -1), len: 0.16, w: 0.02, flat: 0.3, lift: 0.0, grav: 0.1, vol: 1.01 });
    }
    for (let i = 0; i < 6; i++) L.push({ th: Math.PI + (rand() - 0.5) * 0.6, ph: 1.15 + rand() * 0.2, dir: V(rand() - 0.5, 0.8, -0.6), len: 0.07, w: 0.02, flat: 0.6, lift: 0.6, grav: -0.2, curl: 2.5, vol: 1.1 });
  },
};
