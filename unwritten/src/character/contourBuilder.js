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
import { clamp, lerp } from '../core/math.js';

const _p = new THREE.Vector3(), _n = new THREE.Vector3(), _a = new THREE.Vector3();
const _T = new THREE.Vector3(), _F = new THREE.Vector3(), _S = new THREE.Vector3();

/** Accumulates polylines as screen-facing ribbon strips. */
class RibbonBatch {
  constructor() {
    this.pos = []; this.tan = []; this.nor = []; this.par = []; this.flo = [];
    this.si = []; this.sw = []; this.apos = []; this.atan = []; this.anor = []; this.mor = [];
    this.index = []; this.count = 0; this.lines = 0;
  }

  /**
   * pts: [{p, n?, w, flow, ap?, an?, st?}]  o: {closed, width, bright, phase, region, w0=1, w1=1}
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
  const pt = { p, n, w: region.weights(ue), flow: region.flow(ue) };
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

export function buildContourGeometry(def, anatomy, opts = {}) {
  const density = opts.density ?? 1;
  const contour = new RibbonBatch(), energy = new RibbonBatch();
  const W_PRIMARY = 0.0027, W_SECOND = 0.00135;
  let ringCount = 0;
  const idx = (n) => def.byName[n].index;

  // ---------------------------------------------------------------- contour rings, flow lines, facial contours
  for (const R of anatomy.regions) {
    // rings
    let u = R.u0, kRing = 0;
    while (u <= R.u1) {
      const primary = kRing % R.primaryEvery === 0;
      const pts = [];
      for (let j = 0; j < R.segs; j++) {
        const s = -Math.PI + (j / R.segs) * Math.PI * 2;
        const th = warpTheta(s, R.thetaWarp);
        pts.push(samplePoint(R, u + R.tilt(u, th), th, 0, u));
      }
      contour.addLine(pts, {
        closed: true, region: R.id,
        width: (primary ? W_SECOND * 1.5 : W_SECOND) * R.width,
        bright: primary ? 0.74 : 0.46,
        w1: R.alt && R.alt.loft ? (primary ? 1.5 : 1.25) : 1,
      });
      ringCount++; kRing++;
      u += Math.max(0.0015, R.spacing(u)) / density;
    }

    // longitudinal anatomical lines
    for (const L of R.longs || []) {
      const pts = [], steps = Math.max(4, Math.ceil((L.u1 - L.u0) / 0.007));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps, uu = lerp(L.u0, L.u1, t);
        pts.push(samplePoint(R, uu, L.th + (L.drift || 0) * t, 0.0006, uu));
      }
      contour.addLine(pts, { region: R.id, width: W_PRIMARY * (L.width ?? 1) * R.width, bright: L.bright ?? 0.8 });
    }

    // relief contours: nested iso-lines around muscle bellies and bony landmarks
    for (const B of R.relief || []) {
      for (const mirror of B.sym ? [1, -1] : [1]) {
        for (const lv of B.levels) {
          const pts = [], N = 36;
          for (let i = 0; i < N; i++) {
            const a = (i / N) * Math.PI * 2;
            const e = 2 / (B.sq || 2), ca = Math.cos(a), sa = Math.sin(a);      // superellipse outline: squarer muscle plates
            const uu = B.u + B.su * lv * Math.sign(ca) * Math.pow(Math.abs(ca), e);
            pts.push(samplePoint(R, uu, mirror * (B.th + B.sth * lv * Math.sign(sa) * Math.pow(Math.abs(sa), e)), 0.0006, uu));
          }
          contour.addLine(pts, { closed: true, region: R.id, width: W_SECOND * 1.45 * Math.max(R.width, 0.75), bright: (B.bright ?? 1) * (lv < 0.8 ? 1 : 0.85) });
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
          const c = curve.getPoint(i / steps);
          pts.push(samplePoint(R, c.y, c.x, 0.0007));
        }
        contour.addLine(pts, { region: R.id, width: W_PRIMARY * (Fd.width ?? 1) * 0.8, bright: Fd.bright ?? 1 });
      }
    }
  }

  // ---------------------------------------------------------------- memory crest: swept-back quills at the back of the skull
  const crest = new RibbonBatch();
  for (const R of anatomy.regions) {
    if (!R.crest) continue;
    const Hh = R.headDims.Hh, w = R.weights(0);
    let k = 0;
    for (const [v, count, spread, len] of R.crest.rows) {
      for (let c = 0; c < count; c++) {
        const f = count > 1 ? c / (count - 1) * 2 - 1 : 0;            // -1 .. 1 across the row
        const th = Math.PI + f * spread;
        const root = R.loft.point(v * Hh, th, new THREE.Vector3());
        const n = R.loft.normal(v * Hh, th, new THREE.Vector3());
        const L = len * (0.8 + 0.4 * (((k * 7919) % 13) / 13)) * (1 - 0.25 * Math.abs(f));
        const back = new THREE.Vector3(n.x * 0.55, 0.25 + 0.5 * (v - 0.66), -1).normalize();
        const pts = [], N = 12;
        for (let i = 0; i <= N; i++) {
          const t = i / N;
          const p = root.clone().addScaledVector(n, 0.004 * t)
            .addScaledVector(back, L * t)
            .add(new THREE.Vector3(0, -L * 0.62 * t * t, 0));
          pts.push({ p, n: null, w, flow: R.flow(v * Hh), st: t, wm: 1.25 - 0.9 * t });
        }
        crest.addLine(pts, { region: R.id, width: W_PRIMARY * 2.1, bright: 0.95 - 0.25 * Math.abs(f) });
        k++;
      }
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
  const filament = (pts, width = 1, bright = 0.8) => energy.addLine(pts, { width: W_SECOND * 1.25 * width, bright, region: 0 });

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
    energy.addLine(pts, { closed: true, width: W_PRIMARY * 0.8, bright, region: 0 });
  };
  ringAt(heart, 0.034, new THREE.Vector3(0.2, 1, 0.3), chestW, 0, 1.0);
  ringAt(heart, 0.025, new THREE.Vector3(1, 0.2, 0.4), chestW, 0.01, 1.0);
  ringAt(heart, 0.016, new THREE.Vector3(0.3, 0.4, 1), chestW, 0.02, 1.0);
  // memory core in the skull
  const headR = regionByName.head, headW = [[idx('head'), 1]];
  const brain = new THREE.Vector3(0, headR.headDims.chinY + 0.63 * headR.headDims.Hh, -0.006);
  const hf = (0.36 + 0.4 * 0.63 * headR.headDims.Hh) / FL;
  ringAt(brain, 0.036, new THREE.Vector3(0, 1, 0.25), headW, hf, 0.9);
  ringAt(brain, 0.027, new THREE.Vector3(1, 0.3, 0), headW, hf, 0.9);
  ringAt(brain, 0.018, new THREE.Vector3(0.2, 0.3, 1), headW, hf, 0.9);
  ringAt(brain, 0.046, new THREE.Vector3(0.6, 1, -0.3), headW, hf, 0.5);

  for (const S of ['L', 'R']) {
    // arms: heart -> shoulder -> wrist -> each fingertip
    const arm = regionByName['arm' + S], palm = regionByName['palm' + S];
    const Lw = M.upperLen + M.foreLen;
    for (const ph of [0, Math.PI]) {
      const pts = [heartPt(), ...axisLine(arm, -0.02, Lw, 0.008, { helixR: 0.0065, helixK: 58, phase: ph })];
      filament(pts, 1, 0.8);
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
      const pts = [pelvisPt, ...axisLine(leg, 0.0, Ll - 0.01, 0.009, { helixR: 0.009, helixK: 44, phase: ph }), ...axisLine(foot, 0.08, 0.24, 0.02)];
      filament(pts, 1, 0.8);
    }
  }

  // ---------------------------------------------------------------- translucent shell
  const sh = { pos: [], nor: [], att: [], si: [], sw: [], apos: [], anor: [], mor: [], index: [], count: 0 };
  for (const R of anatomy.regions) {
    const nu = Math.max(3, Math.ceil((R.shellU1 - R.shellU0) / R.shellDu));
    const nth = R.isFinger ? R.segs : Math.max(12, Math.round(R.segs * 0.8));
    const base = sh.count;
    for (let i = 0; i <= nu; i++) {
      const u = lerp(R.shellU0, R.shellU1, i / nu);
      for (let j = 0; j < nth; j++) {
        const s = -Math.PI + (j / nth) * Math.PI * 2;
        const th = warpTheta(s, R.thetaWarp);
        const pt = samplePoint(R, u, th, -0.0008, u);
        sh.pos.push(pt.p.x, pt.p.y, pt.p.z); sh.nor.push(pt.n.x, pt.n.y, pt.n.z);
        sh.att.push(R.opacity(u, th), R.ivory(u, th), pt.flow, R.id);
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
      sh.att.push(R.opacity(u, 0), R.ivory(u, 0), R.flow(u), R.id);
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
