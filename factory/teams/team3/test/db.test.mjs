// Failure cases first. node test/db.test.mjs
import assert from 'assert';
import { createDb, packSamples, unpackSamples, mergeDoc, OWNER_LOCK_MS } from '../game/src/db.js';
const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), m }; };
const cloud = new Map(), leases = new Map(), subs = new Set(); let down = false, dropReply = false, writes = 0;
const lat = () => new Promise((r) => setTimeout(r, 2 + Math.random() * 6)), bad = (code) => Object.assign(new Error(code), { code });
const snap = (p) => ({ id: p.split('/').pop(), exists: cloud.has(p), data: () => cloud.get(p) });
const doc = (p) => ({ async get() { await lat(); if (down) throw bad('unavailable'); return snap(p); },
  async set(d) { await lat(); if (down) throw bad('unavailable'); writes++; cloud.set(p, structuredClone(d)); subs.forEach((f) => f(p)); if (dropReply) throw bad('unavailable'); },
  async acquire({ holder, ttlMs }) { await lat(); if (down) throw bad('unavailable'); const l = leases.get(p); if (l && l.x > Date.now() && l.h !== holder) return { acquired: false }; leases.set(p, { h: holder, x: Date.now() + ttlMs }); return { acquired: true }; } });
const col = (c, F = null) => ({ where(k, _, v) { return col(c, [k, v]); }, orderBy() { return this; }, limit() { return this; }, onSnapshot(f) { const all = () => { const d = [...cloud.keys()].filter((k) => k.startsWith(c + '/') && (!F || cloud.get(k)[F[0]] === F[1])).map(snap); f({ docs: d, docChanges: () => d.map((doc) => ({ type: 'added', doc })) }); }; const g = (p) => p.startsWith(c + '/') && all(); subs.add(g); setTimeout(all, 5); return () => subs.delete(g); } });
let uid = 'u1';
globalThis.window = { claude: { use: async (n) => (n === 'db' ? { doc, collection: col } : { id: async () => uid }) } };
const s90 = Array.from({ length: 90 }, (_, i) => [i / 7 - 50, 88.37 - i, i / 9 - 3, i % 12]).flat();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// codec
const u = unpackSamples(packSamples(s90)); assert.equal(u.length, 360); for (let i = 0; i < 360; i += 4) { assert(Math.abs(u[i] - s90[i]) < .011 && Math.abs(u[i + 1] - s90[i + 1]) < .011); assert.equal(u[i + 3], s90[i + 3]); }
for (const x of [null, 5, 'abc', '!'.repeat(9), 'A'.repeat(1089)]) assert.equal(unpackSamples(x), null);
assert.equal(packSamples([NaN, NaN, NaN, NaN]).length, 9);
// offline: die, reload, take, reload
const la = mem(); let a = createDb({ storage: la }); a.savePlayer({ scrap: 0 });
const id = a.addEcho({ x: 1, z: 2, s: s90, scrap: 40, coolant: 2 }); a.close();
a = createDb({ storage: la }); assert.equal(a.echoes().length, 1); assert.equal(a.echoes()[0].scrap, 40);
let r = await a.takeEcho(id); assert(r.ok); a.close();                      // dies before paying
let paid = 0; a = createDb({ storage: la }); a.on('paid', (p) => { paid += p.scrap; }); await a.settleClaims(); await a.settleClaims(); assert.equal(paid, 40); assert.equal(a.echoes().length, 0); a.close();
// online: two players, one scrap
cloud.clear(); a = createDb({ storage: mem() }); a.savePlayer({ scrap: 0 }); await a.connect();
uid = 'u2'; const b = createDb({ storage: mem() }), c = createDb({ storage: mem() }); await b.connect(); uid = 'u3'; await c.connect();
const e2 = a.addEcho({ x: 1, z: 2, s: s90, scrap: 70, at: Date.now() - OWNER_LOCK_MS - 5000 }); await sleep(1600);
assert.equal(b.echoes().length, 1, 'stranger sees it');
r = await Promise.all([a.takeEcho(e2), b.takeEcho(e2), c.takeEcho(e2)]); assert.equal(r.filter((x) => x.ok).length, 1, 'one winner'); await sleep(60);
for (const w of [a, b, c]) assert.equal(w.echoes().length, 0);
// fresh echo is locked for strangers, and a stale tab cannot resurrect a taken one
const e3 = a.addEcho({ x: 1, z: 2, s: s90, scrap: 5 }); await sleep(1500); assert.equal((await b.takeEcho(e3)).why, 'locked'); assert((await a.takeEcho(e3)).ok);
assert.equal(mergeDoc({ v: 1, by: 'z', s: 'x' }, cloud.get('nsl1-echoes/' + e3)).deleted, true);
// the write lands, the answer does not: paid exactly once
const e4 = a.addEcho({ x: 1, z: 2, s: s90, scrap: 9 }); await sleep(1500); a.savePlayer({ scrap: 0 }); let late = 0; a.on('paid', (p) => { late += p.scrap; });
dropReply = true; r = await a.takeEcho(e4); dropReply = false; assert.equal(r.ok, false); await sleep(4300); assert.equal(late, 9);
// database gone, then back: nothing lost
down = true; a.setDoor('d1', true, 'A'); a.setBase({ pieces: { p1: { v: 1, by: 'a', hp: 5 } } }); await sleep(900); assert(a.status().pending >= 1); assert.equal(a.door('d1').open, true); down = false; await sleep(6500); assert.equal(a.status().pending, 0); assert.equal(cloud.get('nsl1-doors/d1').open, true); assert.equal(b.door('d1').open, true);
// clock an hour ahead / junk from strangers
cloud.set('nsl1-echoes/bad', { v: 1, owner: 'x', at: Date.now() + 9e9, s: 'zzz', scrap: 1e99 }); cloud.set('nsl1-bases/bad', { v: 'x' }); subs.forEach((f) => { f('nsl1-echoes/'); f('nsl1-bases/'); }); assert.equal(b.echoes().length, 0); assert.equal(b.bases().length, 1);
const w0 = writes; await sleep(1500); assert.equal(writes, w0, 'idle writes nothing');
// a late write resurrects a taken echo in the database: we notice and put the tombstone back
const e5 = a.addEcho({ x: 1, z: 2, s: s90, scrap: 11 }); await sleep(1500); const alive = structuredClone(cloud.get('nsl1-echoes/' + e5)); assert((await a.takeEcho(e5)).ok);
cloud.set('nsl1-echoes/' + e5, alive); subs.forEach((f) => f('nsl1-echoes/')); await sleep(1500); assert.equal(cloud.get('nsl1-echoes/' + e5).deleted, true, 'tombstone restored');
// a seventh death does not eat the first one's scrap
let sum = 0; for (let i = 0; i < 9; i++) a.addEcho({ x: 1, z: 2, s: s90, scrap: 10, at: Date.now() - 1000 + i }); for (const e of a.echoes({ mineOnly: true })) sum += e.scrap; assert.equal(sum, 90); assert(a.echoes({ mineOnly: true }).length <= 6);
// gifts: a running total, drawn once
b.giveTo(a.pid(), 'Bob', 3); b.giveTo(a.pid(), 'Bob', 3); await sleep(1500 + 9 * 700); assert.equal(a.gifts()[0].total, 6); assert.equal(a.gifts().length, 1);
// the browser forgot us, the stored file wins even with a smaller counter
uid = 'u9'; const d1 = createDb({ storage: mem() }); d1.savePlayer({ scrap: 777 }); await d1.connect(); await sleep(1500); d1.close();
const d2 = createDb({ storage: mem() }); for (let i = 0; i < 9; i++) d2.savePlayer({ scrap: 1 }); await d2.connect(); assert.equal(d2.player().scrap, 777); assert.equal(d2.pid(), d1.pid()); d2.close();
[a, b, c].forEach((w) => w.close()); console.log('db ok');
process.exit(0);
