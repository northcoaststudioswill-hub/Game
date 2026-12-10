// The Brightwater pantry: a shared chest at home for both players. One button stores every gathered or crafted
// thing in your pack (forage, fish, materials, meals); take back what you need. The stove and construction projects
// draw from the pantry too, so nobody has to juggle ingredients between packs.
import { ITEMS } from '../data/items.js';
import { icon } from '../ui/icons.js';

export class Pantry {
  constructor(game) {
    this.game = game;
    const home = game.interiors.get('home');
    game.interactions.add({ id: 'home_pantry', loc: 'home', pos: home.spot('pantry'), r: 1.9, label: () => `Open the pantry (${this.total()} stored)`, act: (p) => this.open(p) });
  }
  get box() { const s = this.game.state; return s.stash || (s.stash = {}); }
  total() { return Object.values(this.box).reduce((a, n) => a + n, 0); }
  count(id) { return this.box[id] || 0; }
  storable(id) { const it = ITEMS[id]; return !!it && !it.key && !it.cargo && !it.research && !it.decor; }
  put(id, n) { const b = this.box; b[id] = (b[id] || 0) + n; if (b[id] <= 0) delete b[id]; }
  /** Take n of an item, from the player's pack first, then the pantry (when at home or `anywhere`). */
  take(p, id, n) { const have = Math.min(p.rec.inv[id] || 0, n); if (have) p.give(id, -have); n -= have; if (n > 0) this.put(id, -Math.min(n, this.count(id))); }
  open(p, sel = 0) {
    const g = this.game, b = this.box;
    const packable = Object.keys(p.rec.inv).filter((k) => this.storable(k) && p.rec.inv[k] > 0);
    const o = [];
    o.push({ label: packable.length ? `⬇ Store everything from your pack (${packable.reduce((a, k) => a + p.rec.inv[k], 0)} items)` : '⬇ Nothing to store', disabled: packable.length ? null : 'Your pack has nothing to store', fn: () => { for (const k of packable) { this.put(k, p.rec.inv[k]); p.give(k, -p.rec.inv[k]); } g.audio.sfx('pickup', p.pos); g.toast(p, 'Stored in the pantry.'); this.open(p, 0); } });
    const ids = Object.keys(b).filter((k) => ITEMS[k]).sort((x, y) => ITEMS[x].name.localeCompare(ITEMS[y].name));
    for (const k of ids) o.push({ label: `${icon(ITEMS[k].icon, 18)} ${ITEMS[k].name} ×${b[k]} <em class="prev">take 1</em><em>take all</em>`, hint: ITEMS[k].desc,
      fn: () => this.withdraw(p, k, b[k], ids.indexOf(k) + 1), alt: () => this.withdraw(p, k, 1, ids.indexOf(k) + 1) });
    o.push({ label: 'Close', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Brightwater pantry', sub: `${this.total()} stored · shared`, text: ids.length ? 'Shared by both of you. The stove and building projects can use what\'s in here. [jump] takes all, [left] takes one.' : 'Empty for now. Store finds, fish and materials here – the stove and building projects use them directly.', sel: Math.min(sel, o.length - 1), options: o };
  }
  withdraw(p, k, n, sel) { if (!this.count(k)) return; n = Math.min(n, this.count(k)); this.put(k, -n); p.give(k, n); this.game.audio.sfx('tick'); this.open(p, sel); }
}
