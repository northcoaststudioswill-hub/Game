// The save and what happened while you were gone. Owner: marchetti. localStorage only; the world goes in whole.
import { G, W, setWorld, now, on, note, SOCKETS, DAY_MS } from './state.js';
import { build, ROOM } from './town.js';
const KEY = 'no-fixed-address.1', FIELDS = ['id', 'name', 'no', 'x', 'z', 'yaw', 'rooms', 'legs', 'oil', 'timber', 'steel', 'hp', 'felled', 'home', 'cast'];
let raw = null, t = 0, ready = false; export let away = null;
const pack = (a) => Object.fromEntries(FIELDS.filter((k) => a[k] !== undefined).map((k) => [k, a[k]]));

/** Runs before anything reads W. */
export function load() {
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { raw = null; }
  if (raw?.W?.v === 1 && raw.W.buildings) { setWorld(raw.W); for (const id in W.loose) { delete W.loose[id].fly; } } else { raw = null; build(); }
}
/** Runs when the player and the bots exist. */
export function init() {
  ready = true; if (raw) { Object.assign(G.player, raw.you); G.player.hp = Math.max(40, G.player.hp); G.flags = { ...raw.flags }; for (const b of raw.bots || []) { const a = G.bots.find((q) => q.id === b.id); if (a) Object.assign(a, b); } catchUp(raw.at); }
  on('felled', write); on('worn', soon); addEventListener('pagehide', write); document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });
}
const soon = () => { t = Math.min(t, 1); };
/** Hours away: the oil burned, the tide took what hung low, and a neighbour may have helped themselves. */
function catchUp(at) {
  const ms = now() - at, h = ms / 3600e3; away = { ms, lines: [] }; if (ms < 10 * 60e3) return; const p = G.player, say = (s, f) => { const when = at + ms * f; away.lines.push({ t: when, s }); W.log.push({ t: when, s }); };
  const nights = Math.floor(ms / DAY_MS); if (nights) say(`The tide came up ${nights === 1 ? 'once' : nights > 40 ? 'more often than anybody counted' : nights + ' times'}`, 0.1);
  const lasts = p.oil / 25; p.oil = Math.max(0, p.oil - h * 25); if (!p.oil && lasts < h) say('Your lights went out', Math.min(0.95, lasts / h));
  const low = ['hipL', 'hipR'].filter((s) => p.rooms[s] && p.legs < 1); if (nights && low.length) { for (const s of low) delete p.rooms[s]; say(low.length > 1 ? 'The water took both rooms off your hips' : 'The water took the room off your hip', 0.3); }
  const seat = SOCKETS.filter((s) => p.rooms[s]), who = G.bots[Math.floor(at / 1000) % Math.max(1, G.bots.length)]; if (h > 3 && !p.oil && seat.length > 2 && who) { const s = seat[Math.floor(at / 7000) % seat.length], r = p.rooms[s]; delete p.rooms[s]; const free = SOCKETS.find((q) => !who.rooms[q]); if (free) { r.from = 'You'; who.rooms[free] = r; } say(`${who.name}, number ${who.no}, found you dark and took your ${ROOM[r.type].name.toLowerCase()}. They are wearing it`, 0.7); }
}
export function write() { if (!ready || !G.flags.started) return; try { localStorage.setItem(KEY, JSON.stringify({ at: now(), W, you: pack(G.player), bots: G.bots.map(pack), flags: G.flags })); } catch { /* private window or full */ } }
export function wipe() { ready = false; try { localStorage.removeItem(KEY); } catch { /* nothing there */ } }
export function update(dt) { if (G.mode === 'title') return; if ((t -= dt) < 0) { t = 8; write(); } }
