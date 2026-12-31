// look.js (tull): the whole art direction in one call. setLook({...}) takes any subset and may be called again for one field.
// sky.js, post.js and pbr.js read LOOK every frame; nobody else needs to know how a look is drawn.
import * as THREE from 'three';
import { SUN } from './world-ground.js';

export const LOOK = {
  name: 'high water', sun: { color: '#ffdfb8', power: 3.9, height: 21, azimuth: -138 }, sky: { zenith: '#4a5a64', horizon: '#5f6c72', cloud: 1 }, ambient: { sky: '#9fb2bc', ground: '#5a5c58', power: 1.15 },
  fog: { color: '#515d63', distance: 340, height: 40, glow: .2 }, dusk: { sun: { color: '#ffb884', power: 4.2 }, sky: { zenith: '#3e4a56', horizon: '#7d7a78' }, ambient: { sky: '#93a0aa', ground: '#565350', power: 1.1 }, fog: { color: '#77757a', distance: 300, glow: .9 } }, night: { sun: { color: '#a9c4e6', power: 1.7 }, sky: { zenith: '#111c28', horizon: '#26343f' }, ambient: { sky: '#6f8aa6', ground: '#3a4450', power: 1.35 }, fog: { color: '#22303b', distance: 230, glow: .1 } },
  grade: { exposure: 1.04, contrast: 1.06, saturation: 1.02, temperature: 0, tint: "#ffffff", lift: "#000000", gain: "#ffffff", vignette: .12, grain: .03 },
  bloom: { strength: .26, threshold: 1, radius: .7 }, shafts: .14, ao: 1, wetness: 1, puddles: .5, wind: { x: 1, z: .3, gust: .5 }, dof: null,
};
export const stamp = { n: 1 }; aim0();
function aim0() { const h = LOOK.sun.height * Math.PI / 180, a = LOOK.sun.azimuth * Math.PI / 180; SUN.set(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)).normalize(); }   // before sky.js bakes the sun into its shaders        // goes up with every change
const plain = v => v && typeof v === 'object' && !Array.isArray(v);
const merge = (a, b) => { for (const k in b) if (plain(b[k]) && plain(a[k])) merge(a[k], b[k]); else if (b[k] !== undefined) a[k] = plain(b[k]) ? merge({}, b[k]) : b[k]; return a; };
export function setLook(o = {}) {
  merge(LOOK, o); const h = Math.max(4, Math.min(88, +LOOK.sun.height || 32)) * Math.PI / 180, a = (+LOOK.sun.azimuth || 0) * Math.PI / 180;
  SUN.set(Math.sin(a) * Math.cos(h), Math.sin(h), Math.cos(a) * Math.cos(h)).normalize(); stamp.n++; return LOOK;
}
const c1 = new THREE.Color(), into = (col, hex, w) => { if (hex && w > 0) col.lerp(c1.set(hex), w); }, num = (v, x, w) => x === null || x === undefined ? v : v + (x - v) * w;
/** blends the look over the default hours. d = day fraction; k holds {zen, hor, sun, up, dn, power, amb, glow, dist, fog} */
export function shade(d, k) {
  const s = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, night = s(.67, .76, d) * (1 - s(.93, 1, d)), dusk = Math.max(s(.52, .61, d) * (1 - s(.67, .76, d)), 1 - s(0, .1, d), s(.95, 1, d)) * (1 - night), day = Math.max(0, 1 - night - dusk);
  for (const [L, w] of [[LOOK, day], [LOOK.dusk, dusk], [LOOK.night, night]]) { const { sun = {}, sky = {}, ambient = {}, fog = {} } = L; into(k.sun, sun.color, w); k.power = num(k.power, sun.power, w); into(k.zen, sky.zenith, w); into(k.hor, sky.horizon, w); into(k.up, ambient.sky, w); into(k.dn, ambient.ground, w); k.amb = num(k.amb, ambient.power, w); k.glow = num(k.glow, fog.glow, w); k.dist = num(k.dist, fog.distance, w); }
  k.fog.copy(k.hor); for (const [L, w] of [[LOOK, day], [LOOK.dusk, dusk], [LOOK.night, night]]) into(k.fog, L.fog?.color, w); return k;
}
globalThis.__look = setLook;
