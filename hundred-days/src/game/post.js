/**
 * The picture after the scene is drawn: occlusion, glow, sun shafts, wet reflections, a soft
 * background in conversations, tone, grade and vignette.
 *
 * The scene goes into a multisampled half-float target with a depth texture. Everything between is
 * done at half resolution or less and gathered in one final pass, which also applies the shared tone
 * curve (look.js). Low quality, and devices without float targets, skip all of it: the same curve then
 * runs inside each material, so the colours agree, and the picture is only copied to the screen.
 *
 * The scene may be drawn smaller than the screen (pace.js decides how much); the last pass enlarges it
 * and sharpens what that softened. The canvas itself, and the interface over it, keep their full size.
 *
 *   occlusion   half res: reads depth, writes occlusion + depth + "is sky" in one RGBA8 texture, two blurs
 *   glow        quarter res and down, dual filter
 *   shafts      quarter res, marches the sky mask toward the sun (only while the sun is in or near view)
 *   reflections half res, only while the ground is wet: the plaza mirrored about y = 0
 *   focus       half res, only during conversations
 */
import * as THREE from 'three';
import { LOOK, SHARED, TONE, NOISE } from './look.js';
import { GpuTimer } from './pace.js';

export const POST = {
  // most: pixels drawn for the scene at once; screen: pixels of the canvas; min: how small pace.js may go
  high: { on: true, most: 3.7e6, screen: 8.3e6, min: 0.63, samples: 4, ao: 9, blur: true, shafts: true, mirror: true, dof: true },
  balanced: { on: true, most: 2.4e6, screen: 5.2e6, min: 0.63, small: true, samples: 2, ao: 6, blur: true, shafts: false, mirror: false, dof: true },
  low: { on: false, most: 2.1e6, screen: 3.7e6, min: 0.5, samples: 4 },
};

const VERT = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const DEPTH = /* glsl */`
uniform vec4 uCam; // near, far, tan(fov/2) * aspect, tan(fov/2)
float viewZ(float d) { return uCam.x * uCam.y / (uCam.y - d * (uCam.y - uCam.x)); }
vec3 viewPos(vec2 uv, float z) { return vec3((uv * 2.0 - 1.0) * uCam.zw * z, -z); }`;
// depth packed in two bytes over 120 m: 2 mm steps
const PACK = /* glsl */`
vec2 packZ(float z) { float v = min(z / 120.0, 0.9999) * 255.0; return vec2(floor(v) / 255.0, fract(v)); }
float unpackZ(vec2 p) { return (p.x * 255.0 + p.y) / 255.0 * 120.0; }`;

const AO = /* glsl */`
uniform sampler2D tDepth; uniform vec4 uAO, uSize; varying vec2 vUv; // uAO: radius, power, strength, reach
${DEPTH}${PACK}
vec3 at(vec2 uv) { return viewPos(uv, viewZ(texture2D(tDepth, uv).r)); }
void main() {
  float raw = texture2D(tDepth, vUv).r, z = viewZ(raw);
  if (raw >= 1.0) { gl_FragColor = vec4(1.0, packZ(119.9), 1.0); return; }
  float ao = 1.0;
  if (z < uAO.w) {
    vec3 p = viewPos(vUv, z);
    vec2 px = uSize.zw;
    vec3 r = at(vUv + vec2(px.x, 0.0)) - p, l = p - at(vUv - vec2(px.x, 0.0)), u = at(vUv + vec2(0.0, px.y)) - p, d = p - at(vUv - vec2(0.0, px.y));
    vec3 n = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
    float phi = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
    float reach = min(uAO.x / (z * uCam.w), 0.34), sum = 0.0; // radius in screen heights / 2
    for (int i = 0; i < SAMPLES; i++) {
      float a = (float(i) + 0.5) / float(SAMPLES), th = phi + a * 6.2831853 * TURNS, s = reach * a;
      vec2 o = vec2(cos(th) * uCam.w / uCam.z, sin(th)) * s * 0.5;
      vec3 v = at(vUv + o) - p;
      float vv = dot(v, v), f = max(0.0, 1.0 - vv / (uAO.x * uAO.x));
      sum += f * f * max(0.0, dot(v, n) - 0.012 * z * 0.25 - 0.006) / (sqrt(vv) + 0.02);
    }
    ao = pow(clamp(1.0 - sum * 2.1 / float(SAMPLES), 0.0, 1.0), uAO.y);
    ao = mix(ao, 1.0, smoothstep(uAO.w * 0.5, uAO.w, z));
  }
  gl_FragColor = vec4(ao, packZ(z), 0.0);
}`;

const AO_BLUR = /* glsl */`
uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
${PACK}
void main() {
  vec4 c = texture2D(tMap, vUv); float z = unpackZ(c.gb), s = c.r * 1.2, w = 1.2;
  for (int i = -2; i <= 2; i++) { if (i == 0) continue;
    vec4 q = texture2D(tMap, vUv + uDir * float(i));
    float k = max(0.0, 1.0 - abs(unpackZ(q.gb) - z) / (0.04 + z * 0.02)); s += q.r * k; w += k; }
  gl_FragColor = vec4(s / w, c.gba);
}`;

const DOWN = /* glsl */`
uniform sampler2D tMap; uniform vec4 uSize; uniform vec4 uBright; varying vec2 vUv; // uBright: exposure, threshold, knee
vec3 tap(vec2 o) {
  vec3 c = texture2D(tMap, vUv + o * uSize.zw).rgb;
#ifdef FIRST
  c = max(c, vec3(0.0)); float m = max(c.r, max(c.g, c.b)) * uBright.x;
  float k = clamp(m - uBright.y + uBright.z, 0.0, 2.0 * uBright.z); k = k * k / (4.0 * uBright.z + 1e-4);
  c *= uBright.x * max(k, m - uBright.y) / max(m, 1e-4);
  c /= 1.0 + 0.16 * max(c.r, max(c.g, c.b));
#endif
  return c;
}
void main() { gl_FragColor = vec4(tap(vec2(0.0)) * 0.2 + (tap(vec2(-1, -1)) + tap(vec2(1, -1)) + tap(vec2(-1, 1)) + tap(vec2(1, 1))) * 0.2, 1.0); }`;

const UP = /* glsl */`
uniform sampler2D tMap, tAdd; uniform vec4 uSize; varying vec2 vUv;
void main() {
  vec2 h = uSize.zw; vec3 c = vec3(0.0);
  c += texture2D(tMap, vUv + vec2(-h.x, 0.0) * 1.2).rgb + texture2D(tMap, vUv + vec2(h.x, 0.0) * 1.2).rgb + texture2D(tMap, vUv + vec2(0.0, h.y) * 1.2).rgb + texture2D(tMap, vUv - vec2(0.0, h.y) * 1.2).rgb;
  c += 2.0 * (texture2D(tMap, vUv + h * 0.6).rgb + texture2D(tMap, vUv - h * 0.6).rgb + texture2D(tMap, vUv + vec2(h.x, -h.y) * 0.6).rgb + texture2D(tMap, vUv + vec2(-h.x, h.y) * 0.6).rgb);
  gl_FragColor = vec4(c / 12.0 * 0.85 + texture2D(tAdd, vUv).rgb, 1.0);
}`;

const SHAFTS = /* glsl */`
uniform sampler2D tMap; uniform vec4 uSun; varying vec2 vUv; // sun uv, strength, aspect
void main() {
  vec2 to = uSun.xy - vUv; float len = length(to * vec2(uSun.w, 1.0)), s = 0.0, w = 0.0, k = 1.0;
  vec2 stp = to * min(1.0, 0.75 / max(len, 1e-3)) / 12.0;
  vec2 p = vUv + stp * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < 12; i++) { s += texture2D(tMap, p).a * k; w += k; k *= 0.9; p += stp; }
  s /= w; gl_FragColor = vec4(vec3(s * s * exp(-len * 1.9) * uSun.z), 1.0);
}`;

const MIRROR = /* glsl */`
uniform sampler2D tMap, tScene; uniform mat4 uInvView, uProjView; uniform vec4 uSurface, uHazeA; uniform vec2 uWetRange; varying vec2 vUv;
${DEPTH}${PACK}${NOISE}
void main() {
  vec4 g = texture2D(tMap, vUv); float z = unpackZ(g.gb);
  gl_FragColor = vec4(0.0);
  if (g.a > 0.5 || z > uWetRange.x) return;
  vec3 cam = uInvView[3].xyz, w = (uInvView * vec4(viewPos(vUv, z), 1.0)).xyz;
  if (w.y > 0.05 || w.y < -0.1) return;
  float pud = lhdPuddle(w.xz, uSurface.y), wet = uSurface.x;
  vec3 v = normalize(w - cam); float fres = 0.04 + 0.96 * pow(1.0 - max(-v.y, 0.0), 5.0);
  float amount = mix(0.35 * wet, 1.0, pud) * (fres * 1.3 + 0.06 * pud) * (1.0 - smoothstep(uWetRange.x * 0.5, uWetRange.x, z));
  if (amount < 0.004) return;
  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec2 rip = lhdRipple(w.xz, uSurface.z) * wet * 0.03;
  float rough = ((1.0 - pud) * 0.09 + 0.004) / (1.0 + z * 0.12);
  vec3 r = normalize(vec3(v.x + rip.x + (j - 0.5) * rough, -v.y + (fract(j * 7.31) - 0.35) * rough * 2.2, v.z + rip.y));
  gl_FragColor = vec4(uHazeA.rgb, clamp(amount * 0.8, 0.0, 0.5)); // nothing in the way: the grey sky
  float t = 0.12 + 0.1 * j; w.y = 0.0;
  for (int i = 0; i < 18; i++) {
    vec4 c = uProjView * vec4(w + r * t, 1.0); vec2 uv = c.xy / c.w * 0.5 + 0.5;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y > 1.0 || c.w <= 0.0) return;
    vec4 q = texture2D(tMap, uv); float sz = unpackZ(q.gb), gap = c.w - sz;
    if (gap > 0.0 && gap < 0.35 + t * 0.35 && q.a < 0.5) {
      float edge = smoothstep(0.0, 0.08, min(uv.x, 1.0 - uv.x)) * smoothstep(0.0, 0.08, 1.0 - uv.y);
      vec3 lit = texture2D(tScene, uv).rgb; lit *= 0.92 / (1.0 + 0.7 * max(lit.r, max(lit.g, lit.b))); // lamps and the core glow in it, they don't burn
      gl_FragColor = vec4(lit, clamp(amount * edge, 0.0, 0.72)); return;
    }
    t = t * 1.28 + 0.05;
  }
}`;

// what the stones scatter: across a little, down the picture more. Weighed by how much each point reflects, so walls and feet lend nothing
const MIRROR_BLUR = /* glsl */`
uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tMap, vUv); if (c.a <= 0.0) { gl_FragColor = vec4(0.0); return; }
  vec3 s = c.rgb * c.a; float w = 1.0, n = c.a;
  for (int i = -4; i <= 4; i++) { if (i == 0) continue; float k = exp(-float(i * i) * 0.13); vec4 q = texture2D(tMap, vUv + uDir * float(i)); if (q.a <= 0.0) continue; s += q.rgb * q.a * k; n += q.a * k; w += k; }
  gl_FragColor = vec4(s / n, n / w);}`;

const FOCUS_IN = /* glsl */`
uniform sampler2D tMap, tScene; uniform vec4 uFocus; varying vec2 vUv; // depth, range, amount
${PACK}
void main() { float z = unpackZ(texture2D(tMap, vUv).gb);
  gl_FragColor = vec4(min(texture2D(tScene, vUv).rgb, vec3(5.0)), smoothstep(0.0, 1.0, (z - uFocus.x) / uFocus.y)); }`;
const FOCUS_BLUR = /* glsl */`
uniform sampler2D tMap; uniform vec4 uSize; uniform float uRadius; varying vec2 vUv;
void main() {
  vec4 c = texture2D(tMap, vUv); float own = c.a, w = 0.08 + own; vec3 s = c.rgb * w;
  for (int i = 0; i < 14; i++) {
    float a = float(i) * 2.399963, r = sqrt((float(i) + 0.6) / 14.0) * uRadius * own;
    vec4 q = texture2D(tMap, vUv + vec2(cos(a), sin(a)) * r * uSize.zw); s += q.rgb * q.a; w += q.a;
  }
  gl_FragColor = vec4(s / w, own);
}`;

// enlarging: sharpen across the four neighbours, never past their own range, so edges get crisp but not ringed
const SHARP = /* glsl */`
uniform vec4 uUp; // texel of the drawn picture, strength
vec3 crisp(sampler2D t, vec2 uv, vec3 c) {
  vec3 a = texture2D(t, uv - vec2(uUp.x, 0.0)).rgb, b = texture2D(t, uv + vec2(uUp.x, 0.0)).rgb, d = texture2D(t, uv - vec2(0.0, uUp.y)).rgb, e = texture2D(t, uv + vec2(0.0, uUp.y)).rgb;
  return clamp(c + (c - 0.25 * (a + b + d + e)) * uUp.z, min(c, min(min(a, b), min(d, e))), max(c, max(max(a, b), max(d, e))));
}`;
const COPY = /* glsl */`uniform sampler2D tScene; varying vec2 vUv; ${SHARP}
void main() { vec3 c = texture2D(tScene, vUv).rgb; if (uUp.z > 0.0) c = crisp(tScene, vUv, c); gl_FragColor = vec4(c, 1.0); }`;

const FINAL = /* glsl */`
uniform sampler2D tScene, tDepth, tAO, tGlow, tShafts, tMirror, tFocus;
uniform vec4 uSize, uHalf, uMix, uFx; uniform vec3 uShaftCol; varying vec2 vUv; // uMix: exposure, glow, vignette, focus; uFx: ao, shafts, mirror
${DEPTH}${PACK}${TONE}${SHARP}
void main() {
  vec3 c = texture2D(tScene, vUv).rgb; if (uUp.z > 0.0) c = crisp(tScene, vUv, c);
  float raw = texture2D(tDepth, vUv).r, z = min(viewZ(raw), 119.0);
  // occlusion and reflections come from half resolution: weigh the four texels around by depth
  vec2 g = vUv * uHalf.xy - 0.5, b = floor(g), f = g - b; float w = 0.0, ao = 0.0; vec2 best = vUv; float bw = -1.0;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(float(i & 1), float(i >> 1)), uv = (b + o + 0.5) * uHalf.zw; vec4 q = texture2D(tAO, uv);
    vec2 m = mix(1.0 - f, f, o); float k = (m.x * m.y + 0.02) / (0.02 + abs(unpackZ(q.gb) - z) / (0.2 + z * 0.1));
    ao += q.r * k; w += k; if (k > bw) { bw = k; best = uv; }
  }
  ao /= w;
#ifdef MIRROR
  if (uFx.z > 0.0) { vec4 m = texture2D(tMirror, mix(best, vUv, 0.75)); c = mix(c, m.rgb, m.a); }
#endif
  if (raw < 1.0) { // light sources aren't darkened, and what sits in shade goes cool rather than grey
    float lum = dot(c, vec3(0.3, 0.6, 0.1)) * uMix.x, k = uFx.x * (1.0 - 0.45 * smoothstep(0.25, 1.1, lum) - 0.55 * smoothstep(1.1, 2.4, lum));
    float a = mix(1.0, ao, k); c *= a * mix(vec3(0.86, 0.92, 1.10), vec3(1.0), a);
  }
#ifdef FOCUS
  if (uMix.w > 0.0) { vec4 s = texture2D(tFocus, vUv); c = mix(c, s.rgb, smoothstep(0.02, 0.35, s.a * uMix.w)); }
#endif
  c = c * uMix.x + texture2D(tGlow, vUv).rgb * uMix.y;
#ifdef SHAFTS
  if (uFx.y > 0.0) c += uShaftCol * texture2D(tShafts, vUv).r;
#endif
  vec2 v = (vUv - 0.5) * vec2(1.0, 0.92); c *= 1.0 - uMix.z * smoothstep(0.12, 0.62, dot(v, v) * 1.7);
  c = lhdTone(c);
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
}`;

const sunP = new THREE.Vector3(), fwd = new THREE.Vector3(), sizeV = new THREE.Vector2();

export class Post {
  constructor(renderer, scene, camera) {
    this.r = renderer; this.scene = scene; this.camera = camera;
    this.level = 'low'; this.q = POST.low; this.focus = 0; this.t = null;
    const gl = renderer.getContext();
    this.float = !!(renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
    if (this.float) try { // not every device can multisample a float target
      const s = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA16F, gl.SAMPLES); this.maxSamples = s?.length ? Math.max(...s) : 0;
    } catch (e) { this.maxSamples = 0; }
    const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
    this.quad = new THREE.Mesh(tri); this.quad.frustumCulled = false; this.quad.matrixAutoUpdate = false;
    this.cam = new THREE.Camera();
    this.view = new THREE.Scene(); this.view.add(this.quad); this.view.matrixWorldAutoUpdate = false;
    this.u = {
      uCam: { value: new THREE.Vector4() }, uAO: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector4() }, uHalf: { value: new THREE.Vector4() },
      uMix: { value: new THREE.Vector4() }, uFx: { value: new THREE.Vector4() }, uSun: { value: new THREE.Vector4() }, uFocus: { value: new THREE.Vector4() },
      uBright: { value: new THREE.Vector4() }, uDir: { value: new THREE.Vector2() }, uShaftCol: { value: new THREE.Vector3() }, uRadius: { value: 3 },
      uUp: { value: new THREE.Vector4() },
      uInvView: { value: new THREE.Matrix4() }, uProjView: { value: new THREE.Matrix4() }, uWetRange: { value: new THREE.Vector2(34, 0) },
      tMap: { value: null }, tAdd: { value: null }, tScene: { value: null }, tDepth: { value: null }, tAO: { value: null }, tGlow: { value: null }, tShafts: { value: null }, tMirror: { value: null }, tFocus: { value: null },
      ...SHARED,
    };
    this.mats = {}; this.scale = 1; this.timer = new GpuTimer(gl); this.w = this.h = 1;
    // eleven bits a channel where the eye can't tell: half the memory traffic of half floats
    try { const s = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.R11F_G11F_B10F, gl.SAMPLES); this.smallFloat = this.float && renderer.extensions.has('EXT_color_buffer_float') && s?.length > 0; } catch (e) { this.smallFloat = false; }
  }

  /** 'high' | 'balanced' | 'low' */
  setLevel(name) {
    this.level = name; const q = POST[name] || POST.low;
    const on = q.on && this.float;
    if (q !== this.q) { for (const m of Object.values(this.mats)) m.dispose(); this.mats = {}; this._free(); }
    this.q = on ? q : { ...POST.low, most: q.most, screen: q.screen, min: q.min };
  }
  get active() { return this.q.on; }

  _mat(name, frag, defines = {}, extra = {}) {
    return (this.mats[name] ||= new THREE.ShaderMaterial({ name: 'post-' + name, uniforms: this.u, vertexShader: VERT, fragmentShader: frag, defines, depthTest: false, depthWrite: false, toneMapped: false, ...extra }));
  }
  _free() { if (this.t) { for (const t of Object.values(this.t)) { t.depthTexture?.dispose(); t.dispose(); } this.t = null; } }

  /** How large the canvas may be, in pixels per CSS pixel. */
  screenRatio(w, h) { return Math.min(devicePixelRatio || 1, 2, Math.sqrt(this.q.screen / (w * h))); }
  /** Size of the drawn picture for a canvas of w by h. */
  _size(w, h) { const k = Math.min(1, Math.sqrt(this.q.most / (w * h))) * this.scale; this.w = Math.max(2, Math.round(w * k)); this.h = Math.max(2, Math.round(h * k)); }

  _targets(w, h) {
    const T = this.t;
    if (T && T.scene.width === w && T.scene.height === h) return T;
    this._free();
    const q = this.q, dense = h / innerHeight > 1.6, // twice the screen's own pixels needs half the smoothing
      samples = Math.min(this.maxSamples, dense ? Math.min(2, q.samples) : q.samples);
    this.samples = samples;
    if (!q.on) { // finished colours, as if drawn to the screen: three.js puts the tone curve in the materials for a target marked like this
      const scene = new THREE.WebGLRenderTarget(w, h, { samples, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, colorSpace: this.r.outputColorSpace, internalFormat: 'RGBA8' }); scene.isXRRenderTarget = true;
      return (this.t = { scene });
    }
    const light = this.smallFloat ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : {};
    const half = (o) => ({ type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o });
    const at = (d, o) => new THREE.WebGLRenderTarget(Math.max(1, Math.ceil(w / d)), Math.max(1, Math.ceil(h / d)), half(o));
    const scene = at(1, { depthBuffer: true, samples, ...(q.small ? light : {}) });
    scene.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    const bytes = { type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    const t = this.t = { scene, aoA: at(2, bytes), aoB: at(2, bytes), g4: at(4, light), g8: at(8, light), g16: at(16, light), g32: at(32, light), u16: at(16, light), u8: at(8, light), u4: at(4, light) };
    if (q.shafts) { t.shafts = at(4, { type: THREE.UnsignedByteType }); t.shaftsB = at(4, { type: THREE.UnsignedByteType }); }
    if (q.mirror) { t.mirror = at(2); t.mirrorB = at(2); }
    if (q.dof) { t.focA = at(2); t.focB = at(2); }
    return t;
  }

  _pass(mat, target, source) {
    const u = this.u, r = this.r;
    if (source) u.tMap.value = source.texture;
    const s = source || target;
    if (s) u.uSize.value.set(s.width, s.height, 1 / s.width, 1 / s.height);
    this.quad.material = mat; mat.uniformsNeedUpdate = true;
    r.setRenderTarget(target); r.render(this.view, this.cam);
    this.passes++;
  }

  /** Start compiling every pass this quality can use, so none is met for the first time in play. */
  warm() {
    const q = this.q, r = this.r; r.getDrawingBufferSize(sizeV); this._size(sizeV.x, sizeV.y); const T = this._targets(this.w, this.h), go = (m, t) => { this.quad.material = m; r.setRenderTarget(t); r.compile(this.view, this.cam); };
    if (!q.on) go(this._mat('copy', COPY), null);
    else {
      go(this._mat('ao', AO, { SAMPLES: q.ao, TURNS: q.ao > 7 ? '4.0' : '2.0' }), T.aoA); go(this._mat('aoBlur', AO_BLUR), T.aoB); go(this._mat('first', DOWN, { FIRST: '' }), T.g4); go(this._mat('down', DOWN), T.g8); go(this._mat('up', UP), T.u8);
      if (q.shafts) { go(this._mat('shafts', SHAFTS), T.shafts); go(this._mat('soften', DOWN), T.shaftsB); }
      if (q.mirror) { go(this._mat('mirror', MIRROR), T.mirror); go(this._mat('mirrorBlur', MIRROR_BLUR), T.mirrorB); }
      if (q.dof) { go(this._mat('focusIn', FOCUS_IN), T.focA); go(this._mat('focus', FOCUS_BLUR), T.focB); }
      go(this._mat('final', FINAL, this._defs()), null);
    }
    r.setRenderTarget(T.scene);
    return T.scene;
  }
  _defs() { const q = this.q; return { ...(q.shafts ? { SHAFTS: '' } : {}), ...(q.mirror ? { MIRROR: '' } : {}), ...(q.dof ? { FOCUS: '' } : {}) }; }

  /** Draw the frame. talk 0..1: how far into a conversation shot; focus: distance of the speakers; out: a picture to keep instead of the screen (ui/stage.js). */
  render(sky, { talk = 0, focus = 3, mist = 0, out = null, size = null } = {}) {
    const r = this.r, cam = this.camera; this.passes = 0;
    r.info.autoReset = false; r.info.reset();
    if (size) { sizeV.copy(size); this.w = size.x; this.h = size.y; } else { r.getDrawingBufferSize(sizeV); this._size(sizeV.x, sizeV.y); }
    const T = this._targets(this.w, this.h), u = this.u, q = this.q, S = SHARED, up = sizeV.y / this.h;
    u.uUp.value.set(1 / this.w, 1 / this.h, up > 1.02 ? Math.min(0.75, 0.3 + (up - 1) * 0.6) : 0, 0);
    this.timer.begin();
    if (!q.on) {
      r.setRenderTarget(T.scene); r.render(this.scene, cam); this.sceneCalls = r.info.render.calls; u.tScene.value = T.scene.texture;
      const auto = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; this._pass(this._mat('copy', COPY), out, null); r.shadowMap.autoUpdate = auto; this.timer.end(); return;
    }
    r.setRenderTarget(T.scene); r.render(this.scene, cam);
    this.sceneCalls = r.info.render.calls;
    const shadows = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;

    const th = Math.tan(cam.fov * Math.PI / 360) / cam.zoom;
    u.uCam.value.set(cam.near, cam.far, th * cam.aspect, th);
    u.uAO.value.set(LOOK.ao.radius, LOOK.ao.power, LOOK.ao.strength, LOOK.ao.reach);
    u.tDepth.value = T.scene.depthTexture; u.tScene.value = T.scene.texture;
    u.uHalf.value.set(T.aoA.width, T.aoA.height, 1 / T.aoA.width, 1 / T.aoA.height);

    // occlusion, with depth and the sky mask alongside
    this._pass(this._mat('ao', AO, { SAMPLES: q.ao, TURNS: q.ao > 7 ? '4.0' : '2.0' }), T.aoA);
    const blur = this._mat('aoBlur', AO_BLUR);
    u.uDir.value.set(1 / T.aoA.width, 0); this._pass(blur, T.aoB, T.aoA);
    u.uDir.value.set(0, 1 / T.aoA.height); this._pass(blur, T.aoA, T.aoB);
    u.tAO.value = T.aoA.texture;

    // glow
    const B = LOOK.bloom;
    u.uBright.value.set(sky.exposure, B.threshold, B.knee, 0);
    const down = this._mat('down', DOWN), grow = this._mat('up', UP);
    this._pass(this._mat('first', DOWN, { FIRST: '' }), T.g4, T.scene);
    this._pass(down, T.g8, T.g4); this._pass(down, T.g16, T.g8); this._pass(down, T.g32, T.g16);
    u.tAdd.value = T.g16.texture; this._pass(grow, T.u16, T.g32);
    u.tAdd.value = T.g8.texture; this._pass(grow, T.u8, T.u16);
    u.tAdd.value = T.g4.texture; this._pass(grow, T.u4, T.u8);
    u.tGlow.value = T.u4.texture;

    // sun shafts
    let shafts = 0;
    if (q.shafts) {
      sunP.copy(sky.uniforms.sunDir.value); cam.getWorldDirection(fwd);
      const face = sunP.dot(fwd), c = sky.uniforms.sunCol.value;
      if (face > 0.1 && sunP.y > -0.02 && c.r > 0.01) {
        sunP.multiplyScalar(100).add(cam.position).project(cam);
        const sx = sunP.x * 0.5 + 0.5, sy = sunP.y * 0.5 + 0.5, off = Math.max(Math.abs(sx - 0.5), Math.abs(sy - 0.5)) - 0.5;
        shafts = LOOK.shafts * Math.max(0, 1 - Math.max(0, off) / 0.55);
        if (shafts > 0.01) {
          u.uSun.value.set(sx, sy, 1, cam.aspect); this._pass(this._mat('shafts', SHAFTS), T.shafts, T.aoA); this._pass(this._mat('soften', DOWN), T.shaftsB, T.shafts);
          u.uShaftCol.value.set(c.r, c.g, c.b).multiplyScalar(shafts * sky.exposure); u.tShafts.value = T.shaftsB.texture;
        }
      }
    }
    // the wet plaza as a mirror
    const wet = q.mirror && S.uSurface.value.x > 0.03;
    if (wet) {
      u.uInvView.value.copy(cam.matrixWorld); u.uProjView.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
      this._pass(this._mat('mirror', MIRROR), T.mirror, T.aoA); const soak = this._mat('mirrorBlur', MIRROR_BLUR);
      u.uDir.value.set(1.1 / T.mirror.width, 0); this._pass(soak, T.mirrorB, T.mirror); u.uDir.value.set(0, 1.7 / T.mirror.height * Math.max(1, T.mirror.height / 400)); this._pass(soak, T.mirror, T.mirrorB); u.tMirror.value = T.mirror.texture;
    }
    // conversations: everything well behind the speakers goes soft
    const soft = q.dof && talk > 0.02;
    if (soft) {
      u.uFocus.value.set(focus + 0.9, 7, talk, 0); u.uRadius.value = LOOK.dof * talk * T.focA.height / 400;
      this._pass(this._mat('focusIn', FOCUS_IN), T.focA, T.aoA); this._pass(this._mat('focus', FOCUS_BLUR), T.focB, T.focA); u.tFocus.value = T.focB.texture;
    }

    u.uMix.value.set(sky.exposure, B.strength + B.mist * mist, LOOK.vignette, soft ? talk : 0);
    u.uFx.value.set(LOOK.ao.strength, shafts > 0.01 ? 1 : 0, wet ? 1 : 0, 0);
    u.uSize.value.set(sizeV.x, sizeV.y, 1 / sizeV.x, 1 / sizeV.y);
    this._pass(this._mat('final', FINAL, this._defs()), out);
    r.shadowMap.autoUpdate = shadows; this.timer.end();
  }
}
