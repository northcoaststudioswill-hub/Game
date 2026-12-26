// sky.js (tull): the sky, the sun, the fog, the brine and the hours. Sky dome and water began as Hollis's.
// Rule: you can always read the ground. Night is a colour, not an absence: ringlight is strong, shadows stay open.
import * as THREE from 'three';
import { G, clamp, on } from './state.js';
import { SUN, WATER } from './world-ground.js';
import { LOOK, shade, stamp } from './look.js';
import * as pbr from './pbr.js';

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

const col = h => new THREE.Color(h), SUN0 = SUN.clone();
// day fraction | zenith, horizon (= fog), sun colour, sun strength | sky light, ground light, ambient | sun glow, fog distance
const KEY = [
  [0, '#5488a4', '#ecc39a', '#ffc083', 4.3, '#bccfd6', '#9a8468', 1.35, 0.8, 520], [.14, '#3f8cb8', '#bcd6d6', '#ffe4ba', 5.0, '#bdd8e2', '#a08e70', 1.38, .45, 640], [.46, '#3a84b4', '#c2d6d0', '#ffdcab', 5.0, '#bcd4e0', '#a08c70', 1.38, .45, 640],
  [.6, '#46708c', '#f0a571', '#ffa862', 4.4, '#b4bcc6', '#8e745c', 1.3, .95, 480], [.68, '#2a4a70', '#b58692', '#ee9c96', 2.8, '#8fa4c6', '#665e70', 1.45, .6, 420],
  [.76, '#122c4a', '#355a7c', '#a4ccf6', 2.7, '#7399c8', '#43526c', 1.55, .12, 380], [.93, '#122c4a', '#3c6284', '#a4ccf6', 2.7, '#7399c8', '#43526c', 1.55, .12, 380], [1, '#5488a4', '#ecc39a', '#ffc083', 4.3, '#bccfd6', '#9a8468', 1.35, 0.8, 520],
].map(k => k.map(v => typeof v === 'string' ? col(v) : v));
export const cur = { zen: col('#000'), hor: col('#000'), sun: col('#000'), up: col('#000'), dn: col('#000'), fog: col('#000'), power: 1, night: 0 };
const K = { zen: cur.zen, hor: cur.hor, sun: cur.sun, up: cur.up, dn: cur.dn, fog: cur.fog, power: 0, amb: 0, glow: 0, dist: 0 };
/** what post.js needs: fog colour, distance, glow; next = physically based lighting is on */
export const air = K, mode = { next: false };
let sun, hemi, sky, water, last = -1, seen = -1, t = 0; const glows = [], pts = [];
/** warm or cold point light requests {x,y,z,i,color}; only the three nearest the player are real lights */
export const addGlow = g => { glows.push(g); return g; };
export const removeGlow = g => { const i = glows.indexOf(g); if (i >= 0) glows.splice(i, 1); };

export function init() {
  if (sky) return; const R = G.renderer, S = G.scene;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.04; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  S.background = null; S.fog = new THREE.Fog('#c0ccc4', .7, 230);
  hemi = new THREE.HemisphereLight('#fff', '#888', 1); sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 190 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
  S.add(hemi, sun, sun.target); for (let i = 0; i < 3; i++) { const p = new THREE.PointLight('#ff9a4c', 0, 17, 1.6); pts.push(p); S.add(p); }
  sky = makeSky(S); water = makeWater(S); on('quality', () => { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; });
  light(G.day ?? .3); update(0);
}
function light(d) {
  d = ((d % 1) + 1) % 1; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= d) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((d - a[0]) / (b[0] - a[0]), 0, 1), L = (n, o) => o.copy(a[n]).lerp(b[n], k), F = n => a[n] + (b[n] - a[n]) * k;
  L(1, cur.zen); L(2, cur.hor); L(3, cur.sun); L(5, cur.up); L(6, cur.dn); K.power = F(4); K.amb = F(7); K.glow = F(8); K.dist = F(9); shade(d, K); cur.power = K.power; cur.night = clamp((d - .64) / .1, 0, 1) * (1 - clamp((d - .93) / .07, 0, 1));
  sun.color.copy(cur.sun); sun.intensity = K.power; hemi.color.copy(cur.up); hemi.groundColor.copy(cur.dn); hemi.intensity = K.amb * (mode.next ? .42 : 1); if (G.scene.fog) { G.scene.fog.color.copy(cur.fog); G.scene.fog.near = SUN.distanceTo(SUN0) < .1 ? K.glow : 0; G.scene.fog.far = K.dist; }
  if (!mode.next) G.renderer.toneMappingExposure = LOOK.grade.exposure; const U = sky.material.uniforms; U.glow.value = water.material.uniforms.glow.value = K.glow; U.night.value = cur.night; U.cloud.value = LOOK.sky.cloud;
}
/** Low draws with one sun and fog in the materials; above it the cascades and post.js take over */
export function setNext(on) { mode.next = on; sun.visible = !on; G.scene.fog = on ? null : new THREE.Fog('#c0ccc4', .7, 230); last = -1; light(G.day ?? .3); }
/** just before drawing, with the camera where it will be */
export function aim() { pbr.light(cur.sun, K.power, sky, cur.dn, G.day ?? .3, stamp.n); }
export function update(dt) {
  t += dt; if (Math.abs((G.day ?? .3) - last) > .0004 || seen !== stamp.n) { seen = stamp.n; last = G.day ?? .3; light(last); }
  const f = G.player || { x: 0, z: 140 }, q = 60 / sun.shadow.mapSize.x * 8, fx = Math.round(f.x / q) * q, fz = Math.round(f.z / q) * q;
  sun.target.position.set(fx, 0, fz); sun.position.copy(SUN).multiplyScalar(95).add(sun.target.position); sky.material.uniforms.t.value = water.material.uniforms.t.value = t;
  for (let i = glows.length - 1; i >= 0; i--) { const g = glows[i]; if (g.root?.parent) g.seen = true; else if (g.root && g.seen) glows.splice(i, 1); }
  const k = g => (g.i > 0 ? 0 : 1e4) + Math.hypot(g.x - f.x, g.z - f.z); if (glows.length > 1) glows.sort((a, b) => k(a) - k(b));
  pts.forEach((p, i) => { const g = glows[i]; if (!g || k(g) > 46) { p.intensity *= .85; return; } p.position.set(g.x, g.y, g.z); p.color.set(g.color || '#ff9a4c'); p.intensity += (g.i * 1.4 * (.95 + .05 * Math.sin(t * 9 + i * 4)) - p.intensity) * Math.min(1, dt * 8 + .02); });
}

function makeSky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { zen: { value: cur.zen }, hor: { value: cur.hor }, sc: { value: cur.sun }, glow: { value: 0 }, night: { value: 0 }, t: { value: 0 }, uS: { value: SUN }, cloud: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 uS; uniform float cloud; uniform vec3 zen, hor, sc; uniform float glow, night, t; ${NOISE}
void main(){ vec3 v = normalize(d), S = uS; float y = max(v.y, 0.), a = atan(v.x, v.z); vec3 c = mix(hor, zen, pow(1. - exp(-y * 3.4), 1.1)); float s = max(0., dot(v, normalize(S * vec3(1., .5, 1.))));
c *= 1. + glow * vec3(1.05, .72, .36) * pow(s, 5.) * exp(-y * 2.2);
// long torn cloud streets, lit from the sun side
vec2 cp = v.xz / (y + .16); cp = mat2(.8, .6, -.6, .8) * cp; float w = n(cp * .5 + 7.); float cl = n(vec2(cp.x * .55 + t * .006, cp.y * 1.9) + w) * .6 + n(vec2(cp.x * 1.5 - t * .01, cp.y * 5.2) + w * 2.) * .4; float cm = min(1.3, cloud) * smoothstep(.48 - .2 * max(0., cloud - 1.), .78 - .12 * max(0., cloud - 1.), cl) * smoothstep(.02, .1, y) * smoothstep(.75, .2, y); c = mix(c, c * 1.12 + sc * (.10 + .30 * pow(s, 3.)) * (1. - night * .8), cm * .75); c = mix(c, c * .88, smoothstep(.42, .12, cl) * smoothstep(.02, .14, y) * .35);
float k = dot(v, S); c += sc * glow * (smoothstep(.99935, .9996, k) * 5. + pow(max(k, 0.), 420.) * .8) + sc * night * smoothstep(.9990, .9993, k) * 1.1;
vec3 ax = normalize(vec3(.46, .5, -.73)); float r = dot(v, ax) - .2, bw = .016 * (.75 + .25 * n(vec2(a * 9., 1.))); float band = smoothstep(bw, bw * .8, abs(r)); vec3 e = normalize(cross(ax, vec3(0., 1., 0.))); float th = atan(dot(v, cross(ax, e)), dot(v, e)); float gap = smoothstep(.0, .012, abs(th + 1.32) - .1 - .03 * n(vec2(r * 500., 3.))) * smoothstep(.0, .008, abs(th + .62) - .02); float seg = .72 + .28 * step(.12, fract(th * 26.)); vec3 rc = mix(vec3(.88, .90, .86), vec3(.72, .9, 1.), night) * (.45 + .55 * smoothstep(-bw, bw, r)) * seg;
c = mix(c, mix(c, rc, .5 + .4 * night), band * gap * smoothstep(.03, .3, y)); c += band * gap * step(.93, h(floor(vec2(th * 160., r * 260.)))) * night * vec3(.5, .9, .95);
if (night > .01) { vec2 g = vec2(a * 90., v.y * 120.); float st = h(floor(g)); c += step(.9965, st) * smoothstep(.5, .1, length(fract(g) - .5)) * night * smoothstep(.05, .3, y) * (.5 + .5 * sin(t * 2. + st * 900.)); }
gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), m); o.renderOrder = -10; o.frustumCulled = false; scene.add(o); return o;
}
function makeWater(scene) {
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: { value: 0 }, hor: { value: cur.hor }, zen: { value: cur.zen }, sc: { value: cur.sun }, glow: { value: 0 }, uS: { value: SUN } },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 p; void main(){ p = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
varying vec3 p; uniform vec3 uS; uniform float t, glow; uniform vec3 hor, zen, sc; ${NOISE}
void main(){ vec3 V = normalize(cameraPosition - p); vec2 q = p.xz; float a = n(q * .9 + t * .3) + n(q * 2.3 - t * .4) * .5, b = n(q.yx * .9 - t * .25 + 9.) + n(q.yx * 2.1 + t * .35) * .5; vec3 N = normalize(vec3((a - .75) * .13, 1., (b - .75) * .13)); float f = .06 + .94 * pow(1. - max(dot(V, N), 0.), 4.); vec3 r = reflect(-V, N); vec3 s = mix(hor, zen, 1. - exp(-max(r.y, 0.) * 3.)); float sp = pow(max(dot(r, uS), 0.), 260.); gl_FragColor = vec4(mix(vec3(.03, .115, .12), s, f) + sc * sp * (glow + .3) * 3., .8 + .2 * f);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); g.translate(0, WATER, 0); const o = new THREE.Mesh(g, m); o.name = 'brine'; scene.add(o); return o;
}
