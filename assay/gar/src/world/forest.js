// A procedural forest round the Ford: firs on the slopes, broadleaf at the tree line, birch by the water,
// undergrowth, river stones, grass. Everything is instanced; wind is in the vertex shader; any tree
// between the camera and the fighters dissolves (dithered) so the fight always reads.
import * as THREE from 'three';
import { NOISE, GLOBAL, CLOUD_SH } from '../render/materials.js';
import { height, riverDist, RIVER, pathMask, fbm, vnoise, inGlade } from './terrain.js';

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// Shared wind and canopy-fade patch for MeshStandardMaterial
export const FADE = { uFocus: { value: new THREE.Vector3() }, uCamPos: { value: new THREE.Vector3(0, 10, 10) }, uFadeR: { value: 3.2 } };
// the light on leaves (set from the hour): where the sun is, its colour, the sky's; and how far out the grass is drawn
export const LEAF = { uSunDir: { value: new THREE.Vector3(0.4, 0.7, 0.5).normalize() }, uSunCol: { value: new THREE.Color('#fff2d2') }, uSkyCol: { value: new THREE.Color('#cfdcee') }, uGrassFar: { value: 36 } };
function patch(mat, { wind = 0, fade = true, grass = false, leaf = false } = {}) {
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, GLOBAL, FADE, LEAF);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        attribute float sway; uniform float uTime; uniform vec3 uFocus, uCamPos; uniform float uFadeR, uGrassFar; varying float vFade; varying vec3 vWp;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec3 org = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
          float ph = org.x * 0.37 + org.z * 0.23;
          float w = sin(uTime * 1.3 + ph) * 0.6 + sin(uTime * 2.7 + ph * 1.7) * 0.25 + sin(uTime * 0.4 + ph * 0.3) * 0.5;
          ${grass ? '{ float gd = distance(org.xz, uCamPos.xz), keep = fract(sin(dot(org.xz, vec2(12.9898, 78.233))) * 43758.5453); transformed *= smoothstep(uGrassFar, uGrassFar * 0.72, gd) * step(keep, 0.3 + 0.7 * smoothstep(uGrassFar * 0.85, uGrassFar * 0.3, gd)); } transformed.x += w * sway * 0.12; transformed.z += w * sway * 0.05;' : `transformed.x += w * sway * ${wind.toFixed(3)}; transformed.z += cos(uTime * 1.1 + ph) * sway * ${(wind * 0.6).toFixed(3)};`}
          // canopy fade: how close this tree stands to the line from the camera to the fighters
          vec3 a = uCamPos, b = uFocus; vec3 ab = b - a; vec3 wp = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
          float t = clamp(dot(wp - a, ab) / dot(ab, ab), 0.0, 1.0);
          float d = length(wp - (a + ab * t));
          vFade = ${fade ? 'smoothstep(uFadeR, uFadeR * 0.45, d) * step(t, 0.93) * smoothstep(0.0, 0.25, t)' : '0.0'};
          vWp = wp;
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vFade; varying vec3 vWp; uniform vec3 uSunDir, uSunCol, uSkyCol, uCamPos; uniform float uTime;\n${NOISE}${CLOUD_SH}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { // ordered dither: removes up to 85% of the occluding canopy, softly
          vec2 c = mod(gl_FragCoord.xy, 4.0);
          float th = (mod(c.x + c.y * 2.0, 4.0) + mod(c.y, 2.0) * 0.5 + 0.25) / 4.5;
          if (vFade * 0.85 > th) discard;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb *= (0.88 + gn(vWp * 3.1) * 0.24) * cloudShade(vWp);`);
    if (leaf) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
        { // leaves: the sun through them when it is behind, and the sky along the edge of a crown. Two terms, no extra pass
          vec3 V = normalize(uCamPos - vWp);
          float through = pow(max(dot(-V, uSunDir), 0.0), 3.0) * (0.55 + 0.45 * (1.0 - abs(dot(normal, normalize(vViewPosition)))));
          float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 3.0);
          outgoingLight += diffuseColor.rgb * (uSunCol * through * 0.55 + uSkyCol * rim * 0.32);
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'forest' + wind + fade + grass + leaf;
  return mat;
}

// ---- geometry builders: each returns a non-indexed-free BufferGeometry with color + sway
function finalize(parts) {
  const P = [], N = [], C = [], S = [], I = [];
  let off = 0;
  for (const { g, col, sway } of parts) {
    const gg = g.index ? g : g;
    const p = gg.attributes.position.array, n = gg.attributes.normal.array;
    for (let i = 0; i < p.length / 3; i++) {
      P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); N.push(n[i * 3], n[i * 3 + 1], n[i * 3 + 2]);
      const c = col(p[i * 3], p[i * 3 + 1], p[i * 3 + 2], i); C.push(c.r, c.g, c.b);
      S.push(sway(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]));
    }
    const idx = gg.index ? gg.index.array : [...Array(p.length / 3).keys()];
    for (const v of idx) I.push(v + off);
    off += p.length / 3;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.setAttribute('sway', new THREE.Float32BufferAttribute(S, 1));
  g.setIndex(I);
  return g;
}
function blob(r, detail, rnd, squash = 0.8, rough = 0.28) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const p = g.attributes.position.array, o = rnd() * 100;
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i], y = p[i + 1], z = p[i + 2];
    const k = 1 + (fbm(x * 2.2 / r + o, z * 2.2 / r + y * 1.3 / r) - 0.5) * rough * 2;
    p[i] = x * k; p[i + 1] = y * k * (y < 0 ? squash * 0.7 : squash); p[i + 2] = z * k;
  }
  // merge seams so the normals are smooth
  const m = mergeVerts(g); m.computeVertexNormals(); return m;
}
function mergeVerts(g) {
  const p = g.attributes.position.array, map = new Map(), P = [], idx = [];
  const order = g.index ? g.index.array : null, n = order ? order.length : p.length / 3;   /* an indexed geometry (a cone) is read through its index, not vertex by vertex */
  for (let j = 0; j < n; j++) {
    const i = order ? order[j] : j;
    const key = `${p[i * 3].toFixed(4)},${p[i * 3 + 1].toFixed(4)},${p[i * 3 + 2].toFixed(4)}`;
    let v = map.get(key); if (v === undefined) { v = P.length / 3; map.set(key, v); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); }
    idx.push(v);
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setIndex(idx); return out;
}
const C = (h) => new THREE.Color(h);

function broadleaf(rnd, birch = false, det = 2) {
  const parts = [], H = birch ? 6.5 : 6;
  const bark = birch ? C('#d8d2c4') : C('#5e4a38'), bark2 = birch ? C('#2a2420') : C('#33281f');
  const trunk = new THREE.CylinderGeometry(birch ? 0.1 : 0.2, birch ? 0.16 : 0.34, H, 9, 6); trunk.translate(0, H / 2, 0);
  { const p = trunk.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const t = p[i + 1] / H; p[i] += Math.sin(t * 3 + rnd()) * 0.08 * t; } trunk.computeVertexNormals(); }
  parts.push({ g: trunk, col: (x, y, z) => birch && fbm(y * 3, x * 9 + z * 9) > 0.62 ? bark2 : bark.clone().multiplyScalar(0.85 + fbm(y * 2, x * 5) * 0.3), sway: (x, y) => (y / H) ** 2 * 0.15 });
  const nb = birch ? 3 : 4;
  for (let i = 0; i < nb; i++) {
    const a = i / nb * Math.PI * 2 + rnd(), y0 = H * (0.45 + rnd() * 0.25), L = 1.6 + rnd() * 1.2;
    const br = new THREE.CylinderGeometry(0.05, birch ? 0.07 : 0.13, L, 6); br.translate(0, L / 2, 0);
    br.rotateZ(-0.9 - rnd() * 0.3); br.rotateY(a); br.translate(0, y0, 0);
    parts.push({ g: br, col: () => bark, sway: (x, y) => (y / H) ** 2 * 0.3 });
  }
  const leafA = birch ? C('#5d7a32') : C('#2f4a1e'), leafB = birch ? C('#8a9a4e') : C('#55692c');
  // a crown of many rough lobes, hanging lower at the rim, so the silhouette is ragged rather than a ball
  const nc = birch ? 11 : 18, cy = H * (birch ? 0.72 : 0.68), CR = birch ? 1.5 : 2.5;
  for (let i = 0; i < nc; i++) {
    const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()), r = CR * rr;
    const y = cy + (1 - rr) * (birch ? 1.8 : 2.6) + (rnd() - 0.6) * 1.2;
    const s = (birch ? 0.6 : 0.85) + rnd() * (birch ? 0.45 : 0.7);
    const g = blob(s, det, rnd, 0.92, 0.5); g.translate(Math.cos(a) * r, y, Math.sin(a) * r);
    parts.push({ g, col: (x, yy, z) => { const t = Math.min(1, Math.max(0, (yy - cy + 1.2) / 4.5)); const side = fbm(x * 1.3, z * 1.3 + yy * 0.7); return leafA.clone().lerp(leafB, t * 0.6 + side * 0.45).multiplyScalar(0.62 + t * 0.45); }, sway: (x, yy) => 0.4 + (yy / H) * 0.6 });
  }
  return finalize(parts);
}
function fir(rnd) {
  const parts = [], H = 11;
  const trunk = new THREE.CylinderGeometry(0.1, 0.32, H, 8); trunk.translate(0, H / 2, 0);
  parts.push({ g: trunk, col: (x, y, z) => C('#5c4835').multiplyScalar(0.8 + vnoise(y * 4, x * 9 + z * 9) * 0.4), sway: (x, y) => (y / H) ** 2 * 0.15 });
  const tiers = 7;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), r = 2.6 * (1 - t * 0.82), h = 2.4 - t * 0.6, y = 1.8 + t * (H - 2.6);
    const g = new THREE.ConeGeometry(r, h, 11, 3, true);
    const p = g.attributes.position.array;
    for (let k = 0; k < p.length; k += 3) {
      const yy = p[k + 1], rim = yy < -h * 0.4 ? 1 : 0;
      const a = Math.atan2(p[k + 2], p[k]);
      const j = 1 + (Math.sin(a * 11 + i) * 0.12 + (rnd() - 0.5) * 0.12) * rim;
      p[k] *= j; p[k + 2] *= j; p[k + 1] -= rim * (0.25 + rnd() * 0.2);
    }
    g.translate(0, y + h / 2, 0);
    const m = mergeVerts(g); m.computeVertexNormals();
    parts.push({ g: m, col: (x, yy, z) => { const out = Math.hypot(x, z) / Math.max(0.3, r); return C('#1f3a24').lerp(C('#3f6234'), Math.min(1, out * 0.8) * (0.6 + t * 0.4)).multiplyScalar(0.8 + vnoise(x * 3, z * 3 + yy) * 0.35); }, sway: (x, yy) => 0.2 + (yy / H) * 0.8 });
  }
  return finalize(parts);
}
function bush(rnd) {
  const parts = [];
  for (let i = 0; i < 4; i++) {
    const g = blob(0.5 + rnd() * 0.4, 1, rnd, 0.75, 0.35); g.translate((rnd() - 0.5) * 0.9, 0.35 + rnd() * 0.3, (rnd() - 0.5) * 0.9);
    parts.push({ g, col: (x, y, z) => C('#33502a').lerp(C('#6a7a34'), Math.min(1, y * 0.8) * 0.6 + vnoise(x * 4, z * 4) * 0.3), sway: (x, y) => y * 0.5 });
  }
  return finalize(parts);
}
function stone(rnd) {
  const g = blob(0.5, 2, rnd, 0.6, 0.18);
  return finalize([{ g, col: (x, y, z) => C('#6d6a62').lerp(C('#8d8a7f'), fbm(x * 3, z * 3 + y)).lerp(C('#4f5a3a'), Math.max(0, y) * 0.5 * (fbm(x * 5, z * 5) > 0.55 ? 1 : 0)), sway: () => 0 }]);
}
function blade() {
  // a tuft: five thin blades that lean out from one root, bent at the tip; dry olive at the ends
  const P = [], N = [], S = [], I = [], col = [];
  // four blades of two segments: 16 triangles a tuft. At five blades of three it was 30, and ninety thousand tufts
  // made 2.7 million triangles of grass, most of the valley's cost, for a difference nobody can see at a tuft's size
  const segs = 2, NB = 4, base = C('#3e5220'), tipA = C('#8a9845'), tipB = C('#a9a060');
  for (let b = 0; b < NB; b++) {
    const a = b / NB * Math.PI * 2 + b * 0.7, lean = 0.12 + (b % 3) * 0.07, h = 0.22 + ((b * 37) % 10) / 10 * 0.16;
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, o = P.length / 3;
    const tip = (b % 2 ? tipA : tipB);
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, w = 0.0125 * (1 - t * 0.9), y = t * h, out = t * t * lean;
      P.push(dx * out - px * w, y, dz * out - pz * w, dx * out + px * w, y, dz * out + pz * w);
      N.push(dx * 0.3, 0.9, dz * 0.3, dx * 0.3, 0.9, dz * 0.3); S.push(t * t, t * t);
      const c = base.clone().lerp(tip, Math.pow(t, 0.8)); col.push(c.r, c.g, c.b, c.r, c.g, c.b);
    }
    for (let i = 0; i < segs; i++) { const k = o + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('sway', new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(I);
  return g;
}

// The far forest: a card per tree, painted once on a canvas (two firs and a broadleaf, dark side and lit side),
// alpha-tested, standing on the ground round the edge of the valley and always facing the camera about its own axis.
function farCards(rnd) {
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 128; const g = cv.getContext('2d');
  const fir = (x0, w, h, lean) => { for (let t = 0; t < 6; t++) { const y = 120 - t * h / 7.2, ww = w * (1 - t / 7); g.beginPath(); g.moveTo(x0 - ww / 2, y); g.lineTo(x0 + lean, y - h / 3.2); g.lineTo(x0 + ww / 2, y); g.closePath(); g.fill(); } g.fillRect(x0 - 1.5, 112, 3, 10); };
  const oak = (x0) => { for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x0 + Math.sin(i * 2.3) * 16, 62 + Math.cos(i * 1.7) * 14 - (i % 3) * 6, 15 + (i % 4) * 2.5, 0, 7); g.fill(); } g.fillRect(x0 - 3, 76, 6, 46); };
  const paint = (lit) => { g.fillStyle = lit ? 'rgb(150,170,120)' : 'rgb(255,255,255)'; };
  g.clearRect(0, 0, 192, 128);
  paint(false); fir(32, 46, 116, 0); fir(96, 40, 100, 2); oak(160);
  g.globalCompositeOperation = 'source-atop'; const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(150,150,150,1)'); g.fillStyle = gr; g.fillRect(0, 0, 192, 128); g.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const N = 340, quad = new THREE.PlaneGeometry(1, 1); quad.translate(0, 0.5, 0);
  const geo = new THREE.InstancedBufferGeometry(); geo.index = quad.index; geo.attributes.position = quad.attributes.position; geo.attributes.uv = quad.attributes.uv;
  const off = new Float32Array(N * 4), kind = new Float32Array(N * 2); let n = 0;
  for (let i = 0; i < N * 4 && n < N; i++) {
    const a = rnd() * Math.PI * 2, r = 64 + rnd() * 16, x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r;
    if (Math.abs(x) > 74 || Math.abs(z) > 74) continue;   /* on the ground, which ends at the valley's edge */
    if (riverDist(x, z) < RIVER.half(x) + 2) continue;
    const s = 9 + rnd() * 7, k = rnd() < 0.62 ? (rnd() < 0.5 ? 0 : 1) : 2;
    off.set([x, height(x, z) - 0.6, z, s], n * 4); kind.set([k, 0.8 + rnd() * 0.35], n * 2); n++;
  }
  geo.setAttribute('off', new THREE.InstancedBufferAttribute(off, 4)); geo.setAttribute('kind', new THREE.InstancedBufferAttribute(kind, 2)); geo.instanceCount = n;
  const mat = new THREE.ShaderMaterial({ fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { map: { value: null }, uDark: { value: new THREE.Color('#24361f') }, uLit: { value: new THREE.Color('#58703c') } }]),
    vertexShader: `attribute vec4 off; attribute vec2 kind; varying vec2 vUv; varying float vK; varying float vT;
      #include <fog_pars_vertex>
      void main(){
        float w = kind.x < 1.5 ? 0.42 : 0.62;   /* a fir is narrow, a broadleaf broad */
        vec3 toC = cameraPosition - off.xyz; toC.y = 0.0; toC = normalize(toC); vec3 side = vec3(toC.z, 0.0, -toC.x);
        vec3 p = off.xyz + side * position.x * off.w * w + vec3(0.0, position.y * off.w * (kind.x < 1.5 ? 1.0 : 0.8), 0.0);
        vUv = vec2((kind.x + uv.x) / 3.0, uv.y); vK = kind.y; vT = position.y;
        vec4 mvPosition = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform sampler2D map; uniform vec3 uDark, uLit; varying vec2 vUv; varying float vK; varying float vT;
      #include <fog_pars_fragment>
      void main(){ vec4 t = texture2D(map, vUv); if (t.a < 0.5) discard;
        gl_FragColor = vec4(mix(uDark, uLit, t.r * vT) * vK, 1.0);
        #include <fog_fragment>
      }` });
  mat.uniforms.map.value = tex;
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; mesh.renderOrder = -0.5;
  return mesh;
}

// Where the field of play is: no trees there.
// One InstancedMesh over the whole valley can never be culled: it is always in view. Instances are gathered here
// and handed out by ground cell, so what is behind the camera (or outside the shadow box) is not drawn.
class Cells {
  constructor(geo, mat, cast, recv, size = 14) { this.geo = geo; this.mat = mat; this.cast = cast; this.recv = recv; this.size = size; this.m = []; this.c = []; this.count = 0; this.instanceMatrix = {}; this.meshes = []; }
  setMatrixAt(i, m) { this.m[i] = m.clone(); }
  setColorAt(i, c) { this.c[i] = c.clone(); }
  into(group) {
    const cells = new Map(), v = new THREE.Vector3();
    for (let i = 0; i < this.count; i++) { v.setFromMatrixPosition(this.m[i]); const k = Math.floor(v.x / this.size) + ',' + Math.floor(v.z / this.size); (cells.get(k) || cells.set(k, []).get(k)).push(i); }
    for (const list of cells.values()) {
      const im = new THREE.InstancedMesh(this.geo, this.mat, list.length); im.castShadow = this.cast; im.receiveShadow = this.recv;
      list.forEach((i, j) => { im.setMatrixAt(j, this.m[i]); if (this.c[i]) im.setColorAt(j, this.c[i]); });
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.computeBoundingSphere(); im.computeBoundingBox(); group.add(im);
      this.meshes.push(im);
    }
    this.m = this.c = null; return this.meshes;
  }
}
export function inClearing(x, z) {
  const e = (x / 17) ** 2 + ((z - 1) / 14) ** 2;
  return e < 1 || inGlade(x, z);
}

export function buildForest(opts = {}) {
  const q = opts.quality ?? 1, rnd = rng(1913);
  const group = new THREE.Group();
  const lit = (o = {}) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0, ...o });
  // a broadleaf drawn twice from the same numbers: whole near the camera, its lobes a quarter of the faces far off
  const twice = (birch) => { const rec = []; const hi = broadleaf(() => { const v = rnd(); rec.push(v); return v; }, birch); let k = 0; return [hi, broadleaf(() => rec[k++], birch, 1)]; };
  const [oakHi, oakLo] = twice(false), [birHi, birLo] = twice(true);
  const species = [
    { geo: fir(rnd), mat: patch(lit(), { wind: 0.05, leaf: true }), n: Math.round(260 * q), place: (x, z, d) => d > 9 && !inClearing(x, z) && height(x, z) > 0.8, s: [0.8, 1.45] },
    { geo: oakHi, lo: oakLo, mat: patch(lit(), { wind: 0.09, leaf: true }), n: Math.round(150 * q), place: (x, z, d) => d > 6 && !inClearing(x, z), s: [0.85, 1.3] },
    { geo: birHi, lo: birLo, mat: patch(lit(), { wind: 0.12, leaf: true }), n: Math.round(60 * q), place: (x, z, d) => d > RIVER.half(x) + 1.5 && d < 14 && !inClearing(x, z), s: [0.8, 1.2] },
    { geo: bush(rnd), mat: patch(lit(), { wind: 0.06, leaf: true }), n: Math.round(220 * q), place: (x, z, d) => d > RIVER.half(x) + 0.8 && Math.abs(Math.sqrt((x / 17) ** 2 + ((z - 1) / 14) ** 2) - 1.08) < 0.35 || (d > 7 && !inClearing(x, z)), s: [0.7, 1.6] },
  ];
  const trees = [];  // for collision
  const lods = [], grassCells = [];
  const tint = new THREE.Color();
  for (const sp of species) {
    const im = new Cells(sp.geo, sp.mat, true, true, 20);
    let made = 0, tries = 0;
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    while (made < sp.n && tries < sp.n * 60) {
      tries++;
      const a = rnd() * Math.PI * 2, r = 12 + Math.pow(rnd(), 0.7) * 58;
      const x = Math.cos(a) * r * 1.15, z = Math.sin(a) * r;
      const d = riverDist(x, z);
      if (d < RIVER.half(x) + 0.6 || !sp.place(x, z, d) || pathMask(x, z) > 0.3) continue;
      if (Math.hypot(x - 3, z - 9.5) < 5 || Math.hypot(x + 26, z - RIVER.center(-26)) < 3) continue;
      // thin near the camera side (south) so the view stays open
      if (z > 10 && rnd() < 0.55) continue;
      if (fbm(x * 0.06, z * 0.06) < 0.36 && sp !== species[3]) continue; // glades
      const s = sp.s[0] + rnd() * (sp.s[1] - sp.s[0]);
      ps.set(x, height(x, z) - 0.1, z); qu.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28); sc.set(s, s * (0.9 + rnd() * 0.2), s);
      im.setColorAt(made, tint.setHSL(0.2 + (rnd() - 0.5) * 0.08, 0.2 + rnd() * 0.25, 0.4 + rnd() * 0.14).multiplyScalar(1.75));
      im.setMatrixAt(made++, m.compose(ps, qu, sc));
      if (sp !== species[3]) trees.push([x, z, 0.4 * s]);
    }
    im.count = made; const ms = im.into(group); if (sp.lo) for (const m of ms) lods.push({ m, hi: sp.geo, lo: sp.lo, c: m.boundingSphere.center.clone(), r: m.boundingSphere.radius });
  }
  // stones: on the banks and in the ford
  {
    const geo = stone(rnd), mat = patch(lit({ roughness: 0.75 }), { fade: false });
    const n = Math.round(160 * q), im = new Cells(geo, mat, true, true, 20);
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion(), ps = new THREE.Vector3(), sc = new THREE.Vector3();
    let made = 0;
    for (let t = 0; t < n * 20 && made < n; t++) {
      const x = (rnd() - 0.5) * 80, c = RIVER.center(x), z = c + (rnd() - 0.5) * (RIVER.half(x) * 2 + 6);
      const d = riverDist(x, z), inPlay = Math.abs(x) < 9 && d < RIVER.half(x) - 0.5;
      const s = inPlay ? 0.2 + rnd() * 0.3 : 0.35 + rnd() * rnd() * 1.6;
      if (inPlay && rnd() < 0.6) continue;
      ps.set(x, height(x, z) - s * 0.15, z); qu.setFromEuler(new THREE.Euler(rnd() * 0.4, rnd() * 6.28, rnd() * 0.4)); sc.set(s * (0.8 + rnd() * 0.5), s, s * (0.8 + rnd() * 0.5));
      im.setMatrixAt(made++, m.compose(ps, qu, sc));
    }
    im.count = made; im.into(group);
  }
  // grass
  {
    const geo = blade(), mat = patch(lit({ side: THREE.DoubleSide, roughness: 0.9 }), { grass: true, fade: false });
    const n = Math.round(78000 * q), im = new Cells(geo, mat, false, true, 12);
    const m = new THREE.Matrix4(), qu = new THREE.Quaternion(), ps = new THREE.Vector3(), sc = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    let made = 0;
    for (let t = 0; t < n * 6 && made < n; t++) {
      const x = (rnd() - 0.5) * 70, z = (rnd() - 0.5) * 56 + 1;
      const d = riverDist(x, z);
      if (d < RIVER.half(x) + 0.9 + vnoise(x, z) * 1.2) continue;
      if (pathMask(x, z) > 0.45 || Math.hypot(x - 3, z - 9.5) < 3.2) continue;
      const dens = fbm(x * 0.2, z * 0.2);
      if (rnd() > dens * 1.8) continue;
      const s = 0.55 + dens * 1.3 + rnd() * 0.5;
      ps.set(x, height(x, z) - 0.02, z); qu.setFromAxisAngle(up, rnd() * 6.28); sc.set(0.8 + s * 0.4, s, 0.8 + s * 0.4);
      im.setColorAt(made, tint.setHSL(0.2 + (rnd() - 0.5) * 0.05, 0.3, 0.45 + rnd() * 0.12).multiplyScalar(1.9));
      im.setMatrixAt(made++, m.compose(ps, qu, sc));
    }
    im.count = made; for (const m of im.into(group)) grassCells.push({ m, c: m.boundingSphere.center.clone(), r: m.boundingSphere.radius });
  }
  // far off, past the last trees: one ring of painted cards, a fir or a broadleaf on each, turned to the camera in the
  // vertex shader. A few hundred quads stand in for a forest that would cost a million triangles.
  const cards = farCards(rnd); group.add(cards);
  // each frame: whole crowns near the camera, light ones far off; grass only where it can be seen
  const LOD = 30, GF = LEAF.uGrassFar;
  function update(cam) {
    for (const L of lods) { const d = Math.hypot(L.c.x - cam.x, L.c.z - cam.z) - L.r * 0.6; const g = d > LOD ? L.lo : L.hi; if (L.m.geometry !== g) L.m.geometry = g; }
    for (const G of grassCells) G.m.visible = Math.hypot(G.c.x - cam.x, G.c.z - cam.z) - G.r < GF.value;
  }
  function light(t, sunDir) {
    LEAF.uSunDir.value.copy(sunDir); LEAF.uSunCol.value.set(t.col).multiplyScalar(Math.min(1.2, t.I / 2.6)); LEAF.uSkyCol.value.set(t.sky).multiplyScalar(0.4 + t.hemi * 0.5);
    const k = Math.max(0.16, Math.min(1.1, t.I / 3 * 0.75 + t.hemi * 0.45));
    cards.material.uniforms.uDark.value.set('#24361f').multiplyScalar(k); cards.material.uniforms.uLit.value.set('#58703c').multiplyScalar(k).multiply(new THREE.Color(t.col).lerp(new THREE.Color('#ffffff'), 0.5));
  }
  return { group, trees, update, light };
}
