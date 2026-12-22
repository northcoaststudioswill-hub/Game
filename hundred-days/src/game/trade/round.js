/**
 * How things travel. Each rule is about how she walks, not about a menu:
 *
 *   stride   every door reached while she's in step makes the next one easier: she goes a little faster and
 *            it costs her less wind. Standing about loses it, talking doesn't.
 *   glass    doesn't like running, or people           heavy   can't be run with, and costs wind
 *   hot      cools from the moment it leaves the table  by      an hour somebody named
 *   quiet    somebody in particular mustn't see it handed over: she can wait for them to look away, or walk
 *            it round behind the Heartwell
 *   turn     somebody else's spare wind: with it in time, they don't run down today
 *   calling  a whistle, or a knock: people come to her
 * What came of the round is kept, and people mention it.
 */
import * as THREE from 'three';
import * as noise from './noise.js';

export const MAX_STRIDE = 5;
const HOLD = 11, LOSE = 3.5; // seconds a stride keeps, beyond the walk to the next door; and how fast it goes after that
const COOL = 1.15;            // game hours something stays hot
const LOOKS = 12;            // metres somebody notices a parcel from
const first = (c) => c.name.split(' ')[0];
const the = (s) => s.replace(/^an? /, 'the ');
const SPAN = ['Nobody', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
const fresh = () => ({ day: 0, out: 0, done: 0, late: 0, broke: 0, seen: 0, wrong: 0, doors: 0, best: 0, from: 0, told: false });
const v = new THREE.Vector3();

export class Round {
  constructor(game, courier) { this.G = game; this.J = courier; this.calls = new Map(); this.reset(); }
  reset() { this.S = fresh(); this.hist = []; this.stride = 0; this.t = 0; this.cool = 0; this.bumpT = 0; this.said = {}; this.release(); }
  save() { return { S: this.S, hist: this.hist.slice(-60) }; }
  load(s) { this.reset(); if (s) { this.S = { ...fresh(), ...s.S }; this.hist = s.hist || []; } }
  /** Yesterday goes in the book. */
  newDay(day) {
    if (this.S.done && this.S.day !== day) this._write();
    if (this.S.day !== day) this.S = { ...fresh(), day }; this.stride = 0; this.said = {}; this.release();
  }
  _write() { const S = this.S; if (!S.done || this.hist.some((h) => h.d === S.day)) return; this.hist.push({ d: S.day, n: S.done, l: S.late, b: S.broke, s: S.seen, k: this.clean ? 1 : 0, x: S.best }); }
  get clean() { const S = this.S; return S.done >= 3 && !S.late && !S.broke && !S.seen; }
  get cleans() { return this.hist.filter((h) => h.k).length + (this.S.told && this.clean ? 1 : 0); }

  /* ------------------------------------------------------------ her legs */

  /** Set down for a moment while something can't wait. */
  get aside() { const G = this.G, A = G.action; return !!(A?.rescue.cur || A?.lamprun.run || G.errands?.race); }
  get heavy() { return !this.aside && this.J.carrying().some((j) => j.size >= 4); }
  /** For whatever moves her (player.js): what's in the bag that she has to mind. Nothing, while it's set down. */
  get carrying() { const l = this.aside ? [] : this.J.carrying(); return { heavy: l.some((j) => j.size >= 4), fragile: l.some((j) => j.glass && (j.crack || 0) < 2), ticking: l.some((j) => (j.hot && !j.cold) || j.by), places: this.J.used }; }
  get canRun() { return !this.heavy; }
  /** A knock: a jump landed, a drop, somebody's elbow. k: 0.1 a stumble, 0.5 a jump off a wall, 1 a fall. */
  jolt(k) {
    if (this.aside || !(k > 0)) return; const G = this.G;
    for (const j of this.J.carrying()) if (j.glass && (j.crack || 0) < 2) { const was = Math.floor(j.crack || 0), now = Math.floor((j.crack = Math.min(2, (j.crack || 0) + k * 2))); if (now > was) { const it = the(j.item); G.sound.fx?.('mug', { gain: now > 1 ? 0.5 : 0.3, rate: 1.5 }); G.rumble?.(0.5, 0.6, now > 1 ? 320 : 160); G.toast(now > 1 ? `That was ${it}. That was several of ${it}. It could be mended, at the bench.` : `Something in ${it} has chipped. It doesn’t like being shaken.`); } }
  }
  /** What the bag, the boots and the rhythm of it do to her speed and to what a step costs. */
  pace(run) { return (this.heavy ? 0.86 : 1) * (1 + 0.028 * this.stride) * (run && this.J.gains.has('boots') ? 1.05 : 1); }
  effort(run) { return (this.heavy ? 1.7 : 1) * (1 - 0.08 * this.stride) * (run && this.J.gains.has('boots') ? 0.62 : 1); }

  /** A door reached. n: how much it counts for. */
  bump(job, n = 1) {
    const S = this.S, was = this.stride, cap = this.heavy ? 2 : MAX_STRIDE;
    this.stride = Math.max(was, Math.min(cap, was + n)); S.best = Math.max(S.best, this.stride); S.doors++;
    const nx = this.J.next(), d = nx ? this.G.gap(this.J.whereTo(nx), this.G.player.pos) : 0; this.t = this.full = Math.min(34, HOLD + d / 1.5);
    noise.step(this.G.sound, this.stride, was); if (this.stride === MAX_STRIDE && was < MAX_STRIDE && !this.said.stride) { this.said.stride = 1; this.G.toast('You’ve got your stride. The plaza goes by like a street you’ve always lived on.'); }
  }
  drop() { this.stride = 0; this.t = 0; }

  /* ------------------------------------------------------------ what became of it */

  /** Judge one thing at the moment it arrives. Returns { late, broke, seen, cold } and keeps the tally. */
  judge(j, how) {
    const G = this.G, S = this.S, o = {};
    if (j.due < G.day || (j.by && (G.day > j.day || G.hour > j.by + 0.05))) o.late = true;
    if (j.hot && !(G.day === j.day && G.hour <= (j.hotTo ?? 99))) o.cold = true;
    if (j.crack >= 2 || (j.stopped && !j.mended)) o.broke = true; else if (j.crack >= 1) o.chip = true;
    if (j.quiet && how !== 'box' && this.sees(this.J.byId(j.quiet))) o.seen = true;
    S.done++; if (o.late || o.cold) S.late++; if (o.broke) S.broke++; if (o.seen) S.seen++;
    return o;
  }
  /** After the bag is empty: how it went, once. */
  settle() {
    const S = this.S, G = this.G; if (S.told || S.done < 3 || this.J.carrying().some((j) => !j.anon)) return;
    const left = this.J.table().filter((j) => j.due <= G.day).length; if (left) return;
    S.told = true; const clean = this.clean, bad = [S.late && `${SPAN[Math.min(12, S.late)].toLowerCase()} late`, S.broke && `${SPAN[Math.min(12, S.broke)].toLowerCase()} the worse for wear`, S.seen && 'one the whole plaza knows about'].filter(Boolean);
    const n = SPAN[Math.min(12, S.done)];
    if (clean) { for (const id of this.J.people(G.day)) { const c = this.J.byId(id); if (c?.trust && !c.stopped) { G.bond(c, 0.15, 'round', true); if (c.awake && (c.dna.seed + G.day) % 4 === 0) G.remember(c, { kind: 'clean' }); } } const P = G.player; P.energy = Math.max(P.energy, Math.min(P.cap(G.reserveNow()), P.energy + 0.06)); }
    G.later(1500, () => { G.sound.ui?.('note'); G.toast(clean ? `${n} things out, ${n.toLowerCase()} things in, and nothing late, or loose, or looked at. That was a round.${this.cleans === 1 ? ' You’d forgotten what one felt like.' : ''}` : `The bag’s empty. ${n} delivered: ${bad.join(', ')}. They all got there.`); });
  }

  /* ------------------------------------------------------------ being seen */

  /** Could this person see something handed over where she is standing? */
  sees(c, at = this.G.player.pos) {
    if (!c || !c.awake || c.stopped || c.state === 'rundown' || c.state === 'bed') return false;
    const R = this.G.rooms, p = c.pos; if (R.of(p) !== R.of(at)) return false;
    const dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz); if (d > LOOKS) return false;
    if (!R.of(p)) { const t = Math.max(0, Math.min(1, -(p.x * dx + p.z * dz) / (d * d || 1))); if (Math.hypot(p.x + dx * t, p.z + dz * t) < 2.4) return false; } // the Heartwell is in the way
    return d < 2.2 || (dx * Math.sin(c.body.yaw) + dz * Math.cos(c.body.yaw)) / d > -0.1;
  }

  /* ------------------------------------------------------------ calling people */

  whistle() {
    const G = this.G, P = G.player; if (!this.J.gains.has('whistle') || this.cool > 0 || P.state !== 'free' || G.dialog || G.action.busy) return false;
    if (G.room) { G.toast('Not indoors. You’d have the plates off the wall.'); return false; }
    this.cool = 7; noise.whistle(G.sound); G.rumble?.(0.1, 0.5, 260); P.body.overlay('whisper', 0.12); G.later(900, () => { if (P.body.anim.overlay?.name === 'whisper') P.body.overlay(null, 0.3); });
    let n = 0, waves = 0;
    const wanted = new Set([...this.J.carrying().filter((j) => !j.anon).map((j) => j.to), ...this.J.jobs.filter((j) => j.state === 'offered' && j.day === G.day).map((j) => j.from)]);
    for (const id of wanted) { const c = this.J.byId(id); if (!c || c.stopped) continue; const r = this.call(c, 26); if (r === 'come') n++; else if (r) waves++; }
    for (const c of G.citizens) if (!wanted.has(c.dna.id) && c.awake && !c.chatWith && c.pos.distanceTo(P.pos) < 14 && !c.body.anim.overlay && ['walk', 'idle', 'social'].includes(c.state) && c.trust >= 2 && (c.dna.seed + G.frame) % 3 === 0) { c.body.overlay('wave', 0.3); c._waveT = 2; }
    if (!this.said.whistle || !(n + waves)) { this.said.whistle = 1; G.toast(n ? (n === 1 ? 'Somebody’s head comes up. They’re on their way over.' : `${SPAN[Math.min(12, n)]} heads come up. They’re on their way over.`) : waves ? 'Somebody waves back. They’re not getting up, though.' : 'It goes round the plaza and comes back. Nobody you want is in earshot.'); }
    return true;
  }
  /** Ask somebody over. 'come' | 'wave' | null (out of earshot, or not to be moved) */
  call(c, reach = 26) {
    const G = this.G, P = G.player; if (this.calls.has(c)) return 'come'; if (c.busy || c.chatWith || c.stopped || this.calls.size > 6) return null;
    if (c.state === 'inside') { if (!c.home || c.home.door.outside.distanceTo(P.pos) > reach * 0.75 || G.rooms.of(P.pos)) return null; c.busy = true; c.act = { kind: 'wander', key: 'post' }; c.actKey = 'post'; c._exitHome(); this.calls.set(c, { phase: 'out', t: 16 }); return 'come'; }
    if (G.rooms.of(c.pos) !== G.rooms.of(P.pos) || c.pos.distanceTo(P.pos) > reach || ['rundown', 'getup', 'bed'].includes(c.state)) return null;
    if (['walk', 'idle', 'social', 'hold'].includes(c.state) && !['spot', 'ritual'].includes(c.act?.kind)) { c.busy = true; this.calls.set(c, { phase: 'come', t: 18, again: 0 }); return 'come'; }
    if (!c.body.anim.overlay || c.body.anim.overlay.name !== 'wave') { c.body.overlay('wave', 0.25); c._waveT = 2.3; } return 'wave';
  }
  _stepCalls(dt) {
    const P = this.G.player;
    for (const [c, s] of this.calls) {
      if (c.stopped || c.state === 'rundown' || c.state === 'inside' && s.phase !== 'out') { this._let(c); continue; }
      if (c.chatWith) { s.met = true; s.t = Math.max(s.t, 1.5); continue; }
      if ((s.t -= dt) <= 0 || (s.met && !this.J.parcelsFor(c).length)) { this._let(c); continue; }
      const d = c.pos.distanceTo(P.pos);
      if (s.phase === 'out') { if (['door-out', 'exit'].includes(c.state)) continue; s.phase = d > 2.4 ? 'come' : 'stand'; s.again = 0; if (s.phase === 'stand') c.standFacing(P.pos); }
      if (s.phase === 'come') {
        if (d < 1.7 || this.G.rooms.of(P.pos)) { s.phase = 'stand'; c.standFacing(P.pos); continue; }
        if ((s.again -= dt) <= 0) { s.again = 1.1; const k = 1.25 / Math.max(d, 1.3); v.copy(P.pos).lerp(c.pos, k); this.G.world.resolve(v, 0.3); c._release(); c._walk(v, () => c.standFacing(P.pos)); c.speed *= 1.3; }
      } else if (s.phase === 'stand') { if (d > 3.2) { s.phase = 'come'; s.again = 0; } else if (c.state === 'hold') c.body.yaw += Math.atan2(Math.sin(Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z) - c.body.yaw), Math.cos(Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z) - c.body.yaw)) * Math.min(1, dt * 5); }
    }
  }
  _let(c) { this.calls.delete(c); c.release(); }
  release() { for (const c of this.calls?.keys() || []) { c.busy = false; } this.calls?.clear(); }

  /* ------------------------------------------------------------ every frame */

  update(dt, ctx) {
    const G = this.G, P = G.player, J = this.J; this._stepCalls(dt); this.cool = Math.max(0, this.cool - dt);
    if (G.dialog || G.action.busy || G.fadeTo) return;
    // stride
    if (this.stride > 0 && !this.aside) {
      if (P.state === 'seated' || G.wait.on) this.drop();
      else if ((this.t -= dt * (P.moving ? 1 : 1.7)) <= 0) { this.stride = Math.max(0, this.stride - 1); this.t = this.full = LOSE; }
    }
    const bag = J.carrying(); if (!bag.length) return;
    // glass
    const glass = bag.filter((j) => j.glass && (j.crack || 0) < 2);
    if (glass.length && !this.aside && P.state === 'free' && dt) {
      let k = 0; if (P.moving === 2 && P.pace > 0.35) k += dt / 17;
      this.bumpT -= dt; if (P.moving && P.lean > 0.24 && this.bumpT <= 0) { this.bumpT = 1.6; k += P.moving === 2 ? 0.22 : 0.08; }
      if (k) this.jolt(k);
      this.ring = (this.ring || 0) - dt; if (k && P.moving === 2 && this.ring <= 0) { this.ring = 0.42 + Math.random() * 0.3; G.sound.fx?.('mug', { gain: 0.09, rate: 1.7 + Math.random() * 0.4 }); if (!this.said.glass) { this.said.glass = 1; G.toast('Something in the bag is singing. That’s the glass. Walk, and it’ll stop.'); } }
    }
    if (this.heavy && !this.said.heavy && G.input.run && P.moving) { this.said.heavy = 1; G.toast('You can’t run with this. You can hardly argue with it.'); }
    // hours
    if (G.frame % 30 === 0) for (const j of bag) {
      if (j.hot && !j.cold && G.hour > (j.hotTo ?? 99)) { j.cold = true; G.toast(`${the(j.item)[0].toUpperCase()}${the(j.item).slice(1)} has gone cold. Colder.`); }
      if (j.by && j.day === G.day && !j.warned && G.hour > j.by - 0.7 && G.hour < j.by) { j.warned = true; G.toast(`${the(j.item)[0].toUpperCase()}${the(j.item).slice(1)} ought to be with ${first(J.byId(j.to))} by ${clock(j.by)}.`); }
    }
  }
}
export { COOL, SPAN, the };
export const clock = (h) => (h === 12 ? 'noon' : h % 1 ? (Math.abs(h % 1 - 0.5) < 0.01 ? `half past ${clock(h - 0.5)}` : `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`) : ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'][h % 12] || 'noon');
