// Shared state, constants, event bus, small maths. Owner: Doyle.
export const C = {
  WALK: 4.3, SPRINT: 6.2, ROLL_TIME: 0.52, ROLL_DIST: 4.1, IFRAME: [0.04, 0.36],
  STAM: 100, STAM_REGEN: 42, SUN_REGEN: 0.35, BURN_FILL: 14, BURN_EMPTY: 3, BURN_DPS: 4,
};
export const G = {
  t: 0, dt: 0, now: Date.now(), mode: 'title', slow: 0, shake: 0,
  sun: { dx: 1, dy: 0, reach: 1.67, glare: 0, msToGlare: 0 },
  cam: null, player: null, enemies: [], bodies: [], drops: [], shots: [], structures: [], peers: [],
  input: null, save: null, net: { online: false, id: null, name: '' }, ui: { panel: null, buildType: null, prompt: '' },
};
const subs = {};
export const on = (n, f) => { (subs[n] ||= []).push(f); };
export const emit = (n, d) => { for (const f of subs[n] || []) { try { f(d); } catch (e) { console.error(n, e); } } };

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t);
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const angTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const turn = (a, b, max) => a + clamp(angDiff(a, b), -max, max);
export function rng(seed) { let a = seed | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
let n = 0; export const uid = p => p + (++n).toString(36) + Math.random().toString(36).slice(2, 7);

// Camera in metres; paint.js owns projection. zoom 1 = the painter's default, shake in pixels.
G.cam = { x: 0, y: 0, zoom: 1, shake: 0 };

// What people read on screen. Code ids never change.
export const NAMES = { gleaner: 'Picker', glint: 'Reflector', sexton: 'Hauler', tick: 'Mite', parasol: 'The Parasol', lamplighter: 'The Heliostat', sickle: 'Arc cutter', hook: 'Mag-hook', maul: 'Breaching hammer', sun: 'The sun' };
