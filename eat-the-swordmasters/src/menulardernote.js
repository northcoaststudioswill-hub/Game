// What the larder writes down for itself, and what it can work out from what was written down before there was one. No DOM.
// led.lard: { v, met: { id: how many times you have stood in front of them }, fell: { id: falls }, quick: { id: seconds }, ph: { id: how much of
// them you have seen }, grown: { growth: 1 }, old: hunts before there was one, tune: { id: 1 }, seen: { scene: 1 } }. Nothing else in the game reads it.
import { MASTERS, ENDINGS } from './data.js';
import { isCoast } from './roaddata.js';
import { isUpper } from './upperdata.js';
import { isRival } from './widerivals.js';
import { isPassing } from './pacefolk.js';
import * as D from './deeds.js';
import { FUSIONS } from './forge.js';
import { CHAPTERS } from './tale.js';
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
export class Notes {
  // c: { led(), setLed(p), store }
  constructor(c) {
    this.c = c;
    this.now = null;
    this.q = {}; // seen, and not written down yet
    this.have = new Set(); // small ones that have been looked up already
    this.n = 0;
  }
  get L() {
    const l = obj(this.c.led().lard),
      L = { v: 1, old: l.old };
    for (const k of ['met', 'fell', 'quick', 'ph', 'tune', 'seen', 'grown', 'place']) L[k] = { ...obj(l[k]), ...this.q[k] };
    return L;
  }
  // something small, that can wait until there is something else to write down
  note(k, id) {
    if (!this.L[k][id]) (this.q[k] = this.q[k] || {})[id] = 1;
  }
  put(k, id, v) {
    const L = this.L;
    if (L[k][id] === v && !Object.keys(this.q).length) return;
    L[k][id] = v;
    // how many hunts there had been before anybody was writing this down
    L.old ??= D.get(this.c.led().deeds, 'hunt');
    this.q = {};
    this.c.setLed({ lard: L });
  }
  // everything that happens in a hunt of your own (main.js)
  event(v, sim) {
    // to look at the save is to read all of it, so in a fight it is only looked at when there is something new
    if ((v.k === 'clear' || v.k === 'dead') && (Object.keys(sim.p.mut).length !== this.n || Object.keys(this.q).length)) {
      const have = this.L.grown;
      this.n = Object.keys(sim.p.mut).length;
      for (const k in sim.p.mut) if (sim.p.mut[k] && !have[k]) (this.q.grown = this.q.grown || {})[k] = 1;
      const [k] = Object.keys(this.q);
      if (k) this.put(k, Object.keys(this.q[k])[0], 1);
    }
    const e = v.e,
      k = e && e.k;
    if (v.k === 'spawn') {
      if (e.shade || !k || (!e.master && this.have.has(k))) return;
      this.have.add(k);
      const n = this.L.met[k] || 0;
      if (e.master) (this.put('met', k, n + 1), (this.now = { k, t: sim.gt, id: e.id }));
      else if (!n) this.put('met', k, 1);
    } else if (v.k === 'phase' && e && e.master) this.put('ph', k, Math.max(this.L.ph[k] || 1, e.phase));
    else if (v.k === 'kneel' && this.now && e && e.id === this.now.id) {
      const t = Math.round((sim.gt - this.now.t) * 10) / 10,
        was = this.L.quick[k];
      if (!e.guest && (!was || t < was)) this.put('quick', k, t);
      this.now = null;
    } else if (v.k === 'dead') {
      const m = sim.enemies.find((q) => this.now && q.id === this.now.id && q.st !== 'dead');
      if (m) this.put('fell', m.k, (this.L.fell[m.k] || 0) + 1);
      this.now = null;
    }
  }
  // ---- what is known. All of these are true for a save from before there was a larder worth the name
  get all() {
    const d = this.c.led().deeds,
      r = obj((this.c.run && this.c.run()) || this.c.store.get().run),
      q = obj(r.deeds);
    return (k) => (D.isMax(k) ? Math.max(D.get(d, k), D.get(q, k)) : D.get(d, k) + (r.over ? 0 : D.get(q, k)));
  }
  ends() {
    return obj(this.c.store.get().ends);
  }
  met(k) {
    const l = this.c.led(),
      m = obj(l.m)[k];
    return !!(this.L.met[k] || (m && m.ate + m.spared) || this.all('kill_' + k) || (k === 'pell' && obj(l.pell).n) || (isRival(k) && obj(obj(obj(l.wide).riv)[k]).n) || (k === 'nobody' && this.ends().supper) || (k === 'rest' && this.ends().tide)); // prettier-ignore
  }
  // met where they live, and not only on their way through somebody else’s floor (pacefolk.js). Until then nobody says where that is
  there(k) {
    if (!isPassing(k)) return this.met(k);
    const l = this.c.led(),
      m = obj(l.m)[k];
    return !!((m && m.ate + m.spared) || (this.L.met[k] || 0) > (obj(obj(l.pacemet).met)[k] || 0));
  }
  // is there any reason to think that somebody is there at all? What has not even been hinted at is not in the list
  hinted(k) {
    const l = this.c.led();
    if (this.met(k)) return true;
    if (isCoast(k)) return obj(l.road).n > 0 || Object.keys(MASTERS).some((q) => isCoast(q) && this.there(q));
    if (isUpper(k)) return !!obj(l.upper).up;
    return !!MASTERS[k];
  }
  record(k) {
    const l = this.c.led(),
      r = obj(l.m)[k] || { ate: 0, spared: 0 },
      n = this.L;
    return {
      met: Math.max(n.met[k] || 0, r.ate + r.spared, this.all('master_' + k)),
      ate: r.ate,
      spared: r.spared,
      fell: n.fell[k] || 0,
      quick: n.quick[k] || 0,
      clean: this.all('clean_' + k),
      // how much of them there is that you know about
      ph: r.ate + r.spared || this.all('master_' + k) || (k === 'nobody' && this.ends().supper) || (k === 'rest' && this.ends().tide) ? 3 : n.ph[k] || 1, // prettier-ignore
    };
  }
  // m: a growth, from the table. Whoever has been up the stair a good deal has seen the ordinary ones
  grown(m) {
    const n = this.L.old ?? this.all('hunt');
    return !!(this.L.grown[m.id] || (n >= 6 && !m.wide) || FUSIONS.some((f) => f.of.includes(m.id) && this.all('fuse_' + f.id)));
  }
  // ---- pages and endings that have been told
  told(id) {
    const l = this.c.led(),
      e = this.ends(),
      t = obj(l.tale);
    if (this.L.seen[id]) return true;
    if (id === 'opening') return !!this.c.store.get().tutDone;
    if (ENDINGS[id]) return !!e[id];
    if (id === 'supper') return !!e.supper;
    if (id === 'descend') return !!obj(l.tide).open;
    if (id === 'andback') return !!e.tide;
    if (id === 'chairs') return obj(l.upper).up > 0;
    if (id.startsWith('up_')) return !!obj(obj(l.upper).ends)[id.slice(3)];
    if (id.startsWith('t_')) {
      const c = CHAPTERS.find((q) => q.id === id.slice(2)),
        w = c && (c.side ? obj(t.shut) : obj(t.open))[c.id];
      return c && c.id !== 'bite' && w != null && obj(t.pend).id !== c.id;
    }
    if (id.startsWith('p_')) return !!obj(obj(l.pellrun).told)[id.slice(2)];
    if (id.startsWith('pe_')) return !!obj(obj(l.pellrun).ends)[id.slice(3)];
    return false;
  }
}
