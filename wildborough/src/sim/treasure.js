// Treasure hunting: Aunt Marguerite's Delver's Spade, a chain of old charts and loose-soil caches.
// One player deciphers a chart at the research desk (it takes a few hours); the sketch and riddle appear in the
// journal; whoever recognises the place digs it up. Each chest holds the next chart. The Geo-Scanner hears chests
// and caches once you own a spade. No markers: the chart's sketch and the landscape are the clues.
import * as THREE from 'three';
import { createProp } from '../gen/props.js';
import { ITEMS } from '../data/items.js';
import { dist } from '../core/util.js';
import { WORLD } from '../world/layout.js';
import { glowM } from '../render/materials.js';
import { torus } from '../gen/geo.js';

/** The chart chain, in order. off: where the sketch is centred relative to the spot (so the X isn't in the middle). */
export const CHARTS = [
  { name: 'The Picnic Chart', x: -31, z: 63, off: [14, -10], riddle: 'Where townsfolk picnic, past the last bench, the grass hides a tin box.', loot: { funds: 150, items: { decor_plant: 1, honey: 2 } } },
  { name: 'The Keeper\'s Chart', x: 72, z: 126, off: [-12, 14], riddle: 'Count thirty strides back from the lamp that guides the boats, toward the town.', loot: { funds: 250, items: { brass: 2, bait: 4 } } },
  { name: 'The Arch Chart', x: -163, z: 54, off: [16, -14], riddle: 'Beyond the broken arch of the meadow folk, where the land looks west.', loot: { funds: 300, items: { alloy: 1, decor_painting: 1 } } },
  { name: 'The Forest Chart', x: 104, z: -46, off: [-16, 10], riddle: 'Where the road first meets the tall forest, a little way into the trees on the town side.', loot: { funds: 350, items: { glowmoss: 3, brass: 2 } } },
  { name: 'The Overlook Chart', x: -92, z: -166, off: [12, 14], riddle: 'Sit on the high bench and look at the valley. Then dig behind you.', loot: { funds: 400, items: { alloy: 2 } } },
  { name: 'The Founders\' Chart', x: 32, z: 226, off: [-10, -14], riddle: 'Across the water, at the foot of the lilac obelisk, the founders left their last gift.', loot: { funds: 1000, items: { decor_orrery: 1 } } },
];
/** Loose-soil caches: small finds anywhere, heard by the scanner once you carry a spade. */
export const CACHES = [
  [-92, 70], [58, -66], [-74, 118], [176, -18], [-128, -120], [26, -86], [-176, 6], [146, 86], [-12, 92], [88, -88],
];
const CACHE_LOOT = [['brass', 1], ['bait', 3], ['glowmoss', 2], ['berries', 3], ['honey', 1], ['alloy', 1], ['decor_shell', 1], ['brass', 2], ['pastry', 2], ['old_chart', 0]];
const DIG_R = 2.8;

export class Treasure {
  constructor(game) {
    this.game = game; this.fx = [];
    game.bus.on('researchDone', (id) => {
      if (id !== 'delving') return;
      const p = game.players.find(Boolean); if (!p) return;
      p.give('old_chart', 1);
      game.toast(null, 'Tucked in Marguerite\'s notes: a folded, faded chart. Decipher it at the research desk.', 'big');
    });
  }
  get T() { const st = this.game.state; return st.treasure || (st.treasure = { charts: {}, caches: {}, dec: null }); }
  abs() { const st = this.game.state; return st.day * 24 + st.hour; }
  /** The next chart that hasn't been deciphered (or is being deciphered). */
  nextIndex() { const T = this.T; for (let i = 0; i < CHARTS.length; i++) if (!T.charts[i] && !(T.dec && T.dec.i === i)) return i; return -1; }
  canDecipher(p) {
    const g = this.game;
    if (!g.economy.isBuilt('researchDesk')) return 'Build a Research Desk first';
    if (this.T.dec) return 'Already deciphering a chart';
    if (g.economy.sharedCount('old_chart') < 1) return 'Needs an Old Chart';
    if (this.nextIndex() < 0) return 'Every chart is read';
    return null;
  }
  decipher(p) {
    const g = this.game, why = this.canDecipher(p); if (why) { g.toast(p, why); return; }
    g.economy.takeShared('old_chart', 1);
    this.T.dec = { i: this.nextIndex(), done: this.abs() + 2 };
    g.toast(null, '🗺️ Deciphering an old chart at the research desk (2h). Help at the desk to speed it up.');
    g.log(`${p.name} began deciphering an old chart.`, p);
  }
  assist(p) {
    const d = this.T.dec; if (!d) return false;
    d.done -= 1; p.anim.play('tool', 1.2); this.game.audio.sfx('chime', p.pos);
    this.game.toast(p, 'You trace the faded lines… (−1h)');
    return true;
  }
  update(dt) {
    const T = this.T, g = this.game;
    if (T.dec && this.abs() >= T.dec.done) {
      const i = T.dec.i, c = CHARTS[i]; T.dec = null; T.charts[i] = 'read';
      g.banner(null, `Chart deciphered: ${c.name}`, `“${c.riddle}” – the sketch is in your journal.`);
      g.audio.sfx('discover'); g.log(`Deciphered ${c.name}.`);
      for (const q of g.players) if (q) q.rec.journal.unshift({ day: g.state.day, text: `Deciphered ${c.name}: ${c.riddle}` });
    }
    for (const f of this.fx) {
      f.t += dt;
      if (f.kind === 'chest') { f.o.position.y = f.y0 - (1 - Math.min(1, f.t / 0.8)) * 0.9; f.o.rotation.y += dt * 0.2; }
      else { const k = f.t / 0.8; f.o.scale.setScalar(1 + k * 3); f.o.material.opacity = Math.max(0, 0.9 - k); }
    }
    for (const f of this.fx.filter((x) => x.t > (x.kind === 'chest' ? 25 : 0.8))) { this.game.scene.remove(f.o); }
    this.fx = this.fx.filter((x) => x.t <= (x.kind === 'chest' ? 25 : 0.8));
  }
  // ---------------------------------------------------------------- digging
  dig(p) {
    const g = this.game, T = this.T;
    p.anim.play('attack', 0.6); g.audio.sfx('scrape', p.pos); g.input.rumble(p.source, 0.35, 120);
    if (p.loc !== 'world' || p.mode !== 'foot') { g.toast(p, 'Nothing to dig here.'); return; }
    const fx = p.pos.x + Math.sin(p.yaw) * 0.9, fz = p.pos.z + Math.cos(p.yaw) * 0.9;
    if (g.world.height(fx, fz) < WORLD.seaLevel + 0.2) { g.toast(p, 'Too wet to dig.'); return; }
    this.dust(fx, fz);
    for (let i = 0; i < CHARTS.length; i++) {
      if (T.charts[i] !== 'read') continue;
      const c = CHARTS[i]; if (dist(fx, fz, c.x, c.z) > DIG_R) continue;
      T.charts[i] = 'dug'; return this.chest(p, c, i);
    }
    for (let i = 0; i < CACHES.length; i++) {
      if (T.caches[i]) continue;
      const [x, z] = CACHES[i]; if (dist(fx, fz, x, z) > DIG_R) continue;
      T.caches[i] = g.state.day;
      let [id, n] = CACHE_LOOT[i % CACHE_LOOT.length];
      if (id === 'old_chart') { if (this.nextIndex() >= 0 && !p.hasItem('old_chart')) n = 1; else { id = 'brass'; n = 2; } }
      p.give(id, n); g.audio.sfx('coin', p.pos); p.anim.play('celebrate', 1.0);
      g.toast(p, `⛏️ A buried tin: ${ITEMS[id].name} ×${n}!${id === 'old_chart' ? ' Decipher it at the research desk.' : ''}`, 'big');
      g.state.stats.caches = (g.state.stats.caches || 0) + 1;
      return;
    }
    const near = this.nearestSignal(p, fx, fz);
    g.toast(p, near && near.d < 10 ? 'Just soil… but the ground nearby sounds hollow.' : 'Just soil. (The Geo-Scanner can hear buried things.)');
  }
  chest(p, c, i) {
    const g = this.game, y = g.world.height(c.x, c.z);
    const o = createProp('chest', { color: i === CHARTS.length - 1 ? 'plum' : 'teal' }); o.position.set(c.x, y - 0.9, c.z); g.scene.add(o);
    this.fx.push({ kind: 'chest', o, t: 0, y0: y });
    g.audio.sfx('discover'); p.anim.play('celebrate', 1.6); g.input.rumble(p.source, 0.6, 260);
    const L = c.loot; g.addFunds(L.funds, `Treasure: ${c.name}`);
    for (const [id, n] of Object.entries(L.items || {})) p.give(id, n);
    const next = i + 1 < CHARTS.length;
    if (next) p.give('old_chart', 1);
    const items = Object.entries(L.items || {}).map(([id, n]) => `${ITEMS[id].name}${n > 1 ? ' ×' + n : ''}`).join(', ');
    g.banner(p, next ? 'Treasure!' : 'The Founders\' Cache!', `${c.name}: ◈${L.funds}, ${items}${next ? ' – and another old chart.' : '. Every chart is found.'}`);
    g.share(p, `${p.name} dug up the treasure from ${c.name}.`);
    p.rec.xp.explorer += 4;
  }
  dust(x, z) {
    const g = this.game, m = new THREE.Mesh(torus(0.5, 0.05, 6, 20), glowM('#C9A45A', 'dust')); m.material.transparent = true;
    m.rotation.x = Math.PI / 2; m.position.set(x, g.world.height(x, z) + 0.15, z); g.scene.add(m); this.fx.push({ kind: 'dust', o: m, t: 0 });
  }
  /** For the Geo-Scanner: buried chests (read charts) and caches, if the player owns a spade. */
  nearestSignal(p, x = p.pos.x, z = p.pos.z) {
    if (!p.rec.equipment.includes('spade')) return null;
    const T = this.T; let best = null;
    const consider = (sx, sz, what) => { const d = dist(x, z, sx, sz); if (!best || d < best.d) best = { x: sx, z: sz, d, what }; };
    CHARTS.forEach((c, i) => { if (T.charts[i] === 'read') consider(c.x, c.z, 'a buried chest'); });
    CACHES.forEach(([cx, cz], i) => { if (!T.caches[i]) consider(cx, cz, 'loose soil'); });
    return best && best.d < 60 ? best : null;
  }
  // ---------------------------------------------------------------- journal
  /** Journal rows: each read chart as a sketch with an X, plus the riddle. mapURL: the device's painted map. */
  rows(mapURL) {
    const T = this.T, rows = [], S = WORLD.size, VIEW = 90, w = VIEW / S;
    const read = CHARTS.map((c, i) => [c, i]).filter(([, i]) => T.charts[i]);
    if (!read.length && !T.dec) return rows;
    rows.push({ head: `Treasure charts ${read.filter(([, i]) => T.charts[i] === 'dug').length}/${CHARTS.length} dug` });
    if (T.dec) rows.push({ label: `🗺️ Deciphering ${CHARTS[T.dec.i].name}…`, sub: `Ready in about ${Math.max(0, Math.ceil(T.dec.done - this.abs()))}h. Help at the research desk to speed it up.` });
    for (const [c, i] of read) {
      const dug = T.charts[i] === 'dug';
      const cx = c.x + c.off[0], cz = c.z + c.off[1];
      const u = (cx + S / 2) / S, v = (cz + S / 2) / S;
      const px = Math.min(100, Math.max(0, ((u - w / 2) / (1 - w)) * 100)), py = Math.min(100, Math.max(0, ((v - w / 2) / (1 - w)) * 100));
      const x0 = Math.min(1 - w, Math.max(0, u - w / 2)), y0 = Math.min(1 - w, Math.max(0, v - w / 2));
      const xx = (((c.x + S / 2) / S - x0) / w) * 100, xz = (((c.z + S / 2) / S - y0) / w) * 100;
      const sketch = `<div class="chart ${dug ? 'dug' : ''}"><span style="background-image:url(${mapURL});background-size:${(100 / w).toFixed(1)}%;background-position:${px.toFixed(1)}% ${py.toFixed(1)}%"></span><i style="left:${xx.toFixed(1)}%;top:${xz.toFixed(1)}%">✕</i></div>`;
      rows.push({ html: true, label: `<div class="chart-row">${sketch}<div><b>${dug ? '✓ ' : ''}${c.name}</b><p>“${c.riddle}”</p>${dug ? '<small>Dug up.</small>' : '<small>Dig with the Delver\'s Spade. The Geo-Scanner hears it when you\'re close.</small>'}</div></div>` });
    }
    return rows;
  }
}
