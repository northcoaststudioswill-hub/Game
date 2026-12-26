// One shader for the whole shop. The kind is a number, patterns are drawn, not photographed: flat inks with crisp edges at any distance.
import * as THREE from 'three';
import { U } from './ink.js';
// ink = main colour, ink2 = pattern colour, scale, gloss, metal
export const INKS = {
  flat: { k: 0, a: '#ffffff', b: '#ffffff' }, cloth: { k: 0, a: '#ffffff', b: '#ffffff' },
  wood: { k: 1, a: '#6a3422', b: '#4a2119', s: 1.0 }, wood_light: { k: 2, a: '#c98348', b: '#a9622f', s: 1.0 },
  marble: { k: 3, a: '#b9d0a0', b: '#97b485', s: 1.0 }, marble_white: { k: 0, a: '#ece2cc', b: '#cdbf9f' }, carpet: { k: 4, a: '#c9281f', b: '#8e1420', s: 1.0 }, brass: { k: 0, a: '#d9a02f', b: '#d9a02f', m: 1 },
  plaster: { k: 5, a: '#faeccb', b: '#f0d9a2', s: 1.0 }, china: { k: 6, a: '#f3eee0', b: '#1f3fae', s: 1.0, g: 1 }, china_plain: { k: 0, a: '#ffffff', b: '#ffffff', g: 1 }, cobalt: { k: 0, a: '#1f3fae', b: '#1f3fae', g: 1 },
  shard: { k: 0, n: 1, a: '#ffffff', b: '#ffffff', g: .6 }, litter: { k: 0, n: 1, a: '#ffffff', b: '#ffffff', g: .0 }, glow: { k: 13, a: '#ffffff', b: '#ffffff', n: 1 }, panel: { k: 10, a: '#6a3422', b: '#47201a' }, cobble: { k: 11, a: '#b7a488', b: '#94806a' }, facade: { k: 12, a: '#ffffff', b: '#5b2f2c' }, parquet: { k: 2, a: '#c98348', b: '#a9622f', s: 1.0 }, tile: { k: 9, a: '#f0ead9', b: '#1f3fae', s: 1, g: .6 }, figure: { k: 0, a: '#ffffff', b: '#ffffff', g: .0 }, stock: { k: 0, a: '#ffffff', b: '#ffffff', g: 1 },
  glass: { k: 7, a: '#fff0b8', b: '#fffdf2', g: 0, t: .68 }, grass: { k: 8, a: '#5c9a3a', b: '#3f7a30', s: 1 }, terracotta: { k: 0, a: '#cf6a3c', b: '#a84b28' }, iron: { k: 0, a: '#35555a', b: '#24393f' },
};
const VP = `varying vec3 vCsL, vCsN;
#ifdef USE_BATCHING
attribute vec3 inn; varying vec3 vInn;
#endif
`, VB = `#include <begin_vertex>
{ mat4 m = modelMatrix;
#ifdef USE_INSTANCING
 m = modelMatrix * instanceMatrix;
#endif
#ifdef USE_BATCHING
 m = modelMatrix * batchingMatrix; vInn = inn;
#endif
 vec3 s = vec3(length(m[0].xyz), length(m[1].xyz), length(m[2].xyz)); vCsL = position * s; vCsN = normalize(normal / s); }
#ifdef USE_COLOR
 if (dot(color.rgb, color.rgb) == 0.) vColor.rgb = vec3(1.);
 #ifdef USE_INSTANCING_COLOR
  if (dot(color.rgb, color.rgb) == 0.) vColor.rgb = instanceColor.rgb;
 #endif
#endif`;
const FP = `varying vec3 vCsL, vCsN;
#ifdef USE_BATCHING
varying vec3 vInn;
#endif
 uniform int csKind; uniform float csNoLine, csNear; uniform vec3 csA, csB; uniform vec4 csP;
vec2 csFace(vec3 p, vec3 n) { vec3 a = abs(n); return a.y > .6 ? p.xz : a.x > a.z ? p.zy : p.xy; }
`;
const FC = `#include <color_fragment>
float goldK = 0., thinK = 0.;
{ if (csNear > 0.) { float nd = distance(vCsW, cameraPosition); float k = smoothstep(csNear * .55, csNear * 1.1, nd); if (k < .999) thinK = 1.; if (k < .3 || k < .999 && length(fract(gl_FragCoord.xy / 9.) - .5) > k * .72) discard; }   // too close to the lens: thins out into halftone dots
 vec3 ink = csA;
#ifdef USE_BATCHING
 if (!gl_FrontFacing) diffuseColor.rgb = vInn;
#endif
 vec3 an = abs(vCsN); vec2 q = csFace(vCsL, vCsN) * csP.x, wq = csFace(vCsW, vCsN) * csP.x; float near = 1. - smoothstep(24., 60., distance(vCsW, cameraPosition)), up = step(.7, vCsN.y);
 csGloss = csP.y; csMetal = csP.z; csKey = fract(float(csKind) * .37); int fl = int(clamp(floor(vCsW.y / 11. + .02), 0., 4.)); vec3 inkB = csB;
 if (csSale > .5) { }
 else if (csKind == 5) { if (fl == 1) { ink = vec3(.86, .46, .33); inkB = vec3(.78, .34, .24); } else if (fl == 2) { ink = vec3(.60, .72, .44); inkB = vec3(.42, .57, .28); } else if (fl == 3) { ink = vec3(.040, .150, .200); inkB = vec3(.026, .105, .150); } else if (fl == 4) { ink = vec3(.87, .81, .69); inkB = vec3(.80, .73, .59); } if (vCsN.y < -.5 && fl == 3) { ink = vec3(.10, .27, .32); inkB = vec3(.05, .17, .22); } }   // every storey has its own paper
 else if (csKind == 2 && up > .5) { if (fl == 1) { ink = vec3(.60, .29, .10); inkB = vec3(.44, .18, .06); } else if (fl == 2) { ink = vec3(.62, .40, .22); inkB = vec3(.47, .27, .13); } else if (fl == 3) { ink = vec3(.24, .085, .034); inkB = vec3(.15, .050, .024); } else if (fl == 4) { ink = vec3(.74, .55, .30); inkB = vec3(.62, .43, .21); } }
 if (csKind == 1) { // dark panelling: long boards, a few grain strokes
   vec2 b = vec2(wq.x, wq.y / .32); if (up > .5) b = vec2(wq.y, wq.x / .32); float r = floor(b.y), h = csHash(vec2(r, 3.)); float g = abs(fract(b.y * 2. + sin(b.x * .9 + h * 40.) * .22 + h) - .5); ink = mix(ink, csB, csLine(abs(fract(b.y) - .5) * -1. + .5, .045) * .8 * near); ink = mix(ink, csB, csLine(g, .045) * step(.45, h) * .55 * near); ink *= .94 + .12 * step(.5, h);
 } else if (csKind == 2) { // herringbone parquet on floors, plain boards elsewhere
   if (up > .5 && fl == 2 && csSale < .5) { vec2 p = mat2(.7071, .7071, -.7071, .7071) * wq / 1.05, c = floor(p), f = abs(fract(p) - .5); float h = csHash(c); ink = mix(vec3(.72, .30, .15), vec3(.80, .40, .21), floor(h * 3.) / 2.); ink = mix(ink, vec3(.86, .72, .50), csLine(.5 - max(f.x, f.y), .035) * (.4 + .6 * near)); }
   else if (up > .5) { vec2 p = mat2(.7071, .7071, -.7071, .7071) * wq / .42; vec2 c = floor(p); float m = mod(c.x - c.y, 4.); vec2 f = fract(p); vec2 o; float id; if (m < 2.) { o = vec2(f.x + m, f.y); id = csHash(vec2(c.x - m, c.y)); } else { o = vec2(f.y + (3. - m), f.x); id = csHash(vec2(c.x, c.y - (3. - m)) + 7.); }
     vec2 e = min(o, vec2(2., 1.) - o); float d = min(e.x, e.y); ink = mix(mix(inkB, ink, .30), mix(ink, vec3(1., .82, .5), .12), floor(id * 4.) / 3.); ink = mix(ink, inkB * .72, csLine(d, .028) * near); }
   else { float b = wq.y / .3; ink = mix(ink, inkB, csLine(.5 - abs(fract(b) - .5), .04) * near); }
 } else if (csKind == 3) { // checkered marble, veins as single strokes
   vec2 p = wq / 1.8, c = floor(p); float ch = mod(c.x + c.y, 2.); float onF = step(abs(vCsW.y - 11. * floor(vCsW.y / 11. + .5)), .35); if (up > .5 && onF < .5) { up = 0.; ink = vec3(.80, .70, .52); }   // counter tops are pale, so they never look like floor
   else if (up > .5) { ink = csSale > .5 ? mix(csA, csB, ch) : fl == 4 ? mix(vec3(.82, .73, .57), vec3(.66, .55, .40), ch) : mix(csA, vec3(.262, .440, .262), ch); vec2 f = min(fract(p), 1. - fract(p)); ink = mix(ink, csB * .8, csLine(min(f.x, f.y), .012) * near); }
   else if (csSale < .5) ink = vec3(.90, .77, .56);
   float vn = abs(sin(p.x * 2.1 + sin(p.y * 3.3 + c.x) * 1.3 + csHash(c) * 6.) + .55 * sin(p.y * 5.1 + p.x)); ink = mix(ink, up < .5 ? vec3(.58, .43, .25) : fl == 4 ? vec3(.55, .43, .28) : mix(csB, vec3(.33, .52, .32), ch), csLine(vn, .03) * .45 * near);
 } else if (csKind == 4) { // carpet: woven diamonds, darker border by vertex colour
   vec2 p = wq * 1.6; vec2 f = abs(fract(p) - .5); float d = f.x + f.y; ink = mix(ink, csB, csLine(abs(d - .36), .045) * .75 * near); ink = mix(ink, vec3(.93, .68, .26), csLine(d, .07) * near);
 } else if (csKind == 5) { // wallpaper: broad stripes and a small sprig
   if (vCsN.y < -.5) { vec2 p = wq / 3., f = abs(fract(p) - .5); float d = max(f.x, f.y); ink = mix(ink, inkB, step(d, .38) * .55); ink = mix(ink, inkB * .62, (csLine(abs(d - .38), .010) + csLine(abs(d - .34), .005)) * (.4 + .6 * near)); vec2 g = fract(p) - .5; float rr = length(g), a = atan(g.y, g.x); ink = mix(ink, vec3(.68, .36, .05), csLine(rr - (.07 + .02 * cos(a * 8.)), .0) * .9); }
   if (an.y < .5) { float s = fract(q.x / 1.2); s = fract(wq.x / 1.2); ink = mix(ink, inkB, csStep(.5, s) * (1. - csStep(.995, s))); vec2 p = vec2(wq.x / 1.2, wq.y / 1.2); p.y += .5 * step(.5, fract(p.x)); vec2 f = fract(p * vec2(2., 1.)) - .5; float a = atan(f.y, f.x), rr = length(f * vec2(1., 1.) ); ink = mix(ink, inkB * .82, csLine(rr - (.07 + .035 * cos(a * 5.)), .0) * near); }
 } else if (csKind == 6) { // painted cobalt: rings, a lattice band and blossoms, wrapped round the piece
   float a = atan(vCsL.x, vCsL.z), R = max(length(vCsL.xz), .05), y = vCsL.y * csP.x; float n = max(4., floor(R * 14. * csP.x)); float ring = fract(y / .62); float ln = csLine(abs(ring - .06), .022) + csLine(abs(ring - .13), .010) + csLine(abs(ring - .92), .016);
   vec2 p = vec2(a / 6.2832 * n, (ring - .5) * 3.2); vec2 c = floor(p); vec2 f = p - c - .5; f.y = p.y; f.x += 0.; float t = atan(f.y, f.x + (mod(c.x, 2.) - .5) * .1), rr = length(vec2(f.x, f.y * .9)); float petal = rr - (.27 + .11 * cos(t * 5.)); float bl = csLine(petal, .0) * (1. - csLine(rr - .075, .0)); float stem = csLine(abs(f.y - .34 * sin(p.x * 3.1416)), .035) * step(.30, rr);
   if (an.y > .85) { float k = fract(R * 7. * csP.x); ln = csLine(abs(k - .5), .10); bl = csLine(R * csP.x - .10 - .035 * cos(a * 6.), .0); stem = 0.; }
   ink = mix(ink, csB, clamp(ln + bl + stem, 0., 1.) * (.35 + .65 * near));
 } else if (csKind == 7) { vec2 p = q; csUnlit = 1.; ink = mix(ink, vec3(1., .56, .16), csDown * .72); ink = mix(ink, csB, (1. - .5 * csDown) * csLine(abs(fract((p.x + p.y) * .35) - .5), .06) * .8);
 } else if (csKind == 8) { vec2 p = wq * 2.2, c = floor(p); vec2 f = fract(p) - .5; float h = csHash(c); ink = mix(ink, csB, csLine(abs(f.x + (h - .5) * .5 + f.y * (h - .5)), .05) * step(abs(f.y), .32) * near); }
 else if (csKind == 9) { vec2 p = wq / 1.3, f = fract(p) - .5; vec2 e = abs(f); float ln = csLine(.5 - max(e.x, e.y), .02), a = atan(f.y, f.x), rr = length(f); ln += csLine(rr - (.24 + .07 * cos(a * 4.)), .0) * (1. - csLine(rr - .13, .0)) + csLine(abs(rr - .40), .014); ink = mix(ink, csB, clamp(ln, 0., 1.) * mix(.16, 1., 1. - smoothstep(10., 34., distance(vCsW, cameraPosition)))); }
 else if (csKind == 10) { vec2 p = wq / vec2(1.7, 2.1); vec2 f = abs(fract(p) - .5) * vec2(1.7, 2.1); vec2 e = vec2(.85, 1.05) - f; float d = min(e.x, e.y); ink = mix(ink, ink * 1.22, step(.24, d)); ink = mix(ink, csB, max(csLine(abs(d - .24), .035), csLine(d, .02)) * (.35 + .65 * near)); }
 else if (csKind == 11) { vec2 p = wq / vec2(.9, .55); p.x += .5 * mod(floor(p.y), 2.); vec2 c = floor(p), f = abs(fract(p) - .5); float h = csHash(c); ink *= .90 + .14 * floor(h * 3.) / 2.; ink = mix(ink, csB, csLine(.5 - max(f.x, f.y), .05) * near); }
 else if (csKind == 13) csUnlit = 1.;
 else if (csKind == 12) { csUnlit = .5; if (an.y < .5) { vec2 p = wq / vec2(2.6, 3.4), c = floor(p), f = fract(p) - .5; float r = csHash(c + 3.); vec2 e = abs(f) - vec2(.26, .30); float w = 1. - csStep(0., max(e.x, e.y)); vec2 g = abs(e + vec2(.0)); ink = mix(ink, r > .7 ? vec3(.98, .72, .30) : csB, w); ink = mix(ink, diffuseColor.rgb * .0 + csB * .6, csLine(min(abs(f.x), abs(f.y + .06)), .015) * w); ink = mix(ink, vec3(.93, .83, .62), csLine(abs(max(e.x, e.y) - .03), .02) + csLine(abs(fract(p.y) - .02), .02)); } }
 if (csP.w > .01) { // mended with gold
   vec3 p = vCsL / csP.w; float a = abs(fract(dot(p, vec3(.92, .55, .31)) + .16 * sin(p.y * 5.1 + p.x * 3.)) - .5), b = abs(fract(dot(p, vec3(-.47, .73, .62)) * .9 + .14 * sin(p.x * 6. + p.z * 4.)) - .5), c2 = abs(fract(dot(p, vec3(.33, -.41, .95)) * .8 + .13 * sin(p.y * 4.4)) - .5); float sm = max(csLine(a, .030), max(csLine(b, .026) * step(.12, a), csLine(c2, .022) * step(.15, b))); goldK = sm; }
 if (fl == 3 && csSale < .5 && vCsN.y > .6) { vec2 p = mod(vCsW.xz + 3., 6.) - 3.; ink *= mix(1., 1.9, 1. - csStep(1.7, length(p))); ink *= mix(1., 1.25, 1. - csStep(1.05, length(p))); }   // pools under the pendant lamps
 // the riot: paint that burst out of broken things, kept per storey
 if (csPaintOn > .5 && vCsN.y > .6) { float st = floor(vCsW.y / 11. + .5); if (st >= 0. && st < 5. && abs(vCsW.y - st * 11.) < .14) { vec2 uv = (vCsW.xz - csAtlas.xy) / csAtlas.zw; float inside = step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.); uv = (uv + vec2(mod(st, 2.), floor(st * .5))) / vec2(2., 3.); vec4 pt = texture2D(csPaint, uv); float k = csStep(.42, pt.a) * inside; ink = mix(ink, pt.rgb / max(pt.a, .02), k); csUnlit = max(csUnlit, k * .62 * csDown); csKey += k * .35; } }
 if (csNoLine + thinK > .5) csKey = -9.; diffuseColor.rgb = mix(ink * diffuseColor.rgb, vec3(.82, .47, .045), goldK); csMetal = max(csMetal, goldK); csGloss *= 1. - goldK; }
`;
const cache = new Map();
export function material(name, opts) {
  let I = INKS[name]; if (!I) { console.warn('art.material: unknown', name); I = INKS.flat; }
  const o = opts || {}, key = name + JSON.stringify(o); let m = cache.get(key); if (m) return m;
  m = new THREE.MeshLambertMaterial({ vertexColors: true, color: o.color ?? '#ffffff', side: o.side ?? THREE.FrontSide, transparent: o.transparent ?? !!I.t, opacity: o.opacity ?? I.t ?? 1 });
  if (o.emissive) m.emissive.set(o.emissive); m.name = name;
  const u = { csKind: { value: I.k }, csA: { value: new THREE.Color(o.ink ?? I.a) }, csB: { value: new THREE.Color(o.ink2 ?? I.b) }, csNear: { value: o.near ?? 0 }, csNoLine: { value: I.n || o.noLine ? 1 : 0 }, csP: { value: new THREE.Vector4(o.scale ?? I.s ?? 1, o.gloss ?? I.g ?? 0, I.m ?? 0, o.mended ?? 0) } };
  m.onBeforeCompile = s => { const { own, ...uu } = u; void own; Object.assign(s.uniforms, uu); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP).replace('#include <begin_vertex>', VB); s.fragmentShader = s.fragmentShader.replace('void main() {', FP + 'void main() {').replace('#include <color_fragment>', FC); };
  m.customProgramCacheKey = () => 'shop'; u.own = !!(o.ink || o.ink2); m.userData.ink = u; m.userData.surface = { wood: 'wood', wood_light: 'wood', marble: 'marble', carpet: 'carpet', glass: 'glass', grass: 'grass', brass: 'metal', iron: 'metal' }[name] || 'marble';
  if (m.transparent) m.depthWrite = false; cache.set(key, m); return m;
}

// The Closing Down Sale is another print altogether: pink wood, yellow floors, white paper. Only the china stays what it was.
const SALE = { wood: ['#e0127a', '#9c0a58'], wood_light: ['#ffd21a', '#f29a00'], parquet: ['#ffd21a', '#f5a900'], marble: ['#ffe14a', '#ffc400'], plaster: ['#fff4e2', '#ffc2dc'], panel: ['#e0127a', '#9c0a58'], carpet: ['#10a9cf', '#0a6fa0'], brass: ['#ff7a1a', '#ff7a1a'], glass: ['#fffdf2', '#ffffff'], tile: ['#f0ead9', '#1f3fae'], grass: ['#19c06a', '#0c8f4c'], iron: ['#5a1fb0', '#3a1280'], cobble: ['#d9c8ff', '#a98be0'], terracotta: ['#ff7a1a', '#d95a00'] };
export function salePrint(on) { U.csSale.value = on ? 1 : 0; for (const m of cache.values()) { const u = m.userData.ink, i = SALE[m.name]; if (!i || u.own) continue; const I = INKS[m.name]; u.csA.value.set(on ? i[0] : I.a); u.csB.value.set(on ? i[1] : I.b); } }
