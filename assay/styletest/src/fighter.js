// The fighters, sculpted in code: lathed limbs and armour, a real head, swept hair.
// Parts are merged per joint and material, so detail costs few draw calls.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { toon, keepAlpha } from './world.js';
import { BLOB_V, BLOB_F } from './shaders.js';

const PI = Math.PI;
const V2 = THREE.Vector2, V3 = THREE.Vector3;

// ---- shapes
// A lathe from [radius, y] pairs, bottom to top.
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new V2(Math.max(r, 1e-4), y)), seg);
// A limb hanging from its joint: r0 at the top, r1 at the bulge, r2 at the bottom.
const limb = (len, r0, r1, r2, k = 0.3, seg = 12) => lathe([
  [0, -len - r2 * 0.55], [r2 * 0.75, -len - r2 * 0.4], [r2, -len], [(r1 + r2) / 2, -len * 0.62],
  [r1, -len * k], [r0, -len * 0.04], [r0 * 0.75, r0 * 0.45], [0, r0 * 0.62],
], seg);
const rbox = (w, h, d, r = 0.012) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) / 2 - 1e-3));
const sph = (r, ws = 16, hs = 12) => new THREE.SphereGeometry(r, ws, hs);
const torus = (r, t, arc = PI * 2) => new THREE.TorusGeometry(r, t, 6, 28, arc);
const cone = (r, h, s = 6) => new THREE.ConeGeometry(r, h, s, 1).translate(0, h / 2, 0);
const cyl = (r0, r1, h, s = 14) => new THREE.CylinderGeometry(r0, r1, h, s);

// Every part goes non-indexed with only position, normal and uv, so any mix of shapes merges.
function norm(g) {
  if (g.index) g = g.toNonIndexed();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'uv') g.deleteAttribute(k);
  if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  g.morphAttributes = {}; g.clearGroups();
  return g;
}
const merge = list => mergeGeometries(list.map(norm));

function batcher(outlines) {
  const bins = new Map();
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), vp = new V3(), vs = new V3();
  const put = (joint, g, mat, line) => {
    const key = joint.uuid + mat.uuid + line;
    if (!bins.has(key)) bins.set(key, { joint, mat, line, list: [] });
    bins.get(key).list.push(g);
  };
  return {
    add(joint, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1, line = true) {
      const g = geo.clone();
      m4.compose(vp.set(...pos), q.setFromEuler(e.set(...rot)), Array.isArray(scl) ? vs.set(...scl) : vs.set(scl, scl, scl));
      put(joint, g.applyMatrix4(m4), mat, line);
    },
    // A thin rod from a to b.
    rod(joint, a, b, r, mat) {
      const A = new V3(...a), B = new V3(...b), d = B.clone().sub(A), len = d.length();
      const g = cyl(r, r, len, 5);
      m4.compose(A.clone().add(B).multiplyScalar(0.5), q.setFromUnitVectors(new V3(0, 1, 0), d.normalize()), vs.set(1, 1, 1));
      put(joint, g.applyMatrix4(m4), mat, false);
    },
    flush() {
      for (const b of bins.values()) {
        const mesh = new THREE.Mesh(merge(b.list), b.mat);
        b.joint.add(mesh);
        if (b.line) outlines.attach(mesh, false);
      }
      bins.clear();
    },
  };
}

// Hair: [x, y, z] root on the skull, [dx, dy, dz] direction, length, radius.
const HAIR = [
  // fringe: swept up and to his left, clear of the eyes
  [[-0.04, 0.12, 0.075], [-0.55, 0.25, 1], 0.09, 0.034], [[0.02, 0.13, 0.075], [0.35, 0.45, 1], 0.1, 0.036],
  [[0.07, 0.1, 0.06], [0.9, -0.15, 0.6], 0.085, 0.03],
  // crown: swept back
  [[-0.045, 0.15, 0.02], [-0.45, 0.5, -1], 0.16, 0.044], [[0.01, 0.16, 0.02], [0.05, 0.6, -1], 0.18, 0.046],
  [[0.06, 0.14, 0.0], [0.6, 0.4, -1], 0.15, 0.042],
  // sides and nape
  [[-0.09, 0.08, -0.03], [-0.9, 0.0, -1], 0.13, 0.04], [[0.09, 0.08, -0.03], [0.9, 0.0, -1], 0.13, 0.04],
  [[-0.03, 0.04, -0.1], [-0.25, -0.55, -1], 0.13, 0.04], [[0.04, 0.04, -0.1], [0.3, -0.55, -1], 0.13, 0.04],
];
const STREAK = [[0.03, 0.145, 0.05], [0.3, 0.55, -1], 0.17, 0.026];

export function buildFighter(scene, outlines, c) {
  const fury = { value: 0 }, tele = { value: 0 }, swing = { value: 0 };
  const T = (col, o = {}) => toon(col, { fury, tele, rimCol: c.rimCol, rimK: 1, ...o });
  const M = {
    plate: T(c.plate, { grime: 1, spec: 1 }), trim: T(c.trim, { gold: 1, grime: 1 }),
    cloth: T(c.cloth, { grime: 1 }), under: T(c.under || c.cloth, { grime: 1 }),
    skin: T(c.skin, { grime: 0.3, skin: 1 }), hair: T(c.hair || '#e6be55', { gold: c.hairGold || 0, grime: 0.1 }),
    brow: T(c.brow || '#7a5a2a'), leather: T(c.leather || '#3d2c21', { grime: 0.7, spec: 0.4 }),
    steel: T(c.steel || '#d6dde5', { gold: 0.85, grime: 0.2 }), glow: T('#ffb35a', { emit: 0.9 }),
    eye: T(c.eye || '#2a2020', { emit: c.eyeGlow || 0 }), bronze: T('#b07a3e', { gold: 0.85, grime: 1 }),
    dark: T('#2a1f1a'), soot: T('#8a5e4a', { skin: 1 }), streak: T(c.streak || '#2a1e18'), crest: T(c.crest || c.cloth, { grime: 0.5 }),
    glove: T(c.plate, { grime: 1, spec: 1 }), burn: T('#a86f55', { grime: 0.3, skin: 1 }),
  };
  const B = batcher(outlines);
  const root = new THREE.Group(); scene.add(root);
  const j = {};
  const joint = (name, parent, x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); if (name) j[name] = g; return g; };
  const ell = (r, t, y, sz, mat, jt, arc) => B.add(jt, torus(r, t, arc), mat, [0, y, 0], [PI / 2, 0, 0], [1, sz, 1]);

  // -------- hips and the tassets
  const base = 1.0;
  const hips = joint('hips', root, 0, base, 0);
  B.add(hips, lathe([[0, -0.13], [0.12, -0.12], [0.16, -0.04], [0.158, 0.06], [0.13, 0.1], [0, 0.11]], 14), M.under, [0, 0, 0], [0, 0, 0], [1, 1, 0.72]);
  ell(0.162, 0.024, 0.055, 0.74, M.leather, hips);
  B.add(hips, rbox(0.075, 0.055, 0.025, 0.01), M.trim, [0, 0.055, 0.125]);
  B.add(hips, rbox(0.11, 0.25, 0.012, 0.005), M.cloth, [0, -0.1, 0.118], [-0.06, 0, 0]);
  for (const s of [-1, 1]) {
    B.add(hips, rbox(0.13, 0.16, 0.024, 0.01), M.plate, [0.115 * s, -0.07, 0.085], [-0.14, 0.42 * s, 0.05 * s]);
    B.add(hips, rbox(0.132, 0.02, 0.028, 0.008), M.trim, [0.118 * s, -0.148, 0.095], [-0.14, 0.42 * s, 0.05 * s]);
    B.add(hips, rbox(0.12, 0.15, 0.022, 0.01), M.plate, [0.09 * s, -0.07, -0.095], [0.14, -0.35 * s, 0]);
  }

  // -------- torso and the cuirass
  const torso = joint('torso', hips, 0, 0.08, 0);
  B.add(torso, lathe([[0, -0.05], [0.135, -0.04], [0.14, 0.06], [0.15, 0.16], [0, 0.2]], 14), M.under, [0, 0, 0], [0, 0, 0], [1, 1, 0.7]);
  const chest = joint('chest', torso, 0, 0.2, 0);
  B.add(chest, lathe([[0, -0.13], [0.14, -0.12], [0.155, -0.05], [0.17, 0.04], [0.2, 0.13], [0.212, 0.19], [0.2, 0.25], [0.16, 0.3], [0.09, 0.33], [0, 0.335]], 20), M.plate, [0, 0, 0], [0, 0, 0], [1, 1, 0.66]);
  for (const s of [-1, 1]) B.add(chest, sph(0.1), M.plate, [0.078 * s, 0.17, 0.068], [0, 0.25 * s, 0], [1, 0.72, 0.5]);
  ell(0.152, 0.015, -0.11, 0.7, M.trim, chest);
  ell(0.168, 0.015, 0.29, 0.62, M.trim, chest);
  B.add(chest, rbox(0.024, 0.3, 0.02, 0.008), M.trim, [0, 0.08, 0.128], [-0.08, 0, 0]);
  B.add(chest, cyl(0.036, 0.036, 0.014, 16), M.trim, [0, 0.215, 0.135], [PI / 2 - 0.25, 0, 0]);
  B.add(chest, torus(0.052, 0.006), M.trim, [0, 0.215, 0.133], [-0.25, 0, 0]);
  if (c.washer) {
    B.add(chest, torus(0.022, 0.007), M.bronze, [0.02, 0.06, 0.15], [-0.1, 0, 0]);
    B.rod(chest, [-0.06, 0.33, 0.07], [0.015, 0.082, 0.15], 0.004, M.leather);
    B.rod(chest, [0.07, 0.33, 0.07], [0.025, 0.082, 0.15], 0.004, M.leather);
  }

  // -------- head
  const head = joint('head', chest, 0, 0.34, 0);
  B.add(head, lathe([[0, -0.05], [0.06, -0.04], [0.055, 0.03], [0.052, 0.08], [0, 0.09]], 12), M.skin);
  const H = [0, 0.15, 0.005];
  const at = (x, y, z) => [H[0] + x, H[1] + y, H[2] + z];
  B.add(head, lathe([[0, -0.12], [0.04, -0.118], [0.07, -0.095], [0.09, -0.05], [0.1, 0], [0.108, 0.05], [0.11, 0.09], [0.098, 0.13], [0.07, 0.155], [0, 0.165]], 18), M.skin, H, [0, 0, 0], [0.86, 1, 1]);
  for (const s of [-1, 1]) {
    B.add(head, sph(0.021, 12, 8), M.dark, at(0.038 * s, 0.012, 0.092), [0, 0, -0.14 * s], [1.3, 0.6, 0.4], false);
    B.add(head, sph(0.0105, 10, 8), M.eye, at(0.036 * s, 0.012, 0.099), [0, 0, 0], [1, 1.1, 0.4], false);
    B.add(head, rbox(0.05, 0.012, 0.018, 0.005), M.brow, at(0.04 * s, 0.045, 0.096), [0, 0, -0.28 * s], 1, false);
    B.add(head, sph(0.03, 10, 8), M.skin, at(0.097 * s, 0.0, -0.005), [0, 0, 0], [0.4, 1, 0.7]);
  }
  B.add(head, cone(0.018, 0.05, 4), M.skin, at(0, -0.035, 0.093), [PI / 2 + 0.35, 0, 0], [0.75, 1, 1], false);
  B.add(head, rbox(0.036, 0.006, 0.01, 0.003), M.dark, at(0, -0.065, 0.09), [0, 0, 0], 1, false);
  if (c.smudge) B.add(head, sph(0.024, 10, 6), M.soot, at(-0.052, -0.03, 0.083), [0, -0.45, 0.35], [1.6, 0.45, 0.16], false);
  if (c.helm) {
    B.add(head, sph(0.13, 18, 12), M.plate, at(0, 0.045, -0.005), [0, 0, 0], [0.95, 1.0, 1.06]);
    B.add(head, rbox(0.026, 0.085, 0.27, 0.012), M.crest, at(0, 0.16, -0.02));
    ell(0.122, 0.011, H[1] - 0.005, 1.08, M.trim, head);
    for (const s of [-1, 1]) B.add(head, rbox(0.026, 0.1, 0.08, 0.012), M.plate, at(0.098 * s, -0.045, 0.02), [0.1, 0, 0.12 * s]);
  } else {
    B.add(head, sph(0.118, 18, 12), M.hair, at(0, 0.062, -0.02), [0.35, 0, 0], [0.98, 0.98, 1.04]);
    for (const [p, d, len, r] of HAIR) {
      const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(...d).normalize());
      const e = new THREE.Euler().setFromQuaternion(q);
      B.add(head, cone(r, len, 7), M.hair, at(...p), [e.x, e.y, e.z], [1.35, 1, 0.7], false);
    }
    if (c.streak) {
      const [p, d, len, r] = STREAK;
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(...d).normalize()));
      B.add(head, cone(r, len, 7), M.streak, at(...p), [e.x, e.y, e.z], 1, false);
    }
  }

  // -------- arms
  const hands = [];
  for (const side of ['R', 'L']) {
    const s = side === 'R' ? -1 : 1;
    const sh = joint('sh' + side, chest, 0.215 * s, 0.25, 0);
    // Pauldron: a shell sloping off the shoulder, one lame under it, gilt edges.
    const shell = lathe([[0.112, -0.02], [0.115, 0.0], [0.106, 0.035], [0.085, 0.065], [0.05, 0.085], [0, 0.092]], 18);
    B.add(sh, shell, M.plate, [0.028 * s, 0.0, 0], [0, 0, 0.42 * s], [1, 1, 0.95]);
    B.add(sh, lathe([[0.113, -0.026], [0.121, -0.017], [0.122, -0.004], [0.114, 0.006]], 18), M.trim, [0.028 * s, 0.0, 0], [0, 0, 0.42 * s], [1, 1, 0.95]);
    const lame = lathe([[0.1, -0.03], [0.104, 0.0], [0.095, 0.03], [0.07, 0.045], [0, 0.05]], 16);
    B.add(sh, lame, M.plate, [0.07 * s, -0.07, 0], [0, 0, 0.62 * s], [0.85, 0.8, 0.85]);
    B.add(sh, lathe([[0.1, -0.036], [0.108, -0.028], [0.108, -0.016], [0.1, -0.008]], 16), M.trim, [0.07 * s, -0.07, 0], [0, 0, 0.62 * s], [0.85, 0.8, 0.85]);
    B.add(sh, limb(0.29, 0.058, 0.066, 0.047, 0.3), M.cloth);
    const el = joint('el' + side, sh, 0, -0.29, 0);
    B.add(el, sph(0.056), M.plate, [0, 0, -0.018], [0, 0, 0], [1, 1, 0.85]);
    B.add(el, limb(0.26, 0.052, 0.056, 0.04, 0.25), M.under);
    if (side === 'L' && c.ram) {
      B.add(el, cyl(0.076, 0.07, 0.18), M.bronze, [0, -0.14, 0]);
      ell(0.078, 0.01, -0.09, 1, M.glow, el); ell(0.074, 0.01, -0.19, 1, M.bronze, el);
      B.add(el, torus(0.062, 0.013), M.bronze, [0.092 * s, -0.14, 0], [0, PI / 2, 0]);
      B.add(el, rbox(0.008, 0.118, 0.014, 0.003), M.bronze, [0.092 * s, -0.14, 0], [0, 0, 0]);
      B.add(el, rbox(0.008, 0.014, 0.118, 0.003), M.bronze, [0.092 * s, -0.14, 0], [0, 0, 0]);
      B.add(el, sph(0.024, 10, 8), M.glow, [0.097 * s, -0.14, 0], [0, 0, 0], 1, false);
    } else {
      B.add(el, lathe([[0, -0.24], [0.05, -0.235], [0.058, -0.2], [0.064, -0.06], [0.06, -0.02], [0, -0.015]], 14), M.plate);
      ell(0.063, 0.009, -0.065, 1, M.trim, el); ell(0.057, 0.009, -0.215, 1, M.trim, el);
    }
    const wr = joint('wr' + side, el, 0, -0.27, 0);
    const hg = merge([
      rbox(0.072, 0.095, 0.085, 0.022).translate(0, -0.048, 0),
      rbox(0.028, 0.055, 0.03, 0.012).rotateZ(-0.4 * s).translate(-0.042 * s, -0.035, 0.02),
    ]);
    const hand = new THREE.Mesh(hg, c.gloved === false ? M.burn : M.glove);
    wr.add(hand); outlines.attach(hand, false); hands.push(hand);
    if (side === 'R') {
      // The blade lies along +z from the grip.
      const grip = joint(null, wr, 0, -0.06, 0);
      B.add(grip, cyl(0.016, 0.016, 0.17, 8), M.leather, [0, 0, 0], [PI / 2, 0, 0]);
      B.add(grip, torus(0.017, 0.004), M.trim, [0, 0, -0.05]); B.add(grip, torus(0.017, 0.004), M.trim, [0, 0, 0.05]);
      B.add(grip, sph(0.026, 12, 8), M.trim, [0, 0, -0.095]);
      B.add(grip, rbox(0.2, 0.022, 0.036, 0.008), M.trim, [0, 0, 0.095]);
      for (const k of [-1, 1]) B.add(grip, sph(0.019, 10, 8), M.trim, [0.1 * k, 0, 0.095]);
      B.add(grip, lathe([[0, 0], [0.027, 0.015], [0.024, 0.62], [0.017, 0.74], [0, 0.82]], 4), M.steel, [0, 0, 0.11], [PI / 2, 0, 0], [1, 1, 0.22]);
      B.add(grip, rbox(0.006, 0.004, 0.5, 0.002), M.dark, [0, 0.0046, 0.42], [0, 0, 0], 1, false);
      j.tip = joint(null, grip, 0, 0, 0.92);
      j.base = joint(null, grip, 0, 0, 0.14);
    }
  }

  // -------- legs
  for (const side of ['R', 'L']) {
    const s = side === 'R' ? -1 : 1;
    const hip = joint('hip' + side, hips, 0.1 * s, -0.06, 0);
    B.add(hip, limb(0.45, 0.085, 0.092, 0.06, 0.28), M.under);
    B.add(hip, sph(0.08), M.plate, [0.008 * s, -0.19, 0.045], [0, 0, 0], [0.95, 1.8, 0.6]);
    const kn = joint('kn' + side, hip, 0, -0.45, 0);
    B.add(kn, sph(0.06), M.plate, [0, 0, 0.045], [0, 0, 0], [1, 1, 0.75]);
    B.add(kn, torus(0.056, 0.01), M.trim, [0, 0, 0.05]);
    B.add(kn, limb(0.43, 0.065, 0.07, 0.045, 0.3), M.under);
    B.add(kn, lathe([[0, -0.4], [0.06, -0.39], [0.07, -0.3], [0.08, -0.13], [0.075, -0.05], [0, -0.04]], 14), M.plate, [0, 0, 0.008], [0, 0, 0], [1, 1, 1.05]);
    ell(0.076, 0.009, -0.07, 1.05, M.trim, kn);
    B.add(kn, rbox(0.1, 0.09, 0.25, 0.03), M.leather, [0, -0.43, 0.045]);
    B.add(kn, rbox(0.104, 0.03, 0.06, 0.012), M.bronze, [0, -0.45, 0.15]);
    ell(0.062, 0.013, -0.37, 1, M.leather, kn);
  }

  // -------- the cape, a cloth with a gold hem
  let capeS = null;
  if (c.cape) {
    const cg = new THREE.PlaneGeometry(0.36, 0.8, 12, 18).translate(0, -0.4, 0);
    const cm = toon(c.cape, { fury, tele, grime: 1, flat: true, cape: true, swing, side: THREE.DoubleSide, hem: c.trim });
    const cape = new THREE.Mesh(cg, cm);
    cape.position.set(0, 0.29, -0.13); cape.rotation.x = 0.08;
    chest.add(cape);
    B.add(chest, rbox(0.38, 0.045, 0.05, 0.02), M.cloth, [0, 0.3, -0.11]);
    for (const s of [-1, 1]) B.add(chest, cyl(0.024, 0.024, 0.014, 12), M.trim, [0.19 * s, 0.3, -0.09], [0, 0, PI / 2]);
    capeS = { a: 0.1, v: 0 };
  }

  B.flush();
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24).rotateX(-PI / 2), keepAlpha(new THREE.ShaderMaterial({ vertexShader: BLOB_V, fragmentShader: BLOB_F })));
  blob.renderOrder = 1; scene.add(blob);

  return {
    root, j, base, fury, tele, swing, capeS, M, hands, blob,
    setGloves(on) { for (const h of hands) h.material = on ? M.glove : M.burn; },
  };
}
