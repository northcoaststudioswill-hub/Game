// Shared stylised materials: a toon ramp with a soft rim light (the
// "lost GameCube game" look), plus an inverted-hull outline material.
import THREE from './three.js';
import { gradientMap } from './textures.js';
import { attachLook } from './look.js';

export const rimUniform = { value: new THREE.Color(0xffd6a8) };
export const rimPower = { value: 0.45 };

function addRim(mat) {
  mat.onBeforeCompile = (sh) => {
    attachLook(sh);
    sh.uniforms.rimColor = rimUniform;
    sh.uniforms.rimStrength = rimPower;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rimColor; uniform float rimStrength;')
      .replace('#include <opaque_fragment>', `
        {
          vec3 vdir = normalize(vViewPosition);
          float e = 1.0 - clamp(dot(normal, vdir), 0.0, 1.0);
          #ifdef USE_FOG
            // the sun catches the edge that faces it: a crisp lit rim there, a faint cool one on the far side
            float s = dot(inverseTransformDirection(normal, viewMatrix), lkSunD);
            float w = fwidth(e) + 0.02, lit = smoothstep(0.60 - w, 0.60 + w, e) * smoothstep(0.05, 0.45, s);
            outgoingLight += rimColor * lit * rimStrength * 1.25 * (0.30 + 0.70 * diffuseColor.rgb) + mix(lkShadow, lkHor, 0.4) * pow(e, 3.0) * 0.30 * (0.35 + 0.65 * diffuseColor.rgb);
          #else
            outgoingLight += rimColor * pow(e, 3.0) * rimStrength * (0.4 + 0.6 * diffuseColor.rgb);
          #endif
        }
        #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'rim';
  return mat;
}

const toonCache = new Map();
export function toon(color, opts = {}) {
  const key = opts.cache !== false && !opts.map && !opts.emissiveMap ? `${color}|${opts.vc ? 1 : 0}|${opts.emissive || 0}` : null;
  if (key && toonCache.has(key)) return toonCache.get(key);
  const m = new THREE.MeshToonMaterial({
    color, gradientMap: gradientMap(), vertexColors: !!opts.vc,
    map: opts.map || null, emissive: opts.emissive || 0, emissiveMap: opts.emissiveMap || null,
    emissiveIntensity: opts.ei ?? 1, transparent: !!opts.transparent, opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide,
  });
  addRim(m);
  if (key) toonCache.set(key, m);
  return m;
}

// Lambert-ish world material with texture; cheaper and softer than toon on big surfaces.
export function world(map, color = 0xffffff, opts = {}) {
  const m = new THREE.MeshLambertMaterial({ map, color, vertexColors: !!opts.vc, emissive: opts.emissive || 0, emissiveMap: opts.emissiveMap || null, transparent: !!opts.transparent, side: opts.side ?? THREE.FrontSide, alphaTest: opts.alphaTest || 0 });
  if (opts.wet) m.defines = { LK_WET: '' }; // puddles that mirror the sky (js/look.js)
  return m;
}

const outlineCache = new Map();
// Inverted-hull outline material. Shared per (width, colour) so baked models merge their outlines.
export function outline(width = 0.012, color = 0x1a1220) {
  const key = width + '|' + color;
  if (outlineCache.has(key)) return outlineCache.get(key);
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  outlineCache.set(key, m);
  m.onBeforeCompile = (sh) => {
    attachLook(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${width.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => 'outline' + width;
  return m;
}
