/**
 * `G.input.bindings`: which button and which key does what.
 *
 *   button(action)      its place in the standard order (0 is A)          action(button)   the other way about
 *   set(action, button) swaps the two, keeps it, and says what happened: { ok, text, moved }
 *   use(layout)         'standard' | 'adventure' | 'left'                  reset()          both hands back to the ordinary
 *   keys(action)        its keys, the first one shown in prompts           setKey(action, code)
 *   on(fn)              called after any change; `rev` goes up with it
 */
import { IDS, ACTION, ALIAS, BUTTONS, LAYOUTS, KEYS, KEYED, KEPT, SHORT } from './actions.js';
import { profile, save, nameOf } from './store.js';

const cap = (t) => t[0].toUpperCase() + t.slice(1), low = (t) => t[0].toLowerCase() + t.slice(1);
export class Bindings {
  constructor(settings) { this.S = settings; this.rev = 0; this.fns = new Set(); this.id = settings.last || 'pad'; this._make(this.id); this._index(); }
  /** What belongs to the controller in use. */
  get dev() { return this.S.devices[this.id]; }
  get layout() { return this.dev.layout; }
  get layouts() { return LAYOUTS; }
  get actions() { return IDS; }
  /** A controller nobody has seen here before starts with the buttons of the last one, but not with its worn sticks. */
  _make(id) { const S = this.S; if (!S.devices[id]) { const o = S.devices[S.last]; S.devices[id] = profile(o ? { layout: o.layout, binds: o.binds, swap: o.swap } : {}); } }
  for(gp) { return gp ? this.S.devices[nameOf(gp)] : this.dev; }
  /** A different controller has been picked up. */
  take(gp) { const id = nameOf(gp); if (id === this.id && this.S.last === id) return; this._make(id); this.id = this.S.last = id; this._changed(); }

  real(a) { return ALIAS[a] || a; }
  button(a) { return this.dev.binds.indexOf(this.real(a)); }
  action(b) { return this.dev.binds[b]; }
  set(a, b) {
    const D = this.dev, was = this.button(a), had = D.binds[b]; a = this.real(a); if (was < 0 || b < 0 || b > 15) return { ok: false, text: '' };
    if (was === b) return { ok: true, moved: null, text: `${cap(BUTTONS[b])} already does that.` };
    D.binds[b] = a; D.binds[was] = had; this._name(); this._changed();
    return { ok: true, moved: { action: had, button: was }, text: `${ACTION[a].name} is on ${SHORT[b]} now. ${SHORT[b]} was ${low(ACTION[had].name)}, so that has gone to ${SHORT[was]}.` };
  }
  /** Is what they've made one of ours after all? */
  _name() { const D = this.dev; D.layout = Object.keys(LAYOUTS).find((k) => LAYOUTS[k].swap === D.swap && LAYOUTS[k].binds.every((a, i) => D.binds[i] === a)) || 'own'; if (D.layout === 'own') D.own = { binds: [...D.binds], swap: D.swap }; }
  /** 'own': what they made themselves, last time they did. */
  use(id) { const L = id === 'own' ? this.dev.own : LAYOUTS[id]; if (!L) return; Object.assign(this.dev, { layout: id, binds: [...L.binds], swap: L.swap }); this._changed(); }
  setSwap(on) { this.dev.swap = !!on; this._name(); this._changed(); }
  reset() { this.use('standard'); }

  /* ---------------- keys */
  _index() { this.byKey = { city: {}, fight: {} }; for (const k of KEYS) for (const c of this.keys(k.id)) for (const w of ['city', 'fight']) if (k.where === 'both' || k.where === w) this.byKey[w][c] = k.id; }
  keys(a) { a = this.real(a); return this.S.keys[a] || KEYED[a]?.keys || []; }
  key(code, fight) { return this.byKey[fight ? 'fight' : 'city'][code]; }
  /** One key, one thing, wherever both could be meant. Whoever had it gets the old one. */
  setKey(a, code) {
    a = this.real(a); const K = KEYED[a]; if (!K) return { ok: false, text: '' };
    if (KEPT.includes(code)) return { ok: false, text: 'That key always does the same thing, so there’s always a way back.' };
    if (code === 'Mouse0' && K.where !== 'fight') return { ok: false, text: 'The left button looks round, and strikes in a fight.' };
    const old = this.keys(a), said = this.keyName || ((c) => c), out = []; if (old[0] === code) return { ok: true, text: 'It already does that.' };
    for (const o of KEYS) { if (o.id === a || !this.keys(o.id).includes(code) || !(o.where === 'both' || K.where === 'both' || o.where === K.where)) continue; const rest = this.keys(o.id).filter((c) => c !== code); if (rest.length) { this.S.keys[o.id] = rest; out.push(`${o.name} still has ${said(rest[0])}.`); } else { this.S.keys[o.id] = [old[0]]; out.push(`${o.name} had it, so that has gone to ${said(old[0])}.`); } }
    this.S.keys[a] = [code]; this._changed(); return { ok: true, text: [`${K.name} is on ${said(code)} now.`, ...out].join(' ') };
  }
  resetKeys() { this.S.keys = {}; this._changed(); }

  on(fn) { this.fns.add(fn); return () => this.fns.delete(fn); }
  touch() { this._changed(); }
  _changed() { this.rev++; this._index(); save(this.S); for (const f of this.fns) f(); }
}
