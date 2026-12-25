/**
 * The ropes, and the three people who stand at them (words.js SENTRIES). One is met two or three times in a life, and then never again.
 *
 *   they lift it unasked   for whoever comes back out of a street; for the Post at work (a scene, a parcel, somebody in trouble further on);
 *                          for one of their own; and for anybody they've already asked today
 *   otherwise they ask     she can show her number, say what became of it, borrow somebody's, have a parcel, push, or think better of it
 *   or she goes over       and they have an opinion about it
 *   late on (stage 3)      some of them have run down where they stand. The rope is only a rope then, and they can be wound
 *
 * While nobody is asking, the rope is never in the way: it lifts for whoever walks up to it. Bodies: three, crowd meshes until she talks to
 * one. They aren't among the citizens (nobody counts them, posts to them or loses them); they are moved and posed from here.
 */
import * as THREE from 'three';
import { Citizen } from '../../citizens.js';
import { move, pose, prepareBody, setLevel } from '../../crowdlod.js';
import { KINDS } from '../../fight/roster.js';
import { KEY_OF } from '../../cast.js';
import { LENDS, QUIETLY, SAY, SENTRIES } from './words.js';
import { V, flat, nth, wrap, yawTo } from './scene.js';

const frustum = new THREE.Frustum(), pv = new THREE.Matrix4(), sph = new THREE.Sphere(new THREE.Vector3(), 1.2);
/** On the List, and so with a number to lend. */
const LISTED = ['fen', 'vesna', 'rosamund', 'brann', 'ulric', 'ione', 'odile', 'perrin', 'kesh', 'casimir', 'penwick'];
export const onList = (k, S) => LISTED.includes(k) || (k === 'quill' && S.place === 'given');
const first = (n) => n.split(' ')[0], fill = (t, x) => t.replaceAll('{x}', x);

export class Sentries {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.list = []; this.made = []; }

  /* ------------------------------------------------------------ who is where */

  /** The ropes have gone up, or come down. */
  change() {
    const ropes = (this.from = this.folk.rule.ropes); for (const s of this.list) { s.rope.shut = false; s.c.body.setVisible(false); s.c.state = 'inside'; }
    this.list = ropes.map((rope) => { const i = Math.max(0, this.folk.rule.gates.indexOf(rope)), w = SENTRIES[i % SENTRIES.length], c = (this.made[i] ||= this._make(w, i)); return { rope, w, c, i, k: 1, hold: 0, asked: false, away: 0 }; }); this.settle();
  }
  _make(w, i) {
    const G = this.G, dna = G.fight._dress(KINDS.halberd, i); dna.name = w.name; dna.id = `rope-${w.id}`; dna.condition.energy = 0.9; const c = new Citizen(G, dna, { home: null, schedule: 'soldier', offset: 0, seed: w.seed });
    c.arch = 'soldier'; c.sentry = w.id; c.trust = 1; c.act = { kind: 'hold', key: 'hold' }; c.actKey = 'hold'; c.wantAt = () => 'hold'; c.busy = true; c.body.prepareNear(); prepareBody(c.body); return c;
  }
  /** Everybody at their post, as they would be in the morning. */
  settle() {
    const G = this.G, day = G.day; this.list.forEach((s) => {
      const c = s.c, i = s.i; s.asked = false; s.rope.shut = false; s.k = s.hold = 0; s.lined = null; s.side = null; s.gone = G.still && G.still.near(s.rope.pos) < 1.5; c.chatWith = null; c.busy = true; c.path = null; c.env.targets = {}; c.body.setVisible(!s.gone); c.pos.copy(s.rope.box); c.body.yaw = s.home = yawTo(s.rope.out, { x: 0, z: 0 }); c.state = 'hold'; c.body.overlay(null, 0);
      s.asleep = this.folk.rule.stage >= 3 && !this.folk.M.wound?.[s.w.id] && (day * 7 + i * 5) % 3 === 0; c.body.play(s.asleep ? 'windDown' : 'idle', { fade: 0, from: s.asleep ? 1.5 : i * 1.3 }); c.body.anim.base.speed = s.asleep ? 0 : 1; if (!s.asleep) c.body.overlay('behind', 0);
    });
  }
  of(c) { return this.list.find((s) => s.c === c); }
  /** Nights and noons when nobody minds a rope: the winding, the lanterns, the last evening. */
  get off() { const G = this.G, h = G.hour, d = G.day; return (G.events.isRitualDay(d) && h > 11.2 && h < 12.9) || (d === 50 && h > 19.4) || (d >= 100 && h > 18); }
  open(s) { return this.folk.M.gate?.[s.rope.id] === this.G.day; }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx) {
    const G = this.G, P = G.player, B = G.bodies; if (this.from !== this.folk.rule.ropes) this.change(); /* (they go up, and come down, while she isn't looking) */ if (!this.list.length) return; const off = this.off, up = P.move.high || P.pos.y > 1.6, fight = G.fight.busy;
    for (const s of this.list) {
      const { rope, c } = s; if (!B.includes(c)) B.push(c); if (s.gone) { rope.shut = false; rope.gate(1); continue; }
      if (!fight && !s.fight) this._one(s, dt, ctx, off, up); s.hold -= dt; const want = s.hold > 0 ? 1 : 0; s.k += Math.sign(want - s.k) * Math.min(Math.abs(want - s.k), dt * (want ? 2.6 : 1.5)); rope.gate(s.k * s.k * (3 - 2 * s.k));
      this._draw(s, dt, ctx);
    }
  }
  _one(s, dt, ctx, off, up) {
    const G = this.G, P = G.player, { rope, c, w } = s, F = this.folk, dx = P.pos.x - rope.pos.x, dz = P.pos.z - rope.pos.z, d = Math.hypot(dx, dz), along = dx * rope.out.x + dz * rope.out.z, lat = Math.abs(dx * rope.out.z - dz * rope.out.x);
    // whoever else is coming through
    if (ctx.frame % 4 === 0) for (const o of G.citizens) if (o.state === 'walk' && o.awake && flat(o.pos, rope.pos) < 2.3) { s.hold = Math.max(s.hold, 0.9); if (!s.nod && !s.asleep && !s.asked && !c.fid) { s.nod = 14; G.life.manner.habit(c, 'nod'); c.eye = { at: o, t: 2 }; } } if (s.nod > 0) s.nod -= dt; else s.nod = 0;
    // over, or round: she was on one side of it, and now she's on the other
    if (!up && d < 16 && lat < 3.1) { const side = along > 0.35 ? 1 : along < -0.35 ? -1 : 0; if (side && s.side === -1 && side === 1 && !this.open(s) && !off && !s.asleep && s.hold <= 0) this._over(s); if (side) s.side = side; } else if (!up && along < -0.35) s.side = -1;
    const her = d < 4.6 && lat < 4 && !up, inside = along < 0.1;
    if (s.asleep) { if (her) s.hold = 0.4; rope.shut = false; return; }
    if (off || this.open(s) || !inside) { if (s.asked && !G.dialog) this._stop(s); rope.shut = false; if (her && !off) { if (s.hold <= 0 && s.k < 0.1 && inside) this._line(s, w.again, 'again'); s.hold = Math.max(s.hold, 0.7); } else if (off) s.hold = 1; }
    else if (!s.asked) {
      rope.shut = false; if (d < 6.2 && lat < 4.5 && !up) {
        const work = F.beyond(rope); if (work) { this.grant(s, 'work'); this._line(s, w.work, 'work'); }
        else if (F.warmTo('watch')) { this.grant(s, 'warm'); this._line(s, nth(w.warm, F.times('warm') - 1), 'warm'); G.life.manner.habit(c, 'nod'); }
        else if (!F.quiet()) { if (her) s.hold = 0.7; } else if (F.may('rope') || F.M.asked?.[rope.id] === G.day) this._ask(s); else { this.grant(s, 'done'); this._line(s, w.sees, 'sees'); }
      }
    } else {
      rope.shut = true; if (G.dialog) return; if (c.state === 'hold') { const a = wrap(yawTo(c.pos, P.pos) - c.body.yaw); c.body.yaw += Math.sign(a) * Math.min(Math.abs(a), dt * 4); }
      if (s.palm > 0 && (s.palm -= dt) <= 0 && c.body.anim.overlay?.name === 'wave') c.body.overlay('behind', 0.5);
      if (rope.push > 1.4 && s.lined !== 'lean') { s.lined = 'lean'; F.say(c, w.push, { low: true }); }
      if (ctx.frame % 20 === 0 && F.beyond(rope)) { this.grant(s, 'work'); this._line(s, w.work, 'work'); }
      if (d > 9.5 && (s.away += dt) > 1) this._stop(s); else if (d <= 9.5) s.away = 0;
    }
    s.walk = c.state === 'walk' ? (s.walk || 0) + dt : 0; if (s.walk > 3 && c.path?.length) { const q = c.path.at(-1); c.path = []; c.pos.x = q.x; c.pos.z = q.z; } // (she's standing where they meant to)
    c.update(dt, ctx); if (c.state === 'idle') c.state = 'hold';
  }
  _line(s, text, what) { if (s.lined === what) return; s.lined = what; this.folk.say(s.c, text); s.c.eye = { at: this.G.player, t: 3, w: 0.9 }; }
  _ask(s) {
    const F = this.folk, G = this.G, M = F.M, c = s.c, fresh = M.asked?.[s.rope.id] !== G.day; s.asked = true; s.away = 0; if (fresh) { (M.asked ||= {})[s.rope.id] = G.day; F.count('rope'); }
    this._step(s, s.rope.pos.clone().addScaledVector(s.rope.out, -0.7), () => {}); F.say(c, nth(s.w.ask, F.met('rope') - 1), { loud: true }); c.fid = null; c.body.overlay('wave', 0.25); s.palm = 1.5; c.eye = { at: G.player, t: 8, w: 1 };
  }
  _step(s, to, then) { const c = s.c; if (flat(c.pos, to) < 0.15) { c.state = 'hold'; then?.(); return; } c.path = [to.clone()]; c._walk(to, () => { c.state = 'hold'; if (c.body.anim.base.name !== 'idle') c.body.play('idle', { fade: 0.3 }); then?.(); }); c.path = [to.clone()]; }
  /** Back to the box. */
  _stop(s) { const c = s.c; s.asked = false; s.rope.shut = false; s.palm = 0; c.eye = null; this._step(s, s.rope.box, () => { c._turnTo(s.home, () => { c.state = 'hold'; c.body.overlay('behind', 0.5); }); }); }
  /** She may go through here for the rest of the day. */
  grant(s, how) { const F = this.folk, M = F.M; (M.gate ||= {})[s.rope.id] = this.G.day; (M.how ||= {})[how] = (M.how[how] || 0) + 1; s.hold = how === 'over' ? 0 : 3; this._stop(s); }
  _over(s) { const F = this.folk; if (F.beyond(s.rope) || F.warmTo('watch')) { this.grant(s, 'over'); return; } if (F.M.asked?.[s.rope.id] !== this.G.day && F.may('rope')) F.count('rope'); this.grant(s, 'over'); this._line(s, nth(s.w.over, F.times('over') - 1), 'over'); }

  /* ------------------------------------------------------------ a word with them */

  interactables(offer, score) {
    const G = this.G; for (const s of this.list) {
      if (s.gone || s.fight) continue; if (s.asked) { const q = score(s.c.pos, 3); if (q > 0) offer(q + 1.1, { label: `Answer ${first(s.w.name)}`, act: () => this.talk(s) }); }
      else if (s.asleep && G.player.energy > 0.2) { const q = score(s.c.pos, 2.3); if (q > 0) offer(q + 0.5, { label: 'Wind the sentry', act: () => this.wind(s) }); }
    }
  }
  /** Somebody within call who'd lend her theirs. */
  lender(s) {
    const G = this.G, F = this.folk, S = G.campaign.S; return G.citizens.filter((c) => { const k = KEY_OF[c.dna.id]; return c.awake && !c.stopped && !c.chatWith && !c.busy && !c.halted && !['rundown', 'bed'].includes(c.state) && !G.world.roomAt(c.pos.x, c.pos.z) && c.pos.distanceTo(s.c.pos) < 15 && (F.rule.post ? c.trust >= 1 : onList(k, S) && c.trust >= 3) && !['cold', 'shut'].includes(F.mood(c)); }).sort((a, b) => flat(a.pos, s.c.pos) - flat(b.pos, s.c.pos))[0] || null;
  }
  /** What she can say for herself: [key, label]. There is always something that works. */
  ways(s) {
    const G = this.G, S = G.campaign.S, F = this.folk, who = this.lender(s), struck = G.campaign.stand('watch') <= -3 || (S.order === 'hard' && S.side !== 'watch'), out = []; const has = S.place !== 'given' && !struck;
    if (has) out.push(['nine', SAY.nine]); if (who) out.push(['borrow', fill(SAY.borrow, first(who.name)), who]); if (!has && !who) out.push([S.place === 'given' ? 'gave' : struck ? 'struck' : 'none', S.place === 'given' ? SAY.gave : SAY.none]);
    if (G.courier.carrying().length) out.push(['parcel', SAY.parcel]); if (G.fight.armed && G.action.enabled) out.push(['push', SAY.push]); out.push(['leave', SAY.leave]); void F; return out;
  }
  talk(s) {
    const F = this.folk, w = s.w, c = s.c; F.page(c, nth(w.page, F.met('rope') - 1), this.ways(s).map(([k, label, who]) => [label, () => this.answer(s, k, who)]), { title: w.name, sub: 'The Watch · at the rope' });
  }
  answer(s, k, who) {
    const G = this.G, F = this.folk, w = s.w, c = s.c, M = F.M, used = M.how?.[k] || 0, close = () => G.closeDialog(), sub = { title: w.name, sub: 'The Watch · at the rope' };
    if (k === 'leave') { close(); F.say(c, w.leave); return; }
    if (k === 'push') { close(); this.push(s); return; }
    if (k === 'borrow') { const x = first(who.name), key = KEY_OF[who.dna.id]; close(); c.eye = null; const line = F.rule.post ? nth(QUIETLY, used) : LENDS[key] || nth(LENDS.any, used); F.say(who, line, { loud: true }); if (who.state !== 'seated' && !who.doing?.a?.clip) { who.eye = { at: c, t: 5, w: 1 }; G.life.manner.habit(who, 'wave'); } G.bond(who, 0.5, 'moment', true); s.rope.shut = true; G.later(2100, () => { if (!s.asked) return; F.say(c, fill(w.borrow, x)); this.grant(s, 'borrow'); }); return; }
    const text = Array.isArray(w[k]) ? nth(w[k], used) : w[k]; if (k === 'nine') G.life.ilse.stop?.(); this.grant(s, k); F.page(c, text, [['Go through', close]], sub);
    if (['gave', 'struck', 'none'].includes(k)) { s.turned = true; }
  }
  /** Not a word: a shoulder. */
  async push(s) {
    const G = this.G, F = this.folk, c = s.c, run = G.run; s.fight = true; s.rope.shut = false; F.count('push', true); c.eye = null; c.path = null; let how = null;
    try { how = await G.fight.start({ foes: [{ kind: 'halberd', cit: c, level: 1 }], place: c.pos.clone(), can: { spare: true, yield: true, flee: true } }); } catch (e) { console.error('rope', e); }
    if (G.run !== run || !this.list.includes(s)) { s.fight = false; return; } s.fight = false; c.busy = true; c.path = null; c.chatWith = null; if (c.state === 'rundown') { c.body.play('idle', { fade: 0.3 }); } c.state = 'hold'; if (c.body.anim.base.name !== 'idle') c.body.play('idle', { fade: 0.4 });
    if (how === 'fled') { this._stop(s); return; } G.campaign.stand('watch', -1); this.grant(s, 'push'); if (how === 'lost') G.player.energy = Math.max(0.12, G.player.energy - 0.1); F.say(c, s.w[how === 'lost' ? 'lost' : how === 'yielded' ? 'quits' : 'won']); G.save();
  }
  /** Stopped, standing up, with one hand on the rope: a turn of hers. */
  wind(s) {
    const G = this.G, P = G.player, F = this.folk, c = s.c; if (P.energy < 0.2 || !s.asleep) return; P.energy -= 0.1; P.body.yaw = yawTo(P.pos, c.pos); G.rumble(0.3, 0.2, 700); G.sound.click();
    G.life.ilse.perform('exchange', 1.6, () => { if (!s.asleep || !this.list.includes(s)) return; s.asleep = false; (F.M.wound ||= {})[s.w.id] = G.day; c.body.anim.base.speed = 1; c.body.play('idle', { fade: 0.9 }); c.state = 'hold'; G.campaign.stand('watch', 1); this.grant(s, 'wound'); F.say(c, s.w.woken); G.save(); });
  }

  /* ------------------------------------------------------------ drawing them */

  _draw(s, dt) {
    const G = this.G, c = s.c, B = c.body, cam = G.camera, d = c.pos.distanceTo(cam.position), px = 2 * Math.tan(cam.fov * Math.PI / 360) / G.post.h, near = G.dialog?.c === c || s.fight || (d < (B.isNear ? 5.5 : 4.2) && G.quality !== 'low'); if (near !== B.isNear) B.setNear(near);
    setLevel(B, d, px); if (d > 52) { if (B.visible) B.setVisible(false); return; } if (!B.visible) B.setVisible(true);
    frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); sph.center.set(c.pos.x, 0.9, c.pos.z); const seen = frustum.intersectsSphere(sph);
    B.anim.correct = d < 8; B.anim.ik = d < 14; B.anim.secondaryOn = d < 12; B.lodTimer += dt; if (B.lodTimer >= (!seen ? 0.25 : d < 8 ? 0 : d < 18 ? 1 / 24 : 0.1)) { pose(B, B.lodTimer); B.lodTimer = 0; } else move(B);
    const hide = G.dialog?.c === c && G.ui.talkcam.hideThem, lens = Math.hypot(cam.position.x - c.pos.x, cam.position.z - c.pos.z) < 0.7 && cam.position.y < B.H + 0.3 && G.dialog?.c !== c; B.cur.char.group.visible = B.visible && !hide && !lens;
  }
}
export { V };
