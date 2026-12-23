/**
 * Letting time go by. Sitting on a bench, the courier can wait for the next thing that has an hour to
 * it, for an hour, or for the evening: the plaza hurries round her for a few seconds and the clock with
 * it. Anything that matters wakes her (somebody running down, her own spring getting low, a press).
 * At home it is done behind a closed door (campaign.js `rest`): `skip` moves the clock in one go.
 */
export const clock = (h) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60 + 0.01)).padStart(2, '0')}`;
const SECONDS = 15; // a game hour, at the ordinary pace

export class Wait {
  constructor(game) { this.game = game; this.to = null; this.v = 0; this.why = ''; }
  get on() { return this.to !== null; }

  /** What there is to wait for from here: [label, hour]. */
  options() {
    const G = this.game, h = G.hour, out = G.campaign.upcoming().filter((u) => u.h - h > 0.15).slice(0, 3).map((u) => [`Until ${clock(u.h)}: ${u.what}`, u.h]);
    if (h < 22 && !out.some(([, t]) => Math.abs(t - h - 1) < 0.3)) out.push(['For an hour', h + 1]);
    if (h < 16.5 && !out.some(([, t]) => Math.abs(t - 17.5) < 0.6)) out.push(['Until the evening', 17.5]);
    return out;
  }
  /** Asked for on a bench. */
  ask() {
    const G = this.game, opts = this.options();
    G.dialog = { panel: true };
    G.panel(G.room?.name || (G.player.seat?.group === 'crate' ? 'A quiet corner' : 'The bench'), clock(G.hour), '<p>You could let the time go by from here.</p>', [...opts.map(([l, t]) => [l, () => { G.closeDialog(); this.start(t); }]), ['Get up', () => { G.closeDialog(); G.player.standUp(); }]]);
  }
  /** pace: how many times faster than usual, at most. */
  start(hour, { pace = 90, slow = 1.6 } = {}) {
    const G = this.game;
    this.to = Math.min(23.9, hour); this.pace = pace; this.slow = slow; this.v = 1; this.day = G.day;
    this.wound = G.player.energy >= 0.08;
    this.down = new Set(G.citizens.filter((c) => c.state === 'rundown'));
  }
  /** The clock's speed just now: it gathers way, and eases into the hour it was asked for. */
  rate(dt) {
    const left = (this.to - this.game.hour) * SECONDS;
    this.v += (Math.min(this.pace, Math.max(4, left / this.slow * 1.8)) - this.v) * Math.min(1, dt * 5);
    return Math.max(1, Math.min(this.v, left / Math.max(dt, 1e-3) + 0.5));
  }
  stop() { this.to = null; }

  update(I) {
    if (!this.on) return;
    const G = this.game, P = G.player;
    if (G.hour >= this.to - 0.004 || G.day !== this.day) { this.stop(); return; }
    if (G.dialog || G.fadeTo || G.ended || (P.state !== 'seated' && P.state !== 'free') || G.action.busy) { this.stop(); return; }
    if (I.pressed.has('interact') || I.pressed.has('cancel')) { I.pressed.delete('interact'); I.pressed.delete('cancel'); this.stop(); return; }
    if (Math.hypot(I.move.x, I.move.y) > 0.3 && P.state === 'free') { this.stop(); return; }
    if (P.energy < 0.08 && this.wound && P.seat?.group !== 'stool') { this.stop(); G.toast('Your spring is getting low. The stools are round the Heartwell.'); return; }
    if (G.citizens.some((c) => c.state === 'rundown' && !this.down.has(c))) this.stop(); // the rescue says the rest
  }

  /** Behind a closed door: straight to the hour. What would have happened outside has happened without her. */
  skip(hour) {
    const G = this.game, E = G.events, from = G.hour;
    let n = 0;
    for (const c of G.citizens) c.busy = false;
    G.errands.quarrelAt = G.errands.quarrelAt && G.errands.quarrelAt < hour ? null : G.errands.quarrelAt;
    for (const e of E.plan) if (!e.done && e.hour >= from && e.hour < hour) {
      const c = G.citizens.find((q) => q.dna.id === e.id); e.done = true; if (!c || c.stopped) continue;
      n++; G.hour = e.hour;
      if (G.projects.menderOpen) { E.settle(c); G.rooms.admit(c); } else E.carryOff(c, (G.day - 1) * 24 + e.hour);
    }
    for (const c of G.citizens) if (c.state === 'rundown') { n++; if (G.projects.menderOpen) { E.settle(c); c.revive(); } else E.carryOff(c, (G.day - 1) * 24 + from); }
    G.player.energy = Math.max(0.05, G.player.energy - (hour - from) * 0.01);
    G.hour = hour;
    for (const c of G.citizens) if (!E.isCarried(c, hour)) c.placeForHour(hour);
    if (n) G.toast(G.projects.menderOpen ? (n === 1 ? 'While you were in, somebody ran down. Fen’s people had them up again.' : `While you were in, ${n} people ran down. Fen’s people had them up again.`) : (n === 1 ? 'While you were in, somebody ran down. The Watch’s cart came for them.' : `While you were in, ${n} people ran down. The Watch’s cart came for them.`));
  }
}
