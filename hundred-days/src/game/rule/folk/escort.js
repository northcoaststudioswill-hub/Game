/** After the whistle, in the Watch's city, for one of their own: somebody falls in beside her, and sees her to her door. Three nights in a life. */
import { KEY_OF } from '../../cast.js';
import { ESCORT } from './words.js';
import { beside, flat, nth } from './scene.js';

export class Escort {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.wait = 3; this.on = null; }
  newDay() { this.wait = 3; }
  update(dt) {
    const G = this.G, F = this.folk, M = F.M, h = G.hour, P = G.player; if (this.on) { const A = this.on; A.t += dt; if (!A.K.has(A.c)) this.on = null; else A.d = beside(G, A.c, dt, { r: 0.95, max: 3.4 }); }
    if ((this.wait -= dt) > 0) return; this.wait = 1; if (F.rule.who !== 'watch' || F.rule.stage < 2 || h < 20.3 || h > 23.4 || G.day === 50 || G.day >= 100 || M.escort >= 3 || M.escorted === G.day || F.scene || !F.warmTo('watch') || P.move.high || !F.quiet()) return;
    const door = G.home.door.outside; if (flat(P.pos, door) < 9 || Math.hypot(P.pos.x, P.pos.z) > 30) return; const S = this;
    F.play('escort', function* (R) {
      const K = R.cast, c = K.about(P.pos, 16, (q) => ['vesna', 'rosamund'].includes(KEY_OF[q.dna.id]))[0]; if (!c) return; const k = KEY_OF[c.dna.id], n = M.escort || 0; M.escort = n + 1; M.escorted = G.day;
      K.go(c, P.pos.clone(), P.pos, { run: 0.8, say: 'seeing somebody home' }); yield () => flat(c.pos, P.pos) < 1.8 || R.t > 7 || !K.has(c); if (!K.has(c) || flat(c.pos, P.pos) > 4) return; R.at = P.pos; const A = (S.on = { c, K, t: 0, d: 0 }); R.say(c, nth(ESCORT[k].out, n)); let said = false;
      yield () => { if (!said && A.t > 9) { said = true; R.say(c, nth(ESCORT[k].on, n)); } return S.on !== A || flat(P.pos, door) < 3.4 || A.d > 6 || A.t > 50 || P.move.high || !!G.room; };
      const there = S.on === A && flat(P.pos, door) < 3.6; S.on = null; if (!K.has(c)) return; c.body.play('idle', { fade: 0.3 }); c.eye = { at: P, t: 4, w: 1 }; if (there) { K.over(c, 'doff'); G.bond(c, 0.8, 'moment', true); } yield R.say(c, there ? nth(ESCORT[k].door, n) : ESCORT[k].lost); yield 0.5;
    }, P.pos.clone());
  }
  drop() { this.on = null; }
}
