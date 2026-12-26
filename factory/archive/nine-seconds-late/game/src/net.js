// Other people, live. Your state goes out about ten times a second when it changes; theirs comes in as actors.
// Enemies are simulated by each player, so a friend's swing lands on YOUR husk where you see it land.
// Bosses are the exception: damage is shared through 'hit' while two people stand in the same fight.
import { G, on, emit, num, dist, angDiff } from './state.js';
import { MOVES } from './moves.js';
import { startMove, updateMove, cancelMove } from './combat.js';
import { text } from './db.js';
import { toast } from './hud.js';
import { hearBoss, peerGone, sayBoss, setMe, updateCoop } from './coop.js';

const STATES = ['idle', 'run', 'roll', 'attack', 'hurt', 'stagger', 'rest', 'gather', 'dead'];
const SEND = .1, STALE = 12000, MAX = 12;
let room = null, acc = 0, last = '', n = 0;
const peers = new Map();

function fresh(id) {
  return { id: 'peer-' + id, kind: 'player', faction: 'peer', x: 0, z: 0, a: 0, r: .45, hp: 100, maxHp: 100, state: 'idle', t: 0, move: null, vx: 0, vz: 0, speed: 0, invuln: true, puppet: true, dead: false, name: '', tx: 0, tz: 0, ta: 0, seen: 0, seq: -1, first: true };
}
function take(p) {
  if (p.sameTab) setMe(p.peer);
  if (p.sameTab || !p.presence || typeof p.presence !== 'object') return;
  const d = p.presence, id = String(p.peer).slice(0, 40);
  if (!Number.isFinite(d.x) || !Number.isFinite(d.z)) return;
  let a = peers.get(id); if (!a) { if (peers.size >= MAX) return; a = fresh(id); peers.set(id, a); }
  a.tx = num(d.x, -200, 200); a.tz = num(d.z, -200, 200); a.ta = num(d.a, -7, 7, 0); a.name = text(d.n, 16) || 'Nobody'; a.seen = Date.now();
  a.maxHp = 100; a.hp = num(d.h, 0, 100, 100); a.speed = num(d.v, 0, 12, 0);
  if (a.first || Math.hypot(a.tx - a.x, a.tz - a.z) > 9) { a.x = a.tx; a.z = a.tz; a.a = a.ta; a.first = false; }
  hearBoss(id, d.b);
  const s = STATES[d.s | 0] || 'idle', q = num(d.q, 0, 1e9, 0);
  if (s !== a.state || q !== a.seq) { a.state = s; a.t = 0; a.seq = q; cancelMove(a); a.dead = s === 'dead';
    if (s === 'attack') { if (/^(light[123]|heavy)$/.test(d.m) && Object.hasOwn(MOVES, d.m)) startMove(a, d.m, 1); else a.state = 'idle'; } }
}
function list() {
  G.peers.length = 0; for (const a of peers.values()) G.peers.push(a);
  if (G.peers.length > n) toast(`${G.peers[G.peers.length - 1].name} is here`);
  n = G.peers.length; G.online = n;
}
export async function initNet() {
  if (typeof window.claude?.use !== 'function') return;
  try {
    room = await window.claude.use('room'); if (!room) return;
    room.onPeers((ev) => { for (const p of ev.peers || []) take(p); for (const p of ev.left || []) { const id = String(p.peer).slice(0, 40); peers.delete(id); peerGone(id); } list(); });
    room.on('hit', (m) => {
      if (m.sameTab || !m.data) return;
      const from = peers.get(String(m.peer).slice(0, 40)), id = text(m.data.id, 24), dmg = num(m.data.d, 0, 90, 0);
      if (from && id && dmg > 0 && dist(from, G.player) < 40) emit('peer:hit', { id, dmg });
    });
  } catch { room = null; }
}
/** bosses.js: tell friends in the same fight what you did to it. */
export function shareHit(id, dmg) { if (room && peers.size) room.emit('hit', { id, d: Math.round(dmg) }).catch(() => {}); }
on('coop:carry', ({ id, dmg }) => { if (dmg > 0) shareHit(id, Math.min(dmg, 90)); });
on('enemy:hit', ({ e, dmg, by } = {}) => { if (e?.boss && by === 'player') shareHit(e.kind, dmg); });

let quiet = 0, seq = 0, was = '', wasT = 0;
export function updateNet(dt) {
  updateCoop();
  for (const [id, a] of peers) {
    if (Date.now() - a.seen > STALE && a.speed > 0) a.speed = 0;
    const k = 1 - Math.exp(-dt * 11), x = a.x, z = a.z;
    a.x += (a.tx - a.x) * k; a.z += (a.tz - a.z) * k; a.a += angDiff(a.a, a.ta) * k;
    if (a.state === 'attack' && a.move) { if (updateMove(a, dt, null)) { cancelMove(a); a.state = 'idle'; a.t = 0; } } else a.t += dt;
    if (dt > 0) { a.vx = (a.x - x) / dt; a.vz = (a.z - z) / dt; }
  }
  const p = G.player; if (!room || !p || G.mode === 'title') return;
  const key = p.state + (p.move || ''); if (key !== was || p.t < wasT) seq++; was = key; wasT = p.t;    // a new swing even if it is the same swing
  if ((acc += dt) < SEND) return; acc = 0;
  const msg = { x: +p.x.toFixed(2), z: +p.z.toFixed(2), a: +((p.a % 6.2832)).toFixed(2), s: Math.max(0, STATES.indexOf(p.state)), q: seq, m: p.move || '', h: Math.round(p.hp / p.maxHp * 100), v: +(p.speed || 0).toFixed(1), n: p.name || '' };
  const b = sayBoss(); msg.b = b || null;                  // null clears it from our presence
  const j = JSON.stringify(msg); if (j === last && ++quiet < 10) return; quiet = 0; last = j;
  Promise.resolve(room.presence(msg)).catch(() => {});
}
