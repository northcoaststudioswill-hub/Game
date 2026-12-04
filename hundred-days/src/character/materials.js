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
    dark: new THREE.MeshStandardMaterial({ color: '#141010', roughness: 0.9, metalness: 0 }),
    lacquer: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.05 }),
  };
  cache.set(key, m);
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
  mat.emissive.setRGB(1, 0.45 + 0.35 * e, 0.12 + 0.3 * e);
  mat.emissiveIntensity = (0.25 + 2.2 * e * e) * flicker;
}
