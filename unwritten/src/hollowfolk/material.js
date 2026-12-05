// Resonant Ceramic, part 4: the material.
//
// One shared physically based material for every Hollowfolk: individuality lives in the vertex
// attributes (pigment, roughness, cavity occlusion). The shader adds what a vertex cannot carry: a
// fine mineral grain and a slow mottling, the occlusion applied only to ambient light (so the sun
// still reaches into a chamber when it lines up with it), and a soft warm wrap of light at the
// terminator, as unglazed clay has. Matte by default; glaze and seams are smoother.

import * as THREE from 'three';

const NOISE = /* glsl */`
  float hf_h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float hf_n(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hf_h(i), hf_h(i + vec3(1,0,0)), f.x), mix(hf_h(i + vec3(0,1,0)), hf_h(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hf_h(i + vec3(0,0,1)), hf_h(i + vec3(1,0,1)), f.x), mix(hf_h(i + vec3(0,1,1)), hf_h(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
`;

let shared = null;
export function ceramicMaterial() {
  if (shared) return shared;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aRough; attribute float aAO; varying float vRough; varying float vAO; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRough = aRough; vAO = aAO; vObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vRough; varying float vAO; varying vec3 vObj;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float grain = hf_n(vObj * 900.0) * 0.6 + hf_n(vObj * 260.0) * 0.4;
        float mottle = hf_n(vObj * 38.0);
        diffuseColor.rgb *= 0.93 + 0.09 * grain + 0.06 * (mottle - 0.5);`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(vRough + (grain - 0.5) * 0.12, 0.2, 1.0);`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        reflectedLight.indirectDiffuse *= vAO; reflectedLight.indirectSpecular *= vAO * vAO;`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        // warm light wrapping into the shadow side, as in fired clay
        #if NUM_DIR_LIGHTS > 0
        { vec3 L = normalize(directionalLights[0].direction); float w = clamp(dot(normal, L) * 0.5 + 0.5, 0.0, 1.0);
          reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[0].color * 0.05 * w * (1.0 - w) * 4.0 * vAO; }
        #endif`);
  };
  shared = m;
  return m;
}

/** Eyes: dark and wet, an iris ring of the individual's mineral colour around a deep pupil, a catch-light. */
export function eyeMaterial(iris) {
  const m = new THREE.MeshStandardMaterial({ color: 0x15100d, roughness: 0.12, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uIris = { value: iris.clone() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEye;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEye = normalize(position);');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vEye; uniform vec3 uIris;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float a = acos(clamp(vEye.y, -1.0, 1.0));
        // a large dark pupil inside a thin, dim mineral ring: deep eyes, not bright ones
        float ring = smoothstep(0.66, 0.58, a) * smoothstep(0.38, 0.46, a);
        float stri = 0.7 + 0.3 * sin(atan(vEye.z, vEye.x) * 22.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, uIris * 0.30 * stri, ring * 0.9);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.010, 0.009), smoothstep(0.40, 0.30, a));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // a soft catch-light, fixed up and to one side, so the eyes read as wet and alive
        vec3 vd = normalize(vViewPosition);
        vec3 cl = normalize(vec3(-0.45, 0.55, 1.0));
        float c = pow(max(0.0, dot(normalize(normal), cl)), 60.0);
        totalEmissiveRadiance += vec3(1.0, 0.97, 0.92) * c * 0.55;`);
  };
  return m;
}
