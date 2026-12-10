#!/usr/bin/env node
/* The goal-playing bot: plays a game the way a player would, by its own quests and missions, and reports what it could
   not finish and why.
     node tests/play_game.js <game folder or game.greybox.js> [minutes=4] [seed=1] [--out folder]
   It follows the quest being tracked (then the mission step, then whatever is left): finds enemies of the right kind
   and kicks them, walks to pickups, buys at shops, gathers and crafts at a workbench, walks to places. It finds its way
   round walls on a 1 m grid, jumps when blocked, fetches the key (or pulls the switch) for a locked door in its way,
   hops from platform to platform up to goals high up (towers, sky courses), and when it cannot get somewhere it says where. The game runs in game
   time, faster than real time. Writes <out>/play_report.json, play_end.png and play_heatmap.png (where it went, was
   hurt, died, got stuck), and prints a summary: quests finished and how long they took, what blocked the rest, deaths,
   stuck places, page errors, and the game checker's findings. Exit code 1 if a quest could not be finished. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const args = process.argv.slice(2), outIx = args.indexOf('--out');
const OUT = outIx >= 0 ? args.splice(outIx, 2)[1] : path.join(__dirname, 'shots');
const [arg, MIN = '4', SEED = '1'] = args;
if (!arg) { console.error('node tests/play_game.js <game folder or game.greybox.js> [minutes] [seed]'); process.exit(2); }
const file = fs.statSync(arg).isDirectory() ? path.join(arg, 'game.greybox.js') : arg;
const m = fs.readFileSync(file, 'utf8').match(/window\.GREYBOX_GAME\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
if (!m) { console.error(file + ': not a game file'); process.exit(2); }
const game = JSON.parse(m[1]);
game.modules = Object.assign({}, game.modules, { menus: false });   // no title screen in the way
fs.mkdirSync(OUT, { recursive: true });

// ---- the bot, run inside the page
function install(seed) {
  const k = greybox.kit, gb = greybox.gb, L = gb.level, h = k.hero;
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const B = window.BOT = { log: [], blocked: {}, stuck: [], target: null, why: '', path: [], pathT: 0, best: 1e9, bestY: 1e9, still: 0, kickT: 0, skipped: 0, t: 0, done: {}, hops: null, hopT: 0, air: 0, walkBest: 1e9, walkT: 0, falls: [], lastTop: null };
  // a 1 m grid of where one can walk
  const rm = L.room, W = Math.ceil(rm.x1 - rm.x0), H = Math.ceil(rm.z1 - rm.z0), grid = new Uint8Array(W * H);
  // doors: open ones and ones she has the key or the switch for are ways through; locked ones are walls
  const switchOn = (id) => { const sw = gb.levelkit && gb.levelkit.LK.switches.find((q) => q.id === id); return !!(sw && sw.on); };
  function doorOpenable(d) { if (d.unlocked && !(d.lock && d.lock.startsWith('switch:'))) return true; if (!d.lock) return true; if (d.lock.startsWith('switch:')) return switchOn(d.lock.slice(7)); return !!(h.keys && h.keys.has(d.lock)); }
  function markBox(q) { for (let x = Math.floor(q.x0 - rm.x0 - 0.3); x <= Math.floor(q.x1 - rm.x0 + 0.3); x++) for (let z = Math.floor(q.z0 - rm.z0 - 0.3); z <= Math.floor(q.z1 - rm.z0 + 0.3); z++) if (x >= 0 && z >= 0 && x < W && z < H) grid[z * W + x] = 1; }
  function build() {
    grid.fill(0);
    const LK = gb.levelkit && gb.levelkit.LK, skip = new Set();
    if (LK) for (const d of LK.doors) if (doorOpenable(d)) skip.add(d.solid); else markBox(d.base);   // a locked door is a wall, wherever its panel is
    for (const q of L.solids) {
      if (skip.has(q)) continue;
      const gy = L.heightAt ? L.heightAt((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2) : 0;   // on hills, heights count from the ground there
      if (q.ramp || q.y1 - gy < 0.45 || q.y0 - gy > 1.6) continue;
      for (let x = Math.floor(q.x0 - rm.x0 - 0.3); x <= Math.floor(q.x1 - rm.x0 + 0.3); x++) for (let z = Math.floor(q.z0 - rm.z0 - 0.3); z <= Math.floor(q.z1 - rm.z0 + 0.3); z++)
        if (x >= 0 && z >= 0 && x < W && z < H) grid[z * W + x] = 1;
    }
    if (L.terrain && L.terrain.on) for (let z = 0; z < H; z++) for (let x = 0; x < W; x++) {   // cliffs are walls
      const g = L.gradAt(rm.x0 + x + 0.5, rm.z0 + z + 0.5);
      if (Math.hypot(g[0], g[1]) > L.terrain.maxSlope) grid[z * W + x] = 1;
    }
  }
  build(); B.rebuild = build;
  for (const ev of ['key', 'unlock', 'switch', 'break']) gb.on(ev, () => build());
  const cell = (x, z) => [Math.max(0, Math.min(W - 1, Math.floor(x - rm.x0))), Math.max(0, Math.min(H - 1, Math.floor(z - rm.z0)))];
  function route(fx, fz, tx, tz) {   // A* on the grid; [] if the way is clear or none is found
    const [sx, sz] = cell(fx, fz), [ex, ez] = cell(tx, tz), N = W * H, g = new Float32Array(N).fill(1e9), from = new Int32Array(N).fill(-1), open = [[0, sx + sz * W]];
    g[sx + sz * W] = 0; const goal = ex + ez * W; let n = 0;
    while (open.length && n++ < 20000) {
      let bi = 0; for (let i = 1; i < open.length; i++) if (open[i][0] < open[bi][0]) bi = i;
      const cur = open.splice(bi, 1)[0][1]; if (cur === goal) break;
      const cx = cur % W, cz = (cur - cx) / W;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
        const ni = nx + nz * W; if (grid[ni] && ni !== goal) continue;
        if (dx && dz && (grid[cx + dx + cz * W] || grid[cx + (cz + dz) * W])) continue;
        const ng = g[cur] + (dx && dz ? 1.414 : 1); if (ng >= g[ni]) continue;
        g[ni] = ng; from[ni] = cur; open.push([ng + Math.hypot(ex - nx, ez - nz), ni]);
      }
    }
    if (from[goal] < 0) return null;
    const pts = []; for (let c = goal; c >= 0 && c !== sx + sz * W; c = from[c]) pts.push([rm.x0 + (c % W) + 0.5, rm.z0 + Math.floor(c / W) + 0.5]);
    return pts.reverse().filter((p, i, a) => i % 2 === 1 || i === a.length - 1);
  }
  const alive = (c) => !c.off && !(c.enemy && c.enemy.dead) && c.state;
  const P = () => h.state.pos;
  const near = (list, f) => list.filter(f || (() => true)).sort((a, b) => Math.hypot(a.x - P().x, a.z - P().z) - Math.hypot(b.x - P().x, b.z - P().z))[0];
  // ---- platforms: when the goal is up high (towers, sky courses), hop from top to top. She jumps about 1 m up and
  // 2.8 m (4.5 m running) across, and pulls herself up a ledge she can reach, so a hop may rise JH and cross GAP.
  const JH = 1.9, GAP = 3.4, groundY = (x, z) => (L.heightAt ? L.heightAt(x, z) : 0);
  const TOPS = () => L.solids.filter((q) => !q.ramp && typeof q.y1 === 'number' && q.x1 - q.x0 >= 0.5 && q.z1 - q.z0 >= 0.5 && q.y1 - groundY((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2) > 0.35 && q.y1 - (typeof q.y0 === 'number' ? q.y0 : 0) < 6);
  const gapOf = (a, b) => Math.hypot(Math.max(0, b.x0 - a.x1, a.x0 - b.x1), Math.max(0, b.z0 - a.z1, a.z0 - b.z1));
  const onTop = (q, pad) => P().x > q.x0 - pad && P().x < q.x1 + pad && P().z > q.z0 - pad && P().z < q.z1 + pad && Math.abs(P().y - q.y1) < 0.35;
  function support(list) { let best = null; for (const q of list) if (onTop(q, 0.15) && (!best || q.y1 > best.y1)) best = q; return best; }   // null: the ground
  function hopPlan(t) {
    const list = TOPS(), goal = list.filter((q) => t.x > q.x0 - 0.4 && t.x < q.x1 + 0.4 && t.z > q.z0 - 0.4 && t.z < q.z1 + 0.4 && q.y1 < t.y + 0.6 && q.y1 > t.y - 1.6).sort((a, b) => b.y1 - a.y1)[0];
    if (!goal) return null;
    const from = support(list), n = list.length, idx = new Map(list.map((q, i) => [q, i])), cost = new Float64Array(n + 1).fill(1e9), prev = new Int32Array(n + 1).fill(-1), done = new Uint8Array(n + 1);
    const S = from ? idx.get(from) : n; cost[S] = 0;   // node n is the ground
    for (;;) {
      let u = -1; for (let i = 0; i <= n; i++) if (!done[i] && cost[i] < 1e9 && (u < 0 || cost[i] < cost[u])) u = i;
      if (u < 0) break; done[u] = 1; if (u === idx.get(goal)) break;
      for (let v = 0; v < n; v++) {
        if (done[v]) continue;
        const B2 = list[v];
        let ok, c;
        if (u === n) { ok = B2.y1 - groundY((B2.x0 + B2.x1) / 2, (B2.z0 + B2.z1) / 2) <= JH; c = 1; }
        else { const A = list[u], dy = B2.y1 - A.y1, g = gapOf(A, B2), jh = A.bounce ? 3.4 : JH; ok = dy <= jh && g <= (dy > 0.8 && !A.bounce ? GAP * 0.75 : GAP) && !(dy < -4 && g > 1); c = 1 + g * 0.3 + Math.max(0, -dy) * 0.1; }
        if (ok && cost[u] + c < cost[v]) { cost[v] = cost[u] + c; prev[v] = u; }
      }
    }
    let gi = idx.get(goal), full = true;
    if (cost[gi] >= 1e9) {   // out of reach for now (a moving platform is away): as close as she can get, then wait for it
      full = false; let bd = Math.hypot(P().x - t.x, P().z - t.z) + Math.abs(P().y - t.y) * 2; gi = -1;
      for (let i = 0; i < n; i++) if (cost[i] < 1e9) { const q = list[i], dd = Math.hypot((q.x0 + q.x1) / 2 - t.x, (q.z0 + q.z1) / 2 - t.z) + Math.abs(q.y1 - t.y) * 2; if (dd < bd - 0.5) { bd = dd; gi = i; } }
      if (gi < 0) { const ch = []; ch.wait = true; return ch; }
    }
    const chain = []; for (let v = gi; v !== S && v >= 0; v = prev[v]) chain.push(list[v]);
    chain.reverse(); chain.wait = !full; return chain;
  }
  const inside = (q, x, z, m) => [Math.max(q.x0 + Math.min(m, (q.x1 - q.x0) / 2), Math.min(q.x1 - Math.min(m, (q.x1 - q.x0) / 2), x)), Math.max(q.z0 + Math.min(m, (q.z1 - q.z0) / 2), Math.min(q.z1 - Math.min(m, (q.z1 - q.z0) / 2), z))];
  function onGoalTop(t) { const sup = support(TOPS()); return !!sup && t.x > sup.x0 - 0.6 && t.x < sup.x1 + 0.6 && t.z > sup.z0 - 0.6 && t.z < sup.z1 + 0.6 && Math.abs(sup.y1 - t.y) < 1.2; }   // up high, "there" is on the platform that holds it
  const TR = []; const process_trace = () => (window.BOT_TRACE ? TR.filter((q, i) => i % 6 === 0).map((q) => q.join(' ')) : undefined);
  function hop(c, I, t, dt) {   // one step of the hop chain; true while it is steering
    if (window.BOT_TRACE) { TR.push([Math.round(B.t * 10) / 10, ...[P().x, P().y, P().z, c.state.vel.y].map((v) => Math.round(v * 10) / 10), c.state.grounded ? 'G' : 'a', B.air > 0 ? 'air' : '-', B.bounced ? 'B' : '-']); if (TR.length > 420) TR.shift(); }
    B.hopT -= dt; if (B.air > 0 && c.state.grounded && B.air < 0.45) B.air = 0;   // landed
    if (!B.hops && c.state.grounded) B.air = 0;
    if ((!B.hops || B.hopT <= 0) && c.state.grounded && B.air <= 0) { B.hops = hopPlan(t); B.hopT = 1.5; }   // plan only with her feet on something
    if (!B.hops) return false;
    if (!B.hops.length) { if (B.hops.wait && support(TOPS())) { B.hopT = Math.min(B.hopT, 0.4); return true; } return false; }   // on the nearest top: wait for the way to come round
    const list = TOPS(), cur = support(list);
    // a trampoline just threw her up: on to the next platform while in the air
    const tramp = list.find((q) => q.bounce && P().x > q.x0 - 0.2 && P().x < q.x1 + 0.2 && P().z > q.z0 - 0.2 && P().z < q.z1 + 0.2 && P().y - q.y1 > -0.2 && P().y - q.y1 < 1);
    if (tramp && c.state.vel.y > 4) { if (B.hops[0] === tramp) B.hops.shift(); const N2 = B.hops[0]; if (N2 && B.bounced !== tramp) { B.bounced = tramp; B.land = inside(N2, (tramp.x0 + tramp.x1) / 2, (tramp.z0 + tramp.z1) / 2, 0.8); B.landY = N2.y1; B.air = 1.8;
        { const tc = [(tramp.x0 + tramp.x1) / 2, (tramp.z0 + tramp.z1) / 2], e = inside(N2, tc[0], tc[1], 0), ex = tc[0] - e[0], ez = tc[1] - e[1], el = Math.hypot(ex, ez) || 1; B.edge = [e[0] + ex / el * 0.45, e[1] + ez / el * 0.45]; }   /* just short of its edge until she is above it */ B.aim = [N2.x0, N2.z0, N2.x1, N2.z1, N2.y1].map((v) => Math.round(v * 10) / 10).concat(['from tramp']); B.run = gapOf(tramp, N2) > 1.5; } }
    if (c.state.grounded) B.bounced = null;
    if (c.state.grounded) { if (B.lastTop && !cur && B.lastTop.y1 - P().y > 1.5) B.falls.push({ from: [B.lastTop.x0, B.lastTop.z0, B.lastTop.x1, B.lastTop.z1, B.lastTop.y1].map((v) => Math.round(v * 10) / 10), aim: B.aim, t: Math.round(B.t), trace: process_trace() }); B.lastTop = cur; }
    while (B.hops.length && cur === B.hops[0]) B.hops.shift();
    const N = B.hops[0]; if (!N) return !!B.hops.wait;
    const st = c.state;
    if (B.air > 0) { B.air -= dt; const early = B.bounced && B.landY !== undefined && P().y < B.landY + 0.2 && c.state.vel.y > 0;   // off a trampoline: up first, then across
      const aimAt = early ? B.edge : B.land, dx = aimAt[0] - P().x, dz = aimAt[1] - P().z, d = Math.hypot(dx, dz); if (d > 0.15) { I.wx = dx / d; I.wz = dz / d; } I.sprint = B.run; I.jump = B.air > 0.55 && !B.bounced; if (!st.grounded || B.air > 0.45) return true; }
    const nc = [(N.x0 + N.x1) / 2, (N.z0 + N.z1) / 2];
    let launch;
    if (cur) launch = inside(cur, nc[0], nc[1], 0.3);
    else {   // from the ground: a clear spot about a metre out from the platform, the nearest to her
      const blocked = (x, z) => L.solids.some((q) => q !== N && !q.ramp && x > q.x0 - 0.35 && x < q.x1 + 0.35 && z > q.z0 - 0.35 && z < q.z1 + 0.35 && q.y0 - groundY(x, z) < 1.9 && q.y1 - groundY(x, z) > 0.3);
      let bestL = null, bd = 1e9;
      for (let a = 0; a < 16; a++) { const ang = a / 16 * Math.PI * 2, e = inside(N, nc[0] + Math.sin(ang) * 50, nc[1] + Math.cos(ang) * 50, 0), x = e[0] + Math.sin(ang) * 0.9, z = e[1] + Math.cos(ang) * 0.9;
        if (blocked(x, z)) continue; const dd = Math.hypot(x - P().x, z - P().z); if (dd < bd) { bd = dd; bestL = [x, z]; } }
      launch = bestL || inside(N, P().x, P().z, 0);
    }
    const land = inside(N, launch[0], launch[1], 0.7), lx = launch[0] - P().x, lz = launch[1] - P().z, ld = Math.hypot(lx, lz);
    // a long jump needs a run-up: back off across the platform first, then sprint to the edge
    const span = Math.hypot(land[0] - launch[0], land[1] - launch[1]);
    if (B.runFor !== N) { B.runFor = N; B.runup = cur && span > 1.9 && N.y1 - cur.y1 < 0.5 ? 'back' : null; }
    if (B.runup === 'back' && !cur) B.runup = null;
    if (B.runup === 'back') {
      const ux = (launch[0] - land[0]) / (span || 1), uz = (launch[1] - land[1]) / (span || 1), back = inside(cur, launch[0] + ux * 2, launch[1] + uz * 2, 0.3), bx = back[0] - P().x, bz = back[1] - P().z, bd = Math.hypot(bx, bz);
      if (bd > 0.35) { I.wx = bx / bd; I.wz = bz / bd; I.sprint = false; return true; }
      B.runup = 'go';
    }
    if (B.runup === 'go' && ld > 0.4) { I.wx = lx / ld; I.wz = lz / ld; I.sprint = true; return true; }
    if (ld < B.walkBest - 0.1) { B.walkBest = ld; B.walkT = 0; } else B.walkT = (B.walkT || 0) + dt;
    if (ld > 0.4 && B.walkT < 0.8) { I.wx = lx / ld; I.wz = lz / ld; I.sprint = false; return true; }
    B.walkBest = 1e9; B.walkT = 0;
    const jx = land[0] - P().x, jz = land[1] - P().z, jd = Math.hypot(jx, jz) || 1;
    B.runFor = null; I.wx = jx / jd; I.wz = jz / jd; I.jump = true; B.land = land; B.aim = [N.x0, N.z0, N.x1, N.z1, N.y1].map((v) => Math.round(v * 10) / 10).concat(N.bounce ? ['tramp'] : []); B.run = jd > 2.4 || B.runup === 'go'; I.sprint = B.run; B.air = 1.1; B.jumps = (B.jumps || 0) + 1;
    return true;
  }
  // ---- a way round a locked door: fetch its key, or pull its switch
  function detour() {
    const LK = gb.levelkit && gb.levelkit.LK; if (!LK) return null;
    for (const d of LK.doors) {
      if (doorOpenable(d) || !d.lock) continue;
      if (d.lock.startsWith('switch:')) { const sw = LK.switches.find((q) => q.id === d.lock.slice(7)); if (sw && !sw.on && route(P().x, P().z, sw.x, sw.z)) return { kind: 'use', x: sw.x, z: sw.z, r: 1.6, label: 'pull switch ' + sw.id, act: () => k.setSwitch(sw.id, true) }; continue; }
      const K = LK.keys.find((q) => !q.taken && q.name === d.lock); if (K && route(P().x, P().z, K.x, K.z)) return { kind: 'walk', x: K.x, z: K.z, y: K.y, r: 0.5, label: 'get the ' + K.name + ' key' };
    }
    return null;
  }
  // what to do next
  function plan() {
    const qs = k.quests ? k.quests().filter((q) => q.state === 'active') : [], tid = k.trackedQuest && k.trackedQuest(), q = qs.find((x) => x.id === tid) || qs[0];
    const spec = q && (gb.game.quests || []).find((x) => x.id === q.id);
    if (q && spec) {
      const gi = q.goals.findIndex((g) => !g.done), g = spec.goals[gi];
      if (g) { const t = goalTarget(g, q); if (t) return Object.assign(t, { quest: q.id, goal: gi }); B.blocked[q.id + ':' + gi] = B.why; }
    }
    const M = gb.missions && gb.missions.MISSIONS.active, st = M && M.steps[M.step];
    if (st && st.goal && st.goal.reach) return { kind: 'reach', x: st.goal.reach[0], y: st.goal.reach[1], z: st.goal.reach[2], r: st.goal.radius || 2, label: 'mission ' + M.id };
    const pick = near((gb.economy ? gb.economy.PICKUPS : []).filter((p) => !p.taken).map((p) => ({ x: p.x, z: p.z, p })));
    if (pick) return { kind: 'walk', x: pick.x, y: pick.p.y, z: pick.z, r: 0.5, label: 'leftover pickup' };
    return wander();
  }
  // nothing left to do: fight what is chasing her, else explore somewhere she has not been
  const seen = new Set(), mark = () => seen.add(Math.floor(P().x / 4) + ',' + Math.floor(P().z / 4));
  function wander() {
    const foe = near((gb.enemies ? gb.enemies.ENEMIES : []).filter((c) => alive(c) && c.enemy.target === h && /chase|alert|attack/.test(c.enemy.mode)).map((c) => ({ x: c.state.pos.x, z: c.state.pos.z, c })));
    if (foe && Math.hypot(foe.x - P().x, foe.z - P().z) < 10) return { kind: 'fight', x: foe.x, z: foe.z, c: foe.c, label: 'fight back' };
    if (B.target && B.target.label === 'explore' && Math.hypot(B.target.x - P().x, B.target.z - P().z) > 1.5 && B.still < 3) return B.target;
    let best = null, bs = -1;
    for (let i = 0; i < 40; i++) {
      const x = rm.x0 + 2 + rnd() * (W - 4), z = rm.z0 + 2 + rnd() * (H - 4), q = cell(x, z);
      if (grid[q[1] * W + q[0]] || (L.inWater && L.inWater(x, z))) continue;
      const d = Math.hypot(x - P().x, z - P().z), sc = (seen.has(Math.floor(x / 4) + ',' + Math.floor(z / 4)) ? 0 : 20) + Math.min(d, 30) - Math.max(0, d - 30) + rnd() * 5;
      if (sc > bs) { bs = sc; best = { kind: 'walk', x, z, r: 1.5, label: 'explore' }; }
    }
    return best;
  }
  function goalTarget(g, q) {
    const E = gb.economy;
    if (g.defeat) {
      const list = (gb.enemies ? gb.enemies.ENEMIES : []).filter((c) => alive(c) && (g.defeat === 'any' || c.enemy.kind === g.defeat)).map((c) => ({ x: c.state.pos.x, z: c.state.pos.z, c }));
      const t = near(list); if (t) return { kind: 'fight', x: t.x, z: t.z, c: t.c, label: 'defeat ' + g.defeat };
      B.why = 'no ' + g.defeat + ' left to defeat'; return null;
    }
    if (g.reach) return { kind: 'reach', x: g.reach[0], y: g.reach[1], z: g.reach[2], r: g.radius || 2, label: 'reach' };
    const collect = (what) => {
      const t = near((E ? E.PICKUPS : []).filter((p) => !p.taken && p.what === what).map((p) => ({ x: p.x, y: p.y, z: p.z })));
      if (t) return { kind: 'walk', x: t.x, y: t.y, z: t.z, r: 0.4, label: 'collect ' + what };
      const foe = near((gb.enemies ? gb.enemies.ENEMIES : []).filter(alive).map((c) => ({ x: c.state.pos.x, z: c.state.pos.z, c })));
      if (foe && E && [].concat(E.LOOT[foe.c.enemy.kind] || []).some((l) => l.what === what)) return { kind: 'fight', x: foe.x, z: foe.z, c: foe.c, label: 'loot for ' + what };
      return null;
    };
    if (g.collect) { const t = collect(g.collect); if (t) return t; B.why = 'nothing left that gives ' + g.collect; return null; }
    if (g.buy) {
      const shop = E && E.SHOPS.find((S) => !S.craft && S.sells.includes(g.buy)); if (!shop) { B.why = 'no shop sells ' + g.buy; return null; }
      const price = E.GOODS[g.buy] ? E.GOODS[g.buy].price : 20;
      if (k.money() < price) { const t = collect('coin'); if (t) return t; B.why = 'not enough money for ' + g.buy + ' (' + k.money() + ' of ' + price + ') and no more coins'; return null; }
      const at = shop.g.position; return { kind: 'use', x: at.x, z: at.z, r: 2, label: 'buy ' + g.buy, act: () => { k.openShop(shop.name); k.buy(g.buy); k.closeShop(); } };
    }
    if (g.craft) {
      const r = E && E.RECIPES.find((x) => x.make === g.craft); if (!r) { B.why = 'no recipe for ' + g.craft; return null; }
      for (const [what, n] of Object.entries(r.from)) if (!k.hasGood(what, n)) { const t = collect(what); if (t) return t; B.why = 'not enough ' + what + ' to craft ' + g.craft; return null; }
      const wb = E.SHOPS.find((S) => S.craft); if (!wb) { B.why = 'no workbench'; return null; }
      const at = wb.g.position; return { kind: 'use', x: at.x, z: at.z, r: 2, label: 'craft ' + g.craft, act: () => k.craft(g.craft) };
    }
    if (g.event === 'turfTaken' || g.event === 'ladderDone') {   // kits/ladder: beat the boss of the next turf (his crew first if they are in the way)
      const list = (gb.enemies ? gb.enemies.ENEMIES : []).filter((c) => alive(c) && c.turfBoss).map((c) => ({ x: c.state.pos.x, z: c.state.pos.z, c }));
      const t = near(list); if (t) return { kind: 'fight', x: t.x, z: t.z, c: t.c, label: 'turf boss' };
      B.why = 'no turf boss placed'; return null;
    }
    if (g.mission) { B.why = 'waits for the mission ' + g.mission; return null; }
    B.why = g.flag ? 'waits for the flag ' + g.flag + ' (code sets it)' : g.event ? 'waits for the event ' + g.event : 'a goal the bot cannot do';
    return null;
  }
  // the brain
  h.brain = (c, dt) => {
    const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = false; I.kick = false; I.sprint = false;
    B.t += dt; mark();
    if (k.health && k.health().dead) return;
    // a turn-based fight (kits/tactics): on her turn walk toward the nearest foe inside the ring, use the best move that
    // reaches (Nova when ready, Mend when low, the hardest hit otherwise), then end the turn; between turns stand still
    const TF = gb.tactics && gb.tactics.F;
    if (TF && TF.on) {
      B.still = 0; B.best = 1e9; B.tacT = (B.tacT || 0) + dt;
      if (TF.phase !== 'hero' || TF.cur !== c) { B.turnT = 0; return; }
      B.turnT = (B.turnT || 0) + dt;
      const s = k.tactics(), moves = k.tacticsMoves(), pv = moves.map((m, i) => ({ m, i, p: k.tacticsPreview(i) })), ok = pv.filter((q) => q && !q.p.ok);
      const hp = k.health ? k.health() : { hp: 100, max: 100 };
      const pick = ok.find((q) => q.m === 'nova') || (hp.hp < hp.max * 0.4 && ok.find((q) => q.m === 'mend')) || ok.filter((q) => q.m !== 'mend' && q.m !== 'guard' && q.p.dmg > 0).sort((a, b) => b.p.dmg - a.p.dmg)[0];
      if (pick && B.turnT > 0.3) { k.tacticsUse(pick.i); B.tacUsed = (B.tacUsed || 0) + 1; B.turnT = 0.1; return; }
      const foe = TF.target;
      if (foe && s.act > 0 && s.mvLeft > 0.3 && B.turnT < 4) { gb.nav ? gb.nav.steer(c, foe.state.pos.x, foe.state.pos.z, 1, { near: 1.4 }) : 0; return; }
      if (B.turnT > 0.5) { const g = ok.find((q) => q.m === 'guard'); if (g && hp.hp < hp.max) k.tacticsUse(g.i); k.tacticsEnd(); B.tacTurns = (B.tacTurns || 0) + 1; }
      return;
    }
    // a run track in runner mode (kits/lanes): she runs by herself; pick the lane with nothing solid ahead, jump hurdles and gaps, slide under beams
    const RN = gb.lanes && gb.lanes.RUN;
    if (RN && RN.on && RN.track && RN.row >= 0) {
      const rows = RN.track.rows, bad = (ch) => 'HhWM'.includes(ch), cost = (ln) => { let c = 0; for (let r = RN.row; r < Math.min(rows.length, RN.row + 4); r++) { const ch = rows[r].cells[ln] || ' '; c += (bad(ch) ? 10 : ch === '_' ? 3 : ch === 'X' || ch === 'V' ? 2 : 0) * (1 - (r - RN.row) * 0.15); if ('o*'.includes(ch)) c -= 0.5; } return c + Math.abs(ln - RN.lane) * 0.2; };
      let best = RN.lane; for (const ln of [0, 1, 2]) if (cost(ln) < cost(best) - 0.01) best = ln;
      if (best !== RN.lane) RN.lane = best + Math.sign(RN.lane - best) * Math.max(0, Math.abs(RN.lane - best) - 1);   // one lane at a time
      const nxt = rows[RN.row + 1], z = P().z, near = nxt && nxt.z0 - z < 1.6;
      const ch = nxt ? nxt.cells[RN.lane] || ' ' : ' ';
      if (near && ('L_X'.includes(ch) || nxt.y > rows[RN.row].y + 0.3)) I.jump = true;
      I.crouch = !!(near && ch === 'D');
      return;
    }
    if (!B.target || (B.pathT -= dt) <= 0) {
      const t = plan(); B.pathT = 1;
      const changed = !B.target || !t || t.label !== B.target.label || Math.hypot(t.x - B.target.x, t.z - B.target.z) > 2;
      B.target = t; if (!t) return;
      if (changed) { B.best = 1e9; B.still = 0; B.hops = null; }
      const rt = route(P().x, P().z, t.x, t.z);
      if (!rt && !t.detour) { const dt2 = detour(); if (dt2) { dt2.detour = true; B.target = dt2; B.best = 1e9; B.still = 0; B.path = route(P().x, P().z, dt2.x, dt2.z) || []; return; } }
      B.path = rt || [];
    }
    const t = B.target; if (!t) return;
    if (t.c && alive(t.c)) { t.x = t.c.state.pos.x; t.z = t.c.state.pos.z; }
    const d = Math.hypot(t.x - P().x, t.z - P().z);
    if (t.kind === 'fight' && d < 1.25) { c.state.yaw = Math.atan2(t.x - P().x, t.z - P().z); if ((B.kickT -= dt) <= 0) { I.kick = true; B.kickT = 0.55; } return; }
    if (t.kind === 'use' && d < t.r) { t.act(); B.target = null; return; }
    const high = t.y !== undefined && t.y - groundY(t.x, t.z) > 0.9, level = t.y === undefined || (high ? onGoalTop(t) : Math.abs(P().y - t.y) < 0.75) && c.state.grounded && B.air <= 0;   // in the air does not count
    if ((t.kind === 'reach' || t.kind === 'walk') && d < (t.r || 0.5) * 0.6 && level) { B.target = null; return; }
    if (high && !level && hop(c, I, t, dt)) { B.hopping = true; const dy = Math.abs(P().y - t.y); if (dy < B.bestY - 0.3 || d < B.best - 0.3) { B.bestY = Math.min(B.bestY, dy); B.best = Math.min(B.best, d); B.still = 0; } else if ((B.still += dt) > 12) { B.stuck.push({ at: [P().x, P().y, P().z].map((v) => Math.round(v * 10) / 10), doing: t.label + ' (jumping)', t: Math.round(B.t) }); B.still = 0; B.hops = null; } return; }
    if (B.hopping) { B.hopping = false; B.bestY = 1e9; }
    while (B.path.length && Math.hypot(B.path[0][0] - P().x, B.path[0][1] - P().z) < 0.7) B.path.shift();
    const wp = B.path.length && d > 2 ? B.path[0] : [t.x, t.z], dx = wp[0] - P().x, dz = wp[1] - P().z, n = Math.hypot(dx, dz) || 1;
    I.wx = dx / n; I.wz = dz / n; I.sprint = d > 8;
    // stuck: no closer for a while
    if (d < B.best - 0.3) { B.best = d; B.still = 0; } else B.still += dt;
    if (B.still > 1 && B.still < 1.1) I.jump = true;
    if (B.still > 2.5 && B.still < 4) { I.wx = -dz / n; I.wz = dx / n; if (B.still < 2.6) I.jump = true; }
    if (t.label === 'explore' && B.still > 4) { B.target = null; B.still = 0; return; }   // somewhere else then
    if (B.still > 6) {
      B.stuck.push({ at: [Math.round(P().x * 10) / 10, Math.round(P().y * 10) / 10, Math.round(P().z * 10) / 10], doing: t.label, t: Math.round(B.t) });
      if (k.playEvent) k.playEvent('stuck', { bot: true });
      const step = Math.min(3, d); k.teleport(P().x + (t.x - P().x) / d * step, P().y + 0.3, P().z + (t.z - P().z) / d * step);
      B.skipped++; B.still = 0; B.best = 1e9; B.path = route(P().x, P().z, t.x, t.z) || [];
    }
  };
  gb.on('questDone', (id) => { B.done[id] = Math.round(B.t); });
  gb.on('tacticsDone', (r) => { (B.fights = B.fights || []).push(r); });
  return { cells: W * H, blocked: grid.reduce((a, b) => a + b, 0) };
}

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1100, height: 700 } }), errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await p.addInitScript((g) => { Object.defineProperty(window, 'GREYBOX_GAME', { get: () => g, set: () => {} }); try { localStorage.clear(); } catch (e) { /* */ } }, game);
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html'));
  await p.waitForFunction(() => window.greybox && window.greybox.kit && window.greybox.kit.hero, null, { timeout: 15000 });
  await p.evaluate(() => greybox.test.step(30));
  const check = await p.evaluate(() => (greybox.kit.checkGame ? greybox.kit.checkGame() : null));
  if (process.env.BOTTRACE) await p.evaluate(() => { window.BOT_TRACE = true; });
  const grid = await p.evaluate(install, +SEED);
  const total = +MIN * 60 * 60, chunk = 120;
  let frames = 0, last = '';
  while (frames < total) {
    const st = await p.evaluate((n) => { greybox.test.step(n); const q = greybox.kit.quests ? greybox.kit.quests() : []; return { left: q.filter((x) => x.state !== 'done').length, any: q.length, target: BOT.target ? BOT.target.label : '' }; }, chunk);
    frames += chunk;
    if (process.env.BOTDBG) console.log(await p.evaluate(() => { const P = greybox.kit.hero.state; return JSON.stringify({ p: [P.pos.x, P.pos.y, P.pos.z].map((v) => +v.toFixed(2)), g: P.grounded, t: BOT.target && BOT.target.label, hops: BOT.hops && BOT.hops.slice(0, 2).map((q) => [q.x0, q.z0, q.x1, q.z1, q.y1].map((v) => +(+v).toFixed(2))), air: +BOT.air.toFixed(2), land: BOT.land }); }));
    if (st.target !== last) { last = st.target; }
    if (st.any && !st.left) break;
  }
  const R = await p.evaluate(() => {
    const k = greybox.kit, q = k.quests ? k.quests() : [], B = BOT;
    return { time: Math.round(B.t), quests: q.map((x) => ({ id: x.id, title: x.title, state: x.state, took: B.done[x.id], goals: x.goals.map((g) => g.text + ' ' + g.have + '/' + g.n + (g.done ? ' done' : '')) })),
      blocked: B.blocked, stuck: B.stuck, falls: B.falls, jumps: B.jumps || 0, god: greybox.kit.god && greybox.kit.god().on ? (() => { const g = greybox.kit.god(); return { title: g.title, kind: g.kind, wrath: g.wrath, temper: g.temper, deeds: g.log.map((q) => q.kind) }; })() : null, tactics: B.tacTurns || B.fights ? { turns: B.tacTurns || 0, moves: B.tacUsed || 0, fights: B.fights || [], secs: Math.round(B.tacT || 0) } : null, locks: (() => { const LK = greybox.gb.levelkit && greybox.gb.levelkit.LK; return LK ? { keys: LK.keys.map((q) => q.name + (q.taken ? ' taken' : '')), doors: LK.doors.filter((d) => d.lock).map((d) => d.lock + (d.unlocked ? ' open' : ' shut')) } : null; })(), skipped: B.skipped, play: k.playData ? k.playData().summary : null, balance: k.playData ? k.playData().balance : null, health: k.health ? k.health() : null, money: k.money ? k.money() : null };
  });
  R.session = await p.evaluate(() => (greybox.kit.playNow ? greybox.kit.playNow() : null));
  R.facts = await p.evaluate(() => {   // what the level is made of (for tools/critique.js)
    const gb = greybox.gb, L = gb.level, specs = gb.placed().map((r) => r.spec), types = {};
    for (const s of specs) types[s.type] = (types[s.type] || 0) + 1;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    const grow = (x, z) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
    const R0 = L.room, edge = (q) => q.x0 <= R0.x0 + 1 || q.x1 >= R0.x1 - 1 || q.z0 <= R0.z0 + 1 || q.z1 >= R0.z1 - 1;
    for (const q of L.solids) if (q.y1 - q.y0 > 0.4 && !edge(q)) { grow(q.x0, q.z0); grow(q.x1, q.z1); }
    for (const s of specs) if (s.at) grow(s.at[0], s.at.length === 2 ? s.at[1] : s.at[2]); else if (s.area) { grow(s.area[0], s.area[1]); grow(s.area[2], s.area[3]); }
    if (x0 > x1) { x0 = R0.x0; x1 = R0.x1; z0 = R0.z0; z1 = R0.z1; }
    let walk = 0, cells = 0;
    for (let x = Math.ceil(x0); x < x1; x += 2) for (let z = Math.ceil(z0); z < z1; z += 2) { cells++; if (!gb.nav || gb.nav.walkable(x + 1, z + 1)) walk++; }
    const g = gb.game, kinds = {};
    for (const s of specs) if (s.type === 'enemy') kinds[s.kind || 'grunt'] = (kinds[s.kind || 'grunt'] || 0) + 1;
    return { types, kinds, extent: [x0, z0, x1, z1].map((v) => Math.round(v)), walkCells: walk, cells, look: g.look || null, floor: g.floor || null,
      music: !!g.music, terrain: !!(L.terrain && L.terrain.on), floating: L.solids.filter((q) => q.y0 > 1.5).length, weather: !!(g.weather || g.daynight), modules: g.modules || {}, director: !!gb.director,
      quests: (g.quests || []).length, achievements: (g.achievements || []).length, missions: (g.missions || []).length, shops: gb.economy ? gb.economy.SHOPS.length : 0,
      title: g.title || '', hero: !!g.hero, cast: (g.cast || []).length, tutorial: !!g.tutorial, story: !!(g.story || g.scenes || g.dialogue) };
  });
  await p.screenshot({ path: path.join(OUT, 'play_end.png') });
  const heat = await p.evaluate(() => (greybox.kit.heatmap ? greybox.kit.heatmap(480) : null));
  if (heat) fs.writeFileSync(path.join(OUT, 'play_heatmap.png'), Buffer.from(heat.split(',')[1], 'base64'));
  await b.close();
  R.errors = errs; R.check = check; R.grid = grid;
  fs.writeFileSync(path.join(OUT, 'play_report.json'), JSON.stringify(R, null, 1));
  const unfinished = R.quests.filter((q) => q.state !== 'done');
  console.log((game.title || 'game') + ': played ' + Math.round(R.time / 60 * 10) / 10 + ' min of game time');
  for (const q of R.quests) console.log('  ' + (q.state === 'done' ? 'DONE   ' : 'NOT DONE') + ' ' + q.title + (q.took !== undefined ? ' (' + q.took + ' s)' : '') + ' · ' + q.goals.join(', '));
  for (const [where, why] of Object.entries(R.blocked)) if (unfinished.some((q) => where.startsWith(q.id + ':'))) console.log('  BLOCKED ' + where + ': ' + why);
  if (R.god) console.log('  hidden god (' + R.god.temper + '): ' + R.god.title + ', kindness ' + R.god.kind + ', wrath ' + R.god.wrath + ', last deeds ' + R.god.deeds.join(' '));
  if (R.tactics) console.log('  turn-based: ' + R.tactics.fights.length + ' fights (' + R.tactics.fights.join(', ') + '), ' + R.tactics.turns + ' turns, ' + R.tactics.moves + ' moves, ' + R.tactics.secs + ' s in fights');
  if (R.play) console.log('  deaths ' + R.play.deaths + (R.play.deaths ? ' ' + JSON.stringify(R.play.causes) : '') + ' · stuck ' + R.stuck.length + ' · skipped ahead ' + R.skipped);
  if (R.locks && R.locks.doors.length) console.log('  keys ' + R.locks.keys.join(', ') + ' · doors ' + R.locks.doors.join(', '));
  for (const s of R.stuck.slice(0, 8)) console.log('  STUCK at ' + s.at.join(', ') + ' while ' + s.doing + ' (' + s.t + ' s)');
  if (R.balance) console.log('  economy: ' + R.balance.verdict);
  if (check && check.items.length) console.log('  checker: ' + check.errors + ' problems, ' + check.warnings + ' to check');
  for (const e of errs.slice(0, 5)) console.log('  PAGE ERROR ' + e);
  console.log('  wrote ' + path.join(OUT, 'play_report.json') + ', play_end.png, play_heatmap.png');
  process.exit(unfinished.length || errs.length ? 1 : 0);
})();
