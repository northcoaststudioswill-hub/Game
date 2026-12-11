// Animal life: pets that notice what you're doing. They dance when you dance (dogs spin and bounce, cats sit and
// watch you, unimpressed), bark happily when you cheer, rush to your side if you're knocked flat, and don't care for
// being run into (cats hiss and leap clear; dogs decide it's a game and race you). Cats stalk the plaza pigeons
// – belly low, tail twitching – and pounce (they always miss). Dogs bark at cars going too fast.
// Wild creatures, butterflies and ground birds have their own reactions in wildlife.js and world/ambient.js.

const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class AnimalLife {
  constructor(game) { this.game = game; this.t = 0; this.scanT = 0; }
  free(p) { return !p.task && !p.loot && !p.agil && !p.show && p.rec.mode !== 'stay' && p.view && p.view.root.visible; }
  icon(p) { return p.rec.look.kind === 'cat' ? '🐈' : '🐕'; }
  update(dt) {
    const g = this.game, P = g.pets; if (!P || !g.started) return; this.t += dt;
    for (const p of P.list) {
      const o = P.leaderOf(p); if (!o || o.loc !== p.loc || !this.free(p)) continue;
      const cat = p.rec.look.kind === 'cat', r = p.rec, d = Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z), A = p.ani || (p.ani = { danceT: 0, cd: 0, act: null, ko: false });
      A.cd -= dt;
      // knocked out: straight to your side
      if (o.mode === 'ko') {
        if (!A.ko) {
          A.ko = true; const b = o.yaw + 1.3; p.settle = false;
          p.goal = { x: o.pos.x + Math.sin(b) * 0.6, z: o.pos.z + Math.cos(b) * 0.6, state: 'walk', spd: 7, then: 'nuzzle', hold: 3.5 };
          P.voice(r.look.kind, p.pos, 0.7); g.toast(o, `${this.icon(p)} ${r.name} rushes over and ${cat ? 'pats your cheek with a paw' : 'licks your face'}.`);
          r.needs.love = Math.min(1, r.needs.love + 0.05);
        }
        continue;
      } else A.ko = false;
      // dancing together
      if (o.emote === 'dance' && d < 12) {
        A.danceT += dt;
        if (A.cd <= 0 && !p.goal) {
          A.cd = cat ? 6 : 2.6; const b = o.yaw + (r.id % 2 ? 0.9 : -0.9), rr = cat ? 1.6 : 1.1;
          p.goal = { x: o.pos.x + Math.sin(b) * rr, z: o.pos.z + Math.cos(b) * rr, state: 'walk', then: cat ? pick(['sit', 'sit', 'slowblink']) : pick(['tailchase', 'jumpup', 'bow', 'happy']), hold: cat ? 5 : 2.4 };
          if (!cat && Math.random() < 0.5) P.voice('dog', p.pos, 0.5, true);
        }
        continue;
      }
      if (A.danceT > 6) { if (P.daily(r, 'dance', o.slot)) { P.addBond(p, o.slot, 0.2); g.toast(o, cat ? `🐈 ${r.name} watched you dance the whole time. That counts.` : `🐕 ${r.name} danced with you! +bond`); } }
      A.danceT = 0;
      // a cheer or a wave: dogs bounce, cats blink slowly
      const act = o.anim.action; if (act !== A.act) { A.act = act;
        if ((act === 'celebrate' || act === 'wave') && d < 8 && !p.goal && !p.settle) { p.yaw = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z); if (cat) { p.state = 'slowblink'; p.stateT = 1.8; } else { p.state = act === 'celebrate' ? 'jumpup' : 'happy'; p.stateT = 1.4; P.voice('dog', p.pos, 0.55, true); } }
      }
    }
    this.bumps(dt);
    this.scanT -= dt; if (this.scanT > 0) return; this.scanT = 0.5;
    this.stalk(); this.cars();
  }
  /** Sprinting into a pet (yours or not). */
  bumps() {
    const g = this.game, P = g.pets;
    for (const q of g.players) {
      if (!q || q.mode !== 'foot' || !q.grounded) continue;
      const sp = Math.hypot(q.vel.x, q.vel.z); if (sp < 4) continue;
      for (const p of P.list) {
        if (p.loc !== q.loc || p.settle || p.agil || p.show) continue;
        const dx = p.pos.x - q.pos.x, dz = p.pos.z - q.pos.z, d = Math.hypot(dx, dz); if (d > 0.65) continue;
        const A = p.ani || (p.ani = { danceT: 0, cd: 0, act: null, ko: false }); if (this.t - (A.bumpT || -9) < 4) continue; A.bumpT = this.t;
        const cat = p.rec.look.kind === 'cat', side = (dx * q.vel.z - dz * q.vel.x) > 0 ? 1 : -1, L = sp || 1;
        // leap clear, sideways to your path
        p.pos.x += q.vel.z / L * side * 0.7; p.pos.z += -q.vel.x / L * side * 0.7; g.world.col.resolve(p.pos, 0.25, p.pos.y, 0.8, p.loc);
        if (cat) { p.state = 'hiss'; p.stateT = 1.2; p.goal = null; P.hiss(); p.rec.needs.love = Math.max(0, p.rec.needs.love - 0.02); }
        else { p.zoom = 2.5; p.goal = { x: q.pos.x + q.vel.x * 0.9, z: q.pos.z + q.vel.z * 0.9, state: 'walk', spd: 7.5, then: 'bow', hold: 1.4 }; P.voice('dog', p.pos, 0.6); p.rec.needs.fun = Math.min(1, p.rec.needs.fun + 0.05); }
        g.audio.sfx('pickup', p.pos);
      }
    }
  }
  /** Cats and the plaza pigeons: a long, low creep… and a pounce that never quite lands. */
  stalk() {
    const g = this.game, P = g.pets, L = g.life; if (!L || !L.groups) return;
    for (const p of P.list) {
      if (p.rec.look.kind !== 'cat' || p.loc !== 'world' || !this.free(p) || p.goal || p.settle || p.state === 'sleep') continue;
      const o = P.leaderOf(p); if (!o || o.loc !== 'world') continue;
      const A = p.ani || (p.ani = { danceT: 0, cd: 0, act: null, ko: false }); if (this.t < (A.stalkCd || 0)) continue;
      const r = p.rec, w = P.has(r, 'playful') || P.has(r, 'curious') || P.has(r, 'mischievous') ? 0.1 : P.has(r, 'lazy') ? 0.01 : 0.04;
      if (Math.random() > w) continue;
      let best = null, bd = 11;
      for (const grp of L.groups) { if (grp.state !== 'ground') continue; for (const b of grp.birds) { if (b.mode !== 'ground') continue; const dd = Math.hypot(b.pos.x - p.pos.x, b.pos.z - p.pos.z); if (dd < bd && Math.hypot(b.pos.x - o.pos.x, b.pos.z - o.pos.z) < 10) { bd = dd; best = b; } } }
      if (!best) continue;
      A.stalkCd = this.t + 50 + Math.random() * 40;
      p.goal = { x: best.pos.x, z: best.pos.z, state: 'stalk', spd: 0.85, then: 'pounce', hold: 0.9, far: true };
      if (P.daily(r, 'stalk', o.slot)) g.toast(o, `🐈 ${r.name} has spotted the pigeons… belly low, tail twitching…`);
    }
  }
  /** Dogs bark at anything driving too fast. */
  cars() {
    const g = this.game, P = g.pets, V = g.vehicles ? g.vehicles.list : [];
    for (const p of P.list) {
      if (p.rec.look.kind !== 'dog' || p.loc !== 'world' || !this.free(p) || p.settle || p.state === 'sleep' || p.goal) continue;
      const A = p.ani || (p.ani = { danceT: 0, cd: 0, act: null, ko: false }); if (this.t < (A.carCd || 0)) continue;
      for (const v of V) {
        const x = v.x, z = v.z, s = Math.abs(v.speed || 0);
        if (s < 7 || Math.hypot(x - p.pos.x, z - p.pos.z) > 9) continue;
        A.carCd = this.t + 20; p.yaw = Math.atan2(x - p.pos.x, z - p.pos.z); p.state = 'bark'; p.stateT = 1.6; P.voice('dog', p.pos, 0.8);
        break;
      }
    }
  }
}
