// tide.js (whitcomb): the clock everybody runs from. Low water, a horn, a wall of water from the south, high water, ebb.
// The shape of the surface is Tull's seashape.js; this file decides where the front is, how high the sea stands, where it carries you and where a house may come down.
import { G, W, emit, clamp } from './state.js';
import { sea, waterAt, level as flat0 } from './seashape.js';
import { groundAt } from './world-ground.js';
import { deckAt as hotelAt, overHotel, doorstep, VANS, FAIR, WRECKS } from './map.js';
import { act } from './links.js';
let grand = null; import('./hotel.js').then(m => { grand = m; }).catch(e => console.error('hotel.js', e));
let houses = () => []; import('./house.js').then(m => { houses = m.list; }).catch(() => {});

export const LOW = -1.15, HIGH = 6, SPRING = 9;                    // seabed is 0 to 1, the land 5 to 6, the lobby 6
export const LEN = { low: 150, horn: 25, wave: 14, high: 95, ebb: 20 }, ORDER = ['low', 'horn', 'wave', 'high', 'ebb'];
const FAR = 520, IN = 210, OUT = -215, WALL = 3.2;                 // z of the front when the horn starts, when it reaches the map, when it has crossed it
/** Where the colony gathers at each high water. Every fourth entry comes round again. The third is the spring tide, when the hotel comes to them. */
export const GATHER = [{ x: 0, z: 104 }, { x: -78, z: 100 }, { x: 34, z: 78 }, { x: 84, z: 116 }];
const state = () => W.tide ||= { name: 'horn', t: LEN.horn - 9, n: 1 };   // a new world wakes with nine seconds to run
export const isSpring = (n = state().n) => n % 3 === 0;
/** {name: low|horn|wave|high|ebb, left: seconds, n: which high water this is or will be, k: 0..1 through the phase} */
export function phase() { const s = state(); return { name: s.name, left: LEN[s.name] - s.t, n: s.n, k: clamp(s.t / LEN[s.name]) }; }
/** z of the wave front, or null when there is none to see */
export function front() { const s = state(); return s.name === 'horn' ? FAR + (IN - FAR) * s.t / LEN.horn : s.name === 'wave' ? IN + (OUT - IN) * s.t / LEN.wave : null; }
export { waterAt };
export const at = (x, z) => waterAt(x, z);
export const depth = (x, z) => waterAt(x, z) - groundAt(x, z);
export const flooded = () => { const n = state().name; return n === 'wave' || n === 'high' || n === 'ebb'; };
/** Seconds until the wall reaches this z, 0 once it has */
export function eta(z) { const s = state(); if (s.name === 'low') return LEN.low - s.t + LEN.horn + (IN - z) / 30; if (s.name === 'horn') return LEN.horn - s.t + (IN - z) / 30.4; if (s.name === 'wave') return Math.max(0, (front() - z) / 30.4); return 0; }

/** The sea's own push at x,z, metres a second. In the wave it throws you north; at high water it gathers everybody into one slow ring; on the ebb it lets go. */
export function current(x, z) {
  const s = state(); if (s.name === 'low' || s.name === 'horn') return { x: 0, z: 0 };
  if (s.name === 'wave') { const b = z - front(); return b < 0 ? { x: 0, z: 0 } : { x: 0, z: -5.5 * Math.exp(-b / 40) }; }
  const c = GATHER[(s.n - 1) % GATHER.length], dx = c.x - x, dz = c.z - z, d = Math.hypot(dx, dz) || 1, R = 24, k = s.name === 'ebb' ? .35 * (1 - s.t / LEN.ebb) : 1;
  const inn = clamp((d - R) * .075, -.7, 5.5) * k, round = .95 * clamp(d / R, .2, 1) * k; return { x: dx / d * inn - dz / d * round, z: dz / d * inn + dx / d * round };
}

const still = [...VANS.map(v => ({ x: v.x, z: v.z, r: 4 })), ...FAIR.booths.map(b => ({ x: b.x, z: b.z, r: 3 })), { x: FAIR.wheel.x, z: FAIR.wheel.z, r: 9 }, ...WRECKS.map(w => ({ x: w.x, z: w.z, r: w.r }))];
const flat = (x, z, r) => { let lo = 1e9, hi = -1e9; for (const a of [-r, 0, r]) for (const b of [-r, 0, r]) { const h = groundAt(x + a, z + b); lo = Math.min(lo, h); hi = Math.max(hi, h); } return { lo, hi }; };
/** Nearest place a house of half-width r can sit down: nearly flat, above the brine, off wrecks, clear of `taken` [{x,z}]. -> {x, z, y} */
export function land(x, z, taken = [], r = 5) {
  let best = null, bs = 1e9; for (let d = 0; d <= 60 && d < bs; d += 3) for (let i = 0, n = d ? Math.ceil(d * 1.4) : 1; i < n; i++) {
    const a = i / n * 6.283, X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d; if (Math.abs(X) > 184 || Z > 172 || Z < -176 || hotelAt(X, Z) > -50 || overHotel(X, Z, r + 1) || doorstep(X, Z, r + 1)) continue;
    if (still.some(s => Math.hypot(s.x - X, s.z - Z) < s.r + r + .8) || taken.some(t => Math.abs(t.x - X) < r * 2 + 2.5 && Math.abs(t.z - Z) < r * 2 + 2.5)) continue;
    const f = flat(X, Z, r); if (f.lo < -.5 || f.hi - f.lo > 1.5) continue; const s = d + (f.hi - f.lo) * 5; if (s < bs) { bs = s; best = { x: X, z: Z, y: f.hi }; }
  } return best || { x, z, y: groundAt(x, z) };
}

function enter(name) {
  const s = W.tide; s.name = name; s.t = 0;
  if (name === 'horn') emit('horn', { n: s.n, spring: isSpring() }); if (name === 'wave') emit('wave', { n: s.n }); if (name === 'high') { emit('high', { n: s.n }); }
  if (name === 'ebb') emit('ebb', { n: s.n }); if (name === 'low') { s.n++; emit('low', { n: s.n }); }
}
/** For tests: jump to the next phase, or to a named one */
export function skip(name) { let g = 0; do enter(ORDER[(ORDER.indexOf(state().name) + 1) % 5]); while (name && state().name !== name && g++ < 5); write(); return phase(); }
export let speed = 1; export const setSpeed = k => { speed = k; };  // tests may run the sea fast

/** Begin the clock at a phase, with `left` seconds of it to go */
export function start(name, left = LEN[name]) { const s = state(); s.name = name; s.t = LEN[name] - left; write(); }
export const level = () => sea.high;
export const depthAt = depth;
function write() {
  const s = state(), top = isSpring() ? SPRING : HIGH, f = front(); sea.dx = 0; sea.dz = -1; sea.low = LOW; sea.t = G.t;
  if (s.name === 'low') { sea.high = LOW; sea.front = -1e4; sea.wall = 0; } else if (f !== null) { sea.high = top; sea.front = -f; sea.wall = WALL; }
  else { const e = s.name === 'ebb' ? s.t / LEN.ebb : 0; sea.high = top + (LOW - top) * e * e * (3 - 2 * e); sea.front = 1e4; sea.wall = 0; }
  G.tide = s.name; G.water = sea.high;
}
const snapped = new Set();
function trunks() { // houses go through groves; the groves lose
  const H = houses(); for (const h of H) if (h.state === 'afloat' && Math.hypot(h.vx || 0, h.vz || 0) > .3) for (const n of act.nodesNear(h.x, h.z, 7.5)) if (n.kind === 'trunk' && n.hp > 0) { n.hp = 0; n.hitT = 1; n.fallYaw = Math.atan2(h.vx, h.vz); n.back = Date.now() + 8 * 60e3; emit('snap', { h, node: n }); }
}
let wait = 0, warned = false;
export function init() { state(); write(); G.waterAt = at; }
export function update(dt) {
  const s = state(); s.t += dt * speed; if (s.t >= LEN[s.name]) { const over = s.t - LEN[s.name]; enter(ORDER[(ORDER.indexOf(s.name) + 1) % 5]); W.tide.t = Math.min(over, 1); }
  write(); const q = W.tide; grand?.update(dt, q.name, clamp(q.t / LEN[q.name]), flat0, isSpring()); const p = G.player; if (p) { const e = eta(p.z); if (e < 4 && !warned && (G.tide === 'horn' || G.tide === 'wave')) { warned = true; emit('waveNear', { left: e }); } if (G.tide === 'high') warned = false; }
  if ((wait -= dt) < 0) { wait = .25; if (flooded()) trunks(); }
}
