/**
 * How people behave under whoever holds the city, and what is asked of the courier in the street (docs/CITY.md, "People").
 *
 *   mood.js     how each of them takes her now, who won't speak to her, and the ways back
 *   sentry.js   the Watch's ropes, and what can be said at them
 *   bell.js     the Same Share's noon: "Who's short?"          hold.js    the Menders' "Hold this", and somebody walked a street
 *   escort.js   being seen home, after the Watch's whistle
 *   street.js   what it does to a crowd: where they keep to, how they hold themselves, crossing the road, hush, chairs, curfew
 *   scene.js    a small scene, and the people borrowed for it   words.js   everything that is said
 *
 * What is asked of her: at most twice a day, each thing three times in a life, never while anything else is going on, and never between
 * her and somewhere she has to be. It is counted in `rule.met` (saved): { rope, bell, hold, day, today, gate, asked, how, back, told, wound }.
 */
import { Bell } from './bell.js';
import { Escort } from './escort.js';
import { Hold } from './hold.js';
import { Moods } from './mood.js';
import { Sentries } from './sentry.js';
import { Street } from './street.js';
import { Scene } from './scene.js';

const TIMES = 3, A_DAY = 2;

export class Folk {
  constructor(rule) { this.rule = rule; this.G = rule.G; this.scene = null; this.moods = new Moods(this); this.ropes = new Sentries(this); this.street = new Street(this); this.bell = new Bell(this); this.hold = new Hold(this); this.escort = new Escort(this); }
  /** What has been met, kept by the rule. */
  get M() { return this.rule.met; }
  mood(c) { return this.moods.of(c); }
  /** Is one of theirs what she is to this side? */
  warmTo(side) { const C = this.G.campaign; return C.S.side === side && C.stand(side) >= 2; }

  /* ------------------------------------------------------------ how often */

  _today() { const M = this.M, d = this.G.day; if (M.day !== d) { M.day = d; M.today = 0; } return M; }
  met(kind) { return this.M[kind] || 0; }
  times(how) { return this.M.how?.[how] || 0; }
  may(kind) { const M = this._today(); return this.rule.stage >= 2 && this.G.day < 100 && (M[kind] || 0) < TIMES && M.today < A_DAY; }
  /** more: it's the same meeting, and only wants counting. */
  count(kind, more) { const M = this._today(); M[kind] = (M[kind] || 0) + 1; if (!more) M.today++; }

  /** Has she nothing else on her hands? */
  quiet() {
    const G = this.G, P = G.player, A = G.action; return G.started && P.state === 'free' && !G.dialog && !G.fadeTo && !G.ended && !G.room && !G.campaign.run && !G.campaign.away && !A.busy && !A.lamprun.run && !A.rescue.prompt() && !G.errands.race && !G.errands.quarrel && !G.fight.busy && !G.strands.on && !G.high?.run && !G.wait.on
      && !G.ui.notices.holding && !this.rule.look?.on && P.energy > 0.1 && !G.citizens.some((c) => c.state === 'rundown' && c.pos.distanceTo(P.pos) < 14);
  }
  /** Is there something for her to do on the other side of a rope? Then nobody stands in her way. */
  beyond(rope) {
    const G = this.G, C = G.campaign, out = (p) => { if (!p || p.x > 500) return false; const x = p.x - rope.pos.x, z = p.z - rope.pos.z, a = x * rope.out.x + z * rope.out.z; return a > 0.3 && (Math.abs(x * rope.out.z - z * rope.out.x) < 4.5 || (rope.id === 'west' && p.x < -44)); };
    const at = (b) => { try { const k = C.whoKey(b), c = k && C.c(k); if (c && !b.spot) return c.pos; const id = b.place || (typeof b.spot === 'function' ? b.spot(C.S, C) : b.spot); return id ? C.spot(id).pos : c?.pos; } catch (e) { return null; } };
    const g = G.ui.hud.current?.pos; if (g && out(g.pos || g)) return true;
    if (C.current().some((b) => !C._idle(b) && out(at(b)))) return true;
    if (G.courier.carrying().some((j) => !j.anon && out(G.courier.whereTo(j)))) return true;
    return G.strands.runs.some((r) => r.B && out(r.B.pos)) || G.citizens.some((c) => c.state === 'rundown' && out(c.pos));
  }

  /* ------------------------------------------------------------ saying things */

  /** Over somebody's head. */
  say(c, text, o = {}) { const L = this.G.life; if (!text || !c?.awake) return; L.chatter.stop(); L.chatter.wait = Math.max(L.chatter.wait, 4); L.chatter.bark(c, text, { far: 22, ...o }); if (c.state === 'station' && c.doing?.R && !c.body.anim.overlay?.target) L.manner.habit(c, L.manner.gesture(text, c), 1 + text.length * 0.04); }
  /** The ordinary talk page. opts: [[label, fn], ...] */
  page(c, text, opts, { title, sub } = {}) {
    const G = this.G, P = G.player; if (G.dialog?.c !== c) { if (G.dialog) G.closeDialog(); G.wait.stop(); G.life.chatter.stop(); G.dialog = { c, n: 0, name: title || c.name, sub: sub || '' }; c.startChat(P); P.state = 'chat'; P.body.play('idle', { fade: 0.3 }); }
    G.sceneShow({ voice: c, title: title || c.name, sub, text, opts });
  }

  /* ------------------------------------------------------------ scenes */

  /** One at a time, and nothing else small near it. */
  play(kind, make, at) { if (this.scene) return false; const L = this.G.life; L.moments.wait = Math.max(L.moments.wait, 20); const S = (this.scene = new Scene(this, kind, make, at)); try { S.update(0); } catch (e) { console.error('folk', kind, e); S.stop(); } if (S.over) this.scene = null; return !S.over; }
  _scene(dt) {
    const S = this.scene, G = this.G; if (!S) return; if (S.over) { this.scene = null; return; } G.life.moments.wait = Math.max(G.life.moments.wait, 8);
    if (G.dialog || G.fadeTo || G.fight.busy) return; if (G.day !== S.day && S.day) { S.stop(); return; } S.day = G.day; try { S.update(dt); } catch (e) { console.error('folk', S.kind, e); S.stop(); }
  }

  /* ------------------------------------------------------------ called by the rule */

  change() { if (this.scene) this.scene.stop(); this.scene = null; this.moods.sync(); this.moods.ways = null; this.ropes.change(); this.street.change(); }
  newDay() { this.cancel(); this._today(); this.moods.sync(); this.moods.ways = null; this.ropes.settle(); this.street.newDay(); this.bell.newDay(); this.hold.newDay(); this.escort.newDay(); }
  cancel() { this.scene?.stop(); this.scene = null; this.hold.drop(); this.escort.drop(); this.street.cancel(); }
  update(dt, ctx) {
    if (!this.rule.who) return; const G = this.G; if (!ctx.bodies) ctx = { ...ctx, player: G.player, bodies: G.bodies }; this.moods.update(dt); if (ctx.frame % 120 === 0) this.moods.ways = null; this.ropes.update(dt, ctx); this._scene(dt);
    if (!G.dialog && !G.fight.busy && ctx.fast < 4) { this.street.update(dt, ctx); this.bell.update(dt, ctx); this.hold.update(dt, ctx); this.escort.update(dt); }
  }
  interactables(offer, score) {
    if (this.G.room || !this.rule.who) return; if (this.scene) for (const o of this.scene.offers) { const q = score(o.pos, o.r || 2.4); if (q > 0) offer(q + (o.w ?? 0.7), { label: o.label, act: o.act }); }
    this.ropes.interactables(offer, score); this.street.interactables(offer, score); this.moods.offer(offer, score);
  }
  override(c, hour) { return this.rule.who ? this.street.override(c, hour) : null; }

  /* ------------------------------------------------------------ asked by the rest of the game */

  /** openChat (game.js): they won't. */
  refuse(c) { return this.moods.refuse(c); }
  /** No prompt for somebody who has already said no today. */
  away(c) { return this.moods.away(c); }
  /** Something worth saying in ordinary talk (campaign.js newsFor). */
  tell(c) { return this.moods.tell(c); }
}
