// Living stalks, only close under the wing, where speed needs them. Wheat 70 cm, its tips exactly at land.height();
// grass, stubble and poppies short. They stream in the wind, lie down under the wing and stand up again behind it. (Vera)
import * as THREE from 'three';
import * as shape from '../land/shape.js';
import { U } from './light.js';
import { G_ } from './ground.js';

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const standIn = (x, z) => { const i = Math.floor(x / 210), j = Math.floor(z / 170), r = hash(i, j), f = x / 210 - i - .5, g = z / 170 - j - .5; return [r < .45 ? 1 : r < .62 ? 0 : r < .78 ? 2 : r < .92 ? 3 : 9, hash(i + 7, j + 7), hash(i + 3, j + 3) * 3.1416, (.5 - Math.max(Math.abs(f), Math.abs(g))) * 170]; };
const HIGH = { 0: .24, 1: .74, 2: .15, 9: .34 };
const SET = { low: { r: 18, step: 1.1, n: 5 }, medium: { r: 27, step: .95, n: 11 }, high: { r: 40, step: .92, n: 10 } };

export function createGrass(G) {
  const root = new THREE.Group();
  root.name = 'grass';
  G.scene.add(root);
  const u = { ...U, ...G_, uTipL: { value: new THREE.Vector3(0, 1e5, 0) }, uTipR: { value: new THREE.Vector3(0, 1e5, 0) }, uBack: { value: new THREE.Vector3(0, 0, 1) }, uFast: { value: 0 } };
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide });
  mat.name = 'stalks';
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('void main() {', /* glsl */`
attribute vec4 aAt, aHow;
uniform vec3 uGrassC, uTipL, uTipR, uBack, uWind;
uniform float uGrassR, uTime, uFast;
uniform sampler2D uNoise;
varying vec3 vC;
varying float vUp;
vec2 wash(vec3 p, vec3 tip) { // what the wing does to them: pressed down below it, combed out behind it
  vec2 d = p.xz - tip.xz;
  float along = dot(d, uBack.xz), side = abs(dot(d, vec2(-uBack.z, uBack.x))), up = max(0., tip.y - p.y);
  float k = exp(-side * side * .16) * smoothstep(-2.5, .5, along) * exp(-max(0., along) * .045) * exp(-up * .42);
  return vec2(k, sign(dot(d, vec2(-uBack.z, uBack.x))));
}
void main() {`)
      .replace('#include <begin_vertex>', /* glsl */`
float hi = aAt.w, up = position.y;
vec3 root = aAt.xyz;
float turn = aHow.x * 6.2832, cs = cos(turn), sn = sin(turn);
vec3 o = vec3(position.x * cs - position.z * sn, 0., position.x * sn + position.z * cs);
root += o;
root.y += dot(o.xz, aHow.yz);
vec2 q = root.xz;
float wave = texture2D(uNoise, q / 71. - uWind.xy * uTime * .11 * uWind.z).r, flick = texture2D(uNoise, q / 9. - uWind.xy * uTime * .5).a;
vec2 bend = uWind.xy * uWind.z * (smoothstep(.40, .68, wave) * .55 + (flick - .5) * .30);
vec2 a = wash(root + vec3(0., hi, 0.), uTipL), b = wash(root + vec3(0., hi, 0.), uTipR), w = a.x > b.x ? a : b;
float k = min(1., w.x) * uFast;
bend += (uBack.xz * .95 + vec2(-uBack.z, uBack.x) * w.y * .55) * k * (1.05 + .25 * sin(uTime * 31. + q.x * 3. + q.y * 2.));
float l = min(length(bend), 1.15), rr = distance(root.xz, uGrassC.xz), here = smoothstep(uGrassR * .98, uGrassR * .72, rr);
vec2 dir = bend / max(length(bend), 1e-4);
hi *= here;
float s = up * up * l;
vec3 transformed = root + vec3(dir.x * sin(s) * up * hi, cos(s) * up * hi, dir.y * sin(s) * up * hi);
vec3 side = normalize(vec3(cs, 0., sn));
transformed += side * uv.x * (aHow.w > .5 ? .021 : .016) * (1. + rr * .075) * here;
vC = instanceColor * mix(.34, 1.18, up * up) * (1. + .35 * smoothstep(.45, .7, wave) * up);
vUp = up;
`);
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'varying vec3 vC;\nvarying float vUp;\nvoid main() {')
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vC;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(mat3(viewMatrix) * normalize(vec3(0., 1., 0.) + uSun * .25));\ngThin = .75 * vUp;');
  };
  mat.customProgramCacheKey = () => 'stalks';
  mat.vertexColors = false;

  let live = 1, set = null, M = 0, mesh = null, at = null, how = null, col = null, cell = null, A, H, K;
  function make(q) {
    set = SET[q] || SET.low;
    if (mesh) { root.remove(mesh); mesh.geometry.dispose(); }
    M = Math.ceil(set.r * 2 / set.step);
    const g = new THREE.InstancedBufferGeometry(), P = [], UV = [];
    for (let i = 0; i < set.n; i++) { // a clump: thin stalks, each two pieces, pointed
      const x = (hash(i, 1) - .5) * set.step * 1.25, z = (hash(i, 2) - .5) * set.step * 1.25, h = .72 + .28 * hash(i, 3), w = 1;
      const v = (s, y) => { P.push(x, y * h, z); UV.push(s, 0); };
      if (q === 'low') { v(-.60 * w, 0); v(.60 * w, 0); v(.42 * w, .70); v(-.60 * w, 0); v(.42 * w, .70); v(-.42 * w, .70); v(-.95 * w, .66); v(.95 * w, .70); v(0, 1); continue; }
      v(-.60 * w, 0); v(.60 * w, 0); v(.42 * w, .66); v(-.60 * w, 0); v(.42 * w, .66); v(-.42 * w, .66);      // the stalk
      v(-.42 * w, .60); v(.42 * w, .60); v(.80 * w, .80); v(-.42 * w, .60); v(.80 * w, .80); v(-.80 * w, .80);      // the ear swells
      v(-.80 * w, .80); v(.80 * w, .80); v(0, 1);                                                             // and ends in a point
    }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3));
    at = new Float32Array(M * M * 4); how = new Float32Array(M * M * 4); col = new Float32Array(M * M * 3); cell = new Int32Array(M * M * 2).fill(1 << 30);
    const D = THREE.DynamicDrawUsage;
    g.setAttribute('aAt', A = new THREE.InstancedBufferAttribute(at, 4).setUsage(D));
    g.setAttribute('aHow', H = new THREE.InstancedBufferAttribute(how, 4).setUsage(D));
    g.instanceCount = M * M;
    mesh = new THREE.InstancedMesh(g, mat, M * M);
    mesh.instanceColor = K = new THREE.InstancedBufferAttribute(col, 3).setUsage(D);
    mesh.instanceMatrix.array.fill(0);
    for (let i = 0; i < M * M; i++) for (const k of [0, 5, 10, 15]) mesh.instanceMatrix.array[i * 16 + k] = 1;
    mesh.frustumCulled = false;
    mesh.receiveShadow = true;
    mesh.name = 'stalks';
    root.add(mesh);
    G_.uGrassR.value = set.r;
  }
  const f = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), C = [new THREE.Color(), new THREE.Color()];
  const field = (x, z, y) => (shape.field || standIn)(x, z, y);
  function fill(x, z) {
    const st = set.step, ix = Math.round(x / st), iz = Math.round(z / st);
    let ch = 0;
    for (let j = iz - (M >> 1), je = j + M; j < je; j++) for (let i = ix - (M >> 1), ie = i + M; i < ie; i++) {
      const q = (((j % M) + M) % M) * M + ((i % M) + M) % M;
      if (cell[q * 2] === i && cell[q * 2 + 1] === j) continue;
      cell[q * 2] = i; cell[q * 2 + 1] = j; ch++;
      const px = (i + hash(i, j) - .5) * st, pz = (j + hash(j, i + 5) - .5) * st, y = G.land.height(px, pz), w = field(px, pz, y), k = Math.round(w[0]), hi = HIGH[k] || 0, e = q * 4;
      let tall = hi * (.86 + .14 * hash(i + 3, j));
      if (w[3] < .7 || (pz < -9900 && pz > -20100 && y > 980)) tall = 0;
      const sunk = k === 1 ? tall : 0, near = k === 1 ? Math.min(1, Math.max(0, (w[3] - 8) / 6)) : 0;
      // where the soil is not sunk (the edge of the field) wheat stands on it, a little shorter
      at[e] = px; at[e + 1] = y - (k === 1 ? .70 * near : 0); at[e + 2] = pz; at[e + 3] = k === 1 ? .70 * near + .32 * (1 - near) + (tall - .74) * .4 * near : tall;
      void sunk;
      how[e] = hash(i, j + 9); how[e + 1] = (G.land.height(px + 1, pz) - y); how[e + 2] = (G.land.height(px, pz + 1) - y); how[e + 3] = k === 1 ? 1 : 0;
      const t = w[1], v = .82 + .36 * hash(i + 1, j + 2);
      if (k === 1) C[0].setRGB((.62 + .14 * t) * v, (.37 + .14 * t) * v, (.09 + .09 * t) * v);
      else if (k === 2) C[0].setRGB(.60 * v, .46 * v, .21 * v);
      else if (k === 9 && hash(i + 4, j + 6) < .34) C[0].setRGB(.66 * v, .05 * v, .02 * v);
      else C[0].setRGB((.15 + .08 * t) * v, (.215 + .03 * t) * v, .050 * v);
      col[q * 3] = C[0].r; col[q * 3 + 1] = C[0].g; col[q * 3 + 2] = C[0].b;
    }
    if (ch) A.needsUpdate = H.needsUpdate = K.needsUpdate = true;
    return ch;
  }
  return {
    root, u, make, get count() { return mesh ? mesh.geometry.instanceCount : 0; },
    reset() { cell?.fill(1 << 30); },
    draw() {
      const F = G.flight, on = !G.art.no.grass && F?.pos && F.agl < 70;
      root.visible = !!on;
      G_.uGrassOn.value = on ? 1 : 0;
      if (!on) return;
      if (!mesh) make(G.quality);
      f.copy(F.vel).setY(0);
      const v = f.length();
      if (v > .5) f.divideScalar(v); else f.set(0, 0, -1).applyQuaternion(F.quat).setY(0).normalize();
      c.copy(F.pos).addScaledVector(f, set.r * .30);
      G_.uGrassC.value.copy(c);
      if (fill(c.x, c.z)) { live = 0; for (let e = 3; e < at.length; e += 4) if (at[e] > 0) live++; }
      root.visible = live > 0;      // over water and rock nobody draws a thousand stalks of no height
      u.uBack.value.copy(f).negate();
      u.uFast.value = Math.min(1, v / 14);
      if (F.wings?.[0]) { u.uTipL.value.copy(F.wings[0]).lerp(F.pos, .25); u.uTipR.value.copy(F.wings[1]).lerp(F.pos, .25); }
      void n;
    },
  };
}
