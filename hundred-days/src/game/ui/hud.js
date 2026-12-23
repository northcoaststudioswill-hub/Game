/**
 * What the courier sees while walking about: the day with the Heartwell's dial, her spring, the
 * satchel and one line saying what she's after. Each piece has its own backing and shows itself
 * when it changes, when it matters, when she stands still, or when asked (d-pad up / I). Only the
 * day stays. "HUD: always" in the settings keeps all of it up.
 */
import * as THREE from 'three';
import { drawDial, iconSprite, iconNear } from './icons.js';
import { prefs } from './prefs.js';
const $ = (s) => document.querySelector(s);
const text = (el, t) => { if (el._t !== t) { el._t = t; el.textContent = t; } };
const html = (el, t) => { if (el._t !== t) { el._t = t; el.innerHTML = t; return true; } return false; };
const PARTS = { spring: '#spring', objective: '#objective', satchel: '#satchel' };

export class Hud {
  constructor(game) {
    this.game = game; this.t = { spring: 8, objective: 0, satchel: 0 }; this.still = 0; this.goals = {}; this.at = new THREE.Vector3();
    this.goal = iconSprite('goal', 0.72); this.goal.visible = false; game.scene.add(this.goal);
  }

  /** text: one line, null clears. pos: a point, [x, z], or anyone with a position. slot 'guide' gives way to the story's own ('main'), and that to whatever she has in hand ('now'). */
  objective(line, pos = null, slot = 'main') {
    if (line) this.goals[slot] = { line, pos }; else delete this.goals[slot];
  }
  get current() { return this.goals.now || this.goals.main || this.goals.guide || null; }
  _where(p) { if (typeof p === 'function') p = p(); if (!p) return null; if (Array.isArray(p)) return this.at.set(p[0], 0, p[1]); return this.at.copy(this.game.lead ? this.game.lead(p.pos || p) : p.pos || p); }

  /** o: { day, clock, reserve, bonus, energy, cap, satchel (html), known, prompt, touch, running } */
  draw(o) {
    const G = this.game, I = G.input;
    text($('#day'), `Day ${o.day} of 100`); text($('#clock'), o.clock);
    text($('#won'), o.bonus ? `+${o.bonus} won` : '');
    const dial = `${Math.round(o.reserve * 1000)}|${innerHeight}|${prefs.text}`;
    if (dial !== this._dial) { this._dial = dial; const c = $('#reserve canvas'); drawDial(c, { px: c.clientWidth || 56, frac: o.reserve, number: Math.round(o.reserve * 100) }); $('#reserve').title = `${Math.round(o.reserve * 100)} days of wind left in the Heartwell`; }
    $('#energy i').style.width = `${o.energy * 100}%`; $('#energy b').style.left = `${o.cap * 100}%`;
    $('#energy').classList.toggle('low', o.energy < 0.2); text($('#springPct'), `${Math.round(o.energy * 100)}%`);
    if (this._e === undefined || Math.abs(this._e - o.energy) > 0.07) { this._e = o.energy; this.t.spring = 5; }
    if (o.energy < 0.3 || G.player.state === 'seated') this.t.spring = 2;
    if (html($('#satchel'), o.satchel ? `<div class="lbl">${o.bag || 'Satchel'}</div><ul>${o.satchel}</ul>` : '')) this.t.satchel = Math.max(this.t.satchel, 1.5);
    const items = o.satchel.replace(/<small>.*?<\/small>/g, ''); if (items !== this._items) { if (this._items !== undefined) this.t.satchel = 9; this._items = items; }
    text($('#known'), o.known);
    const pr = $('#prompt'), show = o.prompt && !G.dialog;
    pr.hidden = !show; if (show) { text($('#promptKey'), I.mode === 'pad' ? 'A' : I.mode === 'touch' ? 'Tap' : 'E'); text($('#promptText'), o.prompt); const m = $('#promptMore'); m.hidden = !o.other; if (o.other) text(m, `${I.mode === 'pad' ? '◂ ▸' : 'R'}  ${o.other}`); }
    $('#actBtn').hidden = !show; text($('#actBtn'), show ? o.prompt : '');
    $('#runBadge').hidden = !(I.runToggle && I.mode === 'pad') || !!G.dialog;
    $('#soundHint').hidden = !(I.mode === 'pad' && G.sound.waiting);
  }

  /** Every frame: what is worth showing now, and the way to the objective. */
  update(dt, playing) {
    const G = this.game, P = G.player, I = G.input, g = this.current;
    this.still = P.moving && P.state === 'free' ? 0 : this.still + dt;
    if (I.pressed.has('info') && playing) for (const k in this.t) this.t[k] = 7;
    if (g?.line !== this._line) { this._line = g?.line; if (g) { this.t.objective = 14; text($('#objective span'), g.line); G.sound?.ui?.('note'); } }
    const all = prefs.hud === 'always' || (this.still > 2.5 && P.state !== 'collapsed');
    for (const k in PARTS) {
      this.t[k] = Math.max(all ? 1.2 : 0, this.t[k] - dt);
      const el = $(PARTS[k]), on = playing && this.t[k] > 0 && (k !== 'objective' || !!g) && (k !== 'satchel' || !!this._items);
      if (el._on !== on) { el._on = on; el.classList.toggle('on', on); }
    }
    // the pointer beside the line, and a small brass lozenge over the place itself
    const at = g?.pos ? this._where(g.pos) : null, arrow = $('#objective i'), far = $('#objective small');
    arrow.classList.toggle('dot', !at);
    if (at) {
      const real = typeof g.pos === 'function' ? g.pos() : g.pos, d = Math.hypot(at.x - P.pos.x, at.z - P.pos.z), far_ = !real || Array.isArray(real) || !G.gap ? d : G.gap(P.pos, real.pos || real), a = Math.atan2(at.x - P.pos.x, at.z - P.pos.z) - (G.cam.yaw + Math.PI);
      arrow.style.transform = `rotate(${(-a).toFixed(2)}rad)`; text(far, far_ > 4 ? `${Math.round(far_)} m` : 'here'); // through the door, if there's one between
      this.goal.position.set(at.x, (at.y > 0.5 ? at.y : G.world.floor(at.x, at.z)) + 2.15, at.z);
      this.goal.visible = d > 3 && !iconNear(at, 1.4, this.goal); this.goal.userData.dim = this.t.objective > 0 ? 0.95 : 0.6;
      if (this.t.objective > 0 && d > 6 && playing) G.arrows.put('goal', 'goal', this.goal.position, '');
    } else { this.goal.visible = false; text(far, ''); arrow.style.transform = ''; }
  }
}
