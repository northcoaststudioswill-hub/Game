// sky.js (tull): the sky, the sun, the fog, the brine and the hours. Sky dome and water began as Hollis's.
// Rule: you can always read the ground. Night is a colour, not an absence: ringlight is strong, shadows stay open.
import * as THREE from 'three';
import { G, clamp, on } from './state.js';
import { SUN, WATER } from './world-ground.js';
import * as storm from './storm.js';

const sv = `vec3(${SUN.x.toFixed(3)}, ${SUN.y.toFixed(3)}, ${SUN.z.toFixed(3)})`, C = THREE.ShaderChunk;
// one fog for every material: thins with height, warms towards the sun, mixed before tone mapping so it meets the sky exactly
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vFogW; uniform float fogNear, fogFar;\n#endif';
C.fog_fragment = '';
if (!C.tonemapping_fragment.includes('vFogW')) C.tonemapping_fragment = `#ifdef USE_FOG
float fD = length(vFogW), fY = max(0., vFogW.y + cameraPosition.y); vec3 fV = vFogW / max(fD, .001);
float fA = 1. - exp(-max(0., fD - 14.) / fogFar * (.24 + .76 * exp(-fY / 46.)));
vec3 fC = fogColor * (1. + fogNear * vec3(1.05, .72, .36) * pow(max(0., dot(fV, normalize(${sv} * vec3(1., .5, 1.)))), 5.)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fC, fA);
#endif
` + C.tonemapping_fragment;
const NOISE = 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';

const col = h => new THREE.Color(h);
// day fraction | zenith, horizon (= fog), sun colour, sun strength | sky light, ground light, ambient | sun glow, fog distance
const ST = ['#2c3a42', '#59666d', '#ffdfb8', storm.LOOK.sunPower, '#9fb0b6', '#4a4842', storm.LOOK.hemi, .35, storm.LOOK.fogFar], KEY = [
  [0, ...ST], [1, ...ST],
].map(k => k.map(v => typeof v === 'string' ? col(v) : v));
export const cur = { zen: col('#000'), hor: col('#000'), sun: col('#000'), up: col('#000'), dn: col('#000'), power: 1, night: 0 };
let sun, hemi, sky, water, last = -1, t = 0; const glows = [], pts = [];
/** warm or cold point light requests {x,y,z,i,color}; only the three nearest the player are real lights */
export const addGlow = g => { glows.push(g); return g; };
export const removeGlow = g => { const i = glows.indexOf(g); if (i >= 0) glows.splice(i, 1); };

export function init() {
  if (sky) return; const R = G.renderer, S = G.scene;
  R.toneMapping = THREE.NoToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  S.background = null; S.fog = new THREE.Fog('#c0ccc4', .7, 230);
  hemi = new THREE.HemisphereLight('#fff', '#888', 1); sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  S.add(hemi, sun, sun.target); for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ff9a4c', 0, 17, 1.6); pts.push(p); S.add(p); }
  storm.bakeSky(R); sky = makeSky(S); S.environment = storm.environment(R, sky); water = makeWater(S); on('quality', () => { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; });
  light(G.day ?? .3); update(0);
}
function light(d) {
  d = ((d % 1) + 1) % 1; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= d) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((d - a[0]) / (b[0] - a[0]), 0, 1), L = (n, o) => o.copy(a[n]).lerp(b[n], k), F = n => a[n] + (b[n] - a[n]) * k;
  L(1, cur.zen); L(2, cur.hor); L(3, cur.sun); L(5, cur.up); L(6, cur.dn); cur.power = F(4); cur.night = 0;
  sun.color.copy(cur.sun); sun.intensity = F(4); hemi.color.copy(cur.up); hemi.groundColor.copy(cur.dn); hemi.intensity = F(7); G.scene.fog.color.copy(cur.hor); G.scene.fog.near = F(8); G.scene.fog.far = F(9);
  water.material.uniforms.glow.value = F(8);
}
export function update(dt) {
  t += dt; if (Math.abs((G.day ?? .3) - last) > .0004) { last = G.day ?? .3; light(last); }
  const f = G.player || { x: 0, z: 140 }, q = 60 / sun.shadow.mapSize.x * 8, fx = Math.round(f.x / q) * q, fz = Math.round(f.z / q) * q;
  sun.target.position.set(fx, 0, fz); sun.position.copy(SUN).multiplyScalar(95).add(sun.target.position); water.material.uniforms.t.value = t;
  for (let i = glows.length - 1; i >= 0; i--) { const g = glows[i]; if (g.root?.parent) g.seen = true; else if (g.root && g.seen) glows.splice(i, 1); }
  const k = g => (g.i > 0 ? 0 : 1e4) + Math.hypot(g.x - f.x, g.z - f.z); if (glows.length > 1) glows.sort((a, b) => k(a) - k(b));
  pts.forEach((p, i) => { const g = glows[i]; if (!g || k(g) > 46) { p.intensity *= .85; return; } p.position.set(g.x, g.y, g.z); p.color.set(g.color || '#ff9a4c'); p.intensity += (g.i * 1.4 * (.95 + .05 * Math.sin(t * 9 + i * 4)) - p.intensity) * Math.min(1, dt * 8 + .02); });
}

function makeSky(scene) {
  const m = storm.skyMat();
  const o = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), m); o.renderOrder = -10; o.frustumCulled = false; scene.add(o); return o;
}
function makeWater(scene) {
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), tRef: storm.U.tRef, uRM: storm.U.uRM, uRY: storm.U.uRY, uRef: storm.U.uRef, t: { value: 0 }, hor: { value: cur.hor }, zen: { value: cur.zen }, sc: { value: cur.sun }, glow: { value: 0 } },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 p; void main(){ p = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
varying vec3 p; uniform float t, glow, uRY, uRef; uniform vec3 hor, zen, sc; uniform sampler2D tRef; uniform mat4 uRM; ${NOISE}
void main(){ vec3 V = normalize(cameraPosition - p); vec2 q = p.xz; float a = n(q * .9 + t * .3) + n(q * 2.3 - t * .4) * .5, b = n(q.yx * .9 - t * .25 + 9.) + n(q.yx * 2.1 + t * .35) * .5; vec3 N = normalize(vec3((a - .75) * .13, 1., (b - .75) * .13)); float f = .06 + .94 * pow(1. - max(dot(V, N), 0.), 4.); vec3 r = reflect(-V, N); vec3 s = mix(hor, zen, 1. - exp(-max(r.y, 0.) * 3.)); float sp = pow(max(dot(r, ${sv}), 0.), 260.); if (uRef > .5) { vec4 rq = uRM * vec4(p.x + N.x * 3., uRY, p.z + N.z * 3., 1.); s = texture2D(tRef, clamp(rq.xy / rq.w, .002, .998)).rgb; } float foam = smoothstep(1.02, 1.22, n(q * vec2(.35, 1.3) + t * vec2(.2, -.9)) * .8 + n(q * 3.1) * .5); s += foam * .25; gl_FragColor = vec4(mix(vec3(.018, .034, .038), s, clamp(f * 1.3, 0., 1.)) + sc * sp * (glow + .3) * 3., .8 + .2 * f);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); g.translate(0, WATER, 0); const o = new THREE.Mesh(g, m); o.name = 'brine'; scene.add(o); return o;
}
