// THE NIGHTS (Knox). Where you lie down you stay. The save of the whole country is this list. No three.js: runs in node.
// night: {n, x, z, kind 'hill'|'hollow'|'ridge', h, w, dish, yaw, len, load, on: [{kind, dx, dz}], name, up (false once it was woken)}
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const FIRST = ['Long', 'Old', 'Little', 'Windy', 'Wet', 'High', 'Sleeping', 'Warm', 'Crooked', 'Broad', 'Late', 'Good'], LAST = { hill: ['Hill', 'Back', 'Shoulder', 'Head', 'Rise'], hollow: ['Hollow', 'Bowl', 'Lap', 'Pond', 'Dell'], ridge: ['Ridge', 'Arm', 'Bank', 'Spine', 'Dam'] };
export const nameOf = (n, x, z, kind) => FIRST[Math.floor(hash(x, z + n) * FIRST.length)] + ' ' + LAST[kind][Math.floor(hash(z, x - n) * 5)];
// How he lies decides what he becomes. load: what he carried today (tons times kilometres, roughly 0..12), power: nights already slept
export function shapeFor({ x, z, h = 2, sx = 0, sz = 0, load = 0, n = 1, up = false, down = false }) {
  const big = 1 - Math.exp(-(load + n * .25) / 4), kind = down && !up || h < -.5 ? 'hollow' : Math.hypot(sx, sz) > .4 ? 'ridge' : 'hill', w = 40 + 35 * big, H = 12 + 14 * big;
  if (kind === 'hollow') return { kind, x, z, h: -(6 + 5 * big), w: w * .85, dish: 0, yaw: 0, len: 1 };           // a bowl. Its rim is the land around it
  if (kind === 'ridge') return { kind, x, z, h: H * .8, w: w * .6, dish: 0, yaw: Math.atan2(sx, sz), len: 3 };   // he stretches out where the stick points: across a valley that is a dam
  return { kind, x, z, h: H, w, dish: H * .22, yaw: 0, len: 1 };                                                       // a hill with a shallow lap on top, so that somebody can live there
}
export function createNights({ data, world, emit = () => {} }) {
  const list = data.nights ??= []; let grow = null;
  const put = (s, k) => world.stamp({ x: s.x, z: s.z, h: s.h * k, w: s.w, dish: s.dish * k, yaw: Math.PI / 2 - s.yaw, long: s.len, kind: s.kind, n: s.n, slice: true } /* yaw here: 0 looks to +z; in the grid the long axis is (cos, sin) */);
  return {
    list, get growing() { return grow; },
    begin(o, riders = []) { const s = shapeFor(o), n = { n: o.n, ...s, load: +(o.load || 0).toFixed(1), on: riders, up: true, name: nameOf(o.n, s.x, s.z, s.kind) }; for (const k of ['x', 'z', 'h', 'w', 'dish', 'yaw']) n[k] = +n[k].toFixed(2); list.push(n); grow = { s: n, done: 0 }; return n; },
    // he grows in slices, faster at first; the water has to give way while he does
    grow(k) { if (!grow) return; const want = Math.round(clamp(1 - (1 - k) ** 2, 0, 1) * 16) / 16; if (want > grow.done) { put(grow.s, want - grow.done); grow.done = want; } if (k >= 1) grow = null; },
    // an old hill gets up again: the land closes behind him, and what lived there rides
    wake(i) { const s = list[i]; if (!s || !s.up) return null; put(s, -1); s.up = false; emit('wake', { night: s, k: i }); return s; },
    replay() { for (const s of list) if (s.up) put(s, 1); },
    at(x, z) { let b = null, bd = 1e9; for (const s of list) if (s.up) { const d = Math.hypot(x - s.x, z - s.z) / (s.w * 1.6); if (d < 1 && d < bd) { bd = d; b = s; } } return b; },
  };
}
