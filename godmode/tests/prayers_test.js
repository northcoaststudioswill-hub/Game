/* Headless test of prayers and reputation.
   node godmode/tests/prayers_test.js [seed]                                                           */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = ['core.js', 'world.js', 'sim.js', 'society.js', 'life.js', 'voyage.js', 'powers.js', 'prayers.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n');
const ctx = { console, Math, JSON };
vm.createContext(ctx);
vm.runInContext(src + '\nthis.API={newSim,simStep,serialize,deserialize,useTool,answerPrayer,startPrayer,PRAYER_KINDS,PRAYER_ORDER,getC,adult,kin,SIM_DT,setPop,RES,ignite,infect,kill,familyOf};', ctx);
const A = ctx.API;
const seed = +(process.argv[2] || 5);
let fails = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fails++; };
const run = (S, secs, each) => { for (let s = 0; s < secs; s++) { for (let i = 0; i < 20; i++) A.simStep(S, A.SIM_DT); S.events.length = 0; if (each) each(S, s); } };
const avg = (S, f) => S.citizens.reduce((s, c) => s + f(c), 0) / Math.max(1, S.citizens.length);

// 1. a quiet world: prayers come, some come true by themselves, the rest run out, and faith holds
{
  const S = A.newSim(seed, false);
  const kinds = {}, outs = {};
  let devBefore = null, gvMin = 1;
  run(S, 300);
  devBefore = avg(S, c => c.b[0] + c.b[1]);
  run(S, 1500, S => { for (const p of S.prayers) kinds[p.kind] = 1; gvMin = Math.min(gvMin, avg(S, c => c.gv || 0)); });
  for (const l of S.prayLog) outs[l.out] = (outs[l.out] || 0) + 1;
  const st = S.stats.prayers || {};
  console.log('  quiet world: kinds seen ' + Object.keys(kinds).join(', ') + ' | came true by themselves ' + st.chance + ', unanswered ' + st.unanswered + ' | title ' + S.god.title);
  check((st.chance || 0) + (st.unanswered || 0) >= 8, 'prayers arrive on their own (' + ((st.chance || 0) + (st.unanswered || 0)) + ' in 25 minutes)');
  check(Object.keys(kinds).length >= 3, 'they pray for different things (' + Object.keys(kinds).length + ' kinds)');
  check(st.unanswered > 0, 'some go unanswered and simply run out');
  check(S.god.title === 'silent', 'a god who does nothing is called THE SILENT ONE (' + S.god.title + ')');
  check(gvMin > -0.15, 'silence is forgiving: the island\'s view of you never sours (lowest average ' + gvMin.toFixed(2) + ')');
  const devAfter = avg(S, c => c.b[0] + c.b[1]);
  console.log('  faith (devotion + dread) before ' + devBefore.toFixed(2) + ', after 25 silent minutes ' + devAfter.toFixed(2));
  check(!S.citizens.some(c => c.defy), 'nobody turns defiant over silence');
}

// 2. every kind of prayer, granted and twisted
{
  const S = A.newSim(seed + 1, false);
  run(S, 600);
  S.freeCycles = true; S.prayCd = 1e9;
  const adults = () => S.citizens.filter(c => A.adult(c) && !c.boat && c.isle === 0);
  const setup = {
    fire: c => { const t = S.world.nodes.find(n => n.type === 'tree' && !n.dead && n.amount > 0 && n.isle === 0 && Math.hypot(n.x - c.x, n.z - c.z) < 30); if (t) { c.x = t.x + 1; c.z = t.z; A.ignite(S, t.x, t.z, 0); } },
    heal: c => { c.immune = 0; A.infect(S, c, 80); },
    food: c => { A.RES(S, c).food = 0; c.hunger = 0.9; },
    peace: c => { const o = adults().find(o => o !== c && o.set === c.set); c.b = [0.6, 0, 0, 0.3]; c.dom = 0; c.happy = 0.3; c.rel[o.id] = -0.8; },
    spare: c => { c.b = [0, 0.8, 0, 0]; c.dom = 1; S.god.lastCruel = S.t; },
    grief: c => { c.lost = { id: 999, name: 'Zed', t: S.t, hue: 0.3, skin: 1, word: 'friend' }; c.happy = 0.3; },
    child: c => { const m = A.getC(S, c.mate) || adults().find(o => o !== c && !o.mate && !A.kin(o, c)); if (m && c.mate !== m.id) { c.mate = m.id; m.mate = c.id; } c.age = Math.max(c.age, 160 + 400); m.age = Math.max(m.age, 560); c.elder = m.elder = false; for (const k of S.citizens) if (k.par.indexOf(c.id) >= 0) k.par = []; },
    love: c => { if (c.mate) { const m = A.getC(S, c.mate); if (m) m.mate = 0; c.mate = 0; } const o = adults().find(o => o !== c && !A.kin(o, c) && o.set === c.set); if (o.mate) { const m = A.getC(S, o.mate); if (m) m.mate = 0; o.mate = 0; } c.rel[o.id] = 0.7; c.elder = false; },
    revenge: c => { const o = adults().find(o => o !== c && o.set === c.set); c.b = [0, 0.7, 0, 0]; c.dom = 1; c.rel[o.id] = -0.8; },
    home: c => { c.home = 0; },
    wealth: c => { c.coin = 0; c.happy = 0.4; },
    lead: c => {
      let f = S.factions.find(f => (f.set || 1) === (c.set || 1) && A.getC(S, f.leader) && f.leader !== c.id);
      if (!f) { const o = adults().find(o => o !== c && o.set === c.set); vm.runInContext('(function(S,c){S.factions.push({id:S.facId++,k:0,leader:c.id,name:"Test Circle",x:c.x,z:c.z,call:null,set:c.set});c.title="leader";c.fac=S.facId-1;c.b=[0.9,0,0,0];c.dom=0;})', ctx)(S, o); f = S.factions[S.factions.length - 1]; }
      c.b = [0, 0, 0, 0]; c.b[f.k] = 0.8; c.dom = f.k; c.tr.brave = 0.9; c.title = '';
    },
    sign: c => { c.curio = 1; c.b = [0.6, 0, 0.3, 0]; c.dom = 0; S.cometT = 0; S.eclipseT = 0; }
  };
  for (const kind of A.PRAYER_ORDER) for (const twist of [false, true]) {
    S.prayers.length = 0; S.party = null;
    if (kind === 'peace') S.war = null;
    const c = adults().filter(c => !c.defy && c.state !== 'ko')[kind.length % 5 + (twist ? 1 : 0)];
    setup[kind](c);
    const K = A.PRAYER_KINDS[kind], need = K.need(S, c);
    if (!need) { check(false, kind + (twist ? ' twist' : ' grant') + ': the situation produces the prayer'); continue; }
    const p = A.startPrayer(S, c, K, kind, need);
    const r = A.answerPrayer(S, p.id, twist);
    const gone = !S.prayers.some(q => q.id === p.id);
    check(r.ok && gone, kind + (twist ? ' twisted: ' : ' granted: ') + '"' + need.text + '" -> ' + (r.msg || JSON.stringify(S.events.filter(e => e.type === 'deny').map(e => e.text))));
    S.events.length = 0;
    run(S, 3);
    for (const f of S.fires) f.t = 0;
    if (S.war) S.war = null;
  }
  // a prayer that comes true without you is credited anyway
  S.prayers.length = 0;
  const c = adults()[0]; A.RES(S, c).food = 0; c.hunger = 0.9;
  const p = A.startPrayer(S, c, A.PRAYER_KINDS.food, 'food', A.PRAYER_KINDS.food.need(S, c));
  const g0 = c.gv || 0;
  A.RES(S, c).food = 200;
  run(S, 2);
  check(!S.prayers.some(q => q.id === p.id) && S.prayLog.some(l => l.out === 'answered' && l.name === c.name) && (c.gv || 0) > g0, 'a prayer that comes true by itself is credited to you');
  // save and reload with prayers open
  S.prayCd = 0; run(S, 60);
  const n = S.prayers.length;
  const S2 = A.deserialize(A.serialize(S));
  check(S2.prayers.length === n && S2.god && S2.god.title, 'save and reload keeps open prayers and your reputation (' + n + ' open)');
  run(S2, 120);
}

// 3. reputation follows what they can see
{
  const S = A.newSim(seed + 2, false);
  run(S, 400); S.freeCycles = true;
  for (let i = 0; i < 6; i++) { const c = S.citizens[i % S.citizens.length]; A.useTool(S, 'bless', i % 2 ? 'feast' : 'heal', { x: c.x, z: c.z }); run(S, 4); }
  run(S, 12);
  check(S.god.title === 'loving', 'kindness people can see makes you THE LOVING WATCHER (' + S.god.title + ')');
  const quiet = A.newSim(seed + 3, false); run(quiet, 400); quiet.freeCycles = true;
  for (let i = 0; i < 8; i++) { const c = quiet.citizens[(i * 3) % quiet.citizens.length]; A.useTool(quiet, 'inspire', 'doubt', { id: c.id }); A.useTool(quiet, 'fate', 'feud', { id: c.id, id2: quiet.citizens[(i * 3 + 1) % quiet.citizens.length].id }); }
  run(quiet, 12);
  check(quiet.god.act < 1, 'the quiet edits (doubt, feuds) are invisible: they do not build a reputation');
  for (let i = 0; i < 4; i++) { const n = S.world.nodes.find(n => n.type === 'rock' && !n.dead && n.amount > 0 && n.isle === 0); A.useTool(S, 'smite', 'bolt', { x: n.x, z: n.z }); A.useTool(S, 'smite', 'quake', { x: n.x + 3, z: n.z }); run(S, 3); }
  run(S, 12);
  check(S.god.title === 'capricious' || S.god.title === 'wrathful', 'then cruelty on top of kindness makes you capricious or wrathful (' + S.god.title + ')');
  run(S, 900);
  check(S.god.title === 'silent', 'and fifteen quiet minutes later you are THE SILENT ONE again (' + S.god.title + ')');
}

// 4. the hurt turn defiant, smash an idol, and in time make peace with the sky
{
  const S = A.newSim(seed + 4, false);
  run(S, 600); S.freeCycles = true; S.prayCd = 1e9;
  const adults = S.citizens.filter(c => A.adult(c) && !c.boat && c.isle === 0);
  const mourner = adults.find(c => A.familyOf(S, c).length) || adults[0];
  mourner.tr.brave = 0.9; mourner.b = [0.1, 0, 0, 0.3]; mourner.dom = -1;
  for (const v of A.familyOf(S, mourner).slice(0, 2)) A.useTool(S, 'smite', 'bolt', { x: v.x, z: v.z, id: v.id });
  S.events.length = 0;
  A.useTool(S, 'create', 'idol', { x: mourner.x + 3, z: mourner.z, bel: 0 });
  const gv0 = mourner.gv;
  let defied = false, smashed = false;
  run(S, 240, S => { if (mourner.defy) defied = true; });
  smashed = S.prayLog.length >= 0 && !S.buildings.some(b => b.type === 'idol');
  console.log('  mourner ' + mourner.name + ': view of you after the lightning ' + (gv0 || 0).toFixed(2) + ', defiant ' + defied + ', idol smashed ' + smashed);
  check(gv0 < -0.4, 'striking down someone\'s family turns them against you');
  check(defied, 'the bravest of the hurt turn defiant');
  let peace = false;
  run(S, 900, S => { if (defied && !mourner.defy && A.getC(S, mourner.id)) peace = true; });
  check(peace || !A.getC(S, mourner.id), 'and in time they make peace with the sky (forgiveness): view of you now ' + (mourner.gv || 0).toFixed(2));
}

// 5. soak: half an hour of play, random tools and random answers
{
  const S = A.newSim(seed + 5, false); S.freeCycles = true;
  const fams = Object.keys(ctx.TOOLS || {});
  let errs = 0, answered = 0;
  const TOOLS = vm.runInContext('TOOLS', ctx);
  for (let m = 0; m < 30 * 60; m++) {
    try {
      if (m % 7 === 0) {
        const fam = Object.keys(TOOLS)[(Math.random() * 6) | 0], L = TOOLS[fam], t = L[(Math.random() * L.length) | 0];
        if (t.mode !== 'drag' && t.k !== 'meteor' && t.k !== 'plague') { const c1 = S.citizens[(Math.random() * S.citizens.length) | 0], c2 = S.citizens[(Math.random() * S.citizens.length) | 0]; A.useTool(S, fam, t.k, { x: c1 ? c1.x : 0, z: c1 ? c1.z : 0, id: c1 && c1.id, id2: c2 && c2.id, bel: (Math.random() * 4) | 0 }); }
      }
      if (S.prayers.length && Math.random() < 0.02) { const p = S.prayers[(Math.random() * S.prayers.length) | 0]; const r = A.answerPrayer(S, p.id, Math.random() < 0.4); if (r.ok) answered++; }
      for (let i = 0; i < 20; i++) A.simStep(S, A.SIM_DT);
    } catch (e) { errs++; if (errs < 4) console.log('  error: ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
    S.events.length = 0;
  }
  const sane = S.citizens.every(c => isFinite(c.x) && isFinite(c.gv || 0) && c.b.every(isFinite));
  check(!errs && sane, 'soak: 30 minutes of random tools and answers, no errors (' + answered + ' answered, ' + S.citizens.length + ' alive, title ' + S.god.title + ')');
}

console.log(fails ? 'FAILED ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);
