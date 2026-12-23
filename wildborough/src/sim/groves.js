// Planting trees together. Saplings come from Fennel's store (and one each to start you off). Plant one anywhere
// open outdoors, water it each day and it grows over a few days into a full tree. Watered by both of you the same
// day, it grows twice as fast and you grow a little closer. Residents who like you water a thirsty one now and then.
import * as THREE from 'three';
import { createTree } from '../gen/nature.js';
import { WORLD } from '../world/layout.js';
import { firstName } from '../core/names.js';

const STAGES = [0.22, 0.4, 0.58, 0.78, 1]; // mature at the last
const MATURE = STAGES.length - 1, MAX = 40;
const KINDS = [{ kind: 'blossom', name: 'blossom tree', leaf: null }, { kind: 'round', name: 'oak', leaf: null }, { kind: 'cone', name: 'pine', leaf: null }, { kind: 'blossom', name: 'cherry tree', leaf: 'rose' }];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class Groves {
  constructor(game) {
    this.game = game; this.ready = false; this.objs = new Map(); this.root = null; this.still = [0, 0]; // seconds each player has stood still
    game.bus.on('newDay', () => this.morning());
  }
  get D() { const st = this.game.state; return st.groves || (st.groves = { list: [], next: 1, gift: false, both: -1 }); }
  init() {
    const g = this.game; this.ready = true;
    this.root = new THREE.Group(); this.root.name = 'groves'; g.scene.add(this.root);
    for (const t of this.D.list) this.show(t);
    for (const p of g.players) if (p) this.planter(p.slot);
    if (!this.D.gift) {
      this.D.gift = true;
      for (const p of g.players) if (p) p.give('sapling', 1);
      setTimeout(() => g.toast(null, '🌱 Fennel left a sapling in each of your bags. Plant it somewhere you\'ll walk past, and water it every day.'), 9000);
    }
  }
  /** Each player gets a "plant here" prompt that follows them while they carry a sapling and stand on good ground. */
  planter(slot) {
    const g = this.game, id = 'plant_' + slot; if (g.interactions.items && g.interactions.items.has(id)) return;
    // a low priority: anything else in reach (a scooter, a bench, a resident) keeps your [act] press, and the spade only
    // comes out when there's nothing else to do right where you stand
    g.interactions.add({ id, prio: -2, r: 1.5, noAnim: true,
      pos: () => { const p = g.players[slot]; return p && p.rec.inv.sapling > 0 && p.loc === 'world' && p.mode === 'foot' && !p.carry ? { x: p.pos.x + Math.sin(p.yaw) * 0.9, y: p.pos.y, z: p.pos.z + Math.cos(p.yaw) * 0.9 } : null; },
      label: (p) => (p.slot === slot && (this.still[slot] || 0) > 0.7 && this.canPlant(p) === true ? `🌱 Plant a sapling here (${p.rec.inv.sapling} left)` : null),
      act: (p) => this.plant(p) });
  }
  spot(p) { return { x: p.pos.x + Math.sin(p.yaw) * 1.1, z: p.pos.z + Math.cos(p.yaw) * 1.1 }; }
  canPlant(p) {
    const g = this.game, W = g.world, s = this.spot(p);
    if (!(p.rec.inv.sapling > 0)) return 'none';
    if (this.D.list.length >= MAX) return 'full';
    if (W.height(s.x, s.z) < WORLD.seaLevel + 0.3) return 'water';
    if (W.terrain && W.terrain.isRoad(s.x, s.z)) return 'road';
    if (W.col.resolve({ x: s.x, z: s.z }, 0.6, W.height(s.x, s.z), 1.5, 'world')) return 'blocked';
    if (this.D.list.some((t) => Math.hypot(t.x - s.x, t.z - s.z) < 2.6)) return 'close';
    return true;
  }
  plant(p) {
    const g = this.game; if (this.canPlant(p) !== true) return;
    const s = this.spot(p), k = Math.floor(Math.random() * KINDS.length);
    const t = { id: this.D.next++, x: Math.round(s.x * 10) / 10, z: Math.round(s.z * 10) / 10, k, seed: 900 + this.D.next * 7, stage: 0, by: p.slot, day: g.state.day, wat: {} };
    p.give('sapling', -1); this.D.list.push(t); this.show(t);
    p.anim.play('tool', 1.2); if (p.holdFor) p.holdFor('spade', 1.2); g.audio.sfx('dig', p.pos);
    g.toast(p, `🌱 You plant a little ${KINDS[k].name}. Water it today and it'll start growing.`);
    p.rec.journal.unshift({ day: g.state.day, text: `Planted a ${KINDS[k].name}.` });
    if (g.skills) g.skills.gain(p, 'steward', 2);
    const q = g.partnerOf(p);
    if (q && q.loc === 'world' && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 8) g.toast(q, `🌱 ${p.name} planted a ${KINDS[k].name}. Give it some water?`);
  }
  label(p, t) {
    const K = KINDS[t.k], day = this.game.state.day;
    if (t.stage >= MATURE) return null;
    if (t.wat[p.slot] === day) return null;
    return `💧 Water the young ${K.name}${t.stage ? ` · growing ${t.stage}/${MATURE}` : ''}`;
  }
  water(p, t) {
    const g = this.game, day = g.state.day; if (t.stage >= MATURE || t.wat[p.slot] === day) return;
    t.wat[p.slot] = day; p.anim.play('pour', 1.4); if (g.notice) g.notice.gardening(p); if (p.holdFor) p.holdFor('wateringCan', 1.4); g.audio.sfx('splash', p.pos);
    const q = g.partnerOf(p), both = q && t.wat[q.slot] === day;
    if (both) {
      g.toast(null, `💧 Watered by you both today. The ${KINDS[t.k].name} will grow twice as fast tonight.`);
      if (this.D.both !== day) { this.D.both = day; if (g.together) g.together.grow(15); }
    } else g.toast(p, q ? `💧 Watered. If ${q.name} waters it too today, it grows twice as fast.` : `💧 Watered. It'll grow a little tonight.`);
    if (g.skills) g.skills.gain(p, 'steward', 1);
  }
  show(t) {
    const g = this.game; this.hide(t);
    const K = KINDS[t.k], o = createTree({ kind: K.kind, seed: t.seed, leaf: K.leaf, size: 0.85 });
    const s = STAGES[Math.min(t.stage, MATURE)]; o.scale.setScalar(s);
    o.position.set(t.x, g.world.height(t.x, t.z) - 0.05, t.z); o.rotation.y = (t.seed % 7) * 0.9;
    this.root.add(o);
    const rec = { obj: o, col: null };
    if (t.stage >= 2) rec.col = g.world.col.add({ type: 'circle', x: t.x, z: t.z, r: 0.14 + 0.2 * s, y0: o.position.y - 1, y1: o.position.y + 4 * s });
    this.objs.set(t.id, rec);
    g.interactions.add({ id: 'grove_' + t.id, pos: { x: t.x, y: o.position.y + 0.5, z: t.z }, r: 2, prio: 0.3, noAnim: true, label: (p) => this.label(p, t), act: (p) => this.water(p, t) });
  }
  hide(t) {
    const r = this.objs.get(t.id); if (!r) return;
    if (r.obj.parent) r.obj.parent.remove(r.obj); if (r.col) this.game.world.col.remove(r.col);
    this.objs.delete(t.id); this.game.interactions.remove('grove_' + t.id);
  }
  /** Overnight: watered trees grow (twice as fast when you both watered); friendly residents water the odd thirsty one. */
  morning() {
    const g = this.game; if (!this.ready) return;
    const yday = g.state.day - 1, grown = [], helped = [];
    for (const t of this.D.list) {
      if (t.stage >= MATURE) continue;
      let n = Object.values(t.wat).filter((d) => d === yday).length;
      if (!n && t.day < yday + 1) { // nobody watered it: someone who likes you might have
        const fan = g.npcs.list.find((r) => g.players.some((p) => p && (g.npcs.rec(r.id).friendship[p.slot] || 0) >= 3) && Math.random() < 0.08);
        if (fan) { n = 1; helped.push([fan, t]); }
      }
      if (!n) continue;
      const before = t.stage; t.stage = Math.min(MATURE, t.stage + (n > 1 ? 2 : 1)); t.wat = {};
      if (t.stage !== before) { this.show(t); if (t.stage >= MATURE) grown.push(t); }
    }
    for (const [r, t] of helped.slice(0, 2)) g.toast(null, `🌱 ${firstName(r)} watered your young ${KINDS[t.k].name} while you were busy.`);
    if (grown.length) setTimeout(() => {
      const t = grown[0], K = KINDS[t.k];
      g.toast(null, grown.length > 1 ? `🌳 ${grown.length} of your trees are fully grown this morning.` : `🌳 The ${K.name} you planted on day ${t.day} is fully grown.`, 'big');
      g.addFunds(30 * grown.length, 'Green town grant');
      if (g.chronicle) g.chronicle.note('🌳', `A tree planted by ${this.who(t)} has grown tall.`, true);
      if (g.npcs.rememberAll) g.npcs.rememberAll('the new trees going up around the valley');
      if (g.standing) g.standing.add(2 * grown.length, 'trees grown');
    }, 4000);
  }
  who(t) { const p = this.game.players.find((q) => q && q.slot === t.by); return p ? p.name : 'you'; }
  rows() {
    const L = this.D.list, young = L.filter((t) => t.stage < MATURE), day = this.game.state.day;
    if (!L.length) return [];
    const thirsty = young.filter((t) => !Object.values(t.wat).includes(day)).length;
    return [{ label: `🌱 Trees you've planted: ${L.length - young.length} grown, ${young.length} growing`, sub: young.length ? (thirsty ? `${thirsty} still want water today.` : 'All watered today.') : 'Fennel sells saplings at the store.' }];
  }
  update(dt = 0) {
    // the planting prompt waits until you stop: it shouldn't follow you across the valley
    for (const p of this.game.players) if (p) this.still[p.slot] = p.speed > 0.4 ? 0 : (this.still[p.slot] || 0) + dt;
    const g = this.game; if (!g.started) return;
    if (!this.ready) this.init();
    for (const p of g.players) if (p && !(g.interactions.items && g.interactions.items.has('plant_' + p.slot))) this.planter(p.slot);
  }
}
