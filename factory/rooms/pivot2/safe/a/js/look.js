// look.js (tull): the whole art direction in one call. setLook({...}) takes any subset and may be called again for one field.
// sky.js, post.js and pbr.js read LOOK every frame; nobody else needs to know how a look is drawn.
import * as THREE from 'three';
import { SUN } from './world-ground.js';

export const LOOK = {
  name: 'today', sun: { color: null, power: null, height: 32, azimuth: -68 }, sky: { zenith: null, horizon: null, cloud: 1 }, ambient: { sky: null, ground: null, power: null },
  fog: { color: null, distance: null, height: 46, glow: null }, dusk: {}, night: {},
  grade: { exposure: 1.04, contrast: 1.05, saturation: 1.1, temperature: 0, tint: "#ffffff", lift: "#000000", gain: "#ffffff", vignette: .12, grain: .03 },
  bloom: { strength: .35, threshold: 1, radius: .7 }, shafts: .35, ao: 1, wetness: 0, puddles: .5, wind: { x: 1, z: .3, gust: .5 }, dof: null,
};
export const stamp = { n: 0 };        // goes up with every change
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
