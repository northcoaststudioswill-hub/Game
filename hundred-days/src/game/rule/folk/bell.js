/**
 * The Same Share's noon. A bell; whoever is about comes to the table; somebody says "Who's short?"; and then it is quiet, because one of
 * them is, and isn't saying. She can put her own hand up, or say who it is, or say nothing, and then it goes as it goes.
 * On a tenth day there is the winding at noon, so this is when that's over.
 */
import { KEY_OF } from '../../cast.js';
import { MEMBERS } from '../../sides/nodes.js';
import { BELL } from './words.js';
import { V, flat, nth, yawTo } from './scene.js';

const CALLERS = ['ulric', 'corra', 'dmitri', 'nettle', 'marrow'];

export class Bell {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.rung = 0; }
  newDay() { this.rung = 0; }
  get hour() { return this.G.events.isRitualDay(this.G.day) ? 12.75 : 12; }
  get at() { return this.folk.rule.place('table'); }
  update() {
    const G = this.G, F = this.folk, h = G.hour, h0 = this.hour; if (this.rung === G.day || F.rule.who !== 'share' || G.campaign.S.crumb === 'post' /* the clapper's in her bag */ || F.rule.stage < 2 || h < h0 || G.day >= 100) return; if (h > h0 + 0.9) { this.rung = G.day; return; }
    const T = this.at, near = !!T && G.player.pos.distanceTo(T.pos) < 21 && G.player.pos.y < 9; if (near && F.may('bell') && !F.scene) { if (!F.quiet() || G.player.move.high) { if (h < h0 + 0.8) return; } else if (this._begin(T)) { this.rung = G.day; return; } else if (h < h0 + 0.8) return; }
    this.rung = G.day; this._ring();
  }
  _ring() { const G = this.G, p = this.folk.rule.place('bell')?.pos || { x: 0, z: 0 }; if (this.folk.rule.ring) this.folk.rule.ring(); else { G.life.noise('mug', p.x, p.z, { gain: 0.7, ref: 9, rate: 0.55 }); G.sound?.bell?.(1); } }
  _begin(T) {
    const G = this.G, F = this.folk, C = G.campaign, S = this;
    return F.play('bell', function* (R) {
      const K = R.cast, about = K.about(T.pos, 26, (c) => !c.low || c.pos.x > -30), key = (c) => KEY_OF[c.dna.id];
      const caller = CALLERS.map((k) => about.find((c) => key(c) === k)).find(Boolean) || about.find((c) => MEMBERS.share.includes(key(c))) || about.find((c) => c.arch !== 'youth'); if (!caller) return;
      const others = about.filter((c) => c !== caller).slice(0, 5); if (others.length < 2) return; const n = (F.count('bell'), F.met('bell') - 1);
      const inn = yawTo(T.pos, V()), call = T.pos.clone().add(V(Math.sin(inn) * 0.1, Math.cos(inn) * 0.1)); K.go(caller, call, T.yaw, { run: 0.6, say: 'about to ask something' }); S._ring(); G.life.manner.glance(T.pos, 20, caller, 3);
      const mid = T.pos.clone().add(V(Math.sin(T.yaw) * 2.6, Math.cos(T.yaw) * 2.6)); others.forEach((c, i) => { const a = T.yaw + Math.PI + (i - (others.length - 1) / 2) * 0.62, p = T.pos.clone().add(V(-Math.sin(a) * 2.9, -Math.cos(a) * 2.9)); K.go(c, p, T.pos, { run: c.arch === 'elder' ? 0 : 0.5, say: 'listening for who’s short' }); }); R.at = mid;
      yield () => R.t > 8 || (R.t > 2.5 && K.there(caller) && others.filter((c) => K.there(c)).length >= Math.min(3, others.length)); if (!K.has(caller)) return;
      const crowd = others.filter((c) => K.has(c)); if (!crowd.length) return; const short = crowd.find((c) => ['elder', 'outcast'].includes(c.arch)) || crowd[G.day % crowd.length]; for (const c of crowd) c.eye = { at: caller, t: 4, w: 0.9 }; yield R.say(caller, G.events.isRitualDay(G.day) && n === 0 ? BELL.late : nth(BELL.hush, n), { loud: true });
      // nobody says anything. One of them is very interested in the ground
      let took = null; for (const c of crowd) { K.over(c, c === short ? 'holdKey' : 'behind'); const q = c.pos.clone(); q.x += Math.sin(c.body.yaw) * 1.1; q.z += Math.cos(c.body.yaw) * 1.1; c.eye = { at: c === short ? q : [G.player, caller][c.dna.seed % 2], t: 11, w: 0.9 }; }
      const P = G.player, low = P.energy < P.cap(G.reserveNow()) * 0.62, name = short.trust || G.loop.knowsName?.(short) ? C.first(short) : 'they';
      R.offers = [{ get pos() { return flat(P.pos, T.pos) < 7.5 ? P.pos : T.pos; }, r: 2.4, w: 0.1, label: BELL.self, act: () => { took = 'self'; } }, ...(K.has(short) ? [{ pos: short.pos, r: 2.6, w: 1, label: BELL.point.replace('{x}', name === 'they' ? 'somebody' : name), act: () => { took = 'point'; } }] : [])];
      const t0 = R.t; yield () => took || R.t - t0 > 11; R.offers = []; if (!K.has(caller)) return; const share = (c) => { c.recharged = true; c._eh = null; };
      if (took === 'self') {
        G.life.ilse.perform('wave', 1.5, null); yield 1.2; for (const c of crowd) c.eye = { at: P, t: 5, w: 0.9 };
        if (low) { const g = crowd.find((c) => c !== short) || caller; R.say(g, nth(BELL.pass, n)); K.over(g, 'talk'); P.energy = Math.min(P.cap(G.reserveNow()), P.energy + 0.18); G.rumble(0.12, 0.3, 220); C.stand('share', 1); yield 1.6; yield R.say(caller, nth(BELL.own, n)); G.bond(caller, 0.5, 'moment', true); }
        else { yield R.say(caller, nth(BELL.pink, n)); K.over(short, 'folded'); yield 0.8; }
      } else if (took === 'point') {
        P.body.yaw = yawTo(P.pos, short.pos); G.life.ilse.perform('point', 1.1, null); yield 0.7; if (!K.has(short)) return; for (const c of crowd) if (c !== short) c.eye = { at: short, t: 5, w: 0.9 }; yield R.say(caller, BELL.asked.replace('{x}', C.first(short)));
        const l = BELL.thanks[short.arch] || BELL.thanks.any; short.eye = { at: P, t: 5, w: 1 }; yield R.say(short, nth(l, n)); share(short); G.bond(short, 1.2, 'moment'); G.remember(short, { kind: 'moment' }); C.stand('share', n ? 0 : 1); const g = crowd.find((c) => c !== short); if (g) yield R.say(g, nth(BELL.pass, n));
      } else if (n !== 2 && K.has(short)) { yield R.say(short, nth(BELL.somebody, n), { low: true }); share(short); const g = crowd.find((c) => c !== short); if (g) yield R.say(g, nth(BELL.pass, n)); }
      else yield R.say(caller, BELL.nobody); // and they weren't asked, and they didn't say
      yield 0.6;
    }, T.pos);
  }
}
