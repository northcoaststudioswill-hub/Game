// Saves. localStorage every few seconds, the private db copy less often. Owner: marchetti.
import { G, now, on, emit, POI } from './state.js';
import * as build from './build.js';
import * as husks from './husks.js';
import * as net from './net.js';
import * as survival from './survival.js';
import { elapse, fuelAt } from './away.js';

const KEY = 'homing.save.1';
let raw = null, t = 0, dbT = 25, started = false;
export let log = [], away = { ms: 0, lines: [] };

export function init() {
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { raw = null; }
  if (raw?.uid) G.uid = raw.uid; else G.uid = 'p' + Math.random().toString(36).slice(2, 10);
  G.name = net.nameFor(G.uid);
  if (raw) apply(raw);
  on('identity', (id) => { G.localUid = G.uid; G.uid = id; G.name = net.nameFor(id); for (const h of husks.mine) h.owner = id; build.dirty.base = husks.dirty.husks = true; });
  on('online', async (db) => {
    try { const s = await db.doc(`data/users/${G.uid}/save`).get(); if (s.exists && G.mode === 'title' && (s.data().at || 0) > (raw?.at || 0)) { raw = structuredClone(s.data()); apply(raw); emit('reloaded', {}); } } catch { /* stay local */ }
  });
  on('kills', (k) => {                                        // somebody dealt with one of mine
    for (const h of [...husks.mine]) if (k[h.id]) {
      if (G.mode === 'title') { if (raw) apply(raw); emit('reloaded', {}); } else { husks.forget(h.id); note(`${k[h.id].name} put your body down and kept most of what it carried`); emit('huskTaken', k[h.id]); }
    }
  });
  addEventListener('pagehide', write); document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });
}
export function note(s) { log.push({ t: now(), s }); if (log.length > 40) log.splice(0, log.length - 40); }

function apply(d) {
  try {
    const base = net.cleanBase(d.base), list = (Array.isArray(d.husks) ? d.husks : []).map((h) => net.cleanHusk(h, String(h.id), G.uid)).filter(Boolean);
    const r = elapse(base, list, now(), net.kills);
    log = (Array.isArray(d.log) ? d.log : []).slice(-40).filter((l) => l && Number.isFinite(l.t) && typeof l.s === 'string');
    away = { ms: now() - (d.at || now()), lines: r.log }; log.push(...r.log);
    build.setBase(r.base); husks.setMine(r.husks); build.dirty.base = !!r.base;
    Object.assign(G, { scrap: +d.scrap || 0, cells: +d.cells || 0, owned: Array.isArray(d.owned) && d.owned.length ? d.owned : ['cutter'], level: { hp: 0, stam: 0, dmg: 0, ...d.level }, flags: { ...d.flags }, gateUntil: 0 });
    survival.setWeapon(G.owned.includes(d.weapon) ? d.weapon : 'cutter'); if (d.gateUntil > now()) net.openGate(d.gateUntil);
    if (Number.isFinite(d.x)) { G.player.x = d.x; G.player.z = d.z; } G.savedPos = Number.isFinite(d.x);
    for (const k in G.flags) if (k.startsWith('lamp_')) survival.setLamp(k.slice(5));
    for (const n of survival.nodes) if (d.nodes?.[n.i] > now()) { n.left = 0; n.back = d.nodes[n.i]; n.v.setLeft(0); }
    G.cold = 0; survival.applyLevels(true);
    if (d.habits) Object.assign(G.player.habits, d.habits);
  } catch (e) { console.warn('save could not be read', e); }
}
export function snapshot() {
  const b = build.base, p = G.player, t = now();
  return { v: 1, uid: G.localUid || G.uid, at: t, base: b && { x: b.x, z: b.z, fuel: fuelAt(b, t), at: t, pieces: b.pieces }, husks: husks.mine, scrap: G.scrap, cells: G.cells, weapon: G.weapon, owned: G.owned, level: G.level, flags: G.flags, gateUntil: G.gateUntil,
    x: p.x, z: p.z, habits: p.habits, log, nodes: Object.fromEntries(survival.nodes.filter((n) => !n.left).map((n) => [n.i, n.back])) };
}
export function write() { if (G.mode === 'title' || G.mode === 'dead' || !G.flags.started) return; try { localStorage.setItem(KEY, JSON.stringify(snapshot())); } catch { /* private mode */ } }
export function wipe() { try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } }
export function update(dt) {
  if (G.mode === 'title') return;
  if ((t -= dt) < 0) { t = 3; write(); }
  if (net.live.db && (dbT -= dt) < 0) { dbT = 25; net.live.db.doc(`data/users/${G.uid}/save`).set(snapshot()).catch(() => {}); }
}
