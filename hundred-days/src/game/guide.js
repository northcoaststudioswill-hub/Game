/**
 * The first day: the things the story doesn't ask for by itself (winding, the gauge, a bench, bed), in a
 * corner panel, ticked off as they happen. The story's own goals come from campaign.js.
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
/** Where each goal can be met just now: a point, a person, or nothing. */
const WHERE = {
  wind: (G) => { const s = near(G, G.world.stations.filter((x) => x.group === 'stool' && !x.occupant).map((x) => ({ pos: x.approach }))); return s && s.pos; },
  gauge: () => [0, 3.6],
  bench: (G) => { const s = near(G, G.world.stations.filter((x) => x.group === 'bench' && !x.occupant).map((x) => ({ pos: x.approach }))); return s && s.pos; },
  rest: (G) => G.rooms.home.bed.approach,
};

const GOALS = [
  { id: 'wind', short: 'Wind your spring', text: (k) => `Sit on a brass stool to wind your spring (${k.act}).`, test: (G) => G.player.state === 'seated' && G.player.seat?.group === 'stool' },
  { id: 'gauge', short: 'Read the gauge', text: (k) => `Read the gauge on the Heartwell’s south face (${k.act}).` },
  { id: 'bench', short: 'Let some time pass', text: (k) => `Nothing to do for an hour? Sit on a bench and let the time pass (${k.act}).`, test: (G) => G.wait.on },
  { id: 'rest', short: 'Go home', text: (k, G) => (G.room?.id === 'home' ? `Sit down on the bed (${k.act}).` : `When you’ve had enough of the day, go up to your room at Rookery Row (${k.act}).`) },
];

export class Guide {
  constructor(game) {
    this.game = game;
    this.on = false; this.hidden = false; this.done = [];
    this.el = document.querySelector('#guide');
    this.el.querySelector('button').onclick = () => this.setHidden(true);
  }
  get finished() { return GOALS.every((g) => this.done.includes(g.id)); }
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
    const G = this.game, show = this.on && !this.hidden && !G.dialog && !G.ended && (G.day > 1 || !!G.campaign?.S.done.round);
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
