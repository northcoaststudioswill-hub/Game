// Shared state, constants and events. Owner: marchetti. No imports: everything imports this.
// G is this machine's runtime. W is the world: plain JSON, saved whole, and the thing a server would own later.
export const WORLD = 90;                  // the sea is x,z in [-90, 90]; one unit is seven metres
export const CUBE = 0.8;                  // a room, everywhere
export const SOCKETS = ['roof', 'crown', 'back', 'shoulderL', 'shoulderR', 'chest', 'hipL', 'hipR', 'armL', 'armR'];
export const HIPS = [2, 2.7, 3.5], CAP = [4, 7, 10];    // by legs tier: body height, and how many rooms the legs will carry
export const G = {
  scene: null, camera: null, renderer: null,
  mode: 'title',            // 'title' | 'play' | 'dead' | 'menu' | 'cine'
  t: 0, hitstop: 0, shake: 0, day: 0.3, night: 0, touch: false, quality: 1, preset: 0, gfx: 0, fov: 60,
  player: null, bots: [], enemies: [], walkers: [], boss: null,       // enemies = bots + boss, what combat may hit
  building: '', flags: {}, water: 0.2,                                 // water: height of the surface now
};
export const newWorld = (t) => ({ v: 1, born: t, t, seq: 1, buildings: {}, loose: {}, trunks: {}, log: [], flags: {} });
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
export const DAY_MS = 12 * 60 * 1000;                              // one day = 12 real minutes; the tide comes with the night
export const dayAt = (ms) => (((ms - W.born) / DAY_MS + 0.15) % 1 + 1) % 1;

const subs = {};
export const on = (ev, fn) => { (subs[ev] ||= []).push(fn); };
export const emit = (ev, data) => { for (const fn of subs[ev] || []) { try { fn(data); } catch (e) { console.error(ev, e); } } };
