// Resident requests engine: offers quests through dialogue, advances steps from game events,
// rewards, journal entries, tracking + waypoints, and the small world changes some quests leave behind.
import * as THREE from 'three';
import { QUESTS } from '../data/quests.js';
import { ITEMS } from '../data/items.js';
import { dist, inHoursSafe } from '../core/util.js';
import { createProp } from '../gen/props.js';
import { M, glowM } from '../render/materials.js';
import { part, sphere, cyl, roundedBox } from '../gen/geo.js';
import { firstName } from '../core/names.js';

export class Quests {
  constructor(game) {
    this.game = game; this.t = 0; this.world = {};
    const b = game.bus;
    b.on('fishCaught', ({ p, id }) => this.event(p, (g) => g.type === 'fish' && g.fish === id));
    b.on('observe', ({ p, c, beh }) => this.event(p, (g) => g.type === 'observe' && g.species === c.sid && (!g.beh || g.beh === beh)));
  }
  get Q() { const st = this.game.state; return st.quests || (st.quests = {}); }
  load() { for (const [id, q] of Object.entries(this.Q)) if (q.done && QUESTS[id].reward.unlock) this.unlock(QUESTS[id].reward.unlock, true); this.refreshWorld(); }
  def(id) { return QUESTS[id]; }
  active() { return Object.entries(this.Q).filter(([, q]) => !q.done).map(([id, q]) => ({ id, q, d: QUESTS[id], step: QUESTS[id].steps[q.step] })); }
  /** Quest a resident can offer this player right now. */
  offerFor(n, p) {
    for (const [id, d] of Object.entries(QUESTS)) {
      if (d.npc !== n.id || this.Q[id]) continue;
      // no friendship gate: anyone you talk to will tell you what they need (hearts still grow when you help)
      if (d.needs && d.needs.equipment && !this.game.players.some((q) => q && q.rec.equipment.includes(d.needs.equipment))) return { id, d, locked: 'equipment' };
      return { id, d };
    }
    return null;
  }
  start(id, p) {
    const g = this.game, d = QUESTS[id];
    this.Q[id] = { step: 0, day: g.state.day, by: p.slot };
    // not tracked automatically: it goes in the Journal, and the compass only points if you choose to track it
    g.toast(null, `📜 ${d.title} (${firstName(g.npcs.byId[d.npc].def)}) is in your Journal`, 'big');
    p.rec.journal.unshift({ day: g.state.day, text: `Agreed to help with “${d.title}”.` });
    g.audio.sfx('chime');
    this.skipDone(id, p);
    this.refreshWorld();
  }
  /** Steps can be done before anyone asks: skip any the player has already covered (a fish already in the pack, a behaviour
   *  already in the field notes, a find already carried). Returns how many were skipped. */
  skipDone(id, p) {
    const g = this.game, d = QUESTS[id], q = this.Q[id], st = g.state; let n = 0;
    const holds = (it) => g.players.some((o) => o && (o.rec.inv[it] || 0) > 0);
    while (q.step < d.steps.length) {
      const G = d.steps[q.step].goal;
      const done = (G.type === 'fish' && holds(G.fish))
        || (G.type === 'observe' && (() => { const o = st.wildlife && st.wildlife.observed && st.wildlife.observed[G.species]; return !!o && (G.beh ? !!o[G.beh] : Object.keys(o).length > 0); })())
        || (G.type === 'visit' && G.find && holds(G.find));
      if (!done) break;
      q.step++; n++;
    }
    if (n) {
      if (q.step >= d.steps.length) { this.finish(id, p); return n; }
      g.toast(null, `📜 You're ahead of them: ${d.title} – ${d.steps[q.step].text}`);
    }
    return n;
  }
  /** Advance any active quest whose current step matches. */
  event(p, match) {
    for (const { id, q, d, step } of this.active()) if (step && match(step.goal, id, d)) this.advance(id, p);
  }
  advance(id, p) {
    const g = this.game, q = this.Q[id], d = QUESTS[id];
    q.step++;
    g.audio.sfx('ping');
    if (q.step >= d.steps.length) return this.finish(id, p);
    const skipped = this.skipDone(id, p); if (q.done) return;
    if (!skipped) g.toast(null, `📜 ${d.title}: ${d.steps[q.step].text}`);
    this.refreshWorld();
  }
  finish(id, p) {
    const g = this.game, q = this.Q[id], d = QUESTS[id], r = d.reward, n = g.npcs.byId[d.npc];
    q.done = true; q.doneDay = g.state.day;
    if (r.funds) g.addFunds(r.funds, `Request: ${d.title}`);
    for (const [it, k] of Object.entries(r.items || {})) p.give(it, k);
    if (r.hearts) for (const s of [0, 1]) g.npcs.befriend(d.npc, s, r.hearts);
    g.npcs.remember(d.npc, `${p.name} helped me with ${d.title.toLowerCase()}`);
    g.npcs.rememberAll(`${p.name} helped ${firstName(n.def)} – ${d.title.toLowerCase()}`, (m) => m.id !== d.npc && Math.random() < 0.4);
    p.rec.journal.unshift({ day: g.state.day, text: `Finished “${d.title}” for ${firstName(n.def)}.` });
    g.state.stats.requests = (g.state.stats.requests || 0) + 1;
    for (const pl of g.players) if (pl && pl.rec.track === id) pl.rec.track = null;
    g.banner(null, d.title, `Request complete${r.funds ? ` · ◈${r.funds}` : ''}`); g.audio.sfx('fanfare'); g.share(p, `${p.name} finished “${d.title}”.`);
    if (r.unlock) this.unlock(r.unlock);
    g.bus.emit('questDone', { p, id, npc: d.npc, title: d.title }); // standing grows from helping, not from finishing chapters
    this.refreshWorld();
  }
  /** Lines + whether this talk completes a 'talk'/'bring' step. Called from dialogue when talking to n. */
  talkStep(n, p) {
    for (const { id, q, d, step } of this.active()) {
      if (!step) continue;
      if (d.npc === n.id && step.goal.type === 'talk') return { id, kind: 'talk', label: `Report back (${d.title})` };
      if (d.npc === n.id && step.goal.type === 'bring') return { id, kind: 'bring', ok: this.hasAll(p, step.goal.items), label: `${this.hasAll(p, step.goal.items) ? 'Hand over' : 'Still need'}: ${this.itemList(step.goal.items)}` };
      if (step.goal.type === 'give' && step.goal.npc === n.id && this.hasAll(p, step.goal.items)) return { id, kind: 'bring', ok: true, label: `Give ${this.itemList(step.goal.items)} (${d.title})` };
    }
    return null;
  }
  doTalkStep(ts, p) {
    const step = QUESTS[ts.id].steps[this.Q[ts.id].step];
    if (ts.kind === 'bring') { if (!this.hasAll(p, step.goal.items)) return false; for (const [it, k] of Object.entries(step.goal.items)) p.give(it, -k); }
    this.advance(ts.id, p); return true;
  }
  hasAll(p, items) { return Object.entries(items).every(([it, k]) => (p.rec.inv[it] || 0) >= k); }
  itemList(items) { return Object.entries(items).map(([it, k]) => `${k > 1 ? k + '× ' : ''}${ITEMS[it].name}`).join(', '); }
  /** Tracked quest step for a player (objective + waypoint). */
  tracked(p) {
    const id = p.rec.track; if (!id || !this.Q[id] || this.Q[id].done) return null;
    const step = QUESTS[id].steps[this.Q[id].step]; if (!step) return null;
    let at = step.at;
    if (step.goal.type === 'talk' || step.goal.type === 'bring') { const n = this.game.npcs.byId[QUESTS[id].npc]; if (n && n.visible && n.loc === 'world') at = [n.pos.x, n.pos.z]; }
    if (step.goal.type === 'give') { const n = this.game.npcs.byId[step.goal.npc]; if (n && n.visible && n.loc === 'world') at = [n.pos.x, n.pos.z]; }
    return { id, text: `${QUESTS[id].title}: ${step.text}`, at };
  }
  track(p, id) { p.rec.track = p.rec.track === id ? null : id; if (p.rec.track) p.rec.followStory = false; }
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.5;
    const g = this.game, h = g.state.hour;
    for (const { id, d, step } of this.active()) {
      if (!step || step.goal.type !== 'visit') continue;
      const G = step.goal;
      for (const p of g.players) {
        if (!p || p.loc !== 'world' || dist(p.pos.x, p.pos.z, G.at[0], G.at[1]) > G.r) continue;
        if (G.hours && !inHoursSafe(h, G.hours)) { if (!p._qWarn || p._qWarn !== id + this.Q[id].step) { p._qWarn = id + this.Q[id].step; g.toast(p, `Not yet – come back between ${fmt(G.hours[0])} and ${fmt(G.hours[1])}.`); } continue; }
        if (G.weather && !(G.weather === 'rain' ? g.weather.raining() : g.weather.foggy())) continue;
        if (G.find) { p.give(G.find, 1); g.toast(p, `Found: ${ITEMS[G.find].name}!`, 'big'); g.audio.sfx('discover', p.pos); }
        this.advance(id, p); break;
      }
    }
    if (this.world.kite) { const k = this.world.kite, tt = g.time; k.position.set(-46 + Math.sin(tt * 0.4) * 3, g.world.height(-46, -132) + 16 + Math.sin(tt * 0.9) * 1.2, -132 + Math.cos(tt * 0.3) * 2); k.rotation.z = Math.sin(tt * 0.7) * 0.25; }
  }
  /** Survey markers appear for Agnes's quest; kite and glow beds stay after completion. */
  refreshWorld() {
    const g = this.game, q = this.Q.agnes_markers;
    const want = q && !q.done;
    const pq = this.Q.pim_parcel, showParcel = pq && !pq.done && pq.step === 0;
    if (showParcel && !this.world.parcel) { const c = this.world.parcel = createProp('crate', { color: 'sand', label: 'teal' }); c.scale.setScalar(0.6); c.rotation.set(0.15, 0.7, 0.1); c.position.set(134.6, g.world.height(134.6, -53.2) - 0.02, -53.2); g.scene.add(c); }
    if (!showParcel && this.world.parcel) { g.scene.remove(this.world.parcel); this.world.parcel = null; }
    if (!want && this.world.markers && !(q && q.done)) { for (const m of this.world.markers) g.scene.remove(m); this.world.markers = null; }
    if (want && !this.world.markers) {
      this.world.markers = QUESTS.agnes_markers.steps.slice(0, 3).map((s) => { const m = new THREE.Group(); part(m, cyl(0.22, 0.3, 1.1, 10), M('stone', 'stone'), { p: [0, 0.55, 0] }); part(m, cyl(0.26, 0.26, 0.1, 14), M('brass'), { p: [0, 1.12, 0] }); part(m, sphere(0.08, 10, 8), glowM('glow', 'marker'), { p: [0, 1.2, 0] }); m.position.set(s.at[0], g.world.height(s.at[0], s.at[1]), s.at[1]); g.scene.add(m); return m; });
    }
  }
  unlock(what, quiet) {
    const g = this.game;
    if (what === 'kite' && !this.world.kite) {
      const k = this.world.kite = new THREE.Group();
      part(k, roundedBox(1.4, 1.8, 0.05, 0.1), M('enamel', 'terracotta'), { r: [0, 0, Math.PI / 4] });
      part(k, sphere(0.25, 12, 8), glowM('butter', 'kite'), { p: [0, 0, 0.12] });
      for (let i = 0; i < 4; i++) part(k, roundedBox(0.3, 0.12, 0.03, 0.03), M('enamel', i % 2 ? 'mustard' : 'teal'), { p: [0, -1.4 - i * 0.45, 0], r: [0, 0, i * 0.4] });
      g.scene.add(k);
    }
    if (what === 'glowbeds' && !this.world.beds) {
      this.world.beds = [];
      const cols = ['glow', 'butter', 'lilac'];
      for (const [x, z] of [[-26, 46], [-14, 58], [-28, 58], [-12, 46]]) {
        const bed = new THREE.Group(), r = mulberry(x * 7 + z);
        part(bed, cyl(2.3, 2.4, 0.18, 24), M('ceramic', 'clay'), { p: [0, 0.09, 0] });
        for (let i = 0; i < 22; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 2.0, h = 0.25 + r() * 0.35; part(bed, cyl(0.015, 0.02, h, 5), M('vegetation', 'fern'), { p: [Math.cos(a) * d, 0.18 + h / 2, Math.sin(a) * d], cast: false }); part(bed, sphere(0.09, 8, 6), glowM(cols[i % 3], 'bed' + (i % 3)), { p: [Math.cos(a) * d, 0.18 + h, Math.sin(a) * d], s: [1, 0.7, 1], cast: false }); }
        bed.position.set(x, g.world.height(x, z), z); g.scene.add(bed); this.world.beds.push(bed);
      }
    }
    if (what === 'markers' && this.world.markers) { /* markers stay as landmarks */ }
    if (!quiet && what === 'glowbeds') g.toast(null, '🌱 New glow beds are planted in the park.');
  }
}
function fmt(h) { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${(hh + 11) % 12 + 1}:${String(mm).padStart(2, '0')}${hh >= 12 ? 'pm' : 'am'}`; }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
