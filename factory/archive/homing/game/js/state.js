// Shared state, constants and events. Owner: marchetti. Everyone may read; ask before adding fields.
export const WORLD = 200;               // playable area is x,z in [-200, 200], metres
export const POI = {                    // fixed places, shared by world art, enemies and onboarding
  pod:       { x: 0,   z: 160, r: 6 },  // player wakes here, facing -z (towards the Mast)
  firstHome: { x: 8,   z: 132, r: 10 }, // suggested first hearth site: keep flat and empty
  yard:      { x: 72,  z: 74,  r: 28 }, // the Ferryman's arena
  mast:      { x: 0,   z: 0,   r: 16 }, // the 600 m Homing Mast
  arena:     { x: -60, z: -120, r: 26 },// The First Home (boss 2), behind the gate
  gate:      { x: -48, z: -88, r: 5 },  // opened for everyone by killing the Ferryman
  lamps: [{ id: 'yard', x: 40, z: 104, r: 3 }, { id: 'mast', x: -24, z: 22, r: 3 }, { id: 'gate', x: -34, z: -70, r: 3 }],
};
export const WEAPONS = ['cutter', 'maul', 'pike'];

export const G = {
  scene: null, camera: null, renderer: null,
  mode: 'title',            // 'title' | 'play' | 'dead' | 'cine' | 'menu'  (cine and dead: story.js owns the camera)
  t: 0,                     // local game seconds, slowed by hit-stop. Never used in synced clocks.
  hitstop: 0,               // seconds left; main.js slows dt while > 0. combat.js sets it.
  shake: 0,                 // set by fx.shake, read by camera.js
  day: 0, night: 0,         // 0..1 time of day from the wall clock; 0..1 darkness
  touch: false, quality: 1, // quality 1 high, 0 low (main.js lowers it when frames are slow)
  player: null,             // actor, see DESIGN.md. Set by player.js
  enemies: [],              // hostile actors: drifters, bosses, husks that are awake
  walkers: [],              // actors that are drawn but not fought: walking husks, other players
  hearth: null,             // {x,z,fuel,max} or null. Owned by build.js
  scrap: 0, cells: 0,       // carried; the husk takes them
  weapon: 'cutter', owned: ['cutter'], level: { hp: 0, stam: 0, dmg: 0 },
  uid: 'local', name: 'Stranger',
  building: false,          // a ghost piece is up; input.js turns light/heavy into place/next
  cold: 0,                  // 0..1, survival.js
  gateUntil: 0,             // clock when the First Home's gate shuts again
  lastDead: null,           // {weapon, habits, name}: the last player to die in the world
  flags: {},                // saved one-time flags: firstDeath, ...
};

export const now = () => Date.now();
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const yawTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);   // yaw 0 faces +z, forward = (sin yaw, cos yaw)
export const DAY_MS = 24 * 60 * 1000;                              // one day = 24 real minutes, same for everyone
export const dayAt = (ms) => (ms % DAY_MS) / DAY_MS;               // night is about 0.70..0.97

const subs = {};
export const on = (ev, fn) => { (subs[ev] ||= []).push(fn); };
export const emit = (ev, data) => { for (const fn of subs[ev] || []) { try { fn(data); } catch (e) { console.error(ev, e); } } };
