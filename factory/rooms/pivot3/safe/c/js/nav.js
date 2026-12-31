// nav.js (whitcomb): what is solid, how high the floor is, and how to walk there. Players, bots and guards all use this one truth.
import { groundAt as ground, WATER } from './world-ground.js';
import { deckAt, mapSolids, onBeam, HOTEL, overHotel } from './map.js';

const WORLD = 200, N = WORLD * 2, H = 8, HN = Math.ceil((WORLD * 2 + 80) / H), HO = -WORLD - 40;
/** house.js sets both. at(x,z): height of a house deck there, or -99. push(p,r): push p out of the walls of a house that is afloat. */
export const floors = { at: () => -99, push: null };
export const heightAt = (x, z) => Math.max(ground(x, z), deckAt(x, z), floors.at(x, z));

// ---------- solids: circles {x,z,r} or boxes {x,z,hx,hz,yaw}. Optional: y0,y1 (for sight), door: pieceId (a shut door: bodies stop, paths may ask for it to be opened)
const hash = Array.from({ length: HN * HN }, () => []), all = new Set();
// the hotel's own walls live in a second table, in the place it was built, and are looked up through HOTEL.off: it can drift without a single wall being re-entered
const grand = Array.from({ length: HN * HN }, () => []), O = HOTEL.off;
const cl = (v, a, b) => v < a ? a : v > b ? b : v, hc = v => cl(Math.floor((v - HO) / H), 0, HN - 1);
const ext = s => s.r ? [s.r, s.r] : (() => { const c = Math.abs(Math.cos(s.yaw || 0)), n = Math.abs(Math.sin(s.yaw || 0)); return [s.hx * c + s.hz * n, s.hx * n + s.hz * c]; })();
const cells = (s, fn) => { const hash = s._g ? grand : HASH; const [ex, ez] = s._e; for (let j = hc(s._z - ez); j <= hc(s._z + ez); j++) for (let i = hc(s._x - ex); i <= hc(s._x + ex); i++) fn(hash[j * HN + i]); }, HASH = hash;
export function addSolid(s) { if (all.has(s)) return s; s._g = !s.piece && !s.node && !O.x && !O.z && overHotel(s.x, s.z); s._e = ext(s); s._x = s.x; s._z = s.z; all.add(s); cells(s, c => c.push(s)); refresh(s.x, s.z, Math.max(...s._e) + 1); return s; }
export function removeSolid(s) { if (!all.delete(s)) return; cells(s, c => { const i = c.indexOf(s); if (i >= 0) c.splice(i, 1); }); refresh(s._x, s._z, Math.max(...s._e) + 1); }
const inside = (s, x, z, r) => { if (s.off) return false; const dx = x - s.x, dz = z - s.z; if (s.r) return dx * dx + dz * dz < (s.r + r) * (s.r + r); const c = Math.cos(s.yaw || 0), n = Math.sin(s.yaw || 0); return Math.abs(dx * c - dz * n) < s.hx + r && Math.abs(dx * n + dz * c) < s.hz + r; };
/** the solid at x,z within r, or null */
export function solidAt(x, z, r = .4, skipDoors = false) { if (overHotel(x, z, r)) { const X = x - O.x, Z = z - O.z; for (let j = hc(Z - r); j <= hc(Z + r); j++) for (let i = hc(X - r); i <= hc(X + r); i++) for (const s of grand[j * HN + i]) if (inside(s, X, Z, r)) return s; }
  for (let j = hc(z - r); j <= hc(z + r); j++) for (let i = hc(x - r); i <= hc(x + r); i++) for (const s of hash[j * HN + i]) if (!(skipDoors && s.door) && inside(s, x, z, r)) return s; return null; }

const push = (p, r, ignore) => { pushIn(hash, p, r, ignore); if (overHotel(p.x, p.z, r)) { p.x -= O.x; p.z -= O.z; const y = p.y; if (typeof y === 'number') p.y = y - O.y; pushIn(grand, p, r, ignore); p.x += O.x; p.z += O.z; if (typeof y === 'number') p.y = y; } };
const pushIn = (hash, p, r, ignore) => {
  for (let k = 0; k < 3; k++) { let hit = false;
    for (let j = hc(p.z - r), j1 = hc(p.z + r); j <= j1; j++) for (let i = hc(p.x - r), i1 = hc(p.x + r); i <= i1; i++) for (const s of hash[j * HN + i]) {
      if (s === ignore || s.off || (s.y1 !== undefined && p.y > s.y1) || (s.y0 !== undefined && p.y + 1.7 < s.y0)) continue; const dx = p.x - s.x, dz = p.z - s.z;
      if (s.r) { const d = Math.hypot(dx, dz), m = s.r + r; if (d >= m) continue; if (d < 1e-4) p.x = s.x + m; else { p.x = s.x + dx * m / d; p.z = s.z + dz * m / d; } hit = true; }
      else { const c = Math.cos(s.yaw || 0), n = Math.sin(s.yaw || 0); let lx = dx * c - dz * n, lz = dx * n + dz * c; const ex = s.hx + r - Math.abs(lx), ez = s.hz + r - Math.abs(lz); if (ex <= 0 || ez <= 0) continue; if (ex < ez) lx += lx < 0 ? -ex : ex; else lz += lz < 0 ? -ez : ez; p.x = s.x + lx * c + lz * n; p.z = s.z - lx * n + lz * c; hit = true; }
    } if (!hit) return; }
};
const tooSteep = (ax, az, bx, bz, y) => { const dx = bx - ax, dz = bz - az, d = Math.hypot(dx, dz); if (d < 1e-4) return false; const k = (d + .5) / d, h = Math.max(heightAt(bx, bz), heightAt(ax + dx * k, az + dz * k)); return h - heightAt(ax, az) > .62 + d * .7 && !(y > h - .4); }; // y: a body in the air, or on something higher, may cross
/** Push p {x,z} out of solids, keep it on the map, and refuse to climb ledges or cliffs. Falling off things is allowed. Mutates p. */
export function collide(p, r = .45, ignore = null) {
  push(p, r, ignore); floors.push?.(p, r); p.x = cl(p.x, -WORLD, WORLD); p.z = cl(p.z, -WORLD, WORLD);
  const ox = p._cx, oz = p._cz;
  if (ox !== undefined && Math.hypot(p.x - ox, p.z - oz) < 2.5 && tooSteep(ox, oz, p.x, p.z, p.y)) {
    const x = p.x, z = p.z; if (!tooSteep(ox, oz, x, oz, p.y)) p.z = oz; else if (!tooSteep(ox, oz, ox, z, p.y)) p.x = ox; else { p.x = ox; p.z = oz; } push(p, r, ignore);
    if (tooSteep(ox, oz, p.x, p.z, p.y)) { p.x = ox; p.z = oz; }
  }
  if ('id' in p || 'kind' in p) { p._cx = p.x; p._cz = p.z; }
}

// ---------- the grid: 1 m cells. 0 open, 1 blocked, 2 shut door
const grid = new Uint8Array(N * N), hgt = new Float32Array(N * N), hid = new Uint8Array(N * N), edge = new Uint8Array(N * N); // edge: a drop right beside it. hid: the beam. Bots never think of it unless they are on it already
let built = false, version = 0;
const cell = (x, z) => cl(Math.floor(z + WORLD), 0, N - 1) * N + cl(Math.floor(x + WORLD), 0, N - 1), cx = i => i % N - WORLD + .5, cz = i => Math.floor(i / N) - WORLD + .5;
const calc = i => { const x = cx(i), z = cz(i), s = solidAt(x, z, .38, true); hgt[i] = heightAt(x, z); hid[i] = onBeam(x, z) && deckAt(x, z) > -50 ? 1 : 0; grid[i] = s ? 1 : solidAt(x, z, .38) ? 2 : 0; };
const rim = i => { const x = i % N, h = hgt[i]; edge[i] = (x > 0 && h - hgt[i - 1] > .7) || (x < N - 1 && h - hgt[i + 1] > .7) || (i >= N && h - hgt[i - N] > .7) || (i < N * N - N && h - hgt[i + N] > .7) ? 1 : 0; };
function build() { if (built) return; built = true; for (let i = 0; i < N * N; i++) calc(i); for (let i = 0; i < N * N; i++) rim(i); version++; }
function refresh(x, z, r) { if (!built) return; for (let j = cl(Math.floor(z - r + WORLD), 0, N - 1); j <= cl(Math.ceil(z + r + WORLD), 0, N - 1); j++) for (let i = cl(Math.floor(x - r + WORLD), 0, N - 1); i <= cl(Math.ceil(x + r + WORLD), 0, N - 1); i++) calc(j * N + i); for (let j = cl(Math.floor(z - r + WORLD) - 1, 0, N - 1); j <= cl(Math.ceil(z + r + WORLD) + 1, 0, N - 1); j++) for (let i = cl(Math.floor(x - r + WORLD) - 1, 0, N - 1); i <= cl(Math.ceil(x + r + WORLD) + 1, 0, N - 1); i++) rim(j * N + i); version++; }
/** Call after a foundation appears or goes: the floor height changed without a solid changing. */
export const touch = (x, z, r = 3) => refresh(x, z, r);
/** cost of stepping from cell a to b, or 0 when you cannot */
const step = (a, b, diag) => { const g = grid[b]; if (g === 1) return 0; const up = hgt[b] - hgt[a]; if (up > (diag ? .95 : .7)) return 0; let c = diag ? 1.414 : 1; if (up < -.8) c += up < -5.5 ? 60 : 5; if (hgt[b] < WATER - .4) c *= 2.2; if (g === 2) c += 9; if (hid[b]) c += 14; if (edge[b]) c += 1.6; return c; };
export const walkable = (x, z) => { build(); return grid[cell(x, z)] === 0; };
/** Can a body of radius r walk straight from a to b? */
export function clear(x0, z0, x1, z1, r = .4) {
  build(); const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .45); if (!n) return true; const sx = (x1 - x0) / n, sz = (z1 - z0) / n, ux = (x1 - x0) / d * .55, uz = (z1 - z0) / d * .55; let h = heightAt(x0, z0); // also asks: is there a ledge right beside the line?
  for (let i = 1; i <= n; i++) { const x = x0 + sx * i, z = z0 + sz * i; if (i < n && solidAt(x, z, r)) return false; const q = heightAt(x, z); if (q - h > .5 || q - h < -.9) return false; if (i < n && i > 1 && (Math.abs(heightAt(x - uz, z + ux) - q) > .7 || Math.abs(heightAt(x + uz, z - ux) - q) > .7)) return false; h = q; } return true;
}
/** Can a at height y0 see b at height y1? Solids without a top are 3 m high. Ground and decks block too. */
export function sight(x0, y0, z0, x1, y1, z1) {
  const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .5); for (let i = 1; i < n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t, h = heightAt(x, z); if (y < h) return false; const s = solidAt(x, z, .05); const up = s?._g ? O.y : 0; if (s && y < (s.y1 ?? h + 3) + up && y > (s.y0 ?? -99) + up) return false; } return true;
}

/** How far along the line from 0 to 1 a camera can go, 0..1, before a wall, a deck or the ground is in the way. */
export function reach(x0, y0, z0, x1, y1, z1, r = .22) {
  const d = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(1, Math.ceil(d / .2)); for (let i = 1; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; if (y < heightAt(x, z) + .15) return Math.max(0, i - 1) / n; const s = solidAt(x, z, r); const up = s?._g ? O.y : 0; if (s && (s.hx || s.r > 1.2) && y < (s.y1 ?? heightAt(x, z) + 3) + .1 + up && y > (s.y0 ?? -99) + up) return Math.max(0, i - 1) / n; } return 1;
}

// ---------- A*, 1 m grid, all typed arrays, no garbage
const gs = new Float32Array(N * N), from = new Int32Array(N * N), seen = new Uint32Array(N * N), shut = new Uint32Array(N * N), heap = new Int32Array(N * N * 2), key = new Float32Array(N * N * 2); let run = 0, hn = 0;
const hpush = (i, k) => { let c = hn++; while (c) { const p = (c - 1) >> 1; if (key[p] <= k) break; heap[c] = heap[p]; key[c] = key[p]; c = p; } heap[c] = i; key[c] = k; };
const hpop = () => { const r = heap[0], i = heap[--hn], k = key[hn]; let c = 0; for (;;) { let q = c * 2 + 1; if (q >= hn) break; if (q + 1 < hn && key[q + 1] < key[q]) q++; if (key[q] >= k) break; heap[c] = heap[q]; key[c] = key[q]; c = q; } heap[c] = i; key[c] = k; return r; };
const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const between = (x, z, X, Z) => { for (let k = 1; k < 9; k++) if (solidAt(x + (X - x) * k / 8, z + (Z - z) * k / 8, .02)) return true; return false; };
const openNear = (i, h = hgt[i], x = null, z = 0) => { if (grid[i] === 0 && Math.abs(hgt[i] - h) < .8) return i; for (let k = 1; k < 6; k++) { let best = -1, bd = 1e9; for (let b = -k; b <= k; b++) for (let a = -k; a <= k; a++) { const j = i + b * N + a; if (j < 0 || j >= N * N || grid[j]) continue; const d = a * a + b * b + Math.abs(hgt[j] - h) * 9; if (d < bd && (x === null || !between(x, z, cx(j), cz(j)))) { bd = d; best = j; } } if (best >= 0) return best; } return i; };
/** Walk backwards from the target a little way: if that runs dry, it is shut in, and nobody needs to search the whole map for it. */
const back = [];
function sealed(T, S) { run++; back.length = 0; back.push(T); seen[T] = run; for (let i = 0; i < back.length; i++) { if (back.length > 500) return false; const c = back[i], x = c % N, z = (c / N) | 0; for (let k = 0; k < 4; k++) { const nx = x + D[k][0], nz = z + D[k][1]; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue; const j = nz * N + nx; if (seen[j] === run || grid[j] === 1 || !step(j, c, false)) continue; if (j === S) return false; seen[j] = run; back.push(j); } } return true; }
/** List of points to walk through, or null. A point with .door has a shut door just before it. */
export function route(ax, az, bx, bz, greed) { const j = begin(ax, az, bx, bz, greed); if (!j) return null; grind(j, 1e9); return finish(j); }
let held = 0; // the scratch arrays belong to one search at a time; a newer search makes an unfinished one start over
function begin(ax, az, bx, bz, greed = 1.35) {
  build(); greed += Math.min(.5, Math.hypot(ax - bx, az - bz) / 300);
  const S = openNear(cell(ax, az), heightAt(ax, az), ax, az), T = openNear(cell(bx, bz), heightAt(bx, bz)), soft = grid[cell(bx, bz)] === 1; if (S !== T && !soft && sealed(T, S)) return null;
  hn = 0; run++; held = run; gs[S] = 0; from[S] = -1; seen[S] = run; hpush(S, 0); return { ax, az, bx, bz, greed, S, T, soft, own: soft ? solidAt(bx, bz, .02, true) : null, run, n: 0, end: S === T ? T : -1, done: S === T };
}
/** Search on for at most `budget` cells. true = finished (found or not), false = more to do, null = somebody took the arrays */
function grind(j, budget) {
  if (j.done) return true; if (held !== j.run) return null; const run = j.run, { T, bx, bz, soft, own, greed } = j, tx = T % N, tz = (T / N) | 0;
  // a target inside something solid (a crate, a trunk): any cell beside it will do, as long as no other wall is in between
  const beside = c => { const x = cx(c), z = cz(c), d = Math.hypot(x - bx, z - bz); if (d > 2 || Math.abs(hgt[c] - heightAt(bx, bz)) > 1) return false; for (let k = 1; k < 6; k++) { const s = solidAt(x + (bx - x) * k / 6, z + (bz - z) * k / 6, .05); if (s && s !== own) return false; } return true; };
  while (hn && j.n < 60000) {
    if (budget-- <= 0) return false; j.n++;
    const c = hpop(); if (shut[c] === run) continue; shut[c] = run; if (soft ? beside(c) : c === T) { j.end = c; break; } const x = c % N, z = (c / N) | 0;
    for (let k = 0; k < 8; k++) { const nx = x + D[k][0], nz = z + D[k][1]; if (nx < 0 || nz < 0 || nx >= N || nz >= N) continue; const j = nz * N + nx; if (shut[j] === run) continue; if (k > 3 && (!step(c, z * N + nx) || !step(c, nz * N + x))) continue; const w = step(c, j, k > 3); if (!w) continue; const q = gs[c] + w; if (seen[j] === run && gs[j] <= q) continue; seen[j] = run; gs[j] = q; from[j] = c; const dx = Math.abs(nx - tx), dz = Math.abs(nz - tz); hpush(j, q + (Math.max(dx, dz) + .414 * Math.min(dx, dz)) * greed); }
  }
  return j.done = true;
}
function finish({ ax, az, bx, bz, end }) {
  if (end < 0) return null; const raw = []; for (let c = end; c >= 0; c = from[c]) raw.push(c); raw.reverse();
  const pts = [{ x: ax, z: az }]; let i = 0; while (i < raw.length - 1) { const p = pts[pts.length - 1]; let j = i + 1; for (const o of [22, 14, 9, 6, 4, 2]) { const q = Math.min(raw.length - 1, i + o); if (q > j && clear(p.x, p.z, cx(raw[q]), cz(raw[q]), .42)) { j = q; break; } } const door = grid[raw[j]] === 2 ? solidAt(cx(raw[j]), cz(raw[j]), .38)?.door : undefined; i = j; pts.push(door ? { x: cx(raw[j]), z: cz(raw[j]), door } : { x: cx(raw[j]), z: cz(raw[j]) }); }
  if (!solidAt(bx, bz, .4) && Math.hypot(bx - cx(end), bz - cz(end)) < 1.5) pts.push({ x: bx, z: bz }); pts.shift(); return pts;
}
/** The next point to walk to, or null when there is no way. For walking every frame use steer(), it caches. */
export function path(x0, z0, x1, z1) { if (clear(x0, z0, x1, z1)) return { x: x1, z: z1 }; const p = route(x0, z0, x1, z1); return p && (p.find(q => q.door || Math.hypot(q.x - x0, q.z - z0) > .7) || p[p.length - 1]); }
export const reachable = (ax, az, bx, bz) => !!route(ax, az, bx, bz);
/** A random open spot within r of x,z that can be walked to from there */
export function near(x, z, r) { build(); for (let k = 0; k < 24; k++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r, X = cl(x + Math.sin(a) * d, -190, 190), Z = cl(z + Math.cos(a) * d, -190, 190), i = cell(X, Z); if (grid[i] === 0 && hgt[i] > WATER && (clear(x, z, X, Z) || k > 11 && route(x, z, X, Z))) return { x: X, z: Z }; } return { x, z }; }

// ---------- steering: one cached route per actor, a few new routes per second in total
const routes = new WeakMap(); let bank = 1, stamp = 0, job = null; const none = { x: 0, z: 0, door: null };
// While the hotel drifts, the grid still holds it where it last stood. People aboard are steered there, and the answer is a direction, so it holds here too.
const base = { x: 0, y: 0, z: 0 }; export const adrift = () => O.x !== base.x || O.z !== base.z;
/** hotel.js calls this when the hotel has sat down: both places are looked at again */
export function hotelSettled() { const c = (o) => refresh(55 + o.x, -130 + o.z, 40); const old = { ...base }; Object.assign(base, O); c(old); c(base); }
export function steer(a, tx, tz) {
  if (!adrift() || !overHotel(a.x, a.z)) return steerIn(a, tx, tz); const dx = O.x - base.x, dz = O.z - base.z, now = { ...O }, x = a.x, z = a.z; Object.assign(O, base); a.x -= dx; a.z -= dz;
  const v = steerIn(a, tx - dx, tz - dz); Object.assign(O, now); a.x = x; a.z = z; return v;
}
/** Direction (unit x,z) for actor a to walk now to reach tx,tz. 0,0 = arrived or no way. door = id of a shut door right in front. */
function steerIn(a, tx, tz) {
  build(); const dx = tx - a.x, dz = tz - a.z, d = Math.hypot(dx, dz); if (d < .25) return none; const t = performance.now(); let r = routes.get(a); if (!r) routes.set(a, r = { p: null, i: 0, tx: 1e9, tz: 1e9, at: -1e9, v: -1, cl: 0, clT: -1e9, x: a.x, z: a.z, moved: t, qt: t, qi: -1, qd: 0 });
  if (t - r.clT > 180) { r.clT = t; r.cl = d < 26 && clear(a.x, a.z, tx, tz, (a.r || .45) * .9); if (Math.hypot(a.x - r.x, a.z - r.z) > .5) { r.x = a.x; r.z = a.z; r.moved = t; } }
  if (r.cl) r.qt = t; if (r.cl) return { x: dx / d, z: dz / d, door: null };
  if (t !== stamp) { stamp = t; bank = Math.min(1, bank + .2); if (job) { const g = grind(job, 2200); if (g === null) { job.r.at = -1e9; job = null; } else if (g) { const q = job.r; q.p = finish(job); q.i = 0; q.at = q.p ? t : t + 2500; q.v = version; q.moved = q.qt = t; q.qi = -1; job = null; } } } // a long search is spread over several frames; one at a time
  const drift = Math.hypot(tx - r.tx, tz - r.tz), stale = !r.p || drift > Math.max(1.5, d * .15) || (r.v !== version && t - r.at > 1500) || t - r.moved > 1800 || t - r.qt > 2000; // qt: when we last got nearer to the next point
  if (stale && !job && t - r.at > 350 && bank >= 1) { bank = 0; r.tx = tx; r.tz = tz; job = begin(a.x, a.z, tx, tz); if (job) job.r = r; else { r.p = null; r.at = t + 2500; } }
  if (!r.p) return none; while (r.i < r.p.length - 1 && Math.hypot(r.p[r.i].x - a.x, r.p[r.i].z - a.z) < .7) r.i++;
  const q = r.p[r.i]; if (!q) return none; let x = q.x - a.x, z = q.z - a.z; const l = Math.hypot(x, z) || 1; if (r.qi !== r.i || l < r.qd - .25) { r.qi = r.i; r.qd = l; r.qt = t; }
  if (t - r.moved > 900) { const w = (Math.floor(t / 500) % 2 ? 1 : -1) * 1.15, X = x; x = X * Math.cos(w) - z * Math.sin(w); z = X * Math.sin(w) + z * Math.cos(w); } // wedged on a corner: shuffle
  return { x: x / l, z: z / l, door: q.door && l < 2.4 ? q.door : null };
}

for (const s of mapSolids()) addSolid(s);
export function init() { build(); import('./wrecks.js').then(w => w.init()).catch(e => console.error('wrecks.js', e)); } // the 100 ms belong behind the title, not in the first fight
