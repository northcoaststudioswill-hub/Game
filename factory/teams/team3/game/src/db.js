// Persistence. Local first: every change lands in the local world at once, is marked dirty, and is
// pushed to the shared database when there is one. Conflicts are settled by a version counter `v`,
// never by a clock. Deletions are tombstones, so an old tab cannot bring a dead thing back.
const NS = 'nsl1';
// Test pages pick a player with ?uid=; give each its own file so two of them can share one browser.
const who = (() => { try { return new URLSearchParams(location.search).get('uid') || ''; } catch { return ''; } })();
const LS_SAVE = 'nsl.save.1' + who, LS_WORLD = 'nsl.world.1' + who;
const KINDS = ['echoes', 'doors', 'bases', 'bosses', 'gifts'];
const LIMITS = { echoes: 80, doors: 40, bases: 60, bosses: 12, gifts: 120 };
const MAX_OWN_ECHOES = 6;
export const OWNER_LOCK_MS = 10 * 60e3;       // a stranger's scrap is safe for ten minutes
const ECHO_LIFE_MS = 3 * 86400e3;
const PUSH_GAP_MS = 650;                      // one document at a time, under 2 writes a second

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const copy = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
export const num = (x, lo, hi, d = lo) => (Number.isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d);
export const text = (x, n = 20) => (typeof x === 'string' ? x : '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f\u2066-\u2069]/g, '').trim().slice(0, n);
const uid = (n = 10) => { let s = ''; while (s.length < n) s += Math.random().toString(36).slice(2); return s.slice(0, n); };
const okId = (s) => typeof s === 'string' && /^[A-Za-z0-9_\-.~]{1,64}$/.test(s) && s !== '__proto__';

// ---------- merge ----------
function stable(x) {
  if (x === null || typeof x !== 'object') return JSON.stringify(x) ?? 'null';
  if (Array.isArray(x)) return '[' + x.map(stable).join(',') + ']';
  return '{' + Object.keys(x).sort().map((k) => JSON.stringify(k) + ':' + stable(x[k])).join(',') + '}';
}
/** Total order on versions: v, then tombstone, then author, then content. */
export function newer(x, y) {
  if (!x || !Number.isFinite(x.v)) return false;
  if (!y || !Number.isFinite(y.v)) return true;
  if (x.v !== y.v) return x.v > y.v;
  if (!!x.deleted !== !!y.deleted) return !!x.deleted;
  const bx = String(x.by ?? ''), by = String(y.by ?? '');
  if (bx !== by) return bx > by;
  return stable(x) > stable(y);
}
/** Bases also merge piece by piece, so two tabs building at once lose nothing. */
export function mergeDoc(a, b) {
  if (!isObj(a)) return copy(b); if (!isObj(b)) return copy(a);
  const out = copy(newer(a, b) ? a : b);
  if (isObj(a.pieces) || isObj(b.pieces)) {
    const pa = isObj(a.pieces) ? a.pieces : {}, pb = isObj(b.pieces) ? b.pieces : {}, p = {};
    for (const id of new Set([...Object.keys(pa), ...Object.keys(pb)])) {
      if (!okId(id)) continue;
      const w = newer(pa[id], pb[id]) ? pa[id] : pb[id];
      if (isObj(w)) p[id] = copy(w);
    }
    out.pieces = p;
  }
  return out;
}

// ---------- echo codec: flat samples [x,z,yaw,code, x,z,yaw,code, ...] <-> short string ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const TAU = Math.PI * 2;
const put3 = (n) => B64[(n >> 12) & 63] + B64[(n >> 6) & 63] + B64[n & 63];
/** 9 characters a sample. Position to 1 cm within 1.3 km of the origin. */
export function packSamples(samples) {
  let s = '';
  const from = Math.max(0, samples.length - samples.length % 4 - 480);
  for (let i = from; i + 3 < samples.length; i += 4) {
    const x = samples[i], z = samples[i + 1], yaw = samples[i + 2], code = samples[i + 3];
    s += put3(Math.round((num(x, -1300, 1300, 0) + 1310.72) * 100) & 0x3ffff);
    s += put3(Math.round((num(z, -1300, 1300, 0) + 1310.72) * 100) & 0x3ffff);
    const a = Math.round(((((yaw || 0) % TAU) + TAU) % TAU) / TAU * 128) & 127;
    s += put3((a << 7) | num(code | 0, 0, 127, 0));
  }
  return s;
}
export function unpackSamples(s) {
  if (typeof s !== 'string' || s.length % 9 || s.length > 1080) return null;
  const out = [], get = (i) => {
    const a = B64.indexOf(s[i]), b = B64.indexOf(s[i + 1]), c = B64.indexOf(s[i + 2]);
    return a < 0 || b < 0 || c < 0 ? NaN : (a << 12) | (b << 6) | c;
  };
  for (let i = 0; i < s.length; i += 9) {
    const x = get(i), z = get(i + 3), m = get(i + 6);
    if (!(x >= 0 && z >= 0 && m >= 0)) return null;
    out.push(+(x / 100 - 1310.72).toFixed(2), +(z / 100 - 1310.72).toFixed(2), (m >> 7) / 128 * TAU, m & 127);
  }
  return out;
}

// ---------- store ----------
export function createDb({ storage } = {}) {
  let ls = storage; if (!ls) { try { ls = globalThis.localStorage; } catch { ls = null; } }
  const readLS = (k) => { try { const o = JSON.parse(ls.getItem(k)); return isObj(o) ? o : null; } catch { return null; } };
  const writeLS = (k, o) => { try { ls.setItem(k, JSON.stringify(o)); return true; } catch { return false; } };

  const tab = uid(8);
  const save = readLS(LS_SAVE) || {};
  const fresh = !save.pid;
  save.pid = okId(save.pid) ? save.pid : 'p' + uid(12);
  save.rev = num(save.rev, 0, 1e12, 0);
  save.claims = isObj(save.claims) ? save.claims : {};
  save.player = isObj(save.player) ? save.player : null;

  let seen = num(save.seen, 0, Date.now(), 0);              // when this player last left, not when we last saved
  const world = Object.fromEntries(KINDS.map((k) => [k, new Map()]));
  const dirty = new Set();                                  // "kind/id"
  const old = readLS(LS_WORLD);
  if (old) {
    for (const k of KINDS) for (const [id, d] of Object.entries(isObj(old[k]) ? old[k] : {})) if (okId(id) && isObj(d) && Number.isFinite(d.v)) world[k].set(id, d);
    for (const p of Array.isArray(old.dirty) ? old.dirty : []) dirty.add(p);
  }

  let db = null, me = null, online = false, pausedUntil = 0, pushing = false, saveDirty = false, worldTimer = 0;
  const unsub = [], listeners = {};
  const emit = (ev, x) => (listeners[ev] || []).forEach((f) => { try { f(x); } catch (e) { console.error(e); } });
  const on = (ev, f) => { (listeners[ev] ||= []).push(f); return () => { listeners[ev] = listeners[ev].filter((g) => g !== f); }; };

  const flushWorld = () => {
    clearTimeout(worldTimer); worldTimer = 0;
    const o = { dirty: [...dirty] };
    for (const k of KINDS) o[k] = Object.fromEntries(world[k]);
    if (!writeLS(LS_WORLD, o)) {                            // full: strangers' recordings go first
      for (const [id, e] of world.echoes) if (e.owner !== save.pid && !dirty.has('echoes/' + id)) delete o.echoes[id];
      writeLS(LS_WORLD, o);
    }
  };
  const soon = () => { if (!worldTimer) worldTimer = setTimeout(flushWorld, 400); };

  function absorb(kind, id, doc) {                          // from the database
    if (!okId(id) || !isObj(doc) || !Number.isFinite(doc.v)) return;
    const cur = world[kind].get(id), m = mergeDoc(cur, doc);
    if (cur && stable(m) !== stable(doc)) dirty.add(kind + '/' + id);   // the database is behind us (a late write landed on top): say it again
    else dirty.delete(kind + '/' + id);
    if (cur && stable(cur) === stable(m)) return;
    world[kind].set(id, m); soon();
    emit(kind, { id, doc: m, remote: true, was: cur });
  }
  function change(kind, id, patch) {                        // from this player
    const cur = world[kind].get(id) || { v: 0 };
    const next = { ...cur, ...patch, v: cur.v + 1, by: save.pid };
    world[kind].set(id, next); dirty.add(kind + '/' + id); soon();
    emit(kind, { id, doc: next, remote: false, was: cur.v ? cur : undefined });
    return next;
  }

  const ref = (kind, id) => db.doc(`${NS}-${kind}/${id}`);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function trouble(e) {
    const c = e && e.code;
    if (c === 'resource_exhausted') pausedUntil = Date.now() + 8000 + Math.random() * 4000;
    else if (c === 'revoked') { online = false; emit('status', status()); }
    else pausedUntil = Date.now() + 3000;
    return c;
  }
  async function pushOne(path) {
    const [kind, id] = path.split('/'), local = world[kind]?.get(id);
    if (!local) { dirty.delete(path); return; }
    const r = ref(kind, id), snap = await r.get(), there = snap.exists ? snap.data() : null;
    const m = mergeDoc(there, world[kind].get(id)), body = stable(m);
    if (!there || stable(there) !== body) await r.set(m);
    world[kind].set(id, mergeDoc(world[kind].get(id), m));
    if (stable(world[kind].get(id)) === body) dirty.delete(path);     // changed meanwhile: stays dirty
    soon();
  }
  async function pump() {
    if (pushing || !online || Date.now() < pausedUntil) return;
    pushing = true;
    try {
      const path = dirty.values().next().value;
      if (path) {
        try { await pushOne(path); }
        catch (e) {
          if (trouble(e) === 'invalid_argument') dirty.delete(path);  // can never succeed: do not block the queue
          else { dirty.delete(path); dirty.add(path); }
        }
      } else if (saveDirty && me) {
        saveDirty = false;
        try { await db.doc(`data/users/${me}/save`).set(copy(save)); } catch (e) { if (trouble(e) !== 'invalid_argument') saveDirty = true; }
      }
    } finally { pushing = false; }
  }
  const timer = setInterval(pump, PUSH_GAP_MS);
  timer.unref?.();

  function subscribe() {
    const lost = (e) => { trouble(e); };
    unsub.push(db.collection(`${NS}-echoes`).where('owner', '==', save.pid).limit(MAX_OWN_ECHOES * 4).onSnapshot((s) => { for (const c of s.docChanges()) if (c.type !== 'removed') absorb('echoes', c.doc.id, c.doc.data()); }, lost));   // yours, however long ago
    for (const k of KINDS) {
      const col = db.collection(`${NS}-${k}`);
      const q = k === 'echoes' ? col.orderBy('at', 'desc').limit(LIMITS[k]) : k === 'gifts' ? col.where('to', '==', save.pid).limit(LIMITS[k]) : col.limit(LIMITS[k]);
      unsub.push(q.onSnapshot((s) => {
        for (const c of s.docChanges()) if (c.type !== 'removed') absorb(k, c.doc.id, c.doc.data());
        emit('synced', k);
      }, lost));
    }
  }

  const status = () => ({ online, pending: dirty.size, pid: save.pid });

  /** Joins the shared world whenever the platform answers. Never awaited by the game loop. */
  async function connect() {
    const use = globalThis.window?.claude?.use;
    if (typeof use !== 'function') return false;
    try {
      const [d, u] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!d) return false;
      db = d;
      try { const id = u && await u.id(); if (okId(id)) me = id; } catch { me = null; }
      if (me) {
        try {
          const s = await db.doc(`data/users/${me}/save`).get(), there = s.exists ? copy(s.data()) : null;
          if (there && okId(there.pid) && (fresh || num(there.rev, 0, 1e12, 0) > save.rev)) {   // another device, or this browser forgot us
            const mine = save.pid;
            for (const k of Object.keys(save)) delete save[k];
            Object.assign(save, there, { claims: isObj(there.claims) ? there.claims : {} });
            seen = num(save.seen, 0, Date.now(), 0); writeLS(LS_SAVE, save); emit('save', { player: save.player, was: mine });
          } else if (save.rev) saveDirty = true;
        } catch { /* the local save stands */ }
      }
      online = true; subscribe(); emit('status', status()); settleClaims();
      return true;
    } catch { return false; }
  }

  // ---------- player save ----------
  function savePlayer(player) {
    if (player) { save.player = copy(player); for (const id in save.claims) if (save.claims[id].won) delete save.claims[id]; }
    save.rev++; save.seen = Date.now(); saveDirty = true;
    return writeLS(LS_SAVE, save);
  }

  // ---------- echoes ----------
  function addEcho({ id, x, z, power = 1, s = [], scrap = 0, coolant = 0, cause = '', name = '', at = Date.now() }) {
    if (!okId(id) || id.startsWith('sentry-')) id = 'e' + uid(12);
    const mine = echoes({ mineOnly: true }).sort((a, b) => a.at - b.at);
    while (mine.length >= MAX_OWN_ECHOES) { const e = mine.shift(); scrap += e.scrap; coolant += e.coolant; endEcho(e.id); }   // the oldest ends, what it held moves to the newest
    change('echoes', id, { owner: save.pid, name: text(name, 16) || 'Nobody', x: +num(x, -1300, 1300, 0).toFixed(2), z: +num(z, -1300, 1300, 0).toFixed(2), at, scrap: Math.floor(num(scrap, 0, 9999, 0)), coolant: Math.floor(num(coolant, 0, 999, 0)), cause: text(cause, 60), p: +num(power, .5, 6, 1).toFixed(2), s: packSamples(s) });
    flushWorld();                                           // saved at the hit, not after the animation
    return id;
  }
  const endEcho = (id, extra) => change('echoes', id, { deleted: true, s: '', scrap: 0, coolant: 0, ...extra });
  const decoded = new Map();
  function view(id, d) {
    if (!isObj(d) || d.deleted) return null;
    const now = Date.now(), at = num(d.at, 0, now, now);
    if (now - at > ECHO_LIFE_MS && d.owner !== save.pid) return null;
    const key = id + ':' + d.v;
    if (!decoded.has(key)) { if (decoded.size > 300) decoded.clear(); decoded.set(key, unpackSamples(d.s)); }
    const samples = decoded.get(key);
    if (!samples || !samples.length) return null;
    const mine = d.owner === save.pid;
return { id, mine, uid: String(d.owner), name: text(d.name, 16) || 'Nobody', x: num(d.x, -1300, 1300, 0), z: num(d.z, -1300, 1300, 0), at, scrap: Math.floor(num(d.scrap, 0, 9999, 0)), coolant: Math.floor(num(d.coolant, 0, 999, 0)), cause: text(d.cause, 60), power: num(d.p, .5, 6, 1), s: samples, locked: !mine && now - at < OWNER_LOCK_MS };
  }
  function echoes({ mineOnly = false } = {}) {
    const out = [];
    for (const [id, d] of world.echoes) { if (mineOnly && d.owner !== save.pid) continue; const e = view(id, d); if (e) out.push(e); }
    return out;
  }

  const taking = new Set();
  /** First to claim wins: {ok, rec} or {ok:false, why:'taken'|'locked'|'busy'|'offline'}.
   *  A win stays in save.claims until the next savePlayer(), so a tab that dies between winning and paying still gets paid, once. */
  async function takeEcho(id) {
    const d = world.echoes.get(id), e = view(id, d);
    if (!e) return { ok: false, why: 'taken' };
    if (e.locked) return { ok: false, why: 'locked' };
    if (taking.has(id)) return { ok: false, why: 'busy' };
    const pay = { scrap: e.scrap, coolant: e.coolant };
    if (!online) {
      if (!e.mine) return { ok: false, why: 'offline' };
      save.claims[id] = { ...pay, won: true }; writeLS(LS_SAVE, save);
      endEcho(id); flushWorld(); return { ok: true, rec: e };
    }
    taking.add(id);
    const claim = tab + uid(6);
    save.claims[id] = { claim, ...pay }; writeLS(LS_SAVE, save);
    const lose = (why) => { delete save.claims[id]; return { ok: false, why }; };
    let asked = false;
    try {
      const r = ref('echoes', id), l = await r.acquire({ holder: tab, ttlMs: 8000 });
      if (!l.acquired) return lose('busy');
      const s = await r.get(), there = s.exists ? s.data() : d;
      if (there.deleted) { absorb('echoes', id, there); return lose('taken'); }
      const dead = { ...copy(there), v: num(there.v, 0, 1e9, 0) + 1, by: save.pid, deleted: true, s: '', scrap: 0, coolant: 0, claim };
      asked = true; await r.set(dead);
      if (save.claims[id]) save.claims[id].won = true;
      dirty.delete('echoes/' + id); absorb('echoes', id, dead);
      return { ok: true, rec: e };
    } catch (err) {
      trouble(err); if (!asked) return lose('busy');
      setTimeout(settleClaims, 4000); return { ok: false, why: 'busy' };
    } finally { taking.delete(id); writeLS(LS_SAVE, save); }
  }
  /** Claims left by a dead tab or an unanswered write: find out who won, then pay exactly once. */
  async function settleClaims() {
    for (const [id, c] of Object.entries(save.claims)) {
      if (taking.has(id) || !okId(id) || !isObj(c)) continue;
      const pay = () => emit('paid', { id, scrap: num(c.scrap, 0, 9999, 0), coolant: num(c.coolant, 0, 999, 0) });
      if (c.won) { delete save.claims[id]; pay(); continue; }
      if (!online) continue;
      try {
        const s = await ref('echoes', id).get(), d = s.exists ? s.data() : null;
        delete save.claims[id];
        if (d && d.claim === c.claim) { absorb('echoes', id, d); pay(); } else writeLS(LS_SAVE, save);
      } catch (e) { trouble(e); return; }
      await wait(200);
    }
  }

  // ---------- doors and bosses ----------
  const door = (id) => { const d = world.doors.get(id); return d ? { v: d.v, open: d.open === true, name: text(d.name, 16), t: num(d.t, 0, Date.now(), 0), how: d.how === 'stitch' ? 'stitch' : 'hand' } : null; };
  const setDoor = (id, open, name = '', how = 'hand', t = Date.now()) => { const c = world.doors.get(id); if (c && c.open === !!open) return c; return change('doors', id, { open: !!open, name: text(name, 16), t, how }); };
  const doorIds = () => [...world.doors.keys()], bossIds = () => [...world.bosses.keys()];
  const boss = (id) => { const d = world.bosses.get(id); return d ? { t: num(d.t, 0, Date.now(), 0), name: text(d.name, 16), n: num(d.n, 0, 1e6, 0) } : null; };
  const killBoss = (id, name = '') => change('bosses', id, { t: Date.now(), name: text(name, 16), n: num(world.bosses.get(id)?.n, 0, 1e6, 0) + 1 });

  // ---------- bases ----------
  const base = (owner = save.pid) => { const d = world.bases.get(owner); return d && !d.deleted ? d : null; };
  const bases = () => [...world.bases].filter(([, d]) => !d.deleted && isObj(d.pieces)).map(([id, d]) => ({ id, mine: id === save.pid, doc: d }));
  const setBase = (patch) => change('bases', save.pid, patch);

  // ---------- gifts: coolant given to a stranger's reactor. One document per pair holding a running total that only
  // grows, so nothing is lost or counted twice whoever is offline. The owner's base remembers how much it has drawn.
  const giftId = (to) => `${to}.${save.pid}`;
  const giveTo = (to, name, n) => change('gifts', giftId(to), { to, from: save.pid, name: text(name, 16), total: num(world.gifts.get(giftId(to))?.total, 0, 1e6, 0) + n, last: n, at: Date.now() });
  const gifts = () => [...world.gifts.values()].filter((d) => d.to === save.pid && okId(d.from) && d.from !== save.pid).map((d) => ({ from: d.from, name: text(d.name, 16) || 'Somebody', total: num(d.total, 0, 1e6, 0), last: num(d.last, 0, 99, 0), at: num(d.at, 0, Date.now(), 0) }));
  const givenTo = (to) => num(world.gifts.get(giftId(to))?.total, 0, 1e6, 0);

  /** What strangers did since `since`, newest first. */
  function news(since = 0, n = 6) {
    const out = [];
    for (const e of echoes()) if (!e.mine && e.at > since) out.push({ t: e.at, kind: 'death', name: e.name, text: e.cause, x: e.x, z: e.z });
    for (const [id, d] of world.doors) if (d.by !== save.pid && d.t > since) out.push({ t: num(d.t, 0, Date.now(), 0), kind: d.open ? 'opened' : 'closed', name: d.how === 'stitch' ? 'A Stitcher' : text(d.name, 16), id });
    for (const [id, d] of world.bosses) if (d.by !== save.pid && d.t > since) out.push({ t: num(d.t, 0, Date.now(), 0), kind: 'boss', name: text(d.name, 16), id });
    for (const g of gifts()) if (g.at > since) out.push({ t: g.at, kind: 'gift', name: g.name, n: g.last });
    return out.sort((a, b) => b.t - a.t).slice(0, n);
  }

  
  return {
    pid: () => save.pid, fresh, get lastSeen() { return seen; }, rewind(ms) { seen = Date.now() - ms; }, player: () => copy(save.player), savePlayer,
    connect, settleClaims, status, on, addEcho, endEcho, takeEcho, echoes, door, doorIds, bossIds, setDoor, boss, killBoss, base, bases, setBase, giveTo, gifts, givenTo, news, flush: flushWorld,
    close() { clearInterval(timer); clearTimeout(worldTimer); unsub.forEach((f) => { try { f(); } catch { /* gone */ } }); },
  };
}
