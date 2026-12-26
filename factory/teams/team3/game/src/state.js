// okafor. The one shared state object, the event bus, and small helpers. No imports here, ever.
export const G = {
  mode: 'title',       // 'title' | 'play' | 'dead' | 'panel' (a menu is open; world keeps running, input does not reach the player)
  t: 0, dt: 0,         // game seconds (slowed by hit-stop), last step
  hitstop: 0,          // seconds left; main.js freezes actors while > 0
  player: null,        // Actor + player fields, made by player.js
  enemies: [],         // Actor[], made by enemies.js / bosses.js
  echoes: [],          // Actor[] faction 'echo', made by echoes.js
  peers: [],           // Actor[] faction 'peer', made by net.js
  shots: [],           // {id,kind,x,y,z,vx,vz,r,faction,ttl} made by combat.js, drawn by view.js
  drops: [],           // {id,x,z,scrap,coolant,mine} loose loot, player.js
  hittables: new Map(),// id -> {id,x,z,r,faction:'world'|'base',hit(dmg,src,move)} doors, nodes, walls, recorders
  interact: new Map(), // id -> {id,x,z,r,label:()=>string|'',act:()=>void,hold:0} contextual E button
  structures: new Map(),// id -> Structure (see DESIGN.md), base.js
  doors: new Map(),    // id -> Door, doors.js
  shrines: new Map(),  // id -> Shrine, shrines.js
  bossesDead: {},      // bossId -> ms timestamp of last kill, persist.js
  online: 0,           // other players in the room now
  cam: { x: 0, z: 0, shake: 0, zoom: 1 }, // x,z eased by main.js; view.js reads
  settings: { sound: 1, shake: 1, text: 1 },
};
const subs = new Map();
export const on = (name, fn) => { (subs.get(name) || subs.set(name, new Set()).get(name)).add(fn); return () => subs.get(name).delete(fn); };
export const emit = (name, data) => { for (const fn of subs.get(name) || []) { try { fn(data); } catch (e) { console.error('bus ' + name, e); } } };

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const num = (v, a, b, d = a) => Number.isFinite(v) ? clamp(v, a, b) : d; // for anything read from db or peers
export const lerp = (a, b, k) => a + (b - a) * k;
export const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const angTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z);
export const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
