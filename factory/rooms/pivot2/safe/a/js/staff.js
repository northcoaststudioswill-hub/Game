// staff.js (doyle): who stands in the Grand Hotel, and what lives outside it. The fighting brain is Voss's enemies.js; this file says who has it.
import { G, on, emit, dist, angDiff, clamp } from './state.js';
import { KINDS, spawnEnemy, despawn, survivorSwing, roll } from './enemies.js';
import { MOVES, locomote, everyone, nearPlayer } from './combat.js';
import { roll as loot } from './economy.js';
import { act, ready } from './links.js';
import { sfx } from './audio.js';
import * as fx from './fx.js';

const rnd = (a, b) => a + Math.random() * (b - a);
const bite = (w, s, r, dmg, reach, arc, lunge, near, far, k, o = {}) => ({ w, s, r, cost: 0, dmg, poise: 20, reach, arc, lunge, near, far, k, stop: o.heavy ? .1 : .06, heavy: false, ...o });
Object.assign(KINDS, {
  guard:   { hp: 115, walk: 1.15, run: 3.7, sight: 17, r: .42, poise: 46, turn: 4.4, ring: 3.1, cool: [.5, 1.2], moves: {} },
  porter:  { hp: 190, walk: .95, run: 2.9, sight: 15, r: .5, poise: 62, turn: 3.4, ring: 3.2, cool: [.7, 1.5], mass: 1.8, stag: 1.3, moves: {} },
  // Circles wide, crouches, then one long pounce. Step aside and it lands past you, slow to turn.
  stalker: { hp: 56, walk: 1.3, run: 5.4, sight: 17, r: .42, poise: 18, turn: 3.6, ring: 4.8, cool: [.9, 1.7], stag: 1.1, moves: { light1: bite(.45, .14, .65, 13, 1.7, .9, .7, 0, 2.0, 3), heavy: bite(.72, .26, 1.15, 24, 1.5, .8, 5.4, 2.6, 6.4, 3, { heavy: true }) } },
  crab:    { hp: 24, walk: .9, run: 2.6, sight: 8, r: .4, poise: 8, turn: 3, ring: 2.4, cool: [.9, 1.8], moves: { light1: bite(.65, .14, .9, 9, 1.8, 1.0, .5, 0, 2.2, 1) } },
  grazer:  { hp: 60, walk: .8, run: 6.1, sight: 0, r: .5, poise: 14, turn: 5, ring: 9, cool: [9, 9], moves: {} },
});
const BODY = { porter: 'guard', crab: 'spitter' };   // drawn as
const TABLE = { guard: 'guard', porter: 'guard', gunner: 'guard', stalker: 'beast', grazer: 'beast', crab: 'crab', spitter: 'crab' };

/** o.role picks the numbers, kind picks the body. */
export function make(role, x, z, o = {}) {
  const e = spawnEnemy(role, x, z, o); e.hot = []; e.role = role; e.kind = BODY[role] || role;
  if (role === 'guard' || role === 'porter') {
    e.swing = () => survivorSwing(e); e.bold = role === 'porter' ? .9 : .45; e.skill = .3;
    e.react0 = (dt, d, p) => { // one in three steps out of a heavy it can see coming; nobody dodges lights
      e.react = (e.react || 0) - dt; const w = p.act; if (role === 'porter' || w?.type !== 'atk' || w.phase !== 0 || !w.mv.heavy || d > 4 || e.react > 0 || w === e.saw) return false;
      if (w.t < w.w * .5) return false; e.saw = w; return Math.random() < e.skill ? roll(e, Math.atan2(p.x - e.x, p.z - e.z) + (Math.random() < .5 ? 1.5 : -1.5)) : false;
    };
    e.onDry = () => { e.weapon = 'cutter'; e.cool = 1; };
    if (e.weapon === 'pipegun') { e.inv = { shell: 5 }; e.mag = { pipegun: 1 }; e.skill = -2.2; }   // hired help: loud, not accurate
  }
  if (role === 'grazer') { e.own = true; e.post = true; Object.defineProperty(e, 'state', { get: () => 'loiter', set() {} }); // to the shared brain it only ever stands about; its legs are in herd()
     e.graze = rnd(1, 5); e.aggro = (by) => { e.scare = 7; e.from = by || e.from; for (const f of G.enemies) if (f.role === 'grazer' && f !== e && dist(e, f) < 14) { f.scare = 6; f.from = by; } }; }
  return e;
}

const roleOf = (s, team) => team === 'staff' ? (s.weapon === 'maul' ? 'porter' : 'guard') : s.weak ? 'crab' : s.graze ? 'grazer' : s.kind || 'stalker';
/** Everybody the map asks for who isn't standing there already. Never where the player can see it happen. */
export function respawn(all = false) {
  const p = G.player; for (const e of [...G.enemies]) if (e.placed && (all === true || (e.dead ? dist(e, p) > 25 : dist(e, p) > 60 && e.state === 'loiter'))) despawn(e);
  const have = new Set(G.enemies.map((e) => e.spot)), put = (list, team) => (list || []).forEach((s, i) => {
    const id = team + (s.id ?? i); if (have.has(id) || Math.hypot(s.x - p.x, s.z - p.z) < 14) return; const role = roleOf(s, team);
    const e = make(role, s.x, s.z, { placed: true, spot: id, team, yaw: s.yaw ?? rnd(-3, 3), ...(s.weapon ? { weapon: s.weapon } : {}) }); e.y = act.heightAt ? act.heightAt(s.x, s.z) : 0;
    if (s.patrol?.length > 1) { e.patrol = s.patrol; e.leg = 0; e.post = true; e.pause = rnd(0, 2); } else if (team === 'staff') e.post = true;
  });
  put(act.GUARDS, 'staff'); put(act.CRITTERS, 'wild'); put((act.ANIMALS || []).flatMap((a) => [{ ...a, graze: true }, { x: a.x + 3, z: a.z + 2, graze: true }]), 'herd');
}

function patrol(e, dt) { // a beat, a pause to look about, back again
  if (e.state !== 'loiter' || e.act) return; if ((e.pause -= dt) > 0) { e.yaw += Math.sin(G.t * .9 + e.seed * 9) * .5 * dt; return; }
  const q = e.patrol[e.leg], dx = q.x - e.x, dz = q.z - e.z, d = Math.hypot(dx, dz); if (d < .5) { e.leg = (e.leg + 1) % e.patrol.length; e.pause = rnd(1.2, 3); e.hx = q.x; e.hz = q.z; return; }
  e.yaw += clamp(angDiff(e.yaw, Math.atan2(dx, dz)), -3 * dt, 3 * dt); locomote(e, dx / d * e.K.walk, dz / d * e.K.walk, dt);
}
function herd(e, dt) {
  if (e.dead || e.act || dist(e, G.player) > 120) return;
  e.look = (e.look || 0) - dt; if (e.look <= 0) { e.look = .35; for (const o of everyone()) { if (!o || o.dead || o.role === 'grazer' || (o === G.player && G.mode !== 'play')) continue; const d = dist(e, o), loud = (o.act?.name === 'roll' || Math.hypot(o.vx || 0, o.vz || 0) > 5.5) ? 15 : 8.5; if (d < loud) { if (!(e.scare > 0) && nearPlayer(e, 30)) sfx('rustle', { x: e.x, z: e.z }); e.scare = 3.5; e.from = o; } } }
  if (e.scare > 0 && e.from) {
    e.scare -= dt; e.puff = Math.min(9, (e.puff || 0) + dt); const v0 = e.puff > 5 ? 4.1 : e.K.run, far = Math.hypot(e.x - e.hx, e.z - e.hz) > 38;   // five seconds of sprint in it, and it won't leave its own ground
    const a = far ? Math.atan2(e.hx - e.x, e.hz - e.z) + (e.seed > .5 ? .8 : -.8) : Math.atan2(e.x - e.from.x, e.z - e.from.z) + Math.sin(G.t * 1.7 + e.seed * 20) * .5; let tx = e.x + Math.sin(a) * 14, tz = e.z + Math.cos(a) * 14; if (Math.abs(tx) > 185 || Math.abs(tz) > 185) { tx = e.hx; tz = e.hz; }
    const v = act.steer?.(e, tx, tz), b = v && (v.x || v.z) ? Math.atan2(v.x, v.z) : a; e.yaw += clamp(angDiff(e.yaw, b), -e.K.turn * dt, e.K.turn * dt); locomote(e, Math.sin(e.yaw) * v0, Math.cos(e.yaw) * v0, dt);
  } else {
    e.puff = Math.max(0, (e.puff || 0) - dt * .6);
    e.graze -= dt; if (e.graze <= 0) { e.graze = rnd(3, 8); e.go = Math.random() < .6 ? Math.atan2(e.hx + rnd(-7, 7) - e.x, e.hz + rnd(-7, 7) - e.z) : null; }
    if (e.go != null) { e.yaw += clamp(angDiff(e.yaw, e.go), -2 * dt, 2 * dt); locomote(e, Math.sin(e.yaw) * e.K.walk, Math.cos(e.yaw) * e.K.walk, dt); } else locomote(e, 0, 0, dt);
  }
}
export function init() {
  ready.then(() => respawn(true)).catch(() => {}); on('dressed', () => { night = null; respawn(true); });
  on('left', ({ missed }) => { if (missed.includes(G.player)) night = { t: 0, n: 0 }; }); on('overboard', ({ actor }) => { if (actor === G.player) night ||= { t: 0, n: 0 }; });
  on('docked', () => { night = null; for (const e of [...G.enemies]) if (e.night && !e.dead) { e.foe = null; e.state = 'return'; e.hx = e.x * 2; e.hz = -120; } });   // the lamps are back: they don't like it
  on('enemyDied', ({ enemy: e, by }) => { const t = !e.boss && TABLE[e.role || e.kind]; if (t && e.kind !== 'bot') act.drop(e.x, e.z, loot(t), { name: t === 'guard' ? 'Guard' : t === 'beast' ? 'Carcass' : 'Shell' }); });
  on('shot', ({ by, x, z }) => { for (const e of G.enemies) if (!e.dead && e.role === 'grazer' && Math.hypot(e.x - x, e.z - z) < 45) { e.scare = 6; e.from = by; } else if (!e.dead && e.placed && e.team === 'staff' && e.state === 'loiter' && by?.team !== 'staff' && Math.hypot(e.x - x, e.z - z) < 20 && Math.abs((by.y || 0) - e.y) < 3) { e.foe = by; e.state = 'alert'; e.st = rnd(.3, .9); } });
}
// ---- the boat has gone and taken the light with it. What was under the sand comes to see who is left.
let night = null; const WAVES = [[7, ['crab', 'crab']], [17, ['stalker']], [29, ['stalker', 'crab']], [42, ['stalker', 'stalker']]];
function dusk(dt) {
  const p = G.player; night.t += dt; const w = WAVES[night.n]; if (!w || night.t < w[0] || p.dead) return; night.n++;
  for (const role of w[1]) { let x = 0, z = -60; for (let i = 0; i < 20; i++) { const a = Math.random() * 6.28, d = 15 + Math.random() * 6; x = clamp(p.x + Math.sin(a) * d, -64, 64); z = clamp(p.z + Math.cos(a) * d, -128, -13); if ((act.walkable?.(x, z) ?? true) && Math.hypot(x - p.x, z - p.z) > 11) break; }
    const e = make(role, x, z, { placed: true, night: true, team: 'wild', yaw: Math.atan2(p.x - x, p.z - z) }); e.y = act.heightAt?.(x, z) ?? 0; e.foe = p; e.state = 'alert'; e.st = 1.1; fx.burst(x, e.y + .2, z, { n: 14, color: 0xd8cfbd, speed: 3, size: .14, life: .8 }); sfx('rustle', { x, z }); }
}
export function update(dt) { if (night) dusk(dt); for (const e of [...G.enemies]) { if (e.own) herd(e, dt); else if (e.patrol && !e.dead && dist(e, G.player) < 70) patrol(e, dt); } }
