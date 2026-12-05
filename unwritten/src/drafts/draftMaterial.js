// The Drafts' look: pencil on paper.
//
// A Draft is not lit like the rock, nor drawn from light like him, nor glazed like the Ouren. It is a
// sketch that stands up: toothy paper with graphite hatching that follows its form (one set of
// strokes where the light thins, a second where it fails, a third in the deepest shade), an inked
// edge, a wash of terracotta where its maker meant a heart, and a tremble that re-rolls with every
// redraw, so nothing about it ever holds quite still.
//
//  - Finish: each vertex says how far its maker got (`aFinish`, plus a per-part `uFix` that the
//    game moves: a correction rubs a limb out and draws it back; the moment before it comes apart,
//    a Draft is finished all over). Where the drawing stops, the paper stops, along a ragged edge of
//    loose dense strokes; past it the graphite pass draws the construction instead.
//  - Holes: a blow tears the paper (up to four tears, each held in the struck part's own space).
//  - Ink: a ray floods ink into it from the wound (`uWound`), bleeding terracotta at its front.
//  - Erase: noise thresholded against `uErase`, feet first when it draws itself in.
//  - Tone: how far the maker toned it down (the Hatcher is a shading study, nearly black).
//
// One draw call per body plus its inked hull: the vertex shader poses each vertex with its part's
// world matrix (a rigid-part skin, no skeleton texture).

import * as THREE from 'three';

export const PARTS = 24;

const VERT = /* glsl */`
uniform mat4 uParts[${PARTS}];
uniform float uFix[${PARTS}];
uniform float uBoil, uOutline;
attribute float aPart; attribute float aAccent; attribute float aFinish;
varying vec3 vN, vO, vW; varying float vAcc, vFin, vPart;
float h3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
void main() {
  int pi = int(aPart + 0.5);
  mat4 M = uParts[pi];
  vec3 n = normalize(mat3(M) * normal);
  float b = floor(uBoil);
  vec3 j = vec3(h3(position * 37.0 + b), h3(position * 41.0 + b + 3.0), h3(position * 29.0 + b + 7.0)) - 0.5;
  vec4 wp = M * vec4(position, 1.0);
  // the inked edge keeps its weight on screen: thicker in the world the further it is from the eye
  wp.xyz += n * uOutline * clamp(length(cameraPosition - wp.xyz) / 4.0, 1.0, 5.0) + j * 0.01;
  vN = n; vO = position; vW = wp.xyz; vAcc = aAccent; vFin = aFinish + uFix[pi]; vPart = aPart;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;

const FRAG = /* glsl */`
uniform vec3 uSun, uPaper, uGraphite, uAccent, uInkCol, uWound;
uniform vec4 uHole[4];
uniform float uHoleR[4];
uniform float uBoil, uErase, uInk, uBaseY, uHeight, uSeed, uFlash, uTone;
varying vec3 vN, vO, vW; varying float vAcc, vFin, vPart;
float h3(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
// a stroke of width t (fraction of its spacing) at integer + 0.5 of coordinate c; softens to its mean tone when too fine to resolve
float stroke(float c, float t) {
  float d = abs(fract(c) - 0.5), w = fwidth(c) * 0.75;
  float s = 1.0 - smoothstep(t * 0.5 - w, t * 0.5 + w, d);
  return mix(s, t, smoothstep(0.35, 0.7, fwidth(c)));
}
void main() {
  float g = clamp((vW.y - uBaseY) / uHeight, 0.0, 1.0);
  float nz = vnoise(vO * 6.0 + uSeed) * 0.6 + vnoise(vO * 19.0 + uSeed * 2.0) * 0.4;
  // rubbed out (drawing in, or going)
  float e = nz * 0.55 + (1.0 - g) * 0.45, er = uErase * 1.08;
  if (e < er) discard;
  // where the drawing stops: a ragged edge, re-rolled with each redraw
  float b = floor(uBoil);
  float fe = vFin - (0.5 + (vnoise(vO * 23.0 + b * 0.37) - 0.5) * 0.4);
  if (fe < 0.0) discard;
  // tears
  float tear = 0.0;
  for (int i = 0; i < 4; i++) {
    if (uHoleR[i] > 0.0 && abs(vPart - uHole[i].w) < 0.5) {
      float dh = distance(vO, uHole[i].xyz) - uHoleR[i] * (0.65 + 0.7 * vnoise(vO * 40.0 + float(i)));
      if (dh < 0.0) discard;
      tear = max(tear, 1.0 - smoothstep(0.0, 0.025, dh));
    }
  }
  #ifdef HULL
    gl_FragColor = vec4(uGraphite * (1.0 - 0.5 * uInk), 1.0);
  #else
    vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
    float light = dot(N, uSun) * 0.5 + 0.5;
    float dark = 1.0 - smoothstep(0.30 + uTone * 0.4, 0.92 + uTone * 0.25, light);
    dark = clamp(dark + uTone * 0.35, 0.0, 1.0);
    float rim = 1.0 - abs(dot(N, V));
    vec3 q = vO * 50.0 + vec3(b * 0.173, b * 0.311, b * 0.097);
    float wob = (vnoise(vO * 14.0 + b) - 0.5) * 0.7;
    float c1 = q.y * 0.9 + q.x * 0.45 + wob;
    float c2 = q.y * 0.8 - q.z * 0.55 - q.x * 0.3 + wob * 0.8 + 3.3;
    float c3 = q.x * 0.7 + q.z * 0.8 + q.y * 0.35 + wob + 7.1;
    float hat = stroke(c1, 0.16) * smoothstep(0.10, 0.28, dark);
    hat = max(hat, stroke(c2, 0.18) * smoothstep(0.40, 0.58, dark));
    hat = max(hat, stroke(c3, 0.2 + uTone * 0.15) * smoothstep(0.70, 0.86, dark));
    // the loose, dense strokes where the drawing gives out
    float fedge = 1.0 - smoothstep(0.0, 0.12, fe);
    hat = max(hat, stroke(c1 * 1.7 + nz * 2.0, 0.42) * fedge);
    float edge = smoothstep(0.62, 0.95, rim);
    float line = clamp(hat * 0.8 + edge * 0.85 + tear * 0.9, 0.0, 1.0);
    // toothy paper
    float tooth = vnoise(vO * 140.0 + uSeed) * 0.6 + vnoise(vO * 61.0) * 0.4;
    vec3 col = uPaper * (0.80 + 0.20 * (light * 0.6 + 0.4)) * (0.95 + 0.07 * nz) * (0.96 + 0.08 * tooth);
    // the wash of terracotta where a heart was meant, bled past its outline
    if (vAcc > 0.5 && vAcc < 1.5) {
      float wash = smoothstep(0.18, 0.55, vnoise(vO * 26.0 + uSeed) + 0.35);
      col = mix(col, uAccent * (0.88 + 0.3 * nz), 0.82 * wash);
    }
    // ink poured in by a ray: floods out from the wound, bleeding a thread of terracotta at its front
    float flood = uInk * 1.4 - distance(vW, uWound) * 1.4 - nz * 0.35;
    float inked = smoothstep(0.0, 0.08, flood);
    col = mix(col, uAccent, smoothstep(-0.2, 0.0, flood) * (1.0 - inked) * 0.6);
    col = mix(col, uInkCol, inked);
    line *= 1.0 - inked;
    col = mix(col, uGraphite, line);
    // a smudge round each tear, where the paper was rubbed before it went
    col = mix(col, vec3(0.55, 0.52, 0.5), tear * 0.4);
    if (vAcc > 1.5 && vAcc < 2.5) col = uInkCol * 0.6;                       // the one inked eye
    if (vAcc > 2.5) col = uPaper * 1.08;                                     // and the paper left in it
    // rubbed-out edge: a grey smudge where the eraser went
    col = mix(col, vec3(0.60, 0.57, 0.54), (1.0 - smoothstep(0.0, 0.07, e - er)) * step(0.001, uErase) * 0.55);
    col = mix(col, vec3(1.0, 0.96, 0.88), uFlash * 0.6);
    gl_FragColor = vec4(col, 1.0);
  #endif
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const U = (v) => ({ value: v });

/** One body's pair of materials (fill + inked hull) sharing uniforms; `parts` is an array of PARTS Matrix4, `fix` a Float32Array(PARTS). */
export function draftMaterials(parts, fix, seed = 1, look = {}) {
  const uniforms = {
    uParts: U(parts), uFix: U(fix), uBoil: U(0), uOutline: U(0), uSun: U(new THREE.Vector3(0, 1, 0)),
    uPaper: U(new THREE.Color(look.paper || '#efe5cf')), uGraphite: U(new THREE.Color('#2a2523')), uAccent: U(new THREE.Color(look.accent || '#c0613e')), uInkCol: U(new THREE.Color('#1c1719')),
    uWound: U(new THREE.Vector3(0, -99, 0)), uHole: U([0, 1, 2, 3].map(() => new THREE.Vector4())), uHoleR: U(new Float32Array(4)),
    uErase: U(1), uInk: U(0), uBaseY: U(0), uHeight: U(2.4), uSeed: U(seed * 7.31), uFlash: U(0), uTone: U(look.tone || 0),
  };
  const fill = new THREE.ShaderMaterial({ uniforms: { ...uniforms }, vertexShader: VERT, fragmentShader: FRAG });
  const hull = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uOutline: U(0.015) }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.BackSide, defines: { HULL: 1 },
  });
  return { fill, hull, uniforms };
}
