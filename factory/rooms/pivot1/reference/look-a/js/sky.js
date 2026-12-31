// sky.js (tull): the sky, the sun, the fog, the brine and the hours. Sky dome and water began as Hollis's.
// Rule: you can always read the ground. Night is a colour, not an absence: ringlight is strong, shadows stay open.
import * as THREE from 'three';
import { G, clamp, on } from './state.js';
import { bakeEnv } from './art.js';
import { SUN, WATER } from './world-ground.js';

const sv = `vec3(${SUN.x.toFixed(3)}, ${SUN.y.toFixed(3)}, ${SUN.z.toFixed(3)})`, C = THREE.ShaderChunk;
// one fog for every material: thins with height, warms towards the sun, mixed before tone mapping so it meets the sky exactly
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vFogW; uniform float fogNear, fogFar;\n#endif';
C.fog_fragment = '';
if (!C.tonemapping_fragment.includes('vFogW')) C.tonemapping_fragment = `#ifdef USE_FOG
float fD = length(vFogW), fY = max(0., vFogW.y + cameraPosition.y); vec3 fV = vFogW / max(fD, .001);
float fA = 1. - exp(-max(0., fD - 14.) / fogFar * (.24 + .76 * exp(-fY / 46.)));
vec3 fC = fogColor * (1. + fogNear * vec3(1.9, .75, .10) * pow(max(0., dot(fV, normalize(${sv} * vec3(1., .5, 1.)))), 5.)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fC, fA);
#endif
` + C.tonemapping_fragment;
const NOISE = 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';

const col = h => new THREE.Color(h);
// day fraction | zenith, horizon (= fog), sun colour, sun strength | sky light, ground light, ambient | sun glow, fog distance
const KEY = [ // last light, all day long
  [0, '#2a4258', '#a06a66', '#ff8a45', 5.2, '#000000', '#000000', 0, .5, 560], [1, '#2a4258', '#a06a66', '#ff8a45', 5.2, '#000000', '#000000', 0, .5, 560],
].map(k => k.map(v => typeof v === 'string' ? col(v) : v));
export const cur = { zen: col('#000'), hor: col('#000'), sun: col('#000'), up: col('#000'), dn: col('#000'), power: 1, night: 0 };
let sun, hemi, sky, water, last = -1, t = 0; const glows = [], pts = [];
/** warm or cold point light requests {x,y,z,i,color}; only the three nearest the player are real lights */
export const addGlow = g => { glows.push(g); return g; };
export const removeGlow = g => { const i = glows.indexOf(g); if (i >= 0) glows.splice(i, 1); };

export function init() {
  if (sky) return; const R = G.renderer, S = G.scene;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .82; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  S.background = null; S.fog = new THREE.Fog('#c0ccc4', .7, 230);
  hemi = new THREE.HemisphereLight('#fff', '#888', 1); sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 190 }); sun.shadow.bias = -.0009; sun.shadow.normalBias = .05;
  S.add(hemi, sun, sun.target); for (let i = 0; i < 7; i++) { const p = new THREE.PointLight('#ff9a4c', 0, 19, 1.7); pts.push(p); S.add(p); }
  sky = makeSky(S); water = makeWater(S); water.visible = false; bakeEnv(sky); on('quality', () => { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; });
  light(G.day ?? .3); update(0);
}
function light(d) {
  d = ((d % 1) + 1) % 1; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= d) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((d - a[0]) / (b[0] - a[0]), 0, 1), L = (n, o) => o.copy(a[n]).lerp(b[n], k), F = n => a[n] + (b[n] - a[n]) * k;
  L(1, cur.zen); L(2, cur.hor); L(3, cur.sun); L(5, cur.up); L(6, cur.dn); cur.power = F(4); cur.night = 0;
  sun.color.copy(cur.sun); sun.intensity = F(4); hemi.color.copy(cur.up); hemi.groundColor.copy(cur.dn); hemi.intensity = F(7); G.scene.fog.color.copy(cur.hor); G.scene.fog.near = F(8); G.scene.fog.far = F(9);
  const U = sky.material.uniforms; U.glow.value = water.material.uniforms.glow.value = F(8); U.night.value = cur.night;
}
export function update(dt) {
  t += dt; if (Math.abs((G.day ?? .3) - last) > .0004) { last = G.day ?? .3; light(last); }
  const f = G.player || { x: 0, z: 140 }, q = 60 / sun.shadow.mapSize.x * 8, fx = Math.round(f.x / q) * q, fz = Math.round(f.z / q) * q;
  sun.target.position.set(fx, 0, fz); sun.position.copy(SUN).multiplyScalar(95).add(sun.target.position); sky.material.uniforms.t.value = water.material.uniforms.t.value = t;
  for (let i = glows.length - 1; i >= 0; i--) { const g = glows[i]; if (g.root?.parent) g.seen = true; else if (g.root && g.seen) glows.splice(i, 1); }
  const k = g => (g.i > 0 ? 0 : 1e4) + Math.hypot(g.x - f.x, g.z - f.z); if (glows.length > 1) glows.sort((a, b) => k(a) - k(b));
  pts.forEach((p, i) => { const g = glows[i]; if (!g || k(g) > 46) { p.intensity *= .85; return; } p.position.set(g.x, g.y, g.z); p.color.set(g.color || '#ff9a4c'); p.intensity += (g.i * 1.4 * (.95 + .05 * Math.sin(t * 9 + i * 4)) - p.intensity) * Math.min(1, dt * 8 + .02); });
}

function makeSky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { zen: { value: cur.zen }, hor: { value: cur.hor }, sc: { value: cur.sun }, glow: { value: 0 }, night: { value: 0 }, t: { value: 0 }, disc: { value: 1 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 zen, hor, sc; uniform float glow, night, t; ${NOISE}
uniform float disc; float fb(vec2 p){ float a = 0., w = .5; for (int i = 0; i < 5; i++) { a += w * n(p); p = mat2(.8, .6, -.6, .8) * p * 2.07 + 3.1; w *= .5; } return a; }
void main(){ vec3 v = normalize(d), S = ${sv}; float dim = v.y < 0. ? .62 : 1.; v.y = abs(v.y); float y = v.y, s = max(0., dot(v, S)), az = .5 + .5 * dot(normalize(v.xz + 1e-5), normalize(S.xz));
// air: apricot where the sun sits, rose beside it, violet shadow of the world behind you
vec3 ho = mix(vec3(.17, .16, .26), vec3(.62, .27, .19), smoothstep(.15, .85, az)); ho = mix(ho, vec3(.95, .40, .15), pow(az, 9.)); vec3 md = mix(vec3(.10, .125, .22), vec3(.33, .22, .27), az * az); vec3 ze = vec3(.030, .068, .115);
vec3 c = mix(ho, md, 1. - exp(-y * 7.)); c = mix(c, ze, 1. - exp(-y * 2.1)); c += vec3(1., .42, .13) * pow(s, 14.) * .30 + vec3(1., .55, .22) * pow(s, 130.) * 1.0;
// the ring, seen from under it: an arch the water closes into a circle
vec3 ax = normalize(vec3(-.115, -.335, -.94)); float r = dot(v, ax) - .752, bw = .0135; float rb = smoothstep(-bw, -bw * .9, r) * smoothstep(bw, bw * .9, r), k = (r / bw) * .5 + .5; float bands = .45 + .55 * n(vec2(k * 17., 2.)) - .5 * smoothstep(.05, .0, abs(k - .62)) - .3 * smoothstep(.03, .0, abs(k - .28)); vec3 e = normalize(cross(ax, vec3(0., 1., 0.))); float th = atan(dot(v, cross(e, ax)), dot(v, e)); c += vec3(.95, .80, .66) * rb * max(bands, 0.) * .42 * smoothstep(.015, .16, y) * smoothstep(.55, 1.15, th) * (.5 + .5 * smoothstep(1.1, 2., th));
vec2 g = vec2(atan(v.x, v.z) * 130., y * 170.); float st = h(floor(g)); c += step(.9972, st) * smoothstep(.42, .05, length(fract(g) - .5)) * smoothstep(.22, .6, y) * vec3(.6, .7, .8) * (.4 + .6 * h(floor(g) + 5.));
// long high cloud, lit from below
vec2 cp = v.xz / (y + .10); vec2 u = vec2(dot(cp, vec2(.75, -.66)), dot(cp, vec2(.66, .75))); float wv = fb(u * .35 + 4.); float cd = fb(vec2(u.x * .34 + t * .003, u.y * 1.25) + wv * 1.5); float cm = smoothstep(.50, .74, cd) * smoothstep(.012, .07, y) * smoothstep(.85, .35, y); float ed = smoothstep(.74, .52, cd); vec3 lit = mix(vec3(.30, .20, .27), vec3(1.35, .46, .20), pow(s, 2.2)) + vec3(1.5, .66, .26) * pow(s, 22.); vec3 body = mix(vec3(.085, .085, .14), vec3(.30, .135, .13), az * az); c = mix(c, mix(body, lit, .25 + .75 * ed), cm * .82);
c += disc * vec3(30., 10.5, 3.0) * smoothstep(.99962, .99976, dot(v, S)); c *= dim;
gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), m); o.renderOrder = -10; o.frustumCulled = false; scene.add(o); return o;
}
function makeWater(scene) {
  const m = new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: { value: 0 }, hor: { value: cur.hor }, zen: { value: cur.zen }, sc: { value: cur.sun }, glow: { value: 0 } },
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 p; void main(){ p = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
varying vec3 p; uniform float t, glow; uniform vec3 hor, zen, sc; ${NOISE}
void main(){ vec3 V = normalize(cameraPosition - p); vec2 q = p.xz; float a = n(q * .9 + t * .3) + n(q * 2.3 - t * .4) * .5, b = n(q.yx * .9 - t * .25 + 9.) + n(q.yx * 2.1 + t * .35) * .5; vec3 N = normalize(vec3((a - .75) * .13, 1., (b - .75) * .13)); float f = .06 + .94 * pow(1. - max(dot(V, N), 0.), 4.); vec3 r = reflect(-V, N); vec3 s = mix(hor, zen, 1. - exp(-max(r.y, 0.) * 3.)); float sp = pow(max(dot(r, ${sv}), 0.), 260.); gl_FragColor = vec4(mix(vec3(.03, .115, .12), s, f) + sc * sp * (glow + .3) * 3., .8 + .2 * f);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const g = new THREE.PlaneGeometry(900, 900); g.rotateX(-Math.PI / 2); g.translate(0, WATER, 0); const o = new THREE.Mesh(g, m); o.name = 'brine'; scene.add(o); return o;
}
