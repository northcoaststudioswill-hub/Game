// Hits, hit-stop, poise. Owner: Doyle.
import { G, emit, angDiff } from './state.js';
import * as paint from './paint.js';
import { sfx } from './sound.js';
export const hitstop = s => { G.slow = Math.max(G.slow, s); };
export const slowmo = s => { G.slowmo = Math.max(G.slowmo || 0, s); };
export const shake = n => { G.shake = Math.max(G.shake, n); };

// Is b inside a's swing? off turns the swing to one side of where a faces.
export function reaches(a, b, reach, arc, off = 0) {
  const d = Math.hypot(b.x - a.x, b.y - a.y); if (d > reach + b.r) return false;
  if (arc >= 6.2 || (d < a.r + b.r + 0.15 && !off)) return true;
  return Math.abs(angDiff(a.face + off, Math.atan2(b.y - a.y, b.x - a.x))) <= arc / 2 + Math.atan2(b.r, Math.max(d, 0.1));
}
export function strike(a, o, targets) { // o: {reach, arc, off, dmg, poise, heavy, push, hit:Set}
  for (const b of targets) if (!b.dead && !o.hit.has(b) && reaches(a, b, o.reach, o.arc, o.off)) { o.hit.add(b); hurt(b, o.dmg, { from: a, ...o }); }
}
export function hurt(b, dmg, o = {}) {
  if (b.dead) return false;
  if (b.iframe > 0) { emit('dodged', { a: o.from, b }); return false; }
  const me = b === G.player, ang = o.from ? Math.atan2(b.y - o.from.y, b.x - o.from.x) : 0;
  dmg *= b.vuln || 1; b.hp -= dmg; b.flash = 1; b.aggro = true; b.sinceHit = 0;
  // Committed machines shrug off light work; a fresh stagger can't be chained.
  const armour = b.act === 'attack' && (b.ph === 'active' || (b.ph === 'tell' && b.p > 0.45)) ? 0.35 : 1; b.poise -= (o.poise || 10) * (b.burn >= 1 ? 2 : 1) * armour * (b.steady > 0 ? 0.4 : 1);
  const push = (o.push ?? (o.heavy ? 8 : 4.5)) / (b.mass || 1); b.kx = Math.cos(ang) * push; b.ky = Math.sin(ang) * push;
  if (o.from) {
    const kill = b.hp <= 0 && !me; hitstop(kill ? 0.13 : o.heavy ? 0.11 : me ? 0.09 : 0.055); shake(me ? 9 : kill ? 8 : o.heavy ? 7 : 3);
    paint.burst(o.heavy || kill ? 'heavyhit' : 'hit', b.x, b.y, { ang, z: b.h * 0.6, mine: !me });
    sfx(me ? 'ouch' : o.heavy ? 'heavyhit' : 'hit'); emit('hit', { a: o.from, b, dmg, heavy: !!o.heavy });
  }
  if (b.hp <= 0) { b.hp = 0; b.onDeath?.(o); } else if (b.poise <= 0) b.onStagger?.(o);
  return true;
}
