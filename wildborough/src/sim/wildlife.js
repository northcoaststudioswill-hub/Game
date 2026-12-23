// Wildlife: independent inhabitants with habitats, daily rhythms, trust, companionship and abilities.
// No capturing – creatures may follow you, live at the sanctuary, leave and come back with offspring.
import * as THREE from 'three';
import { SPECIES } from '../data/species.js';
import { createCreature } from '../gen/creature.js';
import { ZONES, PLOTS, DISCOVERIES } from '../world/layout.js';
import { ITEMS } from '../data/items.js';
import { M } from '../render/materials.js';
const YOUNG = new Set(['mossback', 'glasshorn', 'tidewalker', 'burrowling']);
import { rng, clamp, damp, dampAngle, wrapAngle, range, dist } from '../core/util.js';

const inHours = (h, [a, b]) => (a < b ? h >= a && h < b : h >= a || h < b);
export class Wildlife {
  constructor(game) {
    this.game = game; this.list = []; this.byId = {};
    const r = rng(311), kids = rng(977);
    const counts = { mossback: 2, driftwing: 2, burrowling: 2, glasshorn: 1, lantern: 2, tidewalker: 1, rustmite: 1 };
    for (const [sid, sp] of Object.entries(SPECIES)) {
      const zone = ZONES[sp.habitat];
      for (let gi = 0; gi < (counts[sid] || 1); gi++) {
        const n = Math.round(range(r, sp.groupSize[0], sp.groupSize[1]));
        const cx = zone[0] + (r() - 0.5) * zone[2], cz = zone[1] + (r() - 0.5) * zone[2];
        const herd = `${sid}_${gi}`, mums = [];
        for (let i = 0; i < n; i++) mums.push(this.spawn(sid, `${herd}_${i}`, cx + (r() - 0.5) * 8, cz + (r() - 0.5) * 8, { zone: [cx, cz, zone[2] * 0.6], herd }));
        // grazing herds have young: a little one that trots after its mother (own rng so the herds above don't move)
        if (YOUNG.has(sid) && kids() < 0.85) { const mum = mums[0], b = this.spawn(sid, `${herd}_young`, mum.pos.x + 1.2, mum.pos.z + 1, { zone: mum.zone, herd, scale: 0.5 }); b.mum = mum; b.young = true; }
      }
    }
    // the injured Glasshorn calf
    const calf = DISCOVERIES.find((d) => d.id === 'calf');
    this.spawn('glasshorn', 'calf', calf.x, calf.z, { zone: [calf.x, calf.z, 2], scale: 0.6, injured: true });
    this.companions = {};
    this.flowers = [];
  }
  spawn(sid, id, x, z, o = {}) {
    const sp = SPECIES[sid], g = this.game;
    const m = createCreature({ ...sp.look, seed: id.length * 7 + x | 0, size: (sp.look.size || 1) * (o.scale || 1) });
    g.scene.add(m.root);
    const c = { id, sid, sp, m, pos: new THREE.Vector3(x, g.world.height(x, z), z), yaw: Math.random() * 6.28, speed: 0, state: 'wander', t: Math.random() * 5, zone: o.zone, target: null, injured: !!o.injured, scale: o.scale || 1, baby: !!o.baby, loc: 'world', hp: 3, stun: 0, attackT: 0, visible: true };
    c.herd = o.herd || null;
    if (sp.float) c.alt = range(Math.random, sp.float[0], sp.float[1]);
    this.list.push(c); this.byId[id] = c;
    g.interactions.add({ id: 'cr_' + id, pos: () => (c.visible ? { x: c.pos.x, y: c.pos.y, z: c.pos.z } : null), r: sp.radius + 2.2, prio: 0.2, label: (p) => this.label(c, p), act: (p) => this.interact(c, p) });
    return c;
  }
  friendship(c) { return this.game.state.wildlife.friends[c.id] || 0; }
  isFriend(c) { return this.friendship(c) >= 3; }
  load() {
    const st = this.game.state.wildlife;
    for (const res of st.residents) { const c = this.byId[res.id] || (res.baby ? this.spawn(res.sid, res.id, PLOTS.habitat.x, PLOTS.habitat.z, { baby: true, scale: 0.55 }) : null); if (c) this.settle(c); }
    const calf = this.byId.calf; if (calf && this.game.state.flags.calfTreated) calf.injured = false;
  }
  save() { }
  settle(c) { const h = PLOTS.habitat; c.zone = [h.x, h.z, 6]; c.resident = true; c.injured = false; c.pos.set(h.x + (Math.random() - 0.5) * 4, this.game.world.height(h.x, h.z), h.z + (Math.random() - 0.5) * 4); }
  label(c, p) {
    if (!c.visible || c.sp.hostile) return null;
    const liked = c.sp.likes.find((i) => p.hasItem(i));
    if (c.injured) return p.hasItem('bandage') ? `Treat the calf (Herbal Wrap)` : 'Injured Glasshorn calf – needs a Herbal Wrap';
    if (c.id === 'calf' && !c.resident) return this.game.state.property.built.habitat ? 'Lead the calf home to the Habitat Pen' : 'The calf needs a safe home (build a Habitat Pen)';
    if (c.sp.rideable && this.isFriend(c)) return `Ride the ${c.sp.name}`;
    if (!this.isFriend(c) && liked) return `Offer ${ITEMS[liked].name} to the ${c.sp.name}`;
    if (this.isFriend(c)) return this.companions[p.slot] === c ? `Let the ${c.sp.name} go` : `Ask the ${c.sp.name} to come along`;
    return null;
  }
  interact(c, p) {
    const g = this.game, st = g.state.wildlife;
    if (c.injured) {
      if (!p.hasItem('bandage')) return;
      p.give('bandage', -1); c.injured = false; g.state.flags.calfTreated = true; c.m.update(0, { state: 'happy' });
      g.banner(p, 'The calf stands up', 'It\'s weak, but it trusts you now.'); g.share(p, `${p.name} treated the injured Glasshorn calf.`); g.bus.emit('calfTreated', p);
      return;
    }
    if (c.id === 'calf' && !c.resident) {
      if (!g.state.property.built.habitat) return;
      this.companions[p.slot] = c; c.following = p; g.toast(p, 'The calf follows you. Lead it to the Habitat Pen at Brightwater.'); return;
    }
    if (c.sp.rideable && this.isFriend(c)) return this.mount(c, p);
    const liked = c.sp.likes.find((i) => p.hasItem(i));
    if (!this.isFriend(c) && liked) {
      p.give(liked, -1); const wl = g.weather.mood(c.sid) === 'loves' || g.kitchen.has(p, 'wildfriend'); st.friends[c.id] = Math.min(3, (st.friends[c.id] || 0) + (wl ? 2 : 1) * (g.skills && g.skills.has(p, 'trusted') ? 2 : 1)); if (wl) g.toast(p, `The ${c.sp.name} is in a wonderful mood in this weather.`); if (g.herds && c.herd) g.herds.gain(c.herd, p, 1, true); if (g.petLife) g.petLife.jealous(p); c.happyT = 2; g.audio.sfx('creature', c.pos, c.sid);
      if (this.isFriend(c)) { g.banner(p, `A ${c.sp.name} trusts you`, c.sp.abilityText); g.share(p, `${p.name} befriended a ${c.sp.name}.`); p.rec.xp.explorer += 5; g.bus.emit('befriend', { p, c }); }
      else g.toast(p, `The ${c.sp.name} sniffs the ${ITEMS[liked].name}… (trust ${st.friends[c.id]}/3)`);
      return;
    }
    if (this.isFriend(c)) {
      if (this.companions[p.slot] === c) { this.companions[p.slot] = null; c.following = null; g.toast(p, `The ${c.sp.name} wanders back home.`); }
      else { const old = this.companions[p.slot]; if (old) old.following = null; this.companions[p.slot] = c; c.following = p; c.happyT = 1.5; g.toast(p, `The ${c.sp.name} comes along. ([up] to call it)`); g.audio.sfx('creature', c.pos, c.sid); }
    }
  }
  whistle(p) {
    const c = this.companions[p.slot]; this.game.audio.sfx('whistle', p.pos);
    if (c) { if (c.loc !== p.loc) { c.loc = p.loc; c.pos.copy(p.pos).add(new THREE.Vector3(1.5, 0, 1.5)); } c.happyT = 1; }
  }
  mount(c, p) {
    const seat = { node: c.m.parts.seat, seatY: 0.25, pose: 'ride', exit: [2.4, 0, 0] };
    const adapter = { isMount: true, creature: c, type: 'mount', seats: [seat], occ: [p], steer: 0, speed: 0, get yaw() { return c.yaw; } };
    c.mount = adapter; c.rider = p; p.mode = 'vehicle'; p.vehicle = { veh: adapter, seat: 0 }; p.anim.snap = true;
    this.game.toast(p, 'Riding! Tidewalkers wade through deep water. The island lies due south of the pier.');
  }
  dismount(p) {
    const c = p.vehicle.veh.creature; c.rider = null; c.mount = null; p.vehicle = null; p.mode = 'foot';
    const x = c.pos.x + Math.cos(c.yaw) * 2.5, z = c.pos.z - Math.sin(c.yaw) * 2.5;
    const y = this.game.world.height(x, z);
    p.teleport(x, Math.max(y, -0.9), z, 'world', c.yaw);
  }
  /** Nearest creature in view of a player (for the Field Lens). */
  inView(p, maxD = 20) {
    let best = null, bd = Infinity; const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
    for (const c of this.list) { if (!c.visible || c.loc !== p.loc) continue; const dx = c.pos.x - p.pos.x, dz = c.pos.z - p.pos.z, d = Math.hypot(dx, dz); if (d > maxD) continue; const dot = (dx * fx + dz * fz) / (d || 1); if (dot < 0.6) continue; if (d < bd) { bd = d; best = c; } }
    return best;
  }
  observe(p, c) {
    const st = this.game.state.wildlife, beh = this.behaviour(c);
    const obs = st.observed[c.sid] || (st.observed[c.sid] = {});
    if (obs[beh]) { this.game.toast(p, `Already noted: ${c.sp.name} ${beh}.`); return false; }
    obs[beh] = p.slot + 1; this.game.state.stats.photos++; p.rec.xp.explorer += 3;
    const n = Object.keys(obs).length;
    this.game.toast(p, `📷 Field note: ${c.sp.name} – ${beh} (${n}/${c.sp.observe.length})`, 'big');
    p.rec.journal.unshift({ day: this.game.state.day, text: `Observed a ${c.sp.name} ${beh}.` });
    this.game.bus.emit('observe', { p, c, beh, n });
    return true;
  }
  /** Spook one creature – and every non-friend of its kind close by, a beat later. */
  alarm(c, from) {
    c.flee = 2.5; c.fleeFrom = from.clone ? from.clone() : { x: from.x, z: from.z }; c.curious = null;
    for (const o of this.list) {
      if (o === c || o.sid !== c.sid || o.flee > 0 || o.following || o.resident || this.isFriend(o) || Math.hypot(o.pos.x - c.pos.x, o.pos.z - c.pos.z) > 8) continue;
      o.flee = 2.2 + Math.random() * 0.6; o.fleeFrom = c.fleeFrom; o.curious = null;
    }
  }
  /** Where each herd is (free, awake-or-asleep members in the wild), and whose turn it is to pick a bed. */
  herds(h) {
    const C = this.herdC || (this.herdC = {}); for (const k in C) { C[k].x = 0; C[k].z = 0; C[k].n = 0; }
    for (const c of this.list) { if (!c.herd || c.following || c.resident || c.rider || !c.visible) continue; const e = C[c.herd] || (C[c.herd] = { x: 0, z: 0, n: 0 }); e.x += c.pos.x; e.z += c.pos.z; e.n++; }
    for (const k in C) if (C[k].n) { C[k].x /= C[k].n; C[k].z /= C[k].n; }
  }
  herdSize(c) { const e = this.herdC && this.herdC[c.herd]; return e ? e.n : 1; }
  /** The herd's bed for tonight: chosen where they are when the first one gets sleepy; each member has its own place in the ring. */
  bed(c) {
    if (this.game.herds && this.game.weather && this.game.weather.mood(c.sid) === 'shelters' && inHours(this.game.state.hour, c.sp.active) && c.herd && !c.sp.float) { const s = this.game.herds.shelter(c); if (s) { if (!c.sheltT) c.bedded = false; c.sheltT = 1; return s; } } else c.sheltT = 0;
    if (!c.herd || c.sp.float || c.sp.hostile) return null;
    const B = this.beds || (this.beds = {}), day = this.game.state.day + (this.game.state.hour < 12 ? -1 : 0);
    let b = B[c.herd]; const e = this.herdC[c.herd];
    if (!b || b.day !== day) { if (!e || !e.n) return null; b = B[c.herd] = { day, x: e.x, z: e.z, k: 0, slots: {} }; for (const o of this.list) if (o.herd === c.herd) o.bedded = false; }
    if (!(c.id in b.slots)) b.slots[c.id] = b.k++;
    const i = b.slots[c.id], a = i * 2.39996, r = c.young ? 0.5 : (0.8 + c.sp.radius * 0.9) * (i ? 1 : 0.4);
    return { x: b.x + Math.sin(a) * r, z: b.z + Math.cos(a) * r, cx: b.x, cz: b.z };
  }
  mate(c) { let best = null, bd = 6; for (const o of this.list) { if (o === c || o.herd !== c.herd || !o.visible || o.following || o.flee > 0) continue; const d = dist(c.pos.x, c.pos.z, o.pos.x, o.pos.z); if (d < bd) { bd = d; best = o; } } return best; }
  /** Two herd-mates touch noses: both stop, face each other and look pleased for a moment. */
  nuzzle(a, b) {
    if (a.nuzzleT > 0 || b.nuzzleT > 0 || b.flee > 0 || b.state === 'sleep' || dist(a.pos.x, a.pos.z, b.pos.x, b.pos.z) > 6) return;
    const toward = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z);
    // walk the last bit together
    const mx = (a.pos.x + b.pos.x) / 2, mz = (a.pos.z + b.pos.z) / 2, gap = 0.45 + a.sp.radius * a.scale * 0.6;
    a.target = { x: mx - Math.sin(toward) * gap, z: mz - Math.cos(toward) * gap }; b.target = { x: mx + Math.sin(toward) * gap, z: mz + Math.cos(toward) * gap }; a.mode = b.mode = 'walk';
    a.thinkT = b.thinkT = 2.5; a.pendingNuzzle = b; b.pendingNuzzle = a;
  }
  nuzzleNow(a, b) {
    for (const [x, y] of [[a, b], [b, a]]) { x.nuzzleT = 1.8; x.pendingNuzzle = null; x.target = null; x.mode = 'idle'; x.thinkT = 2.5; x.yaw = Math.atan2(y.pos.x - x.pos.x, y.pos.z - x.pos.z); }
    if (this.game.players.some((p) => p && p.loc === 'world' && dist(p.pos.x, p.pos.z, a.pos.x, a.pos.z) < 14)) this.game.audio.sfx('creature', a.pos, a.sid);
  }
  behaviour(c) {
    if (c.alertT > 0 && c.state !== 'sleep') return 'watching you';
    const o = c.sp.observe; if (c.doing && !(c.flee > 0) && !(c.nuzzleT > 0) && !c.following) return c.doing;
    const wn = c.state !== 'sleep' && this.game.weather && this.game.weather.note(c.sid); if (wn) return wn;
    if (c.state === 'sleep') return c.bedded && this.herdSize(c) > 1 ? 'huddled up asleep' : o[1] || o[0];
    if (c.nuzzleT > 0) return c.young ? 'nuzzling its mother' : 'nuzzling a friend';
    if (c.young && c.mum && c.speed > 0.4) return 'trotting after its mother';
    if (c.state === 'eat' || c.state === 'dig') return o[0];
    if (c.happyT > 0 || c.resonating || c.state === 'gather') return o[2] || o[0];
    return c.speed > 0.4 ? o[0] : o[1] || o[0];
  }
  update(dt) {
    const g = this.game, H = g.world.height, h = g.state.hour;
    const players = g.players.filter(Boolean);
    this.herds(h);
    for (const c of this.list) {
      c.t += dt; if (c.nuzzleT > 0) c.nuzzleT -= dt;
      const mood = g.weather ? g.weather.mood(c.sid) : null;
      const active = (inHours(h, c.sp.active) || mood === 'loves' || c.resident || c.following) && !(mood === 'shelters' && !c.following);
      // visibility rules: nocturnal species vanish by day, rustmites only at night
      const show = (c.sid === 'lantern' || c.sid === 'rustmite') ? active && !c.calmed : true;
      c.visible = show;
      let near = Infinity, np = null;
      for (const p of players) { if (p.loc !== c.loc) continue; const d = Math.hypot(p.pos.x - c.pos.x, p.pos.z - c.pos.z); if (d < near) { near = d; np = p; } }
      if (!g.started) near = 50;
      c.m.root.visible = show && near < 140;
      if (!show || (near > 160 && !c.following && !c.rider)) continue;
      let goal = null, spd = 0, state = c.state;
      c.happyT = (c.happyT || 0) - dt;
      if (c.rider) { this.ride(c, dt); continue; }
      if (c.injured) { state = 'sleep'; }
      else if (c.sp.hostile) {
        if (c.stun > 0) { c.stun -= dt; state = 'idle'; if (c.stun <= 0 && c.hp <= 0) { c.calmed = true; } }
        else if (np && near < 14) { goal = np.pos; spd = c.sp.speed; state = 'walk'; c.attackT -= dt; if (near < 1.2 && c.attackT < 0) { c.attackT = 1.4; np.hurt(1, c.pos); } }
        else state = 'wander';
      } else if (c.following) {
        const f = c.following;
        if (c.id === 'calf' && dist(c.pos.x, c.pos.z, PLOTS.habitat.x, PLOTS.habitat.z) < 9) {
          c.following = null; this.companions[f.slot] = null; this.settle(c); g.state.wildlife.residents.push({ id: c.id, sid: c.sid });
          g.banner(f, 'The calf is safe', 'It joins the Brightwater sanctuary. Glasshorns ring near ancient machines…'); g.share(f, `The Glasshorn calf moved into the sanctuary.`); g.bus.emit('residentAdded', c);
        } else if (f.loc !== c.loc) { /* waits outside */ state = 'idle'; }
        else { const d = dist(c.pos.x, c.pos.z, f.pos.x, f.pos.z); if (d > 3.2) { goal = f.pos; spd = Math.min(c.sp.speed * 2.6, Math.max(f.speed + 0.5, c.sp.speed)); } if (d > 60) { c.pos.set(f.pos.x - 3, f.pos.y, f.pos.z - 3); } state = 'walk'; }
        this.ability(c, f, dt);
      } else if (!active) {
        // bedtime: the herd gathers at one spot and sleeps in a huddle
        const bed = this.bed(c);
        if (bed && !c.bedded) { goal = bed; spd = c.sp.speed * 0.7; state = 'walk'; if (dist(c.pos.x, c.pos.z, bed.x, bed.z) < 0.5 || (c.bedT = (c.bedT || 0) + dt) > 40) c.bedded = true; }
        else { state = 'sleep'; if (bed) c.yaw = dampAngle(c.yaw, Math.atan2(bed.cx - c.pos.x, bed.cz - c.pos.z) + Math.PI * 0.5, 2, dt); }
      }
      else {
        // flee from runners (walking is 4.7 with a keyboard, which has no slower walk: that only makes them look up) and from dogs at a run; the rest of the group takes the hint
        const friend = this.isFriend(c), shy = c.sp.shy > 0 && this.game.herds ? c.sp.shy * this.game.herds.ease(c, np) : c.sp.shy;
        if (!(c.flee > 0) && !friend && shy > 0) {
          let from = np && near < 4 + shy * 8 && np.speed > 5.3 ? np.pos : null;
          if (!from && g.pets) for (const p of g.pets.list) if (p.loc === 'world' && p.rec.look.kind === 'dog' && p.speed > 2.6 && Math.hypot(p.pos.x - c.pos.x, p.pos.z - c.pos.z) < 3 + shy * 6) { from = p.pos; break; }
          if (from) { this.alarm(c, from); if (np && from === np.pos && g.herds) g.herds.scared(c, np); }
        }
        // a stranger walking up: heads come up and they watch you (sneak – walk slowly – and they settle again)
        c.alertT = (c.alertT || 0) - dt;
        if (!(c.flee > 0) && !friend && shy > 0.25 && np && near < 5 + shy * 10 && np.speed > 1.3 && np.speed <= 5.3) c.alertT = 1.6;
        // stand still nearby and the bolder ones come and see what you are
        c.curCd = (c.curCd || 0) - dt;
        if (!(c.flee > 0) && !c.curious && c.curCd <= 0 && np && np.mode === 'foot' && near < 12 && near > 3 && (np.idleT || 0) > 4 && (shy < 0.5 || this.friendship(c) >= 1) && Math.random() < dt * 0.25) {
          const a = Math.atan2(c.pos.x - np.pos.x, c.pos.z - np.pos.z), r0 = 1.6 + c.sp.radius;
          c.curious = { x: np.pos.x + Math.sin(a) * r0, z: np.pos.z + Math.cos(a) * r0, p: np }; c.curCd = 90 + Math.random() * 60;
        }
        if (c.curious && (np !== c.curious.p || (np && (np.idleT || 0) < 0.3) || c.flee > 0)) { c.curious = null; }
        if (c.flee > 0) { c.flee -= dt; const ax = c.pos.x - c.fleeFrom.x, az = c.pos.z - c.fleeFrom.z, L = Math.hypot(ax, az) || 1; goal = { x: c.pos.x + ax / L * 5, z: c.pos.z + az / L * 5 }; spd = c.sp.speed * 2.2; state = 'walk'; }
        else {
          c.thinkT = (c.thinkT || 0) - dt;
          if (c.curious) {
            goal = c.curious; spd = c.sp.speed * 0.8; state = 'walk';
            if (dist(c.pos.x, c.pos.z, goal.x, goal.z) < 0.6) {
              const P = c.curious.p; c.curious = null; c.happyT = 2.5; c.yaw = Math.atan2(P.pos.x - c.pos.x, P.pos.z - c.pos.z); c.thinkT = 6; c.mode = 'idle';
              const D = this.metDay || (this.metDay = {}), k = c.sid + P.slot; if (D[k] !== g.state.day) { D[k] = g.state.day; g.toast(P, `🐾 A curious ${c.sp.name} wanders over to see you.`); g.audio.sfx('creature', c.pos, c.sid); }
            }
          } else if (c.alertT > 0) { state = 'idle'; goal = null; }
          else if (c.nuzzleT > 0) { state = 'happy'; goal = null; c.busy = true; }
          else if (c.young && g.herds && (c.fr = g.herds.frolic(c, dt))) { c.busy = true; goal = c.fr.goal; spd = c.fr.spd; state = 'walk'; }
          else if (c.young && c.mum && c.mum.visible && !c.mum.following && !c.mum.rider) { c.busy = true; // stay at mum's side; skip about now and then
            const M = c.mum, side = c.id.length % 2 ? 1 : -1, tx = M.pos.x + Math.cos(M.yaw) * side * 1.3 - Math.sin(M.yaw) * 0.6, tz = M.pos.z - Math.sin(M.yaw) * side * 1.3 - Math.cos(M.yaw) * 0.6;
            const dd = dist(c.pos.x, c.pos.z, tx, tz);
            if (dd > 0.5) { goal = { x: tx, z: tz }; spd = Math.max(M.speed * 1.1, c.sp.speed * Math.min(2.2, dd * 0.6)); state = 'walk'; } else { state = M.state === 'eat' ? 'eat' : M.state === 'sleep' ? 'sleep' : 'idle'; c.doing = M.doing === 'drinking at the pool' ? M.doing : null; }
            if (dd < 2 && Math.random() < dt * 0.04 && M.speed < 0.3) this.nuzzleNow(c, M);
            else if (dd < 3 && Math.random() < dt * 0.03) c.happyT = 1.2; // a skip
          }
          else if (c.thinkT < 0 && g.herds && g.herds.think(c)) { /* the herd's day: sim/herds.js */ }
          else if (c.thinkT < 0) { c.haste = 1; c.doing = null; c.thinkT = 4 + Math.random() * 8; const roll = Math.random(); const H0 = this.herdC[c.herd];
            if (roll < 0.45) { let a = Math.random() * 6.28, r = Math.random() * c.zone[2], bx = c.zone[0], bz = c.zone[1];
              if (H0 && H0.n > 1 && Math.random() < 0.6) { bx = H0.x; bz = H0.z; r = 1.5 + Math.random() * 3.5; } // drift with the herd
              c.target = { x: bx + Math.cos(a) * r, z: bz + Math.sin(a) * r }; c.mode = 'walk'; }
            else if (roll > 0.9 && H0 && H0.n > 1) { const mate = this.mate(c); if (mate) { this.nuzzle(c, mate); } } else c.mode = roll < 0.8 ? 'eat' : 'idle'; if (c.sid === 'burrowling' && roll > 0.8) c.mode = 'dig'; }
          if (c.curious || c.alertT > 0 || c.busy) { c.busy = false; }
          else if (c.mode === 'walk' && c.target) {
            goal = c.target; spd = c.sp.speed * (c.haste || 1); state = 'walk';
            const P = c.pendingNuzzle; if (P && dist(c.pos.x, c.pos.z, P.pos.x, P.pos.z) < 1.4 + c.sp.radius * c.scale) { this.nuzzleNow(c, P); goal = null; state = 'happy'; }
            else if (dist(c.pos.x, c.pos.z, c.target.x, c.target.z) < 1) { c.mode = 'eat'; if (P) c.pendingNuzzle = null; }
          }
          else state = c.mode || 'idle';
        }
      }
      if (c.happyT > 0) state = 'happy';
      c.state = state;
      // move
      if (goal) {
        const dx = goal.x - c.pos.x, dz = goal.z - c.pos.z, d = Math.hypot(dx, dz);
        if (d > 0.3) { c.yaw = dampAngle(c.yaw, Math.atan2(dx, dz), 4, dt); c.speed = damp(c.speed, spd, 3, dt); }
        else c.speed = damp(c.speed, 0, 6, dt);
      } else c.speed = damp(c.speed, 0, 4, dt);
      c.pos.x += Math.sin(c.yaw) * c.speed * dt; c.pos.z += Math.cos(c.yaw) * c.speed * dt;
      if (c.loc === 'world') {
        if (!c.sp.float) g.world.col.resolve(c.pos, c.sp.radius * c.scale, c.pos.y, 1, 'world');
        const gh = H(c.pos.x, c.pos.z);
        if (!c.sp.wades && !c.sp.float && gh < 0.2 && !c.following) { c.pos.x -= Math.sin(c.yaw) * c.speed * dt * 2; c.pos.z -= Math.cos(c.yaw) * c.speed * dt * 2; c.thinkT = 0; }
        const base = c.sp.wades ? Math.max(gh, -2.2) : Math.max(gh, c.following ? -0.9 : gh);
        c.pos.y = c.sp.float ? damp(c.pos.y, Math.max(gh, 0) + c.alt + (c.sid === 'lantern' && c.following ? -1 : 0), 2, dt) : base;
      } else c.pos.y = g.groundAt(c.pos.x, c.pos.z, c.pos.y + 1, c.loc) + (c.sp.float ? c.alt * 0.5 : 0);
      if (near < 70 || c.following) c.m.update(dt, { speed: c.speed, state: state === 'walk' ? 'walk' : state, look: np && (near < 8 || c.alertT > 0) ? wrapAngle(Math.atan2(np.pos.x - c.pos.x, np.pos.z - c.pos.z) - c.yaw) * (c.alertT > 0 ? 0.9 : 0.5) : 0, resonate: c.resonating });
      c.m.root.position.copy(c.pos); c.m.root.rotation.y = c.yaw;
    }
    // sanctuary offspring
    this.updateFlowers(dt);
  }
  ride(c, dt) {
    const p = c.rider, s = p.input, g = this.game;
    const steer = -s.mx, fwd = Math.max(s.my, s.gas);
    c.yaw += steer * 1.4 * dt;
    c.speed = damp(c.speed, fwd * 5.5, 2, dt);
    c.mount.steer = steer; c.mount.speed = c.speed;
    c.pos.x += Math.sin(c.yaw) * c.speed * dt; c.pos.z += Math.cos(c.yaw) * c.speed * dt;
    g.world.col.resolve(c.pos, 1.6, c.pos.y, 2, 'world');
    c.pos.y = Math.max(g.world.height(c.pos.x, c.pos.z), -2.0);
    c.m.update(dt, { speed: c.speed, state: c.speed > 0.2 ? 'walk' : 'idle' });
    c.m.root.position.copy(c.pos); c.m.root.rotation.y = c.yaw;
  }
  /** Companion abilities feed the other systems. */
  ability(c, p, dt) {
    const g = this.game;
    c.abT = (c.abT || 0) - dt;
    if (c.sid === 'mossback' && c.speed > 0.3 && c.abT < 0) { c.abT = 1.2; this.bloom(c.pos.x, c.pos.z); if (Math.random() < 0.08) { p.give('glowmoss'); g.toast(p, 'The Mossback left a tuft of Glowmoss for you.'); } }
    if (c.sid === 'burrowling' && c.abT < 0) {
      c.abT = 1;
      const grotto = DISCOVERIES.find((d) => d.id === 'grotto');
      if (!g.state.discovered.grotto && dist(c.pos.x, c.pos.z, grotto.x, grotto.z) < 14) {
        if (g.state.flags.burrowKnow) { c.happyT = 3; c.state = 'dig'; g.story.revealGrotto(p); }
        else if (!c.hinted) { c.hinted = true; g.toast(p, 'The Burrowling sniffs the ground eagerly… researching its habits might tell you why.'); }
      }
    }
    if (c.sid === 'glasshorn') {
      const fountain = { x: 6, z: 10 }, gate = { x: -132, z: -196 };
      c.resonating = dist(c.pos.x, c.pos.z, fountain.x, fountain.z) < 16 || dist(c.pos.x, c.pos.z, gate.x, gate.z) < 18;
      if (c.resonating && c.abT < 0) { c.abT = 3; g.audio.sfx('chime', c.pos); if (dist(c.pos.x, c.pos.z, fountain.x, fountain.z) < 16) g.story.clue('resonance', p); }
    }
  }
  bloom(x, z) {
    const g = this.game;
    if (this.flowers.length > 60) { const o = this.flowers.shift(); g.scene.remove(o.m); }
    const mats = this.flowerMats || (this.flowerMats = [M('ceramic', 'coral'), M('ceramic', 'butter'), M('ceramic', 'lilac')]);
    const m = new THREE.Mesh(this.flowerGeo || (this.flowerGeo = new THREE.SphereGeometry(0.12, 8, 6)), mats[Math.floor(Math.random() * 3)]);
    m.position.set(x + (Math.random() - 0.5) * 1.5, g.world.height(x, z) + 0.1, z + (Math.random() - 0.5) * 1.5); m.scale.setScalar(0.01);
    g.scene.add(m); this.flowers.push({ m, t: 0 });
  }
  updateFlowers(dt) { for (const f of this.flowers) { f.t += dt; f.m.scale.setScalar(Math.min(1, f.t * 2)); } }
  residentsBySpecies() { const out = {}; for (const r of this.game.state.wildlife.residents) out[r.sid] = (out[r.sid] || 0) + 1; return out; }
  /** Daily: befriended creatures may move into the sanctuary; residents may have offspring. */
  daily() {
    const g = this.game, st = g.state.wildlife;
    // seasonal migration: some herds move between two habitats every few days
    const MIGRATE = { driftwing: ['cliffs', 'highmeadow'], glasshorn: ['highmeadow', 'meadow'], lantern: ['forest', 'meadow'] };
    const phase = Math.floor(g.state.day / 3) % 2;
    for (const [sid, zones] of Object.entries(MIGRATE)) {
      const z = ZONES[zones[phase]]; let moved = false;
      for (const c of this.list) if (c.sid === sid && !c.resident && !c.following && !c.injured && c.id !== 'calf' && c.zone && c.homeZone !== zones[phase]) {
        const k = c.id.length % 5; c.zone = [z[0] + (k - 2) * 4, z[1] + (k % 3 - 1) * 4, z[2] * 0.6]; c.homeZone = zones[phase]; c.thinkT = 0; moved = true;
      }
      if (moved && g.state.day > 1) g.log(`${SPECIES[sid].name}s are migrating to the ${zones[phase].replace('highmeadow', 'high meadow')}.`);
    }
    if (!g.state.property.built.habitat) return;
    const cap = g.state.flags.climate ? 10 : 5;
    for (const c of this.list) {
      if (st.residents.length >= cap) break;
      if (this.isFriend(c) && !c.resident && !c.following && !c.sp.hostile && !c.sp.rideable && Math.random() < 0.35 && st.residents.filter((r) => r.sid === c.sid && !r.baby).length < 2) {
        st.residents.push({ id: c.id, sid: c.sid }); this.settle(c); g.log(`A ${c.sp.name} you befriended moved into the sanctuary.`); g.toast(null, `🏡 A ${c.sp.name} moved into the Brightwater sanctuary!`);
      }
    }
    const by = {}; for (const r of st.residents) if (!r.baby) by[r.sid] = (by[r.sid] || 0) + 1;
    for (const [sid, n] of Object.entries(by)) if (n >= 2 && Math.random() < 0.3 && st.residents.length < cap) {
      const id = `${sid}_baby_${st.offspring++}`; const c = this.spawn(sid, id, PLOTS.habitat.x, PLOTS.habitat.z, { baby: true, scale: 0.55 }); this.settle(c);
      st.residents.push({ id, sid, baby: true }); g.toast(null, `🥚 New arrival: a baby ${SPECIES[sid].name} at the sanctuary!`, 'big'); g.log(`A baby ${SPECIES[sid].name} was born at the sanctuary.`);
    }
  }
}
