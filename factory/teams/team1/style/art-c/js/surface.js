// surface.js (sorensen, POSTCARD): what every painted triangle is made of. A code rides in glow.x (negative), so no new attribute.
// 1 mineral, 2 white composite, 3 chrome, 4 orange glass, 5 rubber, 6 enamel, 7 terrazzo, 8 quilted fabric
import * as THREE from 'three';
const K = new THREE.Color(), H = {}, memo = new Map(), FAB = new Set(['#1fa6a8', '#c08a26', '#7fb0cc', '#64803f', '#7a62a6', '#b23f2c', '#34414d', '#e08a72', '#4f9a72', '#4a3355', '#26393b', '#2a2d2a']);
export function recolour(hex, glow) {
  if (glow) return [hex, 0]; if (memo.has(hex)) return memo.get(hex); let r; K.set(hex); K.getHSL(H);
  if (hex === '#ff8a22') r = ['#ff6a0c', 4]; else if (FAB.has(hex)) r = [K.setHSL(H.h, Math.min(1, H.s * 1.35), H.l).getHex(), 8];
  else if (H.l > .7 && H.s < .62) r = [K.lerp(new THREE.Color('#fbf8f0'), .7).getHex(), 2]; else if (H.l < .235) r = [hex, 5];
  else if (H.s < .19) r = [K.setHSL(H.h, H.s, Math.min(.86, H.l + .22)).getHex(), 3];
  else if (H.h > .035 && H.h < .11 && H.s < .5 && H.l < .55) r = [hex, 1]; else r = [K.setHSL(H.h, Math.min(.95, H.s * 1.6), Math.min(.6, H.l)).getHex(), 6];
  memo.set(hex, r); return r;
}
/** face normals averaged across edges softer than 34 degrees: rounds go round, corners stay sharp */
export function creased(p, n) {
  const o = new Float32Array(n.length), M = new Map(), c = Math.cos(34 * Math.PI / 180), k = i => Math.round(p[i] * 500) + '_' + Math.round(p[i + 1] * 500) + '_' + Math.round(p[i + 2] * 500);
  for (let i = 0; i < p.length; i += 3) { const q = k(i), a = M.get(q); a ? a.push(i) : M.set(q, [i]); }
  for (const a of M.values()) for (const i of a) { let x = 0, y = 0, z = 0; for (const j of a) if (n[i] * n[j] + n[i + 1] * n[j + 1] + n[i + 2] * n[j + 2] > c) { x += n[j]; y += n[j + 1]; z += n[j + 2]; } const l = Math.hypot(x, y, z) || 1; o[i] = x / l; o[i + 1] = y / l; o[i + 2] = z / l; }
  return o;
}
export const SURF = `
float sRough = .5, sMetal = 0., sBump = 0.; vec3 surfGlow = vec3(0.);
float sh3(vec3 p){ p = fract(p * vec3(.1031, .11369, .13787)); p += dot(p, p.yzx + 19.19); return fract((p.x + p.y) * p.z); }
float sn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(sh3(i),sh3(i+vec3(1,0,0)),f.x),mix(sh3(i+vec3(0,1,0)),sh3(i+vec3(1,1,0)),f.x),f.y),mix(mix(sh3(i+vec3(0,0,1)),sh3(i+vec3(1,0,1)),f.x),mix(sh3(i+vec3(0,1,1)),sh3(i+vec3(1,1,1)),f.x),f.y),f.z); }
vec2 cell3(vec3 x){ vec3 i = floor(x), f = fract(x); float a = 9., b = 9., id = 0.; for (int k = -1; k < 2; k++) for (int j = -1; j < 2; j++) for (int h = -1; h < 2; h++) { vec3 g = vec3(h, j, k), o = vec3(sh3(i + g), sh3(i + g + 7.7), sh3(i + g + 3.1)); float d = length(g + o - f); if (d < a) { b = a; a = d; id = o.x; } else if (d < b) b = d; } return vec2(b - a, id); }
void surface(vec3 P, float gx, vec3 N, inout vec3 c){
  if (gx > -.5) { sRough = .4; return; } int m = int(.5 - gx); float fine = sn3(P * 60.), mid = sn3(P * 7.), big = sn3(P * .9);
  if (m == 1) { sRough = .92; c *= .62 + .5 * mid + .25 * fine; sBump = mid * .02 + fine * .004; }
  else if (m == 2) { vec2 k = cell3(P * vec3(1.1, 1.5, 1.1) + big); float crz = smoothstep(.42, .7, sn3(P * .55 + 4.)), line = (1. - smoothstep(.0, .022, k.x)) * crz; float chip = smoothstep(.80, .83, mid * .55 + big * .5) ; sRough = mix(.24, .5, big) ; c *= .95 + .07 * mid; c = mix(c, vec3(.88, .72, .50), smoothstep(.45, .8, sn3(P * vec3(2., .35, 2.))) * .28); c = mix(c, vec3(.13, .09, .07), line * .85); c = mix(c, vec3(.42, .30, .22) * (.7 + .5 * fine), chip); sRough = mix(sRough, .95, max(line, chip)); sBump = -line * .006 - chip * .008; }
  else if (m == 3) { sMetal = 1.; float pit = smoothstep(.62, .72, mid * .6 + big * .45); sRough = .1 + .22 * mid; c = mix(vec3(.86, .87, .88), c, .25); c = mix(c, vec3(.42, .17, .07), pit); sRough = mix(sRough, .85, pit); sMetal = 1. - .8 * pit; sBump = fine * .0006; }
  else if (m == 4) { sRough = .05 + .1 * smoothstep(.5, .8, big); sMetal = .5; vec2 k = cell3(P * 2.3 + 1.7); float br = 1. - smoothstep(.0, .012, k.x); c = mix(c, vec3(1., .72, .4), br * .6); surfGlow = vec3(1., .2, .012) * (.05 + .16 * k.y * k.y); c *= .55 + .5 * k.y; sBump = k.y * .012; }
  else if (m == 5) { sRough = .72; c *= .8 + .5 * mid; sBump = fine * .001; }
  else if (m == 6) { float chip = smoothstep(.60, .64, mid * .5 + big * .5 + fine * .05); sRough = .3 + .3 * big; c *= .85 + .25 * mid; c = mix(c, c * .45 + vec3(.32), smoothstep(.4, .9, sn3(P * .4 + 2.)) * .22); c = mix(c, vec3(.80, .78, .72), chip * .85); sBump = -chip * .004; }
  else if (m == 7) { vec2 k = cell3(P * 24.); float fw = clamp(1.4 - fwidth(P.x + P.z) * 26., 0., 1.), st = smoothstep(.06, .12, k.x) * step(.3, k.y) * fw; vec3 q = k.y < .45 ? vec3(.95, .33, .10) : k.y < .6 ? vec3(.06, .42, .42) : k.y < .75 ? vec3(.16, .13, .12) : vec3(1., .84, .6); c = mix(c, q, st * .85); sRough = .13 + .5 * smoothstep(.5, .75, big); vec2 g = cell3(P * .8); float ln = 1. - smoothstep(0., .014, g.x); c = mix(c, vec3(.14, .08, .05), ln); sBump = -ln * .01; }
  else { vec2 w = abs(fract(vec2(P.x + P.z, P.y) * 9. + vec2(0., .5 * step(.5, fract(P.x * 4.5)))) - .5); sRough = .88; c *= .72 + .35 * mid + .15 * fine; sBump = -smoothstep(.42, .5, max(w.x, w.y)) * .006 + fine * .001; }
  float dust = smoothstep(.5, .95, N.y) * smoothstep(.36, .62, sn3(P * vec3(1.1, .4, 1.1) + 9.)); if (m != 7) dust *= .85; else dust *= .75; c = mix(c, vec3(.93, .64, .42) * (.85 + .2 * fine), dust); sRough = mix(sRough, .95, dust); sMetal *= 1. - dust; surfGlow *= 1. - dust;
}
`;
export function finish(s) {
  s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor = sRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = sMetal;')
    .replace('#include <normal_fragment_maps>', `{ vec3 sX = dFdx(vViewPosition), sY = dFdy(vViewPosition); float bx = dFdx(sBump), by = dFdy(sBump); vec3 r1 = cross(sY, normal), r2 = cross(normal, sX); float dt = dot(sX, r1); vec3 gr = sign(dt) * (bx * r1 + by * r2); if (abs(dt) > 1e-9) normal = normalize(abs(dt) * normal + gr * faceDirection * clamp(1. - length(vViewPosition) / 60., 0., 1.)); }`);
}
