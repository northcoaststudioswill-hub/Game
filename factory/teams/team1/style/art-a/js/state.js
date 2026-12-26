// Shared state, constants and events. Owner: marchetti. Everyone may read; ask before adding fields.
// G is this machine's runtime. W is the world: plain JSON, saved whole, and the thing a server would own later.
export const WORLD = 200;               // playable area is x,z in [-200, 200], metres
// main.js overwrites POI and PLOTS from Whitcomb's map.js at boot, so read them inside functions, never at import time.
// No imports here: everything imports state.js.
export const POI = {
  shore: { x: 0, z: 140, r: 14 }, pad: { x: 120, z: 95, r: 16 }, funfair: { x: -105, z: 20, r: 22 }, mast: { x: 0, z: 0, r: 16 }, hotel: { x: 55, z: -120, r: 45 },
  yard: { x: 120, z: 95, r: 22 }, arena: { x: 55, z: -120, r: 26 }, lamps: [],   // HOMING's names, going away
};
export const PLOTS = [                   // where the seven bots settle; n is what their key tags say
  { n: 3, x: -44, z: 122 }, { n: 7, x: 52, z: 120 }, { n: 9, x: -120, z: 92 }, { n: 11, x: 118, z: 28 }, { n: 16, x: 40, z: -40 }, { n: 21, x: -128, z: -30 }, { n: 28, x: 110, z: -90 },
];
export const MY_PLOT = 14;

export const G = {
  scene: null, camera: null, renderer: null,
  mode: 'title',            // 'title' | 'play' | 'dead' | 'menu' | 'cine'.  'menu' = bag open, the world keeps running
  t: 0, hitstop: 0, shake: 0,
  day: 0, night: 0,         // 0..1 time of day, 0..1 darkness
  touch: false, quality: 1, // quality 1 high, 0 low (main.js lowers it when frames are slow)
  player: null, enemies: [], bots: [], walkers: [],
  building: '',             // piece kind while a ghost is up, else ''
  ferry: 'away',            // 'away' | 'horn' | 'down', see event.js; W.ferry.next is the clock of the next landing
  flags: {},                // saved one-time flags
  hearth: null, level: { hp: 0, stam: 0, dmg: 0 }, weapon: 'rock', owned: [],   // left over from HOMING; not for new code
};
export const newWorld = (t) => ({ v: 1, born: t, t, seq: 1, pieces: {}, boxes: {}, nodes: {}, ferry: { next: t + 5 * 60e3 }, log: [] });
export let W = newWorld(Date.now());
export const setWorld = (w) => { W = w; };
export const nid = (p) => p + (W.seq++).toString(36);
export const note = (s, t = Date.now()) => { W.log.push({ t, s }); if (W.log.length > 60) W.log.splice(0, W.log.length - 60); };

export const now = () => Date.now();
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);   // yaw 0 faces +z, forward = (sin yaw, cos yaw)
export const DAY_MS = 20 * 60 * 1000;                              // one day = 20 real minutes
export const dayAt = (ms) => (((ms - W.born) / DAY_MS + 0.08) % 1 + 1) % 1;   // a new world starts in the morning; night is about 0.70..0.97

const subs = {};
export const on = (ev, fn) => { (subs[ev] ||= []).push(fn); };
export const emit = (ev, data) => { for (const fn of subs[ev] || []) { try { fn(data); } catch (e) { console.error(ev, e); } } };
