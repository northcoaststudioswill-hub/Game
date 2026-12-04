// Renders the density field as smooth chunk meshes with a custom wet-stone material.
// Only dirty chunks are re-meshed, within a per-frame time budget.
import * as THREE from 'three';
import { WORLD } from '../config.js';
import { meshChunk } from '../terrain/mesher.js';
import { biomeAt, BIOMES } from '../terrain/worldgen.js';

export const terrainUniforms = {
  uTime: { value: 0 },
  uGlow: { value: 1 },
  uXray: { value: 0 },
  uSlice: { value: 999 },
};

export function makeTerrainMaterial() {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0.04 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, terrainUniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float aGlow; attribute float aRough;
        varying float vGlow; varying float vRough; varying vec3 vWPos; varying vec3 vWNorm;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vGlow = aGlow; vRough = aRough;
        vWPos = (modelMatrix * vec4(position, 1.0)).xyz; vWNorm = normalize(mat3(modelMatrix) * normal);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform float uTime; uniform float uGlow; uniform float uXray; uniform float uSlice;
        varying float vGlow; varying float vRough; varying vec3 vWPos; varying vec3 vWNorm;
        float h31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float vnoise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
          return mix(mix(mix(h31(i+vec3(0,0,0)),h31(i+vec3(1,0,0)),f.x), mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
                     mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x), mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y), f.z); }
        float rockH(vec3 p){ return vnoise(p*2.1)*0.55 + vnoise(p*5.3)*0.3 + vnoise(p*13.0)*0.15; }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float hN = rockH(vWPos);
        float streak = vnoise(vec3(vWPos.x*3.0, vWPos.y*0.35, vWPos.z*3.0));
        float wet = smoothstep(0.55, 0.8, streak) * (1.0 - abs(vWNorm.y));
        diffuseColor.rgb *= 0.78 + hN * 0.42;
        diffuseColor.rgb *= 1.0 - wet * 0.25;
        float speck = step(0.92, vnoise(vWPos*9.0));
        diffuseColor.rgb += speck * 0.05;
        if (vWPos.y > uSlice) discard;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(vRough * (0.85 + hN*0.3) - wet * 0.35, 0.06, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          float hh = rockH(vWPos) + wet*0.2;
          vec3 dpdx = dFdx(-vViewPosition); vec3 dpdy = dFdy(-vViewPosition);
          float dhdx = dFdx(hh); float dhdy = dFdy(hh);
          vec3 r1 = cross(dpdy, normal); vec3 r2 = cross(normal, dpdx);
          float det = dot(dpdx, r1);
          vec3 grad = sign(det) * (dhdx * r1 + dhdy * r2);
          normal = normalize(abs(det) * normal - grad * 0.9);
        }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float pulse = 0.75 + 0.25 * sin(uTime * 1.3 + vWPos.x * 0.7 + vWPos.z * 0.5);
        totalEmissiveRadiance += vColor.rgb * vGlow * uGlow * pulse * (0.7 + hN * 0.6);`)
      .replace('#include <opaque_fragment>', `#include <opaque_fragment>
        if (uXray > 0.5) { float f = 1.0 - abs(dot(normalize(vViewPosition), normal)); gl_FragColor = vec4(mix(vec3(0.15,0.12,0.1), vec3(0.6,0.45,0.3), f) + totalEmissiveRadiance*0.3, 0.06 + f * 0.22); }`);
  };
  return mat;
}

export class TerrainView {
  constructor(scene, field, layout) {
    this.scene = scene; this.field = field; this.layout = layout;
    this.group = new THREE.Group(); this.group.name = 'terrain';
    scene.add(this.group);
    this.material = makeTerrainMaterial();
    this.meshes = new Map();
    this.stats = { chunks: 0, tris: 0, rebuilt: 0, lastMs: 0 };
    // gentle biome tint so each region reads as its own place
    this.tint = (x, y, z) => {
      const b = biomeAt(layout, x, y, z);
      const t = BIOMES[b].tint;
      return [t[0], t[1], t[2], b === 3 ? 0.1 : 0.32];
    };
  }
  setXray(on) {
    terrainUniforms.uXray.value = on ? 1 : 0;
    this.material.transparent = on; this.material.depthWrite = !on;
    this.material.side = on ? THREE.DoubleSide : THREE.FrontSide;
    this.material.needsUpdate = true;
  }
  buildChunk(key) {
    const [a, b, c] = key.split(',').map(Number);
    const data = meshChunk(this.field, a, b, c, { tint: this.tint });
    const old = this.meshes.get(key);
    if (old) { this.group.remove(old); old.geometry.dispose(); this.meshes.delete(key); }
    if (!data) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(data.position, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(data.normal, 3));
    g.setAttribute('color', new THREE.BufferAttribute(data.color, 3));
    g.setAttribute('aGlow', new THREE.BufferAttribute(data.glow, 1));
    g.setAttribute('aRough', new THREE.BufferAttribute(data.rough, 1));
    g.setIndex(new THREE.BufferAttribute(data.index, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    const m = new THREE.Mesh(g, this.material);
    m.matrixAutoUpdate = false; m.updateMatrix();
    m.receiveShadow = true; m.castShadow = true;
    m.userData.chunk = key;
    this.group.add(m);
    this.meshes.set(key, m);
  }
  // Rebuild dirty chunks within a time budget (ms). Chunks near `focus` first.
  update(budgetMs = 6, focus = null) {
    const dirty = this.field.dirty;
    if (!dirty.size) return 0;
    const t0 = performance.now();
    let keys = [...dirty];
    if (focus && keys.length > 1) {
      const C = WORLD.CHUNK * WORLD.VS;
      keys.sort((k1, k2) => {
        const [a1, b1, c1] = k1.split(',').map(Number), [a2, b2, c2] = k2.split(',').map(Number);
        const d1 = Math.hypot((a1 + 0.5) * C - focus.x, (b1 + 0.5) * C - focus.y, (c1 + 0.5) * C - focus.z);
        const d2 = Math.hypot((a2 + 0.5) * C - focus.x, (b2 + 0.5) * C - focus.y, (c2 + 0.5) * C - focus.z);
        return d1 - d2;
      });
    }
    let n = 0;
    for (const k of keys) {
      this.buildChunk(k); dirty.delete(k); n++;
      if (performance.now() - t0 > budgetMs) break;
    }
    this.stats.rebuilt += n; this.stats.lastMs = performance.now() - t0;
    this.stats.chunks = this.meshes.size;
    let tris = 0; for (const m of this.meshes.values()) tris += m.geometry.index.count / 3;
    this.stats.tris = tris;
    return n;
  }
  buildAll(onProgress) {
    const keys = [...this.field.dirty]; let i = 0;
    for (const k of keys) { this.buildChunk(k); this.field.dirty.delete(k); if (onProgress && (++i % 40 === 0)) onProgress(i / keys.length); }
    this.stats.chunks = this.meshes.size;
  }
  meshList() { return [...this.meshes.values()]; }
}
