// Property development, businesses, employees, research and fabrication.
// Everything here visibly changes the world and feeds contracts/adventure opportunities.
import * as THREE from 'three';
import { BUILD, BUSINESSES, RESEARCH, BLUEPRINTS } from '../data/progression.js';
import { EQUIPMENT, ITEMS } from '../data/items.js';
import { NPC_BY_ID } from '../data/npcs.js';
import { PLOTS, BUILDINGS } from '../world/layout.js';
import { createProp } from '../gen/props.js';
import { createBuilding } from '../gen/building.js';
import { part, group, roundedBox, cyl, sphere, torus, bakeStatic } from '../gen/geo.js';
import { M, glowM } from '../render/materials.js';
import { createTree, createShrub, createFlowers, createCrystal } from '../gen/nature.js';
import { clamp, fmtMoney } from '../core/util.js';
import { firstName } from '../core/names.js';

const PRICE = { demand: [1.35, 1, 0.65], margin: [0.7, 1, 1.55], rep: [0.6, 0.1, -0.35] };
export class Economy {
  constructor(game) {
    this.game = game; this.structures = {}; this.hourAcc = 0; this.lastHour = Math.floor(game.state.hour);
    game.bus.on('newDay', () => this.daily());
  }
  get st() { return this.game.state; }
  load() {
    const g = this.game, st = this.st;
    for (const k of Object.keys(this.structures)) this.removeStructure(k);
    for (const id of Object.keys(st.property.built)) { if (BUILD[id]) this.applyBuilt(id, false); else if (id === 'forge') g.interiors.setModule('forge', true); }
    for (const [id, c] of Object.entries(st.property.construction || {})) this.scaffold(id, true);
    this.applyHouse();
    g.interiors.setDecor(st.property.decor);
    for (const b of Object.keys(BUSINESSES)) this.biz(b);
    this.lastHour = Math.floor(st.hour);
    this.registerInteractions();
  }
  biz(id) { const s = this.st.businesses; return s[id] || (s[id] = { open: false, price: 1, staff: [], reputation: 20, earned: 0, served: 0, today: 0, focus: 0 }); }
  isBuilt(id) { return !!this.st.property.built[id]; }
  canBuild(id) {
    const b = BUILD[id], st = this.st;
    if (st.property.built[id]) return 'Built';
    if ((st.property.construction || {})[id]) return 'Under construction';
    if (b.requires && !st.property.built[b.requires]) return `Requires ${BUILD[b.requires].name}`;
    if (st.funds < b.cost) return `Needs ${fmtMoney(b.cost)}`;
    for (const [m, n] of Object.entries(b.mats)) if (this.sharedCount(m) < n) return `Needs ${n}× ${ITEMS[m].name}`;
    return null;
  }
  /** Construction materials can come from either player's pack. */
  sharedCount(item) { return this.game.players.reduce((s, p) => s + (p ? p.rec.inv[item] || 0 : 0), 0) + (this.st.players.filter((r, i) => !this.game.players[i]).reduce((s, r) => s + (r.inv[item] || 0), 0)) + (this.game.pantry ? this.game.pantry.count(item) : 0); }
  takeShared(item, n) { for (const p of this.game.players) { if (!p || n <= 0) continue; const have = p.rec.inv[item] || 0; const t = Math.min(have, n); p.give(item, -t); n -= t; } if (n > 0 && this.game.pantry) this.game.pantry.put(item, -Math.min(n, this.game.pantry.count(item))); }
  build(id, p) {
    const why = this.canBuild(id); if (why) { this.game.toast(p, why); return false; }
    const b = BUILD[id];
    this.game.addFunds(-b.cost, b.name);
    for (const [m, n] of Object.entries(b.mats)) this.takeShared(m, n);
    const st = this.st; st.property.construction = st.property.construction || {};
    st.property.construction[id] = { done: st.day * 24 + st.hour + (b.where === 'workshop' ? 1 : 2) * (this.game.skills && this.game.skills.any('foreman') ? 0.5 : 1), by: p.slot };
    this.scaffold(id, true);
    this.game.toast(null, `🏗 Construction started: ${b.name} (about ${b.where === 'workshop' ? 'an hour' : 'two hours'})`);
    this.game.log(`${p.name} commissioned the ${b.name}.`, p); p.rec.xp.steward += 4;
    return true;
  }
  scaffold(id, on) {
    const b = BUILD[id], g = this.game;
    const key = 'scaf_' + id;
    if (this.structures[key]) { this.structures[key].parent.remove(this.structures[key]); delete this.structures[key]; }
    if (!on) return;
    let x, z, loc = 'world';
    if (b.where === 'plot') ({ x, z } = PLOTS[b.plot]); else if (b.where === 'house') ({ x, z } = BUILDINGS.find((d) => d.id === 'home')); else return;
    const s = group(g.scene, { p: [x, g.world.height(x, z), z] });
    for (const [sx, sz] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) part(s, cyl(0.08, 0.08, 4, 8), M('brass'), { p: [sx, 2, sz] });
    for (const y of [1.3, 2.6, 3.9]) for (const r of [0, Math.PI / 2]) for (const o of [-3, 3]) part(s, roundedBox(6.2, 0.1, 0.1, 0.03), M('wood', 'clay'), { p: r ? [o, y, 0] : [0, y, o], r: [0, r, 0] });
    part(s, roundedBox(1, 0.8, 1, 0.1), M('wood', 'sand'), { p: [1.5, 0.4, 2] }); part(s, roundedBox(1.2, 0.3, 0.8, 0.1), M('enamel', 'mustard'), { p: [-1.2, 0.15, 1.8] });
    this.structures[key] = s;
  }
  removeStructure(k) { const s = this.structures[k]; if (s && s.parent) s.parent.remove(s); delete this.structures[k]; }
  applyBuilt(id, announce) {
    const g = this.game, b = BUILD[id];
    this.scaffold(id, false);
    if (b.where === 'workshop') g.interiors.setModule(id, true);
    if (b.where === 'house') this.applyHouse();
    if (b.where === 'plot') this.plotStructure(id);
    if (id === 'courier' && !g.vehicles.list.some((v) => v.company)) { const pl = PLOTS.courier; g.vehicles.add('van', pl.x + 6, pl.z - 2, pl.rot, { paint: 'mustard', company: true }); }
    if (announce) { g.banner(null, `${b.name} complete`, b.desc); g.log(`${b.name} finished at Brightwater.`); g.bus.emit('built', id); g.npcs.rememberAll(`Brightwater built a ${b.name}`, (n) => Math.random() < 0.5); this.st.reputation += 3; }
  }
  applyHouse() {
    const g = this.game, built = this.st.property.built;
    const def = BUILDINGS.find((d) => d.id === 'home');
    const lvl = built.renovate2 ? 2 : built.renovate1 ? 1 : 0;
    g.world.placeBuilding(def, lvl === 0 ? { condition: 0.15 } : lvl === 1 ? { condition: 1, wall: 'teal', trim: 'cream', roofColor: 'terracotta' } : { condition: 1, floors: 3, wall: 'teal', trim: 'mustard', roofColor: 'midnight', tower: true, roof: 'dome' });
    const ws = BUILDINGS.find((d) => d.id === 'workshop');
    g.world.placeBuilding(ws, built.researchDesk ? { condition: 1 } : { condition: 0.3 });
    if (built.forge) { /* forge visible via interior */ }
  }
  plotStructure(id) {
    const g = this.game, pl = PLOTS[BUILD[id].plot]; const H = g.world.height(pl.x, pl.z);
    const root = group(g.scene, { p: [pl.x, H, pl.z], r: [0, pl.rot, 0] });
    if (id === 'habitat') {
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const f = createProp('fence', { color: 'moss' }); f.position.set(Math.cos(a) * 8, 0, Math.sin(a) * 8); f.rotation.y = -a + Math.PI / 2; f.scale.set(1.68, 1, 1); root.add(f); }
      part(root, cyl(3, 3.2, 0.25, 32), M('ceramic', 'lagoon'), { p: [2, 0.05, 2] }); part(root, torus(3.1, 0.18, 8, 32), M('stone', 'stone'), { p: [2, 0.15, 2], r: [Math.PI / 2, 0, 0] });
      const sh = group(root, { p: [-3, 0, -3] }); part(sh, roundedBox(3, 0.2, 2.5, 0.1), M('wood', 'clay'), { p: [0, 2.2, 0], r: [0.2, 0, 0] }); for (const [x, z] of [[-1.3, -1], [1.3, -1], [-1.3, 1], [1.3, 1]]) part(sh, cyl(0.08, 0.08, 2.2, 8), M('wood', 'clay'), { p: [x, 1.1, z] });
      for (let i = 0; i < 6; i++) { const f = createFlowers({ seed: i, color: ['coral', 'butter', 'lilac'][i % 3] }); f.position.set(Math.cos(i) * 6, 0, Math.sin(i) * 6); root.add(f); }
      const sign = createProp('signpost', { arrows: ['moss'] }); sign.position.set(0, 0, 8.6); root.add(sign);
    } else if (id === 'courier') {
      const b = createBuilding({ w: 7, d: 6, roof: 'flat', wall: 'coral', trim: 'mustard', roofColor: 'rust', sign: 'mustard', emblem: 'parcel', window: 'rect', seed: 33, counter: true });
      root.add(b.root); bakeStatic(b.root);
      g.world.col.add({ type: 'box', x: pl.x, z: pl.z, hx: 3.9, hz: 3.4, rot: pl.rot, y0: H - 1, y1: H + 5 });
      for (let i = 0; i < 4; i++) { const c = createProp('crate', { label: 'terracotta' }); c.position.set(-4.5, 0, -2 + i * 1.0); root.add(c); }
    } else if (id === 'bay') {
      part(root, roundedBox(9, 0.3, 7, 0.1), M('stone', 'slate'), { p: [0, 0.15, 0] });
      for (const s of [-1, 1]) part(root, roundedBox(0.4, 4.2, 7, 0.15), M('enamel', 'midnight'), { p: [s * 4.4, 2.1, 0] });
      part(root, roundedBox(9.4, 0.4, 7.6, 0.2), M('enamel', 'mustard'), { p: [0, 4.3, 0] });
      part(root, roundedBox(3, 0.15, 5, 0.06), M('darkMetal'), { p: [0, 0.4, 0] }); for (const s of [-1, 1]) part(root, cyl(0.12, 0.12, 0.6, 10), M('brass'), { p: [s * 1.2, 0.6, 0] });
      const wb = createProp('workbench'); wb.position.set(3, 0, -2.6); root.add(wb);
      g.world.col.add({ type: 'box', x: pl.x + Math.cos(pl.rot) * 4.4, z: pl.z - Math.sin(pl.rot) * 4.4, hx: 0.3, hz: 3.5, rot: pl.rot, y0: H - 1, y1: H + 4.4 });
      g.world.col.add({ type: 'box', x: pl.x - Math.cos(pl.rot) * 4.4, z: pl.z + Math.sin(pl.rot) * 4.4, hx: 0.3, hz: 3.5, rot: pl.rot, y0: H - 1, y1: H + 4.4 });
    } else if (id === 'garden') {
      root.userData.beds = []; for (let i = 0; i < 3; i++) { const bed = group(root, { p: [(i - 1) * 2.6, 0, 0] }); part(bed, roundedBox(2, 0.5, 4, 0.15), M('wood', 'clay'), { p: [0, 0.25, 0] }); bed.userData.soil = part(bed, roundedBox(1.8, 0.1, 3.8, 0.05), M('stone', '#7A5E48'), { p: [0, 0.52, 0] }); root.userData.beds.push(bed); }
      const can = group(root, { p: [3.9, 0, -1.4] }); part(can, cyl(0.2, 0.24, 0.42, 14), M('enamel', 'teal'), { p: [0, 0.21, 0] }); part(can, cyl(0.03, 0.05, 0.5, 8), M('enamel', 'teal'), { p: [0.3, 0.38, 0], r: [0, 0, -0.9] }); part(can, cyl(0.07, 0.04, 0.06, 10), M('brass'), { p: [0.5, 0.55, 0], r: [0, 0, -0.9] });
    }
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.structures[id] = root;
  }
  /** Where an employee works for a business. */
  workSpot(bizId, n) {
    const g = this.game;
    if (bizId === 'repair') { const p = PLOTS.bay; return { x: p.x + 1.5, z: p.z + 1, loc: 'world' }; }
    if (bizId === 'sanctuary') { const p = PLOTS.habitat; return { x: p.x + 3, z: p.z - 4, loc: 'world', wander: 4 }; }
    if (bizId === 'courier') { const p = PLOTS.courier; return { x: p.x - 2, z: p.z + 4.5, loc: 'world' }; }
    if (bizId === 'lab') { const s = g.interiors.get('workshop').spot('researchDesk'); return { x: s.x - 1, z: s.z + 1, loc: 'workshop' }; }
    return { x: 116, z: 52, loc: 'world' };
  }
  bizReady(id) { return this.isBuilt(BUSINESSES[id].needs); }
  hire(npcId, bizId, p) {
    const g = this.game, rec = g.npcs.rec(npcId), def = NPC_BY_ID[npcId];
    if (rec.employer) { g.toast(p, `${def.name} already works for you.`); return; }
    rec.employer = bizId;
    if (bizId !== 'lab') this.biz(bizId).staff.push(npcId);
    else this.st.flags.labStaff = npcId;
    g.banner(p, `${firstName(def)} joins Brightwater`, `${def.hire.role} · wage ◈${def.hire.wage}/day`);
    g.share(p, `${p.name} hired ${def.name} (${def.hire.role}).`); p.rec.xp.steward += 4;
    if (bizId === 'courier') this.updateCourierVan();
  }
  fire(npcId) {
    const rec = this.game.npcs.rec(npcId); const b = rec.employer; rec.employer = null;
    if (b === 'lab') this.st.flags.labStaff = null; else if (b) { const s = this.biz(b).staff; const i = s.indexOf(npcId); if (i >= 0) s.splice(i, 1); }
    if (b === 'courier') this.updateCourierVan();
  }
  updateCourierVan() {
    const g = this.game, van = g.vehicles.list.find((v) => v.company);
    if (!van) return;
    const staffed = this.biz('courier').staff.length > 0 && this.biz('courier').open;
    const h = this.st.hour;
    const working = staffed && h >= 8 && h < 17 && !van.occ.some(Boolean);
    if (working && !van.auto) van.auto = { started: this.st.hour };
    if (!working && van.auto) { van.auto = null; }
  }
  /** Hourly tick: business income, customers walking over, research progress, construction. */
  hourly() {
    const g = this.game, st = this.st, h = Math.floor(st.hour);
    // construction
    for (const [id, c] of Object.entries(st.property.construction || {})) if (st.day * 24 + st.hour >= c.done) { delete st.property.construction[id]; st.property.built[id] = true; this.applyBuilt(id, true); }
    // businesses
    for (const [id, def] of Object.entries(BUSINESSES)) {
      const b = this.biz(id);
      if (!b.open || !this.bizReady(id) || h < 8 || h >= 18) continue;
      const staffSkill = b.staff.reduce((s, n) => s + NPC_BY_ID[n].hire.skill, 0);
      const playerHere = g.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - PLOTS[def.needs === 'bay' ? 'bay' : def.needs].x, p.pos.z - PLOTS[def.needs === 'bay' ? 'bay' : def.needs].z) < 14);
      if (!staffSkill && !playerHere) continue;
      let appeal = 1 + b.reputation / 60;
      if (id === 'sanctuary') appeal *= Math.max(0.3, Object.keys(g.wildlife.residentsBySpecies()).length * 0.6);
      if (id === 'repair' && g.vehicles.list.some((v) => v.upgrades.turbo)) appeal *= 1.2;
      const customers = Math.max(0, Math.round((0.6 + staffSkill * 0.25 + (playerHere ? 0.8 : 0)) * appeal * PRICE.demand[b.price] + Math.random() - 0.4));
      const income = customers * def.baseIncome * PRICE.margin[b.price] * (this.game.skills && this.game.skills.any('tips') ? 1.1 : 1) * (id === 'sanctuary' && this.game.skills && this.game.skills.any('warden') ? 1.25 : 1) * (g.standing ? g.standing.bizMult() : 1);
      if (customers > 0) {
        st.funds += income; b.earned += income; b.today += income; b.served += customers;
        b.reputation = clamp(b.reputation + PRICE.rep[b.price] * customers * 0.5 + (staffSkill > 3 ? 0.2 : 0), 0, 100);
        g.npcs.sendVisitor && g.npcs.sendVisitor(this.workSpot(id), id);
      }
    }
    if (st.businesses.courier && st.businesses.courier.open) {
      const van = g.vehicles.list.find((v) => v.company);
      if (van && van.auto) { const loops = van.auto.loops || 0; const paid = van.auto.paid || 0; if (loops > paid) { van.auto.paid = loops; const inc = 60 * PRICE.margin[this.biz('courier').price]; st.funds += inc; this.biz('courier').today += inc; this.biz('courier').earned += inc; st.stats.deliveries++; } }
    }
    this.updateCourierVan();
    // research
    const R = st.research;
    if (R.active && this.isBuilt('researchDesk')) {
      const staff = st.flags.labStaff ? NPC_BY_ID[st.flags.labStaff].hire.skill * 0.25 : 0;
      R.progress += 1 + staff;
      if (R.progress >= RESEARCH[R.active].hours) this.finishResearch();
    }
    if (g.garden) g.garden.hourly(h);
  }
  daily() {
    const g = this.game, st = this.st;
    let wages = 0, income = 0;
    for (const [id] of Object.entries(BUSINESSES)) { const b = this.biz(id); for (const n of b.staff) wages += NPC_BY_ID[n].hire.wage; income += b.today; b.today = 0; }
    if (st.flags.labStaff) wages += NPC_BY_ID[st.flags.labStaff].hire.wage;
    st.funds = Math.max(0, st.funds - wages);
    if (income || wages) { g.toast(null, `📒 Day ${st.day - 1} report: businesses earned ${fmtMoney(income)}, wages ${fmtMoney(wages)}.`, 'big'); g.log(`Daily report: +${fmtMoney(income)} income, −${fmtMoney(wages)} wages.`); }
    if (income > 0) { if (this.game.standing) this.game.standing.add(1); else st.reputation += 1; }
    g.wildlife.daily();
  }
  // ---- research
  researchState(id) {
    const r = RESEARCH[id], st = this.st;
    if (st.research.done[id]) return { ok: false, why: 'Complete' };
    if (st.research.active === id) return { ok: false, why: 'In progress' };
    for (const [it, n] of Object.entries(r.items || {})) if (n > 0 && this.sharedCount(it) < n) return { ok: false, why: `Needs ${ITEMS[it].name}`, hidden: !st.discoveredItems?.[it] };
    for (const [sp, n] of Object.entries(r.observe || {})) { const o = Object.keys(st.wildlife.observed[sp] || {}).length; if (o < n) return { ok: false, why: `Needs ${n} ${sp} field notes (${o}/${n})` }; }
    for (const f of r.flags || []) if (!st.flags[f]) return { ok: false, why: f === 'cluesReady' ? 'Needs all three mystery clues' : f === 'lens' ? 'Needs the Heart Lens' : 'Locked' };
    if (!this.isBuilt('researchDesk')) return { ok: false, why: 'Build a Research Desk first' };
    if (st.research.active) return { ok: false, why: 'Another project is running' };
    return { ok: true };
  }
  startResearch(id, p) {
    const s = this.researchState(id); if (!s.ok) { this.game.toast(p, s.why); return; }
    const r = RESEARCH[id];
    for (const [it, n] of Object.entries(r.items || {})) if (n > 0) this.takeShared(it, n);
    this.st.research.active = id; this.st.research.progress = 0;
    this.game.toast(null, `🔬 Research started: ${r.name} (${r.hours}h)`); this.game.log(`${p.name} started researching ${r.name}.`, p); p.rec.xp.steward += 3;
  }
  assistResearch(p) {
    const R = this.st.research; if (!R.active) return false;
    R.progress += 1.5; p.anim.play('tool', 1.2); this.game.audio.sfx('chime', p.pos); p.rec.xp.steward += 1;
    this.game.toast(p, `You work through the notes… (${Math.min(RESEARCH[R.active].hours, R.progress).toFixed(1)}/${RESEARCH[R.active].hours}h)`);
    if (R.progress >= RESEARCH[R.active].hours) this.finishResearch();
    return true;
  }
  finishResearch() {
    const g = this.game, R = this.st.research, id = R.active, r = RESEARCH[id];
    R.done[id] = true; R.active = null; R.progress = 0;
    if (r.unlock.blueprint) this.st.flags['bp_' + r.unlock.blueprint] = true;
    if (r.unlock.flag) this.st.flags[r.unlock.flag] = true;
    if (r.unlock.flag === 'turbo') for (const v of g.vehicles.owned()) v.upgrades.turbo = true;
    g.banner(null, 'Research complete', `${r.name}${r.unlock.blueprint ? ' – blueprint ready at the Fabricator' : ''}`);
    g.log(`Research complete: ${r.name}.`); g.audio.sfx('fanfare');
    g.bus.emit('researchDone', id);
  }
  fabricate(bp, p) {
    const g = this.game, b = BLUEPRINTS[bp];
    if (!this.st.flags['bp_' + bp] && bp !== 'wrench') { g.toast(p, 'No blueprint yet.'); return; }
    if (p.rec.equipment.includes(bp)) { g.toast(p, `You already carry a ${b.name}.`); return; }
    if (this.st.funds < b.cost) { g.toast(p, `Needs ${fmtMoney(b.cost)}.`); return; }
    for (const [m, n] of Object.entries(b.mats)) if (this.sharedCount(m) < n) { g.toast(p, `Needs ${n}× ${ITEMS[m].name}.`); return; }
    g.addFunds(-b.cost, `Fabricated ${b.name}`); for (const [m, n] of Object.entries(b.mats)) this.takeShared(m, n);
    p.rec.equipment.push(bp); p.rec.equip = p.rec.equipment.filter((e) => !EQUIPMENT[e].passive).indexOf(bp); if (p.rec.equip < 0) p.rec.equip = 0;
    p.anim.play('celebrate', 1.6); g.banner(p, `${b.name} fabricated`, EQUIPMENT[bp].desc); g.share(p, `${p.name} fabricated a ${b.name}.`); g.bus.emit('fabricated', { p, bp });
  }
  registerInteractions() {
    if (this.registered) return; this.registered = true;
    const g = this.game, ws = g.interiors.get('workshop');
    const at = (k) => ws.spot(k);
    g.interactions.add({ id: 'ws_board', loc: 'workshop', pos: at('board'), r: 2.4, label: () => 'Operations board (manage Brightwater)', act: (p) => g.device.open(p, 'business') });
    g.interactions.add({ id: 'ws_bench', loc: 'workshop', pos: at('bench'), r: 2.2, label: (p) => (p.rec.equipment.includes('wrench') ? 'Workbench – tinker (repair parts)' : 'Workbench – make a Brass Wrench (◈40)'), act: (p) => { if (!p.rec.equipment.includes('wrench')) this.fabricate('wrench', p); else { p.anim.play('tool', 1); if (!this.st.flags.benchToday || this.st.flags.benchToday !== this.st.day) { this.st.flags.benchToday = this.st.day; p.give('brass', 1); g.toast(p, 'You salvage a set of Brass Fittings from the scrap pile.'); } else g.toast(p, 'Nothing left to salvage today.'); } } });
    g.interactions.add({ id: 'ws_desk', loc: 'workshop', pos: at('researchDesk'), r: 2.4, label: () => (this.isBuilt('researchDesk') ? (this.st.research.active ? 'Research desk – assist' : 'Research desk – choose a project') : null), act: (p) => { if (this.st.research.active) this.assistResearch(p); else if (!g.treasure.assist(p)) g.device.open(p, 'research'); } });
    g.interactions.add({ id: 'ws_fab', loc: 'workshop', pos: at('fabricator'), r: 2.4, label: () => (this.isBuilt('fabricator') ? 'Fabricator – build equipment' : null), act: (p) => g.device.open(p, 'fabricate') });
    g.interactions.add({ id: 'ws_forge', loc: 'workshop', pos: at('forge'), r: 2.6, label: () => (this.isBuilt('forge') ? 'Ancient Forge – smelt alloy' : null), act: (p) => { if (this.st.flags.forgeDay === this.st.day) { g.toast(p, 'The forge is cooling. Come back tomorrow.'); return; } this.st.flags.forgeDay = this.st.day; p.give('alloy', 2); p.anim.play('tool', 1); g.toast(p, 'The forge hums. +2 Ancient Alloy'); } });
    const bay = PLOTS.bay, hab = PLOTS.habitat, cour = PLOTS.courier, gar = PLOTS.garden;
    g.interactions.add({ id: 'bay', pos: () => ({ x: bay.x, y: g.world.height(bay.x, bay.z), z: bay.z }), r: 5, label: () => (this.isBuilt('bay') ? 'Garage Bay – customise vehicle' : null), act: (p) => g.device.open(p, 'garage') });
    g.interactions.add({ id: 'habitat', pos: () => ({ x: hab.x, y: g.world.height(hab.x, hab.z), z: hab.z + 7 }), r: 3.5, label: () => (this.isBuilt('habitat') ? 'Sanctuary gate – residents' : null), act: (p) => g.device.open(p, 'sanctuary') });
    g.interactions.add({ id: 'courier_desk', pos: () => ({ x: cour.x, y: g.world.height(cour.x, cour.z), z: cour.z + 4 }), r: 3.5, label: () => (this.isBuilt('courier') ? 'Dispatch desk – courier contracts' : null), act: (p) => g.device.open(p, 'contracts') });
        const home = g.interiors.get('home');
    g.interactions.add({ id: 'home_bed', loc: 'home', pos: home.spot('bed'), r: 2.2, label: () => (this.st.hour > 19 || this.st.hour < 5 ? 'Sleep until morning' : 'Take a nap (skip 3 hours)'), act: (p) => this.sleep(p) });
    g.interactions.add({ id: 'home_mantel', loc: 'home', pos: home.spot('mantel'), r: 2.2, label: (p) => (Object.keys(p.rec.inv).some((k) => ITEMS[k] && ITEMS[k].decor) ? 'Display your decor' : null), act: (p) => { for (const k of Object.keys(p.rec.inv)) if (ITEMS[k] && ITEMS[k].decor) { this.st.property.decor.push(ITEMS[k].decor); p.give(k, -p.rec.inv[k]); } g.interiors.setDecor(this.st.property.decor); this.st.reputation += 1; g.toast(p, 'Brightwater looks a little more like home.'); } });
  }
  sleep(p) {
    const g = this.game, st = this.st;
    // the clock is shared: don't skip hours out from under your partner in the middle of something
    const q = g.partnerOf(p);
    const doing = !q ? null : q.court ? 'a match' : q.fishing ? 'fishing' : q.mode === 'vehicle' ? 'a drive' : q.emote === 'balloon' ? 'a balloon ride' : q.carry ? 'carrying something' : q.photo ? 'taking a photo' : q.dialog ? 'a conversation' : null;
    if (doing) { g.toast(p, `${q.name} is in the middle of ${doing}. Sleep once they're done.`); g.toast(q, `${p.name} is ready for bed.`); return; }
    if (g.houses) g.houses.sleptIn = p.loc;
    const where = g.houses ? g.houses.name(p.loc) : 'Brightwater';
    const night = st.hour > 19 || st.hour < 5;
    const target = night ? 7 : st.hour + 3;
    let adv = night ? (st.hour > 19 ? 24 - st.hour + 7 : 7 - st.hour) : 3;
    for (let i = 0; i < Math.floor(adv); i++) { st.hour += 1; if (st.hour >= 24) { st.hour -= 24; st.day++; g.bus.emit('newDay', st.day); } this.hourly(); }
    st.hour = night ? 7 : (st.hour + (adv % 1)) % 24;
    for (const q of g.players) if (q) q.rec.health = q.rec.maxHealth;
    const cf = g.comfort(), rested = night && cf >= 2;
    if (rested) for (const q of g.players) if (q) g.kitchen.buff(q, 'rested', Math.min(12, 4 + cf));
    g.banner(null, night ? `Day ${st.day}` : 'Refreshed', night ? (rested ? `Morning at ${where}. ☾ Well rested (${Math.min(12, 4 + cf)}h): hearts mend as you go.` : `Morning at ${where}.`) : 'A good nap.'); g.saveNow(true);
  }
  update(dt) {
    const h = Math.floor(this.st.hour);
    if (h !== this.lastHour) { this.lastHour = h; this.hourly(); }
  }
}
