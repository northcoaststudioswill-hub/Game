// Where he was. A save used to begin in the Waking Chamber every time, whatever he had walked to; now the last quiet
// place he stood is kept as he goes, and he wakes there. Quiet: on solid written ground, nothing after him, not on
// something that moves, not in the middle of being spoken to.
import { placeAt } from '../world/places.js';
import { lineZ } from '../drafts/drafts.js';

const STORE = 'unwritten.place';

export class Whereabouts {
  constructor(game) { this.g = game; this.t = 4; this.still = 0; let s = null; try { s = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* none */ } this.at = s && [s.x, s.y, s.z].every(Number.isFinite) ? s : null; }

  /** The name of the place he will wake in, or ''. */
  get title() { const p = this.at && placeAt(this.at.x, this.at.z); return p ? p.title : ''; }

  quiet() {
    const g = this.g, c = g.controller, p = c.pos, D = g.drafts;
    if (!g.started || g.sandbox || g.cine || g.phase.active || !c.grounded || c.state !== 'ground') return false;
    if (g.encounters && g.encounters.script) return false;
    if (Math.abs(p.x) < 60 && p.z < lineZ(p.x) + 1.5) return false;                       // past the last line
    if (D && D.targets.some((s) => s.alive && s.mode !== 'pose' && s.mode !== 'life' && Math.hypot(s.x - p.x, s.z - p.z) < 22)) return false;
    for (const L of [g.descent, g.meru, g.pits]) if (L && L.life && L.life.fightAwake && L.life.fightAwake()) return false;
    const H = g.low && g.low.hod; if (H && H.on && (H.rider.aboard || H.d < 50)) return false;
    return Math.abs(g.world.collision.groundHeight(p.x, p.z, p.y + 0.4) - p.y) < 0.3;
  }

  update(dt) {
    this.still = this.quiet() ? this.still + dt : 0;
    if ((this.t -= dt) > 0 || this.still < 1) return;
    this.t = 4; this.keep();
  }
  keep() {
    const c = this.g.controller, r = (v) => Math.round(v * 100) / 100;
    this.at = { x: r(c.pos.x), y: r(c.pos.y), z: r(c.pos.z), yaw: r(c.yaw) };
    try { localStorage.setItem(STORE, JSON.stringify(this.at)); } catch (e) { /* */ }
  }

  /** Put him there. False if there is nowhere kept, or the ground is not there any more. */
  wake() {
    const A = this.at, g = this.g; if (!A) return false;
    g.teleportTo(A.x, A.z, A.yaw);
    const c = g.controller, y = g.world.collision.groundHeight(A.x, A.z, A.y + 0.8);     // (under a roof, not on it)
    if (Number.isFinite(y) && Math.abs(y - A.y) < 1.5) { c.teleport(A.x, y + 0.1, A.z, A.yaw); g.safe.set(A.x, y, A.z); g.cam.snapTo(c, A.yaw); }
    g.cam.pitch = 0.16; return true;
  }
}
