// Cottage crafts that earn: beehives beside the Glow Garden and a pottery wheel in the workshop.
//  • Beehives (◈150 each, up to three): every morning each hive makes honey – more in Bloom and Sunhigh, more
//    again when Honeyclover or Lanternblooms are growing in the garden or the plaza flower gardens are built. Bees
//    rest through Mist and on rainy days. Collect jars (and the odd honeycomb) from the hive; it holds six at most.
//  • Pottery wheel: two potter's clay per pot. Three timing stages – centre, open, pull – each a little harder.
//    Choose a shape and a glaze, and it goes in the kiln overnight. Wobbly, Fine or Masterwork pieces sell to
//    Fennel at full price, or on your Market Day stall.
import * as THREE from 'three';
import { M, glowM } from '../render/materials.js';
import { part, group, roundedBox, cyl, sphere, torus, cone, lathe } from '../gen/geo.js';
import { seasonOf } from './seasons.js';
import { clamp, fmtMoney, pick } from '../core/util.js';

const HIVES = [[110, 22.5], [112.9, 23.1], [115.3, 24.7]], HIVE_PRICE = 150, HIVE_MAX = 6;
const SHAPES = [['bowl', 'Bowl'], ['vase', 'Vase'], ['jug', 'Jug']];
const GLAZES = [['teal', 'Harbour teal'], ['coral', 'Coral'], ['butter', 'Butter'], ['midnight', 'Midnight'], ['cream', 'Cream']];
const QUALITY = ['pot_wobbly', 'pot_fine', 'pot_master'];
const STAGES = [['Centre the clay', 0.34, 1.6], ['Open it up', 0.24, 2.0], ['Pull the walls', 0.16, 2.5]];

export class Cottage {
  constructor(game) {
    this.game = game; this.t = 0; this.hives = []; this.wheel = null; this.bees = [];
    const H = game.world.height, col = game.world.col;
    HIVES.forEach(([x, z], i) => {
      const y = H(x, z), root = group(game.scene, { p: [x, y, z], r: [0, Math.atan2(110 - x, 30 - z), 0], name: 'hive' + i });
      const built = group(root, {}); built.visible = false;
      part(built, roundedBox(0.7, 0.16, 0.6, 0.03), M('wood', 'rust'), { p: [0, 0.3, 0] });
      for (const [x2, z2] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) part(built, cyl(0.03, 0.03, 0.3, 5), M('wood', 'rust'), { p: [x2 * 0.28, 0.15, z2 * 0.22] });
      for (let k = 0; k < 3; k++) part(built, roundedBox(0.62, 0.26, 0.52, 0.03), M('enamel', ['butter', 'cream', 'mustard'][(k + i) % 3]), { p: [0, 0.52 + k * 0.27, 0] });
      part(built, cone(0.52, 0.3, 4), M('roof', 'teal'), { p: [0, 1.48, 0], r: [0, Math.PI / 4, 0] }).scale.set(1, 1, 0.85);
      part(built, roundedBox(0.2, 0.04, 0.04, 0.01), M('ink'), { p: [0, 0.42, 0.27] });
      const jars = group(built, { p: [0.5, 0, 0.1] }); for (let k = 0; k < HIVE_MAX; k++) { const j = part(jars, cyl(0.06, 0.065, 0.13, 10), M('glass', 'honey'), { p: [(k % 3) * 0.14, 0.07 + Math.floor(k / 3) * 0.14, Math.floor(k / 3) * 0.02] }); j.visible = false; }
      const sign = group(root, {}); part(sign, cyl(0.03, 0.03, 0.8, 6), M('wood', 'rust'), { p: [0, 0.4, 0] }); part(sign, roundedBox(0.4, 0.26, 0.03, 0.02), M('porcelain', 'cream'), { p: [0, 0.8, 0] });
      const c = { i, x, z, y, root, built, jars, sign, col: null };
      this.hives.push(c);
      game.interactions.add({ id: 'hive' + i, pos: { x, y, z: z + 0.9 }, r: 1.9, prio: 0.35, label: () => this.hiveLabel(c), act: (p) => this.hiveAct(p, c) });
    });
    // bees: tiny dots that loop around working hives
    const bm = new THREE.MeshBasicMaterial({ color: '#E8B84B' }), bg = new THREE.SphereGeometry(0.035, 6, 4);
    for (let k = 0; k < 18; k++) { const b = new THREE.Mesh(bg, bm); b.visible = false; game.scene.add(b); this.bees.push({ m: b, hive: k % 3, ph: Math.random() * 6, r: 0.6 + Math.random() * 1.6, sp: 0.8 + Math.random() * 1.2 }); }
    // ---- pottery wheel + kiln in the workshop
    const ws = game.interiors.get('workshop');
    if (ws) {
      const O = ws.origin, wx = -6.6, wz = -2.2, kx = -7.0, kz = -0.3;
      const w = group(ws.root, { p: [wx, 0, wz], name: 'pottery_wheel' });
      part(w, cyl(0.34, 0.19, 0.5, 30), M('enamel', 'teal'), { p: [0, 0.25, 0] });
      part(w, roundedBox(0.95, 0.06, 0.5, 0.03), M('wood', 'honey'), { p: [0, 0.5, -0.36] }); // (a shelf behind the wheel: in front, it went through the potter's knees)
      part(w, torus(0.345, 0.022, 8, 36), M('brass'), { p: [0, 0.5, 0], r: [Math.PI / 2, 0, 0] }); part(w, cyl(0.1, 0.085, 0.14, 28), M('ceramic', 'cream'), { p: [0.3, 0.6, -0.4] }); part(w, cyl(0.088, 0.088, 0.01, 28), M('ceramic', '#7FB8C4'), { p: [0.3, 0.6685, -0.4], cast: false }); part(w, roundedBox(0.12, 0.05, 0.08, 0.02), M('ceramic', 'mustard'), { p: [0.08, 0.555, -0.42] });
      this.plate = group(w, { p: [0, 0.56, 0] }); part(this.plate, cyl(0.26, 0.26, 0.04, 36), M('brass'), { p: [0, 0, 0] });
      this.lump = part(this.plate, lathe([[0.001, 0.13], [0.07, 0.13], [0.09, 0.15], [0.115, 0.14], [0.13, 0.06], [0.155, -0.02], [0.15, -0.075], [0.001, -0.08]], 26, 'claylump'), M('ceramic', '#B5674A', 'clayw'), { p: [0, 0.1, 0] }); this.lump.visible = false;
      part(w, cyl(0.17, 0.19, 0.46, 20), M('wood', 'rust'), { p: [0, 0.23, 0.58] });
      game.world.col.add({ type: 'circle', x: O.x + wx, z: O.z + wz, r: 0.2, y0: -1, y1: 0.6, loc: 'workshop' });
      const k = group(ws.root, { p: [kx, 0, kz], name: 'kiln' });
      part(k, roundedBox(0.9, 1.1, 0.8, 0.15), M('stone', 'slate'), { p: [0, 0.55, 0] });
      part(k, cyl(0.12, 0.14, 0.6, 8), M('darkMetal'), { p: [0, 1.4, -0.15] });
      this.kilnGlow = part(k, roundedBox(0.5, 0.36, 0.04, 0.05), glowM('ember', 'kiln'), { p: [0.46, 0.55, 0], r: [0, Math.PI / 2, 0], cast: false });
      part(k, roundedBox(0.56, 0.42, 0.03, 0.05), M('brass'), { p: [0.47, 0.55, 0], r: [0, Math.PI / 2, 0] });
      game.world.col.add({ type: 'box', x: O.x + kx, z: O.z + kz, hx: 0.5, hz: 0.45, y0: -1, y1: 1.2, loc: 'workshop' });
      game.interactions.add({ id: 'pottery', loc: 'workshop', pos: { x: O.x + wx + 0.1, y: 0, z: O.z + wz + 1.1 }, r: 1.4, prio: 0.4, label: () => (this.wheel ? null : '🏺 Pottery wheel · 2 potter\'s clay'), act: (p) => this.wheelMenu(p) });
      game.interactions.add({ id: 'pottery_hit', loc: 'workshop', noAnim: true, pos: () => (this.wheel ? this.wheel.p.pos : null), r: 3, prio: 4, label: (p) => (this.wheel && this.wheel.p === p ? `🏺 ${STAGES[this.wheel.stage][0]}!` : null), act: (p) => this.hit(p) });
      game.interactions.add({ id: 'kiln', loc: 'workshop', pos: { x: O.x + kx + 1.1, y: 0, z: O.z + kz }, r: 1.3, prio: 0.35, label: () => this.kilnLabel(), act: (p) => this.kilnAct(p) });
    }
    game.bus.on('newDay', () => this.morning());
  }
  get data() { const st = this.game.state, d = st.cottage || (st.cottage = {}); d.hives = d.hives || [0, 0, 0].map(() => null); d.kiln = d.kiln || []; d.honey = d.honey || 0; d.pots = d.pots || 0; d.best = d.best || 0; return d; }
  load() { this.refresh(); }
  // ================================================================= hives
  refresh() {
    const d = this.data;
    for (const c of this.hives) {
      const h = d.hives[c.i]; c.built.visible = !!h; c.sign.visible = !h;
      c.jars.children.forEach((j, k) => { j.visible = !!h && k < h.jars; });
      if (h && !c.col) c.col = this.game.world.col.add({ type: 'box', x: c.x, z: c.z, hx: 0.38, hz: 0.33, y0: c.y - 1, y1: c.y + 1.6 });
    }
    if (this.kilnGlow) this.kilnGlow.visible = d.kiln.some((k) => !k.ready);
  }
  resting() { const g = this.game, s = seasonOf(g.state.day), w = g.weather && g.weather.plan(g.state.day).kind; return s === 3 || w === 'rain'; }
  hiveRate() {
    const g = this.game, s = seasonOf(g.state.day), beds = (g.state.garden && g.state.garden.beds) || [];
    let n = s === 3 ? 0 : 1 + (s <= 1 ? 1 : 0);
    if (beds.some((b) => b && (b.crop === 'clover' || b.crop === 'bloom'))) n++;
    if (g.projects && g.projects.isBuilt && g.projects.isBuilt('gardens')) n++;
    return n;
  }
  hiveLabel(c) {
    const h = this.data.hives[c.i];
    if (!h) return `🐝 Set up a beehive · ${fmtMoney(HIVE_PRICE)}`;
    return h.jars ? `🍯 Collect honey · ${h.jars} jar${h.jars > 1 ? 's' : ''}${h.comb ? ' + honeycomb' : ''}` : `🐝 Beehive · ${this.resting() ? 'the bees are resting' : 'busy making honey'}`;
  }
  setHive(p, c) {
    const g = this.game, d = this.data; if (d.hives[c.i]) return; // your partner got there first
    g.addFunds(-HIVE_PRICE, 'A beehive'); d.hives[c.i] = { jars: 1, comb: 0, since: g.state.day }; this.refresh();
    g.banner(p, '🐝 A buzzing new hive!', `It makes honey every morning – about ${this.hiveRate()} jar${this.hiveRate() > 1 ? 's' : ''} a day right now. Honeyclover and Lanternblooms in the garden help.`);
  }
  hiveAct(p, c) {
    const g = this.game, d = this.data, h = d.hives[c.i];
    if (!h) {
      if (g.state.funds < HIVE_PRICE) { g.toast(p, `A beehive costs ${fmtMoney(HIVE_PRICE)}.`); return; }
      g.dialogue.buy(p, 'Beehive', HIVE_PRICE, 'Honey every morning for toast, gifts and the market.', () => this.setHive(p, c)); return;
    }
    if (!h.jars && !h.comb) { g.toast(p, this.resting() ? '🐝 The bees are tucked up – no honey today.' : `🐝 Nothing to collect yet. This hive makes about ${this.hiveRate()} a day.`); return; }
    p.give('honey', h.jars); if (h.comb) p.give('honeycomb', h.comb);
    g.toast(p, `🍯 ${h.jars} jar${h.jars > 1 ? 's' : ''} of Clover Honey${h.comb ? ` and ${h.comb} honeycomb` : ''}.`); g.audio.sfx('pickup');
    d.honey += h.jars; h.jars = 0; h.comb = 0; this.refresh();
    p.yaw = Math.atan2(c.x - p.pos.x, c.z - p.pos.z); p.holdFor('honeyJar', 1.9); p.anim.play('wave', 1.5); p.ch.face.expression = 'happy'; p.exprT = 1.6; // hold the jar up to the light
    if (g.cozy) g.cozy.tick('honey');
  }
  morning() {
    const g = this.game, d = this.data, n = this.hiveRate();
    for (const h of d.hives) if (h) { if (!this.resting()) { h.jars = Math.min(HIVE_MAX, h.jars + n); if (Math.random() < 0.18) h.comb = Math.min(2, (h.comb || 0) + 1); } }
    for (const k of d.kiln) k.ready = true;
    this.refresh();
  }
  // ================================================================= pottery
  wheelMenu(p) {
    const g = this.game, clay = g.kitchen ? g.kitchen.have(p, 'clay') : p.rec.inv.clay || 0;
    if (clay < 2) { g.toast(p, `🏺 You need 2 potter's clay (you have ${clay}). Look for red clay by damp ground near water.`); return; }
    if (this.data.kiln.length >= 4) { g.toast(p, '🏺 The kiln is full – collect your pots first.'); return; }
    const choice = { shape: 0, glaze: 0 };
    const pickGlaze = () => { p.dialog = { kind: 'shop', title: 'Pottery wheel', sub: 'Glaze', sel: 0, text: 'And the glaze?', options: GLAZES.map(([, n], i) => ({ label: `🎨 ${n}`, fn: () => { choice.glaze = i; g.dialogue.close(p); this.start(p, choice); } })) }; };
    p.dialog = { kind: 'shop', title: 'Pottery wheel', sub: '2 potter\'s clay', sel: 0, text: 'Three stages – centre, open, pull. Press Interact when the marker is in the green. Steady hands make Masterwork.', options: [...SHAPES.map(([, n], i) => ({ label: `🏺 Throw a ${n.toLowerCase()}`, fn: () => { choice.shape = i; pickGlaze(); } })), { label: 'Not now', fn: () => g.dialogue.close(p) }] };
  }
  start(p, choice) {
    const g = this.game; if (g.pantry) g.pantry.take(p, 'clay', 2); else p.give('clay', -2);
    const ws = g.interiors.get('workshop'), O = ws.origin;
    // sit down on the stool, hands round the clay
    if (g.emotes && p.emote) g.emotes.stop(p);
    const seat = { x: O.x - 6.6, z: O.z - 1.62 }; p.pos.set(seat.x, 0, seat.z); p.vel.set(0, 0, 0); p.yaw = Math.PI; p.emote = 'stool'; p.benchAt = null;
    this.wheel = { p, seat, choice, stage: 0, t: 0, hits: 0, x: 0, flash: '', flashT: 0, tries: 0 }; this.lump.visible = true; this.lump.scale.set(1, 1, 1);
    g.toast(p, '🏺 The wheel hums. Centre the clay…');
  }
  hit(p) {
    const W = this.wheel, g = this.game; if (!W || W.p !== p || W.flashT > 0.35) return;
    const [, zone] = STAGES[W.stage], ok = Math.abs(W.x) < zone / 2, perfect = Math.abs(W.x) < zone / 5;
    W.tries++;
    if (ok) { W.hits += perfect ? 1.2 : 1; W.flash = perfect ? 'Perfect!' : 'Good'; g.audio.tone(300 + W.stage * 120, 0.25, { type: 'triangle', vol: 0.07 }); }
    else { W.flash = 'Wobble!'; g.audio.tone(130, 0.15, { type: 'square', vol: 0.04 }); }
    W.flashT = 0.6; W.wob = ok ? 0 : 0.6;
    const sh = this.choiceShape(W, W.stage + 1); this.lump.scale.set(sh[0], sh[1], sh[0]);
    W.stage++; W.t = 0;
    if (W.stage >= STAGES.length) this.finish();
  }
  choiceShape(W, stage) { const s = SHAPES[W.choice.shape][0]; const f = stage / 3; return s === 'bowl' ? [1 + f * 0.6, 1 - f * 0.4] : s === 'vase' ? [1 - f * 0.25, 1 + f * 1.3] : [1 + f * 0.15, 1 + f * 0.8]; }
  finish() {
    const g = this.game, W = this.wheel, d = this.data; this.wheel = null;
    if (W.p.emote === 'stool') W.p.emote = null; // stand up to admire it
    setTimeout(() => { if (!this.wheel) this.lump.visible = false; }, 1500);
    const q = W.hits >= 3.2 ? 2 : W.hits >= 2 ? 1 : 0;
    d.kiln.push({ q, shape: W.choice.shape, glaze: W.choice.glaze, ready: false }); d.pots++; d.best = Math.max(d.best, q);
    this.refresh();
    const name = `${['A wobbly', 'A fine', 'A masterwork'][q]} ${GLAZES[W.choice.glaze][1].toLowerCase()} ${SHAPES[W.choice.shape][1].toLowerCase()}`;
    g.banner(W.p, `🏺 ${name}`, 'Into the kiln it goes – ready tomorrow morning.');
    W.p.anim.play(q === 2 ? 'celebrate' : 'nod', 1.2); if (g.cozy) g.cozy.tick('pottery');
  }
  kilnLabel() { const k = this.data.kiln; if (!k.length) return '🔥 Kiln · empty'; const r = k.filter((x) => x.ready).length; return r ? `🔥 Take ${r} pot${r > 1 ? 's' : ''} out of the kiln` : `🔥 Kiln · ${k.length} firing until morning`; }
  kilnAct(p) {
    const g = this.game, d = this.data, ready = d.kiln.filter((x) => x.ready);
    if (!ready.length) { g.toast(p, d.kiln.length ? '🔥 Still firing – come back in the morning.' : '🔥 The kiln is empty. Throw a pot on the wheel first.'); return; }
    for (const k of ready) p.give(QUALITY[k.q], 1);
    d.kiln = d.kiln.filter((x) => !x.ready); this.refresh();
    g.toast(p, `🏺 ${ready.length} pot${ready.length > 1 ? 's' : ''} out of the kiln. Fennel buys pottery at full price, and it sells well on Market Day.`); g.audio.sfx('pickup');
  }
  // ================================================================= frame + hud
  update(dt) {
    this.t += dt; const g = this.game;
    const W = this.wheel;
    if (this.plate) this.plate.rotation.y += dt * (W ? 14 : 0);
    if (W) {
      W.t += dt; W.flashT -= dt; const sp = STAGES[W.stage] ? STAGES[W.stage][2] : 2;
      W.x = Math.sin(W.t * sp * 1.6) * 0.5 + Math.sin(W.t * sp * 0.7 + 1) * 0.12;
      W.wob = Math.max(0, (W.wob || 0) - dt);
      this.lump.position.x = W.wob > 0 ? Math.sin(this.t * 40) * 0.03 * W.wob : 0;
      if (!g.players.includes(W.p)) { this.wheel = null; this.lump.visible = false; this.lump.position.x = 0; } // they left the game: free the wheel
      else if (W.p.loc !== 'workshop' || W.p.emote !== 'stool') {
        // stood up mid-throw: scoop the clay back into the bin for another go
        this.wheel = null; this.lump.visible = false; this.lump.position.x = 0;
        W.p.give('clay', 2); if (W.p.emote === 'stool') W.p.emote = null; g.toast(W.p, '🏺 You stand up and the clay slumps. You scoop it back up for another go.');
      } else { W.p.pos.set(W.seat.x, 0, W.seat.z); W.p.vel.set(0, 0, 0); W.p.yaw = Math.PI; W.p.anim.keep('shape', 0.4); }
    }
    const d = this.data, active = !this.resting() && g.state.hour > 7 && g.state.hour < 19;
    const near = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - 112, p.pos.z - 24) < 45);
    for (const b of this.bees) {
      const c = this.hives[b.hive], on = active && near && d.hives[b.hive];
      b.m.visible = !!on; if (!on) continue;
      const a = this.t * b.sp + b.ph; b.m.position.set(c.x + Math.cos(a) * b.r, c.y + 1.0 + Math.sin(a * 2.3) * 0.4 + b.r * 0.2, c.z + Math.sin(a * 1.3) * b.r);
    }
  }
  hud(p) {
    const W = this.wheel; if (!W || W.p !== p) return '';
    const [name, zone] = STAGES[W.stage] || STAGES[2];
    return `<div class="dn-top"><b>🏺 ${name}</b><span>stage ${W.stage + 1}/3</span>${W.flashT > 0 ? `<span class="dn-streak">${W.flash}</span>` : ''}</div><div class="bk-lane pt-ten"><i style="left:${(50 - zone * 50).toFixed(1)}%;width:${(zone * 100).toFixed(1)}%;background:rgba(120,156,101,.4)"></i><b style="left:${(50 + W.x * 100).toFixed(1)}%"></b></div>`;
  }
  todayRows() {
    const d = this.data, owned = d.hives.filter(Boolean), jars = owned.reduce((a, h) => a + h.jars, 0), rows = [];
    rows.push(owned.length ? { label: `🐝 ${owned.length} beehive${owned.length > 1 ? 's' : ''} · ${jars} jar${jars === 1 ? '' : 's'} waiting`, sub: this.resting() ? 'The bees are resting today.' : `About ${this.hiveRate()} jars a hive each morning.` } : { label: `🐝 Beehives by the Glow Garden · ${fmtMoney(HIVE_PRICE)}`, sub: 'Daily honey to sell or cook with.' });
    const ready = d.kiln.filter((k) => k.ready).length;
    rows.push({ label: ready ? `🔥 ${ready} pot${ready > 1 ? 's' : ''} ready in the kiln` : '🏺 Pottery wheel in the workshop', sub: ready ? 'Collect them at the workshop kiln.' : 'Two potter\'s clay a pot; sells to Fennel at full price.' });
    return rows;
  }
}
