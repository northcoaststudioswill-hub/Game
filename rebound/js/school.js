// SKATE SCHOOL: a short guided checklist for first-time players, shown one step at a time in a
// small card (where the help card sits). Each step completes from what the player actually does,
// never from a menu press. It pauses during dialogue, timed runs and off the board, can be turned
// off in Settings, and pays a few bolts at the end.
import { rich, glyphDevice, feel } from './glyphs.js';

export const STEPS = [
  { id: 'push', text: 'Hold {sprint} to push. Get rolling!' },
  { id: 'ollie', text: 'Press {jump} to ollie. Hold it longer to pop higher.', feel: 'Hold {jump} to crouch, let go to ollie. Hold it longer to pop higher.' },
  { id: 'flip', text: 'In the air, press {trick} for a flip trick. Tilt {move} with it for different flips.' },
  { id: 'grab', text: 'In the air, hold {grab} for a grab trick. Hold it longer for more points.' },
  { id: 'grind', text: 'Ollie onto a rail or ledge and press {grind} to grind. The fountain rim works!' },
  { id: 'manual', text: 'Right after landing, press {manual} to manual. Keep your balance with {move}.', feel: 'Rolling along, flick {move} up then down to manual (or press {manual}). Keep your balance with {move}.' },
  { id: 'link', text: 'Link it all: ollie, trick, land in a manual, ollie again. Bank a 1,000-point combo.' },
];

export class School {
  constructor(game) {
    this.g = game;
    this.s = { i: 0, done: false };
    this.el = document.querySelector('#school');
    this.manT = 0; this._key = '';
    const prev = game.combo.onAdd;
    game.combo.onAdd = (name, v) => { prev?.(name, v); this.onAdd(name, v); };
  }
  load(s, legacy) {
    if (s) Object.assign(this.s, s);
    else if (legacy) this.s.done = true; // saves from before the school: the player already knows
  }
  serialize() { return this.s; }
  get step() { return STEPS[this.s.i] || null; }
  // what the player did this frame (called from combo.onAdd / onBank and update)
  onAdd(name) {
    const st = this.step; if (!st || !this.live) return;
    if (st.id === 'ollie' && name === 'Ollie') this.next();
  }
  onBank(score) {
    const st = this.step; if (!st || !this.live) return;
    if (st.id === 'link' && score >= 1000) this.next();
  }
  next() {
    const g = this.g;
    this.s.i++; g.audio.trick?.(); g.input.rumble(0.15, 0.2, 60);
    this.el?.classList.add('pop'); setTimeout(() => this.el?.classList.remove('pop'), 350);
    if (this.s.i >= STEPS.length) {
      this.s.done = true;
      g.boltCount += 40;
      g.hud.toast('Skate School done! +40 bolts. Now go find Moe and chase bigger combos.', 'good');
      g.celebrate(); g.save();
    } else if (this.s.i % 3 === 0) g.save();
  }
  update(dt) {
    const g = this.g, P = g.player, on = g.settings.school !== false;
    // live = the card is up and steps can complete
    this.live = on && !this.s.done && g.state === 'play' && !g.talking && !g.dlg && !g.missions.challenge && !g.sessions?.active
      && g.missions.s.intro >= 1 && !g.opening?.hush && !g.firstday?.on && !document.querySelector('#help.on') && !g.playground.building;
    const st = this.step;
    if (this.live && st) {
      const board = P.mode === 'board';
      if (board) {
        if (st.id === 'push' && P.grounded && P.speedH > 7) this.next();
        else if (st.id === 'flip' && P.flip) this.next();
        else if (st.id === 'grab' && P.grabbing && P.grabT > 0.25) this.next();
        else if (st.id === 'grind' && P.state === 'grind') this.next();
        else if (st.id === 'manual') { this.manT = P.state === 'manual' ? this.manT + dt : 0; if (this.manT > 1) this.next(); }
      }
    }
    this.render();
  }
  render() {
    const el = this.el; if (!el) return;
    const st = this.step, P = this.g.player;
    el.classList.toggle('on', !!(this.live && st));
    if (!this.live || !st) return;
    const dev = glyphDevice();
    const text = P.mode !== 'board' ? 'Press {form1} to hop on Moxie as a skateboard.' : (feel() && st.feel) || st.text;
    const key = `${this.s.i}|${text}|${dev}|${feel()}`;
    if (key === this._key) return;
    this._key = key;
    el.innerHTML = `<h3>SKATE SCHOOL <small>${this.s.i + 1}/${STEPS.length}</small></h3><p>${rich(text)}</p>`
      + `<div class="dots">${STEPS.map((_, i) => `<i class="${i < this.s.i ? 'done' : i === this.s.i ? 'cur' : ''}"></i>`).join('')}</div>`
      + `<small class="off">Turn off in Settings</small>`;
  }
}
