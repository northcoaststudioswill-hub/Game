// The shared world: other people's bases, husks, bodies and the gate. Owner: marchetti.
// One writer per document, so last-writer-wins can never lose anything. Everything read from others is checked.
import { G, now, clamp, dist, damp, angDiff, on, emit } from './state.js';
import { heightAt, addSolid, removeSolid, setGate } from './world.js';
import { makePiece } from './props.js';
import { mount, unmount } from './build.js';
import * as build from './build.js';
import * as husks from './husks.js';
import * as hud from './hud.js';
import { elapse, HP } from './away.js';

export const live = { db: null, room: null };
const bases = new Map(), foreign = new Map(), killed = {}, peers = new Map();
export const kills = killed;
let sendT = 0, writeT = 0, writing = false, lastSent = '';
const num = (v, lo, hi, d = 0) => (Number.isFinite(v) ? clamp(v, lo, hi) : d);
const text = (v, n = 24) => (typeof v === 'string' ? v.replace(/[^\p{L}\p{N} '.-]/gu, '').slice(0, n) : '') || 'A stranger';
const HULLS = ['Tern', 'Petrel', 'Skua', 'Dunlin', 'Shearwater', 'Fulmar', 'Gannet', 'Plover', 'Kittiwake', 'Cormorant', 'Avocet', 'Curlew'];
export const nameFor = (id) => { let h = 7; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `${HULLS[h % HULLS.length]} ${10 + (h >>> 8) % 90}`; };

export function cleanHusk(r, id, owner) {
  if (!r || typeof r !== 'object' || !Number.isFinite(r.t0)) return null;
  const h = r.habits && typeof r.habits === 'object' ? r.habits : {}, habits = {}; for (const k of Object.keys(h).slice(0, 12)) if (/^\w{1,16}$/.test(k) && k !== '__proto__') habits[k] = num(h[k], 0, 1e4);
  return { id, owner, name: text(r.name), weapon: ['cutter', 'maul', 'pike'].includes(r.weapon) ? r.weapon : 'cutter', habits, scrap: num(r.scrap, 0, 5000), cells: num(r.cells, 0, 500), frac: num(r.frac, 0, 1, 1),
    maxHp: num(r.maxHp, 20, 200, 60), hp: num(r.hp, 1, 200, 60), x0: num(r.x0, -200, 200), z0: num(r.z0, -200, 200), x1: num(r.x1, -200, 200), z1: num(r.z1, -200, 200), t0: num(r.t0, 0, now() + 20e3), broke: num(r.broke, 0, 9), sat: r.sat ? 1 : 0 };
}
export function cleanBase(d) {
  if (!d || !Number.isFinite(d.x) || !Number.isFinite(d.z) || !Array.isArray(d.pieces)) return null;
  const pieces = d.pieces.slice(0, 160).filter((p) => p && Object.hasOwn(HP, p.k) && p.k !== 'hearth' && Number.isFinite(p.x) && Number.isFinite(p.z) && Math.hypot(p.x - d.x, p.z - d.z) < 26)
    .map((p, i) => ({ i: num(p.i, 0, 1e6, i), k: p.k, x: p.x, z: p.z, r: num(p.r, 0, 3) | 0, hp: num(p.hp, 0, HP[p.k], HP[p.k]) }));
  return { x: num(d.x, -200, 200), z: num(d.z, -200, 200), fuel: num(d.fuel, 0, 100), at: num(d.at, 0, now(), now()), pieces };
}

export async function init() {
  G.name = nameFor(G.uid);
  on('playerDied', () => live.room?.emit('death', { x: +G.player.x.toFixed(1), z: +G.player.z.toFixed(1) }).catch(() => {}));
  on('bossDied', ({ id }) => { if (id === 'ferryman') { openGate(now() + 24 * 3600e3, true); live.db?.doc('world/gate').set({ until: G.gateUntil, by: G.name }).catch(() => {}); } });
  if (!window.claude?.use) return;
  const get = (n) => window.claude.use(n).catch(() => null);
  get('user').then(async (u) => { const id = u && await u.id().catch(() => null); if (id) emit('identity', String(id).replace(/[^\w-]/g, '').slice(0, 64)); get('db').then(startDb); get('room').then(startRoom); });
}
export function openGate(until, fresh) { if (!Number.isFinite(until)) return; G.gateUntil = Math.min(until, now() + 24 * 3600e3); setGate(G.gateUntil > now()); if (fresh) emit('gate', {}); }

function startDb(db) {
  if (!db) return; live.db = db;
  const quiet = () => {};
  db.collection('bases').limit(60).onSnapshot((s) => { for (const c of s.docChanges()) setForeignBase(c.doc.id, c.type === 'removed' ? null : c.doc.data()); }, quiet);
  db.collection('husks').limit(60).onSnapshot((s) => { for (const c of s.docChanges()) if (c.doc.id !== G.uid) { const l = c.type === 'removed' ? [] : c.doc.data().list; foreign.set(c.doc.id, (Array.isArray(l) ? l : []).slice(0, 3).map((r) => r && typeof r.id === 'string' && /^[\w-]{3,90}$/.test(r.id) ? cleanHusk(r, r.id, c.doc.id) : null).filter(Boolean)); } }, quiet);
  db.collection('kills').orderBy('t', 'desc').limit(100).onSnapshot((s) => { for (const c of s.docChanges()) if (c.type !== 'removed') { const d = c.doc.data(); killed[c.doc.id] = { name: text(d.name), t: num(d.t, 0, now(), now()) }; } emit('kills', killed); }, quiet);
  db.doc('world/gate').onSnapshot((s) => { if (s.exists) { const d = s.data(); if (num(d.until, 0, 9e15) > G.gateUntil) { const shut = G.gateUntil < now(); openGate(num(d.until, 0, 9e15)); if (shut && G.gateUntil > now() && G.mode === 'play') hud.toast(`${text(d.by)} brought down the Ferryman. The gate is open.`, 5); } } }, quiet);
  db.doc('world/last').onSnapshot((s) => { if (s.exists) { const h = cleanHusk({ ...s.data(), t0: 0 }, 'last', ''); if (h) G.lastDead = { weapon: h.weapon, habits: h.habits, name: h.name }; } }, quiet);
  emit('online', db);
}
function setForeignBase(id, d) {
  const old = bases.get(id); if (old) { old.ms.forEach(unmount); old.hearth?.root.removeFromParent(); if (old.solid) removeSolid(old.solid); bases.delete(id); }
  const b = id !== G.uid && cleanBase(d); if (b) bases.set(id, { id, b, name: text(d.name), ms: [], hearth: null, solid: null, shown: null });
}
// Neighbours appear when they are near and not on top of your own ground. Their wear is computed from the clock.
function showBases() {
  for (const e of bases.values()) {
    const want = dist(e.b, G.player) < 130 && !(build.base && dist(e.b, build.base) < 28);
    if (want && !e.shown) {
      const s = elapse(e.b, foreign.get(e.id) || [], now(), killed).base, y = heightAt(s.x, s.z); e.shown = s;
      e.ms = s.pieces.map((p) => mount(p, y)); e.hearth = makePiece('hearth'); e.hearth.root.position.set(s.x, y, s.z); G.scene.add(e.hearth.root); e.hearth.setLit(s.fuel > 0); e.solid = addSolid({ x: s.x, z: s.z, r: 0.8 });
    } else if (!want && e.shown) { e.ms.forEach(unmount); e.hearth.root.removeFromParent(); removeSolid(e.solid); e.ms = []; e.shown = null; }
  }
}
export function warmBase(p, r) { for (const e of bases.values()) if (e.shown?.fuel > 0 && dist(e.shown, p) < r) return e; return null; }
export function* strangers() { for (const [, l] of foreign) for (const h of l) if (!killed[h.id] && Math.hypot((h.x0 + h.x1) / 2 - G.player.x, (h.z0 + h.z1) / 2 - G.player.z) < 140) yield h; }
export async function closeHusk(id, own) {      // resolves true if I was first
  if (!live.db) return true; killed[id] = { name: G.name, t: now() };
  if (own) return true;                          // my own list is rewritten without it
  try { const d = live.db.doc('kills/' + id), a = await d.acquire({ holder: G.uid, ttlMs: 600000 }); if (!a.acquired || (await d.get()).exists) return false; await d.set({ name: G.name, by: G.uid, t: now() }); live.room?.emit('huskdown', { id }).catch(() => {}); return true; } catch { return true; }
}

function startRoom(room) {
  if (!room) return; live.room = room;
  room.onPeers(({ peers: list }) => {
    const seen = new Set();
    for (const q of list) {
      if (q.sameTab || q.isMe) continue; const s = q.presence; if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.z)) continue; seen.add(q.peer);
      let a = peers.get(q.peer);
      if (!a) { a = { kind: 'peer', x: num(s.x, -200, 200), y: 0, z: num(s.z, -200, 200), yaw: 0, pose: 'idle', p: 0, weapon: 'cutter', flash: 0, hp: 100, maxHp: 100, name: text(s.n) }; peers.set(q.peer, a); G.walkers.push(a); if (G.mode === 'play') hud.toast(`${a.name} is out here too`); }
      a.to = { x: num(s.x, -200, 200), z: num(s.z, -200, 200), yaw: num(s.r, -100, 100) }; a.pose = /^[a-z0-9.]{2,16}$/.test(s.a) ? s.a : 'idle'; a.np = num(s.p, 0, 1); a.weapon = ['cutter', 'maul', 'pike'].includes(s.w) ? s.w : 'cutter';
    }
    for (const [k, a] of peers) if (!seen.has(k)) { peers.delete(k); const i = G.walkers.indexOf(a); if (i >= 0) G.walkers.splice(i, 1); }
  });
  room.on('death', (m) => { if (m.sameTab || G.mode !== 'play') return; hud.toast('Somebody fell. Their body is getting up.'); });
}
export const peerList = () => [...peers.values()];

let showT = 0;
export function update(dt) {
  for (const a of peers.values()) if (a.to) { a.x = damp(a.x, a.to.x, 12, dt); a.z = damp(a.z, a.to.z, 12, dt); a.yaw += angDiff(a.yaw, a.to.yaw) * Math.min(1, dt * 12); a.y = heightAt(a.x, a.z); a.p += angDiff(a.p * 6.283, a.np * 6.283) / 6.283 * Math.min(1, dt * 14); a.p = clamp(a.p); }
  if ((showT -= dt) < 0) { showT = 1; showBases(); if (G.gateUntil && G.gateUntil < now()) { G.gateUntil = 0; setGate(false); } }
  if (live.room && G.mode !== 'title' && (sendT -= dt) < 0) {
    sendT = 0.1; const p = G.player, s = { x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: +p.yaw.toFixed(2), a: p.pose, p: +p.p.toFixed(2), w: G.weapon, n: G.name }, j = JSON.stringify(s);
    if (j !== lastSent) { lastSent = j; live.room.presence(s).catch(() => {}); }
  }
  if (live.db && (writeT -= dt) < 0) { writeT = 2; flush(); }
}
export async function flush() {
  if (!live.db || writing || G.mode === 'title') return; writing = true;
  try {
    if (build.dirty.base) { build.dirty.base = false; const b = build.base; if (b) await live.db.doc('bases/' + G.uid).set({ name: G.name, x: b.x, z: b.z, fuel: b.fuel, at: b.at, pieces: b.pieces.map((p) => ({ ...p, hp: Math.round(p.hp) })) }); }
    else if (husks.dirty.husks) { husks.dirty.husks = false; await live.db.doc('husks/' + G.uid).set({ list: husks.mine.map(({ rec, ...h }) => h) }); }
  } catch { build.dirty.base = husks.dirty.husks = true; writeT = 6; }
  writing = false;
}
export function reportDeath(rec) { live.db?.doc('world/last').set({ weapon: rec.weapon, habits: rec.habits, name: rec.name, t: now() }).catch(() => {}); }
