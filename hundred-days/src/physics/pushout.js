/**
 * Garment pushout: the last line of the anti-clipping stack.
 * Limb garments (sleeves, trouser legs) are also kept outside the four torso capsules.
 *
 * After skinning, every garment vertex is pushed out of the ten limb capsules
 * (upper arm, forearm, hand, thigh, shin per side), so a coat dents around an
 * arm pressed against it, and a skirt wraps over a thigh instead of the thigh
 * breaking through. Runs in the vertex shader (cost: 16 capsule tests per
 * garment vertex), with an identical CPU version the validator uses, so the
 * numbers measure what is actually drawn.
 *
 * Per-vertex mask (attribute `pushMask`, 16 bits): a vertex ignores
 *   - capsules of its own limb (a sleeve hugs its own arm by design), and
 *   - capsules it already sits inside at bind time (fitted overlaps such as the
 *     trouser seat around the top of the thigh), which would otherwise balloon.
 */
import * as THREE from 'three';

export const PUSH_CAPS = ['upperArm_L', 'foreArm_L', 'hand_L', 'upperArm_R', 'foreArm_R', 'hand_R', 'thigh_L', 'shin_L', 'thigh_R', 'shin_R', 'pelvis', 'waist', 'chest', 'ribs', 'foot_L', 'foot_R'];
const N = PUSH_CAPS.length;
const TORSO = 0b11110000000000;
// limb garments (sleeves, trouser legs) are also kept outside the torso; torso garments and skirts are not
const GROUP_BITS = { armL: 0b111, armR: 0b111000, legL: 0b11000000 | (1 << 14), legR: 0b1100000000 | (1 << 15), torso: TORSO, skirt: TORSO };
const MARGIN = 0.003;

/** Cloth is kept off the fingers too: for this purpose the hand reaches to the fingertips (arms still collide by the palm). */
const reach = (name) => (/^hand_/.test(name) ? 1.42 : 1);

export function ownGroup(boneName) {
  if (/_L$/.test(boneName)) return /Arm|hand|clav|f\d|t\d/.test(boneName) ? 'armL' : 'legL';
  if (/_R$/.test(boneName)) return /Arm|hand|clav|f\d|t\d/.test(boneName) ? 'armR' : 'legR';
  if (/^sk/.test(boneName)) return 'skirt';
  return 'torso';
}

const tip = new THREE.Vector3(), tmp = new THREE.Vector3(), ab = new THREE.Vector3(), cc = new THREE.Vector3();
function pushPoint(v, a, b, R) {
  ab.subVectors(b, a);
  const t = Math.max(0, Math.min(1, tmp.subVectors(v, a).dot(ab) / Math.max(1e-10, ab.lengthSq())));
  cc.copy(a).addScaledVector(ab, t);
  const l = v.distanceTo(cc);
  if (l < R && l > 1e-6) v.sub(cc).multiplyScalar(R / l).add(cc);
}

/**
 * Per-vertex data at bind time (bones in bind pose):
 *   pushMask: capsules this vertex ignores (its own limb; torso capsules for torso cloth)
 *   pushRest: (capsule, rest distance) twice, for the two capsules it already sits closest inside
 *             at rest (fitted overlaps such as the coat flank beside the upper arm). For those the
 *             vertex is only pushed back to its rest distance, never further. Any other rest
 *             overlap is masked.
 */
export function buildPushMasks(char, geo) {
  const caps = PUSH_CAPS.map((n) => char.proxies.find((p) => p.name === n));
  const ends = caps.map((p) => {
    const m = char.rig.bones[p.bone].matrixWorld;
    return [p.a.clone().applyMatrix4(m), p.a.clone().lerp(p.b, reach(p.name)).applyMatrix4(m), p];
  });
  const pos = geo.attributes.position, si = geo.attributes.skinIndex;
  const n = pos.count, mask = new Float32Array(n), rest = new Float32Array(n * 4).fill(-1), P = pos.array, SI = si.array;
  const groups = char.rig.list.map((q) => GROUP_BITS[ownGroup(q.name)]);
  // capsules as plain numbers: ax ay az dx dy dz 1/len2 r2
  const E = new Float64Array(N * 8);
  ends.forEach(([a, b, p], k) => { ab.subVectors(b, a); const R = p.r + p.cloth + MARGIN; E.set([a.x, a.y, a.z, ab.x, ab.y, ab.z, 1 / Math.max(1e-10, ab.lengthSq()), R * R], k * 8); });
  for (let i = 0; i < n; i++) {
    let m = groups[SI[i * 4]], k0 = -1, k1 = -1, d0 = 0, d1 = 0;
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    for (let k = 0; k < N; k++) {
      if ((m >> k) & 1) continue;
      const e = k * 8, px = x - E[e], py = y - E[e + 1], pz = z - E[e + 2];
      const t = Math.max(0, Math.min(1, (px * E[e + 3] + py * E[e + 4] + pz * E[e + 5]) * E[e + 6]));
      const qx = px - E[e + 3] * t, qy = py - E[e + 4] * t, qz = pz - E[e + 5] * t, d2 = qx * qx + qy * qy + qz * qz;
      if (d2 >= E[e + 7]) continue;
      const d = Math.sqrt(d2);
      // the two closest overlaps keep their rest distance; anything beyond that is left alone
      if (k0 < 0 || d < d0) { if (k1 >= 0) m |= 1 << k1; k1 = k0; d1 = d0; k0 = k; d0 = d; }
      else if (k1 < 0 || d < d1) { if (k1 >= 0) m |= 1 << k1; k1 = k; d1 = d; }
      else m |= 1 << k;
    }
    mask[i] = m;
    if (k0 >= 0) { rest[i * 4] = k0; rest[i * 4 + 1] = d0; }
    if (k1 >= 0) { rest[i * 4 + 2] = k1; rest[i * 4 + 3] = d1; }
  }
  geo.setAttribute('pushMask', new THREE.BufferAttribute(mask, 1));
  geo.setAttribute('pushRest', new THREE.BufferAttribute(rest, 4));
}

const HEAD = `#include <common>
attribute float pushMask;
attribute vec4 pushRest;
uniform vec3 uCapA[${N}];
uniform vec3 uCapB[${N}];
uniform float uCapR[${N}];`;
const BODY = `#include <skinning_vertex>
{
  int pm = int(pushMask + 0.5);
  int ri = int(pushRest.x + 0.5), rj = int(pushRest.z + 0.5);
  for (int it = 0; it < 2; it++) // two passes: one capsule's push can land a vertex in a neighbour
  for (int i = 0; i < ${N}; i++) {
    if (((pm >> i) & 1) == 1) continue;
    float R = (pushRest.x >= 0.0 && i == ri) ? min(uCapR[i], pushRest.y) : (pushRest.z >= 0.0 && i == rj) ? min(uCapR[i], pushRest.w) : uCapR[i];
    vec3 a = uCapA[i];
    vec3 ab = uCapB[i] - a;
    float t = clamp(dot(transformed - a, ab) / max(dot(ab, ab), 1e-10), 0.0, 1.0);
    vec3 c = a + ab * t;
    vec3 d = transformed - c;
    float l = length(d);
    if (l < R && l > 1e-6) transformed = c + d * (R / l);
  }
}`;
function inject(m, uniforms, key, base = null) {
  const before = base && base.onBeforeCompile, baseKey = base ? base.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {
    before?.call(m, sh, r);
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', HEAD).replace('#include <skinning_vertex>', BODY);
  };
  m.customProgramCacheKey = () => key + baseKey;
  return m;
}

/** Make a per-character garment material that runs the pushout after skinning. */
export function pushoutMaterial(base, uniforms) {
  return inject(base.clone(), uniforms, 'garment-pushout', base);
}

/** Matching shadow-pass material, so cast shadows follow the pushed cloth too. */
export function pushoutDepthMaterial(uniforms) {
  return inject(new THREE.MeshDepthMaterial({ colorWrite: false }), uniforms, 'garment-pushout-depth');
}

/** Per-character uniform block, refreshed each frame from the posed proxies (group-local space). */
export class Pushout {
  constructor(char) {
    this.char = char;
    this.uniforms = {
      uCapA: { value: PUSH_CAPS.map(() => new THREE.Vector3()) },
      uCapB: { value: PUSH_CAPS.map(() => new THREE.Vector3()) },
      uCapR: { value: PUSH_CAPS.map(() => 0) },
    };
    this.caps = PUSH_CAPS.map((n) => char.proxies.find((p) => p.name === n));
    this.far = PUSH_CAPS.map(reach);
    this.inv = new THREE.Matrix4();
    this.enabled = true;
  }
  /** Call after the final pose (proxies' wa/wb up to date). */
  update() {
    const u = this.uniforms;
    this.inv.copy(this.char.group.matrixWorld).invert();
    this.caps.forEach((p, i) => {
      u.uCapA.value[i].copy(p.wa).applyMatrix4(this.inv);
      u.uCapB.value[i].lerpVectors(p.wa, p.wb, this.far[i]).applyMatrix4(this.inv);
      u.uCapR.value[i] = this.enabled ? p.r + p.cloth + MARGIN : 0;
    });
  }
  /** CPU mirror of the shader, in world space (validator). */
  apply(v, mask, ri = -1, rd = 0, rj = -1, re = 0) {
    if (!this.enabled) return v;
    for (let it = 0; it < 2; it++) this.caps.forEach((p, i) => {
      if ((mask >> i) & 1) return;
      const R = p.r + p.cloth + MARGIN;
      pushPoint(v, p.wa, tip.lerpVectors(p.wa, p.wb, this.far[i]), ri >= 0 && i === Math.round(ri) ? Math.min(R, rd) : rj >= 0 && i === Math.round(rj) ? Math.min(R, re) : R);
    });
    return v;
  }
}
