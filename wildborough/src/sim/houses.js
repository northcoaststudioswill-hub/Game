// Your homes: Brightwater (inherited) plus the houses you buy on Borneo. Each owned house can be furnished with
// the same decorating tools, slept in, and – when you're not sleeping there – rented out on Borneo Stays.
// Unsold houses carry a FOR SALE sign and are open for viewing.
import { HomeDecor } from './homedecor.js';
import { HOUSES, HOUSE_IDS, STORY_NAMES } from '../data/houses.js';
import { M } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere } from '../gen/geo.js';
import { fmtMoney } from '../core/util.js';

export class Houses {
  constructor(game) {
    this.game = game; this.decors = { home: game.homeDecor }; this.signs = {};
    for (const id of HOUSE_IDS) {
      this.decors[id] = new HomeDecor(game, id);
      const I = game.interiors.get(id);
      game.interactions.add({ id: 'bed_' + id, loc: id, pos: I.spot('bed'), r: 2.2, label: () => (this.owns(id) ? (game.state.hour > 19 || game.state.hour < 5 ? 'Sleep until morning' : 'Take a nap (skip 3 hours)') : null), act: (p) => game.economy.sleep(p) });
      const b = game.world.buildings[id];
      game.interactions.add({ id: 'sale_' + id, pos: () => (this.owns(id) ? null : this.signPos(id)), r: 2.2, prio: 0.4,
        label: () => `For sale: ${HOUSES[id].name} · ${fmtMoney(HOUSES[id].price)}`, act: (p) => this.saleInfo(p, id) });
      b.saleName = HOUSES[id].name;
    }
    game.bus.on('enter', ({ p, id }) => { if (HOUSES[id] && !this.owns(id)) game.toast(p, `Open house: ${HOUSES[id].name} · ${fmtMoney(HOUSES[id].price)} on Borneo${this.unlocked(id) ? '' : ` (listed ${STORY_NAMES[HOUSES[id].story]})`}.`, 'big'); });
    game.bus.on('newDay', () => this.nightly());
  }
  get data() { const st = this.game.state; return st.houses || (st.houses = { owned: {}, rent: {}, earned: 0, log: [] }); }
  owns(id) { return id === 'home' || !!this.data.owned[id]; }
  ownedIds() { return ['home', ...HOUSE_IDS.filter((id) => this.data.owned[id])]; }
  rentedIds() { return HOUSE_IDS.filter((id) => this.data.owned[id] && this.data.rent[id]); }
  unlocked() { return true; } // every home is on the market from day one: the price is the only gate
  decorAt(loc) { return this.decors[loc] || null; }
  name(id) { return id === 'home' ? 'Brightwater' : HOUSES[id] ? HOUSES[id].name : id; }
  load() { for (const id of HOUSE_IDS) this.decors[id].load(); this.refreshSigns(); }
  update(dt) { for (const d of Object.values(this.decors)) if (d !== this.game.homeDecor) d.update(dt); }
  // ------------------------------------------------------------ signs + viewings
  signPos(id) { const b = this.game.world.buildings[id], f = b.doorFace + 0.9; const x = b.door.x + Math.sin(f) * 4.5, z = b.door.z + Math.cos(f) * 4.5; return { x, y: this.game.world.height(x, z), z }; }
  refreshSigns() {
    for (const id of HOUSE_IDS) {
      const own = this.owns(id);
      if (own && this.signs[id]) { this.signs[id].parent && this.signs[id].parent.remove(this.signs[id]); delete this.signs[id]; }
      if (!own && !this.signs[id]) {
        const at = this.signPos(id), s = group(this.game.scene, { p: [at.x, at.y, at.z], r: [0, this.game.world.buildings[id].doorFace, 0] });
        part(s, cyl(0.06, 0.07, 1.9, 8), M('wood', 'rust'), { p: [-0.55, 0.95, 0] }); part(s, cyl(0.06, 0.07, 1.9, 8), M('wood', 'rust'), { p: [0.55, 0.95, 0] });
        part(s, roundedBox(1.4, 0.7, 0.08, 0.05), M('enamel', 'terracotta'), { p: [0, 1.45, 0] });
        part(s, roundedBox(1.15, 0.16, 0.09, 0.03), M('porcelain', 'cream'), { p: [0, 1.6, 0] });
        part(s, roundedBox(0.8, 0.1, 0.09, 0.03), M('porcelain', 'cream'), { p: [0, 1.36, 0] });
        part(s, sphere(0.09, 10, 8), M('enamel', 'moss'), { p: [0.55, 1.22, 0.05], s: [1, 0.55, 0.4], r: [0, 0, 0.6] }); // the Borneo leaf
        this.signs[id] = s;
      }
    }
  }
  saleInfo(p, id) {
    const g = this.game, h = HOUSES[id];
    g.toast(p, `🏡 ${h.name} – ${fmtMoney(h.price)}. ${this.unlocked(id) ? 'Buy it on Borneo from any computer. Have a look inside!' : `Listed ${STORY_NAMES[h.story]}.`}`, 'big');
  }
  buy(p, id) {
    const g = this.game, h = HOUSES[id];
    if (this.owns(id) || !this.unlocked(id) || g.state.funds < h.price) return;
    g.state.funds -= h.price; this.data.owned[id] = { day: g.state.day, by: p.slot };
    this.refreshSigns(); g.audio.sfx('discover');
    g.banner(null, `🔑 ${h.name}`, `It's yours! Decorate it, sleep there, or list it on Borneo Stays to earn every night.`);
    g.share && g.share(p, `${p.name} bought ${h.name}.`);
    g.saveNow && g.saveNow(true);
  }
  // ------------------------------------------------------------ rentals
  /** Nightly price and stars for a house, from how it's furnished. */
  rate(id) {
    const d = this.decors[id].data, kinds = new Set(d.items.map((r) => r.t)).size, n = d.items.length;
    const pat = (d.wallPat && d.wallPat !== 'plain' ? 1 : 0) + (d.floorPat && d.floorPat !== 'plain' ? 1 : 0);
    const sets = this.decors[id].setsHere ? this.decors[id].setsHere().length : 0;
    const score = Math.min(10, kinds * 0.45 + n * 0.08 + pat * 0.8 + sets * 1.2);
    const price = Math.round((HOUSES[id] ? HOUSES[id].rent : 40) * (0.6 + score * 0.14));
    const stars = Math.min(5, 2.5 + score * 0.25);
    const why = score < 3 ? 'Sparse – guests want somewhere to sit, sleep and look at.' : score < 6 ? 'Comfortable. More variety and a patterned room would lift it.' : score < 9 ? 'Lovely. A few more special pieces and it\'s a five-star stay.' : 'A five-star stay. Guests write poems about it.';
    return { price, stars, score, why };
  }
  nightly() {
    const g = this.game, d = this.data, slept = this.sleptIn; this.sleptIn = null;
    let sum = 0; const notes = [];
    for (const id of this.rentedIds()) {
      if (slept === id) continue;
      const r = this.rate(id), price = Math.round(r.price * (0.85 + Math.random() * 0.3));
      sum += price; notes.push(`${HOUSES[id].name} ${'★'.repeat(Math.round(r.stars))}`);
    }
    if (!sum) return;
    g.state.funds += sum; d.earned = (d.earned || 0) + sum;
    g.toast(null, `🛏️ Borneo Stays: guests paid ${fmtMoney(sum)} overnight (${notes.join(' · ')}).`, 'money');
  }
}
