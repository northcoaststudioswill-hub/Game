// Hunger, cold, rest. Owner: marchetti.
import { G, W, clamp, dist, emit } from './state.js';
import { floorAt, piecesNear } from './base.js';
import { hurt } from './player.js';
import { FOOD } from './economy.js';

let tick = 0, wasNight = false;
export const warmAt = (a) => piecesNear(a.x, a.z, 7).some((p) => p.k === 'light' || p.k === 'bench') || (floorAt(a.x, a.z) > -90 && piecesNear(a.x, a.z, 3).some((p) => p.k === 'roof'));
/** Rest at your bed: heals, and an hour of the world goes by. Returns a string if you cannot. */
export function rest(a) {
  if (!a.bed || dist(a, a.bed) > 3) return 'You need your own bed';
  if (G.enemies.some((e) => !e.dead && e.team !== a.team && dist(e, a) < 14)) return 'Not with somebody this close';
  a.hp = a.maxHp; a.stam = a.maxStam; a.cold = 0; a.food = Math.max(5, a.food - 12);
  W.born -= 125e3; W.ferry.next -= 50e3; emit('rest', { x: a.x, z: a.z, actor: a }); return true;   // two and a half hours of a 24-hour day
}
export function update(dt) {
  const dark = G.night > 0.4; if (dark !== wasNight) { wasNight = dark; emit(dark ? 'night' : 'day', {}); }
  if (G.mode !== 'play' && G.mode !== 'menu') return;
  if ((tick += dt) < 0.5) return; const s = tick; tick = 0;
  const p = G.player; if (p.dead || !p.inv) return;
  p.food = clamp(p.food - s * 100 / FOOD.empty, 0, 100);
  p.warm = !dark || warmAt(p); p.cold = clamp(p.cold + s * (p.warm ? -0.12 : 0.011));
  p.regenMul = (p.food < 15 ? 0.6 : 1) * (1 - Math.max(0, p.cold - 0.5) * 0.8);
  if (p.food <= 0) hurt(FOOD.starve * s, null, { quiet: true, how: 'hunger' }); if (p.cold >= 1) hurt(2.2 * s, null, { quiet: true, how: 'cold' });
  if (!p.dead && p.food > 60 && p.cold < 0.3 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 0.5 * s);
}
