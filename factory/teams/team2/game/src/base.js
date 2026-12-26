// Owner: Fitzgerald. Your ground, live: walls in the world, the build ghost, and the hours you were away.
// The arithmetic is in settle.js; this file only joins it to the game.
import { G, on, emit } from './state.js';
import { MAP, solids } from './map.js';
import { setCaster, removeCaster } from './shade.js';
import { take } from './input.js';
import { sfx } from './sound.js';
import * as paint from './paint.js';
import * as S from './settle.js';
import { statement, headline } from './ledger.js';
import { settleHistory, HOMES, OLD_CAIRNS } from './history.js';
import { touchSave } from './save.js';
import * as net from './net.js';

export const TYPES = ['screen', 'awning', 'locker'];
let clock = 0, before = null;
export const statics = (x, y) => MAP.props.filter((p) => p.solid !== false && Math.hypot(p.x - x, p.y - y) < 20).map((p) => ({ x: p.x, y: p.y, w: p.w, d: p.d, r: p.r, rot: p.rot || 0, h: p.h }));
export const myStatics = () => { const b = G.save.base; return b ? statics(b.x, b.y) : []; };
export const hasBase = () => !!G.save.base?.structs.length;
const syncDebts = () => { if (G.save.base) G.save.base.debts = G.save.debts; };

// ------------------------------------------------------------------ walls in the world
const cast = new Set();
export function rebuild() {
  const list = [];
  for (const h of HOMES) if (h.structs) list.push(...h.structs);
  const put = (b, mine) => { for (const s of b.structs) list.push({ id: (mine ? 'me' : b.owner) + ':' + s.id, sid: s.id, type: s.kind, x: s.x, y: s.y, rot: s.rot, hp: S.fromU(s.u), max: S.KINDS[s.kind].hp, by: b.owner, byName: b.name, mine, plot: b.owner }); };
  for (const b of net.plots()) put(b, false);
  if (hasBase()) put(G.save.base, true);
  G.cairns = [...OLD_CAIRNS, ...net.cairns()];
  solids.length = 0;
  const now = new Set();
  for (const s of list) {
    const k = S.KINDS[s.type]; Object.assign(s, { w: k.w, d: k.d, h: k.h, z0: k.z0 });
    setCaster('b:' + s.id, { x: s.x, y: s.y, w: k.w, d: k.d, rot: s.rot, h: k.h, z0: k.z0 }); now.add('b:' + s.id);
    if (!k.z0) solids.push({ id: s.id, x: s.x, y: s.y, w: k.w, d: k.d, rot: s.rot });
  }
  for (const c of G.cairns) { setCaster('c:' + c.id, { x: c.x, y: c.y, r: 0.42, h: 1.1, ts: 0.4 }); now.add('c:' + c.id); }
  for (const id of cast) if (!now.has(id)) removeCaster(id);
  cast.clear(); for (const id of now) cast.add(id);
  G.structures = list;
}

// ------------------------------------------------------------------ time
/** Runs once at boot and again whenever the shared world tells us what strangers did while we were gone. */
function comeBack(events = []) {
  const now = Date.now(), from = before.t;
  before.debts = before.debts0;
  const { base, log } = S.settle(before, now, { statics: statics(before.x, before.y), events });
  G.save.base = base; G.save.debts = base.debts;
  if (now - from > 10 * 60000 || log.length) G.report = { ...statement(log, { from, now, debts: base.debts }), left: base.structs.length, had: before.structs.length, headline: headline(log, { away: now - from, left: base.structs.length, had: before.structs.length, debts: base.debts }) };
  rebuild(); touchSave(); emit('report', G.report);
}
export function initBase() {
  G.report = null; settleHistory();
  if (G.save.base) { before = structuredClone(G.save.base); before.debts0 = structuredClone(G.save.debts); comeBack(); }
  else { rebuild(); const away = Date.now() - G.save.lastSeen; if (away > 3600000 && G.save.played > 30) G.awayLine = headline([], { away, debts: G.save.debts }); }
  on('strangers', (events) => {
    if (!G.save.base) return;
    // Heard within a minute of arriving and nothing built since: replay the whole absence in true order.
    if (before && before.n === G.save.base.n && G.t < 60 && !before.touched) return comeBack(events);
    live(events);
  });
  for (const n of ['place', 'broke', 'fed', 'strip']) on(n, () => { if (before) before.touched = true; });
  on('world', rebuild);
  // the same life, picked up on another device: the hours still have to be paid for
  on('newsave', () => { if (!G.save.base) return rebuild(); before = structuredClone(G.save.base); before.debts0 = structuredClone(G.save.debts); comeBack(); });
}
function live(events = []) {
  if (!G.save.base) return;
  syncDebts();
  const { base, log } = S.settle(G.save.base, Date.now(), { statics: myStatics(), events, raids: false });
  G.save.base = base; G.save.debts = base.debts;
  tell(log);
}
function tell(log) {
  if (!log.length) return;
  for (const e of log) {
    if (e.k === 'fell') { const s = G.structures.find((q) => q.mine && q.sid === e.id); if (s) { paint.burst('land', s.x, s.y, { z: 1 }); sfx('heavyhit'); emit('broke', { s, by: e.by }); } }
    if (e.k === 'fed') emit('say', `${e.by} put ${e.bone} composite in your locker`);
    if (e.k === 'mended') emit('say', `${e.by} mended your ${e.kind}`);
    if (e.k === 'paid') emit('say', `${e.by} settled with ${e.name} for you`);
    if (e.k === 'empty') emit('say', 'Your locker is out of composite. The walls are bleaching');
    if (e.k === 'fell' && e.why === 'sun') emit('say', `Your ${e.kind} bleached through`);
    if (e.why === 'stranger') emit('say', `${e.by} is breaking your ${e.kind}`);
  }
  rebuild(); touchSave(); net.publish();
}

// ------------------------------------------------------------------ hands
export function damageStructure(id, dmg, by = 'Someone') {
  const s = G.structures.find((q) => q.id === id);
  if (!s) return false;
  paint.burst('dust', s.x, s.y, { z: 1.2 }); emit('wallhit', { s, dmg, by });
  if (s.mine) {
    live(); const { base, log } = S.hitWall(G.save.base, s.sid, dmg, by, Date.now());
    G.save.base = base; if (log.some((e) => e.k === 'fell')) tell(log); else { rebuild(); touchSave(); }
  } else if (s.plot) net.act(s.plot, 'hit', { sid: s.sid, dmg });
  return true;
}
export function mendWall(s) {
  if (G.save.bone < 1 || s.hp >= s.max - 0.5) return false;
  G.save.bone -= 1; paint.burst('mend', s.x, s.y, { z: 1 }); sfx('build');
  if (s.mine) { live(); G.save.base = S.mend(G.save.base, s.sid); net.publish(); } else if (s.home) s.hp = Math.min(s.max, s.hp + 35); else net.act(s.plot, 'mend', { sid: s.sid });
  rebuild(); touchSave(); return true;
}
export function feedLocker(n) {
  live(); const r = S.feed(G.save.base, G.save, n); G.save.base = r.base;
  if (r.took) { sfx('build'); emit('fed', r.took); touchSave(); net.publish(); }
  return r.took;
}
const around = () => ({ statics: statics(G.player.x, G.player.y), plots: net.plots(), keepClear: [...MAP.wells.map((w) => ({ x: w.x, y: w.y, r: 4 })), ...Object.values(MAP.arenas).map((a) => ({ x: a.x, y: a.y, r: a.r + 3 }))] });
export function tryPlace() {
  const g = G.ui.ghost;
  if (!g) return false;
  if (g.why === 'Clear the ground first') { emit('say', g.why); return false; }
  if (G.save.base) live();
  const r = S.place(G.save.base, g.type, g.x, g.y, g.rot, G.save, { now: Date.now(), owner: net.myId(), name: G.save.name || 'You', ...around() });
  if (!r.ok) { sfx('no'); emit('say', r.why); return false; }
  G.save.base = r.base; syncDebts(); rebuild(); touchSave(); net.publish();
  sfx('build'); paint.burst('land', g.x, g.y, { z: 0 }); emit('place', { s: G.structures.find((s) => s.mine && s.sid === r.struct.id) });
  if (g.type === 'locker') G.ui.buildType = 'screen';
  return true;
}
function updateGhost() {
  const p = G.player, type = G.ui.buildType;
  if (!type) { G.ui.ghost = null; return; }
  const k = S.KINDS[type], far = type === 'awning' ? 2.3 : 1.7, a = Math.round(p.face / (Math.PI / 8)) * (Math.PI / 8);
  const x = p.x + Math.cos(a) * far, y = p.y + Math.sin(a) * far, rot = a + Math.PI / 2;
  const why = G.enemies.some((e) => !e.dead && Math.hypot(e.x - x, e.y - y) < 1.6) ? 'Clear the ground first' : S.whyNot(G.save.base, type, x, y, rot, G.save, around());
  G.ui.ghost = { type, x, y, rot, w: k.w, d: k.d, h: k.h, z0: k.z0, ok: !why, why };
}
/** B walks through what you can raise and then puts the tools away. */
export function cycleBuild() {
  const list = hasBase() ? TYPES : ['locker'], i = list.indexOf(G.ui.buildType);
  G.ui.buildType = i + 1 < list.length && !(list[i + 1] === 'locker' && G.save.base?.structs.some((s) => s.kind === 'locker')) ? list[i + 1] : null;
}
export function updateBase(dt) {
  if (G.mode !== 'play') { G.ui.ghost = null; return; }
  if (take('build')) cycleBuild();
  if (take('back')) G.ui.buildType = null;
  updateGhost();
  clock += dt;
  if (clock > 5) { clock = 0; if (hasBase()) { live(); for (const s of G.structures) if (s.mine) { const q = G.save.base.structs.find((o) => o.id === s.sid); if (q) s.hp = S.fromU(q.u); } } }
}
/** For testers: pretend `h` hours pass with the page shut. */
export function away(h) {
  const ms = h * S.HOUR, b = G.save.base; if (!b) return null;
  b.t -= ms; b.seenAt = b.t; b.lossDay = 0; for (const d of G.save.debts) d.at -= ms;
  before = structuredClone(b); before.debts0 = structuredClone(G.save.debts); comeBack(); return G.report;
}
