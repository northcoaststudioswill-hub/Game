// The air of a day: what drifts through it, and the wind made visible. (Vera)  Two small drawings, everything moves in the shader.
import * as THREE from 'three';
import { U } from './light.js';

// what drifts: [how many, kind 0 leaf 1 bubble 2 paper, colours, size, own speed upwards]
const DRIFT = {
  wash: { n: 90, kind: 1, cols: ['#ffffff', '#ffffff', '#dff4f2'], size: .30, up: .55, box: [46, 13, 40] },
  wind: { n: 110, kind: 0, cols: ['#f58a34', '#f9c22e', '#1d7078', '#e2683c'], size: .20, up: 0, box: [56, 12, 44] },
  regatta: { n: 26, kind: 0, cols: ['#ffffff'], size: .14, up: .1, box: [50, 12, 40] },
  carnival: { n: 190, kind: 2, cols: ['#f9c22e', '#f0745a', '#8fcfe0', '#ffffff', '#a9dcc3'], size: .15, up: -.9, box: [48, 14, 40] },
};

export function createAir(G) {
  const root = new THREE.Group();
  root.name = 'air';
  G.scene.add(root);
  const u = { ...U, uMid: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(50, 12, 40) }, uUp: { value: 0 }, uDrift: { value: new THREE.Vector3() } };

  // ---- leaves, bubbles, paper: a box of them round the two, wrapping, so there are always enough and never more
  const MAX = 200, dg = new THREE.InstancedBufferGeometry(), seed = new Float32Array(MAX * 4), col = new Float32Array(MAX * 4);
  dg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  const aS = new THREE.InstancedBufferAttribute(seed, 4), aC = new THREE.InstancedBufferAttribute(col, 4);
  dg.setAttribute('aS', aS);
  dg.setAttribute('aC', aC);
  const drift = new THREE.Mesh(dg, new THREE.ShaderMaterial({
    fog: false, side: THREE.DoubleSide, uniforms: { ...u, uKind: { value: 0 }, uSize: { value: .2 } },
    vertexShader: /* glsl */`
attribute vec4 aS, aC;
uniform vec3 uMid, uBox, uDrift;
uniform float uTime, uSize, uUp;
uniform int uKind;
varying vec2 q;
varying vec4 c;
void main() {
  q = position.xy;
  c = aC;
  float k = .7 + .6 * aS.w;
  vec3 p = aS.xyz * uBox + uDrift * k;
  p += vec3(sin(uTime * 1.3 * k + aS.x * 40.), sin(uTime * 1.9 + aS.y * 40.) * .7, cos(uTime * 1.1 + aS.z * 40.)) * .8;
  p.y += uTime * uUp * k;
  p = uMid + (fract((p - uMid) / uBox) - .5) * uBox;
  p.y += uBox.y * .42;
  float edge = max(abs(p.x - uMid.x) / uBox.x, abs(p.z - uMid.z) / uBox.z);
  float s = uSize * k * smoothstep(.5, .44, edge);
  vec4 e;
  if (uKind == 1) {
    e = viewMatrix * vec4(p, 1.);
    e.xy += q * s;
  } else {
    float a = uTime * (4. + 3. * aS.w) + aS.x * 30., b = uTime * 2.7 + aS.y * 30.;
    vec3 r = vec3(cos(a), sin(a) * .6, sin(b) * .5), t = vec3(-sin(a) * .3, .5 * cos(b), 1.);
    e = viewMatrix * vec4(p + (r * q.x + t * q.y * .55) * s, 1.);
  }
  gl_Position = projectionMatrix * e;
}`,
    fragmentShader: /* glsl */`
varying vec2 q;
varying vec4 c;
uniform int uKind;
uniform vec3 uPaper;
void main() {
  float r = length(q);
  if (uKind == 1) {
    float shine = step(length(q - vec2(-.38, .42)), .20);
    if (r > 1. || (r < .84 && shine < .5)) discard;
  } else if (uKind == 0 && abs(q.x) + abs(q.y) * (1. + .4 * q.x) > 1.) discard;
  gl_FragColor = vec4(c.rgb * uPaper, 1.);
  #include <colorspace_fragment>
}`,
  }));
  drift.frustumCulled = false;
  drift.name = 'drift';

  // ---- the wind as a poster paints it: white strokes that run, and now and then one that curls
  const N = 44, SEG = 84, wg = new THREE.InstancedBufferGeometry(), pos = [], idx = [], ws = new Float32Array(N * 4);
  for (let i = 0; i <= SEG; i++) pos.push(i / SEG, -1, 0, i / SEG, 1, 0);
  for (let i = 0; i < SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  wg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  wg.setIndex(idx);
  for (let i = 0; i < N; i++) { const r = k => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); }; ws.set([r(1), r(2), r(3), r(4)], i * 4); }
  wg.setAttribute('aS', new THREE.InstancedBufferAttribute(ws, 4));
  wg.instanceCount = N;
  const wind = new THREE.Mesh(wg, new THREE.ShaderMaterial({
    fog: false, side: THREE.DoubleSide, uniforms: u,
    vertexShader: /* glsl */`
attribute vec4 aS;
uniform vec3 uMid;
uniform vec4 uWind;
uniform float uTime;
varying float t;
varying float life;
vec3 way(float x, float L, float curl) {
  // a long lazy wave; the curling ones end in a loop
  vec2 p = vec2(x * L, sin(x * 5. + aS.x * 9.) * .5);
  float k = max(0., x - .62) / .38 * curl;
  float a = k * 6.6;
  p = mix(p, vec2(.62 * L + sin(a) * 1.5 + k * 1.4, sin(3.1 + aS.x * 9.) * .5 + 1.5 - cos(a) * 1.5), step(.001, k));
  return vec3(p, 0.);
}
void main() {
  float T = uTime * (.55 + .25 * aS.w) + aS.w * 7., n = floor(T);
  life = fract(T);
  t = position.x;
  vec3 h = fract(vec3(aS.x + n * .618, aS.y + n * .414, aS.z + n * .732)), dir = normalize(vec3(uWind.x, 0., uWind.y) + vec3(1e-4, 0., 0.));
  float L = 7. + 7. * aS.w, curl = step(.66, fract(aS.y * 7. + n * .37));
  vec3 at = uMid + vec3((h.x - .5) * 40., .8 + h.y * 9., (h.z - .5) * 30.) + dir * (life - .5) * 9.;
  vec3 a = way(t, L, curl), b = way(t + .01, L, curl);
  vec2 d = normalize(b.xy - a.xy);
  vec3 p = at + dir * a.x + vec3(0., a.y, 0.);
  vec4 e = viewMatrix * vec4(p, 1.), f = viewMatrix * vec4(p + dir * d.x + vec3(0., d.y, 0.), 1.);
  vec2 s = normalize(f.xy - e.xy + 1e-5);
  float w = .055 * sin(t * 3.1416) * smoothstep(.15, .6, uWind.z);
  e.xy += vec2(-s.y, s.x) * position.y * max(w, -e.z * .0016 * step(.02, w));
  gl_Position = projectionMatrix * e;
}`,
    fragmentShader: /* glsl */`
varying float t;
varying float life;
void main() {
  // it is drawn from the front and vanishes from the back, never faded
  float head = life * 1.7, tail = life * 1.7 - .62;
  if (t > head || t < tail) discard;
  gl_FragColor = vec4(1., 1., 1., 1.);
}`,
  }));
  wind.frustumCulled = false;
  wind.name = 'wind';
  root.add(drift, wind);

  const C = new THREE.Color();
  return {
    root,
    levelStart(day) {
      const d = DRIFT[day];
      drift.visible = !!d;
      wind.visible = day === 'wind';
      u.uDrift.value.set(0, 0, 0);
      if (!d) return;
      const m = drift.material.uniforms;
      m.uKind.value = d.kind;
      m.uSize.value = d.size;
      u.uUp.value = d.up;
      u.uBox.value.set(...d.box);
      for (let i = 0; i < d.n; i++) {
        const r = k => { const x = Math.sin(i * 91.7 + k * 47.3) * 9631.7; return x - Math.floor(x); };
        seed.set([r(1), r(2), r(3), r(4)], i * 4);
        C.set(d.cols[i % d.cols.length]);
        col.set([C.r, C.g, C.b, 1], i * 4);
      }
      aS.needsUpdate = aC.needsUpdate = true;
      dg.instanceCount = d.n;
    },
    frame(dt, w) {
      if (!drift.visible && !wind.visible) return;
      if (G.duo?.mid) u.uMid.value.lerp(G.duo.mid, Math.min(1, dt * 4 + .02));
      u.uDrift.value.addScaledVector(w, dt);
      u.uDrift.value.y = 0;
    },
    snap() { if (G.duo?.mid) u.uMid.value.copy(G.duo.mid); },
  };
}
