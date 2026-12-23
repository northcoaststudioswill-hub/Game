// Contour Anatomy shaders.
//
// Layer order (back to front), all sharing one skeleton:
//   1. inner wall       the far inside of the hollow body: opaque, deep amber
//   2. back contours    far-side lamellae seen from within, through the open grooves
//   3. energy           internal filaments / cores with travelling pulses
//   4. sections         luminous joint cross-sections
//   5. shell (depth)    guide-surface depth pre-pass -> single-layer translucency
//   6. shell (colour)   thin amber glass; clearer in the grooves, warmer under plates
//   7. front contours   lamellae (ivory surface made of lines), threads, facial contours
//   8. crest, eyes
// No post-processing is involved. Readability on bright and dark backgrounds comes
// from the figure carrying its own contrast: ivory plates against its amber interior.

import * as THREE from 'three';

export function createContourUniforms() {
  return {
    uTime: { value: 0 },
    uPixelScale: { value: 0.001 },          // world units per pixel at unit view depth
    uThickness: { value: 1 },
    uRingGap: { value: 0.0074 },             // body contour spacing in metres (set from the build density)
    uLuminosity: { value: 1 },
    uEnergyVis: { value: 1 },
    uMorph: { value: 0 },                    // right-arm reinforcement 0..1
    uExpr: { value: 0 },                     // facial expression: +1 effort (brows down, mouth set) .. -0.7 alarm / wonder
    uRegionGain: { value: [1, 1, 1, 1, 1, 1] },
    uWave: { value: new THREE.Vector4(-100, 0, 0, 0) },   // landing compression wave: (startTime, strength)
    uSurge: { value: new THREE.Vector4(-100, 0, 0, 0) },  // energy surge along a limb: (startTime, strength, region, speed)
    uCharge: { value: new THREE.Vector4(-100, 0, 0, 0) }, // ray charge: (startTime, strength, armed 0..1, duration of the gather)
    uChA: { value: new THREE.Vector3(0, 1.3, 0.02) },    // heart (bind space)
    uChB: { value: new THREE.Vector3(-0.2, 1.42, 0) },   // right shoulder (bind space)
    uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
    uSunColor: { value: new THREE.Color(1, 0.95, 0.85) },
    uSkyColor: { value: new THREE.Color(0.6, 0.7, 0.75) },
    uColIvory: { value: new THREE.Color('#fff5e1') },
    uColGold: { value: new THREE.Color('#f4cd7c') },
    uColAmber: { value: new THREE.Color('#c27a26') },
    uColDeep: { value: new THREE.Color('#3b2110') },
    uColShade: { value: new THREE.Color('#c79a63') },   // ivory in shadow: warm, never grey
    uShellAlpha: { value: 1 },
    uConstruct: { value: 0 },                // debug: 1 = opaque guide surfaces
    uKeeps: { value: new THREE.Vector4() },  // what stays with him (gameplay/keeps.js): the note, the weight, the breath, the line
    uFlash: { value: 0 },                    // whole-body flash (memory absorb)
    uTrail: { value: new THREE.Vector3() },
    uTrailTip: { value: new THREE.Vector3() },  // where the crest's tips have got to (a softer spring chasing uTrail)  // crest follow-through, character-local
    uPhase: { value: new THREE.Vector4(-10, 0, -10, 0) },  // light passing through: (pulse height, pulse strength, dissolve front, keep side: +1 above / -1 below / 0 off), heights 0 feet .. 1 crown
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

// Distance blend. When neighbouring contours come closer than a couple of pixels they can no
// longer be drawn as lines (they would shimmer), so the in-between contours dissolve into the
// surface they describe and every fifth one carries on as the visible line.
const FUSE_FN = /* glsl */`
  uniform float uRingGap;
  float ringRatio(float pxWorld, float region, float every) {
    return pxWorld / (uRingGap * (abs(region - 1.0) < 0.5 ? 0.40 : 1.0) * every);
  }
  float fuseAmount(float pxWorld, float region, float every) {
    return smoothstep(0.36, 0.66, ringRatio(pxWorld, region, every));
  }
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
  // the ray charge: light gathers in the heart, then surges along a path through the chest to the
  // right shoulder and down the arm to the pointing finger; while armed a current keeps flowing
  uniform vec4 uCharge;
  uniform vec3 uChA, uChB;
  float charge(float flow, float region, vec3 p) {
    if (uCharge.z < 0.001 && uTime - uCharge.x > 1.6) return 0.0;
    float path, prox;
    vec3 ab = uChB - uChA;
    float t = clamp(dot(p - uChA, ab) / dot(ab, ab), 0.0, 1.0);
    float heart = exp(-dot(p - uChA, p - uChA) / 0.011);
    if (region < 0.5) {
      float d = length(p - (uChA + ab * t));
      prox = exp(-d * d / 0.0065) + heart;
      path = t * 0.2;
    } else if (abs(region - 3.0) < 0.5) { prox = 1.0; path = flow; }
    else return 0.0;
    float age = uTime - uCharge.x, G = uCharge.w, k = 0.0;
    // gather: the heart brightens and the chest lines draw inward toward it
    if (age >= 0.0 && age < G) {
      float g = age / G;
      k += heart * g * 3.0;
      float inward = (0.22 - path) - g * 0.22;
      k += prox * exp(-inward * inward / 0.0012) * 0.8 * (region < 0.5 ? 1.0 : 0.0);
    }
    // surge: a bright front from heart to fingertip, a trail behind it
    float sa = age - G;
    if (sa >= 0.0 && sa < 0.7) {
      float front = sa * 3.2;
      float d = (path - front) / 0.045;
      k += prox * (exp(-d * d) * 2.4 + step(path, front) * 0.55 * (1.0 - sa / 0.7));
      k += heart * (1.0 - sa / 0.7) * 1.2;
    }
    // armed: a steady current, pulses running out from the heart every couple of seconds
    float cyc = fract(uTime / 2.2) * 1.1 - 0.1;
    float dc = (path - cyc) / 0.05;
    k += uCharge.z * prox * (0.05 + 0.5 * exp(-dc * dc)) + uCharge.z * heart * (0.16 + 0.1 * sin(uTime * 6.0));
    return k * uCharge.y;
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


// Phase shift: a band of light travelling through the body, and a front behind which the body
// has become light and is gone. Heights are normalised (0 feet .. 1 crown, bind pose).
const PHASE_FN = /* glsl */`
  uniform vec4 uPhase;
  float phaseKeep(float h) { return uPhase.w == 0.0 ? 10.0 : (h - uPhase.z) * uPhase.w; }
  float phaseGlow(float h) {
    float d = (h - uPhase.x) / 0.045;
    float k = phaseKeep(h);
    return uPhase.y * exp(-d * d) + (uPhase.w == 0.0 ? 0.0 : exp(-k * k / 0.0016) * 1.4);
  }
`;

// ---------------------------------------------------------------------------------- ribbons (contours + energy)
// What stays with him (gameplay/keeps.js), found in the body's own rest pose so a mark keeps to where it is drawn: rings
// about the heart, front and back (x); the lower legs dipped, as a pot's foot is, in the gate's glaze (y); heat in the
// right hand (z); and round the left arm four lines gone over again in ink (w).
const KEEP_MARK = /* glsl */`
  uniform vec4 uKeeps;
  varying vec4 vKeep;
  vec4 keepMark(vec3 p, float flow, float region) {
    float d = length(p.xy - vec2(0.0, 1.33)), torso = 1.0 - step(0.5, region), leg = step(3.5, region), right = 1.0 - step(0.5, abs(region - 3.0)), left = 1.0 - step(0.5, abs(region - 2.0));
    float rings = exp(-pow(d / 0.016, 2.0)) + exp(-pow((d - 0.044) / 0.008, 2.0)) + exp(-pow((d - 0.078) / 0.007, 2.0)) + 0.6 * exp(-pow((d - 0.112) / 0.006, 2.0));
    float a = atan(p.z, p.x - sign(p.x) * 0.075), edge = 0.36 + 0.022 * sin(a * 2.0 + p.x * 9.0) + 0.012 * sin(a * 5.0 + 1.0);
    float dip = smoothstep(edge + 0.006, edge - 0.006, p.y) * (0.72 + 0.28 * exp(-pow((p.y - edge) / 0.022, 2.0)));
    float ink = 0.0; for (int i = 0; i < 4; i++) ink += exp(-pow((flow - 0.40 - float(i) * 0.055) / 0.0075, 2.0));
    return clamp(uKeeps * vec4(rings * torso, dip * leg, smoothstep(0.62, 0.70, flow) * right, ink * left), 0.0, 1.0);
  }
`;
const KEEP_TINT = /* glsl */`
  vec3 keepTint(vec3 col, vec4 k, float near, float light, float t) {
    float lum = dot(col, vec3(0.3, 0.55, 0.15));
    col = mix(col, vec3(0.16, 0.62, 0.56) * (0.55 + 0.75 * lum), near * k.x * (0.72 + 0.28 * sin(t * 1.9)));
    col = mix(col, vec3(0.10, 0.42, 0.40) * (0.35 + 0.85 * lum), near * k.y * 0.86);
    col = mix(col, mix(vec3(1.05, 0.34, 0.07), vec3(1.5, 0.78, 0.28), lum), near * k.z * (0.62 + 0.2 * sin(t * 4.3)));
    return mix(col, vec3(0.13, 0.09, 0.07), near * k.w * 0.9);
  }
`;
const RIBBON_VERT = /* glsl */`
  ${SKIN_FN}
  ${ENERGY_FN}
  ${FUSE_FN}
  ${PHASE_FN}
  attribute vec3 aTangent;
  attribute vec3 aNormal;
  attribute vec4 aParams;   // side, width, brightness, phase
  attribute vec4 aFlow;     // flow coordinate, height, region, distance along line
  attribute vec3 aAltPos;
  attribute vec3 aAltTangent;
  attribute vec3 aAltNormal;
  attribute vec3 aMorph;    // stagger, width multiplier at morph 0 / 1
  attribute vec3 aSurf;     // plate (0 groove .. 1 closed surface), lies in the surface, tone
  attribute vec3 aExpr;     // facial strokes: offset under effort
  uniform float uExpr;
  uniform float uPixelScale;
  uniform float uThickness;
  uniform float uMorph;
  uniform float uPass;      // 0 = far side, 1 = near side, 2 = internal (no facing), 3 = crest quills
  uniform vec3 uTrail;
  uniform vec3 uTrailTip;
  varying float vTip;
  varying float vSide;
  varying float vWidthPx;
  varying float vAlpha;
  varying float vBright;
  varying float vCharge;
  varying vec4 vFlow;
  varying float vPhase;
  varying float vLight;
  varying float vMorph;
  varying vec3 vSurf;
  varying float vRim;
  varying float vFuse;
  ${KEEP_MARK}
  uniform vec3 uSunDir;
  #include <fog_pars_vertex>

  void main() {
    // only geometry that has a second configuration takes part in the reorganisation
    float hasAlt = step(1e-6, distance(position, aAltPos) + abs(aMorph.z - aMorph.y));
    float m = morphAmount(aMorph.x, uMorph) * hasAlt * step(uPass, 2.5);
    float reorg = sin(m * 3.14159);                    // 0 at rest and when settled, 1 mid-reorganisation
    vec3 p = mix(position, aAltPos, m) + aExpr * uExpr;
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
    float ph = phaseGlow(aFlow.y);
    p += n * (wave * 0.014 + ph * 0.022) * hasN;
    vTip = 0.0;
    if (uPass > 2.5) {
      float a = aMorph.x;                              // 0 at the root, 1 at the tip
      vTip = a;
      p += uTrail * a * a + (uTrailTip - uTrail) * a * a * a;
      p += vec3(sin(uTime * 1.7 + aParams.w * 6.28 + a * 3.0) * 0.007, cos(uTime * 1.3 + aParams.w * 5.0 + a * 2.0) * 0.005, 0.0) * a;
    }

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vec3 tv = normalize(mat3(modelViewMatrix) * t);
    vec3 nv = normalize(mat3(modelViewMatrix) * n);
    vec3 vdir = normalize(-mv.xyz);
    float facing = dot(nv, vdir);

    float passAlpha = 1.0;
    if (uPass < 0.5) passAlpha = smoothstep(0.12, -0.22, facing) * 0.62;
    else if (uPass < 1.5) passAlpha = smoothstep(-0.22, 0.06, facing);

    vec3 side = cross(tv, vdir);
    float sl = length(side);
    side = sl > 1e-4 ? side / sl : vec3(1.0, 0.0, 0.0);

    float pxWorld = max(-mv.z, 0.05) * uPixelScale;
    float w = aParams.y * uThickness * mix(aMorph.y, aMorph.z, m);
    float exists = step(1e-6, w);
    // level of detail: in-between lamellae dissolve first, the primary contours much later
    float lamella = aSurf.y * step(uPass, 1.5);
    float primary = step(0.9, aParams.z);
    // the reinforced arm's bands are coarse enough to stay drawn at any distance
    float banded = m * step(0.001, abs(aMorph.z - 1.0) + distance(position, aAltPos));
    lamella *= 1.0 - banded;
    float fuse = fuseAmount(pxWorld, aFlow.z, mix(1.0, 5.0, primary)) * lamella * (1.0 - reorg);
    vFuse = fuseAmount(pxWorld, aFlow.z, 1.0) * lamella * primary;
    w *= step(fuse, 0.995) * mix(1.0, 0.55, vFuse);
    // lamellae lie in the surface (extruded along its bitangent); threads and filaments face the camera
    float aligned = aSurf.y * hasN * (1.0 - reorg);
    vec3 bv = cross(tv, nv);
    float bl = length(bv);
    bv = bl > 1e-4 ? bv / bl : side;
    float across = dot(bv, side);
    bv *= across < 0.0 ? -1.0 : 1.0;
    float wApp = w * mix(1.0, abs(across), aligned);     // apparent width across the line
    float wpx = wApp / pxWorld;
    const float MIN_PX = 1.2;
    float thin = clamp(wpx / MIN_PX, 0.0, 1.0);
    float extra = max(MIN_PX * pxWorld - wApp, 0.0);
    mv.xyz += (mix(side, bv, aligned) * w + side * extra) * aParams.x * 0.5;
    mv.xyz += vdir * 0.0035;                           // sit just above the shell
    gl_Position = projectionMatrix * mv;

    vSide = aParams.x;
    vWidthPx = max(wpx, MIN_PX);
    // far away, plate lamellae merge into a solid surface instead of fading like threads do
    vAlpha = passAlpha * mix(mix(0.35, 1.0, thin), 1.0, aligned * aSurf.x * (1.0 - vFuse)) * exists * (1.0 - fuse);
    vSurf = vec3(aSurf.x * (1.0 - 0.6 * reorg), aligned, aSurf.z);
    float rim = 1.0 - abs(facing);
    vRim = rim * hasN;
    vBright = aParams.z + 0.25 * rim * rim * hasN + wave * 1.5 + ph * 2.4 + surge(aFlow.x, aFlow.z) * 2.0 + reorg * 0.8;
    vCharge = charge(aFlow.x, aFlow.z, position);
    vKeep = keepMark(position, aFlow.x, aFlow.z);
    vBright *= regionGain(aFlow.z);
    vFlow = aFlow;
    vPhase = aParams.w;
    vMorph = m * step(0.001, abs(aMorph.z - 1.0) + distance(position, aAltPos));
    vec3 nw = normalize(mat3(modelMatrix) * n);
    vLight = hasN > 0.5 ? dot(nw, uSunDir) * 0.5 + 0.5 : 1.0;
    vec4 mvPosition = mv;
    #include <fog_vertex>
  }
`;

const RIBBON_FRAG = /* glsl */`
  ${PHASE_FN}
  uniform float uTime;
  uniform float uPass;
  uniform float uLuminosity;
  uniform float uEnergyVis;
  uniform float uFlash;
  varying vec4 vKeep;
  ${KEEP_TINT}
  uniform vec3 uColIvory;
  uniform vec3 uColGold;
  uniform vec3 uColAmber;
  uniform vec3 uColDeep;
  uniform vec3 uColShade;
  uniform vec3 uSkyColor;
  varying float vSide;
  varying float vWidthPx;
  varying float vAlpha;
  varying float vBright;
  varying float vCharge;
  varying vec4 vFlow;
  varying float vPhase;
  varying float vLight;
  varying float vMorph;
  varying float vTip;
  varying vec3 vSurf;
  varying float vRim;
  varying float vFuse;
  #include <common>
  #include <fog_pars_fragment>

  void main() {
    float edge = abs(vSide);
    float aa = clamp((1.0 - edge) * vWidthPx * 0.5 + 0.25, 0.0, 1.0);
    float bright = vBright;
    float alpha = vAlpha * aa;
    vec3 col;
    if (uPass > 1.5 && uPass < 2.5) {
      // internal energy: slow breathing glow plus pulses travelling outward from the heart
      float travel = fract(vFlow.x * 2.2 - uTime * 0.42 + vPhase * 0.08);
      float pulse = smoothstep(0.80, 0.97, travel) * smoothstep(1.0, 0.97, travel);
      float tick = smoothstep(0.55, 1.0, sin(vFlow.w * 420.0 - uTime * 3.0) * 0.5 + 0.5);
      bright = bright * (0.62 + 0.25 * tick) + pulse * 1.3;
      col = mix(uColAmber * 1.1, uColGold, clamp(bright, 0.0, 1.0));
      col = mix(col, uColIvory, clamp(bright - 0.75, 0.0, 1.0));
      alpha *= clamp(0.40 + bright * 0.6, 0.0, 1.0) * uEnergyVis;
      col *= 1.3;
    } else {
      float tide = 0.5 + 0.5 * sin((vFlow.x * 5.0 - uTime * 0.55) * 6.2832);
      // threads in the open grooves are light itself
      float lb = bright * (0.90 + 0.16 * tide);
      vec3 thread = mix(uColAmber, uColGold, smoothstep(0.15, 0.62, lb));
      thread = mix(thread, uColIvory, smoothstep(0.50, 1.05, lb));
      thread *= 0.98 + 0.25 * clamp(lb - 1.0, 0.0, 2.0);
      float tAlpha = clamp(0.50 + lb * 0.55, 0.0, 1.0);
      // lamellae over muscle and bone are a lit ivory surface; lines drawn on it are engraved
      float wrap = smoothstep(0.08, 0.92, vLight);
      vec3 ivory = mix(uColIvory, uColGold, clamp(vSurf.z, 0.0, 1.0) * 0.55);
      ivory = mix(ivory, mix(uColGold * 1.02, uColAmber * 1.15, 0.30), clamp(vSurf.z - 1.0, 0.0, 1.0) * 0.85);   // hair: pale gold, some strands deeper
      vec3 shade = mix(uColShade, uColAmber * 0.62, clamp(vSurf.z - 0.25, 0.0, 1.0));
      vec3 plate = mix(shade, ivory, 0.26 + 0.74 * wrap) * 1.08 + uSkyColor * 0.04;   // partly self-lit: never falls to grey
      plate = mix(plate, uColAmber * 0.62, smoothstep(0.35, 1.0, vRim) * 0.9);        // seen edge-on the body deepens to amber: its own outline
      plate *= 0.955 + 0.045 * vSide + 0.05 * tide * (bright - 0.6);
      // where the plate field opens (sockets, hollows, the edges of muscles) the lamella sits in shadow:
      // it keeps the face and body modelled once the gaps are too fine to see
      plate = mix(plate * mix(0.80, 0.91, wrap), plate, smoothstep(0.30, 0.92, vSurf.x));
      plate += uColIvory * clamp(bright - 1.0, 0.0, 2.0) * 0.35;
      plate = mix(plate, mix(uColAmber * 0.85, uColGold, 0.35 * wrap), 0.62 * vFuse);    // the contour that remains at distance is drawn, like the gaps it stands for
      vec3 engraved = mix(uColDeep * 1.25, uColAmber * 0.80, 0.34 + 0.3 * vRim);   // a cut into the surface: dark, warm
      vec3 solid = mix(engraved, plate, vSurf.y);
      col = mix(thread, solid, vSurf.x);
      alpha *= mix(tAlpha, mix(0.96, 0.97, vSurf.y), vSurf.x);
      col = mix(col, uColIvory * 1.25, vMorph * 0.45);
      if (uPass < 0.5) {
        // far side, seen from inside the body: dim, warm
        col = mix(uColAmber * 0.62, uColGold * 0.85, clamp(bright * 0.8 + vSurf.x * 0.25, 0.0, 1.0));
        alpha *= 0.9;
      }
      if (uPass > 2.5) {
        // coloured like the hair it grows from, paling to luminous ends
        col = mix(mix(uColGold, uColAmber * 1.12, 0.30), mix(uColGold, uColIvory, 0.55), smoothstep(0.35, 0.95, vTip)) * (1.0 + 0.2 * tide);
        alpha = vAlpha * aa * (1.0 - smoothstep(0.6, 1.0, vTip));
      }
    }
    if (uPass < 1.5) col = keepTint(col, vKeep, uPass < 0.5 ? 0.45 : 1.0, vLight, uTime);
    // the ray charge: the lines it runs through turn hot amber and bright, the plates take its tint
    float ck = clamp(vCharge, 0.0, 1.6);
    vec3 hot = mix(vec3(1.45, 0.80, 0.28), vec3(1.6, 1.4, 1.05), clamp(vCharge - 1.0, 0.0, 1.0));
    col = mix(col, hot, min(1.0, ck) * mix(0.95, 0.55, vSurf.x * vSurf.y));
    alpha = max(alpha, min(1.0, ck) * vAlpha * aa);
    col *= uLuminosity * (1.0 + uFlash);
    if (phaseKeep(vFlow.y) < 0.0) discard;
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
  ${PHASE_FN}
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
  varying float vCharge;
  ${KEEP_MARK}
  #include <fog_pars_vertex>
  void main() {
    float m = morphAmount(aMorph, uMorph);
    vec3 p = mix(position, aAltPos, m);
    vec3 n = normalize(mix(normal, aAltNormal, m));
    mat4 sm = skinMatrix();
    p = (sm * vec4(p, 1.0)).xyz;
    n = normalize(mat3(sm) * n);
    float wave = landingWave(position.y / 1.8);
    p += n * (wave * 0.012 + phaseGlow(position.y / 1.8) * 0.016);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vN = normalize(normalMatrix * n);
    vV = -mv.xyz;
    vWN = normalize(mat3(modelMatrix) * n);
    vShell = aShell;
    vMorph = m * step(1e-5, distance(position, aAltPos));
    vHeight = position.y;
    vWave = wave + surge(aShell.z, aShell.w);
    vCharge = charge(aShell.z, aShell.w, position);
    vKeep = keepMark(position, aShell.z, aShell.w);
    vec4 mvPosition = mv;
    #include <fog_vertex>
  }
`;

const SHELL_FRAG = /* glsl */`
  uniform float uTime;
  uniform float uLuminosity;
  uniform float uShellAlpha;
  uniform float uConstruct;
  uniform float uInner;      // 1 = far inside wall (back faces, opaque)
  uniform float uFlash;
  varying vec4 vKeep;
  ${KEEP_TINT}
  uniform float uRegionGain[6];
  uniform vec3 uSunDir;
  uniform vec3 uSunColor;
  uniform vec3 uSkyColor;
  uniform vec3 uColIvory;
  uniform vec3 uColGold;
  uniform vec3 uColAmber;
  uniform vec3 uColDeep;
  uniform vec3 uColShade;
  uniform float uPixelScale;
  ${FUSE_FN}
  ${PHASE_FN}
  varying vec3 vN;
  varying vec3 vV;
  varying vec3 vWN;
  varying vec4 vShell;       // closed, hair, flow, region
  varying float vMorph;
  varying float vHeight;
  varying float vWave;
  varying float vCharge;
  #include <common>
  #include <fog_pars_fragment>
  void main() {
    float hN = vHeight / 1.8;
    if (phaseKeep(hN) < 0.0) discard;
    vec3 n = normalize(vN), v = normalize(vV), wn = normalize(vWN);
    float ndv = clamp(abs(dot(n, v)), 0.0, 1.0);
    float fres = pow(1.0 - ndv, 2.2);
    float wrap = clamp(dot(wn, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
    float skyAmt = wn.y * 0.5 + 0.5;
    vec3 light = uSunColor * (0.25 + 0.75 * wrap * wrap) + uSkyColor * (0.25 + 0.3 * skyAmt);
    float gain = uRegionGain[int(vShell.w + 0.5)];
    float pulse = 0.5 + 0.5 * sin((vShell.z * 2.2 - uTime * 0.42) * 6.2832);
    vec3 col; float alpha;

    if (uInner > 0.5) {
      // the inside of the body: a deep amber vessel, glowing where its wall thins toward the silhouette
      vec3 deep = uColDeep * (0.62 + 0.20 * pulse * gain);
      col = mix(deep, uColAmber * 0.78, pow(1.0 - ndv, 1.6));
      col += uColAmber * 0.10 * gain;
      col += uColGold * (vWave * 0.7 + uFlash * 0.5);
      col = mix(col, vec3(1.3, 0.62, 0.18), clamp(vCharge, 0.0, 1.0) * 0.8);
      alpha = 1.0;
    } else {
      float closed = clamp(max(vShell.x, vShell.y) + vMorph * 0.4, 0.0, 1.0);   // hair counts as a closed surface
      // open grooves: clear amber glass over the interior
      vec3 glass = mix(uColDeep * 1.2, uColAmber * 0.8, 0.12 + 0.6 * fres) * (0.50 + 0.30 * light);
      float aGlass = mix(0.20, 0.92, fres);
      // under the lamellae: warm resin, so the hairline gaps between them read as engraved lines
      vec3 resin = mix(uColDeep * 2.0, uColAmber * 0.85, 0.5) * (0.50 + 0.40 * light);
      resin = mix(resin, uColDeep * 1.6, vShell.y * 0.45);                  // a little darker under the hair
      resin = mix(resin, uColDeep * 1.7, fres * 0.7);
      // under the face the gaps are fine engraved lines, not dark bands
      float face = step(abs(vShell.w - 1.0), 0.5) * (1.0 - vShell.y);
      resin = mix(resin, mix(uColAmber, uColGold, 0.35) * (0.62 + 0.38 * wrap), face * 0.55 * (1.0 - fres));
      col = mix(glass, resin, closed);
      alpha = mix(aGlass, 0.93, closed);
      // at distance the lamellae are finer than a pixel: the surface takes their averaged colour
      float pxW = max(vV.z, 0.05) * uPixelScale;
      float fuse = fuseAmount(pxW, vShell.w, 1.0) * (1.0 - vMorph);
      // before that, while the gaps are thinner than the antialiased edges of the lamellae, the resin under
      // them warms toward the plate colour so the figure keeps the same overall tone at every distance
      float pre = smoothstep(0.10, 0.36, ringRatio(pxW, vShell.w, 1.0)) * (1.0 - vMorph);
      float lit = smoothstep(0.08, 0.92, wrap);
      vec3 ivory = mix(mix(uColIvory, uColGold, 0.10), mix(uColGold, uColAmber * 1.12, 0.22), vShell.y);
      vec3 shade = mix(uColShade, uColAmber * 0.62, vShell.y);
      vec3 plate = mix(shade, ivory, 0.26 + 0.74 * lit) * 1.08 + uSkyColor * 0.04;
      plate = mix(plate, uColAmber * 0.62, smoothstep(0.35, 1.0, 1.0 - ndv) * 0.9);
      // the face keeps its modelling when its lamellae fuse: where the plate field opens (eye sockets,
      // under the cheekbones, the mouth) the surface takes a warm shadow, so the face never flattens to a mask
      float cav = face * (1.0 - smoothstep(0.30, 0.90, vShell.x));
      plate = mix(plate, mix(uColAmber * 0.70, uColShade, 0.35), cav * 0.62);
      // ...and the grooves take the glow of the threads and pathways that run in them
      vec3 seam = mix(uColAmber * 0.80, uColGold * 0.92, 0.25 + 0.30 * pulse * gain) * (0.72 + 0.28 * lit);
      float glow = fuse * (1.0 - closed) * 0.62;
      col = mix(col, seam, glow);
      alpha = mix(alpha, 0.95, glow);
      col = mix(col, mix(plate * 0.80, uColAmber * 0.9, 0.25), pre * closed * (1.0 - fuse) * 0.70);
      float cover = max(closed, face) * 0.86 * fuse / (0.14 + 0.86 * fuse);   // keeps the lit fraction constant while the lamellae fade out
      col = mix(col, plate, cover);
      alpha = mix(alpha, 0.97, cover);
      // the reinforced arm: between its gathered bands the body's energy shows through as luminous seams
      vec3 charged = mix(uColAmber * 1.05, uColGold * 1.12, 0.35 + 0.35 * pulse) * (0.80 + 0.20 * lit);
      col = mix(col, charged, vMorph * 0.62 * (1.0 - 0.5 * fres));
      alpha = mix(alpha, 0.96, vMorph * 0.62);
      col += uColGold * pow(fres, 3.0) * 0.10 * gain;
      col += uColGold * (vWave * 0.9 + uFlash * 0.6);
      col = keepTint(col, vKeep, 0.9, wrap, uTime);
      // the ray charge: the grooves between the plates run hot; the plates warm toward amber
      float ck = clamp(vCharge, 0.0, 1.0);
      col = mix(col, vec3(1.4, 0.74, 0.24), ck * mix(0.95, 0.42, cover));
      col += vec3(1.0, 0.55, 0.15) * max(0.0, vCharge - 1.0) * 0.3;
      col *= mix(1.0, uLuminosity, 0.5);
      alpha *= uShellAlpha;
    }

    if (uConstruct > 0.5) {
      // guide-surface view: plain clay with the plate field marked
      vec3 clay = mix(vec3(0.60, 0.50, 0.40), vec3(0.86, 0.82, 0.74), vShell.x);
      col = clay * (0.30 + 0.70 * wrap) + vec3(0.14) * fres;
      alpha = 1.0;
    }
    float pg = phaseGlow(hN);
    col += mix(uColGold, uColIvory, 0.5) * pg * 1.3; alpha = max(alpha, min(1.0, pg) * (1.0 - uInner) * 0.9 * uShellAlpha + uInner);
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
  varying float vH;
  void main() {
    vH = position.y / 1.8;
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
  varying float vH;
  ${PHASE_FN}
  #include <common>
  void main() {
    if (phaseKeep(vH) < 0.0) discard;
    float rim = pow(vRad, 2.4);
    float pulse = 0.5 + 0.5 * sin((vFlow.x * 2.2 - uTime * 0.42) * 6.2832);
    float rings = 0.5 + 0.5 * cos(vRad * 31.4);
    float a = (0.16 + 0.46 * rim + 0.10 * rings) * (0.75 + 0.45 * pulse) * uEnergyVis * uRegionGain[int(vFlow.y + 0.5)];
    vec3 col = mix(uColGold, uColIvory, rim * 0.7) * uLuminosity * 1.1;
    gl_FragColor = vec4(col, clamp(a, 0.0, 0.9));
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
  // His lines through whatever stands between him and the camera, faint. Only where something is nearer than him by more
  // than half a metre, so his own far side never shows through his near one. (character.js seen())
  const ghost = () => {
    const m = ribbon(1), end = (src) => src.lastIndexOf('}'), V = RIBBON_VERT, F = RIBBON_FRAG;
    m.uniforms.uGhost = { value: 0 }; m.depthFunc = THREE.GreaterDepth;
    m.vertexShader = V.slice(0, end(V)) + '  { vec4 q = projectionMatrix * vec4(mv.xyz * max(0.05, 1.0 - 0.55 / max(length(mv.xyz), 0.01)), 1.0); gl_Position.z = q.z / q.w * gl_Position.w; }\n' + V.slice(end(V));
    m.fragmentShader = 'uniform float uGhost;\n' + F.slice(0, end(F)) + '  gl_FragColor.a *= uGhost;\n' + F.slice(end(F));
    return m;
  };
  const shellBase = {
    vertexShader: SHELL_VERT, fragmentShader: SHELL_FRAG, fog: true, side: THREE.FrontSide,
  };
  const outer = { uInner: { value: 0 } };
  const eye = (sideSign) => new THREE.ShaderMaterial({
    uniforms: shared({ uOpen: { value: 1 }, uLid: { value: 0 }, uGaze: { value: new THREE.Vector2() }, uSideSign: { value: sideSign } }),
    vertexShader: EYE_VERT, fragmentShader: EYE_FRAG, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
  });
  return {
    back: ribbon(0),
    front: ribbon(1),
    energy: ribbon(2),
    crest: ribbon(3),
    ghost: ghost(),
    sections: new THREE.ShaderMaterial({
      uniforms: shared(), vertexShader: SECTION_VERT, fragmentShader: SECTION_FRAG,
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    }),
    inner: new THREE.ShaderMaterial({ uniforms: shared({ uInner: { value: 1 } }), ...shellBase, side: THREE.BackSide }),
    shellDepth: new THREE.ShaderMaterial({ uniforms: shared(outer), ...shellBase, transparent: true, colorWrite: false, depthWrite: true }),
    shell: new THREE.ShaderMaterial({ uniforms: shared(outer), ...shellBase, transparent: true, depthWrite: false }),
    eyeL: eye(1), eyeR: eye(-1),
  };
}
