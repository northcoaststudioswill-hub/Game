// sky.js: the sky, the low sun, the fog and the lamps. From look A (Tull, Quiroga), turned round so the sun sits behind the ferry. Owner: abara.
// Rule: you can always read the ground. Night is a colour, not an absence: ringlight is strong, shadows stay open.
import * as THREE from 'three';
import { G, clamp, on } from './state.js';
import { SUN, EMBER, trip } from './light.js';
import { bakeEnv } from './post.js';

const sv = `vec3(${SUN.x.toFixed(3)}, ${SUN.y.toFixed(3)}, ${SUN.z.toFixed(3)})`, C = THREE.ShaderChunk;
// one fog for every material: thins with height, warms towards the sun, mixed before tone mapping so it meets the sky exactly
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vFogW; uniform float fogNear, fogFar;\n#endif';
C.fog_fragment = '';
if (!C.tonemapping_fragment.includes('vFogW')) C.tonemapping_fragment = `#ifdef USE_FOG
float fD = length(vFogW), fY = max(0., vFogW.y + cameraPosition.y); vec3 fV = vFogW / max(fD, .001);
float fA = 1. - exp(-max(0., fD - 14.) / fogFar * (.24 + .76 * exp(-fY / 46.)));
vec3 fC = fogColor * (1. + fogNear * vec3(.5, .55, .6) * pow(max(0., dot(fV, normalize(${sv} * vec3(1., .5, 1.)))), 5.)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fC, fA);
#endif
` + C.tonemapping_fragment;
const NOISE = 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';

const col = h => new THREE.Color(h);
// day fraction | zenith, horizon (= fog), sun colour, sun strength | sky light, ground light, ambient | sun glow, fog distance
const KEY = [ // last light, all day long
  [0, '#2a4258', '#a06a66', '#ff8a45', 5.2, '#000000', '#000000', 0, .5, 560], [1, '#2a4258', '#a06a66', '#ff8a45', 5.2, '#000000', '#000000', 0, .5, 560],
].map(k => k.map(v => typeof v === 'string' ? col(v) : v));
const MOON = col('#a8c6f4'), NIGHTFOG = col('#16243a'); let was = -1;
export const cur = { zen: col('#000'), hor: col('#000'), sun: col('#000'), up: col('#000'), dn: col('#000'), power: 1, night: 0 };
const BOAT = [[0, 8.5, 9, '#ffa04a', 62, 58], [0, 8.5, 30, '#ffa650', 58, 48], [0, 9.6, 47, '#ff9a48', 46, 44], [0, 7.5, -3.5, '#ff5a34', 26, 34]], boatL = []; let head = null;
let sun, hemi, sky, last = -1, t = 0; const glows = [], pts = [];
/** warm or cold point light requests {x,y,z,i,color}; only the three nearest the player are real lights */
export const addGlow = g => { glows.push(g); return g; };
export const removeGlow = g => { const i = glows.indexOf(g); if (i >= 0) glows.splice(i, 1); };

export function init() {
  if (sky) return; const R = G.renderer, S = G.scene;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
  S.background = null; S.fog = new THREE.Fog('#c0ccc4', .7, 230);
  hemi = new THREE.HemisphereLight('#fff', '#888', 1); sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true;
  sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 10, far: 190 }); sun.shadow.bias = -.0009; sun.shadow.normalBias = .05;
  S.add(hemi, sun, sun.target); for (let i = 0; i < 4; i++) { const p = new THREE.PointLight('#ff9a4c', 0, 24, 1.6); pts.push(p); S.add(p); } S.add(head = new THREE.PointLight('#dcecff', 3.2, 9, 1.5));
  for (const [x, y, z, c, i, d] of BOAT) { const p = new THREE.PointLight(c, i, d, 1.25); p.position.set(x, y, z); (G.boat || S).add(p); boatL.push([p, i]); } // the ferry keeps its own lamps, however far away you are: it's the only light for miles
  sky = makeSky(S); sky.material.uniforms.night.value = .96; bakeEnv(sky); on('quality', () => { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map?.dispose(); sun.shadow.map = null; });
  light(G.day ?? .3); update(0);
}
function light(d) {
  d = ((d % 1) + 1) % 1; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= d) i++; const a = KEY[i], b = KEY[i + 1], k = clamp((d - a[0]) / (b[0] - a[0]), 0, 1), L = (n, o) => o.copy(a[n]).lerp(b[n], k), F = n => a[n] + (b[n] - a[n]) * k;
  L(1, cur.zen); L(2, cur.hor); L(3, cur.sun); L(5, cur.up); L(6, cur.dn); cur.power = F(4); cur.night = 0;
  sun.color.copy(cur.sun); sun.intensity = F(4); hemi.color.copy(cur.up); hemi.groundColor.copy(cur.dn); hemi.intensity = F(7); G.scene.fog.color.copy(cur.hor); G.scene.fog.near = F(8); G.scene.fog.far = F(9);
  const U = sky.material.uniforms; U.glow.value = F(8);
}
export function update(dt) {
  t += dt; if (Math.abs((G.day ?? .3) - last) > .0004) { last = G.day ?? .3; light(last); }
  const f = G.player || { x: 0, z: 0 }, q = 60 / sun.shadow.mapSize.x * 8, fx = Math.round(f.x / q) * q, fz = Math.round(f.z / q) * q;
  if (head && G.player) { const a = G.player.yaw || 0; head.position.set(f.x + Math.sin(a) * .9, (f.y || 0) + 1.9, f.z + Math.cos(a) * .9); } // the lamp on your own helmet
  sun.target.position.set(fx, 0, fz); sun.position.copy(SUN).multiplyScalar(95).add(sun.target.position); sky.material.uniforms.t.value = t;
  const n = trip().night; cur.night = .96; { sun.intensity = 2.1 - .5 * n; sun.color.copy(MOON); G.scene.environmentIntensity = 1.9 - .5 * n; G.scene.fog.color.copy(NIGHTFOG); hemi.intensity = .55; hemi.color.set('#7f9ccc'); hemi.groundColor.set('#3a4658'); sky.material.uniforms.night.value = cur.night; } // left behind, it gets darker: the light has gone to sea
  for (let i = glows.length - 1; i >= 0; i--) { const g = glows[i]; if (g.root?.parent) g.seen = true; else if (g.root && g.seen) glows.splice(i, 1); }
  const k = g => (g.i > 0 && g.root?.visible !== false ? 0 : 1e4) + Math.hypot(g.x + (g.root?.position.x || 0) - f.x, g.z + (g.root?.position.z || 0) - f.z); if (glows.length > 1) glows.sort((a, b) => k(a) - k(b));
  pts.forEach((p, i) => { const g = glows[i]; if (!g || k(g) > 46) { p.intensity *= .85; return; } p.position.set(g.x + (g.root?.position.x || 0), g.y, g.z + (g.root?.position.z || 0)); p.color.set(g.color || '#ff9a4c'); p.intensity += (g.i * 2.6 * (.95 + .05 * Math.sin(t * 9 + i * 4)) - p.intensity) * Math.min(1, dt * 8 + .02); });
}

/** the whole sky as a function, so the sea can look up exactly what the dome shows */
export const SKYF = `${NOISE}
float fb(vec2 p){ float a = 0., w = .5; for (int i = 0; i < 5; i++) { a += w * n(p); p = mat2(.8, .6, -.6, .8) * p * 2.07 + 3.1; w *= .5; } return a; }
vec3 skyAt(vec3 d, float disc, float t, float night){ vec3 v = normalize(vec3(d.x, d.y, -d.z)), S = vec3(${EMBER.x.toFixed(4)}, ${EMBER.y.toFixed(4)}, ${(-EMBER.z).toFixed(4)}), Mo = vec3(${SUN.x.toFixed(4)}, ${SUN.y.toFixed(4)}, ${(-SUN.z).toFixed(4)}); float dim = v.y < 0. ? .62 : 1.; v.y = abs(v.y); float y = v.y, s = max(0., dot(v, S)), az = .5 + .5 * dot(normalize(v.xz + 1e-5), normalize(S.xz));
// air: apricot where the sun sits, rose beside it, violet shadow of the world behind you
vec3 ho = mix(vec3(.17, .16, .26), vec3(.62, .27, .19), smoothstep(.15, .85, az)); ho = mix(ho, vec3(.95, .40, .15), pow(az, 9.)); vec3 md = mix(vec3(.10, .125, .22), vec3(.33, .22, .27), az * az); vec3 ze = vec3(.030, .068, .115);
vec3 c = mix(ho, md, 1. - exp(-y * 7.)); c = mix(c, ze, 1. - exp(-y * 2.1)); c += vec3(1., .42, .13) * pow(s, 14.) * .30 + vec3(1., .55, .22) * pow(s, 130.) * 1.0;
// the ring, seen from under it: an arch the water closes into a circle
vec3 ax = normalize(vec3(-.115, -.335, -.94)); float r = dot(v, ax) - .752, bw = .0135; float rb = smoothstep(-bw, -bw * .9, r) * smoothstep(bw, bw * .9, r), k = (r / bw) * .5 + .5; float bands = .45 + .55 * n(vec2(k * 17., 2.)) - .5 * smoothstep(.05, .0, abs(k - .62)) - .3 * smoothstep(.03, .0, abs(k - .28)); vec3 e = normalize(cross(ax, vec3(0., 1., 0.))); float th = atan(dot(v, cross(e, ax)), dot(v, e)); c += vec3(.95, .80, .66) * rb * max(bands, 0.) * .42 * smoothstep(.015, .16, y) * smoothstep(.55, 1.15, th) * (.5 + .5 * smoothstep(1.1, 2., th));
vec2 g = vec2(atan(v.x, v.z) * 130., y * 170.); float st = h(floor(g)); c += step(.9972, st) * smoothstep(.42, .05, length(fract(g) - .5)) * smoothstep(.22, .6, y) * vec3(.6, .7, .8) * (.4 + .6 * h(floor(g) + 5.));
// long high cloud, lit from below
vec2 cp = v.xz / (y + .10); vec2 u = vec2(dot(cp, vec2(.75, -.66)), dot(cp, vec2(.66, .75))); float wv = fb(u * .35 + 4.); float cd = fb(vec2(u.x * .34 + t * .003, u.y * 1.25) + wv * 1.5); float cm = smoothstep(.50, .74, cd) * smoothstep(.012, .07, y) * smoothstep(.85, .35, y); float ed = smoothstep(.74, .52, cd); vec3 lit = mix(vec3(.30, .20, .27), vec3(1.35, .46, .20), pow(s, 2.2)) + vec3(1.5, .66, .26) * pow(s, 22.); vec3 body = mix(vec3(.085, .085, .14), vec3(.30, .135, .13), az * az); c = mix(c, mix(body, lit, .25 + .75 * ed), cm * .82);
c += disc * vec3(30., 10.5, 3.0) * smoothstep(.99962, .99976, dot(v, S)) * (1. - night); c *= dim; float mw = pow(max(0., 1. - abs(dot(v, normalize(vec3(.62, .38, .68)))) * 2.6), 2.) * (.5 + .9 * fb(v.xz * 5. + 2.)), mo = dot(v, Mo);
vec3 nc = mix(vec3(.010, .020, .050), vec3(.036, .066, .115), exp(-y * 4.5)) + vec3(.045, .055, .10) * mw * smoothstep(.02, .3, y); nc += vec3(.62, .20, .07) * pow(max(dot(normalize(vec3(v.x, 0., v.z)), normalize(vec3(S.x, 0., S.z))), 0.), 5.) * exp(-y * 13.) * .42; // one coal left on the horizon
nc += step(.9925, st) * smoothstep(.24, .03, length(fract(g) - .5)) * smoothstep(.02, .22, y) * (.5 + mw * 1.6) * vec3(.75, .85, 1.) * (.5 + 1.2 * h(floor(g) + 5.)); nc += vec3(.62, .74, .95) * rb * max(bands, 0.) * .62 * smoothstep(.015, .12, y);
nc += vec3(.30, .40, .62) * pow(max(mo, 0.), 40.) * .22 + vec3(2.6, 2.9, 3.3) * smoothstep(.99915, .99935, mo) * (.55 + .45 * fb(v.xy * 90.)); nc = mix(nc, vec3(.035, .046, .075) + vec3(.16, .21, .32) * ed * (.35 + pow(max(mo, 0.), 6.)), cm * .75); return mix(c, nc * dim, night); }`;
function makeSky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { glow: { value: 0 }, night: { value: 0 }, t: { value: 0 }, disc: { value: 1 } }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }',
    fragmentShader: `varying vec3 d; uniform float night, t, disc; ${SKYF}
void main(){ gl_FragColor = vec4(skyAt(d, disc, t, night), 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 14), m); o.renderOrder = -10; o.frustumCulled = false; scene.add(o); return o;
}
