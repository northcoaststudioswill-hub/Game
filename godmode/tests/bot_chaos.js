/* Bug-hunting bots, headless. Each world is played by a bot and checked against the game's rules every second.
   chaos:  random tools, random prayer answers, random save/reload, for N minutes per seed
   idle:   nobody touches anything for a long time; watches for anything that grows without limit
   node godmode/tests/bot_chaos.js [chaosSeeds=8] [chaosMinutes=30] [idleSeeds=3] [idleMinutes=120]          */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['core.js', 'world.js', 'sim.js', 'society.js', 'life.js', 'voyage.js', 'powers.js', 'prayers.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n');
const ctx = { console, Math, JSON };
vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={newSim,simStep,serialize,deserialize,useTool,answerPrayer,powerGrab,powerDrag,powerDrop,TOOLS,getC,getB,getF,kin,isleNear,rimR,SIM_DT,POP_MAX,FIRE_MAX,setById,resOf};', ctx);
const A = ctx.API;
const [CS, CM, IS, IM] = process.argv.slice(2).map(Number);
const chaosSeeds = CS || 8, chaosMin = CM || 30, idleSeeds = IS === 0 ? 0 : (IS || 3), idleMin = IM || 120;

const found = {};      // rule -> { n, first }
function bad(rule, detail) {
  const f = found[rule] || (found[rule] = { n: 0, first: detail });
  f.n++;
}
const fin = v => typeof v === 'number' && isFinite(v);
const in01 = v => fin(v) && v >= -1e-9 && v <= 1 + 1e-9;

function inspect(S, where) {
  const W = S.world, ids = new Set();
  const at = c => where + ' t=' + (S.t | 0) + ' ' + c.name + '#' + c.id + ' state=' + c.state;
  if (S.citizens.length > A.POP_MAX) bad('population above the cap', where + ' ' + S.citizens.length);
  for (const c of S.citizens) {
    if (ids.has(c.id)) bad('duplicate citizen id', at(c));
    ids.add(c.id);
    if (!fin(c.x) || !fin(c.z)) { bad('position is not a number', at(c)); continue; }
    for (const k of ['hunger', 'happy', 'fear', 'curio', 'health']) if (!fin(c[k])) bad(k + ' is not a number', at(c)); else if (k !== 'health' && !in01(c[k])) bad(k + ' outside 0..1', at(c) + ' ' + k + '=' + c[k]);
    if (!c.b.every(in01)) bad('belief outside 0..1', at(c) + ' ' + c.b.join(','));
    if (c.gv !== undefined && !(fin(c.gv) && c.gv >= -1.001 && c.gv <= 1.001)) bad('view of the god outside -1..1', at(c) + ' ' + c.gv);
    if (!c.boat && c.state !== 'held') {
      const I = W.isles[A.isleNear(W, c.x, c.z)];
      const d = Math.hypot(c.x - I.cx, c.z - I.cz), lim = A.rimR(I, Math.atan2(c.x - I.cx, c.z - I.cz));
      if (d > lim + 0.4) bad('standing in the sea', at(c) + ' ' + (d - lim).toFixed(2) + ' past the shore');
    }
    if (c.mate) {
      const m = A.getC(S, c.mate);
      if (!m) bad('partner does not exist', at(c));
      else if (m.mate !== c.id) bad('partner is not partnered back', at(c) + ' -> ' + m.name + '.mate=' + m.mate);
      else if (A.kin(c, m)) bad('couple are family', at(c));
    }
    if (c.home) { const h = A.getB(S, c.home); if (!h) bad('home does not exist', at(c)); else if (h.type !== 'hut') bad('home is not a hut', at(c) + ' ' + h.type); }
    if (c.job) { const j = A.getB(S, c.job); if (!j) bad('job building does not exist', at(c)); else if (j.type !== 'shop') bad('job is not a shop', at(c)); }
    if (c.fac && !A.getF(S, c.fac)) bad('faction does not exist', at(c));
    if (c.boat) { const b = S.boats.find(b => b.id === c.boat); if (!b) bad('boat does not exist', at(c)); else if (b.crew.indexOf(c.id) < 0) bad('aboard a boat that does not list them', at(c)); }
    if (c.title === 'leader') { const f = A.getF(S, c.fac); if (!f || f.leader !== c.id) bad('leader title without leading', at(c)); }
    if (c.state === 'held' && S.held !== c.id) bad('held but not in the hand', at(c));
    if (c.mem && c.mem.length > 60) bad('memories unbounded', at(c) + ' ' + c.mem.length);
    const key = c.state + ':' + c.ph + ':' + (c.tid || 0);
    if (c._k !== key) { c._k = key; c._kt = S.t; }
    else if (S.t - c._kt > (c.state === 'aboard' || c.state === 'ashore' || c.state === 'wait' ? 900 : 300) && c.state !== 'sleep') bad('stuck in one activity for 5+ minutes: ' + c.state, at(c) + ' ph=' + c.ph + ' for ' + ((S.t - c._kt) | 0) + 's');
    for (const k in c.rel) if (!fin(c.rel[k])) { bad('relationship is not a number', at(c)); break; }
  }
  const bids = new Set();
  for (const b of S.buildings) {
    if (bids.has(b.id)) bad('duplicate building id', where + ' ' + b.type);
    bids.add(b.id);
    if (!fin(b.x) || !fin(b.progress)) bad('building position/progress not a number', where + ' ' + b.type);
    if (b.type === 'shop' && b.owner && !A.getC(S, b.owner) && b.built) { /* passes to an heir within a second; only flag if it lingers */ }
  }
  for (const f of S.factions) if (f.leader && !A.getC(S, f.leader)) bad('faction led by someone dead', where + ' ' + f.name);
  if (!(S.cycles >= -1e-6 && S.cycles <= S.cyclesMax + 1e-6)) bad('cycles outside 0..max', where + ' ' + S.cycles + '/' + S.cyclesMax);
  for (const t of S.sets) { const r = A.resOf(S, t.id); for (const k of ['food', 'wood', 'stone']) if (!(r[k] >= -1e-6) || !fin(r[k])) bad('negative or broken ' + k, where + ' ' + t.name + ' ' + r[k]); }
  if (!(S.res.insight >= 0)) bad('negative insight', where);
  const pb = new Set();
  for (const p of S.prayers) {
    if (!A.getC(S, p.by)) bad('prayer by someone dead', where + ' ' + p.kind);
    if (pb.has(p.by)) bad('two prayers from one person', where);
    pb.add(p.by);
  }
  if (S.prayers.length > 6) bad('too many prayers open', where + ' ' + S.prayers.length);
  if (S.fires.length > A.FIRE_MAX + 2) bad('fires above the cap', where + ' ' + S.fires.length);
  if (S.events.length > 320) bad('events piling up', where + ' ' + S.events.length);
  if (S.log.length > 120) bad('log unbounded', where);
  if (S.selected && !A.getC(S, S.selected)) bad('selected someone dead', where);
  if (S.war && (!A.getF(S, S.war.a) || !A.getF(S, S.war.b))) bad('war between missing factions', where);
  for (const b of S.boats) for (const id of b.crew) if (!A.getC(S, id)) bad('dead crew on a boat', where);
  if (S.world.nodes.length > 1500) bad('resource nodes unbounded', where + ' ' + S.world.nodes.length);
}

function stepSec(S) { for (let i = 0; i < 20; i++) A.simStep(S, A.SIM_DT); S.events.length = 0; }
const R = Math.random;

let errors = 0;
const perf = [];
for (let s = 1; s <= chaosSeeds; s++) {
  let S = A.newSim(1000 + s, s % 2 === 0);
  if (s % 4 === 0) { for (let i = 0; i < 40 * 60 && S.citizens.length < 35; i++) stepSec(S); console.log('  (seed ' + s + ' starts crowded: ' + S.citizens.length + ' people)'); }
  S.freeCycles = s % 3 !== 0;               // some worlds can afford anything, some have to budget
  const fams = Object.keys(A.TOOLS);
  let used = 0, answered = 0, reloads = 0;
  const t0 = Date.now();
  for (let sec = 0; sec < chaosMin * 60; sec++) {
    try {
      if (sec % 3 === 0) {
        const fam = fams[(R() * fams.length) | 0], L = A.TOOLS[fam], t = L[(R() * L.length) | 0];
        const cs = S.citizens, c1 = cs[(R() * cs.length) | 0], c2 = cs[(R() * cs.length) | 0];
        if (t.mode === 'drag') {
          if (c1 && A.powerGrab(S, c1.id).ok) { A.powerDrag(S, c1.x + (R() - 0.5) * 30, c1.z + (R() - 0.5) * 30); stepSec(S); A.powerDrop(S); }
        } else if (!(t.k === 'meteor' && R() < 0.8) && !(t.k === 'plague' && R() < 0.5)) {
          const nearC = c1 && R() < 0.7;
          const x = nearC ? c1.x + (R() - 0.5) * 4 : (R() - 0.5) * 40, z = nearC ? c1.z + (R() - 0.5) * 4 : (R() - 0.5) * 40;
          if (A.useTool(S, fam, t.k, { x, z, id: c1 && c1.id, id2: c2 && c2.id, bel: (R() * 4) | 0 }).ok) used++;
        }
      }
      if (S.prayers.length && R() < 0.03) { const p = S.prayers[(R() * S.prayers.length) | 0]; if (A.answerPrayer(S, p.id, R() < 0.4).ok) answered++; }
      if (R() < 0.002) { S = A.deserialize(A.serialize(S)); reloads++; }
      stepSec(S);
      if (sec % 5 === 0) inspect(S, 'chaos seed ' + s);
    } catch (e) {
      errors++; bad('EXCEPTION ' + String(e.message).slice(0, 80), 'chaos seed ' + s + ' t=' + (S.t | 0) + ' ' + e.stack.split('\n').slice(1, 4).join(' | '));
    }
  }
  const ms = Date.now() - t0;
  perf.push(ms / (chaosMin * 60 * 20));
  console.log('chaos seed ' + s + ': ' + used + ' tools, ' + answered + ' prayers answered, ' + reloads + ' reloads, ' + S.citizens.length + ' alive, ' + S.stats.deaths + ' died, title ' + S.god.title + ', ' + (ms / 1000).toFixed(0) + 's');
}

for (let s = 1; s <= idleSeeds; s++) {
  const S = A.newSim(2000 + s, false);
  const t0 = Date.now();
  let size0 = 0;
  for (let sec = 0; sec < idleMin * 60; sec++) {
    try { stepSec(S); if (sec % 10 === 0) inspect(S, 'idle seed ' + s); } catch (e) { errors++; bad('EXCEPTION ' + String(e.message).slice(0, 80), 'idle seed ' + s + ' ' + e.stack.split('\n').slice(1, 4).join(' | ')); break; }
    if (sec === 30 * 60) size0 = A.serialize(S).length;
  }
  const size = A.serialize(S).length;
  const relKeys = S.citizens.reduce((n, c) => n + Object.keys(c.rel).length, 0);
  console.log('idle seed ' + s + ' (' + idleMin + ' min): ' + S.citizens.length + ' alive, gen ' + Math.max(...S.citizens.map(c => c.gen || 1)) + ', save ' + (size0 / 1024).toFixed(0) + 'KB at 30 min -> ' + (size / 1024).toFixed(0) +
    'KB, nodes ' + S.world.nodes.length + ', dead names ' + Object.keys(S.dead || {}).length + ', tension keys ' + Object.keys(S.tension).length + ', rel entries ' + relKeys + ', step ' + ((Date.now() - t0) / (idleMin * 60 * 20)).toFixed(3) + 'ms');
  if (size > 900 * 1024) bad('save larger than 900KB', 'idle seed ' + s + ' ' + (size / 1024 | 0) + 'KB');
}

console.log('\nsim step cost under chaos: ' + perf.map(v => v.toFixed(3)).join(', ') + ' ms per step (one second of play is 20 steps)');
const rules = Object.keys(found);
console.log(rules.length ? '\nRULES BROKEN:' : '\nNo rule broken.');
for (const r of rules.sort((a, b) => found[b].n - found[a].n)) console.log('  ' + found[r].n + 'x ' + r + '\n      first: ' + found[r].first);
process.exit(rules.length ? 1 : 0);
