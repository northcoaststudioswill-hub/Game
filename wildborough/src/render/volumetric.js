// Light you can see in the air. The scene is drawn to a texture along with its depth; a small second picture then walks along every
// line of sight asking how much light reaches the air there (the sun's own shadow map says what's in the way), and that is
// smoothed and laid over the scene. Outdoors: sun and moon shafts, haze round the lamps, headlights and the lighthouse.
// Indoors: sunlight slanting in at the windows, and the bright patches it leaves on the floor.
import * as THREE from 'three';
import { LAMP } from './groundmaps.js';

export const CONES = 6;
const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const COMMON = `precision highp float; precision highp sampler2D; varying vec2 vUv;
uniform sampler2D depthT; uniform vec4 rect; uniform mat4 invPV; uniform vec3 eye; uniform float room, reach;
uniform vec3 roomO, roomS, winDir, winCol;
vec3 worldAt(vec2 uv, float z){ vec4 p = invPV * vec4(vec3(uv, z) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
// how much window light gets to a point in a room: follow the light back to the wall and see whether it came in at a window
float pane(vec3 p, float soft){ vec3 q = p - roomO; float sx = sign(winDir.x), tt = (sx * roomS.x * 0.5 - q.x) / winDir.x; if (tt < 0.0) return 0.0; vec2 h = q.yz + winDir.yz * tt; h.y = abs(h.y) - roomS.z * 0.25; h.x -= 2.0;
  float s = soft * (1.0 + tt * 0.35); float a = smoothstep(0.76 + s, 0.76 - s, abs(h.x)) * smoothstep(0.64 + s, 0.64 - s, abs(h.y)); float bar = max(smoothstep(0.035 + s * 0.7, 0.02, abs(h.y)), smoothstep(0.035 + s * 0.7, 0.02, abs(h.x - 0.15))); return a * (1.0 - 0.75 * bar * smoothstep(0.30, 0.04, s)); }
bool inRoom(vec3 p, float e){ vec3 q = abs(p - roomO - vec3(0.0, roomS.y * 0.5, 0.0)); return q.x < roomS.x * 0.5 + e && q.y < roomS.y * 0.5 + e && q.z < roomS.z * 0.5 + e; }`;
const MARCH = `${COMMON}
precision highp sampler2DShadow;
uniform sampler2DShadow shadowT; uniform mat4 shadowM; uniform vec3 sunDir, sunCol; uniform float hasShadow, mist, time, lampK; uniform sampler2D lampMap;
uniform vec4 coneP[${CONES}]; uniform vec4 coneD[${CONES}]; uniform vec3 coneC[${CONES}];
float h21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), f.x), f.y); }
void main(){
  float z = texture2D(depthT, rect.xy + vUv * rect.zw).r; vec3 end = worldAt(vUv, z), V = end - eye; float far = length(V); V /= far; float L = min(far, reach);
  float dith = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(0.06711056, 0.00583715)))); vec3 sum = vec3(0.0);
  if (room > 0.5) {
    // only the stretch of the line that's inside the room
    vec3 lo = roomO - vec3(roomS.x, 0.0, roomS.z) * 0.5, hi = roomO + vec3(roomS.x * 0.5, roomS.y, roomS.z * 0.5), a = (lo - eye) / V, b = (hi - eye) / V, mn = min(a, b), mx = max(a, b); float t0 = max(max(mn.x, mn.y), max(mn.z, 0.0)), t1 = min(min(mx.x, mx.y), min(mx.z, far));
    if (t1 > t0) { float st = (t1 - t0) / float(STEPS); for (int i = 0; i < STEPS; i++) { vec3 p = eye + V * (t0 + (float(i) + dith) * st); float w = pane(p, 0.05); if (w > 0.0) sum += winCol * w * st * (0.75 + 0.5 * vn(p.xz * 1.7 + vec2(p.y * 1.3 - time * 0.12, time * 0.07))); } }
    sum *= 0.13;
  } else {
    float mu = dot(V, sunDir), phase = 0.10 + 0.30 * pow(max(mu, 0.0), 3.0) + 0.34 * pow(max(mu, 0.0), 14.0), prev = 0.0;
    for (int i = 0; i < STEPS; i++) {
      float f = (float(i) + dith) / float(STEPS), t = L * f * (0.35 + 0.65 * f), st = t - prev; prev = t; vec3 p = eye + V * t;
      vec2 lm = abs(p.x) < 258.0 && abs(p.z) < 258.0 ? texture2D(lampMap, p.xz / 520.0 + 0.5).rg : vec2(0.0); float up = p.y - max(lm.y, 0.0);
      float air = (0.22 + 0.95 * exp(-max(up, 0.0) * 0.16)) * (0.62 + 0.76 * vn(p.xz * 0.075 + vec2(time * 0.05, p.y * 0.05)));
      float lit = 0.72; if (hasShadow > 0.5) { vec3 s = (shadowM * vec4(p, 1.0)).xyz; vec2 e = abs(s.xy - 0.5); if (max(e.x, e.y) < 0.5 && s.z < 1.0) lit = mix(texture(shadowT, vec3(s.xy, s.z - 0.0008)), lit, smoothstep(0.40, 0.495, max(e.x, e.y))); }
      sum += sunCol * (phase * mist * air * lit * st * 0.034);
      if (lampK > 0.01) { float g = lm.x * lampK; sum += vec3(1.0, 0.62, 0.30) * (g * g * exp(-abs(up - 2.9) * 0.62) * st * 0.095 * (0.7 + 0.3 * mist)); }
    }
    // beams with a source: worked out exactly, so they stay clean however thin they are
    for (int i = 0; i < ${CONES}; i++) { float R = coneP[i].w; if (R < 0.5) continue; vec3 A = coneP[i].xyz, D = coneD[i].xyz, w0 = eye - A; float b = dot(V, D), d = dot(V, w0), e = dot(D, w0), den = max(1.0 - b * b, 1e-4);
      float s = clamp((e - b * d) / den, 0.0, R), t = clamp(b * s - d, 0.0, far); s = clamp(dot(eye + V * t - A, D), 0.0, R); float dist = length(eye + V * t - A - D * s), rad = 0.10 + s * coneD[i].w, g = dist / rad;
      float fade = 1.0 - s / R; sum += coneC[i] * exp(-g * g * 2.2) * fade * fade * min(inversesqrt(den), 3.5) * (0.35 + 0.65 / (1.0 + s * 0.18)); }
  }
  sum = 0.62 * (1.0 - exp(-sum * 1.7)); // (looking into the sun glows; it never bleaches the picture)
  gl_FragColor = vec4(sqrt(clamp(sum, 0.0, 1.0)) + (dith - 0.5) / 255.0, clamp(L / reach, 0.0, 1.0));
}`;
const LAY = `${COMMON}
uniform sampler2D sceneT, volT; uniform vec2 volPx, volS;
void main(){
  vec2 uv = rect.xy + vUv * rect.zw; vec3 c = texture2D(sceneT, uv).rgb; float z = texture2D(depthT, uv).r; vec3 p = worldAt(vUv, z); float me = clamp(length(p - eye) / reach, 0.0, 1.0);
  // the small picture, blurred only across things at the same distance, so light never bleeds round an edge
  vec4 acc = vec4(0.0); float ws = 0.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec4 s = texture2D(volT, clamp(vUv * volS + vec2(float(i), float(j)) * volPx * 1.25, volPx * 0.5, volS - volPx * 0.5)); float w = (i == 0 && j == 0 ? 1.5 : 1.0) / (1.0 + abs(s.a - me) * 60.0); acc += vec4(s.rgb, 0.0) * w; ws += w; }
  vec3 v = acc.rgb / ws; v *= v;
  if (room > 0.5 && inRoom(p, 0.05)) { vec3 q = p - roomO; float w = pane(p, 0.05); c = min(vec3(1.0), c * (1.0 + winCol * w * 0.62) + winCol * w * 0.035); }
  gl_FragColor = vec4(c + v * (1.0 - c), 1.0);
}`;

export class Volumetrics {
  constructor(renderer) {
    this.r = renderer; this.cones = Array.from({ length: CONES }, () => ({ p: new THREE.Vector4(), d: new THREE.Vector4(0, 0, 1, 0.1), c: new THREE.Color() }));
    this.on = true; this.fine = !/Mobi|iPhone|iPad|Android/.test(navigator.userAgent); this.size = new THREE.Vector2(); this.real = !!(renderer.capabilities && renderer.getDrawingBufferSize);
    this.u = { depthT: { value: null }, rect: { value: new THREE.Vector4() }, invPV: { value: new THREE.Matrix4() }, eye: { value: new THREE.Vector3() }, room: { value: 0 }, reach: { value: 95 }, roomO: { value: new THREE.Vector3() }, roomS: { value: new THREE.Vector3(1, 1, 1) }, winDir: { value: new THREE.Vector3(1, 0.5, 0.2) }, winCol: { value: new THREE.Color() },
      shadowT: { value: null }, shadowM: { value: new THREE.Matrix4() }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() }, hasShadow: { value: 0 }, mist: { value: 1 }, time: { value: 0 }, lampK: LAMP.lampK, lampMap: LAMP.lampMap,
      coneP: { value: this.cones.map((c) => c.p) }, coneD: { value: this.cones.map((c) => c.d) }, coneC: { value: this.cones.map((c) => c.c) }, sceneT: { value: null }, volT: { value: null }, volPx: { value: new THREE.Vector2() }, volS: { value: new THREE.Vector2(1, 1) } };
    if (!this.real) return;
    const mk = (fragmentShader, defines = {}) => new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: VERT, fragmentShader, defines, depthTest: false, depthWrite: false, toneMapped: false, fog: false });
    this.march = mk(MARCH, { STEPS: this.fine ? 18 : 11 }); this.lay = mk(LAY);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.march); this.quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(this.quad); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  }
  fit() {
    this.r.getDrawingBufferSize(this.size); const w = Math.max(2, this.size.x), h = Math.max(2, this.size.y); if (this.rt && this.rt.width === w && this.rt.height === h) return;
    this.drop(); const depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    // written exactly as the screen would be (tone mapped, sRGB, smoothed edges), so turning this on changes nothing but the light
    this.rt = new THREE.WebGLRenderTarget(w, h, { samples: this.fine ? 4 : 2, depthTexture, internalFormat: 'RGBA8', colorSpace: THREE.SRGBColorSpace, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.rt.isXRRenderTarget = true; this.rt.scissorTest = true;
    const k = this.fine ? 0.5 : 0.36; this.vol = new THREE.WebGLRenderTarget(Math.ceil(w * k), Math.ceil(h * k), { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); this.vol.scissorTest = true;
    this.u.depthT.value = depthTexture; this.u.sceneT.value = this.rt.texture; this.u.volT.value = this.vol.texture;
  }
  drop() { if (this.rt) { this.rt.depthTexture.dispose(); this.rt.dispose(); this.vol.dispose(); this.rt = this.vol = null; } }
  cone(i, x, y, z, reach, dx, dy, dz, spread, r, g, b) { const c = this.cones[i], L = Math.hypot(dx, dy, dz) || 1; c.p.set(x, y, z, reach); c.d.set(dx / L, dy / L, dz / L, spread); c.c.setRGB(r, g, b); }
  /** Draw one view (x, y, w, h in screen units, like setViewport) with its light. */
  render(scene, cam, v, mode, sun) {
    const r = this.r, u = this.u; if (!this.on || !this.real || mode === 'plain') { r.render(scene, cam); return; }
    this.fit(); const pr = r.getPixelRatio(), W = this.rt.width, H = this.rt.height, x = Math.floor(v.x * pr), y = Math.floor(v.y * pr), w = Math.min(W - x, Math.round(v.w * pr)), h = Math.min(H - y, Math.round(v.h * pr));
    this.rt.viewport.set(x, y, w, h); this.rt.scissor.set(x, y, w, h); r.setRenderTarget(this.rt); r.render(scene, cam);
    u.rect.value.set(x / W, y / H, w / W, h / H); u.invPV.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).invert(); cam.getWorldPosition(u.eye.value); u.room.value = mode === 'room' ? 1 : 0; u.reach.value = mode === 'room' ? 40 : 95;
    const map = sun && sun.shadow && sun.shadow.map; u.hasShadow.value = map && map.depthTexture ? 1 : 0; if (map && map.depthTexture) { u.shadowT.value = map.depthTexture; u.shadowM.value.copy(sun.shadow.matrix); }
    // the small picture is used one view at a time, from its corner
    const vw = Math.max(2, Math.floor(w * this.vol.width / W)), vh = Math.max(2, Math.floor(h * this.vol.height / H)); this.vol.viewport.set(0, 0, vw, vh); this.vol.scissor.set(0, 0, vw, vh); u.volPx.value.set(1 / this.vol.width, 1 / this.vol.height); u.volS.value.set(vw / this.vol.width, vh / this.vol.height);
    const SM = r.shadowMap, need = SM.needsUpdate, auto = SM.autoUpdate; SM.autoUpdate = false; this.quad.material = this.march; r.setRenderTarget(this.vol); r.render(this.scene, this.cam); this.quad.material = this.lay; r.setRenderTarget(null); r.render(this.scene, this.cam); SM.autoUpdate = auto; SM.needsUpdate = need;
  }
}
