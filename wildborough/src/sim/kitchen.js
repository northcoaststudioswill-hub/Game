// Cooking + meals + buffs. The Brightwater stove turns catches and forage into meals with effects.
import * as THREE from 'three';
import { RECIPES, BUFFS } from '../data/recipes.js';
import { ITEMS } from '../data/items.js';
import { icon } from '../ui/icons.js';

export class Kitchen {
  constructor(game) {
    this.game = game; this.lights = [];
    const home = game.interiors.get('home');
    game.interactions.add({ id: 'home_stove', loc: 'home', pos: home.spot('stove'), r: 2.0, label: () => 'Cook at the stove', act: (p) => this.open(p) });
  }
  get st() { return this.game.state; }
  now() { return this.st.day * 24 + this.st.hour; }
  has(p, id) { const b = p.rec.buffs; return !!(b && b[id] > this.now()); }
  buff(p, id, hours) { const b = p.rec.buffs || (p.rec.buffs = {}); b[id] = Math.max(b[id] || 0, this.now()) + hours; }
  known() { return this.st.recipes || (this.st.recipes = {}); }
  /** Ingredients count from your pack plus the shared pantry. */
  have(p, k) { return (p.rec.inv[k] || 0) + (this.game.pantry ? this.game.pantry.count(k) : 0); }
  canCook(p, r) { return Object.entries(r.needs).every(([k, n]) => this.have(p, k) >= n); }
  open(p) {
    const g = this.game, prev = null;
    const o = Object.entries(RECIPES).map(([id, r]) => {
      const ok = this.canCook(p, r), known = this.known()[id];
      const needs = Object.entries(r.needs).map(([k, n]) => `${this.have(p, k) >= n ? '' : '<s>'}${n > 1 ? n + '× ' : ''}${known || this.have(p, k) > 0 || this.st.fishLog?.[k] ? ITEMS[k].name : '???'}${this.have(p, k) >= n ? '' : '</s>'}`).join(', ');
      return { label: `${icon(r.icon, 18)} ${r.name} <em>${needs}</em>`, disabled: !ok, fn: () => this.cook(p, id) };
    });
    o.push({ label: 'Done', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Brightwater Stove', sub: 'Cook', text: 'What shall we make? Meals heal, and some carry a little magic for a few hours. They also make lovely gifts.', sel: 0, options: o, prev };
  }
  cook(p, id) {
    const g = this.game, r = RECIPES[id];
    if (!this.canCook(p, r)) return;
    for (const [k, n] of Object.entries(r.needs)) { if (g.pantry) g.pantry.take(p, k, n); else p.give(k, -n); }
    p.give(id, 1); const first = !this.known()[id]; this.known()[id] = (this.known()[id] || 0) + 1;
    g.state.stats.meals = (g.state.stats.meals || 0) + 1;
    p.anim.play('tool', 0.9); g.audio.sfx('chime', p.pos);
    g.toast(p, `🍳 ${r.name}${first ? ' – new recipe!' : ''}`, first ? 'big' : '');
    if (first) p.rec.journal.unshift({ day: g.state.day, text: `Cooked ${r.name} for the first time.` });
    g.bus.emit('cooked', { p, id, first, name: r.name });
    this.open(p);
  }
  isEdible(k) { return !!(ITEMS[k] && (ITEMS[k].meal || k === 'pastry' || k === 'tea')); }
  eat(p, k) {
    const g = this.game, r = RECIPES[k];
    if (!p.hasItem(k)) return false;
    const heal = r ? r.heal : 2;
    if (!r && p.rec.health >= p.rec.maxHealth) { g.toast(p, 'You feel fine already.'); return false; }
    p.give(k, -1);
    p.rec.health = Math.min(p.rec.maxHealth, p.rec.health + heal);
    let msg = `Delicious. +${'♥'.repeat(Math.min(heal, 4))}`;
    if (r && r.buff) { this.buff(p, r.buff.id, r.buff.hours); msg += ` · ${BUFFS[r.buff.id].icon} ${BUFFS[r.buff.id].name} (${r.buff.hours}h)`; }
    if (r && r.maxHeart) { if (!p.rec.feast) { p.rec.feast = true; p.rec.maxHealth += 1; p.rec.health = p.rec.maxHealth; msg = '♥ Your heart grows stronger. +1 max heart!'; g.banner(p, 'Moonscale Feast', 'A meal they\'ll tell stories about.'); } }
    g.toast(p, msg); g.audio.sfx('coin', p.pos); p.anim.play('celebrate', 0.6);
    return true;
  }
  /** Buff upkeep: night glow light that follows the player. */
  update() {
    const g = this.game;
    g.players.forEach((p, i) => {
      if (!p) return;
      if (this.has(p, 'rested') && p.rec.health < p.rec.maxHealth && p.mode !== 'ko') { const n = this.now(); if (n - (p.restT || 0) >= 1) { if (p.restT) p.rec.health += 1; p.restT = n; } } else p.restT = 0;
      const on = this.has(p, 'nighteyes') && g.light.state.night > 0.2;
      let L = this.lights[i];
      if (on && !L) { L = this.lights[i] = new THREE.PointLight('#BFF6EA', 0, 14, 1.6); g.scene.add(L); }
      if (L) { L.intensity = on ? 10 * g.light.state.night : 0; L.visible = on; if (on) L.position.set(p.pos.x, p.pos.y + 2.2, p.pos.z); }
    });
  }
  buffIcons(p) { const b = p.rec.buffs || {}, n = this.now(); return Object.entries(b).filter(([, t]) => t > n).map(([id, t]) => `<i class="buff" title="${BUFFS[id].name}">${BUFFS[id].icon}<small>${Math.ceil(t - n)}h</small></i>`).join(''); }
}
