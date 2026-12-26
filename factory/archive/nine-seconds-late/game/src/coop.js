// One boss, several people. Whoever woke it first runs it; the others follow what the runner says it is doing.
// Followers' hits travel to the runner as 'hit'. If the runner goes quiet, the lowest id among the followers
// takes over with the health where it stood. Nothing here touches the database.
import { G, on, emit, num, angDiff, clamp } from './state.js';
import { MOVES } from './moves.js';
import { startMove, updateMove, cancelMove } from './combat.js';
import { hurtEnemy } from './enemies.js';
import { phaseTwo } from './bosses.js';

const IDS = ['splicer', 'counterweight'], STATES = ['idle', 'run', 'attack', 'stagger', 'roar', 'rest', 'dead'];
const QUIET = 2500;
const heard = new Map();                      // boss id -> {peer, at, b}
const swings = new Map();                     // boss id -> {key, t, n}: counts swings so a repeated move is seen
let me = '~';                                 // our peer id; '~' sorts after every real one until we know it
const over = new Map();                       // boss id -> ms until which we keep saying it is dead
export const setMe = (id) => { me = String(id); };
const boss = (id) => G.enemies.find((e) => e.boss && e.id === id);

/** From a peer's presence. */
export function hearBoss(peer, b) {
  if (!b || typeof b !== 'object' || !IDS.includes(b.i) || !Number.isFinite(b.x) || !Number.isFinite(b.z)) return;
  const id = b.i, now = Date.now(), cur = heard.get(id), e = boss(id);
  const running = e && e.awake && !e.remote && !e.dead && !G.player.dead;
  if (running && !(peer < me)) return;                      // two runners met: the lower id keeps it
  if (running && !cur && b.h > e.hp / e.maxHp * 100 + 1) { /* theirs is fresher: keep the damage we had done */ emit('coop:carry', { id, dmg: Math.round(e.maxHp * (b.h / 100) - e.hp) }); }
  if (cur && cur.peer === peer && cur.b.n === b.n && cur.b.q === b.q && Math.abs(cur.b.x - b.x) + Math.abs(cur.b.z - b.z) < 1e-6) return;   // an old snapshot repeated is not a sign of life
  if (cur && cur.peer !== peer && now - cur.at < QUIET && cur.peer < peer) return;
  heard.set(id, { peer, at: now, b: { i: id, x: num(b.x, -200, 200), z: num(b.z, -200, 200), a: num(b.a, -7, 7, 0), h: num(b.h, 0, 100, 100), s: STATES[b.s | 0] || 'idle', m: Object.hasOwn(MOVES, b.m) ? b.m : null, q: num(b.q, 0, 1e9, 0), p: !!b.p, n: num(b.n, 0, 1e9, 0) } });
}
export const peerGone = (peer) => { for (const [id, h] of heard) if (h.peer === peer) h.at = 0; };

/** What we say about the boss we are running, or undefined. */
export function sayBoss() {
  for (const id of IDS) {
    const e = boss(id), dead = over.get(id);
    if (dead > Date.now()) return { i: id, x: e ? +e.x.toFixed(2) : 0, z: e ? +e.z.toFixed(2) : 0, a: 0, h: 0, s: 6, q: 0, n: Math.floor(performance.now() / 1000) };
    if (!e || !e.awake || e.remote || e.dead || G.player.dead) continue;
    const key = e.state + (e.move || ''), w = swings.get(id) || { key: '', t: 0, n: 0 };
    if (key !== w.key || e.t < w.t) w.n++; w.key = key; w.t = e.t; swings.set(id, w);
    return { i: id, x: +e.x.toFixed(2), z: +e.z.toFixed(2), a: +(e.a % 6.2832).toFixed(2), h: +(e.hp / e.maxHp * 100).toFixed(1), s: Math.max(0, STATES.indexOf(e.state)), m: e.move || '', q: w.n, p: e.phase2 ? 1 : 0, n: Math.floor(performance.now() / 1000) };
  }
}
on('boss:died', ({ id }) => { over.set(id, Date.now() + 5000); });

function follow(e, dt) {
  const h = heard.get(e.id); if (!h) return; const b = h.b, k = 1 - Math.exp(-dt * 12);
  const ox = e.x, oz = e.z;
  // Once a swing starts it is played here from its first frame, on the spot where its tell is drawn, lunge and all.
  // The runner's position is picked up again afterwards: late is allowed, unannounced is not.
  const swinging = e.state === 'attack' && e.move; e.poise = 0;
  if (swinging) { /* stay with the tell */ } else if (Math.hypot(b.x - e.x, b.z - e.z) > 8) { e.x = b.x; e.z = b.z; } else { e.x += (b.x - e.x) * k; e.z += (b.z - e.z) * k; }
  e.speed = Math.hypot(e.x - ox, e.z - oz) / Math.max(dt, .001);
  const hp = e.maxHp * b.h / 100;                           // our own swings show at once; the runner's number settles it
  e.hp = Math.max(1, e.hp + (hp - e.hp) * Math.min(1, dt * (hp < e.hp ? 14 : 3)));
  if (b.p && !e.phase2) { e.phase2 = true; e.windMul = .86; if (e.awake) phaseTwo(e); }
  e.immune = b.s === 'roar';
  if (b.q !== e.heardQ && !(swinging && b.s !== 'stagger' && b.s !== 'roar')) {      // let the swing on screen finish first
    e.heardQ = b.q; cancelMove(e); e.t = 0;
    if (b.s === 'attack' && b.m) { e.a = b.a; startMove(e, b.m, 1); } else e.state = b.s === 'attack' || b.s === 'dead' ? 'idle' : b.s;
  }
  if (e.state === 'attack' && e.move) { if (updateMove(e, dt, b.a, 6)) { cancelMove(e); e.state = 'idle'; e.t = 0; } } else e.a += clamp(angDiff(e.a, b.a), -4 * dt, 4 * dt);
}
/** Every frame, before the bosses move. */
export function updateCoop() {
  const now = Date.now();
  for (const id of IDS) {
    const h = heard.get(id), e = boss(id); if (!e || e.dead) continue;
    const live = h && now - h.at < QUIET && (h.peer < me || !e.awake || e.remote);
    if (live && h.b.h <= 0) { e.remote = null; if (Math.hypot(G.player.x - e.x, G.player.z - e.z) < 30) hurtEnemy(e, 1e5, { faction: 'peer', x: e.x + 1, z: e.z }, 'heavy'); heard.delete(id); continue; }
    if (live && !e.remote) { cancelMove(e); e.remote = follow; e.heardQ = -1; e.hp = Math.max(1, e.maxHp * h.b.h / 100); }
    else if (!live && e.remote) {                           // the runner went quiet
      cancelMove(e); e.remote = null; e.immune = false; e.state = 'idle'; e.t = 0; e.cool = .8; heard.delete(id);
      if (!e.awake) { e.hp = e.maxHp; e.phase2 = false; e.windMul = 1; e.x = e.hx; e.z = e.hz; e.state = 'rest'; }   // only watching: it settles back
    }
  }
}
/** A friend's hit on the boss we run. */
on('peer:hit', ({ id, dmg }) => { const e = boss(id); if (e && !e.dead && !e.remote && e.awake) hurtEnemy(e, dmg, { faction: 'peer', x: e.x + Math.sin(e.a), z: e.z + Math.cos(e.a) }, 'light1'); });
