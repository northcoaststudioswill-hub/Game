// Brightwater Glow Garden: three beds you plant, water (or let the rain water) and harvest.
// A watered bed grows one day each morning at 6; ripe crops wait for you.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, sphere, cyl, roundedBox } from '../gen/geo.js';
import { createShrub } from '../gen/nature.js';
import { PLOTS } from '../world/layout.js';
import { ITEMS } from '../data/items.js';
import { icon } from '../ui/icons.js';
import { dateOf, MONTH_LEN } from './calendar.js';
import { fmtMoney } from '../core/util.js';

export const CROPS = {
  berries: { name: 'Glowberries', item: 'berries', days: 1, yield: 4, cost: { berries: 1 }, look: 'berry' },
  glowmoss: { name: 'Glowmoss', item: 'glowmoss', days: 1, yield: 3, cost: { glowmoss: 1 }, look: 'moss' },
  clover: { name: 'Honeyclover', item: 'honey', days: 2, yield: 2, cost: {}, look: 'clover', note: 'Bees do the rest: yields Clover Honey.' },
  bloom: { name: 'Lanternbloom', item: 'lanternbloom', days: 3, yield: 2, cost: { glowmoss: 1, berries: 1 }, look: 'bloom', note: 'Slow, rare, adored by Juno and Marlo.' },
  // seasonal crops: seeds from the garden's seed tin (◈), grow only in their season and wilt when it ends
  strawbell: { name: 'Strawbells', item: 'strawbell', days: 2, yield: 4, cost: {}, price: 30, season: 0, look: 'berry', fruit: 'coral', note: 'A Bloom crop.' },
  sunmelon: { name: 'Sunmelon', item: 'sunmelon', days: 3, yield: 2, cost: {}, price: 40, season: 1, look: 'gourd', fruit: '#9CC069', note: 'A Sunhigh crop.' },
  squash: { name: 'Ember Squash', item: 'squash', days: 3, yield: 2, cost: {}, price: 36, season: 2, look: 'gourd', fruit: '#E8873A', note: 'An Ember crop.' },
  frostkale: { name: 'Frost Kale', item: 'frostkale', days: 2, yield: 3, cost: {}, price: 28, season: 3, look: 'kale', note: 'A Mist crop – it grows even under snow.' },
};
// Mist is cold: only Glowmoss (and Frost Kale) keep growing; the other glow crops rest until Bloom.
export const COLD_HARDY = { glowmoss: 1, frostkale: 1 };
const SOIL = { dry: '#7A5E48', wet: '#4A3428' };
export class Garden {
  constructor(game) {
    this.game = game; this.vis = [];
    const pl = PLOTS.garden;
    for (let i = 0; i < 3; i++) {
      const lx = (i - 1) * 2.6, x = pl.x + lx * Math.cos(pl.rot), z = pl.z - lx * Math.sin(pl.rot);
      game.interactions.add({ id: 'gbed' + i, pos: () => ({ x, y: game.world.height(x, z) + 0.6, z }), r: 1.9, prio: 0.6,
        label: () => this.label(i), act: (p) => this.act(p, i) });
    }
  }
  get st() { return this.game.state; }
  built() { return this.game.economy.isBuilt('garden'); }
  get beds() {
    const st = this.st;
    if (!st.garden) st.garden = { beds: [{ crop: 'berries', grown: 1, water: false }, { crop: 'glowmoss', grown: 1, water: false }, { crop: null, grown: 0, water: false }] };
    return st.garden.beds;
  }
  ripe(b) { return b.crop && b.grown >= CROPS[b.crop].days; }
  label(i) {
    if (!this.built()) return null;
    const b = this.beds[i];
    if (!b.crop) return 'Plant something in this bed';
    const c = CROPS[b.crop];
    if (this.ripe(b)) return `Harvest the ${c.name}`;
    return b.water ? `${c.name}: watered, growing (${b.grown}/${c.days} days)` : `Water the ${c.name}`;
  }
  act(p, i) {
    const g = this.game, b = this.beds[i];
    if (!b.crop) return this.menu(p, i);
    const c = CROPS[b.crop];
    if (this.ripe(b)) {
      const n = c.yield + (g.weather.raining() ? 1 : 0), cropId = b.crop;
      p.give(c.item, n); b.crop = null; b.grown = 0; b.water = false;
      g.state.stats.harvests = (g.state.stats.harvests || 0) + 1;
      const hv = g.state.garden.harvested || (g.state.garden.harvested = {}); hv[cropId] = (hv[cropId] || 0) + 1;
      p.anim.play('interact', 0.6); g.audio.sfx('coin', p.pos);
      g.toast(p, `🌱 Harvested ${n} ${ITEMS[c.item].name}.`);
    } else if (!b.water) {
      b.water = true; if (g.notice) g.notice.gardening(p); p.anim.play('interact', 0.8); g.audio.sfx('splash', p.pos);
      g.tools.ring(p, '#8FB8C9', 2.5);
      g.toast(p, `💧 Watered. The ${c.name} will grow overnight.`);
    } else g.toast(p, `The ${c.name} ${c.days - b.grown > 1 ? `needs ${c.days - b.grown} more mornings` : 'will be ripe tomorrow morning'}.`);
    this.refresh();
  }
  menu(p, i) {
    const g = this.game;
    const cal = dateOf(g.state.day), season = cal.month, left = MONTH_LEN - cal.date; // mornings left in this season
    const o = Object.entries(CROPS).filter(([, c]) => c.season === undefined || c.season === season).map(([id, c]) => {
      const ok = Object.entries(c.cost).every(([k, n]) => p.hasItem(k, n)) && (!c.price || g.state.funds >= c.price) && (season !== 3 || COLD_HARDY[id]);
      const late = c.season !== undefined && c.days > left; // a seasonal crop that can't ripen before the season turns
      const cost = c.price ? `seeds ${fmtMoney(c.price)}` : Object.entries(c.cost).map(([k, n]) => `${n}× ${ITEMS[k].name}`).join(', ') || 'free';
      return { label: `${icon(ITEMS[c.item].icon, 18)} ${c.name} <em>${season === 3 && !COLD_HARDY[id] ? 'resting until Bloom' : late ? 'too late this season' : `${c.days} day${c.days > 1 ? 's' : ''} · ${cost}`}</em>`, disabled: !ok || late, fn: () => this.plant(p, i, id) };
    });
    o.push({ label: 'Not now', fn: () => g.dialogue.close(p) });
    p.dialog = { kind: 'shop', title: 'Glow Garden', sub: `Bed ${i + 1}`, text: `What shall we plant? Water it each day – rain does it for you.${season === 3 ? ' It\'s Mist: only cold-hardy crops will grow.' : ' Seasonal seeds only grow in their season.'}`, sel: 0, options: o };
  }
  plant(p, i, id) {
    const g = this.game, c = CROPS[id], b = this.beds[i];
    for (const [k, n] of Object.entries(c.cost)) p.give(k, -n);
    if (c.price) g.state.funds -= c.price;
    Object.assign(b, { crop: id, grown: 0, water: g.weather.raining() });
    g.dialogue.close(p); if (g.notice) g.notice.gardening(p); p.anim.play('interact', 0.8); g.audio.sfx('thunk', p.pos);
    g.toast(p, `Planted ${c.name}.${c.note ? ' ' + c.note : ''}${b.water ? ' The rain waters it.' : ' Give it some water.'}`);
    this.refresh();
  }
  /** Called each in-game hour by the economy. */
  hourly(h) {
    if (!this.built()) return;
    const rain = this.game.weather.raining();
    for (const b of this.beds) {
      if (!b.crop) continue;
      if (rain) b.water = true;
      if (h === 6) {
        const season = dateOf(this.game.state.day).month, c = CROPS[b.crop];
        // out of season: seasonal crops wilt, glow crops rest through Mist
        if (c.season !== undefined && c.season !== season && !this.ripe(b)) { this.game.toast(null, `🥀 The ${c.name} wilted – its season is over.`); b.crop = null; b.grown = 0; b.water = false; continue; }
        const resting = season === 3 && !COLD_HARDY[b.crop];
        if (b.water && !this.ripe(b) && !resting) b.grown++; b.water = false; if (rain) b.water = true;
      }
    }
    this.refresh();
  }
  /** Rebuild crop meshes for beds whose state changed. */
  refresh() {
    const root = this.game.economy.structures.garden; if (!root || !root.userData.beds) return;
    this.beds.forEach((b, i) => {
      const stage = !b.crop ? 0 : this.ripe(b) ? 3 : b.grown > 0 ? 2 : 1;
      const key = `${b.crop}:${stage}:${b.water}`;
      const bed = root.userData.beds[i];
      if (bed.userData.key === key) return;
      bed.userData.key = key;
      bed.userData.soil.material = M('stone', b.water ? SOIL.wet : SOIL.dry);
      if (bed.userData.crop) bed.remove(bed.userData.crop);
      const cg = bed.userData.crop = group(bed);
      if (!b.crop) return;
      const s = [0, 0.35, 0.7, 1][stage], look = CROPS[b.crop].look, ripe = stage === 3;
      for (let k = 0; k < 4; k++) {
        const z = -1.4 + k * 0.95, seed = i * 7 + k;
        if (look === 'berry' || look === 'clover') {
          const sh = createShrub({ seed, leaf: look === 'berry' ? 'fern' : 'sage', flowers: ripe ? (look === 'berry' ? (CROPS[b.crop].fruit || 'coral') : 'butter') : null, size: 0.45 * s });
          sh.position.set(0, 0.55, z); cg.add(sh);
        } else if (look === 'moss') {
          for (let m = 0; m < 3; m++) part(cg, sphere(0.22 * s, 10, 8), M('vegetation', 'mint'), { p: [(m - 1) * 0.3, 0.57, z + (m % 2) * 0.2], s: [1, 0.5, 1] });
          if (ripe) part(cg, sphere(0.06, 8, 6), glowM('glow', 'moss'), { p: [0, 0.72, z] });
        } else if (look === 'gourd') {
          for (const sx of [-1, 1]) part(cg, sphere(0.16 * s + 0.04, 8, 6), M('vegetation', 'fern'), { p: [sx * 0.25, 0.6, z], s: [1.4, 0.35, 1] });
          if (stage >= 2) part(cg, sphere(ripe ? 0.3 : 0.14, 14, 10), M('ceramic', CROPS[b.crop].fruit), { p: [0, 0.55 + (ripe ? 0.22 : 0.12), z + 0.1], s: [1.15, 0.9, 1] });
        } else if (look === 'kale') {
          for (let m = 0; m < 6; m++) { const a = m * 1.05; part(cg, sphere(0.14 * s + 0.02, 8, 6), M('ceramic', '#7FA8A8'), { p: [Math.cos(a) * 0.14 * s, 0.6 + 0.1 * s, z + Math.sin(a) * 0.14 * s], s: [0.7, 1.4, 0.4], r: [0, -a, 0.4] }); }
        } else if (look === 'bloom') {
          const h = 0.7 * s;
          part(cg, cyl(0.025, 0.03, h, 6), M('vegetation', 'fern'), { p: [0, 0.55 + h / 2, z] });
          for (const sx of [-1, 1]) part(cg, sphere(0.1 * s, 8, 6), M('vegetation', 'fern'), { p: [sx * 0.1, 0.6 + h * 0.3, z], s: [1.4, 0.4, 0.8] });
          part(cg, sphere(ripe ? 0.16 : 0.08 * s + 0.02, 12, 10), ripe ? glowM('glow', 'bloom') : M('ceramic', 'lilac'), { p: [0, 0.55 + h + 0.06, z], s: [1, 1.2, 1] });
        }
      }
      cg.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    });
  }
  update() { const r = this.game.economy.structures.garden; if (r !== this.root) { this.root = r; this.refresh(); } }
}
