// post.js (tull): everything that happens between the scene and the screen, above Low. HDR scene, ambient occlusion, reflections on wet
// ground and brine, light shafts, fog with height, bloom, depth of field, film grade, SMAA. One grading function, driven by look.js.
import * as THREE from 'three';
import { G, emit } from './state.js';
import { LOOK } from './look.js';
import { SUN, WATER } from './world-ground.js';
import * as sky from './sky.js';
import * as pbr from './pbr.js';
import { SMAAPass } from '../addons/postprocessing/SMAAPass.js';

export const PRESET = {
  ultra: { dpr: 1.5, msaa: 4, cascades: 3, shadow: 2048, far: 150, ao: 14, ssr: 26, shafts: 32, tris: 1300000, range: 2.4, lod: 2.6, cast: 60, bodies: 16 },
  high: { dpr: 1.25, msaa: 2, cascades: 3, shadow: 2048, far: 120, ao: 10, ssr: 16, shafts: 24, tris: 800000, range: 1.7, lod: 1.8, cast: 45, bodies: 10 },
  medium: { dpr: 1, msaa: 0, cascades: 2, shadow: 2048, far: 80, ao: 7, ssr: 0, shafts: 16, tris: 620000, range: 1.25, lod: 1.2, cast: 30, bodies: 7 },
  low: { dpr: 1.75, low: true, tris: globalThis.matchMedia?.('(pointer:coarse)').matches ? 170000 : 340000, range: 1, lod: 1, cast: 24, bodies: 5 },
};
export let current = 'low'; let raw = null, busy = false, R = null, T = null, smaa = null, W = 0, H = 0, wish = null;
const HF = THREE.HalfFloatType, tri = new THREE.Mesh(new THREE.BufferGeometry()), fs = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
tri.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.frustumCulled = false; fs.add(tri);
const V = 'varying vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const mat = (frag, u, d = {}) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 v;\n' + frag, uniforms: u, defines: d, depthTest: false, depthWrite: false, toneMapped: false });
const go = (m, to) => { tri.material = m; R.setRenderTarget(to); raw(fs, cam); };
const rt = (w, h, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, w | 0), Math.max(1, h | 0), { type: HF, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
const u = v => ({ value: v }), S = { tC: u(null), tD: u(null), iP: u(new THREE.Matrix4()), P: u(new THREE.Matrix4()), iV: u(new THREE.Matrix4()), Vm: u(new THREE.Matrix4()), eye: u(new THREE.Vector3()), px: u(new THREE.Vector2()), time: u(0), sunD: { value: SUN } };
const POS = `uniform sampler2D tD; uniform mat4 iP, P, iV, Vm; uniform vec2 px; uniform float time;
vec3 vp(vec2 q){ float z = texture2D(tD, q).r; vec4 p = iP * vec4(vec3(q, z) * 2. - 1., 1.); return p.xyz / p.w; }
float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 vn(vec2 q, vec3 p){ vec3 l = vp(q - vec2(px.x, 0.)), r = vp(q + vec2(px.x, 0.)), d = vp(q - vec2(0., px.y)), t = vp(q + vec2(0., px.y)); vec3 a = abs(l.z - p.z) < abs(r.z - p.z) ? p - l : r - p, b = abs(d.z - p.z) < abs(t.z - p.z) ? p - d : t - p; return normalize(cross(a, b)); }`;
let M = null;
function build(q) {
  M = {
    ao: mat(`${POS} void main(){ float z = texture2D(tD, v).r; if (z >= 1.) { gl_FragColor = vec4(1.); return; } vec3 p = vp(v), n = vn(v, p); p += n * .012 * -p.z * .1; float o = 0., rad = 1.15, sc = P[1][1] * .5 * rad / -p.z, rot = ign(gl_FragCoord.xy) * 6.2832; sc = min(sc, .22);
for (int i = 0; i < N; i++) { float f = (float(i) + .5) / float(N), a = f * 6.2832 * 3. + rot, r = f * f * .9 + .1; vec2 s = v + vec2(cos(a) * px.x / px.y, sin(a)) * sc * r; vec3 d = vp(s) - p; float l2 = dot(d, d); o += max(0., dot(d, n) - .025) / (l2 + .02) * smoothstep(rad * rad * 1.6, 0., l2); }
o = clamp(1. - o * 1.55 / float(N), 0., 1.); gl_FragColor = vec4(mix(o, 1., smoothstep(50., 90., -p.z))); }`, { ...S }, { N: q.ao }),
    blur: mat(`uniform sampler2D tA; uniform vec2 dir; ${POS} float lz(vec2 q){ vec4 p = iP * vec4(0., 0., texture2D(tD, q).r * 2. - 1., 1.); return -p.z / p.w; }
void main(){ float z = lz(v), s = 0., w = 0.; for (int i = -3; i <= 3; i++) { vec2 q = v + dir * float(i); float k = exp(-float(i * i) * .16) * exp(-abs(lz(q) - z) * 6. / (1. + z * .12)); s += texture2D(tA, q).r * k; w += k; } gl_FragColor = vec4(s / max(w, 1e-4)); }`, { ...S, tA: u(null), dir: u(new THREE.Vector2()) }),
    half: mat('uniform sampler2D tC; uniform vec2 px; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2, i / 2) * 2. - 1.; vec3 s = min(texture2D(tC, v + o * px).rgb, vec3(24.)); c += s; } gl_FragColor = vec4(c * .25, 1.); }', { tC: u(null), px: u(new THREE.Vector2()) }),
    pre: mat('uniform sampler2D tC; uniform vec2 px; uniform float th; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i % 2, i / 2) * 2. - 1.; vec3 s = texture2D(tC, v + o * px).rgb; float l = max(s.r, max(s.g, s.b)), k = 1. / (1. + l); c += s * max(0., l - th) / max(l, .001) * k; w += k; } gl_FragColor = vec4(c / w, 1.); }', { tC: u(null), px: u(new THREE.Vector2()), th: u(1) }),
    down: mat('uniform sampler2D tC; uniform vec2 px; void main(){ vec3 c = texture2D(tC, v).rgb * 4.; c += texture2D(tC, v + px).rgb + texture2D(tC, v - px).rgb + texture2D(tC, v + vec2(px.x, -px.y)).rgb + texture2D(tC, v + vec2(-px.x, px.y)).rgb; gl_FragColor = vec4(c / 8., 1.); }', { tC: u(null), px: u(new THREE.Vector2()) }),
    up: mat('uniform sampler2D tC, tL; uniform vec2 px; uniform float k; void main(){ vec3 c = vec3(0.); for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) c += texture2D(tL, v + vec2(x, y) * px).rgb * float((2 - abs(x)) * (2 - abs(y))); gl_FragColor = vec4(texture2D(tC, v).rgb + c / 16. * k, 1.); }', { tC: u(null), tL: u(null), px: u(new THREE.Vector2()), k: u(.8) }),
    shaft: mat(`uniform sampler2D tC, tD; uniform vec2 sun; uniform float on, time; float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
void main(){ vec2 d = (sun - v) / float(N) * .92, q = v + d * ign(gl_FragCoord.xy); float s = 0., w = 1.; for (int i = 0; i < N; i++) { q += d; vec2 e = step(vec2(0.), q) * step(q, vec2(1.)); float open = step(.99999, texture2D(tD, q).r) * e.x * e.y; float near = exp(-dot(q - sun, q - sun) * 9.); s += open * near * w; w *= .965; } gl_FragColor = vec4(s / float(N) * on * 2.); }`, { tC: u(null), tD: u(null), sun: u(new THREE.Vector2()), on: u(0), time: u(0) }, { N: q.shafts }),
    ssr: q.ssr ? mat(`uniform sampler2D tC; uniform float wet, pud, lvl; ${POS} ${pbr.NOISE2}
void main(){ gl_FragColor = vec4(0.); float z = texture2D(tD, v).r; if (z >= 1.) return; vec3 p = vp(v); if (-p.z > 90.) return; vec3 w = (iV * vec4(p, 1.)).xyz; float brine = smoothstep(.9, .5, abs(w.y - lvl)); vec3 n = vn(v, p), wn = mat3(iV) * n; float flat1 = smoothstep(.9, .97, wn.y), pd = puddle(w.xz, pud) * wet, m = max(brine, pd) * flat1; m = max(m, wet * .22 * flat1); if (m < .02) return;
vec3 up = mat3(Vm) * normalize(vec3((pbN(w.xz * 2.3 + time * .5) - .5) * .05 * brine, 1., (pbN(w.zx * 2.1 - time * .4) - .5) * .05 * brine)), V = normalize(p), r = reflect(V, up); float fr = .04 + .96 * pow(1. - max(0., dot(-V, up)), 4.), st = .16 + -p.z * .018, t = st * (.4 + ign(gl_FragCoord.xy)); vec2 hit = vec2(-1.); float pt = 0.;
for (int i = 0; i < N; i++) { vec3 s = p + r * t; if (s.z > -.1) break; vec4 c = P * vec4(s, 1.); vec2 q = c.xy / c.w * .5 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) break; float dz = vp(q).z - s.z; if (dz > 0. && dz < st * 2.2 + t * .12) { float a = pt, b = t; for (int k = 0; k < 4; k++) { float h = (a + b) * .5; vec3 e = p + r * h; vec4 f = P * vec4(e, 1.); vec2 g = f.xy / f.w * .5 + .5; if (vp(g).z > e.z) { b = h; hit = g; } else a = h; } if (hit.x < 0.) hit = q; break; } pt = t; t += st; st *= 1.14; }
if (hit.x < 0.) return; vec2 e = smoothstep(vec2(0.), vec2(.08), hit) * smoothstep(vec2(0.), vec2(.08), 1. - hit); gl_FragColor = vec4(min(texture2D(tC, hit).rgb, vec3(6.)), m * fr * e.x * e.y); }`, { ...S, tC: u(null), wet: u(0), pud: u(.5), lvl: u(-99) }, { N: q.ssr }) : null,
    dof: mat(`uniform sampler2D tC; uniform float focus, blur; ${POS} float coc(vec2 q){ float z = -vp(q).z; return clamp((z - focus) / max(z, .1) * 1.1, -1., 1.) * blur; }
void main(){ float c0 = abs(coc(v)); vec3 s = texture2D(tC, v).rgb; float w = 1., rot = ign(gl_FragCoord.xy) * 6.2832; for (int i = 1; i < 28; i++) { float f = sqrt(float(i) / 28.), a = float(i) * 2.39996 + rot; vec2 q = v + vec2(cos(a), sin(a)) * f * 13. * px; float k = smoothstep(f * .5, f, max(abs(coc(q)), .001)) + .02; vec3 t = texture2D(tC, q).rgb; k *= 1. + dot(t, vec3(.12)); s += t * k; w += k; } gl_FragColor = vec4(s / w, c0); }`, { ...S, tC: u(null), focus: u(8), blur: u(0) }),
    final: mat(`uniform sampler2D tC, tA, tB, tS, tR, tF; uniform vec3 eye, fogC, sunC, sunD, tint, lift, gain; uniform float fogD, fogH, fogG, ao, shafts, bloom, exposure, contrast, sat, temp, vig, grain, ssr, dof; ${POS}
vec3 rrt(vec3 v){ vec3 a = v * (v + .0245786) - .000090537, b = v * (.983729 * v + .4329510) + .238081; return a / b; }
vec3 film(vec3 c){ const mat3 A = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777), B = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); return clamp(B * rrt(A * (c * exposure / .6)), 0., 1.); }
/** THE grade: linear light in, display colour out */
vec3 grade(vec3 c){ c *= mix(vec3(1.), temp > 0. ? vec3(1.10, 1., .84) : vec3(.86, 1., 1.12), abs(temp)) * tint; c = film(c); c = pow(c, vec3(1. / 2.2)); c = (c - .5) * contrast + .5; c = c * gain + lift * (1. - c); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, sat); return clamp(c, 0., 1.); }
void main(){ vec3 c = texture2D(tC, v).rgb; float z = texture2D(tD, v).r; vec3 p = vp(v); vec3 ray = normalize(mat3(iV) * p);
if (z < 1.) { float a = mix(1., texture2D(tA, v).r, ao), l = dot(c, vec3(.33)); c *= mix(vec3(a), vec3(1.), smoothstep(1.2, 3., l)); if (ssr > 0.) { vec4 r = texture2D(tR, v); c = mix(c, r.rgb, r.a); }
 float d = length(p), y = max(0., eye.y + ray.y * d + 1.), y0 = max(0., eye.y + 1.), hm = abs(ray.y * d) < .5 ? exp(-y0 / fogH) : (exp(-min(y, y0) / fogH) - exp(-max(y, y0) / fogH)) * fogH / abs(y - y0 + 1e-4 * sign(y - y0 + 1e-6));
 float f = 1. - exp(-max(0., d - 10.) / fogD * (.2 + .8 * hm)); float s = max(0., dot(ray, normalize(sunD * vec3(1., .5, 1.)))); c = mix(c, fogC * (1. + fogG * vec3(1.05, .72, .36) * pow(s, 5.)), f); }
if (dof > 0.) { vec4 b = texture2D(tF, v); c = mix(c, b.rgb, smoothstep(.04, .3, b.a)); }
float sh = 0.; for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) sh += texture2D(tS, v + vec2(x, y) * px * 5.3).r / 9.; c += sunC * sh * shafts; c += texture2D(tB, v).rgb * bloom;
c = grade(c); vec2 q = v - .5; c *= 1. - vig * smoothstep(.18, .75, dot(q, q) * 2.); float g = fract(sin(dot(gl_FragCoord.xy + fract(time) * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5; c += g * (grain * (1. - dot(c, vec3(.33)) * .7) + 1. / 255.); gl_FragColor = vec4(c, 1.); }`,
      { ...S, tA: u(null), tB: u(null), tS: u(null), tR: u(null), tF: u(null), fogC: u(new THREE.Color()), sunC: u(new THREE.Color()), tint: u(new THREE.Color()), lift: u(new THREE.Color()), gain: u(new THREE.Color()), fogD: u(500), fogH: u(46), fogG: u(.4), ao: u(1), shafts: u(.3), bloom: u(.3), exposure: u(1), contrast: u(1), sat: u(1), temp: u(0), vig: u(.2), grain: u(.03), ssr: u(0), dof: u(0) }),
  };
}
function targets(w, h, q) {
  if (T) for (const t of [T.scene, T.ao, T.ao2, T.half, T.shaft, T.refl, T.dof, T.ldr, ...T.b, ...T.c]) t.dispose(); W = w; H = h; const depth = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  T = { scene: rt(w, h, { depthBuffer: true, depthTexture: depth, samples: q.msaa }), ao: rt(w / 2, h / 2, { type: THREE.UnsignedByteType }), ao2: rt(w / 2, h / 2, { type: THREE.UnsignedByteType }), half: rt(w / 2, h / 2), shaft: rt(w / 4, h / 4), refl: rt(w / 2, h / 2), dof: rt(w / 2, h / 2), ldr: rt(w, h, { type: THREE.UnsignedByteType }), b: [], c: [] };
  for (let i = 1; i < 7; i++) { T.b.push(rt(w >> i, h >> i)); T.c.push(rt(w >> i, h >> i)); } smaa ||= new SMAAPass(w, h); smaa.setSize(w, h); smaa.renderToScreen = true;
}
const sp = new THREE.Vector3(), size = new THREE.Vector2();
function draw(scene, camera) {
  const q = PRESET[current]; R.getDrawingBufferSize(size); if (!M) build(q); if (!T || size.x !== W || size.y !== H) targets(size.x, size.y, q);
  R.info.reset(); pbr.adopt(scene); sky.aim(); R.setRenderTarget(T.scene); R.clear(); raw(scene, camera); G.sceneCost = { tris: R.info.render.triangles, calls: R.info.render.calls };
  S.P.value.copy(camera.projectionMatrix); S.iP.value.copy(camera.projectionMatrixInverse); S.iV.value.copy(camera.matrixWorld); S.Vm.value.copy(camera.matrixWorldInverse); S.eye.value.copy(camera.position); S.px.value.set(1 / W, 1 / H); S.time.value = performance.now() / 1000 % 1000; S.tD.value = T.scene.depthTexture; S.tC.value = T.scene.texture;
  const hp = [2 / W, 2 / H], L = LOOK;
  go(M.ao, T.ao); M.blur.uniforms.tA.value = T.ao.texture; M.blur.uniforms.dir.value.set(hp[0], 0); go(M.blur, T.ao2); M.blur.uniforms.tA.value = T.ao2.texture; M.blur.uniforms.dir.value.set(0, hp[1]); go(M.blur, T.ao);
  sp.copy(camera.position).addScaledVector(SUN, 400).project(camera); const face = Math.max(0, camera.getWorldDirection(size3).dot(SUN)), sh = M.shaft.uniforms; sh.tD.value = T.scene.depthTexture; sh.sun.value.set(sp.x * .5 + .5, sp.y * .5 + .5); sh.on.value = sp.z < 1 ? Math.min(1, face * 1.6) : 0; if (L.shafts > 0 && sh.on.value > .01) go(M.shaft, T.shaft); else { R.setRenderTarget(T.shaft); R.clearColor(); }
  if (M.ssr) { M.ssr.uniforms.tC.value = T.scene.texture; M.ssr.uniforms.wet.value = L.wetness; M.ssr.uniforms.lvl.value = G.waterAt ? G.waterAt(camera.position.x, camera.position.z) : WATER; M.ssr.uniforms.pud.value = L.puddles; go(M.ssr, T.refl); }
  if (L.dof) { M.half.uniforms.tC.value = T.scene.texture; M.half.uniforms.px.value.set(.5 / W, .5 / H); go(M.half, T.half); M.dof.uniforms.tC.value = T.half.texture; M.dof.uniforms.focus.value = L.dof.focus || 6; M.dof.uniforms.blur.value = L.dof.blur ?? .6; go(M.dof, T.dof); }
  M.pre.uniforms.tC.value = T.scene.texture; M.pre.uniforms.px.value.set(.5 / W, .5 / H); M.pre.uniforms.th.value = L.bloom.threshold; go(M.pre, T.b[0]);
  for (let i = 1; i < 6; i++) { M.down.uniforms.tC.value = T.b[i - 1].texture; M.down.uniforms.px.value.set(1 / T.b[i - 1].width, 1 / T.b[i - 1].height); go(M.down, T.b[i]); }
  let low = T.b[5]; for (let i = 4; i >= 0; i--) { const m = M.up.uniforms; m.tC.value = T.b[i].texture; m.tL.value = low.texture; m.px.value.set(1 / low.width, 1 / low.height); m.k.value = .35 + L.bloom.radius * .7; go(M.up, T.c[i]); low = T.c[i]; }
  const f = M.final.uniforms, g = L.grade, A = sky.air; f.tA.value = T.ao.texture; f.tB.value = low.texture; f.tS.value = T.shaft.texture; f.tR.value = T.refl.texture; f.tF.value = T.dof.texture; f.fogC.value.copy(A.fog); f.sunC.value.copy(A.sun).multiplyScalar(A.power * .17); f.fogD.value = A.dist; f.fogG.value = A.glow; f.fogH.value = L.fog.height; f.ao.value = L.ao; f.shafts.value = L.shafts; f.bloom.value = L.bloom.strength * .5; f.exposure.value = g.exposure; f.contrast.value = g.contrast; f.sat.value = g.saturation; f.temp.value = g.temperature; f.vig.value = g.vignette; f.grain.value = g.grain; f.tint.value.set(g.tint); f.lift.value.setStyle(g.lift, THREE.LinearSRGBColorSpace); f.gain.value.setStyle(g.gain, THREE.LinearSRGBColorSpace); f.ssr.value = M.ssr ? 1 : 0; f.dof.value = L.dof ? 1 : 0;
  go(M.final, T.ldr); smaa.render(R, null, T.ldr, 0, false); R.setRenderTarget(null);
}
const size3 = new THREE.Vector3();
/** 'ultra' | 'high' | 'medium' | 'low'. cull.js calls this when it measures; a menu calls choose(). */
export function setPreset(name) {
  if (!PRESET[name] || !raw) { wish = name; return; } if (name === current && (M || PRESET[name].low)) return; const q = PRESET[name]; current = name; G.gfx = name; if (M) for (const k in M) M[k]?.dispose(); M = null; if (T) W = 0;
  sky.setNext(!q.low); pbr.setPbr(!q.low, q); emit('gfx', { preset: name });
}
const saved = () => { try { return localStorage.getItem('off.gfx'); } catch { return null; } };
/** the player's choice, kept: a preset or 'auto' */
export let choice = new URLSearchParams(globalThis.location?.search || '').get('gfx') || saved() || 'auto';
export function choose(name) { choice = PRESET[name] ? name : 'auto'; try { localStorage.setItem('off.gfx', choice); } catch { /* private window */ } if (choice !== 'auto') setPreset(choice); emit('gfxChoice', { choice }); return choice; }
globalThis.__gfx = choose;
export function init() {
  R = G.renderer; if (raw || !R?.render) return; raw = R.render.bind(R); R.info.autoReset = false;
  R.render = (s, c) => { if (busy || s !== G.scene || R.getRenderTarget() || PRESET[current].low) { if (!busy && s === G.scene) R.info.reset(); raw(s, c); return; } busy = true; try { draw(s, c); } catch (e) { console.error('post.js, falling back to low:', e); busy = false; choice = 'low'; setPreset('low'); R.setRenderTarget(null); raw(s, c); } busy = false; };
  if (wish) setPreset(wish);
}
