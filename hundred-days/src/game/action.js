/**
 * The action layer: short, urgent moments on top of the calm days. The player can switch it off in
 * the menu ("Action moments"), and the game then plays exactly as it did without it.
 *
 * Each module (rescue.js, lamprun.js, rhythm.js, strays.js) is a class taking the game, and may define:
 *   update(dt, ctx, camera)      every unpaused frame (real seconds, same ctx as events)
 *   interactables(offer, score)  same contract as errands, projects and stories
 *   newDay(day)                  after the day number changes, however it changed
 *   busy                         true while it owns the controls: walking and the normal prompt stop
 *   cancel()                     abort anything running (menu switch, day change, new game)
 *   carried() / journal()        satchel HTML / array of journal lines
 *   save() / load(s) / reset()   progress
 *
 * Shared helpers: hud({title, text, frac, tone}) shows one bar at the top of the screen, hud(null)
 * hides it. A module that is running calls it every frame; `owner` keeps two from fighting over it.
 */
import { RescueSprint } from './rescue.js';
import { LampRun } from './lamprun.js';
import { Rhythm } from './rhythm.js';
import { High } from './move/high.js';
import { Strays } from './strays.js';
import { Blown } from './move/blown.js';
import { Tower } from './tower/index.js';

const KEY = 'lhd-action';

export class Action {
  constructor(game) {
    this.game = game;
    this.enabled = true;
    try { this.enabled = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* */ }
    this.rescue = new RescueSprint(game);
    this.lamprun = new LampRun(game);
    this.rhythm = new Rhythm(game);
    this.modules = { rescue: this.rescue, lamprun: this.lamprun, rhythm: this.rhythm, high: (this.high = new High(game)), strays: (this.strays = new Strays(game)), blown: (this.blown = new Blown(game)), tower: (this.tower = new Tower(game)) };
    this.owner = null;
  }
  get list() { return Object.values(this.modules); }
  get busy() { return !!this.game.fight?.busy || (this.enabled && this.list.some((m) => m.busy)); }

  setEnabled(on) {
    this.enabled = on;
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* */ }
    if (!on) this.cancel();
  }
  cancel() { for (const m of this.list) m.cancel?.(); this.owner = null; this._draw(null); }

  update(dt, ctx, camera) {
    if (!this.enabled) return;
    if (this._day !== ctx.day) { if (this._day !== undefined) this.cancel(); this._day = ctx.day; for (const m of this.list) m.newDay?.(ctx.day); }
    // whoever owns the controls has the stage to itself: every other module's clock stands still
    const lead = this.list.find((m) => m.busy);
    for (const m of lead ? [lead] : this.list) m.update?.(dt, ctx, camera);
  }
  interactables(offer, score) { if (this.enabled) for (const m of this.list) m.interactables?.(offer, score); }
  carried() { return this.enabled ? this.list.map((m) => m.carried?.() || '').join('') : ''; }
  journal() { return this.enabled ? this.list.flatMap((m) => m.journal?.() || []) : []; }

  /** One shared bar. Returns false if another module holds it. tone: 'warn' turns it red. */
  hud(owner, state) {
    if (state === null) { if (this.owner === owner) { this.owner = null; this._draw(null); } return true; }
    if (this.owner && this.owner !== owner) return false;
    this.owner = owner; this._draw(state); return true;
  }
  _draw(s) {
    const el = document.querySelector('#actionHud'); if (!el) return;
    el.hidden = !s; if (!s) return;
    el.classList.toggle('warn', s.tone === 'warn');
    const put = (e, t = '') => { if (e._t !== t) { e._t = t; e.innerHTML = this.game.input.say(t); } }; put(el.querySelector('b'), s.title); put(el.querySelector('span'), s.text);
    el.querySelector('i').style.width = `${Math.max(0, Math.min(1, s.frac ?? 0)) * 100}%`;
  }

  save() { const o = {}; for (const [k, m] of Object.entries(this.modules)) o[k] = m.save?.(); return o; }
  load(s) { if (s) for (const [k, m] of Object.entries(this.modules)) m.load?.(s[k]); }
  reset() { this.cancel(); this._day = undefined; for (const m of this.list) m.reset?.(); }
}
