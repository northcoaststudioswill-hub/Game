// seashape.js (tull): the shape of the water, once. The JS below and the GLSL under it are the same function; change both or neither.
// tide.js writes `sea`; sea.js draws it; houses float on it; people drown in it.
export const sea = { low: -1.15, high: -1.15, front: -400, dx: 0, dz: -1, wall: 0, t: 0 };
const c01 = x => x < 0 ? 0 : x > 1 ? 1 : x, ss = (a, b, x) => { x = c01((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/** how far behind the lip a point is, metres. Negative: the wave has not come yet. The lip is not a straight line. */
export const behind = (x, z) => sea.front - (x * sea.dx + z * sea.dz) + 5 * Math.sin((x * sea.dz - z * sea.dx) * .035 + .6) + 2.2 * Math.sin((x * sea.dz - z * sea.dx) * .11 + sea.t * .5);
/** rolling swell, metres. Dies in shallow, narrow or drained water because it scales with how far the sea is up. */
export const swell = (x, z) => { const a = c01((sea.high - sea.low) / 5) * .8 + .2, t = sea.t; return a * (.34 * Math.sin(x * .11 + z * .05 + t * .9) + .22 * Math.sin(z * .17 - x * .07 - t * 1.25) + .1 * Math.sin((x + z) * .33 + t * 1.9)); };
/** surface height, wave included, swell excluded */
export function level(x, z) { const d = behind(x, z), up = ss(-1, 9, d); return sea.low + (sea.high - sea.low) * up * (1 - .12 * Math.exp(-Math.max(0, d - 9) / 22)) + sea.wall * Math.exp(-(((d - 4.5) / 3.6) ** 2)); }
export const waterAt = (x, z) => level(x, z) + swell(x, z) * ss(-2, 14, behind(x, z));
/** tilt of the surface over a house-sized patch */
export function slopeAt(x, z, r = 3) { return { pitch: Math.atan((waterAt(x, z - r) - waterAt(x, z + r)) / (2 * r)), roll: Math.atan((waterAt(x + r, z) - waterAt(x - r, z)) / (2 * r)) }; }
export const uniforms = { sA: { value: null }, sB: { value: null }, film: { value: [-9, 0] } };   // sA = low, high, front, wall; sB = dx, dz, t, 0   (sea.js fills them)
export const GLSL = `uniform vec4 sA, sB;
float seaBehind(vec2 p){ float s = p.x * sB.y - p.y * sB.x; return sA.z - dot(p, sB.xy) + 5. * sin(s * .035 + .6) + 2.2 * sin(s * .11 + sB.z * .5); }
float seaSwell(vec2 p){ float a = clamp((sA.y - sA.x) / 5., 0., 1.) * .8 + .2, t = sB.z; return a * (.34 * sin(p.x * .11 + p.y * .05 + t * .9) + .22 * sin(p.y * .17 - p.x * .07 - t * 1.25) + .1 * sin((p.x + p.y) * .33 + t * 1.9)); }
float seaLevel(vec2 p){ float d = seaBehind(p); float up = smoothstep(-1., 9., d), g = (d - 4.5) / 3.6; return sA.x + (sA.y - sA.x) * up * (1. - .12 * exp(-max(0., d - 9.) / 22.)) + sA.w * exp(-g * g); }
float seaAt(vec2 p){ return seaLevel(p) + seaSwell(p) * smoothstep(-2., 14., seaBehind(p)); }`;
