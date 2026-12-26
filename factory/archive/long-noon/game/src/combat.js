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
  const p = G.player, me = b === p, mine = o.from === p, ang = o.from ? Math.atan2(b.y - o.from.y, b.x - o.from.x) : 0;
  // Third blind cut: a machine that isn't reeling catches the tool and answers.
  if (mine && !o.heavy0 && b.catches?.(o)) { p.poise = 20; p.act = 'hurt'; p.t = 0; p.ph = null; p.hurtLen = 0.46; p.stam = Math.max(0, p.stam - 18); p.rest = 0.8; p.kx = Math.cos(ang + Math.PI) * 5; p.ky = Math.sin(ang + Math.PI) * 5; hitstop(0.1); shake(5); paint.burst('catch', (b.x + p.x) / 2, (b.y + p.y) / 2, { ang, z: 1.1 }); sfx('catch'); emit('caught', { b }); return false; }
  let k = b.vuln || 1, pk = 1, tone = 'hit';
  if (mine) { // where your feet are, and where theirs are
    const dark = p.shade, reel = b.act === 'stagger'; k *= dark ? 1 : 0.6; if (b.soft) { k *= b.kind === 'tick' ? 3 : 1.5; pk = o.heavy0 ? 2.2 : 1.2; } else if (!b.boss) { k *= reel ? 1 : 0.65; pk = 0.6; }
    if (o.riposte) { k *= 2.5; pk = b.boss ? 3 : 99; } tone = k >= 1.5 ? 'sunhit' : k < 0.62 ? 'dull' : 'hit'; if (tone === 'dull') emit('dullhit', { b });
    if (!o.heavy && !o.riposte && b.act === 'attack' && b.ph !== 'recover') pk = 0; // light cuts never stop a machine that has begun
  } else if (o.from) k *= o.from.soft ? 0.65 : o.from.boss || o.from.first || o.from.debt ? 1 : 1.1;
  dmg *= k; b.hp -= dmg; b.flash = 1; b.aggro = true; b.sinceHit = 0;
  b.poise -= (o.poise || 10) * pk * (b.steady > 0 && !o.riposte ? 0.35 : 1);
  const push = (o.push ?? (o.heavy ? 8 : 4.5)) * (o.riposte ? 1.5 : 1) / (b.mass || 1); b.kx = Math.cos(ang) * push; b.ky = Math.sin(ang) * push; if (mine && push > 5) b.shoved = 0.5;
  if (o.from) {
    const kill = b.hp <= 0 && !me, big = o.heavy || kill || tone === 'sunhit'; hitstop(kill ? 0.13 : big ? 0.11 : me ? 0.09 : tone === 'dull' ? 0.025 : 0.055); shake(me ? 9 : kill ? 8 : big ? 7 : tone === 'dull' ? 1 : 3);
    paint.burst(tone === 'dull' ? 'dull' : o.heavy || kill ? 'heavyhit' : 'hit', b.x, b.y, { ang, z: b.h * 0.6, mine: !me }); if (tone === 'sunhit') paint.burst('sunhit', b.x, b.y, { ang, z: b.h * 0.6 });
    sfx(me ? 'ouch' : o.heavy ? 'heavyhit' : tone); if (o.heavy && tone === 'sunhit') sfx('sunhit'); emit('hit', { a: o.from, b, dmg, heavy: !!o.heavy, tone });
  }
  if (b.hp <= 0) { b.hp = 0; b.onDeath?.(o); } else if (b.poise <= 0) b.onStagger?.(o);
  return true;
}
