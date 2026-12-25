/**
 * Twice in a life, perhaps, the Stillness doesn't creep: it comes in like a tide, up a street, as far as the edge of the plaza,
 * and goes out again. Somebody is always at the far end of the street.
 *
 *   morning   the page says that it's restless, and where                     (still/index.js asks `news`)
 *   warn      it's on its way; who is up there; how long there is. She can go, or not
 *   run       they've been told, or it's there: it comes along the ground at about the pace she runs. High up it is slower: it
 *             has to climb. What it goes over hangs in the air behind her (still-path.js)
 *   ebb       it goes back to where it was
 *
 * Told in time, they get home. If not, they are stopped where they stood when it has gone, until somebody gives them a turn, or the
 * next day that's played. If it has her, somebody finds her by her coat: two hours, and most of her wind. It never ends a life.
 */
import * as THREE from 'three';
import { KEY_OF } from '../cast.js';
import { onStreet } from './flights.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const STREET = [[0, 'the east street', 'Eastgate'], [3, 'the north street', 'the last lamp'], [1, 'the south street', 'the Exchange steps']];
const WHEN = [[34, 57], [66, 90]]; // days between which there is one
/** Of her own running: how fast it comes along the ground. LAG: metres it is behind for every metre up. */
const PACE = { off: 1.08, some: 1.0, lots: 0.86 }, LAG = 1.15;
const WHY = { default: 'who only went up to look', tamsin: 'who said they’d be two minutes', bastien: 'who wanted to see it from closer', hollis: 'with a notebook', lunet: 'after a sheet that blew away', dmitri: 'who left a hat there', perrin: 'selling umbrellas to nobody', kesh: 'who used to live up there', corra: 'who sleeps there when it’s dry', quill: 'counting the lamps', odile: 'chasing a bill', penwick: 'on an errand they won’t explain', rosamund: 'doing the lamp', casimir: 'who has been told it’s quite safe', ione: 'up a ladder, listening to something', brann: 'with a loose drain' };
const first = (c) => c.name.split(' ')[0];

export class Surge {
  constructor(high) { this.H = high; this.G = high.G; this.lag = 0; }
  get S() { return (this.H.S.surge ||= { n: 0, day: 0, log: [] }); }
  get on() { return !!this.now; }
  /** Is there to be one today? The same answer however often it's asked. */
  today(day) {
    const S = this.S, G = this.G; if (S.day === day) return !S.over; const w = WHEN.find((q) => day >= q[0] && day <= q[1]); if (!w || S.log.some((l) => l.day >= w[0] && l.day <= w[1]) || day === 50 || day >= 96 || !G.action.enabled || G.campaign.S.away) return false;
    const st = this._street(day); if (!st) return false; Object.assign(S, { day, st: st[0], d: st[1], over: false }); return true;
  }
  /** The street with the most of it left, and how far up somebody can stand and still have colour round them. */
  _street(day) {
    const st = this.G.still, e = st.true, l = STREET.map(([s], i) => { let d = 41; while (d > 20 && Math.max(...[-1, 1].map((q) => st.field.metres(...onStreet(s, d, q)))) > e - 4) d -= 0.5; return [i, d]; }).filter((q) => q[1] >= 28); if (!l.length) return null;
    const life = this.G.loop?.life || 1; return l[(life + this.S.n + day) % l.length];
  }
  news(day) { const again = this.S.log.length > 0; return this.today(day) ? [again ? `<b>The grey is restless this morning</b>, at the end of ${STREET[this.S.st][1]}. If it comes, get up on a roof.` : `<b>The grey is restless this morning.</b> It goes out a little and comes in a little, at the end of ${STREET[this.S.st][1]}. Ulric has stopped working it out and started looking at it. If it comes, it will come along the ground, and it’ll go back again. The roofs last longer.`] : []; }

  /** Who is up there: somebody she knows, whom nothing else today is waiting for. */
  _who() {
    const G = this.G, C = G.campaign, p = G.player.pos, ok = (c) => !c.stopped && !c.low && !c.busy && !c.chatWith && c.state !== 'rundown' && c.state !== 'getup' && !C.needs(c) && (!c.awake || c.pos.distanceTo(p) > 15) && KEY_OF[c.dna.id] !== 'fen';
    const l = G.citizens.filter(ok).sort((a, b) => b.trust - a.trust || a.dna.seed - b.dna.seed); return l[(G.day + this.S.n) % Math.min(4, l.length)] || null;
  }
  _ready() {
    const G = this.G, P = G.player, C = G.campaign; if (this.H.run && !this.H.run.perch || G.hour < 7.6 || G.hour > 17 || G.dialog || G.fadeTo || !G.rooms.outdoors || G.room || P.state !== 'free' || P.pos.x < -40 || G.campaign.run || C.muted || G.errands.race || G.action.rescue.cur || G.action.lamprun.run || G.still.inT || C.atWinding() || G.wait.on) return false;
    if (C.upcoming().some((u) => u.h - G.hour < 1)) return false; return P.energy > 0.2;
  }

  /** Every frame of the action layer. */
  update(dt, ctx) {
    if (this.now) return; if ((this._t = (this._t || 0) - dt) > 0) return; this._t = 0.5;
    if (!this.today(ctx.day)) return; if (this.quiet === undefined) this.quiet = 2.5; if (!this._ready()) return; if ((this.quiet -= 0.5) > 0) return; this.quiet = undefined; this.begin();
  }
  begin() {
    const G = this.G, H = this.H, S = this.S, st = G.still, P = G.player, c = this._who(); if (!c || !STREET[S.st]) return;
    if (H.run) H.cancel(); H._ready(); const [s, street, end] = STREET[S.st], [x, z] = onStreet(s, S.d, 0.8), at = V(x, 0, z), key = KEY_OF[c.dna.id], n = first(c), out = Math.atan2(at.x, at.z), drop = H._lift(c, at, out); c.env.surfaceY = 0; c.body.overlay('point', 0.2);
    const far = P.pos.distanceTo(at), T0 = clamp(far / P.runSpeed + 10, 17, 30), m = (d) => st.field.metres(...onStreet(s, d, 0)), top = clamp(m(S.d) + 7, 0, st.true); let t = T0, wave = top, told = false, lost = false, phase = 'warn', tick = 0, ebb = 0; const goal = clamp(Math.min(20.5, st.true - 9), 13.5, 21), v = P.runSpeed * PACE[P.move.help];
    S.over = true; S.n++; this._clear(s); G.sound.bell?.(1); G.rumble(0.7, 0.3, 900); st.show.street?.(s);
    G.toast(`<b>It’s coming in, up ${street}.</b> ${c.name} is at ${end}, ${WHY[key] || WHY.default}. They haven’t seen it.`, { urgent: true }); this.now = { s, wave: () => wave }; let safe = null;
    const finish = (how) => {
      const hold = this.now; S.log.push({ day: G.day, who: key, how }); H.run = null; H.hud(null); hold.ebb = true; this._ebb(); if (how === 'told') { G.campaign.flag('surge' + S.n, { ['surge' + S.n]: 'told' }); G.bond(c, 7, 'still'); G.remember(c, { kind: 'surge' }); G.loop?.turn?.('surge' + S.n, `You ran up ${street} ahead of the grey, for ${c.name}.`); G.later(1600, () => G.toast(`${n}: “${['I heard you before I heard it. I mean, I didn’t hear it. That’s what frightened me.', 'You ran TOWARDS it. I’ll be cross with you when I can stand up.', 'I left my hat. …No. No, I don’t want it.'][S.n % 3]}”`)); }
      else { G.campaign.flag('surge' + S.n, { ['surge' + S.n]: how }); G.loop?.turn?.('surge' + S.n, `The grey came up ${street}, and ${c.name} was at the end of it.`); G.later(900, () => { drop(true); c.stopped = false; st.people.S.warned[key] ??= G.day; if (st.people.catch(c, at, out, `at ${end}`)) { const e = st.people.S.caught.find((q) => q.k === key); if (e) e.hold = G.day; } G.toast(`It has gone back, and left <b>${n}</b> standing at ${end} with a hand up. Give them a turn, if you’ve one. If not, they’ll be a day or two coming round.`); G.save(); }); }
    };
    H.run = {
      name: n, mark: at, task: `Reach ${n}, up ${street}, before the grey does. Then run. The roofs last longer.`, surge: true,
      prompt: () => null,
      update: (dt, ctx) => {
        G.hour -= ctx.gameDt * 0.75; const p = P.pos, d = V(p.x, 0, p.z).distanceTo(at); tick -= dt;
        if (phase === 'warn') {
          t -= dt; H.hud({ title: `Get to ${n}`, text: `${Math.round(d)} m · it’s ${Math.ceil(Math.max(0, t))} s off`, frac: t / T0, tone: t < 7 ? 'warn' : null }); if (tick < 0) { tick = t < 7 ? 0.7 : 1.4; G.rumble(0.06, 0.12, 60); G.sound.fx?.('heartTick', { gain: 0.3 }); }
          if (d < 2.3 && p.y < 1.4 && !told) { // by the sleeve
            told = true; P.energy = Math.max(0.05, P.energy - 0.03); c.body.overlay('fear', 0.15); G.rumble(0.4, 0.3, 200); G.sound.voice(c.dna.seed, 3, 0.08); G.toast(`“Oh,” says ${n}. “Oh. Is that—” <b>Run.</b>`, { now: true });
            drop(true); c.busy = true; safe = V(...((q) => [q[0], 0, q[1]])(onStreet(s, 14.5, 1.2))); G.world.resolve(safe, 0.4); c.runTo(safe, 1.32, () => c.standFacing(at, 'fear')); H.run.mark = null; phase = 'run'; wave = Math.max(wave, Math.min(st.true, m(clamp(Math.hypot(p.x, p.z), 20, 45)) + 4.2)); top_();
          } else if (t <= 0) { phase = 'run'; lost = true; H.run.mark = null; top_(); G.toast(`It’s there. ${n} has seen it, now.`, { now: true }); }
          return;
        }
        wave -= v * dt * (lost ? 1.05 : 1); const gap = st.near(p), end_ = wave <= goal; if (wave < goal) wave = goal;
        H.hud({ title: gap < 0 ? 'Get out of it' : 'Run', text: gap < 0 ? 'It’s got the hem of your coat' : p.y > 3 ? `It has to climb · ${Math.round(gap)} m behind` : `${Math.max(1, Math.round(gap))} m behind you${gap < 6 ? '. Get up high' : ''}`, frac: clamp(gap / 14, 0, 1), tone: gap < 5 ? 'warn' : null }); if (tick < 0) { tick = clamp(gap / 14, 0.25, 1); G.rumble(clamp(0.5 - gap / 20, 0.05, 0.5), 0.15, 70); }
        if (end_) { ebb += dt; if (ebb > 2.2 && gap > -0.4) { finish(lost ? 'left' : 'told'); if (!lost) G.later(1500, () => { if (c.busy && !c.stopped) c.release(); }); } else if (ebb > 6) { finish(lost ? 'left' : 'told'); if (!lost) G.later(1500, () => c.busy && !c.stopped && c.release()); } }
      },
      caught: () => { // still/index.js, when her own time has run out in it
        const was = told; finish(was ? 'told' : 'left'); if (was) G.later(1500, () => c.busy && !c.stopped && c.release());
        G.fadeOut(() => { st.stuck = false; st.inT = 0; const [hx, hz] = onStreet(s, 15.5, 0); P.body.pos.set(hx, 0, hz); G.world.resolve(P.body.pos, 0.4); P.move.reset(); P.state = 'free'; P.body.play('idle', { fade: 0 }); P.energy = Math.min(P.energy, 0.24); P.body.yaw = Math.atan2(-hx, -hz); G.cam.yaw = P.body.yaw + Math.PI; G.cam.cur = null; G.hour = Math.min(21.5, G.hour + 2); G.toast('Somebody had hold of your coat. It’s two hours later, and there’s a blanket round you that smells of somebody’s kitchen.'); G.save(); });
      },
      stop: () => { if (!told) drop(); this._ebb(true); },
    };
    const top_ = () => { this.lag = LAG; };
  }
  /** What the drawn edge should be, or null when it's its own master (still/index.js). */
  edge(e) { const n = this.now; if (!n || n.ebb || !this.lag) return null; return Math.min(this.G.still.true, n.wave()); }
  _ebb(quick) { this.now = null; this.lag = 0; const st = this.G.still; st.pushing = true; if (quick) st.e = st.true; }
  /** Whoever else is in the street has somewhere to be. */
  _clear(s) { const G = this.G, a = V(...((q) => [q[0], 0, q[1]])(onStreet(s, 30, 0))); for (const c of G.citizens) if (c.awake && !c.busy && !c.stopped && ['walk', 'idle', 'social'].includes(c.state) && Math.hypot(c.pos.x, c.pos.z) > 18.5 && c.pos.distanceTo(a) < 18) c.runTo(G.world.randomPoint(c.rng, c), 1.1, () => { c.state = 'idle'; c.timer = 1; c.actKey = null; }); }
  journal() { return []; }
}
