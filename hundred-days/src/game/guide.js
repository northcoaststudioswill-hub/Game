/**
 * The first day: a short list in a corner panel, ticked off as it happens, with the next goal in
 * full on the objective line (and a pointer to where it can be done).
 *
 * It only starts with a new game, never stops the player doing anything else, takes the goals in any
 * order, and can be hidden (H, the ×, or the menu). Progress is saved with the game; a save from
 * before the guide existed simply doesn't have one.
 */
const KEYS = {
  keyboard: { act: 'E', hide: 'H hides this' },
  pad: { act: 'A', hide: 'Hide this from the Menu' },
  touch: { act: 'the button at the lower right', hide: '' },
};

const near = (G, list) => list.sort((a, b) => a.pos.distanceToSquared(G.player.pos) - b.pos.distanceToSquared(G.player.pos))[0] || null;
const about = (G) => G.citizens.filter((c) => c.awake && c.state !== 'rundown');
/** Where each goal can be met just now: a point, a person, or nothing. */
const WHERE = {
  meet: (G) => near(G, about(G)),
  parcel: (G) => near(G, about(G).filter((c) => G.courier.offerFrom(c))),
  deliver: (G) => { const j = G.courier.carrying()[0], c = j && G.courier.byId(j.to); return !c ? null : c.awake || !c.home ? c : c.home.door.stand; },
  wind: (G) => { const s = near(G, G.world.stations.filter((x) => x.group === 'stool' && !x.occupant).map((x) => ({ pos: x.approach }))); return s && s.pos; },
  gauge: () => [0, 3.6],
  rest: (G) => (G.hour >= 17.5 || G.hour < 5 ? G.home.door.stand : null),
};

const GOALS = [
  { id: 'meet', short: 'Meet someone', text: (k) => `Walk up to anyone and talk to them (${k.act}).`, test: (G) => G.citizens.some((c) => c.trust > 0) },
  { id: 'parcel', short: 'Take a parcel', text: () => 'Find someone with an envelope over their head and take their parcel.', test: (G) => G.courier.delivered > 0 || G.courier.carrying().length > 0 },
  { id: 'deliver', short: 'Deliver it', text: () => 'Follow the brass arrow and hand the parcel over. If they’ve gone home, leave it at their door.', test: (G) => G.courier.delivered > 0 },
  { id: 'wind', short: 'Wind your spring', text: (k) => `Sit on a brass stool by the Heartwell (${k.act}) to wind your spring.`, test: (G) => G.player.state === 'seated' && G.player.seat?.group === 'stool' },
  { id: 'gauge', short: 'Read the gauge', text: (k) => `Read the gauge on the Heartwell’s south face (${k.act}).` },
  { id: 'rest', short: 'Go home and rest', text: (k, G) => (G.hour >= 17.5 || G.hour < 5 ? `It’s late enough. Rest at your door, Rookery Row (${k.act}).` : 'After 17:30, go home to Rookery Row and rest. Until then the day is yours.') },
];

export class Guide {
  constructor(game) {
    this.game = game;
    this.on = false; this.hidden = false; this.done = [];
    this.el = document.querySelector('#guide');
    this.el.querySelector('button').onclick = () => this.setHidden(true);
  }
  get finished() { return this.done.length >= GOALS.length; }
  /** Something the guide can still show: the menu offers to hide or bring it back. */
  get available() { return this.on; }

  start() { this.on = true; this.hidden = false; this.done = []; this._end = 0; }
  stop() { this.on = false; }
  setHidden(h) { this.hidden = h; this.draw(); }

  /** Goals that are an act rather than a state: reading the gauge, resting. */
  note(id) { if (this.on && !this.done.includes(id)) { this.done.push(id); this._ticked(); } }
  _ticked() { this.game.sound?.click(); if (this.finished) this._end = performance.now() + 9000; }

  update() {
    if (this.on) {
      for (const g of GOALS) if (!this.done.includes(g.id) && g.test?.(this.game)) this.note(g.id);
      if (this.finished && performance.now() > (this._end || 0)) this.on = false;
    }
    this.draw();
  }

  draw() {
    const G = this.game, show = this.on && !this.hidden && !G.dialog && !G.ended;
    this.el.hidden = !show;
    if (!this.on || this.hidden) G.objective(null, null, 'guide');
    if (!show) return;
    const k = KEYS[G.input.mode] || KEYS.keyboard;
    const next = GOALS.find((g) => !this.done.includes(g.id));
    const rows = GOALS.map((g) => `<li class="${this.done.includes(g.id) ? 'done' : g === next ? 'now' : ''}">${g.short}</li>`);
    if (!next) rows.push('<li class="now">That’s the work. The rest is up to you.</li>');
    if (next) { if (!this._look || this._id !== next.id || performance.now() - this._look > 900) { this._look = performance.now(); this._id = next.id; this._at = WHERE[next.id]?.(G) || null; } G.objective(next.text(k, G), this._at, 'guide'); } else G.objective(null, null, 'guide');
    const html = `<ul>${rows.join('')}</ul>${next && k.hide ? `<small>${k.hide}</small>` : ''}`;
    if (html !== this._html) { this._html = html; this.el.querySelector('div').innerHTML = html; }
  }

  save() { return { on: this.on, hidden: this.hidden, done: this.done }; }
  load(s) { this.on = !!s?.on; this.hidden = !!s?.hidden; this.done = s?.done || []; }
}
