// ground.js: how the beach looks at night. Heights stay in world-ground.js (Doyle); this is only the skin. Owner: abara.
import * as THREE from 'three';
import { G } from './state.js';
import { groundAt, landAt } from './world-ground.js';
import * as atlas from './atlas.js';
import { SEA } from './light.js';
export function makeGround() {
  const X0 = -120, X1 = 120, Z0 = -190, Z1 = 14, ST = 2, nx = (X1 - X0) / ST + 1, nz = (Z1 - Z0) / ST + 1, pos = new Float32Array(nx * nz * 3), ix = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = X0 + i * ST, z = Z0 + j * ST, k = (j * nx + i) * 3; pos[k] = x; pos[k + 1] = groundAt(x, z); pos[k + 2] = z; }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; ix.push(a, a + nx, a + 1, a + 1, a + nx, a + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); g.computeBoundingSphere();
  const D = atlas.tiles('dune', 1024), S = atlas.tiles('salt', 1024), m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, metalness: 0 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { dM: { value: D.map }, dN: { value: D.normalMap }, sM: { value: S.map }, sN: { value: S.normalMap }, sO: { value: S.ormMap } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 gW;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngW = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 gW; uniform sampler2D dM, dN, sM, sN, sO; float gs, gw; float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(gh(i), gh(i+vec2(1,0)), f.x), mix(gh(i+vec2(0,1)), gh(i+vec2(1,1)), f.x), f.y); }`)
      .replace('#include <color_fragment>', `vec2 gq = gW.xz; float mac = gn(gq * .043) * .6 + gn(gq * .11 + 5.) * .4; gs = smoothstep(.52, .68, mac + (texture2D(sM, gq * .11).r - .5) * .4);
vec3 sand = mix(texture2D(dM, gq * .17).rgb, texture2D(dM, gq.yx * .043).rgb, .35), salt = mix(texture2D(sM, gq * .11).rgb, texture2D(sM, gq * .027 + .3).rgb, .3); diffuseColor.rgb = mix(sand * vec3(1.2, 1.18, 1.12), salt * 1.12, gs) * (.72 + .6 * gn(gq * .021 + 3.));
gw = smoothstep(${(SEA + .62).toFixed(2)}, ${(SEA + .12).toFixed(2)}, gW.y + (mac - .5) * .5); float weed = smoothstep(.62, .78, gn(gq * .35) * .6 + gn(gq * 1.3) * .4) * smoothstep(.15, .45, gW.y) * smoothstep(1.1, .6, gW.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.05, .045, .035), weed * .75); diffuseColor.rgb *= 1. - .55 * gw;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(mix(.95, texture2D(sO, gW.xz * .11).g, gs), .13, gw);')
      .replace('#include <normal_fragment_maps>', `vec3 na = mix(texture2D(dN, gW.xz * .17).xyz, texture2D(sN, gW.xz * .11).xyz, gs) * 2. - 1.; float gf = smoothstep(90., 8., length(vViewPosition)); normal = normalize(normal + (viewMatrix * vec4(na.x, 0., -na.y, 0.)).xyz * .6 * gf * (1. - .8 * gw));`);
  }; m.customProgramCacheKey = () => 'shore2';
  const o = new THREE.Mesh(g, m); o.name = 'beach'; o.receiveShadow = true; o.frustumCulled = false; G.shore.add(o); return { mesh: o, U: {} };
}
