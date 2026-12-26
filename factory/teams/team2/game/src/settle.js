// Owner: Fitzgerald. Homesteads: what you can raise, what it costs to keep, and how the sun takes it back.
// Pure data in, pure data out: no canvas, no page, no network.
//
// Time is whole milliseconds and everything that drains is a whole number of UNITs, so
// settling 4 h and then 6 h is bit-for-bit settling 10 h. Nothing rounds, nothing accumulates.
import { REACH, GLARE_AT, GLARE_HALF } from './shade.js';

export const HOUR = 3600000, DAY = 24 * HOUR;
export const UNIT = 3.6e8;              // units in one hp or one bone; 0.01 an hour = 1 unit a millisecond
export const PLOT_RADIUS = 9;           // metres you may build from the locker
export const PLOT_GAP = 20;             // metres between two homesteads
export const MAX_STRUCTS = 24;
export const LOCKER_CAP = 60;           // bone
export const UPKEEP = 0.4;              // bone per structure per hour
export const RAID_EVERY = 4 * HOUR;     // away: at most one collector per slot
export const RAID_GRACE = 1 * HOUR;     // nobody comes in the first hour you are away
export const DAILY_LOSS = 0.3;          // share of a base that raids and strangers can break in a day

export const KINDS = {
  locker: { name: 'Locker', cost: { bone: 5 }, hp: 140, w: 1.1, d: 0.8, h: 1.1, z0: 0 },
  screen: { name: 'Screen', cost: { bone: 4, glass: 2 }, hp: 100, w: 2.6, d: 0.35, h: 2.6, z0: 0 },
  awning: { name: 'Awning', cost: { bone: 6, glass: 3 }, hp: 70, w: 2.8, d: 2.8, h: 2.45, z0: 2.3 },
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const fin = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
export const toU = (v) => Math.round(v * UNIT);
export const fromU = (u) => u / UNIT;
export const fullU = (s) => toU(KINDS[s.kind].hp);
export const hpFrac = (s) => clamp(s.u / fullU(s), 0, 1);
export const boneIn = (b) => fromU(b.stock);
export const casterOf = (s) => { const k = KINDS[s.kind]; return { x: s.x, y: s.y, w: k.w, d: k.d, rot: s.rot, h: k.h, z0: k.z0 }; };

// ------------------------------------------------------------------ records
export function newBase({ owner, name, x, y, now }) {
  now = Math.floor(now);
  return { v: 1, owner, name, x, y, t: now, seenAt: now, founded: now, stock: 0, structs: [], debts: [], applied: [], lossDay: 0, lost: 0, n: 0 };
}
const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, '').slice(0, n);
/** Read a base from storage or from a stranger. Null when it is not one. Nothing in it is trusted. */
export function readBase(raw, now = Infinity) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.structs)) return null;
  const t = Math.min(now, Math.floor(fin(raw.t, NaN)));
  if (!(t > 0) || !Number.isFinite(t)) return null;
  const structs = raw.structs.slice(0, MAX_STRUCTS).filter((s) => s && Object.hasOwn(KINDS, s.kind)).map((s) => ({
    id: str(s.id, 16), kind: s.kind, x: fin(s.x), y: fin(s.y), rot: fin(s.rot), by: str(s.by, 20),
    u: clamp(Math.floor(fin(s.u)), 0, toU(KINDS[s.kind].hp)), on: Array.isArray(s.on) ? s.on.slice(0, 6).map((i) => str(i, 16)) : [],
  })).filter((s) => s.u > 0);
  const debts = (Array.isArray(raw.debts) ? raw.debts : []).slice(0, 12).filter((d) => d?.id).map((d) => ({
    id: str(d.id, 24), name: str(d.name, 28), kind: str(d.kind, 12), at: Math.floor(fin(d.at, t)), amt: clamp(fin(d.amt), 0, 999) }));
  return { v: 1, owner: str(raw.owner, 80), name: str(raw.name, 20), x: fin(raw.x), y: fin(raw.y), t,
    seenAt: Math.floor(fin(raw.seenAt, t)), founded: Math.floor(fin(raw.founded, t)), stock: clamp(Math.floor(fin(raw.stock)), 0, toU(LOCKER_CAP)),
    structs, debts, applied: (Array.isArray(raw.applied) ? raw.applied : []).slice(-64).map((i) => str(i, 48)),
    lossDay: Math.floor(fin(raw.lossDay)), lost: Math.max(0, Math.floor(fin(raw.lost))), n: Math.max(0, Math.floor(fin(raw.n))) };
}

// ------------------------------------------------------------------ sun on walls
function blocks(c, px, py, pz, sx, sy, len) { // does box c stand between p and the sun, which lies along (sx, sy)?
  const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), dx = px - c.x, dy = py - c.y;
  const lx = dx * cs + dy * sn, ly = -dx * sn + dy * cs, vx = sx * cs + sy * sn, vy = -sx * sn + sy * cs;
  let a = 0, b = Infinity;
  for (const [p, v, h] of [[lx, vx, (c.w || c.r * 2) / 2], [ly, vy, (c.d || c.r * 2) / 2]]) {
    if (Math.abs(v) < 1e-9) { if (Math.abs(p) > h) return false; continue; }
    const t1 = (-h - p) / v, t2 = (h - p) / v;
    a = Math.max(a, Math.min(t1, t2)); b = Math.min(b, Math.max(t1, t2));
  }
  return a <= b && pz + a / len < c.h && pz + b / len > (c.z0 || 0);
}
const TURN = 32;
const SUNS = Array.from({ length: TURN }, (_, i) => {
  const ph = (i + 0.5) / TURN, a = ph * Math.PI * 2, k = Math.max(0, 1 - Math.abs(ph - GLARE_AT) / GLARE_HALF);
  return [-Math.cos(a), -Math.sin(a), REACH * (1 - 0.5 * k * k * (3 - 2 * k))];
});
/** Share of one full turn of the sun a structure spends lit, 0..1. `statics` = scenery that throws shade. */
export function exposure(s, structs, statics = []) {
  const k = KINDS[s.kind], cs = Math.cos(s.rot), sn = Math.sin(s.rot), z = k.z0 ? k.h : k.h * 0.5;
  const others = structs.filter((o) => o.id !== s.id).map(casterOf).concat(statics);
  let lit = 0;
  for (const [sx, sy, len] of SUNS) for (const f of [-0.35, 0, 0.35]) {
    const x = s.x + cs * k.w * f, y = s.y + sn * k.w * f;
    if (!others.some((c) => blocks(c, x, y, z, sx, sy, len))) lit++;
  }
  return lit / (TURN * 3);
}
/** Per cent of full strength lost each hour once the locker is empty: 1 in shade, 5 in sun. */
export const bleachPerHour = (e) => 1 + 4 * e;
function ratesOf(b, statics) {
  const m = new Map();
  for (const s of b.structs) { const e = exposure(s, b.structs, statics); m.set(s.id, { e, r: Math.max(1, Math.round(bleachPerHour(e) * KINDS[s.kind].hp)) }); }
  return m;
}
const upkeepU = (b) => b.structs.filter((s) => s.kind !== 'locker').length * Math.round(UPKEEP * 100);
/** Numbers for the locker lid. */
export function outlook(b, statics = []) {
  const rates = ratesOf(b, statics), up = upkeepU(b), hours = up ? b.stock / up / HOUR : Infinity;
  const walls = b.structs.map((s) => ({ id: s.id, kind: s.kind, hp: hpFrac(s), exposure: rates.get(s.id).e, fallsIn: hours + s.u / rates.get(s.id).r / HOUR }));
  return { bone: boneIn(b), perHour: up / 100, hours, walls, first: walls.filter((w) => w.kind !== 'locker').sort((p, q) => p.fallsIn - q.fallsIn)[0] };
}

// ------------------------------------------------------------------ the clock
const clone = (b) => ({ ...b, structs: b.structs.map((s) => ({ ...s, on: [...(s.on || [])] })), debts: b.debts.map((d) => ({ ...d })), applied: [...b.applied] });
const hash = (s) => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
/** Interest: a debt doubles over its first day. In whole thousandths. */
export const debtStrength = (d, t) => 1000 + clamp(Math.floor((t - d.at) / (DAY / 1000)), 0, 1000);

function lossLeft(b, t) {
  const day = Math.floor(t / DAY);
  if (b.lossDay !== day) { b.lossDay = day; b.lost = 0; }
  // What fell today stays in the sum, or the limit would shrink as the walls do.
  return Math.max(0, Math.floor((b.structs.reduce((n, s) => n + fullU(s), 0) + b.lost) * DAILY_LOSS) - b.lost);
}
function fell(b, s, t, why, by, log) {
  b.structs = b.structs.filter((o) => o !== s);
  log.push({ t, k: 'fell', kind: s.kind, id: s.id, why, by });
  if (s.kind === 'locker' && b.stock > 0) { log.push({ t, k: 'spilled', bone: Math.round(fromU(b.stock)), by }); b.stock = 0; }
  // An awning stands on its screens. Dead ids stay in `on`: an emptied list would read as "needs nothing".
  for (const o of [...b.structs]) if (o.on.length && b.structs.includes(o) && !o.on.some((id) => b.structs.some((p) => p.id === id))) fell(b, o, t, 'collapse', by, log);
}
function wound(b, s, u, t, why, by, log, capped) {
  // In a base's first day nobody but the sun can finish off the last thing standing.
  const keep = b.structs.length === 1 && t - (b.founded || 0) < DAY ? toU(1) : 0;
  const dealt = Math.min(u, s.u - keep, capped ? lossLeft(b, t) : Infinity);
  if (dealt <= 0) return 0;
  if (capped) b.lost += dealt;
  s.u -= dealt;
  if (s.u <= 0) fell(b, s, t, why, by, log); else log.push({ t, k: 'hurt', kind: s.kind, id: s.id, why, by });
  return dealt;
}
function raid(b, rates, t, log) {
  const d = [...b.debts].sort((p, q) => debtStrength(q, t) - debtStrength(p, t) || p.at - q.at)[0];
  const pool = b.structs.filter((s) => s.kind === 'screen');
  const s = (pool.length ? pool : b.structs).reduce((p, q) => (rates.get(q.id).e > rates.get(p.id).e ? q : p));
  if (!wound(b, s, 45 * UNIT / 1000 * debtStrength(d, t), t, 'raid', d.name, log, true)) { log.push({ t, k: 'watched', by: d.name }); return; }
  b.debts = b.debts.filter((o) => o.id !== d.id); // it took what it came for
  log.push({ t, k: 'collected', by: d.name });
}
function applyEvent(b, ev, log) {
  if (b.applied.includes(ev.id)) return;
  b.applied.push(ev.id); if (b.applied.length > 64) b.applied.shift();
  const by = str(ev.name, 20) || 'Someone', t = ev.t, s = b.structs.find((o) => o.id === ev.sid);
  if (ev.kind === 'feed' && b.structs.some((o) => o.kind === 'locker')) {
    const was = b.stock; b.stock = Math.min(toU(LOCKER_CAP), b.stock + toU(clamp(Math.floor(fin(ev.bone)), 0, 10)));
    if (b.stock > was) log.push({ t, k: 'fed', by, bone: Math.round(fromU(b.stock - was)) });
  } else if (ev.kind === 'mend' && s) { s.u = Math.min(fullU(s), s.u + toU(35)); log.push({ t, k: 'mended', by, kind: s.kind }); }
  else if (ev.kind === 'hit' && s) wound(b, s, toU(clamp(fin(ev.dmg), 0, 60)), b.t, 'stranger', by, log, true);
  else if (ev.kind === 'pay') { const d = b.debts.find((o) => o.id === ev.debt); if (d) { b.debts = b.debts.filter((o) => o !== d); log.push({ t, k: 'paid', by, name: d.name }); } }
  else if (ev.kind === 'rest') log.push({ t, k: 'rested', by });
}
/**
 * Carry a homestead forward to `to`. Returns {base, log}; the input is untouched.
 * events: what strangers did, [{id, t, kind, name, ...}], each applied once, in order.
 * raids: false while the owner is here, because then collectors come on foot.
 */
export function settle(base, to, { events = [], statics = [], raids = true } = {}) {
  const b = clone(base), log = [];
  to = Math.floor(to);
  const todo = events.filter((e) => e?.id && Number.isFinite(e.t) && e.t <= to && !b.applied.includes(e.id))
    .sort((p, q) => p.t - q.t || (p.id < q.id ? -1 : 1)).slice(0, 60);
  const phase = hash(b.owner) % RAID_EVERY;
  let i = 0, rates = null, known = null;
  const fresh = () => { if (known !== b.structs) { rates = ratesOf(b, statics); known = b.structs; } };
  const runEvents = () => { while (i < todo.length && todo[i].t <= b.t) applyEvent(b, todo[i++], log); };
  runEvents();
  while (b.t < to) {
    fresh();
    const up = upkeepU(b), dry = b.stock <= 0;
    let next = to, slot = Infinity;
    if (i < todo.length) next = Math.min(next, Math.ceil(todo[i].t));
    if (!dry && up) next = Math.min(next, b.t + Math.ceil(b.stock / up));
    if (dry) for (const s of b.structs) next = Math.min(next, b.t + Math.ceil(s.u / rates.get(s.id).r));
    if (raids && b.debts.length && b.structs.length) {
      const from = Math.max(b.t, b.seenAt + RAID_GRACE - 1);
      slot = (Math.floor((from - phase) / RAID_EVERY) + 1) * RAID_EVERY + phase;
      next = Math.min(next, slot);
    }
    const dt = next - b.t;
    b.t = next;
    if (!dry) { b.stock = Math.max(0, b.stock - up * dt); if (b.stock === 0) log.push({ t: next, k: 'empty' }); }
    else {
      for (const s of b.structs) s.u = Math.max(0, s.u - rates.get(s.id).r * dt);
      for (const s of [...b.structs]) if (s.u === 0 && b.structs.includes(s)) fell(b, s, next, 'sun', null, log);
    }
    runEvents();
    if (slot === next && b.structs.length && b.debts.length) { fresh(); raid(b, rates, next, log); }
  }
  return { base: b, log };
}

// ------------------------------------------------------------------ building, by hand
function corners(o, grow) {
  const hw = (o.w || o.r * 2) / 2 + grow, hd = (o.d || o.r * 2) / 2 + grow, c = Math.cos(o.rot || 0), s = Math.sin(o.rot || 0);
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([x, y]) => [o.x + x * c - y * s, o.y + x * s + y * c]);
}
function overlap(a, b) {
  const A = corners(a, -0.09), B = corners(b, -0.09);
  for (const P of [A, B]) for (let i = 0; i < 2; i++) {
    const nx = P[i + 1][1] - P[i][1], ny = P[i][0] - P[i + 1][0], span = (Q) => { const v = Q.map(([x, y]) => x * nx + y * ny); return [Math.min(...v), Math.max(...v)]; };
    const [a0, a1] = span(A), [b0, b1] = span(B);
    if (a1 <= b0 || b1 <= a0) return false;
  }
  return true;
}
const props = (b, x, y, k) => (b?.structs || []).filter((s) => s.kind === 'screen' && Math.hypot(s.x - x, s.y - y) < k.w / 2 + 1.1).map((s) => s.id);
export const shortOf = (purse, cost) => Object.entries(cost).filter(([c, n]) => (purse[c] || 0) < n).map(([c, n]) => `${n - (purse[c] || 0)} more ${c === 'bone' ? 'composite' : c}`).join(' and ');

/** Why a thing cannot stand here, or null when it can. */
export function whyNot(base, kind, x, y, rot, purse, { statics = [], plots = [], keepClear = [] } = {}) {
  const k = KINDS[kind], has = base?.structs.length, me = { x, y, rot, w: k.w, d: k.d }, over = !!k.z0;
  if (!has) {
    if (kind !== 'locker') return 'Set a locker down first';
    const near = plots.find((p) => p.structs?.length && Math.hypot(p.x - x, p.y - y) < PLOT_GAP);
    if (near) return `Too close to ${near.name}'s ground`;
  } else {
    if (base.structs.length >= MAX_STRUCTS) return 'This ground is full';
    if (kind === 'locker' && base.structs.some((s) => s.kind === 'locker')) return 'You have a locker';
    if (Math.hypot(base.x - x, base.y - y) > PLOT_RADIUS) return 'Too far from your locker';
    if (base.structs.some((s) => !!KINDS[s.kind].z0 === over && overlap(me, casterOf(s)))) return 'Something stands here';
  }
  if (keepClear.some((c) => Math.hypot(c.x - x, c.y - y) < c.r)) return 'Not on this ground';
  if (!over && statics.some((c) => overlap(me, c))) return 'Something stands here';
  if (over && !props(base, x, y, k).length) return 'An awning needs a screen beside it';
  const short = shortOf(purse, k.cost);
  return short ? 'Needs ' + short : null;
}
/** Build it. Spends from purse. Returns {ok, why, base, struct}. Settle to `now` first. */
export function place(base, kind, x, y, rot, purse, { now, owner, name, ...around }) {
  const why = whyNot(base, kind, x, y, rot, purse, around), k = KINDS[kind];
  if (why) return { ok: false, why, base };
  const b = base?.structs.length ? clone(base) : { ...newBase({ owner, name, x, y, now }), debts: base?.debts || [], applied: base?.applied || [], n: base?.n || 0 };
  for (const [c, n] of Object.entries(k.cost)) purse[c] -= n;
  const struct = { id: 's' + (++b.n).toString(36), kind, x: +x.toFixed(2), y: +y.toFixed(2), rot: +rot.toFixed(3), by: name, u: toU(k.hp), on: k.z0 ? props(b, x, y, k) : [] };
  b.structs = [...b.structs, struct];
  return { ok: true, base: b, struct };
}
export function feed(base, purse, n) {
  const take = Math.min(Math.floor(n), purse.bone || 0, Math.ceil(LOCKER_CAP - boneIn(base)));
  if (take <= 0 || !base.structs.some((s) => s.kind === 'locker')) return { took: 0, base };
  purse.bone -= take;
  return { took: take, base: { ...base, stock: Math.min(toU(LOCKER_CAP), base.stock + toU(take)) } };
}
export function mend(base, id, hp = 35) {
  const b = clone(base), s = b.structs.find((o) => o.id === id);
  if (s) s.u = Math.min(fullU(s), s.u + toU(hp));
  return b;
}
/** A blow landing on a wall while the owner is here to see it: no daily limit, they can fight back. */
export function hitWall(base, id, dmg, by, now) {
  const b = clone(base), log = [], s = b.structs.find((o) => o.id === id);
  if (s) wound(b, s, toU(Math.max(0, dmg)), Math.floor(now), 'raid', by, log, false);
  return { base: b, log };
}
/** The wall a collector walks to: the one with most sun on it. */
export function weakest(base, statics = []) {
  const walls = base.structs.filter((s) => s.kind === 'screen'), list = walls.length ? walls : base.structs;
  return list.map((s) => ({ s, e: exposure(s, base.structs, statics) })).sort((a, b) => b.e - a.e || a.s.u - b.s.u)[0]?.s || null;
}
