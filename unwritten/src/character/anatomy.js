// Anatomical definitions for Contour Anatomy.
//
// Each region pairs a guide surface (Loft) with how it is drawn. The key idea:
// a region's `muscles` list is authored once and drives BOTH the sculpted form
// (each muscle is a bump on the guide surface) and the `plate` field that says
// where the body's surface is "closed". Contour lamellae swell until they nearly
// touch over muscle bellies and bone (ivory surface made of lines) and thin to
// luminous threads in the grooves, joints and hollows between them, where the
// amber interior, its filaments and the joint cross-sections show through.
// All numbers are metres on a ~1.78 m figure.

import * as THREE from 'three';
import { Loft, chainWeights } from './guideSurface.js';
import { FINGERS } from './skeletonDef.js';
import { smoothstep, gauss, clamp01, angleDiff, lerp } from '../core/math.js';

export const REGION = { TORSO: 0, HEAD: 1, ARM_L: 2, ARM_R: 3, LEG_L: 4, LEG_R: 5 };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FRONT = V(0, 0, 1), UP = V(0, 1, 0);
const PI = Math.PI;

/**
 * Plate field from a muscle list. Each muscle {u, th, su, sth, q, shear, taper, plate, sym}
 * is a rounded patch whose edge (field = 0.5) lies at |du| = su, |dth| = sth.
 * Neighbours combine with max(), so grooves stay open between them.
 */
function plateField(list, base = 0) {
  const items = [];
  for (const m of list) {
    if (m.plate === 0) continue;
    items.push(m);
    if (m.sym) items.push({ ...m, th: -m.th, shear: -(m.shear || 0) });
  }
  return (u, th) => {
    let v = base;
    for (const m of items) {
      const du = (u - m.u) / m.su;
      if (du > 1.9 || du < -1.9) continue;
      const sth = m.sth * Math.max(0.25, 1 + (m.taper || 0) * du);
      const dt = angleDiff(m.th + (m.shear || 0) * (u - m.u), th) / sth;
      if (dt > 1.9 || dt < -1.9) continue;
      const q = m.q || 2.6;
      const f = (m.plate ?? 1) * Math.exp(-0.693 * (Math.pow(Math.abs(du), q) + Math.pow(Math.abs(dt), q)));
      if (f > v) v = f;
    }
    return v;
  };
}
/** Guide-surface bumps for the muscles that have an amplitude. */
const bumpsOf = (list) => list.filter((m) => m.amp).map((m) => ({
  u: m.u, th: m.th, su: m.su * (m.bw || 0.85), sth: m.sth * (m.bw || 0.85), amp: m.amp, sym: m.sym, shear: m.shear,
}));

export function buildAnatomy(def) {
  const B = def.byName, M = def.metrics, P = def.proportions;
  const idx = (n) => B[n].index;
  const k = P.build;                         // mass multiplier
  const regions = [];
  const heartY = M.chestY + 0.03;
  const FLOW = 1.3;

  // ------------------------------------------------------------------ TORSO + NECK
  const yBottom = M.hipY - 0.125;
  const uy = (y) => y - yBottom;
  const yCrotch = M.hipY - 0.09, yHip = M.hipY, yWaist = M.spine1Y + 0.02, yRib = M.spine2Y + 0.01;
  const yChest = M.chestY + 0.01, yArmpit = M.shoulderY - 0.030, yShoulder = M.shoulderY + 0.035;
  const yNavel = yWaist - 0.022, yIliac = M.pelvisY + 0.05;
  const hw = P.hipWidth, sw = 0.55 + 0.45 * P.shoulderWidth;

  const torsoMuscles = [
    // ---- front
    { u: uy(yChest + 0.032), th: 0.53, su: 0.074, sth: 0.43, q: 3.0, amp: 0.011 * k, sym: true, bw: 0.7 },                 // pectoralis major
    { u: uy(yChest + 0.072), th: 0.98, su: 0.036, sth: 0.26, q: 2.4, sym: true, shear: 6 },                               // ... sweeping up into the armpit
    { u: uy(yRib + 0.030), th: 0.215, su: 0.026, sth: 0.175, q: 3.4, amp: 0.0035 * k, sym: true },                         // rectus abdominis, upper
    { u: uy(yRib - 0.030), th: 0.215, su: 0.026, sth: 0.180, q: 3.4, amp: 0.0040 * k, sym: true },
    { u: uy(yWaist + 0.012), th: 0.215, su: 0.026, sth: 0.185, q: 3.4, amp: 0.0040 * k, sym: true },
    { u: uy(yNavel - 0.050), th: 0.215, su: 0.042, sth: 0.19, q: 3.0, amp: 0.0030 * k, sym: true },                        // rectus below the navel
    { u: uy(yHip - 0.004), th: 0, su: 0.084, sth: 0.95, q: 2.2, amp: 0.0020, taper: 0.35 },                                // lower abdomen narrowing to the pubis
    { u: uy(yHip + 0.040), th: 1.22, su: 0.046, sth: 0.50, q: 2.4, amp: 0.0030, sym: true, shear: -3 },                    // gluteus medius / hip
    { u: uy(yWaist - 0.004), th: 1.00, su: 0.106, sth: 0.42, q: 2.8, amp: 0.0045 * k, sym: true, shear: 2.0 },             // external oblique
    { u: uy(yRib + 0.058), th: 1.02, su: 0.012, sth: 0.20, q: 2.2, amp: 0.0030, sym: true, shear: -9, plate: 0.8 },        // serratus slips
    { u: uy(yRib + 0.028), th: 0.96, su: 0.012, sth: 0.19, q: 2.2, amp: 0.0030, sym: true, shear: -9, plate: 0.8 },
    { u: uy(yRib - 0.002), th: 0.90, su: 0.012, sth: 0.17, q: 2.2, amp: 0.0028, sym: true, shear: -9, plate: 0.8 },
    { u: uy(yShoulder - 0.006), th: 0.70, su: 0.0095, sth: 0.56, q: 2.4, amp: 0.0045, sym: true, shear: 22 },              // clavicle
    { u: uy(yIliac - 0.012), th: 1.32, su: 0.022, sth: 0.42, q: 2.4, amp: 0.0045, sym: true, shear: -7 },                  // iliac crest
    // ---- neck
    { u: uy(M.neckY + 0.012), th: 0.62, su: 0.050, sth: 0.27, q: 2.4, amp: 0.0040, sym: true, shear: 13 },                 // sternocleidomastoid
    { u: uy(M.neckY + 0.032), th: PI - 0.50, su: 0.036, sth: 0.40, q: 2.4, amp: 0.0030, sym: true },                       // nape (trapezius insertion)
    { u: uy(M.neckY + 0.030), th: 0, su: 0.012, sth: 0.16, q: 2.2, amp: 0.0040, plate: 0 },                                // larynx
    { u: uy(M.neckY + 0.080), th: PI, su: 0.042, sth: 0.95, q: 2.4, amp: 0.0015, plate: 0.92 },                           // splenius / semispinalis: back of the upper neck
    // ---- back
    { u: uy(yShoulder + 0.012), th: PI - 0.62, su: 0.036, sth: 0.50, q: 2.4, amp: 0.0060 * k, sym: true, shear: -6 },      // upper trapezius
    { u: uy(yChest + 0.058), th: PI - 0.50, su: 0.070, sth: 0.42, q: 2.5, amp: 0.0075 * k, sym: true, shear: 2.5, bw: 0.7 }, // scapula / mid trapezius
    { u: uy(yRib + 0.035), th: PI - 0.78, su: 0.095, sth: 0.47, q: 2.6, amp: 0.0060 * k, sym: true, shear: 2.2 },          // latissimus dorsi
    { u: uy(yWaist + 0.006), th: PI - 0.19, su: 0.098, sth: 0.125, q: 2.2, amp: 0.0055 * k, sym: true, taper: 0.25 },      // erector spinae
    { u: uy(yHip + 0.040), th: PI - 0.62, su: 0.050, sth: 0.50, q: 2.4, amp: 0.0060 * k, sym: true, bw: 0.7 },             // upper gluteal / sacral shelf
    { u: uy(yWaist + 0.004), th: PI - 0.78, su: 0.070, sth: 0.42, q: 2.4, amp: 0.0020, sym: true },                        // lumbar fascia / posterior oblique
      ];
  const torso = new Loft({
    nodes: [V(0, yBottom, 0), B.pelvis.pos, B.spine1.pos, B.spine2.pos, B.chest.pos, B.neck.pos, B.head.pos, V(0, M.headY + 0.07, 0)],
    front: FRONT, side: 1,
    sections: [
      // u,                  a,              bf,          bb,          n,   os, of
      [uy(yCrotch - 0.018),  0.010,          0.020 * k,   0.024 * k,   2.0, 0, 0],
      [uy(yCrotch + 0.008),  0.036 * hw,     0.052 * k,   0.058 * k,   2.0, 0, 0],
      [uy(yHip - 0.050),     0.080 * hw,     0.076 * k,   0.066 * k,   2.1, 0, -0.004],
      [uy(yHip),             0.120 * hw,     0.094 * k,   0.094 * k,   2.1, 0, -0.005],
      [uy(M.pelvisY),        0.150 * hw,     0.093 * k,   0.106 * k,   2.15, 0, -0.004],   // the thighs, not the pelvis, carry the hip outline
      [uy(yIliac),           0.150 * hw,     0.090 * k,   0.090 * k,   2.3, 0, 0],
      [uy(yWaist),           0.130 * k,      0.085 * k,   0.076 * k,   2.3, 0, 0.004],
      [uy(yWaist + 0.050),   0.139 * k,      0.091 * k,   0.080 * k,   2.4, 0, 0.005],
      [uy(yRib),             0.151 * k,      0.101 * k,   0.088 * k,   2.5, 0, 0.005],
      [uy(yRib + 0.060),     0.163 * sw * k, 0.110 * k,   0.096 * k,   2.6, 0, 0.006],
      [uy(yChest),           0.172 * sw * k, 0.117 * k,   0.102 * k,   2.6, 0, 0.006],
      [uy(yArmpit),          0.178 * sw * k, 0.110 * k,   0.104 * k,   2.6, 0, 0.002],
      [uy(yShoulder - 0.022), 0.172 * sw,    0.094 * k,   0.100 * k,   2.8, 0, -0.003],
      [uy(yShoulder),        0.166 * sw,     0.078 * k,   0.094 * k,   2.5, 0, -0.008],
      [uy(yShoulder + 0.020), 0.128 * sw,    0.064 * k,   0.086 * k,   2.2, 0, -0.011],
      [uy(yShoulder + 0.040), 0.082,         0.057,       0.074,       2.1, 0, -0.010],
      [uy(M.neckY + 0.018),  0.060 * k,      0.055,       0.064,       2.1, 0, -0.008],
      [uy(M.neckY + 0.045),  0.054 * k,      0.054,       0.058,       2.0, 0, -0.004],
      [uy(M.headY),          0.052 * k,      0.055,       0.056,       2.0, 0, 0],
      [uy(M.headY + 0.06),   0.048,          0.050,       0.050,       2.0, 0, 0],
    ],
    bumps: [
      ...bumpsOf(torsoMuscles),
      { u: uy(yChest + 0.010), th: 0, su: 0.085, sth: 0.085, amp: -0.0055 },                       // sternum groove
      { u: uy(yWaist + 0.045), th: 0, su: 0.10, sth: 0.060, amp: -0.0040 },                        // linea alba
      { u: uy(yNavel), th: 0, su: 0.008, sth: 0.07, amp: -0.0045 },                                // navel
      { u: uy(yRib + 0.01), th: PI, su: 0.24, sth: 0.11, amp: -0.0080 },                           // spine furrow
      { u: uy(yChest - 0.022), th: 0.52, su: 0.012, sth: 0.42, amp: -0.0030, sym: true },          // under-pectoral fold
      { u: uy(yHip - 0.030), th: PI, su: 0.070, sth: 0.16, amp: -0.010 },                          // gluteal cleft
    ],
  });
  const torsoW = chainWeights([
    [idx('pelvis'), 0, 0], [idx('spine1'), uy(M.spine1Y), 0.05], [idx('spine2'), uy(M.spine2Y), 0.05],
    [idx('chest'), uy(M.chestY), 0.05], [idx('neck'), uy(M.neckY + 0.01), 0.03], [idx('head'), uy(M.headY), 0.022],
  ]);
  const ribU = uy((yRib + yArmpit) / 2), ribS = (yArmpit - yRib) * 0.62;
  const torsoPlate = plateField(torsoMuscles);
  regions.push({
    name: 'torso', id: REGION.TORSO, loft: torso, weights: torsoW,
    u0: uy(yCrotch - 0.006), u1: uy(M.headY + 0.012), shellU0: uy(yCrotch - 0.018), shellU1: uy(M.headY + 0.02),   // rings run up under the skull at the back
    segs: 104, shellDu: 0.008,
    spacing: (u) => {
      const y = u + yBottom;
      const neck = smoothstep(M.neckY - 0.03, M.neckY + 0.02, y);
      return 0.0074 - 0.0022 * neck - 0.0012 * gauss((y - yWaist) / 0.05);
    },
    tilt: (u, th) => {
      const y = u + yBottom, sn = Math.abs(Math.sin(th)), front = Math.cos(th) > 0 ? 1 : 0, bk = angleFromBack(th);
      const pel = smoothstep(yHip + 0.08, yHip - 0.03, y);                    // inguinal V
      const sh = smoothstep(yArmpit - 0.02, yShoulder, y) * (1 - smoothstep(M.neckY - 0.01, M.neckY + 0.02, y));
      const chest = gauss((y - yChest - 0.02) / 0.075), belly = gauss((y - yWaist - 0.02) / 0.10);
      const back = gauss((y - yRib - 0.03) / 0.13);
      return 0.034 * sn * chest * front * (1 - sh)                             // pectoral fibres rise toward the armpit
        - 0.018 * gauss(th / 0.55) * belly + 0.010 * sn * belly * front        // abdomen: a shallow chevron down the midline
        + 0.036 * Math.sin(Math.min(Math.abs(bk), 1.5)) * back * (1 - front)   // latissimus sweeps up and out from the spine
        - 0.060 * Math.max(0, 1 - Math.sqrt(th * th + 0.012) / 1.05) * pel * smoothstep(yCrotch - 0.01, yHip - 0.03, y) * front   // nested chevrons parallel to the groin
        - 0.010 * gauss(th / 0.85) * pel + 0.016 * pel * sn
        - 0.012 * pel * gauss(bk / 0.9)
        - 0.024 * sn * sh;                                                     // trapezius falls to the shoulders
    },
    primaryEvery: 5,
    flow: (u) => Math.abs(u + yBottom - heartY) / FLOW,
    plate: torsoPlate,
    outline: [0.5],
    sections: [uy(yWaist - 0.004), uy(M.neckY + 0.012), uy(yChest + 0.018)],
    longs: [
      { th: 0, u0: uy(yNavel + 0.012), u1: uy(yShoulder - 0.030), bright: 0.9, width: 0.9 },      // linea alba -> sternum
      { th: 0, u0: uy(yCrotch + 0.03), u1: uy(yNavel - 0.012), bright: 0.6, width: 0.7 },
      { th: PI, u0: uy(yHip + 0.02), u1: uy(M.neckY + 0.045), bright: 1.0, width: 1.0 },          // spine
    ],
    features: [
      // ribs showing in the open flank below the pectoral
      { pts: [[0.62, uy(yRib + 0.070)], [0.86, uy(yRib + 0.052)], [1.12, uy(yRib + 0.050)]], sym: true, bright: 0.55, width: 0.6 },
      { pts: [[0.56, uy(yRib + 0.040)], [0.80, uy(yRib + 0.020)], [1.08, uy(yRib + 0.016)]], sym: true, bright: 0.55, width: 0.6 },
      { pts: [[0.50, uy(yRib + 0.010)], [0.74, uy(yRib - 0.012)], [1.02, uy(yRib - 0.018)]], sym: true, bright: 0.5, width: 0.6 },
      // costal arch
      { pts: [[0.06, uy(yRib + 0.062)], [0.26, uy(yRib + 0.050)], [0.46, uy(yRib + 0.018)], [0.62, uy(yRib - 0.030)], [0.74, uy(yRib - 0.070)]], sym: true, bright: 0.8, width: 0.8 },
      // navel
      { pts: [[-0.045, uy(yNavel + 0.006)], [0, uy(yNavel + 0.010)], [0.045, uy(yNavel + 0.006)], [0.05, uy(yNavel - 0.004)], [0, uy(yNavel - 0.009)], [-0.05, uy(yNavel - 0.004)], [-0.045, uy(yNavel + 0.006)]], bright: 0.9, width: 0.6 },
      // suprasternal notch / throat
      { pts: [[-0.16, uy(M.neckY - 0.034)], [-0.07, uy(M.neckY - 0.046)], [0, uy(M.neckY - 0.049)], [0.07, uy(M.neckY - 0.046)], [0.16, uy(M.neckY - 0.034)]], bright: 0.9, width: 0.7 },
      // sacral dimples -> gluteal cleft
      { pts: [[PI - 0.30, uy(yHip + 0.085)], [PI - 0.13, uy(yHip + 0.040)], [PI - 0.03, uy(yHip - 0.010)], [PI, uy(yHip - 0.080)]], sym: true, bright: 0.7, width: 0.7 },
    ],
  });

  // ------------------------------------------------------------------ HEAD
  const hs = P.headSize;
  const chinY = M.headY - 0.040 * hs, Hh = 0.222 * hs;
  const hv = (v) => v * Hh;
  const head = new Loft({
    nodes: [V(0, chinY, 0), V(0, chinY + Hh, 0)],
    front: FRONT, side: 1, scale: hs,
    sections: [
      // v,        a,      bf,     bb,     n,    os, of
      [hv(0.000), 0.016, 0.012, 0.010, 2.2, 0, 0.060],
      [hv(0.030), 0.029, 0.022, 0.034, 2.2, 0, 0.048],
      [hv(0.085), 0.042, 0.040, 0.054, 2.25, 0, 0.034],
      [hv(0.150), 0.0505, 0.056, 0.064, 2.2, 0, 0.022],
      [hv(0.215), 0.0555, 0.068, 0.072, 2.1, 0, 0.014],
      [hv(0.300), 0.0605, 0.077, 0.080, 2.1, 0, 0.008],
      [hv(0.400), 0.0660, 0.081, 0.091, 2.15, 0, 0.004],
      [hv(0.500), 0.0700, 0.082, 0.099, 2.2, 0, 0.003],
      [hv(0.600), 0.0722, 0.086, 0.103, 2.1, 0, 0.003],
      [hv(0.720), 0.0722, 0.084, 0.104, 2.0, 0, 0.002],
      [hv(0.840), 0.0612, 0.069, 0.092, 2.0, 0, 0.0],
      [hv(0.930), 0.0435, 0.048, 0.066, 2.0, 0, -0.002],
      [hv(0.985), 0.0200, 0.022, 0.029, 2.0, 0, -0.004],
      [hv(1.000), 0.0030, 0.003, 0.004, 2.0, 0, -0.004],
    ],
    bumps: [
      // nose: bridge -> tip
      { u: hv(0.53), th: 0, su: hv(0.05), sth: 0.085, amp: 0.005 },
      { u: hv(0.45), th: 0, su: hv(0.05), sth: 0.09, amp: 0.013 },
      { u: hv(0.385), th: 0, su: hv(0.04), sth: 0.105, amp: 0.023 },
      { u: hv(0.338), th: 0, su: hv(0.022), sth: 0.15, amp: 0.019 },
      { u: hv(0.505), th: 0.40, su: hv(0.045), sth: 0.19, amp: -0.008, sym: true },   // eye sockets
      { u: hv(0.585), th: 0.38, su: hv(0.028), sth: 0.30, amp: 0.0065, sym: true },   // brow ridge
      { u: hv(0.410), th: 0.80, su: hv(0.060), sth: 0.30, amp: 0.006, sym: true },    // cheekbones
      { u: hv(0.300), th: 0.62, su: hv(0.060), sth: 0.26, amp: -0.0035, sym: true },  // hollow under the cheekbone
      { u: hv(0.246), th: 0, su: hv(0.016), sth: 0.22, amp: 0.0055 },                 // upper lip
      { u: hv(0.222), th: 0, su: hv(0.008), sth: 0.25, amp: -0.003 },                 // mouth line
      { u: hv(0.198), th: 0, su: hv(0.016), sth: 0.18, amp: 0.0055 },                 // lower lip
      { u: hv(0.150), th: 0, su: hv(0.020), sth: 0.25, amp: -0.003 },                 // below lip
      { u: hv(0.075), th: 0, su: hv(0.040), sth: 0.30, amp: 0.0085 },                 // chin
      { u: hv(0.130), th: 1.10, su: hv(0.060), sth: 0.30, amp: 0.005, sym: true },    // jaw angle (masseter)
      { u: hv(0.470), th: 1.60, su: hv(0.070), sth: 0.10, amp: 0.004, sym: true },    // ear root (the ear itself is a contour relief)
      { u: hv(0.620), th: 1.05, su: hv(0.060), sth: 0.25, amp: -0.003, sym: true },   // temples
    ],
  });
  const headW = () => [[idx('head'), 1]];
  // hairline: v as a function of |th| (front peak, temples, over the ear, down to the nape)
  const hairLine = (a) => (a < 1.15 ? 0.805 - 0.105 * a * a
    : a < 1.72 ? 0.666 - 0.035 * (a - 1.15) / 0.57
      : 0.631 + (0.250 - 0.631) * smoothstep(1.72, 2.55, a));
  const hairMask = (u, th) => { const v = u / Hh; return smoothstep(-0.012, 0.012, v - hairLine(Math.abs(angleDiff(0, th)))); };
  // the jaw line, v as a function of |th| (chin -> angle of the jaw -> under the ear)
  const JAW = [[0, 0.026], [0.22, 0.030], [0.62, 0.055], [1.02, 0.120], [1.32, 0.220], [1.50, 0.360], [1.70, 0.40]];
  const jawV = (a) => {
    for (let i = 1; i < JAW.length; i++) if (a <= JAW[i][0]) { const t = (a - JAW[i - 1][0]) / (JAW[i][0] - JAW[i - 1][0]); return lerp(JAW[i - 1][1], JAW[i][1], t); }
    return JAW[JAW.length - 1][1] + (a - 1.70) * 0.6;
  };
  const faceMask = (u, th) => {
    const v = u / Hh, a = Math.abs(angleDiff(0, th));
    const edge = 0.98 + 0.50 * smoothstep(0.04, 0.30, v) - 0.20 * smoothstep(0.50, 0.78, v);   // jaw and cheek run back to the ear
    let f = smoothstep(edge + 0.14, edge - 0.10, a);
    f *= smoothstep(-0.004, 0.022, v - jawV(a));                                                  // under the jaw line: open
    f *= 1 - 0.92 * gauss((v - 0.480) / 0.105) * gauss((a - 1.60) / 0.17);                     // around the ear
    f *= 1 - 0.58 * gauss((v - 0.505) / 0.052) * gauss((a - 0.38) / 0.25);                     // shadowed eye sockets
    f *= 1 - 0.36 * gauss((v - 0.290) / 0.085) * gauss((a - 0.76) / 0.26);                     // cheek hollows
    f *= 1 - 0.32 * gauss((v - 0.360) / 0.050) * gauss((a - 0.30) / 0.09);                     // groove beside the nose
    f *= 1 - 0.34 * gauss((v - 0.630) / 0.070) * gauss((a - 1.08) / 0.20);                     // temples
    f *= 1 - 0.50 * gauss((v - 0.222) / 0.012) * gauss(a / 0.26);                              // mouth
    return f * (1 - hairMask(u, th));
  };
  regions.push({
    name: 'head', id: REGION.HEAD, loft: head, weights: headW,
    u0: hv(0.012), u1: hv(0.992), shellU0: hv(0.0), shellU1: hv(1.0),
    segs: 104, shellSegs: 168, thetaWarp: 0.6, shellDu: 0.0042 * hs,   // a fine shell: the hairline crosses it at a slant behind the ear
    spacing: (u) => { const v = u / Hh; return (0.0028 + 0.0030 * smoothstep(0.66, 0.95, v)) * hs; },   // finer over the face
    lamella: 0.92,
    tilt: (u, th) => { const v = u / Hh; return -0.010 * hs * (1 - Math.cos(th)) * 0.5 * smoothstep(0.75, 0.35, v); }, // rings dip toward the nape
    primaryEvery: 5,
    flow: (u) => (0.36 + 0.4 * u) / FLOW,
    // face, plus the occiput and nape under the hairline (muscle over bone, not a hollow)
    plate: (u, th) => {
      const a = Math.abs(angleDiff(0, th)), v = u / Hh;
      const nape = smoothstep(1.78, 2.15, a) * smoothstep(0.02, 0.10, v) * 0.95 * (1 - hairMask(u, th));
      return Math.max(faceMask(u, th), nape);
    },
    ringMask: (u, th) => 1 - hairMask(u, th),
    // the rings thin out over the last few millimetres before the hairline instead of stopping dead
    ringFade: (u, th) => { const v = u / Hh; return 1 - smoothstep(-0.040, 0.010, v - hairLine(Math.abs(angleDiff(0, th)))); },
    // the shell's rows are coarser than the strands: a softer edge keeps the fused hairline from stair-stepping
    shellHair: (u, th) => { const v = u / Hh; return smoothstep(-0.030, 0.030, v - hairLine(Math.abs(angleDiff(0, th)))); },
    hair: { front: [0.665, 0.081 * hs], knot: [0.535, -0.086 * hs], count: 124, spread: 3.09, duty: 0.78 },
    sections: [],
    longs: [],
    features: [
      // facial contours: [th, v] polylines on the surface (mirrored when sym); fine tapered strokes
      // brows: a few strands, full at the inner end, thinning toward the temple
      { pts: [[0.12, 0.568], [0.26, 0.590], [0.44, 0.596], [0.62, 0.582], [0.74, 0.560]], sym: true, bright: 0.9, width: 0.70, pl: 0.85, ex: (t) => [-0.036 * (1 - t), -0.024 * (1 - t) - 0.005 * t] },
      { pts: [[0.12, 0.578], [0.25, 0.600], [0.42, 0.606], [0.58, 0.594]], sym: true, bright: 0.8, width: 0.55, pl: 0.85, ex: (t) => [-0.036 * (1 - t), -0.024 * (1 - t) - 0.005 * t] },
      { pts: [[0.14, 0.560], [0.30, 0.579], [0.50, 0.582], [0.66, 0.568]], sym: true, bright: 0.8, width: 0.50, pl: 0.85, ex: (t) => [-0.036 * (1 - t), -0.024 * (1 - t) - 0.005 * t] },
      { pts: [[0.10, 0.586], [0.20, 0.608], [0.34, 0.614]], sym: true, bright: 0.7, width: 0.45, pl: 0.85, ex: (t) => [-0.036 * (1 - t), -0.024 * (1 - t) - 0.005 * t] },
      // eyelid crease and lower lid: the eye sits in a socket, not on a flat face
      { pts: [[0.25, 0.536], [0.34, 0.551], [0.45, 0.553], [0.55, 0.541]], sym: true, bright: 0.7, width: 0.42, pl: 0.75, ex: (t) => [0, -0.010 + 0.004 * t] },
      { pts: [[0.29, 0.484], [0.40, 0.478], [0.51, 0.486]], sym: true, bright: 0.6, width: 0.32, pl: 0.6 },
      { pts: [[0.10, 0.335], [0.17, 0.322], [0.20, 0.345], [0.17, 0.372]], sym: true, bright: 0.8, width: 0.55, pl: 0.8 },      // nostril wing
      { pts: [[0.21, 0.36], [0.29, 0.315], [0.34, 0.26]], sym: true, bright: 0.6, width: 0.28, pl: 0.55, ex: (t) => [-0.01 * t, 0.006 * (1 - t)] },                        // nasolabial fold
      { pts: [[-0.27, 0.228], [-0.14, 0.221], [0, 0.224], [0.14, 0.221], [0.27, 0.228]], bright: 1, width: 0.80, pl: 0.92, ex: (t) => { const e = Math.abs(t * 2 - 1); return [-(t * 2 - 1) * 0.035 * e, -0.007 * e * e + 0.002 * (1 - e)]; } },     // mouth
      { pts: [[-0.21, 0.240], [-0.09, 0.262], [0, 0.255], [0.09, 0.262], [0.21, 0.240]], bright: 0.6, width: 0.45, pl: 0.7, ex: (t) => { const e = Math.abs(t * 2 - 1); return [-(t * 2 - 1) * 0.025 * e, -0.004]; } },   // upper lip
      { pts: [[-0.16, 0.207], [-0.07, 0.186], [0.07, 0.186], [0.16, 0.207]], bright: 0.55, width: 0.40, pl: 0.65, ex: (t) => { const e = Math.abs(t * 2 - 1); return [-(t * 2 - 1) * 0.02 * e, 0.005 * (1 - e)]; } },              // lower lip
      { pts: [[1.50, 0.36], [1.32, 0.22], [1.02, 0.12], [0.62, 0.055], [0.22, 0.03], [0, 0.026]], sym: true, bright: 0.85, width: 0.7, pl: 0.15, taper: false }, // jaw line
    ],
    // the ear: a stack of nested contours rising from the head into the helix rim and falling into the bowl
    ear: {
      outline: [[1.46, 0.585], [1.43, 0.520], [1.445, 0.440], [1.49, 0.385], [1.545, 0.350], [1.60, 0.358], [1.645, 0.400], [1.72, 0.455], [1.785, 0.530], [1.775, 0.600], [1.69, 0.640], [1.56, 0.628]],
      center: [1.60, 0.500],
    },
    crest: { count: 40, length: 0.40 },
    eye: { th: 0.40, v: 0.505 },
    headDims: { chinY, Hh },
  });

  // ------------------------------------------------------------------ LIMBS (mirrored)
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    const side = -s;

    // ---- arm (theta: 0 front, +90deg lateral, 180deg back)
    const La = M.upperLen, Lf = M.foreLen, Lw = La + Lf;
    const armMuscles = [
      { u: 0.050, th: PI / 2, su: 0.090, sth: 1.22, q: 2.6, amp: 0.0075 * k, taper: -0.42 },            // deltoid
      { u: 0.176, th: 0.02, su: 0.078, sth: 0.74, q: 2.6, amp: 0.0085 * k },                            // biceps
      { u: 0.158, th: PI, su: 0.092, sth: 0.80, q: 2.6, amp: 0.0065 * k },                              // triceps
      { u: La + 0.004, th: PI, su: 0.016, sth: 0.34, q: 2.2, amp: 0.0050 },                             // olecranon
      { u: La + 0.090, th: 1.05, su: 0.088, sth: 0.74, q: 2.6, amp: 0.0055 * k, taper: -0.45 },         // brachioradialis / extensors
      { u: La + 0.094, th: -1.20, su: 0.090, sth: 0.82, q: 2.6, amp: 0.0050 * k, taper: -0.45 },        // flexors
      { u: Lw - 0.014, th: PI - 0.5, su: 0.010, sth: 0.32, q: 2.2, amp: 0.0030 },                       // ulna head
      { u: 0.215, th: 1.25, su: 0.060, sth: 0.36, q: 2.4, amp: 0.0030 * k },                            // brachialis
      { u: 0.095, th: -1.30, su: 0.070, sth: 0.40, q: 2.4, amp: 0.0020 * k, plate: 0.9 },               // coracobrachialis
      { u: La + 0.100, th: 2.30, su: 0.092, sth: 0.36, q: 2.6, amp: 0.0030 * k, taper: -0.40 },         // extensor carpi ulnaris
      { u: La + 0.090, th: -2.58, su: 0.096, sth: 0.40, q: 2.6, amp: 0.0035 * k, taper: -0.45 },        // flexor carpi ulnaris
    ];
    const armSections = (r) => [
      // u,          a (lateral),  bf,          bb,          n,   os,     of
      [-0.030,      0.010,        0.014,       0.014,       2.0, -0.014, 0],
      [-0.020,      0.030 * r,    0.036 * r,   0.036 * r,   2.0, -0.010, 0],
      [-0.002,      0.044 * r,    0.050 * r,   0.049 * r,   2.0, -0.004, 0],
      [0.034,       0.054 * r,    0.057 * r,   0.054 * r,   2.0, 0.003, 0],
      [0.078,       0.053 * r,    0.055 * r,   0.053 * r,   2.1, 0.005, 0.001],
      [0.125,       0.047 * r,    0.050 * r,   0.049 * r,   2.1, 0.002, 0.002],
      [La * 0.66,   0.043 * r,    0.049 * r,   0.047 * r,   2.1, 0, 0.003],
      [La - 0.03,   0.038 * r,    0.041 * r,   0.040 * r,   2.1, 0, 0.001],
      [La + 0.008,  0.037 * r,    0.038 * r,   0.040 * r,   2.1, 0, 0],
      [La + 0.070,  0.042 * r,    0.043 * r,   0.039 * r,   2.1, 0.002, 0],
      [La + Lf * 0.60, 0.034 * r, 0.036 * r,   0.033 * r,   2.2, 0, 0],
      [Lw - 0.035,  0.023 * r,    0.030 * r,   0.029 * r,   2.4, 0, 0],
      [Lw,          0.019,        0.028,       0.027,       2.5, 0, 0],
      [Lw + 0.03,   0.016,        0.030,       0.030,       2.6, 0, 0],
    ];
    const armNodes = [B['upperArm' + S].pos, B['forearm' + S].pos, B['hand' + S].pos];
    const arm = new Loft({ nodes: armNodes, front: FRONT, side, sections: armSections(k), bumps: bumpsOf(armMuscles) });
    const armW = chainWeights([
      [idx('clav' + S), 0, 0], [idx('upperArm' + S), -0.012, 0.045], [idx('forearm' + S), La, 0.042], [idx('hand' + S), Lw, 0.024],
    ]);
    const armRegion = {
      name: 'arm' + S, id: s > 0 ? REGION.ARM_L : REGION.ARM_R, loft: arm, weights: armW,
      u0: -0.016, u1: Lw + 0.004, shellU0: -0.030, shellU1: Lw + 0.02,
      segs: 44, shellDu: 0.008,
      spacing: (u) => 0.0068 - 0.0022 * gauss((u - La) / 0.045) - 0.0020 * smoothstep(Lw - 0.08, Lw, u),
      tilt: (u, th) => -0.046 * Math.sin(th) * smoothstep(0.14, -0.02, u)                  // deltoid cap
        + 0.010 * Math.cos(th) * gauss((u - La) / 0.05)                                      // elbow chevron
        + 0.016 * Math.sin(th - 0.9) * gauss((u - La * 0.55) / 0.09)                         // biceps / triceps bellies
        - 0.020 * Math.sin(th + 0.5 + (u - La) * 5.0) * smoothstep(La + 0.02, La + 0.10, u) * smoothstep(Lw - 0.02, Lw - 0.10, u),  // forearm twist
      primaryEvery: 4,
      flow: (u) => (0.26 + Math.max(u, 0)) / FLOW,
      plate: plateField(armMuscles),
      outline: [0.5],
      sections: [La + 0.002, Lw - 0.010, 0.012],
      longs: [
        { th: PI / 2 + 0.2, u0: 0.15, u1: La - 0.03, bright: 0.6, width: 0.7 },             // lateral groove
        { th: -PI / 2, u0: 0.07, u1: La - 0.03, bright: 0.6, width: 0.7 },                  // medial groove
        { th: 0.0, u0: La + 0.17, u1: Lw - 0.012, bright: 0.7, width: 0.6 },                // wrist tendons
        { th: -0.5, u0: La + 0.18, u1: Lw - 0.012, bright: 0.6, width: 0.6 },
        { th: PI, u0: La + 0.03, u1: Lw - 0.02, bright: 0.7, width: 0.7 },                  // ulna
      ],
    };
    if (s < 0) {
      // Reinforced configuration (memory transformation): same contours, reorganised.
      const alt = new Loft({
        nodes: armNodes, front: FRONT, side,
        sections: [
          [-0.030,      0.014,   0.020,   0.020,   2.0, -0.012, 0],
          [-0.018,      0.048,   0.054,   0.054,   2.6, -0.004, 0],
          [0.0,         0.072,   0.068,   0.066,   3.2, 0.006, 0],
          [0.06,        0.068,   0.062,   0.060,   3.4, 0.008, 0],
          [0.12,        0.047,   0.052,   0.050,   3.0, 0.002, 0.002],
          [La * 0.70,   0.046,   0.050,   0.050,   3.0, 0, 0.002],
          [La - 0.02,   0.043,   0.044,   0.046,   2.8, 0, 0],
          [La + 0.012,  0.046,   0.046,   0.052,   3.0, 0, -0.002],
          [La + 0.07,   0.056,   0.054,   0.052,   3.6, 0.004, 0],
          [La + Lf * 0.63, 0.052, 0.050,  0.048,   3.8, 0.004, 0],
          [Lw - 0.045,  0.046,   0.047,   0.045,   3.8, 0.003, 0],
          [Lw - 0.03,   0.027,   0.033,   0.032,   2.8, 0, 0],
          [Lw,          0.021,   0.030,   0.029,   2.6, 0, 0],
          [Lw + 0.03,   0.017,   0.031,   0.031,   2.6, 0, 0],
        ],
        bumps: [
          { u: 0.03, th: PI / 2, su: 0.05, sth: 0.6, amp: 0.012 },
          { u: La + 0.01, th: PI, su: 0.03, sth: 0.4, amp: 0.012 },
          { u: La + 0.10, th: PI / 2, su: 0.07, sth: 0.5, amp: 0.008 },
        ],
      });
      const band = 0.043;
      armRegion.alt = {
        loft: alt,
        // contours gather into reinforcement bands separated by open gaps
        remapU: (u) => { if (u < 0.0) return u; const c = (Math.floor(u / band) + 0.5) * band; return c + (u - c) * 0.42; },
        twist: (u) => 0.5 * Math.sin(u * 30),
        stagger: (u) => clamp01((u + 0.03) / (Lw + 0.2)),
      };
      // struts: longitudinal braces that only exist in the reinforced state
      armRegion.struts = [0.35, 1.15, 2.0, 2.8, -0.45, -1.2, -2.0, -2.75].map((th) => ({ th, u0: 0.02, u1: Lw - 0.04 }));
    }
    regions.push(armRegion);

    // ---- hand (palm): theta 0 = thumb edge, +90deg = back of the hand
    const hsz = P.handSize;
    const wrist = B['hand' + S].pos;
    const dArm = B['hand' + S].pos.clone().sub(B['forearm' + S].pos).normalize();
    const palm = new Loft({
      nodes: [wrist, wrist.clone().addScaledVector(dArm, 0.094 * hsz)], front: FRONT, side, scale: hsz,
      sections: [
        [-0.012 * hsz, 0.0180, 0.027, 0.026, 2.1, 0, 0],
        [0.012 * hsz, 0.0158, 0.030, 0.029, 2.1, 0.001, 0.001],
        [0.040 * hsz, 0.0145, 0.038, 0.035, 2.15, 0.002, 0.002],
        [0.070 * hsz, 0.0135, 0.042, 0.038, 2.15, 0.002, 0.001],
        [0.086 * hsz, 0.0125, 0.042, 0.036, 2.1, 0.001, 0.001],
        // the knuckle line is an arc that falls back toward the little finger, not a straight cut
        // and on the back of the hand it ends at the knuckles: what runs on past them is the web on the palm side
        [0.093 * hsz, 0.0110, 0.040, 0.029, 2.0, -0.001, 0.002],
        [0.099 * hsz, 0.0080, 0.034, 0.019, 1.95, -0.003, 0.004],
        [0.104 * hsz, 0.0046, 0.025, 0.010, 1.9, -0.005, 0.006],
        [0.107 * hsz, 0.0015, 0.013, 0.004, 1.9, -0.006, 0.007],
      ],
      bumps: [
        { u: 0.030 * hsz, th: -0.75, su: 0.026, sth: 0.55, amp: 0.0085 },  // thenar
        { u: 0.040 * hsz, th: -2.35, su: 0.028, sth: 0.50, amp: 0.0050 },  // hypothenar
        { u: 0.082 * hsz, th: -PI / 2, su: 0.010, sth: 0.9, amp: 0.0025 },  // pads under the knuckles
        // knuckles of index, middle, ring, little finger
        { u: 0.092 * hsz, th: 0.85, su: 0.008, sth: 0.20, amp: 0.0030 },
        { u: 0.095 * hsz, th: 1.35, su: 0.008, sth: 0.20, amp: 0.0032 },
        { u: 0.091 * hsz, th: 1.82, su: 0.008, sth: 0.20, amp: 0.0030 },
        { u: 0.082 * hsz, th: 2.32, su: 0.008, sth: 0.20, amp: 0.0026 },
        { u: 0.098 * hsz, th: PI, su: 0.014, sth: 0.55, amp: -0.0070 },   // little-finger corner falls back
        { u: 0.100 * hsz, th: 0, su: 0.012, sth: 0.50, amp: -0.0050 },    // index corner rounds
      ],
    });
    const handFlow = (u) => (0.26 + Lw + u) / FLOW;
    const handRegion = {
      name: 'palm' + S, id: s > 0 ? REGION.ARM_L : REGION.ARM_R, loft: palm, weights: () => [[idx('hand' + S), 1]],
      u0: 0.006, u1: 0.103 * hsz, shellU0: -0.012 * hsz, shellU1: 0.107 * hsz,
      segs: 28, shellDu: 0.006,
      spacing: () => 0.0048, tilt: () => 0, primaryEvery: 4,
      flow: handFlow,
      plate: (u, th) => smoothstep(0.004, 0.024, u) * 0.95
        * (1 - 0.70 * gauss((u - 0.098 * hsz) / 0.005) * smoothstep(0.2, 0.9, Math.sin(th)))       // between the knuckles stays open
        * (1 - 0.55 * gauss((u - 0.062 * hsz) / 0.022) * gauss((th + PI / 2) / 0.45)),            // hollow of the palm
      sections: [],
      // extensor tendons fanning over the back of the hand
      longs: [-0.62, -0.2, 0.2, 0.6].map((d) => ({ th: PI / 2 + d * 0.25, drift: d * 0.75, u0: 0.012, u1: 0.084 * hsz, bright: 0.8, width: 0.55 })),
    };
    if (s < 0) handRegion.alt = { scale: 1.16, stagger: () => 0.86 };
    regions.push(handRegion);

    // ---- fingers
    const fr = { thumb: 0.0105, index: 0.0092, middle: 0.0095, ring: 0.0088, pinky: 0.0078 };
    for (const name of FINGERS) {
      const b1 = B[name + '1' + S], b2 = B[name + '2' + S], b3 = B[name + '3' + S];
      const L1 = b1.len, L2 = b2.len, L3 = b3.len, Lt = L1 + L2 + L3, r = fr[name] * hsz;
      const thumb = name === 'thumb';
      const loft = new Loft({
        nodes: [b1.pos, b2.pos, b3.pos, b3.tip], front: FRONT, side,
        sections: thumb ? [
          // the first bone is the metacarpal: it lies inside the thenar mound and only frees itself at its end
          [-0.022, r * 1.45, r * 1.80, r * 1.45, 2.0, 0, 0],
          [0.0, r * 1.55, r * 1.85, r * 1.50, 2.0, 0, 0],
          [L1 * 0.45, r * 1.35, r * 1.45, r * 1.25, 2.0, 0, 0],
          [L1 * 0.85, r * 1.02, r * 1.06, r * 1.00, 2.1, 0, 0],
          [L1, r * 0.95, r * 0.98, r * 0.96, 2.2, 0, 0],
          [L1 + L2 * 0.5, r * 0.80, r * 0.85, r * 0.85, 2.2, 0, 0],
          [L1 + L2, r * 0.86, r * 0.88, r * 0.88, 2.2, 0, 0],
          [Lt - 0.006, r * 0.70, r * 0.78, r * 0.78, 2.2, 0, 0],
          [Lt, r * 0.18, r * 0.2, r * 0.2, 2.0, 0, 0],
        ] : [
          [-0.008, r * 0.80, r * 0.92, r * 0.92, 2.2, 0, 0],
          [0.0, r * 0.94, r, r, 2.2, 0, 0],
          [L1 * 0.5, r * 0.82, r * 0.88, r * 0.88, 2.2, 0, 0],
          [L1, r * 0.93, r * 0.96, r * 0.96, 2.2, 0, 0],
          [L1 + L2 * 0.5, r * 0.76, r * 0.82, r * 0.82, 2.2, 0, 0],
          [L1 + L2, r * 0.84, r * 0.87, r * 0.87, 2.2, 0, 0],
          [Lt - 0.006, r * 0.66, r * 0.74, r * 0.74, 2.2, 0, 0],
          [Lt, r * 0.18, r * 0.2, r * 0.2, 2.0, 0, 0],
        ],
      });
      const fRegion = {
        name: name + S, id: s > 0 ? REGION.ARM_L : REGION.ARM_R, loft,
        weights: chainWeights([[idx('hand' + S), 0, 0], [b1.index, 0.001, 0.006], [b2.index, L1, 0.006], [b3.index, L1 + L2, 0.005]]),
        u0: thumb ? -0.012 : 0.004, u1: Lt - 0.002, shellU0: thumb ? -0.022 : -0.008, shellU1: Lt,
        segs: 14, shellDu: 0.006,
        spacing: () => 0.0046, tilt: () => 0, primaryEvery: 3,
        flow: (u) => handFlow(0.09 + u),
        // phalanges closed, knuckles open and glowing
        plate: (u) => 0.95 * smoothstep(0.0, 0.007, u) * (1 - gauss((u - L1) / 0.0048)) * (1 - gauss((u - L1 - L2) / 0.0042)),
        sections: [], longs: [], isFinger: true,
      };
      if (s < 0) fRegion.alt = { scale: 1.22, stagger: () => 0.95 };
      regions.push(fRegion);
    }

    // ---- leg (theta: 0 front, +90deg lateral, 180deg back)
    const Lt = M.thighLen, Ls = M.shinLen, Ll = Lt + Ls;
    const legMuscles = [
      { u: 0.170, th: 0.12, su: 0.205, sth: 0.42, q: 3.0, amp: 0.0060 * k, taper: -0.20 },               // rectus femoris
      { u: 0.185, th: 1.10, su: 0.205, sth: 0.46, q: 3.0, amp: 0.0055 * k, taper: -0.12 },               // vastus lateralis
      { u: Lt - 0.098, th: -0.74, su: 0.064, sth: 0.44, q: 2.4, amp: 0.0085 * k },                       // vastus medialis (teardrop)
      { u: 0.165, th: -1.50, su: 0.115, sth: 0.42, q: 2.6, amp: 0.0030 * k, taper: -0.3 },               // adductors
      { u: 0.225, th: PI - 0.50, su: 0.150, sth: 0.42, q: 2.8, amp: 0.0050 * k },                        // biceps femoris
      { u: 0.215, th: PI + 0.48, su: 0.150, sth: 0.40, q: 2.8, amp: 0.0050 * k },                        // semitendinosus
      { u: -0.005, th: 1.50, su: 0.040, sth: 0.36, q: 2.4, amp: 0.0035 },                                // greater trochanter
      { u: 0.004, th: PI - 0.25, su: 0.072, sth: 0.86, q: 2.5, amp: 0.0080 * k, bw: 0.7 },               // gluteus maximus
      { u: Lt - 0.014, th: 0, su: 0.026, sth: 0.44, q: 2.3, amp: 0.0058, taper: -0.38 },                 // patella: broad above, narrowing to its apex
      { u: Lt + 0.034, th: 0, su: 0.030, sth: 0.17, q: 2.6, amp: 0.0016, plate: 0.86 },                  // patellar tendon, down to the tibia
      { u: Lt + 0.066, th: -0.05, su: 0.014, sth: 0.20, q: 2.2, amp: 0.0030, plate: 0.9 },               // tibial tuberosity
      { u: Lt + 0.215, th: -0.12, su: 0.160, sth: 0.20, q: 3.0, amp: 0.0020 },                           // tibia (shin blade)
      { u: Lt + 0.150, th: 0.70, su: 0.105, sth: 0.30, q: 2.8, amp: 0.0045 * k },                        // tibialis anterior
      { u: Lt + 0.118, th: PI + 0.52, su: 0.090, sth: 0.44, q: 2.6, amp: 0.0090 * k },                   // gastrocnemius, medial head
      { u: Lt + 0.106, th: PI - 0.52, su: 0.082, sth: 0.44, q: 2.6, amp: 0.0075 * k },                   // gastrocnemius, lateral head
      { u: Lt + 0.270, th: PI, su: 0.050, sth: 0.50, q: 2.4, amp: 0.0025, plate: 0.72 },                 // soleus
      { u: 0.215, th: 1.86, su: 0.185, sth: 0.27, q: 3.2, amp: 0.0012, plate: 0.92 },                   // iliotibial band
      { u: 0.215, th: -0.36, su: 0.215, sth: 0.15, q: 3.0, shear: -4.6, amp: 0.0018, plate: 0.92 },     // sartorius, crossing to the inner knee
      { u: 0.035, th: 0.98, su: 0.060, sth: 0.32, q: 2.6, amp: 0.0030, plate: 0.92 },                   // tensor fasciae latae
      { u: -0.004, th: -0.78, su: 0.058, sth: 0.44, q: 2.4, amp: 0.0015, plate: 0.92 },                // pectineus / adductor longus: closes the inner groin
      { u: -0.040, th: 0.55, su: 0.048, sth: 1.15, q: 2.4, plate: 0.92 },                                // top of the thigh under the hip: no hem where thigh meets pelvis
      { u: Lt + 0.205, th: -0.78, su: 0.165, sth: 0.30, q: 3.0, plate: 0.88 },                           // inner face of the tibia (bone under skin)
      { u: Lt + 0.150, th: 1.66, su: 0.125, sth: 0.27, q: 2.8, amp: 0.0020 * k, plate: 0.92 },          // fibularis
      { u: Ll - 0.002, th: PI / 2, su: 0.014, sth: 0.40, q: 2.2, amp: 0.0050 },                          // malleoli
      { u: Ll - 0.014, th: -PI / 2, su: 0.014, sth: 0.40, q: 2.2, amp: 0.0055 },
    ];
    const leg = new Loft({
      nodes: [B['thigh' + S].pos, B['shin' + S].pos, B['foot' + S].pos], front: FRONT, side,
      sections: [
        // u,          a,          bf,         bb,         n,   os,    of
        [-0.085,      0.030 * k,  0.040 * k,  0.046 * k,  2.0, -0.012, 0],
        [-0.040,      0.066 * k,  0.076 * k,  0.102 * k,  2.0, -0.004, 0],
        [0.020,       0.078 * k,  0.088 * k,  0.112 * k,  2.1, 0.000, 0],
        [0.075,       0.080 * k,  0.090 * k,  0.100 * k,  2.1, 0.001, 0],
        [0.120,       0.080 * k,  0.090 * k,  0.088 * k,  2.1, 0.001, 0],
        [Lt * 0.50,   0.074 * k,  0.086 * k,  0.079 * k,  2.1, 0.002, 0.004],
        [Lt * 0.78,   0.060 * k,  0.068 * k,  0.060 * k,  2.1, 0.001, 0.002],
        [Lt - 0.020,  0.0505,     0.056,      0.051,      2.2, 0, 0.002],
        [Lt + 0.040,  0.0465,     0.047,      0.052,      2.1, 0, 0],
        [Lt + Ls * 0.27, 0.054 * k, 0.045,    0.069 * k,  2.0, 0.002, 0],
        [Lt + Ls * 0.55, 0.042,   0.039,      0.050,      2.0, 0.001, 0],
        [Lt + Ls * 0.78, 0.031,   0.033,      0.037,      2.0, 0, 0],
        [Ll - 0.040,  0.0275,     0.031,      0.034,      2.0, 0, 0],
        [Ll,          0.0285,     0.033,      0.035,      2.0, 0, 0],
        [Ll + 0.060,  0.024,      0.028,      0.030,      2.0, 0, 0],
      ],
      bumps: bumpsOf(legMuscles),
    });
    regions.push({
      name: 'leg' + S, id: s > 0 ? REGION.LEG_L : REGION.LEG_R, loft: leg,
      weights: chainWeights([[idx('pelvis'), 0, 0], [idx('thigh' + S), 0.02, 0.055], [idx('shin' + S), Lt, 0.048], [idx('foot' + S), Ll, 0.028]]),
      u0: -0.062, u1: Ll + 0.012, shellU0: -0.085, shellU1: Ll + 0.055,
      segs: 56, shellDu: 0.009,
      spacing: (u) => 0.0076 - 0.0024 * gauss((u - Lt) / 0.05) - 0.0024 * smoothstep(Ll - 0.09, Ll, u),
      tilt: (u, th) => (-0.062 * Math.sin(th) * (0.55 + 0.45 * Math.cos(th)) + 0.034 * Math.max(Math.cos(th), 0)) * smoothstep(0.34, 0.0, u)   // inguinal line in front, gluteal fold behind
        + 0.012 * Math.cos(th) * gauss((u - Lt) / 0.06)
        - 0.026 * Math.sin(th + 0.5) * gauss((u - Lt * 0.55) / 0.13)                         // quadriceps sweep down toward the inner knee
        + 0.022 * Math.sin(th - 0.4) * gauss((u - Lt - Ls * 0.32) / 0.10),                   // calf: medial head sits lower
      primaryEvery: 5,
      flow: (u) => (heartY - M.hipY + u) / FLOW,
      // the ankle is bone and tendon under the skin: closed, so the foot does not read as a separate boot
      plate: ((f) => (u, th) => Math.max(f(u, th), 0.47 * smoothstep(Ll - 0.17, Ll - 0.03, u)))(plateField(legMuscles)),
      outline: [0.5],
      sections: [Lt + 0.004, Ll - 0.012, 0.045],
      longs: [
        { th: PI / 2 + 0.55, u0: 0.10, u1: Lt - 0.05, bright: 0.6, width: 0.7 },         // iliotibial band
        { th: PI, u0: Lt + 0.18, u1: Ll - 0.005, bright: 0.8, width: 0.8 },              // achilles tendon
        { th: PI, u0: 0.10, u1: Lt - 0.03, bright: 0.5, width: 0.6 },                    // hamstring groove
      ],
    });

    // ---- foot (theta: 0 top, +90deg lateral, 180deg sole)
    const ank = B['foot' + S].pos, toe = B['toe' + S].pos;
    const fdir = V(toe.x - ank.x, 0, toe.z - ank.z).normalize();
    const lat = V(fdir.z, 0, -fdir.x).multiplyScalar(s);          // outward
    const heel = V(ank.x, 0, ank.z).addScaledVector(fdir, -0.064);
    const tip = heel.clone().addScaledVector(fdir, 0.262);
    const foot = new Loft({
      nodes: [heel, tip], front: UP, side,
      sections: [
        // u,     a,     top,   bottom, n,   os,     of (centre height)
        [0.000, 0.008, 0.010, 0.010, 2.0, 0, 0.030],
        [0.012, 0.023, 0.034, 0.025, 2.2, 0, 0.027],
        [0.038, 0.029, 0.060, 0.027, 2.2, 0, 0.028],
        [0.066, 0.031, 0.070, 0.027, 2.1, 0, 0.028],
        [0.100, 0.031, 0.052, 0.024, 2.2, -0.001, 0.027],
        [0.140, 0.036, 0.034, 0.019, 2.3, -0.001, 0.023],
        [0.172, 0.042, 0.024, 0.017, 2.5, 0.000, 0.019],
        [0.190, 0.042, 0.018, 0.015, 2.6, 0.000, 0.016],
        [0.201, 0.037, 0.012, 0.011, 2.5, 0.000, 0.013],
        [0.207, 0.020, 0.005, 0.005, 2.2, 0, 0.011],
      ],
      bumps: [
        { u: 0.118, th: -1.25, su: 0.045, sth: 0.5, amp: -0.006 },      // medial arch
        { u: 0.176, th: -1.20, su: 0.020, sth: 0.5, amp: 0.004 },       // ball of the foot
        { u: 0.105, th: 0, su: 0.05, sth: 0.35, amp: 0.003 },           // instep ridge
      ],
    });
    const footW = chainWeights([[idx('foot' + S), 0, 0], [idx('toe' + S), 0.180, 0.02]]);
    const footFlow = (u) => (heartY - M.hipY + Ll + u) / FLOW;
    regions.push({
      name: 'foot' + S, id: s > 0 ? REGION.LEG_L : REGION.LEG_R, loft: foot, weights: footW,
      u0: 0.008, u1: 0.200, shellU0: 0, shellU1: 0.207,
      segs: 32, shellDu: 0.007,
      spacing: () => 0.0058, tilt: (u, th) => 0.010 * Math.cos(th) * smoothstep(0.03, 0.10, u), primaryEvery: 4,
      flow: footFlow,
      // closed all round, like the ankle above it; the hollow of the arch and the toe roots open a little
      plate: (u, th) => 0.95 * (1 - 0.3 * smoothstep(0.182, 0.200, u))
        * (1 - 0.40 * gauss((u - 0.118) / 0.032) * gauss(angleDiff(th, -1.25) / 0.55)),
      sections: [],
      longs: [-0.75, -0.3, 0.12, 0.5].map((th) => ({ th: th * 0.5, drift: th * 0.55, u0: 0.085, u1: 0.190, bright: 0.75, width: 0.55 })),  // extensor tendons
    });

    // ---- toes
    const toeSpec = [
      // across (+ lateral), along, length, radius
      [-0.0265, 0.1880, 0.060, 0.0130],
      [-0.0068, 0.1920, 0.052, 0.0094],
      [0.0080, 0.1880, 0.046, 0.0088],
      [0.0212, 0.1860, 0.040, 0.0084],
      [0.0330, 0.1800, 0.035, 0.0080],
    ];
    toeSpec.forEach(([across, along, len, r], ti) => {
      const base = heel.clone().addScaledVector(fdir, along).addScaledVector(lat, across);
      const d = fdir.clone().addScaledVector(lat, across * 1.6).normalize();
      const end = base.clone().addScaledVector(d, len);
      const loft = new Loft({
        nodes: [base, end], front: UP, side,
        sections: [
          [-0.012, r * 0.80, r * 0.85, r * 0.80, 2.2, 0, r * 1.25],
          [0.0, r * 0.96, r * 1.0, r * 0.92, 2.2, 0, r * 1.12],
          [len * 0.45, r * 0.84, r * 0.82, r * 0.80, 2.2, 0, r * 0.92],
          [len * 0.80, r * 0.96, r * 0.86, r * 0.84, 2.3, 0, r * 0.88],
          [len - 0.0065, r * 0.84, r * 0.74, r * 0.72, 2.2, 0, r * 0.85],
          [len - 0.0035, r * 0.66, r * 0.58, r * 0.56, 2.1, 0, r * 0.83],
          [len - 0.0012, r * 0.38, r * 0.34, r * 0.32, 2.0, 0, r * 0.81],
          [len, r * 0.06, r * 0.06, r * 0.06, 2.0, 0, r * 0.8],
        ],
      });
      regions.push({
        name: 'toe' + ti + S, id: s > 0 ? REGION.LEG_L : REGION.LEG_R, loft,
        weights: () => [[idx('toe' + S), 1]],
        u0: 0.003, u1: len - 0.0009, shellU0: -0.012, shellU1: len,
        segs: 14, shellDu: 0.006,
        spacing: () => 0.0046, tilt: () => 0, primaryEvery: 3,
        flow: (u) => footFlow(0.2 + u),
        plate: (u) => 0.95 * smoothstep(0.002, 0.009, u) * (1 - 0.9 * gauss((u - len * 0.45) / 0.004)),
        sections: [], longs: [], isFinger: true,
      });
    });
  }

  return { regions, heartY, heart: V(0, heartY, 0.02), FLOW, yBottom, landmarks: { yWaist, yChest, yHip, yShoulder, chinY, Hh } };
}

function angleFromBack(th) {
  let d = (th - Math.PI) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
