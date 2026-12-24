// The picture: one full-screen pass after the scene, on phones as well as desktops.
//
// The scene is drawn into a multisampled half-float target (linear light, before tone mapping) with a
// depth texture. From depth the pass rebuilds where each pixel is in the world, and then:
//
//  1. Valley haze: a low mist that pools in the basin and along the water and thins with height,
//     lit by the sun (brighter looking toward it). How thick it is comes from the place's mood.
//  2. The unwritten: land far below the northern edge (the lowlands, where the writing failed) fades
//     to blank paper, its shape kept only as faint ruled contour lines, an unfinished survey drawing,
//     with a ragged edge where the last writing gives out. Further north in the valley, everything
//     goes a little paper-pale (the mood's `blank`).
//  3. Sun shafts: light through the gaps between the pillars, from the sky pixels toward the sun.
//  4. The grade: exposure and white balance in linear light, the same neutral tone curve the scene
//     used before, then contrast, saturation, teal-glaze shadows and cream highlights, a warm umber
//     vignette, and a fine fired-clay grain (which also dithers the sky's gradients).
//  5. Moments: a warm swell when a memory or echo is heard (pulse), and a cool, slightly split image
//     while he is a waveform.
//
// Mood values come from world/moods.js, blended by where he stands and eased over a second or two.

import * as THREE from 'three';
import { moodAt, easeMood, cloneMood } from '../world/moods.js';

const VERT = 'varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const FRAG = /* glsl */`
precision highp float;
uniform sampler2D tColor, tDepth;
uniform vec2 uRes;
uniform mat4 uProjInv, uCamWorld;
uniform vec3 uCamPos, uSunDir, uSunCol, uSunScreen;
uniform float uTime;
uniform float uExp, uSat, uCon, uHaze, uVig, uBlank, uShaft, uGrain, uPhase;
uniform vec3 uWB, uLift, uGain, uHazeCol;
uniform vec4 uPulse;
uniform int uTaps;
varying vec2 vUv;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec3 neutral(vec3 color) {             // three.js NeutralToneMapping (Khronos PBR Neutral)
  const float S = 0.76, D = 0.15;
  float x = min(color.r, min(color.g, color.b));
  float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
  color -= offset;
  float peak = max(color.r, max(color.g, color.b));
  if (peak < S) return color;
  float d = 1.0 - S, np = 1.0 - d * d / (peak + d - S);
  color *= np / peak;
  float g = 1.0 - 1.0 / (D * (peak - np) + 1.0);
  return mix(color, vec3(np), g);
}
vec3 toSRGB(vec3 c) { c = max(c, vec3(0.0)); return mix(pow(c, vec3(1.0 / 2.4)) * 1.055 - 0.055, c * 12.92, step(c, vec3(0.0031308))); }
float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// mist density at height y: pools on the basin floor, thins upward; never more than a little below it
float mist(float y) { return exp(-(max(y, 0.4) - 1.0) * 0.42) * (0.2 + 0.8 * smoothstep(-22.0, -4.0, y)); }   // thin over the lowlands below the edge

void main() {
  vec2 uv = vUv;
  vec3 c;
  if (uPhase > 0.002) {                 // a waveform sees the world a little split
    vec2 o = (uv - 0.5) * 0.006 * uPhase;
    c = vec3(texture2D(tColor, uv + o).r, texture2D(tColor, uv).g, texture2D(tColor, uv - o).b);
  } else c = texture2D(tColor, uv).rgb;
  float z = texture2D(tDepth, uv).x;
  bool sky = z >= 0.99999;
  vec4 vp = uProjInv * vec4(uv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); vp /= vp.w;
  vec3 wp = (uCamWorld * vp).xyz;
  vec3 ray = wp - uCamPos; float dist = length(ray); vec3 rd = ray / max(dist, 1e-4);
  float sunAmt = max(dot(rd, uSunDir), 0.0);

  if (!sky) {
    // ---- valley haze (trapezoid of the mist density along the ray; the ray is short where it matters)
    float dm = min(dist, 160.0);
    float yE = uCamPos.y + rd.y * dm;
    float od = 0.016 * uHaze * dm * (mist(uCamPos.y) + 2.0 * mist(mix(uCamPos.y, yE, 0.5)) + mist(yE)) / 4.0;
    float f = (1.0 - exp(-od)) * 0.72;
    vec3 hz = uHazeCol * (0.95 + 0.9 * pow(sunAmt, 6.0)) * mix(vec3(1.0), uSunCol, 0.35 * pow(sunAmt, 3.0));
    c = mix(c, hz, f);

    // ---- the unwritten lowlands
    float low = smoothstep(-8.0, -34.0, wp.y) * smoothstep(-62.0, -95.0, wp.z) * smoothstep(330.0, 240.0, wp.x);     // (north of the valley only: the Clay Pits and the Low Country lie as low, and were written)
    if (low > 0.001) {
      float n = vnoise(wp.xz * 0.012) * 0.6 + vnoise(wp.xz * 0.05 + 7.0) * 0.4;
      float far = smoothstep(40.0, 520.0, dist);
      float b = smoothstep(0.22, 0.85, low * (0.15 + 0.85 * far) * (0.45 + 1.0 * n));
      vec3 paper = vec3(0.8, 0.75, 0.64);
      vec3 drawn = mix(vec3(luma(c)), paper, 0.82);
      // contour lines: the shape of the land, ruled but not written
      float t = wp.y / 5.0, w = fwidth(t);
      float line = (1.0 - smoothstep(w * 0.6, w * 1.6, 0.5 - abs(fract(t) - 0.5))) * (1.0 - smoothstep(0.18, 0.45, w));
      float t2 = (wp.x + wp.z * 0.35) / 90.0, w2 = fwidth(t2);                    // the surveyor's grid, very faint
      line = max(line, 0.45 * (1.0 - smoothstep(w2 * 0.6, w2 * 1.6, 0.5 - abs(fract(t2) - 0.5))) * (1.0 - smoothstep(0.1, 0.35, w2)));
      drawn = mix(drawn, vec3(0.3, 0.26, 0.22), line * 0.55);
      c = mix(c, drawn, b);
    }
  }
  // ---- everything a little unwritten, the further from what was written (stronger far away)
  if (uBlank > 0.001) {
    float b = uBlank * (sky ? 0.5 : 0.45 + 0.55 * smoothstep(6.0, 70.0, dist));
    c = mix(c, mix(vec3(luma(c)), vec3(0.9, 0.86, 0.77) * 1.1, 0.45), b);
  }

  // ---- sun shafts: sky seen between the pillars, smeared toward the sun
  if (uShaft * uSunScreen.z > 0.01) {
    vec2 dv = (uSunScreen.xy - uv) / float(uTaps) * 0.85;
    vec2 p = uv + dv * hash(gl_FragCoord.xy + fract(uTime) * 61.0);
    float acc = 0.0, wgt = 1.0, tot = 0.0;
    for (int i = 0; i < 16; i++) {
      if (i >= uTaps) break;
      p += dv;
      acc += step(0.99999, texture2D(tDepth, clamp(p, 0.001, 0.999)).x) * wgt; tot += wgt; wgt *= 0.93;
    }
    acc /= tot;
    vec2 a = (uv - uSunScreen.xy) * vec2(uRes.x / uRes.y, 1.0);
    float fall = exp(-dot(a, a) * 1.6);
    c += uSunCol * acc * fall * uShaft * uSunScreen.z * (sky ? 0.12 : 0.32);
  }

  // ---- grade
  c *= uExp * uWB;
  c = toSRGB(neutral(c));
  float l = luma(c);
  c = mix(vec3(l), c, uSat);
  c = (c - 0.5) * uCon + 0.5;
  float sh = 1.0 - smoothstep(0.0, 0.5, l), hi = smoothstep(0.5, 1.0, l);
  c += uLift * sh;
  c *= mix(vec3(1.0), uGain, hi);

  // a memory heard: the colour drains a little toward its warmth, and light gathers at the edges
  vec2 q = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float r = length(q);
  if (uPulse.a > 0.002) {
    c = mix(c, vec3(l) * 0.7 + uPulse.rgb * 0.38, uPulse.a * 0.35);
    c += uPulse.rgb * uPulse.a * 0.22 * smoothstep(0.35, 0.95, r);
  }
  // the waveform: cooler, the light-colour of him
  c = mix(c, c * vec3(0.9, 1.0, 1.08) + vec3(0.0, 0.01, 0.025), uPhase * 0.6);

  // vignette: warm umber, like the edge of a fired dish
  float v = smoothstep(0.35, 1.05, r);
  c = mix(c, c * vec3(0.78, 0.68, 0.58), v * uVig);
  // grain: fired clay, finer in the lights; doubles as a dither
  float g = hash(gl_FragCoord.xy + fract(uTime * 7.13) * 113.0) - 0.5;
  c += g * (uGrain * (1.1 - l * 0.6) + 1.5 / 255.0);
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export class Post {
  /** opts: { mobile } */
  constructor(renderer, opts = {}) {
    this.renderer = renderer; this.mobile = !!opts.mobile;
    // linear light in half floats where the device can draw into them (it keeps the sun and the glows above 1)
    const ext = renderer.extensions, hdr = ext.has('EXT_color_buffer_float') || ext.has('EXT_color_buffer_half_float');
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType, samples: opts.mobile ? 2 : 4, depthBuffer: true });
    this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.rt.texture.minFilter = this.rt.texture.magFilter = THREE.LinearFilter;
    this.rt.texture.generateMipmaps = false;
    this.mood = cloneMood(); this._target = cloneMood();
    this.pulseA = 0; this.pulseCol = new THREE.Color('#ffd9a0'); this.phase = 0;
    const U = this.uniforms = {
      tColor: { value: this.rt.texture }, tDepth: { value: this.rt.depthTexture },
      uRes: { value: new THREE.Vector2(4, 4) }, uProjInv: { value: new THREE.Matrix4() }, uCamWorld: { value: new THREE.Matrix4() },
      uCamPos: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color(1, 0.92, 0.78) },
      uSunScreen: { value: new THREE.Vector3() }, uTime: { value: 0 },
      uExp: { value: 1 }, uSat: { value: 1 }, uCon: { value: 1 }, uHaze: { value: 1 }, uVig: { value: 0.2 }, uBlank: { value: 0 },
      uShaft: { value: 1 }, uGrain: { value: this.mobile ? 0.022 : 0.026 }, uPhase: { value: 0 },
      uWB: { value: new THREE.Vector3(1, 1, 1) }, uLift: { value: new THREE.Vector3() }, uGain: { value: new THREE.Vector3(1, 1, 1) },
      uHazeCol: { value: new THREE.Vector3(0.9, 0.82, 0.68) }, uPulse: { value: new THREE.Vector4() },
      uTaps: { value: this.mobile ? 9 : 14 },
    };
    this.mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); this.quad.frustumCulled = false;
    this.scene = new THREE.Scene(); this.scene.add(this.quad);
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.level = 'full';
    this.day = null; this._wb = new THREE.Vector3();
    this._v = new THREE.Vector3(); this._size = new THREE.Vector2();
  }

  /** 'full' | 'light' (no shafts, no multisampling) | 'off' (render straight to the screen). */
  setLevel(level) {
    if (level === this.level) return;
    this.level = level;
    const s = level === 'full' && !this.mobile ? 4 : 2;
    if (this.rt.samples !== s) { this.rt.samples = s; this.rt.dispose(); }
  }

  setSize() {
    const s = this.renderer.getDrawingBufferSize(this._size);
    const w = Math.max(1, Math.floor(s.x)), h = Math.max(1, Math.floor(s.y));
    if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    this.uniforms.uRes.value.set(w, h);
  }

  /** A swell of colour when something is remembered or heard; `kind`: memory | echo | song | stone. */
  pulse(kind = 'memory', amount = 1) {
    const col = { memory: '#ffd29a', echo: '#ffe6b8', song: '#bfe6dc', stone: '#ffc98a', erase: '#dcd2bd' }[kind] || '#ffd9a0';
    this.pulseCol.set(col); this.pulseA = Math.max(this.pulseA, amount);
  }

  /** Per frame: where he stands (for the mood), the camera, the sun. */
  update(dt, pos, camera, sunDir, sunColor, time) {
    moodAt(pos.x, pos.z, this._target);
    easeMood(this.mood, this._target, 0.9, dt);
    const m = this.mood, U = this.uniforms;
    const D = this.day;
    U.uExp.value = m.exp * (D ? D.exp : 1); U.uSat.value = m.sat * (D ? D.sat : 1); U.uCon.value = m.con; U.uHaze.value = m.haze; U.uVig.value = m.vig; U.uBlank.value = m.blank;
    U.uWB.value.fromArray(m.wb); if (D) U.uWB.value.multiply(this._wb.fromArray(D.wb)); U.uLift.value.fromArray(m.lift); U.uGain.value.fromArray(m.gain); U.uHazeCol.value.fromArray(m.hazeCol); if (D && D.hazeTint) U.uHazeCol.value.multiply(D.hazeTint);
    U.uTime.value = time;
    this.pulseA = Math.max(0, this.pulseA - dt * 0.32);
    const pa = this.pulseA * this.pulseA * (3 - 2 * this.pulseA);
    U.uPulse.value.set(this.pulseCol.r, this.pulseCol.g, this.pulseCol.b, pa);
    U.uPhase.value = this.phase;
    U.uSunDir.value.copy(sunDir); if (sunColor) U.uSunCol.value.copy(sunColor);
    // where the sun is on screen, and how much of it to smear (none when it is behind us)
    const v = this._v.copy(camera.position).addScaledVector(sunDir, 1000).project(camera);
    const ahead = camera.getWorldDirection(this._v2 || (this._v2 = new THREE.Vector3())).dot(sunDir);
    const onScreen = 1 - Math.min(1, Math.max(0, Math.max(Math.abs(v.x), Math.abs(v.y)) - 1) / 0.6);
    U.uSunScreen.value.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5, v.z < 1 && ahead > 0 ? Math.max(0, ahead) ** 0.7 * onScreen : 0);
    U.uShaft.value = this.level === 'full' ? m.shafts : 0;
  }

  render(scene, camera) {
    const R = this.renderer;
    if (this.level === 'off') { R.setRenderTarget(null); R.render(scene, camera); return; }
    this.setSize();
    camera.updateMatrixWorld();
    const U = this.uniforms;
    U.uProjInv.value.copy(camera.projectionMatrixInverse); U.uCamWorld.value.copy(camera.matrixWorld); U.uCamPos.value.setFromMatrixPosition(camera.matrixWorld);
    R.setRenderTarget(this.rt);
    R.render(scene, camera);
    R.setRenderTarget(null);
    R.render(this.scene, this.cam);
  }

  dispose() { this.rt.dispose(); this.mat.dispose(); this.quad.geometry.dispose(); }
}
