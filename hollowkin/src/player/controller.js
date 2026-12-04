// Possession: the player inhabits one kin at a time. The kin's body, needs and memories are
// unchanged — only its decisions come from the player. On release it re-enters the AI immediately.
import { stepBody, faceToward, efficiency, gainXp, capacity, remember, relation, moveSpeed } from '../sim/creature.js';
import { releaseTask } from '../sim/ai.js';
import { STRUCT_DEFS, missingMaterial, materialsComplete } from '../sim/structures.js';
import { resonanceCompat } from '../sim/genome.js';
import { learn } from '../sim/collective.js';
import { RES } from '../config.js';
import { dist3, dist2 } from '../core/util.js';

export class PlayerController {
  constructor(sim) {
    this.sim = sim;
    this.c = null;
    this.intent = { mx: 0, mz: 0, sprint: false, dig: false, secrete: false, interact: false, aim: null, fwd: { x: 0, z: 1 } };
    this.context = null; // current contextual interaction (shown by the HUD)
    this.actT = 0;
    this.digRadius = 1.0;
    sim.controlFn = (c, dt) => this.step(c, dt);
  }
  possess(c) {
    if (this.c === c) return;
    if (this.c) this.release();
    if (!c || !c.alive) return;
    this.c = c;
    releaseTask(c);
    c.controlled = true; c.taskLabel = 'Inhabited';
    remember(this.sim, c, 'For a while my body moved by another will. It felt like the Signal, but closer.', 'inhabited', 0.6);
    this.sim.events.emit('possess', c);
  }
  release() {
    const c = this.c; if (!c) return;
    c.controlled = false; c.nextThink = this.sim.time; c.activity = 'idle'; c.actPoint = null;
    this.c = null;
    this.sim.events.emit('release', c);
  }
  // Called from the fixed simulation step for the controlled kin.
  step(c, dt) {
    const sim = this.sim, it = this.intent;
    if (!c.alive) return;
    const moving = Math.hypot(it.mx, it.mz) > 0.05;
    let speed = moveSpeed(c) * (it.sprint ? 1.55 : 1.1);
    c.actPoint = null;
    // ---- excavation (and the secretion counterpart)
    if (it.dig && !it.secrete) {
      const p = this.digPoint(c);
      if (p) {
        c.activity = 'dig'; c.actPoint = p;
        faceToward(c, p.x, p.z, dt, 5);
        sim.dig(c, p, this.digRadius, dt * 3.4 * efficiency(c, 'dig'));
        speed *= 0.25;
      }
    } else if (it.secrete) {
      const p = this.digPoint(c, true);
      if (p && c.carrying.includes('grit')) {
        c.activity = 'build'; c.actPoint = p;
        faceToward(c, p.x, p.z, dt, 5);
        sim.secrete(c, p, 0.85, dt * 3 * efficiency(c, 'weave'));
        speed *= 0.25;
      } else if (p && !this.warnedGrit) { this.warnedGrit = true; sim.events.emit('hint', 'Secreting resin needs grit in your lumen-sac. Take some from the Heartmound.'); }
    }
    // ---- contextual interaction (held)
    const ctx = this.findContext(c);
    this.context = ctx;
    if (it.interact && ctx && !moving) {
      this.actT += dt;
      ctx.run(dt, this.actT);
    } else {
      if (!it.interact) this.actT = 0;
      if (!c.actPoint) c.activity = moving ? (c.carrying.length ? 'carry' : 'walk') : 'idle';
    }
    stepBody(sim, c, it.mx, it.mz, speed, dt);
  }
  // The rock point the kin would work on: the aimed point if within reach, otherwise straight ahead.
  digPoint(c, air = false) {
    const it = this.intent;
    const head = { x: c.pos.x + Math.sin(c.heading) * 0.45, y: c.pos.y + 0.55, z: c.pos.z + Math.cos(c.heading) * 0.45 };
    if (it.aim && it.aim.hit) {
      const h = it.aim.hit;
      if (dist3(h, head) < 2.6) {
        const back = air ? 0.35 : -0.25; // just inside the rock (dig) or just outside it (secrete)
        return { x: h.x + it.aim.dir.x * -back, y: h.y + it.aim.dir.y * -back, z: h.z + it.aim.dir.z * -back };
      }
    }
    const f = it.fwd;
    const ray = this.sim.field.raycast(head.x, head.y, head.z, f.x, Math.max(-0.6, Math.min(0.6, it.aim?.dir?.y || 0)), f.z, 1.8, 0.1);
    if (ray) return air ? { x: ray.x - f.x * 0.35, y: ray.y, z: ray.z - f.z * 0.35 } : { x: ray.x + f.x * 0.25, y: ray.y, z: ray.z + f.z * 0.25 };
    return null;
  }

  findContext(c) {
    const sim = this.sim;
    const near = (p, r) => dist3(p, c.pos) < r;
    // carried goods → wherever they are useful
    if (c.carrying.length) {
      for (const s of sim.structures) {
        if (!near(s, STRUCT_DEFS[s.type].radius + 1.8)) continue;
        const usable = c.carrying.some((t) => (s.state === 'site' && (missingMaterial(s)[t] || 0) > 0) || (s.state === 'mature' && (s.type === 'heartmound' || (s.type === 'maw' && (t === 'marrow' || t === 'fungus')) || (s.type === 'brood' && t === 'nectar'))));
        if (usable) return { label: `Deliver to the ${STRUCT_DEFS[s.type].name}`, key: 'deliver', target: s, run: (dt, t) => { c.activity = 'build'; c.actPoint = s; faceToward(c, s.x, s.z, dt); if (t > 0.6) { const n = sim.deliver(c, s); c.stats.hauled += n; gainXp(c, 'haul', n * 0.6); this.actT = -0.4; } } };
      }
    }
    // loose items
    if (c.carrying.length < capacity(c)) {
      let best = null, bd = 1.7;
      for (const it of sim.items) { const d = dist3(it, c.pos); if (d < bd && !it.reservedBy) { bd = d; best = it; } }
      if (best) return { label: `Take ${RES[best.type].name}`, key: 'take', target: best, run: (dt, t) => { c.activity = 'gather'; c.actPoint = best; if (t > 0.45 && sim.items.includes(best)) { sim.pickUp(c, best); this.actT = 0; } } };
    }
    // the creature's own needs
    for (const s of sim.structures) {
      if (s.state !== 'mature' || !near(s, STRUCT_DEFS[s.type].radius + 1.8)) continue;
      const store = s.store;
      const food = (store.nectar || 0) > 0 ? 'nectar' : s.type === 'heartmound' && (store.fungus || 0) > 0 ? 'fungus' : s.type === 'heartmound' && (store.marrow || 0) > 0 ? 'marrow' : null;
      if (food && c.needs.charge < 0.92) return { label: `Feed on ${RES[food].name}`, key: 'feed', target: s, run: (dt, t) => { c.activity = 'feed'; c.actPoint = s; if (t > 2.2) { if (store[food] > 0) { store[food]--; c.needs.charge = Math.min(1, c.needs.charge + (food === 'nectar' ? 0.55 : food === 'fungus' ? 0.3 : 0.18)); } this.actT = 0; } } };
      if (s.type === 'cocoon' && c.needs.integrity < 0.98) return { label: 'Rest in the Mending Cocoon', key: 'mend', target: s, run: (dt) => { c.activity = 'regen'; c.needs.integrity = Math.min(1, c.needs.integrity + dt * 0.035); } };
      if (s.type !== 'heartmound' && s.vitality < 0.9) return { label: `Tend the ${STRUCT_DEFS[s.type].name}`, key: 'tend', target: s, run: (dt) => { c.activity = 'build'; c.actPoint = s; s.vitality = Math.min(1, s.vitality + dt * 0.1 * efficiency(c, 'tend')); gainXp(c, 'tend', dt * 0.12); } };
      if (s.type === 'heartmound' && !c.carrying.length && (store.grit || 0) > 0) return { label: 'Draw grit for secreting', key: 'grit', target: s, run: (dt, t) => { c.activity = 'gather'; c.actPoint = s; if (t > 0.6) { const n = Math.min(capacity(c), store.grit); store.grit -= n; for (let i = 0; i < n; i++) c.carrying.push('grit'); this.actT = -1; } } };
    }
    for (const s of sim.structures) {
      if (s.state !== 'site' || !near(s, STRUCT_DEFS[s.type].radius + 1.8)) continue;
      if (materialsComplete(s)) return { label: `Cultivate the ${STRUCT_DEFS[s.type].name}`, key: 'grow', target: s, run: (dt) => { c.activity = 'build'; c.actPoint = s; if (!s.builtBy.includes(c.id)) s.builtBy.push(c.id); s.growth = Math.min(1, s.growth + dt * efficiency(c, 'weave') * 1.2 / STRUCT_DEFS[s.type].growWork); gainXp(c, 'weave', dt * 0.15); if (s.growth >= 1 && s.state !== 'mature') sim.matureStructure(s); } };
      const miss = Object.keys(missingMaterial(s));
      return { label: `Needs ${miss.map((k) => RES[k].name).join(', ')}`, key: 'info', target: s, run: () => {} };
    }
    for (const p of sim.pools) if (dist2(p, c.pos) < p.r + 1.6 && Math.abs(p.y - c.pos.y) < 2 && c.needs.saturation < 0.98) return { label: 'Saturate membranes', key: 'drink', target: p, run: (dt) => { c.activity = 'drink'; c.actPoint = p.center; c.needs.saturation = Math.min(1, c.needs.saturation + dt * 0.22); } };
    for (const fl of sim.flora) if (fl.amount >= 1 && near(fl, 1.7)) return { label: c.carrying.length < capacity(c) ? 'Harvest lantern mat' : 'Graze on lantern mat', key: 'harvest', target: fl, run: (dt, t) => {
      c.activity = 'gather'; c.actPoint = fl;
      if (t > 1.6) { fl.amount--; fl.regrow = 0; if (c.carrying.length < capacity(c) && c.needs.charge > 0.5) c.carrying.push('fungus'); else c.needs.charge = Math.min(1, c.needs.charge + 0.28); sim.events.emit('harvest', { c, fl }); this.actT = 0; }
    } };
    let other = null, od = 2.4;
    for (const o of sim.creatures) { if (o === c || !o.alive) continue; const d = dist3(o.pos, c.pos); if (d < od) { od = d; other = o; } }
    if (other) return { label: `Commune with ${other.name}`, key: 'commune', target: other, run: (dt, t) => {
      c.activity = 'commune'; c.actPoint = null; c.lookPoint = other.pos; faceToward(c, other.pos.x, other.pos.z, dt);
      const compat = resonanceCompat(c.genome, other.genome);
      c.needs.coherence = Math.min(1, c.needs.coherence + dt * 0.07); other.needs.coherence = Math.min(1, other.needs.coherence + dt * 0.04);
      other.lookPoint = c.pos; other.emote = 'commune'; other.emoteT = 0.4;
      const r = relation(c, other.id), r2 = relation(other, c.id);
      r.res = Math.max(-1, Math.min(1, r.res + dt * 0.02 * compat)); r2.res = Math.max(-1, Math.min(1, r2.res + dt * 0.02 * compat));
      if (t > 5 && !this.communeNoted) { this.communeNoted = true; c.stats.communed++; sim.events.emit('communed', { c, other, compat }); }
    } };
    if ((sim.colonyKnowledge.includes('sleeper') || c.knowledge.includes('sleeper')) && dist3(c.pos, sim.signalStand) < 4.5) return { label: 'Listen to the Sleeper', key: 'interpret', target: sim.signalStand, run: (dt, t) => {
      c.activity = 'interpret'; c.actPoint = sim.layout.signal;
      sim.insight += dt * 0.1 * efficiency(c, 'interpret'); gainXp(c, 'interpret', dt * 0.2);
      if (t > 6) { sim.onInsight(c); this.actT = 0; }
    } };
    return null;
  }

  // Player designation helpers (third-person): mark rock to be dug, or a passage to be sealed.
  designateAt(aim, radius, kind = 'dig') {
    if (!aim || !aim.hit) return null;
    const h = aim.hit, d = aim.dir;
    const into = kind === 'dig' ? radius * 0.55 : -radius * 0.2;
    return this.sim.designate(kind, { x: h.x + d.x * into, y: h.y + d.y * into, z: h.z + d.z * into }, null, radius, 4);
  }
  designateTunnel(aim, radius = 1.15) {
    const c = this.c; if (!c || !aim || !aim.hit) return null;
    const a = { x: c.pos.x + Math.sin(c.heading) * 0.8, y: c.pos.y + radius * 0.85, z: c.pos.z + Math.cos(c.heading) * 0.8 };
    const h = aim.hit; const d = aim.dir;
    const b = { x: h.x + d.x * 2.5, y: Math.max(h.y + d.y * 2.5, c.pos.y + radius * 0.5 + (h.y - c.pos.y) * 0.8), z: h.z + d.z * 2.5 };
    return this.sim.designate('dig', a, b, radius, 4);
  }
}
