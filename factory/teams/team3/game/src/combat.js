// okafor. Shared attack machinery: shapes, phases, hits, shots. Players, enemies, bosses and echoes all swing through here.
import { G, emit, angDiff, uid } from './state.js';
import { MOVES } from './moves.js';
import { move as slide, lineClear } from './collide.js';
import { sfx } from './audio.js';
let view, fx, api = {};
export const registerDamage = o => Object.assign(api, o); // {player(dmg,src,moveId,x,z), enemy(e,dmg,src,moveId), echo(e,src)}
export function initCombat(v, f) { view = v; fx = f; }
export const shake = a => view.shake(a * G.settings.shake);

export function inShape(sh, x, z, a, tx, tz, tr) {
  const dx = tx - x, dz = tz - z, s = Math.sin(a), c = Math.cos(a);
  if (sh.type === 'circle') return Math.hypot(dx - s * (sh.ahead || 0), dz - c * (sh.ahead || 0)) < sh.reach + tr * .6;
  const d = Math.hypot(dx, dz);
  if (sh.type === 'ring') return d < sh.reach + tr * .5 && d > sh.inner - tr * .3;
  if (sh.type === 'line') { const f = dx * s + dz * c, l = Math.abs(dx * c - dz * s); return f > -tr && f < sh.reach + tr && l < sh.width / 2 + tr * .8; }
  if (d > sh.reach + tr) return false;
  return d < tr + .5 || Math.abs(angDiff(a, Math.atan2(dx, dz))) < sh.arc / 2 + Math.min(.6, tr / Math.max(d, .1));
}
export const phaseOf = act => { const m = MOVES[act.move]; if (!m) return null; const w = m.wind * (act.windMul || 1); return act.t < w ? ['windup', act.t / w] : act.t < w + m.active ? ['strike', (act.t - w) / m.active] : ['recover', Math.min(1, (act.t - w - m.active) / m.rec)]; };
export const attackLen = act => { const m = MOVES[act.move]; return m ? m.wind * (act.windMul || 1) + m.active + m.rec : 0; };

export function startMove(act, id, dmgMul = 1) {
  act.state = 'attack'; act.move = id; act.t = 0; act.hits = new Set(); act.dmgMul = dmgMul; act.struck = false; act.lockedAim = false;
  act.tell?.end(); act.tell = null;
}
export function cancelMove(act) { act.tell?.end(); act.tell = null; act.move = null; }

// advance the running move by dt; returns true when it is finished. track = angle to turn toward while winding up
export function updateMove(act, dt, track, turn = 6) {
  const m = MOVES[act.move]; if (!m) return true;
  const w = m.wind * (act.windMul || 1), foe = act.faction === 'foe', prev = act.t; act.t += dt;
  // aim commits part-way through the wind-up: the ground shape appears at that moment and never moves again
  const commit = foe ? w * .38 : w * .7;
  if (!act.lockedAim) {
    if (track != null) { const d = angDiff(act.a, track); act.a += Math.sign(d) * Math.min(Math.abs(d), turn * dt); }
    if (act.t >= commit) { act.lockedAim = true; if (foe) { act.tell = fx.tell(m.shape, act.x, act.z, act.a, w - act.t); sfx('tell', { x: act.x, z: act.z, rate: w > .8 ? .7 : 1 }); } }
  }
  if (act.t >= w && !act.struck) {
    act.struck = true; act.tell?.end(); act.tell = null;
    sfx(m.style === 'overhead' || m.style === 'slam' ? 'swingBig' : 'swing', { x: act.x, z: act.z });
    if (m.shot) fire(act, m);
    act.ox = act.x; act.oz = act.z;
  }
  const from = Math.max(prev, w), to = Math.min(act.t, w + m.active);
  if (to > from) {
    // lunges travel during the strike; the player's start a little earlier so swings feel like steps
    if (m.lunge && !act.puppet) { const k = m.lunge * (to - from) / m.active, r = slide(act.x, act.z, act.r, Math.sin(act.a) * k, Math.cos(act.a) * k); act.x = r.x; act.z = r.z; if (r.hit) act.hitWall = true; }
    if (!m.shot) strike(act, m);
  }
  if (prev < w + m.active && act.t >= w + m.active && (m.style === 'overhead' || m.style === 'slam')) {
    const sx = act.x + Math.sin(act.a) * (m.shape.ahead || 0), sz = act.z + Math.cos(act.a) * (m.shape.ahead || 0);
    (foe && fx.slam) ? fx.slam(sx, sz, m.shape.reach) : (fx.dust(sx, sz, 6), fx.ring(sx, sz, m.shape.reach, 0xe4e8e2)); sfx('slam', { x: sx, z: sz, vol: m.dmg / 45 });
    if (foe && m.dmg > 33) shake(.35);
  }
  return act.t >= w + m.active + m.rec;
}
function strike(act, m) {
  // a lunge hits along its path from where it began, so the tell on the ground stays honest
  const line = m.style === 'lunge', ox = line ? act.ox : act.x, oz = line ? act.oz : act.z, reach = Math.hypot(act.x - act.ox, act.z - act.oz) + act.r + .6;
  const sh = line ? { type: 'line', width: m.shape.width, reach: Math.min(m.shape.reach, reach) } : m.shape;
  const test = (t, fn) => { if (act.hits.has(t.id) || !inShape(sh, ox, oz, act.a, t.x, t.z, t.r || .5)) return; if (!lineClear(act.x, act.z, t.x, t.z) && !t.solid && Math.hypot(t.x - act.x, t.z - act.z) > 1.2) return; if (fn(t) !== false) act.hits.add(t.id); };
  if (act.faction === 'foe') {
    test(G.player, p => { if (p.dead) return; return api.player(m.dmg * act.dmgMul, act, act.move, act.x, act.z); });
    for (const e of G.echoes) if (e.active) test(e, t => api.echo(t, act));
    if (act.goal || act.boss) for (const h of G.hittables.values()) test(h, t => { t.hit(m.dmg * act.dmgMul, act, act.move); impact(t.x, 1, t.z, act.a, false); });
  } else {
    for (const e of G.enemies) if (!e.dead && !(act.faction === 'peer' && e.boss)) test(e, t => api.enemy(t, m.dmg * act.dmgMul, act, act.move));
    if (act.faction === 'player') for (const h of G.hittables.values()) test({ ...h, solid: true }, () => { h.hit(m.dmg * act.dmgMul, act, act.move); const d = Math.atan2(h.x - act.x, h.z - act.z); impact(act.x + Math.sin(d) * 1.2, 1, act.z + Math.cos(d) * 1.2, d, m.dmg > 40); G.hitstop = Math.max(G.hitstop, .035); });
  }
}
export function impact(x, y, z, dir, heavy) { fx.hit(x, y, z, dir, heavy); }

function fire(act, m) {
  const s = m.shot, n = s.count || 1;
  for (let i = 0; i < n; i++) {
    const a = act.a + (n > 1 ? (i / (n - 1) - .5) * s.spread : 0);
    G.shots.push({ id: uid(), kind: 'arc', x: act.x + Math.sin(a) * (act.r + .4), y: 1.1, z: act.z + Math.cos(a) * (act.r + .4), vx: Math.sin(a) * s.speed, vz: Math.cos(a) * s.speed, r: s.r, faction: act.faction, src: act, move: act.move, dmg: m.dmg * act.dmgMul, ttl: 1.8, view: fx.shot('arc') });
  }
}
export function updateShots(dt) {
  for (let i = G.shots.length - 1; i >= 0; i--) {
    const s = G.shots[i], nx = s.x + s.vx * dt, nz = s.z + s.vz * dt; s.ttl -= dt;
    let end = s.ttl <= 0 || !lineClear(s.x, s.z, nx, nz);
    s.x = nx; s.z = nz;
    if (!end && s.faction === 'foe') {
      const p = G.player;
      if (!p.dead && Math.hypot(p.x - nx, p.z - nz) < p.r + s.r && api.player(s.dmg, s.src, s.move, s.x, s.z) !== false) end = true;
      for (const e of G.echoes) if (e.active && Math.hypot(e.x - nx, e.z - nz) < .8) { api.echo(e, s.src); end = true; }
    }
    if (end) { fx.spark(s.x, s.y, s.z); s.view.end(); G.shots.splice(i, 1); } else s.view.set(s.x, s.y, s.z);
  }
}
export { emit };
