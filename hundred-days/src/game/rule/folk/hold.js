/**
 * What the Menders ask of anybody going by. "Hold this": two hands and ten seconds, and she can let go whenever she likes. Or an arm for
 * somebody as far as the cots, who would have got there by Thursday.
 */
import { KEY_OF } from '../../cast.js';
import { MEMBERS } from '../../sides/nodes.js';
import { F as FIN, tint } from '../../city/kit.js';
import { HELD } from '../../life/held.js';
import { HOLD } from './words.js';
import { V, flat, nth, wrap } from './scene.js';

/** A wheel off the machine, with both arms round it. */
HELD.offwheel = (k) => k.at(0, 0.99, 0.37, 0, () => { k.use(tint(FIN.brass, '#b98a3e')); k.ring(0.3, 0.026, 26, 6); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.at(Math.cos(a) * 0.335, Math.sin(a) * 0.335, 0, 0, () => k.rbox(0, 0, 0, 0.055, 0.055, 0.05, 0.006), 0, a); } for (let i = 0; i < 5; i++) { const a = i * 1.257; k.tube([[0, 0, 0], [Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0]], 0.017, 5); } k.use(FIN.iron); k.ball(0, 0, 0, 0.055, 9); });
const ASKS = ['fen', 'brann', 'quill', 'ione', 'hollis', 'kesh'];

export class Hold {
  constructor(folk) { this.folk = folk; this.G = folk.G; this.wait = 12; this.mine = null; this.arm = null; }
  newDay() { this.wait = 10 + (this.G.day * 7) % 11; }
  update(dt) {
    if (this.mine) this._holding(dt); if (this.arm) this._walking(dt); const F = this.folk, G = this.G; if ((this.wait -= dt) > 0) return; this.wait = 1.5; const h = G.hour, P = G.player.pos;
    if (F.rule.who !== 'mend' || !F.may('hold') || F.scene || h < 7 || h > 18.5 || (G.events.isRitualDay(G.day) && h > 11 && h < 13) || G.player.move.high || Math.hypot(P.x, P.z) > 17 || !F.quiet()) return;
    if (F.met('hold') === 1) { if (this._arm()) this.wait = 75; } else if (this._hold()) this.wait = 75; // (not twice in a morning)
  }
  _who(K, at, r) { const a = K.about(at, r), k = (c) => KEY_OF[c.dna.id]; return ASKS.map((q) => a.find((c) => k(c) === q)).find(Boolean) || a.find((c) => MEMBERS.mend.includes(k(c))) || a.find((c) => ['worker', 'youth', 'merchant'].includes(c.arch)); }

  /* ------------------------------------------------------------ two hands */

  _hold() {
    const G = this.G, F = this.folk, P = G.player, H = this; const spots = [0, 1, 2, 3].map((i) => F.rule.place(`hold:${i}`)).filter((q) => q && !(G.still.near(q.pos) < 1.5)).sort((a, b) => flat(a.pos, P.pos) - flat(b.pos, P.pos)), at = spots[0]; if (!at || flat(at.pos, P.pos) > 11 || flat(at.pos, P.pos) < 1.5) return false; let ok = false;
    F.play('hold', function* (R) {
      const K = R.cast, c = H._who(K, at.pos, 17); if (!c) return; ok = true; const n = (F.count('hold'), F.met('hold') - 1), k = KEY_OF[c.dna.id], y = at.yaw, side = V(Math.cos(y) * 0.95 + Math.sin(y) * 0.5, -Math.sin(y) * 0.95 + Math.cos(y) * 0.5);
      K.go(c, at.pos.clone().add(side), at.pos.clone().add(V(Math.sin(y) * 0.7, Math.cos(y) * 0.7)), { run: 0.7, say: 'in the middle of something with a pipe' }); yield () => K.there(c) || R.t > 8; if (!K.has(c)) return;
      R.say(c, HOLD.call[k] || HOLD.call.any, { loud: true }); c.eye = { at: P, t: 9, w: 1 }; K.over(c, 'wave'); let took = false; R.offers = [{ pos: at.pos, r: 2.8, label: HOLD.label, w: 0.9, act: () => { took = true; } }];
      const t0 = R.t; yield () => took || R.t - t0 > 15 || !K.has(c); R.offers = []; if (!took) { if (K.has(c)) { R.say(c, HOLD.nobody); K.over(c, null); c.body.play('repair', { fade: 0.4 }); yield 3; } return; }
      H.mine = { t: 0, at, ok: true }; P.moving = 0; P.state = 'chat'; P.body.pos.x += (at.pos.x - P.pos.x) * 0.6; P.body.pos.z += (at.pos.z - P.pos.z) * 0.6; G.world.resolve(P.body.pos, P.radius); P.body.yaw = y; P.body.play('idle', { fade: 0.2 }); P.body.hands = { B: at.id === 'hold:0' ? null : 'offwheel' }; /* (at the saw it's the other end of the plank) */ P.body.grip = 'carryCrate'; P.body.overlay('carryCrate', 0.3); G.life.noise('ratchet', at.pos.x, at.pos.z, { ref: 5 }); G.rumble(0.3, 0.2, 200); K.over(c, null); c.body.play('hammer', { fade: 0.4 }); c.eye = null;
      const l = nth(HOLD.during, n); yield 1.2; const m = H.mine, mine = () => H.mine === m; if (mine()) { yield () => (m.t > 3.2 ? true : !mine()); if (mine() && K.has(c)) R.say(c, l[0]); yield () => m.t > 7 || !mine(); if (mine() && K.has(c)) R.say(c, l[1]); yield () => m.t > 9.8 || !mine(); }
      const held = mine(); H.drop(); if (!K.has(c)) return; c.body.play('idle', { fade: 0.4 }); c.eye = { at: P, t: 5, w: 1 };
      if (held) { G.rumble(0.12, 0.3, 200); yield R.say(c, nth(HOLD.done, n)); G.bond(c, 1.2, 'moment'); G.remember(c, { kind: 'moment' }); if (n === 0) G.campaign.stand('mend', 1); }
      else { G.life.noise('mug', at.pos.x, at.pos.z, { ref: 5, gain: 0.5, rate: 0.5 }); G.rumble(0.4, 0.2, 160); yield R.say(c, nth(HOLD.dropped, n)); }
      yield 0.6;
    }, at.pos); return ok;
  }
  /** She stands there with it. Walking off is letting go. */
  _holding(dt) {
    const m = this.mine, G = this.G, P = G.player, I = G.input.move; m.t += dt; if (P.state !== 'chat' || G.dialog || G.fadeTo || (m.t > 1 && Math.hypot(I.x, I.y) > 0.5)) { this.drop(); return; }
    if (P.body.anim.overlay?.name !== 'carryCrate') P.body.overlay('carryCrate', 0.2); if (m.t > 5) { m.q = (m.q || 0) - dt; if (m.q <= 0) { m.q = 0.5; G.rumble(0.08 + (m.t - 5) * 0.02, 0.05, 90); } } // (it gets heavier)
  }
  drop() { const P = this.G.player; if (this.mine) { this.mine = null; P.body.hands = P.body.grip = null; P.body.overlay(null, 0.35); if (P.state === 'chat' && !this.G.dialog) P.state = 'free'; } if (this.arm) { const c = this.arm.c; this.arm = null; c.env.targets = {}; if (c.awake) c.body.overlay(null, 0.3); } }

  /* ------------------------------------------------------------ an arm */

  _arm() {
    const G = this.G, F = this.folk, P = G.player, H = this; const cots = [0, 1, 2, 3].map((i) => F.rule.place(`cot:${i}`)).filter(Boolean), to = F.rule.place('ward') || cots[0]; if (!to || G.still.near(to.pos) < 1.5) return false; let ok = false;
    F.play('arm', function* (R) {
      const K = R.cast, l = K.about(P.pos, 13, (c) => ['elder', 'scholar', 'outcast', 'aristocrat', 'worker'].includes(c.arch) && !['fen', 'brann', 'quill'].includes(KEY_OF[c.dna.id])).filter((c) => { const d = flat(c.pos, to.pos); return d > 7 && d < 24 && flat(c.pos, P.pos) > 2 && Math.hypot(c.pos.x, c.pos.z) < 17; }), c = l.find((q) => q.arch === 'elder') || l[0]; if (!c) return; ok = true;
      const x = (F.count('hold'), G.campaign.first(c)), who = H._who(K, P.pos, 15); K.go(c, c.pos.clone(), P.pos, { say: 'getting their breath' }); yield 0.2; if (K.has(c)) { c.body.play('breather', { fade: 0.4 }); } c.eye = { at: P, t: 9, w: 0.9 };
      const caller = who && who !== c ? who : null, line = (HOLD.need[KEY_OF[caller?.dna.id]] || HOLD.need.any).replace('{x}', x); if (caller) { caller.eye = { at: P, t: 4, w: 1 }; R.say(caller, line, { loud: true }); } else R.say(c, 'Which way are you going? …No, it’s nothing. It’s only the cots I was going to.');
      let took = false; R.offers = [{ pos: c.pos, r: 2.6, w: 0.9, label: HOLD.take.replace('{x}', x), act: () => { took = true; } }]; const t0 = R.t; yield () => took || R.t - t0 > 16 || !K.has(c); R.offers = []; if (!took || !K.has(c)) return;
      R.at = P.pos; H.arm = { c, K, t: 0, to: to.pos, lost: 0 }; const A = H.arm; c.body.play('idle', { fade: 0.3 }); yield 0.5; R.say(c, HOLD.walk[G.day % HOLD.walk.length]); let said = false;
      yield () => { if (!said && A.t > 7) { said = true; R.say(c, HOLD.walk[(G.day + 1) % HOLD.walk.length]); } return H.arm !== A || flat(c.pos, to.pos) < 2.1 || A.lost > 4 || A.t > 45 || !K.has(c); };
      const there = H.arm === A && flat(c.pos, to.pos) < 2.1; H.drop(); if (!K.has(c)) return; c.eye = { at: P, t: 5, w: 1 };
      if (there) { yield R.say(c, nth(HOLD.arrived, G.day % 3)); G.bond(c, 1.6, 'moment'); G.remember(c, { kind: 'moment' }); G.campaign.stand('mend', 1); const cot = cots.map((q) => G.campaign.spot(`rule~${q.id.replaceAll(':', '.')}`)).find((s) => s && !s.occupant); if (cot && F.rule.place('cot:0').up) { H.rests = { id: c.dna.id, day: G.day, to: G.hour + 2, spot: `spot:${cot.id}` }; } }
      else yield R.say(c, HOLD.left[G.day % 2]);
    }, P.pos.clone()); return ok;
  }
  /** On her arm: beside her, at their pace, which becomes hers. */
  _walking(dt) {
    const A = this.arm, G = this.G, P = G.player, c = A.c, B = c.body; A.t += dt; if (!A.K.has(c)) { this.drop(); return; } if (c.state !== 'station') { c.state = 'station'; c.path = null; } c.doing.t = 1e9; c.doing.phase = 'stop';
    const y = P.body.yaw, x = P.pos.x + Math.cos(y) * 0.58, z = P.pos.z - Math.sin(y) * 0.58, dx = x - B.pos.x, dz = z - B.pos.z, d = Math.hypot(dx, dz); A.lost = d > 2.4 ? A.lost + dt : 0; if (d < 2 && P.state === 'free') P.move.slow = Math.max(P.move.slow || 0, 0.15);
    const go = d > 0.12, sp = Math.min(1.35, d * 3.2), clip = go && (P.moving || d > 0.3) ? 'walk' : 'idle'; if (B.anim.base.name !== clip) B.play(clip, { fade: 0.25 }); if (go) { const s = Math.min(d, sp * dt); B.pos.x += dx / d * s; B.pos.z += dz / d * s; G.world.resolve(B.pos, 0.22); if (clip === 'walk') B.anim.base.speed = Math.max(0.55, Math.min(1.3, sp / 1.15)); } else B.anim.base.speed = 1;
    const a = wrap((d > 0.8 ? Math.atan2(dx, dz) : y) - B.yaw); B.yaw += Math.max(-dt * 4, Math.min(dt * 4, a)); const over = d < 0.7 ? 'steadyWalk' : null; if ((B.anim.overlay?.target ? B.anim.overlay.name : null) !== over) B.overlay(over, 0.4, true); c.env.targets.friend = P.body.char.bone('upperArm_L').getWorldPosition(c.env.targets.friend || V());
  }
}
