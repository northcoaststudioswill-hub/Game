// Contour Anatomy shaders.
//
// Layer order (back to front), all sharing one skeleton:
//   1. back contours    far-side rings, dim, seen through the body
//   2. energy           internal filaments / cores with travelling pulses
//   3. sections         luminous joint cross-sections
//   4. shell (depth)    guide-surface depth pre-pass -> single-layer translucency
//   5. shell (colour)   smoky amber glass with ivory anatomical plates
//   6. front contours   crisp near-side rings and facial contours
//   7. eyes
// No post-processing is involved; readability on bright and dark backgrounds
// comes from the dark-glass shell underneath bright ivory line work.

import * as THREE from 'three';

export function createContourUniforms() {
  return {
    uTime: { value: 0 },
    uPixelScale: { value: 0.001 },          // world units per pixel at unit view depth
    uThickness: { value: 1 },
    uLuminosity: { value: 1 },
    uEnergyVis: { value: 1 },
    uMorph: { value: 0 },                    // right-arm reinforcement 0..1
    uRegionGain: { value: [1, 1, 1, 1, 1, 1] },
    uWave: { value: new THREE.Vector4(-100, 0, 0, 0) },   // landing compression wave: (startTime, strength)
    uSurge: { value: new THREE.Vector4(-100, 0, 0, 0) },  // energy surge along a limb: (startTime, strength, region, speed)
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.6, 0.7, 0.75) },
    uColIvory: { value: new THREE.Color('#fff6e0') },
    uColGold: { value: new THREE.Color('#f2c56b') },
    uColAmber: { value: new THREE.Color('#d39a42') },
    uColDeep: { value: new THREE.Color('#3a2511') },
    uShellAlpha: { value: 1 },
    uConstruct: { value: 0 },                // debug: 1 = opaque guide surfaces
    uFlash: { value: 0 },                    // whole-body flash (memory absorb)
    uTrail: { value: new THREE.Vector3() },  // crest follow-through, character-local
  };
}

const SKIN_FN = /* glsl */`
  #include <common>
  #include <skinning_pars_vertex>
  #ifdef USE_SKINNING
  mat4 skinMatrix() {
    mat4 bm = getBoneMatrix(skinIndex.x) * skinWeight.x + getBoneMatrix(skinIndex.y) * skinWeight.y
            + getBoneMatrix(skinIndex.z) * skinWeight.z + getBoneMatrix(skinIndex.w) * skinWeight.w;
    return bindMatrixInverse * bm * bindMatrix;
  }
  #else
  mat4 skinMatrix() { return mat4(1.0); }
  #endif
  float morphAmount(float stagger, float m) { return smoothstep(stagger * 0.6, stagger * 0.6 + 0.4, m); }
`;

const ENERGY_FN = /* glsl */`
  uniform float uTime;
  uniform float uRegionGain[6];
  uniform vec4 uWave;
  uniform vec4 uSurge;
  float regionGain(float region) { return uRegionGain[int(region + 0.5)]; }
  // compression wave rising from the feet after a landing; returns 0..1
  float landingWave(float h) {
    float age = uTime - uWave.x;
    if (age < 0.0 || age > 1.2) return 0.0;
    float front = age * 2.6;
    float d = (h - front) / 0.09;
    return uWave.y * exp(-d * d) * exp(-age * 2.2);
  }
  // surge travelling outward from the heart along one region
  float surge(float flow, float region) {
    float age = uTime - uSurge.x;
    if (age < 0.0 || age > 1.0) return 0.0;
    float match = 1.0 - step(0.5, abs(region - uSurge.z));
    float front = 0.1 + age * uSurge.w;
    float d = (flow - front) / 0.10;
    return uSurge.y * match * exp(-d * d) * (1.0 - age);
  }
`;

// ---------------------------------------------------------------------------------- ribbons (contours + energy)
const RIBBON_VERT = /* glsl */`
  ${SKIN_FN}
  ${ENERGY_FN}
  attribute vec3 aTangent;
  attribute vec3 aNormal;
  attribute vec4 aParams;   // side, width, brightness, phase
  attribute vec4 aFlow;     // flow coordinate, height, region, distance along line
  attribute vec3 aAltPos;
  attribute vec3 aAltTangent;
  attribute vec3 aAltNormal;
  attribute vec3 aMorph;    // stagger, width multiplier at morph 0 / 1
  uniform float uPixelScale;
  uniform float uThickness;
  uniform float uMorph;
  uniform float uPass;      // 0 = far side, 1 = near side, 2 = internal (no facing), 3 = crest quills
  uniform vec3 uTrail;
  varying float vTip;
  varying float vSide;
  varying float vWidthPx;
  varying float vAlpha;
  varying float vBright;
  varying vec4 vFlow;
  varying float vPhase;
  varying float vLight;
  varying float vMorph;
  uniform vec3 uSunDir;
  #include <fog_pars_vertex>

  void main() {
    float m = morphAmount(aMorph.x, uMorph);
    float reorg = sin(m * 3.14159);                    // 0 at rest and when settled, 1 mid-reorganisation
    vec3 p = mix(position, aAltPos, m);
    vec3 t = normalize(mix(aTangent, aAltTangent, m));
    vec3 n = mix(aNormal, aAltNormal, m);
    float hasN = step(0.25, dot(n, n));
    n = hasN > 0.5 ? normalize(n) : vec3(0.0, 0.0, 1.0);
    // rings lift off and spin while the arm reorganises
    p += n * reorg * (0.018 + 0.012 * sin(aParams.w * 40.0)) * hasN;

    mat4 sm = skinMatrix();
    p = (sm * vec4(p, 1.0)).xyz;
    t = mat3(sm) * t;
    n = mat3(sm) * n;

    float wave = landingWave(aFlow.y);
    p += n * wave * 0.014 * hasN;
    vTip = 0.0;
    if (uPass > 2.5) {
      float a = aMorph.x;                              // 0 at the root, 1 at the tip
      vTip = a;
      p += uTrail * a * a;
      p += vec3(sin(uTime * 1.7 + aParams.w * 6.28 + a * 3.0) * 0.007, cos(uTime * 1.3 + aParams.w * 5.0 + a * 2.0) * 0.005, 0.0) * a;
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 tv = normalize(mat3(modelViewMatrix) * t);
    vec3 nv = normalize(mat3(modelViewMatrix) * n);
    vec3 vdir = normalize(-mv.xyz);
    float facing = dot(nv, vdir);

    float passAlpha = 1.0;
    if (uPass < 0.5) passAlpha = smoothstep(0.12, -0.22, facing) * 0.42;
    else if (uPass < 1.5) passAlpha = smoothstep(-0.22, 0.06, facing);

    vec3 side = cross(tv, vdir);
    float sl = length(side);
    side = sl > 1e-4 ? side / sl : vec3(1.0, 0.0, 0.0);

    float pxWorld = max(-mv.z, 0.05) * uPixelScale;
    float w = aParams.y * uThickness * mix(aMorph.y, aMorph.z, m);
    float exists = step(1e-6, w);
    float wpx = w / pxWorld;
    const float MIN_PX = 1.2;
    float thin = clamp(wpx / MIN_PX, 0.0, 1.0);
    w = max(w, MIN_PX * pxWorld);
    mv.xyz += side * aParams.x * w * 0.5;
    mv.xyz += vdir * 0.0035;                           // sit just above the shell
    gl_Position = projectionMatrix * mv;
    // internal energy is drawn after the glass and pulled forward in depth only, so it reads as
    // glowing inside the body yet is still hidden by anything in the world that stands in front
    if (uPass > 1.5 && uPass < 2.5) gl_Position.z = projectionMatrix[2][2] * (mv.z + 0.32) + projectionMatrix[3][2];

    vSide = aParams.x;
    vWidthPx = max(wpx, MIN_PX);
    vAlpha = passAlpha * mix(0.35, 1.0, thin) * exists;
    float rim = 1.0 - abs(facing);
    vBright = aParams.z + 0.25 * rim * rim * hasN + wave * 1.5 + surge(aFlow.x, aFlow.z) * 2.0 + reorg * 0.8;
    vBright *= regionGain(aFlow.z);
    vFlow = aFlow;
    vPhase = aParams.w;
    vMorph = m * step(0.001, abs(aMorph.z - 1.0) + distance(position, aAltPos));
    vec3 nw = normalize(mat3(modelMatrix) * n);
    vLight = hasN > 0.5 ? 0.78 + 0.30 * max(dot(nw, uSunDir), 0.0) : 1.0;
    vec4 mvPosition = mv;
    #include <fog_vertex>
  }
`;

const RIBBON_FRAG = /* glsl */`
  uniform float uTime;
  uniform float uPass;
  uniform float uLuminosity;
  uniform float uEnergyVis;
  uniform float uFlash;
  uniform vec3 uColIvory;
  uniform vec3 uColGold;
  uniform vec3 uColAmber;
  varying float vSide;
  varying float vWidthPx;
  varying float vAlpha;
  varying float vBright;
  varying vec4 vFlow;
  varying float vPhase;
  varying float vLight;
  varying float vMorph;
  varying float vTip;
  #include <common>
  #include <fog_pars_fragment>

  void main() {
    float edge = abs(vSide);
    float aa = clamp((1.0 - edge) * vWidthPx * 0.5 + 0.25, 0.0, 1.0);
    float bright = vBright;
    float alpha = vAlpha * aa;
    vec3 col;
    if (uPass > 1.5) {
      // internal energy: slow breathing glow plus pulses travelling outward from the heart
      float travel = fract(vFlow.x * 2.2 - uTime * 0.42 + vPhase * 0.08);
      float pulse = smoothstep(0.80, 0.97, travel) * smoothstep(1.0, 0.97, travel);
      float tick = smoothstep(0.55, 1.0, sin(vFlow.w * 420.0 - uTime * 3.0) * 0.5 + 0.5);
      bright = bright * (0.55 + 0.25 * tick) + pulse * 1.3;
      col = mix(uColAmber, uColGold, clamp(bright, 0.0, 1.0));
      col = mix(col, uColIvory, clamp(bright - 0.9, 0.0, 1.0));
      alpha *= clamp(0.30 + bright * 0.6, 0.0, 1.0) * uEnergyVis * 0.8;
      col *= 1.05;
    } else {
      // surface contours: a slow tide of brightness drifting away from the heart
      float tide = 0.5 + 0.5 * sin((vFlow.x * 5.0 - uTime * 0.55) * 6.2832);
      bright *= 0.90 + 0.14 * tide;
      col = mix(uColAmber, uColGold, smoothstep(0.15, 0.62, bright));
      col = mix(col, uColIvory, smoothstep(0.50, 1.05, bright));
      col *= vLight * (0.92 + 0.25 * clamp(bright - 1.0, 0.0, 2.0));
      col = mix(col, uColIvory * 1.25, vMorph * 0.45);
      alpha *= clamp(0.50 + bright * 0.55, 0.0, 1.0);
      if (uPass > 2.5) {
        col = mix(uColIvory, uColAmber, smoothstep(0.1, 0.9, vTip)) * (1.0 + 0.2 * tide);
        alpha *= 1.0 - smoothstep(0.6, 1.0, vTip);
      }
    }
    col *= uLuminosity * (1.0 + uFlash);
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

// ---------------------------------------------------------------------------------- shell
const SHELL_VERT = /* glsl */`
  ${SKIN_FN}
  ${ENERGY_FN}
  attribute vec4 aShell;    // opacity, ivory, flow, region
  attribute vec3 aAltPos;
  attribute vec3 aAltNormal;
  attribute float aMorph;
  uniform float uMorph;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vWN;
  varying vec4 vShell;
  varying float vMorph;
  varying float vHeight;
  varying float vWave;
  #include <fog_pars_vertex>
  void main() {
    float m = morphAmount(aMorph, uMorph);
    vec3 p = mix(position, aAltPos, m);
    vec3 n = normalize(mix(normal, aAltNormal, m));
    mat4 sm = skinMatrix();
    p = (sm * vec4(p, 1.0)).xyz;
    n = normalize(mat3(sm) * n);
    float wave = landingWave(position.y / 1.8);
    p += n * wave * 0.012;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vN = normalize(normalMatrix * n);
    vV = -mv.xyz;
    vWN = normalize(mat3(modelMatrix) * n);
    vShell = aShell;
    vMorph = m * step(1e-5, distance(position, aAltPos));
    vHeight = position.y;
    vWave = wave + surge(aShell.z, aShell.w);
    vec4 mvPosition = mv;
    #include <fog_vertex>
  }
`;

const SHELL_FRAG = /* glsl */`
  uniform float uTime;
  uniform float uLuminosity;
  uniform float uShellAlpha;
  uniform float uConstruct;
  uniform float uFlash;
  uniform float uRegionGain[6];
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uColIvory;
  uniform vec3 uColGold;
  uniform vec3 uColAmber;
  uniform vec3 uColDeep;
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vWN;
  varying vec4 vShell;
  varying float vMorph;
  varying float vHeight;
  varying float vWave;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    vec3 n = normalize(vN), v = normalize(vV), wn = normalize(vWN);
    float ndv = clamp(abs(dot(n, v)), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 2.4);
    float sun = max(dot(wn, uSunDir), 0.0);
    float wrap = clamp(dot(wn, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
    float skyAmt = wn.y * 0.5 + 0.5;
    vec3 light = uSunColor * (0.25 + 0.75 * wrap * wrap) + uSkyColor * (0.25 + 0.3 * skyAmt);
    float gain = uRegionGain[int(vShell.w + 0.5)];

    // smoky amber glass: deep and clear when seen straight on, luminous toward the silhouette
    vec3 glass = mix(mix(uColDeep, uColAmber, 0.16) * (0.5 + 0.6 * light), uColAmber * 1.05, fres);
    glass += uColGold * pow(fres, 3.0) * 0.55 * gain;
    // ivory anatomical plates
    float ivory = clamp(vShell.y + vMorph * 0.55, 0.0, 1.0);
    vec3 plate = uColIvory * (0.34 + 0.50 * light) * vec3(0.96, 0.90, 0.80) * (0.66 + 0.34 * ndv);
    plate = mix(plate, uColGold, fres * 0.5);
    vec3 col = mix(glass, plate, ivory);
    col += uColGold * (vWave * 0.9 + uFlash * 0.6);
    col *= mix(1.0, uLuminosity, 0.5);

    float alpha = mix(0.94, 0.99, fres) * mix(1.0, vShell.x, 0.3);
    alpha = mix(alpha, max(alpha, 0.93), ivory);
    alpha *= uShellAlpha;

    if (uConstruct > 0.5) {
      // guide-surface view: plain shaded form with region tint
      float r = vShell.w;
      vec3 tint = 0.55 + 0.35 * cos(vec3(0.0, 2.1, 4.2) + r * 1.3);
      col = tint * (0.25 + 0.75 * wrap) + vec3(0.2) * fres;
      alpha = 1.0;
    }
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

// ---------------------------------------------------------------------------------- cross-sections
const SECTION_VERT = /* glsl */`
  ${SKIN_FN}
  attribute float aRad;
  attribute vec2 aFlow;
  varying float vRad;
  varying vec2 vFlow;
  void main() {
    mat4 sm = skinMatrix();
    vec4 mv = modelViewMatrix * vec4((sm * vec4(position, 1.0)).xyz, 1.0);
    gl_Position = projectionMatrix * mv;
    vRad = aRad; vFlow = aFlow;
  }
`;
const SECTION_FRAG = /* glsl */`
  uniform float uTime;
  uniform float uEnergyVis;
  uniform float uLuminosity;
  uniform float uRegionGain[6];
  uniform vec3 uColGold;
  uniform vec3 uColIvory;
  varying float vRad;
  varying vec2 vFlow;
  #include <common>
  void main() {
    float rim = pow(vRad, 3.0);
    float pulse = 0.5 + 0.5 * sin((vFlow.x * 2.2 - uTime * 0.42) * 6.2832);
    float a = (0.05 + 0.30 * rim) * (0.7 + 0.5 * pulse) * uEnergyVis * uRegionGain[int(vFlow.y + 0.5)];
    vec3 col = mix(uColGold, uColIvory, rim * 0.6) * uLuminosity;
    gl_FragColor = vec4(col, clamp(a, 0.0, 0.8));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// ---------------------------------------------------------------------------------- eyes
const EYE_VERT = /* glsl */`
  varying vec2 vUv;
  #include <fog_pars_vertex>
  void main() {
    vUv = uv * 2.0 - 1.0;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;
const EYE_FRAG = /* glsl */`
  uniform float uTime;
  uniform float uOpen;       // 0 closed .. 1 open
  uniform float uLid;        // upper-lid lowering (focus / effort)
  uniform vec2 uGaze;        // iris offset
  uniform float uSideSign;   // +1 left eye, -1 right eye (mirrors the shape)
  uniform float uLuminosity;
  uniform float uFlash;
  uniform vec3 uColIvory;
  uniform vec3 uColGold;
  uniform vec3 uColAmber;
  uniform vec3 uColDeep;
  varying vec2 vUv;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    // x: -1 inner corner .. +1 outer corner; y in the same units (quad is 1.7 : 1)
    vec2 p = vec2(vUv.x * uSideSign, vUv.y / 1.7);
    float x = clamp(p.x / 0.92, -1.0, 1.0);
    float span = 1.0 - x * x;
    float tilt = 0.075 * p.x;                                   // outer corner slightly raised
    float open = uOpen;
    float up = (0.34 * pow(span, 0.72) * (1.0 - 0.55 * uLid)) * open + tilt - 0.03 * (1.0 - open);
    float lo = (-0.20 * pow(span, 0.9)) * open + tilt - 0.03 * (1.0 - open);
    float px = fwidth(p.y) * 1.2 + 1e-4;
    float inside = smoothstep(-px, px, up - p.y) * smoothstep(-px, px, p.y - lo) * step(abs(p.x), 0.92);
    // lids
    float lidU = smoothstep(0.050 + px, 0.050 - px, abs(p.y - up)) * step(abs(p.x), 0.95);
    float lidL = smoothstep(0.022 + px, 0.022 - px, abs(p.y - lo)) * step(abs(p.x), 0.92);
    // iris
    vec2 c = vec2(uGaze.x * 0.28 * uSideSign, uGaze.y * 0.10 + 0.045);
    float r = length(p - c);
    float ang = atan(p.y - c.y, p.x - c.x);
    float iris = smoothstep(0.31, 0.29, r);
    float ring = smoothstep(0.31, 0.27, r) * smoothstep(0.13, 0.20, r);
    float stria = 0.75 + 0.25 * sin(ang * 22.0 + sin(r * 60.0));
    float core = smoothstep(0.13, 0.03, r);
    float glint = smoothstep(0.05, 0.02, length(p - c - vec2(-0.09, 0.09)));

    vec3 col = uColDeep * 0.55;                                 // dark almond: reads on the ivory face
    col = mix(col, uColAmber * 0.9, iris * 0.55);
    col = mix(col, uColGold * 1.25 * stria, ring);
    col = mix(col, uColIvory * 1.6, core);
    col += uColIvory * glint * 0.9;
    col *= uLuminosity * (1.0 + uFlash);
    float alpha = inside * 0.96;
    // lid lines drawn in deep umber over everything
    vec3 lidCol = uColDeep * 0.5;
    col = mix(col, lidCol, lidU * (1.0 - core));
    alpha = max(alpha, lidU * 0.95);
    alpha = max(alpha, lidL * 0.5 * (1.0 - inside));
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }
`;

export function createContourMaterials(uniforms) {
  const fogU = THREE.UniformsLib.fog;
  const shared = (extra = {}) => ({ ...uniforms, fogColor: fogU.fogColor, fogDensity: fogU.fogDensity, fogNear: fogU.fogNear, fogFar: fogU.fogFar, ...extra });
  const ribbon = (pass) => new THREE.ShaderMaterial({
    uniforms: shared({ uPass: { value: pass } }),
    vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG,
    transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, fog: true,
  });
  const shellBase = {
    vertexShader: SHELL_VERT, fragmentShader: SHELL_FRAG, fog: true, side: THREE.FrontSide,
  };
  const eye = (sideSign) => new THREE.ShaderMaterial({
    uniforms: shared({ uOpen: { value: 1 }, uLid: { value: 0 }, uGaze: { value: new THREE.Vector2() }, uSideSign: { value: sideSign } }),
    vertexShader: EYE_VERT, fragmentShader: EYE_FRAG, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
  });
  return {
    back: ribbon(0),
    front: ribbon(1),
    energy: ribbon(2),
    crest: ribbon(3),
    sections: new THREE.ShaderMaterial({
      uniforms: shared(), vertexShader: SECTION_VERT, fragmentShader: SECTION_FRAG,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }),
    shellDepth: new THREE.ShaderMaterial({ uniforms: shared(), ...shellBase, transparent: true, colorWrite: false, depthWrite: true }),
    shell: new THREE.ShaderMaterial({ uniforms: shared(), ...shellBase, transparent: true, depthWrite: false }),
    eyeL: eye(1), eyeR: eye(-1),
  };
}
