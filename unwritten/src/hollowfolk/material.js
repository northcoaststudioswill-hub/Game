// Resonant Ceramic, part 4: the material.
//
// One shared physically based material for every Hollowfolk: individuality lives in the vertex
// attributes (pigment, roughness, cavity occlusion). The shader adds what a vertex cannot carry: a
// fine mineral grain and a slow mottling, the occlusion applied only to ambient light (so the sun
// still reaches into a chamber when it lines up with it), and a soft warm wrap of light at the
// terminator, as unglazed clay has. Matte by default; glaze and seams are smoother, and glaze pools
// glossy in the hollows. Close up there is micro-relief, bump-mapped from screen derivatives: a craze
// of hairline cracks (aCraze: elders are crazed all over, the young barely), pinholes and iron
// speckle, each fading out before it gets smaller than a pixel.

import * as THREE from 'three';

const NOISE = /* glsl */`
  float hf_h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float hf_n(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(hf_h(i), hf_h(i + vec3(1,0,0)), f.x), mix(hf_h(i + vec3(0,1,0)), hf_h(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hf_h(i + vec3(0,0,1)), hf_h(i + vec3(1,0,1)), f.x), mix(hf_h(i + vec3(0,1,1)), hf_h(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  vec3 hf_h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
  // distance (in cell units) to the nearest edge of a 3D cell network: polygonal, like a craze in glaze
  float hf_cells(vec3 x) {
    vec3 i = floor(x), f = fract(x); float d1 = 8.0, d2 = 8.0;
    for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) for (int c = -1; c <= 1; c++) {
      vec3 o = vec3(float(a), float(b), float(c)); vec3 r = o + 0.15 + 0.7 * hf_h3(i + o) - f;
      float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    return sqrt(d2) - sqrt(d1);
  }
`;

let shared = null;
export function ceramicMaterial() {
  if (shared) return shared;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aRough; attribute float aAO; attribute float aCraze; varying float vRough; varying float vAO; varying float vCraze; varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRough = aRough; vAO = aAO; vCraze = aCraze; vObj = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vRough; varying float vAO; varying float vCraze; varying vec3 vObj;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float grain = hf_n(vObj * 900.0) * 0.6 + hf_n(vObj * 260.0) * 0.4;
        float mottle = hf_n(vObj * 38.0);
        diffuseColor.rgb *= 0.93 + 0.09 * grain + 0.06 * (mottle - 0.5);
        // ---- micro-relief, faded out as it falls below a pixel so it never shimmers
        float mpp = length(fwidth(vObj));                                   // metres per pixel
        // the craze: a network of hairline cracks in patches, darker where grime has settled in them
        float cz = hf_cells(vObj * 125.0);
        float cw = max(0.045, mpp * 125.0 * 1.2);
        float crack = (1.0 - smoothstep(0.0, cw, cz)) * min(1.0, 0.07 / cw);
        crack *= vCraze * smoothstep(0.38, 0.62, hf_n(vObj * 11.0 + 4.0) + vCraze * 0.25);
        // pinholes and iron speckle from the firing, only up close
        float close = 1.0 - smoothstep(0.0008, 0.0026, mpp);
        float pin = smoothstep(0.80, 0.90, hf_n(vObj * 480.0 + 9.0)) * close;
        float iron = smoothstep(0.92, 0.97, hf_n(vObj * 340.0 - 3.0)) * (0.4 + 0.6 * close);
        diffuseColor.rgb *= (1.0 - 0.32 * crack) * (1.0 - 0.22 * pin) * (1.0 - 0.2 * iron);
        float hfH = -0.00007 * crack - 0.00012 * pin + 0.00004 * grain * close;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        // glaze pools smooth and glossy in the hollows
        roughnessFactor = clamp(vRough + (grain - 0.5) * 0.12 - (1.0 - vAO) * 0.22 + crack * 0.1, 0.2, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
          float hx = dFdx(hfH), hy = dFdy(hfH);
          vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
          float det = dot(dpx, r1);
          normal = normalize(abs(det) * normal - sign(det) * (hx * r1 + hy * r2)); }`)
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
        float th = atan(vEye.z, vEye.x);
        float stri = 0.62 + 0.22 * sin(th * 22.0) + 0.16 * sin(th * 57.0 + 1.3) * sin(a * 40.0);
        // brighter toward the pupil's edge (a collarette), darker at the outer limbus
        float coll = smoothstep(0.52, 0.44, a);
        diffuseColor.rgb = mix(diffuseColor.rgb, uIris * (0.24 + 0.16 * coll) * stri, ring * 0.92);
        diffuseColor.rgb *= 1.0 - 0.5 * smoothstep(0.58, 0.66, a) * smoothstep(0.76, 0.66, a);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.012, 0.010, 0.009), smoothstep(0.40, 0.30, a));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        // a soft catch-light, fixed up and to one side, so the eyes read as wet and alive
        vec3 vd = normalize(vViewPosition);
        vec3 cl = normalize(vec3(-0.45, 0.55, 1.0));
        float c = pow(max(0.0, dot(normalize(normal), cl)), 60.0);
        float c2 = pow(max(0.0, dot(normalize(normal), normalize(vec3(0.5, -0.25, 1.0)))), 140.0);
        totalEmissiveRadiance += vec3(1.0, 0.97, 0.92) * (c * 0.55 + c2 * 0.18);`);
  };
  return m;
}
