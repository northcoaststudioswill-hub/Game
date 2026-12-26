// okafor. The last nine seconds: recording, looping, fighting, and the trade.
import { G, on, emit, num, dist, angTo, angDiff, uid, clamp } from './state.js';
import { MOVES } from './moves.js';
import { MAP } from './map.js';
import { startMove, updateMove, cancelMove, registerDamage } from './combat.js';
import { damagePlayer, dmgMul, give } from './player.js';
import { putEcho, takeEcho } from './store.js';
import { sfx } from './audio.js';
import { toast } from './hud.js';
export const HZ = 10, LEN = 90, CODES = ['idle', 'run', 'roll', 'hurt', 'stagger', 'rest', 'gather', 'dead', 'drink', 'light1', 'light2', 'light3', 'heavy', 'heavyB'];
const DRIFT = 3.5, LOCK_MS = 600000, buf = []; // buf: [x,z,a,code] newest last
let acc = 0, toggle = false, lastSwing = null, recording = null;
export const recent = () => buf;
export const flat = b => b.flatMap(s => [+s[0].toFixed(2), +s[1].toFixed(2), +s[2].toFixed(2), s[3]]);

export function initEchoes() {
  registerDamage({ echo(e, src) { if (e.stutter > 0) return; e.stutter = 1.2; cancelMove(e); e.state = 'hurt'; e.t = 0; sfx('echoHit', { x: e.x, z: e.z }); emit('echo:struck', { e, src }); } });
  on('player:swing', () => { toggle = !toggle; });
  on('player:died', d => {
    if (buf.length < 12) return; const p = G.player;
    const rec = { id: uid(), uid: G.uid || 'me', name: p.name || '', x: d.x, z: d.z, s: flat(buf), scrap: p.scrap, coolant: p.coolant, cause: d.cause, at: Date.now(), power: dmgMul(), weapon: p.weapon };
    p.scrap = 0; p.coolant = 0; addEcho(rec); putEcho(rec); emit('echo:made', rec); G.fx.echoBorn(d.x, d.z); buf.length = 0;
  });
  on('player:respawn', () => { buf.length = 0; });
}
const codeNow = p => p.state === 'attack' ? (p.move === 'heavy' && toggle ? 13 : CODES.indexOf(p.move)) : Math.max(0, CODES.indexOf(p.state));
export function addEcho(rec) {
  if (!rec || !Array.isArray(rec.s) || rec.s.length < 40 || G.echoes.some(e => e.id === rec.id)) return null;
  const b = MAP.bounds, s = []; for (let i = 0; i + 3 < rec.s.length && s.length < LEN; i += 4) s.push([num(rec.s[i], b.x0, b.x1, 0), num(rec.s[i + 1], b.z0, b.z1, 0), num(rec.s[i + 2], -100, 100, 0), Math.floor(num(rec.s[i + 3], 0, CODES.length - 1, 0))]);
  const e = { id: String(rec.id).slice(0, 60), kind: 'player', faction: 'echo', echo: true, puppet: true, rec, s, i: 0, f: 0, x: s[0][0], z: s[0][1], a: s[0][2], r: .45, hp: 1, maxHp: 1, state: 'idle', t: 0, ox2: 0, oz2: 0, mine: rec.uid === (G.uid || 'me') || rec.uid === 'me', weapon: num(rec.weapon, 1, 6, 1), power: num(rec.power, .5, 6, 1), sentry: !!rec.sentry, active: false, fade: 0, stutter: 0, dead: false, speed: 0, vx: 0, vz: 0 };
  G.echoes.push(e);
  if (!e.sentry) G.interact.set('echo:' + e.id, { get id() { return 'echo:' + e.id; }, get x() { return e.x; }, get z() { return e.z; }, r: 1.7, hold: 0, label: () => locked(e) ? '' : `Take ${num(rec.scrap, 0, 1e6, 0)} scrap. ${e.mine ? 'Your echo' : 'Their echo'} ends`, act: () => claim(e) });
  return e;
}
const locked = e => !e.mine && Date.now() - num(e.rec.at, 0, 1e15, 0) < LOCK_MS;
export function removeEcho(id) { const i = G.echoes.findIndex(e => e.id === id); if (i < 0) return; const e = G.echoes[i]; cancelMove(e); e.gone = true; G.echoes.splice(i, 1); G.interact.delete('echo:' + id); }
async function claim(e) {
  if (e.taking) return; e.taking = true; const got = await Promise.resolve(takeEcho(e.id)).catch(() => null);
  if (!got) { e.taking = false; return; } // store.js says why, and removes it if it is truly gone
  const scrap = Math.floor(num(e.rec.scrap, 0, 1e6, 0)), coolant = Math.floor(num(e.rec.coolant, 0, 1e6, 0)); give({ scrap, coolant }); sfx('echoEnd'); G.fx.echoGone?.(e.x, e.z); removeEcho(e.id); emit('echo:taken', { id: e.id, scrap });
}
export function recordSentry() { return new Promise(res => { buf.length = 0; recording = { t: 0, res }; emit('record:start'); }); }
export const recordingLeft = () => recording ? Math.max(0, 9 - recording.t) : 0;
export function scoreRecording(s) { let pts = 0, last = -1; for (let i = 3; i < (s?.length || 0); i += 4) { const c = s[i]; if (c !== last && c >= 9) pts += MOVES[CODES[c] === 'heavyB' ? 'heavy' : CODES[c]]?.dmg || 0; last = c; } return Math.round(clamp(pts / 3.2, 0, 100)); }

export function updateEchoes(dt) {
  const p = G.player;
  if (G.mode === 'play' && !p.dead) { acc += dt; while (acc >= 1 / HZ) { acc -= 1 / HZ; buf.push([p.x, p.z, p.a, codeNow(p)]); if (buf.length > LEN) buf.shift(); } }
  if (recording) { recording.t += dt; if (p.dead) { recording.res(null); recording = null; } else if (recording.t >= 9) { const r = recording; recording = null; r.res(flat(buf)); emit('record:end'); } }
  // three count: the nearest three with something to fight
  const near = G.echoes.filter(e => dist(e, p) < 26 || e.sentry && G.enemies.some(f => !f.dead && f.raid)).sort((a, b) => (b.mine - a.mine) * 6 + dist(a, p) - dist(b, p)).slice(0, 3);
  for (const e of G.echoes) {
    e.active = near.includes(e) && !e.stutter; e.fade += ((near.includes(e) ? 1 : .35) - e.fade) * Math.min(1, dt * 4);
    if (dist(e, p) > 45) continue; play(e, dt);
  }
}
function play(e, dt) {
  e.stutter = Math.max(0, e.stutter - dt); if (e.state !== 'attack') e.t += dt;
  if (e.stutter > 0) return; if (e.state === 'hurt') { e.state = 'idle'; e.t = 0; }
  if (e.gap > 0) { e.gap -= dt; e.loop = Math.max(0, e.gap / .7); if (e.gap <= 0) { e.i = 0; e.f = 0; } return; }
  const prev = e.i; e.f += dt * HZ; e.i = Math.floor(e.f); if (e.i >= e.s.length - 1) { e.gap = .7; cancelMove(e); e.state = 'idle'; return; }
  const a = e.s[e.i], b = e.s[e.i + 1], k = e.f - e.i; let foe = null, fd = 7;
  for (const f of G.enemies) { if (f.dead) continue; const d = dist(e, f) - f.r; if (d < fd) { fd = d; foe = f; } }
  const bx = a[0] + (b[0] - a[0]) * k, bz = a[1] + (b[1] - a[1]) * k;
  if (foe && fd > 1.3) { const w = angTo(e, foe), v = 2.2 * dt; e.ox2 += Math.sin(w) * v; e.oz2 += Math.cos(w) * v; } else if (!foe) { e.ox2 *= 1 - dt; e.oz2 *= 1 - dt; }
  const o = Math.hypot(e.ox2, e.oz2); if (o > DRIFT) { e.ox2 *= DRIFT / o; e.oz2 *= DRIFT / o; }
  const nx = bx + e.ox2, nz = bz + e.oz2; e.speed = Math.hypot(nx - e.x, nz - e.z) / Math.max(dt, .001); e.x = nx; e.z = nz;
  let face = a[2] + angDiff(a[2], b[2]) * k; if (foe && a[3] >= 9) { const d = angDiff(face, angTo(e, foe)); face += clamp(d, -.9, .9); }
  if (e.i !== prev || e.f < .2) { const c = a[3], was = e.i ? e.s[e.i - 1][3] : -1; if (c !== was) { const name = CODES[c]; if (c >= 9) { startMove(e, name === 'heavyB' ? 'heavy' : name, .5 * e.power); e.a = face; } else if (e.state !== 'attack' || name === 'roll') { cancelMove(e); e.state = name; e.t = 0; } } }
  if (e.state === 'attack') { if (updateMove(e, dt, face, 14)) { cancelMove(e); e.state = 'idle'; e.t = 0; } } else e.a = face;
}
export { damagePlayer };
