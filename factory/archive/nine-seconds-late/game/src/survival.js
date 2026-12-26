// Cold. The moon takes heat; relays, fed hearths, lamps and killing give it back.
import { G, on, clamp, dist } from './state.js';
import { damagePlayer } from './player.js';
import { toast } from './hud.js';

const DRAIN = .42, WARM = 14, LAMP = 1.6, FROST = 3, KILL = 7;   // per second; KILL is once per enemy
let said = 0, grace = 0;
export function warmth(p) {
  let w = 0;
  for (const s of G.shrines.values()) if (dist(s, p) < 9) return WARM;
  for (const s of G.structures.values()) {
    if (s.type === 'hearth' && s.lit && dist(s, p) < 10) return WARM;
    if (s.type === 'lamp' && s.lit && dist(s, p) < 4) w = LAMP;
  }
  return w;
}
on('enemy:died', ({ by } = {}) => { const p = G.player; if (p && !p.dead && by === 'player') p.heat = clamp(p.heat + KILL, 0, p.maxHeat); });
on('player:respawn', () => { if (G.player) G.player.heat = G.player.maxHeat; grace = 0; said = 0; });
export function updateSurvival(dt) {
  const p = G.player; if (!p || p.dead || G.mode === 'title') return;
  if (!Number.isFinite(p.heat)) p.heat = p.maxHeat || 100;
  grace += dt;
  const w = warmth(p);
  p.warm = w > 0;                                         // hud reads this
  p.heat = clamp(p.heat + (w || (grace > 60 ? -DRAIN : 0)) * dt, 0, p.maxHeat);
  if (p.heat > 30) said = 0; else if (p.heat < 25 && said < 1) { said = 1; toast('Suit heat low. Find a relay or a running reactor'); }
  if (p.heat <= 0) {
    if (said < 2) { said = 2; toast('Suit heat gone'); }
    p.hp -= FROST * dt;
    if (p.hp <= 1) { p.hp = 1; p.invuln = 0; damagePlayer(20, null, 'cold', p.x, p.z); }
  }
}
