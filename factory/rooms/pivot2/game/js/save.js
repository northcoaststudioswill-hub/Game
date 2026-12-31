// Saves, time away, live upkeep. Owner: castellan. localStorage only: one key, the whole world, plain JSON.
import { G, W, now, on, emit, MY_PLOT, POI } from './state.js';
import * as base from './base.js';
import { settle, upkeep, hoursLeft, HOUR } from './away.js';
import * as people from './people.js';

const KEY = 'lastcall.v1', WINDOW = 'lastcall.window', EVERY = 5, me = Math.random().toString(36).slice(2);
const SELF = ['name', 'look', 'plot', 'inv', 'hot', 'weapon', 'hp', 'maxHp', 'stam', 'food', 'cold', 'bed', 'wear', 'mag', 'x', 'z', 'yaw', 'baseId'], NODE = ['hp', 'back'];
/** For the screen you read when you come back: {ms, lines: [{t, s}], hours}. ms is 0 on a first visit. */
export const away = { ms: 0, lines: [], hours: Infinity };
export let fresh = true;
let t = 0, minute = 0, lost = false, last = 0, awake = false;    // awake: everybody is back in place, so writing is safe

const pick = (o, keys) => Object.fromEntries(keys.filter((k) => o[k] !== undefined && typeof o[k] !== 'function').map((k) => [k, o[k]]));
const plain = (v) => JSON.parse(JSON.stringify(v));
export function snapshot() {
  const nodes = {}; for (const id in W.nodes) { const n = W.nodes[id]; if (n.hp < n.maxHp || n.back) nodes[id] = pick(n, NODE); }
  return { v: 1, at: now(), W: { ...plain({ ...W, nodes: undefined }), nodes }, me: G.player && pick(G.player, SELF), bots: bots.snapshot?.() || null, flags: { ...G.flags } };
}
export function write() {
  if (lost || !awake || G.mode === 'title' || !G.player || G.player.inv === undefined) return false;
  try { localStorage.setItem(KEY, JSON.stringify(snapshot())); return true; } catch { return false; }
}
export function wipe() { lost = true; try { localStorage.removeItem(KEY); } catch { /* nothing to remove */ } }
/** Something of value just changed hands: write within the second instead of within five. */
const soon = () => { t = Math.min(t, .6); };

const ok = (n, d) => (Number.isFinite(n) ? n : d);
function clean(d) {                                          // a damaged save loses the damaged part, not the game
  const out = { ...W, ...d, nodes: W.nodes, pieces: {}, boxes: {}, log: Array.isArray(d.log) ? d.log.slice(-60) : [], ferry: { ...W.ferry, ...d.ferry } };
  for (const [id, p] of Object.entries(d.pieces || {})) if (p && base.PIECES[p.k] && [p.x, p.y, p.z, p.hp].every(Number.isFinite) && p.hp > 0) out.pieces[id] = { ...p, id, r: ok(p.r, 0) & 3, tier: Math.min(2, Math.max(0, ok(p.tier, 0))) };
  for (const [id, b] of Object.entries(d.boxes || {})) if (b && [b.x, b.z].every(Number.isFinite)) out.boxes[id] = { ...b, id, inv: Object.fromEntries(Object.entries(b.inv || {}).filter(([, n]) => n > 0 && Number.isFinite(n))) };
  out.seq = Math.max(ok(d.seq, 0), W.seq || 0, ...[...Object.keys(out.pieces), ...Object.keys(out.boxes)].map((s) => parseInt(s.replace(/^\D+/, ''), 10) || 0));
  return out;
}
let kept = null, bots = {};
/** First thing at boot, before anything reads W: puts the saved world in place. */
export function load() {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch { /* unreadable: a new world */ }
  if (!d || d.v !== 1 || !d.W || !d.me) return false;
  const w = clean(d.W); for (const k of Object.keys(w)) if (k !== 'nodes') W[k] = w[k];
  for (const id in d.W.nodes || {}) W.nodes[id] = pick(d.W.nodes[id], NODE);
  kept = d; fresh = false; return true;
}
/** You, back where you lay. At once, so nothing can start with an empty bag. */
function wake() {
  const d = kept, p = G.player; if (!d) return;
  Object.assign(p, pick(d.me, SELF)); p.plot = MY_PLOT; p.inv = { rock: 1, ...p.inv }; p.hot = Array.from({ length: 6 }, (_, i) => p.hot?.[i] || null); 
  if (!(ok(d.me.hp, 100) > 0)) { const s = p.bed || POI.shore || { x: 0, z: 140 }; Object.assign(p, { x: s.x, z: s.z, hp: p.maxHp, stam: 100, food: 60, cold: 0 }); }   // closed the tab dead: you wake like anybody else
  p._cx = p.x; p._cz = p.z; p.y = p.z > 0 ? 2 : p.y;   // or the first step sweeps you back to the beach you booted on
  G.flags = { ...G.flags, ...d.flags };
}
/** Then the time in between, once the bots are standing. */
function catchUp() {
  const p = G.player; if (!kept) return; const from = Math.min(ok(kept.at, now()), now());              // a clock set back is no time at all
  away.ms = now() - from; const who = { plot: p.plot, inv: p.inv, food: p.food, sheltered: base.sheltered(p) && !!base.claimAt(p.x, p.z) };
  if (away.ms > 5 * 60e3) { away.lines = settle(W, who, from, now(), rivals(), base.collapse, people); p.food = who.food; W.log.push(...away.lines); if (W.log.length > 60) W.log.splice(0, W.log.length - 60); base.redraw(); }
  else for (const f of upkeep(W, p.plot, from, now())) base.collapse(f.piece);
  away.hours = hoursLeft(W, p.plot); emit('loaded', { away });
}
const rivals = () => (G.bots || []).filter((b) => b.plot);
function curtain() {
  const d = document.createElement('div'), p = document.createElement('p'), b = document.createElement('button'); d.id = 'elsewhere'; p.textContent = 'You are playing in another window. That one keeps the save.'; b.textContent = 'Play here instead'; b.onclick = () => location.reload();
  d.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;background:rgba(18,40,48,.95);color:#f3ead2;font:600 22px "Barlow Condensed",sans-serif;text-align:center'; b.style.cssText = 'min-height:52px;padding:0 26px;border:0;background:#f0b43c;color:#122830;font:inherit;cursor:pointer';
  d.append(p, b); document.body.append(d); G.mode = 'menu'; b.focus();
}

export async function init() {
  wake(); base.redraw();
  bots = await import('./bots.js').catch(() => ({})); try { await bots.populate?.(kept?.bots?.length ? kept.bots : null); } catch (e) { console.error('bots', e); }
  catchUp(); awake = true;
  for (const e of ['placed', 'looted', 'stored', 'crafted', 'upgraded', 'rekeyed', 'pieceGone', 'rest']) on(e, soon);
  on('died', () => { t = Math.min(t, .05); });               // the pack is on the ground before you can close the tab
  const claim = () => { try { localStorage.setItem(WINDOW, me); } catch { /* private mode */ } }; claim();
  // One world, one window. A forgotten tab would keep saving an old pocket over the new one.
  addEventListener('storage', (e) => { if (e.key === WINDOW && e.newValue && e.newValue !== me && !lost) { lost = true; curtain(); } });
  addEventListener('pagehide', write); document.addEventListener('visibilitychange', () => { if (document.hidden) write(); });
  last = now();
}
export function update(dt) {
  if (G.mode === 'title' || lost) { last = now(); return; }
  if ((t -= dt) < 0) { t = EVERY; write(); }
  if ((minute += dt) < 30) return; minute = 0;
  const to = now(); for (const f of upkeep(W, G.player.plot, last, to)) { base.collapse(f.piece); emit('rotted', { piece: f.piece }); } last = to; away.hours = hoursLeft(W, G.player.plot);
}
export { HOUR };
// testers: __away(8) is what eight hours would have done
window.__away = (h = 8) => { const p = G.player, s = snapshot(); const back = h * HOUR; for (const o of Object.values(s.W.pieces)) o.at = (o.at || 0) - back; const lines = settle(W, { plot: p.plot, inv: p.inv, food: p.food, sheltered: base.sheltered(p) }, now() - back, now(), rivals(), base.collapse, people); Object.assign(away, { ms: back, lines, hours: hoursLeft(W, p.plot) }); base.redraw(); emit('loaded', { away }); return lines; };
