// models-rig.js (hollis): mesh builder, shared creature material, and the Rig base class.
// Every actor is ONE SkinnedMesh with rigid parts, so one draw call each. Forward is +Z, feet at y = 0, metres.
import * as THREE from 'three';
import { crease, BUMP } from './art.js';

export const D2R = Math.PI / 180;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = { in: t => t * t, out: t => 1 - (1 - t) * (1 - t), io: t => t * t * (3 - 2 * t), out3: t => 1 - Math.pow(1 - t, 3) };

const _v = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _n = new THREE.Vector3();

/** Collects flat-shaded triangles, each tied to one bone, or to two bones through a blend function. */
export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.g = []; this.si = []; this.sw = []; this.col = new THREE.Color('#888'); this.glow = [0, 0, 0]; this.bone = 0; this.off = new THREE.Vector3(); this.blend = null; this.m = new THREE.Matrix4(); this.jit = .07; }
  at(bone, rest) { this.bone = bone; this.off.copy(rest || { x: 0, y: 0, z: 0 }); this.blend = null; return this; }
  paint(hex, glow = 0) { this.col.set(hex); this.glow = [this.col.r * glow, this.col.g * glow, this.col.b * glow]; return this; }
  xf(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { this.m.makeRotationFromEuler(new THREE.Euler(rx * D2R, ry * D2R, rz * D2R)); this.m.setPosition(x, y, z); return this; }
  tri(a, b, c) {
    _a.set(...a).applyMatrix4(this.m); _b.set(...b).applyMatrix4(this.m); _c.set(...c).applyMatrix4(this.m);
    _n.copy(_b).sub(_a).cross(_v.copy(_c).sub(_a)); if (_n.lengthSq() < 1e-14) return; _n.normalize();
    const k = 1 + (Math.abs(Math.sin(_a.x * 91.7 + _b.y * 47.3 + _c.z * 73.1)) - .5) * this.jit * 2;
    for (const q of [_a, _b, _c]) {
      let b0 = this.bone, b1 = 0, w1 = 0; if (this.blend) [b0, b1, w1] = this.blend(q);
      this.p.push(q.x + this.off.x, q.y + this.off.y, q.z + this.off.z); this.n.push(_n.x, _n.y, _n.z);
      this.c.push(this.col.r * k, this.col.g * k, this.col.b * k); this.g.push(...this.glow); this.si.push(b0, b1, 0, 0); this.sw.push(1 - w1, w1, 0, 0);
    }
  }
  quad(a, b, c, d) { this.tri(a, b, c); this.tri(a, c, d); }
  /** rings: [y, rx, rz, ox, oz] from low to high; elliptical shell. arc < 1 leaves an opening centred on +Z (turned by gap degrees). */
  loft(rings, sides = 8, { cap = 3, arc = 1, gap = 0, phase = .5, rag = 0 } = {}) {
    if (this.hi && sides > 5) sides *= 2; const pt = (r, i, low) => { const t = gap * D2R + ((1 - arc) / 2 + (i + (arc < 1 ? 0 : phase)) / sides * arc) * Math.PI * 2; return [(r[3] || 0) + Math.sin(t) * r[1], r[0] + (low ? rag * Math.sin(i % sides * 5.3 + 1) : 0), (r[4] || 0) + Math.cos(t) * r[2]]; };
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < sides; i++) {
      const a = pt(rings[j], i, !j), b = pt(rings[j], i + 1, !j), c = pt(rings[j + 1], i + 1), d = pt(rings[j + 1], i); this.quad(a, b, c, d); if (arc < 1) this.quad(d, c, b, a);
    }
    if (arc === 1) { const L = rings[0], U = rings[rings.length - 1]; for (let i = 0; i < sides; i++) { if (cap & 1) this.tri([L[3] || 0, L[0], L[4] || 0], pt(L, i + 1, 1), pt(L, i, 1)); if (cap & 2) this.tri([U[3] || 0, U[0], U[4] || 0], pt(U, i), pt(U, i + 1)); } }
    return this;
  }
  /** box centred on the transform; tx/tz scale the top face; bevel chamfers the vertical edges */
  box(w, h, d, tx = 1, tz = 1, bevel = .16) {
    const p0 = this.p.length; const r = Math.min(w, d) * bevel, ring = (y, sx, sz) => { const X = w / 2 * sx, Z = d / 2 * sz, q = r * Math.min(sx, sz); return [[-X + q, y, Z], [X - q, y, Z], [X, y, Z - q], [X, y, -Z + q], [X - q, y, -Z], [-X + q, y, -Z], [-X, y, -Z + q], [-X, y, Z - q]]; };
    const b = ring(-h / 2, 1, 1), t = ring(h / 2, tx, tz), n = 8;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.quad(b[i], b[j], t[j], t[i]); this.tri([0, -h / 2, 0], b[j], b[i]); this.tri([0, h / 2, 0], t[i], t[j]); }
    this.lastBox = (this.p.length - p0) / 3; return this;
  }
  /** tapered prism from A to B, in the current transform */
  strut(A, B, r0, r1 = r0, sides = 6) {
    const a = new THREE.Vector3(...A), d = new THREE.Vector3(...B).sub(a), L = d.length(), m = this.m.clone();
    this.m = m.clone().multiply(new THREE.Matrix4().compose(a, new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    this.loft([[0, r0, r0], [L, r1, r1]], sides); this.m = m; return this;
  }
  geometry(skinned = true) {
    const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    f('position', this.p, 3); f('normal', crease(this.p, this.n), 3); f('color', this.c, 3); f('glow', this.g, 3);
    if (skinned) { g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); f('skinWeight', this.sw, 4); }
    return g;
  }
}

/** Shared look: vertex colour, painted glow, grime, cool rim. Per-instance uniforms: flash (0..1), ash (0..1 dissolve), glow. */
export function actorMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  m.userData.u = { uFlash: { value: 0 }, uAsh: { value: 0 }, uGlow: { value: 1 }, uFlashCol: { value: new THREE.Color('#fff2dc') } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 glow; varying vec3 vGlow, vObj, vNr, vVw;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvGlow = glow; vObj = position; vNr = normalize(transformedNormal); vVw = -mvPosition.xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vGlow, vObj, vNr, vVw; uniform float uFlash, uAsh, uGlow; ${BUMP} uniform vec3 uFlashCol;
float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n31(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
vec3 base = diffuseColor.rgb; float mxc = max(base.r, max(base.g, base.b)), shell = smoothstep(.3, .5, mxc), dk = smoothstep(.06, .03, mxc), gr = n31(vObj * 9.), fn = n31(vObj * 60.); float wear = smoothstep(.62, .78, n31(vObj * vec3(21., 14., 21.)) * .7 + fn * .3) * shell;
diffuseColor.rgb *= .72 + .3 * gr + .14 * n31(vObj * vec3(38., 9., 38.)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.13, .115, .10), wear * .7); float wetA = smoothstep(.62, .3, vObj.y + gr * .2); diffuseColor.rgb *= 1. - .5 * wetA;
float ashN = uAsh > 0. ? n31(vObj * 7. + 3.) : 1.; if (ashN < uAsh) discard;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(mix(.88, .34 + .2 * gr, shell), .55, dk), .6, wear); roughnessFactor = mix(roughnessFactor, .2, wetA * .75);')
      .replace('#include <normal_fragment_maps>', 'float weave = (1. - shell) * (1. - dk); float H = weave * (sin(vObj.y * 420.) * .00035 + n31(vObj * vec3(24., 46., 24.)) * .010) + fn * .0009 + gr * .003; normal = bumpN(normal, -vViewPosition, H, smoothstep(16., 3., length(vViewPosition)));')
      .replace('#include <opaque_fragment>', `float rim = pow(1. - clamp(dot(normalize(vNr), normalize(vVw)), 0., 1.), 3.);
outgoingLight += vec3(.34, .46, .47) * rim * .10 * (.35 + .65 * clamp(vNr.y + .4, 0., 1.)) + vGlow * uGlow * 1.8;
if (uAsh > 0.) outgoingLight += vec3(1.6, .6, .16) * smoothstep(.09, 0., ashN - uAsh);
outgoingLight = mix(outgoingLight, uFlashCol * 1.25, uFlash);
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'actorM1';
  return m;
}

/** spec: [[name, parentName|null, x, y, z], ...] offsets relative to the parent */
export class Rig {
  constructor(spec, build, scale = 1) {
    this.names = spec.map(s => s[0]); this.idx = {}; this.bone = {}; this.rest = {}; const list = [];
    spec.forEach(([n, p, x, y, z], i) => { const b = new THREE.Bone(); b.name = n; b.position.set(x, y, z); this.idx[n] = i; this.bone[n] = b; this.rest[n] = new THREE.Vector3(x, y, z); if (p) { this.bone[p].add(b); this.rest[n].add(this.rest[p]); } list.push(b); });
    const B = new Builder(); B.hi = true; B.on = n => B.at(this.idx[n], this.rest[n]).xf(); build(B, this);
    this.mat = actorMaterial(); this.mesh = new THREE.SkinnedMesh(B.geometry(), this.mat);
    this.mesh.add(list[0]); this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(list));
    this.mesh.castShadow = true; this.mesh.receiveShadow = true; this.mesh.frustumCulled = false; this.mesh.scale.setScalar(scale);
    this.group = new THREE.Group(); this.group.add(this.mesh); this.scale = scale;
    this.flashT = 0; this.flashD = 1; this.time = Math.random() * 9;
  }
  /** hit flash */
  flash(sec = .09, hex) { this.flashT = this.flashD = sec; if (hex) this.mat.userData.u.uFlashCol.value.set(hex); }
  /** 0 = whole, 1 = gone; burns away with an ember edge */
  dissolve(t) { this.mat.userData.u.uAsh.value = clamp(t, 0, 1); this.mesh.castShadow = t < .5; }
  glow(v) { this.mat.userData.u.uGlow.value = v; }
  /** world position of a point given in a bone's local space */
  world(name, out = new THREE.Vector3(), x = 0, y = 0, z = 0) { this.bone[name].updateWorldMatrix(true, false); return out.set(x, y, z).applyMatrix4(this.bone[name].matrixWorld); }
  tick(dt) { this.time += dt; if (this.flashT > 0) this.flashT -= dt; this.mat.userData.u.uFlash.value = this.flashT > 0 ? Math.min(1, this.flashT / this.flashD * 1.4) : 0; }
  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); this.group.removeFromParent(); }
}
