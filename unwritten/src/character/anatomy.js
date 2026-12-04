// Anatomical definitions for Contour Anatomy.
//
// Each region pairs a guide surface (Loft) with how it should be drawn:
// contour spacing and tilt, which contours are primary, where luminous
// cross-sections sit, how opaque the translucent shell is, and how the region is
// weighted to the skeleton. All numbers are metres on a ~1.78 m figure.

import * as THREE from 'three';
import { Loft, chainWeights } from './guideSurface.js';
import { FINGERS } from './skeletonDef.js';
import { smoothstep, gauss, clamp01 } from '../core/math.js';

export const REGION = { TORSO: 0, HEAD: 1, ARM_L: 2, ARM_R: 3, LEG_L: 4, LEG_R: 5 };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FRONT = V(0, 0, 1), UP = V(0, 1, 0);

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
  const yChest = M.chestY + 0.01, yArmpit = M.shoulderY - 0.055, yShoulder = M.shoulderY + 0.005;
  const hw = P.hipWidth, sw = 0.55 + 0.45 * P.shoulderWidth;
  const torso = new Loft({
    nodes: [V(0, yBottom, 0), B.pelvis.pos, B.spine1.pos, B.spine2.pos, B.chest.pos, B.neck.pos, B.head.pos, V(0, M.headY + 0.07, 0)],
    front: FRONT, side: 1,
    sections: [
      // u,                  a,            bf,          bb,          n,   os, of
      [uy(yCrotch - 0.035),  0.030,        0.040 * k,   0.050 * k,   2.0, 0, 0],
      [uy(yCrotch),          0.105 * hw,   0.082 * k,   0.092 * k,   2.2, 0, 0],
      [uy(yHip - 0.03),      0.168 * hw,   0.098 * k,   0.108 * k,   2.3, 0, -0.004],
      [uy(yHip + 0.02),      0.172 * hw,   0.100 * k,   0.108 * k,   2.4, 0, -0.004],
      [uy(M.pelvisY + 0.035), 0.157 * hw,  0.094 * k,   0.098 * k,   2.4, 0, 0],
      [uy(yWaist),           0.131 * k,    0.086 * k,   0.084 * k,   2.3, 0, 0.004],
      [uy(yRib),             0.146 * k,    0.100 * k,   0.092 * k,   2.5, 0, 0.004],
      [uy(yChest),           0.166 * sw * k, 0.116 * k, 0.100 * k,   2.6, 0, 0.006],
      [uy(yArmpit),          0.176 * sw * k, 0.110 * k, 0.100 * k,   2.6, 0, 0.002],
      [uy(yShoulder - 0.012), 0.170 * sw,  0.090 * k,   0.092 * k,   2.9, 0, -0.004],
      [uy(yShoulder + 0.020), 0.118 * sw,  0.070 * k,   0.078 * k,   2.4, 0, -0.008],
      [uy(M.neckY),          0.070,        0.060,       0.066,       2.1, 0, -0.008],
      [uy(M.neckY + 0.03),   0.055 * k,    0.055,       0.058,       2.0, 0, -0.006],
      [uy(M.headY),          0.051 * k,    0.055,       0.056,       2.0, 0, 0],
      [uy(M.headY + 0.06),   0.048,        0.050,       0.050,       2.0, 0, 0],
    ],
    bumps: [
      { u: uy(yChest + 0.025), th: 0.46, su: 0.05, sth: 0.36, amp: 0.008 * k, sym: true },       // pectorals
      { u: uy(yChest), th: 0, su: 0.09, sth: 0.10, amp: -0.004 },                                // sternum
      { u: uy(yWaist + 0.03), th: 0, su: 0.10, sth: 0.08, amp: -0.003 },                         // linea alba
      { u: uy(yRib), th: Math.PI, su: 0.22, sth: 0.13, amp: -0.007 },                            // spine furrow
      { u: uy(yChest + 0.04), th: Math.PI - 0.6, su: 0.06, sth: 0.30, amp: 0.006 * k, sym: true }, // scapulae
      { u: uy(yHip - 0.02), th: Math.PI - 0.5, su: 0.06, sth: 0.40, amp: 0.012 * k, sym: true },   // glutes
      { u: uy(yRib + 0.05), th: 1.45, su: 0.08, sth: 0.35, amp: 0.004 * k, sym: true },          // lats
      { u: uy(M.neckY + 0.04), th: 0.55, su: 0.05, sth: 0.22, amp: 0.003, sym: true },           // sternomastoid
    ],
  });
  const torsoW = chainWeights([
    [idx('pelvis'), 0, 0], [idx('spine1'), uy(M.spine1Y), 0.05], [idx('spine2'), uy(M.spine2Y), 0.05],
    [idx('chest'), uy(M.chestY), 0.05], [idx('neck'), uy(M.neckY + 0.01), 0.03], [idx('head'), uy(M.headY), 0.022],
  ]);
  const ribU = uy((yRib + yArmpit) / 2), ribS = (yArmpit - yRib) * 0.62;
  regions.push({
    name: 'torso', id: REGION.TORSO, loft: torso, weights: torsoW,
    u0: uy(yCrotch + 0.012), u1: uy(M.headY - 0.045), shellU0: uy(yCrotch - 0.035), shellU1: uy(M.headY + 0.02),
    segs: 72, shellDu: 0.01,
    spacing: (u) => {
      const y = u + yBottom;
      const neck = smoothstep(M.neckY - 0.03, M.neckY + 0.02, y);
      return 0.0135 - 0.005 * neck - 0.003 * gauss((y - yWaist) / 0.05);
    },
    tilt: (u, th) => {
      const y = u + yBottom;
      const rib = gauss((u - ribU) / ribS);                                   // ribs slope down toward the sternum
      const pel = smoothstep(yHip + 0.07, yHip - 0.02, y);                    // inguinal V
      const sh = smoothstep(yArmpit, yShoulder, y) * (1 - smoothstep(M.neckY - 0.01, M.neckY + 0.02, y));
      return -0.034 * Math.cos(th) * rib
        - 0.044 * gauss(th / 0.85) * pel + 0.014 * pel * Math.abs(Math.sin(th))
        - 0.026 * pel * gauss(angleFromBack(th) / 0.9)
        - 0.020 * Math.abs(Math.sin(th)) * sh;
    },
    primaryEvery: 4, width: 1,
    flow: (u) => Math.abs(u + yBottom - heartY) / FLOW,
    opacity: (u, th) => {
      const y = u + yBottom;
      const heartWindow = gauss((y - heartY) / 0.07) * gauss(th / 0.7);
      const belly = gauss((y - yWaist) / 0.09);
      return 0.80 - 0.34 * heartWindow - 0.16 * belly;
    },
    ivory: (u, th) => {
      const y = u + yBottom;
      const spine = gauss(angleFromBack(th) / 0.10) * smoothstep(yHip, yWaist, y) * smoothstep(M.neckY, yShoulder, y) * 0.30;
      return spine;
    },
    sections: [uy(yWaist), uy(M.neckY + 0.005)],
    longs: [
      { th: 0, u0: uy(yWaist - 0.05), u1: uy(yShoulder - 0.02), bright: 0.8, width: 0.9 },        // sternum / linea alba
      { th: Math.PI, u0: uy(yHip - 0.01), u1: uy(M.neckY + 0.05), bright: 1.0, width: 1.0 },      // spine
      { th: 1.25, u0: uy(yWaist - 0.03), u1: uy(yArmpit - 0.02), bright: 0.45, width: 0.7, drift: 0.25 }, // serratus line
      { th: -1.25, u0: uy(yWaist - 0.03), u1: uy(yArmpit - 0.02), bright: 0.45, width: 0.7, drift: -0.25 },
    ],
    relief: [
      { u: uy(yChest + 0.020), th: 0.52, su: 0.050, sth: 0.42, levels: [1.15], sym: true, bright: 0.8, sq: 3.2 },  // pectorals
      { u: uy(yChest + 0.020), th: 0.52, su: 0.050, sth: 0.42, levels: [0.6], sym: true, bright: 0.4, sq: 3.2 },
      { u: uy(yWaist + 0.088), th: 0.165, su: 0.021, sth: 0.125, levels: [1.0], sym: true, bright: 0.5, sq: 4 },    // rectus segments
      { u: uy(yWaist + 0.040), th: 0.165, su: 0.021, sth: 0.130, levels: [1.0], sym: true, bright: 0.5, sq: 4 },
      { u: uy(yWaist - 0.010), th: 0.165, su: 0.022, sth: 0.135, levels: [1.0], sym: true, bright: 0.5, sq: 4 },
      { u: uy(yChest + 0.040), th: Math.PI - 0.58, su: 0.060, sth: 0.29, levels: [1.0], sym: true, bright: 0.75, sq: 2.6 },   // scapulae
      { u: uy(yChest + 0.040), th: Math.PI - 0.58, su: 0.060, sth: 0.29, levels: [0.5], sym: true, bright: 0.4, sq: 2.6 },
      { u: uy(yHip - 0.028), th: Math.PI - 0.50, su: 0.058, sth: 0.40, levels: [1.0], sym: true, bright: 0.6, sq: 2.4 }, // glutes
      { u: uy(yRib + 0.03), th: Math.PI - 0.42, su: 0.085, sth: 0.20, levels: [1.0], sym: true, bright: 0.55 },   // erectors / lats
    ],
    features: [
      { pts: [[0.10, uy(M.neckY - 0.046)], [0.45, uy(M.neckY - 0.040)], [0.95, uy(M.neckY - 0.044)], [1.35, uy(yShoulder - 0.008)]], sym: true, bright: 1, width: 1.1 }, // clavicle
      { pts: [[0.05, uy(M.neckY - 0.044)], [0.30, uy(M.neckY + 0.02)], [0.75, uy(M.neckY + 0.075)]], sym: true, bright: 0.6, width: 0.7 },                              // sternomastoid
      { pts: [[Math.PI - 0.12, uy(M.neckY + 0.06)], [Math.PI - 0.55, uy(M.neckY + 0.012)], [Math.PI - 1.15, uy(yShoulder + 0.004)]], sym: true, bright: 0.7, width: 0.8 }, // trapezius edge
      { pts: [[0.42, uy(yRib + 0.035)], [0.75, uy(yRib - 0.005)], [1.15, uy(yRib - 0.03)]], sym: true, bright: 0.6, width: 0.7 },                                        // costal arch
      { pts: [[1.20, uy(yHip + 0.07)], [0.75, uy(yHip + 0.045)], [0.30, uy(yHip - 0.035)], [0.08, uy(yHip - 0.075)]], sym: true, bright: 0.8, width: 0.9 },              // iliac crest -> inguinal line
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
      [hv(0.000), 0.010, 0.016, 0.010, 2.0, 0, 0.052],
      [hv(0.035), 0.022, 0.030, 0.026, 2.0, 0, 0.046],
      [hv(0.090), 0.034, 0.046, 0.040, 1.9, 0, 0.036],
      [hv(0.160), 0.045, 0.062, 0.054, 1.9, 0, 0.022],
      [hv(0.220), 0.0525, 0.072, 0.064, 2.0, 0, 0.015],
      [hv(0.300), 0.0600, 0.078, 0.076, 2.1, 0, 0.008],
      [hv(0.400), 0.0665, 0.081, 0.088, 2.15, 0, 0.004],
      [hv(0.500), 0.0705, 0.082, 0.096, 2.2, 0, 0.003],
      [hv(0.600), 0.0722, 0.086, 0.100, 2.1, 0, 0.003],
      [hv(0.720), 0.0722, 0.084, 0.101, 2.0, 0, 0.002],
      [hv(0.840), 0.0612, 0.069, 0.090, 2.0, 0, 0.0],
      [hv(0.930), 0.0435, 0.048, 0.065, 2.0, 0, -0.002],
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
      { u: hv(0.585), th: 0.38, su: hv(0.028), sth: 0.30, amp: 0.005, sym: true },    // brow ridge
      { u: hv(0.410), th: 0.80, su: hv(0.060), sth: 0.30, amp: 0.006, sym: true },    // cheekbones
      { u: hv(0.246), th: 0, su: hv(0.016), sth: 0.22, amp: 0.0045 },                 // upper lip
      { u: hv(0.222), th: 0, su: hv(0.008), sth: 0.25, amp: -0.003 },                 // mouth line
      { u: hv(0.198), th: 0, su: hv(0.016), sth: 0.18, amp: 0.0045 },                 // lower lip
      { u: hv(0.150), th: 0, su: hv(0.020), sth: 0.25, amp: -0.003 },                 // below lip
      { u: hv(0.070), th: 0, su: hv(0.040), sth: 0.28, amp: 0.006 },                  // chin
      { u: hv(0.470), th: 1.62, su: hv(0.075), sth: 0.09, amp: 0.011, sym: true },    // ears
      { u: hv(0.620), th: 1.05, su: hv(0.060), sth: 0.25, amp: -0.003, sym: true },   // temples
    ],
  });
  const headW = () => [[idx('head'), 1]];
  const faceMask = (u, th) => {
    const v = u / Hh;
    const edge = 0.74 + 0.46 * smoothstep(0.08, 0.42, v) - 0.26 * smoothstep(0.55, 0.80, v);   // narrow chin, wide cheekbones, tapering brow
    const top = 0.80 - 0.11 * (th / 1.0) * (th / 1.0);                                          // rounded upper edge
    return smoothstep(edge + 0.13, edge - 0.09, Math.abs(th)) * smoothstep(0.0, 0.04, v) * smoothstep(top + 0.03, top - 0.05, v);
  };
  regions.push({
    name: 'head', id: REGION.HEAD, loft: head, weights: headW,
    u0: hv(0.012), u1: hv(0.992), shellU0: hv(0.0), shellU1: hv(1.0),
    segs: 92, thetaWarp: 0.6, shellDu: 0.0042 * hs,
    spacing: (u) => { const v = u / Hh; return (0.0042 + 0.0022 * smoothstep(0.66, 0.95, v)) * hs; },
    tilt: (u, th) => { const v = u / Hh; return -0.010 * hs * (1 - Math.cos(th)) * 0.5 * smoothstep(0.75, 0.35, v); }, // rings dip toward the nape
    primaryEvery: 5, width: 0.62,
    flow: (u) => (0.36 + 0.4 * u) / FLOW,
    opacity: (u, th) => 0.74 + 0.22 * faceMask(u, th),
    ivory: (u, th) => 0.9 * faceMask(u, th),
    sections: [],
    longs: [
      { th: 0, u0: hv(0.60), u1: hv(0.985), bright: 0.5, width: 0.6 },                   // sagittal line over the crown
      { th: Math.PI, u0: hv(0.30), u1: hv(0.985), bright: 0.8, width: 0.7 },
    ],
    features: [
      // facial contours: [th, v] polylines on the surface (mirrored when sym)
      { pts: [[0.13, 0.575], [0.26, 0.598], [0.44, 0.603], [0.62, 0.588], [0.76, 0.562]], sym: true, bright: 1, width: 1.1 }, // brow
      { pts: [[0.0, 0.55], [0.0, 0.48], [0.0, 0.41], [0.0, 0.355]], bright: 0.9, width: 0.8 },                                // nose bridge
      { pts: [[0.10, 0.335], [0.17, 0.322], [0.20, 0.345], [0.17, 0.372]], sym: true, bright: 0.8, width: 0.7 },              // nostril wing
      { pts: [[-0.27, 0.228], [-0.14, 0.221], [0, 0.224], [0.14, 0.221], [0.27, 0.228]], bright: 1, width: 0.9 },             // mouth
      { pts: [[-0.22, 0.238], [-0.09, 0.262], [0, 0.254], [0.09, 0.262], [0.22, 0.238]], bright: 0.6, width: 0.6 },           // upper lip
      { pts: [[-0.19, 0.212], [-0.08, 0.182], [0.08, 0.182], [0.19, 0.212]], bright: 0.6, width: 0.6 },                       // lower lip
      { pts: [[1.50, 0.36], [1.32, 0.22], [1.02, 0.12], [0.62, 0.055], [0.22, 0.03], [0, 0.026]], sym: true, bright: 0.9, width: 1.0 }, // jaw line
      { pts: [[1.02, 0.44], [0.86, 0.36], [0.62, 0.27], [0.46, 0.19]], sym: true, bright: 0.45, width: 0.6 },                 // cheek hollow
    ],
    crest: { rows: [[0.62, 9, 1.2, 0.22], [0.73, 9, 1.08, 0.29], [0.84, 8, 0.85, 0.34], [0.93, 6, 0.55, 0.32]] },   // [v, count, half-spread (rad from the back), length]
    relief: [
      { u: hv(0.470), th: 1.62, su: hv(0.070), sth: 0.085, levels: [0.6, 1.15], sym: true, bright: 0.8 },   // ears
    ],
    eye: { th: 0.40, v: 0.505 },
    headDims: { chinY, Hh },
  });

  // ------------------------------------------------------------------ LIMBS (mirrored)
  for (const s of [1, -1]) {
    const S = s > 0 ? 'L' : 'R';
    const side = -s;

    // ---- arm
    const La = M.upperLen, Lf = M.foreLen, Lw = La + Lf;
    const armSections = (r) => [
      // u,          a (lateral),  bf,          bb,          n,   os,     of
      [-0.058,      0.010,        0.018,       0.018,       2.0, -0.020, 0],
      [-0.035,      0.030 * r,    0.042 * r,   0.042 * r,   2.0, -0.015, 0],
      [0.0,         0.053 * r,    0.056 * r,   0.054 * r,   2.1, -0.005, 0],
      [0.05,        0.056 * r,    0.057 * r,   0.054 * r,   2.1, 0.003, 0],
      [0.12,        0.045 * r,    0.050 * r,   0.048 * r,   2.1, 0.001, 0.002],
      [La * 0.70,   0.041 * r,    0.046 * r,   0.046 * r,   2.1, 0, 0.002],
      [La - 0.02,   0.036 * r,    0.038 * r,   0.038 * r,   2.1, 0, 0],
      [La + 0.01,   0.036 * r,    0.037 * r,   0.039 * r,   2.1, 0, 0],
      [La + 0.07,   0.040 * r,    0.040 * r,   0.038 * r,   2.1, 0.002, 0],
      [La + Lf * 0.63, 0.033 * r, 0.034 * r,   0.032 * r,   2.2, 0, 0],
      [Lw - 0.03,   0.022 * r,    0.029 * r,   0.028 * r,   2.4, 0, 0],
      [Lw,          0.019,        0.028,       0.027,       2.5, 0, 0],
      [Lw + 0.03,   0.016,        0.030,       0.030,       2.6, 0, 0],
    ];
    const armNodes = [B['upperArm' + S].pos, B['forearm' + S].pos, B['hand' + S].pos];
    const armBumps = [
      { u: 0.04, th: Math.PI / 2, su: 0.05, sth: 0.7, amp: 0.006 * k },      // deltoid
      { u: La * 0.6, th: 0, su: 0.05, sth: 0.5, amp: 0.006 * k },            // biceps
      { u: La * 0.52, th: Math.PI, su: 0.06, sth: 0.5, amp: 0.005 * k },     // triceps
      { u: La + 0.005, th: Math.PI, su: 0.02, sth: 0.3, amp: 0.005 },        // olecranon
      { u: La + 0.06, th: 0.5, su: 0.05, sth: 0.5, amp: 0.004 * k },         // brachioradialis
      { u: Lw - 0.012, th: Math.PI - 0.5, su: 0.012, sth: 0.35, amp: 0.003 },// ulna head
    ];
    const arm = new Loft({ nodes: armNodes, front: FRONT, side, sections: armSections(k), bumps: armBumps });
    const armW = chainWeights([
      [idx('clav' + S), 0, 0], [idx('upperArm' + S), -0.012, 0.045], [idx('forearm' + S), La, 0.042], [idx('hand' + S), Lw, 0.024],
    ]);
    const armRegion = {
      name: 'arm' + S, id: s > 0 ? REGION.ARM_L : REGION.ARM_R, loft: arm, weights: armW,
      u0: -0.03, u1: Lw + 0.004, shellU0: -0.058, shellU1: Lw + 0.02,
      segs: 30, shellDu: 0.009,
      spacing: (u) => 0.0118 - 0.0045 * gauss((u - La) / 0.045) - 0.004 * smoothstep(Lw - 0.08, Lw, u),
      tilt: (u, th) => -0.046 * Math.sin(th) * smoothstep(0.14, -0.02, u)                  // deltoid cap
        + 0.010 * Math.cos(th) * gauss((u - La) / 0.05),                                     // elbow chevron
      primaryEvery: 4, width: 0.9,
      flow: (u) => (0.26 + Math.max(u, 0)) / FLOW,
      opacity: (u) => 0.70 + 0.2 * gauss((u - La) / 0.05) + 0.2 * smoothstep(Lw - 0.08, Lw, u), ivory: () => 0,
      relief: [
        { u: 0.045, th: Math.PI / 2, su: 0.058, sth: 0.62, levels: [0.55, 1.0], bright: 0.9 },        // deltoid
        { u: La * 0.60, th: 0.0, su: 0.055, sth: 0.42, levels: [0.7, 1.15], bright: 0.75 },          // biceps
        { u: La * 0.52, th: Math.PI, su: 0.06, sth: 0.45, levels: [1.0], bright: 0.6 },              // triceps
        { u: La + 0.005, th: Math.PI, su: 0.017, sth: 0.30, levels: [0.9], bright: 0.9 },            // elbow
        { u: La + 0.075, th: 0.75, su: 0.055, sth: 0.50, levels: [0.7, 1.15], bright: 0.7 },         // forearm extensors
      ],
      sections: [La, Lw - 0.012],
      longs: [
        { th: Math.PI / 2, u0: 0.06, u1: Lw - 0.01, bright: 0.7, width: 0.8 },
        { th: -Math.PI / 2, u0: 0.10, u1: Lw - 0.01, bright: 0.45, width: 0.7 },
      ],
    };
    if (s < 0) {
      // Reinforced configuration (memory transformation): same contours, reorganised.
      const r = 1.0;
      const alt = new Loft({
        nodes: armNodes, front: FRONT, side,
        sections: [
          [-0.058,      0.014,   0.022,   0.022,   2.0, -0.012, 0],
          [-0.035,      0.050,   0.056,   0.056,   2.6, -0.004, 0],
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
        ].map((row) => row.map((v, i) => (i >= 1 && i <= 3 ? v * r : v))),
        bumps: [
          { u: 0.03, th: Math.PI / 2, su: 0.05, sth: 0.6, amp: 0.012 },
          { u: La + 0.01, th: Math.PI, su: 0.03, sth: 0.4, amp: 0.012 },
          { u: La + 0.10, th: Math.PI / 2, su: 0.07, sth: 0.5, amp: 0.008 },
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

    // ---- hand (palm)
    const hsz = P.handSize;
    const wrist = B['hand' + S].pos;
    const dArm = B['hand' + S].pos.clone().sub(B['forearm' + S].pos).normalize();
    const palm = new Loft({
      nodes: [wrist, wrist.clone().addScaledVector(dArm, 0.094 * hsz)], front: FRONT, side, scale: hsz,
      sections: [
        [-0.012 * hsz, 0.018, 0.027, 0.026, 2.5, 0, 0],
        [0.020 * hsz, 0.017, 0.032, 0.030, 2.6, 0, 0.001],
        [0.050 * hsz, 0.016, 0.040, 0.036, 2.8, 0, 0.002],
        [0.085 * hsz, 0.013, 0.042, 0.037, 3.0, 0, 0.001],
        [0.099 * hsz, 0.008, 0.037, 0.032, 3.0, 0, 0],
      ],
      bumps: [
        { u: 0.03 * hsz, th: -0.9, su: 0.022, sth: 0.5, amp: 0.006 },    // thenar
        { u: 0.035 * hsz, th: -2.3, su: 0.025, sth: 0.5, amp: 0.004 },   // hypothenar
        { u: 0.088 * hsz, th: Math.PI / 2, su: 0.008, sth: 1.2, amp: 0.003 }, // knuckle ridge
      ],
    });
    const handFlow = (u) => (0.26 + Lw + u) / FLOW;
    const handRegion = {
      name: 'palm' + S, id: s > 0 ? REGION.ARM_L : REGION.ARM_R, loft: palm, weights: () => [[idx('hand' + S), 1]],
      u0: 0.006, u1: 0.096 * hsz, shellU0: -0.012 * hsz, shellU1: 0.099 * hsz,
      segs: 24, shellDu: 0.006,
      spacing: () => 0.0056, tilt: () => 0, primaryEvery: 4, width: 0.62,
      flow: handFlow, opacity: () => 0.9,
      ivory: () => 0,
      sections: [], longs: [],
    };
    if (s < 0) handRegion.alt = { scale: 1.16, stagger: () => 0.86 };
    regions.push(handRegion);

    // ---- fingers
    const fr = { thumb: 0.0105, index: 0.0092, middle: 0.0095, ring: 0.0088, pinky: 0.0078 };
    for (const name of FINGERS) {
      const b1 = B[name + '1' + S], b2 = B[name + '2' + S], b3 = B[name + '3' + S];
      const L1 = b1.len, L2 = b2.len, L3 = b3.len, Lt = L1 + L2 + L3, r = fr[name] * hsz;
      const loft = new Loft({
        nodes: [b1.pos, b2.pos, b3.pos, b3.tip], front: FRONT, side,
        sections: [
          [-0.008, r * 0.80, r * 0.92, r * 0.92, 2.2, 0, 0],
          [0.0, r * 0.92, r, r, 2.2, 0, 0],
          [L1 * 0.5, r * 0.84, r * 0.90, r * 0.90, 2.2, 0, 0],
          [L1, r * 0.90, r * 0.94, r * 0.94, 2.2, 0, 0],
          [L1 + L2 * 0.5, r * 0.78, r * 0.84, r * 0.84, 2.2, 0, 0],
          [L1 + L2, r * 0.82, r * 0.86, r * 0.86, 2.2, 0, 0],
          [Lt - 0.006, r * 0.66, r * 0.74, r * 0.74, 2.2, 0, 0],
          [Lt, r * 0.18, r * 0.2, r * 0.2, 2.0, 0, 0],
        ],
      });
      const fRegion = {
        name: name + S, id: s > 0 ? REGION.ARM_L : REGION.ARM_R, loft,
        weights: chainWeights([[idx('hand' + S), 0, 0], [b1.index, 0.001, 0.006], [b2.index, L1, 0.006], [b3.index, L1 + L2, 0.005]]),
        u0: 0.004, u1: Lt - 0.002, shellU0: -0.008, shellU1: Lt,
        segs: 9, shellDu: 0.006,
        spacing: () => 0.0062, tilt: () => 0, primaryEvery: 3, width: 0.5,
        flow: (u) => handFlow(0.09 + u), opacity: () => 0.9, ivory: () => 0.0,
        sections: [], longs: [], isFinger: true,
      };
      if (s < 0) fRegion.alt = { scale: 1.22, stagger: () => 0.95 };
      regions.push(fRegion);
    }

    // ---- leg
    const Lt = M.thighLen, Ls = M.shinLen, Ll = Lt + Ls;
    const leg = new Loft({
      nodes: [B['thigh' + S].pos, B['shin' + S].pos, B['foot' + S].pos], front: FRONT, side,
      sections: [
        // u,          a,          bf,         bb,         n,   os,    of
        [-0.045,      0.058 * k,  0.060 * k,  0.064 * k,  2.0, 0, 0],
        [0.03,        0.082 * k,  0.085 * k,  0.090 * k,  2.1, 0.004, 0],
        [0.10,        0.081 * k,  0.087 * k,  0.088 * k,  2.1, 0.005, 0],
        [Lt * 0.50,   0.068 * k,  0.078 * k,  0.074 * k,  2.1, 0.003, 0.003],
        [Lt * 0.80,   0.051 * k,  0.059 * k,  0.055 * k,  2.1, 0, 0],
        [Lt - 0.02,   0.0455,     0.052,      0.048,      2.2, 0, 0.002],
        [Lt + 0.04,   0.042,      0.045,      0.049,      2.1, 0, 0],
        [Lt + Ls * 0.30, 0.047 * k, 0.043,    0.062 * k,  2.0, 0.002, 0],
        [Lt + Ls * 0.60, 0.034,   0.036,      0.041,      2.0, 0, 0],
        [Ll - 0.05,   0.0265,     0.030,      0.033,      2.0, 0, 0],
        [Ll,          0.0275,     0.032,      0.034,      2.0, 0, 0],
        [Ll + 0.05,   0.026,      0.028,      0.032,      2.0, 0, 0],
      ],
      bumps: [
        { u: Lt - 0.012, th: 0, su: 0.03, sth: 0.5, amp: 0.006 },                        // patella
        { u: Lt * 0.58, th: 0.75, su: 0.09, sth: 0.5, amp: 0.005 * k },                  // vastus lateralis
        { u: Lt - 0.085, th: -0.65, su: 0.04, sth: 0.4, amp: 0.006 * k },                // vastus medialis
        { u: Lt * 0.45, th: Math.PI, su: 0.10, sth: 0.6, amp: 0.004 * k },               // hamstrings
        { u: Lt + Ls * 0.28, th: Math.PI - 0.45, su: 0.05, sth: 0.35, amp: 0.006 * k },  // calf heads
        { u: Lt + Ls * 0.30, th: Math.PI + 0.45, su: 0.055, sth: 0.35, amp: 0.007 * k },
        { u: Ll, th: Math.PI / 2, su: 0.015, sth: 0.35, amp: 0.005 },                    // malleoli
        { u: Ll - 0.008, th: -Math.PI / 2, su: 0.015, sth: 0.35, amp: 0.005 },
      ],
    });
    regions.push({
      name: 'leg' + S, id: s > 0 ? REGION.LEG_L : REGION.LEG_R, loft: leg,
      weights: chainWeights([[idx('pelvis'), 0, 0], [idx('thigh' + S), 0.02, 0.055], [idx('shin' + S), Lt, 0.048], [idx('foot' + S), Ll, 0.028]]),
      u0: 0.085, u1: Ll + 0.01, shellU0: -0.045, shellU1: Ll + 0.04,
      segs: 34, shellDu: 0.011,
      spacing: (u) => 0.0128 - 0.0048 * gauss((u - Lt) / 0.05) - 0.004 * smoothstep(Ll - 0.09, Ll, u),
      tilt: (u, th) => (-0.064 * Math.sin(th) + 0.026 * (1 - Math.cos(th)) * 0.5) * smoothstep(0.28, 0.05, u)   // rises to the hip outside, follows the gluteal fold behind
        + 0.012 * Math.cos(th) * gauss((u - Lt) / 0.06),
      primaryEvery: 4, width: 1,
      flow: (u) => (heartY - M.hipY + u) / FLOW,
      opacity: (u) => 0.70 + 0.2 * gauss((u - Lt) / 0.06) + 0.2 * smoothstep(Ll - 0.1, Ll, u),
      ivory: () => 0,
      relief: [
        { u: Lt - 0.012, th: 0, su: 0.027, sth: 0.42, levels: [0.55, 1.05], bright: 0.95 },             // kneecap
        { u: Lt * 0.55, th: 0.62, su: 0.105, sth: 0.42, levels: [0.6, 1.0], bright: 0.7 },              // vastus lateralis
        { u: Lt - 0.085, th: -0.62, su: 0.045, sth: 0.36, levels: [0.6, 1.05], bright: 0.75 },          // vastus medialis
        { u: Lt * 0.45, th: Math.PI, su: 0.10, sth: 0.5, levels: [1.0], bright: 0.55 },                 // hamstrings
        { u: Lt + Ls * 0.28, th: Math.PI - 0.42, su: 0.055, sth: 0.32, levels: [0.6, 1.05], bright: 0.75 }, // calf heads
        { u: Lt + Ls * 0.30, th: Math.PI + 0.42, su: 0.060, sth: 0.32, levels: [0.6, 1.05], bright: 0.75 },
        { u: Ll, th: Math.PI / 2, su: 0.014, sth: 0.36, levels: [0.9], bright: 0.9 },                   // malleoli
        { u: Ll - 0.008, th: -Math.PI / 2, su: 0.014, sth: 0.36, levels: [0.9], bright: 0.9 },
      ],
      sections: [Lt, Ll - 0.015],
      longs: [
        { th: 0.12, u0: Lt + 0.03, u1: Ll - 0.02, bright: 0.7, width: 0.8 },             // tibial crest
        { th: Math.PI / 2 + 0.2, u0: 0.12, u1: Lt - 0.04, bright: 0.5, width: 0.7 },     // iliotibial line
        { th: Math.PI, u0: Lt + 0.02, u1: Ll - 0.01, bright: 0.5, width: 0.7 },          // achilles
      ],
    });

    // ---- foot
    const ank = B['foot' + S].pos, toe = B['toe' + S].pos;
    const fdir = V(toe.x - ank.x, 0, toe.z - ank.z).normalize();
    const heel = V(ank.x, 0, ank.z).addScaledVector(fdir, -0.066);
    const tip = heel.clone().addScaledVector(fdir, 0.258);
    const foot = new Loft({
      nodes: [heel, tip], front: UP, side,
      sections: [
        // u,     a,     top,   bottom, n,   os,    of (centre height)
        [0.000, 0.008, 0.008, 0.008, 2.0, 0, 0.022],
        [0.018, 0.022, 0.026, 0.024, 2.2, 0, 0.027],
        [0.062, 0.027, 0.048, 0.030, 2.2, 0, 0.032],
        [0.100, 0.029, 0.032, 0.024, 2.3, 0, 0.026],
        [0.150, 0.033, 0.018, 0.019, 2.4, 0.002, 0.020],
        [0.198, 0.037, 0.012, 0.014, 2.5, 0.003, 0.015],
        [0.236, 0.032, 0.008, 0.010, 2.5, 0.002, 0.011],
        [0.256, 0.012, 0.004, 0.005, 2.2, 0, 0.007],
      ],
    });
    regions.push({
      name: 'foot' + S, id: s > 0 ? REGION.LEG_L : REGION.LEG_R, loft: foot,
      weights: chainWeights([[idx('foot' + S), 0, 0], [idx('toe' + S), 0.192, 0.02]]),
      u0: 0.008, u1: 0.254, shellU0: 0, shellU1: 0.258,
      segs: 22, shellDu: 0.008,
      spacing: () => 0.0082, tilt: () => 0, primaryEvery: 4, width: 0.8,
      flow: (u) => (heartY - M.hipY + Ll + u) / FLOW,
      opacity: () => 0.9, ivory: () => 0,
      sections: [],
      longs: [-0.9, -0.3, 0.3, 0.9].map((th) => ({ th, u0: 0.205, u1: 0.252, bright: 0.6, width: 0.6 })),  // toe divisions
    });
  }

  return { regions, heartY, heart: V(0, heartY, 0.02), FLOW, yBottom, landmarks: { yWaist, yChest, yHip, yShoulder, chinY, Hh } };
}

function angleFromBack(th) {
  let d = (th - Math.PI) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
