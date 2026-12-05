// Anatomy: turns a character definition into sculpts for the body, head and hands,
// and fitted armour pieces cut from the body's own surface (so plate cannot float or clip).
import { Sculpt, ellipsoid, sphere, cone, rbox, torus, smax, smin } from '../core/sdf.js';

const D2R = Math.PI / 180;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const scl = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

// ---------------------------------------------------------------- body
export function bodySculpt(def, J) {
  const H = def.height, u = H / 1.86, b = def.build;
  const mus = b.muscle ?? 1, ch = b.chest ?? 1, wa = b.waist ?? 1, hp = b.hipW ?? 1, dep = b.depth ?? 1;
  const S = new Sculpt();
  const T = (bone, region = 'cloth') => ({ bone, region });
  const E = (c, r, rot) => ellipsoid(c, r.map(v => v * u), rot);
  const P = J.pelvis, s1 = J.spine1, s2 = J.spine2, C = J.chest, N = J.neck;
  // torso: pelvis, belly, ribcage, chest, back
  S.add(E(add3(P, [0, -0.015 * u, -0.004 * u]), [0.158 * hp, 0.105, 0.102 * dep]), 0.03, T('pelvis'));
  S.add(E(add3(s1, [0, 0.01 * u, 0.008 * u]), [0.128 * wa, 0.11, 0.092 * dep]), 0.04, T('spine1'));
  S.add(E(add3(s2, [0, 0.07 * u, 0.002 * u]), [0.158 * ch, 0.15, 0.104 * dep]), 0.045, T('spine2'));
  S.add(E(add3(C, [0, 0.035 * u, 0.0]), [0.165 * ch, 0.1, 0.1 * dep]), 0.04, T('chest'));
  for (const k of [-1, 1]) {
    S.add(E(add3(C, [k * 0.066 * u, 0.005 * u, 0.062 * u * dep]), [0.072 * mus, 0.052, 0.04 * mus]), 0.03, T('chest'));       // pectoral
    S.add(E(add3(s2, [k * 0.112 * u * ch, 0.07 * u, -0.028 * u]), [0.052 * mus, 0.12, 0.068]), 0.04, T('spine2'));            // latissimus
    S.add(E(add3(P, [k * 0.062 * u, -0.07 * u, -0.06 * u]), [0.076, 0.085, 0.07]), 0.03, T('pelvis'));                       // gluteal
    S.add(E(add3(s1, [k * 0.1 * u * wa, -0.01 * u, 0.02 * u]), [0.045, 0.08, 0.07]), 0.04, T('spine1'));                       // oblique
    // trapezius slope from neck to shoulder
    S.add(cone(add3(N, [k * 0.02 * u, -0.01 * u, -0.012 * u]), add3(J['upper' + (k < 0 ? 'R' : 'L')], [-k * 0.03 * u, 0.025 * u, -0.01 * u]), 0.05 * u, 0.042 * u), 0.03, T('chest'));
  }
  // neck (skin)
  S.add(cone(add3(N, [0, -0.04 * u, -0.004 * u]), add3(J.head, [0, 0.03 * u, 0.004 * u]), 0.054 * u * (b.neckW ?? 1), 0.048 * u * (b.neckW ?? 1)), 0.03, T('neck', 'skin'));
  // arms
  for (const [s, k] of [['R', -1], ['L', 1]]) {
    const sh = J['upper' + s], el = J['fore' + s], wr = J['hand' + s];
    const dir = [el[0] - sh[0], el[1] - sh[1], el[2] - sh[2]];
    // deltoid caps the shoulder joint
    S.add(E(add3(sh, [k * 0.012 * u, 0.006 * u, 0.0]), [0.06 * mus, 0.064, 0.062 * mus], [0, 0, k * 30 * D2R]), 0.035, T('upper' + s));
    S.add(cone(sh, el, 0.05 * u * mus, 0.038 * u), 0.03, T('upper' + s));
    S.add(E(lerp3(sh, el, 0.45), [0.04 * mus, 0.07, 0.042 * mus], [0, 0, k * 50 * D2R]), 0.03, T('upper' + s));           // biceps/triceps mass
    S.add(cone(el, wr, 0.043 * u * mus, 0.028 * u, { ax: [0, 0, 1], k: 0.82 }), 0.025, T('fore' + s));
    S.add(E(lerp3(el, wr, 0.22), [0.036 * mus, 0.06, 0.038], [0, 0, k * 50 * D2R]), 0.03, T('fore' + s));                  // forearm belly
    // legs
    const th = J['thigh' + s], kn = J['shin' + s], an = J['foot' + s], to = J['toe' + s], tt = J['toeTip' + s];
    S.add(cone(th, kn, 0.084 * u * (b.thigh ?? 1), 0.05 * u), 0.04, T('thigh' + s));
    S.add(E(add3(lerp3(th, kn, 0.4), [0, 0, 0.03 * u]), [0.06, 0.13, 0.05].map(v => v * (b.thigh ?? 1))), 0.04, T('thigh' + s)); // quadriceps
    S.add(E(add3(lerp3(th, kn, 0.35), [-k * 0.03 * u, 0, -0.01 * u]), [0.045, 0.12, 0.055]), 0.04, T('thigh' + s));               // inner thigh
    S.add(sphere(add3(kn, [0, 0, 0.006 * u]), 0.05 * u), 0.03, T('shin' + s));
    S.add(cone(kn, an, 0.05 * u, 0.033 * u), 0.03, T('shin' + s));
    S.add(E(add3(lerp3(kn, an, 0.28), [0, 0, -0.03 * u]), [0.045, 0.09, 0.045].map(v => v * (b.calf ?? 1))), 0.035, T('shin' + s)); // calf
    // boot: heel, foot and toe as one shape
    S.add(cone(add3(an, [0, -0.02 * u, -0.03 * u]), add3(to, [0, 0.006 * u, 0]), 0.045 * u, 0.04 * u, { ax: [0, 1, 0], k: 0.72 }), 0.025, T('foot' + s, 'boot'));
    S.add(cone(to, tt, 0.04 * u, 0.03 * u, { ax: [0, 1, 0], k: 0.62 }), 0.02, T('toe' + s, 'boot'));
    S.add(cone(add3(an, [0, 0.01 * u, 0]), add3(an, [0, 0.12 * u, 0.004 * u]), 0.046 * u, 0.044 * u), 0.03, T('shin' + s, 'boot')); // boot shaft
  }
  return S;
}

// ---------------------------------------------------------------- head and face
// Built in a head-local frame (origin at the head joint, scale s), then placed in model space.
export function headSculpt(def, J) {
  const f = def.face, s = (def.height * 0.125 * (def.build.head ?? 1)) / 0.23;
  const O = J.head;
  const P = (x, y, z) => [O[0] + x * s, O[1] + y * s, O[2] + z * s];
  const R = (a) => a.map(v => v * s);
  const S = new Sculpt();
  const T = (region, bone = 'head') => ({ bone, region });
  const jw = f.jaw ?? 1, ck = f.cheek ?? 1, chin = f.chin ?? 1, len = f.faceLen ?? 1, nar = f.narrow ?? 1;
  // Landmarks (head-local units; the head is ~0.21 from chin to crown):
  // crown 0.205 · brow 0.106 · eye 0.088 · nose base 0.052 · mouth 0.033 · chin -0.012.
  // A stylised film head: a full cranium, a shield-shaped face plane that tapers to a defined chin,
  // eyes a touch below the middle, a straight bridge to a small upturned nose, a small mouth.
  const E = (c, r, rot) => ellipsoid(P(...c), R(r), rot);
  // cranium, fuller at the back; the forehead a separate plane so the brow can turn
  S.add(E([0, 0.117, -0.02], [0.075 * nar, 0.089, 0.098]), 0.02, T('skin'));
  S.add(E([0, 0.124, 0.03], [0.066 * nar, 0.052, 0.054]), 0.026, T('skin'));
  // the face plane: midface over the maxilla, and the soft cheek masses either side of the mouth
  S.add(E([0, 0.07 - (len - 1) * 0.015, 0.038], [0.057 * nar, 0.052 * len, 0.052]), 0.026, T('skin'));
  S.add(E([0, 0.036, 0.077], [0.029 * (f.mouth ?? 1), 0.021, 0.019]), 0.016, T('skin'));            // muzzle
  // jaw: a hull from the angles to the chin, so the lower face tapers in a clean V
  S.add(E([0, 0.026 - (len - 1) * 0.02, 0.028], [0.045 * jw * nar, 0.032 * len, 0.046]), 0.024, T('skin'));
  for (const k of [-1, 1]) {
    S.add(cone(P(k * 0.053 * jw * nar, 0.025, -0.01), P(k * 0.017 * chin, -0.004 - (len - 1) * 0.03, 0.073), 0.0155 * s, 0.0115 * s), 0.02, T('skin'));
    S.add(E([k * 0.049 * nar, 0.079, 0.047], [0.022 * ck, 0.0135, 0.026], [0, 0, -k * 0.3]), 0.014, T('skin'));      // cheekbone
    S.sub(E([k * 0.047 * nar, 0.052, 0.071], [0.011, 0.014, 0.01]), 0.02);                                         // the plane under it
    S.add(E([k * 0.038 * nar, 0.046, 0.052], [0.024, 0.026, 0.024]), 0.026, T('skin'));                           // cheek
    S.sub(E([k * 0.075 * nar, 0.122, 0.042], [0.011, 0.022, 0.02]), 0.02);                                         // temple
  }
  S.add(E([0, -0.003 - (len - 1) * 0.03, 0.077], [0.019 * chin, 0.0155, 0.0155]), 0.015, T('skin'));             // chin
  // brow: low and soft (an anime brow sits on the forehead, not over a ridge)
  const bra = f.browAsym ?? 0;
  S.add(E([0, 0.106, 0.079], [0.054 * nar, 0.011, 0.015], [0, 0, bra * D2R]), 0.018, T('skin'));
  // ears: close to the head, behind the jaw, between the eye and nose lines
  for (const k of [-1, 1]) {
    S.add(E([k * 0.074 * nar, 0.074, -0.014], [0.009, 0.025, 0.017], [0.12, k * 0.3, 0]), 0.008, T('skin'));
    S.sub(E([k * 0.081 * nar, 0.072, -0.01], [0.004, 0.013, 0.008], [0.12, k * 0.3, 0]), 0.004);                     // concha
  }
  // eyes: a shallow socket; skin lids close over the ball
  for (const e of eyeLocal(f)) {
    const [ex, ey, ez] = e.c, r = e.r, k = e.side;
    S.sub(ellipsoid(P(ex, ey + r * 0.05, ez + r * 0.85), R([r * 1.55, r * 1.12, r * 1.3])), 0.007);
    const lid = (top) => {
      const shellE = ellipsoid(P(ex, ey, ez), R([r * 1.12, r * 1.12, r * 1.07]));
      const tilt = Math.tan((f.eyeTilt ?? 0) * D2R) * k * -1;
      const edge = top ? ey + r * (f.lidOpen ?? 0.7) * 0.5 : ey - r * 0.6;
      return { c: shellE.c, R: shellE.R, d: (x, y, z) => {
        const lx = (x - O[0]) / s, ly = (y - O[1]) / s;
        const u = (lx - ex) / r;                                          // -1..1 across the eye
        const ed = edge + (lx - ex) * tilt + (top ? -u * u * r * 0.32 : u * u * r * 0.22);
        return smax(shellE.d(x, y, z), top ? (ed - ly) * s : (ly - ed) * s, 0.0016 * s);
      } };
    };
    S.add(lid(true), 0.004, T('skin'));
    S.add(lid(false), 0.004, T('skin'));
  }
  // nose: a straight bridge, a small defined tip turned up a little, neat wings
  const nz = f.nose ?? 1;
  S.add(cone(P(0, 0.101, 0.084), P(0, 0.061, 0.103 + nz * 0.004), 0.0055 * s, 0.0068 * s * nz, { ax: [1, 0, 0], k: 0.75 }), 0.011, T('skin'));
  S.add(E([0, 0.0585, 0.1035 + nz * 0.004], [0.0074 * nz, 0.0072 * nz, 0.0076 * nz]), 0.007, T('skin'));
  for (const k of [-1, 1]) {
    S.add(E([k * 0.0082, 0.053, 0.0952], [0.005, 0.0042, 0.0052]), 0.0075, T('skin'));
    S.sub(E([k * 0.0056, 0.0478, 0.1], [0.0028, 0.0015, 0.0034], [0, 0, k * 0.4]), 0.003);
  }
  // mouth: a small upper lip with a bow, a fuller lower lip, a soft philtrum
  const mw = f.mouth ?? 1;
  S.add(E([0, 0.0368, 0.0915], [0.0168 * mw, 0.0047, 0.0082]), 0.006, T('lip'));
  for (const k of [-1, 1]) S.add(E([k * 0.0052 * mw, 0.0384, 0.0932], [0.0062, 0.0032, 0.0052]), 0.004, T('lip'));
  S.add(E([0, 0.0278, 0.0902], [0.0138 * mw, 0.0058, 0.0084]), 0.006, T('lip'));
  S.sub(E([0, 0.0452, 0.0985], [0.0026, 0.0055, 0.0018]), 0.004);
  for (const k of [-1, 1]) S.sub(E([k * 0.0182 * mw, 0.0322, 0.0905], [0.0026, 0.0026, 0.0036]), 0.004);   // corners
  // neck
  S.add(cone(P(0, -0.08, -0.034), P(0, 0.05, -0.036), 0.05 * s * (def.build.neckW ?? 1), 0.043 * s), 0.012, T('skin', 'neck'));
  // the hair is its own sculpt and mesh (hair.js), so the hairline is a clean line on the skin
  return { S, s, P };
}

// Eye placement in head-local units, and in model space for the separate eyeball meshes.
function eyeLocal(f) {
  const es = f.eyeSpacing ?? 1, r = 0.0128 * (f.eyeSize ?? 1);
  return [-1, 1].map(k => ({ side: k, r, c: [k * 0.0312 * es, 0.0885, 0.0735 + (r - 0.0128) * 0.4] }));
}
export function eyeSpots(def, J) {
  const f = def.face, s = (def.height * 0.125 * (def.build.head ?? 1)) / 0.23, O = J.head;
  return eyeLocal(f).map(e => ({ side: e.side, r: e.r * s, c: [O[0] + e.c[0] * s, O[1] + e.c[1] * s, O[2] + e.c[2] * s], tilt: (f.eyeTilt ?? 0) * e.side }));
}

// ---------------------------------------------------------------- hands
export function handSculpt(def, J, s) {
  const H = def.height, u = H / 1.86, k = s === 'R' ? -1 : 1;
  const S = new Sculpt();
  const wr = J['hand' + s], mid = J['fM0' + s];
  const a = (def.aPose ?? 50) * D2R;
  const hw = (def.build.hand ?? 1);
  const palmC = lerp3(wr, mid, 0.5);
  S.add(rbox(palmC, [0.014 * u * hw, 0.042 * u * hw, 0.036 * u * hw], 0.012 * u, [0, 0, k * a]), 0.012, { bone: 'hand' + s, region: 'glove' });
  S.add(cone(add3(wr, scl([k * Math.sin(a), -Math.cos(a), 0], -0.02 * u)), wr, 0.03 * u, 0.026 * u, { ax: [0, 0, 1], k: 1.25 }), 0.015, { bone: 'fore' + s, region: 'glove' });
  for (const fn of ['I', 'M', 'R', 'P', 'T']) {
    const segs = fn === 'T' ? ['fT0', 'fT1', 'fT2', 'fTtip'] : [`f${fn}0`, `f${fn}1`, `f${fn}2`, `f${fn}tip`];
    const rad = fn === 'T' ? [0.0115, 0.0105, 0.0095] : fn === 'P' ? [0.0085, 0.0078, 0.007] : [0.0098, 0.0092, 0.0085];
    for (let i = 0; i < 3; i++) {
      const p0 = J[segs[i] + s], p1 = J[segs[i + 1] + s];
      S.add(cone(p0, p1, rad[i] * u * hw, rad[Math.min(2, i + 1)] * u * hw * 0.92), 0.006, { bone: (fn === 'T' ? `fT${i}` : `f${fn}${i}`) + s, region: 'glove' });
    }
  }
  return S;
}

// ---------------------------------------------------------------- fitted armour
// A piece is a shell at an offset from the body surface, cut by a mask (negative inside).
// mod(x, y, z, m) adds to the offset: flared edges, a keel, a waist; m is the mask value there.
export function shell(body, off, thick, mask, k = 0.006, mod = null) {
  if (!mod) return (x, y, z) => smax(Math.abs(body.d(x, y, z) - off) - thick * 0.5, mask(x, y, z), k);
  // The mask is read where the point lies on the unshaped shell (moved back along the body's
  // gradient), so lifting the plate never changes which part of it is lifted (no folds), and
  // the edges are cut square to the body.
  const e = thick * 0.5;
  return (x, y, z) => {
    const b = body.d(x, y, z), dd = b - off;
    let gx = body.d(x + e, y, z) - body.d(x - e, y, z), gy = body.d(x, y + e, z) - body.d(x, y - e, z), gz = body.d(x, y, z + e) - body.d(x, y, z - e);
    const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl;
    const x0 = x - gx * dd, y0 = y - gy * dd, z0 = z - gz * dd;
    const m = mask(x0, y0, z0);
    return smax(Math.abs(b - off - mod(x0, y0, z0, m)) - thick * 0.5, m, k);
  };
}
// Gilt trim: the same shell, slightly proud, only near the mask's edge.
export function trim(body, off, thick, mask, width, k = 0.004, mod = null) {
  return (x, y, z) => {
    const m = mask(x, y, z), o = off + (mod ? mod(x, y, z, m) : 0);
    return smax(smax(Math.abs(body.d(x, y, z) - o) - thick * 0.5, m, k), -(m + width), k);
  };
}
// Offset shapers for plate. Each returns (x, y, z, m) => extra offset.
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const SHAPE = {
  // the edge turns outward over the last w of the plate, like a rolled or flanged rim
  flare: (amt, w) => (x, y, z, m) => amt * sstep(-w, 0, m) ** 2,
  // a raised ridge along a plane through p0 with normal n (the medial keel of a breastplate or greave)
  keel: (n, p0, amt, w, only) => (x, y, z) => {
    const d = (x - p0[0]) * n[0] + (y - p0[1]) * n[1] + (z - p0[2]) * n[2];
    return (only && !only(x, y, z)) ? 0 : amt * Math.exp(-((d / w) ** 2));
  },
  // a bulge toward a direction (a fuller chest plate, a domed knee)
  swell: (c, dir, amt, r) => (x, y, z) => {
    const dx = x - c[0], dy = y - c[1], dz = z - c[2];
    return amt * Math.max(0, (dx * dir[0] + dy * dir[1] + dz * dir[2]) / Math.hypot(dx, dy, dz) || 0) * Math.exp(-(dx * dx + dy * dy + dz * dz) / (r * r));
  },
  sum: (...fs) => (x, y, z, m) => { let o = 0; for (const f of fs) if (f) o += f(x, y, z, m); return o; },
};
// mask helpers (all negative inside)
export const M = {
  slab: (y0, y1, tilt = 0) => (x, y, z) => { const yy = y - z * tilt; return Math.max(y0 - yy, yy - y1); },
  ball: (c, r) => (x, y, z) => Math.hypot(x - c[0], y - c[1], z - c[2]) - r,
  ell: (c, r, rot) => { const e = ellipsoid(c, r, rot); return (x, y, z) => e.d(x, y, z); },
  cyl: (c, r) => (x, y, z) => Math.hypot(x - c[0], z - c[2]) - r,
  half: (n, p0) => (x, y, z) => (x - p0[0]) * n[0] + (y - p0[1]) * n[1] + (z - p0[2]) * n[2],
  and: (...ms) => (x, y, z) => { let d = -1e9; for (const m of ms) d = Math.max(d, m(x, y, z)); return d; },
  andS: (k, ...ms) => (x, y, z) => { let d = ms[0](x, y, z); for (let i = 1; i < ms.length; i++) d = smax(d, ms[i](x, y, z), k); return d; },
  or: (...ms) => (x, y, z) => { let d = 1e9; for (const m of ms) d = Math.min(d, m(x, y, z)); return d; },
  not: (m) => (x, y, z) => -m(x, y, z),
  // along a limb segment a->b, between fractions t0..t1, and within radius r of its axis
  limb: (a, b, t0, t1, r) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d), n = d.map(v => v / L);
    return (x, y, z) => {
      const px = x - a[0], py = y - a[1], pz = z - a[2];
      const t = (px * n[0] + py * n[1] + pz * n[2]) / L;
      const qx = px - n[0] * t * L, qy = py - n[1] * t * L, qz = pz - n[2] * t * L;
      return Math.max((t0 - t) * L, (t - t1) * L, Math.hypot(qx, qy, qz) - r);
    };
  },
};
export { lerp3, add3, scl };
