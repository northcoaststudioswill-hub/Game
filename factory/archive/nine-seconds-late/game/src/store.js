// Between the game (G, bus) and the database (db.js). Streams nearby echoes in and out, mirrors doors and
// boss kills, and saves the player. Everything works on the local copy first.
import { G, on, emit, dist } from './state.js';
import { createDb, text } from './db.js';
import { serialize, restore, give } from './player.js';
import { addEcho, removeEcho } from './echoes.js';
import { setDoor } from './doors.js';
import { toast } from './hud.js';

export const db = createDb();
G.uid = db.pid();                     // rec.uid === G.uid means the echo is yours
G.world = { kills: {}, lastSeen: db.lastSeen, fresh: db.fresh };  // kills: bossId -> {t,name,n}, everybody's

const STREAM_IN = 46, STREAM_OUT = 60, STREAM_MAX = 10;
const HOUR = 3600e3;
const shown = new Map();              // echo id -> version shown
let timer = 0, ready = false, fromDb = false;

export function saveNow() {
  clearTimeout(timer); timer = 0;
  if (!ready || !G.player || G.elsewhere) return;
  const p = serialize();
  db.savePlayer({ ...p, bossesDead: { ...G.bossesDead }, salvaged: (G.salvaged || []).slice(0, 40) });
}
/** Cheap to call on every change; writes at most once a second. */
export function saveSoon() { if (!timer) timer = setTimeout(saveNow, 1000); }

/** Stores a fresh echo. Call it at the hit. */
export function putEcho(rec) {
  if (rec.sentry) return rec;
  const id = db.addEcho({ ...rec, name: rec.name || G.player?.name });
  const kept = db.echoes({ mineOnly: true }).find((e) => e.id === id); if (kept) { rec.scrap = kept.scrap; rec.coolant = kept.coolant; }
  rec.id = id; rec.uid = G.uid; shown.set(id, 1);
  queueMicrotask(saveNow);            // after the caller has emptied the pockets
  return rec;
}

const WHY = { taken: 'Somebody took it first', locked: 'Still theirs. Ten minutes from their death', busy: 'The recording is slipping. Try again', offline: 'No signal: only your own echoes answer' };
/** Resolves with the record if you won it, null if you did not. */
export async function takeEcho(id) {
  const r = await db.takeEcho(id);
  if (!r.ok) { toast(WHY[r.why]); if (r.why === 'taken') hide(id); else shown.delete(id); return null; }  // stream() puts it back if it still stands
  shown.delete(id);
  setTimeout(saveNow, 0);
  return r.rec;
}

/** For anything that moves scrap between pockets and the world: both halves reach the disk in the same breath. */
export function saveBoth() { saveNow(); db.flush(); }

function hide(id) { if (shown.delete(id)) removeEcho(id); }

/** Nearest echoes only: your own first, then strangers. */
function stream() {
  if (!ready || !G.player) return;
  const list = db.echoes().map((e) => ({ e, d: dist(e, G.player) }));
  const live = new Set(list.map((o) => o.e.id));
  for (const id of [...shown.keys()]) if (!live.has(id)) hide(id);
  const want = list.filter((o) => o.d < (shown.has(o.e.id) ? STREAM_OUT : STREAM_IN)).sort((a, b) => (b.e.mine - a.e.mine) || a.d - b.d).slice(0, STREAM_MAX);
  const keep = new Set(want.map((o) => o.e.id));
  for (const id of [...shown.keys()]) if (!keep.has(id)) hide(id);
  for (const { e } of want) if (!shown.has(e.id)) { shown.set(e.id, 1); addEcho({ ...e, s: e.s.slice() }); }
}

const NAMES = ['Teague', 'Maro', 'Velda', 'Hask', 'Corrie', 'Isko', 'Benning', 'Ruta', 'Ansel', 'Dray', 'Oona', 'Pell', 'Kesh', 'Lorne', 'Sabir', 'Wick'];
const callsign = (id) => { const h = hash(id); return `${NAMES[h % 16]} ${10 + (h >>> 8) % 90}`; };

// ---------- doors: Stitchers weld whatever has stood open too long. A pure function of the clock, so every
// client agrees and nobody has to be online for it. Boss gates stay open.
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const weldAfter = (id) => (8 + hash(id) % 9) * HOUR;
function applyDoor(id) {
  const d = db.door(id); if (!d) return;
  if (d.open && !/^g\d|gate/i.test(id) && Date.now() - d.t > weldAfter(id)) { db.setDoor(id, false, '', 'stitch', d.t + weldAfter(id)); return; }  // comes back through the listener
  setDoor(id, { open: d.open, by: d.how === 'stitch' ? 'a Stitcher' : d.name, v: d.v });
}
function applyBoss(id) { const b = db.boss(id); if (b) G.world.kills[id] = b; }

function applyAll() {
  for (const id of db.doorIds()) applyDoor(id);
  for (const id of db.bossIds()) applyBoss(id);
  stream();
}

function load(player) {
  if (!player) return;
  restore(player);
  G.salvaged = Array.isArray(player.salvaged) ? player.salvaged.map((s) => text(s, 24)).slice(0, 40) : [];
  if (player.bossesDead && typeof player.bossesDead === 'object') for (const [k, t] of Object.entries(player.bossesDead)) if (Number.isFinite(t)) G.bossesDead[text(k, 24)] = Math.min(t, Date.now());
}

function elsewhere() {
  const d = document.createElement('div'); d.className = 'c-else'; const p = document.createElement('p'), b = document.createElement('button');
  p.textContent = 'You opened this in another window. That one is saving now.'; b.textContent = 'Play here instead'; b.onclick = () => location.reload();
  d.append(p, b); document.body.append(d); G.mode = 'panel'; b.focus();
}

/** Call once, after the player and the map exist. Local state is in place when this returns; the shared world joins later. */
export function initStore() {
  if (ready) return Promise.resolve();
  try { load(db.player()); } catch (e) { console.error('save could not be read', e); }
  ready = true;
  if (!G.player.name) G.player.name = callsign(G.uid);
  db.on('echoes', () => stream());
  db.on('doors', ({ id }) => applyDoor(id));
  db.on('bosses', ({ id, remote }) => { applyBoss(id); if (remote && fromDb) toast(`${G.world.kills[id]?.name || 'Somebody'} brought down ${id}`); });
  db.on('save', ({ player }) => { G.uid = db.pid(); load(player); toast('Your file caught up from another device'); emit('store:swapped'); });
  db.on('synced', (k) => { if (k === 'echoes' || k === 'gifts') emit('store:news', db.news(db.lastSeen || Date.now(), 5)); });
  db.on('paid', ({ scrap, coolant }) => { give({ scrap, coolant }); saveNow(); if (scrap || coolant) toast(`Late payment: ${scrap} scrap`); });
  db.settleClaims();
  applyAll();
  on('player:died', () => queueMicrotask(saveNow));
  on('player:respawn', saveSoon); on('rest', saveSoon); on('enemy:died', saveSoon); on('echo:taken', saveSoon); on('structure:built', saveSoon);
  on('door:opened', ({ id, by }) => { db.setDoor(id, true, by && by !== G.uid ? by : G.player?.name); saveSoon(); });
  on('boss:died', ({ id }) => { G.bossesDead[id] = Date.now(); db.killBoss(id, G.player?.name); saveNow(); });
  setInterval(stream, 1000); setInterval(saveSoon, 10000);
  // One player, one window. A forgotten tab would keep saving an old pocket over the new one.
  const KEY = 'nsl.window' + (new URLSearchParams(location.search).get('uid') || ''), mine = Math.random().toString(36).slice(2);
  const claim = () => { try { localStorage.setItem(KEY, mine); } catch { /* private mode: nothing to protect */ } };
  claim(); on('game:start', claim);
  addEventListener('storage', (e) => { if (e.key === KEY && e.newValue && e.newValue !== mine && !G.elsewhere) { G.elsewhere = true; elsewhere(); } });
  const bye = () => { if (!G.elsewhere) saveBoth(); };
  addEventListener('pagehide', bye);
  document.addEventListener('visibilitychange', () => { if (document.hidden) bye(); });
  const joined = db.connect().then((ok) => { if (ok) { G.uid = db.pid(); emit('store:online'); setTimeout(() => { fromDb = true; }, 4000); } });
  joined.catch(() => {});
  return Promise.resolve();
}
