// okafor. Binds logic actors to Tull's models. Logic never touches a mesh; this file never touches logic.
import { G } from './state.js';
import { MOVES } from './moves.js';
import { createActor } from './models.js';
import { phaseOf } from './combat.js';
const live = new Map(); let view;
const LEN = { roll: .52, hurt: .26, stagger: .75, death: 1.1, drink: .75, idle: 3, run: .62, gather: .8, rest: 3 };
export function initActors(v) { view = v; }
export function updateActors(dt) {
  const seen = new Set(), all = [G.player, ...G.enemies, ...G.echoes, ...G.peers];
  for (const a of all) {
    if (!a) continue; const far = Math.abs(a.x - G.cam.x) > 34 || Math.abs(a.z - G.cam.z) > 34; if (far) { const h = live.get(a); if (h) { seen.add(a); h.root.visible = false; } continue; }
    seen.add(a); let m = live.get(a);
    if (!m) { m = createActor(a.kind, { echo: !!a.echo && !a.hostileEcho, hostile: !!a.hostileEcho, peer: a.faction === 'peer' }); m.root.userData.actor = a.id; view.scene.add(m.root); live.set(a, m); }
    m.root.visible = true; m.root.position.set(a.x, 0, a.z); m.root.rotation.y = a.a;
    let anim = a.state, t = 0, ph = a.state === 'attack' && phaseOf(a);
    if (ph) { anim = ph[0] + '_' + MOVES[a.move].style; t = ph[1]; }
    else { if (anim === 'dead') anim = 'death'; if (anim === 'attack') anim = 'idle'; const L = anim === 'stagger' ? a.stagFor || LEN.stagger : LEN[anim] || 1; t = anim === 'idle' || anim === 'run' || anim === 'rest' || anim === 'gather' ? (a.t / L) % 1 : Math.min(1, a.t / L); if (anim === 'drink') anim = 'gather'; }
    if (a.flash === 1 || a.flash > .85 && !m.fl) { m.flash(); m.fl = true; } else if (!a.flash || a.flash < .5) m.fl = false;
    if (a.echo) m.setEcho(a.fade * (1 - (a.loop || 0) * (a.gap > 0 ? 1 : 0)));
    m.pose(anim, t, dt, { speed: a.speed || 0, move: a.move, phase2: !!a.phase2 });
  }
  for (const [a, m] of live) if (!seen.has(a)) { m.dispose(); live.delete(a); }
}
