// event.js (whitcomb): what the sea brings. At every high water strapped crates float in and ride the current; anybody with a line can pull one aboard.
// On the ebb they sit down on the seabed. The next wave takes whatever nobody wanted, loose packs on the sand included.
import { G, W, on, emit, clamp, note, nid } from './state.js';
import { roll } from './economy.js';
import { groundAt } from './world-ground.js';
import { phase, current, waterAt, depth, GATHER, isSpring } from './tide.js';
import { floors } from './nav.js';

const DRAUGHT = .35; let due = 0;
const crates = () => Object.values(W.boxes).filter(b => b.float);
function drop(n) { // out past the ring, so they come drifting through everybody
  const c = GATHER[(phase().n - 1) % GATHER.length]; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = 34 + Math.random() * 42, x = clamp(c.x + Math.sin(a) * d, -185, 185), z = clamp(c.z + Math.cos(a) * d, 52, 180);
    const b = { id: nid('b'), k: 'hold', float: true, x, y: waterAt(x, z) - DRAUGHT, z, vx: 0, vz: 0, yaw: a, inv: roll(isSpring() ? 'ferry' : i % 3 ? 'wreck' : 'ferry'), owner: null, plot: 0, name: 'Drifting crate', t: Date.now() }; W.boxes[b.id] = b; emit('boxMade', { box: b }); }
}
const wash = keep => { let n = 0; for (const id in W.boxes) { const b = W.boxes[id]; if ((b.k === 'hold' || b.k === 'pack') && b.on == null && !keep(b)) { delete W.boxes[id]; emit('boxGone', { box: b }); n++; } } return n; };
export function init() {
  on('wave', () => { wash(b => b.k === 'pack'); });                  // last tide's crates go when the wall comes
  on('high', () => { due = 0; drop(9); });
  on('ebb', () => {}); on('low', () => { note('The sea went out and left things behind'); });
}
export function update(dt) {
  const p = phase(); for (const id in W.boxes) { const b = W.boxes[id]; if (b.on != null || !(b.float || b.k === 'pack')) continue; // packs float too: rule 6
    const g = groundAt(b.x, b.z), w = waterAt(b.x, b.z), afloat = w - g > DRAUGHT + .1;
    if (afloat) { const c = current(b.x, b.z), k = 1 - Math.exp(-dt * .8); b.vx = (b.vx || 0) + (c.x - (b.vx || 0)) * k; b.vz = (b.vz || 0) + (c.z - (b.vz || 0)) * k; b.x = clamp(b.x + b.vx * dt, -192, 192); b.z = clamp(b.z + b.vz * dt, -192, 192); b.y = w - DRAUGHT; b.wet = true; }
    else { b.vx = b.vz = 0; if (b.wet) { b.wet = false; b.y = Math.max(g, floors.at(b.x, b.z)); emit('beached', { box: b }); } }
  }
  if (p.name === 'high' && (due += dt) > 30 && p.left > 25) { due = 0; if (crates().length < 14) drop(3); }
  if (G.ferry !== 'away') G.ferry = 'away';
}
/** nothing lands any more; kept so older callers read a quiet answer */
export const ferry = () => ({ state: 'away', left: 1e9 });
