#!/usr/bin/env node
/* The goal-playing bot: plays a game the way a player would, by its own quests and missions, and reports what it could
   not finish and why.
     node tests/play_game.js <game folder or game.greybox.js> [minutes=4] [seed=1] [--out folder]
   It follows the quest being tracked (then the mission step, then whatever is left): finds enemies of the right kind
   and kicks them, walks to pickups, buys at shops, gathers and crafts at a workbench, walks to places. It finds its way
   round walls on a 1 m grid, jumps when blocked, and when it cannot get somewhere it says where. The game runs in game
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
  const B = window.BOT = { log: [], blocked: {}, stuck: [], target: null, why: '', path: [], pathT: 0, best: 1e9, still: 0, kickT: 0, skipped: 0, t: 0, done: {} };
  // a 1 m grid of where one can walk
  const rm = L.room, W = Math.ceil(rm.x1 - rm.x0), H = Math.ceil(rm.z1 - rm.z0), grid = new Uint8Array(W * H);
  function build() {
    grid.fill(0);
    for (const q of L.solids) {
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
  // what to do next
  function plan() {
    const qs = k.quests ? k.quests().filter((q) => q.state === 'active') : [], tid = k.trackedQuest && k.trackedQuest(), q = qs.find((x) => x.id === tid) || qs[0];
    const spec = q && (gb.game.quests || []).find((x) => x.id === q.id);
    if (q && spec) {
      const gi = q.goals.findIndex((g) => !g.done), g = spec.goals[gi];
      if (g) { const t = goalTarget(g, q); if (t) return Object.assign(t, { quest: q.id, goal: gi }); B.blocked[q.id + ':' + gi] = B.why; }
    }
    const M = gb.missions && gb.missions.MISSIONS.active, st = M && M.steps[M.step];
    if (st && st.goal && st.goal.reach) return { kind: 'reach', x: st.goal.reach[0], z: st.goal.reach[2], r: st.goal.radius || 2, label: 'mission ' + M.id };
    const pick = near((gb.economy ? gb.economy.PICKUPS : []).filter((p) => !p.taken).map((p) => ({ x: p.x, z: p.z, p })));
    if (pick) return { kind: 'walk', x: pick.x, z: pick.z, r: 0.5, label: 'leftover pickup' };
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
    if (g.reach) return { kind: 'reach', x: g.reach[0], z: g.reach[2], r: g.radius || 2, label: 'reach' };
    const collect = (what) => {
      const t = near((E ? E.PICKUPS : []).filter((p) => !p.taken && p.what === what).map((p) => ({ x: p.x, z: p.z })));
      if (t) return { kind: 'walk', x: t.x, z: t.z, r: 0.4, label: 'collect ' + what };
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
    if (g.mission) { B.why = 'waits for the mission ' + g.mission; return null; }
    B.why = g.flag ? 'waits for the flag ' + g.flag + ' (code sets it)' : g.event ? 'waits for the event ' + g.event : 'a goal the bot cannot do';
    return null;
  }
  // the brain
  h.brain = (c, dt) => {
    const I = c.intent; I.world = true; I.wx = I.wz = 0; I.jump = false; I.kick = false; I.sprint = false;
    B.t += dt; mark();
    if (k.health && k.health().dead) return;
    if (!B.target || (B.pathT -= dt) <= 0) {
      const t = plan(); B.pathT = 1;
      const changed = !B.target || !t || t.label !== B.target.label || Math.hypot(t.x - B.target.x, t.z - B.target.z) > 2;
      B.target = t; if (!t) return;
      if (changed) { B.best = 1e9; B.still = 0; }
      B.path = route(P().x, P().z, t.x, t.z) || [];
    }
    const t = B.target; if (!t) return;
    if (t.c && alive(t.c)) { t.x = t.c.state.pos.x; t.z = t.c.state.pos.z; }
    const d = Math.hypot(t.x - P().x, t.z - P().z);
    if (t.kind === 'fight' && d < 1.25) { c.state.yaw = Math.atan2(t.x - P().x, t.z - P().z); if ((B.kickT -= dt) <= 0) { I.kick = true; B.kickT = 0.55; } return; }
    if (t.kind === 'use' && d < t.r) { t.act(); B.target = null; return; }
    if ((t.kind === 'reach' || t.kind === 'walk') && d < (t.r || 0.5) * 0.6) { B.target = null; return; }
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
  const grid = await p.evaluate(install, +SEED);
  const total = +MIN * 60 * 60, chunk = 120;
  let frames = 0, last = '';
  while (frames < total) {
    const st = await p.evaluate((n) => { greybox.test.step(n); const q = greybox.kit.quests ? greybox.kit.quests() : []; return { left: q.filter((x) => x.state !== 'done').length, any: q.length, target: BOT.target ? BOT.target.label : '' }; }, chunk);
    frames += chunk;
    if (st.target !== last) { last = st.target; }
    if (st.any && !st.left) break;
  }
  const R = await p.evaluate(() => {
    const k = greybox.kit, q = k.quests ? k.quests() : [], B = BOT;
    return { time: Math.round(B.t), quests: q.map((x) => ({ id: x.id, title: x.title, state: x.state, took: B.done[x.id], goals: x.goals.map((g) => g.text + ' ' + g.have + '/' + g.n + (g.done ? ' done' : '')) })),
      blocked: B.blocked, stuck: B.stuck, skipped: B.skipped, play: k.playData ? k.playData().summary : null, balance: k.playData ? k.playData().balance : null, health: k.health ? k.health() : null, money: k.money ? k.money() : null };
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
      music: !!g.music, terrain: !!(L.terrain && L.terrain.on), weather: !!(g.weather || g.daynight), modules: g.modules || {}, director: !!gb.director,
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
  if (R.play) console.log('  deaths ' + R.play.deaths + (R.play.deaths ? ' ' + JSON.stringify(R.play.causes) : '') + ' · stuck ' + R.stuck.length + ' · skipped ahead ' + R.skipped);
  for (const s of R.stuck.slice(0, 8)) console.log('  STUCK at ' + s.at.join(', ') + ' while ' + s.doing + ' (' + s.t + ' s)');
  if (R.balance) console.log('  economy: ' + R.balance.verdict);
  if (check && check.items.length) console.log('  checker: ' + check.errors + ' problems, ' + check.warnings + ' to check');
  for (const e of errs.slice(0, 5)) console.log('  PAGE ERROR ' + e);
  console.log('  wrote ' + path.join(OUT, 'play_report.json') + ', play_end.png, play_heatmap.png');
  process.exit(unfinished.length || errs.length ? 1 : 0);
})();
