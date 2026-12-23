// Contour Anatomy geometry construction.
//
// Turns anatomical guide surfaces into four batched, skinned buffers:
//   contour  - camera-facing ribbons: closely spaced anatomical contour rings,
//              longitudinal flow lines and facial contours (drawn on the surface)
//   energy   - internal filaments, helices and cores (drawn inside the body)
//   sections - luminous cross-section discs at joints
//   shell    - the selectively translucent guide surface itself
// Every vertex carries joint weights taken from the same per-chain weight
// functions, so all layers deform together. Vertices of the right arm also carry
// a second, "reinforced" position used by the memory transformation.

import * as THREE from 'three';
import { clamp, lerp, smoothstep, angleDiff } from '../core/math.js';
const PI = Math.PI;

const _p = new THREE.Vector3(), _n = new THREE.Vector3(), _a = new THREE.Vector3();
const _T = new THREE.Vector3(), _F = new THREE.Vector3(), _S = new THREE.Vector3();

/** Accumulates polylines as screen-facing ribbon strips. */
class RibbonBatch {
  constructor() {
    this.pos = []; this.tan = []; this.nor = []; this.par = []; this.flo = [];
    this.si = []; this.sw = []; this.apos = []; this.atan = []; this.anor = []; this.mor = []; this.srf = []; this.exp = [];
    this.index = []; this.count = 0; this.lines = 0;
  }

  /**
   * pts: [{p, n?, w, flow, ap?, an?, st?, wm?, pl?}]  o: {closed, width, bright, phase, region, w0=1, w1=1, aligned, tone}
   * pl = how closed the surface is under the point (0 open groove .. 1 plate); aligned ribbons lie in the surface
   * (lamellae) instead of facing the camera.
   */
  addLine(pts, o) {
    const n = pts.length;
    if (n < 2) return;
    const closed = !!o.closed;
    const base = this.count;
    const phase = o.phase ?? Math.random();
    let along = 0;
    const tan = new THREE.Vector3(), atan = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const pt = pts[i];
      const prev = pts[closed ? (i - 1 + n) % n : Math.max(i - 1, 0)];
      const next = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
      tan.copy(next.p).sub(prev.p).normalize();
      const ap = pt.ap || pt.p, an = pt.an || pt.n;
      atan.copy(next.ap || next.p).sub(prev.ap || prev.p).normalize();
      if (i > 0) along += pt.p.distanceTo(pts[i - 1].p);
      for (const side of [-1, 1]) {
        this.pos.push(pt.p.x, pt.p.y, pt.p.z);
        this.tan.push(tan.x, tan.y, tan.z);
        if (pt.n) this.nor.push(pt.n.x, pt.n.y, pt.n.z); else this.nor.push(0, 0, 0);
        this.par.push(side, o.width * (pt.wm ?? 1), o.bright, phase);
        this.flo.push(pt.flow ?? 0, pt.p.y / 1.8, o.region ?? 0, along);
        pushSkin(this.si, this.sw, pt.w);
        this.apos.push(ap.x, ap.y, ap.z);
        this.atan.push(atan.x, atan.y, atan.z);
        if (an) this.anor.push(an.x, an.y, an.z); else this.anor.push(0, 0, 0);
        this.mor.push(pt.st ?? 0, o.w0 ?? 1, o.w1 ?? 1);
        this.srf.push(pt.pl ?? 0, o.aligned ? 1 : 0, o.tone ?? 0);
        if (pt.ex) this.exp.push(pt.ex.x, pt.ex.y, pt.ex.z); else this.exp.push(0, 0, 0);
      }
    }
    const segs = closed ? n : n - 1;
    for (let i = 0; i < segs; i++) {
      const a = base + i * 2, b = base + ((i + 1) % n) * 2;
      this.index.push(a, a + 1, b, a + 1, b + 1, b);
    }
    this.count += n * 2;
    this.lines++;
  }

  toGeometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('aTangent', new THREE.Float32BufferAttribute(this.tan, 3));
    g.setAttribute('aNormal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('aParams', new THREE.Float32BufferAttribute(this.par, 4));
    g.setAttribute('aFlow', new THREE.Float32BufferAttribute(this.flo, 4));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setAttribute('aAltPos', new THREE.Float32BufferAttribute(this.apos, 3));
    g.setAttribute('aAltTangent', new THREE.Float32BufferAttribute(this.atan, 3));
    g.setAttribute('aAltNormal', new THREE.Float32BufferAttribute(this.anor, 3));
    g.setAttribute('aMorph', new THREE.Float32BufferAttribute(this.mor, 3));
    g.setAttribute('aSurf', new THREE.Float32BufferAttribute(this.srf, 3));
    g.setAttribute('aExpr', new THREE.Float32BufferAttribute(this.exp, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.index, 1) : new THREE.Uint16BufferAttribute(this.index, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.5);
    return g;
  }
}

function pushSkin(si, sw, w) {
  for (let k = 0; k < 4; k++) {
    if (w && k < w.length) { si.push(w[k][0]); sw.push(w[k][1]); } else { si.push(0); sw.push(0); }
  }
}

/** Evaluates a region's surface (and its reinforced alternative) at (u, th). */
function samplePoint(region, u, th, lift = 0, uRing = u) {
  const loft = region.loft;
  const ue = clamp(u, region.shellU0 + 1e-4, region.shellU1 - 1e-4);
  const p = loft.point(ue, th, new THREE.Vector3());
  const n = loft.normal(ue, th, new THREE.Vector3());
  if (lift) p.addScaledVector(n, lift);
  const pt = { p, n, w: region.weights(ue), flow: region.flow(ue), pl: closed(region.plate(ue, th)) };
  const alt = region.alt;
  if (alt) {
    if (alt.loft) {
      const ua = clamp(alt.remapU(uRing) + (u - uRing), region.shellU0 + 1e-4, region.shellU1 - 1e-4);
      const tha = th + alt.twist(uRing);
      pt.ap = alt.loft.point(ua, tha, new THREE.Vector3());
      pt.an = alt.loft.normal(ua, tha, new THREE.Vector3());
      if (lift) pt.ap.addScaledVector(pt.an, lift);
    } else {
      loft.axis(ue, _a);
      pt.ap = p.clone().sub(_a).multiplyScalar(alt.scale).add(_a);
      pt.an = n;
    }
    pt.st = alt.stagger(uRing);
  }
  return pt;
}

const warpTheta = (s, k) => (k ? s - k * Math.sin(s) : s);
/** Plate field -> how closed the surface is (lamella duty). */
const closed = (f) => smoothstep(0.20, 0.74, f);

/**
 * Iso-lines of fn(u, th) = level on a (u, th) grid that wraps in th (marching squares).
 * Returns polylines of [u, th]; closed loops repeat their first point.
 */
function isoLines(fn, u0, u1, nu, nth, level) {
  const du = (u1 - u0) / nu, dth = Math.PI * 2 / nth;
  const val = new Float32Array((nu + 1) * nth);
  for (let i = 0; i <= nu; i++) for (let j = 0; j < nth; j++) val[i * nth + j] = fn(u0 + i * du, -Math.PI + j * dth) - level;
  const at = (i, j) => val[i * nth + (j % nth)];
  const pts = new Map(), segs = [], adj = new Map();
  const edge = (i, j, vert) => {
    const key = (i * nth + (j % nth)) * 2 + (vert ? 1 : 0);
    if (!pts.has(key)) {
      const a = at(i, j), b = vert ? at(i + 1, j) : at(i, j + 1);
      const t = a / (a - b);
      pts.set(key, vert ? [u0 + (i + t) * du, -Math.PI + j * dth] : [u0 + i * du, -Math.PI + (j + t) * dth]);
    }
    return key;
  };
  const TABLE = [[], [[3, 0]], [[0, 1]], [[3, 1]], [[1, 2]], [[3, 0], [1, 2]], [[0, 2]], [[3, 2]], [[2, 3]], [[0, 2]], [[0, 1], [2, 3]], [[1, 2]], [[1, 3]], [[0, 1]], [[3, 0]], []];
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nth; j++) {
      const c = (at(i, j) > 0 ? 1 : 0) | (at(i, j + 1) > 0 ? 2 : 0) | (at(i + 1, j + 1) > 0 ? 4 : 0) | (at(i + 1, j) > 0 ? 8 : 0);
      for (const [ea, eb] of TABLE[c]) {
        const key = (e) => (e === 0 ? edge(i, j, false) : e === 1 ? edge(i, j + 1, true) : e === 2 ? edge(i + 1, j, false) : edge(i, j, true));
        const ka = key(ea), kb = key(eb), id = segs.length;
        segs.push([ka, kb, false]);
        for (const kk of [ka, kb]) { if (!adj.has(kk)) adj.set(kk, []); adj.get(kk).push(id); }
      }
    }
  }
  const lines = [];
  for (let s0 = 0; s0 < segs.length; s0++) {
    if (segs[s0][2]) continue;
    segs[s0][2] = true;
    const keys = [segs[s0][0], segs[s0][1]];
    for (const dir of [1, 0]) {
      for (;;) {
        const end = dir ? keys[keys.length - 1] : keys[0];
        const nxt = (adj.get(end) || []).find((id) => !segs[id][2]);
        if (nxt === undefined) break;
        segs[nxt][2] = true;
        const other = segs[nxt][0] === end ? segs[nxt][1] : segs[nxt][0];
        if (dir) keys.push(other); else keys.unshift(other);
      }
    }
    lines.push(keys.map((kk) => pts.get(kk)));
  }
  return lines;
}

/** Points round a ring: all of them on the head and the fingers; elsewhere fewer, where the chord still misses the round by a tenth of a millimetre. */
const lean = (R) => (R.shellSegs || R.isFinger || R.segs < 40 ? R.segs : Math.round(R.segs * 0.75));

export function buildContourGeometry(def, anatomy, opts = {}) {
  const density = opts.density ?? 1;
  const contour = new RibbonBatch(), energy = new RibbonBatch();
  const W_PRIMARY = 0.0027, W_SECOND = 0.00135;
  let ringCount = 0;
  const idx = (n) => def.byName[n].index;

  // ---------------------------------------------------------------- contour lamellae, flow lines, facial contours
  for (const R of anatomy.regions) {
    // Contour rings. Each is a lamella lying in the surface whose width follows the plate field:
    // nearly touching its neighbours over muscle and bone, a luminous thread in the grooves between.
    let u = R.u0, kRing = 0;
    while (u <= R.u1) {
      const primary = kRing % R.primaryEvery === 0;
      const sp = Math.max(0.0015, R.spacing(u)) / density;
      const pts = [];
      const segs = lean(R);
      for (let j = 0; j < segs; j++) {
        const s = -Math.PI + (j / segs) * Math.PI * 2;
        const th = warpTheta(s, R.thetaWarp);
        const uu = u + R.tilt(u, th);
        const pt = samplePoint(R, uu, th, 0, u);
        const mask = R.ringFade ? R.ringFade(uu, th) : R.ringMask ? R.ringMask(uu, th) : 1;
        pt.wm = Math.max(sp * lerp(primary ? 0.17 : 0.105, R.lamella ?? 0.87, pt.pl), primary ? 0.0017 : 0.0011) * mask;
        pts.push(pt);
      }
      contour.addLine(pts, {
        closed: true, region: R.id, aligned: true,
        width: 1, bright: primary ? 0.92 : 0.60, tone: primary ? 0 : 0.10 + 0.22 * ((kRing * 0.618) % 1),
        w1: R.alt && R.alt.loft ? (primary ? 1.3 : 1.1) : 1,
      });
      ringCount++; kRing++;
      u += sp;
    }

    // longitudinal anatomical lines
    for (const L of R.longs || []) {
      const pts = [], steps = Math.max(4, Math.ceil((L.u1 - L.u0) / 0.007));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, uu = lerp(L.u0, L.u1, t);
        const pt = samplePoint(R, uu, L.th + (L.drift || 0) * t, 0.0009, uu);
        pt.wm = 0.35 + 0.65 * Math.sin(Math.PI * t) ** 0.5;
        pts.push(pt);
      }
      contour.addLine(pts, { region: R.id, width: W_PRIMARY * (L.width ?? 1), bright: L.bright ?? 0.8 });
    }

    // plate outlines: the true edge of every closed surface, traced as a luminous contour
    if (R.outline && opts.outlines !== false) {
      const nu = Math.ceil((R.shellU1 - R.shellU0) / 0.0035), nth = Math.max(96, R.segs * 2);
      for (const level of R.outline) {
        for (const line of isoLines(R.plate, R.shellU0 + 1e-3, R.shellU1 - 1e-3, nu, nth, level)) {
          if (line.length < 10) continue;
          const pts = [];
          for (let i = 0; i < line.length; i += 2) { const pt = samplePoint(R, line[i][0], line[i][1], 0.0011); pt.pl = 0; pts.push(pt); }
          const loop = line[0] === line[line.length - 1];
          contour.addLine(pts, { closed: loop, region: R.id, width: W_SECOND * 1.25, bright: 0.86 });
        }
      }
    }

    // reinforcement struts (zero width until the arm is transformed)
    for (const L of R.struts || []) {
      const pts = [], steps = Math.ceil((L.u1 - L.u0) / 0.008);
      for (let i = 0; i <= steps; i++) {
        const uu = lerp(L.u0, L.u1, i / steps);
        const pt = samplePoint(R, uu, L.th, 0.0005, uu);
        pt.ap = R.alt.loft.point(uu, L.th, new THREE.Vector3());
        pt.an = R.alt.loft.normal(uu, L.th, new THREE.Vector3());
        pt.ap.addScaledVector(pt.an, 0.0025);
        pt.pl = 0;
        pts.push(pt);
      }
      contour.addLine(pts, { region: R.id, width: W_PRIMARY * 1.1, bright: 1.0, w0: 0, w1: 1 });
    }

    // facial / feature contours
    for (const Fd of R.features || []) {
      for (const mirror of Fd.sym ? [1, -1] : [1]) {
        const vs = R.headDims ? R.headDims.Hh : 1;
        const ctrl = Fd.pts.map(([th, v]) => new THREE.Vector3(th * mirror, v * vs, 0));
        const curve = new THREE.CatmullRomCurve3(ctrl, false, 'centripetal');
        const pts = [], steps = Fd.pts.length * 7;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps, c = curve.getPoint(t);
          const pt = samplePoint(R, c.y, c.x, 0.0010);
          if (Fd.ex) {   // expression: where this point of the stroke goes under effort, as an offset in rest space
            const [dth, dv] = Fd.ex(t);
            pt.ex = samplePoint(R, c.y + dv * vs, c.x + dth * mirror, 0.0010).p.sub(pt.p);
          }
          // drawn like a fine pen stroke: tapered ends; between engraved (on the surface) and luminous (a thread)
          pt.pl = Fd.pl ?? 0.45;
          if (Fd.taper !== false) pt.wm = 0.25 + 0.75 * Math.pow(Math.sin(Math.PI * t), 0.6);
          pts.push(pt);
        }
        contour.addLine(pts, { region: R.id, width: W_PRIMARY * (Fd.width ?? 1) * 1.35, bright: Fd.bright ?? 1 });
      }
    }

    // the ear: nested contours lifted off the head. They climb to the helix rim and fall back into the
    // bowl, like the contour lines of a small relief map; the ear stands free at the back and top.
    if (R.ear) {
      const E = R.ear, vs = R.headDims.Hh;
      const LEVELS = [
        // shrink, lift (m), brightness, lamella
        [1.00, 0.0015, 0.70, 0.0],
        [0.965, 0.0055, 0.80, 0.0],
        [0.925, 0.0095, 0.92, 0.0],
        [0.875, 0.0125, 1.05, 1.0],   // helix rim: a closed ivory band
        [0.800, 0.0120, 0.90, 1.0],
        [0.700, 0.0095, 0.80, 0.0],   // antihelix falling into the bowl
        [0.580, 0.0062, 0.72, 0.0],
        [0.440, 0.0032, 0.62, 0.0],
        [0.300, 0.0012, 0.55, 0.0],   // concha floor
      ];
      for (const mirror of [1, -1]) {
        const ctrl = E.outline.map(([th, v]) => new THREE.Vector3(th, v, 0));
        const curve = new THREE.CatmullRomCurve3(ctrl, true, 'centripetal');
        const ring = curve.getSpacedPoints(44).slice(0, 44);
        const [cth, cv] = E.center;
        LEVELS.forEach(([k, lift, br, lam], li) => {
          const gap = k > 0.82 ? 0 : 0.55 + (0.82 - k) * 1.6;   // half-width of the opening, radians
          let start = 0;
          if (gap) { // rotate the ring so the opening sits at its ends
            const ang = (c) => Math.atan2((c.y - cv) * 0.55, c.x - cth);
            const gapDir = Math.atan2(-0.35, -1);
            start = ring.findIndex((c) => Math.abs(angleDiff(ang(c), gapDir)) > gap && Math.abs(angleDiff(ang(ring[(ring.indexOf(c) + 43) % 44]), gapDir)) <= gap);
            if (start < 0) start = 0;
          }
          const seq = gap ? ring.slice(start).concat(ring.slice(0, start)).filter((c) => Math.abs(angleDiff(Math.atan2((c.y - cv) * 0.55, c.x - cth), Math.atan2(-0.35, -1))) > gap) : ring;
          const pts = seq.map((c) => {
            const th = cth + (c.x - cth) * k, v = cv + (c.y - cv) * k;
            // attached along the front edge, free behind and above; the lobe stays low
            const back = smoothstep(-0.14, 0.14, c.x - cth), top = smoothstep(0.36, 0.52, c.y);
            const h = lift * (0.40 + 0.60 * back) * (0.55 + 0.45 * top);
            const pt = samplePoint(R, v * vs, th * mirror, h);
            pt.pl = lam;
            pt.wm = lam ? 0.0032 : 1;
            return pt;
          });
          contour.addLine(pts, lam
            ? { closed: true, region: R.id, aligned: true, width: 1, bright: br, tone: 0.1 }
            : { closed: !gap, region: R.id, width: W_PRIMARY * (li === 0 ? 0.9 : 0.75), bright: br });
        });
        // tragus: a small fold in front of the opening
        const tr = [[1.455, 0.420], [1.475, 0.448], [1.478, 0.478], [1.462, 0.500]].map(([th, v]) => samplePoint(R, v * vs, th * mirror, 0.0045));
        contour.addLine(tr, { region: R.id, width: W_PRIMARY * 0.8, bright: 0.85 });
      }
    }

    // hair: strands swept back from the hairline over the skull and gathered into a knot at the occiput.
    // Each strand is the cut of the head by a half-plane hinged on the brow-to-knot axis, so the strands
    // fan apart over the crown and converge again, narrowing as they go.
    if (R.hair) {
      const H = R.hair, Hh = R.headDims.Hh, y0 = R.headDims.chinY, loft = R.loft;
      const F = new THREE.Vector3(0, y0 + H.front[0] * Hh, H.front[1]), K = new THREE.Vector3(0, y0 + H.knot[0] * Hh, H.knot[1]);
      const ax = K.clone().sub(F), len = ax.length(); ax.normalize();
      const e1 = new THREE.Vector3(0, 1, 0).addScaledVector(ax, -ax.y).normalize(), e2 = new THREE.Vector3().crossVectors(e1, ax);
      const c = new THREE.Vector3(), q = new THREE.Vector3(), P = new THREE.Vector3(), d = new THREE.Vector3();
      const param = (p) => {
        const uu = clamp(p.y - y0, 1e-4, Hh - 1e-4);
        loft.axis(uu, c);
        loft.point(uu, 0, q); const bf = Math.abs(q.z - c.z); loft.point(uu, Math.PI, q); const bb = Math.abs(q.z - c.z);
        loft.point(uu, Math.PI / 2, q); const a = Math.abs(q.x - c.x);
        const dz = p.z - c.z;
        return [uu, Math.atan2((p.x - c.x) / a, dz / (dz >= 0 ? bf : bb))];
      };
      const inside = (p) => {
        if (p.y <= y0 + 1e-3 || p.y >= y0 + Hh - 1e-3) return false;
        const [uu, th] = param(p);
        loft.point(uu, th, q);
        return Math.hypot(p.x - c.x, p.z - c.z) < Math.hypot(q.x - c.x, q.z - c.z);
      };
      // Along the axis the cuts are perpendicular rays; near the knot they pivot about a point inside the
      // skull so the strands also cover the back of the head and converge on the knot from every side.
      const count = H.count, dphi = (H.spread * 2) / (count - 1), NA = 38, NP = 16, NS = NA + NP, PSI = 1.30;
      const O = K.clone().addScaledVector(ax, -0.028), lenO = len - 0.028, ray = new THREE.Vector3();
      // surface point of strand direction d at (fractional) sample f, or null off the hair
      const cast = (d, f) => {
        if (f <= NA) { const sN = f / NA; P.copy(F).addScaledVector(ax, lenO * (1 - (1 - sN) * (1 - sN) * 0.985)); ray.copy(d); }
        else { const psi = PSI * (f - NA) / NP; P.copy(O); ray.copy(d).multiplyScalar(Math.cos(psi)).addScaledVector(ax, Math.sin(psi)); }
        if (!inside(P)) return null;
        let lo = 0, hi = 0.24;
        for (let it = 0; it < 16; it++) { const mid = (lo + hi) / 2; q.copy(P).addScaledVector(ray, mid); if (inside(q.clone())) lo = mid; else hi = mid; }
        const [uu, th] = param(P.clone().addScaledVector(ray, lo));
        return lo > 0.004 && (R.ringMask ? 1 - R.ringMask(uu, th) : 1) > 0.5 ? samplePoint(R, uu, th, 0.0016) : null;
      };
      // exact end of a strand between a sample on the hair (a) and one off it (b)
      const edgeAt = (d, a, b) => { let pt = null; for (let it = 0; it < 7; it++) { const m = (a + b) / 2, h = cast(d, m); if (h) { a = m; pt = h; } else b = m; } return pt; };
      const strands = [];
      for (let k = 0; k < count; k++) {
        const phi = -H.spread + k * dphi;
        d.copy(e1).multiplyScalar(Math.cos(phi)).addScaledVector(e2, Math.sin(phi));
        const hits = new Array(NS + 1).fill(null);
        for (let i = 0; i <= NS; i++) hits[i] = cast(d, i);
        strands.push({ hits, d: d.clone() });
      }
      strands.forEach(({ hits, d: dk }, k) => {
        // longest unbroken run above the hairline
        let best = [0, -1], start = -1;
        for (let i = 0; i <= NS + 1; i++) {
          const on = i <= NS && hits[i];
          if (on && start < 0) start = i;
          if (!on && start >= 0) { if (i - 1 - start > best[1] - best[0]) best = [start, i - 1]; start = -1; }
        }
        if (best[1] - best[0] < 5) return;
        const pts = [];
        for (let i = best[0]; i <= best[1]; i++) {
          const pt = hits[i];
          // width from the real gap to the neighbouring strands, so the hair closes evenly everywhere
          let gap = 0, n = 0;
          for (const kk of [k - 1, k + 1]) { const o = strands[kk] && strands[kk].hits[i]; if (o) { gap += o.p.distanceTo(pt.p); n++; } }
          gap = n ? gap / n : 0.003;
          pt.pl = 1;
          pt.wm = Math.max(gap * H.duty, 0.0007) * (0.35 + 0.65 * smoothstep(0, 3, i - best[0]));
          pts.push(pt);
        }
        // finish each end exactly on the hairline instead of at the last whole sample (no staircase)
        if (best[1] < NS) { const e = edgeAt(dk, best[1], best[1] + 1); if (e) { e.pl = 1; e.wm = pts[pts.length - 1].wm * 0.6; pts.push(e); } }
        if (best[0] > 0) { const e = edgeAt(dk, best[0], best[0] - 1); if (e) { e.pl = 1; e.wm = pts[0].wm * 0.6; pts.unshift(e); } }
        contour.addLine(pts, { region: R.id, aligned: true, width: 1, bright: k % 5 === 0 ? 0.95 : 0.8, tone: 1.25 + 0.5 * ((k * 0.618) % 1) });   // every fifth strand stays drawn at distance
      });
      // the clasp that gathers them
      const kn = loft.normal(H.knot[0] * Hh, Math.PI, new THREE.Vector3()), kp = loft.point(H.knot[0] * Hh, Math.PI, new THREE.Vector3());
      const kx = new THREE.Vector3(1, 0, 0), ky = new THREE.Vector3().crossVectors(kn, kx).normalize(), w = R.weights(0), flow = R.flow(H.knot[0] * Hh);
      for (const [rad, off, br] of [[0.0108, 0.000, 0.85], [0.0102, 0.004, 1.0], [0.0098, 0.008, 1.1], [0.0094, 0.012, 1.0], [0.0088, 0.016, 0.85]]) {
        const pts = [];
        for (let j = 0; j < 22; j++) {
          const a = (j / 22) * Math.PI * 2;
          pts.push({ p: kp.clone().addScaledVector(kn, off).addScaledVector(kx, Math.cos(a) * rad).addScaledVector(ky, Math.sin(a) * rad), n: kn, w, flow, pl: 0 });
        }
        contour.addLine(pts, { closed: true, region: R.id, width: W_PRIMARY * 1.2, bright: br });
      }
    }
  }

  // ---------------------------------------------------------------- memory crest: a tail of filaments streaming from the knot
  const crest = new RibbonBatch();
  for (const R of anatomy.regions) {
    if (!R.crest || !R.hair) continue;
    const C = R.crest, Hh = R.headDims.Hh, w = R.weights(0), vK = R.hair.knot[0];
    const kn = R.loft.normal(vK * Hh, Math.PI, new THREE.Vector3()), kp = R.loft.point(vK * Hh, Math.PI, new THREE.Vector3()).addScaledVector(kn, 0.012);
    for (let k = 0; k < C.count; k++) {
      const h1 = (k * 0.618034) % 1, h2 = (k * 0.754877) % 1, h3 = (k * 0.569840) % 1;
      const ang = h1 * Math.PI * 2, rr = Math.sqrt(h2);
      const sx = Math.cos(ang) * rr, sy = Math.sin(ang) * rr;
      const L = C.length * (0.55 + 0.6 * h3) * (1 - 0.25 * rr);
      // gathered at the clasp into one lock, loosening toward the ends
      const back = new THREE.Vector3(sx * 0.13, 0.02 + sy * 0.10, -1).normalize();
      const root = kp.clone().add(new THREE.Vector3(sx * 0.005, sy * 0.005, 0));
      const pts = [], N = 16;
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const p = root.clone().addScaledVector(back, L * (0.62 * t - 0.14 * t * t)).add(new THREE.Vector3(sx * 0.045 * t * t * t, -L * ((0.62 + 0.2 * h1) * t * t + 0.16 * t), 0));
        pts.push({ p, n: null, w, flow: R.flow(vK * Hh), st: t, wm: 1.15 - 0.85 * t });
      }
      crest.addLine(pts, { region: R.id, width: W_PRIMARY * (0.75 + 0.7 * h2), bright: 0.95 - 0.3 * rr });
    }
  }

  // ---------------------------------------------------------------- luminous cross-sections
  const sec = { pos: [], nor: [], rad: [], flo: [], si: [], sw: [], index: [], count: 0 };
  for (const R of anatomy.regions) {
    for (const u of R.sections || []) {
      const w = R.weights(u), flow = R.flow(u);
      R.loft.frame(u, _T, _F, _S);
      R.loft.axis(u, _a);
      const base = sec.count, N = R.segs;
      sec.pos.push(_a.x, _a.y, _a.z); sec.nor.push(_T.x, _T.y, _T.z); sec.rad.push(0); sec.flo.push(flow, R.id);
      pushSkin(sec.si, sec.sw, w); sec.count++;
      for (let j = 0; j < N; j++) {
        const th = -Math.PI + (j / N) * Math.PI * 2;
        R.loft.point(u, th, _p, 0.97);
        sec.pos.push(_p.x, _p.y, _p.z); sec.nor.push(_T.x, _T.y, _T.z); sec.rad.push(1); sec.flo.push(flow, R.id);
        pushSkin(sec.si, sec.sw, w); sec.count++;
        sec.index.push(base, base + 1 + j, base + 1 + ((j + 1) % N));
      }
      // inner contours of the cross-section (drawn with the internal energy layer)
      for (const inset of [0.68, 0.38]) {
        const pts = [];
        for (let j = 0; j < N; j++) {
          const th = -Math.PI + (j / N) * Math.PI * 2;
          pts.push({ p: R.loft.point(u, th, new THREE.Vector3(), inset), n: null, w, flow });
        }
        energy.addLine(pts, { closed: true, region: R.id, width: W_SECOND * 0.9, bright: 0.55 });
      }
    }
  }

  // ---------------------------------------------------------------- internal filaments
  const regionByName = Object.fromEntries(anatomy.regions.map((r) => [r.name, r]));
  const FL = anatomy.FLOW;
  const axisLine = (R, uA, uB, step, { helixR = 0, helixK = 0, phase = 0, backInset = 0 } = {}) => {
    const pts = [], steps = Math.max(2, Math.ceil(Math.abs(uB - uA) / step));
    for (let i = 0; i <= steps; i++) {
      const u = lerp(uA, uB, i / steps);
      const p = new THREE.Vector3();
      if (backInset) R.loft.point(u, Math.PI, p, backInset); else R.loft.axis(u, p);
      if (helixR) {
        R.loft.frame(u, _T, _F, _S);
        const a = u * helixK + phase;
        p.addScaledVector(_S, Math.cos(a) * helixR).addScaledVector(_F, Math.sin(a) * helixR);
      }
      pts.push({ p, n: null, w: R.weights(u), flow: R.flow(u) });
    }
    return pts;
  };
  const filament = (pts, width = 1, bright = 0.8) => energy.addLine(pts, { width: W_SECOND * 1.6 * width, bright, region: 0 });

  const torso = regionByName.torso, yB = anatomy.yBottom, M = def.metrics;
  const uPelvis = M.hipY - yB, uHead = M.headY - yB;
  // spinal cord + double helix
  filament(axisLine(torso, uPelvis, uHead + 0.03, 0.012, { backInset: 0.42 }), 1.5, 1.0);
  for (const ph of [0, Math.PI]) {
    filament(axisLine(torso, uPelvis + 0.02, uHead - 0.02, 0.006, { backInset: 0.42, helixR: 0.017, helixK: 46, phase: ph }), 0.8, 0.6);
  }
  const heart = anatomy.heart;
  const chestW = [[idx('chest'), 1]];
  const heartPt = () => ({ p: heart.clone(), n: null, w: chestW, flow: 0 });
  // heart core: nested rings
  const ringAt = (c, r, ax, w, flow, bright) => {
    const pts = [], q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), ax.clone().normalize());
    for (let j = 0; j < 28; j++) {
      const a = (j / 28) * Math.PI * 2;
      pts.push({ p: new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).applyQuaternion(q).add(c), n: null, w, flow });
    }
    energy.addLine(pts, { closed: true, width: W_PRIMARY * 1.0, bright, region: 0 });
  };
  // the heart, drawn like everything else: contour slices along its axis (base up and right, apex down,
  // forward and to the character's left), with the arch of the great vessel rising from its base
  const hAxis = new THREE.Vector3(0.45, -0.75, 0.38).normalize(), HL = 0.080, HR = 0.031;
  for (let i = 0; i <= 7; i++) {
    const t = i / 7, r = HR * Math.max(0.10, Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * t)), 0.55) * (1.05 - 0.15 * t));
    ringAt(heart.clone().addScaledVector(hAxis, (t - 0.38) * HL), r, hAxis, chestW, 0.004 * i, 0.75 + 0.5 * Math.sin(Math.PI * t));
  }
  // meridians close the slices into an organ: six curves from base to apex, twisting a little as the
  // muscle of the heart does; the groove between the chambers is drawn brighter
  {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), hAxis);
    for (let k = 0; k < 6; k++) {
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = 0.02 + 0.98 * (i / 18);
        const r = HR * Math.max(0.06, Math.pow(Math.sin(Math.PI * (0.12 + 0.88 * t)), 0.55) * (1.05 - 0.15 * t)) * 1.01;
        const a = (k / 6) * Math.PI * 2 + 0.55 * t;
        const p = new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r).applyQuaternion(q)
          .add(heart).addScaledVector(hAxis, (t - 0.38) * HL);
        pts.push({ p, n: null, w: chestW, flow: 0.028 * t });
      }
      energy.addLine(pts, { width: W_PRIMARY * (k === 1 ? 1.15 : 0.7), bright: k === 1 ? 1.05 : 0.7, region: 0 });
    }
  }
  {
    const base = heart.clone().addScaledVector(hAxis, -0.38 * HL), pts = [];
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI * 1.15;   // up, over and down behind the heart
      pts.push({ p: base.clone().add(new THREE.Vector3(-0.012 * Math.sin(a * 0.5), 0.034 * Math.sin(a) + 0.012 * (i / 16), -0.030 * (1 - Math.cos(a)) * 0.5)), n: null, w: chestW, flow: 0.01 });
    }
    energy.addLine(pts, { width: W_PRIMARY * 1.3, bright: 1.1, region: 0 });
  }
  // memory core in the skull
  const headR = regionByName.head, headW = [[idx('head'), 1]];
  const brain = new THREE.Vector3(0, headR.headDims.chinY + 0.63 * headR.headDims.Hh, -0.006);
  const hf = (0.36 + 0.4 * 0.63 * headR.headDims.Hh) / FL;
  // the spinal cord rises into the skull and opens into a crown of pathways; two optic paths reach the eyes
  {
    const Hh = headR.headDims.Hh, y0 = headR.headDims.chinY, L = headR.loft;
    const stem = new THREE.Vector3(0, y0 + 0.36 * Hh, -0.028);
    const pt = (p) => ({ p, n: null, w: headW, flow: hf });
    const bez = (a, c, b, n = 14) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, m = 1 - t; out.push(pt(new THREE.Vector3().addScaledVector(a, m * m).addScaledVector(c, 2 * m * t).addScaledVector(b, t * t))); } return out; };
    const inner = (v, th, depth) => L.point(v * Hh, th, new THREE.Vector3()).addScaledVector(L.normal(v * Hh, th, new THREE.Vector3()), -depth);
    filament([pt(brain.clone().setY(y0 + 0.30 * Hh).setZ(-0.034)), pt(stem.clone())], 1.3, 1.0);
    const crown = [[0, 0.93], [0.55, 0.88], [-0.55, 0.88], [1.15, 0.80], [-1.15, 0.80], [1.75, 0.74], [-1.75, 0.74], [2.4, 0.76], [-2.4, 0.76], [PI, 0.80], [0.3, 0.72], [-0.3, 0.72]];
    crown.forEach(([th, v], i) => {
      const end = inner(v, th, 0.016 + 0.006 * (i % 3));
      const ctrl = stem.clone().lerp(end, 0.35).add(new THREE.Vector3(0, 0.05, 0));
      filament(bez(stem, ctrl, end), 0.55, 0.55 + 0.1 * (i % 2));
    });
    const chiasm = new THREE.Vector3(0, y0 + 0.47 * Hh, 0.012);
    filament(bez(stem, stem.clone().lerp(chiasm, 0.5).add(new THREE.Vector3(0, 0.012, 0)), chiasm, 8), 0.9, 0.9);
    for (const sgn of [1, -1]) {
      const eyeBack = inner(0.505, 0.40 * sgn, 0.014);
      filament(bez(chiasm, chiasm.clone().lerp(eyeBack, 0.5).add(new THREE.Vector3(0, 0.004, -0.006)), eyeBack, 10), 0.9, 1.0);
    }
  }

  for (const S of ['L', 'R']) {
    // arms: heart -> shoulder -> wrist -> each fingertip
    const arm = regionByName['arm' + S], palm = regionByName['palm' + S];
    const Lw = M.upperLen + M.foreLen;
    for (const ph of [0, Math.PI]) {
      // heart -> under the collarbone -> into the shoulder, as a curve rather than a straight wire
      const end = arm.loft.axis(-0.02, new THREE.Vector3());
      const ctrl = new THREE.Vector3(end.x * 0.45, end.y + 0.035, heart.z + 0.03 + (ph ? 0.006 : -0.006));
      const lead = [];
      for (let i = 0; i < 10; i++) {
        const t = i / 10, m = 1 - t;
        lead.push({ p: new THREE.Vector3().addScaledVector(heart, m * m).addScaledVector(ctrl, 2 * m * t).addScaledVector(end, t * t), n: null, w: chestW, flow: 0.02 * t });
      }
      filament([...lead, ...axisLine(arm, -0.02, Lw, 0.008, { helixR: 0.0065, helixK: 58, phase: ph })], 1, 0.8);
    }
    const palmPt = { p: palm.loft.axis(0.045, new THREE.Vector3()), n: null, w: palm.weights(0.045), flow: palm.flow(0.045) };
    const wristPt = { p: arm.loft.axis(Lw, new THREE.Vector3()), n: null, w: arm.weights(Lw), flow: arm.flow(Lw) };
    for (const f of ['thumb', 'index', 'middle', 'ring', 'pinky']) {
      const R = regionByName[f + S];
      filament([wristPt, palmPt, ...axisLine(R, 0.0, R.u1 - 0.004, 0.006)], 0.7, 0.75);
    }
    // legs: pelvis -> hip -> ankle -> toes
    const leg = regionByName['leg' + S], foot = regionByName['foot' + S];
    const Ll = M.thighLen + M.shinLen;
    const pelvisPt = { p: new THREE.Vector3(0, M.pelvisY, -0.02), n: null, w: [[idx('pelvis'), 1]], flow: (anatomy.heartY - M.pelvisY) / FL };
    for (const ph of [0, Math.PI]) {
      const pts = [pelvisPt, ...axisLine(leg, 0.0, Ll - 0.01, 0.009, { helixR: 0.009, helixK: 44, phase: ph }), ...axisLine(foot, 0.08, 0.20, 0.02)];
      filament(pts, 1, 0.8);
    }
  }

  // ---------------------------------------------------------------- translucent shell
  const sh = { pos: [], nor: [], att: [], si: [], sw: [], apos: [], anor: [], mor: [], index: [], count: 0 };
  for (const R of anatomy.regions) {
    const nu = Math.max(3, Math.ceil((R.shellU1 - R.shellU0) / (R.shellDu * (R.shellSegs || R.isFinger ? 1 : 1.4))));
    const nth = R.shellSegs ?? (R.isFinger ? R.segs : Math.max(12, Math.round(R.segs * 0.62)));
    const base = sh.count;
    for (let i = 0; i <= nu; i++) {
      const u = lerp(R.shellU0, R.shellU1, i / nu);
      for (let j = 0; j < nth; j++) {
        const s = -Math.PI + (j / nth) * Math.PI * 2;
        const th = warpTheta(s, R.thetaWarp);
        const pt = samplePoint(R, u, th, -0.0008, u);
        sh.pos.push(pt.p.x, pt.p.y, pt.p.z); sh.nor.push(pt.n.x, pt.n.y, pt.n.z);
        sh.att.push(pt.pl, R.shellHair ? R.shellHair(u, th) : R.ringMask ? 1 - R.ringMask(u, th) : 0, pt.flow, R.id);
        pushSkin(sh.si, sh.sw, pt.w);
        const ap = pt.ap || pt.p, an = pt.an || pt.n;
        sh.apos.push(ap.x, ap.y, ap.z); sh.anor.push(an.x, an.y, an.z); sh.mor.push(pt.st ?? 0);
        sh.count++;
      }
    }
    const flip = R.loft.flip;
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nth; j++) {
        const a = base + i * nth + j, b = base + i * nth + ((j + 1) % nth), c = a + nth, d = b + nth;
        if (flip) sh.index.push(a, c, b, b, c, d); else sh.index.push(a, b, c, b, d, c);
      }
    }
    // end caps
    for (const end of [0, 1]) {
      const u = end ? R.shellU1 : R.shellU0;
      R.loft.axis(u, _a); R.loft.frame(u, _T, _F, _S);
      const ci = sh.count;
      const w = R.weights(u);
      sh.pos.push(_a.x, _a.y, _a.z); const sgn = end ? 1 : -1; sh.nor.push(_T.x * sgn, _T.y * sgn, _T.z * sgn);
      sh.att.push(closed(R.plate(u, 0)), 0, R.flow(u), R.id);
      pushSkin(sh.si, sh.sw, w);
      sh.apos.push(_a.x, _a.y, _a.z); sh.anor.push(_T.x * sgn, _T.y * sgn, _T.z * sgn); sh.mor.push(R.alt ? R.alt.stagger(u) : 0);
      sh.count++;
      const row = base + (end ? nu * nth : 0);
      for (let j = 0; j < nth; j++) {
        const a = row + j, b = row + ((j + 1) % nth);
        if (flip !== !!end) sh.index.push(ci, a, b); else sh.index.push(ci, b, a);
      }
    }
  }

  const shell = new THREE.BufferGeometry();
  shell.setAttribute('position', new THREE.Float32BufferAttribute(sh.pos, 3));
  shell.setAttribute('normal', new THREE.Float32BufferAttribute(sh.nor, 3));
  shell.setAttribute('aShell', new THREE.Float32BufferAttribute(sh.att, 4));
  shell.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sh.si, 4));
  shell.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sh.sw, 4));
  shell.setAttribute('aAltPos', new THREE.Float32BufferAttribute(sh.apos, 3));
  shell.setAttribute('aAltNormal', new THREE.Float32BufferAttribute(sh.anor, 3));
  shell.setAttribute('aMorph', new THREE.Float32BufferAttribute(sh.mor, 1));
  shell.setIndex(sh.count > 65535 ? new THREE.Uint32BufferAttribute(sh.index, 1) : new THREE.Uint16BufferAttribute(sh.index, 1));
  shell.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.9, 0), 2.5);

  const sections = new THREE.BufferGeometry();
  sections.setAttribute('position', new THREE.Float32BufferAttribute(sec.pos, 3));
  sections.setAttribute('normal', new THREE.Float32BufferAttribute(sec.nor, 3));
  sections.setAttribute('aRad', new THREE.Float32BufferAttribute(sec.rad, 1));
  sections.setAttribute('aFlow', new THREE.Float32BufferAttribute(sec.flo, 2));
  sections.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(sec.si, 4));
  sections.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sec.sw, 4));
  sections.setIndex(sec.index);
  sections.boundingSphere = shell.boundingSphere;

  return {
    contour: contour.toGeometry(), energy: energy.toGeometry(), crest: crest.toGeometry(), shell, sections,
    stats: {
      rings: ringCount, contourLines: contour.lines, contourVerts: contour.count,
      energyLines: energy.lines, energyVerts: energy.count, shellVerts: sh.count, shellTris: sh.index.length / 3,
    },
  };
}
