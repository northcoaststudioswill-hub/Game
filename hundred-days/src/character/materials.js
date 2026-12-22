/**
 * Shared materials and procedural textures.
 *
 * Per-character colour lives in vertex colours (baked by PartBuilder and the
 * garment builders), so materials are shared across the whole population.
 * Only faces (painted decoration) and eyes (iris colour) get their own.
 */
import * as THREE from 'three';

export const METAL_COLORS = {
  brass: '#c9a45c', gold: '#e2bd5f', copper: '#c27a4e', steel: '#a7adb3', iron: '#6d6a66', gunmetal: '#4f5459',
};

/** White clay and linen kept a step under white, so that a face in full sun still has cheeks. */
const CLAY = (k) => `\n{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); diffuseColor.rgb *= 1.0 - ${k} * smoothstep(0.38, 0.85, l); }\n`;
function clay(m) {
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + CLAY('0.24')); };
  m.customProgramCacheKey = () => 'clay';
  return m;
}

/** A face gives back more of the light round it than a coat does, dark glazes most: in shade one still sees who it is. */
const FILL = `
{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1)); reflectedLight.indirectDiffuse *= mix(2.7, 1.35, smoothstep(0.02, 0.42, l)); }`;

export const quality = { level: 'high' };
const cache = new Map();

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/** Height field -> tangent-space normal map. */
function heightToNormal(hf, w, h, strength) {
  const c = canvas(w, h), ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  const at = (x, y) => hf[((y + h) % h) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
    const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1);
    const i = (y * w + x) * 4;
    img.data[i] = (-dx / l * 0.5 + 0.5) * 255;
    img.data[i + 1] = (dy / l * 0.5 + 0.5) * 255;
    img.data[i + 2] = (1 / l * 0.5 + 0.5) * 255;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

let weaveTex = null;
export function weaveNormal() {
  if (weaveTex) return weaveTex;
  const w = 64, h = 64, hf = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    // plain weave: warp and weft alternate over/under every 4 px
    const cx = Math.floor(x / 4), cy = Math.floor(y / 4);
    const over = (cx + cy) % 2 === 0;
    const fx = (x % 4) / 4, fy = (y % 4) / 4;
    const warp = Math.sin(fx * Math.PI), weft = Math.sin(fy * Math.PI);
    hf[y * w + x] = over ? 0.6 * warp + 0.25 * weft : 0.6 * weft + 0.25 * warp;
  }
  weaveTex = heightToNormal(hf, w, h, 1.4);
  weaveTex.repeat.set(10, 10);
  return weaveTex;
}

let leatherTex = null;
function leatherNormal() {
  if (leatherTex) return leatherTex;
  const w = 64, h = 64, hf = new Float32Array(w * h);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 260; i++) {
    const cx = rnd() * w, cy = rnd() * h, r = 2 + rnd() * 4;
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      const d = Math.hypot(x, y) / r;
      if (d < 1) hf[((Math.floor(cy + y) + h) % h) * w + ((Math.floor(cx + x) + w) % w)] += (1 - d) * 0.25;
    }
  }
  leatherTex = heightToNormal(hf, w, h, 1.2);
  leatherTex.repeat.set(4, 4);
  return leatherTex;
}

/** What a plain body or hat part becomes when it is drawn with the garment material: [roughness, metalness, sheen, texture]. */
export const PART_FINISH = { metal: [0.32, 0.92, 0, 0.0], frame: [0.55, 0.75, 0, 0], dark: [0.9, 0, 0, 0], fabric: [0.94, 0, 0.45, 0.6], leather: [0.5, 0, 0, 1.6] };

/** Weave (rg) and leather grain (ba) slopes in one texture, for the garment material. */
let clothTex = null;
function clothNormals() {
  if (clothTex) return clothTex;
  const N = 128, weave = new Float32Array(N * N), hide = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // 2/2 twill, slightly uneven yarns
    const cx = x >> 2, cy = y >> 2, over = ((cx + cy) & 3) < 2, fx = (x & 3) / 4 + 0.125, fy = (y & 3) / 4 + 0.125;
    weave[y * N + x] = (over ? 0.62 * Math.sin(fx * Math.PI) + 0.25 * Math.sin(fy * Math.PI) : 0.62 * Math.sin(fy * Math.PI) + 0.25 * Math.sin(fx * Math.PI)) * (0.9 + 0.1 * Math.sin(cx * 12.9 + cy * 4.1));
  }
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647), seeds = [];
  for (let i = 0; i < 230; i++) seeds.push([rnd() * N, rnd() * N]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { // pebbled grain: distance between the two nearest cells
    let a = 1e9, b = 1e9;
    for (const [u, v] of seeds) { let dx = Math.abs(x - u), dy = Math.abs(y - v); if (dx > N / 2) dx = N - dx; if (dy > N / 2) dy = N - dy; const d = dx * dx + dy * dy; if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    hide[y * N + x] = Math.min(1, (Math.sqrt(b) - Math.sqrt(a)) / 3);
  }
  const data = new Uint8Array(N * N * 4), at = (f, x, y) => f[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4;
    [weave, hide].forEach((f, k) => { data[i + k * 2] = 127.5 - 127.5 * Math.max(-1, Math.min(1, (at(f, x + 1, y) - at(f, x - 1, y)) * 0.8)); data[i + k * 2 + 1] = 127.5 - 127.5 * Math.max(-1, Math.min(1, (at(f, x, y + 1) - at(f, x, y - 1)) * 0.8)); });
  }
  clothTex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
  clothTex.wrapS = clothTex.wrapT = THREE.RepeatWrapping; clothTex.magFilter = THREE.LinearFilter; clothTex.minFilter = THREE.LinearMipmapLinearFilter;
  clothTex.generateMipmaps = true; clothTex.anisotropy = 4; clothTex.needsUpdate = true;
  return clothTex;
}

/**
 * One material for everything worn (and for the metal and leather parts of the body). Each vertex
 * says what it is made of: matp = roughness, metalness, sheen, texture (0..1 weave, 1..2 leather),
 * pat = second colour and pattern number. UVs are in metres.
 */
function perVertex(m, hi) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCloth = { value: clothNormals() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 matp; attribute vec4 pat; varying vec4 vMatp; varying vec4 vPat; varying vec2 vCuv;`)
      .replace('#include <color_vertex>', '#include <color_vertex>\n vMatp = matp; vPat = pat; vCuv = uv;');
    sh.fragmentShader = '#define LHD_CLOTH\n' + sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uCloth; varying vec4 vMatp; varying vec4 vPat; varying vec2 vCuv; vec3 gSlope;
float bandAA(float x, float w) { float f = fwidth(x); float d = abs(fract(x) - 0.5) - w * 0.5; return mix(1.0 - smoothstep(-f, f, d), w, clamp(f * 1.6 - 0.4, 0.0, 1.0)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float grain = step(1.0, vMatp.w), amt = vMatp.w - grain;
  vec4 tx = texture2D(uCloth, vCuv * mix(26.0, 24.0, grain)) * 2.0 - 1.0;
  gSlope = vec3(mix(tx.xy, tx.zw * 1.3, grain) * amt, grain);
  diffuseColor.rgb *= 1.0 - 0.16 * amt * clamp(abs(gSlope.x) + abs(gSlope.y), 0.0, 1.0);
  int p = int(vPat.w + 0.5); float k = 0.0; vec2 q = vCuv;
  if (p == 1) { vec2 e = abs(fract(q * vec2(1.0, 1.0) / 0.022) - 0.5); k = max(bandAA(q.x / 0.022, 0.09) * bandAA(q.y / 0.007, 0.6), bandAA(q.y / 0.022, 0.09) * bandAA(q.x / 0.007, 0.6)); }
  else if (p == 2) k = bandAA(q.x / 0.022, 0.5);
  else if (p == 3) k = 0.5 * bandAA(q.x / 0.045, 0.42) + 0.5 * bandAA(q.y / 0.045, 0.42) - 0.35 * bandAA(q.x / 0.045 + 0.5, 0.07) - 0.35 * bandAA(q.y / 0.045 + 0.5, 0.07);
  else if (p == 4) k = 0.75 * bandAA(q.x / 0.016, 0.09);
  else if (p == 5) k = 0.9 * max(bandAA(q.x / 0.030, 0.12), bandAA(q.x / 0.030 + 0.2, 0.05));
  else if (p == 6) { float z = abs(fract(q.x / 0.024) - 0.5) * 0.024; k = 0.5 * bandAA((q.y + z) / 0.0075, 0.5); }
  else if (p == 7) { vec2 g = q / 0.024; g.x += 0.5 * mod(floor(g.y), 2.0); vec2 c = fract(g) - 0.5; float f = max(fwidth(q.x), fwidth(q.y)) / 0.024; k = mix(1.0 - smoothstep(0.16 - f, 0.16 + f, length(c)), 0.08, clamp(f * 2.0 - 0.5, 0.0, 1.0)); }
  else if (p == 8) k = bandAA(q.y / 0.034, 0.5);
  else if (p == 9) k = gl_FrontFacing ? 0.0 : 1.0;
  diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, k);
}` + CLAY('0.16'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMatp.x - 0.06 * gSlope.z * (gSlope.x + gSlope.y), 0.05, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMatp.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{
  vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec2 du = dFdx(vCuv), dv = dFdy(vCuv);
  vec3 t = sy.xyz * 0.0; vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
  vec3 T = r1 * du.x + r2 * dv.x, B = r1 * du.y + r2 * dv.y; float s = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20));
  float fade = 1.0 - smoothstep(0.0016, 0.006, max(length(du), length(dv)));
  normal = normalize(normal - (T * gSlope.x + B * gSlope.y) * s * 0.55 * fade);
}`);
    if (hi) sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
#ifdef USE_SHEEN
 material.sheenColor = mix(diffuseColor.rgb, vec3(1.0), 0.25) * vMatp.z * 0.55; material.sheenRoughness = 0.55;
#endif`);
  };
  m.customProgramCacheKey = () => 'per-vertex' + hi;
  return m;
}

/** Material set shared by every character with the same gloss bucket. */
export function getMaterials(gloss = 0.7) {
  const g = Math.round(gloss * 4) / 4;
  const key = quality.level + ':' + g;
  if (cache.has(key)) return cache.get(key);
  const hi = quality.level === 'high';
  const Phys = hi ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const m = {
    porcelain: clay(new Phys({ vertexColors: true, roughness: 0.62 - 0.42 * g, metalness: 0, ...(hi ? { clearcoat: 0.25 + 0.7 * g, clearcoatRoughness: 0.32 - 0.2 * g } : {}) })),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.92, roughness: 0.34 }),
    frame: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.55 }),
    fabric: new Phys({ vertexColors: true, roughness: 0.86, metalness: 0, normalMap: weaveNormal(), normalScale: new THREE.Vector2(0.55, 0.55), side: THREE.DoubleSide, ...(hi ? { sheen: 0.22, sheenRoughness: 0.7, sheenColor: new THREE.Color('#8a8070') } : {}) }),
    leather: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.0, normalMap: leatherNormal(), normalScale: new THREE.Vector2(0.4, 0.4), side: THREE.DoubleSide }),
    garment: perVertex(new Phys({ vertexColors: true, side: THREE.DoubleSide, ...(hi ? { sheen: 1, sheenRoughness: 0.55 } : {}) }), hi),
    dark: new THREE.MeshStandardMaterial({ color: '#141010', roughness: 0.9, metalness: 0 }),
    lacquer: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.08, normalMap: strandNormal(), normalScale: new THREE.Vector2(0.38, 0.38) }),
  };
  cache.set(key, m);
  return m;
}

/** Far crowd bodies: the same finishes per vertex, without textures or patterns. */
export function farMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 matp; varying vec2 vMatp;').replace('#include <color_vertex>', '#include <color_vertex>\n vMatp = matp.xy;');
    sh.fragmentShader = '#define LHD_CLOTH\n' + sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMatp;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMatp.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMatp.y;').replace('#include <color_fragment>', '#include <color_fragment>' + CLAY('0.2'));
  };
  m.customProgramCacheKey = () => 'far-crowd';
  return m;
}

let strandTex = null;
/** Combed strands for sculpted hair: u runs across a lock, v along it. */
function strandNormal() {
  if (strandTex) return strandTex;
  const w = 128, h = 64, hf = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const a = (x / w) * Math.PI * 2, b = (y / h) * Math.PI * 2;
    hf[y * w + x] = 1.1 * Math.abs(Math.sin(a * 2 + 0.25 * Math.sin(b))) + 0.4 * Math.sin(a * 7 + 0.5 * Math.sin(b)) + 0.0 * Math.sin(a * 17 + 0.7 * Math.sin(b + 1));
  }
  strandTex = heightToNormal(hf, w, h, 0.55);
  strandTex.anisotropy = 4;
  return strandTex;
}

let crackleTex = null;
/** Fine crazing in old glaze: cell borders of a tileable Voronoi pattern (r) and pooled tea-stain (g). */
function crackleMap() {
  if (crackleTex) return crackleTex;
  const S = 256, n = 9, c = canvas(S, S), ctx = c.getContext('2d'), img = ctx.createImageData(S, S);
  let s = 11;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const px = [], py = [];
  for (let i = 0; i < n * n; i++) { px.push(((i % n) + 0.1 + rnd() * 0.8) / n); py.push((Math.floor(i / n) + 0.1 + rnd() * 0.8) / n); }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const gx = Math.floor((x / S) * n), gy = Math.floor((y / S) * n);
    let a = 9, b = 9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      const k = ((gy + j + n) % n) * n + ((gx + i + n) % n);
      let dx = Math.abs(px[k] - x / S), dy = Math.abs(py[k] - y / S);
      if (dx > 0.5) dx = 1 - dx; if (dy > 0.5) dy = 1 - dy;
      const d = Math.hypot(dx, dy);
      if (d < a) { b = a; a = d; } else if (d < b) b = d;
    }
    const e = (b - a) * n, o = (y * S + x) * 4;
    img.data[o] = 255 * Math.min(1, e / 0.07); img.data[o + 1] = 255 * Math.min(1, 0.4 + e * 1.4); img.data[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  crackleTex = new THREE.CanvasTexture(c);
  crackleTex.wrapS = crackleTex.wrapT = THREE.RepeatWrapping;
  crackleTex.anisotropy = 4;
  return crackleTex;
}

/**
 * Painted, glazed porcelain for one face. Thin edges glow warm, as if light passed into the clay a
 * little way, and old glaze shows crazing when you stand close.
 */
export function faceMaterial(map, { color, gloss, crackle }) {
  const hi = quality.level === 'high';
  const m = new (hi ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial)({
    color, map, vertexColors: true, roughness: 0.66 - 0.36 * gloss, metalness: 0,
    ...(hi ? { clearcoat: 0.15 + 0.5 * gloss, clearcoatRoughness: 0.34 - 0.18 * gloss } : {}),
  });
  m.userData.crackle = crackle;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uCrackleMap = { value: crackleMap() };
    sh.uniforms.uCrackle = { value: crackle };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D uCrackleMap; uniform float uCrackle;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 k = texture2D(uCrackleMap, vMapUv * 3.6).rg;
          diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.42, 0.31, 0.24), vec3(1.0), k.r) * mix(vec3(0.9, 0.84, 0.76), vec3(1.0), k.g), uCrackle); }`)
      .replace('#include <color_fragment>', '#include <color_fragment>' + CLAY('0.24'))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>' + FILL)
      .replace('#include <lights_physical_fragment>', `
        { float g = 1.0 - saturate(dot(normal, normalize(vViewPosition))); diffuseColor.rgb *= mix(vec3(1.0), vec3(1.0, 0.8, 0.7), g * g * 0.75); }
        #include <lights_physical_fragment>`);
  };
  m.customProgramCacheKey = () => 'porcelain-face';
  return m;
}

/**
 * Glass eye. One sphere, but the iris is drawn on a disc set back inside it and seen through a curved
 * lens, so it shifts as you walk past; the catchlight is always there, dimmer in the dark.
 * Brass aperture blades close the iris: `pupil` opens them (0..1).
 */
export function eyeMaterial(hex, energy = 1) {
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.18, metalness: 0, emissive: new THREE.Color(hex), emissiveIntensity: 0.18 * energy });
  const U = (m.userData.uniforms = { uIris: { value: new THREE.Color(hex) }, uPupil: { value: 0.4 } });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vEyeN, vEyeV;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vEyeN = normal;
        { vec3 oc = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz - transformed;
        #ifdef USE_SKINNING
          oc = transpose(mat3(skinMatrix)) * oc;
        #endif
          vEyeV = oc; }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vEyeN, vEyeV; uniform vec3 uIris; uniform float uPupil;
        float eyeInside;
        vec3 glassEye(vec3 n, vec3 v, float up) {
          const float RI = 0.56, Z = 0.74;
          vec3 white = mix(vec3(0.86, 0.835, 0.80), vec3(0.62, 0.44, 0.38), smoothstep(0.5, 1.0, length(n.xy)));
          white *= mix(1.0, 0.5, smoothstep(0.1, 0.8, up));
          vec3 d = refract(-v, n, 0.74);
          vec2 q = n.xy;
          if (n.z > Z && d.z < -0.05) q += d.xy * min(0.6, (n.z - Z) / -d.z);
          float r = length(q) / RI, a = atan(q.y, q.x);
          float rn = length(n.xy) / RI;
          float inside = 1.0 - smoothstep(0.97, 1.03, rn);
          float pr = mix(0.26, 0.6, uPupil);
          // eight aperture blades, edged in light, over the coloured glass
          float bl = fract(a * 1.2732 + r * 1.5), edge = smoothstep(0.0, 0.07, bl) * smoothstep(1.0, 0.9, bl);
          float fib = 0.5 + 0.5 * sin(a * 46.0 + 3.0 * sin(r * 9.0 + a * 5.0));
          float pool = 0.5 + 0.95 * smoothstep(-0.7, 0.9, -q.y / RI) * smoothstep(0.2, 0.9, r); // light collects low in the glass
          vec3 c = uIris * pool * (0.72 + 0.4 * fib) * mix(0.62, 1.0, edge);
          c += uIris * 0.5 * smoothstep(0.14, 0.0, abs(r - pr - 0.09));
          c *= 1.0 - 0.85 * smoothstep(0.78, 1.0, r);
          c = mix(vec3(0.008, 0.007, 0.01), c, smoothstep(pr - 0.03, pr + 0.03, r));
          c *= mix(1.0, 0.6, smoothstep(0.2, 0.9, up));
          eyeInside = inside * smoothstep(pr, pr + 0.1, r) * (1.0 - smoothstep(0.8, 1.0, r));
          return mix(white * mix(1.0, 0.45, smoothstep(1.16, 1.0, rn)), c, inside);
        }`)
      .replace('#include <map_fragment>', 'diffuseColor.rgb = glassEye(normalize(vEyeN), normalize(vEyeV), normalize(vNormal).y);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= eyeInside;')
      .replace('#include <opaque_fragment>', `
        { vec3 n = normalize(vNormal);
          float lit = clamp(dot(reflectedLight.directDiffuse + reflectedLight.indirectDiffuse, vec3(1.2)), 0.22, 1.0);
          float big = smoothstep(0.984, 0.989, dot(n, normalize(vec3(-0.33, 0.40, 0.86))));
          float small = smoothstep(0.9955, 0.998, dot(n, normalize(vec3(0.24, -0.26, 0.93))));
          outgoingLight += lit * (big * vec3(1.25, 1.2, 1.1) + small * vec3(0.5, 0.55, 0.6)); }
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'glass-eye';
  return m;
}

/** Energy core glow: hue drifts from warm gold (full) to dim ember (failing). */
export function coreMaterial() {
  return new THREE.MeshStandardMaterial({ color: '#2a1a08', emissive: new THREE.Color('#ffc36a'), emissiveIntensity: 2, roughness: 0.3 });
}
export function setCoreEnergy(mat, energy, flicker = 1) {
  const e = Math.max(0, Math.min(1, energy));
  mat.emissive.setRGB(1, 0.26 + 0.16 * e, 0.04 + 0.05 * e);
  mat.emissiveIntensity = (0.2 + 0.95 * e * e) * flicker;
}
