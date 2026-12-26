// THE ONE FORMULA (Ada and Hana). Picture and physics read the same ground, so they can never differ. No three.js in here: it also runs in node.
export const shape = { x: 0, z: 0, h: 2.5, w: 6, dish: .55 };   // what the picture draws; body.js keeps it equal to the hill
const meadow = (x, z) => Math.sin(x * .021 + Math.sin(z * .013) * 1.7) * 1.1 + Math.sin(z * .027 - x * .009) * 1.3 + Math.sin((x + z) * .006) * 4 + Math.sin(x * .0047 - z * .0061) * 5;
let read = meadow; export const base = (x, z) => read(x, z), setLand = f => { read = f || meadow; };   // the country, once it is loaded (world/index.js); a meadow until then
export function bump(dx, dz, h, w, dish = 0) { const q = (dx * dx + dz * dz) / (2 * w * w); return q > 12 ? 0 : h * Math.exp(-q) - dish * Math.exp(-4 * q); }
export const height = (x, z, s = shape) => base(x, z) + bump(x - s.x, z - s.z, s.h, s.w, s.dish);
export function normal(x, z, out = { set(a, b, c) { this.x = a; this.y = b; this.z = c; return this; } }, s = shape) { const e = .12, a = height(x - e, z, s) - height(x + e, z, s), c = height(x, z - e, s) - height(x, z + e, s), l = 1 / Math.hypot(a, 2 * e, c); return out.set(a * l, 2 * e * l, c * l); }
export const GLSL = `uniform vec4 uHill; uniform float uDish;   // x, z, h, w
float landAt(vec2 p){ return sin(p.x*.021+sin(p.y*.013)*1.7)*1.1+sin(p.y*.027-p.x*.009)*1.3+sin((p.x+p.y)*.006)*4.+sin(p.x*.0047-p.y*.0061)*5.; }
float bumpAt(vec2 p){ vec2 d=p-uHill.xy; float q=min(dot(d,d)/(2.*uHill.w*uHill.w),14.); return uHill.z*exp(-q)-uDish*exp(-4.*q); }
float groundAt(vec2 p){ return landAt(p)+bumpAt(p); }`;
export const uniforms = { uHill: { value: [0, 0, 2.5, 6] }, uDish: { value: .55 } };
export function push(s = shape) { const v = uniforms.uHill.value; v[0] = s.x; v[1] = s.z; v[2] = s.h; v[3] = s.w; uniforms.uDish.value = s.dish; }
