// Valley Almanac: one place that measures how much of Wildborough the pair has found, befriended and restored.
// Each chapter pays out when half-done and when complete; overall completion unlocks keepsakes for the home.
import { BREEDS, TRAITS, BOND } from '../data/pets.js';
import { DISCOVERIES } from '../world/layout.js';
import { CLUES } from './story.js';
import { SPECIES } from '../data/species.js';
import { FISH } from '../data/fish.js';
import { QUESTS } from '../data/quests.js';
import { BUILD } from '../data/progression.js';
import { RECIPES } from '../data/recipes.js';
import { NPCS } from '../data/npcs.js';
import { WAYPOSTS } from './wayposts.js';
import { CROPS } from './garden.js';
import { SPIRES } from './chapter2.js';
import { CHARTS, CACHES } from './treasure.js';
import { fmtMoney } from '../core/util.js';
import { ITEMS } from '../data/items.js';

const len = (o) => Object.keys(o || {}).length;
/** Chapters: [id, name, icon, (game) → [have, total], hint]. */
export const CHAPTERS = [
  ['discover', 'Discoveries', '✦', (g) => [DISCOVERIES.filter((d) => g.state.discovered[d.id]).length, DISCOVERIES.length], 'Scan with the Resonance Tuner and explore every corner.'],
  ['clues', 'The Glowstone mystery', '🧩', (g) => [Object.keys(CLUES).filter((k) => g.state.clues[k]).length, len(CLUES)], 'Ask Professor Ilse, follow the leads in your Journal, or just go looking.'],
  ['spires', 'The singing spires', '🗼', (g) => [Object.keys(SPIRES).filter((k) => ((g.state.ch2 || {}).spires || {})[k]).length + (g.state.flags.aerie ? 1 : 0) + (g.state.flags.windsong ? 1 : 0), len(SPIRES) + 2], 'Chapter 2: after the island obelisk, talk to Professor Ilse.'],
  ['notes', 'Field notes', '🔍', (g) => [Object.values(g.state.wildlife.observed).reduce((a, o) => a + len(o), 0), Object.values(SPECIES).reduce((a, s) => a + s.observe.length, 0)], 'Watch wildlife through the Field Lens in all weathers.'],
  ['fish', 'Fish', '🎣', (g) => [Object.keys(FISH).filter((k) => (g.state.fishLog || {})[k]).length, len(FISH)], 'Different water, hours and weather bring different fish.'],
  ['neighbours', 'Neighbours', '♥', (g) => [NPCS.filter((n) => Math.max(...((g.state.npcs[n.id] || {}).friendship || [0])) >= 6).length, NPCS.length], 'Three hearts with someone counts them as a friend.'],
  ['requests', 'Requests', '📜', (g) => [Object.keys(QUESTS).filter((k) => (g.state.quests || {})[k] && g.state.quests[k].done).length, len(QUESTS)], 'Residents ask for help once they like you.'],
  ['build', 'Brightwater restored', '🔨', (g) => [Object.keys(BUILD).filter((k) => g.state.property.built[k]).length, len(BUILD)], 'Build projects from the device.'],
  ['recipes', 'Recipes', '🍳', (g) => [Object.keys(RECIPES).filter((k) => (g.state.recipes || {})[k]).length, len(RECIPES)], 'Cook at the Brightwater stove.'],
  ['garden', 'Garden', '🌱', (g) => [Object.keys(CROPS).filter((k) => ((g.state.garden || {}).harvested || {})[k]).length, len(CROPS)], 'Grow and harvest every crop in the Glow Garden.'],
  ['treasure', 'Treasure', '🗺️', (g) => [Object.values((g.state.treasure || {}).charts || {}).filter((v) => v === 'dug').length + Object.keys((g.state.treasure || {}).caches || {}).length, CHARTS.length + CACHES.length], 'Research Marguerite\'s delving notes, then follow the charts and the scanner.'],
  ['seasons', 'Seasonal finds', '🍂', (g) => { const S = Object.keys(ITEMS).filter((k) => ITEMS[k].season !== undefined || ['strawbell', 'sunmelon', 'squash', 'frostkale', 'petalperch', 'sunfish', 'amberjack', 'icefin'].includes(k)); const f = (g.state.forage || {}).found || {}, fl = g.state.fishLog || {}, hv = (g.state.garden || {}).harvested || {}; return [S.filter((k) => f[k] || fl[k] || hv[k]).length, S.length]; }, 'Each season brings its own forage, fish and crops.'],
  ['festivals', 'Festivals', '🎪', (g) => [Object.keys(((g.state.fest || {}).history) || {}).length, 4], 'Enter each season\'s festival at the plaza on the 3rd of the month.'],
  ['wayposts', 'Wayposts', '◆', (g) => [Object.keys(WAYPOSTS).filter((k) => (g.state.wayposts || {})[k]).length, len(WAYPOSTS)], 'Wake the old travel stones.'],
];
const OVERALL = [
  [25, 'decor_rosette', 'Almanac Rosette'],
  [50, 'decor_globe', 'Valley Globe'],
  [75, 'decor_trophy', 'Brass Explorer\'s Cup'],
  [100, 'decor_crest', 'Wildborough Crest'],
];
export class Almanac {
  constructor(game) { this.game = game; this.t = 0; }
  get A() { const st = this.game.state; return st.almanac || (st.almanac = { paid: {} }); }
  chapters() { return CHAPTERS.map(([id, name, ic, fn, hint]) => { const [have, total] = fn(this.game); return { id, name, icon: ic, have, total, pct: total ? have / total : 0, hint }; }); }
  overall(list = this.chapters()) { return Math.round(100 * list.reduce((a, c) => a + Math.min(1, c.pct), 0) / list.length); }
  /** Award any newly reached milestones. Silent on load so old saves don't fire a cascade of banners. */
  check(silent) {
    const g = this.game, paid = this.A.paid, list = this.chapters();
    for (const c of list) {
      for (const [tag, need, pay] of [['half', 0.5, 150], ['full', 1, 400]]) {
        const k = c.id + ':' + tag;
        if (paid[k] || c.pct < need || !c.total) continue;
        paid[k] = g.state.day; if (silent) continue;
        g.state.funds += pay; g.state.reputation += tag === 'full' ? 3 : 1;
        g.banner(null, `Almanac · ${c.name}${tag === 'full' ? ' complete!' : ' half-way'}`, `${c.have}/${c.total} · +${fmtMoney(pay)}`);
        g.audio.sfx('fanfare');
        g.log(`Almanac: ${c.name} ${tag === 'full' ? 'complete' : 'half-way'}.`, null);
      }
    }
    const pct = this.overall(list);
    for (const [need, item, name] of OVERALL) {
      const k = 'overall:' + need;
      if (paid[k] || pct < need) continue;
      paid[k] = g.state.day; if (silent) continue;
      const p = g.players.find(Boolean); if (p) p.give(item, 1);
      g.banner(null, `Valley Almanac ${need}%`, `A keepsake for the house: ${name}. Display it at the mantel.`);
      g.audio.sfx('fanfare');
    }
  }
  load() { this.check(true); }
  update(dt) { this.t -= dt; if (this.t > 0) return; this.t = 2; this.check(false); }
  /** Device tab rows. */
  rows() {
    const list = this.chapters(), pct = this.overall(list), paid = this.A.paid, rows = [];
    const next = OVERALL.find(([n]) => pct < n);
    rows.push({ head: `Valley Almanac · ${pct}%`, label: `${pct}% of the valley known`, bar: pct / 100, sub: next ? `Next keepsake at ${next[0]}%: ${next[2]}` : 'Every page filled. Wildborough knows your names.' });
    for (const c of list) {
      const w = Math.round(100 * Math.min(1, c.pct));
      const marks = `${paid[c.id + ':half'] ? '◆' : '◇'}${paid[c.id + ':full'] ? '◆' : '◇'}`;
      rows.push({ label: `${c.icon} ${c.name}`, bar: w / 100, sub: c.have >= c.total ? 'Complete' : c.hint, right: `${c.have}/${c.total} ${marks}` });
    }
    rows.push({ head: 'Home', label: `Comfort ${this.game.comfort()} · ${this.game.comfort() >= 2 ? 'sleep here to wake well rested' : 'display decor and furnish the house to make it cosy'}`, sub: 'Decor on the shelves, a renovated house, a variety of furniture and walls painted your way make for better sleep: you wake refreshed and heal as you go.' });
    const P = this.game.pets;
    if (P) {
      const own = P.data.owned;
      if (own.length) for (const r of own) { P.migrate(r); const lv = P.level(r); rows.push({ head: own.indexOf(r) ? undefined : 'Pets', label: `${r.look.kind === 'cat' ? '🐈' : '🐕'} ${r.name} · ${BREEDS[r.look.kind][r.look.breed].name}`, right: '♥'.repeat(lv) + '♡'.repeat(5 - lv), sub: `${BOND[lv].name}. ${r.traits.map((t) => TRAITS[t].icon + ' ' + TRAITS[t].name).join(', ')}. ${this.game.players[r.owner] ? this.game.players[r.owner].name + '\'s' : 'Your'} ${r.look.kind} since day ${r.since}. Pet, play, brush and teach tricks to grow your bond.` }); }
      else rows.push({ head: 'Pets', label: 'Strays turn up around Brightwater – and later around town', sub: 'Say hello once a day and offer treats (fish for the cat; buns, chestnuts or fish for the dog) until they trust you.' });
    }
    return rows;
  }
}
