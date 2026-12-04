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

export const RITUAL_START = 11.75, RITUAL_END = 12.5;

export class Events {
  constructor(game) {
    this.game = game;
    this.plan = [];   // [{ id, hour, done }]
    this.helped = 0;
    this.ritualDay = 0;
  }

  isRitualDay(day) { return day % 10 === 0 && day < 100; }

  /** Schedule override: during the winding everyone who's awake and able comes to the Heartwell. */
  override(c, hour) {
    if (!this.isRitualDay(this.game.day) || hour < RITUAL_START || hour >= RITUAL_END) return null;
    if (c.scheduleName === 'nightwatch' && c.state === 'inside') return null; // asleep after the night shift
    return 'ritual';
  }

  newDay(day, reserve) {
    this.plan = [];
    const n = Math.min(4, Math.floor((0.75 - reserve) * 8));
    if (n <= 0) return;
    const r = makeRng(day * 4241 + 7);
    const pool = this.game.citizens.map((c) => ({ c, w: (c.arch === 'elder' || c.arch === 'outcast' ? 3 : 1) + r.next() }));
    pool.sort((a, b) => b.w - a.w);
    for (let k = 0; k < n && k < pool.length; k++) {
      let hour = 9 + r.next() * 8;
      if (this.isRitualDay(day) && hour > RITUAL_START - 0.5 && hour < RITUAL_END) hour += 1.5;
      this.plan.push({ id: pool[k].c.dna.id, hour, done: false });
    }
  }

  update(ctx) {
    const G = this.game, h = ctx.hour;
    for (const e of this.plan) {
      if (e.done || h < e.hour || h > 19.5) continue;
      const c = G.citizens.find((q) => q.dna.id === e.id);
      // only out in the open, not mid-door or mid-conversation; try again a little later otherwise
      if (!c.awake || c.chatWith || !['walk', 'idle', 'station', 'social', 'turn'].includes(c.state)) { e.hour = h + 0.25; continue; }
      e.done = true;
      c.runDown();
      if (c.pos.distanceTo(G.player.pos) < 25) G.toast?.(`${c.trust ? c.name.split(' ')[0] : 'Someone'} has run down by ${placeName(c.pos)}.`);
    }
    // eight in the evening: the Watch carries the run-down home
    if (h >= 20 && h < 21) for (const c of G.citizens) if (c.state === 'rundown') { c.revive(); c.placeForHour(h); }
    // the winding
    const ritual = this.isRitualDay(ctx.day) && h >= RITUAL_START && h < RITUAL_END;
    if (ritual && this.ritualDay !== ctx.day) {
      this.ritualDay = ctx.day;
      G.toast?.('The tenth day. The plaza gathers for the winding.');
    }
    const w = G.world;
    const target = ritual && h >= 12 ? Math.max(0, 1 - (h - 12) / 0.5) : 0;
    w.flare += (target - w.flare) * Math.min(1, ctx.dt * 2);
    if (ritual && this._bell !== ctx.day && h >= 12) { this._bell = ctx.day; G.sound?.bell(5); }
  }

  save() { return { helped: this.helped }; }
  load(s) { if (s) this.helped = s.helped || 0; }
}

function placeName(p) {
  const r = Math.hypot(p.x, p.z);
  if (r < 5.5) return 'the Heartwell';
  if (r < 11) return 'the benches';
  if (r < 19) return 'the shopfronts';
  return 'the street';
}
