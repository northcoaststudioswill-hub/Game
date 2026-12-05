// Bakes a Draft body plan (anatomy.js) into one geometry: every primitive in its joint's space, with
// the attributes the pencil shader reads: aPart (which joint poses it), aFinish (how finished the
// drawing is at that vertex), aAccent (wash, eye, highlight). Also measures each joint's centre, so a
// hit can be put on the part it landed on. One bake per plan, shared by every Draft of that kind.

import * as THREE from 'three';

const V = THREE.Vector3;
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A primitive's finish at a point given as its parameter t (limbs) or its local coordinate (others). */
export function finishAt(pr, t) {
  if (pr.k === 'limb') return pr.fin[0] + (pr.fin[1] - pr.fin[0]) * t;
  if (Array.isArray(pr.fin)) return pr.fin[0] + (pr.fin[1] - pr.fin[0]) * t;
  return pr.fin;
}

function out() { return { pos: [], nor: [], fin: [], idx: [] }; }
function push(o, p, n, f) { o.pos.push(p.x, p.y, p.z); o.nor.push(n.x, n.y, n.z); o.fin.push(f); }

/** A tapered tube from a to b, its middle swelled by `belly`, closed by hemispheres. */
function limb(pr, o, around = 9, along = 6, cap = 3) {
  const a = new V(...pr.a), b = new V(...pr.b), d = b.clone().sub(a), len = d.length(); d.normalize();
  const u = new V(1, 0, 0); if (Math.abs(d.x) > 0.9) u.set(0, 0, 1);
  const w = new V().crossVectors(d, u).normalize(); u.crossVectors(w, d).normalize();
  const [r0, r1] = pr.r, belly = pr.belly || 0;
  const rad = (t) => (r0 + (r1 - r0) * t) * (1 + belly * Math.sin(Math.PI * t));
  const rings = [];
  for (let i = cap; i >= 1; i--) { const th = (i / cap) * Math.PI / 2; rings.push({ s: -Math.cos(th) * r0 * 0.9, r: Math.sin(th) * r0 * 0.999 + 1e-4, t: 0, cap: -1, th }); }
  for (let i = 0; i <= along; i++) { const t = i / along; rings.push({ s: t * len, r: rad(t), t, cap: 0 }); }
  for (let i = 1; i <= cap; i++) { const th = (1 - i / cap) * Math.PI / 2; rings.push({ s: len + Math.cos(th) * r1 * 0.9, r: Math.sin(th) * r1 * 0.999 + 1e-4, t: 1, cap: 1, th }); }
  const base = o.pos.length / 3, P = new V(), N = new V(), R = new V();
  rings.forEach((g, ri) => {
    let dr = 0;
    if (!g.cap) { const e = 0.01; dr = (rad(Math.min(1, g.t + e)) - rad(Math.max(0, g.t - e))) / (len * 2 * e); }
    for (let j = 0; j < around; j++) {
      const ph = (j / around) * Math.PI * 2;
      R.copy(u).multiplyScalar(Math.cos(ph)).addScaledVector(w, Math.sin(ph));
      P.copy(a).addScaledVector(d, g.s).addScaledVector(R, g.r);
      if (g.cap) N.copy(R).multiplyScalar(Math.sin(g.th)).addScaledVector(d, g.cap * Math.cos(g.th)).normalize();
      else N.copy(R).addScaledVector(d, -dr).normalize();
      push(o, P, N, finishAt(pr, g.t));
    }
    if (ri) for (let j = 0; j < around; j++) {
      const j1 = (j + 1) % around, A = base + (ri - 1) * around, B = base + ri * around;
      o.idx.push(A + j, B + j1, B + j, A + j, A + j1, B + j1);
    }
  });
}

function ellipsoid(pr, o, flat = 0) {
  const g = new THREE.SphereGeometry(1, 14, 10), Pa = g.attributes.position;
  const base = o.pos.length / 3, [cx, cy, cz] = pr.c, [rx, ry, rz] = pr.r, P = new V(), N = new V();
  for (let i = 0; i < Pa.count; i++) {
    let x = Pa.getX(i), y = Pa.getY(i), z = Pa.getZ(i);
    let nx = x / rx, ny = y / ry, nz = z / rz;
    if (flat && Math.abs(x) > flat) { x = Math.sign(x) * flat; nx = Math.sign(x) * 3 / rx; }    // the side plane of a Loomis head
    P.set(cx + x * rx, cy + y * ry, cz + z * rz); N.set(nx, ny, nz).normalize();
    let f;
    if (pr.k === 'head') f = finishAt(pr, smooth(-0.55, 0.8, y));                               // from the jaw (unresolved) to the crown
    else if (pr.finAxis !== undefined) f = finishAt(pr, smooth(pr.finRange[0], pr.finRange[1], [P.x - cx, P.y - cy, P.z - cz][pr.finAxis]));
    else f = finishAt(pr, 0);
    push(o, P, N, f);
  }
  for (const ix of g.index.array) o.idx.push(base + ix);
  g.dispose();
}

function box(pr, o) {
  const g = new THREE.BoxGeometry(1, 1, 1, 3, 2, 2), Pa = g.attributes.position;
  const base = o.pos.length / 3, P = new V(), N = new V();
  for (let i = 0; i < Pa.count; i++) {
    const x = Pa.getX(i), y = Pa.getY(i), z = Pa.getZ(i);
    // softened: pulled a quarter of the way toward a sphere
    P.set(x, y, z); const l = P.length(); P.lerp(P.clone().normalize().multiplyScalar(0.62), 0.25);
    N.set(x, y, z).normalize();
    P.set(pr.c[0] + P.x * pr.s[0], pr.c[1] + P.y * pr.s[1], pr.c[2] + P.z * pr.s[2]);
    push(o, P, N, finishAt(pr, 0) + (l > 0 ? 0 : 0));
  }
  for (const ix of g.index.array) o.idx.push(base + ix);
  g.dispose();
}

/** The plan's geometry and per-joint centres (cached on the plan). */
export function bakePlan(plan) {
  if (plan._baked) return plan._baked;
  const pos = [], nor = [], fin = [], part = [], acc = [], idx = [];
  const centres = [];
  plan.joints.forEach((j, pi) => {
    const c = new V(); let n = 0;
    for (const pr of j.prims) {
      const o = out();
      if (pr.k === 'limb') limb(pr, o, pr.r[0] < 0.02 ? 5 : 9, pr.r[0] < 0.02 ? 4 : 6, pr.r[0] < 0.02 ? 2 : 3);
      else if (pr.k === 'ell') ellipsoid(pr, o);
      else if (pr.k === 'head') ellipsoid(pr, o, 0.8);
      else if (pr.k === 'box') box(pr, o);
      const base = pos.length / 3;
      pos.push(...o.pos); nor.push(...o.nor); fin.push(...o.fin);
      for (let k = 0; k < o.pos.length / 3; k++) { part.push(pi); acc.push(pr.acc || 0); }
      for (const ix of o.idx) idx.push(base + ix);
      if (!pr.acc) {
        if (pr.k === 'limb') c.add(new V(...pr.a).add(new V(...pr.b)).multiplyScalar(0.5)); else c.add(new V(...pr.c));
        n++;
      }
    }
    centres.push(n ? c.multiplyScalar(1 / n) : c);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('aFinish', new THREE.Float32BufferAttribute(fin, 1));
  geo.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  geo.setAttribute('aAccent', new THREE.Float32BufferAttribute(acc, 1));
  geo.setIndex(idx);
  geo.boundingSphere = new THREE.Sphere(new V(0, 1.2, 0), 4);
  plan._baked = { geo, centres, tris: idx.length / 3 };
  return plan._baked;
}
