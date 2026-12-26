// Owner: Fitzgerald. The local save. The shared copy (net.js) follows it; the game never waits for either.
import { G } from './state.js';
import { readBase } from './settle.js';
const KEY = 'longnoon.v1';
export const fresh = () => ({
  v: 1, pid: 'p' + Math.random().toString(36).slice(2, 12), name: '', glass: 0, bone: 0, lockGlass: 0,
  head: 'sickle', heads: ['sickle'], flasks: 3, maxFlasks: 3, lvl: { vigor: 0, wind: 0, edge: 0 },
  well: 'w1', wells: [], debts: [], buried: 0, stripped: 0, lastDeath: null, seen: {}, drop: null,
  nodes: {}, cairns: [], base: null, bosses: {}, played: 0, savedAt: 0, lastSeen: Date.now(),
});
const num = (v, a, b, d) => (Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
/** Any object in, a save the game can run on out. */
export function readSave(raw) {
  const f = fresh(), s = { ...f, ...(raw && typeof raw === 'object' ? raw : {}) };
  for (const k of ['glass', 'bone', 'lockGlass', 'buried', 'stripped', 'played']) s[k] = Math.floor(num(s[k], 0, 1e6, 0));
  s.maxFlasks = num(s.maxFlasks, 1, 9, 3); s.flasks = num(s.flasks, 0, s.maxFlasks, 3);
  s.lvl = { ...f.lvl, ...(s.lvl || {}) };
  for (const k of ['vigor', 'wind', 'edge']) s.lvl[k] = Math.floor(num(s.lvl[k], 0, 40, 0));
  for (const k of ['heads', 'wells', 'debts', 'cairns']) if (!Array.isArray(s[k])) s[k] = f[k];
  for (const k of ['seen', 'nodes', 'bosses']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.debts = s.debts.filter((d) => d?.id && d.name && Number.isFinite(d.at)); s.cairns = s.cairns.slice(-20);
  if (!s.heads.includes(s.head)) s.head = s.heads[0] || 'sickle';
  s.base = readBase(s.base, Date.now());
  s.lastSeen = num(s.lastSeen, 0, Date.now(), Date.now());
  return s;
}
export function loadSave() {
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch { /* no storage: play on, unsaved */ }
  G.save = readSave(raw); G.firstRun = !raw;
  addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveNow(); });
  return G.save;
}
let timer = 0;
export function saveNow() {
  clearTimeout(timer); timer = 0;
  if (!G.save || G.wiped) return;
  G.save.savedAt = G.save.lastSeen = Date.now();
  if (G.save.base) G.save.base.seenAt = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(G.save)); } catch { /* full or forbidden */ }
}
export function touchSave() { if (!timer) timer = setTimeout(saveNow, 400); }
export function wipeSave() { G.wiped = true; try { localStorage.removeItem(KEY); } catch { /* nothing to wipe */ } location.reload(); }
