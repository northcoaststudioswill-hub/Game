// ENAMEL FRONTIER – centralized material library.
// Every surface in the game comes from M(kind, color). Materials are cached and shared.
import * as THREE from 'three';

export const PALETTE = {
  // Core palette
  ivory: '#E9DFC8', terracotta: '#D46A4C', mustard: '#E8B84B', teal: '#387D78', moss: '#789C65', midnight: '#344B68',
  // Extended glazes
  cream: '#F4EBD6', bone: '#D8CBB0', blush: '#E6A592', coral: '#E07F5F', rust: '#A9503A', clay: '#B9785A',
  honey: '#D99A3B', butter: '#F1D486', sage: '#A8BC93', fern: '#5E8450', pine: '#3F6447', mint: '#9CCDB8',
  sky: '#8FB8C9', lagoon: '#4E9AA0', ink: '#22313F', slate: '#5B6878', lilac: '#A592B5', plum: '#6E4A63',
  rose: '#C8707A', sand: '#E3CFA3', stone: '#B4ADA0', charcoal: '#3A3A40', white: '#FAF6EE', brass: '#C9A45A',
  copper: '#B8754A', ember: '#F2A65A', glow: '#9FF3E4', violetGlow: '#C9A7FF',
  // Porcelain skin glazes (diverse figurine tones)
  porcelain: '#F2E6D8', bisque: '#E9CDB4', almond: '#D8AE8C', honeySkin: '#C08B63', cocoa: '#8E5F45', umber: '#6A4434',
};
// Regional palettes keep the language consistent while letting places feel distinct.
export const REGIONS = {
  town: ['terracotta', 'mustard', 'teal', 'ivory', 'midnight', 'coral', 'sage'],
  coast: ['sky', 'ivory', 'lagoon', 'sand', 'coral', 'white'],
  forest: ['moss', 'fern', 'pine', 'clay', 'butter'],
  ruins: ['stone', 'midnight', 'lilac', 'glow', 'slate'],
  home: ['teal', 'cream', 'mustard', 'terracotta', 'rust'],
};

export const col = (c) => new THREE.Color(PALETTE[c] || c);

// --- Shared rim / glaze shading injected into standard materials --------------------------
// A soft fresnel rim makes forms read as glazed sculpture. Strength varies by material kind.
function addRim(mat, strength, tint = '#FFF4E0') {
  mat.userData.rim = { value: strength };
  mat.userData.rimColor = { value: new THREE.Color(tint) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.rimStrength = mat.userData.rim;
    sh.uniforms.rimColor = mat.userData.rimColor;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float rimStrength; uniform vec3 rimColor;')
      .replace('#include <opaque_fragment>',
        `float wbFr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
         outgoingLight += rimColor * wbFr * rimStrength * (0.35 + 0.65 * diffuseColor.rgb);
         #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'rim';
  return mat;
}

const KINDS = {
  porcelain: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0 }), 0.32),
  ceramic: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0, envMapIntensity: 0.8 }), 0.28),
  enamel: (c) => addRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.9 }), 0.22),
  brass: (c) => new THREE.MeshStandardMaterial({ color: c || PALETTE.brass, roughness: 0.38, metalness: 0.85, envMapIntensity: 1.0 }),
  darkMetal: (c) => new THREE.MeshStandardMaterial({ color: c || '#2E3138', roughness: 0.48, metalness: 0.7, envMapIntensity: 0.7 }),
  frosted: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0, transparent: true, opacity: 0.78, envMapIntensity: 1.1 }),
  glass: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.45, envMapIntensity: 1.4, clearcoat: 1 }),
  vegetation: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0 }), 0.42, '#FFF0C8'),
  stone: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.86, metalness: 0 }), 0.18),
  wood: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0 }), 0.2),
  emissive: (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.4 }),
  glowGlass: (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.85 }),
  unlit: (c) => new THREE.MeshBasicMaterial({ color: c }),
  ink: (c) => new THREE.MeshStandardMaterial({ color: c || '#1C2230', roughness: 0.15, metalness: 0, envMapIntensity: 1.5 }),
};

const cache = new Map();
/** M('enamel','terracotta') → shared material. Unknown colour names are treated as CSS colours. */
export function M(kind, color = 'ivory', key = '') {
  const k = kind + '|' + color + '|' + key;
  let m = cache.get(k);
  if (!m) {
    const make = KINDS[kind] || KINDS.porcelain;
    m = make(color ? col(color) : undefined);
    m.name = k;
    cache.set(k, m);
  }
  return m;
}
/** Emissive materials that the day cycle brightens at night (windows, lamps, ancient tech). */
export const nightGlow = new Set();
export function glowM(color, key = 'night') {
  const m = M('emissive', color, key);
  nightGlow.add(m);
  return m;
}
export function allMaterials() { return [...cache.values()]; }
export const MATERIAL_KINDS = Object.keys(KINDS);
