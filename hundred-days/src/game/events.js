/**
 * District events layered over the citizens' schedules.
 *
 *   run down    once the reserve falls below 75%, a few citizens a day wind down where they stand
 *               (elders and the outcast first). The courier can lend them a turn of her own spring;
 *               otherwise the Watch carries them home at eight in the evening.
 *   the winding every tenth day at midday the whole plaza gathers in a ring around the Heartwell,
 *               the bell rings, and the core flares as the keepers wind it.
 *
 * Everything is deterministic per day, so a reload replays the same day.
 */
import { makeRng } from '../core/rng.js';
import { lowPlace } from './quarter/plan.js';
import { activityAt, parseActivity } from './schedule.js';
import { LANTERN_DAY, LANTERN_START, LANTERN_END } from './weather.js';

export const RITUAL_START = 11.75, RITUAL_END = 12.5, VIGIL_START = 19;

/** The same number for the same person on the same day: used to give people days off from falling. */
const hash = (seed, day) => ((((seed + 77) * 2654435761 + day * 40503 * 977) >>> 0) % 1000) / 1000;
const G_rain = (G) => !!G.weather?.raining;

export class Events {
  constructor(game) {
    this.game = game;
    this.plan = [];   // [{ id, hour, done }]
    this.helped = 0;
    this.ritualDay = 0;
    this.stopped = []; // [{ id, day }]
    this.carried = []; // [{ id, from, until, safe }] taken home early by the Watch (rescue.js), in absolute hours
    this.settled = []; // [{ id, day, hour }] rundowns already dealt with, so a reload doesn't replay them
  }

  isRitualDay(day) { return day % 10 === 0 && day < 100; }

  /**
   * Schedule overrides, most important first:
   *   the vigil      the last evening, everyone comes to the Heartwell and stays
   *   the winding    every tenth day at noon
   *   conserving     in the last weeks some citizens stay in all day, and everyone goes home earlier
   */
  override(c, hour) {
    const day = this.game.day;
    if (this.carried.length && this.isCarried(c, hour)) return this.carried.find((e) => e.id === c.dna.id).ward ? 'ward' : 'home';
    const early = c.low ? 2.3 : 0; // over the canal, they set out in good time
    if (day >= 100 && hour >= VIGIL_START - early) return this.game.campaign?.lastNight(c, hour) || 'ritual';
    const wanted = this.game.campaign?.override(c, hour); // a scene is waiting for them (campaign.js)
    if (day === LANTERN_DAY && wanted) return wanted;
    if (day === LANTERN_DAY && hour >= LANTERN_START - early && hour < LANTERN_END && !(c.scheduleName === 'nightwatch' && hour < 21)) return 'ritual';
    if (this.isRitualDay(day) && hour >= RITUAL_START - early && hour < RITUAL_END && !(c.scheduleName === 'nightwatch' && c.state === 'inside')) return 'ritual';
    if (wanted) return wanted;
    if (this.game.strands?.asking || this.game.strands?.holds(c)) return null; // in the middle of something of their own (strands/)
    const ruled = this.game.rule?.override(c, hour); if (ruled) return ruled; // what whoever holds the city has them at (rule/folk/)
    if (this.game.campaign?.curfew(c, hour)) return 'home'; // everybody home by dusk: she wrote it herself (sides/watch.js)
    const R = this.game.reserveNow();
    if (R < 0.3 && c.home) {
      if (this.staysIn(c, day, R)) return 'home';
      const curfew = 21 - (0.3 - R) * 15; // 21:00 falling to 16:30
      if (hour >= curfew && c.scheduleName !== 'nightwatch') return 'home';
    }
    if (c.low) { const o = this.game.low.override(c, hour); if (o) return o; }
    const inside = this.game.rooms?.override(c, hour); if (inside && (!c.low || inside === 'ward')) return inside; // resting at the Mender's, or working there
    // rain: the old and the comfortable go in; benches empty into the tavern
    if (G_rain(this.game)) {
      const a = activityAt(c.schedule, hour, c.offset);
      if (['elder', 'aristocrat', 'scholar'].includes(c.arch) && c.home && /^(seat:bench|wander|social)/.test(a) && a !== 'social:tavern') return 'home';
      if (a.startsWith('seat:bench')) return 'social:tavern';
    }
    return this.game.strands?.habit(c, hour) || null;
  }

  /** Deterministic per citizen and day: in the last weeks, more and more people keep their wind at home. */
  staysIn(c, day, R) {
    if (R >= 0.2 || c.scheduleName === 'soldier' || c.scheduleName === 'nightwatch') return false;
    const h = ((day * 2654435761) ^ (c.offset * 1e4 | 0) ^ (c.dna.seed * 40503)) >>> 0;
    return (h % 1000) / 1000 < Math.min(0.45, (0.2 - R) * 2.5);
  }

  newDay(day, reserve) {
    this.plan = [];
    this.settled = this.settled.filter((s) => s.day === day);
    this.carried = this.carried.filter((e) => this._abs() >= e.from && this._abs() < e.until);
    for (const e of this.carried) this._indoors(this.game.citizens.find((c) => c.dna.id === e.id));
    const r = makeRng(day * 4241 + 7), pool = this.fallen(day, reserve, r);
    for (let k = 0; k < pool.length; k++) {
      let hour = 9 + r.next() * 8;
      if (this.isRitualDay(day) && hour > RITUAL_START - 0.5 && hour < RITUAL_END) hour += 1.5;
      const id = pool[k].dna.id;
      this.plan.push({ id, hour, done: this.settled.some((s) => s.id === id && s.hour <= this.game.hour) });
    }
  }

  /** Who runs down on a given day. What was decided in the campaign changes how many, and who. */
  fallen(day, reserve, r = makeRng(day * 4241 + 7)) {
    const C = this.game.campaign, n = C ? C.falls(Math.floor((0.75 - reserve) * 8)) : 0;
    if (n <= 0) return [];
    const pool = this.game.citizens.filter((c) => !c.stopped && !C.needs(c) && !this.game.strands?.needs(c)).map((c) => ({ c, w: (c.arch === 'elder' || c.arch === 'outcast' ? 1.5 : 1) + r.next() * 1.8 + C.weight(c) - (day > 1 && (hash(c.dna.seed, day - 1) < 0.45) ? 1 : 0) }));
    return pool.sort((a, b) => b.w - a.w).slice(0, n).map((e) => e.c);
  }

  /* ---------------- the Watch's cart ---------------- */

  _abs(hour = this.game.hour) { return (this.game.day - 1) * 24 + hour; }
  settle(c) { this.settled.push({ id: c.dna.id, day: this.game.day, hour: this.game.hour }); }

  /** The cart takes someone who has run down: indoors until six the next morning (or the vigil). */
  carryOff(c, absHour) {
    this.settle(c);
    this.carried = this.carried.filter((e) => e.id !== c.dna.id);
    const free = !!this.game.projects?.menderOpen && this.game.rooms?.cots.some((s) => !s.occupant);
    this.carried.push({ id: c.dna.id, ward: free, from: absHour, until: this.game.day >= 100 ? 99 * 24 + VIGIL_START : this.game.day * 24 + 6, safe: !!this.game.projects?.menderOpen });
    this._indoors(c);
  }
  isCarried(c, hour) { const t = this._abs(hour); return this.carried.some((e) => e.id === c.dna.id && t >= e.from && t < e.until); }
  /** Off the street at once, whether or not they have a home of their own. */
  _indoors(c) { if (!c) return; if (this.carried.find((e) => e.id === c.dna.id)?.ward) { c.path = null; c.placeForHour(this.game.hour); return; } c.act = parseActivity('home'); c.actKey = 'home'; c.path = null; c._goInside(true); }

  /** In the last weeks, some don't wake. True if they stopped. */
  _wake(c, ctx) {
    if (!c) return false;
    if (!this.wontWake(c, ctx.day, ctx.reserve)) return false;
    c.stopped = true;
    this.stopped.push({ id: c.dna.id, day: ctx.day });
    this.game.toast?.(`The Watch couldn’t wake ${c.trust ? c.name : 'a ' + (c.arch === 'youth' ? 'youth' : 'citizen')}. They have stopped.`);
    this.game.sound?.bell(1);
    return true;
  }
  wontWake(c, day, reserve) { return reserve < 0.3 && !this.protected(c) && ((day * 7 + c.dna.seed) % 5) < 3; }

  update(ctx) {
    const G = this.game, h = ctx.hour;
    for (const e of this.plan) {
      if (e.done || h < e.hour || h > 19.5) continue;
      const c = G.citizens.find((q) => q.dna.id === e.id); if (!c) { e.done = true; continue; } // (over the canal, and the bridge has gone up since this morning)
      // only out in the open, not mid-door or mid-conversation; try again a little later otherwise
      if (!c.awake || c.chatWith || G.world.roomAt(c.pos.x, c.pos.z) || !['walk', 'idle', 'station', 'social', 'turn'].includes(c.state)) { e.hour = h + 0.25; continue; }
      e.done = true;
      c.runDown();
      if (c.pos.distanceTo(G.player.pos) < 25) G.toast?.(`${c.trust ? c.name.split(' ')[0] : 'Someone'} has run down by ${placeName(c.pos)}.`);
    }
    // four in the afternoon: if the Mender is open, the run-down are carried there and wound
    if (G.projects?.menderOpen && h >= 16 && h < 17) for (const c of G.citizens) if (c.state === 'rundown' && !G.action?.rescue.winding(c)) {
      this.settle(c); const rest = G.rooms?.admit(c); c.revive(); c.placeForHour(h);
      if (c.trust) G.toast?.(`The Mender’s people carried ${c.name.split(' ')[0]} in and wound them.${rest ? ' They’re resting there.' : ''}`);
    }
    // eight in the evening: the Watch carries the run-down home. In the last weeks, some don't wake.
    // (a rescue still running is let finish)
    if (h >= 20 && h < 21 && ctx.day < 100) {
      for (const c of G.citizens) if (c.state === 'rundown' && !G.action?.rescue.holds(c) && !this._wake(c, ctx)) { c.revive(); c.placeForHour(h); }
      for (const e of this.carried) if (!e.safe) { e.safe = true; this._wake(G.citizens.find((c) => c.dna.id === e.id), ctx); }
    }
    // the winding
    const ritual = this.isRitualDay(ctx.day) && h >= RITUAL_START && h < RITUAL_END;
    if (ritual && this.ritualDay !== ctx.day) {
      this.ritualDay = ctx.day;
      G.toast?.('The tenth day. The plaza gathers for the winding.');
    }
    const w = G.world;
    let target = ritual && h >= 12 ? Math.max(0, 1 - (h - 12) / 0.5) : 0;
    if (this.boostUntil && h < this.boostUntil) target = Math.max(target, 1.2);
    w.flare += (target - w.flare) * Math.min(1, ctx.dt * 2);
    if (ritual && this._bell !== ctx.day && h >= 12) { this._bell = ctx.day; G.sound?.bell(5); }
    // the last evening
    if (ctx.day >= 100 && h >= VIGIL_START && !this.vigilSaid) {
      this.vigilSaid = true;
      G.toast?.(G.campaign?.nightIn ? 'The last evening. All round the plaza you can hear people going in, and shutting the door. The grey has come up to the steps, and stopped.' : 'The last evening. One by one, the citizens come to stand with the Heartwell.');
    }
    // lamps going out for good
    const out = w.lampsOut || 0;
    if (out > (this._out ?? out)) {
      if (!this._lampToast || ctx.absHour - this._lampToast > 20) { this._lampToast = ctx.absHour; G.toast?.(out === 1 ? 'A street lamp gutters and goes out. It doesn’t come back.' : `${out} of the district’s lamps have gone dark.`); }
    }
    this._out = out;
  }

  /** People the story can't lose: Brann and anyone still holding a part for the hand-winder. */
  protected(c) {
    const G = this.game, Q = G.quest;
    if (c.dna.id === 'brann' || G.campaign?.protects(c)) return true;
    if (Q && Q.stage <= 1 && Q.constructor && G.questHolders?.().includes(c)) return true;
    if (G.projects && (c === G.projects.menderC && G.projects.mender.stage < 2)) return true;
    if (G.projects && (c === G.projects.watchC || (c === G.projects.musicC && G.projects.music.stage < 3))) return true;
    return false;
  }

  /** Anyone lying in the street is still there after a reload. */
  save() { return { helped: this.helped, stopped: this.stopped, carried: this.carried, settled: this.settled, down: this.game.citizens.filter((c) => c.state === 'rundown').map((c) => [c.dna.id, +c.pos.x.toFixed(2), +c.pos.z.toFixed(2)]) }; }
  /** After everyone has been placed for the hour. */
  restore() {
    for (const [id, x, z] of this._down || []) {
      const c = this.game.citizens.find((q) => q.dna.id === id); if (!c || c.stopped) continue;
      c.body.setVisible(true); c.runDown(true); c.body.pos.set(x, 0, z);
      const e = this.plan.find((q) => q.id === id); if (e) e.done = true;
    }
    this._down = null;
  }
  load(s) {
    if (!s) return;
    this.helped = s.helped || 0;
    this.stopped = s.stopped || [];
    this.carried = s.carried || [];
    this.settled = s.settled || [];
    this._down = s.down || null;
    for (const e of this.stopped) { const c = this.game.citizens.find((q) => q.dna.id === e.id); if (c) c.stopped = true; }
  }
}

export function placeName(p) {
  if (p.x > 500) return 'one of the tables';
  if (p.x < -46) return lowPlace(p);
  const r = Math.hypot(p.x, p.z);
  if (r < 5.5) return 'the Heartwell';
  if (r < 11) return 'the benches';
  if (r < 19) return 'the shopfronts';
  return 'the street';
}
