/* RENDER: things in the air, made on request. FX[kind](game, uniforms, options) gives back an object to put in a group.
   They never touch the colour mask: they add light and leave alpha alone. */
import * as THREE from 'three';
const add = o => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, ...o });
function streaks(game, n, box, mat, seed) {
  const g = new THREE.InstancedBufferGeometry(), r = game.rng(seed), off = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (let i = 0; i < n; i++) { off[i * 4] = r.range(0, box[0]); off[i * 4 + 1] = r.range(0, box[1]); off[i * 4 + 2] = r.range(0, box[2]); off[i * 4 + 3] = r.next(); } g.setAttribute('off', new THREE.InstancedBufferAttribute(off, 4)); g.instanceCount = n;
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.userData.fx = true; return m;
}
const VERT = still => `attribute vec4 off; uniform float uTime; uniform vec3 box, at; varying float vA; varying vec2 vU;
void main(){ vec3 p = off.xyz; p.y -= uTime * ${still ? '0.' : '(8.5 + 2. * off.w)'}; p = mod(p - at + box * .5, box) - box * .5 + at; ${still ? 'if (p.y < .05) p.y = .05;' : 'p.y = max(p.y, -2.);'}
  vec4 v = viewMatrix * vec4(p, 1.); vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz; float d = -v.z; vec2 s = normalize(vec2(up.y, -up.x) + 1e-5); float len = ${still ? '.035 + .05 * off.w' : '.34 + .2 * off.w'}; v.xyz += up * position.y * len; v.xy += s * position.x * max(${still ? '.0035' : '.0022'}, d * .0006); vA = smoothstep(${still ? '.12, .5' : '.6, 1.6'}, d) * smoothstep(${still ? '16., 5.' : '22., 8.'}, d) * step(0., p.y); vU = position.xy; gl_Position = projectionMatrix * v; }`;
export const FX = {
  /* rain round the camera, falling on the world's clock: when the world slows, so does it */
  rain(game, U, o) { const box = o.box || [24, 12, 24], at = { value: new THREE.Vector3() }, m = add({ uniforms: { uTime: U.uTime, box: { value: new THREE.Vector3(...box) }, at }, vertexShader: VERT(false), fragmentShader: 'varying float vA; varying vec2 vU; void main(){ gl_FragColor = vec4(vec3(.055) * vA * max(0., 1. - abs(vU.x)), 0.); }' }), s = streaks(game, o.n || game.quality.cfg.rain, box, m, 'fx.rain'); s.onBeforeRender = (r, sc, cam) => at.value.setFromMatrixPosition(cam.matrixWorld); return s; },
  /* the same rain, stopped: each drop hangs, and the nearest slide past your face as you walk */
  drops(game, U, o) { const box = o.box || [14, 5, 14], at = { value: new THREE.Vector3() }, m = add({ uniforms: { uTime: U.uTime, box: { value: new THREE.Vector3(...box) }, at }, vertexShader: VERT(true), fragmentShader: 'varying float vA; varying vec2 vU; void main(){ float e = max(0., 1. - abs(vU.x)); gl_FragColor = vec4(vec3(.32) * vA * e * e, 0.); }' }), s = streaks(game, o.n || game.quality.cfg.drops, box, m, 'fx.drops'); s.onBeforeRender = (r, sc, cam) => { at.value.setFromMatrixPosition(cam.matrixWorld); at.value.y = 2.5; }; return s; }
};
