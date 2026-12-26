// whitcomb. Movement against walls, sight lines, chase paths. Everything solid is a fat segment {x1,z1,x2,z2,w} or a circle {x,z,r}.
// Doors, fog walls and base pieces are added and removed at run time by id. Echoes never call in here to block anyone.
import { WALLS, ROCKS, BOUNDS, RIM, inPoly } from './mapdata.js';

const H = 8, OX = BOUNDS.x0, OZ = BOUNDS.z0, HW = Math.ceil((BOUNDS.x1 - OX) / H), HH = Math.ceil((BOUNDS.z1 - OZ) / H);
const NW = Math.ceil(BOUNDS.x1 - OX), NH = Math.ceil(BOUNDS.z1 - OZ); // nav cells, 1 m
const hash = Array.from({ length: HW * HH }, () => new Set());
const nav = new Uint8Array(NW * NH), byId = new Map();
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
const box = (s, p) => s.r !== undefined ? [s.x - s.r - p, s.z - s.r - p, s.x + s.r + p, s.z + s.r + p]
  : [Math.min(s.x1, s.x2) - s.w - p, Math.min(s.z1, s.z2) - s.w - p, Math.max(s.x1, s.x2) + s.w + p, Math.max(s.z1, s.z2) + s.w + p];
const eachCell = (b, fn) => {
  const x0 = cl(Math.floor((b[0] - OX) / H), 0, HW - 1), x1 = cl(Math.floor((b[2] - OX) / H), 0, HW - 1), z0 = cl(Math.floor((b[1] - OZ) / H), 0, HH - 1), z1 = cl(Math.floor((b[3] - OZ) / H), 0, HH - 1);
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) if (fn(hash[z * HW + x])) return true;
  return false;
};
const near = { x: 0, z: 0, d: 0, w: 0 }; // reused: nearest point on a solid's spine, distance to it, solid radius
function closest(s, x, z) {
  if (s.r !== undefined) { near.x = s.x; near.z = s.z; near.w = s.r; } else {
    const dx = s.x2 - s.x1, dz = s.z2 - s.z1, L = dx * dx + dz * dz, t = L ? cl(((x - s.x1) * dx + (z - s.z1) * dz) / L, 0, 1) : 0;
    near.x = s.x1 + dx * t; near.z = s.z1 + dz * t; near.w = s.w;
  }
  near.d = Math.hypot(x - near.x, z - near.z); return near;
}
const refreshNav = b => {
  const x0 = cl(Math.floor(b[0] - OX) - 1, 0, NW - 1), x1 = cl(Math.ceil(b[2] - OX) + 1, 0, NW - 1), z0 = cl(Math.floor(b[1] - OZ) - 1, 0, NH - 1), z1 = cl(Math.ceil(b[3] - OZ) + 1, 0, NH - 1);
  for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) nav[z * NW + x] = blocked(OX + x + .5, OZ + z + .5, .55) || !inPoly(OX + x + .5, OZ + z + .5, RIM) ? 1 : 0;
  version++;
};
let version = 0;

// ---- solids
export function addSolid(id, s) { if (byId.has(id)) removeSolid(id); byId.set(id, s); eachCell(box(s, 0), c => { c.add(s); }); refreshNav(box(s, 1)); return s; }
export function removeSolid(id) { const s = byId.get(id); if (!s) return false; byId.delete(id); eachCell(box(s, 0), c => { c.delete(s); }); refreshNav(box(s, 1)); return true; }
export const hasSolid = id => byId.has(id);

// ---- queries
export function blocked(x, z, r = .45, ignore = null) { return eachCell([x - r, z - r, x + r, z + r], c => { for (const s of c) if (s !== ignore) { const n = closest(s, x, z); if (n.d < n.w + r) return true; } return false; }); }
/** Room for a base piece? r = its rough radius. */
export const clearAt = (x, z, r) => inPoly(x, z, RIM) && !blocked(x, z, r);

/** Move a body {x,z,r} by dx,dz, sliding along walls. Mutates it. Returns true if a wall took part of the step. */
export function moveBody(b, dx, dz) {
  const r = b.r || .45, len = Math.hypot(dx, dz), n = Math.min(24, Math.max(1, Math.ceil(len / .35))); let hit = false;
  const lx = b.x, lz = b.z;
  for (let i = 0; i < n; i++) { b.x += dx / n; b.z += dz / n; if (pushOut(b, r)) hit = true; }
  if (!Number.isFinite(b.x + b.z) || !inPoly(b.x, b.z, RIM)) { b.x = lx; b.z = lz; hit = true; } // never leave the world
  return hit;
}
export function pushOut(b, r = b.r || .45) {
  let hit = false;
  for (let k = 0; k < 4; k++) {
    let again = false;
    eachCell([b.x - r, b.z - r, b.x + r, b.z + r], c => { for (const s of c) {
      const q = closest(s, b.x, b.z), over = q.w + r - q.d;
      if (over > 1e-4) {
        if (q.d > 1e-5) { b.x += (b.x - q.x) / q.d * over; b.z += (b.z - q.z) / q.d * over; }
        else if (s.r !== undefined) b.x += over;
        else { const L = Math.hypot(s.x2 - s.x1, s.z2 - s.z1) || 1; b.x += -(s.z2 - s.z1) / L * over; b.z += (s.x2 - s.x1) / L * over; }
        hit = again = true;
      }
    } return false; });
    if (!again) break;
  }
  return hit;
}

const pd = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz, t = L ? cl(((px - ax) * dx + (pz - az) * dz) / L, 0, 1) : 0; return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
const side = (ax, az, bx, bz, px, pz) => (bx - ax) * (pz - az) - (bz - az) * (px - ax);
function segHits(s, ax, az, bx, bz, r) {
  if (s.r !== undefined) return pd(s.x, s.z, ax, az, bx, bz) < s.r + r;
  if (side(ax, az, bx, bz, s.x1, s.z1) * side(ax, az, bx, bz, s.x2, s.z2) < 0 && side(s.x1, s.z1, s.x2, s.z2, ax, az) * side(s.x1, s.z1, s.x2, s.z2, bx, bz) < 0) return true;
  const w = s.w + r;
  return pd(s.x1, s.z1, ax, az, bx, bz) < w || pd(s.x2, s.z2, ax, az, bx, bz) < w || pd(ax, az, s.x1, s.z1, s.x2, s.z2) < w || pd(bx, bz, s.x1, s.z1, s.x2, s.z2) < w;
}
/** Clear line from a to b? r widens it (use the body radius to ask "can I walk straight there"). Solids with h below minH are seen over. */
export function los(ax, az, bx, bz, r = 0, minH = 0) {
  return !eachCell([Math.min(ax, bx) - r, Math.min(az, bz) - r, Math.max(ax, bx) + r, Math.max(az, bz) + r], c => { for (const s of c) if (!(s.h < minH) && segHits(s, ax, az, bx, bz, r)) return true; return false; });
}

// ---- chasing. One distance field per target key, shared by everyone chasing it.
const fields = new Map(), D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const cellOf = (x, z) => cl(Math.floor(z - OZ), 0, NH - 1) * NW + cl(Math.floor(x - OX), 0, NW - 1);
const openCell = i => { // nearest open cell to i, so targets hugging a wall still work
  if (!nav[i]) return i;
  for (let k = 1; k < 5; k++) for (let dz = -k; dz <= k; dz++) for (let dx = -k; dx <= k; dx++) { const j = i + dz * NW + dx; if (j >= 0 && j < nav.length && !nav[j]) return j; }
  return i;
};
function field(key, tx, tz, range) {
  const goal = openCell(cellOf(tx, tz)); let f = fields.get(key);
  if (f && f.goal === goal && f.version === version) return f;
  if (!f) { if (fields.size > 11) { const k = fields.keys().next().value; f = fields.get(k); fields.delete(k); } fields.set(key, f = f || { d: new Uint16Array(NW * NH), q: new Int32Array(NW * NH) }); }
  f.goal = goal; f.version = version; f.d.fill(65535);
  const { d, q } = f; let t = 1; q[0] = goal; d[goal] = 0;
  for (let i = 0; i < t; i++) { const c = q[i], nd = d[c] + 1; if (nd > range) break; for (let k = 0; k < 4; k++) { const j = c + D8[k][0] + D8[k][1] * NW; if (j >= 0 && j < nav.length && !nav[j] && d[j] === 65535) { d[j] = nd; q[t++] = j; } } }
  return f;
}
/** Which way should body b walk to reach (tx,tz)? Writes a unit vector into out {x,z}; false if there is no way within range steps.
 *  key names the target ('player', 'base:id') so chasers share the work. */
export function chase(b, tx, tz, key, out, range = 90) {
  const dx = tx - b.x, dz = tz - b.z, L = Math.hypot(dx, dz) || 1;
  if (L < 28 && los(b.x, b.z, tx, tz, (b.r || .45) * .9)) { out.x = dx / L; out.z = dz / L; return true; }
  const { d } = field(key, tx, tz, range); let c = openCell(cellOf(b.x, b.z));
  if (d[c] === 65535) { out.x = out.z = 0; return false; }
  for (let s = 0; s < 4; s++) { // look a few cells ahead so the walk is smooth
    let best = c; for (const [x, z] of D8) { const j = c + x + z * NW; if (nav[j] || d[j] >= d[best]) continue; if (x && z && (nav[c + x] || nav[c + z * NW])) continue; best = j; }
    if (best === c) break; c = best;
  }
  const x = OX + c % NW + .5 - b.x, z = OZ + Math.floor(c / NW) + .5 - b.z, l = Math.hypot(x, z) || 1; out.x = x / l; out.z = z / l; return true;
}
/** Walking distance in metres (4-way steps), or Infinity. For tests and for picking raid starts. */
export function walkDist(ax, az, bx, bz) { const { d } = field('walk', bx, bz, 60000); const v = d[openCell(cellOf(ax, az))]; return v === 65535 ? Infinity : v; }

// ---- the contract in DESIGN.md
/** One step for anything that walks. Returns where it really ends up. */
export function move(x, z, r, dx, dz) { const b = { x, z, r }; const hit = moveBody(b, dx, dz); return { x: b.x, z: b.z, hit }; }
export const lineClear = (x0, z0, x1, z1) => los(x0, z0, x1, z1, .05, 1.2); // knee-high things do not block sight
/** Box collider, centre x,z, half sizes hx,hz, ry as three's rotation.y. Ends are rounded, so rows of walls have no snags. */
export function addCollider(id, { x, z, hx, hz, ry = 0, h = 3 }) {
  const w = Math.min(hx, hz), l = Math.max(hx, hz) - w; if (l < .02) return addSolid(id, { x, z, r: w, h });
  const ux = (hx >= hz ? Math.cos(ry) : Math.sin(ry)) * l, uz = (hx >= hz ? -Math.sin(ry) : Math.cos(ry)) * l;
  return addSolid(id, { x1: x - ux, z1: z - uz, x2: x + ux, z2: z + uz, w, h });
}
export const removeCollider = removeSolid;
const so = { x: 0, z: 0 };
/** Unit vector from x,z toward tx,tz round walls; 0,0 when shut off. All chasers of one spot share a field: cheap for 40 enemies. */
export function steer(x, z, tx, tz, r = .45) { const g = openCell(cellOf(tx, tz)); const ok = chase({ x, z, r }, tx, tz, 'c' + g, so, 110); return ok ? { dx: so.x, dz: so.z } : { dx: 0, dz: 0 }; }

for (const s of [...WALLS, ...ROCKS]) eachCell(box(s, 0), c => { c.add(s); });
refreshNav([OX, OZ, BOUNDS.x1, BOUNDS.z1]);
