/**
 * Everybody else, while it goes on. Whoever is near gets out of the way, at the pace they have; then they turn round and look.
 * Afterwards they go back to what they were doing, some of them after thinking about it.
 */
import * as THREE from 'three';
const NEAR = 8.5, FAR = 11;
export class Clear {
  constructor(F) { this.F = F; this.list = []; }
  start(mid, not, r = 1) { this.mid = mid; this.not = not; this.r = r; this.list = []; this.t = 0; this._look(NEAR + 3); }
  /** And anybody who comes round the corner in the middle of it. */
  update(dt) { this.t += dt; if (this.t < 0.7) return; this.t = 0; this._look(NEAR); }
  _look(reach) {
    const G = this.F.G, W = G.world, mid = this.mid, far = FAR * this.r;
    for (const c of G.citizens) {
      if (this.not.includes(c) || !c.awake || c.stopped || ['rundown', 'getup', 'door-in', 'door-out', 'enter', 'exit', 'bed', 'inside', 'fight'].includes(c.state) || c.pos.x > 400) continue; const had = this.list.find((w) => w.c === c); if ((c.busy && !had) || (had && had.s !== 'look')) continue; const d = c.pos.distanceTo(mid); if (d > (had ? NEAR * 0.8 : reach) * this.r) continue;
      const w = had || { c }; w.s = 'go'; if (!had) this.list.push(w); if (c.chatWith) c.endChat();
      const seated = ['seated', 'sitdown'].includes(c.state); if (seated && d > 5 * this.r) { w.s = 'sat'; c.busy = true; continue; } // near enough to a wall, and it's their bench
      const seat = c.claim; c._release(); c.busy = true; c.body.overlay(null, 0.2); c.env.surfaceY = 0;
      // away from it: round the outside, never through the middle
      const go = () => { const a = Math.atan2(c.pos.x - mid.x, c.pos.z - mid.z); let best = null, bs = 1e9; for (let k = 0; k < 11; k++) { const y = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.3, p = new THREE.Vector3(mid.x + Math.sin(y) * far, 0, mid.z + Math.cos(y) * far); W.resolve(p, 0.5); const s = k * 0.3 + Math.max(0, far - 1.5 - p.distanceTo(mid)) * 2; if (s < bs) { bs = s; best = p; } }
        const slow = c.arch === 'elder' || c.dna.persona.age > 0.8; c._walk(best, () => { w.s = 'look'; c.standFacing(mid, null); c.busy = true; c.body.overlay(['fear', 'listen', 'fear', 'whisper'][Math.floor(Math.random() * 4)], 0.5); }, slow ? 0 : 0.95); };
      if (seated) { c.pos.copy(seat?.approach || c.pos); c.state = 'standup'; c.body.play('standUp', { fade: 0.2, speed: 1.5 }); c._goTo = go; w.undo = true; } else go();
    }
  }
  end() { for (const w of this.list) { const c = w.c; if (w.undo) delete c._goTo; if (c.state === 'inside') continue; if (w.s === 'sat') { c.busy = false; continue; } c.release(); c.body.overlay(null, 0.6); if (c.state === 'hold' || c.state === 'idle') { c.state = 'idle'; c.timer = 1 + Math.random() * 4; } c.actKey = null; } this.list = []; }
}
