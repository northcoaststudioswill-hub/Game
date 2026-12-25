/**
 * Strays (`G.action.strays`). Since the needle dropped, bits of the Stillness get into the streets by themselves: a queue, a front
 * door, a man who waits. On most of the days that are played one comes in and goes for somebody the courier knows. She can get
 * there first and see it off with the key (G.fight, never to the death); or she can be somewhere else, and they run down.
 *
 *   the call    a toast, an arrow, one bar: how long it has to go
 *   the run     it walks, on a clock made for her: half as much again as the way takes, and never less than a dozen seconds
 *   the fight   begins by itself when she gets to it, or from a roof with the blade first
 *   what for    every third is a day's wind back in the Heartwell, and another turn that a hit has to get through (fight.extra)
 *
 * One a day at most, a new trick each time, and none where the story has a fight of its own (TABLE). The first is the first
 * morning's (script.js, `first`): three of a queue, and Quill. An action module: see action.js.
 */
import * as THREE from 'three';
import { iconSprite } from './ui/icons.js';
import { KEY_OF } from './cast.js';
import { move, pose } from './crowdlod.js';
import { greyBody, greyDna, greyMaterial } from './fight/grey.js';

/** Day -> what comes, and from what hour. */
const TABLE = {
  1: { foes: [{ kind: 'file', n: 3 }] }, 6: { at: 14, foes: [{ kind: 'patient' }] }, 10: { at: 8.5, foes: [{ kind: 'door' }] }, 14: { at: 15.5, say: 'front', foes: [{ kind: 'file', n: 3 }, { kind: 'patient' }] }, 22: { at: 11.5, foes: [{ kind: 'echo' }] },
  30: { at: 8.5, say: 'brought', foes: [{ kind: 'file', n: 4 }, { kind: 'door' }] }, 40: { at: 17.6, foes: [{ kind: 'toller' }] }, 60: { at: 13.5, say: 'coat', foes: [{ kind: 'file', n: 3 }, { kind: 'echo' }] }, 70: { at: 18, foes: [{ kind: 'door', level: 2 }] }, 80: { at: 10, foes: [{ kind: 'grey', n: 2, level: 1 }] }, 96: { at: 16.5, foes: [{ kind: 'echo', level: 2 }] },
};
/** What it is, seen from across a plaza. */
const SEEN = {
  file: ['Some people have formed a queue', 'There isn’t anything at the front of it but {x}.'], patient: ['Somebody in a tall hat is waiting for {x}', 'It has been closer every time you’ve looked.'],
  door: ['There’s a front door walking across the plaza', 'It’s going to {x}’s.'], echo: ['Somebody in your coat is running to meet {x}', 'It’s a very good likeness. It hasn’t any colour.'],
  toller: ['A bell is being carried in, and nobody can hear it', '{x} has stopped to listen.'], grey: ['Two of them, this time', 'They’ve both seen {x}.'],
  front: ['The queue’s back', 'It has found somebody to stand behind. It’s going for {x}.'], brought: ['The queue’s back, and it has brought a door', '{x} is backing away from it.'], coat: ['The queue’s back', 'Whoever’s at the front of it is wearing your coat. It’s going for {x}.'],
};
const AFTER = ['“Is it gone? …What did it WANT?”', '“I couldn’t remember what I was going to say. I couldn’t remember that I was going to.”', '“Thank you. I’d like to sit down. I’d like to sit down somewhere with a door that stays where it is.”', '“It was ever so polite,” they say. “That was the horrible part.”', '“You were quick.” They count their fingers. All there.'];
const NEAR = 3.3, GRIP = 9, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const first = (c) => c.name.split(' ')[0];

export class Strays {
  constructor(game) { this.game = this.G = game; this.S = this._fresh(); this.cur = null; this.quiet = 4; }
  _fresh() { return { day: 0, n: 0, log: [] }; }
  /** Days won back so far in this life. */
  get days() { return Math.floor(this.S.n / 3); }

  /* ------------------------------------------------------------ when, and whom */

  /** Is one still to come today? */
  due(day = this.G.day) { return !!TABLE[day] && this.S.day !== day && !!this.G.fight?.armed && !this.G.campaign.S.away && !this._surge(day); }
  /** On a day when the grey comes up a whole street, that's enough. */
  _surge(day) { const U = this.G.action.high?.surge; return !!U && (U.S.log.some((l) => l.day === day) || U.S.day === day || U.today(day)); }
  /** The first one waits for its scene, and won't wait for anything else. */
  get opening() { const C = this.G.campaign; return this.G.day === 1 && !this.S.first && !!C.S.done.keep && !C.S.done.first; }
  _ready(ctx) {
    const G = this.G, P = G.player, C = G.campaign, A = G.action; if (ctx.hour < (TABLE[ctx.day]?.at || 8.2) || ctx.hour > 20 || ctx.fast > 2 || G.dialog || G.fadeTo || !G.rooms.outdoors || G.room || G.ended || P.state !== 'free' || Math.hypot(P.pos.x, P.pos.z) > 30 || P.move.high) return false;
    if (A.owner || A.busy || A.rescue.cur || (A.high.run && !A.high.run.perch) || A.high.surge?.on || A.lamprun.run || G.errands.race || G.strands?.kept || G.still.inT || G.fight.busy || C.run || C.muted || C.atWinding?.() || G.wait?.on || G.ui.notices.grave?.has(G.ui.notices.now)) return false;
    return P.energy > 0.22 && !C.upcoming().some((u) => u.h > ctx.hour && u.h - ctx.hour < 1.2);
  }
  /** Somebody she knows, out in the open and not wanted for anything, a run away. */
  _whom() {
    const G = this.G, C = G.campaign, W = G.world, P = G.player.pos, S = this.S; if (this.opening) { const q = C.c('quill'); if (q && !q.stopped) return q; }
    const X = G.strands, tonight = new Set((X?.defs || []).flatMap((d) => (d.moments.some((m) => m.day === G.day && !X.D.m[`${d.id}.${m.id}`] && m.hours[1] > G.hour) ? d.who : []))); // (whoever has a small story of their own still to come today: strands/)
    const ok = (c) => c.awake && !c.low && !c.stopped && !c.busy && !c.chatWith && !c.sentry && KEY_OF[c.dna.id] && ['walk', 'idle', 'social', 'seated', 'station', 'turn'].includes(c.state) && Math.hypot(c.pos.x, c.pos.z) < 27 && G.still.near(c.pos) > 5 && !C.needs(c) && !tonight.has(KEY_OF[c.dna.id]) && !S.log.slice(-4).some((l) => l.who === KEY_OF[c.dna.id]);
    return G.citizens.filter(ok).map((c) => ({ c, d: flat(c.pos, P) })).filter((q) => q.d > 8 && q.d < 34 && W.path(P.clone(), q.c.pos.clone()).length).sort((a, b) => (b.c.trust || 0) - (a.c.trust || 0) + (Math.abs(a.d - 17) - Math.abs(b.d - 17)) * 0.12)[0]?.c || null;
  }
  /** Where it comes in: open ground a dozen steps from them, on the far side from her if there is any. */
  _from(c) {
    const W = this.G.world, P = this.G.player.pos, out = Math.atan2(c.pos.x - P.x, c.pos.z - P.z); let best = null;
    for (const r of [13, 10.5, 8]) { for (let i = 0; i < 14; i++) { const a = out + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.42, p = V(c.pos.x + Math.sin(a) * r, 0, c.pos.z + Math.cos(a) * r); if (!W.inWalkable(p.x, p.z, 0.5) || flat(p, P) < 6 || Math.hypot(p.x, p.z) < 5.5 || this.G.still.near(p) < 1.5 || W.obstacles.some((o) => flat(o, p) < o.r + 0.5)) continue; const path = W.path(p.clone(), c.pos.clone()); let l = 0, q = p; for (const n of path) { l += flat(q, n); q = n; } if (path.length && l < r * 1.7) { best = { p, l }; break; } } if (best) break; }
    return best;
  }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx, camera) {
    if (this.cur) { if (!this.G.fight.busy) this._run(dt, ctx, camera); return; }
    if ((this._t = (this._t || 0) - dt) > 0) return; this._t = 0.4;
    const open = this.opening; if (!open && !this.due(ctx.day) || (ctx.day === 1 && !open)) return;
    if (open ? this.G.dialog || this.G.fadeTo || this.G.player.state !== 'free' : !this._ready(ctx)) { if (!open) this.quiet = Math.max(this.quiet, 2); return; }
    if (!open && (this.quiet -= 0.4) > 0) return; this.quiet = 5; this._begin();
  }
  _begin() {
    const G = this.G, P = G.player, W = G.world, day = G.day, T = TABLE[day], c = T && this._whom(), at = c && this._from(c); if (!at) { if (this.opening && (this.tries = (this.tries || 0) + 1) > 20) this.S.first = true; return; }
    const foes = T.foes, kind = foes[0].kind, kinds = kind === 'grey' ? [['door', 0], ['toller', 1]] : foes.slice().reverse().flatMap((f) => Array.from({ length: f.n || 1 }, (_, i) => [f.kind, i])), run = W.path(P.pos.clone(), c.pos.clone()); let l = 0, a = P.pos; for (const p of run) { const q = p.portal || p; l += flat(a, q); a = q; }
    const walk = Math.max(this.opening ? 16 : 8, l / P.runSpeed * 1.6 + 0.5), v = clamp(at.l / walk, 0.35, 1.7);
    c._release(); c.path = null; c.busy = true; c.state = 'hold'; c.body.play('idle', { fade: 0.3 }); c.body.overlay(null, 0.2);
    const bodies = kinds.map(([k, i]) => this._body(k, i)), yaw = Math.atan2(c.pos.x - at.p.x, c.pos.z - at.p.z), pos = at.p.clone();
    bodies.forEach((b, i) => { b.body.pos.copy(this._behind(pos, yaw, i)); b.body.yaw = yaw; b.body.setVisible(true); b.body.play('walk', { fade: 0 }); b.body.anim.base.t = i * 0.37; b.mat.userData.u.uFade.value = 1; b.mat.userData.u.uOpen.value = 0; });
    this.cur = { c, kind, foes, bodies, pos, yaw, v, path: W.path(pos.clone(), c.pos.clone()), t: 0, all: at.l / v + GRIP, left: at.l / v + GRIP, held: false, tick: 0, prey: { pos, struck: () => this._fight() } }; this.S.day = day;
    const [say, more] = SEEN[T.say || kind], x = c.trust || day === 1 ? first(c) : 'somebody'; G.toast(`<b>${say.replace('{x}', x)}.</b> ${more.replace('{x}', x)}`, { urgent: true }); G.rumble(0.5, 0.3, 500); G.sound.bank?.want?.(['fCrumble'], true); G.sound.bell?.(1); G.life?.manner?.glance?.(pos, 16, c, 3);
  }
  /** As the fight has it: the same body, so that what walks in is what she fights. */
  _body(kind, i) {
    const F = this.G.fight, key = `${kind}:${i}`, W = this.G.world; let had = F.pool.get(key); if (had) return had;
    const env = { ground: (x, z) => W.ground(x, z), floor: (x, z) => W.floor(x, z), seatY: 0.46, surfaceY: 0, targets: {} }, mat = greyMaterial(); had = { mat, body: greyBody(this.G.scene, greyDna(kind, i), env, mat) }; F.pool.set(key, had); return had;
  }
  _behind(pos, yaw, i) { const p = V(pos.x - Math.sin(yaw) * i * 0.95 + Math.cos(yaw) * (i % 2 ? 0.16 : -0.1), 0, pos.z - Math.cos(yaw) * i * 0.95 - Math.sin(yaw) * (i % 2 ? 0.16 : -0.1)); p.y = this.G.world.floor(p.x, p.z); return p; }

  _run(dt, ctx, camera) {
    const G = this.G, P = G.player, r = this.cur, c = r.c; if (G.dialog || G.fadeTo || G.paused) return;
    if (c.stopped || c.state === 'rundown' || G.room) { this._end(); c.busy = false; return; }
    G.hour -= ctx.gameDt * 0.7; r.t += dt; r.left -= dt * (ctx.fast > 2 ? ctx.fast : 1); r.tick -= dt;
    // it walks; then it stands in front of them, and that's all it does
    if (!r.held) {
      const w = r.path[0]; if (!w || flat(r.pos, c.pos) < 1.15) { r.held = true; r.left = Math.min(r.left, GRIP); for (const b of r.bodies) b.body.play('idle', { fade: 0.4 }); c.body.overlay('fear', 0.3); G.rumble(0.35, 0.2, 300); }
      else { const d = flat(w, r.pos), s = Math.min(d, r.v * dt), a = Math.atan2(w.x - r.pos.x, w.z - r.pos.z); r.pos.x += Math.sin(a) * s; r.pos.z += Math.cos(a) * s; if (d < 0.2) r.path.shift(); r.yaw += wrap(a - r.yaw) * Math.min(1, dt * 5); }
    }
    r.pos.y = G.world.floor(r.pos.x, r.pos.z); c.body.yaw += wrap(Math.atan2(r.pos.x - c.pos.x, r.pos.z - c.pos.z) - c.body.yaw) * Math.min(1, dt * 2.5);
    const near = r.pos.distanceTo(camera.position); r.bodies.forEach((b, i) => {
      const B = b.body, to = this._behind(r.pos, r.yaw, i), k = Math.min(1, dt * 3.2); B.pos.x += (to.x - B.pos.x) * k; B.pos.z += (to.z - B.pos.z) * k; B.pos.y = to.y; B.yaw += wrap(r.yaw - B.yaw) * k;
      const u = b.mat.userData.u; u.uFade.value = clamp(1 - r.t / 1.3 + i * 0.12, 0, 1); if (!r.held && B.anim.base.name === 'walk') B.anim.base.speed = clamp(r.v / 1.15, 0.45, 1.5);
      B.lodTimer += dt; if (B.lodTimer >= (near < 14 ? 0 : near < 26 ? 1 / 24 : 0.08)) { pose(B, B.lodTimer); B.lodTimer = 0; } else move(B);
    });
    if (P.move) P.move.prey = r.prey;
    const d = flat(P.pos, r.pos), low = Math.abs(P.pos.y - r.pos.y) < 1; if (d < NEAR && low && P.state === 'free' && r.t > 0.8 && !G.action.busy) { this._fight(); return; }
    if (r.tick <= 0) { r.tick = r.held ? 0.6 : 1.3; if (r.held) { G.sound.click(); G.rumble(0.12, 0.25, 90); } }
    const x = c.trust || G.day === 1 ? first(c) : 'them'; G.action.hud('strays', { title: r.held ? `It’s got ${x}` : `Keep it off ${x}`, text: `${Math.round(d)} m`, frac: r.held ? r.left / GRIP : r.left / r.all, tone: r.held ? 'warn' : null });
    if (!this.mark) { this.mark = iconSprite('blade', 1.3) || iconSprite('key', 1.3); G.scene.add(this.mark); } this.mark.visible = true; this.mark.position.copy(r.pos).setY(r.pos.y + 2.25 + 0.05 * Math.sin(performance.now() / 160)); G.arrows.put('stray', 'key', this.mark.position, x === 'them' ? 'Over here' : x);
    if (r.left <= 0) this._took();
  }

  /* ------------------------------------------------------------ how it goes */

  _fight() {
    const G = this.G, r = this.cur; if (!r || G.fight.busy) return; const c = r.c, at = r.pos.clone(), was = this.S; c.body.overlay(null, 0.2);
    this._put(); const d = c.pos.clone().sub(at), n = Math.hypot(d.x, d.z) || 1; { const to = V(c.pos.x + d.x / n * 6, 0, c.pos.z + d.z / n * 6); G.world.resolve(to, 0.4); c.busy = false; c.runTo(to, 1.05, () => { c.state = 'idle'; c.timer = 5; c.actKey = null; }); } // out of the way of it
    this.cur = null; const o = { foes: r.foes.map((f) => ({ ...f })), place: at, can: { flee: true, yield: false }, music: undefined }; if (G.day === 1) o.words = '{strike} strikes. Hold it, and let go, and it goes all the way round.';
    G.fight.start(o).then((how) => {
      if (this.S !== was) return; if (['won', 'spared', 'stilled'].includes(how)) this._won(c, r); else this._lost(c, how); G.save();
    });
  }
  _won(c, r) {
    const G = this.G, S = this.S; S.n++; S.log.push({ day: G.day, who: KEY_OF[c.dna.id], how: 'won', kind: r.kind }); G.bond(c, 5, 'still'); G.remember(c, { kind: 'surge' }); G.fight.extra = this.days; const n = first(c), k = S.n % 3;
    if (this.opening) { S.first = true; G.toast(`It comes apart like wet paper. There’s nobody in it. There’s only the coats.`); return; }
    if (!k) { G.quest.bonus += 1; G.rumble(0.6, 0.5, 500); G.toast(`<b>That’s a day back.</b> Three of them had about that much in them, and it has gone where it came from. You’ve another turn in your own spring, too.`, { urgent: true }); G.sound.bell?.(1); }
    else G.toast(`${n}: ${AFTER[(S.n + G.day) % AFTER.length]} <i>${k === 1 ? 'Two more like that would make a day.' : 'One more like that would make a day.'}</i>`);
    G.loop?.turn?.('stray' + G.day, `You got to ${n} before the grey did.`);
  }
  _lost(c, how) { const G = this.G, S = this.S; S.log.push({ day: G.day, who: KEY_OF[c.dna.id], how }); if (this.opening) { S.first = true; G.toast('Vesna Hask puts a shoulder into what’s left of it, and it goes. “With the OTHER end, Post,” she says. “But well held.”'); return; } if (!c.stopped && c.awake) { G.toast(how === 'fled' ? `You left it standing there. ${first(c)} didn’t get far.` : `When you come round it has gone, and so has ${first(c)}’s wind.`); c._release(); c.busy = false; c.runDown(); } }
  /** Nobody came. */
  _took() {
    const G = this.G, r = this.cur, c = r.c; this._put(true); this.cur = null; c.busy = false; c.body.overlay(null, 0.2); if (this.opening) { this.S.first = true; c.release?.(); G.toast('Vesna Hask got there. She used the flat of the halberd, and said “Shoo.” “You’ve got the KEY,” she says. “What are you holding it for?”'); return; }
    this.S.log.push({ day: G.day, who: KEY_OF[c.dna.id], how: 'late' }); G.toast(`It goes off with ${c.trust ? `the whole of ${first(c)}’s morning` : 'all the wind they had'}, at the same pace that it came.`, { urgent: true }); c.runDown();
  }
  /** Out of the street. */
  _put(slow) { const r = this.cur, M = this.G.player?.move; if (M && M.prey === r?.prey) M.prey = null; if (this.mark) this.mark.visible = false; this.G.action.hud('strays', null); void slow; for (const b of r?.bodies || []) { b.body.setVisible(false); b.body.overlay?.(null, 0); } }
  _end() { if (!this.cur) return; this._put(); this.cur = null; }

  /* ------------------------------------------------------------ the module */

  journal() { const r = this.cur; return r ? [`Something grey is after ${r.c.trust ? r.c.name : 'somebody'}. Get to it before it gets to them.`] : []; }
  cancel() { const r = this.cur; if (r) { this._end(); r.c.busy = false; r.c.body.overlay(null, 0.2); r.c._release(); } }
  newDay() { this.quiet = 4; }
  save() { return this.S; }
  load(s) { this.S = { ...this._fresh(), ...(s || {}) }; if (this.G.fight) this.G.fight.extra = this.days; }
  reset() { this.S = this._fresh(); this.tries = 0; if (this.G.fight) this.G.fight.extra = 0; }
}
