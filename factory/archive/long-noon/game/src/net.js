// Owner: Fitzgerald. The shared world: other people's walls, graves, last shadows, bosses, and who is here now.
// Every service is optional and late. Nothing waits for it, and everything read from it is checked.
import { G, on, emit, uid, lerp, angDiff, clamp } from './state.js';
import { settle, readBase } from './settle.js';
import { nameFor, shortName } from './ledger.js';
import { touchSave, saveNow, readSave } from './save.js';

const C = { plots: 'lnplots', acts: 'lnacts', cairns: 'lncairns', stains: 'lnstains', bosses: 'lnbosses', habits: 'lnhabits' };
const BOSS_REST = 20 * 3600000;
let db = null, room = null;
const seenPlots = new Map(), seenCairns = new Map(), seenStains = new Map(), habits = new Map(), peers = new Map(), acts = new Map();

const text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, n);
const num = (v, a, b) => (Number.isFinite(v) ? clamp(v, a, b) : null);
export const myId = () => G.net.id || G.save.pid;
export const plots = () => [...seenPlots.values()];
export function cairns() { const m = new Map(seenCairns); for (const c of G.save.cairns) m.set(c.id, c); return [...m.values()]; }
export const habitsOf = (boss) => [...habits.values()].filter((h) => h.boss === boss).sort((a, b) => b.at - a.at);
/** When this boss fell, if it is still down for everyone. {at, by} or null. */
export function bossDown(kind) { const b = G.save.bosses[kind]; return b && Date.now() - b.at < BOSS_REST ? b : null; }

// ------------------------------------------------------------------ writing: one queue, one write at a time
const queue = new Map(); let busy = false, rest = 0;
function write(path, body) { if (db) { queue.delete(path); queue.set(path, body); } }
async function drain() {
  if (busy || !db || !queue.size || performance.now() < rest) return;
  busy = true; const [path, body] = queue.entries().next().value; queue.delete(path);
  try { const d = db.doc(path); if (body === null) await d.delete(); else await d.set(body); rest = performance.now() + 700; }
  catch (e) { const slow = e?.code === 'resource_exhausted' || e?.code === 'unavailable'; rest = performance.now() + (slow ? 6000 : 1500); if (slow && !queue.has(path)) queue.set(path, body); }
  busy = false;
}
let pubAt = 0, cloudAt = 0, cloudSaved = 0;
export function publish() { pubAt ||= performance.now() + 2500; }
/** Do something to a stranger's ground. Their page applies it, in order, whenever they next look. */
const blows = new Map(); let blowAt = 0; // swings are gathered and written once, never one by one
export function act(plot, kind, data = {}) {
  if (kind === 'hit' && !data.sum) {
    const k = plot + '|' + data.sid; blows.set(k, (blows.get(k) || 0) + data.dmg); blowAt ||= performance.now() + 2500; preview(plot, { id: uid('v'), kind, t: Date.now(), name: G.save.name, ...data }); return;
  }
  const { sum, ...rest } = data; data = rest;
  const ev = { plot, kind, name: G.save.name, by: myId(), t: Date.now(), ...data };
  const id = uid('a'); write(C.acts + '/' + id, ev);
  if (!sum) preview(plot, { ...ev, id });
}
function preview(plot, ev) { const b = seenPlots.get(plot); if (b) { seenPlots.set(plot, settle(b, Date.now(), { events: [ev] }).base); emit('world'); } }
/** A stranger's ground as it stands now: their last word, plus everything done to it since. */
function viewPlots() {
  seenPlots.clear(); const now = Date.now();
  for (const b of rawPlots.values()) { const v = settle(b, now, { events: foreign.filter((a) => a.plot === b.owner) }).base; if (v.structs.length) seenPlots.set(b.owner, v); }
  emit('world');
}
export function addCairn(c) {
  const mine = { ...c, id: 'c' + myId().slice(0, 40).replace(/[^\w-]/g, '') + '-' + (G.save.buried % 12), at: Date.now(), byName: G.save.name };
  G.save.cairns = [...G.save.cairns.filter((q) => q.id !== mine.id), mine].slice(-12);
  write(C.cairns + '/' + mine.id, { x: mine.x, y: mine.y, name: mine.name, byName: mine.byName, at: mine.at }); emit('world'); touchSave();
}
const stainPath = () => C.stains + '/' + myId();
export function setStain(d) { write(stainPath(), d ? { x: d.x, y: d.y, glass: d.glass, name: G.save.name, killer: d.by, at: Date.now() } : null); }
export function teach(boss, habit) { write(C.habits + '/' + boss + '-' + myId(), { boss, habit, name: G.save.name, at: Date.now() }); }
export function bossFell(kind) { const b = { at: Date.now(), by: G.save.name }; G.save.bosses[kind] = b; write(C.bosses + '/' + kind, b); touchSave(); }
export function bossHit(kind, dmg) { try { room?.emit('boss', { kind, dmg: Math.round(dmg) }); } catch { /* alone, then */ } }
export function emote(n) { try { room?.emit('emote', { n }); } catch { /* alone, then */ } }

// ------------------------------------------------------------------ reading
function watch(col, fn, { by, n }) {
  try {
    db.collection(col).orderBy(by, 'desc').limit(n).onSnapshot((s) => { try { fn(s.docs); } catch (e) { console.warn(col, e); } }, () => {});
  } catch (e) { console.warn('cannot watch', col, e?.code); }
}
const rawPlots = new Map(); let foreign = [];
function readAct(d) { const a = d.data(), now = Date.now(); return { id: d.id, plot: text(a.plot, 80), t: num(a.t, 0, now) ?? now, kind: text(a.kind, 8), name: text(a.name, 20), sid: text(a.sid, 16), debt: text(a.debt, 24), bone: num(a.bone, 0, 10) ?? 0, dmg: num(a.dmg, 0, 60) ?? 0 }; }
function subscribe() {
  const now = () => Date.now(), me = myId();
  watch(C.plots, (docs) => {
    rawPlots.clear();
    for (const d of docs) { const b = readBase({ ...d.data(), owner: d.id }, now()); if (b && b.owner !== me && b.structs.length) rawPlots.set(b.owner, b); }
    viewPlots();
  }, { by: 't', n: 40 });
  watch(C.acts, (docs) => { foreign = docs.map(readAct).filter((a) => a.plot !== me); viewPlots(); }, { by: 't', n: 100 });
  watch(C.cairns, (docs) => {
    seenCairns.clear();
    for (const d of docs) { const c = d.data(), x = num(c.x, -500, 500), y = num(c.y, -500, 500); if (x !== null && y !== null) seenCairns.set(d.id, { id: d.id, x, y, name: text(c.name, 28), byName: text(c.byName, 20) }); }
    emit('world');
  }, { by: 'at', n: 60 });
  watch(C.stains, (docs) => {
    seenStains.clear();
    for (const d of docs) { const c = d.data(), x = num(c.x, -500, 500), y = num(c.y, -500, 500); if (d.id !== me && x !== null && y !== null) seenStains.set(d.id, { id: 'st' + d.id, x, y, glass: num(c.glass, 0, 1e6) || 0, bone: 0, owner: text(c.name, 20), killer: text(c.killer, 28), mine: false }); }
    G.drops = G.drops.filter((q) => q.mine).concat([...seenStains.values()]);
  }, { by: 'at', n: 30 });
  watch(C.habits, (docs) => { habits.clear(); for (const d of docs) { const h = d.data(); habits.set(d.id, { boss: text(h.boss, 16), habit: text(h.habit, 16), name: text(h.name, 20), at: num(h.at, 0, 9e15) || 0 }); } }, { by: 'at', n: 30 });
  watch(C.bosses, (docs) => {
    for (const d of docs) { const b = d.data(), at = num(b.at, 0, now()); if (at && at > (G.save.bosses[d.id]?.at || 0)) { G.save.bosses[d.id] = { at, by: text(b.by, 20) }; emit('bossnews', { kind: d.id, by: text(b.by, 20) }); } }
  }, { by: 'at', n: 6 });
  try {
    db.collection(C.acts).where('plot', '==', me).limit(60).onSnapshot((s) => {
      const list = [];
      for (const d of s.docs) { if (acts.has(d.id)) continue; acts.set(d.id, 1); list.push(readAct(d)); }
      if (!list.length) return;
      emit('strangers', list); saveNow(); publish();
      for (const a of list) write(C.acts + '/' + a.id, null);
    }, () => {});
  } catch { /* nobody can reach us; fine */ }
}
async function cloudSave() {
  if (!G.net.id) return;
  try {
    const d = await db.doc('data/users/' + G.net.id + '/save').get(); if (!d.exists) return;
    const s = readSave(structuredClone(d.data()));
    // Another device has gone further and this one has barely begun: take that life up instead.
    if (s.savedAt > (G.bootSave || 0) + 5000 && s.played > G.save.played) { G.save = s; emit('newsave'); emit('world'); }
  } catch { /* first visit, or not allowed */ }
}

// ------------------------------------------------------------------ people
function onPeers({ peers: list }) {
  const live = new Set();
  for (const q of list || []) {
    if (q.isMe && q.sameTab || q.sameTab) continue;
    const s = q.presence || {}, x = num(s.x, -500, 500), y = num(s.y, -500, 500); if (x === null || y === null) continue;
    live.add(q.peer); let a = peers.get(q.peer);
    if (!a) { a = { id: 'peer' + q.peer, kind: 'player', peer: q.peer, x, y, vx: 0, vy: 0, face: 0, r: 0.4, h: 1.8, flash: 0, burn: 0, shade: true, seed: 2, max: 100, act: 'idle', t: 0, p: 0, ph: null }; peers.set(q.peer, a); emit('say', `${text(s.n, 20) || 'Someone'} is out here too`); }
    const did = ['idle', 'run', 'roll', 'attack', 'flask', 'hurt', 'stagger', 'dead', 'rest', 'gather'].includes(s.a) ? s.a : 'idle';
    if (did !== a.act || s.k !== a.k) { a.t = 0; a.act = did; a.k = s.k; }
    Object.assign(a, { tx: x, ty: y, tf: num(s.f, -100, 100) ?? 0, ph: ['tell', 'active', 'recover'].includes(s.ph) ? s.ph : null, p: num(s.p, 0, 1) ?? 0, hp: num(s.hp, 0, 1e4) ?? 100, burn: num(s.b, 0, 1) ?? 0, head: text(s.w, 8), name: text(s.n, 20), move: s.m === 'heavy' ? 'heavy' : 'light' });
  }
  for (const k of peers.keys()) if (!live.has(k)) peers.delete(k);
  G.peers = [...peers.values()];
}
export function initNet() {
  G.bootSave = G.save.savedAt; if (!G.save.name) G.save.name = shortName(nameFor(G.save.pid));
  G.net.name = G.save.name;
  on('newsave', () => { G.net.name = G.save.name; });
  const use = window.claude?.use; if (!use) return;
  const get = (n) => Promise.resolve().then(() => window.claude.use(n)).catch(() => null);
  (async () => {
    const user = await get('user'); try { const id = await user?.id(); if (id) { G.net.id = text(id, 80); if (G.save.base) G.save.base.owner = G.net.id; } } catch { /* a stranger to the system too */ }
    db = await get('db'); if (db) { G.net.online = true; await cloudSave(); subscribe(); publish(); emit('online'); }
  })();
  (async () => {
    room = await get('room'); if (!room) return;
    room.onPeers(onPeers);
    room.on('boss', (m) => { if (!m.sameTab && m.data) emit('peerhit', { kind: text(m.data.kind, 16), dmg: num(m.data.dmg, 0, 400) ?? 0, peer: m.peer }); });
    room.on('emote', (m) => { const a = !m.sameTab && peers.get(m.peer); if (a) { a.emote = text(m.data?.n, 8); a.emoteT = 2; } });
  })();
}
let sent = 0, last = '';
export function updateNet(dt) {
  const t = performance.now();
  if (G.mode === 'play') G.save.played += dt;
  for (const a of G.peers) { const f = 1 - Math.exp(-12 * dt); a.vx = (a.tx - a.x) * 12; a.vy = (a.ty - a.y) * 12; if (Math.hypot(a.tx - a.x, a.ty - a.y) > 6) { a.x = a.tx; a.y = a.ty; } a.x = lerp(a.x, a.tx, f); a.y = lerp(a.y, a.ty, f); a.face += angDiff(a.face, a.tf) * f; a.t += dt; if (a.emoteT > 0) a.emoteT -= dt; }
  if (room && t > sent && G.mode !== 'title') {
    const p = G.player, s = { x: +p.x.toFixed(2), y: +p.y.toFixed(2), f: +p.face.toFixed(2), a: p.act, ph: p.ph, p: +(p.p || 0).toFixed(2), k: p.combo, m: p.move, hp: Math.ceil(p.hp), b: +p.burn.toFixed(1), w: G.save.head, n: G.save.name }, j = JSON.stringify(s);
    if (j !== last) { last = j; try { room.presence(s); } catch { /* gone; onPeers will say so */ } } sent = t + 90;
  }
  if (!db) return;
  if (blowAt && t > blowAt) { blowAt = 0; for (const [k, dmg] of blows) { const [plot, sid] = k.split('|'); act(plot, 'hit', { sid, dmg: Math.min(60, dmg), sum: true }); } blows.clear(); }
  if (pubAt && t > pubAt) { pubAt = 0; if (G.save.base) write(C.plots + '/' + myId(), structuredClone({ ...G.save.base, owner: myId(), name: G.save.name, seenAt: Date.now() })); }
  if (G.net.id && t > cloudAt) { cloudAt = t + 20000; if (G.save.savedAt !== cloudSaved) { cloudSaved = G.save.savedAt; write('data/users/' + G.net.id + '/save', structuredClone(G.save)); } }
  drain();
}
