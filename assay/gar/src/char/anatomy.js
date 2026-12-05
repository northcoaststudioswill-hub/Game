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
  // skull and face masses
  S.add(ellipsoid(P(0, 0.102, -0.012), R([0.074 * nar, 0.094, 0.097])), 0.02, T('skin'));
  S.add(ellipsoid(P(0, 0.104, 0.038), R([0.069 * nar, 0.06, 0.06])), 0.03, T('skin'));
  S.add(ellipsoid(P(0, 0.07 - (len - 1) * 0.02, 0.046), R([0.056 * nar, 0.062 * len, 0.058])), 0.025, T('skin'));
  S.add(ellipsoid(P(0, 0.03, 0.074), R([0.03, 0.026, 0.024])), 0.02, T('skin'));                                    // muzzle over the teeth
  // jaw: two bars meeting at the chin
  for (const k of [-1, 1]) {
    S.add(cone(P(k * 0.055 * jw * nar, 0.032, -0.006), P(k * 0.013 * chin, -0.01 * len, 0.074), 0.016 * s, 0.013 * s), 0.016, T('skin'));
    S.add(ellipsoid(P(k * 0.05 * jw * nar, 0.024, 0.0), R([0.012, 0.012, 0.014])), 0.014, T('skin'));                     // jaw angle
    S.add(ellipsoid(P(k * 0.047 * nar, 0.073, 0.058), R([0.026 * ck, 0.013, 0.024]), [0, 0, -k * 0.25]), 0.016, T('skin'));            // cheekbone
    S.sub(ellipsoid(P(k * 0.05 * nar, 0.045, 0.07), R([0.012, 0.016, 0.012])), 0.022);                                  // hollow under it
    S.add(ellipsoid(P(k * 0.04 * nar, 0.04, 0.046), R([0.028, 0.03, 0.028])), 0.03, T('skin'));                     // cheek
    S.add(ellipsoid(P(k * 0.079 * nar, 0.078, -0.004), R([0.011, 0.027, 0.019]), [0, k * 0.35, 0]), 0.01, T('skin')); // ear
  }
  S.add(ellipsoid(P(0, -0.008 * len, 0.078), R([0.019 * chin, 0.015, 0.015])), 0.014, T('skin'));                         // chin
  // brow ridge, a touch asymmetric when the face asks for it; temples recede
  const bra = f.browAsym ?? 0;
  S.add(ellipsoid(P(0, 0.106, 0.081), R([0.058 * nar, 0.013, 0.018]), [0, 0, bra * D2R]), 0.02, T('skin'));
  for (const k of [-1, 1]) S.sub(ellipsoid(P(k * 0.074 * nar, 0.112, 0.045), R([0.012, 0.022, 0.02])), 0.02);
  // eyes: the ball sits in a socket; skin lids close over it
  for (const e of eyeLocal(f)) {
    const [ex, ey, ez] = e.c, r = e.r, k = e.side;
    S.sub(ellipsoid(P(ex, ey, ez + r * 0.9), R([r * 1.45, r * 1.0, r * 1.45])), 0.006);
    const lid = (top) => {
      const shellE = ellipsoid(P(ex, ey, ez), R([r * 1.16, r * 1.16, r * 1.1]));
      const tilt = Math.tan((f.eyeTilt ?? 0) * D2R) * k * -1;
      const edge = top ? ey + r * (f.lidOpen ?? 0.7) * 0.42 : ey - r * 0.62;
      return { c: shellE.c, R: shellE.R, d: (x, y, z) => {
        const lx = (x - O[0]) / s, ly = (y - O[1]) / s;
        const ed = edge + lx * tilt + (top ? -Math.abs(lx - ex) * 0.12 : Math.abs(lx - ex) * 0.2);
        return smax(shellE.d(x, y, z), top ? (ed - ly) * s : (ly - ed) * s, 0.002 * s);
      } };
    };
    S.add(lid(true), 0.004, T('skin'));
    S.add(lid(false), 0.004, T('skin'));
  }
  // nose: bridge, tip, wings
  const nz = f.nose ?? 1;
  S.add(cone(P(0, 0.1, 0.083), P(0, 0.062, 0.106 * (0.96 + nz * 0.04)), 0.0078 * s, 0.0098 * s * nz, { ax: [1, 0, 0], k: 0.8 }), 0.012, T('skin'));
  S.add(sphere(P(0, 0.058, 0.103 * (0.96 + nz * 0.04)), 0.0112 * s * nz), 0.008, T('skin'));
  for (const k of [-1, 1]) {
    S.add(ellipsoid(P(k * 0.011, 0.054, 0.094), R([0.008, 0.0065, 0.0075])), 0.006, T('skin'));
    S.sub(ellipsoid(P(k * 0.0062, 0.0485, 0.1), R([0.0032, 0.0018, 0.004]), [0, 0, k * 0.4]), 0.003);
  }
  // philtrum and mouth: the lips are shapes, the line between them is a shallow crease
  const mw = f.mouth ?? 1;
  S.add(ellipsoid(P(0, 0.0362, 0.0955), R([0.0195 * mw, 0.0052, 0.0092])), 0.006, T('lip'));
  S.add(ellipsoid(P(0, 0.0268, 0.0935), R([0.0165 * mw, 0.0062, 0.0094])), 0.006, T('lip'));
  for (const k of [-1, 1]) S.sub(ellipsoid(P(k * 0.0205 * mw, 0.032, 0.095), R([0.003, 0.003, 0.004])), 0.004);   // corners
  // neck
  S.add(cone(P(0, -0.08, -0.03), P(0, 0.045, -0.024), 0.054 * s * (def.build.neckW ?? 1), 0.046 * s), 0.014, T('skin', 'neck'));
  // hair mass: a sculpted volume shaped by the style; locks are added on top for the silhouette
  if (def.hair && def.hair.cap !== false) {
    const hl = def.hair.line ?? 0, side = def.hair.part ?? -1, st = def.hair.style;
    const cap = ellipsoid(P(0, 0.108, -0.014), R([0.082 * nar, 0.1, 0.106]));
    const face = ellipsoid(P(0, 0.06 - hl * 0.02, 0.095), R([0.074, 0.088 - hl * 0.02, 0.09]));
    const nape = ellipsoid(P(0, -0.02, -0.02), R([0.1, 0.08, 0.12]));
    const extra = [];
    if (st === 'swept') {
      extra.push([ellipsoid(P(0, 0.168, -0.004), R([0.07, 0.048, 0.092])), 0.03]);                              // crown volume
      extra.push([ellipsoid(P(side * 0.018, 0.17, 0.064), R([0.062, 0.03, 0.04]), [0.25, 0, side * 0.32]), 0.025]); // fringe swoop
      extra.push([ellipsoid(P(side * 0.06, 0.14, 0.058), R([0.022, 0.04, 0.03]), [0, 0, side * 0.5]), 0.02]);       // fringe fall
    } else if (st === 'tied') {
      extra.push([ellipsoid(P(0, 0.03, -0.1), R([0.024, 0.03, 0.03])), 0.02]);                                     // the tie
    } else if (st === 'tail') {
      extra.push([ellipsoid(P(0, 0.17, -0.07), R([0.03, 0.03, 0.035])), 0.02]);
    } else if (st === 'pinned') {
      extra.push([ellipsoid(P(0, 0.07, -0.105), R([0.04, 0.035, 0.03])), 0.02]);
    }
    S.add({
      c: cap.c, R: cap.R * 1.5,
      d: (x, y, z) => {
        let d = smax(smax(cap.d(x, y, z), -face.d(x, y, z), 0.012 * s), -nape.d(x, y, z), 0.02 * s);
        for (const [e, k] of extra) d = smin(d, e.d(x, y, z), k * s);
        return d;
      },
    }, 0.006, T('hair'));
  }
  return { S, s, P };
}

// Eye placement in head-local units, and in model space for the separate eyeball meshes.
function eyeLocal(f) {
  const es = f.eyeSpacing ?? 1, r = 0.0122 * (f.eyeSize ?? 1);
  return [-1, 1].map(k => ({ side: k, r, c: [k * 0.0305 * es, 0.0865, 0.0745] }));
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
export function shell(body, off, thick, mask, k = 0.006) {
  return (x, y, z) => smax(Math.abs(body.d(x, y, z) - off) - thick * 0.5, mask(x, y, z), k);
}
// Gilt trim: the same shell, slightly proud, only near the mask's edge.
export function trim(body, off, thick, mask, width, k = 0.004) {
  return (x, y, z) => {
    const m = mask(x, y, z);
    return smax(smax(Math.abs(body.d(x, y, z) - off) - thick * 0.5, m, k), -(m + width), k);
  };
}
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
