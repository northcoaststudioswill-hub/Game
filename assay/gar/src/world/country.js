// The valley seen from outside itself. Canon: the white keep stands on its ridge over the valley, with snow peaks behind; from
// the top of it the valley lies under a sea of cloud; and from the island's vent stack he can see the ford, the dais and his own
// fire, a coal. So the same ground, river, wood and hills that the fights are on are set down under the keep and under the stack
// (ford.js, vista), and the keep is set on its ridge for the valley to look up at. Where the ridge is, and the towers, are ours.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from '../render/materials.js';
import { vnoise, fbm } from './terrain.js';

export const KEEP_AT = { x: 15, y: 36, z: -94 };   // where the top of the keep is, in the valley's own measure

// what the air does to a colour a long way off, worked out the way the fog is, so that far things end up the colour the fogged
// trees do. Used by the sky, the hills and the keep.
export const HAZE = { uHazeC: { value: new THREE.Color('#c3cfcf') }, uHazeK: { value: 0 } };
export const HAZE_SH = /* glsl */`uniform vec3 uHazeC; uniform float uHazeK;
  vec3 hazeCol(){ return linearToOutputTexel(vec4(uHazeC, 1.0)).rgb; }`;

// the rock it stands on: a hill of broken ledges, flat on top
export function crag(rTop, rBase, drop, seed = 3) {
  const N = 44, M = 9, P = [], I = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const a = (i % N) / N * Math.PI * 2, t = j / M, cx = Math.cos(a), cz = Math.sin(a);
    const n = fbm(cx * 2.2 + seed + t * 1.4, cz * 2.2 + t * 2.1) - 0.5, ledge = Math.floor(t * 4 + n * 1.2) / 4;
    const r = rTop + (rBase - rTop) * Math.pow(t, 1.35) * (1 + n * 0.9 * (j ? 1 : 0)), y = -drop * (t * 0.55 + Math.max(0, Math.min(1, ledge)) * 0.45);
    P.push(cx * r, y + (vnoise(cx * 9 + t * 7, cz * 9) - 0.5) * 1.6 * (j ? 1 : 0), cz * r);
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, a + 1, b, b, a + 1, b + 1); }
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = g.toNonIndexed(); g.computeVertexNormals();   /* flat faces: it is rock */
  return g;
}

// The keep as the valley sees it: one mesh, one draw, its own light and its own haze (the fog would have taken it).
export function farKeep() {
  const gs = [], add = (g, col, win = 0) => { const c = new THREE.Color(col); g = g.index ? g.toNonIndexed() : g; const m = g.attributes.position.count, D = new Float32Array(m * 4); for (let i = 0; i < m; i++) D.set([c.r, c.g, c.b, win], i * 4); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); g.setAttribute('col', new THREE.BufferAttribute(D, 4)); gs.push(g); };
  const box = (w, h, d, x, y, z, col, win) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); add(g, col, win); };
  const W = '#e9e3d4', S = '#cfc7b4', R = '#5f6f8c', G = '#d9a94a';
  add(crag(12, 38, 34).translate(0, -9.5, -2.5), '#77766c');
  box(16, 14, 15, 0, -7, -2.5, W); box(16.8, 0.7, 15.8, 0, 0, -2.5, S);
  for (let x = -7.6; x <= 7.7; x += 1.9) { box(1, 1.1, 0.7, x, 0.8, 5.2, W); box(1, 1.1, 0.7, x, 0.8, -10.2, W); }
  for (let z = -9; z <= 4.4; z += 1.9) for (const s of [-1, 1]) box(0.7, 1.1, 1, s * 8, 0.8, z, W);
  for (const [x, z, h] of [[-8, 5, 4.2], [8, 5, 4.2], [-8, -10, 7.5], [8, -10, 9.5]]) {
    const t = new THREE.CylinderGeometry(1.7, 2.0, 16 + h, 10); t.translate(x, h - (16 + h) / 2, z); add(t, W);
    const c = new THREE.CylinderGeometry(2.05, 2.05, 0.6, 10); c.translate(x, h, z); add(c, S);
    const k = new THREE.ConeGeometry(2.1, 3.6, 10); k.translate(x, h + 2.1, z); add(k, R); const f = new THREE.SphereGeometry(0.28, 6, 5); f.translate(x, h + 4.1, z); add(f, G);
    for (const y of [h - 2.4, h - 7]) box(0.5, 1.2, 0.2, x, y, z + 1.86, '#2a2620', 1);
  }
  for (let k = -2; k <= 2; k++) box(0.55, 1.5, 0.2, k * 2.6, -3.4, 5.02, '#2a2620', 1);
  box(9, 0.25, 3, 0, 5.4, -6.6, '#f4efe4'); for (const s of [-1, 1]) box(0.2, 5, 0.2, s * 4.2, 2.8, -6.6, G);   /* the canopy over her chair */
  const geo = mergeGeometries(gs, false), U = { uSunD: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color('#fff') }, uAmb: { value: new THREE.Color('#8090a0') }, uNight: { value: 0 }, uAir: { value: 0.3 }, ...HAZE };
  const mat = new THREE.ShaderMaterial({ fog: false, uniforms: U,
    vertexShader: 'attribute vec4 col; varying vec4 vC; varying vec3 vN, vP; void main(){ vC = col; vN = normal; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec4 vC; varying vec3 vN, vP; uniform vec3 uSunD, uSunC, uAmb; uniform float uNight, uAir; ${NOISE}${HAZE_SH}
      void main(){ vec3 n = normalize(vN); vec3 c = vC.rgb * (0.86 + gn(vP * 0.7) * 0.28);
        c = mix(c, vec3(0.2, 0.26, 0.13), step(vP.y, -9.0) * smoothstep(0.35, 0.75, n.y) * 0.8);   // grass on the ledges
        c *= uSunC * max(dot(n, uSunD), 0.0) + uAmb * (0.6 + 0.4 * n.y);
        c = mix(c, vec3(1.0, 0.62, 0.26) * 1.6, vC.a * uNight);
        #ifdef TONE_MAPPING
          c = toneMapping(c);
        #endif
        c = linearToOutputTexel(vec4(c, 1.0)).rgb;
        gl_FragColor = vec4(mix(c, hazeCol(), min(1.0, uAir + smoothstep(-12.0, -30.0, vP.y) * 0.35)), 1.0); }` });
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set(KEEP_AT.x, KEEP_AT.y, KEEP_AT.z); mesh.frustumCulled = true;
  mesh.userData.hour = (t, sunDir, k, night) => { U.uSunD.value.copy(sunDir); U.uSunC.value.set(t.col).multiplyScalar(t.I * 0.36); U.uAmb.value.set(t.sky).multiplyScalar(0.12 + t.hemi * 0.4); U.uNight.value = night ? 1 : 0; U.uAir.value = 1 - 0.74 * k; };
  return mesh;
}

// the sea of cloud under the keep: two sheets of it drifting, thick over the river and torn open here and there
export function cloudSea() {
  const g = new THREE.PlaneGeometry(520, 520, 1, 1); g.rotateX(-Math.PI / 2);
  const U = { uT: { value: 0 }, uLit: { value: new THREE.Color('#fff') }, uShade: { value: new THREE.Color('#aab') }, uThick: { value: 0.55 }, uSunXZ: { value: new THREE.Vector2(0.5, 0.5) }, ...HAZE };
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, uniforms: U,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 vP; uniform float uT, uThick; uniform vec3 uLit, uShade; uniform vec2 uSunXZ; ${NOISE}${HAZE_SH}
      float sea(vec2 q){ return gn(vec3(q * 0.022, uT * 0.02)) * 0.5 + gn(vec3(q * 0.055, uT * 0.03 + 4.0)) * 0.3 + gn(vec3(q * 0.15, 9.0)) * 0.2; }
      void main(){ vec2 q = vP.xz + vec2(uT * 0.7, uT * 0.25); float r = length(vP.xz), n = sea(q), m = sea(q + uSunXZ * 5.0);
        float a = smoothstep(1.0 - uThick - 0.12, 1.0 - uThick + 0.16, n) * smoothstep(13.0, 40.0, r);
        vec3 c = mix(uShade, uLit, clamp(0.55 + (n - m) * 3.6, 0.0, 1.0));
        #ifdef TONE_MAPPING
          c = toneMapping(c);
        #endif
        c = linearToOutputTexel(vec4(c, 1.0)).rgb; c = mix(c, hazeCol(), smoothstep(90.0, 240.0, r) * 0.7);
        gl_FragColor = vec4(c, a * 0.93 * (1.0 - smoothstep(225.0, 258.0, r))); }` });
  const mesh = new THREE.Mesh(g, mat); mesh.renderOrder = 1; mesh.frustumCulled = false;
  mesh.userData.hour = (t, sunDir, night) => { U.uLit.value.set(t.cloud).multiplyScalar(night ? 0.5 : 1.05); U.uShade.value.set(t.cloud).lerp(new THREE.Color(t.zen), 0.45).multiplyScalar(night ? 0.4 : 0.8); U.uSunXZ.value.set(sunDir.x, sunDir.z).normalize(); U.uThick.value = night ? 0.5 : 0.56; };
  mesh.userData.tick = (s) => { U.uT.value = s; };
  return mesh;
}
