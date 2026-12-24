/**
 * Chases with people of the three sides, over the tops: once a life somebody has a letter out of her bag and is up a ladder with it,
 * and once somebody wants one she's carrying and comes after her. Each side has one person who would, and none of them is any good
 * at being sorry about it.
 *
 *   thief    they run a course (high-lines.js COURSES); they look back, so whoever keeps at it catches up. Caught, or with nowhere left
 *            to go: a talk, a tussle, or let them have it. Lost sight of: it comes back tomorrow, opened
 *   hunted   they do what she does, a few seconds behind: along her own trail, move for move. Well run, she draws away. Reaching
 *            the door it's for, or getting clean out of sight, is the end of it
 */
import * as THREE from 'three';
import { CLIPS } from '../../animation/clips.js';
import { COURSES } from './high-lines.js';
import { MEMBERS, SIDES, SIDE_NAME } from '../sides/nodes.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x)), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
/** Who would, on each side: the first who is up to it. */
const WOULD = { watch: ['rosamund', 'odile'], share: ['dmitri', 'corra'], mend: ['ione', 'quill'] };
const WORDS = {
  watch: { why: 'The Watch would like to know who writes to whom.', took: 'It’s only to LOOK at. We put them back. Mostly we put them back.', want: 'I’ve to see that one, courier. Only the outside. And then the inside.', yes: '“It’s got a name on it,” you say, “and it isn’t yours.” Nobody says anything for a bit. Then it’s in your hand. “I’ll write that you were too quick,” they say. “You were, too.”', no: '“Orders,” they say, and hold it behind them, like a child with a cake.' },
  share: { why: 'Somebody on the canal thinks letters ought to be read out, to everyone, the same.', took: 'If there’s news then it’s everybody’s news! That’s the whole — you’re very FAST.', want: 'Is it about who’s short? If it’s about who’s short we ought all to hear it.', yes: '“And if it was yours?” you say. They think about it honestly, which takes a while. “…I’d want it carried,” they say, and give it back, and straighten the corner.', no: '“It’s not stealing if it’s for everyone,” they say. They don’t sound sure. They don’t let go, either.' },
  mend: { why: 'The Menders think somebody is hiding how badly they’re running.', took: 'It’s from someone who’s ill, isn’t it? They never SAY. They write to a friend and they never say to us.', want: 'If somebody’s ill in that letter I need to know tonight, not when it’s got there.', yes: '“Then ask them,” you say. “I’ll knock. You ask.” They look at the letter, and at the drop, and hand it over by the edges.', no: '“I’ll put it back after,” they say. “I’ll put everything back after. That’s what mending IS.”' },
};

export class Chase {
  constructor(high) { this.H = high; this.G = high.G; }
  get S() { return (this.H.S.chase ||= { thief: 0, hunted: 0, day: 0 }); }
  c(k) { return this.G.campaign.c(k); }

  /** Whose people have it in for the Post: the side that likes her least, not her own. */
  _side() { const C = this.G.campaign, T = C.S.standing || {}, mine = C.S.side; return [...SIDES].filter((s) => s !== mine).sort((a, b) => (T[a] || 0) - (T[b] || 0) || SIDES.indexOf(a) - SIDES.indexOf(b)); }
  _who(side) { const C = this.G.campaign, p = this.G.player.pos; return [...WOULD[side], ...MEMBERS[side]].find((k) => { const c = this.c(k); return c && !c.stopped && !c.low && !c.busy && !c.chatWith && !['elder', 'youth'].includes(c.arch) && !['rundown', 'getup'].includes(c.state) && !C.needs(c) && (!c.awake || flat(c.pos, p) > 3); }); }
  /** What is worth having: an ordinary letter, not a decision, not somebody's turn. */
  _letter(far = 0) { const J = this.G.courier, p = this.G.player.pos, away = (j) => flat(J.whereTo(j), p); return J.carrying().filter((j) => away(j) >= far).sort((a, b) => away(b) - away(a)).find((j) => (j.size || 2) <= 2 && !j.piece && !j.anon && !j.turn && !j.glass && !j.air && !this.G.courier.byId(j.to)?.stopped && !this.G.courier.byId(j.to)?.low); }
  _ready() {
    const G = this.G, P = G.player, C = G.campaign; return G.action.enabled && !this.H.run && !G.dialog && !G.fadeTo && G.rooms.outdoors && !G.room && P.state === 'free' && !P.move.high && P.pos.x > -30 && Math.hypot(P.pos.x, P.pos.z) < 19 && P.energy > 0.35 && G.hour > 8 && G.hour < 17.5 && !C.run && !C.muted && !G.errands.race && !G.action.rescue.cur && !G.action.lamprun.run && !G.still.inT && !C.atWinding() && !G.wait.on && !G.courier.round.heavy && !(this.H.surge.today(G.day)) && !C.upcoming().some((u) => u.h - G.hour < 1.1);
  }
  update(dt, ctx) {
    if ((this._t = (this._t || 0) - dt) > 0) return; this._t = 0.5; const S = this.S, d = ctx.day; if (S.day === d || d < 26 || d >= 96) return;
    const what = !S.thief && d < 62 ? 'thief' : !S.hunted && d >= 40 ? 'hunted' : null; if (!what || !this._letter(what === 'hunted' ? 15 : 0) || !this._ready()) { this.calm = 0; return; } if ((this.calm = (this.calm || 0) + 0.5) < 14) return; this.calm = 0;
    for (const side of this._side()) { const k = this._who(side); if (k) { S.day = d; S[what] = d; this[what](side, k); return; } }
  }

  /* ------------------------------------------------------------ what it comes to */

  /** She has them, or they have her. */
  _meet(side, k, j, mine, struck = false) {
    const G = this.G, C = G.campaign, c = this.c(k), W = WORDS[side], n = c.name.split(' ')[0], J = G.courier, the = j.item.replace(/^an? /, 'the '), st = C.stand(side);
    const back = (how) => { if (j.state !== 'carrying') { j.state = 'carrying'; } C.flag('chase', { ['chase_' + side]: how }); this._over(c); };
    const gone = (how) => { this._gone(j, how); C.flag('chase', { ['chase_' + side]: how }); this._over(c); };
    const talk = () => { const ok = c.trust >= 3 || st >= 0 || G.loop?.knows?.('chase:' + side); if (ok) { G.panel(n, 'On the slates, out of breath', `<p>${W.yes}</p>`, [['Tuck it in the bag', () => { G.closeDialog(); G.bond(c, 2, 'scene'); C.stand(side, 1); G.loop?.learn?.('chase:' + side, `${c.name} will give a letter back, if you ask them whose it is.`, true); back('talked'); }]]); } else G.panel(n, 'On the slates, out of breath', `<p>${W.no}</p>`, [['Take it off them', () => tussle()], ['Let them keep it', () => { G.closeDialog(); gone('kept'); }]]); };
    const tussle = () => {
      G.closeDialog(); j.state = 'carrying'; if (!G.fight) return back('tussled'); const was = G.player.move.high;
      this.H.run = null; this.H.hud(null); this._drop?.(true); this._drop = null; c.busy = false;
      const go = () => { G.fight.start({ foes: [k], can: { spare: true, still: true, yield: true, flee: true }, words: 'Over a letter. It isn’t to the death. It’s hardly to the knees.' }).then((r) => { const won = r === 'won' || r === 'spared' || r === 'stilled'; C.stand(side, -1); if (won) { back('tussled'); G.toast(`${mine ? 'It’s still in the bag' : 'It’s back in the bag'}, with a boot print on it.`); } else gone('tussle lost'); G.save(); }); };
      if (was) { G.fadeOut(() => { const p = G.player.pos, a = V(p.x, 0, p.z); G.player.state = 'free'; G.player.move.reset(); G.world.resolve(a, 0.5); G.player.body.pos.copy(a); G.cam.cur = null; c.body.pos.copy(a).add(V(1.4, 0, 0)); G.world.resolve(c.body.pos, 0.4); c.state = 'idle'; G.later(300, go); }); } else go();
    };
    if (this.H.run) { this.H.run.update = null; this.H.run.mark = null; } this.H.hud(null); G.player.move.prey = null; if (struck && !G.player.move.high) { tussle(); return; }
    G.rumble(0.4, 0.3, 260); G.sound.voice(c.dna.seed, 4, 0.08); c.body.play('idle', { fade: 0.2 }); c.env.loose = 0;
    G.panel(n, struck ? 'Under you, on the slates' : mine ? 'With a hand on your bag' : `With ${the} held against their chest`, `<p>“${mine ? W.want : W.took}”</p><p>${W.why}</p>`, [[mine ? '“It’s got a name on it.”' : '“Whose name’s on it?”', talk], [mine ? 'Pull it back' : 'Take it off them', tussle], [mine ? 'Let them have it' : 'Let them keep it', () => { G.closeDialog(); gone(mine ? 'given' : 'kept'); }]]);
  }
  /** It comes back, in the morning, opened. */
  _gone(j, how) { const G = this.G, J = G.courier, from = j.from && J.byId(j.from); j.state = 'lapsed'; if (from && !from.stopped) G.sour(from, 0.5); G.remember(from || J.byId(j.to), { kind: 'lapsed', item: j.item }); G.toast(how === 'given' || how === 'kept' ? 'It’ll be back on your step in the morning, opened, with a note that says sorry.' : 'It’s gone. It’ll be back on your step in the morning, opened, with a note that says sorry.'); }
  _over(c) { const G = this.G; this.H.run = null; G.player.move.prey = null; this.H.hud(null); const d = this._drop, up = c.body.pos.y > 0.3; this._drop = null; if (up && d && c.pos.distanceTo(G.player.pos) < 14) G.fadeOut(() => d(false)); else { d?.(!up); if (!c.stopped && c.busy) c.release(); } G.save(); }

  /* ------------------------------------------------------------ after them */

  thief(side, k) {
    const G = this.G, H = this.H, P = G.player, c = this.c(k), j = this._letter(), n = c.name.split(' ')[0], F = H.F; const foot = (K) => H.R.climbs.find((q) => q.id === K.legs[0][3]), K = [...COURSES].sort((a, b) => flat(foot(a).foot, P.pos) - flat(foot(b).foot, P.pos))[0], L = foot(K);
    const back = V(Math.sin(G.cam.yaw), 0, Math.cos(G.cam.yaw)), a = P.pos.clone().addScaledVector(back, 8), by = P.pos.clone().add(V(Math.cos(G.cam.yaw) * 0.75, 0, -Math.sin(G.cam.yaw) * 0.75)); G.world.resolve(a, 0.35); G.world.resolve(by, 0.35); const drop = (this._drop = H._lift(c, a, G.cam.yaw + Math.PI)); c.env.surfaceY = 0; // up from behind, and by her elbow, going past
    const way = [...G.world.path(a.clone(), by), ...G.world.path(by.clone(), L.foot.clone().addScaledVector(L.f, -0.3).setY(0))].map((q) => [q.x, q.z, 0, 0]), T = H._track([...way, ...K.legs], a), pass = T.seg.find((s) => s.b.distanceTo(by) < 0.05)?.t0 + 2 || 2; void F; let u = 0, away = 0, near = 0, t = 0, got = false; H._ready();
    const grab = () => { got = true; t = 0; j.state = 'taken'; G.rumble(0.5, 0.4, 260); G.sound.fx?.('cloth', { gain: 0.6 }); P.move.prey = { pos: c.pos, struck: () => { if (H.run?.chase === k && H.run.update) this._meet(side, k, j, false, true); } }; H.run.mark = c.pos; G.toast(`<b>${n} has ${j.item.replace(/^an? /, 'the ')} out of your bag</b>, and is making for the ladder at ${{ rookery: 'Rookery Row', 'south-row': 'the south street', lantern: 'Lantern House' }[K.legs[0][3]]}.`, { urgent: true }); };
    H.run = {
      name: n, mark: null, task: `Catch ${n}, who has ${j.item.replace(/^an? /, 'the ')}, over the roofs.`, chase: k,
      update: (dt, ctx) => {
        if (!got) { u += dt * 1.15; H._follow(c, T, u); if (c.pos.distanceTo(P.pos) < 1.6) grab(); else if (u > pass + 1.2) { this.S.thief = 0; this.S.day = 0; H.run = null; drop(); if (this._drop === drop) this._drop = null; } return; } // she had gone: another time
        t += dt; G.hour -= ctx.gameDt * 0.6; const d = c.pos.distanceTo(P.pos), help = { off: 1.04, some: 0.94, lots: 0.8 }[P.move.help] || 0.94, pace = help * (d < 5 ? 1 : d < 11 ? 0.9 : d < 18 ? 0.62 : 0.34); u += dt * pace; H._follow(c, T, u); if (d > 13 && c.body.anim.base.name === 'run') c.body.anim.base.speed = 0.8;
        near = d < 1.75 && t > 1.6 ? near + dt : 0; away = d > 30 ? away + dt : Math.max(0, away - dt); const left = clamp(1 - u / T.time, 0, 1); H.hud({ title: `After ${n}`, text: d < 5 ? 'Nearly a hand on them' : d > 18 ? 'They’ve stopped to look back for you' : `${Math.round(d)} m ahead`, frac: left, tone: left < 0.2 || away > 3 ? 'warn' : null });
        if (near > 0.12 || (u >= T.time && d < 14)) { this._meet(side, k, j, false); return; }
        if (u >= T.time || away > 9 || t > 95) { G.campaign.flag('chase', { ['chase_' + side]: 'away' }); G.toast(`${n} has gone, over the last ridge, and you can hear them saying sorry as they go.`); this._gone(j, 'away'); this._over(c); }
      },
      stop: () => { P.move.prey = null; if (j.state === 'taken') j.state = 'carrying'; drop(); if (this._drop === drop) this._drop = null; },
    };
  }

  /* ------------------------------------------------------------ after her */

  hunted(side, k) {
    const G = this.G, H = this.H, P = G.player, c = this.c(k), j = this._letter(15) || this._letter(), n = c.name.split(' ')[0], J = G.courier, B = c.body; const dir = V(Math.sin(P.body.yaw), 0, Math.cos(P.body.yaw)), a = P.pos.clone().addScaledVector(dir, -7.5); G.world.resolve(a, 0.4); const drop = (this._drop = H._lift(c, a, Math.atan2(P.pos.x - a.x, P.pos.z - a.z))); c.env.surfaceY = 0; H._ready();
    // her trail: where she was, how she was moving, and how long it would take somebody who isn't quite as good
    const trail = [], put = (t) => { const b = P.body.anim.base, p = P.pos; trail.push({ x: p.x, y: p.y, z: p.z, yaw: P.body.yaw, clip: b.name, u: b.t / (P.body.anim.clipDur(b.clip) || 1), loose: P.env.loose || 0, f: P.env.surfaceY || 0, t }); };
    for (let i = 1; i <= 12; i++) { const q = a.clone().lerp(P.pos, i / 12); trail.push({ x: q.x, y: P.pos.y, z: q.z, yaw: Math.atan2(P.pos.x - a.x, P.pos.z - a.z), clip: 'run', u: null, loose: 0, f: 0, t: 0.17 }); }
    const last = P.pos.clone(), help = { off: 1.0, some: 0.93, lots: 0.8 }[P.move.help] || 0.93; let head = 0, clock = 0, t = 0, gap = 2, free = 0, hold = 1.4; const door = () => J.whereTo(j); G.rumble(0.3, 0.4, 260);
    G.toast(`<b>${n} wants the letter for ${J.first(j.to)}</b>, and is coming to ask for it at a run. Get it there, or get out of sight. They know the roofs, but not the way you do.`, { urgent: true });
    H.run = {
      name: J.first(j.to), mark: null, task: `Keep ahead of ${n}, who wants the letter for ${J.first(j.to)}.`, chase: k,
      update: (dt, ctx) => {
        t += dt; G.hour -= ctx.gameDt * 0.6; const p = P.pos, step = p.distanceTo(last); if (step > 0.06) { const up = Math.abs(p.y - last.y), act = P.move.mode && P.move.mode !== 'air'; put(act ? Math.max(step / 5.5, up / 2.3) : step / 4.55); last.copy(p); }
        if (hold > 0) hold -= dt; else { clock += dt * help * (gap > 5 ? 0.92 : 1); while (head < trail.length - 1 && clock >= trail[head].t) { clock -= trail[head].t; head++; } if (head >= trail.length - 1) clock = 0; }
        if (head > 60) { trail.splice(0, head); head = 0; } gap = 0; for (let i = head; i < trail.length; i++) gap += trail[i].t; const q = trail[Math.min(head, trail.length - 1)], w = trail[Math.min(head + 1, trail.length - 1)], m = clamp(clock / (q.t || 0.1), 0, 1); B.pos.set(q.x + (w.x - q.x) * m, q.y + (w.y - q.y) * m, q.z + (w.z - q.z) * m); B.yaw += wrap(w.yaw - B.yaw) * Math.min(1, dt * 12);
        const ground = !q.loose && B.pos.y < 0.4, clip = hold > 0 ? 'idle' : CLIPS[q.clip] && q.clip !== 'idle' && q.clip !== 'walk' ? q.clip : 'run'; if (B.anim.base.name !== clip) B.play(clip, { fade: 0.14 }); if (q.u !== null && clip !== 'run' && clip !== 'idle') { B.anim.base.speed = 0; B.anim.base.t = q.u * B.anim.clipDur(CLIPS[clip]); } else B.anim.base.speed = clip === 'run' ? 1.15 : 1; c.env.loose = q.loose; c.env.surfaceY = ground ? 0 : q.f;
        const d = B.pos.distanceTo(p), to = door(); H.run.mark = to; free = d > 17 ? free + dt : Math.max(0, free - dt * 0.5); H.hud({ title: `${n} is behind you`, text: d < 4 ? 'A hand on your coat, nearly' : d > 15 ? 'You’re losing them' : `${Math.round(d)} m · ${J.first(j.to)}’s is ${Math.round(flat(to, p))} m off`, frac: clamp(gap / 6, 0, 1), tone: gap < 1.3 ? 'warn' : null });
        if (hold <= 0 && d < 1.15 && t > 3) { this._meet(side, k, j, true); return; }
        if (j.state !== 'carrying' || free > 4 || (flat(to, p) < 2.4 && p.y < 1.5 && gap > 1.2) || t > 80) { G.campaign.flag('chase', { ['chase_' + side]: 'clean' }); C_(); G.toast(j.state !== 'carrying' ? `It’s delivered. ${n} stops, with both hands on their knees, and waves.` : free > 4 || t > 80 ? `You’ve lost them. A long way back somebody says a word that isn’t in the Commons Post’s book.` : `You’re at the door, and ${n} isn’t. They stop at the corner and look at the sky, as if that was why they’d come.`); this._over(c); }
      },
      stop: () => { drop(); if (this._drop === drop) this._drop = null; },
    };
    const C_ = () => { const R = J.round; R.bump(j, 1); G.sound.fx?.('latch', { gain: 0.4, rate: 1.3 }); };
  }
}
void SIDE_NAME;
