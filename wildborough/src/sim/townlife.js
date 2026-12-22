// Town life: what residents do with their free time. While strolling or sitting out, a resident now picks
// something nearby to do: sit on a public bench, watch the fountain, look in a shop window or read a notice
// board. Each place has slots, so nobody stands inside anyone else, and a seat a player is using is left alone.
// When it rains, anyone outdoors heads for the nearest shop awning and waits it out, then carries on.
// Any other system that takes a resident over (an event, the market, onlookers, a schedule change) wins: the
// resident simply drops what they were doing.
import { BUILDINGS, PROPS } from '../world/layout.js';
import { firstName } from '../core/names.js';

const FREE_ACTS = new Set(['stroll', 'sit']);
const RANGE = 32;

export class TownLife {
  constructor(game) { this.game = game; this.t = 0; this.scanT = 0; this.spots = null; this.busy = new Map(); this.built = new Set(); }
  // ---------------------------------------------------------------- things players built
  /** Benches, picnic tables, telescopes, wishing wells and birdbaths you put up become places residents go too. */
  addBuilt(it) { this.built.add(it); if (this.spots) this.spots.push(...this.builtSpots(it)); }
  removeBuilt(it) {
    this.built.delete(it); if (!this.spots) return;
    for (const [s, n] of [...this.busy]) if (s.it === it) this.stop(n, true);
    let before = 0; this.spots.forEach((s, i) => { if (s.it === it && i < this.probeI) before++; });
    this.spots = this.spots.filter((s) => s.it !== it); this.probeI = Math.max(0, (this.probeI || 0) - before);
  }
  builtSpots(it) {
    const t = it.rec.t, { x, z } = it.rec, S = [], base = { it, built: !it.pub }; // the valley's own tables are nobody's to thank for
    if ((t === 'bench' || t === 'picnicTable' || t === 'hammock') && it.seats) for (const st of it.seats) {
      const out = Math.sign(st.out || 1) * Math.max(0.7, Math.abs(st.out || 0.9));
      S.push({ ...base, kind: 'bench', x: st.x + Math.sin(st.rot) * out, z: st.z + Math.cos(st.rot) * out, seat: st, yaw: st.rot, dur: [16, 36] });
    }
    const ring = (kind, r, nSp, dur) => { for (let i = 0; i < nSp; i++) { const a = it.rec.rot + Math.PI + i * (Math.PI * 2 / nSp); S.push({ ...base, kind, x: x + Math.sin(a) * r, z: z + Math.cos(a) * r, yaw: a + Math.PI, dur }); } };
    if (t === 'telescope') ring('telescope', 0.95, 1, [8, 14]);
    if (t === 'produceStall') { const r = it.rec.rot, c = Math.cos(r), s = Math.sin(r); for (const lx of [-0.7, 0.7]) S.push({ ...base, kind: 'stall', x: x + lx * c + 1.45 * s, z: z - lx * s + 1.45 * c, yaw: r + Math.PI, dur: [4, 8], ok: () => this.game.yard && this.game.yard.stockCount(it) > 0 }); }
    if (t === 'wishingWell') ring('well', 1.35, 2, [6, 10]);
    if (t === 'birdbath') ring('birdbath', 1.5, 2, [8, 16]);
    return S;
  }
  /** Someone used a thing you built: now and then they say thanks, once a day per piece. */
  thank(n, s) {
    const g = this.game, it = s.it, day = g.state.day; if (!it || it.thanked === day) return;
    const near = g.players.filter((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - s.x, p.pos.z - s.z) < 25); if (!near.length) return;
    it.thanked = day;
    const owner = g.players.find((p) => p && p.slot === it.rec.by) || near[0], here = near.includes(owner), t = it.rec.t;
    const what = { bench: 'bench', picnicTable: 'picnic table', telescope: 'telescope', wishingWell: 'wishing well', birdbath: 'birdbath', hammock: 'hammock' }[t] || 'spot';
    const line = !here ? `Tell ${owner.name} thanks for the ${what}. I love it.` : { bench: `Lovely bench, ${owner.name}. Just what this spot needed.`, picnicTable: `Thank you for the picnic table, ${owner.name}!`, telescope: `I could see the mill from here! Thanks, ${owner.name}.`, wishingWell: `Made a wish at your well, ${owner.name}. Can't tell you what.`, birdbath: `Two finches had a bath while I watched. Thanks for that, ${owner.name}.`, hammock: `I nearly fell asleep in your hammock, ${owner.name}. Bliss.` }[t] || `Thanks for this, ${owner.name}.`;
    if (g.reactions) g.reactions.say(n, line, 4); else g.toast(near[0], `${firstName(n)}: ${line}`);
    g.npcs.befriend(n.id, owner.slot, 0.12); g.npcs.remember(n.id, `enjoyed the ${what} ${owner.name} put up`);
  }
  build() {
    const g = this.game, W = g.world, H = W.height, S = [];
    const free = (x, z) => !W.col.resolve({ x, z }, 0.4, H(x, z), 1.5, 'world');
    // public benches (two places each); the bench collider stays, residents are placed on the seat directly
    if (g.cozy) for (const b of g.cozy.benches) for (const s of b.solo ? [0] : [-1, 1]) { // a deck chair holds one
      const ax = Math.cos(b.rot) * 0.45 * s, az = -Math.sin(b.rot) * 0.45 * s;
      S.push({ kind: 'bench', b, x: b.x + Math.sin(b.rot) * 0.95 + ax, z: b.z + Math.cos(b.rot) * 0.95 + az, seat: { x: b.x + Math.sin(b.rot) * 0.1 + ax, z: b.z + Math.cos(b.rot) * 0.1 + az, y: b.y }, yaw: b.rot, dur: [18, 40] });
    }
    // round the fountain, facing the water
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = 6 + Math.sin(a) * 4.3, z = 10 + Math.cos(a) * 4.3; if (free(x, z)) S.push({ kind: 'fountain', x, z, yaw: a + Math.PI, dur: [8, 16] }); }
    // shop windows, and the awnings above them for when it rains
    for (const B of BUILDINGS) {
      if (!B.cfg || !B.cfg.awning) continue;
      const fx = Math.sin(B.rot), fz = Math.cos(B.rot), rx = Math.cos(B.rot), rz = -Math.sin(B.rot), d0 = (B.cfg.d || 7) / 2;
      for (const o of [-(B.cfg.w || 8) / 4, (B.cfg.w || 8) / 4, -1.4, 1.4]) for (const dd of [0.9, 1.3]) {
        const x = B.x + fx * (d0 + dd) + rx * o, z = B.z + fz * (d0 + dd) + rz * o;
        if (!free(x, z) || S.some((s) => Math.hypot(s.x - x, s.z - z) < 1.1)) continue;
        S.push({ kind: Math.abs(o) > 1.5 ? 'window' : 'shelter', x, z, yaw: B.rot + Math.PI, dur: [6, 11], name: B.name });
        S.push({ kind: 'shelter', x, z, yaw: B.rot, dur: [0, 0], name: B.name }); // the same spot, facing out at the rain
        break;
      }
    }
    // notice boards: Help Wanted, the town projects board, the hall board
    for (const [bx, bz, yaw] of [[17.6, 13.1, Math.atan2(6 - 17.6, 10 - 13.1)], [9, -25, -0.15], [-8, -22, 0.1]]) {
      for (const s of [-0.5, 0.5]) { const x = bx + Math.sin(yaw) * 1.5 + Math.cos(yaw) * s, z = bz + Math.cos(yaw) * 1.5 - Math.sin(yaw) * s; if (free(x, z)) S.push({ kind: 'board', x, z, yaw: yaw + Math.PI, dur: [6, 10] }); }
    }
    // the valley's own lookout telescopes and birdbaths: somewhere to pause on a walk
    for (const [t, x, z, rot] of PROPS) {
      if (t === 'telescope') S.push({ kind: 'telescope', x: x - Math.sin(rot) * 0.95, z: z - Math.cos(rot) * 0.95, yaw: rot, dur: [8, 14] });
      if (t === 'birdbath') for (const a of [0.6, 0.6 + Math.PI]) S.push({ kind: 'birdbath', x: x + Math.sin(a) * 1.5, z: z + Math.cos(a) * 1.5, yaw: a + Math.PI, dur: [8, 16] });
    }
    this.spots = S;
    for (const it of this.built) S.push(...this.builtSpots(it));
  }
  raining() { const w = this.game.weather; return !!(w && w.now && w.now.rain > 0.35); }
  eligible(n) {
    const g = this.game;
    return n.visible && n.loc === 'world' && !n.away && !n.companion && !n.eventDest && !n.talkingTo && !n.chatWith && !n.job && n.lod < 2 && n.entry && FREE_ACTS.has(n.entry[2]) && !(g.npcs.rec(n.id).employer);
  }
  /** A spot nobody (resident or player) is using. */
  taken(s) {
    if (this.busy.has(s)) return true;
    for (const o of this.busy.keys()) if (Math.hypot(o.x - s.x, o.z - s.z) < 0.6) return true; // a window spot and its shelter twin
    for (const p of this.game.players) if (p && p.loc === 'world' && Math.hypot(p.pos.x - (s.seat || s).x, p.pos.z - (s.seat || s).z) < 0.9) return true;
    return false;
  }
  /** Walk a pretend resident to a spot from five directions with the same steering residents use. Run once per spot
   *  (a couple a frame) so places boxed in by tables, stalls and awnings are never offered. */
  probe(s) {
    const W = this.game.world, C = W.col, H = W.height, tgt = s, ok = [];
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + 0.3; let sx = tgt.x + Math.sin(a) * 7, sz = tgt.z + Math.cos(a) * 7;
      const p = { x: sx, z: sz, y: 0 }; p.y = Math.max(H(sx, sz), C.topAt(sx, sz, 20, 'world'));
      if (C.resolve({ x: sx, z: sz }, 0.4, p.y, 1.5, 'world')) { ok.push(null); continue; }
      let det = null, navT = 0, done = false;
      for (let i = 0; i < 260 && !done; i++) {
        navT -= 0.1; if (navT < 0 || (det && Math.hypot(det.x - p.x, det.z - p.z) < 0.9)) { navT = 0.7; det = C.detour(p.x, p.z, tgt.x, tgt.z, 'world'); }
        const gd = Math.hypot(tgt.x - p.x, tgt.z - p.z); if (gd < 0.75) { done = true; break; }
        const tx = det && gd > 0.6 ? det.x : tgt.x, tz = det && gd > 0.6 ? det.z : tgt.z, L = Math.hypot(tx - p.x, tz - p.z) || 1;
        p.x += (tx - p.x) / L * 0.14; p.z += (tz - p.z) / L * 0.14;
        C.resolve(p, 0.35, p.y, 1.7, 'world'); p.y = Math.max(H(p.x, p.z), C.topAt(p.x, p.z, p.y + 0.5, 'world'));
      }
      ok.push(done);
    }
    const tried = ok.filter((x) => x !== null), good = tried.filter(Boolean).length;
    s.probed = true; s.reach = tried.length ? good >= Math.min(2, tried.length) : false;
    return s.reach;
  }
  pick(n, kinds, builtOnly) {
    const c = n.dest && n.dest.wander ? n.dest : n.pos;
    const ok = this.spots.filter((s) => (!builtOnly || s.built) && kinds.includes(s.kind) && (!s.ok || s.ok()) && s.probed && s.reach && !((s.bad || 0) >= 2) && !this.taken(s) && Math.hypot(s.x - c.x, s.z - c.z) < RANGE && !(n.lastSpot === s));
    if (!ok.length) return null;
    if (kinds[0] === 'shelter') return ok.sort((a, b) => Math.hypot(a.x - n.pos.x, a.z - n.pos.z) - Math.hypot(b.x - n.pos.x, b.z - n.pos.z))[0];
    return ok[Math.floor(Math.random() * ok.length)];
  }
  start(n, s) {
    const d = { x: s.x, z: s.z, loc: 'world', faceYaw: s.yaw, poi: true };
    n.poi = { s, d, entry: n.entry, phase: 'go', t: 0, dur: s.dur[0] + Math.random() * (s.dur[1] - s.dur[0]), prevDest: n.dest, actT: 1 + Math.random() * 2 };
    n.dest = d; n.wpt = null; this.busy.set(s, n);
  }
  stop(n, restore = true) {
    const P = n.poi; if (!P) return; n.poi = null; this.busy.delete(P.s); n.lastSpot = P.s; n.poiCd = this.t + 12 + Math.random() * 20;
    if (P.s.built && P.s.kind !== 'stall' && P.phase === 'do' && P.t > 5) this.thank(n, P.s);
    if (n.activity === 'sit' && P.s.kind === 'bench') { // stand up off the seat, in front of the bench
      n.pos.set(P.s.x, this.game.world.height(P.s.x, P.s.z), P.s.z);
    }
    if (n.entry) n.activity = n.entry[2];
    if (restore && n.dest === P.d || (restore && P.phase === 'do' && P.s.kind === 'bench')) n.dest = this.game.npcs.destination(n, n.entry);
  }
  // ---------------------------------------------------------------- residents and pets
  /** Residents stop to fuss over pets they pass; friendly dogs bound up, cats decide for themselves.
   *  Dogs with energy to spare also go after the plaza pigeons now and then. */
  petsAndPeople(dt) {
    const g = this.game, PE = g.pets; if (!PE) return;
    for (const p of PE.list) {
      if (p.chaseT > 0) p.chaseT -= dt;
      p.metT = (p.metT || 0) - dt;
      if (p.metT > 0 || p.loc !== 'world' || !p.view || !p.view.root.visible || p.goal || p.task || p.settle || p.agil || p.show || p.loot) continue;
      p.metT = 0.8;
      const r = p.rec, cat = r.look.kind === 'cat', o = g.players[p.leader !== undefined ? p.leader : r.owner] || g.players[0];
      const N = r.needs || {}, traits = r.traits || [], has = (t) => traits.includes(t);
      // someone stood nearby (on a bench, by the fountain, chatting): go and say hello
      const n = g.npcs.list.find((q) => q.visible && q.loc === 'world' && q.lod === 0 && q.speed < 0.3 && !q.talkingTo && (q.petCd || 0) < this.t && Math.hypot(q.pos.x - p.pos.x, q.pos.z - p.pos.z) < 6);
      if (n && Math.random() < (cat ? (has('cuddly') || has('social') ? 0.35 : 0.12) : has('timid') ? 0.12 : has('social') ? 0.7 : 0.45)) {
        n.petCd = this.t + 50 + Math.random() * 40; p.metT = 25;
        const yaw = Math.atan2(n.pos.x - p.pos.x, n.pos.z - p.pos.z);
        p.goal = { x: n.pos.x - Math.sin(yaw) * 0.7, z: n.pos.z - Math.cos(yaw) * 0.7, then: cat ? 'nuzzle' : 'jumpup', hold: 1.8, spd: cat ? 2 : 3 };
        setTimeout(() => {
          if (Math.hypot(n.pos.x - p.pos.x, n.pos.z - p.pos.z) > 1.8 || n.talkingTo) return;
          n.yaw = Math.atan2(p.pos.x - n.pos.x, p.pos.z - n.pos.z);
          try { n.anim.play('interact', 1.4); n.ch.face.expression = 'happy'; n.exprT = 2; } catch (e) { /* no anim */ }
          N.love = Math.min(1, (N.love || 0) + 0.05); N.fun = Math.min(1, (N.fun || 0) + 0.04);
          const first = firstName(n);
          if (o && Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) < 18 && PE.daily(r, 'met' + n.id, o.slot)) {
            g.npcs.befriend(n.id, o.slot, 0.15);
            g.toast(o, cat ? `🐈 ${r.name} winds round ${first}'s ankles. ${first} is charmed.` : `🐕 ${first} gives ${r.name} a scratch behind the ears.`);
          }
        }, cat ? 2600 : 1800);
        continue;
      }
      // dogs and the pigeons: an age-old game
      if (!cat && g.life && g.life.groups && (N.energy === undefined || N.energy > 0.35) && !(o && o.emote) && Math.random() < (has('playful') || has('mischievous') ? 0.12 : has('lazy') ? 0.02 : 0.05)) {
        const grp = g.life.groups.find((q) => q.state !== 'away' && Math.hypot(q.roost[0] - p.pos.x, q.roost[1] - p.pos.z) < q.roost[2] + 8);
        if (grp) {
          const b = grp.birds.find((x) => x.mode === 'ground') || { pos: { x: grp.roost[0], z: grp.roost[1] } };
          p.goal = { x: b.pos.x, z: b.pos.z, then: 'bark', hold: 1.2, spd: 4.6 }; p.chaseT = 3.5; p.metT = 30;
          PE.voice('dog', p.pos, 0.6);
          if (o && PE.daily(r, 'chase', o.slot) && Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) < 25) g.toast(o, `🐕 ${r.name} sends the ${grp.kind === 'gull' ? 'gulls' : grp.kind === 'pigeon' ? 'pigeons' : 'sparrows'} flapping!`);
        }
      }
    }
  }
  update(dt) {
    const g = this.game; if (!g.npcs) return; this.t += dt;
    this.petsAndPeople(dt);
    if (!this.spots) { this.build(); this.probeI = 0; }
    for (let k = 0; k < 2 && this.probeI < this.spots.length; k++) this.probe(this.spots[this.probeI++]);
    const wet = this.raining();
    this.scanT -= dt;
    const scan = this.scanT <= 0; if (scan) this.scanT = 0.6;
    for (const n of g.npcs.list) {
      const P = n.poi;
      if (P) {
        // somebody else took this resident over: let go quietly
        const seated = P.phase === 'do' && P.s.kind === 'bench';
        if (n.entry !== P.entry || n.eventDest || n.companion || n.away || !n.visible || n.loc !== 'world' || (!seated && n.dest !== P.d) || (seated && n.dest)) { this.stop(n, false); continue; }
        // stopped on the way for a chat, a word with a player or a goodbye: that isn't being stuck, so the clock that
        // gives up on unreachable spots waits too (otherwise a long natter marked a perfectly good bench as bad)
        const held = P.phase === 'go' && (n.chatWith || n.talkingTo || n.waitT > 0);
        if (held) continue;
        P.t += dt;
        if (P.phase === 'go') {
          if (P.s.seat && this.game.players.some((p) => p && p.loc === 'world' && Math.hypot(p.pos.x - P.s.seat.x, p.pos.z - P.s.seat.z) < 0.6)) { this.stop(n); continue; } // a player sat down first
          if (Math.hypot(n.pos.x - P.s.x, n.pos.z - P.s.z) < 0.75) {
            P.phase = 'do'; P.t = 0;
            if (P.s.kind === 'stall' && this.game.yard) this.game.yard.sell(n, P.s.it);
            if (P.s.kind === 'bench') { n.dest = null; n.activity = 'sit'; n.pos.set(P.s.seat.x, P.s.seat.y, P.s.seat.z); n.yaw = P.s.yaw; }
          } else {
            // no headway for a while (tables in the way, a fence): give up, and stop sending people there
            const dd = Math.hypot(n.pos.x - P.s.x, n.pos.z - P.s.z);
            if (P.best === undefined || dd < P.best - 0.5) { P.best = dd; P.bestT = P.t; }
            if (P.t - P.bestT > 6 || P.t > 45) { P.s.bad = (P.s.bad || 0) + 1; this.stop(n); continue; }
          }
        } else {
          if (P.s.kind === 'bench') { n.pos.set(P.s.seat.x, P.s.seat.y, P.s.seat.z); n.yaw = P.s.yaw; n.speed = 0; }
          P.actT -= dt;
          if (P.actT <= 0 && !n.anim.action && !n.talkingTo) {
            P.actT = 3 + Math.random() * 4;
            const A = { fountain: ['watch', 'scan', 'stretch', 'nod'], window: ['think', 'nod', 'gesture'], board: ['think', 'nod', 'scan'], shelter: ['watch', 'shrug', 'scan'], bench: ['stretch', 'nod', 'think', 'watch'], telescope: ['lens', 'think', 'nod'], well: ['toss', 'nod', 'think'], birdbath: ['watch', 'nod', 'think'], stall: ['think', 'gesture', 'nod'] }[P.s.kind];
            if (P.s.kind !== 'bench' || Math.random() < 0.5) n.anim.play(A[Math.floor(Math.random() * A.length)], 1.8);
          }
          const done = P.s.kind === 'shelter' ? !wet && P.t > 3 : P.t > P.dur || (wet && P.s.kind !== 'bench' ? false : wet && P.t > 2);
          if (done) { this.stop(n); continue; }
        }
        continue;
      }
      if (!scan || !this.eligible(n)) continue;
      if (wet) { const s = this.pick(n, ['shelter']); if (s) this.start(n, s); continue; }
      if ((n.poiCd || 0) > this.t || Math.random() > 0.12) continue;
      const kinds = n.entry[2] === 'sit' ? ['bench', 'bench', 'fountain'] : ['bench', 'fountain', 'window', 'window', 'board', 'telescope', 'birdbath'];
      const s = (this.built.size && Math.random() < 0.35 && this.pick(n, ['stall'], true)) || (this.built.size && Math.random() < 0.5 && this.pick(n, ['bench', 'telescope', 'well', 'birdbath', 'stall'], true)) || this.pick(n, [kinds[Math.floor(Math.random() * kinds.length)]]); if (s) this.start(n, s);
    }
  }
}
