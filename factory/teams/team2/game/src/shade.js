// shade.js: the one source of truth about sun and shadow.
// What paint.js draws as dark is exactly what isShaded() calls dark: both read the same polygons.
// World units are metres: x right, y down-screen, z up.

export const SUN_PERIOD = 12 * 60 * 1000; // one full turn of the horizon, in real milliseconds
export const REACH = 5 / 3;               // a thing 3 m tall throws 5 m of shade...
export const GLARE_AT = .75, GLARE_HALF = .085; // ...except round this point of each turn, when the sun climbs and shade shrinks to half (about 2 minutes)
const TAU = Math.PI * 2, CELL = 6;

// Angle (radians) that shadows FALL toward. Same instant, same angle, for every player on Earth.
let offsetMs = 0;
export const setSunOffset = ms => { offsetMs = Number(ms) || 0; dirty = true; };
export const sunAngle = (ms = Date.now()) => ((((ms + offsetMs) % SUN_PERIOD) + SUN_PERIOD) % SUN_PERIOD) / SUN_PERIOD * TAU;
export const sunDir = (ms = Date.now()) => { const a = sunAngle(ms); return { x: Math.cos(a), y: Math.sin(a) }; };

const phase = ms => sunAngle(ms) / TAU;
// 0 = ordinary light, 1 = the top of the Glare.
export function glare(ms = Date.now()) {
  let d = Math.abs(phase(ms) - GLARE_AT); d = Math.min(d, 1 - d);
  const k = Math.max(0, 1 - d / GLARE_HALF); return k * k * (3 - 2 * k);
}
export const reach = (ms = Date.now()) => REACH * (1 - .5 * glare(ms));
export const msToGlare = (ms = Date.now()) => (((GLARE_AT - GLARE_HALF - phase(ms)) % 1) + 1) % 1 * SUN_PERIOD;

// ---------- geometry ----------
export function footprint(c) {
  if (c.poly) return c.poly;
  const out = [];
  if (c.r) {
    const n = c.r > 2 ? 20 : 12;
    for (let i = 0; i < n; i++) out.push([c.x + Math.cos(i / n * TAU) * c.r, c.y + Math.sin(i / n * TAU) * c.r]);
    return out;
  }
  const w = (c.w || 1) / 2, d = (c.d || 1) / 2, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
  for (const [a, b] of [[-w, -d], [w, -d], [w, d], [-w, d]]) out.push([c.x + a * cs - b * sn, c.y + a * sn + b * cs]);
  return out;
}
// Convex hull, always the same winding, so a nonzero fill of many shadows is their union.
export function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = list => { const h = []; for (const q of list) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 1e-9) h.pop(); h.push(q); } h.pop(); return h; };
  return half(p).concat(half(p.reverse()));
}
export function inConvex(poly, x, y) {
  let sign = 0;
  for (let i = 0, n = poly.length; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-9) continue;
    if (sign === 0) sign = c > 0 ? 1 : -1; else if (c > 0 !== sign > 0) return false;
  }
  return sign !== 0;
}
// Pure: any caster-shaped object works. Returns the exact ground polygon in metres.
export function shadowPoly(c, dir, len = REACH) {
  const f = c.foot || footprint(c), a = (c.z0 || 0) * len, b = c.h * len, pts = [];
  const k = c.ts ?? 1, lx = (c.lx || 0) + dir.x * b, ly = (c.ly || 0) + dir.y * b, cx = c.x ?? 0, cy = c.y ?? 0;
  for (const [x, y] of f) pts.push([x + dir.x * a, y + dir.y * a], [cx + (x - cx) * k + lx, cy + (y - cy) * k + ly]);
  return hull(pts);
}
const boxOf = poly => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of poly) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; };
const hits = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];
const within = (e, x, y) => x >= e.box[0] && x <= e.box[2] && y >= e.box[1] && y <= e.box[3] && inConvex(e.poly, x, y);

// ---------- state ----------
const casters = new Map(), pools = new Map(), glares = new Map();
let grid = new Map();      // cell -> shadows of still casters, rebuilt 4 times a second
let movers = [];           // shadows of anything that moves, rebuilt every frame
let stamp = -1, dirty = true, dir = sunDir(), len = REACH, version = 0, exposureCache = new Map();

const key = (i, j) => i * 100003 + j;
const same = (a, b) => a.sx === b.x && a.sy === b.y && a.w === b.w && a.d === b.d && a.rot === b.rot && a.h === b.h && a.r === b.r && a.z0 === b.z0 && a.poly === b.poly && a.ts === b.ts && a.lx === b.lx && a.ly === b.ly;

// c = {x,y,w,d,rot,h} box, or {x,y,r,h} round, or {poly:[[x,y]..] convex,h}. z0 floats it (canopies). moving:true for bodies.
// ts = scale of the top against the foot (0.5 tapers), lx/ly = how far the top leans, in metres. The shadow honours both.
export function setCaster(id, c) {
  const old = casters.get(id);
  if (old && same(old, c) && old.moving === !!c.moving) return;
  const n = { id, sx: c.x, sy: c.y, x: c.x, y: c.y, w: c.w, d: c.d, rot: c.rot, h: c.h, r: c.r, z0: c.z0, ts: c.ts, lx: c.lx, ly: c.ly, poly: c.poly, moving: !!c.moving };
  n.foot = footprint(n);
  const b = boxOf(n.foot);
  if (n.poly) { n.x = (b[0] + b[2]) / 2; n.y = (b[1] + b[3]) / 2; }
  n.size = Math.hypot(b[2] - b[0], b[3] - b[1]) / 2 + Math.hypot(n.lx || 0, n.ly || 0);
  casters.set(id, n);
  if (!n.moving || (old && !old.moving)) { dirty = true; exposureCache.clear(); }
}
export function removeCaster(id) {
  const c = casters.get(id);
  if (!c) return;
  casters.delete(id);
  if (!c.moving) { dirty = true; exposureCache.clear(); }
}
export const getCaster = id => casters.get(id);
export const setPool = (id, p) => { pools.set(id, { id, x: p.x, y: p.y, r: p.r }); };
export const removePool = id => { pools.delete(id); };
export const setGlare = (id, g) => { const h = hull(g.poly); glares.set(id, { id, poly: h, box: boxOf(h) }); };
export const removeGlare = id => { glares.delete(id); };
export function clear() { casters.clear(); pools.clear(); glares.clear(); movers = []; grid = new Map(); dirty = true; exposureCache.clear(); }

const STEP = 250; // the sun turns an eighth of a degree in this time
export function update(now = Date.now()) {
  const s = Math.floor((now + offsetMs) / STEP);
  if (dirty || s !== stamp) {
    stamp = s; dirty = false; version++; dir = sunDir(now); len = reach(now); grid = new Map();
    for (const c of casters.values()) {
      if (c.moving) continue;
      const poly = shadowPoly(c, dir, len), box = boxOf(poly), e = { id: c.id, poly, box };
      for (let i = Math.floor(box[0] / CELL); i <= Math.floor(box[2] / CELL); i++)
        for (let j = Math.floor(box[1] / CELL); j <= Math.floor(box[3] / CELL); j++) { const k = key(i, j), l = grid.get(k); l ? l.push(e) : grid.set(k, [e]); }
    }
  }
  movers = [];
  for (const c of casters.values()) if (c.moving) { const poly = shadowPoly(c, dir, len); movers.push({ id: c.id, poly, box: boxOf(poly) }); }
}

// ---------- questions ----------
export function isShaded(x, y, ignoreId) {
  for (const g of glares.values()) if (within(g, x, y)) return false;
  for (const p of pools.values()) if ((x - p.x) ** 2 + (y - p.y) ** 2 < p.r * p.r) return true;
  const l = grid.get(key(Math.floor(x / CELL), Math.floor(y / CELL)));
  if (l) for (const e of l) if (e.id !== ignoreId && within(e, x, y)) return true;
  for (const e of movers) if (e.id !== ignoreId && within(e, x, y)) return true;
  return false;
}
// How much of a body of radius r stands in the dark, 0..1. For looks and soft rules.
export function coverage(x, y, r = .35, ignoreId) {
  let n = isShaded(x, y, ignoreId) ? 2 : 0;
  for (let i = 0; i < 4; i++) if (isShaded(x + Math.cos(i * TAU / 4) * r, y + Math.sin(i * TAU / 4) * r, ignoreId)) n++;
  return n / 6;
}
// The same question for any moment, still things only. Slower: for ledgers, warnings and AI, not per frame.
export function isShadedAt(x, y, ms, ignoreId) {
  const d = sunDir(ms), l = reach(ms);
  for (const p of pools.values()) if ((x - p.x) ** 2 + (y - p.y) ** 2 < p.r * p.r) return true;
  for (const c of casters.values()) {
    if (c.moving || c.id === ignoreId) continue;
    const far = c.h * l + c.size;
    if (Math.abs(c.x - x) > far || Math.abs(c.y - y) > far) continue;
    if (inConvex(shadowPoly(c, d, l), x, y)) return true;
  }
  return false;
}
// Share of one full turn of the sun that this caster stands lit. 1 = alone in the open.
// Periodic, so offline bleaching = hours * f(exposure).
export function exposure(id) {
  if (exposureCache.has(id)) return exposureCache.get(id);
  const c = casters.get(id);
  if (!c) return 1;
  let lit = 0; const N = 24, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
  for (let i = 0; i < N; i++) {
    const ms = i / N * SUN_PERIOD - offsetMs, d = sunDir(ms); let px, py;
    if (c.w) { // step just outside the wall face that looks at the sun
      const lx = -(d.x * cs + d.y * sn), ly = -(-d.x * sn + d.y * cs), k = Math.min((c.w / 2) / Math.max(1e-6, Math.abs(lx)), ((c.d || 1) / 2) / Math.max(1e-6, Math.abs(ly))) + .05;
      px = c.x - d.x * k; py = c.y - d.y * k;
    } else { px = c.x - d.x * (c.size + .05); py = c.y - d.y * (c.size + .05); }
    if (!isShadedAt(px, py, ms, id)) lit++;
  }
  exposureCache.set(id, lit / N);
  return lit / N;
}
// Nearest dark standing point within max metres, or null. Rings outward, so it is cheap when shade is near.
export function nextShade(x, y, max = 14, ignoreId) {
  if (isShaded(x, y, ignoreId)) return { x, y };
  for (let r = 1; r <= max; r += r < 5 ? 1 : 1.8) {
    const n = Math.min(20, 8 + Math.floor(r * 1.5));
    for (let i = 0; i < n; i++) { const a = i / n * TAU, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      if (isShaded(px, py, ignoreId)) return { x: px, y: py }; }
  }
  return null;
}
// Seconds until this spot flips between dark and lit, looking ahead up to max seconds.
export function secondsToChange(x, y, now = Date.now(), max = 240, ignoreId) {
  const s = isShadedAt(x, y, now, ignoreId);
  for (let t = 5; t <= max; t += 5) if (isShadedAt(x, y, now + t * 1000, ignoreId) !== s) return t;
  return max;
}

// ---------- for paint.js: everything dark inside a rectangle [x0,y0,x1,y1] ----------
export function shadowsIn(rect) {
  const out = [], seen = new Set();
  for (let i = Math.floor(rect[0] / CELL); i <= Math.floor(rect[2] / CELL); i++)
    for (let j = Math.floor(rect[1] / CELL); j <= Math.floor(rect[3] / CELL); j++) {
      const l = grid.get(key(i, j));
      if (l) for (const e of l) if (!seen.has(e)) { seen.add(e); if (hits(e.box, rect)) out.push(e); }
    }
  for (const e of movers) if (hits(e.box, rect)) out.push(e);
  return out;
}
export const poolsIn = rect => [...pools.values()].filter(p => p.x + p.r > rect[0] && p.x - p.r < rect[2] && p.y + p.r > rect[1] && p.y - p.r < rect[3]);
export const glaresIn = rect => [...glares.values()].filter(g => hits(g.box, rect));
export const currentDir = () => dir;
export const currentReach = () => len;
export const shadeVersion = () => version;
