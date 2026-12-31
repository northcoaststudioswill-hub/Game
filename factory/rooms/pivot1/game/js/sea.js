// sea.js (hollis): the seabed, the water, the sky, the light and the picture. Look A, MIRROR SEASON, rebuilt for a sea that rises.
// main calls init(), update(dt) and render() in place of renderer.render(). setPreset(0..3). groundAt(x, z) is the seabed; the surface is G.water.
import * as THREE from 'three';
import { EffectComposer } from '../addons/postprocessing/EffectComposer.js';
import { RenderPass } from '../addons/postprocessing/RenderPass.js';
import { ShaderPass } from '../addons/postprocessing/ShaderPass.js';
import { GTAOPass } from '../addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from '../addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../addons/postprocessing/OutputPass.js';
import * as S from './state.js';
import { UI, material, tune, draw, focus } from './inst.js';

const G = S.G, clamp = S.clamp, lerp = S.lerp;
export const SUN = new THREE.Vector3(-.600, .142, -.792).normalize();
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/** seabed: nearly flat where the resort stands, a drowned promenade of sandbars, dunes outside the map */
export const groundAt = (x, z) => { const r = Math.max(Math.abs(x), Math.abs(z)), n = noise(x * .06 + 3, z * .06) * .6 + noise(x * .17, z * .17 + 9) * .4; return (n - .55) * .34 + smooth(94, 150, r + (noise(x * .03, z * .03) - .5) * 40) * (1.4 + 4.2 * noise(x * .021 + 5, z * .021)) * smooth(-.75, -.2, -(x * SUN.x + z * SUN.z) / (Math.hypot(x, z) || 1)); };
export const level = () => G.water || .4;

// ---- shared GLSL
const sv = `vec3(${SUN.x.toFixed(3)}, ${SUN.y.toFixed(3)}, ${SUN.z.toFixed(3)})`, CH = THREE.ShaderChunk;
CH.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogW;\n#endif'; CH.fog_vertex = '#ifdef USE_FOG\nvFogW = transpose(mat3(viewMatrix)) * mvPosition.xyz;\n#endif'; CH.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor; varying vec3 vFogW; uniform float fogNear, fogFar;\n#endif'; CH.fog_fragment = '';
const FOG = `float fD = length(vFogW), fY = max(0., vFogW.y + cameraPosition.y); vec3 fV = vFogW / max(fD, .001); float fA = 1. - exp(-max(0., fD - 6.) / fogFar * (.2 + .8 * exp(-fY / 6.))); vec3 fC = fogColor * (1. + fogNear * vec3(2.2, .85, .12) * pow(max(0., dot(fV, normalize(${sv} * vec3(1., .5, 1.)))), 5.));`;
if (!CH.tonemapping_fragment.includes('vFogW')) CH.tonemapping_fragment = `#ifdef USE_FOG\n${FOG} gl_FragColor.rgb = mix(gl_FragColor.rgb, fC, fA);\n#endif\n` + CH.tonemapping_fragment;
// shadows fade out before the edge of their map, so there is never a line on the seabed
if (!CH.shadowmap_pars_fragment.includes('edge_')) CH.shadowmap_pars_fragment = CH.shadowmap_pars_fragment.replace('return shadow;', 'vec2 edge_ = min(shadowCoord.xy, 1. - shadowCoord.xy); return mix(1., shadow, smoothstep(0., .16, min(edge_.x, edge_.y)));');
const NOISE = 'float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }';

const U = { tM: { value: null }, uMV: { value: new THREE.Matrix4() }, uTime: { value: 0 }, uLv: { value: .4 }, uN: { value: 0 }, uR: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, -99, 0)) }, tH: { value: null }, tN: { value: null }, uSunC: { value: new THREE.Color('#ff8a45') }, uDisc: { value: 1 } };
let bed, fill, sky, water, sun, env = null, envN = -9, comp = null, rt, gtao, bloom, look, preset = 0, rn = 0; const glows = [], pts = [], vcam = new THREE.PerspectiveCamera(), T = new THREE.Vector3(), E = new THREE.Vector3(), plane = new THREE.Plane(), P4 = new THREE.Vector4(), q = new THREE.Vector4(), sunV = new THREE.Vector3(), ca = new THREE.Color(), cb = new THREE.Color();
export const addGlow = g => { glows.push(g); return g; };
export const removeGlow = g => { const i = glows.indexOf(g); if (i >= 0) glows.splice(i, 1); };
/** a ring on the water: feet, fists, falling bedrooms */
export function ripple(x, z, f = 1) { U.uR.value[rn].set(x, z, U.uTime.value, Math.min(3, f)); rn = (rn + 1) % 12; }

export function init() {
  if (sky) return; const R = G.renderer, Sc = G.scene; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .82; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.info.autoReset = false; Sc.background = null; Sc.fog = new THREE.Fog('#a06a66', .5, 95);
  sun = new THREE.DirectionalLight('#ff8a45', 5.2); sun.castShadow = true; sun.shadow.mapSize.setScalar(2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 4, far: 90 }); sun.shadow.bias = -.0009; sun.shadow.normalBias = .02; Sc.add(sun, sun.target); fill = new THREE.HemisphereLight('#9aa0cc', '#7a5240', 1.1); Sc.add(fill);
  for (let i = 0; i < 4; i++) { const p = new THREE.PointLight('#ff9a4c', 0, 6, 1.7); pts.push(p); Sc.add(p); }
  textures(); makeSky(Sc); makeGround(Sc); makeWater(Sc); rt = new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); U.tM.value = rt.texture; bake(0); setPreset(G.preset | 0); addEventListener('resize', size); S.on('footfall', f => ripple(f.x, f.z, f.f)); update(0);
}
function textures() { // height of the seabed, and a tiling ripple normal
  const n = 128, a = new Float32Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) a[(j * n + i) * 4] = groundAt((i + .5) / n * 256 - 128, (j + .5) / n * 256 - 128); const t = new THREE.DataTexture(a, n, n, THREE.RGBAFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; U.tH.value = t;
  const m = 256, d = new Uint8Array(m * m * 4), per = (x, y, f) => { const X = x * f, Y = y * f, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const g = (p, q) => hash((p + f) % f + f * 3, (q + f) % f); return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }, H = new Float32Array(m * m); for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const w = per(x / m, y / m, 5); H[y * m + x] = per(x / m + w * .08, y / m, 7) * .5 + per(x / m, y / m + w * .1, 15) * .3 + per(x / m, y / m, 34) * .2; } for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const i = y * m + x, k = i * 4; d[k] = clamp(.5 + (H[y * m + (x + 1) % m] - H[y * m + (x + m - 1) % m]) * 5) * 255; d[k + 1] = clamp(.5 + (H[((y + 1) % m) * m + x] - H[((y + m - 1) % m) * m + x]) * 5) * 255; d[k + 2] = H[i] * 255; d[k + 3] = 255; }
  const r = new THREE.DataTexture(d, m, m); r.wrapS = r.wrapT = THREE.RepeatWrapping; r.magFilter = THREE.LinearFilter; r.minFilter = THREE.LinearMipmapLinearFilter; r.generateMipmaps = true; r.anisotropy = 4; r.needsUpdate = true; U.tN.value = r;
}
function makeSky(scene) {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uTime: U.uTime, uN: U.uN, uDisc: U.uDisc }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); }',
    fragmentShader: `varying vec3 d; uniform float uTime, uN, uDisc; ${NOISE} float fb(vec2 p){ float a = 0., w = .5; for (int i = 0; i < 5; i++) { a += w * n(p); p = mat2(.8, .6, -.6, .8) * p * 2.07 + 3.1; w *= .5; } return a; }
void main(){ vec3 v = normalize(d), S = ${sv}; float dim = v.y < 0. ? .62 : 1.; v.y = abs(v.y); float y = v.y, s = max(0., dot(v, S)), az = .5 + .5 * dot(normalize(v.xz + 1e-5), normalize(S.xz));
vec3 ho = mix(vec3(.17, .16, .26), vec3(.62, .27, .19), smoothstep(.15, .85, az)); ho = mix(ho, vec3(.95, .40, .15), pow(az, 9.)); vec3 md = mix(vec3(.10, .125, .22), vec3(.33, .22, .27), az * az); vec3 ze = vec3(.030, .068, .115);
vec3 c = mix(ho, md, 1. - exp(-y * 7.)); c = mix(c, ze, 1. - exp(-y * 2.1)); vec3 nc = mix(mix(vec3(.055, .085, .13), vec3(.16, .11, .15), az * az), vec3(.012, .026, .055), 1. - exp(-y * 3.)); c = mix(c, nc, uN); float day = 1. - uN * .82; c += (vec3(1., .42, .13) * pow(s, 14.) * .30 + vec3(1., .55, .22) * pow(s, 130.)) * day;
vec3 ax = normalize(vec3(-.115, -.335, -.94)); float r = dot(v, ax) - .752, bw = .0135; float rb = smoothstep(-bw, -bw * .9, r) * smoothstep(bw, bw * .9, r), k = (r / bw) * .5 + .5; float bands = .45 + .55 * n(vec2(k * 17., 2.)) - .5 * smoothstep(.05, .0, abs(k - .62)) - .3 * smoothstep(.03, .0, abs(k - .28)); vec3 e = normalize(cross(ax, vec3(0., 1., 0.))); float th = atan(dot(v, cross(e, ax)), dot(v, e)); c += mix(vec3(.95, .80, .66), vec3(.7, .85, 1.), uN) * rb * max(bands, 0.) * (.42 + .2 * uN) * smoothstep(.015, .16, y) * smoothstep(.55, 1.15, th) * (.5 + .5 * smoothstep(1.1, 2., th));
vec2 g = vec2(atan(v.x, v.z) * 130., y * 170.); float st = h(floor(g)); c += step(.9972 - .004 * uN, st) * smoothstep(.42, .05, length(fract(g) - .5)) * smoothstep(.22 - .15 * uN, .6 - .3 * uN, y) * vec3(.6, .7, .8) * (.4 + .6 * h(floor(g) + 5.)) * (1. + uN);
vec2 cp = v.xz / (y + .10), u = vec2(dot(cp, vec2(.75, -.66)), dot(cp, vec2(.66, .75))); float wv = fb(u * .35 + 4.), cd = fb(vec2(u.x * .34 + uTime * .003, u.y * 1.25) + wv * 1.5), cm = smoothstep(.50, .74, cd) * smoothstep(.012, .07, y) * smoothstep(.85, .35, y), ed = smoothstep(.74, .52, cd); vec3 lit = mix(vec3(.30, .20, .27), vec3(1.35, .46, .20), pow(s, 2.2)) + vec3(1.5, .66, .26) * pow(s, 22.); vec3 body = mix(vec3(.085, .085, .14), vec3(.30, .135, .13), az * az); vec3 cc = mix(body, lit, .25 + .75 * ed); c = mix(c, mix(cc, cc * vec3(.16, .2, .32) + .01, uN), cm * .82);
c += uDisc * day * vec3(30., 10.5, 3.0) * smoothstep(.99962, .99976, dot(v, S)); c *= dim; gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  sky = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 14), m); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
}
function makeGround(scene) {
  const n = 66, line = []; for (let i = 0; i <= n; i++) { const t = i / n * 2 - 1; line.push(Math.sign(t) * (Math.abs(t) * 96 + Math.pow(Math.abs(t), 6) * 210)); } const p = new Float32Array((n + 1) ** 2 * 3), ix = []; line.forEach((z, j) => line.forEach((x, i) => { const k = (j * (n + 1) + i) * 3; p[k] = x; p[k + 1] = groundAt(x, z); p[k + 2] = z; if (i < n && j < n) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } })); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { tN: U.tN, uLv: U.uLv }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = position;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D tN; uniform float uLv; vec3 gn;').replace('#include <color_fragment>', `gn = texture2D(tN, vW.xz * .11).rgb * .6 + texture2D(tN, vW.zx * .43).rgb * .4; float w = smoothstep(uLv + .25, uLv, vW.y + gn.b * .1); diffuseColor.rgb = mix(vec3(.30, .235, .185), vec3(.62, .53, .44), gn.b * 1.3 - .15) * (1. - .55 * w);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95, .3, w * .8);').replace('#include <normal_fragment_maps>', 'normal = normalize(normal - (viewMatrix * vec4(gn.x - .5, 0., gn.y - .5, 0.)).xyz * 1.5);'); };
  const o = new THREE.Mesh(g, m); o.receiveShadow = true; o.frustumCulled = false; scene.add(o); bed = o;
}
function makeWater(scene) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...U }, vertexShader: '#include <fog_pars_vertex>\nvarying vec3 p; uniform float uLv; void main(){ p = vec3(position.x, uLv, position.z); vec4 mvPosition = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
varying vec3 p; uniform sampler2D tM, tH, tN; uniform mat4 uMV; uniform float uTime, uLv, uN; uniform vec4 uR[12]; uniform vec3 uSunC; ${NOISE}
float hgt(vec2 q){ vec2 u = clamp((q + 128.) / 256., .004, .996) * 128. - .5, i = floor(u), f = fract(u); float a = texture2D(tH, (i + .5) / 128.).r, b = texture2D(tH, (i + vec2(1.5, .5)) / 128.).r, c = texture2D(tH, (i + vec2(.5, 1.5)) / 128.).r, d = texture2D(tH, (i + 1.5) / 128.).r; return mix(mix(a, b, f.x), mix(c, d, f.x), f.y); }
void main(){ float ds = length(p - cameraPosition), far = smoothstep(2., 45., ds); vec3 V = normalize(cameraPosition - p); float dep = max(uLv - hgt(p.xz), 0.);
vec2 a = texture2D(tN, p.xz * .09 + uTime * vec2(.006, .0035)).rg - .5, b = texture2D(tN, p.zx * .34 - uTime * vec2(.011, .008)).rg - .5; vec2 sl = (a * .075 + b * .05 * (1. - far)) * (.4 + 1.2 * smoothstep(.4, .75, texture2D(tN, p.xz * .011).b)) * (1. + uN); float foam = 0.;
for (int i = 0; i < 12; i++) { vec2 e = p.xz - uR[i].xy; float r = length(e) + .01, t = uTime - uR[i].z, k = uR[i].w * exp(-t * 1.1) * step(0., t); if (k > .01 && r < 7.) { float w = r - t * 1.9, s = exp(-w * w * 5.) * k; sl += e / r * s * .16 * cos(w * 13.); foam += s * smoothstep(1.1, .0, t) * smoothstep(1.3, .2, r) * .8; } }
vec4 mv = uMV * vec4(p, 1.); vec2 uv = mv.xy / mv.w; vec3 f = normalize(vec3(-V.x, 0., -V.z)); vec2 o = vec2(dot(sl, vec2(-f.z, f.x)), dot(sl, f.xz) * 2.4) * (1. - .55 * far); vec3 rc = vec3(0.); float ws = 0.; for (int i = -2; i <= 2; i++) { float k = float(i) / 2., g = exp(-k * k * 2.); rc += min(textureLod(tM, clamp(uv + o + vec2(0., k * (.002 + .010 * far)), .001, .999), abs(k) * 1.3 + far * .8).rgb, vec3(26.)) * g; ws += g; } rc /= ws;
float F = .05 + .95 * pow(1. - clamp(V.y + dot(sl, V.xz) * 1.5, 0., 1.), 3.2); vec3 deep = mix(vec3(.020, .062, .070), vec3(.010, .026, .044), uN) + uSunC * .022 * (1. - uN); float op = 1. - exp(-dep / max(V.y, .12) * 1.25); vec3 c = mix(deep * op, rc * vec3(.95, .97, .985), F); float al = clamp(op + F * (1. - op), 0., 1.);
float shoreL = smoothstep(.10, .0, dep) * smoothstep(.25, .6, texture2D(tN, p.xz * .5 + uTime * .02).b); foam = clamp(foam + shoreL * .6, 0., 1.) * smoothstep(.3, .62, texture2D(tN, p.xz * .8 + uTime * .03).b + foam * .4); c = mix(c, mix(vec3(.85, .55, .42), vec3(.3, .4, .5), uN), foam * .75); al = max(al, foam * .8); gl_FragColor = vec4(c, al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` });
  const g = new THREE.PlaneGeometry(1400, 1400, 1, 1); g.rotateX(-Math.PI / 2); water = new THREE.Mesh(g, m); water.frustumCulled = false; water.renderOrder = 2; scene.add(water);
}
/** image light: the sky, and the same sky from underneath, off the water */
function bake(N) { const p = new THREE.PMREMGenerator(G.renderer), s = new THREE.Scene(), o = sky.clone(); s.add(o); U.uDisc.value = 0; U.uN.value = N; const old = env, w = p.fromScene(s, 0, .1, 2000); G.scene.environment = w.texture; env = w; old?.dispose(); U.uDisc.value = 1; envN = N; p.dispose(); }
const HOR = [new THREE.Color('#a06a66'), new THREE.Color('#2c3a4c')], SC = [new THREE.Color('#ff8a45'), new THREE.Color('#8fb4e8')];
export function update(dt) {
  U.uTime.value += dt; U.uLv.value = UI.uLevel.value = level(); UI.uT.value = U.uTime.value; { const d = window.__day ?? G.day ?? .3; G.night = smooth(.54, .66, d) * (1 - smooth(.92, .995, d)); } const N = G.night; if (fill) fill.intensity = lerp(1.1, .7, N); U.uN.value = N; if (Math.abs(N - envN) > .12) bake(N); U.uN.value = N;
  sun.color.copy(SC[0]).lerp(SC[1], N); U.uSunC.value.copy(sun.color); sun.intensity = lerp(5.2, 1.5, N); G.scene.fog.color.copy(HOR[0]).lerp(HOR[1], N); G.scene.fog.near = .5 * (1 - N * .8); G.scene.fog.far = lerp(95, 70, N); UI.uSkyA.value.set('#d9744a').lerp(cb.set('#3a4a66'), N); UI.uSkyB.value.set('#2a3350').lerp(cb.set('#101828'), N);
  const f = G.player || { x: 0, z: 62 }, k = 32 / 2048 * 8, fx = Math.round(f.x / k) * k, fz = Math.round((f.z || 0) / k) * k; sun.target.position.set(fx, 0, fz); sun.position.copy(SUN).multiplyScalar(45).add(sun.target.position); sun.position.y += 1;
  const w = g => (g.i > 0 ? 0 : 1e4) + Math.hypot(g.x - f.x, g.z - f.z); if (glows.length > 1) glows.sort((a, b) => w(a) - w(b)); pts.forEach((p, i) => { const g = glows[i]; if (!g || w(g) > 14) { p.intensity *= .85; return; } p.position.set(g.x, g.y, g.z); p.color.set(g.color || '#ff9a4c'); p.intensity += (g.i - p.intensity) * Math.min(1, dt * 8 + .02); });
}
const LOOK = { uniforms: { tDiffuse: { value: null }, uS: { value: new THREE.Vector3() }, uT: { value: 0 } }, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 v; uniform sampler2D tDiffuse; uniform vec3 uS; uniform float uT; float r1(vec2 p){ return fract(52.98 * fract(dot(p, vec2(.0671, .00584)))); }
void main(){ vec3 c = texture2D(tDiffuse, v).rgb; vec2 d = (uS.xy - v) / 24.; vec3 s = vec3(0.); vec2 p = v + d * r1(gl_FragCoord.xy); float k = 1.; if (uS.z > .001) for (int i = 0; i < 24; i++) { vec3 a = texture2D(tDiffuse, p).rgb; s += min(a, vec3(9.)) * smoothstep(1.2, 4.5, max(a.r, a.g)) * k; p += d; k *= .95; } c += s / 24. * uS.z * vec3(1., .72, .5);
float l = dot(c, vec3(.25, .65, .1)); c = mix(vec3(l), c, 1.10); c *= mix(vec3(.93, .99, 1.08), vec3(1.04, 1., .95), smoothstep(.02, .7, l)); vec2 g = v - .5; c *= 1. - dot(g, g) * .75; c *= 1. + (r1(gl_FragCoord.yx + uT * 61.) - .5) * .05; gl_FragColor = vec4(max(c, 0.), 1.); }` };
const PRE = [{ m: .34, sh: 1024, hi: 4, mid: 12.5 }, { m: .5, sh: 2048, post: 1, s: 0, hi: 9.5, mid: 20 }, { m: .75, sh: 2048, post: 1, s: 4, ao: 1, hi: 15, mid: 26 }, { m: 1, sh: 4096, post: 1, s: 4, ao: 1, hi: 28, mid: 45 }];
export function setPreset(n) {
  preset = clamp(n | 0, 0, 3); const P = PRE[preset], R = G.renderer; G.renderer.toneMappingExposure = preset ? .82 : .96; tune.hi = P.hi; tune.rooms = preset > 0; tune.mid = P.mid; if (!rt) return; material().envMapIntensity = 1.55; if (sun.shadow.mapSize.x !== P.sh) { sun.shadow.mapSize.setScalar(P.sh); sun.shadow.map?.dispose(); sun.shadow.map = null; } rt.samples = preset > 1 ? 4 : 0; rt.dispose(); comp?.renderTarget1.dispose(); comp?.renderTarget2.dispose(); comp = null;
  if (P.post) { comp = new EffectComposer(R, new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, samples: P.s })); comp.addPass(new RenderPass(G.scene, G.camera)); if (P.ao) { gtao = new GTAOPass(G.scene, G.camera, 64, 64); gtao.updateGtaoMaterial({ radius: .22, distanceExponent: 1.4, thickness: .5, scale: 1.2, samples: 12 }); gtao.blendIntensity = .85; const ss = gtao.setSize.bind(gtao); gtao.setSize = (a, b) => ss(a >> 1, b >> 1); gtao.overrideVisibility = function () { this.scene.traverse(o => { this._visibilityCache.set(o, o.visible); const m = o.material; if (o.isPoints || o.isLine || (m && (m.transparent || m.depthWrite === false))) o.visible = false; }); }; comp.addPass(gtao); } comp.addPass(bloom = new UnrealBloomPass(new THREE.Vector2(64, 64), .34, .55, 1.3)); comp.addPass(look = new ShaderPass(LOOK)); comp.addPass(new OutputPass()); }
  size();
}
export function size() { const R = G.renderer; if (!rt || !R) return; R.getDrawingBufferSize(T); const m = PRE[preset].m; rt.setSize(Math.max(32, T.x * m | 0), Math.max(32, T.y * m | 0)); if (comp) { comp.setPixelRatio(1); comp.setSize(T.x, T.y); } }
let lastW = 0, lastH = 0;
function mirror() { // oblique near plane at the water level, as three's Reflector does
  const R = G.renderer, c = G.camera, L = level(); c.updateMatrixWorld(); E.setFromMatrixPosition(c.matrixWorld); if (E.y < L) return; c.getWorldDirection(T); vcam.position.set(E.x, 2 * L - E.y, E.z); vcam.up.set(0, 1, 0).applyQuaternion(c.quaternion); vcam.up.x *= -1; vcam.up.z *= -1; vcam.up.set(-vcam.up.x, vcam.up.y, -vcam.up.z); vcam.up.y *= -1; vcam.up.negate(); T.y *= -1; vcam.lookAt(T.add(vcam.position)); vcam.near = c.near; vcam.far = c.far; vcam.updateMatrixWorld(); vcam.projectionMatrix.copy(c.projectionMatrix);
  U.uMV.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(vcam.projectionMatrix).multiply(vcam.matrixWorldInverse); plane.setFromNormalAndCoplanarPoint(T.set(0, 1, 0), E.set(0, L - .02, 0)).applyMatrix4(vcam.matrixWorldInverse); P4.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); const e = vcam.projectionMatrix.elements; q.set((Math.sign(P4.x) + e[8]) / e[0], (Math.sign(P4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); P4.multiplyScalar(2 / P4.dot(q)); e[2] = P4.x; e[6] = P4.y; e[10] = P4.z + 1; e[14] = P4.w;
  const tm = R.toneMapping; water.visible = bed.visible = false; R.toneMapping = THREE.NoToneMapping; R.setRenderTarget(rt); R.clear(); R.render(G.scene, vcam); R.setRenderTarget(null); R.toneMapping = tm; water.visible = bed.visible = true;
}
export function render() {
  const R = G.renderer, c = G.camera; if (!sky) init(); R.getDrawingBufferSize(T); if (T.x !== lastW || T.y !== lastH) { lastW = T.x; lastH = T.y; size(); } R.info.reset(); R.shadowMap.autoUpdate = false; R.shadowMap.needsUpdate = true; UI.uFoc.value.z = 0; draw(true); mirror(); draw(); R.getDrawingBufferSize(UI.uRes.value); sunV.copy(focus.at).project(c); UI.uFoc.value.set(sunV.x * .5 + .5, sunV.y * .5 + .5, sunV.z < 1 ? focus.k : 0, c.aspect); if (!comp) { R.render(G.scene, c); return; }
  sunV.copy(SUN).multiplyScalar(400).add(c.position); c.getWorldDirection(T); const fr = T.dot(SUN); sunV.project(c); look.uniforms.uS.value.set(sunV.x * .5 + .5, sunV.y * .5 + .5, fr > .2 ? .11 * (1 - U.uN.value) * Math.min(1, (fr - .2) * 3) : 0); look.uniforms.uT.value = U.uTime.value % 9; comp.render();
}
export const cost = () => ({ calls: G.renderer.info.render.calls, tris: G.renderer.info.render.triangles });
