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
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uCloth; varying vec4 vMatp; varying vec4 vPat; varying vec2 vCuv; vec3 gSlope;
float bandAA(float x, float w) { float f = fwidth(x); float d = abs(fract(x) - 0.5) - w * 0.5; return mix(1.0 - smoothstep(-f, f, d), w, clamp(f * 1.6 - 0.4, 0.0, 1.0)); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  float grain = step(1.0, vMatp.w), amt = vMatp.w - grain;
  vec4 tx = texture2D(uCloth, vCuv * mix(26.0, 13.0, grain)) * 2.0 - 1.0;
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
  diffuseColor.rgb = mix(diffuseColor.rgb, vPat.rgb, k);
}`)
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
    porcelain: new Phys({ vertexColors: true, roughness: 0.62 - 0.42 * g, metalness: 0, ...(hi ? { clearcoat: 0.25 + 0.7 * g, clearcoatRoughness: 0.32 - 0.2 * g } : {}) }),
    metal: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.92, roughness: 0.34 }),
    frame: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.75, roughness: 0.55 }),
    fabric: new Phys({ vertexColors: true, roughness: 0.86, metalness: 0, normalMap: weaveNormal(), normalScale: new THREE.Vector2(0.55, 0.55), side: THREE.DoubleSide, ...(hi ? { sheen: 0.22, sheenRoughness: 0.7, sheenColor: new THREE.Color('#8a8070') } : {}) }),
    leather: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0.0, normalMap: leatherNormal(), normalScale: new THREE.Vector2(0.4, 0.4), side: THREE.DoubleSide }),
    garment: perVertex(new Phys({ vertexColors: true, side: THREE.DoubleSide, ...(hi ? { sheen: 1, sheenRoughness: 0.55 } : {}) }), hi),
    dark: new THREE.MeshStandardMaterial({ color: '#141010', roughness: 0.9, metalness: 0 }),
    lacquer: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.05 }),
  };
  cache.set(key, m);
  return m;
}

/** Far crowd bodies: the same finishes per vertex, without textures or patterns. */
export function farMaterial() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 matp; varying vec2 vMatp;').replace('#include <color_vertex>', '#include <color_vertex>\n vMatp = matp.xy;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMatp;').replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vMatp.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMatp.y;');
  };
  m.customProgramCacheKey = () => 'far-crowd';
  return m;
}

/** Iris texture: aperture-blade glass iris, drawn in polar strip layout for a +Z-pole sphere. */
const irisCache = new Map();
export function irisTexture(hex) {
  if (irisCache.has(hex)) return irisCache.get(hex);
  const w = 128, h = 64, c = canvas(w, h), ctx = c.getContext('2d');
  const col = new THREE.Color(hex);
  // sclera (porcelain-glass white with faint warmth)
  ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, 0, w, h);
  // rows from top (v=1, pole facing forward) downward
  const pupil = 0.07 * h, iris = 0.2 * h, limbal = 0.235 * h;
  const grd = ctx.createLinearGradient(0, 0, 0, limbal);
  grd.addColorStop(0, '#050505');
  grd.addColorStop(pupil / limbal, '#050505');
  grd.addColorStop(pupil / limbal + 0.04, '#' + col.clone().multiplyScalar(0.45).getHexString());
  grd.addColorStop(0.55, '#' + col.getHexString());
  grd.addColorStop(0.86, '#' + col.clone().lerp(new THREE.Color('#ffffff'), 0.25).getHexString());
  grd.addColorStop(0.93, '#1b1612');
  grd.addColorStop(1, '#3a332c');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, w, limbal);
  // aperture blades: angled strokes across the iris band
  ctx.globalAlpha = 0.35; ctx.strokeStyle = '#000';
  for (let i = 0; i < 12; i++) {
    const x = (i / 12) * w;
    ctx.beginPath(); ctx.moveTo(x, pupil); ctx.lineTo(x + w / 12 * 1.6, iris); ctx.stroke();
  }
  ctx.globalAlpha = 0.5; ctx.strokeStyle = '#fff';
  for (let i = 0; i < 24; i++) { const x = (i / 24) * w + 2; ctx.beginPath(); ctx.moveTo(x, pupil + 3); ctx.lineTo(x + 1, iris - 2); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  irisCache.set(hex, t);
  return t;
}

export function eyeMaterial(hex, energy = 1) {
  const hi = quality.level === 'high';
  const Phys = hi ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const col = new THREE.Color(hex);
  return new Phys({
    map: irisTexture(hex), roughness: 0.15, metalness: 0,
    emissive: col, emissiveMap: irisTexture(hex), emissiveIntensity: 0.18 * energy,
    ...(hi ? { clearcoat: 1, clearcoatRoughness: 0.05 } : {}),
  });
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
