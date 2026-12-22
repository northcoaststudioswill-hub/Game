/**
 * Everybody else, while it goes on. Whoever is near gets out of the way, at the pace they have; then they turn round and look.
 * Afterwards they go back to what they were doing, some of them after thinking about it.
 */
import * as THREE from 'three';
const NEAR = 8.5, FAR = 11;
export class Clear {
  constructor(F) { this.F = F; this.list = []; }
  start(mid, not) {
    const G = this.F.G, W = G.world; this.mid = mid; this.list = [];
    for (const c of G.citizens) {
      if (not.includes(c) || !c.awake || c.busy || c.stopped || ['rundown', 'getup', 'door-in', 'door-out', 'enter', 'exit', 'bed', 'inside'].includes(c.state) || c.pos.x > 400) continue; const d = c.pos.distanceTo(mid); if (d > NEAR + 3) continue;
      const w = { c, act: c.act, s: 'go', t: 0 }; this.list.push(w); if (c.chatWith) c.endChat();
      const seated = ['seated', 'sitdown'].includes(c.state); if (seated && d > 5) { w.s = 'sat'; c.busy = true; continue; } // near enough to a wall, and it's their bench
      c._release(); c.busy = true; c.body.overlay(null, 0.2); c.env.surfaceY = 0;
      const go = () => { const a = Math.atan2(c.pos.x - mid.x, c.pos.z - mid.z); let best = null, bs = 1e9; for (let k = 0; k < 9; k++) { const y = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.4, p = new THREE.Vector3(mid.x + Math.sin(y) * FAR, 0, mid.z + Math.cos(y) * FAR); W.resolve(p, 0.5); const s = Math.abs(k) * 0.4 + Math.max(0, FAR - 2 - p.distanceTo(mid)) * 1.5; if (s < bs) { bs = s; best = p; } }
        const slow = c.arch === 'elder' || c.dna.persona.age > 0.8; c._walk(best, () => { w.s = 'look'; w.t = 0; c.standFacing(mid, null); c.busy = true; c.body.overlay(['fear', 'listen', 'fear', 'whisper'][Math.floor(Math.random() * 4)] || null, 0.5); }, slow ? 0 : 0.9); };
      if (seated) { c.pos.copy(c.seat?.approach || c.pos); c.state = 'standup'; c.body.play('standUp', { fade: 0.2, speed: 1.5 }); c._goTo = go; w.undo = true; } else go();
    }
  }
  end() { for (const w of this.list) { const c = w.c; if (w.undo) delete c._goTo; if (c.state === 'inside') continue; if (w.s === 'sat') { c.busy = false; continue; } c.release(); c.body.overlay(null, 0.6); if (c.state === 'hold' || c.state === 'idle') { c.state = 'idle'; c.timer = 1 + Math.random() * 4; } c.actKey = null; } this.list = []; }
}
