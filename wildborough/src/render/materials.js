// ENAMEL FRONTIER – centralized material library.
// Every surface in the game comes from M(kind, color). Materials are cached and shared.
import * as THREE from 'three';
import { surfaceShader } from './surfaces.js';
import { LAMP, LAMP_GLSL, SEE, SEE_GLSL } from './groundmaps.js';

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
// --- Seasons: one set of uniforms shared by foliage, stone, terrain and grass (driven by sim/seasons.js) -------
export const SEASON = { autumn: { value: 0 }, snow: { value: 0 }, bloom: { value: 0 }, dry: { value: 0 } };
export const SEASON_GLSL = 'uniform float seasonAutumn, seasonSnow, seasonBloom, seasonDry;';
export function seasonUniforms(u) { u.seasonAutumn = SEASON.autumn; u.seasonSnow = SEASON.snow; u.seasonBloom = SEASON.bloom; u.seasonDry = SEASON.dry; }
// leaves turn amber and rust, greens freshen in spring and bleach in high summer; snow settles on upward faces
const SEASON_VEG = `{
  vec3 c = diffuseColor.rgb; float L = dot(c, vec3(0.3, 0.59, 0.11));
  float green = clamp((c.g - max(c.r, c.b)) * 5.0, 0.0, 1.0);
  float hv = fract(c.r * 13.7 + c.b * 7.3 + c.g * 3.1);
  vec3 au = mix(vec3(0.95, 0.42, 0.16), vec3(0.98, 0.70, 0.22), hv); au = mix(au, vec3(0.78, 0.22, 0.16), step(0.72, hv) * 0.8);
  c = mix(c, au * L * 2.4, green * seasonAutumn);
  c = mix(c, c * vec3(0.92, 1.12, 0.88), green * seasonBloom * 0.6);
  c = mix(c, c * vec3(1.18, 1.06, 0.72), green * seasonDry * 0.45);
  diffuseColor.rgb = c;
}`;
const SEASON_SNOW = `{
  vec3 wbUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  float s = smoothstep(0.25, 0.75, dot(normal, wbUp)) * seasonSnow;
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.91, 0.96), s * 0.88);
}`;
function addRim(mat, strength, tint = '#FFF4E0', season = '', surf = '') {
  if (surf) mat.userData.surf = surf;
  mat.userData.rim = { value: strength };
  mat.userData.rimColor = { value: new THREE.Color(tint) };
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.rimStrength = mat.userData.rim;
    sh.uniforms.rimColor = mat.userData.rimColor;
    Object.assign(sh.uniforms, LAMP); const see = season === 'veg' || mat.userData.see; if (see) Object.assign(sh.uniforms, SEE);
    if (season) seasonUniforms(sh.uniforms);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float rimStrength; uniform vec3 rimColor;' + LAMP_GLSL + (see ? SEE_GLSL : '') + (season ? SEASON_GLSL : ''))
      .replace('#include <opaque_fragment>',
        `float wbFr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0);
         outgoingLight += rimColor * wbFr * rimStrength * (0.35 + 0.65 * diffuseColor.rgb) * (1.0 - lampK * 0.45);
         { vec3 wbW = cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz; ${see ? 'wbSee(wbW);' : ''} { vec3 wbU = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz); float wbD = dot(normal, wbU); outgoingLight *= mix(0.80, 1.03, smoothstep(-0.95, 0.35, wbD)); } outgoingLight += wbLit(diffuseColor.rgb, wbW) * 1.35; }
         #include <opaque_fragment>`);
    if (season) sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (season === 'veg' ? SEASON_VEG + 'diffuseColor.rgb = wbMoon(diffuseColor.rgb);' : '') + SEASON_SNOW);
    if (surf) surfaceShader(sh, surf); // after the season text is in place, so the pattern is painted first and snow lies on top
  };
  mat.customProgramCacheKey = () => 'rim' + season + '/' + surf + (mat.userData.see ? 'see' : '');
  return mat;
}

const KINDS = {
  porcelain: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0 }), 0.32),
  ceramic: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.32, metalness: 0, envMapIntensity: 0.8 }), 0.28),
  enamel: (c) => addRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.9 }), 0.22),
  roof: (c) => addRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.28, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.9 }), 0.22, '#FFF4E0', 'snow', 'roof'),
  brass: (c) => new THREE.MeshStandardMaterial({ color: c || PALETTE.brass, roughness: 0.38, metalness: 0.85, envMapIntensity: 1.0 }),
  darkMetal: (c) => new THREE.MeshStandardMaterial({ color: c || '#2E3138', roughness: 0.48, metalness: 0.7, envMapIntensity: 0.7 }),
  frosted: (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0, transparent: true, opacity: 0.78, envMapIntensity: 1.1 }),
  glass: (c) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, metalness: 0, transparent: true, opacity: 0.45, envMapIntensity: 1.4, clearcoat: 1 }),
  vegetation: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0 }), 0.42, '#FFF0C8', 'veg', 'veg'),
  stone: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.86, metalness: 0 }), 0.18, '#FFF4E0', 'snow', 'stone'),
  wood: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0 }), 0.2, '#FFF4E0', '', 'wood'),
  // coats, clothes and coachwork: the same glazes with something painted under them (surfaces.js)
  coat: (c) => addRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.34, envMapIntensity: 0.85 }), 0.3, '#FFF4E0', '', 'coat'),
  weave: (c) => addRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.36, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.26, envMapIntensity: 0.88 }), 0.24, '#FFF4E0', '', 'weave'),
  lacquer: (c) => addRim(new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.24, metalness: 0, clearcoat: 0.9, clearcoatRoughness: 0.12, envMapIntensity: 1.0 }), 0.22, '#FFF4E0', '', 'lacquer'),
  boards: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.42, metalness: 0, envMapIntensity: 0.8 }), 0.12, '#FFF4E0', '', 'boards'),
  room: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0 }), 0.3, '#FFF4E0', '', 'room'),
  // outside walls, plaza paving, mini-golf felt, painted courts and basketwork (patterns in surfaces.js)
  plaster: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0 }), 0.3, '#FFF4E0', '', 'plaster'),
  paving: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, metalness: 0, envMapIntensity: 0.7 }), 0.14, '#FFF4E0', '', 'paving'),
  felt: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, metalness: 0, envMapIntensity: 0.4 }), 0.1, '#FFF4E0', '', 'felt'),
  court: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, envMapIntensity: 0.5 }), 0.08, '#FFF4E0', '', 'court'),
  wicker: (c) => addRim(new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, metalness: 0 }), 0.2, '#FFF4E0', '', 'wicker'),
  emissive: (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.2, roughness: 0.4 }),
  glowGlass: (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.2, transparent: true, opacity: 0.85 }),
  unlit: (c) => new THREE.MeshBasicMaterial({ color: c }),
  ink: (c) => new THREE.MeshStandardMaterial({ color: c || '#1C2230', roughness: 0.15, metalness: 0, envMapIntensity: 1.5 }),
};

const cache = new Map();
/** M('enamel','terracotta') → shared material. Unknown colour names are treated as CSS colours. */
// metals and ink carry their own colour: without this they fell back to ivory, so every brass rail and rim came out cream
const OWN = new Set(['brass', 'darkMetal', 'ink']);
export function M(kind, color, key = '') {
  if (color === undefined && !OWN.has(kind)) color = 'ivory';
  const k = kind + '|' + color + '|' + key;
  let m = cache.get(k);
  if (!m) {
    const make = KINDS[kind] || KINDS.porcelain;
    m = make(color ? col(color) : undefined);
    m.name = k; if (key === 'see') m.userData.see = true; // (thin things that get in the way of the camera)
    cache.set(k, m);
  }
  return m;
}
/** Emissive materials that the day cycle brightens at night (windows, lamps, ancient tech). */
export const nightGlow = new Set();
/** Window glass seen from inside a room: pale sky by day, dusk, then night (render/lighting.js sets it with the hour). */
export const roomGlass = new THREE.MeshStandardMaterial({ color: '#CFE6EC', emissive: '#CFE6EC', emissiveIntensity: 0.9, roughness: 0.4 });
export function glowM(color, key = 'night') {
  const m = M('emissive', color, key);
  nightGlow.add(m);
  return m;
}
/** Let the camera see past a material that isn't one of the glazed ones (a lamp's globe, a brass arm). */
function seeThrough(m) {
  if (m.userData.see2) return m; m.userData.see2 = true; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, SEE); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + SEE_GLSL).replace('#include <opaque_fragment>', 'wbSee(cameraPosition - (vec4(vViewPosition, 0.0) * viewMatrix).xyz);\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'see2'; return m;
}
export const seeM = (kind, color) => { const m = kind === 'glow' ? glowM(color, 'seen') : M(kind, color, 'see'); return kind === 'glow' || OWN.has(kind) ? seeThrough(m) : m; };
export function allMaterials() { return [...cache.values()]; }
export const MATERIAL_KINDS = Object.keys(KINDS);
